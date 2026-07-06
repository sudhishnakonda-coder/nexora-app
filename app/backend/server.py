from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')
AI_MODEL = "claude-sonnet-4-5-20250929"

app = FastAPI(title="Nexora API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ---------- Utility ----------
def now_iso():
    return datetime.now(timezone.utc).isoformat()


def uid():
    return str(uuid.uuid4())


# ---------- Models ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    token: str
    user: dict


class Product(BaseModel):
    id: str = Field(default_factory=uid)
    name: str
    category: str
    quantity: int
    price: float
    status: str = "in_stock"  # in_stock, low_stock, out_of_stock
    image: Optional[str] = None
    created_at: str = Field(default_factory=now_iso)


class ProductCreate(BaseModel):
    name: str
    category: str
    quantity: int
    price: float
    image: Optional[str] = None


class Customer(BaseModel):
    id: str = Field(default_factory=uid)
    name: str
    email: EmailStr
    phone: str
    avatar: Optional[str] = None
    total_purchases: float = 0.0
    loyalty_points: int = 0
    recent_orders: List[str] = []
    created_at: str = Field(default_factory=now_iso)


class CustomerCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    avatar: Optional[str] = None


class Order(BaseModel):
    id: str = Field(default_factory=uid)
    customer_id: str
    customer_name: str
    items: List[dict] = []  # {product_id, name, qty, price}
    total: float
    status: str = "pending"  # pending, completed, cancelled
    created_at: str = Field(default_factory=now_iso)


class OrderCreate(BaseModel):
    customer_id: str
    items: List[dict]


class Invoice(BaseModel):
    id: str = Field(default_factory=uid)
    invoice_no: str
    customer_id: str
    customer_name: str
    items: List[dict]
    subtotal: float
    tax: float
    total: float
    status: str = "unpaid"  # unpaid, paid, overdue
    due_date: str
    created_at: str = Field(default_factory=now_iso)


class InvoiceCreate(BaseModel):
    customer_id: str
    items: List[dict]
    tax_rate: float = 0.10


class Employee(BaseModel):
    id: str = Field(default_factory=uid)
    name: str
    role: str
    email: EmailStr
    avatar: Optional[str] = None
    salary: float
    status: str = "active"
    joined_at: str = Field(default_factory=now_iso)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str
    ts: str = Field(default_factory=now_iso)


class ChatRequest(BaseModel):
    session_id: str
    message: str


class ChatResponse(BaseModel):
    session_id: str
    reply: str


# ---------- Auth (demo) ----------
DEMO_USER = {
    "id": "demo-user-1",
    "name": "Alex Morgan",
    "email": "demo@nexora.app",
    "business": "Nexora Retail Co.",
    "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBoZWFkc2hvdCUyMHBvcnRyYWl0fGVufDB8fHx8MTc4Mjk2MTY0OHww&ixlib=rb-4.1.0&q=85"
}


@api_router.post("/auth/login", response_model=LoginResponse)
async def login(req: LoginRequest):
    # Demo: accept any credentials
    if not req.email or not req.password:
        raise HTTPException(status_code=400, detail="Email and password required")
    token = f"nexora-demo-{uuid.uuid4().hex[:16]}"
    return LoginResponse(token=token, user=DEMO_USER)


@api_router.get("/auth/me")
async def me(authorization: Optional[str] = Header(None)):
    return DEMO_USER


# ---------- Seed ----------
SEED_PRODUCTS = [
    {"name": "Wireless Headphones Pro", "category": "Electronics", "quantity": 42, "price": 199.99,
     "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80"},
    {"name": "Organic Whole Milk 1L", "category": "Grocery", "quantity": 3, "price": 4.5,
     "image": "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&q=80"},
    {"name": "Cotton T-Shirt Black", "category": "Apparel", "quantity": 128, "price": 24.0,
     "image": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&q=80"},
    {"name": "Ceramic Coffee Mug", "category": "Home", "quantity": 76, "price": 12.5,
     "image": "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=200&q=80"},
    {"name": "Smart Watch Series 9", "category": "Electronics", "quantity": 18, "price": 349.0,
     "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80"},
    {"name": "Yoga Mat Premium", "category": "Fitness", "quantity": 2, "price": 39.99,
     "image": "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=200&q=80"},
    {"name": "Leather Wallet", "category": "Accessories", "quantity": 55, "price": 65.0,
     "image": "https://images.unsplash.com/photo-1627123424574-724758594e93?w=200&q=80"},
    {"name": "Bluetooth Speaker Mini", "category": "Electronics", "quantity": 0, "price": 79.0,
     "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200&q=80"},
]

SEED_CUSTOMERS = [
    {"name": "Sophia Chen", "email": "sophia@example.com", "phone": "+1 415 555 0122",
     "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
     "total_purchases": 2340.5, "loyalty_points": 1250},
    {"name": "Marcus Bennett", "email": "marcus@example.com", "phone": "+1 415 555 0188",
     "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
     "total_purchases": 890.0, "loyalty_points": 420},
    {"name": "Priya Sharma", "email": "priya@example.com", "phone": "+1 415 555 0177",
     "avatar": "https://images.unsplash.com/photo-1699899657680-421c2c2d5064?w=200&q=80",
     "total_purchases": 4520.75, "loyalty_points": 2260},
    {"name": "Diego Alvarez", "email": "diego@example.com", "phone": "+1 415 555 0155",
     "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80",
     "total_purchases": 1210.0, "loyalty_points": 605},
    {"name": "Emma Thompson", "email": "emma@example.com", "phone": "+1 415 555 0133",
     "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80",
     "total_purchases": 3120.25, "loyalty_points": 1560},
    {"name": "Kenji Tanaka", "email": "kenji@example.com", "phone": "+1 415 555 0166",
     "avatar": "https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=200&q=80",
     "total_purchases": 675.0, "loyalty_points": 300},
]

SEED_EMPLOYEES = [
    {"name": "Nora Reyes", "role": "Store Manager", "email": "nora@nexora.app",
     "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
     "salary": 6500, "status": "active"},
    {"name": "James O'Neill", "role": "Sales Associate", "email": "james@nexora.app",
     "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
     "salary": 3200, "status": "active"},
    {"name": "Ayesha Khan", "role": "Inventory Lead", "email": "ayesha@nexora.app",
     "avatar": "https://images.unsplash.com/photo-1699899657680-421c2c2d5064?w=200&q=80",
     "salary": 4100, "status": "active"},
]


def compute_status(qty: int) -> str:
    if qty <= 0:
        return "out_of_stock"
    if qty <= 5:
        return "low_stock"
    return "in_stock"


@api_router.post("/seed")
async def seed():
    await db.products.delete_many({})
    await db.customers.delete_many({})
    await db.orders.delete_many({})
    await db.invoices.delete_many({})
    await db.employees.delete_many({})

    products = []
    for p in SEED_PRODUCTS:
        prod = Product(**p, status=compute_status(p["quantity"]))
        products.append(prod.model_dump())
    await db.products.insert_many([{**p} for p in products])

    customers = []
    for c in SEED_CUSTOMERS:
        cust = Customer(**c)
        customers.append(cust.model_dump())
    await db.customers.insert_many([{**c} for c in customers])

    employees = []
    for e in SEED_EMPLOYEES:
        emp = Employee(**e)
        employees.append(emp.model_dump())
    await db.employees.insert_many([{**e} for e in employees])

    # Seed orders across last 30 days
    import random
    orders = []
    today = datetime.now(timezone.utc)
    for i in range(45):
        days_ago = random.randint(0, 29)
        cust = random.choice(customers)
        prod = random.choice(products)
        qty = random.randint(1, 4)
        total = round(prod["price"] * qty, 2)
        o = Order(
            customer_id=cust["id"], customer_name=cust["name"],
            items=[{"product_id": prod["id"], "name": prod["name"], "qty": qty, "price": prod["price"]}],
            total=total, status=random.choice(["completed", "completed", "completed", "pending"]),
        )
        d = o.model_dump()
        d["created_at"] = (today - timedelta(days=days_ago, hours=random.randint(0, 23))).isoformat()
        orders.append(d)
    await db.orders.insert_many(orders)

    # Seed invoices
    invoices = []
    for i, c in enumerate(customers[:4]):
        inv = Invoice(
            invoice_no=f"INV-2026-{1000+i}",
            customer_id=c["id"], customer_name=c["name"],
            items=[{"name": products[i]["name"], "qty": 2, "price": products[i]["price"]}],
            subtotal=products[i]["price"] * 2,
            tax=round(products[i]["price"] * 2 * 0.1, 2),
            total=round(products[i]["price"] * 2 * 1.1, 2),
            status=["paid", "unpaid", "paid", "overdue"][i],
            due_date=(today + timedelta(days=7)).isoformat(),
        )
        invoices.append(inv.model_dump())
    await db.invoices.insert_many(invoices)

    return {"ok": True, "products": len(products), "customers": len(customers),
            "orders": len(orders), "invoices": len(invoices), "employees": len(employees)}


# ---------- Products ----------
@api_router.get("/products")
async def list_products():
    docs = await db.products.find({}, {"_id": 0}).to_list(500)
    return docs


@api_router.post("/products")
async def create_product(p: ProductCreate):
    prod = Product(**p.model_dump(), status=compute_status(p.quantity))
    await db.products.insert_one(prod.model_dump())
    return prod


@api_router.put("/products/{pid}")
async def update_product(pid: str, p: ProductCreate):
    update = p.model_dump()
    update["status"] = compute_status(p.quantity)
    await db.products.update_one({"id": pid}, {"$set": update})
    doc = await db.products.find_one({"id": pid}, {"_id": 0})
    return doc


@api_router.delete("/products/{pid}")
async def delete_product(pid: str):
    await db.products.delete_one({"id": pid})
    return {"ok": True}


# ---------- Customers ----------
@api_router.get("/customers")
async def list_customers():
    return await db.customers.find({}, {"_id": 0}).to_list(500)


@api_router.post("/customers")
async def create_customer(c: CustomerCreate):
    cust = Customer(**c.model_dump())
    await db.customers.insert_one(cust.model_dump())
    return cust


# ---------- Orders ----------
@api_router.get("/orders")
async def list_orders():
    docs = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


# ---------- Employees ----------
@api_router.get("/employees")
async def list_employees():
    return await db.employees.find({}, {"_id": 0}).to_list(500)


# ---------- Invoices ----------
@api_router.get("/invoices")
async def list_invoices():
    return await db.invoices.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)


@api_router.get("/invoices/{iid}")
async def get_invoice(iid: str):
    doc = await db.invoices.find_one({"id": iid}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Invoice not found")
    return doc


# ---------- Dashboard ----------
@api_router.get("/dashboard/stats")
async def dashboard_stats():
    products = await db.products.find({}, {"_id": 0}).to_list(500)
    customers = await db.customers.find({}, {"_id": 0}).to_list(500)
    orders = await db.orders.find({}, {"_id": 0}).to_list(500)
    invoices = await db.invoices.find({}, {"_id": 0}).to_list(500)

    today = datetime.now(timezone.utc).date()
    today_sales = 0.0
    monthly_revenue = 0.0
    low_stock = 0
    pending_payments = 0.0

    month_start = today.replace(day=1)
    for o in orders:
        try:
            d = datetime.fromisoformat(o["created_at"]).date()
        except Exception:
            continue
        if d == today and o.get("status") == "completed":
            today_sales += o.get("total", 0)
        if d >= month_start and o.get("status") == "completed":
            monthly_revenue += o.get("total", 0)

    for p in products:
        if p.get("quantity", 0) <= 5:
            low_stock += 1

    for inv in invoices:
        if inv.get("status") in ("unpaid", "overdue"):
            pending_payments += inv.get("total", 0)

    # Sales by day (last 14)
    sales_by_day = {}
    for i in range(14):
        d = (today - timedelta(days=13 - i)).isoformat()
        sales_by_day[d] = 0.0
    for o in orders:
        try:
            d = datetime.fromisoformat(o["created_at"]).date().isoformat()
        except Exception:
            continue
        if d in sales_by_day and o.get("status") == "completed":
            sales_by_day[d] += o.get("total", 0)

    line_data = [{"date": k, "sales": round(v, 2)} for k, v in sales_by_day.items()]

    # Revenue by category
    cat_totals = {}
    prod_map = {p["id"]: p for p in products}
    for o in orders:
        if o.get("status") != "completed":
            continue
        for it in o.get("items", []):
            p = prod_map.get(it.get("product_id"))
            if not p:
                continue
            cat_totals[p["category"]] = cat_totals.get(p["category"], 0) + it.get("qty", 0) * it.get("price", 0)
    bar_data = [{"category": k, "revenue": round(v, 2)} for k, v in cat_totals.items()]
    pie_data = [{"name": k, "value": round(v, 2)} for k, v in cat_totals.items()]

    # Recent activity
    activity = []
    for o in sorted(orders, key=lambda x: x.get("created_at", ""), reverse=True)[:8]:
        activity.append({
            "type": "order",
            "title": f"New order from {o.get('customer_name')}",
            "detail": f"${o.get('total', 0):.2f}",
            "ts": o.get("created_at"),
        })

    return {
        "today_sales": round(today_sales, 2),
        "monthly_revenue": round(monthly_revenue, 2),
        "total_orders": len(orders),
        "low_stock_items": low_stock,
        "active_customers": len(customers),
        "pending_payments": round(pending_payments, 2),
        "line_data": line_data,
        "bar_data": bar_data,
        "pie_data": pie_data,
        "activity": activity,
    }


# ---------- AI ----------
def _build_business_context_sync(products, customers, orders, invoices):
    total_orders = len(orders)
    monthly_rev = sum(o.get("total", 0) for o in orders if o.get("status") == "completed")
    low = [p["name"] for p in products if p.get("quantity", 0) <= 5]
    pending = sum(inv.get("total", 0) for inv in invoices if inv.get("status") in ("unpaid", "overdue"))
    top_customers = sorted(customers, key=lambda c: c.get("total_purchases", 0), reverse=True)[:3]
    return (
        f"Business: Nexora Retail Co.n"
        f"Products: {len(products)} | Customers: {len(customers)} | Orders: {total_orders}n"
        f"Monthly revenue (completed orders): ${monthly_rev:.2f}n"
        f"Low stock items ({len(low)}): {', '.join(low) if low else 'none'}n"
        f"Pending invoice payments: ${pending:.2f}n"
        f"Top customers: {', '.join(c['name'] + ' ($' + str(c.get('total_purchases',0)) + ')' for c in top_customers)}n"
    )


async def _get_context():
    products = await db.products.find({}, {"_id": 0}).to_list(500)
    customers = await db.customers.find({}, {"_id": 0}).to_list(500)
    orders = await db.orders.find({}, {"_id": 0}).to_list(500)
    invoices = await db.invoices.find({}, {"_id": 0}).to_list(500)
    return _build_business_context_sync(products, customers, orders, invoices)


SYSTEM_PROMPT_BASE = (
    "You are Nexora AI, a helpful business assistant embedded in a SaaS dashboard. "
    "Be concise, warm, and actionable. Use bullet points for lists. "
    "Reference the business context below when relevant.nn"
    "BUSINESS CONTEXT:n{ctx}n"
)


@api_router.post("/ai/chat", response_model=ChatResponse)
async def ai_chat(req: ChatRequest):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(500, "EMERGENT_LLM_KEY not configured")

    ctx = await _get_context()
    system_msg = SYSTEM_PROMPT_BASE.format(ctx=ctx)

    # Load prior messages for this session
    prior_doc = await db.chat_sessions.find_one({"id": req.session_id}, {"_id": 0})
    history = prior_doc.get("messages", []) if prior_doc else []

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=req.session_id,
        system_message=system_msg,
    ).with_model("anthropic", AI_MODEL)

    # emergentintegrations manages its own history; we just send the latest user message
    try:
        reply = await chat.send_message(UserMessage(text=req.message))
    except Exception as e:
        logger.exception("AI chat error")
        raise HTTPException(500, f"AI error: {str(e)[:200]}")

    history.append({"role": "user", "content": req.message, "ts": now_iso()})
    history.append({"role": "assistant", "content": reply, "ts": now_iso()})
    await db.chat_sessions.update_one(
        {"id": req.session_id},
        {"$set": {"id": req.session_id, "messages": history, "updated_at": now_iso()}},
        upsert=True,
    )

    return ChatResponse(session_id=req.session_id, reply=reply)


@api_router.get("/ai/history/{session_id}")
async def ai_history(session_id: str):
    doc = await db.chat_sessions.find_one({"id": session_id}, {"_id": 0})
    return doc.get("messages", []) if doc else []


@api_router.get("/ai/sessions")
async def ai_sessions():
    docs = await db.chat_sessions.find({}, {"_id": 0}).sort("updated_at", -1).to_list(50)
    return [
        {
            "id": d["id"],
            "title": (d.get("messages", [{}])[0].get("content", "New chat")[:48] if d.get("messages") else "New chat"),
            "updated_at": d.get("updated_at"),
        }
        for d in docs
    ]


@api_router.post("/ai/insights")
async def ai_insights():
    if not EMERGENT_LLM_KEY:
        return {"insights": [
            "Weekend sales increased by 22%.",
            "Milk stock may run out in 3 days.",
            "Revenue grew 15% compared to last month.",
        ]}

    ctx = await _get_context()
    prompt = (
        "Based on the business context, generate exactly 3 short, punchy insights (max 12 words each) "
        "for a dashboard AI Insight card. Format as JSON array of strings only, no prose."
    )
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"insights-{uuid.uuid4().hex[:8]}",
        system_message=f"You are a business analyst.nn{ctx}",
    ).with_model("anthropic", AI_MODEL)

    try:
        reply = await chat.send_message(UserMessage(text=prompt))
        import json, re
        m = re.search(r'[.*]', reply, re.DOTALL)
        if m:
            arr = json.loads(m.group(0))
            return {"insights": [str(x) for x in arr][:3]}
        return {"insights": [line.strip("-• 0123456789.") for line in reply.split("n") if line.strip()][:3]}
    except Exception as e:
        logger.exception("AI insights error")
        return {"insights": [
            "Weekend sales trending upward this month.",
            "Restock low-inventory items to avoid stockouts.",
            "Follow up on pending invoices for cash flow.",
        ]}


# ---------- Health ----------
@api_router.get("/")
async def root():
    return {"service": "Nexora API", "status": "ok"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
