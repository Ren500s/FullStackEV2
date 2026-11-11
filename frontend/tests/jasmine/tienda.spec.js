import { render, screen, fireEvent, cleanup, within, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../src/App';
import { featuredProducts, catalogProducts } from '../../src/data/publicProducts';
import { write, KEYS } from '../../src/services/storage';

const open = route => render(<MemoryRouter initialEntries={[route]}><AppRoutes /></MemoryRouter>);
const link = name => fireEvent.click(screen.getByRole('link', { name, exact: true }));
describe('Tienda pública React de Milton', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => { cleanup(); localStorage.clear(); });
  it('conserva seis destacados y navega a los nueve productos del catálogo', () => {
    open('/'); expect(screen.getAllByRole('article').length).toBe(6);
    expect(screen.getByRole('heading', { name: 'TU PRÓXIMA PARTIDA COMIENZA AQUÍ' })).toBeTruthy();
    link('VER PRODUCTOS'); expect(screen.getAllByRole('article').length).toBe(9);
    link('Inicio'); expect(screen.getAllByRole('article').length).toBe(6);
  });
  for (const [name, heading] of [['Login', 'Iniciar sesión'], ['Registro', 'Crea tu cuenta'], ['Carrito (0)', 'Mi Carrito']]) {
    it(`conecta navegación pública con ${name}`, () => {
      open('/'); link(name); expect(screen.getByRole('heading', { name: heading })).toBeTruthy();
    });
  }
  it('filtra cada categoría y restaura Todos sin cambiar el carrito', () => {
    open('/productos');
    for (const category of ['Consolas', 'Accesorios', 'Computadores', 'Sillas Gamer', 'Todos']) {
      const button = screen.getByRole('button', { name: category, exact: true }); fireEvent.click(button);
      const expected = catalogProducts.filter(p => category === 'Todos' || p.categoria === category);
      expect(screen.getAllByRole('article').length).toBe(expected.length);
      expect(button.getAttribute('aria-pressed')).toBe('true');
      for (const product of expected) expect(screen.getByRole('heading', { name: product.nombre })).toBeTruthy();
    }
    expect(localStorage.getItem(KEYS.cart)).toBeNull();
  });
  for (const [route, product] of [['/', featuredProducts[0]], ['/productos', catalogProducts[0]]]) {
    it(`agrega repetidamente desde ${route}, actualiza contador y persiste al navegar`, () => {
      const admin = '[{"nombre":"Producto administrativo","precio":123}]'; localStorage.setItem(KEYS.products, admin);
      open(route); const add = screen.getByRole('button', { name: `Agregar ${product.nombre} al carrito` });
      fireEvent.click(add); fireEvent.click(add);
      expect(screen.getByLabelText('Cantidad en el carrito').textContent).toBe('2');
      expect(JSON.parse(localStorage.getItem(KEYS.cart))).toEqual([{ nombre: product.nombre, precio: product.precio, cantidad: 2 }]);
      expect(localStorage.getItem(KEYS.products)).toBe(admin);
      link(route === '/' ? 'Catálogo' : 'Inicio'); expect(screen.getByLabelText('Cantidad en el carrito').textContent).toBe('2');
      link('Carrito (2)'); expect(screen.getByRole('heading', { name: product.nombre })).toBeTruthy();
      link('Seguir comprando en el catálogo'); expect(screen.getAllByRole('article').length).toBe(9);
    });
  }
  it('refleja sesión, enlaza Cuenta y cierra sesión sin perder el carrito', () => {
    write(KEYS.user, { nombre: 'Milton', correo: 'milton@gmail.com', rol: 'Cliente' });
    write(KEYS.cart, [{ nombre: 'Catan', precio: 29990, cantidad: 3 }]); open('/');
    link('Mi cuenta: Milton'); expect(screen.getByRole('heading', { name: 'Bienvenido, Milton' })).toBeTruthy();
    link('Inicio'); fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(screen.queryByText('Mi cuenta: Milton')).toBeNull(); expect(localStorage.getItem(KEYS.user)).toBeNull();
    expect(screen.getByLabelText('Cantidad en el carrito').textContent).toBe('3');
  });
  it('actualiza sesión y contador ante cambios compartidos de almacenamiento', () => {
    open('/productos'); act(() => {
      write(KEYS.user, { nombre: 'Cliente', correo: 'cliente@gmail.com' });
      localStorage.setItem(KEYS.cart, JSON.stringify([{ nombre: 'Catan', precio: 29990, cantidad: 4 }]));
      window.dispatchEvent(new StorageEvent('storage', { key: KEYS.cart }));
    });
    expect(screen.getByRole('link', { name: 'Mi cuenta: Cliente' })).toBeTruthy();
    expect(screen.getByLabelText('Cantidad en el carrito').textContent).toBe('4');
  });
  it('todos los detalles públicos resuelven y conservan nombre, precio e imagen', () => {
    for (const product of [...featuredProducts, ...catalogProducts]) {
      open(product.destacado ? '/' : '/productos');
      link(`Ver detalle de ${product.nombre}`);
      const card = screen.getByRole('article');
      expect(within(card).getByRole('heading', { name: product.nombre })).toBeTruthy();
      expect(within(card).getByRole('img').getAttribute('src')).toBe(product.imagen);
      expect(card.textContent).toContain(product.precio.toLocaleString('es-CL'));
      cleanup();
    }
  });
  it('informa detalle desconocido y permite volver al catálogo', () => {
    open('/productos/inexistente'); expect(screen.getByRole('heading', { name: 'Producto no encontrado' })).toBeTruthy();
    link('Volver al catálogo'); expect(screen.getAllByRole('article').length).toBe(9);
  });
  it('la página desconocida vuelve realmente al Inicio público', () => {
    open('/desconocida'); link('Volver al inicio'); expect(screen.getAllByRole('article').length).toBe(6);
  });
  it('informa un fallo al guardar sin anunciar agregado ni perder el carrito', () => {
    const original = JSON.stringify([{ nombre: 'Control', precio: 5000, cantidad: 1 }]);
    localStorage.setItem(KEYS.cart, original); open('/');
    spyOn(Storage.prototype, 'setItem').and.throwError('Cuota agotada');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar Catan al carrito' }));
    expect(screen.getByRole('alert').textContent).toContain('No se pudo guardar');
    expect(screen.getByRole('status').textContent).toBe('');
    expect(localStorage.getItem(KEYS.cart)).toBe(original);
    expect(screen.getByLabelText('Cantidad en el carrito').textContent).toBe('1');
  });
  it('resuelve las entradas HTML antiguas de Inicio y Catálogo', () => {
    open('/index.html'); expect(screen.getAllByRole('article').length).toBe(6);
    cleanup(); open('/productos/productos.html'); expect(screen.getAllByRole('article').length).toBe(9);
  });
});
