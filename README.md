# Level-Up Gamer

Proyecto académico de una tienda online de productos para gamers
en Chile, con despachos a todo el país.

## Objetivo

Desarrollar un sitio web básico con HTML, CSS y JavaScript,
aplicando estructura semántica, estilos propios, validaciones
de formularios y trabajo colaborativo mediante GitHub.

## Misión

Proporcionar productos de alta calidad para gamers en todo Chile,
ofreciendo una experiencia de compra única y personalizada,
con un enfoque en la satisfacción del cliente y el crecimiento
de la comunidad gamer.

## Visión

Ser la tienda online líder en productos para gamers en Chile,
reconocida por su innovación, servicio al cliente excepcional
y un programa de fidelización basado en gamificación.

## Tecnologías

- HTML: estructura y contenido.
- CSS: estilos personalizados en archivos externos.
- JavaScript: interacciones y validaciones de formularios.
- Git y GitHub: control de versiones y colaboración.

## Alcance de esta entrega

- Navegación mediante hipervínculos.
- Imágenes, botones y videos.
- Formularios con validaciones y mensajes personalizados.
- Pie de página.
- Diseño visual inspirado en la cultura gamer.

Esta etapa no contempla conexión a una base de datos.
Las funciones que requieran un servidor se representarán
como demostraciones cuando corresponda.

## Diseño visual

- Fondo principal: #000000.
- Acentos: #1E90FF y #39FF14.
- Texto principal: #FFFFFF.
- Texto secundario: #D3D3D3.
- Tipografía general: Roboto.
- Encabezados: Orbitron.

## Integrantes

- Milton: rama milton.
- Alejandro : rama alejandro.
- Jordan: rama jordan.

## Organización del trabajo

Cada integrante realizará sus aportes y commits en su propia rama.
El trabajo se integrará en main mediante pull requests.

## Migración React de Alejandro

Carrito, checkout y administración se implementaron con React, Vite, React Router y Bootstrap conservando el diseño y las claves de almacenamiento originales.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abrir `http://127.0.0.1:5173/app.html`. El home HTML original sigue en `/`.

Para compilar: `npm.cmd run build`. Para revisar el build: `npm.cmd run preview`.

Consultar [la entrega de Alejandro](docs/ALEJANDRO.md) para conocer el análisis, las reglas, las cuentas demo, las verificaciones y el contrato de integración con Jordan y Milton. Los cambios permanecen locales, pendientes de revisión y aprobación; Jasmine y Karma corresponden a Jordan.
