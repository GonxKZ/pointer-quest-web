import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../context/ThemeContext';
import ThemeToggle from '../ThemeToggle';

beforeEach(() => localStorage.clear());

test('the button changes the theme and says which one is on', async () => {
  render(<ThemeToggle variant="button" />, { wrapper: ThemeProvider });
  const button = screen.getByRole('button', { name: 'Current theme: Dark. Click to toggle theme.' });
  await userEvent.click(button);
  expect(button).toHaveAccessibleName('Current theme: Light. Click to toggle theme.');
});

test('the menu opens, changes the theme and closes', async () => {
  render(<ThemeToggle variant="dropdown" />, { wrapper: ThemeProvider });
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Theme selector' }));

  await userEvent.click(screen.getByRole('menuitem', { name: 'Light theme' }));
  expect(document.body).toHaveClass('pq-theme-light');
  expect(screen.queryByRole('menu')).not.toBeInTheDocument();
});
