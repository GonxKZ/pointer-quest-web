// What the components expect from a browser and jsdom does not have
import { setupJestCanvasMock } from 'jest-canvas-mock';

Object.defineProperty(window, 'speechSynthesis', {
  value: {
    speak: () => {},
    cancel: () => {},
    getVoices: () => [],
  },
  writable: true,
});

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

window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

Element.prototype.scrollIntoView = () => {};

// Jest empties every mock before each test, and this canvas is made of them
beforeEach(() => setupJestCanvasMock());
