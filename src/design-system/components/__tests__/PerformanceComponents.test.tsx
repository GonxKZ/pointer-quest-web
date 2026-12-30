import { Profiler, type ReactNode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../../../context/AppContext';
import { PerformanceMonitor as PerformanceMonitorClass } from '../../utils/performance';
import { PerformanceMonitor, PerformancePanel } from '../PerformanceComponents';

function SpanishButton() {
  const { dispatch } = useApp();
  return (
    <button onClick={() => dispatch({ type: 'CHANGE_LANGUAGE', payload: 'es' })}>Español</button>
  );
}

const show = (panel: ReactNode) => render(<AppProvider>{panel}</AppProvider>);

// The class of the figures is created once, with the first panel, so this has to be there before
const watched: unknown[] = [];
window.PerformanceObserver = class {
  static readonly supportedEntryTypes = [];
  observe(options: PerformanceObserverInit) {
    watched.push(options);
  }
  disconnect() {}
  takeRecords() {
    return [];
  }
};

describe('PerformanceMonitor', () => {
  it('paints nothing without figures, and it does it once', async () => {
    let repaints = 0;
    // A panel that repaints itself never lets the test end, so it stops here
    const count = () => {
      repaints += 1;
      if (repaints > 50) throw new Error('more than 50 repaints');
    };
    const since = Date.now();
    const { container } = show(
      <Profiler id="panel" onRender={count}>
        <PerformanceMonitor />
        <PerformanceMonitor metrics={[]} />
      </Profiler>,
    );
    // The old one also had a clock of one second
    await waitFor(() => expect(Date.now() - since).toBeGreaterThan(1_200));
    expect(repaints).toBe(1);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the figures that it receives in the language of the application', async () => {
    show(
      <>
        <SpanishButton />
        <PerformanceMonitor
          metrics={[
            { name: 'Allocations', value: 3 },
            { label: 'Copies', value: '0' },
          ]}
        />
        <PerformanceMonitor visible={false} metrics={[{ name: 'Hidden', value: 1 }]} />
        <PerformancePanel>content</PerformancePanel>
      </>,
    );
    expect(screen.getByText('Allocations:')).toBeInTheDocument();
    expect(screen.getByText('Copies:')).toBeInTheDocument();
    expect(screen.queryByText('Hidden:')).not.toBeInTheDocument();
    const titles = () => screen.getAllByRole('heading').map((heading) => heading.textContent);
    expect(titles()).toEqual(['Performance Monitor', 'Performance Analysis']);
    await userEvent.click(screen.getByRole('button', { name: 'Español' }));
    expect(titles()).toEqual(['Monitor de rendimiento', 'Análisis de rendimiento']);
  });
});

test('none of this leaves a watcher in the browser', () => {
  PerformanceMonitorClass.getInstance().recordMetric('step', { time: 1, memory: 0, score: 100 });
  expect(watched).toEqual([]);
});
