// An effect that feeds itself never lets the test end, so here it fails after 200 renders
import { useEffect } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { AppProvider, useApp } from '../context/AppContext';
import { StudentProgressProvider } from '../context/StudentProgressContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { useLessonProgress, useProgressStats } from '../hooks/useStudentProgress';

let renders = 0;
const { now } = Date;

function countRender() {
  renders += 1;
  if (renders > 200) throw new Error('more than 200 renders');
}

beforeEach(() => {
  renders = 0;
  localStorage.clear();
});

afterEach(() => {
  Date.now = now;
});

test('the theme settles when a previous visit left preferences', () => {
  localStorage.setItem('pq-theme-preferences', JSON.stringify({ respectSystemPreferences: true }));
  const useCounted = () => {
    countRender();
    return useTheme();
  };
  renderHook(useCounted, { wrapper: ThemeProvider });
  expect(renders).toBeLessThan(10);
});

test('the progress statistics settle', () => {
  const useCounted = () => {
    countRender();
    return useProgressStats();
  };
  renderHook(useCounted, { wrapper: StudentProgressProvider });
  expect(renders).toBeLessThan(10);
});

test('the lesson timer settles, its seconds reach the record and it starts again in the next lesson', async () => {
  const useCounted = ({ lesson }: { lesson: number }) => {
    countRender();
    return useLessonProgress(lesson);
  };
  const { result, rerender } = renderHook(useCounted, {
    initialProps: { lesson: 1 },
    wrapper: StudentProgressProvider,
  });
  expect(renders).toBeLessThan(10);

  // An hour goes by
  Date.now = () => now() + 3_600_000;
  await waitFor(() => expect(result.current.timeSpent).toBeGreaterThanOrEqual(3_600));
  await act(() => result.current.completeLesson(90));
  expect(result.current.progress?.timeSpent).toBeGreaterThanOrEqual(3_600);

  rerender({ lesson: 2 });
  expect(result.current.timeSpent).toBe(0);
  await waitFor(() => expect(result.current.timeSpent).toBeGreaterThan(0));
  expect(result.current.timeSpent).toBeLessThan(3_600);
});

test('a lesson can record its progress from an effect', () => {
  // Lessons 11 to 22 do this
  const useLesson = () => {
    countRender();
    const { updateProgress } = useApp();
    useEffect(() => updateProgress(14, { completed: false }), [updateProgress]);
  };
  renderHook(useLesson, { wrapper: AppProvider });
  expect(renders).toBeLessThan(10);
});
