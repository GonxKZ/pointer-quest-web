import type { LessonEntry } from '../types';

const lesson099: LessonEntry = {
  id: 99,
  title: {
    es: 'Estructuras de datos lock-free',
    en: 'Lock-free data structures',
  },
  description: {
    es: 'Una pila, la cola de Michael y Scott, una tabla hash y un árbol sin candados. El problema ABA y cómo saber cuándo se puede liberar un nodo.',
    en: 'A stack, the Michael–Scott queue, a hash table and a tree without locks. The ABA problem, and how to know when a node can be freed.',
  },
  topic: 'concurrency',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [97, 98, 103, 114],
  underReview: true,
};

export default lesson099;
