import type { LessonEntry } from '../types';

const lesson118: LessonEntry = {
  id: 118,
  title: {
    es: 'Patrones de integración de bases de datos',
    en: 'Database integration patterns',
  },
  description: {
    es: 'Entidades y repositorios con punteros inteligentes, un pool de conexiones, resultados que se leen poco a poco y transacciones que se deshacen si algo falla.',
    en: 'Entities and repositories with smart pointers, a connection pool, results that are read bit by bit, and transactions that roll back if something fails.',
  },
  topic: 'applications',
  difficulty: 'expert',
  minutes: 40,
  languages: ['es', 'en'],
  related: [83, 84],
  underReview: true,
};

export default lesson118;
