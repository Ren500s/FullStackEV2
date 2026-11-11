# Pruebas de Level Up Gamer — rama Jordan

## Ejecución comprobada (11 de noviembre de 2026)

Desde `frontend`, con dependencias instaladas y Chrome disponible:

```powershell
npm.cmd test
npm.cmd run build
```

Resultado final: **73 pruebas Jasmine/Karma ejecutadas, 73 aprobadas, 0 fallidas**, sin casos deshabilitados ni pendientes. Chrome Headless 156 en Windows. Build Vite correcto (28 módulos). El sandbox bloqueó inicialmente el inicio de procesos (`spawn EPERM`); la ejecución con permisos de procesos terminó con código 0. La advertencia `util._extend` procede de una dependencia y no impidió la ejecución. Vitest se conserva como suite adicional y no se ejecutó en esta actualización.

## Qué código verifica cada prueba

| Archivo | Casos | Implementación verificada |
| --- | ---: | --- |
| `jasmine/auth.spec.js` | 28 | Servicio de autenticación React de Jordan (`frontend/src/auth.js`), conservado sin cambios |
| `jasmine/formularios.spec.js` | 9 | Login, Registro, navegación y protección de cuenta React de Jordan, conservados sin cambios |
| `jasmine/comercio.spec.js` | 4 | Catálogo HTML/JavaScript original: tarjetas, filtro, agregar y acumular; utiliza iframe con `legacy-fixture.js` |
| `jasmine/alejandro.spec.js` — carrito/checkout | 16 | Componentes React y servicios reales de Alejandro |
| `jasmine/alejandro.spec.js` — administración | 16 | Componentes React y servicios reales de Alejandro, incluidos ambos CRUD |
| **Total** | **73** | **69 de código React y sus servicios; 4 de código original** |

Los anteriores 21 casos de carrito/checkout/CRUD HTML fueron sustituidos por 32 casos contra React y sus servicios; el CRUD de usuarios ahora está en `alejandro.spec.js`. No se eliminaron pruebas de Login/Registro. Las pruebas de servicios no se presentan como pruebas de interfaz: se complementan con React Testing Library en Chrome real para botones, formularios, tablas, diálogos y rutas.

## Comparación de ramas y procedencia

Se actualizó `origin` mediante `git fetch origin`. Jordan parte de `c46ad31`; `origin/Alejandro` quedó en **239980dea5b3b68d9db20cb7415c23b92c7174b8**. Sus siete commits incluyen migración de carrito, checkout, CRUD de productos/usuarios, validaciones y correcciones de integración. La rama local `Alejandro` estaba desactualizada (commit inicial), por eso se comparó la referencia remota solicitada.

Alejandro implementó la aplicación en `src/` de la raíz; Jordan tiene autenticación en `frontend/src/`. Para probar el código real sin hacer merge ni alterar la aplicación de Jordan, `fixtures/alejandro/src/` conserva los **30 archivos exactos** del árbol `src/` de ese commit. Se verificaron sus hashes Git contra los blobs originales. No se copiaron implementaciones de lógica a las pruebas ni se modificaron esos archivos funcionales. No se importó `main.jsx` (arranque, Bootstrap e inicialización de datos demo): las pruebas montan `FeatureRoutes` bajo `MemoryRouter` con datos aislados en localStorage.

Esta copia es una referencia fijada a un commit, no una sincronización automática con futuros cambios de Alejandro. Para actualizarla, exportar nuevamente `src/` desde el commit deseado, verificar hashes y volver a ejecutar la suite. Después de integrar las aplicaciones, reemplazar los imports de la copia por los de producción y conservar los escenarios.

### Componentes, servicios y rutas identificados

- `App.jsx`: `FeatureRoutes`; `/carrito`, `/checkout`, `/checkout/orden/:id`, `/admin`, `/admin/productos`, `/admin/usuarios`, compatibilidad con rutas HTML y página no encontrada.
- Carrito: `CartPage`, `ProductPicker`, `QuantityControl`.
- Checkout: `CheckoutPage`, `BuyerForm` interno, `ReceiptPage`.
- Administración: `RequireAdmin`, `AdminLayout`, `AdminDashboard`, `CrudPage`, `ProductsPage`, `UsersPage`, `ProductForm`, `UserForm`.
- Compartidos: `ConfirmDialog`, `DataTable`, `ErrorBoundary`, `FormField`, `Notice`, `OrderSummary`.
- Servicios: `cart` (normalización, lectura, agregar, cantidad, eliminar, vaciar), `checkout.placeOrder`, `admin.saveRecord/deleteRecord`, `storage` (lectura, validación JSON, escrituras con reversión, eventos y `requireAdmin`), `money`, `validation`, `useStored`, `initialize`; datos iniciales en `data/`.

## Cobertura nueva

- Agregar desde selector React y acumular sin duplicar filas; aumentar/disminuir; eliminar explícitamente o al llegar a cero; persistencia y nuevo montaje; total con varios productos.
- Cantidades negativas/fraccionarias/no numéricas en servicios y edición fraccionaria en interfaz.
- Checkout con sesión y carrito obligatorio; validación de comprador; doble clic produce una sola orden; comprobante, total, cliente, estado y limpieza persistida.
- IDs posteriores al máximo existente; rechazo de carrito o sesión cambiados y carrito vacío en servicio; comprobante ajeno no disponible.
- Productos y usuarios: listado React; creación/edición mediante formulario y servicios; eliminación y cancelación mediante diálogo; rechazo de edición desactualizada; protección de rutas y escrituras para clientes; panel sin sesión.
- Validación de producto vacío, precio negativo, stock fraccionario, RUN inválido y usuario duplicado.

## Pendientes y límites

- Integrar las aplicaciones React en producción. No se hizo merge, push ni reset. Los cambios se separaron en commits locales con autorización del usuario. La propuesta es incorporar selectivamente `src/` de Alejandro a un módulo de producción, conciliar dependencias y Router con Login/Registro y actualizar imports de pruebas, mediante cambios revisables en Jordan. No sobrescribir `frontend/src/App.jsx` ni los archivos de autenticación.
- El build ejecutado compila la aplicación actual de Jordan. Karma/esbuild sí compila y ejecuta las rutas y servicios de Alejandro importados por las pruebas; el build no certifica una integración de producción todavía inexistente.
- Catálogo sigue siendo HTML/JavaScript original: no hay catálogo React equivalente en el commit revisado.
- Cobertura adicional pendiente: fallos de cuota y reversión de storage, JSON corrupto, carreras entre pestañas reales, búsqueda de tablas, inicialización demo, cambios de la propia cuenta administrativa, accesibilidad completa y revisión visual. La prueba de doble clic valida un formulario; no simula concurrencia entre navegadores.
- No existe backend ni cobro bancario real en este flujo. Se comprueba la generación local de órdenes.

## Organización de commits locales

1. `test: incorporar referencia verificable de React de Alejandro (239980d)` — `fixtures/alejandro/`.
2. `test: sustituir carrito checkout y CRUD legado por pruebas React` — `alejandro.spec.js`, reducción de `comercio.spec.js` y eliminación de `usuarios.spec.js` legado.
3. `docs: actualizar matriz Jasmine Karma y limites de integracion` — este README.
