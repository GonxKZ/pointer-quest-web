#!/usr/bin/env node
/*
 Pointer Quest Web – Repo Doctor
 Escanea patrones de errores comunes y sugiere la corrección.
 No modifica ficheros; solo reporta y sale con código 0.
*/

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');

/** Recorrer árbol de ficheros */
function walk(dir, filter = () => true, acc = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, filter, acc);
    else if (filter(p)) acc.push(p);
  }
  return acc;
}

function read(file) { return fs.readFileSync(file, 'utf8'); }

const files = walk(SRC, p => /\.(tsx?|jsx)$/.test(p));

const checks = [
  {
    name: 'SectionTitle.level',
    regex: /<\s*SectionTitle[^>]*\blevel\s*=\s*\{/g,
    message: 'SectionTitle no admite prop "level". Usa <SectionTitle>…</SectionTitle> a secas.'
  },
  {
    name: 'Drei Line misuse (geometry prop)',
    regex: /<\s*line\b[^>]*\bgeometry\s*=\s*\{/g,
    message: 'Evita <line geometry={...}>. Usa <Line points={[v1,v2]} /> de @react-three/drei.'
  },
  {
    name: 'PerformanceComparison.metrics',
    regex: /<\s*PerformanceComparison[^>]*\bmetrics\s*=\s*\{/g,
    message: 'PerformanceComparison no admite "metrics". Usa <PerformanceMonitor metrics={[...]}/> o approaches=[...].'
  },
  {
    name: 'PerformanceComparison.scenarios (sin title)',
    regex: /<\s*PerformanceComparison(?![\s\S]*\btitle=)[^>]*\b(approaches|scenarios)\s*=\s*\{/g,
    message: 'Añade title="…" al PerformanceComparison.'
  },
  {
    name: 'LessonLayout.description',
    regex: /<\s*LessonLayout[^>]*\bdescription\s*=\s*\{/g,
    message: 'LessonLayout no tiene prop description. Mueve el texto a un <p> dentro del layout.'
  },
  {
    name: 'LearningObjectives.language',
    regex: /<\s*LearningObjectives[^>]*\blanguage\s*=\s*\{/g,
    message: 'LearningObjectives no admite prop language. Pasa solo objectives (string[] o LearningObjective[]).'
  },
  {
    name: 'AccessibilityAnnouncer incorrect usage',
    regex: /\bAccessibilityAnnouncer\s*\(\s*\)/g,
    message: 'Usa AccessibilityAnnouncerClass.getInstance() en vez de llamar AccessibilityAnnouncer().' 
  },
  {
    name: 'Console in src (prefer logger)',
    regex: /(^|[^a-zA-Z])console\.(log|warn|error|info|debug)\s*\(/g,
    message: 'Evita console.*; usa utils/logger (se silencia fuera de development).'
  }
];

let issues = [];

for (const file of files) {
  const content = read(file);
  for (const chk of checks) {
    if (chk.regex.test(content)) {
      issues.push({ file, check: chk.name, hint: chk.message });
    }
  }
}

if (issues.length === 0) {
  console.log('✅ Doctor: No pattern issues found.');
} else {
  console.log(`⚠️ Doctor: Found ${issues.length} potential issue(s):\n`);
  const grouped = issues.reduce((m, it) => {
    (m[it.file] ||= []).push(it);
    return m;
  }, {});
  for (const [file, list] of Object.entries(grouped)) {
    console.log(`• ${path.relative(ROOT, file)}`);
    for (const it of list) {
      console.log(`  - [${it.check}] ${it.hint}`);
    }
  }
  console.log('\nSugerencias: revisa DEVELOPMENT_GUIDE.md para correcciones rápidas.');
}

process.exit(0);

