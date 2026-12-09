import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const STATIC_ENTRIES = ['index.html', 'pages', 'css', 'js', 'assets'];

// 1. Run static verification first (syntax + relative link/asset checks)
execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'verify-static.mjs')], {
  stdio: 'inherit',
});

// 2. Clean and rebuild dist/ containing only public static site assets
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

for (const entry of STATIC_ENTRIES) {
  const src = path.join(ROOT, entry);
  const dest = path.join(DIST, entry);
  if (!fs.existsSync(src)) {
    console.error(`Missing required static entry: ${entry}`);
    process.exit(1);
  }
  fs.cpSync(src, dest, { recursive: true });
}

console.log('Static build complete: dist/ populated with index.html, pages/, css/, js/, and assets/.');
