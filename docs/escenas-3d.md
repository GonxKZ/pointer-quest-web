# Escenas 3D

Todas las lecciones, menos la 37, explican su tema con una escena en tres dimensiones. La dibuja `SceneCanvas`, que es el `Canvas` de React Three Fiber con lo que cualquier escena necesita ya puesto. Está en `src/components/scene/`.

```tsx
import SceneCanvas from '../components/scene/SceneCanvas';

<SceneCanvas
  label={{ en: 'A pointer and its block', es: 'Un puntero y su bloque' }}
  description={{
    en: 'The arrow goes from the stack to a block of the heap.',
    es: 'La flecha va de la pila a un bloque del montón.',
  }}
  camera={{ position: [0, 2, 8], fov: 60 }}
>
  <ambientLight intensity={0.6} />
  <PointerAndBlock />
</SceneCanvas>;
```

`label` es el nombre de la escena y es obligatorio. `description` cuenta en una o dos frases lo que se ve, para quien no puede verlo. Los dos admiten un texto por idioma o uno solo que valga para ambos. El resto de las propiedades son las de `Canvas`.

## De qué se ocupa SceneCanvas

| Qué | Cómo |
|---|---|
| La lección se lee desde el principio | Mientras la escena carga su fuente, solo espera la escena. Con el `Canvas` de siempre, React escondía la lección entera |
| El alto | El de la caja que lo contiene, entre 320 y 600 píxeles. Si la caja no dice ninguno, la mitad de la ventana dentro de esos límites |
| Fuera de la vista | No dibuja |
| Con «reducir movimiento» | Lo de abajo, en «El movimiento» |
| La rueda y el dedo | Desplazan la página. Para acercar la cámara hace falta Ctrl, o Cmd en un Mac, y la rueda. El dedo gira la escena en horizontal |
| Sin WebGL, o si la escena falla | Un texto ocupa su sitio, con el nombre y la descripción. El resto de la lección sigue funcionando |
| Al salir de la lección | Suelta lo que comparten todas las escenas: la textura con las letras y la forma de las flechas. Si no, la página entera se quedaría en memoria |

La cámara todavía no se puede mover con el teclado.

## Los textos

Todos los textos 3D usan la fuente Inter, que está en `src/assets/fonts/` con su licencia. `Text`, de drei, la toma sola: no hay que darle `font`. Antes la pedía a un servidor ajeno y sin él 93 lecciones no llegaban a verse.

Inter tiene las letras de los dos idiomas, las flechas y estos signos: ✓ ✗ ⚠ ● ○ ■ □ ★ ∅ ∞ ≈ ≠ ≤ ≥ × ÷ μ. No tiene emojis. Un signo que falte deja el texto sin dibujar, y por eso `src/components/scene/__tests__/sceneFont.test.ts` lee los textos de todas las lecciones y falla si alguno usa uno que no está.

La prueba no puede saber lo que alguien va a teclear. Si un texto 3D enseña lo que se ha escrito en un campo, hay que pasarlo por `drawable`, que cambia por □ los signos que no están:

```tsx
import { drawable } from '../components/scene/sceneFont';

<Text>{drawable(fileName)}</Text>;
```

## El movimiento

Quien ha pedido menos movimiento, en su sistema o en el panel de accesibilidad, ve la escena quieta. `SceneCanvas` la dibuja cuando cambia algo de la lección, cuando cambia de tamaño y cuando alguien la toca. Dos segundos y medio después, deja de dibujar. Mientras tanto el reloj de la escena marca siempre cero.

Para que eso funcione, el movimiento sale del reloj que da `useFrame`:

```tsx
useFrame(({ clock }) => {
  mesh.current.rotation.y = clock.elapsedTime * 0.5;
});
```

- Una animación que suma una cantidad fija en cada fotograma va más deprisa en una pantalla más rápida y no se queda quieta. Se usa `clock` o el segundo argumento, `delta`, que son segundos.
- Un `setInterval` dentro de la escena no se entera de que nadie la mira. Los de las lecciones 98 a 105, 108 y 109 están pendientes de quitar.
- Con el reloj a cero se tiene que entender lo que la escena explica. Si algo aparece poco a poco, tiene que estar ya a la vista.

## Los adornos al azar

Las estrellas del fondo y las partículas no se colocan con `Math.random`: cada visita las pondría en otro sitio y no se podrían comparar dos capturas. `decorative` da siempre los mismos números, entre 0 y 1. Las lecciones de hoy todavía usan `Math.random`, y cada una lo cambia cuando se revisa.

```tsx
import { decorative } from '../components/scene/decorative';

const next = decorative(14); // El número de la lección, por ejemplo
const stars = Array.from({ length: 50 }, () => [next() * 10 - 5, next() * 10 - 5, -3]);
```

Sirve solo para adornos. Una cifra que quien lee pueda tomar por una medida no se inventa.

## La prueba de las 120 lecciones

`e2e/lesson-scenes.spec.ts` abre cada lección a 1440 y a 375 píxeles de ancho, sin dejar salir ninguna petición a otro servidor. Comprueba que se ven el texto y la escena, que la escena tiene nombre y descansa cuando debe, y que la rueda mueve la página. Además pasa axe, que busca problemas de accesibilidad, y mira si algo se sale de la pantalla. Para probar una sola:

```bash
npm run build
npm run e2e -- lesson-scenes --grep "lesson 14 "
```

Lo que se sabe que está mal y todavía no se ha arreglado está apuntado en `e2e/known/`:

- `lesson-014.json`, lo que es del contenido de la lección 14. Quien arregla la lección borra el archivo.
- `shared.json`, lo que viene del marco de la página o de `src/design-system`, y afecta a muchas.

Cada archivo dice, para cada regla de axe, qué elementos la incumplen y por qué. `overflow` es la regla de lo que se sale de la pantalla:

```json
{
  "color-contrast": {
    "main table th": "White on the light blue of the header is 1.8 to 1, and needs 4.5"
  },
  "overflow": {
    "main table": "The five columns do not fit in a phone"
  }
}
```

El elemento se nombra con etiquetas, atributos o clases escritas a mano, y no con las clases que inventa styled-components, que cambian al compilar. La prueba falla si encuentra algo que no está apuntado. Si algo apuntado en una lección ya no pasa, solo avisa: la línea sobra y se puede borrar. Las líneas de `shared.json` no avisan, porque ninguna lección usa todas las piezas.

Lo apuntado es lo que pasa en el CI. En un equipo con otras fuentes instaladas los textos tienen otro ancho, y puede salirse de la pantalla algo más o algo menos.
