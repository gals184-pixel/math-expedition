// Serves the built game for testing: http://localhost:4173
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
createServer((req, res) => {
  if (req.url === '/walkthrough.js') { res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }); return res.end(readFileSync(join(import.meta.dirname, 'walkthrough.js'))); }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(readFileSync(join(import.meta.dirname, '../dist/math-expedition.html')));
}).listen(4173, 'localhost', () => console.log('http://localhost:4173'));
