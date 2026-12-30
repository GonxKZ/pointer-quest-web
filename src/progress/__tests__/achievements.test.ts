import { ACHIEVEMENTS, reachedAchievements } from '../achievements';
import type { LessonProgress } from '../types';

const at = (day: number, hour = 10) => new Date(2026, 0, day, hour);

const passed = (
  lessonId: number,
  date: Date,
  score: number | null = 90,
  timeSpent = 600,
): LessonProgress => ({
  lessonId,
  completed: true,
  completedAt: date,
  score,
  timeSpent,
  attempts: 1,
  exercises: [],
  history: [{ at: date, score, timeSpent }],
});

/** Lessons 1 to n, an hour apart so that each date is different. */
const first = (n: number) => Array.from({ length: n }, (_, i) => passed(i + 1, at(1, i)));

const when = (id: string, lessons: LessonProgress[]) =>
  reachedAchievements(lessons).find((achievement) => achievement.id === id)?.unlockedAt;

test('nobody has any before starting', () => {
  expect(reachedAchievements([])).toEqual([]);
});

test('every one of them has its name and its condition in both languages', () => {
  expect(new Set(ACHIEVEMENTS.map(({ id }) => id)).size).toBe(15);
  for (const { name, description, icon } of ACHIEVEMENTS)
    for (const text of [name.en, name.es, description.en, description.es, icon])
      expect(text.trim()).not.toBe('');
});

test.each([
  ['first-lesson', 1],
  ['milestone-5', 5],
  ['milestone-10', 10],
  ['milestone-25', 25],
  ['milestone-50', 50],
  ['milestone-100', 100],
  ['completionist', 120],
])('%s comes with lesson number %i, on the day that it was passed', (id, count) => {
  expect(when(id, first(count - 1))).toBeUndefined();
  expect(when(id, first(count))).toEqual(at(1, count - 1));
  expect(when(id, first(120))).toEqual(at(1, count - 1));
});

test('they are in the order in which they were reached', () => {
  const lessons = [passed(2, at(5), 100), passed(1, at(3))];
  expect(reachedAchievements(lessons).map(({ id }) => id)).toEqual([
    'first-lesson',
    'perfect-score',
  ]);
});

test('perfect-score comes with the first 100', () => {
  expect(when('perfect-score', [passed(1, at(1), 99)])).toBeUndefined();
  expect(when('perfect-score', [passed(1, at(1), 99), passed(2, at(2), 100)])).toEqual(at(2));
});

test('perfect-streak-5 needs five different lessons with 100 and nothing less in between', () => {
  const perfect = (id: number) => passed(id, at(id), 100);
  const five = [1, 2, 3, 4, 5].map(perfect);
  expect(when('perfect-streak-5', five)).toEqual(at(5));
  expect(when('perfect-streak-5', five.slice(1))).toBeUndefined();
  expect(
    when('perfect-streak-5', [...five.slice(0, 4), passed(5, at(5), 99), perfect(6)]),
  ).toBeUndefined();
  // A lesson without a quiz has no score, so it neither adds nor breaks
  expect(
    when('perfect-streak-5', [...five.slice(0, 4), passed(5, at(5), null), perfect(6)]),
  ).toEqual(at(6));

  const same = {
    ...perfect(1),
    history: [1, 2, 3, 4, 5].map((day) => ({ at: at(day), score: 100, timeSpent: 60 })),
  };
  expect(when('perfect-streak-5', [same])).toBeUndefined();
});

test.each([
  ['streak-3', 3],
  ['week-streak', 7],
  ['month-streak', 30],
])('%s needs %i days in a row', (id, days) => {
  const inARow = Array.from({ length: days }, (_, i) => passed(i + 1, at(i + 1)));
  expect(when(id, inARow)).toEqual(at(days));
  expect(when(id, inARow.slice(1))).toBeUndefined();
  const withARest = inARow.map((lesson, i) =>
    i === 0 ? lesson : passed(lesson.lessonId, at(i + 2)),
  );
  expect(when(id, withARest)).toBeUndefined();
});

test('speed-demon is for passing a quiz in less than five minutes', () => {
  expect(when('speed-demon', [passed(1, at(1), 90, 299)])).toEqual(at(1));
  expect(when('speed-demon', [passed(1, at(1), 90, 300)])).toBeUndefined();
  // Pressing a button in a lesson without a quiz proves no speed, and neither does a time that nobody measured
  expect(when('speed-demon', [passed(1, at(1), null, 10)])).toBeUndefined();
  expect(when('speed-demon', [passed(1, at(1), 90, 0)])).toBeUndefined();
  const failed = { ...passed(1, at(1), 60, 100), completed: false, completedAt: undefined };
  expect(when('speed-demon', [failed])).toBeUndefined();
});

test('marathon needs two hours on the same day', () => {
  const half = [passed(1, at(1, 9), 90, 3600), passed(2, at(1, 12), 90, 3599)];
  expect(when('marathon', half)).toBeUndefined();
  expect(when('marathon', [...half, passed(3, at(1, 13), 90, 1)])).toEqual(at(1, 13));
  expect(when('marathon', [...half, passed(3, at(2, 13), 90, 1)])).toBeUndefined();
});

test('explorer needs a completed lesson in each of the four topics', () => {
  const three = [passed(1, at(1)), passed(40, at(2)), passed(41, at(3))];
  expect(when('explorer', three)).toBeUndefined();
  expect(when('explorer', [...three, passed(81, at(4))])).toEqual(at(4));
});
