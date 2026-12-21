import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../dist', import.meta.url)));
const port = Number(process.env.PORT || process.argv[2] || 4173);
const host = process.env.HOST || '127.0.0.1';
const canonicalEntry = '/index/index.html';
const entryAliases = new Set(['/', '/index', '/index/', '/index.html']);

const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function decodePath(urlPath) {
  try {
    return decodeURIComponent((urlPath || '/').split('?')[0]);
  } catch {
    return null;
  }
}

function safePath(decoded) {
  const relative = decoded.replace(/^\/+/, '');
  const resolved = resolve(root, normalize(relative));
  if (resolved !== root && !resolved.startsWith(root + sep)) return null;
  return resolved;
}

if (!existsSync(root)) {
  console.error('dist/ fehlt. Zuerst npm run build:dist ausführen.');
  process.exit(1);
}

const server = createServer((req, res) => {
  const decoded = decodePath(req.url);
  if (decoded === null) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bad request');
    return;
  }

  if (entryAliases.has(decoded)) {
    res.writeHead(302, { Location: canonicalEntry }).end();
    return;
  }

  const filePath = safePath(decoded);
  if (!filePath) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  let target = filePath;
  if (existsSync(target) && statSync(target).isDirectory()) {
    target = join(target, 'index.html');
  }

  if (!existsSync(target) || !statSync(target).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
    return;
  }

  res.writeHead(200, { 'Content-Type': types[extname(target)] || 'application/octet-stream' });
  createReadStream(target).pipe(res);
});

server.listen(port, host, () => {
  console.log(`Dist läuft unter http://${host}:${port}${canonicalEntry}`);
});
