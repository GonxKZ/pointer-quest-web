import type { LessonEntry } from '../types';

const lesson035: LessonEntry = {
  id: 35,
  title: {
    es: 'El envoltorio not_null<T*>',
    en: 'not_null<T*> wrapper',
  },
  description: {
    es: 'Deja claro en la firma de una función que un puntero no puede ser nulo, con el envoltorio not_null de la GSL, y quita las comprobaciones que sobran.',
    en: 'Express non-null intent in API design with GSL not_null wrapper and eliminate unnecessary null checks.',
  },
  topic: 'basics',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['en'],
  related: [],
  underReview: true,
};

export default lesson035;
