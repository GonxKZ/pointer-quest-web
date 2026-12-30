import { blockStorage, fillStorage, lesson, stored } from '../../progress/testing';
import { readJson } from '../../progress/validation';
import { StudentProgressManager } from '../studentProgress';

let now: Date;
let restore = () => {};
const closing: Array<() => void> = [];

/** What somebody finds when opening the page. */
const open = () => new StudentProgressManager(() => now);

/** A page that stays open, attentive to what the browser says. */
const tab = () => {
  const progress = open();
  closing.push(progress.subscribe(() => {}));
  return progress;
};

const lessons = (progress: StudentProgressManager) =>
  progress.getAllProgress().map(({ lessonId }) => lessonId);

const importFile = async (progress: StudentProgressManager, text: string) =>
  progress.importProgress(readJson(text));

const announced = (progress: StudentProgressManager) =>
  progress.getUnlockedAchievements().map(({ id }) => id);

beforeEach(() => {
  localStorage.clear();
  now = new Date('2026-01-10T10:00:00');
});

afterEach(() => {
  restore();
  restore = () => {};
  closing.splice(0).forEach((close) => close());
});

describe('damaged data', () => {
  const withoutExercises = {
    lessonId: 3,
    completed: true,
    score: 90,
    timeSpent: 1,
    attempts: 1,
  };

  test('with the third of five lessons damaged, the other four stay and the third is set aside', async () => {
    const five = [lesson(1), lesson(2), withoutExercises, lesson(4), lesson(5)];
    localStorage.setItem('pq-lesson-progress', JSON.stringify(five));

    const progress = open();
    expect(lessons(progress)).toEqual([1, 2, 4, 5]);
    await progress.recordLessonProgress(6, 90, 60);

    const nextVisit = open();
    expect(lessons(nextVisit)).toEqual([1, 2, 4, 5, 6]);
    expect(nextVisit.getDamaged()).toEqual([JSON.stringify(withoutExercises)]);
  });

  test('a profile without achievements keeps its nine lessons', async () => {
    const nine = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => lesson(id));
    localStorage.setItem('pq-lesson-progress', JSON.stringify(nine));
    localStorage.setItem(
      'pq-student-profile',
      JSON.stringify({
        id: 'a',
        name: 'Ana',
        createdAt: '2026-01-01',
        lastActive: '2026-01-01',
        totalTimeSpent: 5,
        lessonsCompleted: 9,
        currentStreak: 1,
        longestStreak: 3,
        preferences: {},
      }),
    );

    // It only gives a name to who has none
    await open().initializeProfile('Somebody else');

    const profile = open().getProfile();
    expect(profile).toMatchObject({ name: 'Ana', lessonsCompleted: 9 });
    expect(profile.createdAt).toEqual(new Date('2026-01-01'));
  });

  test.each([
    ['null', null],
    ['a text', 'lesson 2'],
    ['no exercises', { ...lesson(2), exercises: undefined }],
    ['a score in letters', lesson(2, { score: '90' })],
    ['a number in letters', lesson(2, { lessonId: '2' })],
    ['a lesson that does not exist', lesson(121)],
    ['an unreadable date', lesson(2, { completedAt: 'yesterday' })],
    ['completed and without a date', lesson(2, { completedAt: undefined })],
    ['a damaged exercise', lesson(2, { exercises: [{ exerciseId: 'a' }] })],
    ['the first lesson again', lesson(1, { score: 40 })],
  ])('an entry with %s does not take the others away', async (_what, damaged) => {
    localStorage.setItem('pq-lesson-progress', JSON.stringify([lesson(1), damaged, lesson(3)]));
    await open().recordLessonProgress(4, 90, 60);

    const nextVisit = open();
    expect(lessons(nextVisit)).toEqual([1, 3, 4]);
    expect(nextVisit.getLessonProgress(1)?.score).toBe(90);
    expect(nextVisit.getDamaged()).toEqual([JSON.stringify(damaged)]);
  });

  test.each(['pq-progress', 'pq-lesson-progress', 'pq-student-profile', 'pq-study-sessions'])(
    'what cannot be read in %s is set aside before writing',
    async (key) => {
      for (const text of ['[{"lessonId":1,"compl', '5', '{"lessons":{"1":{"lessonId":1}}}']) {
        localStorage.clear();
        localStorage.setItem(key, text);
        await open().recordLessonProgress(1, 90, 60);

        const nextVisit = open();
        expect(lessons(nextVisit)).toEqual([1]);
        expect(nextVisit.getDamaged()).toEqual([text]);
      }
    },
  );

  test('a copy that does not fit leaves everything as it was', async () => {
    localStorage.setItem('pq-lesson-progress', JSON.stringify([lesson(1), withoutExercises]));
    restore = fillStorage();
    const before = stored();

    const progress = open();
    await progress.recordLessonProgress(2, 90, 60);

    expect(progress.getProblem()).toBe('full');
    expect(stored()).toEqual(before);
  });

  test('data of a newer version is not touched', async () => {
    const newer = JSON.stringify({ version: 99, everything: 'in another way' });
    localStorage.setItem('pq-progress', newer);

    const progress = open();
    await progress.recordLessonProgress(1, 90, 60);

    expect(progress.getProblem()).toBe('newer');
    expect(stored()).toEqual({ 'pq-progress': newer });
  });

  test('opening the page writes nothing', () => {
    localStorage.setItem('pq-lesson-progress', JSON.stringify([lesson(1), withoutExercises]));
    const before = stored();
    open();
    expect(stored()).toEqual(before);
  });

  test('the data of the first version moves to its new place with the first change, and only then', async () => {
    localStorage.setItem('pq-lesson-progress', JSON.stringify([lesson(1)]));
    const progress = open();
    await progress.recordLessonProgress(2, 90, 60);
    expect(Object.keys(stored())).toEqual(['pq-progress']);

    // A tab that has not been closed since then goes on writing where it did, and that is not deleted
    const late = JSON.stringify([lesson(1), lesson(3)]);
    localStorage.setItem('pq-lesson-progress', late);
    await progress.recordLessonProgress(4, 90, 60);
    expect(lessons(open())).toEqual([1, 2, 4]);
    expect(localStorage.getItem('pq-lesson-progress')).toBe(late);
  });
});

describe('export and import', () => {
  const study = async () => {
    const progress = open();
    await progress.initializeProfile('Ada', 'ada@example.org');
    progress.startSession();
    const exercise = {
      exerciseId: 'a',
      completed: true,
      score: 80,
      attempts: 2,
      timeSpent: 30,
      hints: ['one'],
      solution: 'int* p;',
      completedAt: now,
    };
    await progress.recordLessonProgress(1, 80, 600, [exercise], 'my notes');
    now = new Date('2026-01-11T18:00:00');
    await progress.recordLessonProgress(1, 95, 300);
    await progress.recordLessonProgress(12, null, 120);
    await progress.recordLessonProgress(50, 40, 200);
    await progress.endSession('first day');
    return progress;
  };

  test('exporting, deleting and importing gives back exactly what there was', async () => {
    const progress = await study();
    const before = {
      stored: stored(),
      lessons: progress.getAllProgress(),
      profile: progress.getProfile(),
    };
    const file = JSON.stringify(progress.exportProgress(), null, 2);

    await progress.clearAllProgress();
    expect(progress.getAllProgress()).toEqual([]);
    await importFile(progress, file);

    expect(stored()).toEqual(before.stored);
    expect(progress.getAllProgress()).toEqual(before.lessons);
    expect(progress.getProfile()).toEqual(before.profile);
    expect(open().getAllProgress()).toEqual(before.lessons);
  });

  test('a file exported by the first version works at once', async () => {
    const progress = open();
    const old = {
      profile: null,
      progress: [lesson(1, { completedAt: now.toISOString() })],
      sessions: [],
      exportedAt: now.toISOString(),
    };
    await importFile(progress, JSON.stringify(old));

    expect(progress.getRecentActivity(7)).toEqual([
      expect.objectContaining({ lessonsCompleted: 1, timeSpent: 60, averageScore: 90 }),
    ]);
    expect(progress.getLessonProgress(1)?.completedAt).toEqual(now);
  });

  test('importing takes the place of what there was, instead of mixing', async () => {
    const progress = await study();
    expect(announced(progress)).toContain('first-lesson');
    await importFile(
      progress,
      JSON.stringify({ profile: null, progress: [lesson(7)], sessions: [] }),
    );
    expect(lessons(progress)).toEqual([7]);
    expect(lessons(open())).toEqual([7]);
    // What had just been achieved belongs to the progress that is gone
    expect(announced(progress)).toEqual([]);
    expect(progress.getAchievementNotice()).toBeNull();
  });

  test('a file that is not valid says why and changes nothing', async () => {
    const progress = await study();
    const before = stored();
    const file = { profile: { name: 'Otra' } };

    await expect(progress.importProgress(file)).rejects.toMatchObject({
      reason: { kind: 'value', path: 'profile.createdAt' },
    });
    expect(stored()).toEqual(before);
    expect(progress.getProfile().name).toBe('Ada');
    expect(lessons(progress)).toEqual([1, 12, 50]);
  });

  test('a file that does not fit changes nothing', async () => {
    const progress = await study();
    const notes = 'x'.repeat(10_000);
    const file = JSON.stringify({ profile: null, progress: [lesson(7, { notes })], sessions: [] });
    restore = fillStorage();
    const before = stored();

    await expect(importFile(progress, file)).rejects.toMatchObject({ problem: 'full' });
    expect(stored()).toEqual(before);
    expect(lessons(progress)).toEqual([1, 12, 50]);
  });

  test('a thousand files altered at random throw nothing unexpected and change nothing', async () => {
    const progress = await study();
    const file = JSON.stringify(progress.exportProgress());
    // A file that got in by mistake would take this lesson away
    await progress.recordLessonProgress(100, 100, 60);
    const before = stored();

    let seed = 1;
    const random = (limit: number) => {
      seed = (seed * 48_271) % 2_147_483_647;
      return seed % limit;
    };
    const piece = () => {
      const start = random(file.length);
      return [start, start + 1 + random(40)] as const;
    };
    const alterations = [
      () => file.slice(0, random(file.length)),
      () => {
        const [start, end] = piece();
        return file.slice(0, start) + file.slice(end);
      },
      () => {
        const [start, end] = piece();
        return file.slice(0, end) + file.slice(start);
      },
      () => {
        const at = random(file.length);
        return file.slice(0, at) + String.fromCharCode(32 + random(95)) + file.slice(at + 1);
      },
      // These two still are JSON, and most of them are progress that could be real
      () => {
        const digits = [...file.matchAll(/\d/g)];
        const at = digits[random(digits.length)].index!;
        return file.slice(0, at) + random(10) + file.slice(at + 1);
      },
      () => {
        const names = [...file.matchAll(/"(\w+)":/g)];
        const name = names[random(names.length)];
        return (
          file.slice(0, name.index!) + `"${name[1]}x":` + file.slice(name.index! + name[0].length)
        );
      },
    ];

    // Repeating a whole entry of an object changes the text, but not what it says
    const saysTheSame = (text: string) => {
      try {
        return JSON.stringify(JSON.parse(text)) === file;
      } catch {
        return false;
      }
    };

    let altered = 0;
    while (altered < 1000) {
      const text = alterations[random(alterations.length)]();
      if (saysTheSame(text)) continue;
      altered += 1;
      const error = await importFile(progress, text).then(
        () => `it got in: ${text}`,
        (reason) => reason.name,
      );
      expect(error).toBe('DataError');
    }
    expect(stored()).toEqual(before);
    expect(lessons(progress)).toEqual([1, 12, 50, 100]);
  });
});

describe('two tabs', () => {
  test('each one records a lesson and both are there afterwards', async () => {
    const [first, second] = [open(), open()];
    await first.recordLessonProgress(1, 90, 60);
    await second.recordLessonProgress(2, 90, 60);
    expect(lessons(open())).toEqual([1, 2]);
  });

  test('what was achieved in one is not announced again in the other', async () => {
    const [first, second] = [open(), open()];
    await first.recordLessonProgress(1, 90, 600);
    await second.recordLessonProgress(2, 90, 600);
    expect(announced(first)).toEqual(['first-lesson']);
    expect(announced(second)).toEqual([]);
  });

  test('the older one does not take anything away when it closes', async () => {
    const [older, newer] = [tab(), tab()];
    older.startSession();
    await importFile(
      newer,
      JSON.stringify({ profile: null, progress: [1, 2, 3].map((id) => lesson(id)), sessions: [] }),
    );

    window.dispatchEvent(new Event('beforeunload'));
    window.dispatchEvent(new Event('pagehide'));

    expect(lessons(open())).toEqual([1, 2, 3]);
    expect(open().exportProgress().sessions).toHaveLength(1);
  });

  test('what one writes reaches the other', async () => {
    const [first, second] = [open(), open()];
    let changes = 0;
    const close = second.subscribe(() => (changes += 1));

    const say = (key: string | null) =>
      window.dispatchEvent(
        new StorageEvent('storage', { key, newValue: key && localStorage.getItem(key) }),
      );

    await first.recordLessonProgress(1, 90, 60);
    say('pq-progress');
    expect(lessons(second)).toEqual([1]);
    expect(changes).toBe(1);

    say('pq-theme-mode');
    expect(changes).toBe(1);

    localStorage.clear();
    say(null);
    expect(lessons(second)).toEqual([]);
    expect(changes).toBe(2);

    close();
    await first.recordLessonProgress(3, 90, 60);
    say('pq-progress');
    expect(changes).toBe(2);
  });

  test('deleting everything in one leaves nothing for the other to write when it closes', async () => {
    const [first, second] = [tab(), tab()];
    second.startSession();
    await first.recordLessonProgress(1, 90, 60);
    await first.clearAllProgress();

    window.dispatchEvent(new StorageEvent('storage', { key: 'pq-progress', newValue: null }));
    window.dispatchEvent(new Event('pagehide'));
    expect(stored()).toEqual({});
  });
});

describe('counts', () => {
  test('passing with 95 and repeating with 40 leaves the lesson completed, with 95 and two attempts', async () => {
    const progress = open();
    await progress.recordLessonProgress(1, 95, 10);
    await progress.recordLessonProgress(1, 40, 10);

    expect(progress.getLessonProgress(1)).toMatchObject({
      completed: true,
      score: 95,
      attempts: 2,
    });
    expect(progress.getProfile().lessonsCompleted).toBe(1);

    await progress.recordLessonProgress(1, 95, 10);
    expect(progress.getProfile().lessonsCompleted).toBe(1);
  });

  test('a worse attempt keeps the notes, the exercises and the day of the first pass', async () => {
    const progress = open();
    const exercise = {
      exerciseId: 'a',
      completed: true,
      score: 90,
      attempts: 1,
      timeSpent: 5,
      hints: [],
    };
    await progress.recordLessonProgress(1, 90, 60, [exercise], 'my notes');
    const passed = now;
    now = new Date('2026-01-12T10:00:00');
    await progress.recordLessonProgress(1, 40, 30);

    expect(progress.getLessonProgress(1)).toMatchObject({
      timeSpent: 90,
      completedAt: passed,
      exercises: [exercise],
      notes: 'my notes',
    });

    now = new Date('2026-01-14T10:00:00');
    await progress.recordLessonProgress(1, 95, 30);
    expect(progress.getLessonProgress(1)).toMatchObject({ score: 95, completedAt: passed });
  });

  test('passing and failing the same lesson five times is not five lessons', async () => {
    const progress = open();
    for (let i = 0; i < 5; i++) {
      await progress.recordLessonProgress(1, 90, 600);
      await progress.recordLessonProgress(1, 10, 600);
    }
    expect(progress.getProfile().achievements.map(({ id }) => id)).toEqual(['first-lesson']);
  });

  test('a lesson that the first version took away for repeating it comes back', () => {
    const failed = lesson(1, { completed: false, attempts: 2 });
    localStorage.setItem('pq-lesson-progress', JSON.stringify([failed]));
    expect(open().getProgressStats().completedLessons).toBe(1);
  });

  test('one lesson and six the day after are a streak of two days', async () => {
    const progress = open();
    await progress.recordLessonProgress(1, 90, 60);
    now = new Date('2026-01-11T10:00:00');
    for (const id of [2, 3, 4, 5, 6, 7]) await progress.recordLessonProgress(id, 90, 60);

    expect(progress.getProgressStats()).toMatchObject({ currentStreak: 2, longestStreak: 2 });
    expect(announced(progress)).not.toContain('week-streak');
  });

  test('a streak of three days is over after seventeen without coming', async () => {
    const progress = open();
    for (const day of [10, 11, 12]) {
      now = new Date(2026, 0, day, 10);
      await progress.recordLessonProgress(day, 90, 60);
    }
    now = new Date(2026, 0, 29, 10);
    expect(open().getProgressStats()).toMatchObject({ currentStreak: 0, longestStreak: 3 });
  });

  test('one lesson is 0.8 % of the course', async () => {
    const progress = open();
    await progress.recordLessonProgress(1, 90, 60);
    expect(progress.getProgressStats()).toMatchObject({ totalLessons: 120, completedLessons: 1 });
    expect(progress.getProgressStats().completionRate).toBeCloseTo(0.83, 2);
  });

  test('failing today a lesson passed 49 days ago completes nothing this week', async () => {
    const progress = open();
    await progress.recordLessonProgress(1, 90, 60);
    now = new Date('2026-02-28T10:00:00');
    await progress.recordLessonProgress(1, 10, 60);

    const week = progress.getRecentActivity(7);
    expect(week.map(({ lessonsCompleted }) => lessonsCompleted)).toEqual([0]);
  });

  test('everything counts without asking for any data first', async () => {
    const progress = open();
    await progress.recordLessonProgress(1, 90, 600);
    expect(progress.getProgressStats()).toMatchObject({ totalTimeSpent: 600, currentStreak: 1 });
    expect(announced(progress)).toEqual(['first-lesson']);
    expect(open().getProfile()).toMatchObject({ name: '', createdAt: now, lessonsCompleted: 1 });
  });

  test('two lessons with 100 give one notice for each achievement', async () => {
    const progress = open();
    await progress.recordLessonProgress(1, 100, 600);
    await progress.recordLessonProgress(2, 100, 600);
    expect(announced(progress)).toEqual(['first-lesson', 'perfect-score']);
  });

  test('after deleting everything each achievement is announced once', async () => {
    const progress = open();
    await progress.recordLessonProgress(1, 90, 600);
    await progress.clearAllProgress();
    expect(announced(progress)).toEqual([]);
    await progress.recordLessonProgress(7, 90, 600);
    expect(announced(progress)).toEqual(['first-lesson']);
  });

  test('a lesson without a quiz is completed and stays out of the average', async () => {
    const progress = open();
    await progress.recordLessonProgress(1, null, 600);
    expect(progress.getProgressStats()).toMatchObject({ completedLessons: 1, averageScore: null });

    await progress.recordLessonProgress(2, 80, 600);
    expect(progress.getProgressStats()).toMatchObject({ completedLessons: 2, averageScore: 80 });
  });

  test('the topics are the ones of the course', () => {
    const topics = open().getTopicProgress();
    expect(topics.map(({ range }) => range)).toEqual(['1-10', '11-40', '41-80', '81-120']);
    expect(topics.map(({ total }) => total)).toEqual([10, 30, 40, 40]);
  });

  test('what could not be read back is not recorded', async () => {
    const progress = open();
    await expect(progress.recordLessonProgress(NaN, 90, 60)).rejects.toThrow('lessonId');
    await expect(progress.recordLessonProgress(1, 101, 60)).rejects.toThrow('score');
    await expect(progress.updateProfile({ name: undefined })).rejects.toThrow('name');
    expect(stored()).toEqual({});
    // The clock of the computer went back in the middle of the lesson
    await progress.recordLessonProgress(1, 90, -30);
    expect(progress.getLessonProgress(1)?.timeSpent).toBe(0);
  });
});

describe('a storage that does not work', () => {
  test('when it is full nothing keeps trying, and the next record writes everything', async () => {
    const progress = tab();
    await progress.recordLessonProgress(1, 90, 60);
    restore = fillStorage();
    const before = stored();

    await progress.recordLessonProgress(2, 90, 60, [], 'x'.repeat(1_000));
    expect(progress.getProblem()).toBe('full');
    expect(progress.hasUnsavedChanges()).toBe(true);
    expect(lessons(progress)).toEqual([1, 2]);
    expect(stored()).toEqual(before);

    window.dispatchEvent(new Event('online'));
    // The first version never got here: it tried again without end
    await new Promise((resolve) => setTimeout(resolve, 0));

    restore();
    await progress.recordLessonProgress(3, 90, 60);
    expect(progress.getProblem()).toBeNull();
    expect(progress.hasUnsavedChanges()).toBe(false);
    expect(lessons(open())).toEqual([1, 2, 3]);
  });

  test('when it is forbidden the visit goes on, and what is done can be exported', async () => {
    restore = blockStorage();
    const progress = open();
    expect(progress.getProblem()).toBe('blocked');

    await progress.recordLessonProgress(1, 90, 60);
    await progress.recordLessonProgress(2, 90, 60);
    const file = JSON.stringify(progress.exportProgress());
    expect(progress.listBackups()).toEqual([]);

    const nextVisit = open();
    expect(lessons(nextVisit)).toEqual([]);
    await importFile(nextVisit, file);
    expect(lessons(nextVisit)).toEqual([1, 2]);
  });
});

describe('deleting', () => {
  test('nothing of the person is left, and the theme stays', async () => {
    localStorage.setItem('pq-theme-mode', 'light');
    for (const key of ['pq-lesson-progress', 'pq-achievements', 'pq-student-settings'])
      localStorage.setItem(key, 'something damaged');
    const progress = tab();
    await progress.initializeProfile('Ada', 'ada@example.org');
    await progress.recordLessonProgress(1, 90, 60);
    progress.createBackup();
    progress.startSession();
    expect(JSON.stringify(stored())).toContain('ada@example.org');

    await progress.clearAllProgress();
    window.dispatchEvent(new Event('pagehide'));

    expect(stored()).toEqual({ 'pq-theme-mode': 'light' });
    expect(progress.getProfile()).toMatchObject({
      name: '',
      lessonsCompleted: 0,
      longestStreak: 0,
    });
    expect(progress.getProfile().email).toBeUndefined();
  });
});

describe('backups', () => {
  test('one can be made, listed, restored and deleted', async () => {
    const progress = open();
    await progress.initializeProfile('Ada');
    await progress.recordLessonProgress(1, 90, 60);
    const key = progress.createBackup();
    await progress.recordLessonProgress(2, 90, 60);

    expect(progress.listBackups()).toEqual([{ key, date: now, profile: 'Ada', lessons: 1 }]);
    await progress.restoreBackup(key);
    expect(lessons(progress)).toEqual([1]);

    progress.deleteBackup(key);
    expect(progress.listBackups()).toEqual([]);
    expect(lessons(open())).toEqual([1]);
  });

  test('the most recent comes first, and two in the same moment are two', () => {
    const progress = open();
    const first = progress.createBackup();
    const second = progress.createBackup();
    now = new Date('2026-01-11T10:00:00');
    const third = progress.createBackup();
    expect(progress.listBackups().map(({ key }) => key)).toEqual([third, second, first]);
  });

  test('a damaged one is listed, so that it can be deleted, and it does not get in', async () => {
    const progress = open();
    await progress.recordLessonProgress(1, 90, 60);
    localStorage.setItem('pq-backup-1700000000000', '{"profile":');

    const [backup] = progress.listBackups();
    expect(backup).toEqual({
      key: 'pq-backup-1700000000000',
      date: new Date(1_700_000_000_000),
      profile: null,
      lessons: null,
    });
    await expect(progress.restoreBackup(backup.key)).rejects.toMatchObject({ name: 'DataError' });
    expect(lessons(progress)).toEqual([1]);
  });

  test('without room none is made, and deleting one lets the last lesson be saved', async () => {
    const progress = open();
    await progress.recordLessonProgress(1, 90, 60, [], 'x'.repeat(5_000));
    const key = progress.createBackup();
    restore = fillStorage();

    expect(() => progress.createBackup()).toThrow('full');
    await progress.recordLessonProgress(2, 90, 60);
    expect(progress.hasUnsavedChanges()).toBe(true);

    progress.deleteBackup(key);
    expect(progress.hasUnsavedChanges()).toBe(false);
    expect(lessons(open())).toEqual([1, 2]);
  });
});
