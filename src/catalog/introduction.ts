import type { Localized } from './types';

/** What a beginner reads before lesson 1. The text itself is in content/000.ts. */
export const introduction: { title: Localized; description: Localized } = {
  title: {
    es: 'Introducción a los punteros: conceptos básicos',
    en: 'Introduction to pointers: the basic concepts',
  },
  description: {
    es: '¡Tu primer paso en el mundo de los punteros! Aprende qué son, por qué son importantes y cómo se usan en C++.',
    en: 'Your first step into the world of pointers! Learn what they are, why they matter and how they are used in C++.',
  },
};
