import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import KpiCard from "@/components/KpiCard";
import { TrendingUp, Percent, Users, ShoppingBag } from "lucide-react";

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [range, setRange] = useState("14D");

  useEffect(() => {
    Promise.all([api.get("/dashboard/stats"), api.get("/orders")]).then(([s, o]) => {
      setStats(s.data); setOrders(o.data);
    });
  }, []);

  if (!stats) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-96 rounded-2xl" /></div>;

  const topProducts = {};
  orders.forEach((o) => o.items.forEach((it) => { topProducts[it.name] = (topProducts[it.name] || 0) + it.qty * it.price; }));
  const top = Object.entries(topProducts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, revenue]) => ({ name, revenue: Math.round(revenue) }));

  return (
    <div className="space-y-6" data-testid="analytics-page">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Analytics</div>
          <h1 className="mt-1 text-3xl md:text-4xl font-display font-semibold text-slate-900 tracking-tight">Business intelligence</h1>
          <p className="mt-1 text-slate-500 text-sm">KPIs, trends, and top performers</p>
        </div>
        <div className="flex gap-1.5 bg-white border border-slate-200 rounded-xl p-1">
          {["7D", "14D", "30D", "90D"].map((r) => (
            <button key={r} onClick={() => setRange(r)} data-testid={`analytics-range-${r}`} className={`text-xs px-3.5 py-1.5 rounded-lg font-medium transition ${range === r ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-50"}`}>{r}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard testId="an-kpi-revenue" label="Total Revenue" value={`$${stats.monthly_revenue.toLocaleString()}`} delta="+15.3%" icon={TrendingUp} accent="blue" />
        <KpiCard testId="an-kpi-margin" label="Profit Margin" value="32.4%" delta="+2.1%" icon={Percent} accent="emerald" />
        <KpiCard testId="an-kpi-customers" label="Customer Growth" value={stats.active_customers} delta="+8.7%" icon={Users} accent="violet" />
        <KpiCard testId="an-kpi-orders" label="Total Orders" value={stats.total_orders} delta="+4.2%" icon={ShoppingBag} accent="amber" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card-soft p-6 lg:col-span-2">
          <h3 className="font-display font-semibold text-slate-900">Revenue trend</h3>
          <p className="text-xs text-slate-500 mt-0.5">Daily revenue over selected range</p>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={stats.line_data}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Area type="monotone" dataKey="sales" stroke="#10B981" strokeWidth={2.5} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card-soft p-6">
          <h3 className="font-display font-semibold text-slate-900">Top products</h3>
          <p className="text-xs text-slate-500 mt-0.5">By revenue</p>
          <div className="mt-4 space-y-3">
            {top.map((p, i) => (
              <div key={p.name}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-700 font-medium truncate">{p.name}</span>
                  <span className="text-slate-900 font-semibold ml-2">${p.revenue.toLocaleString()}</span>
                </div>
                <div className="mt-1.5 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full" style={{ width: `${top[0] ? (p.revenue / top[0].revenue) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-soft p-6">
        <h3 className="font-display font-semibold text-slate-900">Revenue by category</h3>
        <p className="text-xs text-slate-500 mt-0.5">Breakdown across the store</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={stats.bar_data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
            <Bar dataKey="revenue" fill="#2563EB" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
