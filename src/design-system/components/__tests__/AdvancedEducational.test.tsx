import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../../../context/AppContext';
import {
  CriticalError,
  PerformanceComparison,
  UndefinedBehaviorWarning,
} from '../AdvancedEducational';

function App({ children }: { children: ReactNode }) {
  const { dispatch } = useApp();
  return (
    <>
      <button onClick={() => dispatch({ type: 'CHANGE_LANGUAGE', payload: 'es' })}>Español</button>
      {children}
    </>
  );
}

const show = (content: ReactNode) =>
  render(
    <AppProvider>
      <App>{content}</App>
    </AppProvider>,
  );

const approach = { performance: 'fast', description: 'Moves the pointer' } as const;

describe('PerformanceComparison', () => {
  it('paints a code card only for the approaches that bring code', () => {
    show(
      <PerformanceComparison
        title="Ways"
        approaches={[
          { ...approach, name: 'Without' },
          { ...approach, name: 'Empty', code: '' },
          { ...approach, name: 'With', code: 'auto b = std::move(a);' },
        ]}
      />,
    );
    expect(screen.getAllByRole('heading', { level: 5 })).toHaveLength(3);
    expect(screen.getAllByRole('code').map((code) => code.textContent)).toEqual([
      'auto b = std::move(a);',
    ]);
  });

  it('paints no box for figures that it does not know how to show', () => {
    const html = (metrics: object) => {
      const { container, unmount } = show(
        <PerformanceComparison
          title="Ways"
          approaches={[{ ...approach, name: 'Offset', metrics }]}
        />,
      );
      const { innerHTML } = container;
      unmount();
      return innerHTML;
    };
    // Lesson 92 writes its own names there
    expect(html({ 'Memory Reduction': 50 })).toBe(html({}));
    expect(html({ time: '3 ns' })).toContain('3 ns');
    expect(html({ cacheMisses: 0 })).toContain('Cache misses');
  });
});

test('the labels of the warnings and the comparisons follow the language of the application', async () => {
  show(
    <>
      <UndefinedBehaviorWarning
        severity="high"
        title="Dangling"
        description="Reads freed memory"
        codeExample="*p;"
        consequences={['Crash']}
      />
      <PerformanceComparison
        title="Ways"
        approaches={[{ ...approach, name: 'Move', metrics: { time: '3 ns', memory: '8 B' } }]}
      />
      <CriticalError>Freed twice</CriticalError>
    </>,
  );
  const labels = {
    en: [
      'Severity: high',
      'Potential consequences:',
      'Fast',
      'Time',
      'Memory',
      'Critical undefined behavior',
    ],
    es: [
      'Gravedad: alta',
      'Posibles consecuencias:',
      'Rápido',
      'Tiempo',
      'Memoria',
      'Comportamiento indefinido crítico',
    ],
  };
  for (const label of labels.en) expect(screen.getByText(label)).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Problematic code' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Español' }));
  for (const label of labels.es) expect(screen.getByText(label)).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Código con el problema' })).toBeInTheDocument();
});
