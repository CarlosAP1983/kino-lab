import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const root = resolve('public'),
  types = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.webmanifest': 'application/manifest+json',
    '.png': 'image/png',
    '.md': 'text/markdown'
  };

http
  .createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const file = resolve(root, '.' + (path === '/' ? '/index.html' : path));

      if (!file.startsWith(root + sep)) throw Error('Ruta inválida');

      const bytes = await readFile(file);

      res.writeHead(200, {
        'Content-Type': types[extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-cache'
      });
      res.end(bytes);
    } catch {
      res.writeHead(404);
      res.end('No encontrado');
    }
  })
  .listen(8080, '127.0.0.1', () =>
    console.log('Kino Lab: http://localhost:8080 — Ctrl+C para detener')
  );