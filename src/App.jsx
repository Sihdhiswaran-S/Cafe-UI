import "./Style/theme.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { ToastProvider } from "./context/ToastContext";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

// customer app
import UserLayout from "./component/UserLayout";
import UserHomePage from "./component/UserHomePage";
import FoodPage from "./component/FoodPage";
import CartPage from "./component/CartPage";
import OrderPage from "./component/OrderPage";
import TrackPage from "./component/TrackPage";
import EBillPage from "./component/EBillPage";
import OrderConfirmedPage from "./component/OrderConfirmedPage";


// admin panel
import RequireAdmin from "./admin/components/RequireAdmin";
import AdminLayout from "./admin/AdminLayout";
import AdminSignIn from "./admin/pages/AdminSignIn";
import AdminSignUp from "./admin/pages/AdminSignUp";
import Dashboard from "./admin/pages/Dashboard";
import Orders from "./admin/pages/Orders";
import Menu from "./admin/pages/Menu";
import Customers from "./admin/pages/Customers";
import Settings from "./admin/pages/Settings";

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              {/* ---------- Customer ---------- */}
              <Route element={<UserLayout />}>
                <Route path="/" element={<UserHomePage />} />
                <Route
                  path="/food"
                  element={<Navigate to="/food/allItems" replace />}
                />
                <Route path="/food/:category" element={<FoodPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/order" element={<OrderPage />} />
                <Route path="/track" element={<TrackPage />} />
                <Route path="/ebill" element={<EBillPage />} />
                <Route path="/ebill/:orderId" element={<EBillPage />} />
                <Route
                  path="/order/confirmed/:orderId"
                  element={<OrderConfirmedPage />}
                />
              </Route>

              {/* ---------- Admin ---------- */}
              <Route path="/admin/signin" element={<AdminSignIn />} />
              <Route path="/admin/signup" element={<AdminSignUp />} />
              <Route
                path="/admin"
                element={
                  <RequireAdmin>
                    <AdminLayout />
                  </RequireAdmin>
                }>
                <Route index element={<Dashboard />} />
                <Route path="orders" element={<Orders />} />
                <Route path="menu" element={<Menu />} />
                <Route path="customers" element={<Customers />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
