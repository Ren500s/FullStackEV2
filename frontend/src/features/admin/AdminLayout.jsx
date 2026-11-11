import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { KEYS, write } from "../../services/storage";
import { useStored } from "../../services/useStored";
import { useState } from "react";
import Notice from "../../components/Notice";
export function RequireAdmin() {
  const { value: user } = useStored(KEYS.user);
  return user?.rol === "Administrador" ? (
    <Outlet />
  ) : (
    <main className="container py-5">
      <section className="gamer-panel">
        <h1>Acceso restringido</h1>
        <p>Debes iniciar sesión como Administrador.</p>
        <Link className="btn btn-gamer me-3" to="/login">
          Iniciar sesión
        </Link>
        <Link to="/carrito">Volver al carrito</Link>
      </section>
    </main>
  );
}
export default function AdminLayout() {
  const navigate = useNavigate();
  const { value: user } = useStored(KEYS.user);
  const [error, setError] = useState("");
  return (
    <div className="admin-shell">
      <a
        className="skip-link"
        href="#admin-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("admin-content")?.focus();
        }}
      >
        Saltar al contenido
      </a>
      <aside className="menu-admin">
        <h2>Level-Up Gamer</h2>
        <p>Panel administrador</p>
        <nav aria-label="Administración">
          <NavLink to="/admin" end>
            Inicio
          </NavLink>
          <NavLink to="/admin/productos">Productos</NavLink>
          <NavLink to="/admin/usuarios">Usuarios</NavLink>
          <Link to="/carrito">Carrito</Link>
          <Link to="/cuenta">Mi cuenta</Link>
          <button
            className="btn btn-outline-gamer text-start"
            onClick={() => {
              try {
                write(KEYS.user, undefined);
                navigate('/login', { replace: true });
              } catch (error) {
                setError(error.message);
              }
            }}
          >
            Cerrar sesión
          </button>
        </nav>
        <p className="mt-4 muted">{user?.nombre}</p>
        <Notice error>{error}</Notice>
      </aside>
      <main id="admin-content" tabIndex="-1" className="contenido-admin">
        <Outlet />
      </main>
    </div>
  );
}
