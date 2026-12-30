# Pointer Quest Web – Guía de Desarrollo y Solución de Errores

Este documento resume decisiones técnicas, patrones aceptados y cómo resolver rápidamente los errores más comunes.

## Comandos útiles

- Desarrollo, con Vite. La página se actualiza al guardar:
  - `npm start`
- Tipos:
  - `npm run type-check`
- Compilación para publicar, en `build/`. Vite no mira los tipos:
  - `npm run build`, o `npm run verify` para comprobar antes los tipos
- Pruebas de los componentes, con Vitest:
  - `npm test`, o `npm test -- src/App.test.tsx` para una sola
  - `npx vitest` las repite al guardar
- Pruebas en un navegador, con Playwright, sobre lo que haya en `build/`:
  - `npm run e2e`
- Lint:
  - `npm run lint` o `npm run lint:fix`
- Archivos y dependencias que nadie usa, con knip:
  - `npm run unused`
- (Opcional) reconstruir WASM (si cambias Rust):
  - `npm run build:wasm` (requiere `wasm-pack` y toolchain de Rust instalados)

GitHub ejecuta todo esto, menos lo último, en cada pull request, y no deja fusionar si algo falla. Dos listas apuntan lo que ya estaba mal cuando llegaron las comprobaciones:

- `eslint-suppressions.json` dice cuántas infracciones de cada regla tenía cada archivo. Una más hace fallar el lint. Si corriges alguna, `npx eslint . --prune-suppressions` la descuenta.
- `ignoreFiles`, en `knip.json`, nombra los módulos sin usar. No añadas ninguno: si nadie importa un archivo nuevo, sobra. Lo que solo usan las pruebas va en una carpeta `__tests__` o en un archivo `testing.tsx`, que knip no cuenta.

## WebAssembly (useWebAssembly)

- El motor WASM expone una clase `AnimationEngine` via `src/wasm/pointer_quest_wasm`.
- Inicialización correcta (resumen):
  1. `await wasm.default()` (inicializa el runtime)
  2. `const engine = new wasm.AnimationEngine()`
  3. Mapear métodos de `engine` a la interfaz local (add_pointer, render, etc.).
- Fallback JS: implementado sin mutaciones sobre `this` ni props privadas; usa estado interno local (`pointers`, `memoryBlocks`).

## React Three Fiber / Drei

- Usar `<Line points={[vec3, vec3]} />` de `@react-three/drei` en lugar de `<line geometry={...}>`.
- Para animar opacidad/material de la línea, captura la referencia del material con `onUpdate={(obj) => materialRef.current = obj.material as LineBasicMaterial}`.

## Design System

- `SectionTitle`: no admite `level={2}`. Usar `<SectionTitle>…</SectionTitle>` a secas.
- `LearningObjectives` admite `string[]` o `LearningObjective[]`. No pasar `language`.
- `PerformanceMonitor`: para métricas sueltas, usar:
  ```ts
  <PerformanceMonitor metrics={[{ label: 'Foo', value: 42 }]} />
  ```
- `PerformanceComparison`: usar `approaches=[{ name, code, performance, description, metrics? }]` y siempre `title="…"`.
- `LessonLayout`: pasar `lessonNumber` (obligatorio). No existe prop `description`; si necesitas texto introductorio, colócalo como `<p>` dentro del layout.

## Accesibilidad

- `AccessibilityAnnouncer`: obtener instancia con `AccessibilityAnnouncerClass.getInstance()` y llamar `announce()`.
- Evitar `console.*` en producción; usar `utils/logger` que sólo emite en `NODE_ENV=development`.

## Patrones que dan errores

- `<SectionTitle level={…}>` → quitar `level`.
- `<line geometry={…}>` → usar `<Line points={[…]} />`.
- `<PerformanceComparison metrics={…}>` → usar `PerformanceMonitor` o `approaches`.
- `<LessonLayout description={…}>` → mover a `<p>` dentro del layout.
- `<LearningObjectives language={…}>` → quitar `language`.
- `AccessibilityAnnouncer()` → usar `AccessibilityAnnouncerClass.getInstance()`.
- `console.*` → usar `logger`.

## Errores frecuentes y cómo se resolvieron

- Métodos WASM inexistentes en el import (TS2339): se cambió a instanciar `new AnimationEngine()` y se adaptó el hook `useWebAssembly`.
- Tipos SVG vs. Three.js (`<line>`): reemplazado por `<Line />` de drei y corrección de refs.
- Props no válidas (`level`, `description`, `language`, `metrics`): sustitución por componentes correctos (`PerformanceMonitor`, `<p>`, etc.).
- Arrays de puntos: tipado explícito `[number, number, number][]`.

## Estándares rápidos

- Preferir componentes del DS y de `@react-three/drei` antes que primitivos sin tipar.
- Mantener `type-check` en verde antes de subir cambios.
- Añadir siempre `lessonNumber` en `LessonLayout`.

## Troubleshooting rápido

1) `tsc` falla: busca en el código los patrones de arriba y repite `npm run type-check`.
2) Fallos con líneas 3D: convierte `<line geometry={…}>` en `<Line points={[...]} />`.
3) Métricas comparativas: usa `PerformanceMonitor` (métricas sueltas) o `PerformanceComparison` (enfoques comparados) con `approaches`.
4) WASM no inicializa en local: se usa fallback JS; asegúrate de que el `<canvas id>` sea correcto y visible.

---

Este documento se actualizará conforme evolucione el diseño del sistema y los patrones de componentes.

