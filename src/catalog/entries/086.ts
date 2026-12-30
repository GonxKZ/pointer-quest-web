import type { LessonEntry } from '../types';

const lesson086: LessonEntry = {
  id: 86,
  title: {
    es: 'Guardas de ámbito con RAII',
    en: 'RAII scope guards',
  },
  description: {
    es: 'Ejecuta una limpieza al salir de un ámbito: siempre, solo si algo falla o solo si todo va bien. Y aprende a cancelarla con release().',
    en: 'Run a cleanup when a scope ends: always, only if something fails or only if all goes well. And learn to cancel it with release().',
  },
  topic: 'ownership',
  difficulty: 'expert',
  minutes: 30,
  languages: ['es', 'en'],
  related: [76, 83, 87, 88, 89, 90],
  underReview: true,
};

export default lesson086;
