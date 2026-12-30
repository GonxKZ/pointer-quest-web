import { lessons } from '.';
import type { LessonEntry } from './types';

/** Lower case and without accents, so that "aritmetica" finds "Aritmética". */
function plain(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const texts = new Map(
  lessons.map(({ id, title, description }) => [
    id,
    plain([title.es, title.en, description.es, description.en].join(' ')),
  ]),
);

/** The lessons whose number, title or description has every word of the query. */
export function searchLessons(query: string): LessonEntry[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return lessons.filter(({ id }) => {
    const text = texts.get(id) ?? '';
    return words.every((word) =>
      // With 5 they want lesson 5, and not 15 and all the fifties
      /^\d+$/.test(word)
        ? Number(word) === id || new RegExp(`\\b${word}\\b`).test(text)
        : text.includes(word),
    );
  });
}
