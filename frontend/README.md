# Level Up Gamer — Login y Registro React

Parte de Jordan, desarrollada sobre los avances existentes. El frontend está en `frontend/`; las páginas HTML originales se conservan en la raíz del repositorio.

## Ejecutar

Requiere una versión de Node compatible con Vite 8 (Node 22.12 o superior). Desde la raíz se pueden usar `npm run dev`, `npm test`, `npm run build` y `npm run lint`; los scripts delegan al frontend. En Windows, `npm.cmd` evita la restricción de ejecución de `npm.ps1`.

Para instalar desde un clon nuevo: `npm --prefix frontend ci`. Para presentar: `npm run dev`, o `npm run build` y `npm run preview` para revisar la compilación. Abrir la URL indicada por Vite.

## Rutas

- `/login`: validación, autenticación y enlace al registro.
- `/registro`: creación de cuenta y regreso al login con confirmación.
- `/cuenta`: bienvenida, rol, correo y cierre de sesión. Sin sesión redirige al login.
- `/`: redirige al login. Las rutas desconocidas muestran un enlace para regresar.

Las rutas funcionan al abrirlas directamente en Vite y Vite Preview. Un alojamiento estático deberá redirigir las rutas de la SPA a `index.html`.

## Reglas originales conservadas

- RUT chileno de 7 a 9 caracteres, sin puntos ni guion, con dígito verificador módulo 11 (K mayúscula o minúscula), único.
- Nombre obligatorio hasta 50 caracteres; apellidos hasta 100.
- Correo obligatorio hasta 100 caracteres: @duoc.cl, @profesor.duoc.cl o @gmail.com. Se normalizan espacios exteriores y mayúsculas; debe ser único.
- Contraseña de 4 a 10 caracteres y confirmación idéntica.
- Fecha válida y al menos 18 años cumplidos.
- Región, comuna dependiente y dirección obligatorias; dirección hasta 300 caracteres.
- Se conservan las tres regiones y todas las comunas de la versión HTML original.

Los formularios tienen etiquetas, autocompletado, mensajes asociados a cada campo, foco en el primer error y control para mostrar u ocultar contraseñas. El diseño conserva fondo Cthulhu, ilustraciones originales y acentos verdes/azules. Registro usa una columna en pantallas pequeñas.

## Persistencia y alcance

Se mantiene `usuariosAdmin` y el esquema original (`run`, `rol: Cliente`, etc.) para las cuentas; `usuarioActivo` guarda la sesión sin contraseña. Las cuentas y la sesión persisten al recargar en el mismo origen del navegador. Los errores de JSON o almacenamiento bloqueado se muestran sin sobrescribir las cuentas existentes.

Esta entrega es una demostración académica sin backend, tal como establece el README general. Las cuentas guardan contraseñas en texto plano para mantener compatibilidad con el administrador HTML existente: usar exclusivamente datos y contraseñas ficticios. La sesión local y la protección de `/cuenta` no sustituyen autenticación ni autorización del servidor. Los módulos HTML de Administrador/Vendedor no se migraron: el login React muestra el rol en `/cuenta` y no redirige a páginas inexistentes en el servidor Vite.

## Verificación

`npm test` ejecuta la suite principal de Jasmine y Karma en Chrome Headless: 62 casos de Login, Registro, productos, carrito, checkout y CRUD. La suite anterior de Vitest (51 casos) se conserva con `npm run test:vitest`. Consulta la [matriz de pruebas y requisitos](tests/README.md).

El entorno de pruebas usa una instancia aislada del almacenamiento de JSDOM para evitar conflictos con el `localStorage` experimental de Node. Si Windows bloquea procesos de Vitest con EPERM, debe ejecutarse con el permiso correspondiente; no debe considerarse aprobado un test que no se ejecutó.

### Resultado de esta entrega

- 62 pruebas Jasmine/Karma aprobadas y 51 pruebas adicionales Vitest aprobadas.
- Compilación de producción y análisis Oxlint correctos.
- Respuesta HTTP 200 de `/login`, `/registro` y de las imágenes originales en el servidor Vite.
- La inspección visual en Chrome quedó pendiente: el proveedor de navegador no estaba disponible y la autorización de acceso a la ventana expiró. Las pruebas de componentes verifican contenido y comportamiento, pero no sustituyen una captura visual en escritorio y móvil.
