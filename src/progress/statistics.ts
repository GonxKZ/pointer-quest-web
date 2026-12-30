// Every number that the pages show about the student. All of them come from the lessons, so none can
// go out of step with what is stored.
import { TOPICS, TOTAL_LESSONS } from './course';
import type { Activity, Attempt, CourseStats, LessonProgress, TopicProgress } from './types';

/** The midnight when the day starts, in the time zone of the browser. */
export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** Not 24 hours for each day: the ones when the clock changes have 23 or 25. */
export const addDays = (date: Date, days: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const isSame = (one: Date, other: Date) => one.getTime() === other.getTime();

export const sum = (numbers: number[]): number =>
  numbers.reduce((result, number) => result + number, 0);

/** The average of the scores that there are, or null if there are none. */
const average = (scores: Array<number | null>): number | null => {
  const known = scores.filter((score): score is number => score !== null);
  return known.length > 0 ? sum(known) / known.length : null;
};

/** The attempts of all the lessons, from the oldest. */
export const allAttempts = (lessons: LessonProgress[]): Array<Attempt & { lessonId: number }> =>
  lessons
    .flatMap(({ lessonId, history }) => history.map((attempt) => ({ ...attempt, lessonId })))
    .sort((one, other) => one.at.getTime() - other.at.getTime());

/** For each day of study, how many there are in a row up to it. */
export function daysInARow(lessons: LessonProgress[]): Array<{ day: Date; row: number }> {
  const result: Array<{ day: Date; row: number }> = [];
  for (const { at } of allAttempts(lessons)) {
    const day = startOfDay(at);
    const last = result[result.length - 1];
    if (last && isSame(last.day, day)) continue;
    result.push({ day, row: last && isSame(addDays(last.day, 1), day) ? last.row + 1 : 1 });
  }
  return result;
}

export function streaks(lessons: LessonProgress[], today: Date) {
  const days = daysInARow(lessons);
  const last = days[days.length - 1];
  // Today may still have its lesson, so the streak lasts until tomorrow
  const goesOn = last !== undefined && last.day >= addDays(today, -1);
  return {
    current: goesOn ? last.row : 0,
    longest: Math.max(0, ...days.map(({ row }) => row)),
  };
}

export function courseStats(lessons: LessonProgress[], today: Date): CourseStats {
  const completed = lessons.filter((lesson) => lesson.completed);
  const { current, longest } = streaks(lessons, today);
  return {
    totalLessons: TOTAL_LESSONS,
    completedLessons: completed.length,
    completionRate: (completed.length / TOTAL_LESSONS) * 100,
    averageScore: average(completed.map(({ score }) => score)),
    totalTimeSpent: sum(lessons.map(({ timeSpent }) => timeSpent)),
    currentStreak: current,
    longestStreak: longest,
  };
}

export const topicProgress = (lessons: LessonProgress[]): TopicProgress[] =>
  TOPICS.map(({ id, first, last }) => {
    const inTopic = lessons.filter(({ lessonId }) => lessonId >= first && lessonId <= last);
    const completed = inTopic.filter((lesson) => lesson.completed);
    const total = last - first + 1;
    return {
      topic: id,
      range: `${first}-${last}`,
      completed: completed.length,
      total,
      percentage: (completed.length / total) * 100,
      averageScore: average(completed.map(({ score }) => score)),
      attempts: sum(inTopic.map(({ attempts }) => attempts)),
      timeSpent: sum(inTopic.map(({ timeSpent }) => timeSpent)),
    };
  });

/** What was done in each of the last periods of so many days, from the oldest. The last one ends today. */
export function activity(
  lessons: LessonProgress[],
  periods: number,
  days: number,
  today: Date,
): Activity[] {
  const attempts = allAttempts(lessons);
  return Array.from({ length: periods }, (_, i) => {
    const date = addDays(today, (i - periods) * days + 1);
    const end = addDays(date, days);
    const isThen = (at?: Date) => at !== undefined && at >= date && at < end;
    const then = attempts.filter(({ at }) => isThen(at));
    return {
      date,
      attempts: then.length,
      lessonsCompleted: lessons.filter(({ completedAt }) => isThen(completedAt)).length,
      timeSpent: sum(then.map(({ timeSpent }) => timeSpent)),
      averageScore: average(then.map(({ score }) => score)),
    };
  });
}

/** Only the days when something was done, from the most recent. */
export const recentActivity = (lessons: LessonProgress[], days: number, today: Date): Activity[] =>
  activity(lessons, days, 1, today)
    .filter(({ attempts }) => attempts > 0)
    .reverse();
