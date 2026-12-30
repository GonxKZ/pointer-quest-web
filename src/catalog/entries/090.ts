import type { LessonEntry } from '../types';

const lesson090: LessonEntry = {
  id: 90,
  title: {
    es: 'Patrones RAII avanzados',
    en: 'Advanced RAII patterns',
  },
  description: {
    es: 'Junta varios recursos en uno, elige cómo se limpian con plantillas y políticas, créalos solo cuando hagan falta y úsalos dentro de corrutinas.',
    en: 'Join several resources into one, choose how they are cleaned up with templates and policies, create them only when needed, and use them inside coroutines.',
  },
  topic: 'ownership',
  difficulty: 'expert',
  minutes: 40,
  languages: ['es', 'en'],
  related: [76, 83, 86, 87, 88, 89],
  underReview: true,
};

export default lesson090;
