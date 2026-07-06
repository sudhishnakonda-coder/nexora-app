import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const emptyForm = { name: "", category: "", quantity: 0, price: 0, image: "" };

const StatusBadge = ({ status }) => {
  const map = {
    in_stock: "bg-emerald-50 text-emerald-700 border-emerald-100",
    low_stock: "bg-amber-50 text-amber-700 border-amber-100",
    out_of_stock: "bg-rose-50 text-rose-700 border-rose-100",
  };
  const label = { in_stock: "In stock", low_stock: "Low stock", out_of_stock: "Out of stock" }[status];
  return <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border ${map[status]}`}>{status === "low_stock" && <AlertTriangle size={10} />}{label}</span>;
};

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  const load = () => api.get("/products").then((r) => setProducts(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const open = (p) => {
    setEditing(p);
    setForm(p ? { name: p.name, category: p.category, quantity: p.quantity, price: p.price, image: p.image || "" } : emptyForm);
    setShowForm(true);
  };

  const save = async () => {
    try {
      const payload = { ...form, quantity: Number(form.quantity), price: Number(form.price) };
      if (editing) {
        await api.put(`/products/${editing.id}`, payload);
        toast.success("Product updated");
      } else {
        await api.post("/products", payload);
        toast.success("Product added");
      }
      setShowForm(false);
      load();
    } catch { toast.error("Save failed"); }
  };

  const remove = async () => {
    try {
      await api.delete(`/products/${deleteId}`);
      toast.success("Product deleted");
      setDeleteId(null);
      load();
    } catch { toast.error("Delete failed"); }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6" data-testid="inventory-page">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Inventory</div>
          <h1 className="mt-1 text-3xl md:text-4xl font-display font-semibold text-slate-900 tracking-tight">Products</h1>
          <p className="mt-1 text-slate-500 text-sm">{products.length} items · {products.filter(p => p.quantity <= 5).length} low-stock alerts</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              data-testid="inventory-search"
              className="pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none w-64"
            />
          </div>
          <button
            onClick={() => open(null)}
            data-testid="inventory-add-product-btn"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl px-4 py-2.5 shadow-lg shadow-blue-600/20 transition active:scale-95"
          >
            <Plus size={16} /> Add product
          </button>
        </div>
      </div>

      <div className="card-soft overflow-hidden !p-0" data-testid="inventory-table">
        <table className="w-full">
          <thead className="bg-slate-50/60 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="text-left font-semibold px-6 py-3.5">Product</th>
              <th className="text-left font-semibold px-4 py-3.5">Category</th>
              <th className="text-left font-semibold px-4 py-3.5">Quantity</th>
              <th className="text-left font-semibold px-4 py-3.5">Price</th>
              <th className="text-left font-semibold px-4 py-3.5">Status</th>
              <th className="text-right font-semibold px-6 py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-t border-slate-100">
                <td colSpan={6} className="px-6 py-4"><div className="h-8 bg-slate-100 animate-pulse rounded-lg" /></td>
              </tr>
            )) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-16 text-center text-slate-400 text-sm">No products found</td></tr>
            ) : filtered.map((p, i) => (
              <motion.tr
                key={p.id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                className={`border-t border-slate-100 hover:bg-slate-50/60 transition ${p.quantity <= 5 ? "bg-amber-50/30" : ""}`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {p.image ? (
                      <img src={p.image} alt={p.name} className="w-11 h-11 rounded-xl object-cover border border-slate-100" />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-xs text-slate-400">IMG</div>
                    )}
                    <div className="font-medium text-slate-800">{p.name}</div>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm text-slate-600">{p.category}</td>
                <td className="px-4 py-4 text-sm text-slate-800 font-medium">{p.quantity}</td>
                <td className="px-4 py-4 text-sm text-slate-800 font-medium">${p.price.toFixed(2)}</td>
                <td className="px-4 py-4"><StatusBadge status={p.status} /></td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => open(p)} data-testid={`edit-product-${p.id}`} className="p-2 rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteId(p.id)} data-testid={`delete-product-${p.id}`} className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"><Trash2 size={14} /></button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent data-testid="product-form-dialog">
          <DialogHeader>
            <DialogTitle className="font-display">{editing ? "Edit product" : "New product"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {[
              { k: "name", label: "Product name", type: "text" },
              { k: "category", label: "Category", type: "text" },
              { k: "quantity", label: "Quantity", type: "number" },
              { k: "price", label: "Price (USD)", type: "number" },
              { k: "image", label: "Image URL", type: "text" },
            ].map((f) => (
              <div key={f.k}>
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{f.label}</label>
                <input
                  type={f.type} value={form[f.k]}
                  onChange={(e) => setForm({ ...form, [f.k]: e.target.value })}
                  data-testid={`product-form-${f.k}`}
                  className="mt-1.5 w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm rounded-xl border border-slate-200 hover:bg-slate-50">Cancel</button>
            <button onClick={save} data-testid="product-form-save" className="px-4 py-2 text-sm rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20">Save</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent data-testid="delete-confirm-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction data-testid="delete-confirm-btn" onClick={remove} className="bg-rose-600 hover:bg-rose-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

