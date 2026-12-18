#!/usr/bin/env node
// Boundary lint: only files under src/orders/ may import src/store/.
// No dependencies. Node.js 18+.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const storeDir = path.join(srcDir, 'store');
const importPattern = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(mjs|js|cjs)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const violations = [];
for (const file of walk(srcDir)) {
  const rel = path.relative(srcDir, file).split(path.sep).join('/');
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(importPattern)) {
    const specifier = match[1] || match[2];
    if (!specifier?.startsWith('.')) continue;
    const target = path.resolve(path.dirname(file), specifier);
    const importsStore = target === storeDir || target.startsWith(storeDir + path.sep);
    if (importsStore && !rel.startsWith('orders/')) {
      violations.push(`${rel}: only files under src/orders/ may import src/store/ (found "${specifier}")`);
    }
  }
}

if (violations.length > 0) {
  for (const violation of violations) console.error(`lint: ${violation}`);
  process.exit(1);
}
console.log('lint: ok — only src/orders/ imports src/store/');
