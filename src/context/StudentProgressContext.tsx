import {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import StorageNotice from '../progress/StorageNotice';
import { downloadProgress } from '../progress/files';
import { StudentProgressManager, studentProgress } from '../utils/studentProgress';

export { studentProgress } from '../utils/studentProgress';
export type {
  Achievement,
  ExerciseProgress,
  LessonProgress,
  StudentProfile,
  StudySession,
} from '../utils/studentProgress';

/** The functions are always the same ones, so an effect can depend on them. */
const actions = (progress: StudentProgressManager) => ({
  // Profile
  initializeProfile: progress.initializeProfile,
  updateProfile: progress.updateProfile,

  // Study session
  startSession: progress.startSession,
  endSession: progress.endSession,

  // Lessons
  recordLessonProgress: progress.recordLessonProgress,
  getLessonProgress: progress.getLessonProgress,
  getAllProgress: progress.getAllProgress,

  // What comes out of the lessons
  getProgressStats: progress.getProgressStats,
  getTopicProgress: progress.getTopicProgress,
  getRecentActivity: progress.getRecentActivity,
  getActivity: progress.getActivity,

  // Files and backups
  exportProgress: progress.exportProgress,
  importProgress: progress.importProgress,
  createBackup: progress.createBackup,
  listBackups: progress.listBackups,
  restoreBackup: progress.restoreBackup,
  deleteBackup: progress.deleteBackup,
  clearAllProgress: progress.clearAllProgress,
  getDamaged: progress.getDamaged,

  dismissAchievementNotification: progress.dismissAchievementNotice,
});

const state = (progress: StudentProgressManager) => ({
  profile: progress.getProfile(),
  currentSession: progress.getCurrentSession(),
  achievements: progress.getAchievements(),
  /** Only the ones of this visit. */
  unlockedAchievements: progress.getUnlockedAchievements(),
  showAchievementNotification: progress.getAchievementNotice(),
  /** Why what is done now is not being stored, or null if it is. */
  storageProblem: progress.getProblem(),
  /** Whether closing the page would lose something. */
  hasUnsavedChanges: progress.hasUnsavedChanges(),
});

type StudentProgressContextType = ReturnType<typeof actions> &
  ReturnType<typeof state> & {
    /** Another number after each change. What the functions return does not change without it. */
    version: number;
    /** For the page that already explains the problem, so that it is not said twice. */
    closeStorageNotice: () => void;
  };

const StudentProgressContext = createContext<StudentProgressContextType | undefined>(undefined);

export function useStudentProgress() {
  const context = useContext(StudentProgressContext);
  if (!context) {
    throw new Error('useStudentProgress must be used within a StudentProgressProvider');
  }
  return context;
}

interface StudentProgressProviderProps {
  children: ReactNode;
  progress?: StudentProgressManager;
}

export function StudentProgressProvider({
  children,
  progress = studentProgress,
}: StudentProgressProviderProps) {
  const version = useSyncExternalStore(progress.subscribe, progress.getVersion);
  // Once closed, the notice comes back with the next change that cannot be stored
  const [closedAt, setClosedAt] = useState(-1);

  const functions = useMemo(() => actions(progress), [progress]);
  const value = useMemo(
    () => ({
      ...functions,
      ...state(progress),
      version,
      closeStorageNotice: () => setClosedAt(version),
    }),
    [functions, progress, version],
  );

  return (
    <StudentProgressContext.Provider value={value}>
      {children}
      {value.storageProblem && value.hasUnsavedChanges && closedAt < version && (
        <StorageNotice
          problem={value.storageProblem}
          onDownload={() => downloadProgress(value.exportProgress())}
          onClose={value.closeStorageNotice}
        />
      )}
    </StudentProgressContext.Provider>
  );
}
