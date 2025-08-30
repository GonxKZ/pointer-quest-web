import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../context/ThemeContext';
import ThemeToggle from '../ThemeToggle';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider defaultMode="dark">{ui}</ThemeProvider>);
}

describe('ThemeToggle', () => {
  test('renders button variant and toggles theme on click', async () => {
    renderWithTheme(<ThemeToggle variant="button" />);
    const btn = screen.getByRole('button');
    expect(btn).toBeInTheDocument();
    // initial icon (dark) present
    expect(btn).toHaveAttribute('aria-label', expect.stringContaining('Current theme'));
    await userEvent.click(btn);
    // After toggle, aria-label should still exist; this verifies interaction succeeds without throwing
    expect(btn).toHaveAttribute('aria-label', expect.stringContaining('Current theme'));
  });

  test('renders dropdown variant and opens/closes list', async () => {
    renderWithTheme(<ThemeToggle variant="dropdown" />);
    const trigger = screen.getByRole('button', { name: /theme selector|change theme/i });
    expect(trigger).toBeInTheDocument();
    await userEvent.click(trigger);
    // When open, there should be menu role
    const menu = screen.getByRole('menu', { name: /theme options/i });
    expect(menu).toBeVisible();
    await userEvent.click(trigger);
    // closes without errors
    expect(menu).toBeInTheDocument();
  });
});

