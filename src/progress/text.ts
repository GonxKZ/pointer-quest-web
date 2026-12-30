import type { Language } from './types';

/** `count('lesson', 'lessons')(1)` is "1 lesson". Both languages of the interface work like this. */
export const count = (one: string, many: string) => (number: number) =>
  `${number} ${number === 1 ? one : many}`;

export const formatNumber = (number: number, language: Language): string =>
  number.toLocaleString(language, { maximumFractionDigits: 1 });

export const formatDate = (date: Date, language: Language): string =>
  date.toLocaleDateString(language, { dateStyle: 'medium' });

export const formatDateTime = (date: Date, language: Language): string =>
  date.toLocaleString(language, { dateStyle: 'medium', timeStyle: 'short' });

/** Seconds as "2 h 5 min", with symbols that are the same in both languages. */
export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return `${Math.floor(seconds)} s`;
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}
