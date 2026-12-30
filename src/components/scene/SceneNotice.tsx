import { useState } from 'react';
import styled from 'styled-components';
import { useApp } from '../../context/AppContext';

const texts = {
  en: {
    noWebGL: 'This browser has no WebGL, or has it turned off, so it cannot draw this 3D scene.',
    failed: 'This 3D scene stopped because of an error.',
    rest: 'The rest of the page works without it.',
  },
  es: {
    noWebGL:
      'Este navegador no tiene WebGL, o lo tiene desactivado, y no puede dibujar esta escena 3D.',
    failed: 'Esta escena 3D se ha parado por un error.',
    rest: 'El resto de la página funciona sin ella.',
  },
};

function hasWebGL() {
  const canvas = document.createElement('canvas');
  return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
}

const Notice = styled.div`
  position: absolute;
  inset: 0;
  overflow-y: auto;
  padding: 1rem;
  border: 1px dashed currentColor;
`;

/** What takes the place of a scene that cannot be drawn. */
export default function SceneNotice({
  label,
  description,
}: {
  label: string;
  description: string | undefined;
}) {
  const text = texts[useApp().state.language];
  const [supported] = useState(hasWebGL);
  return (
    <Notice>
      <p>
        {supported ? text.failed : text.noWebGL} {text.rest}
      </p>
      <p>
        <strong>{label}.</strong> {description}
      </p>
    </Notice>
  );
}
