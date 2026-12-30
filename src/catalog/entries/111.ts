import type { LessonEntry } from '../types';

const lesson111: LessonEntry = {
  id: 111,
  title: {
    es: 'Patrones de gestión de versiones',
    en: 'Release management patterns',
  },
  description: {
    es: 'Cómo cambiar una biblioteca sin romper a quien ya la usa: interfaces con versión, una ABI estable y migraciones por fases.',
    en: 'How to change a library without breaking the people who already use it: versioned interfaces, a stable ABI and migrations in phases.',
  },
  topic: 'applications',
  difficulty: 'expert',
  minutes: 30,
  languages: ['es', 'en'],
  related: [],
  underReview: true,
};

export default lesson111;
