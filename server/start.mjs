import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { createApi } from './api.mjs';

const root = resolve('dist');
const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || '127.0.0.1';
const api = createApi({ ...process.env, development: process.env.DAYMARK_DEV === 'true' });
const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};
createServer((req, res) => api(req, res, () => {
  let file;
  try {
    const url = new URL(req.url, 'http://localhost');
    file = resolve(root, '.' + decodeURIComponent(url.pathname));
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (!file.startsWith(root + sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) {
    if (extname(file)) return res.writeHead(404).end();
    file = resolve(root, 'index.html');
  }
  res.setHeader('Content-Type', (mime[extname(file)] || 'application/octet-stream') + (['.html','.js','.css'].includes(extname(file)) ? '; charset=utf-8' : ''));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const stream = createReadStream(file);
  stream.on('error', () => res.writeHead(404).end('Build the frontend with npm run build first.'));
  stream.pipe(res);
})).listen(port, host, () => console.log(`Daymark running at http://${host}:${port}`));
