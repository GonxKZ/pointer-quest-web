import { lessons } from '.';
import type { LessonEntry } from './types';

/**
 * Lower case, and without accents, quotation marks or number signs: "aritmetica" finds "Aritmética"
 * and "#5" finds lesson 5. The other signs stay, because C++ and T* are more than C and T.
 */
function plain(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f"'`“”‘’«»#]/g, '')
    .toLowerCase();
}

/** All of them are lessons, so in "lección 5" only the number looks for something. */
const ignored = new Set(['leccion', 'lecciones', 'lesson', 'lessons']);

const texts = new Map(
  lessons.map(({ id, title, description }) => [
    id,
    plain([title.es, title.en, description.es, description.en].join(' ')),
  ]),
);

/** The lessons whose number, title or description has every word of the query. */
export function searchLessons(query: string): LessonEntry[] {
  const words = plain(query)
    .split(/\s+/)
    .filter((word) => word && !ignored.has(word));
  return lessons.filter(({ id }) => {
    const text = texts.get(id) ?? '';
    return words.every((word) =>
      // With 5 they want lesson 5, and not 15 and all the fifties
      /^\d+$/.test(word)
        ? Number(word) === id || text.split(/\W+/).includes(word)
        : text.includes(word),
    );
  });
}
