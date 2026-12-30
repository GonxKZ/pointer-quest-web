import type { LessonEntry } from '../types';

const lesson112: LessonEntry = {
  id: 112,
  title: {
    es: 'std::function y callbacks con punteros',
    en: 'std::function and pointer callbacks',
  },
  description: {
    es: 'Qué guarda std::function, qué cuesta llamarla y cómo evitar que un callback use un objeto que ya no existe.',
    en: 'What std::function stores, what it costs to call, and how to stop a callback from using an object that is already gone.',
  },
  topic: 'functions-and-c',
  difficulty: 'expert',
  minutes: 35,
  languages: ['es', 'en'],
  related: [22, 56],
  underReview: true,
};

export default lesson112;
