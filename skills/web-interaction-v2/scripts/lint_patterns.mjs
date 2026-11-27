#!/usr/bin/env node
// lint_patterns.mjs — check every patterns/*.md against the template (for contributors).
//   node scripts/lint_patterns.mjs
// Checks: required headings, every ```js block parses (node --check), named imports from the
// starter modules exist, patterns/index.md links every pattern file. Exit 1 on errors.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'patterns');
const starter = path.join(root, 'assets', 'starter');
const HEADINGS = ['## Story contract', '## Anatomi', '## Angka dari referensi → CONFIG', '## Tangga teknik',
  '## Level kreativitas', '## Aset', '## Markup', '## Inti kode', '## Mobile, touch & reduced-motion', '## Jebakan'];

const exportsOf = (file) => {
  const src = fs.readFileSync(path.join(starter, file), 'utf8');
  const names = new Set();
  for (const m of src.matchAll(/export\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z0-9_$]+)/g)) names.add(m[1]);
  return names;
};
const modules = Object.fromEntries(['motion-core.js', 'kit.js', 'pointer-kit.js', 'split.js'].map((f) => [f, exportsOf(f)]));

const errors = [];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wiv2-lint-'));
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_') && f !== 'index.md');
const index = fs.readFileSync(path.join(dir, 'index.md'), 'utf8');

for (const f of files) {
  const md = fs.readFileSync(path.join(dir, f), 'utf8');
  HEADINGS.forEach((h) => { if (!md.includes('\n' + h)) errors.push(`${f}: missing heading "${h}"`); });
  if (!index.includes(`(${f})`)) errors.push(`${f}: not linked from patterns/index.md`);
  [...md.matchAll(/```js\n([\s\S]*?)```/g)].forEach((m, i) => {
    const code = m[1];
    const file = path.join(tmp, `${f}.${i}.mjs`);
    fs.writeFileSync(file, code);
    try { execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' }); }
    catch (e) { errors.push(`${f}: js block ${i + 1} does not parse: ${String(e.stderr).split('\n').find((l) => /Error/.test(l)) || ''}`); }
    for (const im of code.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/([\w-]+\.js)['"]/g)) {
      const mod = modules[im[2]];
      if (!mod) { errors.push(`${f}: imports unknown local module ./${im[2]}`); continue; }
      im[1].split(',').map((s) => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)
        .forEach((n) => { if (!mod.has(n)) errors.push(`${f}: ./${im[2]} has no export "${n}"`); });
    }
  });
}
for (const m of index.matchAll(/\]\(([\w-]+\.md)\)/g)) {
  if (!fs.existsSync(path.join(dir, m[1]))) errors.push(`index.md links ${m[1]}, which does not exist`);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${files.length} pattern files · ${errors.length} error(s)`);
errors.forEach((e) => console.log('  ✗ ' + e));
process.exit(errors.length ? 1 : 0);
