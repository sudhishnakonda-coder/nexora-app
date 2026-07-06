import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Download, QrCode, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

const StatusPill = ({ s }) => {
  const map = {
    paid: "bg-emerald-50 text-emerald-700 border-emerald-100",
    unpaid: "bg-amber-50 text-amber-700 border-amber-100",
    overdue: "bg-rose-50 text-rose-700 border-rose-100",
  };
  return <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full border capitalize ${map[s]}`}>{s}</span>;
};

export default function Billing() {
  const [invoices, setInvoices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/invoices").then((r) => {
      setInvoices(r.data);
      setSelected(r.data[0] || null);
    }).finally(() => setLoading(false));
  }, []);

  const downloadPdf = () => {
    // Simple print-to-PDF fallback
    window.print();
    toast.success("PDF ready — use browser print dialog");
  };

  return (
    <div className="space-y-6" data-testid="billing-page">
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Billing</div>
        <h1 className="mt-1 text-3xl md:text-4xl font-display font-semibold text-slate-900 tracking-tight">Invoices</h1>
        <p className="mt-1 text-slate-500 text-sm">Manage payments and generate polished invoices</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Invoice list */}
        <div className="lg:col-span-2 space-y-3">
          {loading ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />) : invoices.map((inv, i) => (
            <motion.button
              key={inv.id}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
              onClick={() => setSelected(inv)}
              data-testid={`invoice-list-item-${inv.id}`}
              className={`w-full text-left card-soft p-4 flex items-center justify-between ${selected?.id === inv.id ? "ring-2 ring-blue-500/40 border-blue-200" : ""}`}
            >
              <div>
                <div className="font-mono text-xs text-slate-500">{inv.invoice_no}</div>
                <div className="mt-1 font-medium text-slate-800">{inv.customer_name}</div>
                <div className="text-xs text-slate-500 mt-0.5">Due {new Date(inv.due_date).toLocaleDateString()}</div>
              </div>
              <div className="text-right">
                <div className="font-display font-semibold text-slate-900">${inv.total.toFixed(2)}</div>
                <div className="mt-1"><StatusPill s={inv.status} /></div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Invoice preview */}
        <div className="lg:col-span-3">
          {selected && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-soft !p-0 overflow-hidden" data-testid="invoice-preview">
              <div className="p-8 md:p-10 bg-white">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center">
                      <Sparkles size={18} className="text-white" />
                    </div>
                    <div>
                      <div className="font-display font-semibold text-slate-900">Nexora Retail Co.</div>
                      <div className="text-xs text-slate-500">123 Market St, SF, CA</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">Invoice</div>
                    <div className="font-mono text-slate-900 mt-1">{selected.invoice_no}</div>
                  </div>
                </div>

                <div className="mt-10 grid grid-cols-2 gap-6">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Bill to</div>
                    <div className="mt-2 font-medium text-slate-900">{selected.customer_name}</div>
                    <div className="text-sm text-slate-500 mt-0.5">Customer</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Due date</div>
                    <div className="mt-2 font-medium text-slate-900">{new Date(selected.due_date).toLocaleDateString()}</div>
                    <div className="mt-1"><StatusPill s={selected.status} /></div>
                  </div>
                </div>

                <table className="mt-8 w-full">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold border-b border-slate-200">
                      <th className="text-left py-3">Item</th>
                      <th className="text-right py-3">Qty</th>
                      <th className="text-right py-3">Price</th>
                      <th className="text-right py-3">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.items.map((it, i) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="py-3 text-sm text-slate-800">{it.name}</td>
                        <td className="py-3 text-sm text-right text-slate-600">{it.qty}</td>
                        <td className="py-3 text-sm text-right text-slate-600">${it.price.toFixed(2)}</td>
                        <td className="py-3 text-sm text-right font-medium text-slate-900">${(it.qty * it.price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-6 flex justify-end">
                  <div className="w-64 space-y-2 text-sm">
                    <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>${selected.subtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between text-slate-600"><span>Tax (10%)</span><span>${selected.tax.toFixed(2)}</span></div>
                    <div className="flex justify-between pt-2 border-t border-slate-200 text-lg font-display font-semibold text-slate-900"><span>Total</span><span>${selected.total.toFixed(2)}</span></div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-6 flex items-center justify-between border-t border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
                    <QrCode size={48} className="text-slate-800" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">Pay via QR</div>
                    <div className="text-sm text-slate-700 mt-1 max-w-xs">Scan to pay instantly with your preferred wallet.</div>
                  </div>
                </div>
                <button onClick={downloadPdf} data-testid="invoice-generate-pdf-btn" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl px-5 py-3 shadow-lg shadow-blue-600/20 transition active:scale-95">
                  <Download size={16} /> Generate PDF
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
