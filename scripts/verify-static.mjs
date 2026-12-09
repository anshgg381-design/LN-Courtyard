import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const HTML_FILES = [
  'index.html',
  'pages/rooms.html',
  'pages/dining.html',
  'pages/events.html',
  'pages/contact.html',
];
const JS_FILES = ['js/booking-logic.js', 'js/animation-math.js', 'js/main.js'];

let errors = [];

// 1. Verify JS files have clean syntax
for (const jsFile of JS_FILES) {
  const abs = path.join(ROOT, jsFile);
  if (!fs.existsSync(abs)) {
    errors.push(`Missing JS file: ${jsFile}`);
    continue;
  }
  try {
    execFileSync(process.execPath, ['--check', abs], { stdio: 'pipe' });
  } catch (err) {
    errors.push(`JS syntax error in ${jsFile}: ${err.stderr?.toString() || err.message}`);
  }
}

// 2. Verify every HTML page exists and all relative href/src assets resolve on disk
for (const htmlFile of HTML_FILES) {
  const abs = path.join(ROOT, htmlFile);
  if (!fs.existsSync(abs)) {
    errors.push(`Missing HTML file: ${htmlFile}`);
    continue;
  }
  const content = fs.readFileSync(abs, 'utf8');
  const dir = path.dirname(abs);
  const refs = [...content.matchAll(/\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]);

  for (const ref of refs) {
    if (
      ref === '' ||
      ref.startsWith('#') ||
      ref.startsWith('http://') ||
      ref.startsWith('https://') ||
      ref.startsWith('tel:') ||
      ref.startsWith('mailto:') ||
      ref.startsWith('data:')
    ) {
      continue;
    }
    const cleanRef = ref.split('#')[0].split('?')[0];
    if (!cleanRef) continue;
    const target = path.resolve(dir, cleanRef);
    if (!fs.existsSync(target)) {
      errors.push(`Broken relative link in ${htmlFile}: "${ref}" -> ${path.relative(ROOT, target)}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Static site verification failed:');
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}

console.log(`Static verification passed: ${HTML_FILES.length} HTML pages, ${JS_FILES.length} JS modules, all relative assets verified.`);
