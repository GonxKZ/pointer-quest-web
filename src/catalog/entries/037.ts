import type { LessonEntry } from '../types';

const lesson037: LessonEntry = {
  id: 37,
  title: {
    es: 'Grafos cíclicos de shared_ptr',
    en: 'Cyclic shared_ptr graphs',
  },
  description: {
    es: 'Entiende cómo los ciclos de shared_ptr crean fugas de memoria y aprende a romperlos con weak_ptr.',
    en: 'Understand how shared_ptr cycles create memory leaks and learn to break them with weak_ptr.',
  },
  topic: 'shared-ptr',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['es'],
  related: [15, 16, 71],
};

export default lesson037;
