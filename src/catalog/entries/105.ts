import type { LessonEntry } from '../types';

const lesson105: LessonEntry = {
  id: 105,
  title: {
    es: 'El optimizador y tus punteros',
    en: 'The optimizer and your pointers',
  },
  description: {
    es: 'Las pasadas del compilador, el análisis de aliasing, LTO y PGO, y las suposiciones que puedes escribir en el código para ayudarle.',
    en: 'The passes of the compiler, alias analysis, LTO and PGO, and the assumptions you can write in the code to help it.',
  },
  topic: 'lifetime',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [61, 62, 66, 67],
  underReview: true,
};

export default lesson105;
