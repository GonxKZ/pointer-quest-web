export type Block = { label: string; color: string };
export type Pointer = { from: 'stack' | 'heap'; fromIndex: number; to: 'stack' | 'heap'; toIndex: number; color?: string; type?: 'raw' | 'unique' | 'shared' | 'weak' };

export type StepScene = {
  stackBlocks?: Block[];
  heapBlocks?: Block[];
  pointers?: Pointer[];
};

export type StepMeta = {
  refCountA?: number;
  refCountB?: number;
  code?: string;
  warnings?: string[]; // UB o riesgos
  tips?: string[];      // recomendaciones
};

export type Step = {
  id: string;
  title: string;
  description: string;
  scene: StepScene;
  meta?: StepMeta;
};

