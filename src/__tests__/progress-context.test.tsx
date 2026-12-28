import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { StudentProgressProvider, useStudentProgress } from '../context/StudentProgressContext';
import { useProgressStats } from '../hooks/useStudentProgress';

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

test('an achievement is announced once', async () => {
  openPanel();
  await startAgain();
  await complete(7);
  expect(progress.unlockedAchievements.map(({ id }) => id)).toEqual(['first-lesson']);
});
