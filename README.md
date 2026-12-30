# Pointer Quest Web

[![CI](https://github.com/GonxKZ/pointer-quest-web/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/GonxKZ/pointer-quest-web/actions/workflows/ci.yml)

Una web para aprender los punteros de C++. Tiene 120 lecciones, desde `int*` hasta las estructuras de datos que comparten varios hilos. Cada una junta una explicación, código C++ y casi siempre una escena 3D.

Está hecha con React y TypeScript, y dibuja con Three.js, una biblioteca de gráficos 3D. Todo pasa en el navegador: no hay servidor propio ni cuentas de usuario.

Todavía tiene fallos, y algunos estorban bastante. Están en [Estado actual](#estado-actual).

## Probarla

Hace falta [Node.js](https://nodejs.org/) 24, desde la 24.15. También sirven la 22, desde la 22.22.2, y la 26.

```bash
git clone https://github.com/GonxKZ/pointer-quest-web.git
cd pointer-quest-web
npm ci
npm start
```

La web se abre en <http://localhost:3000> y las lecciones están en <http://localhost:3000/lessons>. Hace falta Chrome o Edge 111, Firefox 114, Safari 16.4 o una versión posterior, todas de 2023.

## Qué enseña

| Lecciones | De qué tratan |
| --- | --- |
| 1 a 9 | Punteros corrientes: `nullptr`, punteros colgantes, `new` y `delete`, `const` |
| 10 a 19 | Punteros inteligentes: `unique_ptr`, `shared_ptr` y `weak_ptr` |
| 20 a 41 | Referencias, punteros a funciones, aritmética, contenedores, alineación y conversiones |
| 42 a 60 | Patrones de diseño, quién es dueño de cada objeto y un primer examen |
| 61 a 77 | Cuándo empieza y acaba la vida de un objeto, dos punteros a un mismo sitio, `string_view` y `span` |
| 78 a 94 | Reservas de memoria propias y RAII, que ata cada recurso a la vida de un objeto |
| 95 a 106 | Hilos, comportamiento indefinido y depuración |
| 107 a 120 | Aplicaciones: sistemas empotrados, videojuegos, redes y bases de datos, y el examen final |

En muchas escenas, arrastrar con el ratón gira la vista y la rueda acerca o aleja.

## Estado actual

Comprobado el 28 de diciembre de 2026.

Funciona:

- Compilar la web, pasar sus pruebas y abrirla desde un clon nuevo. GitHub lo repite con cada cambio.
- Abrir las lecciones de la 1 a la 119, si hay conexión a internet.
- Elegir el tema claro o el oscuro. La web recuerda la elección.

No funciona, o funciona a medias:

- **Lecciones.** 93 piden la letra de sus escenas a un servidor ajeno, `cdn.jsdelivr.net`, y no pasan de «Cargando» si no responde. La lección 120 y la página `/3d` piden una letra que no existe, así que no llegan a abrirse nunca.
- **Código C++.** En 69 lecciones los ejemplos salen mezclados con restos de HTML, como `&span style`. Aparte de eso, hay ejemplos que no compilan, como el primero de la lección 61, y otros que fallan al ejecutarlos, como el primero de la 10, al que además le falta una cabecera.
- **Medidas de rendimiento.** Muchas lecciones enseñan como medidas números al azar o escritos a mano.
- **Cuestionarios y exámenes.** La nota no se guarda. El examen de la lección 60 da el certificado a quien pulsa todos sus botones, sin leer nada.
- **Progreso.** Ninguna lección se da por terminada, y el panel marca siempre 0 de 120. Las gráficas de `/analytics` enseñan datos inventados.
- **Menú.** El título de la web tapa el enlace a las lecciones, y en un móvil casi ningún enlace queda a la vista. Desde la portada sí se llega a ellas.
- **Idioma.** Al recargar, la interfaz vuelve al inglés, y hay páginas que solo están en español.
- **Sin conexión.** La web se guarda en el navegador para abrirse sin internet, pero tras una sola visita sale en blanco, y la mayoría de las lecciones no llegan a guardarse.
- **Consumo.** Las lecciones 50, 53, 54, 58, 61 a 72, 93, 94 y 107 repintan la página sin parar y tienen ocupado el procesador.
- **Motor de Rust.** En `pointer-quest-wasm/` hay un motor de dibujo escrito en Rust. La web no lo carga.

## Comprobar un cambio

```bash
npm run type-check
npm run lint
npm run unused
npm run format:check
npm test
npm run build
npx playwright install --only-shell chromium
npm run e2e
```

Los cuatro primeros miran los tipos, los errores frecuentes, los archivos y las dependencias que nadie usa, y el formato, que solo se exige en las carpetas nuevas. `npm test` prueba los componentes sin navegador, y `npm run build` deja la web compilada en `build/`. La orden de Playwright descarga el navegador que usan las pruebas y solo hace falta la primera vez. `npm run e2e` abre en él la web compilada y comprueba que las páginas no dan errores ni repintan solas.

GitHub pasa lo mismo en cada pull request, y rechaza el cambio si el primer archivo de JavaScript que descarga la web llega a 120 kB comprimido con gzip. [CONTRIBUTING.md](CONTRIBUTING.md) explica cómo proponer un cambio.

## Cómo está organizado

```
src/
├── lessons/         las 120 lecciones, un archivo cada una
├── visualization/   el diagrama por pasos que acompaña a las lecciones
├── 3d/              escenas 3D que no son de una lección concreta
├── pages/           la portada
├── components/      las demás páginas, el menú y los paneles
├── design-system/   temas, botones, cuadros de código y otras piezas comunes
├── context/         lo que comparten las páginas: idioma, tema y progreso
├── accessibility/   el foco, los atajos de teclado y los avisos al lector de pantalla
├── hooks/, utils/   cálculo del progreso, animaciones y otras funciones de apoyo
├── translations/    textos en español de algunas escenas y lecciones
├── types/           tipos que usan varias carpetas
└── __tests__/       pruebas con Vitest; 3d, components y context tienen además las suyas
index.html           la página que carga la aplicación
e2e/                 pruebas que abren la web en un navegador, con Playwright
public/              los archivos que se publican tal cual
pointer-quest-wasm/  el motor de Rust
```

`src_backup_20250827_051648/` es una copia de `src` del 27 de agosto de 2025. La web no la usa.

[DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md) cuenta cómo se usan las piezas comunes, y [CHANGELOG.md](CHANGELOG.md), qué cambia en cada versión.

## Ideas para más adelante

- Usarla sin conexión, instalada como una aplicación
- Aprender en grupo
- Realidad virtual y aumentada
- Conexión con editores de código en línea
- Más juegos y retos

## Licencia

[MIT](LICENSE). Copyright (c) 2025 Gonzalo García Lama.

## Agradecimientos

- **Three.js** por la librería de gráficos 3D
- **React** por el framework de UI
- **Rust** por el lenguaje de sistemas
- **WebAssembly** por la portabilidad
