import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../../context/AppContext';
import { ThemeProvider } from '../../context/ThemeContext';
import type { Language, LessonContent } from '..';
import Theory from '../Theory';

const spanish: LessonContent = {
  es: [
    {
      title: 'Nivel principiante',
      theory: ['Un puntero guarda una dirección.'],
      examples: [{ code: 'int* p = &x;', explanation: ['p apunta a x.'] }],
      exercises: ['Declara un puntero'],
    },
  ],
};
const both: LessonContent = {
  ...spanish,
  en: [{ title: 'Beginner level', theory: ['A pointer holds an address.'] }],
};

function InLanguage({ language, children }: { language: Language; children: React.ReactNode }) {
  const { dispatch } = useApp();
  React.useEffect(
    () => dispatch({ type: 'CHANGE_LANGUAGE', payload: language }),
    [dispatch, language],
  );
  return <>{children}</>;
}

function show(load: () => Promise<LessonContent>, language: Language = 'es') {
  render(
    <AppProvider>
      <ThemeProvider>
        <InLanguage language={language}>
          <Theory load={load} headingLevel={3} />
        </InLanguage>
      </ThemeProvider>
    </AppProvider>,
  );
}

const loadSpanish = async () => spanish;
const loadBoth = async () => both;

test('it shows the theory, the examples and the exercises', async () => {
  show(loadSpanish);
  expect(
    await screen.findByRole('heading', { level: 3, name: 'Nivel principiante' }),
  ).toBeInTheDocument();
  expect(screen.getByText('Un puntero guarda una dirección.')).toBeInTheDocument();
  // The code is wider than a telephone: it scrolls, and the keyboard has to reach it
  const code = screen.getByRole('group', { name: 'Código del ejemplo 1' });
  expect(code).toHaveTextContent('int* p = &x;');
  expect(code).toHaveAttribute('tabindex', '0');
  expect(screen.getByRole('heading', { level: 4, name: 'Ejercicios' })).toBeInTheDocument();
  expect(screen.getByRole('listitem')).toHaveTextContent('Declara un puntero');
});

test('the text is in the language of the application if it is written in both', async () => {
  show(loadBoth, 'en');
  const title = await screen.findByRole('heading', { name: 'Beginner level' });
  expect(title.matches(':lang(en)')).toBe(true);
  expect(screen.queryByText(/only available/)).not.toBeInTheDocument();
});

test('a text that is written in one language says so, and is shown all the same', async () => {
  show(loadSpanish, 'en');
  expect(await screen.findByText('This text is only available in Spanish.')).toBeInTheDocument();
  const title = screen.getByRole('heading', { name: 'Nivel principiante' });
  // Screen readers choose their voice by it, so the labels are in the language of the text too
  expect(title.matches(':lang(es)')).toBe(true);
  expect(screen.getByRole('group', { name: 'Código del ejemplo 1' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Ejercicios' })).toBeInTheDocument();
});

test('if the download fails it says so, and it can be tried again', async () => {
  let connected = false;
  const load = async () => {
    if (!connected) throw new Error('offline');
    return spanish;
  };
  show(load);
  expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido descargar el texto');

  connected = true;
  await userEvent.setup().click(screen.getByRole('button', { name: 'Volver a intentarlo' }));
  expect(await screen.findByRole('heading', { name: 'Nivel principiante' })).toBeInTheDocument();
});
