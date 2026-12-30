import styled from 'styled-components';
import { useApp } from '../context/AppContext';
import { Actions, Button } from './controls';
import type { StorageProblem } from './storage';

const texts = {
  en: {
    blocked: {
      title: 'Your progress is not being saved',
      detail:
        'This browser does not let the page store anything, so what you do is lost when you close it. Allow the data of this site in the settings of the browser.',
    },
    full: {
      title: 'There is no room to save your progress',
      detail:
        'The storage of the browser is full. What you have done since then is lost when you close the page. In “Data” you can delete old backups to make room.',
    },
    newer: {
      title: 'This page is out of date',
      detail:
        'Your progress was saved by a newer version of the application. Reload the page to use it: until then, nothing is saved.',
    },
    download: 'Download a copy',
    close: 'Close the notice',
  },
  es: {
    blocked: {
      title: 'Tu progreso no se está guardando',
      detail:
        'Este navegador no deja que la página guarde nada, así que lo que hagas se pierde al cerrarla. Permite los datos de este sitio en los ajustes del navegador.',
    },
    full: {
      title: 'No queda sitio para guardar tu progreso',
      detail:
        'El almacenamiento del navegador está lleno. Lo que has hecho desde entonces se pierde al cerrar la página. En «Datos» puedes borrar copias antiguas para hacer sitio.',
    },
    newer: {
      title: 'Esta página se ha quedado antigua',
      detail:
        'Tu progreso lo guardó una versión más nueva de la aplicación. Recarga la página para usarla: hasta entonces no se guarda nada.',
    },
    download: 'Descargar una copia',
    close: 'Cerrar el aviso',
  },
};

const Box = styled.div`
  display: grid;
  gap: 0.75rem;
  margin-top: 1rem;
  padding: 1rem;
  border: 2px solid ${({ theme }) => theme.colors.border.warning};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  /* The dark theme has no opaque surface, and this can be on top of a lesson */
  background: ${({ theme }) => theme.colors.text.inverse};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const FloatingBox = styled(Box)`
  position: fixed;
  z-index: ${({ theme }) => theme.zIndex.toast};
  right: 1rem;
  bottom: 1rem;
  /* The button of the keyboard shortcuts is on the left */
  left: 6rem;
  max-width: 34rem;
`;

interface StorageNoticeProps {
  problem: StorageProblem;
  /** Only when there is something that would be lost. */
  onDownload?: () => void;
  /** With it, the notice floats over any page. Without it, it is part of the one that shows it. */
  onClose?: () => void;
}

export default function StorageNotice({ problem, onDownload, onClose }: StorageNoticeProps) {
  const text = texts[useApp().state.language];
  const Container = onClose ? FloatingBox : Box;
  return (
    <Container role="alert">
      <strong>{text[problem].title}</strong>
      <p>{text[problem].detail}</p>
      <Actions>
        {onDownload && (
          <Button type="button" onClick={onDownload}>
            {text.download}
          </Button>
        )}
        {onClose && (
          <Button type="button" onClick={onClose}>
            {text.close}
          </Button>
        )}
      </Actions>
    </Container>
  );
}
