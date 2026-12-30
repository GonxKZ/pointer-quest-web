import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';

// One second, the default, is not enough on a slow machine while other test files run
configure({ asyncUtilTimeout: 15_000 });

// What the components expect from a browser and jsdom does not have
Object.defineProperty(window, 'speechSynthesis', {
  value: {
    speak: () => {},
    cancel: () => {},
    getVoices: () => [],
  },
  writable: true,
});

window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

Element.prototype.scrollIntoView = () => {};

// jsdom has this one, but there the system always prefers the light theme
window.matchMedia = (query) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent: () => false,
});
