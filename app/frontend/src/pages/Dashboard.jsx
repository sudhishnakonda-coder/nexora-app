import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  DollarSign, TrendingUp, ShoppingBag, AlertTriangle, Users, CreditCard, Sparkles, RefreshCw,
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from "recharts";
import { api } from "@/lib/api";
import KpiCard from "@/components/KpiCard";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const CHART_COLORS = ["#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#06B6D4"];

function currency(n) {
  return `$${(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [insights, setInsights] = useState([]);
  const [insightsLoading, setInsightsLoading] = useState(false);

  const loadStats = () => api.get("/dashboard/stats").then((r) => setStats(r.data));
  const loadInsights = async () => {
    setInsightsLoading(true);
    try {
      const { data } = await api.post("/ai/insights");
      setInsights(data.insights || []);
    } catch {
      toast.error("Failed to load AI insights");
    } finally {
      setInsightsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
    loadInsights();
  }, []);

  if (!stats) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Overview</div>
          <h1 className="mt-1 text-3xl md:text-4xl font-display font-semibold text-slate-900 tracking-tight">Good morning, Alex 👋</h1>
          <p className="mt-1 text-slate-500 text-sm">Here&apos;s what&apos;s happening across your business today.</p>
        </div>
        <button
          onClick={() => { loadStats(); loadInsights(); }}
          data-testid="dashboard-refresh-btn"
          className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-sm font-medium rounded-xl px-4 py-2.5 hover:bg-slate-50 transition"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard testId="kpi-today-sales" label="Today's Sales" value={currency(stats.today_sales)} delta="+12.4%" icon={DollarSign} accent="blue" index={0} />
        <KpiCard testId="kpi-monthly-revenue" label="Monthly Revenue" value={currency(stats.monthly_revenue)} delta="+8.1%" icon={TrendingUp} accent="emerald" index={1} />
        <KpiCard testId="kpi-total-orders" label="Total Orders" value={stats.total_orders} delta="+3.2%" icon={ShoppingBag} accent="violet" index={2} />
        <KpiCard testId="kpi-low-stock" label="Low Stock Items" value={stats.low_stock_items} delta="-2" icon={AlertTriangle} accent="amber" index={3} />
        <KpiCard testId="kpi-active-customers" label="Active Customers" value={stats.active_customers} delta="+5.7%" icon={Users} accent="slate" index={4} />
        <KpiCard testId="kpi-pending-payments" label="Pending Payments" value={currency(stats.pending_payments)} delta="-1.2%" icon={CreditCard} accent="rose" index={5} />
      </div>

      {/* AI Insight */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        data-testid="ai-insight-card"
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-emerald-600 p-6 md:p-8 text-white shadow-lg shadow-blue-600/20"
      >
        <div className="absolute inset-0 hero-grain opacity-70" />
        <div className="relative flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur border border-white/20 flex items-center justify-center">
            <Sparkles size={20} />
          </div>
          <div className="flex-1">
            <div className="text-xs uppercase tracking-widest opacity-80">Nexora AI Insights</div>
            <h3 className="mt-1 text-xl font-display font-semibold">Smart summary for today</h3>
            <ul className="mt-4 space-y-2">
              {(insightsLoading ? Array(3).fill(null) : insights).map((it, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-white/90">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0" />
                  {it || <span className="inline-block h-4 w-64 bg-white/20 animate-pulse rounded" />}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card-soft p-6 lg:col-span-2" data-testid="chart-sales-line">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-semibold text-slate-900">Sales trend</h3>
              <p className="text-xs text-slate-500 mt-0.5">Last 14 days</p>
            </div>
            <div className="flex gap-1.5">
              {["14D", "30D", "90D"].map((r, i) => (
                <button key={r} className={`text-xs px-3 py-1.5 rounded-lg font-medium ${i === 0 ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-100"}`}>{r}</button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={stats.line_data}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 8px 24px -8px rgba(0,0,0,0.1)" }} />
              <Line type="monotone" dataKey="sales" stroke="#2563EB" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card-soft p-6" data-testid="chart-distribution-pie">
          <h3 className="font-display font-semibold text-slate-900">Category mix</h3>
          <p className="text-xs text-slate-500 mt-0.5">Revenue share</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats.pie_data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                {stats.pie_data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {stats.pie_data.slice(0, 5).map((c, i) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  <span className="text-slate-600">{c.name}</span>
                </div>
                <span className="font-medium text-slate-900">{currency(c.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar + Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card-soft p-6 lg:col-span-2" data-testid="chart-revenue-bar">
          <h3 className="font-display font-semibold text-slate-900">Revenue by category</h3>
          <p className="text-xs text-slate-500 mt-0.5">Completed orders</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.bar_data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Bar dataKey="revenue" fill="#10B981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card-soft p-6" data-testid="activity-timeline">
          <h3 className="font-display font-semibold text-slate-900">Recent activity</h3>
          <p className="text-xs text-slate-500 mt-0.5">Latest across store</p>
          <div className="mt-4 space-y-3">
            {stats.activity.map((a, i) => (
              <div key={i} className="flex items-start gap-3 text-sm">
                <div className="mt-1 w-2 h-2 rounded-full bg-blue-500 ring-4 ring-blue-500/10 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-slate-800 font-medium truncate">{a.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{new Date(a.ts).toLocaleString()}</div>
                </div>
                <div className="text-sm font-semibold text-emerald-600">{a.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
