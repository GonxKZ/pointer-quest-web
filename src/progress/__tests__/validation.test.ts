import { DataError, exportFile, readExport, readJson } from '../validation';
import { lesson } from '../testing';

const session = {
  startTime: '2026-01-02T09:00:00.000Z',
  endTime: '2026-01-02T10:00:00.000Z',
  lessonIds: [1],
  totalScore: 90,
  exercisesCompleted: 0,
  timeSpent: 3600,
};
const profile = { name: 'Ada', createdAt: '2026-01-01T00:00:00.000Z' };
const exercise = {
  exerciseId: 'a',
  completed: true,
  score: 80,
  attempts: 1,
  timeSpent: 5,
  hints: [],
};

/** A file exported by the first version, which had neither a version nor a checksum. */
const old = (changes: object = {}) => ({
  profile,
  progress: [lesson(1), lesson(2)],
  sessions: [session],
  exportedAt: '2026-01-03T00:00:00.000Z',
  ...changes,
});

const problem = (file: unknown) => {
  try {
    readExport(file);
  } catch (error) {
    if (error instanceof DataError) return error.reason;
    throw error;
  }
  return 'it got in';
};

test('a file of the first version is read with its dates', () => {
  const data = readExport(old());
  expect(data.profile).toEqual({ name: 'Ada', createdAt: new Date('2026-01-01T00:00:00.000Z') });
  expect(data.progress).toHaveLength(2);
  expect(data.sessions[0].endTime).toEqual(new Date('2026-01-02T10:00:00.000Z'));
});

test.each([
  ['no profile yet', { profile: null }],
  [
    'a lesson that was never passed',
    { progress: [lesson(1, { completed: false, completedAt: undefined, score: 40 })] },
  ],
  ['notes and exercises', { progress: [lesson(1, { notes: 'a', exercises: [exercise] })] }],
  [
    'what the first version also kept',
    { profile: { ...profile, id: 'x', achievements: [], preferences: {} } },
  ],
])('a file with %s is valid', (_what, changes) => {
  expect(problem(old(changes))).toBe('it got in');
});

test.each([
  ['nothing', null, ''],
  ['a list', [], ''],
  ['no lessons', old({ progress: undefined }), 'progress'],
  ['no sessions', old({ sessions: undefined }), 'sessions'],
  ['no word about the profile', old({ profile: undefined }), 'profile'],
  ['an object as the name', old({ profile: { ...profile, name: { a: 1 } } }), 'profile.name'],
  ['a number as the name', old({ profile: { ...profile, name: 5 } }), 'profile.name'],
  ['an unreadable date', old({ profile: { ...profile, createdAt: 'x' } }), 'profile.createdAt'],
  ['lesson 9999', old({ progress: [lesson(1), lesson(9999)] }), 'progress[1].lessonId'],
  ['lesson -3', old({ progress: [lesson(-3)] }), 'progress[0].lessonId'],
  ['half a lesson', old({ progress: [lesson(1.5)] }), 'progress[0].lessonId'],
  ['the same lesson twice', old({ progress: [lesson(1), lesson(1)] }), 'progress[1].lessonId'],
  ['a score in letters', old({ progress: [lesson(1, { score: 'ten' })] }), 'progress[0].score'],
  ['a score of 101', old({ progress: [lesson(1, { score: 101 })] }), 'progress[0].score'],
  [
    'time that never ends',
    old({ progress: [lesson(1, { timeSpent: 1e300 })] }),
    'progress[0].timeSpent',
  ],
  ['time backwards', old({ progress: [lesson(1, { timeSpent: -1 })] }), 'progress[0].timeSpent'],
  ['no attempts', old({ progress: [lesson(1, { attempts: 0 })] }), 'progress[0].attempts'],
  [
    'a pass without a date',
    old({ progress: [lesson(1, { completedAt: undefined })] }),
    'progress[0].completedAt',
  ],
  [
    'a damaged exercise',
    old({ progress: [lesson(1, { exercises: [exercise, { ...exercise, hints: 'one' }] })] }),
    'progress[0].exercises[1].hints',
  ],
  [
    'a damaged session',
    old({ sessions: [{ ...session, lessonIds: ['1'] }] }),
    'sessions[0].lessonIds[0]',
  ],
])('a file with %s is rejected, and the reason says where', (_what, file, path) => {
  expect(problem(file)).toMatchObject({ kind: 'value', path });
});

test('a file of something else says which version it has', () => {
  expect(problem({ name: 'package', version: '1.0.0' })).toEqual({
    kind: 'version',
    version: '1.0.0',
  });
});

test('the reason also says what was expected, in both languages', () => {
  expect(problem(old({ progress: [lesson(1, { score: 101 })] }))).toEqual({
    kind: 'value',
    path: 'progress[0].score',
    expected: { en: 'a number from 0 to 100', es: 'un número de 0 a 100' },
  });
});

test('what the application does not know stays out, also if it tries to change every object', () => {
  const text = JSON.stringify(old()).replace(
    '"name":"Ada"',
    '"name":"Ada","isAdmin":true,"__proto__":{"isAdmin":true}',
  );
  const { profile: read } = readExport(readJson(text));
  expect(read).toEqual({ name: 'Ada', createdAt: new Date('2026-01-01T00:00:00.000Z') });
  expect(read).not.toHaveProperty('isAdmin');
  expect({}).not.toHaveProperty('isAdmin');
});

test('a text that is not JSON has its own reason', () => {
  expect(() => readJson('{"profile":')).toThrow(DataError);
});

describe('the files of this version', () => {
  const file = () => JSON.parse(JSON.stringify(exportFile(readExport(old()), new Date())));

  test('are read back the same', () => {
    expect(readExport(file())).toEqual(readExport(old()));
  });

  test('are also valid as they are in memory, before being written', () => {
    const data = readExport(old());
    expect(readExport(exportFile(data, new Date()))).toEqual(data);
  });

  test('are rejected if something that looks right has changed', () => {
    const changed = file();
    changed.progress[0].score = 91;
    expect(problem(changed)).toEqual({ kind: 'changed' });
  });

  test('are rejected without their checksum', () => {
    const { checksum, ...rest } = file();
    expect(checksum).toMatch(/^[0-9a-f]+$/);
    expect(problem(rest)).toEqual({ kind: 'changed' });
  });

  test('are rejected if another version wrote them', () => {
    expect(problem({ ...file(), version: 3 })).toEqual({ kind: 'version', version: 3 });
  });
});
