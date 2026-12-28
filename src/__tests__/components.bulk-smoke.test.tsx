import React from 'react';
import fs from 'fs';
import path from 'path';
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

const modules = ['components', 'pages']
  .map((folder) => path.resolve(__dirname, '..', folder))
  .flatMap((folder) => fs.readdirSync(folder).map((name) => path.join(folder, name)))
  .filter((file) => file.endsWith('.tsx'))
  .map((file): [string, string] => [path.basename(file, '.tsx'), file]);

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

test.each(modules)('%s can be imported', async (_name, file) => {
  expect(Object.keys(await import(file))).not.toHaveLength(0);
});

test.each(modules.filter(([name]) => mountable.includes(name)))('%s can be mounted', async (_name, file) => {
  const { default: Component } = await import(file);
  render(<Component />, { wrapper: Providers });
});
