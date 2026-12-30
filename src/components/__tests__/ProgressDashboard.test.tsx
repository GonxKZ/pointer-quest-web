import { screen, within } from '@testing-library/react';
import { renderPage, study } from '../../progress/testing';
import ProgressDashboard from '../ProgressDashboard';

const main = () => document.body.textContent;
const section = (name: string) => within(screen.getByRole('region', { name }));
const rows = (name: string) =>
  section(name)
    .getAllByRole('row')
    .slice(1)
    .map((row) =>
      within(row)
        .getAllByRole(/cell|rowheader/)
        .map((cell) => cell.textContent),
    );

beforeEach(() => localStorage.clear());

test('without any lesson it says where to start, and no figure is made up', async () => {
  renderPage(<ProgressDashboard />, await study());
  expect(screen.getByText('0 of 120 lessons completed')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Start with lesson 1' })).toHaveAttribute(
    'href',
    '/lessons/1',
  );
  expect(section('Your lessons').getByText(/no lesson yet/i)).toBeInTheDocument();
  expect(section('Figures').getByText('No scores yet')).toBeInTheDocument();
  expect(main()).not.toMatch(/NaN|Invalid|undefined|null/);
});

test('every figure comes from the lessons', async () => {
  const progress = await study(
    [8, 1, 90, 10],
    [13, 40, 50, 20],
    [14, 40, 85, 25],
    [15, 2, null, 5],
    [15, 3, 60, 70],
  );
  renderPage(<ProgressDashboard />, progress);

  expect(screen.getByText('3 of 120 lessons completed')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Go on with lesson 3' })).toHaveAttribute(
    'href',
    '/lessons/3',
  );
  const figures = section('Figures');
  // 90 and 85. The lesson without a quiz does not count, and the one that is not passed neither
  expect(figures.getByText('Average score').nextSibling).toHaveTextContent('87.5');
  expect(figures.getByText('Time in lessons').nextSibling).toHaveTextContent('2 h 10 min');
  expect(figures.getByText('Current streak').nextSibling).toHaveTextContent('3 days');
  expect(figures.getByText('Longest streak').nextSibling).toHaveTextContent('3 days');
  expect(figures.getByText('Last seven days').nextSibling).toHaveTextContent('2 of 5 lessons');

  expect(rows('Your lessons')).toEqual([
    ['Lesson 1', '90', '1', 'Jan 8, 2026'],
    ['Lesson 2', 'No quiz', '1', 'Jan 15, 2026'],
    ['Lesson 3', '60', '1', 'Not yet'],
    ['Lesson 40', '85', '2', 'Jan 14, 2026'],
  ]);
  expect(rows('Topics')).toEqual([
    ['Basic pointersLessons 1-10', '2 of 10', '90'],
    ['Smart pointersLessons 11-40', '1 of 30', '85'],
    ['AdvancedLessons 41-80', '0 of 40', '—'],
    ['ExpertLessons 81-120', '0 of 40', '—'],
  ]);
  expect(
    section('Topics')
      .getAllByRole('progressbar')
      .map((bar) => bar.getAttribute('aria-label')),
  ).toEqual(['Basic pointers', 'Smart pointers', 'Advanced', 'Expert']);
  expect(section('Achievements').getByText('First step')).toBeInTheDocument();
});

test('at the end of the course there is no next lesson', async () => {
  const whole = Array.from({ length: 120 }, (_, i) => [14, i + 1, 100, 1] as const);
  renderPage(<ProgressDashboard />, await study(...whole.map((entry) => [...entry] as never)));
  expect(screen.getByText('120 of 120 lessons completed')).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /lesson 1$|with lesson/ })).toBeNull();
  expect(screen.getByText('You have completed the whole course.')).toBeInTheDocument();
});

test('it is in Spanish too', async () => {
  renderPage(<ProgressDashboard />, await study([14, 40, 87.5, 25]), 'es');
  expect(screen.getByRole('heading', { level: 1, name: 'Tu progreso' })).toBeInTheDocument();
  expect(screen.getByText('1 de 120 lecciones completadas')).toBeInTheDocument();
  expect(rows('Tus lecciones')).toEqual([['Lección 40', '87,5', '1', '14 ene 2026']]);
});
