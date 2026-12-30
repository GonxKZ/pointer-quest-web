import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CodeEditor, { Terminal } from '../components/CodeEditor';

describe('CodeEditor', () => {
  test('renders code and copies to clipboard', async () => {
    const user = userEvent.setup();
    render(<CodeEditor code={'int x = 42;'} language="cpp" onChange={() => {}} />);
    screen.getByText(/cpp/i);
    await user.click(screen.getByText(/copiar/i));
    expect(await navigator.clipboard.readText()).toContain('int x');
  });
});

describe('Terminal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  test('executes steps and updates progress', async () => {
    render(<Terminal code={''} language="cpp" lessonId={0} />);
    const runBtn = screen.getByRole('button', { name: /ejecutar/i });
    await act(async () => {
      runBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      vi.advanceTimersByTime(2000);
      await Promise.resolve();
    });
    expect(screen.getByText(/g\+\+ punteros_basicos\.cpp/)).toHaveTextContent('Ejecutando...');
  });
});
