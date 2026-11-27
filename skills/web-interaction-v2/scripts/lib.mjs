// lib.mjs — helpers for check.mjs: a tiny static server (with Range support, so
// <video> seeking works) and a Playwright loader that uses the installed Google Chrome.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.hdr': 'application/octet-stream', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain', '.wasm': 'application/wasm',
};

/** Serve a folder on a free port. Returns { url, close }. */
export function serve(root) {
  root = path.resolve(root);
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(root, p);
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404).end('not found'); return; }
    const size = fs.statSync(file).size;
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range) {
      const start = range[1] ? +range[1] : size - +range[2];
      const end = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': 'no-cache' });
      fs.createReadStream(file, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
      fs.createReadStream(file).pipe(res);
    }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => {
    resolve({ url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() });
  }));
}

/** A folder path becomes a served URL; a URL is used as is. */
export async function resolveTarget(target) {
  if (/^https?:\/\//.test(target)) return { url: target, close: () => {} };
  if (!fs.existsSync(target)) throw new Error(`not found: ${target}`);
  const dir = fs.statSync(target).isDirectory() ? target : path.dirname(target);
  const s = await serve(dir);
  const page = fs.statSync(target).isDirectory() ? '' : path.basename(target);
  return { url: s.url + page, close: s.close };
}

const PW_VERSION = '1.65.1';
/** Load playwright(-core). Installs playwright-core once into ~/.cache/web-interaction-v2 if missing. */
export async function loadChromium() {
  for (const name of ['playwright', 'playwright-core']) {
    try { return (await import(name)).chromium; } catch {}
  }
  const home = process.env.WIV2_HOME || path.join(os.homedir(), '.cache', 'web-interaction-v2');
  const req = createRequire(path.join(home, 'package.json'));
  try { return req('playwright-core').chromium; } catch {}
  if (process.env.WIV2_NO_INSTALL) {
    console.error(`playwright-core missing. Run once: npm i --prefix "${home}" playwright-core@${PW_VERSION}`);
    process.exit(2);
  }
  console.error(`[setup] installing playwright-core@${PW_VERSION} into ${home} (one time, ~10 MB, uses your Google Chrome)…`);
  fs.mkdirSync(home, { recursive: true });
  execSync(`npm i --silent --no-audit --no-fund --prefix "${home}" playwright-core@${PW_VERSION}`, { stdio: 'inherit' });
  return req('playwright-core').chromium;
}

/** Launch the installed Google Chrome (falls back to Playwright's Chromium if present). */
export async function launch(chromium, { headed = false } = {}) {
  const args = ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'];
  try {
    return await chromium.launch({ channel: 'chrome', headless: !headed, args });
  } catch (e) {
    try { return await chromium.launch({ headless: !headed, args }); }
    catch { throw new Error(`Could not start Chrome. Install Google Chrome, or run: npx playwright@${PW_VERSION} install chromium\n${e.message}`); }
  }
}

export function parseArgs(argv, defaults = {}) {
  const out = { _: [], ...defaults };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { out._.push(a); continue; }
    const [k, v] = a.slice(2).split('=');
    if (v !== undefined) out[k] = v;
    else if (argv[i + 1] && !argv[i + 1].startsWith('--')) out[k] = argv[++i];
    else out[k] = true;
  }
  return out;
}
