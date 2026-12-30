import { useCallback, useEffect, useRef, useState } from 'react';
import { useStudentProgress } from '../context/StudentProgressContext';
import { TOTAL_LESSONS } from '../progress/course';
import { sum } from '../progress/statistics';
import type { ExerciseProgress } from '../utils/studentProgress';

export { useStudentProgress };

const secondsSince = (time: number) => Math.max(0, Math.floor((Date.now() - time) / 1000));

/**
 * Hook for lesson-specific progress management
 */
export function useLessonProgress(lessonId: number) {
  const { recordLessonProgress, getLessonProgress, currentSession } = useStudentProgress();
  const progress = getLessonProgress(lessonId);

  const [timeSpent, setTimeSpent] = useState(0);
  const startTime = useRef(Date.now());

  const resetLesson = useCallback(() => {
    startTime.current = Date.now();
    setTimeSpent(0);
  }, []);

  // Each lesson has its own time
  useEffect(() => {
    resetLesson();
    const interval = setInterval(() => setTimeSpent(secondsSince(startTime.current)), 1000);

    return () => clearInterval(interval);
  }, [lessonId, resetLesson]);

  const completeLesson = useCallback(
    async (score: number | null, exercises: ExerciseProgress[] = [], notes?: string) => {
      const seconds = secondsSince(startTime.current);
      // Another attempt starts here, and this time must not count in both
      resetLesson();
      await recordLessonProgress(lessonId, score, seconds, exercises, notes);
    },
    [lessonId, recordLessonProgress, resetLesson],
  );

  return {
    progress,
    isCompleted: progress?.completed ?? false,
    currentScore: progress?.score ?? 0,
    timeSpent,
    completeLesson,
    resetLesson,
    hasSession: !!currentSession,
  };
}

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  } else {
    return `${secs}s`;
  }
};

/**
 * Hook for study session management
 */
export function useStudySession() {
  const { currentSession, startSession, endSession, profile } = useStudentProgress();
  const [sessionDuration, setSessionDuration] = useState(0);

  useEffect(() => {
    if (!currentSession) {
      setSessionDuration(0);
      return undefined;
    }

    const count = () => setSessionDuration(secondsSince(currentSession.startTime.getTime()));
    count();
    const interval = setInterval(count, 1000);
    return () => clearInterval(interval);
  }, [currentSession]);

  const start = useCallback(() => {
    if (!currentSession) startSession();
  }, [currentSession, startSession]);

  const end = useCallback(
    async (notes?: string) => {
      await endSession(notes);
    },
    [endSession],
  );

  return {
    isActive: !!currentSession,
    currentSession,
    sessionDuration,
    formatDuration: (seconds: number = sessionDuration) => formatDuration(seconds),
    start,
    end,
    profile,
  };
}

/**
 * Hook for the achievements and the notice that announces them
 */
export function useAchievements() {
  const {
    achievements,
    unlockedAchievements,
    showAchievementNotification,
    dismissAchievementNotification,
  } = useStudentProgress();

  return {
    achievements,
    unlockedAchievements,
    showAchievementNotification,
    dismissAchievementNotification,
  };
}

/**
 * Hook for the statistics of the progress page
 */
export function useProgressStats() {
  const { getProgressStats, getTopicProgress, getActivity, getLessonProgress } =
    useStudentProgress();
  const lastWeek = getActivity(7);
  const lessons = Array.from({ length: TOTAL_LESSONS }, (_, i) => i + 1);

  return {
    stats: getProgressStats(),
    topicProgress: getTopicProgress(),
    /** The last seven days, today included, from the oldest. */
    lastWeek,
    completedThisWeek: sum(lastWeek.map(({ lessonsCompleted }) => lessonsCompleted)),
    /** The first one that is not completed, or null at the end of the course. */
    nextLesson: lessons.find((id) => !getLessonProgress(id)?.completed) ?? null,
  };
}
