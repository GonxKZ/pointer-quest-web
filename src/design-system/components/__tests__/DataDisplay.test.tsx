import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useApp } from '../../../context/AppContext';
import { Badge, Card, Metric, Progress } from '../DataDisplay';

function SpanishButton() {
  const { dispatch } = useApp();
  return (
    <button onClick={() => dispatch({ type: 'CHANGE_LANGUAGE', payload: 'es' })}>Español</button>
  );
}

const show = (content: ReactNode) =>
  render(
    <AppProvider>
      <SpanishButton />
      {content}
    </AppProvider>,
  );

describe('Progress', () => {
  const nameOf = (bar: ReactNode) => {
    const { unmount } = show(bar);
    const name = screen.getByRole('progressbar').getAttribute('aria-label');
    unmount();
    return name;
  };

  it('takes its name from what it receives or, without a name, from the card around it', () => {
    expect(nameOf(<Progress label="Goal" value={1} />)).toBe('Goal');
    expect(nameOf(<Progress label="40 of 120" aria-label="Lessons" value={1} />)).toBe('Lessons');
    expect(
      nameOf(
        <Card title="Topics">
          <div>
            <Progress value={1} />
          </div>
        </Card>,
      ),
    ).toBe('Topics');
  });

  it('has a name also when nobody gives one, in the language of the application', async () => {
    show(<Progress value={1} />);
    expect(screen.getByRole('progressbar', { name: 'Progress' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Español' }));
    expect(screen.getByRole('progressbar', { name: 'Progreso' })).toBeInTheDocument();
  });

  it.each([
    [3, 12, 25],
    [250, 100, 100],
    [-5, 100, 0],
    [0, 0, 0],
  ])('says %d of %d as %d%%', (value, max, shown) => {
    show(<Progress value={value} max={max} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(shown));
    expect(screen.getByText(`${shown}%`)).toBeInTheDocument();
  });
});

test('what only the styles need does not reach the page', () => {
  show(
    <Card data-testid="card" interactive>
      <Metric label="Lessons" value={1} data-testid="metric" />
      <Badge data-testid="badge">new</Badge>
      <Progress value={1} animated />
    </Card>,
  );
  const attributes = [
    ...['card', 'metric', 'badge'].map((id) => screen.getByTestId(id)),
    screen.getByRole('progressbar'),
  ].flatMap((element) => element.getAttributeNames());
  const allowed = /^(class|role|data-testid|aria-[a-z]+)$/;
  expect(attributes.filter((name) => !allowed.test(name))).toEqual([]);
});
