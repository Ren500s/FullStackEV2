# Level Up Gamer — integración React de Jordan y Alejandro

Una aplicación en `frontend/`, con un único `BrowserRouter`. Se conservan Login/Registro de Jordan y se incorporan carrito, checkout y administración de Alejandro (`origin/Alejandro`, commit de referencia `239980dea5b3b68d9db20cb7415c23b92c7174b8`). No se modificaron las ramas Alejandro/Milton ni los archivos de la tienda HTML en la raíz.

## Ejecución

Requiere Node compatible con Vite 8 (22.12 o superior) y Chrome para Karma. Desde `frontend`:

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd test
npm.cmd run build
npm.cmd run lint
npm.cmd run preview
```

Los scripts de la raíz siguen delegando a `frontend`. Vite sirve las rutas directamente; un alojamiento de producción debe reenviar las rutas SPA a `index.html`. El almacenamiento pertenece al origen del navegador: usar otro puerto o dominio no migra automáticamente los datos.

## Rutas y responsabilidades

| Ruta | Implementación |
| --- | --- |
| `/` | Milton: Inicio React con seis productos destacados originales |
| `/productos` | Milton: catálogo React con nueve productos originales y filtros |
| `/productos/:id` | Milton: detalle público con datos compartidos |
| `/login`, `/registro` | Jordan: validaciones y autenticación local |
| `/cuenta` | Sesión, navegación al carrito y panel según rol, cierre de sesión |
| `/carrito` | Alejandro: selector administrativo, cantidades, eliminación, resumen |
| `/checkout` | Comprador de sesión activa y confirmación de orden local |
| `/checkout/orden/:id` | Comprobante visible para el correo de la sesión |
| `/admin` | Panel restringido al rol `Administrador` |
| `/admin/productos`, `/admin/usuarios` | CRUD validados, búsqueda y confirmación de eliminación |

Los enlaces antiguos de Inicio, catálogo, login, registro, carrito, checkout y administración terminados en `.html` redirigen a sus rutas React. El selector dentro del carrito usa productos administrativos existentes; el catálogo público conserva sus nueve productos originales en una lista independiente. Las páginas HTML originales permanecen intactas. Véase [la entrega local de Milton](docs/MILTON.md).

## Arquitectura y estilos

- `src/App.jsx`: rutas únicas y Cuenta. `main.jsx` monta la aplicación una vez; `Startup.jsx` inicializa datos y permite mostrar errores de arranque.
- `src/features/{cart,checkout,admin}`: módulos de Alejandro movidos desde la antigua copia de referencia a producción. No queda copia en `tests/fixtures/alejandro`.
- `src/components`: componentes compartidos de Alejandro; `Campo.jsx` conserva las etiquetas, visibilidad de contraseña y validaciones de Jordan.
- `src/services/storage.js`: lectura/escritura compartida, revisión de listas, escritura de varias claves con reversión y eventos. `auth.js` lo utiliza manteniendo sus mensajes de error.
- `src/services/regions.js`: regiones/comunas compartidas y compatibilidad con `Valparaiso`/`Biobio` históricos. Registro conserva sus reglas de mayoría de edad y campos obligatorios; CRUD mantiene su validación propia.
- Bootstrap **5.3.8**, instalado una sola vez en `frontend/package.json`. Se carga antes de `styles/theme.css`, `login.css` y `registro.css`. No requiere JavaScript de Bootstrap: las interacciones usan React y el diálogo nativo.
- Estilos de formularios acotados a `.auth-card`; fondo gamer y mensajes accesibles conservados. Registro pasa a una columna a 600px; administración apila menú/contenido a 750px y las tablas tienen scroll interno.

## Sesiones y persistencia

Claves conservadas: `usuariosAdmin`, `usuarioActivo`, `productosAdmin`, `carrito`, `ordenes`. Registro crea `Cliente`, login guarda sesión sin contraseña, y cierre/edición/eliminación de sesión notifica a los componentes sin recargar la aplicación. La edición de la cuenta activa actualiza la sesión sin copiarle la contraseña.

`initializeData()` crea usuarios/productos demo solamente si falta su clave; conserva listas existentes, incluso vacías. En un origen nuevo puede ingresarse con `admin@gmail.com` / `admin123` o `cliente@gmail.com` / `cliente1`. Si ya existen cuentas, no se insertan ni sobrescriben para forzar acceso administrativo. Usar cuentas ficticias: se mantiene el contrato académico de contraseñas locales en texto plano, sin backend. La protección por rol del frontend no representa autorización de servidor.

Checkout verifica sesión, comprador, carrito vigente, IDs de órdenes y evita confirmación doble. Genera una orden `Pendiente` y limpia el carrito mediante escritura conjunta. No procesa pagos ni modifica stock al comprar, conforme al código de referencia.

## Verificación de la integración — 11 de noviembre de 2026

| Verificación | Resultado real |
| --- | --- |
| `npm.cmd ci` | Código 0; 284 paquetes instalados; auditoría sin vulnerabilidades reportadas |
| `npm.cmd test` | **96 ejecutadas, 96 aprobadas, 0 fallidas**, Chrome Headless 156 |
| `npm.cmd run build` | Código 0; 59 módulos, aplicación integrada con Bootstrap |
| `npm.cmd run lint` | Código 0; sin advertencias ni errores |
| Preview | HTTP 200 al abrir directamente las nueve rutas principales; no equivale por sí solo a prueba funcional |
| Responsividad | 12 casos con CSS real, seis pantallas a 390/1366px: sin desbordamiento horizontal y controles con ancho visible |

Se conservan las 73 pruebas previas y se agregan 23. Las de Alejandro ahora importan producción y montan `AppRoutes`. Hay cuatro casos del catálogo original; no se crearon pruebas para un catálogo React inexistente. Vitest permanece disponible como suite adicional, sin ejecución en esta tarea. Las mediciones de diseño no sustituyen revisión visual manual, lector de pantalla ni dispositivos físicos.

Véanse [matriz y ejecución](tests/README.md), [cobertura y evidencias](docs/COBERTURA_TESTING.md) y [propuesta de ERS](docs/PROPUESTA_ERS_FINAL.md).

## Cambios pendientes de revisión

No se hicieron commits, merge, reset ni push en esta integración. Propuesta para Jordan:

1. `feat: integrar rutas carrito checkout y administracion en frontend` — mover módulos a producción, Router y enlaces internos.
2. `fix: compartir sesiones y normalizar regiones entre registro y administracion` — almacenamiento, región y sesión sin contraseña.
3. `style: incorporar Bootstrap y aislar formularios de autenticacion` — dependencia/lockfile y estilos.
4. `test: validar produccion integrada y diseno responsivo con Karma` — imports, flujos, CSS servido y casos responsivos.
5. `docs: documentar integracion cobertura evidencias y propuesta ERS`.

Para cumplir la pauta queda contrastar estos resultados con la rúbrica/ERS oficial, no encontrados en el repositorio, integrar los módulos pendientes de Milton cuando estén disponibles y completar la revisión visual y documentación de entrega exigida por el curso. No se declara terminada esa parte.
