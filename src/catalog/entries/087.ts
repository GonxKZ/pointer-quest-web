import type { LessonEntry } from '../types';

const lesson087: LessonEntry = {
  id: 87,
  title: {
    es: 'RAII seguro ante excepciones',
    en: 'Exception-safe RAII',
  },
  description: {
    es: 'Las garantías básica, fuerte y de no lanzar, y cómo llegar a ellas con copy-and-swap, la construcción en dos fases y noexcept.',
    en: 'The basic, strong and no-throw guarantees, and how to reach them with copy-and-swap, two-phase construction and noexcept.',
  },
  topic: 'ownership',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [76, 83, 86, 88, 89, 90],
  underReview: true,
};

export default lesson087;
