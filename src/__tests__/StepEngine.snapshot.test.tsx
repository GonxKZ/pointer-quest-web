import React from 'react';
import { render, screen } from '@testing-library/react';
import StepEngine from '../visualization/StepEngine';
import type { Step } from '../visualization/types';

const step: Step = {
  id: 'snap-1',
  title: 'Snapshot',
  description: 'Testing',
  scene: {
    stackBlocks: [{ label: 'int x', color: '#00ff88' }, { label: 'int* px', color: '#00d4ff' }],
    heapBlocks: [{ label: 'int(7)', color: '#ffd166' }],
    pointers: [{ from: 'stack', fromIndex: 1, to: 'heap', toIndex: 0, color: '#00d4ff', type: 'raw' }]
  }
};

test('the diagram of a step does not change by accident', () => {
  render(<StepEngine step={step} width={600} height={300} />);
  expect(screen.getByRole('img', { name: 'Snapshot' })).toMatchSnapshot();
});
