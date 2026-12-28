import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccessibilityProvider } from '../../accessibility/AccessibilityManager';
import { ThemeProvider } from '../../context/ThemeContext';
import { SkipNavigation } from '../SkipNavigation';

test('the first link takes the focus to the main content', async () => {
  render(
    <ThemeProvider>
      <AccessibilityProvider>
        <SkipNavigation />
        <main id="main-content" tabIndex={-1} />
      </AccessibilityProvider>
    </ThemeProvider>,
  );

  // The provider has its own links too
  const links = within(screen.getByRole('navigation', { name: 'Skip navigation' }));
  await userEvent.click(links.getByRole('link', { name: 'Skip to main content' }));
  expect(screen.getByRole('main')).toHaveFocus();
});
