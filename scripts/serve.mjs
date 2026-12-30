// A tiny static server for previewing dist/ the way Vercel serves it: clean URLs, compression and
// 404.html. No dependencies.
//
//   node scripts/build-pages.mjs && node scripts/serve.mjs           http://localhost:8000
//   node scripts/serve.mjs --port 8123 --dir some/other/build
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };
const TEXT = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.xml', '.txt', '.webmanifest']);

export function serve(dir, port = 8000) {
  const base = path.resolve(dir), cache = new Map();
  const find = (p) => {
    const at = path.join(base, p);
    if (at !== base && !at.startsWith(base + path.sep)) return null;
    for (const f of [at, at + '.html', path.join(at, 'index.html')]) if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
    return null;
  };
  const server = http.createServer((req, res) => {
    let p;
    try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    let file = find(p), status = 200;
    if (!file) { file = find('/404.html'); status = 404; if (!file) { res.writeHead(404).end('Not found'); return; } }
    const ext = path.extname(file), accept = req.headers['accept-encoding'] || '';
    const enc = TEXT.has(ext) ? (/\bbr\b/.test(accept) ? 'br' : /\bgzip\b/.test(accept) ? 'gzip' : '') : '';
    const key = file + enc + fs.statSync(file).mtimeMs;
    let body = cache.get(key);
    if (!body) {
      const raw = fs.readFileSync(file);
      body = enc === 'br' ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }) : enc === 'gzip' ? zlib.gzipSync(raw) : raw;
      cache.set(key, body);
    }
    res.writeHead(status, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Content-Length': body.length, ...(enc ? { 'Content-Encoding': enc, Vary: 'Accept-Encoding' } : {}), 'Cache-Control': 'public, max-age=0, must-revalidate', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : body);
  });
  return new Promise((done) => server.listen(port, () => done(server)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (name, d) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : d; };
  const port = +arg('--port', 8000), dir = arg('--dir', path.join(ROOT, 'dist'));
  await serve(dir, port);
  console.log(`Serving ${dir} at http://localhost:${port}`);
}
