import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import AccessibilityProvider from '../../../accessibility/AccessibilityManager';
import { AppProvider, useApp } from '../../../context/AppContext';
import { ThemeProvider } from '../../../context/ThemeContext';
import SceneCanvas from '../SceneCanvas';
import SceneNotice from '../SceneNotice';

const label = { en: 'A pointer and its block', es: 'Un puntero y su bloque' };
const description = { en: 'The arrow goes to the heap.', es: 'La flecha va al montón.' };

function LanguageButton() {
  const { dispatch } = useApp();
  return (
    <button onClick={() => dispatch({ type: 'CHANGE_LANGUAGE', payload: 'es' })}>Español</button>
  );
}

function draw(scene: ReactNode) {
  return render(
    <AppProvider>
      <ThemeProvider>
        <AccessibilityProvider>
          <LanguageButton />
          {scene}
        </AccessibilityProvider>
      </ThemeProvider>
    </AppProvider>,
  );
}

// jsdom gives no size to the page, so here fiber never starts to draw. e2e/lesson-scenes.spec.ts looks at the drawing
describe('SceneCanvas', () => {
  it('has a name and a description in the language of the page', () => {
    draw(<SceneCanvas label={label} description={description} />);
    const canvas = screen.getByRole('img', { name: label.en });
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas).toHaveAccessibleDescription(description.en);

    fireEvent.click(screen.getByRole('button', { name: 'Español' }));
    expect(canvas).toHaveAccessibleName(label.es);
    expect(canvas).toHaveAccessibleDescription(description.es);
  });

  it('accepts what a canvas of fiber does', () => {
    const ref = { current: null as HTMLCanvasElement | null };
    draw(<SceneCanvas ref={ref} label="A scene" data-testid="frame" style={{ color: 'red' }} />);
    expect(ref.current).toBe(screen.getByRole('img', { name: 'A scene' }));
    expect(ref.current).not.toHaveAttribute('aria-describedby');
    expect(screen.getByTestId('frame')).toHaveStyle({ color: 'red' });
  });

  it('leaves the wheel to the page, except to zoom with Ctrl', () => {
    draw(<SceneCanvas label="A scene" data-testid="frame" />);
    // The controls of the camera listen here, outside React
    const zooms: boolean[] = [];
    screen.getByTestId('frame').addEventListener('wheel', ({ ctrlKey }) => zooms.push(ctrlKey));

    fireEvent.wheel(screen.getByRole('img'), { deltaY: 100 });
    fireEvent.wheel(screen.getByRole('img'), { deltaY: 100, ctrlKey: true });
    expect(zooms).toEqual([true]);
  });
});

describe('SceneNotice', () => {
  const { getContext } = HTMLCanvasElement.prototype;
  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = getContext;
  });

  it('says that there is no WebGL, and what the scene shows, in the language of the page', () => {
    draw(<SceneNotice label={label.en} description={description.en} />);
    expect(screen.getByText(/^This browser has no WebGL/)).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Español' }));
    expect(screen.getByText(/^Este navegador no tiene WebGL/)).toBeVisible();
    expect(screen.getByText(description.en)).toBeVisible();
  });
});
