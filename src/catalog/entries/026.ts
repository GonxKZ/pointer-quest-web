import type { LessonEntry } from '../types';

const lesson026: LessonEntry = {
  id: 26,
  title: {
    es: 'Cuándo invalida vector tus punteros',
    en: 'When a vector invalidates your pointers',
  },
  description: {
    es: 'Cuando un vector agota su capacidad, se muda a otra memoria y los punteros e iteradores que tenías dejan de valer. Pruébalo con push_back, insert, resize y reserve.',
    en: 'When a vector runs out of capacity it moves to other memory, and the pointers and iterators you had stop being valid. Try it with push_back, insert, resize and reserve.',
  },
  topic: 'containers',
  difficulty: 'intermediate',
  minutes: 20,
  languages: ['en'],
  related: [],
};

export default lesson026;
