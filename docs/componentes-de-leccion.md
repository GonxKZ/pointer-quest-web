# Componentes de las lecciones

Esta guía es para quien escribe o corrige una lección. Explica los tres componentes comunes con los que una lección enseña código, cifras y preguntas: `CodeBlock`, `PerformanceMonitor` y `Quiz`.

Se importan de `src/design-system`. Sus propios textos salen en español o en inglés, según `useApp().state.language`, así que solo funcionan dentro de `AppProvider`. Lo que les pasa la lección se enseña tal cual: traducirlo es cosa de la lección.

## Ejemplo

```tsx
import { CodeBlock, PerformanceMonitor, Quiz, type QuizQuestion } from '../design-system';

const moveCode = `#include <iostream>
#include <memory>
#include <utility>

int main() {
    auto first = std::make_unique<int>(42);
    auto second = std::move(first);

    std::cout << *second << '\\n';
    std::cout << (first == nullptr) << '\\n';
}`;

const questions: QuizQuestion[] = [
  {
    id: 'moved-from',
    prompt: '¿Qué queda en first después de moverlo?',
    options: ['El mismo entero', 'Un puntero nulo', 'No se puede saber'],
    answer: 1,
    explanation: 'El estándar garantiza que un unique_ptr queda vacío después de moverlo.',
  },
  {
    id: 'releases',
    prompt: '¿Cuántas veces se libera el entero?',
    options: ['Ninguna', 'Una', 'Dos'],
    answer: 1,
    explanation: 'Al terminar main solo lo posee second, y lo libera su destructor.',
  },
];

export default function MoveLesson() {
  return (
    <>
      <CodeBlock
        title="Mover un unique_ptr"
        filename="move.cpp"
        code={moveCode}
        highlightLines={[6]}
        annotations={[
          { line: 7, content: 'El entero cambia de dueño. No se copia.' },
          { line: 10, content: 'Comparar es seguro. Leer *first no lo sería.', type: 'warning' },
        ]}
      />
      <PerformanceMonitor
        metrics={[
          { name: 'Reservas de memoria', value: 1 },
          { name: 'Liberaciones', value: 1 },
        ]}
      />
      <Quiz id="move-unique-ptr" questions={questions} />
    </>
  );
}
```

Este ejemplo está también en `src/design-system/components/__tests__/LessonExample.test.tsx`. Allí se compila y se usa, y la prueba falla si los dos dejan de ser iguales. Las dos cifras salen de ejecutar el programa contando las llamadas a `operator new` y a `operator delete` entre la línea 6 y el final de `main`.

## CodeBlock

Enseña el código letra por letra como está escrito. Colorea C y C++ recorriendo el texto una sola vez.

| Propiedad | Qué hace |
| --- | --- |
| `code` o el contenido de la etiqueta | El código. No se recorta: si empieza por un salto de línea, la primera línea sale vacía |
| `language` | `cpp`, si no se dice otra cosa. `c` también se colorea; `javascript`, `typescript`, `bash` y `text` salen sin colores |
| `title`, `filename` | El nombre del bloque. Si faltan los dos, se llama «Código C++» |
| `highlightLines` | Líneas que se marcan. La primera es la 1 |
| `annotations` | Notas sobre una línea: `{ line, content, type }`. `type` puede ser `info`, `warning`, `error` o `success` |
| `showLineNumbers` | `true`, si no se dice otra cosa. Los números no se copian |
| `maxHeight` | Altura a partir de la cual el código se desplaza |
| `copyable` | Botón de copiar. Está puesto, si no se dice otra cosa |
| `editable`, `onEdit` | Botón de editar. Al guardar se llama a `onEdit` con el texto nuevo |

- **Las notas salen debajo del código**, con el número de su línea. Si cambias el código, repasa los números: el componente no puede saber si siguen apuntando a la línea que querías.
- **Un bloque que no cabe se recorre con el teclado.** Se llega a él con el tabulador y se mueve con las flechas. El lector de pantalla dice su nombre, así que pon `title` cuando haya más de un bloque.
- **Los colores son los del tema que rodea al bloque.** No dependen de lo que haya pintado detrás.

El coloreado distingue comentarios, cadenas, números, directivas y palabras clave. No entiende el programa: un tipo propio sale como texto normal.

## PerformanceMonitor

Enseña las cifras que recibe en `metrics`, cada una con `name` y `value`. No mide nada. Sin cifras no pinta nada.

Una cifra tiene que poder comprobarse. Vale la que sale de contar en el propio código, como en el ejemplo, y vale una medida si la lección dice con qué se hizo.

## Quiz

Recibe un `id` y una lista de preguntas:

| Campo | Qué es |
| --- | --- |
| `id` | Nombre de la pregunta. No se ve, y no se repite dentro del cuestionario |
| `prompt` | El enunciado |
| `options` | Las respuestas posibles |
| `answer` | El lugar de la buena dentro de `options`. La primera es la 0 |
| `explanation` | Por qué es esa. Sale al corregir, se haya acertado o no |

Los identificadores van con la nota a quien la guarde. El del cuestionario tiene que ser distinto en cada lección, y ninguno debería cambiar después de publicarla.

Cómo se comporta:

- No se corrige hasta que todas las preguntas tienen respuesta. Si falta alguna, dice cuáles y lleva el foco a la primera.
- Al corregir, las respuestas quedan bloqueadas y cada pregunta enseña su explicación.
- La nota es el porcentaje de aciertos, redondeado: cinco de cinco es 100 y una de cinco, 20.
- Todo se puede hacer con el teclado: tabulador para cambiar de pregunta, flechas para elegir e Intro para corregir.

### Adónde va la nota

Al corregir, `Quiz` llama una sola vez a `report`, de `useLessonResult()` (`src/context/LessonResultContext.tsx`), con esto:

```ts
{
  source: 'move-unique-ptr',
  score: 50,
  exercises: [
    { exerciseId: 'moved-from', completed: true, score: 100 },
    { exerciseId: 'releases', completed: false, score: 0 },
  ],
}
```

Quien quiera recibirlo rodea la lección con `<LessonResultContext.Provider value={{ report }}>`. Si nadie lo hace, la nota se ve en la pantalla y no se guarda.

## Tarjetas y barras de los paneles

`Card`, `Metric`, `Badge` y `Progress` toman el fondo y el texto del tema. Una barra necesita un nombre para quien no la ve, y lo busca en este orden: `aria-label`, `label` y el título de la tarjeta en la que está. Si una tarjeta tiene varias barras, da a cada una el suyo:

```tsx
<Progress aria-label="Punteros inteligentes" value={40} />
```

`label` se escribe encima de la barra. `aria-label` no se ve, y es la opción cuando el nombre ya está escrito al lado.
