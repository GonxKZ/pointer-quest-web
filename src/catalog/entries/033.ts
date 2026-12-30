import type { LessonEntry } from '../types';

const lesson033: LessonEntry = {
  id: 33,
  title: {
    es: 'Deleters propios para shared_ptr',
    en: 'shared_ptr custom deleters',
  },
  description: {
    es: 'Decide cómo libera un shared_ptr su recurso, y mira qué cuesta en memoria y en velocidad que esa función viaje en el bloque de control.',
    en: 'Master custom deletion logic with shared_ptr control blocks and understand their memory and performance impacts.',
  },
  topic: 'shared-ptr',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['en'],
  related: [13, 40, 75],
  underReview: true,
};

export default lesson033;
