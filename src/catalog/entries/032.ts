import type { LessonEntry } from '../types';

const lesson032: LessonEntry = {
  id: 32,
  title: {
    es: 'Fugas de memoria por excepciones',
    en: 'Exception memory leaks',
  },
  description: {
    es: 'Aprende a gestionar la memoria sin que una excepción la deje perdida, y entiende por qué sin RAII aparecen fugas difíciles de ver.',
    en: 'Master exception-safe memory management and understand how exceptions can cause subtle memory leaks without RAII.',
  },
  topic: 'ownership',
  difficulty: 'intermediate',
  minutes: 25,
  languages: ['en'],
  related: [],
};

export default lesson032;
