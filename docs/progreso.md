# Progreso del estudiante

Qué guarda la web sobre quien estudia, dónde lo guarda y qué hace cuando algo falla.

## Dónde se guarda

En el `localStorage` del navegador, y en ningún otro sitio. No hay servidor, así que cada navegador tiene su propio progreso, y borrar los datos del sitio lo borra también. Para llevarlo a otro ordenador está el archivo que se descarga en `/data`.

| Clave | Qué hay |
| --- | --- |
| `pq-progress` | Todo el progreso, con el número de versión del formato |
| `pq-backup-<fecha>` | Cada copia hecha en `/data` |
| `pq-damaged-<suma>` | Lo que no se pudo leer, tal como estaba |

La primera versión repartía lo mismo en `pq-student-profile`, `pq-lesson-progress` y `pq-study-sessions`. Se sigue leyendo, y pasa a `pq-progress` con el primer cambio.

El tema y los ajustes de accesibilidad van en otras claves y no son parte del progreso.

## Qué se guarda y qué se calcula

De cada lección se guarda si está completada y desde cuándo, la mejor nota, el tiempo, los ejercicios, las notas de quien estudia y cada intento con su fecha. De cada sesión de estudio, cuándo empezó y terminó y qué lecciones se hicieron, aunque ninguna página las enseña. Del perfil, el nombre, el correo y la fecha en que empezó. La web no pide ni el nombre ni el correo: se crea un perfil vacío, y solo se rellena si se importa un archivo que los trae.

Todo lo demás sale de las lecciones cada vez que se enseña: porcentajes, nota media, rachas, logros y gráficas. Ningún contador se guarda, así que no puede decir algo distinto de lo que hay.

Estas son las reglas, y están en `src/progress/`:

- Se aprueba con 70 sobre 100. Una lección sin cuestionario se completa al terminarla, sin nota, y no cuenta en la media.
- Aprobar es para siempre. Repetir la lección con peor nota suma un intento y tiempo, y no quita nada.
- Un día cuenta para la racha si se termina en él al menos una lección, aprobada o no. La racha sigue viva hasta el final del día siguiente.
- La meta semanal son cinco lecciones completadas entre hoy y los seis días anteriores, con la hora del navegador.
- Los temas van de la lección 1 a la 10, de la 11 a la 40, de la 41 a la 80 y de la 81 a la 120.

## Qué pasa si algo falla

| Qué ocurre | Qué hace la web |
| --- | --- |
| Una lección guardada está dañada | La deja fuera y conserva las demás. Antes de escribir encima, copia la dañada a `pq-damaged-…`, y `/data` ofrece descargarla |
| No se puede leer nada de lo guardado | Lo mismo, con el texto entero |
| El navegador prohíbe guardar | Funciona hasta que se cierra la página, avisa de que se va a perder y ofrece descargar una copia |
| No queda sitio | Avisa y ofrece descargar una copia. Lo que no cupo se vuelve a intentar con el siguiente cambio, o al borrar una copia antigua |
| Lo guardó una versión más nueva de la web | No lo toca, y pide recargar la página |
| Hay dos pestañas abiertas | Antes de escribir, cada una vuelve a leer lo guardado y añade lo suyo. Lo que cambia en una aparece en la otra |

Solo se escribe cuando hay un cambio: abrir la web no modifica nada.

## Archivos y copias

El archivo que se descarga es un JSON con el progreso, el número de versión y una suma de comprobación. La suma detecta que el contenido ha cambiado desde que se exportó. No es una firma: quien quiera hacer un archivo falso puede calcularla.

Al importar se comprueba el archivo entero, y solo si todo vale ocupa el lugar de lo que había. Si no vale, `/data` dice en qué punto falla y no cambia nada. Los archivos de la primera versión, que no llevan ni versión ni suma, también se comprueban y se aceptan.

«Eliminar todo» borra el progreso, el perfil con el correo, las copias y lo que se hubiera apartado por estar dañado. Si hay otra pestaña abierta, también se queda sin ello.

## Usarlo en el código

```tsx
import { useStudentProgress } from '../context/StudentProgressContext';

function FinishButton({ lessonId, seconds }: { lessonId: number; seconds: number }) {
  const { recordLessonProgress, getLessonProgress } = useStudentProgress();
  // Con cuestionario, la nota de 0 a 100. Sin él, null
  const finish = () => recordLessonProgress(lessonId, null, seconds);

  if (getLessonProgress(lessonId)?.completed) return <p>Lección completada</p>;
  return <button onClick={finish}>He terminado</button>;
}
```

| Archivo | De qué se ocupa |
| --- | --- |
| `src/progress/storage.ts` | Leer y escribir en el navegador, y apartar lo dañado |
| `src/progress/validation.ts` | Comprobar lo que llega del navegador o de un archivo |
| `src/progress/statistics.ts` | Las cuentas |
| `src/progress/achievements.ts` | La lista de logros y cuándo se consigue cada uno |
| `src/utils/studentProgress.ts` | Juntar lo anterior: registrar, importar, copiar y avisar a las demás pestañas |
| `src/context/StudentProgressContext.tsx` | Llevarlo a los componentes |

Un logro nuevo es una entrada más en la lista de `achievements.ts`. Su función `reachedAt` recibe las lecciones y devuelve la fecha en que se consiguió, o `undefined`. No se guarda en ningún sitio, así que quien ya lo hubiera cumplido lo ve al abrir la página.

Las pruebas son estas:

```bash
npm test -- src/progress src/utils/__tests__/studentProgress.test.ts
npm run build && npx playwright test e2e/progress.spec.ts
```
