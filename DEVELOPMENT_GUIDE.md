# Pointer Quest Web – Guía de Desarrollo y Solución de Errores

Este documento resume decisiones técnicas, patrones aceptados y cómo resolver rápidamente los errores más comunes (incluyendo los reportados en `errores_formato_bloque.txt`).

## Comandos útiles

- Verificación completa (type-check + build):
  - `npm run verify`
- Análisis estático (TS):
  - `npm run type-check`
- Build producción (CRA):
  - `npm run build`
- Auditor rápido de patrones (Repo Doctor):
  - `npm run doctor`
- Lint (no bloqueante):
  - `npm run lint` o `npm run lint:fix`
- (Opcional) reconstruir WASM (si cambias Rust):
  - `npm run build:wasm` (requiere `wasm-pack` y toolchain de Rust instalados)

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

## Repo Doctor (patrones comunes)

`npm run doctor` inspecciona patrones propensos a errores y sugiere correcciones:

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

1) `tsc` falla: ejecuta `npm run doctor` y corrige lo reportado; después `npm run type-check`.
2) Fallos con líneas 3D: convierte `<line geometry={…}>` en `<Line points={[...]} />`.
3) Métricas comparativas: usa `PerformanceMonitor` (métricas sueltas) o `PerformanceComparison` (enfoques comparados) con `approaches`.
4) WASM no inicializa en local: se usa fallback JS; asegúrate de que el `<canvas id>` sea correcto y visible.

---

Este documento se actualizará conforme evolucione el diseño del sistema y los patrones de componentes.

