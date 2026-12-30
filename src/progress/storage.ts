// Everything that is kept about the student goes in and out of the browser through this file.
import type { ProgressData } from './types';
import {
  VERSION,
  checksum,
  lessonOnce,
  profile,
  readExport,
  readJson,
  session,
  type Check,
  type ExportFile,
} from './validation';

/** All of it is in one place, so that a change is written whole or not at all. */
const KEY = 'pq-progress';
/** Where the first version kept each thing. The next change moves it to KEY. */
const FIRST_VERSION = {
  profile: 'pq-student-profile',
  progress: 'pq-lesson-progress',
  sessions: 'pq-study-sessions',
};
/** That version also had names for two things that it never wrote. */
const NEVER_WRITTEN = ['pq-achievements', 'pq-student-settings'];
const BACKUP = 'pq-backup-';
const DAMAGED = 'pq-damaged-';

/**
 * - `blocked`: the browser does not let the page keep anything.
 * - `full`: there is no room for what has to be written.
 * - `newer`: a later version of the application has already written there, and this one could only spoil it.
 */
export type StorageProblem = 'blocked' | 'full' | 'newer';

export class StorageError extends Error {
  name = 'StorageError';

  constructor(readonly problem: StorageProblem) {
    super(`The storage of the browser is ${problem}`);
  }
}

/** When the browser forbids the storage, naming it is enough to get an error. */
function browserStorage(): Storage {
  try {
    const storage = window.localStorage;
    storage.getItem(KEY);
    return storage;
  } catch {
    throw new StorageError('blocked');
  }
}

function write(key: string, value: string): void {
  const storage = browserStorage();
  try {
    storage.setItem(key, value);
  } catch {
    throw new StorageError('full');
  }
}

const keysWith = (prefix: string): string[] =>
  Object.keys(browserStorage()).filter((key) => key.startsWith(prefix));

/** The key that disappears when everything is deleted. */
export const isMainKey = (key: string): boolean => key === KEY;

/** Whether a key is about the student. The theme and the accessibility settings are not. */
export const isProgressKey = (key: string): boolean =>
  key === KEY ||
  Object.values(FIRST_VERSION).includes(key) ||
  NEVER_WRITTEN.includes(key) ||
  key.startsWith(BACKUP) ||
  key.startsWith(DAMAGED);

/** What was stored. Each piece that cannot be read is left out, on its own, and comes back in `damaged`. */
export function load(): { data: ProgressData; damaged: string[] } {
  const storage = browserStorage();
  const damaged: string[] = [];

  const parse = (text: string | null): unknown => {
    if (text === null) return undefined;
    try {
      return JSON.parse(text);
    } catch {
      damaged.push(text);
      return undefined;
    }
  };
  const read = <T>(check: Check<T>, value: unknown): T | undefined => {
    try {
      return check(value, '');
    } catch {
      damaged.push(JSON.stringify(value));
      return undefined;
    }
  };
  const readList = <T>(check: Check<T>, value: unknown): T[] => {
    if (value === undefined) return [];
    if (Array.isArray(value))
      return value.map((entry) => read(check, entry)).filter((entry): entry is T => Boolean(entry));
    damaged.push(JSON.stringify(value));
    return [];
  };

  const text = storage.getItem(KEY);
  let found: Partial<Record<keyof ProgressData, unknown>> = {};
  if (text === null) {
    found = {
      profile: parse(storage.getItem(FIRST_VERSION.profile)),
      progress: parse(storage.getItem(FIRST_VERSION.progress)),
      sessions: parse(storage.getItem(FIRST_VERSION.sessions)),
    };
  } else {
    const written = parse(text) as ({ version?: unknown } & typeof found) | null | undefined;
    if (written?.version === VERSION) found = written;
    else if (Number(written?.version) > VERSION) throw new StorageError('newer');
    else if (damaged.length === 0) damaged.push(text);
  }

  return {
    data: {
      profile: (found.profile ?? null) === null ? null : (read(profile, found.profile) ?? null),
      progress: readList(lessonOnce(), found.progress),
      sessions: readList(session, found.sessions),
    },
    damaged,
  };
}

/** Before writing on top of something that cannot be read, it is copied to another key. */
export function save(data: ProgressData): void {
  const { damaged } = load();
  if (damaged.length > 0) {
    const pieces = damaged.join('\n');
    // The name comes from the content, so trying again after a failure does not make a second copy
    write(DAMAGED + checksum(pieces), pieces);
  }
  const isFirstTime = browserStorage().getItem(KEY) === null;
  write(KEY, JSON.stringify({ version: VERSION, ...data }));
  if (isFirstTime) Object.values(FIRST_VERSION).forEach((key) => browserStorage().removeItem(key));
}

/** What could not be read, now or before, as it was written. */
export function damagedPieces(): string[] {
  const storage = browserStorage();
  const copies = keysWith(DAMAGED).map((key) => storage.getItem(key) ?? '');
  const { damaged } = load();
  return damaged.length > 0 ? [...copies, damaged.join('\n')] : copies;
}

/** Deletes everything about the student, copies included. */
export function clear(): void {
  const storage = browserStorage();
  Object.keys(storage)
    .filter(isProgressKey)
    .forEach((key) => storage.removeItem(key));
}

export interface Backup {
  key: string;
  date: Date;
  /** The name in the profile, or null if it has none. */
  profile: string | null;
  /** How many were completed, or null if the backup cannot be read. */
  lessons: number | null;
}

export function createBackup(file: ExportFile): string {
  const storage = browserStorage();
  let moment = file.exportedAt.getTime();
  while (storage.getItem(BACKUP + moment) !== null) moment += 1;
  write(BACKUP + moment, JSON.stringify(file));
  return BACKUP + moment;
}

export const readBackup = (key: string): ProgressData =>
  readExport(readJson(browserStorage().getItem(key) ?? ''));

export const deleteBackup = (key: string): void => browserStorage().removeItem(key);

/** From the most recent. The ones that cannot be read are there too, or nobody could delete them. */
export const listBackups = (): Backup[] =>
  keysWith(BACKUP)
    .map((key): Backup => {
      const date = new Date(Number(key.slice(BACKUP.length)));
      try {
        const { profile: owner, progress } = readBackup(key);
        const completed = progress.filter((lesson) => lesson.completed);
        return { key, date, profile: owner?.name || null, lessons: completed.length };
      } catch {
        return { key, date, profile: null, lessons: null };
      }
    })
    .filter(({ date }) => !Number.isNaN(date.getTime()))
    .sort((one, other) => other.date.getTime() - one.date.getTime());
