// Builds public/resume.pdf from scripts/resume.html with headless Chrome.
// Usage: npm run resume   (set CHROME=/path/to/chrome if it isn't found)
import { execFileSync } from 'node:child_process';
import { existsSync, globSync } from 'node:fs';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const candidates = [
  process.env.CHROME,
  ...globSync(`${homedir()}/.cache/ms-playwright/chromium-*/chrome-linux*/chrome`).sort().reverse(),
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/snap/bin/chromium',
].filter(Boolean);
const chrome = candidates.find((c) => existsSync(c));
if (!chrome) throw new Error('Chrome not found — set CHROME=/path/to/chrome');

execFileSync(chrome, [
  '--headless',
  '--disable-gpu',
  '--no-pdf-header-footer',
  `--print-to-pdf=${root}public/resume.pdf`,
  `file://${root}scripts/resume.html`,
], { stdio: 'inherit' });
console.log('Wrote public/resume.pdf');
