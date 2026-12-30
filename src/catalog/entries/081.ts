import type { LessonEntry } from '../types';

const lesson081: LessonEntry = {
  id: 81,
  title: {
    es: 'Destructores virtuales y polimorfismo',
    en: 'Virtual destructors and polymorphism',
  },
  description: {
    es: 'Destructores virtuales puros, herencia en diamante y jerarquías con RAII: quién destruye qué, en qué orden y qué añade la vtable a cada objeto.',
    en: 'Pure virtual destructors, diamond inheritance and RAII hierarchies: who destroys what, in which order, and what the vtable adds to each object.',
  },
  topic: 'ownership',
  difficulty: 'expert',
  minutes: 30,
  languages: ['es', 'en'],
  related: [39],
  underReview: true,
};

export default lesson081;
