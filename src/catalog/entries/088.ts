import type { LessonEntry } from '../types';

const lesson088: LessonEntry = {
  id: 88,
  title: {
    es: 'Tiempo de vida con RAII',
    en: 'RAII lifetime management',
  },
  description: {
    es: 'Cuánto vive cada recurso: ámbitos anidados, vidas que alarga un shared_ptr, ciclos que hay que romper y el orden en que se destruye todo.',
    en: 'How long each resource lives: nested scopes, lives that a shared_ptr extends, cycles to break, and the order in which everything is destroyed.',
  },
  topic: 'ownership',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [76, 83, 86, 87, 89, 90, 94],
  underReview: true,
};

export default lesson088;
