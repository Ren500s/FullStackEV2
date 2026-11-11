import { iniciarSesion, leerSesion, leerUsuarios, registrarUsuario, validarAcceso, validarRegistro, validarRut } from '../../src/auth';
const cuenta = {nombre:'Jordan',apellidos:'Caro',rut:'123456785',correo:'jordan@gmail.com',password:'abcd',confirmarPassword:'abcd',fechaNacimiento:'2000-01-01',region:'Metropolitana',comuna:'Santiago',direccion:'Calle 123'};
describe('Login y Registro — lógica real React', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());
  it('acepta RUT chileno con módulo 11', () => expect(validarRut(cuenta.rut)).toBeTrue());
  it('acepta dígito K en minúscula', () => expect(validarRut('1000005k')).toBeTrue());
  it('rechaza dígito verificador incorrecto', () => expect(validarRut('123456784')).toBeFalse());
  it('rechaza RUT con puntos y guion', () => expect(validarRut('12.345.678-5')).toBeFalse());
  for (const correo of ['a@duoc.cl','a@profesor.duoc.cl',' A@GMAIL.COM '])
    it(`acepta correo ${correo}`, () => expect(validarAcceso({...cuenta,correo})).toEqual({}));
  for (const correo of ['@gmail.com','a@@gmail.com','a@example.com','a b@gmail.com'])
    it(`rechaza correo ${correo}`, () => expect(validarAcceso({...cuenta,correo}).correo).toBeDefined());
  it('rechaza correo de más de 100 caracteres', () => expect(validarAcceso({...cuenta,correo:'a'.repeat(100)+'@gmail.com'}).correo).toBeDefined());
  it('acepta contraseñas en ambos límites', () => { for(const password of ['1234','1234567890']) expect(validarAcceso({...cuenta,password})).toEqual({}); });
  it('rechaza contraseñas fuera de límites', () => { for(const password of ['123','12345678901','    ']) expect(validarAcceso({...cuenta,password}).password).toBeDefined(); });
  it('rechaza confirmación distinta', () => expect(validarRegistro({...cuenta,confirmarPassword:'otra'}).confirmarPassword).toBeDefined());
  it('requiere nombre, apellidos y dirección', () => { const e=validarRegistro({...cuenta,nombre:' ',apellidos:'',direccion:''}); for(const c of ['nombre','apellidos','direccion']) expect(e[c]).toBeDefined(); });
  it('respeta máximos de longitud', () => { const e=validarRegistro({...cuenta,nombre:'a'.repeat(51),apellidos:'a'.repeat(101),direccion:'a'.repeat(301)}); for(const c of ['nombre','apellidos','direccion']) expect(e[c]).toBeDefined(); });
  it('acepta mayoría de edad el día exacto del cumpleaños', () => expect(validarRegistro({...cuenta,fechaNacimiento:'2008-11-11'},new Date(2026,10,11))).toEqual({}));
  it('rechaza un menor por un día', () => expect(validarRegistro({...cuenta,fechaNacimiento:'2008-11-12'},new Date(2026,10,11)).fechaNacimiento).toBeDefined());
  it('rechaza fecha inexistente', () => expect(validarRegistro({...cuenta,fechaNacimiento:'2000-02-31'}).fechaNacimiento).toBeDefined());
  it('rechaza comuna de otra región', () => expect(validarRegistro({...cuenta,comuna:'Concepción'}).comuna).toBeDefined());
  it('registra y normaliza sin almacenar confirmación', () => { registrarUsuario({...cuenta,correo:' JORDAN@GMAIL.COM '}); const u=leerUsuarios()[0]; expect(u.correo).toBe(cuenta.correo); expect(u.run).toBe(cuenta.rut); expect(u.confirmarPassword).toBeUndefined(); });
  it('rechaza correo duplicado', () => { registrarUsuario(cuenta); expect(() => registrarUsuario({...cuenta,correo:'JORDAN@GMAIL.COM'})).toThrowError(/correo ya/); });
  it('rechaza RUT duplicado', () => { registrarUsuario(cuenta); expect(() => registrarUsuario({...cuenta,correo:'otro@gmail.com'})).toThrowError(/RUT ya/); });
  it('autentica y guarda sesión sin contraseña', () => { registrarUsuario(cuenta); iniciarSesion({...cuenta,correo:' JORDAN@GMAIL.COM '}); expect(leerSesion().nombre).toBe('Jordan'); expect(leerSesion().password).toBeUndefined(); });
  it('rechaza contraseña incorrecta', () => { registrarUsuario(cuenta); expect(() => iniciarSesion({...cuenta,password:'otra'})).toThrowError(/incorrectos/); expect(leerSesion()).toBeNull(); });
  it('conserva cuentas corruptas sin sobrescribir', () => { localStorage.setItem('usuariosAdmin','{'); expect(() => registrarUsuario(cuenta)).toThrowError(/leer las cuentas/); expect(localStorage.getItem('usuariosAdmin')).toBe('{'); });
  it('informa almacenamiento bloqueado', () => { spyOn(Storage.prototype,'setItem').and.throwError('bloqueado'); expect(() => registrarUsuario(cuenta)).toThrowError(/guardar la cuenta/); });
});
