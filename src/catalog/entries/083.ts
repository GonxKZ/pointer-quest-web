import type { LessonEntry } from '../types';

const lesson083: LessonEntry = {
  id: 83,
  title: {
    es: 'Handles con RAII',
    en: 'RAII handles',
  },
  description: {
    es: 'Clases que poseen un archivo, un directorio, un socket o una transacción y los cierran al destruirse. Acaba con un handle genérico para cualquier recurso.',
    en: 'Classes that own a file, a directory, a socket or a transaction and close it when they are destroyed. It ends with a generic handle for any resource.',
  },
  topic: 'ownership',
  difficulty: 'expert',
  minutes: 32,
  languages: ['es', 'en'],
  related: [76, 84, 86, 87, 88, 89, 90, 118],
  underReview: true,
};

export default lesson083;
