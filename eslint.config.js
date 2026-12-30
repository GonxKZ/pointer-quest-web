import { fileURLToPath } from 'node:url';
import js from '@eslint/js';
import vitest from '@vitest/eslint-plugin';
import { defineConfig, globalIgnores, includeIgnoreFile } from 'eslint/config';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import testingLibrary from 'eslint-plugin-testing-library';
import globals from 'globals';
import ts from 'typescript-eslint';

// What breaks these rules since before they came is counted in eslint-suppressions.json.
// It only lets that through: anything new has to pass, also in those files
export default defineConfig(
  includeIgnoreFile(fileURLToPath(new URL('.gitignore', import.meta.url))),
  // npm run build:wasm writes src/wasm
  globalIgnores(['src/wasm/', 'src_backup_20250827_051648/']),
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
    rules: {
      // Create React App checked these too. Neither TypeScript nor the recommended sets do
      'array-callback-return': 'error',
      eqeqeq: ['error', 'smart'],
      'no-eval': 'error',
      'no-extend-native': 'error',
      'no-implied-eval': 'error',
      'no-loop-func': 'error',
      'no-new-func': 'error',
      'no-new-wrappers': 'error',
      'no-script-url': 'error',
      'no-self-compare': 'error',
      'no-sequences': 'error',
      'no-template-curly-in-string': 'error',
      'no-throw-literal': 'error',
    },
  },
  {
    files: ['public/**'],
    languageOptions: { globals: globals.serviceworker },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [ts.configs.recommended],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [jsxA11y.flatConfigs.recommended],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'no-console': 'error',
      // Every page has these, so TypeScript does not see that a variable of that name is missing
      'no-restricted-globals': [
        'error',
        ...'blur close closed event external focus frames history length location name'.split(' '),
        ...'open opener origin parent print screen scroll self status stop toolbar top'.split(' '),
      ],
    },
  },
  {
    files: ['src/lessons/**'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: 'Whoever reads the lesson takes the number for a measurement.',
        },
      ],
    },
  },
  {
    files: ['src/**/*.test.{ts,tsx}'],
    extends: [vitest.configs.recommended, testingLibrary.configs['flat/react']],
  },
  {
    // They have directives that no longer silence anything, and the file of suppressions cannot count those
    files: [
      'src/components/{AccessibilityAuditor,SkipNavigation}.tsx',
      'src/utils/{accessibility-testing,contrastChecker,pwaUtils,studentProgress}.ts',
    ],
    linterOptions: { reportUnusedDisableDirectives: 'off' },
  },
);
