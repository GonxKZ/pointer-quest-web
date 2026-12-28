// An effect that feeds itself never lets the test end, so here it fails after 200 renders
import { useEffect } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { AppProvider, useApp } from '../context/AppContext';
import { StudentProgressProvider } from '../context/StudentProgressContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { useLessonProgress, useProgressStats } from '../hooks/useStudentProgress';

let renders = 0;

function countRender() {
  renders += 1;
  if (renders > 200) throw new Error('more than 200 renders');
}

beforeEach(() => {
  renders = 0;
  localStorage.clear();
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

test('the lesson timer settles, counts the seconds and starts again in the next lesson', async () => {
  const useCounted = ({ lesson }: { lesson: number }) => {
    countRender();
    return useLessonProgress(lesson);
  };
  const { result, rerender } = renderHook(useCounted, {
    initialProps: { lesson: 1 },
    wrapper: StudentProgressProvider,
  });
  expect(renders).toBeLessThan(10);

  await waitFor(() => expect(result.current.timeSpent).toBeGreaterThan(0), { timeout: 10_000 });
  rerender({ lesson: 2 });
  expect(result.current.timeSpent).toBe(0);
}, 20_000);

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
