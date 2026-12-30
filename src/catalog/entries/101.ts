import type { LessonEntry } from '../types';

const lesson101: LessonEntry = {
  id: 101,
  title: {
    es: 'Conteo de referencias intrusivo',
    en: 'Intrusive reference counting',
  },
  description: {
    es: 'El contador vive dentro del objeto y no en un bloque aparte. Con referencias débiles, detección de ciclos y una comparación con shared_ptr.',
    en: 'The counter lives inside the object and not in a separate block. With weak references, cycle detection and a comparison with shared_ptr.',
  },
  topic: 'shared-ptr',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [94, 100],
  underReview: true,
};

export default lesson101;
