import type { LessonEntry } from '../types';

const lesson076: LessonEntry = {
  id: 76,
  title: {
    es: 'Guardas de recursos',
    en: 'Resource guards',
  },
  description: {
    es: 'RAII en la práctica: lock_guard, scoped_lock y unique_lock con variables de condición, y guardas propias que deshacen el trabajo si no llegas a confirmarlo.',
    en: 'RAII in practice: lock_guard, scoped_lock and unique_lock with condition variables, and guards of your own that undo the work if you never commit it.',
  },
  topic: 'ownership',
  difficulty: 'advanced',
  minutes: 28,
  languages: ['es', 'en'],
  related: [83, 86, 87, 88, 89, 90],
  underReview: true,
};

export default lesson076;
