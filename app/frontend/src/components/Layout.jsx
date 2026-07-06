import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  LayoutDashboard, Package, ShoppingCart, Users, UserCog,
  Receipt, LineChart, Sparkles, Settings as SettingsIcon,
  Search, Bell, LogOut, Menu, X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true, id: "dashboard" },
  { to: "/inventory", label: "Inventory", icon: Package, id: "inventory" },
  { to: "/orders", label: "Orders", icon: ShoppingCart, id: "orders" },
  { to: "/customers", label: "Customers", icon: Users, id: "customers" },
  { to: "/employees", label: "Employees", icon: UserCog, id: "employees" },
  { to: "/billing", label: "Billing", icon: Receipt, id: "billing" },
  { to: "/analytics", label: "Analytics", icon: LineChart, id: "analytics" },
  { to: "/ai", label: "AI Assistant", icon: Sparkles, id: "ai-assistant" },
  { to: "/settings", label: "Settings", icon: SettingsIcon, id: "settings" },
];

function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        data-testid="app-sidebar"
        className={`fixed lg:sticky top-0 z-50 h-screen w-72 bg-white/70 backdrop-blur-xl border-r border-slate-200/70 flex flex-col transition-transform duration-300
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        <div className="h-16 flex items-center px-6 border-b border-slate-200/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center shadow-md shadow-blue-600/30">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <div className="font-display font-semibold text-slate-900 text-lg leading-none">Nexora</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Business OS</div>
            </div>
          </div>
          <button
            className="ml-auto lg:hidden text-slate-500"
            onClick={onClose}
            data-testid="sidebar-close-btn"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Workspace</div>
          {NAV.map(({ to, label, icon: Icon, end, id }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              data-testid={`sidebar-nav-${id}`}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? "bg-white text-blue-600 shadow-sm border border-slate-200/70"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"} />
                  <span>{label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-dot"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200/60">
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 p-4 text-white">
            <div className="text-xs uppercase tracking-wider opacity-80">Pro Plan</div>
            <div className="text-sm font-medium mt-1">Unlock advanced AI forecasting</div>
            <button
              data-testid="sidebar-upgrade-btn"
              className="mt-3 w-full text-xs font-semibold bg-white/20 hover:bg-white/30 backdrop-blur rounded-lg py-2 transition"
            >
              Upgrade →
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Topbar({ onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header
      data-testid="app-topbar"
      className="sticky top-0 z-30 h-16 backdrop-blur-xl bg-white/75 border-b border-slate-200/60 flex items-center gap-4 px-4 md:px-8"
    >
      <button
        className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600"
        onClick={onMenu}
        data-testid="topbar-menu-btn"
      >
        <Menu size={20} />
      </button>

      <div className="hidden md:flex items-center gap-2 text-sm text-slate-500">
        <span className="font-medium text-slate-700">{user?.business || "Nexora Retail Co."}</span>
        <span className="text-slate-300">/</span>
        <span>Workspace</span>
      </div>

      <div className="flex-1 max-w-md ml-auto">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            data-testid="topbar-search"
            placeholder="Search products, customers, orders…"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-100/70 border border-transparent rounded-xl focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
          />
          <kbd className="hidden md:inline absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-mono border border-slate-200 rounded px-1.5 py-0.5 bg-white">⌘K</kbd>
        </div>
      </div>

      <button
        data-testid="topbar-notifications"
        className="relative p-2.5 rounded-xl hover:bg-slate-100 text-slate-600 transition"
      >
        <Bell size={18} />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button data-testid="topbar-user-menu" className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-100 transition">
            <Avatar className="w-8 h-8">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback>{user?.name?.[0] || "U"}</AvatarFallback>
            </Avatar>
            <div className="hidden md:block text-left">
              <div className="text-sm font-medium text-slate-800 leading-none">{user?.name}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{user?.email}</div>
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem data-testid="menu-settings" onClick={() => navigate("/settings")}>
            <SettingsIcon size={14} className="mr-2" /> Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem data-testid="menu-logout" onClick={() => { logout(); navigate("/login"); }} className="text-red-600">
            <LogOut size={14} className="mr-2" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}