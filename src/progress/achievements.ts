// The only list of achievements. Each one says when it was reached, and that comes from the lessons:
// nothing about them is stored, so none can be lost, given twice or be impossible to get.
import { PASS_SCORE, TOPICS, TOTAL_LESSONS } from './course';
import { allAttempts, daysInARow, startOfDay } from './statistics';
import type { LessonProgress, Text } from './types';

export type AchievementType = 'completion' | 'perfect' | 'streak' | 'speed' | 'exploration';

interface AchievementDefinition {
  id: string;
  icon: string;
  type: AchievementType;
  name: Text;
  description: Text;
  reachedAt: (lessons: LessonProgress[]) => Date | undefined;
}

export interface Achievement extends Omit<AchievementDefinition, 'reachedAt'> {
  unlockedAt: Date;
}

/** When each lesson was passed, from the first. */
const passes = (lessons: LessonProgress[]): Date[] =>
  lessons
    .flatMap(({ completedAt }) => (completedAt ? [completedAt] : []))
    .sort((one, other) => one.getTime() - other.getTime());

const lessonNumber = (count: number) => (lessons: LessonProgress[]) => passes(lessons)[count - 1];

/** The first attempt of the day that completes the row. */
const daysOfStudy = (count: number) => (lessons: LessonProgress[]) => {
  const reached = daysInARow(lessons).find(({ row }) => row === count);
  return reached && allAttempts(lessons).find(({ at }) => at >= reached.day)?.at;
};

const fiveInARowWith100 = (lessons: LessonProgress[]) => {
  const row = new Set<number>();
  for (const { lessonId, score, at } of allAttempts(lessons)) {
    if (score === null) continue;
    if (score < 100) row.clear();
    else if (row.add(lessonId).size === 5) return at;
  }
  return undefined;
};

const twoHoursInADay = (lessons: LessonProgress[]) => {
  let day = 0;
  let time = 0;
  for (const { at, timeSpent } of allAttempts(lessons)) {
    const thisDay = startOfDay(at).getTime();
    time = thisDay === day ? time + timeSpent : timeSpent;
    day = thisDay;
    if (time >= 2 * 60 * 60) return at;
  }
  return undefined;
};

const everyTopic = (lessons: LessonProgress[]) => {
  const firsts = TOPICS.map(
    ({ first, last }) =>
      passes(lessons.filter(({ lessonId }) => lessonId >= first && lessonId <= last))[0],
  );
  // An undefined date sorts last, so it is the one that comes out while a topic is missing
  return firsts.sort((one, other) => one.getTime() - other.getTime())[TOPICS.length - 1];
};

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-lesson',
    icon: '🎯',
    type: 'completion',
    name: { en: 'First step', es: 'Primer paso' },
    description: { en: 'Complete your first lesson.', es: 'Termina tu primera lección.' },
    reachedAt: lessonNumber(1),
  },
  ...[
    { count: 5, icon: '🏅' },
    { count: 10, icon: '🥉' },
    { count: 25, icon: '🥈' },
    { count: 50, icon: '🥇' },
    { count: 100, icon: '🏆' },
  ].map(({ count, icon }): AchievementDefinition => ({
    id: `milestone-${count}`,
    icon,
    type: 'completion',
    name: { en: `${count} lessons`, es: `${count} lecciones` },
    description: { en: `Complete ${count} lessons.`, es: `Termina ${count} lecciones.` },
    reachedAt: lessonNumber(count),
  })),
  {
    id: 'completionist',
    icon: '🏁',
    type: 'completion',
    name: { en: 'Completionist', es: 'Completista' },
    description: {
      en: `Complete all ${TOTAL_LESSONS} lessons.`,
      es: `Termina las ${TOTAL_LESSONS} lecciones.`,
    },
    reachedAt: lessonNumber(TOTAL_LESSONS),
  },
  {
    id: 'perfect-score',
    icon: '⭐',
    type: 'perfect',
    name: { en: 'Perfectionist', es: 'Perfeccionista' },
    description: { en: 'Score 100 in a quiz.', es: 'Saca un 100 en un cuestionario.' },
    reachedAt: (lessons) => allAttempts(lessons).find(({ score }) => score === 100)?.at,
  },
  {
    id: 'perfect-streak-5',
    icon: '🌟',
    type: 'perfect',
    name: { en: 'Perfect run', es: 'Racha perfecta' },
    description: {
      en: 'Score 100 in the quizzes of five lessons, with no lower score in between.',
      es: 'Saca un 100 en los cuestionarios de cinco lecciones, sin ninguna nota menor entre medias.',
    },
    reachedAt: fiveInARowWith100,
  },
  {
    id: 'streak-3',
    icon: '🔥',
    type: 'streak',
    name: { en: 'Steady', es: 'Constancia' },
    description: { en: 'Study three days in a row.', es: 'Estudia tres días seguidos.' },
    reachedAt: daysOfStudy(3),
  },
  {
    id: 'week-streak',
    icon: '💪',
    type: 'streak',
    name: { en: 'Week warrior', es: 'Guerrero de la semana' },
    description: { en: 'Study seven days in a row.', es: 'Estudia siete días seguidos.' },
    reachedAt: daysOfStudy(7),
  },
  {
    id: 'month-streak',
    icon: '👑',
    type: 'streak',
    name: { en: 'Full dedication', es: 'Dedicación total' },
    description: { en: 'Study thirty days in a row.', es: 'Estudia treinta días seguidos.' },
    reachedAt: daysOfStudy(30),
  },
  {
    id: 'speed-demon',
    icon: '⚡',
    type: 'speed',
    name: { en: 'Sprinter', es: 'Velocista' },
    description: {
      en: 'Pass the quiz of a lesson in less than five minutes.',
      es: 'Aprueba el cuestionario de una lección en menos de cinco minutos.',
    },
    reachedAt: (lessons) =>
      allAttempts(lessons).find(
        ({ score, timeSpent }) =>
          score !== null && score >= PASS_SCORE && timeSpent > 0 && timeSpent < 5 * 60,
      )?.at,
  },
  {
    id: 'marathon',
    icon: '🏃',
    type: 'speed',
    name: { en: 'Marathon runner', es: 'Maratonista' },
    description: {
      en: 'Spend two hours in lessons on the same day.',
      es: 'Pasa dos horas en lecciones el mismo día.',
    },
    reachedAt: twoHoursInADay,
  },
  {
    id: 'explorer',
    icon: '🧭',
    type: 'exploration',
    name: { en: 'Explorer', es: 'Explorador' },
    description: {
      en: 'Complete a lesson of each topic.',
      es: 'Termina una lección de cada tema.',
    },
    reachedAt: everyTopic,
  },
];

/** The ones that these lessons give, from the first that was reached. */
export const reachedAchievements = (lessons: LessonProgress[]): Achievement[] =>
  ACHIEVEMENTS.flatMap(({ reachedAt, ...achievement }) => {
    const unlockedAt = reachedAt(lessons);
    return unlockedAt ? [{ ...achievement, unlockedAt }] : [];
  }).sort((one, other) => one.unlockedAt.getTime() - other.unlockedAt.getTime());
