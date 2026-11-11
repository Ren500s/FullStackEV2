// Contrato compartido con la demostración HTML y el administrador.
export const comunas = {
  Metropolitana: ['Santiago', 'Puente Alto', 'Maipú', 'La Florida', 'Las Condes'],
  Valparaíso: ['Valparaíso', 'Viña del Mar', 'Quilpué', 'Villa Alemana'],
  Biobío: ['Concepción', 'Talcahuano', 'Los Ángeles', 'Coronel'],
};
export const normalizarCorreo = correo => correo.trim().toLowerCase();
export function validarRut(rut) {
  if (!/^[1-9]\d{5,7}[\dkK]$/.test(rut)) return false;
  let suma = 0, factor = 2;
  for (const numero of rut.slice(0, -1).split('').reverse()) {
    suma += Number(numero) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const dv = 11 - suma % 11;
  return rut.slice(-1).toUpperCase() === (dv === 11 ? '0' : dv === 10 ? 'K' : String(dv));
}
export function validarAcceso(datos) {
  const errores = {};
  const correo = normalizarCorreo(datos.correo);
  if (correo.length > 100 || !/^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/.test(correo))
    errores.correo = 'Ingresa un correo válido @duoc.cl, @profesor.duoc.cl o @gmail.com (máximo 100 caracteres).';
  if (!datos.password.trim() || datos.password.length < 4 || datos.password.length > 10)
    errores.password = 'La contraseña debe tener entre 4 y 10 caracteres.';
  return errores;
}
export function validarRegistro(datos, hoy = new Date()) {
  const errores = validarAcceso(datos);
  for (const [campo, limite] of [['nombre', 50], ['apellidos', 100], ['direccion', 300]]) {
    if (!datos[campo]?.trim() || datos[campo].trim().length > limite)
      errores[campo] = `Campo obligatorio, máximo ${limite} caracteres.`;
  }
  if (!validarRut(datos.rut.trim())) errores.rut = 'Ingresa un RUT válido sin puntos ni guion.';
  if (datos.confirmarPassword !== datos.password || !datos.confirmarPassword)
    errores.confirmarPassword = 'Las contraseñas no coinciden.';
  const nacimiento = new Date(`${datos.fechaNacimiento}T00:00:00`);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  if (hoy.getMonth() < nacimiento.getMonth() || (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate())) edad--;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fechaNacimiento) || Number.isNaN(nacimiento.getTime()) || nacimiento.toLocaleDateString('sv-SE') !== datos.fechaNacimiento || edad < 18 || nacimiento > hoy)
    errores.fechaNacimiento = 'Debes tener al menos 18 años e ingresar una fecha válida.';
  if (!Object.hasOwn(comunas, datos.region)) errores.region = 'Selecciona una región.';
  if (!comunas[datos.region]?.includes(datos.comuna)) errores.comuna = 'Selecciona una comuna de tu región.';
  return errores;
}
export function leerUsuarios() {
  try {
    const usuarios = JSON.parse(localStorage.getItem('usuariosAdmin') || '[]');
    if (!Array.isArray(usuarios) || usuarios.some(u => !u || typeof u.correo !== 'string' || typeof u.password !== 'string')) throw new Error();
    return usuarios;
  } catch { throw new Error('No se pudieron leer las cuentas guardadas. Revisa el almacenamiento del navegador.'); }
}
export function registrarUsuario(datos) {
  if (Object.keys(validarRegistro(datos)).length) throw new Error('Revisa los campos del formulario.');
  const usuarios = leerUsuarios();
  const correo = normalizarCorreo(datos.correo);
  const rut = datos.rut.trim().toUpperCase();
  if (usuarios.some(u => normalizarCorreo(u.correo) === correo)) throw new Error('El correo ya está registrado.');
  if (usuarios.some(u => String(u.run ?? u.rut ?? '').toUpperCase() === rut)) throw new Error('El RUT ya está registrado.');
  const usuario = { nombre: datos.nombre.trim(), apellidos: datos.apellidos.trim(), run: rut, correo, password: datos.password, fechaNacimiento: datos.fechaNacimiento, region: datos.region, comuna: datos.comuna, direccion: datos.direccion.trim(), rol: 'Cliente' };
  try { localStorage.setItem('usuariosAdmin', JSON.stringify([...usuarios, usuario])); }
  catch { throw new Error('No se pudo guardar la cuenta. Revisa el almacenamiento del navegador.'); }
  return usuario;
}
export function iniciarSesion(datos) {
  const usuario = leerUsuarios().find(u => normalizarCorreo(u.correo) === normalizarCorreo(datos.correo) && u.password === datos.password);
  if (!usuario) throw new Error('Correo o contraseña incorrectos.');
  const { password: _password, ...sesion } = usuario;
  try { localStorage.setItem('usuarioActivo', JSON.stringify(sesion)); }
  catch { throw new Error('No se pudo guardar la sesión. Revisa el almacenamiento del navegador.'); }
  return sesion;
}
export function leerSesion() {
  try {
    const sesion = JSON.parse(localStorage.getItem('usuarioActivo'));
    return sesion && typeof sesion.nombre === 'string' && typeof sesion.correo === 'string' ? sesion : null;
  } catch { return null; }
}
