export type Step = {
  id: string;
  title: string;
  description: string;
  // Minimal description of scene; the engine will draw simple shapes
  scene: {
    stackBlocks?: Array<{ label: string; color: string }>;
    heapBlocks?: Array<{ label: string; color: string }>;
    pointers?: Array<{ from: 'stack' | 'heap'; fromIndex: number; to: 'stack' | 'heap'; toIndex: number; color?: string; type?: 'raw' | 'unique' | 'shared' | 'weak' }>; 
  };
};

export function generateDefaultSteps(lessonId: number): Step[] {
  // Principiante (1–10): 6 pasos mínimos
  if (lessonId <= 10) {
    const steps: Step[] = [
      {
        id: 'b1',
        title: 'Variable y puntero',
        description: 'int x en stack y puntero px sin conectar',
        scene: { stackBlocks: [
          { label: 'int x = 42', color: '#00ff88' },
          { label: 'int* px', color: '#00d4ff' }
        ], heapBlocks: [], pointers: [] }
      },
      {
        id: 'b2', title: 'px → &x', description: 'asignación de dirección',
        scene: { stackBlocks: [
          { label: 'int x = 42', color: '#00ff88' }, { label: 'int* px', color: '#00d4ff' }
        ], heapBlocks: [], pointers: [{ from: 'stack', fromIndex: 1, to: 'stack', toIndex: 0, color: '#00d4ff', type: 'raw' }] }
      },
      {
        id: 'b3', title: '*px lee valor', description: 'lectura por desreferenciación',
        scene: { stackBlocks: [
          { label: 'x=42', color: '#00ff88' }, { label: '*px → 42', color: '#00d4ff' }
        ], heapBlocks: [], pointers: [{ from: 'stack', fromIndex: 1, to: 'stack', toIndex: 0, color: '#00d4ff' }] }
      },
      {
        id: 'b4', title: '*px = 50', description: 'escritura por puntero',
        scene: { stackBlocks: [ { label: 'x=50', color: '#00ff88' }, { label: 'px', color: '#00d4ff' } ], heapBlocks: [], pointers: [{ from: 'stack', fromIndex: 1, to: 'stack', toIndex: 0, color: '#00d4ff' }] }
      },
      {
        id: 'b5', title: 'nullptr seguro', description: 'px = nullptr para indicar ausencia',
        scene: { stackBlocks: [ { label: 'x=50', color: '#00ff88' }, { label: 'px=null', color: '#999' } ], heapBlocks: [], pointers: [] }
      },
      {
        id: 'b6', title: 'new/delete básico', description: 'heap con new int(7) y delete',
        scene: { stackBlocks: [ { label: 'int* p', color: '#00d4ff' } ], heapBlocks: [ { label: 'int(7)', color: '#ffd166' } ], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#00d4ff' }] }
      },
    ];
    return steps;
  }

  // Intermedio (11–40): 6 pasos mínimos smart pointers
  if (lessonId <= 40) {
    return [
      { id: 'i1', title: 'make_unique', description: 'unique_ptr posee entero en heap',
        scene: { stackBlocks: [{ label: 'unique_ptr<int> up', color: '#06d6a0' }], heapBlocks: [{ label: 'int(10)', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#06d6a0', type: 'unique' }] } },
      { id: 'i2', title: 'move(up → up2)', description: 'transferencia de propiedad',
        scene: { stackBlocks: [{ label: 'up(null)', color: '#06d6a0' }, { label: 'unique_ptr up2', color: '#06d6a0' }], heapBlocks: [{ label: 'int(10)', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 1, to: 'heap', toIndex: 0, color: '#06d6a0', type: 'unique' }] } },
      { id: 'i3', title: 'custom deleter', description: 'deleter personalizado',
        scene: { stackBlocks: [{ label: 'unique_ptr<T,Deleter>', color: '#06d6a0' }], heapBlocks: [{ label: 'T()', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#06d6a0', type: 'unique' }] } },
      { id: 'i4', title: 'shared_ptr ×2', description: 'contador de refs 2',
        scene: { stackBlocks: [{ label: 'shared a', color: '#118ab2' }, { label: 'shared b', color: '#118ab2' }], heapBlocks: [{ label: 'Node', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#118ab2', type: 'shared' }, { from: 'stack', fromIndex: 1, to: 'heap', toIndex: 0, color: '#118ab2', type: 'shared' }] } },
      { id: 'i5', title: 'weak_ptr', description: 'observador sin ownership',
        scene: { stackBlocks: [{ label: 'weak w', color: '#8395a7' }, { label: 'shared s', color: '#118ab2' }], heapBlocks: [{ label: 'Node', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 1, to: 'heap', toIndex: 0, color: '#118ab2', type: 'shared' }] } },
      { id: 'i6', title: 'unique_ptr<T[]>', description: 'array inteligente',
        scene: { stackBlocks: [{ label: 'unique_ptr<int[]> arr', color: '#06d6a0' }], heapBlocks: [{ label: 'int[5]', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#06d6a0', type: 'unique' }] } },
    ];
  }

  // Avanzado (41–80): 6 pasos mínimos
  if (lessonId <= 80) {
    return [
      { id: 'a1', title: 'placement new', description: 'construcción en buffer',
        scene: { stackBlocks: [{ label: 'buffer[sizeof(T)]', color: '#ffd166' }], heapBlocks: [{ label: 'T@buffer', color: '#ef476f' }], pointers: [] } },
      { id: 'a2', title: 'reinterpret/align', description: 'peligros de alineación',
        scene: { stackBlocks: [{ label: 'reinterpret_cast', color: '#ef476f' }], heapBlocks: [{ label: 'bytes', color: '#ffd166' }], pointers: [] } },
      { id: 'a3', title: 'pointer arithmetic', description: 'recorrer array',
        scene: { stackBlocks: [{ label: 'int* p', color: '#00d4ff' }], heapBlocks: [{ label: 'int[n]', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#00d4ff' }] } },
      { id: 'a4', title: 'span', description: 'vista segura',
        scene: { stackBlocks: [{ label: 'std::span<int>', color: '#06d6a0' }], heapBlocks: [{ label: 'int[n]', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#06d6a0' }] } },
      { id: 'a5', title: 'invalidation', description: 'vector reallocation',
        scene: { stackBlocks: [{ label: 'std::vector<int>', color: '#118ab2' }], heapBlocks: [{ label: 'buffer(old)', color: '#ffa69e' }, { label: 'buffer(new)', color: '#84dcc6' }], pointers: [] } },
      { id: 'a6', title: 'const deep', description: 'const-correctness avanzada',
        scene: { stackBlocks: [{ label: 'int const* p', color: '#8395a7' }], heapBlocks: [{ label: 'int(…) const', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#8395a7' }] } },
    ];
  }

  // Experto (81–120): 6 pasos mínimos
  return [
    { id: 'e1', title: 'atomic shared_ptr', description: 'operaciones atómicas',
      scene: { stackBlocks: [{ label: 'std::atomic<shared_ptr<T>>', color: '#06d6a0' }], heapBlocks: [{ label: 'T()', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#06d6a0', type: 'shared' }] } },
    { id: 'e2', title: 'lock-free (hazard)', description: 'patrones lock-free',
      scene: { stackBlocks: [{ label: 'HazardPtr', color: '#ef476f' }], heapBlocks: [{ label: 'Node*', color: '#ffd166' }], pointers: [] } },
    { id: 'e3', title: 'tagged pointers', description: 'empaquetar bits',
      scene: { stackBlocks: [{ label: 'Tagged<T*>', color: '#118ab2' }], heapBlocks: [{ label: 'T()', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#118ab2' }] } },
    { id: 'e4', title: 'PMR', description: 'polymorphic_memory_resource',
      scene: { stackBlocks: [{ label: 'pmr::vector', color: '#06d6a0' }], heapBlocks: [{ label: 'resource', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#06d6a0' }] } },
    { id: 'e5', title: 'intrusive RC', description: 'conteo intrusivo',
      scene: { stackBlocks: [{ label: 'intrusive_ptr', color: '#118ab2' }], heapBlocks: [{ label: 'T (rc in object)', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#118ab2' }] } },
    { id: 'e6', title: 'lifetime checks', description: 'análisis avanzado de vida',
      scene: { stackBlocks: [{ label: 'Owner', color: '#00ff88' }, { label: 'Observer', color: '#8395a7' }], heapBlocks: [{ label: 'Resource', color: '#ffd166' }], pointers: [{ from: 'stack', fromIndex: 0, to: 'heap', toIndex: 0, color: '#00ff88' }, { from: 'stack', fromIndex: 1, to: 'heap', toIndex: 0, color: '#8395a7' }] } },
  ];
}
