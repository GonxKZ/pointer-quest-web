# Comprobación del C++

Las lecciones enseñan más de 600 ejemplos de C++. `tools/cpp` los compila todos con GCC y con Clang, compara el resultado con lo que hay apuntado de cada uno y falla si algo ha cambiado sin que nadie lo diga. También ejecuta programas que usan el código de las lecciones, para comprobar que hace lo que la lección cuenta.

## Ejecutarla

Hacen falta Node y Docker. En Windows, ejecútala dentro de WSL. Los compiladores van en una imagen de Docker, así que el resultado no depende del ordenador. La primera vez tarda unos minutos en construirla.

```bash
node tools/cpp/check.mjs                         # las 120 lecciones
node tools/cpp/check.mjs 7 10-12                 # solo la 7, la 10, la 11 y la 12
node tools/cpp/check.mjs --since origin/master   # solo las que has cambiado
```

Cada problema ocupa una línea, con el archivo y la línea donde está:

```text
src/lessons/Lesson01_RawPtr.tsx:170: lesson 1, cppCode: it compiled with Clang and now does not: expected ';' at end of declaration
```

Las líneas que dicen `known error` no hacen fallar la comprobación. Son errores que la lección ya tenía cuando se apuntó, y están ahí para que alguien los arregle.

## Cambiar un ejemplo

1. Cambia la lección y pasa la comprobación con su número: `node tools/cpp/check.mjs 7`.
2. Si lo que dice es lo que querías, apúntalo: `node tools/cpp/check.mjs --update 7`. Solo cambia `tools/cpp/lessons/007/`.
3. Mira el diff de `expected.json` y súbelo con la lección.

También hay que apuntar lo que mejora. Si arreglas un error y no lo apuntas, la comprobación falla: de lo contrario, el error podría volver sin que nadie lo viera.

Cada ejemplo se reconoce por una huella de su texto, no por la línea en que está. Moverlo dentro de la lección no obliga a apuntar nada.

## Añadir un ejemplo

`--update` lo añade a la lista y, si compila, no hay que hacer más. Si no compila, la comprobación pide que digas en `kind` por qué:

| `kind` | Qué es |
| --- | --- |
| `complete` | Tiene que compilar. Si `gcc` o `clang` guardan un error, la lección tiene ese error hoy |
| `snippet` | Un trozo: usa algo que la lección no enseña con él, o reúne casos que no van juntos |
| `deliberate-error` | La lección lo enseña porque no compila |
| `other-language` | No es C++. No se compila |

Los demás campos de cada ejemplo son estos:

| Campo | Qué guarda |
| --- | --- |
| `name` | Cómo lo llama la lección: la clave, el caso, la variable o la función que lo contiene |
| `hash` | La huella de su texto |
| `note` | Lo que convenga explicar, en inglés. Es opcional |
| `context` | Líneas de C++ que van delante al compilar, con lo que le falta al ejemplo |
| `uses` | Líneas de C++ que van detrás y usan sus plantillas |
| `gcc` y `clang` | `ok`, o el primer error con su línea, contada desde el principio del ejemplo, y cuántos hay en total |

`kind`, `note`, `context` y `uses` los escribe una persona, y `--update` los conserva. Lo demás lo escribe `--update`.

Con `context`, un `snippet` también se comprueba entero. Si con lo que le faltaba delante sigue sin compilar, el error es de la lección, y su `kind` es `complete`.

`sources` son los archivos de donde salen los ejemplos de la lección. Si aparece C++ de esa lección en otro archivo, como `src/catalog/content/007.ts`, la comprobación avisa y `--update` lo añade.

### Plantillas

El compilador apenas mira el cuerpo de una plantilla hasta que alguien la usa, y así se escapan errores que cualquiera encontraría al copiar el ejemplo. Por eso la comprobación exige que cada plantilla se use al menos una vez, y dice cuál falta. Si no la usa el propio ejemplo, se usa en `uses`:

```json
"uses": [
  "template struct Stack<int>;",
  "template struct Use<&swap_values<int>, &Pool::create<int>>;"
]
```

`template struct Stack<int>;` obliga a compilar la clase entera, con todas sus funciones. Las funciones que son plantillas por sí mismas van en `Use`, que solo existe en la comprobación y también llega a las privadas.

## Añadir un programa

Un programa comprueba lo que el código hace, no solo que compile. Es un archivo `.cpp` junto al `expected.json` de la lección, y toma de ella cualquier ejemplo por su nombre, tal como se enseña hoy:

```cpp
// The fixed version of the scenario does not lose memory.
#include "lesson/fix-4.cpp"

int main() { safe_cycle(); }
```

Si el ejemplo es un programa entero, basta con incluirlo. Para usar solo una parte, cámbiale antes el nombre a su `main`:

```cpp
#define main whole_example
#include "lesson/lock_guards.cpp"
#undef main

int main() { demonstrate_basic_lock_guard(); }
```

Se compila con GCC y se ejecuta dos veces, porque el compilador no puede buscarlo todo a la vez:

- `memory check` busca accesos a memoria que no toca, fugas y operaciones que la norma deja sin definir (AddressSanitizer y UndefinedBehaviorSanitizer).
- `threads check` busca datos que dos hilos usan a la vez sin ponerse de acuerdo (ThreadSanitizer).

El programa pasa si termina con 0 en las dos. Para comprobar un valor, usa `assert`.

Si el programa está para enseñar un fallo, dilo en una línea, con un texto que salga en el informe del fallo:

```cpp
// Expects: attempting double-free
```

Entonces pasa solo si una de las dos ejecuciones termina mal y dice ese texto.

Al corregir un error de una lección, escribe primero el programa que falla con el código antiguo. Después corrige la lección, y el mismo programa tiene que pasar.

## Dónde se ejecuta

El código de las lecciones se compila y se ejecuta en un contenedor sin red, sin permisos y con el disco de solo lectura, salvo la carpeta de trabajo. Un programa se corta a los 60 segundos, y también si pasa de 1,5 GB de memoria o escribe un archivo de más de 64 MB. Si se corta, cuenta como fallo.

En GitHub la ejecuta [cpp.yml](../.github/workflows/cpp.yml), que reparte las lecciones entre tres máquinas con `--shard`. Un pull request comprueba las lecciones que cambia, o todas si cambia la propia comprobación. En `master` se comprueban siempre todas.

Las pruebas de la comprobación son estas, y también necesitan Docker:

```bash
node --test "tools/cpp/**/*.test.mjs"
```

## Cambiar los compiladores

La imagen está en `tools/cpp/image`. Lleva GCC 15.2.0 y Clang 21.1.8 de Ubuntu 26.04, y las bibliotecas pequeñas que usan algunas lecciones, como GoogleTest o SQLite. La versión de todo está escrita en el `Dockerfile`: otra daría otros mensajes, y habría que volver a apuntar las 120 lecciones.

Los ejemplos se compilan en C++23 y tienen disponible toda la biblioteca estándar aunque no la incluyan, porque las lecciones no suelen repetir los `#include`.

## Qué no comprueba

- Los ejemplos de una sola línea no se compilan, porque no se distinguen de un trozo de código citado en el texto.
- De cada ejemplo solo se apuntan el primer error y cuántos hay. Los demás se ven al arreglar el primero.
- En un trozo que no compila, lo que hay después del primer error está sin comprobar mientras no tenga `context`.
- No exige usar las lambdas genéricas, los alias de plantilla ni los `concept`, donde también puede esconderse un error.
- No avisa de lo que compila y es una mala práctica: los avisos del compilador están apagados.
