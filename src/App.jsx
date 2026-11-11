import { HashRouter, Navigate, Route, Routes, Link } from "react-router";
import ErrorBoundary from "./components/ErrorBoundary";
import CartPage from "./features/cart/CartPage";
import CheckoutPage, { ReceiptPage } from "./features/checkout/CheckoutPage";
import AdminLayout, { RequireAdmin } from "./features/admin/AdminLayout";
import AdminDashboard from "./features/admin/AdminDashboard";
import ProductsPage from "./features/admin/ProductsPage";
import UsersPage from "./features/admin/UsersPage";
const legacyRoutes = {
  "/carrito/carrito.html": "/carrito",
  "/checkout/checkout.html": "/checkout",
  "/admin/admin.html": "/admin",
  "/admin/productos-admin.html": "/admin/productos",
  "/admin/usuarios-admin.html": "/admin/usuarios",
};
function NotFound() {
  return (
    <main className="container py-5">
      <h1>Página no encontrada</h1>
      <Link to="/carrito">Volver al carrito</Link>
    </main>
  );
}
// FeatureRoutes se puede montar dentro del Router compartido durante la integración.
export function FeatureRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            replace
            to={legacyRoutes[window.location.pathname] || "/carrito"}
          />
        }
      />
      <Route path="/carrito" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/checkout/orden/:id" element={<ReceiptPage />} />
      <Route path="/admin" element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="productos" element={<ProductsPage />} />
          <Route path="usuarios" element={<UsersPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
export default function App() {
  return (
    <HashRouter>
      <ErrorBoundary>
        <FeatureRoutes />
      </ErrorBoundary>
    </HashRouter>
  );
}
