import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider, useApp } from '../../context/AppContext';
import { ThemeProvider } from '../../context/ThemeContext';
import NotFoundPage from '../NotFoundPage';

function Page({ language }: { language: 'es' | 'en' }) {
  const { dispatch } = useApp();
  React.useEffect(
    () => dispatch({ type: 'CHANGE_LANGUAGE', payload: language }),
    [dispatch, language],
  );
  return <NotFoundPage />;
}

test.each([
  ['es', 'Esta página no existe', 'Ir a la portada', 'Ver todas las lecciones'],
  ['en', 'This page does not exist', 'Go to the home page', 'See all the lessons'],
] as const)('in "%s" it says so and offers a way out', (language, title, home, list) => {
  render(
    <AppProvider>
      <ThemeProvider>
        <MemoryRouter initialEntries={['/no-existe']}>
          <Page language={language} />
        </MemoryRouter>
      </ThemeProvider>
    </AppProvider>,
  );
  const heading = screen.getByRole('heading', { level: 1, name: title });
  // Screen readers choose their voice by the language
  expect(heading.matches(`:lang(${language})`)).toBe(true);
  expect(screen.getByRole('link', { name: home })).toHaveAttribute('href', '/');
  expect(screen.getByRole('link', { name: list })).toHaveAttribute('href', '/lessons');
});
