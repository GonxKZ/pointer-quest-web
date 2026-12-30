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
  /** How many changes would be lost by closing the page. */
  unsavedChanges: progress.getUnsavedChanges(),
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
  // How many changes were waiting when the notice was closed. It comes back when there are more
  const [closedWith, setClosedWith] = useState(0);

  const functions = useMemo(() => actions(progress), [progress]);
  const value = useMemo(
    () => ({
      ...functions,
      ...state(progress),
      version,
      closeStorageNotice: () => setClosedWith(progress.getUnsavedChanges()),
    }),
    [functions, progress, version],
  );
  // Stored in the meantime, so the next one that is not will be the first again
  if (value.unsavedChanges < closedWith) setClosedWith(value.unsavedChanges);

  return (
    <StudentProgressContext.Provider value={value}>
      {children}
      {value.storageProblem && value.unsavedChanges > closedWith && (
        <StorageNotice
          problem={value.storageProblem}
          onDownload={() => downloadProgress(value.exportProgress())}
          onClose={value.closeStorageNotice}
        />
      )}
    </StudentProgressContext.Provider>
  );
}
