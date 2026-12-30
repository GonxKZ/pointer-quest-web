import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderPage, rowsOf, study } from '../../progress/testing';
import type { StudentProgressManager } from '../../utils/studentProgress';
import AnalyticsPage from '../AnalyticsPage';

const someWeeks = () =>
  study([2, 5, 80, 30], [9, 1, 90, 10], [13, 40, 50, 20], [14, 40, 80, 40], [14, 2, null, 5]);

const inTable = () => rowsOf(screen.getByRole('table', { name: 'The same numbers in a table' }));

/** How high each mark is, out of 100. Each version of jsdom keeps a different number of decimals. */
const heights = (chart: string) =>
  within(screen.getByRole('img', { name: new RegExp(`^${chart}`) }))
    .getAllByTestId('value')
    .map(({ style }) => Number(parseFloat(style.height || style.bottom).toFixed(1)));

beforeEach(() => localStorage.clear());

test('without any lesson it says so and draws nothing', async () => {
  renderPage(<AnalyticsPage />, await study());
  expect(screen.getByText(/nothing to show yet/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Go to the lessons' })).toHaveAttribute(
    'href',
    '/lessons',
  );
  expect(screen.queryByRole('img')).toBeNull();
  expect(screen.queryByRole('table')).toBeNull();
});

test('each number is the one that comes from the lessons', async () => {
  renderPage(<AnalyticsPage />, await someWeeks());
  expect(inTable()).toEqual([
    ['Jan 9, 2026', '1', '10 min', '90'],
    ['Jan 10, 2026', '0', '0 s', '—'],
    ['Jan 11, 2026', '0', '0 s', '—'],
    ['Jan 12, 2026', '0', '0 s', '—'],
    ['Jan 13, 2026', '0', '20 min', '50'],
    ['Jan 14, 2026', '2', '45 min', '80'],
    ['Jan 15, 2026', '0', '0 s', '—'],
  ]);
  expect(rowsOf(screen.getByRole('table', { name: 'By topic, since you started' }))).toEqual([
    ['Basic pointers', '3 of 10', '85', '45 min'],
    ['Smart pointers', '1 of 30', '80', '1 h 0 min'],
    ['Advanced', '0 of 40', '—', '0 s'],
    ['Expert', '0 of 40', '—', '0 s'],
  ]);
});

test('each chart draws its numbers to scale', async () => {
  renderPage(<AnalyticsPage />, await someWeeks());
  // Of 2 lessons, of 45 minutes and of 100 points
  expect(heights('Lessons completed')).toEqual([50, 100]);
  expect(heights('Time')).toEqual([22.2, 44.4, 100]);
  expect(heights('Average score')).toEqual([90, 50, 80]);
});

test('the chosen period changes the charts and the table', async () => {
  renderPage(<AnalyticsPage />, await someWeeks());
  expect(screen.getByRole('button', { name: '7 days' })).toHaveAttribute('aria-pressed', 'true');

  await userEvent.click(screen.getByRole('button', { name: '30 days' }));
  expect(inTable()).toHaveLength(30);
  expect(inTable()[16]).toEqual(['Jan 2, 2026', '1', '30 min', '80']);

  await userEvent.click(screen.getByRole('button', { name: '13 weeks' }));
  expect(inTable()).toHaveLength(13);
  expect(inTable().slice(-2)).toEqual([
    ['Jan 2, 2026', '1', '30 min', '80'],
    // The average of 90, 50 and 80, and not of the average of each day
    ['Jan 9, 2026', '3', '1 h 15 min', '73.3'],
  ]);
});

test('a period in which nothing was done says so', async () => {
  renderPage(<AnalyticsPage />, await study([2, 5, 80, 30]));
  expect(screen.getByText('You did not finish any lesson in this period.')).toBeInTheDocument();
  expect(screen.queryByRole('img')).toBeNull();
});

test('pointing at a day says its numbers', async () => {
  renderPage(<AnalyticsPage />, await someWeeks());
  const chart = screen.getByRole('img', { name: /^Time/ });
  expect(screen.getByText('1 h 15 min in all')).toBeInTheDocument();
  const [, , bar] = within(chart).getAllByTestId('value');
  await userEvent.hover(bar);
  expect(screen.getByText('Jan 14, 2026: 45 min')).toBeInTheDocument();
  expect(screen.getByText('Jan 14, 2026: 2')).toBeInTheDocument();
  await userEvent.unhover(bar);
  expect(screen.getByText('1 h 15 min in all')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: '13 weeks' }));
  await userEvent.hover(within(chart).getAllByTestId('value')[1]);
  expect(screen.getByText('Seven days from Jan 9, 2026: 1 h 15 min')).toBeInTheDocument();
});

test('a shorter period, chosen while the pointer rests on a day, keeps saying that day', async () => {
  renderPage(<AnalyticsPage />, await someWeeks());
  await userEvent.click(screen.getByRole('button', { name: '30 days' }));
  const chart = screen.getByRole('img', { name: /^Time/ });
  await userEvent.hover(within(chart).getAllByTestId('value')[3]);
  expect(screen.getByText('Jan 14, 2026: 45 min')).toBeInTheDocument();

  await userEvent.tab({ shift: true });
  expect(screen.getByRole('button', { name: '7 days' })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(inTable()).toHaveLength(7);
  expect(screen.getByText('Jan 14, 2026: 45 min')).toBeInTheDocument();
});

test('two visits with the same data show the same', async () => {
  const visit = (progress: StudentProgressManager) => {
    const { container, unmount } = renderPage(<AnalyticsPage />, progress);
    const { innerHTML } = container;
    unmount();
    return innerHTML;
  };
  const progress = await someWeeks();
  expect(visit(progress)).toBe(visit(progress));
});

test('it is in Spanish too', async () => {
  renderPage(<AnalyticsPage />, await someWeeks(), 'es');
  expect(screen.getByRole('heading', { level: 1, name: 'Analítica' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: '13 semanas' }));
  const table = screen.getByRole('table', { name: 'Los mismos números en una tabla' });
  expect(rowsOf(table).pop()).toEqual(['9 ene 2026', '3', '1 h 15 min', '73,3']);
});
