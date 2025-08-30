import React from 'react';
// @ts-ignore - animejs doesn't ship TS types in this path
import anime from 'animejs/lib/anime.es.js';

type Block = { label: string; color: string };
type Pointer = { from: 'stack' | 'heap'; fromIndex: number; to: 'stack' | 'heap'; toIndex: number; color?: string; type?: 'raw' | 'unique' | 'shared' | 'weak' };

export type Scene = {
  stackBlocks?: Block[];
  heapBlocks?: Block[];
  pointers?: Pointer[];
};

export type Step = {
  id: string;
  title: string;
  description: string;
  scene: Scene;
};

export interface StepEngineProps {
  step: Step;
  width?: number;
  height?: number;
  reducedMotion?: boolean;
}

// Small helper to position blocks on two columns (stack left, heap right)
function layout(scene: Scene, width: number) {
  const leftX = width * 0.2;
  const rightX = width * 0.75;
  const vGap = 48;
  const startY = 80;

  const stack = (scene.stackBlocks ?? []).map((b, i) => ({
    ...b,
    x: leftX,
    y: startY + i * vGap,
  }));
  const heap = (scene.heapBlocks ?? []).map((b, i) => ({
    ...b,
    x: rightX,
    y: startY + i * vGap,
  }));

  const pointers = (scene.pointers ?? []).map(p => {
    const srcArr = p.from === 'stack' ? stack : heap;
    const dstArr = p.to === 'stack' ? stack : heap;
    const s = srcArr[Math.min(Math.max(0, p.fromIndex), srcArr.length - 1)] || { x: leftX, y: startY };
    const t = dstArr[Math.min(Math.max(0, p.toIndex), dstArr.length - 1)] || { x: rightX, y: startY };

    const midX = (s.x + t.x) / 2;
    const cpx1 = midX; // simple curved connector
    const cpy1 = s.y - 30;
    const cpx2 = midX;
    const cpy2 = t.y + 30;

    const d = `M ${s.x + 70} ${s.y} C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${t.x - 70} ${t.y}`;
    return { d, color: p.color || '#00d4ff', type: p.type || 'raw' };
  });

  return { stack, heap, pointers };
}

export const StepEngine: React.FC<StepEngineProps> = ({ step, width = 900, height = 360, reducedMotion }) => {
  const { stack, heap, pointers } = layout(step.scene, width);
  const containerRef = React.useRef<SVGSVGElement | null>(null);

  React.useEffect(() => {
    if (!containerRef.current) return;
    const root = containerRef.current;

    // Animate blocks (scale/opacity)
    anime({
      targets: root.querySelectorAll('[data-block]'),
      opacity: [{ value: 0, duration: 0 }, { value: 1, duration: reducedMotion ? 0 : 250 }],
      scale: reducedMotion ? 1 : [0.95, 1],
      easing: 'easeOutQuad',
      duration: reducedMotion ? 0 : 300,
      delay: reducedMotion ? 0 : anime.stagger(60)
    });

    // Animate pointers drawing
    const paths = root.querySelectorAll('path[data-pointer]');
    paths.forEach((el) => {
      const pathEl = el as SVGPathElement;
      const length = (pathEl.getTotalLength && pathEl.getTotalLength()) || 1;
      pathEl.setAttribute('stroke-dasharray', String(length));
      pathEl.setAttribute('stroke-dashoffset', String(length));
    });
    anime({
      targets: paths,
      strokeDashoffset: reducedMotion ? 0 : [anime.setDashoffset as unknown as number, 0],
      easing: 'easeInOutSine',
      duration: reducedMotion ? 0 : 500,
      delay: reducedMotion ? 0 : anime.stagger(100)
    });

    return () => anime.remove(root);
  }, [step.id, reducedMotion]);

  return (
    <svg ref={containerRef} viewBox={`0 0 ${width} ${height}`} width="100%" height="auto" role="img" aria-label={step.title}>
      <defs>
        <linearGradient id="blockGlow" x1="0" x2="1">
          <stop offset="0%" stopColor="#ffffff20" />
          <stop offset="100%" stopColor="#ffffff00" />
        </linearGradient>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#00d4ff" />
        </marker>
      </defs>

      {/* Columns titles */}
      <text x={width * 0.2} y={32} fill="#00ff88" fontSize="16" textAnchor="middle">STACK</text>
      <text x={width * 0.75} y={32} fill="#ffd166" fontSize="16" textAnchor="middle">HEAP</text>

      {/* Blocks */}
      {stack.map((b, i) => (
        <g key={`s-${i}`} transform={`translate(${b.x - 60}, ${b.y - 18})`} data-block>
          <rect width="120" height="36" rx="8" fill={b.color} opacity="0.9">
            <animate attributeName="opacity" from="0" to="0.9" dur="200ms" fill="freeze" />
          </rect>
          <rect width="120" height="36" rx="8" fill="url(#blockGlow)" />
          <text x="60" y="22" fill="#000" fontSize="12" textAnchor="middle">{b.label}</text>
        </g>
      ))}
      {heap.map((b, i) => (
        <g key={`h-${i}`} transform={`translate(${b.x - 60}, ${b.y - 18})`} data-block>
          <rect width="120" height="36" rx="8" fill={b.color} opacity="0.9">
            <animate attributeName="opacity" from="0" to="0.9" dur="200ms" fill="freeze" />
          </rect>
          <rect width="120" height="36" rx="8" fill="url(#blockGlow)" />
          <text x="60" y="22" fill="#000" fontSize="12" textAnchor="middle">{b.label}</text>
        </g>
      ))}

      {/* Pointers (draw animation) */}
      {pointers.map((p, i) => (
        <path
          key={`p-${i}`}
          d={p.d}
          stroke={p.color}
          fill="none"
          strokeWidth={3}
          markerEnd="url(#arrow)"
          data-pointer
        >
          {/* animated with anime.js */}
        </path>
      ))}

      {/* Meta overlays (refcounts, notes) */}
      {step.meta?.refCountA !== undefined && (
        <text x={width - 160} y={28} fill="#ffffff" fontSize="12">refcount A: {step.meta.refCountA}</text>
      )}
      {step.meta?.refCountB !== undefined && (
        <text x={width - 160} y={46} fill="#ffffff" fontSize="12">refcount B: {step.meta.refCountB}</text>
      )}
    </svg>
  );
};

export default StepEngine;
