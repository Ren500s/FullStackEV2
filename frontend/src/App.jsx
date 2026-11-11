import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Login from './Login';
import Registro from './Registro';
import { cerrarSesion } from './auth';
import { KEYS } from './services/storage';
import { useStored } from './services/useStored';
import ErrorBoundary from './components/ErrorBoundary';
import CartPage from './features/cart/CartPage';
import CheckoutPage, { ReceiptPage } from './features/checkout/CheckoutPage';
import AdminLayout, { RequireAdmin } from './features/admin/AdminLayout';
import AdminDashboard from './features/admin/AdminDashboard';
import ProductsPage from './features/admin/ProductsPage';
import UsersPage from './features/admin/UsersPage';
import PublicLayout from './features/store/PublicLayout';
import HomePage from './features/home/HomePage';
import CatalogPage from './features/catalog/CatalogPage';
import ProductDetailPage from './features/catalog/ProductDetailPage';

function Cuenta() {
  const { value: sesion } = useStored(KEYS.user);
  const navigate = useNavigate();
  const [error, setError] = useState('');
  if (!sesion) return <Navigate to="/login" replace />;
  function salir() {
    try { cerrarSesion(); navigate('/login', { replace: true }); }
    catch { setError('No se pudo cerrar la sesión. Revisa el almacenamiento del navegador.'); }
  }
  return <main className="auth-page"><section className="auth-card">
    <p className="marca">Level Up Gamer</p><h1>Bienvenido, {sesion.nombre}</h1>
    <p>Has iniciado sesión como {sesion.rol || 'Cliente'}.</p><p>{sesion.correo}</p>
    <nav className="d-flex flex-wrap gap-3 mb-3" aria-label="Mi cuenta">
      <Link to="/">Inicio</Link><Link to="/productos">Catálogo</Link>
      <Link to="/carrito">Ir al carrito</Link>
      {sesion.rol === 'Administrador' && <Link to="/admin">Panel administrador</Link>}
    </nav>
    <button onClick={salir}>Cerrar sesión</button>{error && <p role="alert">{error}</p>}
  </section></main>;
}
function NotFound() {
  return <main className="auth-page"><section className="auth-card">
    <h1>Página no encontrada</h1><Link to="/">Volver al inicio</Link>
  </section></main>;
}
export function AppRoutes() {
  return <Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/productos" element={<CatalogPage />} />
      <Route path="/productos/:id" element={<ProductDetailPage />} />
    </Route>
    <Route path="/index.html" element={<Navigate to="/" replace />} />
    <Route path="/productos/productos.html" element={<Navigate to="/productos" replace />} />
    <Route path="/login" element={<Login />} />
    <Route path="/registro" element={<Registro />} />
    <Route path="/cuenta" element={<Cuenta />} />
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
    <Route path="/login/login.html" element={<Navigate to="/login" replace />} />
    <Route path="/registro/registro.html" element={<Navigate to="/registro" replace />} />
    <Route path="/carrito/carrito.html" element={<Navigate to="/carrito" replace />} />
    <Route path="/checkout/checkout.html" element={<Navigate to="/checkout" replace />} />
    <Route path="/admin/admin.html" element={<Navigate to="/admin" replace />} />
    <Route path="/admin/productos-admin.html" element={<Navigate to="/admin/productos" replace />} />
    <Route path="/admin/usuarios-admin.html" element={<Navigate to="/admin/usuarios" replace />} />
    <Route path="*" element={<NotFound />} />
  </Routes>;
}
export default function App() {
  return <BrowserRouter><ErrorBoundary><AppRoutes /></ErrorBoundary></BrowserRouter>;
}
