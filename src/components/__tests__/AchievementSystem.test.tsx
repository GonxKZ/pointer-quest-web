import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider } from '../../context/AppContext';
import { ThemeProvider } from '../../context/ThemeContext';
import { ACHIEVEMENTS } from '../../progress/achievements';
import { renderPage, study } from '../../progress/testing';
import { AchievementGallery, AchievementNotification } from '../AchievementSystem';

const names = () =>
  screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent);
const item = (name: string) =>
  screen.getAllByRole('listitem').find((entry) => within(entry).queryByText(name))!;
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => localStorage.clear());

test('each one says whether it has been achieved and when', async () => {
  renderPage(<AchievementGallery />, await study([8, 1, 100, 10]));
  expect(screen.getByText('You have 2 of 15.')).toBeInTheDocument();
  expect(names()).toHaveLength(ACHIEVEMENTS.length);
  expect(item('First step')).toHaveTextContent('Achieved on Jan 8, 2026');
  expect(item('Perfectionist')).toHaveTextContent('Achieved on Jan 8, 2026');
  expect(item('5 lessons')).toHaveTextContent('Not yet');
});

test('nothing says that a locked one is completed', async () => {
  renderPage(<AchievementGallery />, await study());
  expect(screen.getByText('You have 0 of 15.')).toBeInTheDocument();
  screen
    .getAllByRole('listitem')
    .forEach((entry) => expect(entry).not.toHaveTextContent(/completed|achieved/i));
});

test('the ones of this visit are marked as new', async () => {
  const progress = await study([8, 1, 90, 10]);
  localStorage.setItem('kept', localStorage.getItem('pq-progress')!);
  const { unmount } = renderPage(<AchievementGallery />, progress);
  expect(item('First step')).toHaveTextContent('New');
  unmount();
  renderPage(<AchievementGallery />, await study());
  expect(item('First step')).not.toHaveTextContent('New');
});

test('the filters say which one is on and how many there are', async () => {
  renderPage(<AchievementGallery />, await study([8, 1, 100, 10]));
  expect(screen.getByRole('status')).toHaveTextContent('15 achievements');

  await press('Achieved');
  expect(screen.getByRole('button', { name: 'Achieved' })).toHaveAttribute('aria-pressed', 'true');
  expect(names()).toEqual(['First step', 'Perfectionist']);
  expect(screen.getByRole('status')).toHaveTextContent('2 achievements');

  await press('Scores');
  expect(names()).toEqual(['Perfectionist']);
  expect(screen.getByRole('status')).toHaveTextContent('1 achievement');

  await press('Streaks');
  expect(screen.queryAllByRole('listitem')).toEqual([]);
  expect(screen.getByRole('status')).toHaveTextContent('0 achievements');

  await press('Still to achieve');
  expect(names()).toEqual(['Steady', 'Week warrior', 'Full dedication']);
});

test('it is in Spanish too', async () => {
  renderPage(<AchievementGallery />, await study([8, 1, 90, 10]), 'es');
  expect(screen.getByRole('heading', { level: 1, name: 'Logros' })).toBeInTheDocument();
  expect(item('Primer paso')).toHaveTextContent('Conseguido el 8 ene 2026');
  expect(item('5 lecciones')).toHaveTextContent('Todavía no');
});

test('the notice of an achievement stays until somebody closes it', async () => {
  const [achievement] = (await study([8, 1, 90, 10])).getAchievements();
  let dismissed = 0;
  const notice = (shown: typeof achievement | null) => (
    <AchievementNotification achievement={shown} onDismiss={() => (dismissed += 1)} />
  );
  const { rerender } = render(notice(achievement), {
    wrapper: ({ children }) => (
      <AppProvider>
        <ThemeProvider>{children}</ThemeProvider>
      </AppProvider>
    ),
  });
  expect(screen.getByRole('status')).toHaveTextContent(/First step.*Complete your first lesson/);
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(dismissed).toBe(1);

  rerender(notice(null));
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
});
