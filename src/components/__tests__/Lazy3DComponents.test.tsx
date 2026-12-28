import React from 'react';
import { render, screen } from '@testing-library/react';
import { AppProvider } from '../../context/AppContext';
import { EducationalPointerSceneWithLoading } from '../Lazy3DComponents';

jest.mock('@react-three/drei', () => ({ Text: () => null, Html: () => null, OrbitControls: () => null }));

test('a scene says what it is loading until it arrives', async () => {
  render(<EducationalPointerSceneWithLoading topic="basic" />, { wrapper: AppProvider });
  expect(screen.getByText('Cargando escena educativa de punteros...')).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'Basic Pointers' }, { timeout: 15_000 })).toBeInTheDocument();
});
