import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AccessibilityProvider from '../accessibility/AccessibilityManager';
import { AppProvider } from '../context/AppContext';
import { StudentProgressProvider } from '../context/StudentProgressContext';
import { ThemeProvider } from '../context/ThemeContext';

// These work without any property. A component that is not here is only imported
const mountable = [
  'AccessibilityAuditor',
  'AccessibilityPanel',
  'AnalyticsPage',
  'Auto3DDemo',
  'AxeDevTools',
  'ContrastReport',
  'DataManagement',
  'EducationalAnimations',
  'HomePage',
  'KeyboardShortcutsGuide',
  'LessonList',
  'LessonRouter',
  'LessonView',
  'LoadingSpinner',
  'MemoryVisualizer',
  'Navbar',
  'PWAComponents',
  'PerformanceMonitor',
  'ProgressDashboard',
  'SkipNavigation',
  'ThemeToggle',
];

const modules = Object.entries(
  import.meta.glob<Record<string, unknown>>(['../{components,pages}/**/*.tsx', '!**/__tests__/**']),
).map(([file, load]) => ({ name: file.replace(/^.*\/|\.tsx$/g, ''), load }));

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <ThemeProvider>
        <StudentProgressProvider>
          <AccessibilityProvider>
            <MemoryRouter>{children}</MemoryRouter>
          </AccessibilityProvider>
        </StudentProgressProvider>
      </ThemeProvider>
    </AppProvider>
  );
}

test.each(modules)('$name can be imported', async ({ load }) => {
  expect(Object.keys(await load())).not.toHaveLength(0);
});

test.each(modules.filter(({ name }) => mountable.includes(name)))('$name can be mounted', async ({ load }) => {
  const Component = (await load()).default as React.ComponentType;
  expect(() => render(<Component />, { wrapper: Providers })).not.toThrow();
});
