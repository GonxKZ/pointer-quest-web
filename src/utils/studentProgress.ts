import { reachedAchievements, type Achievement } from '../progress/achievements';
import { PASS_SCORE } from '../progress/course';
import { activity, courseStats, recentActivity, topicProgress } from '../progress/statistics';
import * as storage from '../progress/storage';
import type {
  Activity,
  CourseStats,
  ExerciseProgress,
  LessonProgress,
  Profile,
  ProgressData,
  StudySession,
  TopicProgress,
} from '../progress/types';
import {
  exportFile,
  lesson as checkLesson,
  profile as checkProfile,
  readExport,
  session as checkSession,
  type ExportFile,
} from '../progress/validation';

export type { Achievement } from '../progress/achievements';
export type { Backup, StorageProblem } from '../progress/storage';
export type {
  Activity,
  Attempt,
  CourseStats,
  ExerciseProgress,
  LessonProgress,
  StudySession,
  TopicProgress,
} from '../progress/types';

export interface StudentProfile extends Profile {
  totalTimeSpent: number;
  lessonsCompleted: number;
  currentStreak: number;
  longestStreak: number;
  achievements: Achievement[];
}

type Change = (data: ProgressData) => ProgressData;

const nothing: ProgressData = { profile: null, progress: [], sessions: [] };

/** The two records of a lesson in one. Nothing that was achieved is lost for repeating it. */
const joinAttempts = (before: LessonProgress, after: LessonProgress): LessonProgress => {
  const isBest = after.score !== null && (before.score === null || after.score >= before.score);
  return {
    lessonId: before.lessonId,
    completed: before.completed || after.completed,
    score: isBest ? after.score : before.score,
    timeSpent: before.timeSpent + after.timeSpent,
    completedAt: before.completedAt ?? after.completedAt,
    attempts: before.attempts + after.attempts,
    // They explain the score, so they go with the best one
    exercises: isBest && after.exercises.length > 0 ? after.exercises : before.exercises,
    notes: after.notes ?? before.notes,
    history: [...before.history, ...after.history],
  };
};

/**
 * What the application knows about the student. Whoever shows it subscribes to the changes.
 *
 * Each change reads the storage again before writing, because another tab may have written in the
 * meantime. Nothing is written unless there is a change.
 */
export class StudentProgressManager {
  /** The last thing that was read from the storage. */
  private stored = nothing;
  /** What has been done since, until the browser lets it be written. */
  private changes: Change[] = [];
  /** Both together, which is what the pages show. */
  private data = nothing;
  private problem: storage.StorageProblem | null = null;
  /** The profile that is stored with the first change. Nobody has to fill anything in. */
  private newProfile: Profile;
  private session: StudySession | null = null;
  /** Reached during this visit. */
  private unlocked: Achievement[] = [];
  private notices: Achievement[] = [];
  private version = 0;
  private listeners = new Set<() => void>();

  constructor(private readonly now = () => new Date()) {
    this.newProfile = { name: '', createdAt: now() };
    this.sync();
  }

  /** Calls the function after each change. It listens to the browser only while somebody is subscribed. */
  subscribe = (listener: () => void): (() => void) => {
    if (this.listeners.size === 0) {
      window.addEventListener('storage', this.hearOtherTab);
      window.addEventListener('pagehide', this.closePage);
      // Nobody was listening until now, so something may have changed
      this.sync();
      this.version += 1;
    }
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size > 0) return;
      window.removeEventListener('storage', this.hearOtherTab);
      window.removeEventListener('pagehide', this.closePage);
    };
  };

  /** Another number after each change. */
  getVersion = (): number => this.version;

  /** Why what is done now is not being stored, or null if it is. */
  getProblem = (): storage.StorageProblem | null => this.problem;

  /** Whether closing the page would lose something. */
  hasUnsavedChanges = (): boolean => this.changes.length > 0;

  /** The pieces that could not be read, as they were written. */
  getDamaged = (): string[] => {
    try {
      return storage.damagedPieces();
    } catch {
      return [];
    }
  };

  getProfile = (): StudentProfile => {
    const { completedLessons, totalTimeSpent, currentStreak, longestStreak } =
      this.getProgressStats();
    return {
      ...(this.data.profile ?? this.newProfile),
      totalTimeSpent,
      lessonsCompleted: completedLessons,
      currentStreak,
      longestStreak,
      achievements: this.getAchievements(),
    };
  };

  /** Only fills it in the first time. To change it there is `updateProfile`. */
  initializeProfile = async (name: string, email?: string): Promise<StudentProfile> => {
    if (!this.getProfile().name) await this.updateProfile({ name, email });
    return this.getProfile();
  };

  updateProfile = async (updates: Partial<Pick<Profile, 'name' | 'email'>>): Promise<void> => {
    const update = (before: Profile | null) => checkProfile({ ...before, ...updates }, 'profile');
    update(this.newProfile);
    this.change((data) => ({ ...data, profile: update(data.profile) }));
  };

  getCurrentSession = (): StudySession | null => this.session;

  startSession = (): StudySession => {
    this.session = {
      startTime: this.now(),
      lessonIds: [],
      totalScore: 0,
      exercisesCompleted: 0,
      timeSpent: 0,
    };
    this.tell();
    return this.session;
  };

  endSession = async (notes?: string): Promise<StudySession | null> => {
    if (!this.session) return null;
    const endTime = this.now();
    const milliseconds = endTime.getTime() - this.session.startTime.getTime();
    const timeSpent = Math.max(0, Math.round(milliseconds / 1000));
    const ended = checkSession({ ...this.session, endTime, timeSpent, notes }, 'session');
    this.session = null;
    this.change((data) => ({ ...data, sessions: [...data.sessions, ended] }));
    return ended;
  };

  /** `score` is null when the lesson has no quiz: then finishing it is completing it. */
  recordLessonProgress = async (
    lessonId: number,
    score: number | null,
    timeSpent: number,
    exercises: ExerciseProgress[] = [],
    notes?: string,
  ): Promise<void> => {
    const at = this.now();
    // The clock of the computer can go back in the middle of a lesson
    const seconds = Math.max(0, Math.round(timeSpent));
    const isPassed = score === null || score >= PASS_SCORE;
    // The same check that will read it. What does not pass would be lost in the next visit
    const attempt = checkLesson(
      {
        lessonId,
        completed: isPassed,
        score,
        timeSpent: seconds,
        completedAt: isPassed ? at : undefined,
        attempts: 1,
        exercises,
        notes,
        history: [{ at, score, timeSpent: seconds }],
      },
      'lesson',
    );

    if (this.session)
      this.session = {
        ...this.session,
        lessonIds: [...new Set([...this.session.lessonIds, lessonId])],
        totalScore: this.session.totalScore + (score ?? 0),
        exercisesCompleted:
          this.session.exercisesCompleted + exercises.filter(({ completed }) => completed).length,
      };

    this.change((data) => {
      const before = data.progress.find((entry) => entry.lessonId === lessonId);
      const progress = before
        ? data.progress.map((entry) => (entry === before ? joinAttempts(before, attempt) : entry))
        : [...data.progress, attempt];
      return { ...data, progress };
    });
  };

  getLessonProgress = (lessonId: number): LessonProgress | null =>
    this.data.progress.find((entry) => entry.lessonId === lessonId) ?? null;

  getAllProgress = (): LessonProgress[] => [...this.data.progress];

  getProgressStats = (): CourseStats => courseStats(this.data.progress, this.now());

  getTopicProgress = (): TopicProgress[] => topicProgress(this.data.progress);

  /** The days when something was done, from the most recent. */
  getRecentActivity = (days = 7): Activity[] =>
    recentActivity(this.data.progress, days, this.now());

  /** What was done in each of the last periods of so many days, the ones with nothing included. */
  getActivity = (periods: number, days = 1): Activity[] =>
    activity(this.data.progress, periods, days, this.now());

  getAchievements = (): Achievement[] => reachedAchievements(this.data.progress);

  getUnlockedAchievements = (): Achievement[] => this.unlocked;

  /** The one to show now. The next one waits until it is dismissed. */
  getAchievementNotice = (): Achievement | null => this.notices[0] ?? null;

  dismissAchievementNotice = (): void => {
    this.notices = this.notices.slice(1);
    this.tell();
  };

  exportProgress = (): ExportFile => exportFile(this.data, this.now());

  /** Takes the place of everything. If the file is not valid or does not fit, it throws and nothing changes. */
  importProgress = async (file: unknown): Promise<void> => this.replace(readExport(file));

  createBackup = (): string => {
    const key = storage.createBackup(this.exportProgress());
    this.tell();
    return key;
  };

  listBackups = (): storage.Backup[] => {
    try {
      return storage.listBackups();
    } catch {
      return [];
    }
  };

  restoreBackup = async (key: string): Promise<void> => this.replace(storage.readBackup(key));

  deleteBackup = (key: string): void => {
    storage.deleteBackup(key);
    // There may be room now for what did not fit
    this.sync();
    this.tell();
  };

  /** Deletes the progress, the profile, the backups and the pieces that could not be read. */
  clearAllProgress = async (): Promise<void> => {
    this.forget();
    try {
      storage.clear();
    } finally {
      this.sync();
      this.tell();
    }
  };

  private change(change: Change): void {
    this.sync();
    const before = this.getAchievements().map(({ id }) => id);
    const { newProfile } = this;
    this.changes.push((data) => change({ ...data, profile: data.profile ?? newProfile }));
    this.sync();
    const reached = this.getAchievements().filter(({ id }) => !before.includes(id));
    this.unlocked = [...this.unlocked, ...reached];
    this.notices = [...this.notices, ...reached];
    this.tell();
  }

  /** Reads the storage, adds what has been done since and tries to leave it written. */
  private sync(): void {
    const apply = () => this.changes.reduce((data, change) => change(data), this.stored);
    try {
      this.stored = storage.load().data;
      this.data = apply();
      if (this.changes.length > 0) storage.save(this.data);
      this.stored = this.data;
      this.changes = [];
      this.problem = null;
    } catch (error) {
      if (!(error instanceof storage.StorageError)) throw error;
      this.problem = error.problem;
      this.data = apply();
    }
  }

  private replace(data: ProgressData): void {
    try {
      storage.save(data);
    } catch (error) {
      // With the storage forbidden nothing can be lost, and it is useful until the page is closed
      const isBlocked = error instanceof storage.StorageError && error.problem === 'blocked';
      if (!isBlocked) throw error;
    }
    this.stored = data;
    this.changes = [];
    this.unlocked = [];
    this.notices = [];
    this.sync();
    this.tell();
  }

  private forget(): void {
    this.stored = nothing;
    this.changes = [];
    this.session = null;
    this.unlocked = [];
    this.notices = [];
    this.newProfile = { name: '', createdAt: this.now() };
  }

  private hearOtherTab = ({ key, newValue }: StorageEvent): void => {
    // Without a key, somebody has emptied the whole storage
    if (key !== null && !storage.isProgressKey(key)) return;
    // Deleted in another tab: nothing of this one can bring it back
    if (key === null || (storage.isMainKey(key) && newValue === null)) this.forget();
    this.sync();
    this.tell();
  };

  private closePage = (): void => {
    void this.endSession();
  };

  private tell(): void {
    this.version += 1;
    this.listeners.forEach((listener) => listener());
  }
}

export const studentProgress = new StudentProgressManager();
