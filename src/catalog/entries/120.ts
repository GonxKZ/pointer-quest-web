import type { LessonEntry } from '../types';

const lesson120: LessonEntry = {
  id: 120,
  title: {
    es: 'Examen final de maestría',
    en: "Master's final examination",
  },
  description: {
    es: 'Cinco retos que reúnen el curso: una arena, un puntero inteligente propio, código de tiempo real, una optimización para varias plataformas y un proyecto completo.',
    en: 'Five challenges that bring the course together: an arena, a smart pointer of your own, real-time code, an optimization for several platforms and a complete project.',
  },
  topic: 'exams',
  difficulty: 'expert',
  minutes: 30,
  languages: ['es', 'en'],
  related: [60],
  underReview: true,
};

export default lesson120;
