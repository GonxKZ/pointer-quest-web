# Catálogo de lecciones

`src/catalog/` dice de cada una de las 120 lecciones cómo se titula, de qué trata, qué nivel tiene, cuánto dura y en qué idioma está. La lista de `/lessons` sale de ahí. Si otra parte de la aplicación necesita uno de esos datos, lo pide al catálogo y no lo vuelve a escribir. Un dato que está en dos sitios acaba siendo distinto en cada uno.

```ts
import { getLesson, lessons, topics } from '../catalog';

getLesson(24)?.title.es; // 'Aritmética de punteros: operadores + y -'
getLesson(121); // undefined
lessons.filter((lesson) => lesson.difficulty === 'expert').length; // 40
```

## Qué hay en cada archivo

| Archivo | Qué contiene |
|---|---|
| `entries/007.ts` | La ficha de la lección 7. Hay una por lección, con el número de tres cifras |
| `content/007.ts` | La teoría y los ejercicios de la lección 7. Solo los tienen 27 lecciones |
| `introduction.ts` y `content/000.ts` | La introducción a los punteros que abre la lista. No es una lección: no tiene página propia |
| `topics.ts` y `difficulties.ts` | Los temas y los niveles, con su nombre en los dos idiomas |
| `index.ts` | Lo que se importa desde fuera |
| `search.ts` | La búsqueda por número y por palabras |
| `Theory.tsx` y `TheoryText.tsx` | Descargan y dibujan una teoría |

`index.ts` nombra los archivos uno a uno. Cargarlos por patrón ahorraría líneas, pero webpack y Vite lo escriben de formas distintas.

## La ficha

| Campo | Qué significa |
|---|---|
| `id` | El número de la lección, el mismo de su dirección: `/lessons/7` |
| `title`, `description` | En español (`es`) y en inglés (`en`). No se repiten entre lecciones |
| `topic` | Uno de los identificadores de `topics.ts` |
| `difficulty` | `beginner`, `intermediate`, `advanced` o `expert`. Es la única que vale: la página de la lección no debe declarar otra |
| `minutes` | Cuánto se tarda, a ojo. Más abajo se cuenta de dónde sale |
| `languages` | El idioma de la mayor parte del texto de la lección, o los dos si se puede elegir. No quiere decir que todo esté en él: la 21 está en español, pero sus pestañas están en inglés. La ficha, en cambio, siempre está en los dos |
| `related` | Otras lecciones que tratan lo mismo, por número |
| `quiz` | Opcional. La lección acaba con el cuestionario común. La pone quien lo monta |
| `underReview` | Opcional. La lección tiene errores conocidos |

`quiz` y `underReview` solo admiten `true`. Cuando no se cumplen, se borra la línea.

## Las páginas que todavía no siguen el catálogo

Las páginas de las lecciones son anteriores al catálogo y escriben por su cuenta el título, el tema y el nivel. Hasta que la rama `fix/lesson-page` lo cambie, pueden no decir lo mismo que la lista. Donde más se nota es en el nivel, y el bueno es el de la ficha:

- 41 páginas declaran el suyo. En 15 no es el de la ficha: 3, 4, 5, 7, 65, 67 a 70, 73, 79 y 82 a 85.
- 19 no lo declaran, y la plantilla `LessonLayout` pone «Beginner» en todas, aunque ninguna es para principiantes: 11 a 22, 80, 81, 86 a 88, 93 y 94.

Cuando esa rama entre, este apartado sobra.

## Lecciones en revisión

`underReview: true` avisa a quien estudia de que el C++, las cifras o las preguntas de esa lección tienen errores que ya se conocen. La lista lo dice en cada tarjeta. Quien corrige una lección quita la marca en el mismo cambio, y no antes. Para saber cuántas quedan:

```bash
grep -l 'underReview: true' src/catalog/entries/*.ts | wc -l
```

La marca cuenta también para la teoría: si un ejemplo de `content/007.ts` no compila, la lección 7 está en revisión.

## Los minutos

Son una orientación. Nadie ha cronometrado a una persona haciendo las lecciones.

41 lecciones ya decían cuánto duraban en su propio código, y ese número se ha conservado. Las otras 79 no decían nada. Su duración se ha calculado con lo que esas 41 tienen en común: cuanto más código enseña una lección, más dura. La cuenta es `17,4 + 0,55 × √(líneas de código) + 0,5 × preguntas`, redondeada a 5 minutos, y con las 41 conocidas se equivoca en unos 5 minutos de media.

## La teoría

La mayor parte viene de las fichas que tenía la lista en agosto de 2025, que un cambio posterior quitó. Están en el commit `043bd69`. Se han corregido las frases que no eran exactas y se han quitado los emojis.

Cada archivo guarda una lista de apartados por idioma. Un texto puede estar en un solo idioma: entonces se enseña igual, con un aviso, a quien tiene la aplicación en el otro.

```ts
const content007: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: [
        'Un párrafo, con `código` y **algo importante**.',
        ['Una lista', 'con dos elementos'],
        { steps: ['Primer paso', 'Segundo paso'] },
      ],
      examples: [
        {
          code: String.raw`std::cout << "Hola\n";`,
          explanation: ['Qué hace el ejemplo.'],
        },
      ],
      exercises: ['Un ejercicio'],
    },
  ],
};
```

El código va en `String.raw` para que el `\n` de C++ llegue tal cual. Sin eso, JavaScript lo convierte en un salto de línea y la cadena de C++ queda partida.

La teoría no se descarga con la lista. Cada archivo es un trozo aparte de la aplicación, que se pide cuando alguien abre esa teoría.

## Cambiar una lección

1. Cambia su ficha en `entries/` y, si hace falta, su teoría en `content/`. `index.ts` no se toca.
2. Si la lección pasa a tener teoría y antes no la tenía, crea el archivo y añádelo a la lista de `index.ts`.
3. Pasa `npm run type-check`, `npm run format:check` y `npm test -- src/catalog`.

Las pruebas exigen que haya 120 lecciones en orden, que los títulos y las descripciones existan en los dos idiomas y no se repitan, que las lecciones relacionadas existan y que ningún texto deje a la vista un `**` o una comilla invertida sin cerrar.
