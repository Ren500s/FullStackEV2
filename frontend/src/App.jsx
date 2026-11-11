import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Login from './Login';
import Registro from './Registro';
import { leerSesion } from './auth';
function Cuenta() {
  const sesion = leerSesion();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  if (!sesion) return <Navigate to="/login" replace />;
  function salir() {
    try { localStorage.removeItem('usuarioActivo'); navigate('/login', { replace: true }); }
    catch { setError('No se pudo cerrar la sesión. Revisa el almacenamiento del navegador.'); }
  }
  return <main className="auth-page"><section className="auth-card"><p className="marca">Level Up Gamer</p><h1>Bienvenido, {sesion.nombre}</h1><p>Has iniciado sesión como {sesion.rol || 'Cliente'}.</p><p>{sesion.correo}</p><button onClick={salir}>Cerrar sesión</button>{error && <p role="alert">{error}</p>}</section></main>;
}
export function AppRoutes() {
  return <Routes><Route path="/" element={<Navigate to="/login" replace />} /><Route path="/login" element={<Login />} /><Route path="/registro" element={<Registro />} /><Route path="/cuenta" element={<Cuenta />} /><Route path="*" element={<main className="auth-page"><section className="auth-card"><h1>Página no encontrada</h1><Link to="/login">Volver al inicio</Link></section></main>} /></Routes>;
}
export default function App() { return <BrowserRouter><AppRoutes /></BrowserRouter>; }
