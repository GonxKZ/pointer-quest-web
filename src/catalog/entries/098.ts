import type { LessonEntry } from '../types';

const lesson098: LessonEntry = {
  id: 98,
  title: {
    es: 'Punteros inteligentes atómicos',
    en: 'Atomic smart pointers',
  },
  description: {
    es: 'std::atomic<std::shared_ptr> y versiones propias, el orden de memoria que pide cada operación y qué pasa cuando muchos hilos tocan el mismo contador.',
    en: 'std::atomic<std::shared_ptr> and versions of your own, the memory order that each operation needs, and what happens when many threads touch the same counter.',
  },
  topic: 'concurrency',
  difficulty: 'expert',
  minutes: 30,
  languages: ['es', 'en'],
  related: [97, 99, 103, 114],
  underReview: true,
};

export default lesson098;
