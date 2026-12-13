// Local play server: serves game/ on http://localhost:8080 with the
// Node standard library only. Development aid, not part of the entry.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), 'game');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
createServer((req, res) => {
  const path = normalize(join(root, (req.url || '/').split('?')[0] === '/' ? 'index.html' : (req.url || '').split('?')[0]));
  if (!path.startsWith(root) || !existsSync(path)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
  res.end(readFileSync(path));
}).listen(8080, () => console.log('KALEIDOTIDE at http://localhost:8080'));
