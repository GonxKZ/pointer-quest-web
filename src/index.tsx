import React from 'react';
import ReactDOM from 'react-dom/client';
import isPropValid from '@emotion/is-prop-valid';
import { StyleSheetManager } from 'styled-components';
import App from './App';

// Without this, styled-components 6 writes the props of every styled element in the page, and React complains
const shouldForwardProp = (name: string, target: unknown) =>
  typeof target !== 'string' || isPropValid(name);

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <StyleSheetManager shouldForwardProp={shouldForwardProp}>
      <App />
    </StyleSheetManager>
  </React.StrictMode>
);
