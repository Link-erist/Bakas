import { exec } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../dist/', import.meta.url)));
const host = '127.0.0.1';
const port = Number(process.env.BAKAS_PORT || 47629);
const openBrowser = process.platform === 'win32' && process.argv.includes('--open');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + sep)) {
      response.writeHead(403).end();
      return;
    }
    const info = await stat(file);
    if (!info.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Content-Length': info.size });
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    createReadStream(file).on('error', () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end('Page not found.');
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE' && openBrowser && !process.env.BAKAS_PORT) {
    server.listen(0, host);
    return;
  }
  console.error('The local preview could not start:', error.message);
  process.exitCode = 1;
});

server.once('listening', () => {
  const url = 'http://' + host + ':' + server.address().port + '/';
  console.log('Local preview: ' + url);
  if (openBrowser) {
    exec('start "" "' + url + '"', { windowsHide: true }, (error) => {
      if (error) console.error('Open the preview URL above in your browser.');
    });
  }
});

server.listen(port, host);
