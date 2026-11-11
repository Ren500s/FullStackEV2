# Entrega de Alejandro — Level Up Gamer

Trabajo nuevo sobre el proyecto original en la rama `Alejandro`. No se recuperaron los cinco commits del respaldo, no se modificaron otras ramas y no se ejecutó push, merge ni despliegue. La identidad Git configurada se conservó. Entrega local pendiente de revisión y aprobación de Alejandro.

## Ejecutar la aplicación

Requiere una versión de Node compatible con Vite 7: 20.19+ dentro de la rama 20, o 22.12+.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abrir `http://127.0.0.1:5173/app.html`. La ruta inicial es el carrito. El home HTML original continúa en `http://127.0.0.1:5173/`.

```powershell
npm.cmd run build
npm.cmd run preview
```

La vista previa queda normalmente en `http://127.0.0.1:4173/app.html`. `npm.cmd` evita la restricción de ejecución de scripts PowerShell de este equipo. En otras terminales se puede usar `npm`.

Para probar administración en una instalación nueva, abrir primero la aplicación React, que inicializa las cuentas demo únicamente si no existe `usuariosAdmin`. Después usar el login HTML original:

| Rol | Correo | Contraseña demo |
| --- | --- | --- |
| Administrador | admin@gmail.com | admin123 |
| Vendedor | vendedor@gmail.com | venta123 |
| Cliente | cliente@gmail.com | cliente1 |

Las listas existentes, incluso vacías, no se reemplazan. Si ya hay usuarios guardados, se utilizan esas cuentas. Se corrigieron los dígitos verificadores inválidos de los tres RUN de las semillas originales; no se alteran RUN ya almacenados.

## Análisis del proyecto original y reglas conservadas

Se revisaron `carrito/carrito.js` y su CSS; los scripts, HTML y estilos de administración; `productos/productos.js`, `js/catalogo.js`, detalle de producto, login, registro y órdenes del vendedor.

- El carrito identifica productos por nombre, utiliza cantidad 1 cuando falta y calcula precio por cantidad. Disminuir desde 1 elimina la línea. Se conservan precios y formato monetario chileno.
- Finalizar compra exigía sesión, generaba un ID numérico correlativo, cliente, correo, fecha local, productos, total y estado `Pendiente`, y vaciaba el carrito. El original no tenía formulario de checkout ni cobro real.
- Las páginas administrativas exigían el rol `Administrador`. El CRUD original correspondía a productos y usuarios; las órdenes se creaban al comprar y se consultaban desde vendedor. No se inventaron operaciones de modificación o eliminación de órdenes.
- Productos: nombre obligatorio hasta 100 caracteres, descripción opcional hasta 500, precio igual o mayor a 0, stock entero no negativo, stock crítico opcional entero no negativo, categoría obligatoria entre las siete categorías originales. La imagen conserva el nombre del archivo seleccionado, como el original; no se implementa una subida a servidor.
- Usuarios: RUN chileno válido de 7 a 9 caracteres sin puntos ni guion; nombre obligatorio hasta 50; apellidos obligatorios hasta 100; correo hasta 100 de dominios `duoc.cl`, `profesor.duoc.cl` o `gmail.com`; contraseña entre 4 y 10; rol y dirección obligatorios, esta última hasta 300. Correo y RUN únicos. Se conserva la relación de regiones y comunas.
- Fecha de nacimiento, región y comuna siguen siendo opcionales en administración. La restricción de edad del registro público permanece en su script original y no se agregó como una regla distinta al formulario administrativo.
- Los catálogos público y administrativo del original son listas diferentes. Se mantiene el catálogo HTML del otro integrante y se ofrece un selector React que utiliza el registro administrativo para agregar productos al carrito.
- No existían descuentos automáticos, costo de despacho, cobros ni descuento de inventario al comprar. Se mantiene ese comportamiento.

## Funcionalidades implementadas

### Carrito

Agregar desde React con selección de producto y cantidad, recibir productos del catálogo HTML original, modificar cantidades con botones o entrada numérica, eliminar líneas, vaciar con confirmación, mostrar estado vacío, subtotales y total. Las cantidades inválidas muestran un mensaje y no se guardan. Los datos persisten al recargar y se actualizan entre pestañas.

### Checkout y órdenes

Se revisa el carrito y se validan los datos necesarios del comprador: nombre, correo de la sesión y límites de los campos opcionales. El correo no es editable para conservar la relación entre compra y usuario; los apellidos y la dirección son opcionales en este paso, de acuerdo con los datos admitidos por el checkout original.

La confirmación vuelve a leer la sesión y el carrito, genera una orden `Pendiente` y vacía el carrito. El comprobante tiene una ruta propia y puede recargarse sin crear otra compra; requiere el correo de la sesión de esa orden. Se bloquean el carrito vacío, el envío repetido y la confirmación de un resumen que cambió en otra pestaña.

Cuando el navegador ofrece Web Locks, las confirmaciones del mismo origen se serializan entre pestañas. Si falla un guardado, se revierten las claves ya escritas y se informa el problema. Si el propio almacenamiento impide también la reversión, el mensaje indica revisar los datos antes de reintentar.

### Administración y CRUD

Panel con navegación y contadores, protección de rutas, cierre de sesión y CRUD completo de productos y usuarios. Incluye creación, consulta en tabla y detalle, búsqueda, edición, cancelación y eliminación confirmada. Se muestran stock agotado y crítico, errores junto a cada campo y mensajes de resultado.

Cada operación vuelve a comprobar el rol. Las revisiones del almacenamiento evitan sobrescribir una lista editada en otra pestaña. Editar la cuenta activa actualiza la sesión; quitarle el rol administrativo restringe el panel de inmediato. Eliminar la cuenta propia elimina también su sesión.

Los registros antiguos se completan en memoria con los valores opcionales faltantes. Los campos adicionales de otros integrantes, incluidos IDs numéricos y metadatos, conservan su valor y tipo al editar. Los datos inválidos no se borran ni reemplazan silenciosamente.

### Diseño y componentes reutilizables

Se conservaron el fondo original del carrito, los paneles negros, el verde `#39FF14`, el azul `#1E90FF`, los textos secundarios grises y el menú lateral administrativo.

Bootstrap se carga desde npm en las entradas React y se usa para grilla adaptable, formularios, botones, tablas, alertas y etiquetas de stock. Las variables y estilos locales mantienen la identidad visual. Los diálogos se controlan desde React con el elemento nativo `dialog`; no requieren scripts adicionales de Bootstrap.

Componentes compartidos: `FormField`, `DataTable`, `ConfirmDialog`, `Notice`, `OrderSummary`, `ErrorBoundary` y `CrudPage`. Los servicios de carrito, órdenes, validación y almacenamiento no dependen de las vistas.

## Navegación e integración con Jordan y Milton

Se usa React Router con `HashRouter`, `Routes`, `Route`, `Link`, `NavLink`, `Navigate` y `Outlet`. Las transiciones internas no recargan la página. Las rutas hash permiten mantener el home HTML original y abrir enlaces profundos en un servidor estático sin reglas de reescritura.

| URL de la aplicación | Vista |
| --- | --- |
| `/app.html#/carrito` | Carrito |
| `/app.html#/checkout` | Checkout |
| `/app.html#/checkout/orden/1` | Comprobante de orden 1, si pertenece a la sesión |
| `/app.html#/admin` | Panel administrativo |
| `/app.html#/admin/productos` | CRUD de productos |
| `/app.html#/admin/usuarios` | CRUD de usuarios |

Las entradas `/carrito/carrito.html`, `/checkout/checkout.html` y las tres páginas HTML administrativas cargan la misma aplicación y seleccionan la vista correspondiente. Los enlaces desde home, catálogo y login originales siguen funcionando.

`FeatureRoutes` se exporta desde `src/App.jsx` para integrarse en un Router compartido; no se debe montar otro `HashRouter` dentro del Router final. También se pueden importar por separado las páginas y servicios de cada funcionalidad. En la integración final se deberán acordar las rutas generales con Jordan y Milton y conectar su catálogo React al registro de productos si corresponde.

### Contrato de almacenamiento

Todas las vistas deben servirse desde el mismo origen: protocolo, host y puerto. Abrir el proyecto como `file://` o utilizar puertos distintos no comparte estos datos.

| Clave conservada | Formato |
| --- | --- |
| `carrito` | Array de `{ nombre, precio, cantidad }` |
| `usuarioActivo` | Objeto de sesión con `nombre`, `apellidos`, `correo`, `rol` y demás campos originales |
| `productosAdmin` | Array de `{ nombre, descripcion, precio, stock, stockCritico, categoria, imagen }` |
| `usuariosAdmin` | Array de `{ run, nombre, apellidos, correo, password, fechaNacimiento, rol, region, comuna, direccion }` |
| `ordenes` | Array de `{ id, cliente, correo, fecha, productos, total, estado }`; puede incluir `direccion` opcional |

`src/services/storage.js` ofrece `KEYS`, `read`, `write`, `writeBatch` y suscripciones. `write` emite `levelup:storage` para actualizar componentes en la misma pestaña; también se escuchan los eventos `storage` y `pageshow`.

`src/services/cart.js` expone `addToCart`, `getCart`, `updateQuantity`, `removeFromCart` y `clearCart`. El catálogo React de otro integrante podrá reutilizarlos sin cambiar la estructura de `carrito`.

Las órdenes generadas son compatibles con `vendedor/ordenes.html`. El login y registro HTML siguen leyendo y escribiendo `usuariosAdmin` y `usuarioActivo` sin modificaciones.

### Alcance técnico

Se conserva el modelo académico sin backend del original. `localStorage` no implementa autenticación de servidor, permisos de servidor, transacciones entre dispositivos ni pagos. Las contraseñas de las cuentas de demostración siguen el formato original para que su login continúe funcionando. La protección de rutas corresponde al prototipo local.

El build incluye las páginas originales. Vite informa avisos sobre los scripts clásicos que no son módulos; el plugin `preserve-legacy-resources` copia esos scripts y las imágenes dinámicas a `dist`, conservando sus rutas. Los avisos no son errores de compilación. Los scripts originales de carrito y administración se mantienen como referencia y no se cargan en las entradas migradas.

## Verificaciones

Se realizaron sobre esta implementación nueva, sin utilizar el build antiguo del respaldo:

- Compilación de producción con `npm.cmd run build` y páginas React/HTML en `dist`.
- Instalación limpia con `npm.cmd ci` y nueva compilación correcta. `npm.cmd ls --depth=0` confirma solo las dependencias declaradas; auditoría npm con 0 vulnerabilidades reportadas.
- React Router navega entre carrito y administración sin recargar el documento; las rutas antiguas abren la vista correcta.
- Login HTML de administrador y de un cliente creado desde el CRUD, y consulta de órdenes desde vendedor HTML.
- Productos: crear, consultar, editar, cancelar, buscar, elegir imagen, precio/stock cero, stock crítico y eliminar con confirmación.
- Usuarios: campos obligatorios, RUN y correo únicos, regiones/comunas, crear, editar y eliminar.
- Carrito: agregar desde React y desde catálogo original, entrada numérica, botones, eliminar, vaciar/cancelar, persistir y sincronizar entre pestañas.
- Checkout: sesión obligatoria, validación de comprador, cálculo correcto, simulación de fallo de cuota con reversión de orden y conservación del carrito, confirmación repetida, comprobante recargable y dos pestañas confirmando simultáneamente.
- Rechazo de edición antigua ante cambios de otra pestaña; conservación de IDs y metadatos externos al editar.
- Cambio de rol propio y eliminación de la cuenta propia actualizan los permisos inmediatamente.
- JSON dañado informa error sin borrar el valor anterior.
- Revisión visual de carrito y administración a 390 px, sin desbordamiento horizontal del documento; las tablas usan desplazamiento interno. Revisión del carrito de escritorio.
- Sin errores JavaScript de página durante los flujos funcionales comprobados.
- Validación de los tres RUN demo corregidos, login original y edición del administrador inicial sin corregir su RUN manualmente; `git diff --check` correcto.

Las comprobaciones de navegador se ejecutaron con herramientas temporales sobre Edge y perfiles aislados; no modificaron el perfil personal del navegador. No se añadió Playwright ni el formateador como dependencia del proyecto. No se desarrollaron Jasmine, Karma ni una suite unitaria general; esa tarea corresponde a Jordan.

## Referencias consultadas

- [React Router: rutas declarativas](https://reactrouter.com/start/declarative/routing).
- [React Router: HashRouter](https://reactrouter.com/api/declarative-routers/HashRouter).
- [Bootstrap: variables CSS](https://getbootstrap.com/docs/5.3/customize/css-variables/).

## Archivos modificados o agregados

- `.gitignore`
- `admin/admin.html`
- `admin/productos-admin.html`
- `admin/usuarios-admin.html`
- `app.html`
- `carrito/carrito.html`
- `checkout/checkout.html`
- `docs/ALEJANDRO.md`
- `package.json`
- `package-lock.json`
- `README.md`
- `src/App.jsx`
- `src/components/ConfirmDialog.jsx`
- `src/components/DataTable.jsx`
- `src/components/ErrorBoundary.jsx`
- `src/components/FormField.jsx`
- `src/components/Notice.jsx`
- `src/components/OrderSummary.jsx`
- `src/data/products.js`
- `src/data/users.js`
- `src/features/admin/AdminDashboard.jsx`
- `src/features/admin/AdminLayout.jsx`
- `src/features/admin/CrudPage.jsx`
- `src/features/admin/ProductForm.jsx`
- `src/features/admin/ProductsPage.jsx`
- `src/features/admin/UserForm.jsx`
- `src/features/admin/UsersPage.jsx`
- `src/features/cart/CartPage.jsx`
- `src/features/cart/ProductPicker.jsx`
- `src/features/cart/QuantityControl.jsx`
- `src/features/checkout/CheckoutPage.jsx`
- `src/main.jsx`
- `src/services/admin.js`
- `src/services/cart.js`
- `src/services/checkout.js`
- `src/services/initialize.js`
- `src/services/money.js`
- `src/services/storage.js`
- `src/services/useStored.js`
- `src/services/validation.js`
- `src/styles/theme.css`
- `vite.config.js`
