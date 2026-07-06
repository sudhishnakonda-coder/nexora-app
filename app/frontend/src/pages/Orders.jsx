import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

const StatusPill = ({ s }) => {
  const map = {
    completed: "bg-emerald-50 text-emerald-700 border-emerald-100",
    pending: "bg-amber-50 text-amber-700 border-amber-100",
    cancelled: "bg-rose-50 text-rose-700 border-rose-100",
  };
  return <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full border ${map[s] || ""}`}>{s}</span>;
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get("/orders").then((r) => setOrders(r.data)).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6" data-testid="orders-page">
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Orders</div>
        <h1 className="mt-1 text-3xl md:text-4xl font-display font-semibold text-slate-900 tracking-tight">All orders</h1>
        <p className="mt-1 text-slate-500 text-sm">{orders.length} total orders</p>
      </div>

      <div className="card-soft !p-0 overflow-hidden">
        {loading ? <div className="p-6 space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div> : (
          <table className="w-full">
            <thead className="bg-slate-50/60 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="text-left font-semibold px-6 py-3.5">Order #</th>
                <th className="text-left font-semibold px-4 py-3.5">Customer</th>
                <th className="text-left font-semibold px-4 py-3.5">Items</th>
                <th className="text-left font-semibold px-4 py-3.5">Total</th>
                <th className="text-left font-semibold px-4 py-3.5">Status</th>
                <th className="text-left font-semibold px-4 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-slate-100 hover:bg-slate-50/60 transition">
                  <td className="px-6 py-4 text-sm font-mono text-slate-500">#{o.id.slice(0, 8)}</td>
                  <td className="px-4 py-4 text-sm font-medium text-slate-800">{o.customer_name}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{o.items.map(i => `${i.name} × ${i.qty}`).join(", ")}</td>
                  <td className="px-4 py-4 text-sm font-semibold text-slate-900">${o.total.toFixed(2)}</td>
                  <td className="px-4 py-4"><StatusPill s={o.status} /></td>
                  <td className="px-4 py-4 text-xs text-slate-500">{new Date(o.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
