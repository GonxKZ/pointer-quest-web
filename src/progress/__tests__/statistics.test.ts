import { activity, courseStats, recentActivity, streaks, topicProgress } from '../statistics';
import type { Attempt, LessonProgress } from '../types';

/** 10 o'clock of a day of January, in the time zone of whoever runs the test. */
const january = (day: number, hour = 10) => new Date(2026, 0, day, hour);

/** A lesson with these attempts, as the application leaves it. */
const studied = (lessonId: number, ...history: Attempt[]): LessonProgress => {
  const passed = history.find(({ score }) => score === null || score >= 70);
  const scores = history.flatMap(({ score }) => (score === null ? [] : [score]));
  return {
    lessonId,
    completed: passed !== undefined,
    completedAt: passed?.at,
    score: scores.length > 0 ? Math.max(...scores) : null,
    timeSpent: history.reduce((sum, { timeSpent }) => sum + timeSpent, 0),
    attempts: history.length,
    exercises: [],
    history,
  };
};

const on = (day: number, score: number | null = 90, timeSpent = 60, hour = 10): Attempt => ({
  at: january(day, hour),
  score,
  timeSpent,
});

describe('streaks', () => {
  test.each([
    ['no days', [], { current: 0, longest: 0 }],
    ['only today', [15], { current: 1, longest: 1 }],
    ['yesterday, and today still to come', [14], { current: 1, longest: 1 }],
    ['the day before yesterday', [13], { current: 0, longest: 1 }],
    ['three days until today', [13, 14, 15], { current: 3, longest: 3 }],
    ['four days, a rest and two more', [8, 9, 10, 11, 14, 15], { current: 2, longest: 4 }],
    ['the same day twice', [15, 15], { current: 1, longest: 1 }],
  ])('with %s', (_what, days, expected) => {
    const lessons = days.map((day, i) => studied(i + 1, on(day)));
    expect(streaks(lessons, january(15))).toEqual(expected);
  });

  test('a day goes from midnight to midnight, not 24 hours', () => {
    const lessons = [studied(1, on(14, 90, 60, 23)), studied(2, on(15, 90, 60, 0))];
    expect(streaks(lessons, january(15, 23))).toEqual({ current: 2, longest: 2 });
  });

  test('a failed lesson and one that is repeated are days of study too', () => {
    const lessons = [studied(1, on(13), on(15, 40)), studied(2, on(14, 10))];
    expect(streaks(lessons, january(15)).current).toBe(3);
  });

  test('the change to summer time does not break it', () => {
    const lessons = [28, 29, 30].map((day) =>
      studied(day, { at: new Date(2026, 2, day, 10), score: 90, timeSpent: 60 }),
    );
    expect(streaks(lessons, new Date(2026, 2, 30, 10)).current).toBe(3);
  });
});

test('the numbers of the course', () => {
  const lessons = [
    studied(1, on(10, 40, 100), on(11, 80, 200)),
    studied(2, on(11, null, 300)),
    studied(3, on(12, 100, 400)),
    studied(4, on(12, 30, 500)),
  ];
  expect(courseStats(lessons, january(12))).toEqual({
    totalLessons: 120,
    completedLessons: 3,
    completionRate: 2.5,
    averageScore: 90,
    totalTimeSpent: 1500,
    currentStreak: 3,
    longestStreak: 3,
  });
  expect(courseStats([], january(12))).toEqual({
    totalLessons: 120,
    completedLessons: 0,
    completionRate: 0,
    averageScore: null,
    totalTimeSpent: 0,
    currentStreak: 0,
    longestStreak: 0,
  });
});

test('each lesson counts in the topic that has its number', () => {
  const edges = [1, 10, 11, 40, 41, 80, 81, 120].map((id) => studied(id, on(10, 80, 60)));
  const topics = topicProgress([...edges, studied(5, on(10, 20, 600))]);
  expect(topics.map(({ topic, completed }) => [topic, completed])).toEqual([
    ['basic', 2],
    ['smart', 2],
    ['advanced', 2],
    ['expert', 2],
  ]);
  expect(topics[0]).toEqual({
    topic: 'basic',
    range: '1-10',
    completed: 2,
    total: 10,
    percentage: 20,
    averageScore: 80,
    timeSpent: 720,
  });
});

describe('activity', () => {
  const lessons = [
    studied(1, on(8, 90, 100), on(15, 40, 50)),
    studied(2, on(9, 50, 100), on(14, 70, 200)),
    studied(3, on(14, null, 300)),
  ];

  test('each day has what was done on it, the most recent first', () => {
    expect(recentActivity(lessons, 7, january(15))).toEqual([
      { date: january(15, 0), attempts: 1, lessonsCompleted: 0, timeSpent: 50, averageScore: 40 },
      { date: january(14, 0), attempts: 2, lessonsCompleted: 2, timeSpent: 500, averageScore: 70 },
      { date: january(9, 0), attempts: 1, lessonsCompleted: 0, timeSpent: 100, averageScore: 50 },
    ]);
  });

  test('seven days are today and the six before', () => {
    const [day] = recentActivity([studied(1, on(9, 90, 60, 0))], 7, january(15, 23));
    expect(day.date).toEqual(january(9, 0));
    expect(recentActivity([studied(1, on(8, 90, 60, 23))], 7, january(15, 0))).toEqual([]);
  });

  test('midnight is only of the day that starts', () => {
    const days = recentActivity([studied(1, on(10, 90, 60, 0))], 7, january(15));
    expect(days.map(({ date }) => date)).toEqual([january(10, 0)]);
  });

  test('for a chart, the days without study are there too, in order', () => {
    const days = activity(lessons, 7, 1, january(15));
    expect(days.map(({ date }) => date.getDate())).toEqual([9, 10, 11, 12, 13, 14, 15]);
    expect(days.map(({ timeSpent }) => timeSpent)).toEqual([100, 0, 0, 0, 0, 500, 50]);
    expect(days.map(({ lessonsCompleted }) => lessonsCompleted)).toEqual([0, 0, 0, 0, 0, 2, 0]);
  });

  test('the days can go in weeks, and the last one ends today', () => {
    expect(activity(lessons, 2, 7, january(15))).toEqual([
      { date: january(2, 0), attempts: 1, lessonsCompleted: 1, timeSpent: 100, averageScore: 90 },
      {
        date: january(9, 0),
        attempts: 4,
        lessonsCompleted: 2,
        timeSpent: 650,
        averageScore: 160 / 3,
      },
    ]);
  });
});
