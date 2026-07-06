import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Mail, Lock } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function Login() {
  const { user, login, loading } = useAuth();
  const [email, setEmail] = useState("demo@nexora.app");
  const [password, setPassword] = useState("demo1234");
  const navigate = useNavigate();

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success("Welcome back to Nexora");
      navigate("");
    } catch {
      toast.error("Sign in failed");
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left form */}
      <div className="flex-1 flex items-center justify-center px-6 md:px-16 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="flex items-center gap-2.5 mb-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center shadow-lg shadow-blue-600/30">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <div className="font-display font-semibold text-slate-900 text-xl leading-none">Nexora</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Business OS</div>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-display font-semibold text-slate-900 tracking-tight">
            Welcome back
          </h1>
          <p className="mt-3 text-slate-500 text-base leading-relaxed">
            Sign in to manage your business smarter with AI.
          </p>

          <form onSubmit={handleSubmit} className="mt-10 space-y-5" data-testid="login-form">
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Email</label>
              <div className="mt-2 relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="login-email-input"
                  className="w-full pl-11 pr-4 py-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                  placeholder="you@company.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Password</label>
              <div className="mt-2 relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  data-testid="login-password-input"
                  className="w-full pl-11 pr-4 py-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600">
                <input type="checkbox" defaultChecked className="rounded" /> Remember me
              </label>
              <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">Forgot password?</a>
            </div>

            <button
              type="submit"
              disabled={loading}
              data-testid="login-submit-btn"
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign in"}
              <ArrowRight size={16} />
            </button>

            <div className="relative py-3">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-3 text-slate-400 tracking-widest">or</span></div>
            </div>

            <button
              type="button"
              data-testid="login-google-btn"
              onClick={() => toast.info("Google Sign-In is a demo placeholder")}
              className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-3.5 rounded-xl transition"
            >
              <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.2 1.6L19.5 3.3C17.4 1.3 14.9 0 12 0 7.4 0 3.4 2.6 1.4 6.4l3.8 3C6.2 6.7 8.9 5 12 5z"/><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.7-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/><path fill="#FBBC05" d="M5.2 14.6C4.9 13.8 4.8 12.9 4.8 12s.1-1.8.4-2.6l-3.8-3C.5 8.2 0 10.1 0 12s.5 3.8 1.4 5.6l3.8-3z"/><path fill="#34A853" d="M12 24c3 0 5.5-1 7.3-2.7l-3.7-2.9c-1 .7-2.3 1.1-3.6 1.1-3.1 0-5.8-1.7-6.8-4.4l-3.8 3C3.4 21.4 7.4 24 12 24z"/></svg>
              Continue with Google
            </button>
          </form>

          <p className="mt-8 text-xs text-slate-500 text-center">
            Demo credentials pre-filled · Any email/password works
          </p>
        </motion.div>
      </div>

      {/* Right hero */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-slate-950">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-70"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1714715362537-4aa538a6f0ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwzfHxhYnN0cmFjdCUyMDNkJTIwZ2VvbWV0cnklMjBibHVlJTIwbW9kZXJufGVufDB8fHx8MTc4MzAwNjc4OHww&ixlib=rb-4.1.0&q=85)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/60 via-slate-900/60 to-emerald-900/40 hero-grain" />

        <div className="relative z-10 flex flex-col justify-end p-14 text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 text-xs font-medium">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              AI-powered forecasting live
            </div>
            <h2 className="mt-6 text-4xl md:text-5xl font-display font-semibold leading-tight tracking-tight max-w-lg">
              Manage your business smarter with AI.
            </h2>
            <p className="mt-4 text-white/70 max-w-md leading-relaxed">
              Real-time insights, automated inventory alerts, and an AI copilot — all in one premium workspace.
            </p>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
              {[
                { k: "12k+", v: "Businesses" },
                { k: "$4.2B", v: "Managed" },
                { k: "99.9%", v: "Uptime" },
              ].map((s) => (
                <div key={s.k}>
                  <div className="text-2xl font-display font-semibold">{s.k}</div>
                  <div className="text-xs text-white/60 mt-1">{s.v}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
