import http from 'node:http';
import { readFile } from 'node:fs/promises';

const routes = new Map([
  ['/', ['index.html','text/html']],
  ['/index.html', ['index.html','text/html']],
  ['/src/game.css', ['src/game.css','text/css']],
  ...['game','engine','levels','rules'].map((name) => ['/src/'+name+'.mjs', ['src/'+name+'.mjs','text/javascript']])
]);
const root = new URL('../', import.meta.url);

export function createServer({ token, onStop = () => {} } = {}) {
  return http.createServer(async (req,res) => {
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
    if (req.url === '/__stop' && req.method === 'POST' && token && req.headers.authorization === 'Bearer '+token) {
      res.writeHead(204).end(onStop);
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, {Allow:'GET, HEAD'}).end();
      return;
    }
    const route = routes.get(req.url);
    if (!route) { res.writeHead(404).end(); return; }
    try {
      const body = await readFile(new URL(route[0],root));
      res.writeHead(200, {'Content-Type':route[1]+'; charset=utf-8'});
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch {
      res.writeHead(500).end();
    }
  });
}
