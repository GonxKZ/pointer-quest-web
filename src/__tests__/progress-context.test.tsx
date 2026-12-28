import React from 'react';
import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import { StudentProgressProvider, useStudentProgress } from '../context/StudentProgressContext';
import { useProgressStats, useStudySession } from '../hooks/useStudentProgress';

let progress: ReturnType<typeof useStudentProgress>;

function Panel() {
  progress = useStudentProgress();
  const { stats } = useProgressStats();
  return (
    <p>
      {stats.completedLessons} completed, {progress.profile?.lessonsCompleted ?? 'none'} in the profile
    </p>
  );
}

const openPanel = () => render(<Panel />, { wrapper: StudentProgressProvider });

const complete = (lesson: number) => act(() => progress.recordLessonProgress(lesson, 90, 60));

const startAgain = () =>
  act(async () => {
    await progress.initializeProfile('Ada');
    await progress.clearAllProgress();
  });

// This one goes first because the profile lasts until the page is closed
test('a lesson completed before there is a profile reaches the panels', async () => {
  openPanel();
  await complete(1);
  expect(screen.getByText('1 completed, none in the profile')).toBeInTheDocument();
});

test('every completed lesson reaches the panels', async () => {
  openPanel();
  await startAgain();
  for (const lesson of [1, 2, 3]) await complete(lesson);
  expect(screen.getByText('3 completed, 3 in the profile')).toBeInTheDocument();
});

test('changes in the profile and imported data reach the panels', async () => {
  openPanel();
  await startAgain();
  await complete(1);
  const { profile, ...rest } = progress.exportProgress();
  const copy = { ...rest, profile: { ...profile!, lessonsCompleted: 5 } };
  await act(() => progress.updateProfile({ lessonsCompleted: 4 }));
  expect(screen.getByText('1 completed, 4 in the profile')).toBeInTheDocument();

  await act(() => progress.clearAllProgress());
  expect(screen.getByText('0 completed, 0 in the profile')).toBeInTheDocument();
  await act(() => progress.importProgress(copy));
  expect(screen.getByText('1 completed, 5 in the profile')).toBeInTheDocument();
});

test('the time of a study session reaches the profile when it ends', async () => {
  const useSession = () => {
    progress = useStudentProgress();
    return useStudySession();
  };
  const { result } = renderHook(useSession, { wrapper: StudentProgressProvider });
  await startAgain();
  act(() => result.current.start());
  await waitFor(() => expect(result.current.sessionDuration).toBeGreaterThan(0));
  await act(() => result.current.end());
  expect(result.current.sessionDuration).toBe(0);
  expect(result.current.profile?.totalTimeSpent).toBeGreaterThan(0);
});

test('an achievement is announced once', async () => {
  openPanel();
  await startAgain();
  await complete(7);
  expect(progress.unlockedAchievements.map(({ id }) => id)).toEqual(['first-lesson']);
});
