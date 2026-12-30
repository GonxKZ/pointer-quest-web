import type { LessonEntry } from '../types';

const lesson068: LessonEntry = {
  id: 68,
  title: {
    es: 'Casos límite del tiempo de vida',
    en: 'Object lifetime corner cases',
  },
  description: {
    es: 'Cuándo empieza y cuándo acaba la vida de un objeto si se reutiliza su memoria, si es const, si hereda de una base virtual o si se muda copiando sus bytes.',
    en: 'When the life of an object starts and ends if its memory is reused, if it is const, if it has a virtual base, or if it is moved by copying its bytes.',
  },
  topic: 'lifetime',
  difficulty: 'advanced',
  minutes: 30,
  languages: ['es', 'en'],
  related: [63],
  underReview: true,
};

export default lesson068;
