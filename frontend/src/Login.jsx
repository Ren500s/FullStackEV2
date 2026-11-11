import "./Login.css";
import { useState } from "react";

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");

  function iniciarSesion(e) {
    e.preventDefault();

    const dominios = [
      "@duoc.cl",
      "@profesor.duoc.cl",
      "@gmail.com"
    ];

    if (!dominios.some(d => correo.toLowerCase().endsWith(d))) {
      setMensaje("Correo no permitido");
      return;
    }

    if (password.length < 4 || password.length > 10) {
      setMensaje("La contraseña debe tener entre 4 y 10 caracteres");
      return;
    }

    const usuarios = JSON.parse(
      localStorage.getItem("usuariosAdmin") || "[]"
    );

    const usuario = usuarios.find(u =>
      u.correo?.toLowerCase() === correo.toLowerCase() &&
      u.password === password
    );

    if (!usuario) {
      setMensaje("Correo o contraseña incorrectos");
      return;
    }

    setMensaje("Bienvenido " + usuario.nombre);
  }

  return (
    <div className="login-page">
      <h1>Level Up Gamer</h1>
      <h2>Iniciar sesión</h2>

      <form onSubmit={iniciarSesion}>
        <input
          type="email"
          placeholder="Correo electrónico"
          value={correo}
          onChange={e => setCorreo(e.target.value)}
        />

        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        <button type="submit">Ingresar</button>
      </form>

      <p role="status">{mensaje}</p>
    </div>
  );
}
