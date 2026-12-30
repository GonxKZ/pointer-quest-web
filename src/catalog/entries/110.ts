import type { LessonEntry } from '../types';

const lesson110: LessonEntry = {
  id: 110,
  title: {
    es: 'Proyecto final de patrones empresariales',
    en: 'Enterprise patterns capstone',
  },
  description: {
    es: 'Un gestor de memoria, recursos y transacciones con RAII, un puntero intrusivo y el control de errores, juntos en una misma aplicación.',
    en: 'A memory manager, RAII resources and transactions, an intrusive pointer and error handling, all together in one application.',
  },
  topic: 'applications',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [70, 78, 84, 92, 94, 100],
  underReview: true,
};

export default lesson110;
