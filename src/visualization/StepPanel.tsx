import React from 'react';
import styled from 'styled-components';
import StepEngine from './StepEngine';
import { generateLessonSteps } from './lessonSteps';

const Panel = styled.div`
  margin: 1rem 0 1.5rem;
  padding: 1rem;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 12px;
  background: rgba(255,255,255,0.04);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.1rem;
  color: #00d4ff;
`;

const Controls = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const Btn = styled.button`
  padding: 0.3rem 0.6rem;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.2);
  background: rgba(255,255,255,0.06);
  color: #fff;
  cursor: pointer;
  &:hover { background: rgba(255,255,255,0.12); }
`;

const Progress = styled.div`
  font-size: 0.9rem;
  color: #b8c5d6;
`;

export default function StepPanel({ lessonId }: { lessonId: number }) {
  const steps = React.useMemo(() => generateLessonSteps(lessonId), [lessonId]);
  const [index, setIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const current = steps[Math.min(Math.max(0, index), steps.length - 1)];
  const [reduced, setReduced] = React.useState(false);

  // Detect reduced motion
  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(!!mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Auto-play
  React.useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setIndex(i => (i + 1) % steps.length), reduced ? 300 : 1200);
    return () => clearTimeout(t);
  }, [playing, index, steps.length, reduced]);

  // Accessibility live region
  const liveRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (liveRef.current) liveRef.current.textContent = `${current.title}: ${current.description}`;
  }, [current]);

  return (
    <Panel aria-label="Visualización paso a paso" role="group">
      <Header>
        <Title>{current.title}</Title>
        <Controls>
          <Btn aria-label="Anterior" onClick={() => setIndex(i => (i - 1 + steps.length) % steps.length)}>⟵</Btn>
          <Btn aria-label={playing ? 'Pausar' : 'Reproducir'} onClick={() => setPlaying(p => !p)}>{playing ? '⏸' : '▶️'}</Btn>
          <Btn aria-label="Reiniciar" onClick={() => { setPlaying(false); setIndex(0); }}>↺</Btn>
          <Btn aria-label="Siguiente" onClick={() => setIndex(i => (i + 1) % steps.length)}>⟶</Btn>
        </Controls>
      </Header>
      <Progress>
        Pasos: {index + 1} / {steps.length}
        <input 
          type="range" min={0} max={steps.length - 1} value={index}
          onChange={e => setIndex(parseInt(e.target.value, 10))}
          aria-label="Barra de progreso de pasos" style={{ width: '100%', marginTop: 6 }}
        />
      </Progress>
      {/* Step markers clickable */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '6px 0' }} aria-label="Marcadores de pasos">
        {steps.map((_, i) => (
          <button key={i} aria-label={`Ir al paso ${i + 1}`} onClick={() => setIndex(i)}
            style={{ width: 10, height: 10, borderRadius: 999, border: 'none', cursor: 'pointer', background: i === index ? '#00d4ff' : '#607d8b' }} />
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1rem', alignItems: 'start' }}>
        <StepEngine step={current} reducedMotion={reduced} />
        <Report step={current} onExport={(fmt) => exportStep(fmt)} />
      </div>
      <div aria-live="polite" aria-atomic="true" style={{ position: 'absolute', left: -9999 }} ref={liveRef} />
    </Panel>
  );
}

function Report({ step, onExport }: { step: any; onExport: (fmt: 'png' | 'pdf') => void }) {
  return (
    <div>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>Informe</div>
      {step.meta?.code && (
        <pre style={{ whiteSpace: 'pre-wrap', background: 'rgba(255,255,255,0.06)', padding: 8, borderRadius: 8 }}>{step.meta.code}</pre>
      )}
      {Array.isArray(step.meta?.warnings) && step.meta!.warnings!.length > 0 && (
        <div style={{ color: '#ff6b6b', marginTop: 8 }}>
          <strong>Avisos:</strong>
          <ul>{step.meta!.warnings!.map((w: string, i: number) => <li key={i}>{w}</li>)}</ul>
        </div>
      )}
      {Array.isArray(step.meta?.tips) && step.meta!.tips!.length > 0 && (
        <div style={{ color: '#00ff88', marginTop: 8 }}>
          <strong>Consejos:</strong>
          <ul>{step.meta!.tips!.map((t: string, i: number) => <li key={i}>{t}</li>)}</ul>
        </div>
      )}
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <Btn onClick={() => onExport('png')} aria-label="Exportar PNG">Export PNG</Btn>
        <Btn onClick={() => onExport('pdf')} aria-label="Exportar PDF">Export PDF</Btn>
      </div>
    </div>
  );
}

function exportStep(fmt: 'png' | 'pdf') {
  const svg = document.querySelector('svg[role="img"]') as SVGSVGElement | null;
  if (!svg) return;
  const xml = new XMLSerializer().serializeToString(svg);
  const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(900, svg.viewBox.baseVal.width || 900);
    canvas.height = Math.max(360, svg.viewBox.baseVal.height || 360);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f0f23';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    if (fmt === 'png') {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'step.png';
      a.click();
    } else {
      // Lazy import jsPDF sólo al exportar
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width, canvas.height] });
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save('step.pdf');
    }
  };
  img.onerror = () => URL.revokeObjectURL(url);
  img.src = url;
}
