import type { LessonEntry } from '../types';

const lesson072: LessonEntry = {
  id: 72,
  title: {
    es: 'std::string_view: texto sin copias',
    en: 'std::string_view: text without copies',
  },
  description: {
    es: 'Recorre y trocea un texto sin copiarlo, con un tokenizador y un analizador de ejemplo. A cambio, la vista no puede vivir más que el texto que mira.',
    en: 'Walk through a text and split it without copying it, with a tokenizer and a parser as examples. In return, the view must not outlive the text it looks at.',
  },
  topic: 'containers',
  difficulty: 'advanced',
  minutes: 25,
  languages: ['es', 'en'],
  related: [25, 54, 73],
  underReview: true,
};

export default lesson072;
