import { abrirModulo, leer, guardar } from './legacy-fixture';
describe('CRUD de usuarios — administrador original', () => {
  let modulo;
  const usuario={run:'123456785',nombre:'Cliente',apellidos:'Demo',correo:'cliente@gmail.com',password:'abcd',rol:'Cliente',direccion:'Calle 123',region:'Metropolitana',comuna:'Santiago',fechaNacimiento:'2000-01-01'};
  beforeEach(async () => { localStorage.clear(); guardar('usuarioActivo',{nombre:'Admin',rol:'Administrador'}); guardar('usuariosAdmin',[usuario]); modulo=await abrirModulo('admin','usuarios-admin'); });
  afterEach(() => { modulo?.cerrar(); localStorage.clear(); });
  it('lee los usuarios persistidos', () => expect(modulo.doc.getElementById('tabla-usuarios').textContent).toContain(usuario.correo));
  it('crea un usuario válido', () => {
    for(const [id,value] of Object.entries({run:'1000005K',nombre:'Nuevo',apellidos:'Demo',correo:'nuevo@gmail.com',password:'abcd',rol:'Cliente',direccion:'Calle 123'})) modulo.doc.getElementById(id).value=value;
    modulo.doc.getElementById('form-usuario').dispatchEvent(new modulo.w.Event('submit',{bubbles:true,cancelable:true}));
    expect(leer('usuariosAdmin').length).toBe(2);
    expect(leer('usuariosAdmin')[1].correo).toBe('nuevo@gmail.com');
  });
  it('edita un usuario sin duplicarlo', () => { modulo.w.editarUsuario(0); modulo.doc.getElementById('nombre').value='Editado'; modulo.doc.getElementById('form-usuario').dispatchEvent(new modulo.w.Event('submit',{bubbles:true,cancelable:true})); expect(leer('usuariosAdmin').length).toBe(1); expect(leer('usuariosAdmin')[0].nombre).toBe('Editado'); });
  it('elimina al confirmar', () => { modulo.w.eliminarUsuario(0); expect(leer('usuariosAdmin')).toEqual([]); });
  it('conserva al cancelar eliminación', () => { modulo.w.confirm.and.returnValue(false); modulo.w.eliminarUsuario(0); expect(leer('usuariosAdmin')).toEqual([usuario]); });
});
