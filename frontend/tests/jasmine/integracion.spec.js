import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../src/App';
import { initializeData } from '../../src/services/initialize';
import { write, KEYS } from '../../src/services/storage';
import { saveRecord } from '../../src/services/admin';
import { iniciarSesion, registrarUsuario, cerrarSesion } from '../../src/auth';
const cuenta={nombre:'Jordan',apellidos:'Caro',rut:'123456785',correo:'jordan@gmail.com',password:'abcd',confirmarPassword:'abcd',fechaNacimiento:'2000-01-01',region:'Valparaíso',comuna:'Viña del Mar',direccion:'Calle 123'};
const open=route=>render(<MemoryRouter initialEntries={[route]}><AppRoutes /></MemoryRouter>);
const click=name=>fireEvent.click(screen.getByRole('button',{name}));
const change=(id,value)=>fireEvent.change(document.getElementById(id),{target:{value}});
const read=key=>JSON.parse(localStorage.getItem(key));
function login(correo,password) { change('correo',correo);change('password',password);click('Ingresar'); }
describe('Integración de producción Jordan y Alejandro',()=>{
 beforeEach(()=>localStorage.clear());
 afterEach(()=>{cleanup();localStorage.clear();});
 it('registra, inicia sesión, agrega un producto, compra y conserva comprobante al recargar',async()=>{
  initializeData();open('/registro');
  for(const [id,value] of Object.entries(cuenta))change(id,value);
  click('Registrarse');expect(screen.getByRole('status').textContent).toContain('Registro exitoso');
  login(cuenta.correo,cuenta.password);
  fireEvent.click(screen.getByRole('link',{name:'Ir al carrito'}));
  fireEvent.click(screen.getByText('Agregar productos'));change('cart-product','0');click('Agregar al carrito');
  const product=read('productosAdmin')[0];
  fireEvent.click(screen.getByRole('link',{name:'Finalizar compra'}));
  expect(screen.getByLabelText('Correo de la sesión *').value).toBe(cuenta.correo);
  click('Confirmar compra');await screen.findByRole('heading',{name:'Compra realizada correctamente'});
  expect(read('ordenes')[0]).toEqual(jasmine.objectContaining({correo:cuenta.correo,total:product.precio,estado:'Pendiente'}));
  expect(read('carrito')).toEqual([]);expect(read('usuarioActivo').password).toBeUndefined();
  cleanup();open('/checkout/orden/1');expect(screen.getByRole('heading',{name:'Compra realizada correctamente'})).toBeTruthy();
 });
 it('autentica administrador demo, accede al CRUD y cierra sesión dentro de la SPA',()=>{
  initializeData();open('/login');login('admin@gmail.com','admin123');
  fireEvent.click(screen.getByRole('link',{name:'Panel administrador'}));
  fireEvent.click(screen.getByRole('link',{name:'Productos'}));
  expect(screen.getByRole('heading',{name:'Administrar productos'})).toBeTruthy();
  click('Cerrar sesión');expect(screen.getByRole('heading',{name:'Iniciar sesión'})).toBeTruthy();expect(read('usuarioActivo')).toBeNull();
 });
 it('revoca panel al cerrar sesión mediante el servicio compartido',()=>{
  initializeData();iniciarSesion({correo:'admin@gmail.com',password:'admin123'});open('/admin/usuarios');
  act(()=>cerrarSesion());expect(screen.getByRole('heading',{name:'Acceso restringido'})).toBeTruthy();expect(screen.queryByRole('table')).toBeNull();
 });
 it('actualiza Cuenta cuando cambia la sesión en otra pestaña',()=>{
  registrarUsuario(cuenta);iniciarSesion(cuenta);open('/cuenta');
  act(()=>{localStorage.removeItem(KEYS.user);window.dispatchEvent(new StorageEvent('storage',{key:KEYS.user}));});
  expect(screen.getByRole('heading',{name:'Iniciar sesión'})).toBeTruthy();
 });
 it('edita cuenta administrativa activa sin guardar contraseña en sesión',()=>{
  initializeData();iniciarSesion({correo:'admin@gmail.com',password:'admin123'});open('/cuenta');
  const users=read(KEYS.users);
  act(()=>saveRecord('users',{...users[0],nombre:'Admin editado',password:'nuevo123'},0,localStorage.getItem(KEYS.users)));
  expect(screen.getByRole('heading',{name:'Bienvenido, Admin editado'})).toBeTruthy();expect(read(KEYS.user).password).toBeUndefined();expect(read(KEYS.users)[0].password).toBe('nuevo123');
 });
 it('edita desde CRUD la región acentuada de una cuenta registrada',()=>{
  registrarUsuario(cuenta);write(KEYS.user,{nombre:'Admin',rol:'Administrador'});open('/admin/usuarios');click('Editar Jordan');
  expect(screen.getByLabelText('Región (opcional)').value).toBe('Valparaíso');expect(screen.getByLabelText('Comuna (opcional)').value).toBe('Viña del Mar');
  click('Guardar cambios');expect(read(KEYS.users)[0].region).toBe('Valparaíso');expect(screen.getByRole('status').textContent).toContain('actualizado');
 });
 it('normaliza regiones históricas de Alejandro sin perder comuna',()=>{
  write(KEYS.users,[{...cuenta,run:cuenta.rut,rol:'Cliente',region:'Biobio',comuna:'Concepción'}]);write(KEYS.user,{nombre:'Admin',rol:'Administrador'});open('/admin/usuarios');click('Editar Jordan');
  expect(screen.getByLabelText('Región (opcional)').value).toBe('Biobío');click('Guardar cambios');expect(read(KEYS.users)[0].comuna).toBe('Concepción');expect(read(KEYS.users)[0].region).toBe('Biobío');
 });
 it('inicialización conserva cuentas y productos ya guardados, incluso listas vacías',()=>{
  registrarUsuario(cuenta);write(KEYS.products,[]);initializeData();initializeData();expect(read(KEYS.users).length).toBe(1);expect(read(KEYS.users)[0].correo).toBe(cuenta.correo);expect(read(KEYS.products)).toEqual([]);
 });
 for(const [old,heading] of [['/carrito/carrito.html','Mi Carrito'],['/checkout/checkout.html','Checkout'],['/admin/usuarios-admin.html','Acceso restringido']])
  it(`resuelve enlace histórico ${old} en el Router único`,()=>{open(old);expect(screen.getByRole('heading',{name:heading})).toBeTruthy();});
});
