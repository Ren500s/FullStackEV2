import { abrirModulo, leer, guardar } from './legacy-fixture';
describe('Productos — catálogo original', () => {
  let modulo;
  beforeEach(async () => { localStorage.clear(); modulo=await abrirModulo('productos'); });
  afterEach(() => { modulo?.cerrar(); localStorage.clear(); });
  it('muestra las nueve tarjetas del catálogo', () => expect(modulo.doc.querySelectorAll('.producto-card').length).toBe(9));
  it('filtra por categoría', () => {
    [...modulo.doc.querySelectorAll('#filtros button')].find(b => b.textContent==='Consolas').click();
    expect(modulo.doc.querySelectorAll('.producto-card').length).toBe(1);
    expect(modulo.doc.querySelector('.producto-card h3').textContent).toContain('PlayStation');
  });
  it('agrega un producto real al carrito', () => { modulo.w.agregarAlCarrito(0); expect(leer('carrito')[0]).toEqual(jasmine.objectContaining({nombre:'Consola PlayStation 5 1TB',precio:549990,cantidad:1})); });
  it('acumula cantidades sin duplicar filas', () => { modulo.w.agregarAlCarrito(0); modulo.w.agregarAlCarrito(0); expect(leer('carrito').length).toBe(1); expect(leer('carrito')[0].cantidad).toBe(2); expect(modulo.doc.getElementById('contador-carrito').textContent).toBe('2'); });
});
describe('Carrito y checkout — implementación original', () => {
  let modulo;
  const producto={nombre:'Control de prueba',precio:10000,cantidad:2};
  beforeEach(async () => { localStorage.clear(); guardar('carrito',[producto]); modulo=await abrirModulo('carrito'); });
  afterEach(() => { modulo?.cerrar(); localStorage.clear(); });
  it('calcula total por cantidad y precio', () => expect(modulo.w.calcularTotalCompra()).toBe(20000));
  it('aumenta y persiste cantidad', () => { modulo.w.aumentarCantidad(0); expect(leer('carrito')[0].cantidad).toBe(3); expect(modulo.w.calcularTotalCompra()).toBe(30000); });
  it('disminuye cantidad', () => { modulo.w.disminuirCantidad(0); expect(leer('carrito')[0].cantidad).toBe(1); });
  it('elimina la fila al disminuir la última unidad', () => { modulo.w.disminuirCantidad(0); modulo.w.disminuirCantidad(0); expect(leer('carrito')).toEqual([]); expect(modulo.doc.getElementById('carrito-vacio')).not.toBeNull(); });
  it('elimina un producto explícitamente', () => { modulo.w.eliminarProducto(0); expect(leer('carrito')).toEqual([]); expect(modulo.w.calcularTotalCompra()).toBe(0); });
  it('checkout rechaza carrito vacío y no genera orden', () => { modulo.w.eliminarProducto(0); modulo.doc.getElementById('btn-comprar').click(); expect(modulo.w.alert).toHaveBeenCalledWith('Tu carrito está vacío.'); expect(leer('ordenes')).toBeNull(); });
  it('checkout guarda orden del cliente con total y estado', () => {
    guardar('usuarioActivo',{nombre:'Cliente',apellidos:'Demo',correo:'cliente@gmail.com'});
    modulo.doc.getElementById('btn-comprar').click();
    expect(leer('ordenes')[0]).toEqual(jasmine.objectContaining({id:1,cliente:'Cliente Demo',correo:'cliente@gmail.com',total:20000,estado:'Pendiente'}));
    expect(leer('ordenes')[0].productos).toEqual([producto]);
  });
  it('checkout vacía y persiste el carrito tras comprar', () => { guardar('usuarioActivo',{nombre:'Cliente',correo:'cliente@gmail.com'}); modulo.doc.getElementById('btn-comprar').click(); expect(leer('carrito')).toEqual([]); expect(modulo.w.calcularTotalCompra()).toBe(0); });
  it('checkout genera id posterior al máximo y conserva órdenes', () => { guardar('usuarioActivo',{nombre:'Cliente',correo:'cliente@gmail.com'}); guardar('ordenes',[{id:7},{id:3}]); modulo.doc.getElementById('btn-comprar').click(); expect(leer('ordenes').map(o=>o.id)).toEqual([7,3,8]); });
});
describe('CRUD de productos — administrador original', () => {
  let modulo;
  const producto={nombre:'Producto prueba',descripcion:'Descripción',precio:1000,stock:4,stockCritico:1,categoria:'Accesorios',imagen:''};
  beforeEach(async () => { localStorage.clear(); guardar('usuarioActivo',{nombre:'Admin',rol:'Administrador'}); guardar('productosAdmin',[producto]); modulo=await abrirModulo('admin','productos-admin'); });
  afterEach(() => { modulo?.cerrar(); localStorage.clear(); });
  function completar(nombre='Nuevo producto') {
    for (const [id,valor] of Object.entries({nombre,precio:'2500',stock:'6',categoria:'Accesorios'})) modulo.doc.getElementById(id).value=valor;
    modulo.doc.getElementById('form-producto').dispatchEvent(new modulo.w.Event('submit',{bubbles:true,cancelable:true}));
  }
  it('lee productos guardados en la tabla', () => expect(modulo.doc.getElementById('tabla-productos').textContent).toContain(producto.nombre));
  it('crea y persiste un producto', () => { completar(); expect(leer('productosAdmin').length).toBe(2); expect(leer('productosAdmin')[1]).toEqual(jasmine.objectContaining({nombre:'Nuevo producto',precio:2500,stock:6})); });
  it('edita un producto sin duplicarlo', () => { modulo.w.editarProducto(0); completar('Editado'); expect(leer('productosAdmin').length).toBe(1); expect(leer('productosAdmin')[0].nombre).toBe('Editado'); });
  it('elimina después de confirmación', () => { modulo.w.eliminarProducto(0); expect(modulo.w.confirm).toHaveBeenCalled(); expect(leer('productosAdmin')).toEqual([]); });
  it('conserva producto al cancelar eliminación', () => { modulo.w.confirm.and.returnValue(false); modulo.w.eliminarProducto(0); expect(leer('productosAdmin')).toEqual([producto]); });
  it('rechaza precio negativo', () => { modulo.w.editarProducto(0); modulo.doc.getElementById('precio').value='-1'; expect(modulo.w.validarFormulario()).toBeFalse(); expect(modulo.doc.getElementById('error-precio').textContent).toContain('menor a 0'); });
  it('rechaza stock fraccionario', () => { modulo.w.editarProducto(0); modulo.doc.getElementById('stock').value='1.5'; expect(modulo.w.validarFormulario()).toBeFalse(); });
});
