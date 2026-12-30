import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StudentProgressProvider, useStudentProgress } from '../context/StudentProgressContext';
import { useLessonProgress, useProgressStats, useStudySession } from '../hooks/useStudentProgress';
import { blockStorage, fillStorage, renderPage, study } from '../progress/testing';
import { StudentProgressManager, studentProgress } from '../utils/studentProgress';

let progress: ReturnType<typeof useStudentProgress>;

function Panel() {
  progress = useStudentProgress();
  const { stats } = useProgressStats();
  return (
    <p>
      {stats.completedLessons} completed, {progress.profile.lessonsCompleted} in the profile
    </p>
  );
}

const openPanel = () => render(<Panel />, { wrapper: StudentProgressProvider });

const complete = (lesson: number, score: number | null = 90) =>
  act(() => progress.recordLessonProgress(lesson, score, 60));

const dismiss = () => act(() => progress.dismissAchievementNotification());

const ids = (achievements: Array<{ id: string }>) => achievements.map(({ id }) => id);

beforeEach(async () => {
  localStorage.clear();
  // Most of the tests use the one of the application, which remembers what the others did
  await studentProgress.clearAllProgress();
});

test('a lesson completed without giving any data reaches the panels', async () => {
  openPanel();
  await complete(1);
  expect(screen.getByText('1 completed, 1 in the profile')).toBeInTheDocument();
});

test('every completed lesson reaches the panels', async () => {
  openPanel();
  for (const lesson of [1, 2, 3]) await complete(lesson);
  expect(screen.getByText('3 completed, 3 in the profile')).toBeInTheDocument();
});

test('changes in the profile and imported data reach the panels', async () => {
  openPanel();
  await complete(1);
  await act(() => progress.updateProfile({ name: 'Ada' }));
  expect(progress.profile.name).toBe('Ada');
  expect(ids(progress.achievements)).toContain('first-lesson');
  const copy = progress.exportProgress();

  await act(() => progress.clearAllProgress());
  expect(screen.getByText('0 completed, 0 in the profile')).toBeInTheDocument();
  expect(progress.profile.name).toBe('');
  expect(progress.achievements).toEqual([]);

  await act(() => progress.importProgress(copy));
  expect(screen.getByText('1 completed, 1 in the profile')).toBeInTheDocument();
  expect(progress.profile.name).toBe('Ada');
  expect(ids(progress.achievements)).toContain('first-lesson');
});

test('a study session is stored when it ends, and it is no longer open', async () => {
  const useSession = () => {
    progress = useStudentProgress();
    return useStudySession();
  };
  const { result } = renderHook(useSession, { wrapper: StudentProgressProvider });
  act(() => result.current.start());
  expect(result.current.isActive).toBe(true);
  await waitFor(() => expect(result.current.sessionDuration).toBeGreaterThan(0));
  await act(() => result.current.end());
  expect(result.current.isActive).toBe(false);
  expect(result.current.currentSession).toBeNull();
  expect(result.current.sessionDuration).toBe(0);
  expect(progress.exportProgress().sessions).toHaveLength(1);
  expect(progress.exportProgress().sessions[0].timeSpent).toBeGreaterThan(0);
});

test('each achievement is announced once, one after the other', async () => {
  openPanel();
  await complete(7, 100);
  expect(ids(progress.unlockedAchievements)).toEqual([
    'first-lesson',
    'perfect-score',
    'speed-demon',
  ]);
  const shown: Array<string | undefined> = [];
  while (progress.showAchievementNotification) {
    shown.push(progress.showAchievementNotification.id);
    dismiss();
  }
  expect(shown).toEqual(['first-lesson', 'perfect-score', 'speed-demon']);

  await complete(7, 100);
  expect(progress.showAchievementNotification).toBeNull();
  expect(progress.unlockedAchievements).toHaveLength(3);

  await act(() => progress.clearAllProgress());
  expect(progress.unlockedAchievements).toEqual([]);
});

test('nobody listens to the browser once the application is closed', async () => {
  const manager = new StudentProgressManager();
  const { unmount } = render(<Panel />, {
    wrapper: ({ children }) => (
      <StudentProgressProvider progress={manager}>{children}</StudentProgressProvider>
    ),
  });
  const say = () =>
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: null })));
  const before = manager.getVersion();
  say();
  expect(manager.getVersion()).toBeGreaterThan(before);

  unmount();
  const after = manager.getVersion();
  say();
  expect(manager.getVersion()).toBe(after);
});

describe('a lesson', () => {
  const { now } = Date;
  afterEach(() => {
    Date.now = now;
  });

  const open = () =>
    renderHook(({ lesson }) => useLessonProgress(lesson), {
      initialProps: { lesson: 1 },
      wrapper: StudentProgressProvider,
    });

  test('shows its own record and not the one of the previous lesson', async () => {
    const { result, rerender } = open();
    await act(() => result.current.completeLesson(80));
    expect(result.current).toMatchObject({ isCompleted: true, currentScore: 80 });
    rerender({ lesson: 2 });
    expect(result.current).toMatchObject({ progress: null, isCompleted: false, currentScore: 0 });
    rerender({ lesson: 1 });
    expect(result.current.progress?.score).toBe(80);
  });

  test('does not count the same time in two attempts', async () => {
    const { result } = open();
    Date.now = () => now() + 60_000;
    await act(() => result.current.completeLesson(80));
    await act(() => result.current.completeLesson(90));
    expect(result.current.progress).toMatchObject({ attempts: 2, score: 90 });
    expect(result.current.progress?.timeSpent).toBeGreaterThanOrEqual(60);
    expect(result.current.progress?.timeSpent).toBeLessThan(120);
  });

  test('leaves no timer running when it changes or closes', () => {
    const running = new Set<unknown>();
    const { setInterval: start, clearInterval: stop } = window;
    window.setInterval = ((...args: Parameters<typeof start>) => {
      const id = start(...args);
      running.add(id);
      return id;
    }) as typeof start;
    window.clearInterval = (id) => {
      running.delete(id);
      stop(id);
    };
    try {
      const { rerender, unmount } = open();
      expect(running.size).toBe(1);
      rerender({ lesson: 2 });
      expect(running.size).toBe(1);
      unmount();
      expect(running.size).toBe(0);
    } finally {
      window.setInterval = start;
      window.clearInterval = stop;
    }
  });
});

describe('when nothing can be saved', () => {
  test('with the storage forbidden, a notice says so once there is something to lose', async () => {
    const allow = blockStorage();
    try {
      renderPage(<Panel />, await study());
      expect(screen.queryByRole('alert')).toBeNull();
      await complete(1);
      expect(screen.getByRole('alert')).toHaveTextContent('Your progress is not being saved');
    } finally {
      allow();
    }
  });

  test('with no room, a notice says so over any page until it is closed or there is room', async () => {
    const manager = await study([8, 1, 90, 10]);
    renderPage(<Panel />, manager);
    expect(screen.queryByRole('alert')).toBeNull();

    const free = fillStorage();
    await complete(2);
    expect(screen.getByText('2 completed, 2 in the profile')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('There is no room to save your progress');

    await userEvent.click(screen.getByRole('button', { name: 'Close the notice' }));
    expect(screen.queryByRole('alert')).toBeNull();
    // Nothing else is lost by closing the one of an achievement
    dismiss();
    expect(screen.queryByRole('alert')).toBeNull();
    // The next thing that is not saved is another reason to say it
    await complete(3);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    free();
    await complete(4);
    expect(screen.queryByRole('alert')).toBeNull();
    const nextVisit = await study();
    expect(nextVisit.getAllProgress().map(({ lessonId }) => lessonId)).toEqual([1, 2, 3, 4]);
  });

  test('a closed notice comes back if there was room for a while and there is none again', async () => {
    renderPage(<Panel />, await study());
    const close = () => userEvent.click(screen.getByRole('button', { name: 'Close the notice' }));
    const free = fillStorage();
    await complete(1);
    await close();
    free();
    await complete(2);

    fillStorage();
    await complete(3);
    expect(screen.getByRole('alert')).toHaveTextContent('There is no room to save your progress');
  });
});
