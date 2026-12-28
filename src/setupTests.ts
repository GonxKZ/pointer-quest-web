// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';
import './setupTestsPolyfills';

// One second, the default, is not enough on a slow machine while other test files run
configure({ asyncUtilTimeout: 15_000 });
