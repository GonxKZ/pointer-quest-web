// Every text has to stand out from what these components paint behind it, in the three themes
import type { ReactNode } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'styled-components';
import { AppProvider } from '../../../context/AppContext';
import { themes, type ThemeName } from '../../themes';
import { CodeBlockComponent as CodeBlock } from '../CodeBlock';
import { Badge, Card, Metric, Progress } from '../DataDisplay';
import { Quiz } from '../Quiz';

type Rgb = [number, number, number];

const show = (content: ReactNode, theme: ThemeName) =>
  render(
    <AppProvider>
      <ThemeProvider theme={themes[theme]}>
        <div data-testid="shown">{content}</div>
      </ThemeProvider>
    </AppProvider>,
  );

/** The colours of the gradient of a page. A text can be over any of them. */
function pageOf(theme: ThemeName): string[] {
  const stops = themes[theme].colors.background.primary.match(/#[\da-f]{6}/gi);
  if (!stops) throw new Error(`The page of the ${theme} theme has no colour to compare with`);
  return stops;
}

/** A colour laid over another one. It can come as #rrggbb, rgb(), rgba(), transparent or empty. */
function over(below: Rgb, colour: string): Rgb {
  const parts = colour.startsWith('#')
    ? [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16))
    : (colour.match(/[\d.]+/g) ?? [0, 0, 0, 0]).map(Number);
  const [red, green, blue, alpha = 1] = parts;
  return [red, green, blue].map(
    (channel, index) => channel * alpha + below[index] * (1 - alpha),
  ) as Rgb;
}

function luminance(colour: Rgb): number {
  const [red, green, blue] = colour
    .map((channel) => channel / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(one: Rgb, other: Rgb): number {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * The texts on the screen with a contrast under 4.5. `behind` are the colours that can be under
 * everything, and `bands` the ones that can be just under the text.
 */
function unreadable(behind: string[], { ignore = 'style', bands = [''] } = {}) {
  const shown = within(screen.getByTestId('shown'));
  const painted = shown
    .getAllByText(() => true)
    .map((element) => ({ element, style: getComputedStyle(element) }));
  // It throws when there is no text, so an empty list means that all of them can be read
  return shown.getAllByText(/\S/, { ignore }).flatMap((text) => {
    // jsdom 16 does not pass the colour down, so it is also looked for in what is around
    const around = painted.filter(({ element }) => element.contains(text));
    const inks = around.map(({ style }) => style.color).filter(Boolean);
    const values = behind.flatMap((page) =>
      bands.map((band) => {
        const surfaces = [page, ...around.map(({ style }) => style.backgroundColor), band];
        const background = surfaces.reduce(over, [0, 0, 0] as Rgb);
        return contrast(over(background, inks[inks.length - 1] ?? ''), background);
      }),
    );
    const worst = Math.min(...values);
    return worst < 4.5 ? [{ text: text.textContent, contrast: worst }] : [];
  });
}

describe.each(Object.keys(themes) as ThemeName[])('in the %s theme', (theme) => {
  it.each(['default', 'elevated', 'outlined', 'flat'] as const)(
    'a card (%s), its metrics and its bars can be read',
    (variant) => {
      show(
        <Card title="Week" variant={variant}>
          <Metric label="Lessons" value={12} change={{ value: 5, type: 'decrease' }} />
          <Progress label="Goal" value={40} />
        </Card>,
        theme,
      );
      // The arrow next to a change is a drawing, and the figure says the same
      expect(unreadable(pageOf(theme), { ignore: '[aria-hidden]' })).toEqual([]);
    },
  );

  it('a badge of any kind can be read', () => {
    const kinds = [
      'default',
      'primary',
      'secondary',
      'success',
      'warning',
      'danger',
      'error',
      'info',
    ] as const;
    show(
      <Card>
        {kinds.map((kind) => (
          <Badge key={kind} variant={kind}>
            {kind}
          </Badge>
        ))}
      </Card>,
      theme,
    );
    expect(unreadable(pageOf(theme))).toEqual([]);
  });

  // The lessons keep a dark background in every theme
  it('the code can be read in a lesson, also over the bands of its marks', () => {
    const kinds = ['info', 'warning', 'error', 'success'] as const;
    show(
      <CodeBlock
        title="Tokens"
        filename="tokens.cpp"
        annotations={kinds.map((type, index) => ({ line: index + 1, content: type, type }))}
        code={'#include <memory>\n// A comment\nint number = 1;\nauto text = "text";'}
      />,
      theme,
    );
    const bands = screen
      .getAllByText((_, element) => element?.hasAttribute('data-line') ?? false)
      .map((band) => getComputedStyle(band).backgroundColor);
    expect(new Set(bands).size).toBe(4);
    expect(unreadable(pageOf('dark'), { bands: ['', ...bands] })).toEqual([]);
  });

  it('a quiz can be read in a lesson, before and after it is graded', async () => {
    const user = userEvent.setup();
    show(
      <Quiz
        id="quiz"
        questions={[
          { id: 'one', prompt: 'One', options: ['A', 'B'], answer: 0, explanation: 'Because' },
          { id: 'two', prompt: 'Two', options: ['C', 'D'], answer: 0, explanation: 'Because' },
        ]}
      />,
      theme,
    );
    const grade = () => user.click(screen.getByRole('button'));
    await grade();
    expect(screen.getByText(/Missing/)).toBeInTheDocument();
    expect(unreadable(pageOf('dark'))).toEqual([]);

    await user.click(screen.getByRole('radio', { name: 'A' }));
    await user.click(screen.getByRole('radio', { name: 'D' }));
    await grade();
    expect(screen.getByText('50 out of 100')).toBeInTheDocument();
    expect(unreadable(pageOf('dark'))).toEqual([]);
  });
});
