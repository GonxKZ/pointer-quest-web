import type { LessonEntry } from '../types';

const lesson089: LessonEntry = {
  id: 89,
  title: {
    es: 'Modelos de propiedad de recursos',
    en: 'Resource ownership models',
  },
  description: {
    es: 'Propiedad única, compartida y prestada, traspasos en cadena y copia al escribir. Cuándo conviene cada una y qué cambia con varios hilos.',
    en: 'Sole, shared and borrowed ownership, chains of transfers and copy-on-write. When each one fits, and what changes with several threads.',
  },
  topic: 'ownership',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [76, 83, 86, 87, 88, 90],
  underReview: true,
};

export default lesson089;
