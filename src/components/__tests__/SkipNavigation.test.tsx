import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccessibilityProvider } from '../../accessibility/AccessibilityManager';
import { SkipNavigation } from '../SkipNavigation';

function setupDom() {
  const main = document.createElement('main');
  main.id = 'main-content';
  main.tabIndex = -1; // allow focus programatically
  document.body.appendChild(main);
}

describe('SkipNavigation', () => {
  test('renders skip links and focuses main on click', async () => {
    setupDom();
    render(
      <AccessibilityProvider>
        <SkipNavigation />
      </AccessibilityProvider>
    );

    const link = await screen.findByRole('link', { name: /skip to main content/i });
    expect(link).toBeInTheDocument();
    await userEvent.click(link);
    // after click, the main should be focused
    expect(document.activeElement?.id).toBe('main-content');
  });
});

