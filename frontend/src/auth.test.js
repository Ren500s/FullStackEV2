import { describe, expect, it, vi } from 'vitest';
import { iniciarSesion, leerSesion, leerUsuarios, registrarUsuario, validarAcceso, validarRegistro, validarRut } from './auth';
export const cuenta = { nombre: 'Jordan', apellidos: 'Caro', rut: '123456785', correo: 'jordan@gmail.com', password: 'abcd', confirmarPassword: 'abcd', fechaNacimiento: '2000-01-01', region: 'Metropolitana', comuna: 'Santiago', direccion: 'Calle 123' };
describe('Validaciones', () => {
  it.each(['123456785', '1000005K', '1000005k'])('acepta RUT %s', rut => expect(validarRut(rut)).toBe(true));
  it.each(['123456784', '12.345.678-5', '', '000000000', 'abcdefg'])('rechaza RUT %s', rut => expect(validarRut(rut)).toBe(false));
  it.each(['a@duoc.cl', 'a@profesor.duoc.cl', ' A@GMAIL.COM '])('acepta dominio %s', correo => expect(validarAcceso({correo, password: '1234'})).toEqual({}));
  it.each(['@gmail.com', 'a@@gmail.com', 'a b@gmail.com', 'a@example.com', `${'a'.repeat(100)}@gmail.com`])('rechaza correo %s', correo => expect(validarAcceso({correo, password: '1234'}).correo).toBeTruthy());
  it.each(['', '123', '12345678901', '    '])('rechaza contraseña inválida %s', password => expect(validarAcceso({...cuenta, password}).password).toBeTruthy());
  it('valida límites de contraseña', () => { for (const password of ['1234','1234567890']) expect(validarAcceso({...cuenta,password})).toEqual({}); });
  it('acepta registro completo', () => expect(validarRegistro(cuenta)).toEqual({}));
  it('verifica cumpleaños exacto para mayoría de edad', () => {
    const hoy = new Date(2026, 10, 11);
    expect(validarRegistro({...cuenta, fechaNacimiento:'2008-11-11'}, hoy)).toEqual({});
    expect(validarRegistro({...cuenta, fechaNacimiento:'2008-11-12'}, hoy).fechaNacimiento).toBeTruthy();
  });
  it.each(['2030-01-01', '', '2000-02-31', 'invalid'])('rechaza fecha %s', fechaNacimiento => expect(validarRegistro({...cuenta,fechaNacimiento}).fechaNacimiento).toBeTruthy());
  it('rechaza campos vacíos, límites y comuna ajena', () => {
    const errores = validarRegistro({...cuenta, nombre:' ', apellidos:'a'.repeat(101), direccion:'a'.repeat(301), confirmarPassword:'otra', comuna:'Concepción'});
    for (const campo of ['nombre','apellidos','direccion','confirmarPassword','comuna']) expect(errores[campo]).toBeTruthy();
  });
});
describe('Cuentas y sesión', () => {
  it('normaliza y guarda sin confirmación, conserva contrato HTML', () => {
    registrarUsuario({...cuenta, correo:' JORDAN@GMAIL.COM '});
    expect(leerUsuarios()[0]).toMatchObject({correo:cuenta.correo,run:cuenta.rut,rol:'Cliente'});
    expect(leerUsuarios()[0]).not.toHaveProperty('confirmarPassword');
  });
  it('evita duplicados por correo y RUN', () => {
    registrarUsuario(cuenta);
    expect(() => registrarUsuario({...cuenta, correo:'JORDAN@GMAIL.COM'})).toThrow('correo ya');
    expect(() => registrarUsuario({...cuenta, correo:'otra@gmail.com'})).toThrow('RUT ya');
    expect(leerUsuarios()).toHaveLength(1);
  });
  it('autentica sin distinguir mayúsculas y no guarda contraseña en sesión', () => {
    registrarUsuario(cuenta);
    iniciarSesion({correo:' JORDAN@GMAIL.COM ', password:'abcd'});
    expect(leerSesion()).toMatchObject({nombre:'Jordan'});
    expect(leerSesion()).not.toHaveProperty('password');
  });
  it('rechaza credenciales incorrectas sin abrir sesión', () => {
    registrarUsuario(cuenta);
    expect(() => iniciarSesion({...cuenta,password:'otra'})).toThrow('incorrectos');
    expect(leerSesion()).toBeNull();
  });
  it.each(['{', '{}', '[null]', '[{}]'])('no sobrescribe cuentas corruptas %s', contenido => {
    localStorage.setItem('usuariosAdmin', contenido);
    expect(() => registrarUsuario(cuenta)).toThrow('leer las cuentas');
    expect(localStorage.getItem('usuariosAdmin')).toBe(contenido);
  });
  it('informa almacenamiento bloqueado', () => {
    const mock = vi.spyOn(Storage.prototype,'setItem').mockImplementation(() => { throw new Error(); });
    expect(() => registrarUsuario(cuenta)).toThrow('guardar la cuenta');
    mock.mockRestore();
  });
  it('ignora sesión corrupta', () => { localStorage.setItem('usuarioActivo','{'); expect(leerSesion()).toBeNull(); });
});

it('mantiene cuentas existentes al agregar una nueva', () => {
  const anterior = {correo:'anterior@gmail.com',password:'1234',nombre:'Anterior',run:'1000005K',rol:'Administrador'};
  localStorage.setItem('usuariosAdmin',JSON.stringify([anterior]));
  registrarUsuario(cuenta);
  expect(leerUsuarios()[0]).toEqual(anterior);
  expect(leerUsuarios()).toHaveLength(2);
});
it('no crea una cuenta cuando falla la validación', () => {
  expect(() => registrarUsuario({...cuenta,confirmarPassword:'otra'})).toThrow('Revisa');
  expect(localStorage.getItem('usuariosAdmin')).toBeNull();
});
it('informa fallo al guardar sesión', () => {
  registrarUsuario(cuenta);
  const mock = vi.spyOn(Storage.prototype,'setItem').mockImplementation(() => { throw new Error(); });
  try { expect(() => iniciarSesion(cuenta)).toThrow('guardar la sesión'); }
  finally { mock.mockRestore(); }
  expect(leerSesion()).toBeNull();
});
it('acepta límites exactos de nombre, apellidos y dirección', () => {
  expect(validarRegistro({...cuenta,nombre:'a'.repeat(50),apellidos:'a'.repeat(100),direccion:'a'.repeat(300)})).toEqual({});
});
