import type { Step } from './types';
import { generateDefaultSteps } from './defaultSteps';

// Fine-tuned steps for specific lessons. Fallback to defaults per module.
export function generateLessonSteps(lessonId: number): Step[] {
  // Principiante específicos
  if (lessonId === 1) {
    return [
      { id: 'l1-1', title: 'Declaración', description: 'int x; puntero px no inicializado', scene: { stackBlocks: [{ label: 'int x', color: '#00ff88' }, { label: 'int* px', color: '#00d4ff' }], heapBlocks: [], pointers: [] }, meta: { code: 'int x; int* px; // sin inicializar', warnings: ['No usar punteros sin inicializar'], tips: ['Inicializa con nullptr'] } },
      { id: 'l1-2', title: 'Inicializa px', description: 'px = &x', scene: { stackBlocks: [{ label: 'int x', color: '#00ff88' }, { label: 'int* px', color: '#00d4ff' }], heapBlocks: [], pointers: [{ from: 'stack', fromIndex: 1, to: 'stack', toIndex: 0, type: 'raw' }] }, meta: { code: 'px = &x;' } },
      { id: 'l1-3', title: 'Escritura por *px', description: '*px = 42', scene: { stackBlocks: [{ label: 'x=42', color: '#00ff88' }, { label: 'px', color: '#00d4ff' }], heapBlocks: [], pointers: [{ from: 'stack', fromIndex: 1, to: 'stack', toIndex: 0 }] }, meta: { code: '*px = 42;' } },
      { id: 'l1-4', title: 'Lectura por *px', description: 'lee 42', scene: { stackBlocks: [{ label: '*px→42', color: '#00d4ff' }, { label: 'x=42', color: '#00ff88' }], heapBlocks: [], pointers: [{ from: 'stack', fromIndex: 0, to: 'stack', toIndex: 1 }] } },
      { id: 'l1-5', title: 'nullptr', description: 'px = nullptr', scene: { stackBlocks: [{ label: 'x=42', color: '#00ff88' }, { label: 'px=null', color: '#999' }], heapBlocks: [], pointers: [] }, meta: { code: 'px = nullptr;', tips: ['Siempre comprueba px antes de dereferenciar'], warnings: [] } },
      { id: 'l1-6', title: 'Comprobación', description: 'if(px) {...}', scene: { stackBlocks: [{ label: 'if(px)', color: '#8395a7' }, { label: 'safe deref', color: '#00d4ff' }], pointers: [] }, meta: { code: 'if (px) { /* usar *px */ }', tips: ['Evita UB'], warnings: [] } },
    ];
  }

  // Shared_ptr (Lesson 14)
  if (lessonId === 14) {
    return [
      { id: 'l14-1', title: 'make_shared', description: 'a = make_shared<int>(7)', scene: { stackBlocks: [{ label: 'shared a', color: '#118ab2' }], heapBlocks: [{ label: 'int(7)', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, type: 'shared', color: '#118ab2' }] }, meta: { refCountA: 1, code: 'auto a = std::make_shared<int>(7);' } },
      { id: 'l14-2', title: 'Copia a b', description: 'b = a (refcount 2)', scene: { stackBlocks: [{ label: 'shared a', color: '#118ab2' }, { label: 'shared b', color: '#118ab2' }], heapBlocks: [{ label: 'int(7)', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, type: 'shared', color: '#118ab2' }, { from: 'stack', fromIndex: 1, to: 'heap', toIndex: 0, type: 'shared', color: '#118ab2' }] }, meta: { refCountA: 2, code: 'auto b = a;', tips: ['Copiar incrementa el contador'] } },
      { id: 'l14-3', title: 'Reset b', description: 'b.reset() (refcount 1)', scene: { stackBlocks: [{ label: 'shared a', color: '#118ab2' }, { label: 'b=null', color: '#8395a7' }], heapBlocks: [{ label: 'int(7)', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, type: 'shared', color: '#118ab2' }] }, meta: { refCountA: 1, code: 'b.reset();' } },
      { id: 'l14-4', title: 'Scope end a', description: 'a sale de scope → delete', scene: { stackBlocks: [{ label: 'a (end)', color: '#118ab2' }], heapBlocks: [{ label: 'int(7) (deleted)', color: '#ffa69e' }], pointers: [] }, meta: { refCountA: 0, tips: ['Se libera automáticamente'] } },
      { id: 'l14-5', title: 'Aliasing', description: 'shared alias a subobjeto', scene: { stackBlocks: [{ label: 'shared alias', color: '#118ab2' }], heapBlocks: [{ label: 'Obj{part}', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, type: 'shared' }] }, meta: { code: 'std::shared_ptr<Part> p(obj, &obj.part);', warnings: ['Atención a lifetime del owner'], tips: ['Aliasing comparte control block'] } },
      { id: 'l14-6', title: 'Thread-safe copias', description: 'copiar shared es atómico', scene: { stackBlocks: [{ label: 'a (copy)', color: '#118ab2' }, { label: 'b (copy)', color: '#118ab2' }], heapBlocks: [{ label: 'int', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, type: 'shared' }, { from: 'stack', fromIndex: 1, to: 'heap', toIndex: 0, type: 'shared' }] }, meta: { tips: ['Contador es atomizado; el objeto no es thread-safe per se'] } },
    ];
  }

  // Ciclos shared_ptr (Lesson 15)
  if (lessonId === 15) {
    return [
      { id: 'l15-1', title: 'Nodo A', description: 'A con shared hacia B (pendiente)', scene: { stackBlocks: [{ label: 'shared A', color: '#118ab2' }], heapBlocks: [{ label: 'Node A', color: '#ffd166' }, { label: 'Node B', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, type: 'shared' }] } },
      { id: 'l15-2', title: 'A → B', description: 'A.shared = B', scene: { stackBlocks: [{ label: 'A', color: '#118ab2' }], heapBlocks: [{ label: 'A', color: '#ffd166' }, { label: 'B', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 1, type: 'shared' }] } },
      { id: 'l15-3', title: 'B → A', description: 'B.shared = A (ciclo)', scene: { stackBlocks: [{ label: 'B', color: '#118ab2' }], heapBlocks: [{ label: 'A', color: '#ffd166' }, { label: 'B', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, type: 'shared' }] }, meta: { warnings: ['Ciclo => fuga (no decrece a 0)'], tips: ['Usar weak_ptr en uno de los lados'] } },
      { id: 'l15-4', title: 'Solución weak', description: 'B.weak = A', scene: { stackBlocks: [{ label: 'weak', color: '#8395a7' }], heapBlocks: [{ label: 'A', color: '#ffd166' }, { label: 'B', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, type: 'weak' }] } },
      { id: 'l15-5', title: 'lock()', description: 'usar lock() temporal', scene: { stackBlocks: [{ label: 'if (auto s = w.lock())', color: '#8395a7' }], heapBlocks: [{ label: 'A', color: '#ffd166' }], pointers: [] }, meta: { tips: ['lock() comprueba expiración y retorna shared_ptr'] } },
      { id: 'l15-6', title: 'Liberación', description: 'sin ciclo => refcount 0', scene: { stackBlocks: [], heapBlocks: [{ label: 'A freed', color: '#84dcc6' }, { label: 'B freed', color: '#84dcc6' }], pointers: [] } },
    ];
  }

  // Weak/Enable shared_from_this (16–18) podrían tener presets similares…
  if ([16, 17, 18, 19, 20, 26, 28, 29, 30].includes(lessonId)) {
    return generateDefaultSteps(lessonId).map((s, i) => ({
      ...s,
      id: `${lessonId}-${i}`,
    }));
  }

  // Fallback genérico por módulo
  return generateDefaultSteps(lessonId);
}
