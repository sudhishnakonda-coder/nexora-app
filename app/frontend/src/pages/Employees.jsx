import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

export default function Employees() {
  const [emps, setEmps] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get("/employees").then((r) => setEmps(r.data)).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6" data-testid="employees-page">
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Team</div>
        <h1 className="mt-1 text-3xl md:text-4xl font-display font-semibold text-slate-900 tracking-tight">Employees</h1>
        <p className="mt-1 text-slate-500 text-sm">{emps.length} team members on payroll</p>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {emps.map((e, i) => (
            <motion.div key={e.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card-soft p-6">
              <div className="flex items-center gap-4">
                <Avatar className="w-14 h-14"><AvatarImage src={e.avatar} /><AvatarFallback>{e.name[0]}</AvatarFallback></Avatar>
                <div>
                  <div className="font-display font-semibold text-slate-900">{e.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{e.role}</div>
                </div>
                <span className="ml-auto text-[10px] uppercase tracking-wider font-semibold bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full">{e.status}</span>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Email</div>
                  <div className="text-sm text-slate-700 mt-0.5 truncate">{e.email}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold text-right">Salary</div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">${e.salary.toLocaleString()}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
