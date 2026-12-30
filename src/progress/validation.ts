// What is read from the storage or from a file can have anything inside. Each function here takes
// one value and returns it with its type, or throws and says where the problem is.
import { TOTAL_LESSONS } from './course';
import type {
  Attempt,
  ExerciseProgress,
  LessonProgress,
  Profile,
  ProgressData,
  StudySession,
  Text,
} from './types';

/** The first version of the application did not write any number. */
export const VERSION = 2;

/** Why something is not valid. The page that shows it puts it into words. */
export type DataProblem =
  | { kind: 'json' }
  | { kind: 'version'; version: unknown }
  | { kind: 'changed' }
  | { kind: 'value'; path: string; expected: Text };

export class DataError extends Error {
  name = 'DataError';

  constructor(readonly reason: DataProblem) {
    super(reason.kind === 'value' ? `${reason.path}: expected ${reason.expected.en}` : reason.kind);
  }
}

export type Check<T> = (value: unknown, path: string) => T;

const invalid = (path: string, expected: Text) => new DataError({ kind: 'value', path, expected });

const number =
  (min: number, max: number, name: Text, isWhole = false): Check<number> =>
  (value, path) => {
    if (typeof value === 'number' && value >= min && value <= max)
      if (!isWhole || Number.isInteger(value)) return value;
    throw invalid(path, name);
  };

const text: Check<string> = (value, path) => {
  if (typeof value === 'string') return value;
  throw invalid(path, { en: 'a text', es: 'un texto' });
};

const flag: Check<boolean> = (value, path) => {
  if (typeof value === 'boolean') return value;
  throw invalid(path, { en: 'true or false', es: 'true o false' });
};

const date: Check<Date> = (value, path) => {
  if (typeof value === 'string' || value instanceof Date) {
    const found = new Date(value);
    if (!Number.isNaN(found.getTime())) return found;
  }
  throw invalid(path, { en: 'a date', es: 'una fecha' });
};

const list =
  <T>(check: Check<T>): Check<T[]> =>
  (value, path) => {
    if (Array.isArray(value)) return value.map((entry, i) => check(entry, `${path}[${i}]`));
    throw invalid(path, { en: 'a list', es: 'una lista' });
  };

const optional =
  <T>(check: Check<T>): Check<T | undefined> =>
  (value, path) =>
    value === undefined ? undefined : check(value, path);

const nullable =
  <T>(check: Check<T>): Check<T | null> =>
  (value, path) =>
    value === null ? null : check(value, path);

/** Only the names in the shape come out. Whatever else the object has stays behind. */
const object =
  <T>(shape: { [Key in keyof T]-?: Check<T[Key]> }): Check<T> =>
  (value, path) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value))
      throw invalid(path, { en: 'an object', es: 'un objeto' });
    const found = value as Record<string, unknown>;
    const checks = Object.entries(shape) as [string, Check<unknown>][];
    return Object.fromEntries(
      checks.map(([key, check]) => [key, check(found[key], path ? `${path}.${key}` : key)]),
    ) as T;
  };

const lessonId = number(
  1,
  TOTAL_LESSONS,
  { en: `a lesson from 1 to ${TOTAL_LESSONS}`, es: `una lección de la 1 a la ${TOTAL_LESSONS}` },
  true,
);
const score = number(0, 100, { en: 'a number from 0 to 100', es: 'un número de 0 a 100' });
// The limits only keep the sums away from infinity: thirty years and a million attempts
const seconds = number(0, 1e9, { en: 'a number of seconds', es: 'un número de segundos' });
const count = (min: number) =>
  number(min, 1e6, { en: `a whole number from ${min}`, es: `un número entero desde ${min}` }, true);
const total = number(0, 1e9, { en: 'a sum of scores', es: 'una suma de notas' });

const exercise = object<ExerciseProgress>({
  exerciseId: text,
  completed: flag,
  score,
  attempts: count(0),
  timeSpent: seconds,
  solution: optional(text),
  hints: list(text),
  completedAt: optional(date),
});

const attempt = object<Attempt>({ at: date, score: nullable(score), timeSpent: seconds });

const lessonFields = object<Omit<LessonProgress, 'history'> & { history?: Attempt[] }>({
  lessonId,
  completed: flag,
  score: nullable(score),
  timeSpent: seconds,
  completedAt: optional(date),
  attempts: count(1),
  exercises: list(exercise),
  notes: optional(text),
  history: optional(list(attempt)),
});

export const lesson: Check<LessonProgress> = (value, path) => {
  const found = lessonFields(value, path);
  const { completedAt: at, score: best, timeSpent } = found;
  if (found.completed) date(at, `${path}.completedAt`);
  return {
    ...found,
    // The first version unmarked a passed lesson when it was repeated and failed, but it kept the date
    completed: at !== undefined,
    // It did not keep each attempt either. What there is about them goes to the day of the pass
    history: found.history ?? (at ? [{ at, score: best, timeSpent }] : []),
  };
};

export const profile = object<Profile>({ name: text, email: optional(text), createdAt: date });

export const session = object<StudySession>({
  startTime: date,
  endTime: optional(date),
  lessonIds: list(lessonId),
  totalScore: total,
  exercisesCompleted: count(0),
  timeSpent: seconds,
  notes: optional(text),
});

/** For the entries of one list, which cannot have the same lesson twice. */
export const lessonOnce = (): Check<LessonProgress> => {
  const ids = new Set<number>();
  return (value, path) => {
    const entry = lesson(value, path);
    if (ids.has(entry.lessonId))
      throw invalid(`${path}.lessonId`, {
        en: 'a lesson that is not already in the list',
        es: 'una lección que no estuviera ya en la lista',
      });
    ids.add(entry.lessonId);
    return entry;
  };
};

const contents = object<ProgressData>({
  profile: nullable(profile),
  progress: (value, path) => list(lessonOnce())(value, path),
  sessions: list(session),
});

const header = object<{ version?: unknown }>({ version: (value) => value });

/** FNV-1a. It only tells whether a file has changed since it was exported: it is not a signature. */
export function checksum(content: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < content.length; i++)
    hash = Math.imul(hash ^ content.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export interface ExportFile extends ProgressData {
  version: number;
  exportedAt: Date;
  checksum: string;
}

export function exportFile(data: ProgressData, exportedAt: Date): ExportFile {
  const content = { version: VERSION, exportedAt, ...data };
  return { ...content, checksum: checksum(JSON.stringify(content)) };
}

export function readJson(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    throw new DataError({ kind: 'json' });
  }
}

/** Reads a whole exported file, or says the first thing that is wrong with it. */
export function readExport(file: unknown): ProgressData {
  const { version } = header(file, '');
  if (version !== undefined && version !== VERSION)
    throw new DataError({ kind: 'version', version });
  const data = contents(file, '');
  const { checksum: written, ...content } = file as Partial<ExportFile>;
  // The files of the first version have neither of the two, so there is nothing to compare
  const hasChecksum = version !== undefined || written !== undefined;
  if (hasChecksum && checksum(JSON.stringify(content)) !== written)
    throw new DataError({ kind: 'changed' });
  return data;
}
