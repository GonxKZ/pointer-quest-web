import { act, renderHook } from '@testing-library/react';
import { ThemeProvider, useTheme } from '../ThemeContext';

const openApp = () => renderHook(() => useTheme(), { wrapper: ThemeProvider });

beforeEach(() => localStorage.clear());

test('the chosen theme is still there in the next visit', () => {
  const view = openApp();
  expect(view.result.current.themeName).toBe('dark');
  act(() => view.result.current.toggleTheme());
  expect(view.result.current.themeName).toBe('light');
  view.unmount();

  expect(openApp().result.current).toMatchObject({ themeName: 'light', isSystemTheme: false });
});

test('following the system again undoes the choice', () => {
  const view = openApp();
  act(() => view.result.current.setTheme('high-contrast'));
  act(() => view.result.current.setSystemTheme(true));
  view.unmount();

  expect(openApp().result.current).toMatchObject({ themeName: 'dark', isSystemTheme: true });
});

test.each(['null', '{}', '[]', '5', '"light"', 'light', '{"mode":7,"reducedMotion":"yes"}'])(
  'the application opens with the default preferences when it finds %s',
  (stored) => {
    localStorage.setItem('pq-theme-preferences', stored);
    expect(openApp().result.current.themePreferences).toEqual({
      mode: 'auto',
      respectSystemPreferences: true,
      highContrast: false,
      reducedMotion: false,
      reducedTransparency: false,
    });
  },
);

test('a stored theme that no longer exists gives way to the default one', () => {
  localStorage.setItem('pq-theme-mode', 'sepia');
  localStorage.setItem('pq-theme-preferences', '{"respectSystemPreferences":false}');
  expect(openApp().result.current.themeName).toBe('dark');
});

test('the page carries the class of one theme at a time', () => {
  const { result } = openApp();
  act(() => result.current.setTheme('high-contrast'));
  act(() => result.current.setTheme('light'));
  expect(document.body.className).toBe('pq-theme-light');
});
