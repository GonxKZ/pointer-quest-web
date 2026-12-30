// What the tests share. The application does not import this file
import { useEffect, type ReactElement } from 'react';
import { render, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider, useApp } from '../context/AppContext';
import { StudentProgressProvider } from '../context/StudentProgressContext';
import { ThemeProvider } from '../context/ThemeContext';
import { StudentProgressManager } from '../utils/studentProgress';
import type { Language } from './types';

/** A completed lesson as the first version stored it. */
export const lesson = (lessonId: number, extra: object = {}) => ({
  lessonId,
  completed: true,
  score: 90,
  timeSpent: 60,
  attempts: 1,
  exercises: [],
  completedAt: '2026-01-02T10:00:00.000Z',
  ...extra,
});

/** Everything that the browser keeps for the application. */
export const stored = (): Record<string, string> => ({ ...localStorage });

/** Leaves no room at all in the storage. Returns the function that frees it. */
export function fillStorage(): () => void {
  let text = '';
  let size = 5_000_000;
  while (size >= 1) {
    try {
      localStorage.setItem('other', text + 'x'.repeat(size));
      text += 'x'.repeat(size);
    } catch {
      // This piece does not fit, but half of it may
      size = Math.floor(size / 2);
    }
  }
  return () => localStorage.removeItem('other');
}

/** Chrome with the cookies blocked: naming the storage throws. Returns the function that allows it. */
export function blockStorage(): () => void {
  const allowed = Object.getOwnPropertyDescriptor(window, 'localStorage');
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    get() {
      throw new DOMException('Access is denied for this document.', 'SecurityError');
    },
  });
  return () => Object.defineProperty(window, 'localStorage', allowed!);
}

/** Noon of a day of January 2026, a month that starts on a Thursday. */
const january = (day: number) => new Date(2026, 0, day, 12);

export type Study = [day: number, lessonId: number, score: number | null, minutes: number];

/** The progress of somebody who has done all that, seen on the 15th. */
export async function study(...attempts: Study[]): Promise<StudentProgressManager> {
  let now = january(15);
  const progress = new StudentProgressManager(() => now);
  for (const [day, lessonId, score, minutes] of attempts) {
    now = january(day);
    await progress.recordLessonProgress(lessonId, score, minutes * 60);
  }
  now = january(15);
  return progress;
}

function Speak({ language }: { language: Language }) {
  const { dispatch } = useApp();
  useEffect(() => dispatch({ type: 'CHANGE_LANGUAGE', payload: language }), [dispatch, language]);
  return null;
}

/** Returns also `speak`, which changes the language of the page. */
export function renderPage(
  page: ReactElement,
  progress: StudentProgressManager,
  first: Language = 'en',
) {
  const pageIn = (language: Language) => (
    <AppProvider>
      <Speak language={language} />
      <ThemeProvider>
        <StudentProgressProvider progress={progress}>
          <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            {page}
          </MemoryRouter>
        </StudentProgressProvider>
      </ThemeProvider>
    </AppProvider>
  );
  const { rerender, ...rest } = render(pageIn(first));
  return { ...rest, speak: (language: Language) => rerender(pageIn(language)) };
}

/** What each row of a table says, without the one of the headings. */
export const rowsOf = (table: HTMLElement): Array<Array<string | null>> =>
  within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => [within(row).getByRole('rowheader'), ...within(row).getAllByRole('cell')])
    .map((cells) => cells.map(({ textContent }) => textContent));

/** The browser of the unit tests knows <dialog>, but not how to open it. */
export function supportDialogs(): void {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    if (!this.open) return;
    this.open = false;
    setTimeout(() => this.dispatchEvent(new Event('close')));
  };
}

/** Collects what is given to download, because the browser of the unit tests does not do it either. */
export function collectDownloads(): Array<{ name: string; blob: Blob }> {
  const downloads: Array<{ name: string; blob: Blob }> = [];
  let last: Blob;
  URL.createObjectURL = (blob: Blob) => {
    last = blob;
    return '#';
  };
  URL.revokeObjectURL = () => undefined;
  HTMLAnchorElement.prototype.click = function click() {
    downloads.push({ name: this.download, blob: last });
  };
  return downloads;
}
