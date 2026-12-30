import type { Difficulty } from './difficulties';
import type { TopicId } from './topics';

export type Language = 'es' | 'en';

export type Localized = Record<Language, string>;

export interface LessonEntry {
  id: number;
  title: Localized;
  description: Localized;
  topic: TopicId;
  difficulty: Difficulty;
  minutes: number;
  /** The language of most of the text of the lesson, or both if it can be chosen */
  languages: Language[];
  /** Other lessons about the same thing */
  related: number[];
  /** The lesson ends with the questionnaire that all of them share */
  quiz?: true;
  /** Its C++, its figures or its questions have known mistakes, and the list says so */
  underReview?: true;
}

/**
 * A paragraph, a list, or a list whose order matters.
 * `code` and **strong** text are marked as in Markdown.
 */
export type TextBlock = string | string[] | { steps: string[] };

export interface ContentSection {
  title: string;
  theory: TextBlock[];
  examples?: { code: string; explanation: TextBlock[] }[];
  exercises?: string[];
}

/** The theory and the exercises of a lesson, in the languages in which they are written. */
export type LessonContent = Partial<Record<Language, ContentSection[]>>;
