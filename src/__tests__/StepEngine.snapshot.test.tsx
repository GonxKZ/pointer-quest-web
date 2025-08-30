import React from 'react';
import { render } from '@testing-library/react';
import StepEngine from '../visualization/StepEngine';

const sampleStep = {
  id: 'snap-1',
  title: 'Snapshot',
  description: 'Testing',
  scene: {
    stackBlocks: [{ label: 'int x', color: '#00ff88' }, { label: 'int* px', color: '#00d4ff' }],
    heapBlocks: [{ label: 'int(7)', color: '#ffd166' }],
    pointers: [{ from: 'stack', fromIndex: 1, to: 'heap', toIndex: 0, color: '#00d4ff', type: 'raw' }]
  }
};

describe('StepEngine SVG snapshot', () => {
  it('renders consistent SVG', () => {
    const { container } = render(<StepEngine step={sampleStep as any} width={600} height={300} />);
    // basic deterministic snapshot of SVG markup
    expect(container.querySelector('svg')!.outerHTML).toMatchSnapshot();
  });
});

