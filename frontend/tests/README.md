# Pruebas del proyecto — responsabilidad de Jordan

## Herramientas y ejecución

La suite principal usa **Jasmine + Karma + Chrome Headless**. `npm test` desde la raíz ejecuta la suite completa y devuelve un código distinto de cero ante fallos. No contiene pruebas pendientes, deshabilitadas ni expectativas vacías. Se conserva Vitest como suite adicional, sin reemplazar Jasmine/Karma.

| Comando desde la raíz | Función |
| --- | --- |
| `npm test` | 62 casos Jasmine/Karma en Chrome Headless |
| `npm run test:watch` | Karma en modo continuo |
| `npm run test:vitest` | 51 casos anteriores de React/validaciones en JSDOM |
| `npm run build` | Compilación Vite de producción |
| `npm run lint` | Análisis de código Oxlint |

En PowerShell puede usarse `npm.cmd` si la política de ejecución bloquea `npm.ps1`. Instalar dependencias con `npm --prefix frontend ci`. Karma detecta Chrome en rutas habituales de Windows y respeta `CHROME_BIN` en cualquier plataforma; no descarga un navegador ni desactiva su sandbox. La ejecución en este entorno requirió permiso para iniciar procesos, que se concedió; las suites se ejecutaron realmente.

## Matriz de casos ejecutados

| Área | Archivo Jasmine | Casos | Alcance |
| --- | --- | ---: | --- |
| Login y Registro | `auth.spec.js` | 28 | Pruebas unitarias de RUT, dominios, longitudes, confirmación, edad, región/comuna, persistencia, duplicados, credenciales y errores de almacenamiento |
| Formularios React | `formularios.spec.js` | 9 | Componentes y rutas: render, validación, foco, contraseña visible, navegación, registro/login/logout y protección de cuenta |
| Productos | `comercio.spec.js` | 4 | Catálogo original: render, filtro, agregar y acumular |
| Carrito y checkout | `comercio.spec.js` | 9 | Cantidades, eliminación, cálculo de total, carrito vacío, orden del cliente, estado, limpieza e identificadores |
| CRUD productos | `comercio.spec.js` | 7 | Lectura, creación, edición, eliminación, cancelación y validaciones de precio/stock |
| CRUD usuarios | `usuarios.spec.js` | 5 | Lectura, creación, edición, eliminación y cancelación |
| **Total** | | **62** | **Aprobados en Chrome Headless** |

Las pruebas de formularios y módulos HTML incluyen integración con DOM y localStorage. Se distinguen de las pruebas unitarias puras; las 28 pruebas de autenticación ya superan el mínimo de 10 solicitado. Los 51 casos adicionales de Vitest se conservan, pero no se suman como funcionalidades distintas: varias validaciones se verifican en ambas herramientas.

## Pauta y futuras integraciones

No se encontró una pauta o rúbrica en los archivos locales del proyecto. Por eso no se declara conformidad con requisitos exactos de una pauta no disponible. Las reglas verificadas proceden de los formularios y scripts originales y de las instrucciones del usuario. Queda pendiente cotejar esta matriz cuando se disponga de la pauta.

Los módulos React de productos, carrito, checkout y CRUD todavía no existen en esta rama; sus versiones HTML/JavaScript sí están presentes y ya se prueban. Las pruebas cargan el HTML y el script reales mediante `legacy-fixture.js` en un iframe nuevo por caso, sin copiar la lógica de negocio ni modificar archivos de otros integrantes. Alertas y confirmaciones se sustituyen por spies de Jasmine. La sesión de administrador de las pruebas es ficticia; no se altera la protección de las páginas.

Cuando se integren las versiones React, agregar sus pruebas de componente en `tests/jasmine/*.spec.js` reutilizando el patrón de `formularios.spec.js`, y adaptar esta matriz a sus contratos reales. No se inventan implementaciones futuras ni se marcan como aprobadas funcionalidades ausentes. No se han modificado las ramas main, Alejandro ni Milton.

## Resultado y límites

- Jasmine/Karma: 62/62 aprobados en Chrome Headless 156 sobre Windows.
- Vitest: 51/51 aprobados.
- Build y lint: correctos.
- La ejecución de pruebas en Chrome Headless valida comportamiento; la revisión visual manual en escritorio y móvil sigue pendiente del acceso a la interfaz del navegador.
- Karma emite una advertencia de obsolescencia de `util._extend` de una dependencia durante el proxy de recursos. No provocó fallos; no se ocultó ni se deshabilitaron verificaciones.
- Son pruebas del frontend académico: no hay backend ni pasarela real de pago. Checkout verifica la creación local de órdenes.
