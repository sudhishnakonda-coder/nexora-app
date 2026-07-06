import { BrowserRouter, Routes, Route, Navigate } from \"react-router-dom\";
import { AuthProvider, useAuth } from \"@/contexts/AuthContext\";
import { Toaster } from \"sonner\";
import Layout from \"@/components/Layout\";
import Login from \"@/pages/Login\";
import Dashboard from \"@/pages/Dashboard\";
import Inventory from \"@/pages/Inventory\";
import Orders from \"@/pages/Orders\";
import Customers from \"@/pages/Customers\";
import Employees from \"@/pages/Employees\";
import Billing from \"@/pages/Billing\";
import Analytics from \"@/pages/Analytics\";
import AiAssistant from \"@/pages/AiAssistant\";
import Settings from \"@/pages/Settings\";

function Protected({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to=\"/login\" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path=\"/login\" element={<Login />} />
      <Route
        path=\"/\"
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path=\"inventory\" element={<Inventory />} />
        <Route path=\"orders\" element={<Orders />} />
        <Route path=\"customers\" element={<Customers />} />
        <Route path=\"employees\" element={<Employees />} />
        <Route path=\"billing\" element={<Billing />} />
        <Route path=\"analytics\" element={<Analytics />} />
        <Route path=\"ai\" element={<AiAssistant />} />
        <Route path=\"settings\" element={<Settings />} />
      </Route>
      <Route path=\"*\" element={<Navigate to=\"/\" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="/top-right/" richColors closeButton />
      </AuthProvider>
    </BrowserRouter>
  );
}
