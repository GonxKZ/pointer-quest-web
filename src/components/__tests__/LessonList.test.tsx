import React from 'react';
import { configure, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { getContentLoader, getLesson, introduction, lessons } from '../../catalog';
import type { Language, LessonEntry } from '../../catalog';
import { AppProvider, useApp } from '../../context/AppContext';
import { StudentProgressProvider, useStudentProgress } from '../../context/StudentProgressContext';
import { ThemeProvider } from '../../context/ThemeContext';
import LessonList from '../LessonList';

// With 120 cards, asking jsdom whether each element is visible takes longer than all the rest.
// e2e/lesson-list.spec.ts looks at the list in a browser
configure({ defaultHidden: true });

/** What the rest of the application does: it changes the language, the progress and the address. */
function Application({ language }: { language: Language }) {
  const { dispatch } = useApp();
  const { recordLessonProgress } = useStudentProgress();
  const { search } = useLocation();
  const navigate = useNavigate();
  React.useEffect(
    () => dispatch({ type: 'CHANGE_LANGUAGE', payload: language }),
    [dispatch, language],
  );
  return (
    <>
      <button onClick={() => recordLessonProgress(5, 100, 60)}>Finish lesson 5</button>
      <button onClick={() => recordLessonProgress(7, 40, 60)}>Fail lesson 7</button>
      <button onClick={() => navigate('/lessons')}>Lessons, in the menu</button>
      <button onClick={() => navigate(-1)}>Back</button>
      <span data-testid="address">{search}</span>
    </>
  );
}

/** What it holds learns the new address when somebody presses the button, and not before. */
function Late({ children }: React.PropsWithChildren) {
  const address = useLocation();
  const [known, setKnown] = React.useState(address);
  return (
    <>
      <Routes location={known}>
        <Route path="*" element={children} />
      </Routes>
      <button onClick={() => setKnown(address)}>Tell the new address</button>
    </>
  );
}

function show(
  language: Language = 'es',
  address = '/lessons',
  Frame: React.FC<React.PropsWithChildren> = React.Fragment,
) {
  render(
    <AppProvider>
      <ThemeProvider>
        <StudentProgressProvider>
          <MemoryRouter initialEntries={[address]}>
            <Application language={language} />
            <Frame>
              <main>
                <LessonList />
              </main>
            </Frame>
          </MemoryRouter>
        </StudentProgressProvider>
      </ThemeProvider>
    </AppProvider>,
  );
  return userEvent.setup();
}

const cards = () =>
  within(screen.getByRole('list', { name: /^(Lecciones|Lessons)$/ })).getAllByRole('listitem');
const numberOf = (card: HTMLElement) => parseInt(card.textContent ?? '', 10);
const numbers = () => cards().map(numberOf);
const numbersThatSay = (text: RegExp | string) =>
  cards()
    .filter((card) => within(card).queryByText(text))
    .map(numberOf);
const lessonsWith = (condition: (lesson: LessonEntry) => boolean) =>
  lessons.filter(condition).map((lesson) => lesson.id);

afterEach(() => localStorage.clear());

test('there is a list with a link to each lesson', () => {
  show();
  expect(cards()).toHaveLength(120);
  expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
    lessons.map((lesson) => `/lessons/${lesson.id}`),
  );
});

test('a card says what its lesson is about, its topic, its level and its length', () => {
  show();
  const { title, description, minutes } = getLesson(1)!;
  const [card] = cards();
  expect(within(card).getByRole('link', { name: `1 ${title.es}` })).toBeInTheDocument();
  expect(within(card).getByText(description.es)).toBeInTheDocument();
  expect(card).toHaveTextContent(`Fundamentos, nivel principiante. Unos ${minutes} minutos,`);
});

test('a card says in which languages its lesson can be read', () => {
  show();
  expect(numbersThatSay(/minutos,.* en español/)).toEqual(
    lessonsWith((lesson) => lesson.languages.includes('es')),
  );
  expect(numbersThatSay(/minutos,.* en inglés/)).toEqual(
    lessonsWith((lesson) => lesson.languages.includes('en')),
  );
});

test('everything changes with the language of the application', () => {
  show('en');
  const { title, minutes } = getLesson(1)!;
  // Screen readers choose their voice by the language
  const heading = screen.getByRole('heading', { level: 1, name: 'Lessons' });
  expect(heading.matches(':lang(en)')).toBe(true);
  expect(screen.getByRole('link', { name: `1 ${title.en}` })).toBeInTheDocument();
  expect(cards()[0]).toHaveTextContent(
    `Fundamentals, beginner level. About ${minutes} minutes, in Spanish and English.`,
  );
  expect(screen.getByRole('main')).not.toHaveTextContent(/lección|lecciones|dificultad|minutos/i);
});

test('the lessons under review say so, and the list explains what that means', async () => {
  const user = show();
  const underReview = lessonsWith((lesson) => Boolean(lesson.underReview));
  expect(numbersThatSay('En revisión')).toEqual(underReview);
  expect(screen.queryAllByText(/Tienen errores conocidos/)).toHaveLength(
    underReview.length > 0 ? 1 : 0,
  );

  // Without lessons there is no mark to explain
  await user.type(screen.getByRole('searchbox'), 'xyzzy');
  expect(screen.queryByText(/Tienen errores conocidos/)).not.toBeInTheDocument();
});

test('the search leaves the lessons that match, says how many, and can be cleared', async () => {
  const user = show();
  expect(screen.getByRole('status')).toHaveTextContent('Se ven las 120 lecciones.');
  expect(screen.queryByRole('button', { name: 'Quitar los filtros' })).not.toBeInTheDocument();

  await user.type(screen.getByRole('searchbox', { name: /^Buscar/ }), 'weak');
  expect(numbers()).toEqual(expect.arrayContaining([15, 16, 37, 71]));
  expect(numbers()).not.toContain(1);
  expect(screen.getByRole('status')).toHaveTextContent(
    `Se ven ${cards().length} de 120 lecciones.`,
  );

  await user.click(screen.getByRole('button', { name: 'Quitar los filtros' }));
  expect(cards()).toHaveLength(120);
  // The button is gone, and with it the place where the keyboard was
  expect(screen.getByRole('searchbox')).toHaveFocus();
});

test('the filters by difficulty and by topic leave their lessons', async () => {
  const user = show();
  const difficulty = screen.getByRole('combobox', { name: 'Dificultad' });
  await user.selectOptions(difficulty, 'Experto');
  expect(numbers()).toEqual(lessonsWith((lesson) => lesson.difficulty === 'expert'));

  await user.selectOptions(difficulty, 'Todas');
  const topic = screen.getByRole('combobox', { name: 'Tema' });
  await user.selectOptions(topic, 'Concurrencia');
  expect(numbers()).toEqual(lessonsWith((lesson) => lesson.topic === 'concurrency'));

  await user.click(screen.getByRole('button', { name: 'Quitar los filtros' }));
  expect(topic).toHaveDisplayValue('Todos');
  expect(cards()).toHaveLength(120);
});

test('the filter by state follows the progress of the student', async () => {
  const user = show();
  const state = screen.getByRole('combobox', { name: 'Estado' });
  await user.selectOptions(state, 'Completadas');
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Ninguna lección coincide');
  expect(screen.getByRole('main')).toHaveTextContent('Todavía no has completado ninguna.');

  // Trying lesson 7 and failing is not completing it
  await user.click(screen.getByRole('button', { name: 'Fail lesson 7' }));
  await user.click(screen.getByRole('button', { name: 'Finish lesson 5' }));
  await waitFor(() => expect(numbers()).toEqual([5]));
  expect(numbersThatSay('Completada')).toEqual([5]);
  expect(screen.getByRole('main')).toHaveTextContent('Has completado 1 de 120.');

  await user.selectOptions(state, 'Por completar');
  expect(numbers()).toEqual(lessonsWith((lesson) => lesson.id !== 5));
});

test('the filters are in the address, so that they are still there when you come back', async () => {
  const user = show('es', '/lessons?q=puntero&difficulty=expert&topic=nothing');
  expect(screen.getByRole('searchbox')).toHaveValue('puntero');
  expect(screen.getByRole('combobox', { name: 'Dificultad' })).toHaveDisplayValue('Experto');
  // Nobody has written that topic: it is not a filter
  expect(screen.getByRole('combobox', { name: 'Tema' })).toHaveDisplayValue('Todos');
  expect(numbers()).toContain(94);

  await user.selectOptions(screen.getByRole('combobox', { name: 'Tema' }), 'Patrones de diseño');
  expect(screen.getByTestId('address')).toHaveTextContent(
    '?q=puntero&difficulty=expert&topic=patterns',
  );
});

test('the list follows the address when something else changes it', async () => {
  const user = show('es', '/lessons?q=weak');
  const box = screen.getByRole('searchbox');
  await user.click(screen.getByRole('button', { name: 'Lessons, in the menu' }));
  expect(box).toHaveValue('');
  expect(cards()).toHaveLength(120);

  // What is typed does not add steps for the Back button
  await user.type(box, 'raii');
  await user.click(screen.getByRole('button', { name: 'Back' }));
  expect(box).toHaveValue('weak');
});

// React Router 7 changes the address in a transition, and keys can arrive before it ends
test('what is typed and chosen does not wait for the address', async () => {
  const user = show('es', '/lessons', Late);
  const box = screen.getByRole('searchbox');
  await user.type(box, 'puntero');
  expect(box).toHaveValue('puntero');
  const difficulty = screen.getByRole('combobox', { name: 'Dificultad' });
  await user.selectOptions(difficulty, 'Experto');
  expect(difficulty).toHaveDisplayValue('Experto');
  expect(screen.getByTestId('address')).toHaveTextContent('?q=puntero&difficulty=expert');

  // They ask for the whole list before the address of that search has arrived
  await user.click(screen.getByRole('button', { name: 'Lessons, in the menu' }));
  await user.click(screen.getByRole('button', { name: 'Tell the new address' }));
  expect(box).toHaveValue('');
  expect(cards()).toHaveLength(120);
});

test('the lessons that have theory show it under their description', async () => {
  const user = show();
  expect(numbersThatSay('Teoría y ejercicios')).toEqual(
    lessonsWith((lesson) => Boolean(getContentLoader(lesson.id))),
  );

  const card = cards()[2];
  const button = within(card).getByRole('button', {
    name: `Teoría y ejercicios 3 ${getLesson(3)!.title.es}`,
  });
  expect(button).toHaveAttribute('aria-expanded', 'false');
  await user.click(button);
  expect(button).toHaveAttribute('aria-expanded', 'true');
  const content = await getContentLoader(3)!();
  const [{ title }] = content.es ?? content.en!;
  expect(await within(card).findByRole('heading', { level: 4, name: title })).toBeInTheDocument();

  await user.click(button);
  expect(within(card).queryByRole('heading', { level: 4 })).not.toBeInTheDocument();
});

test('the introduction to pointers comes before the lessons', async () => {
  const user = show('en');
  const section = screen.getByRole('region', { name: introduction.title.en });
  expect(section.compareDocumentPosition(cards()[0])).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

  await user.click(within(section).getByRole('button', { name: 'Read the introduction' }));
  const content = await getContentLoader(0)!();
  const headings = await within(section).findAllByRole('heading', { level: 3 });
  expect(headings.map((heading) => heading.textContent)).toEqual(
    content.en!.map(({ title }) => title),
  );
});
