import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function KpiCard({ label, value, delta, icon: Icon, accent = "blue", testId, index = 0 }) {
  const accents = {
    blue: "from-blue-500/10 to-blue-500/0 text-blue-600",
    emerald: "from-emerald-500/10 to-emerald-500/0 text-emerald-600",
    amber: "from-amber-500/10 to-amber-500/0 text-amber-600",
    rose: "from-rose-500/10 to-rose-500/0 text-rose-600",
    violet: "from-violet-500/10 to-violet-500/0 text-violet-600",
    slate: "from-slate-500/10 to-slate-500/0 text-slate-600",
  };
  const isUp = (delta || "").startsWith("+");
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      data-testid={testId}
      className="card-soft p-5 relative overflow-hidden"
    >
      <div className={`absolute -top-8 -right-8 w-32 h-32 rounded-full bg-gradient-to-br ${accents[accent]} blur-xl opacity-60`} />
      <div className="flex items-start justify-between relative">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</div>
          <div className="mt-3 text-3xl font-display font-semibold text-slate-900 tracking-tight">{value}</div>
          {delta && (
            <div className={`mt-2 inline-flex items-center gap-1 text-xs font-medium ${isUp ? "text-emerald-600" : "text-rose-600"}`}>
              {isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />} {delta}
              <span className="text-slate-400 ml-1 font-normal">vs last week</span>
            </div>
          )}
        </div>
        <div className={`w-11 h-11 rounded-xl bg-white/70 border border-slate-100 flex items-center justify-center ${accents[accent].split(" ").pop()}`}>
          {Icon && <Icon size={18} />}
        </div>
      </div>
    </motion.div>
  );
}