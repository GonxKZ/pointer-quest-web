export type Language = 'en' | 'es';

/** A text of the interface, in the two languages that it has. */
export type Text = Record<Language, string>;

/** One time that somebody finished a lesson, passed or not. */
export interface Attempt {
  at: Date;
  /** Null when the lesson has no quiz. */
  score: number | null;
  /** Seconds. */
  timeSpent: number;
}

export interface ExerciseProgress {
  exerciseId: string;
  completed: boolean;
  score: number;
  attempts: number;
  timeSpent: number;
  solution?: string;
  hints: string[];
  completedAt?: Date;
}

export interface LessonProgress {
  lessonId: number;
  /** Once a lesson is passed it stays passed, whatever happens in later attempts. */
  completed: boolean;
  /** The best one, or null if no attempt had a score. */
  score: number | null;
  /** Seconds, in all the attempts together. */
  timeSpent: number;
  /** When it was passed for the first time. */
  completedAt?: Date;
  attempts: number;
  exercises: ExerciseProgress[];
  notes?: string;
  /** Each attempt, from the oldest. The first version did not keep them, so there may be fewer than `attempts`. */
  history: Attempt[];
}

export interface StudySession {
  startTime: Date;
  endTime?: Date;
  lessonIds: number[];
  totalScore: number;
  exercisesCompleted: number;
  /** Seconds. */
  timeSpent: number;
  notes?: string;
}

/** What is known of the student. Everything else is calculated from the lessons. */
export interface Profile {
  /** Empty while nobody writes one: the application does not ask for it. */
  name: string;
  email?: string;
  createdAt: Date;
}

/** Everything that is stored, and also what an exported file holds. */
export interface ProgressData {
  profile: Profile | null;
  progress: LessonProgress[];
  sessions: StudySession[];
}

export interface CourseStats {
  totalLessons: number;
  completedLessons: number;
  /** From 0 to 100, over the whole course. */
  completionRate: number;
  /** Of the completed lessons that have a score. Null if there are none. */
  averageScore: number | null;
  totalTimeSpent: number;
  currentStreak: number;
  longestStreak: number;
}

export interface TopicProgress {
  topic: TopicId;
  range: string;
  completed: number;
  total: number;
  percentage: number;
  averageScore: number | null;
  attempts: number;
  timeSpent: number;
}

export type TopicId = 'basic' | 'smart' | 'advanced' | 'expert';

/** What was done in some days, usually one. */
export interface Activity {
  /** The midnight when they start. */
  date: Date;
  /** Times that a lesson was finished, passed or not. */
  attempts: number;
  /** Lessons passed for the first time. */
  lessonsCompleted: number;
  timeSpent: number;
  /** Of the attempts that had a score. */
  averageScore: number | null;
}
