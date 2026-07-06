import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { motion } from "framer-motion";
import { Mail, Phone, Star } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/customers"), api.get("/orders")]).then(([c, o]) => {
      setCustomers(c.data); setOrders(o.data);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6" data-testid="customers-page">
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Customers</div>
        <h1 className="mt-1 text-3xl md:text-4xl font-display font-semibold text-slate-900 tracking-tight">Customer directory</h1>
        <p className="mt-1 text-slate-500 text-sm">{customers.length} loyal customers · sorted by lifetime value</p>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {customers.map((c, i) => {
            const recent = orders.filter((o) => o.customer_id === c.id).slice(0, 3);
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="card-soft p-6"
                data-testid={`customer-card-${c.id}`}
              >
                <div className="flex items-center gap-4">
                  <Avatar className="w-14 h-14">
                    <AvatarImage src={c.avatar} />
                    <AvatarFallback>{c.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="font-display font-semibold text-slate-900 truncate">{c.name}</div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-emerald-600 font-medium">
                      <Star size={11} className="fill-emerald-500 text-emerald-500" />
                      {c.loyalty_points.toLocaleString()} pts
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2"><Mail size={12} className="text-slate-400" /> {c.email}</div>
                  <div className="flex items-center gap-2"><Phone size={12} className="text-slate-400" /> {c.phone}</div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Total spent</div>
                    <div className="text-lg font-display font-semibold text-slate-900 mt-0.5">${c.total_purchases.toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Recent</div>
                    <div className="text-sm font-medium text-slate-700 mt-0.5">{recent.length} orders</div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
