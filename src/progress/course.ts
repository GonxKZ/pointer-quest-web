import type { Text, TopicId } from './types';

interface Topic {
  id: TopicId;
  first: number;
  last: number;
  name: Text;
}

/** How the course is divided. The lesson list and the lesson page use these same limits. */
export const TOPICS: Topic[] = [
  { id: 'basic', first: 1, last: 10, name: { en: 'Basic pointers', es: 'Punteros básicos' } },
  { id: 'smart', first: 11, last: 40, name: { en: 'Smart pointers', es: 'Punteros inteligentes' } },
  { id: 'advanced', first: 41, last: 80, name: { en: 'Advanced', es: 'Avanzado' } },
  { id: 'expert', first: 81, last: 120, name: { en: 'Expert', es: 'Experto' } },
];

export const TOTAL_LESSONS = TOPICS[TOPICS.length - 1].last;

/** Out of 100. A lesson without a quiz is completed without any score. */
export const PASS_SCORE = 70;

export const topicName = (id: TopicId): Text => TOPICS.find((topic) => topic.id === id)!.name;
