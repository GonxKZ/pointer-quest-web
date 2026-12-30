import type { ExportFile } from './validation';

/** Hands a text to the browser as a file to download. */
export function download(name: string, content: string): void {
  const type = name.endsWith('.json') ? 'application/json' : 'text/plain';
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Some browsers read the address after the click has ended
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function downloadProgress(file: ExportFile): void {
  // Swedish writes the dates like this: 2026-12-30
  const day = file.exportedAt.toLocaleDateString('sv');
  download(`pointer-quest-${day}.json`, JSON.stringify(file, null, 2));
}

/** `file.text()` would do, but the browser of the unit tests does not have it. */
export const readText = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
