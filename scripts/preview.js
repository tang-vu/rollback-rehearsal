const http = require('node:http');
const path = require('node:path');
const { readFile } = require('node:fs/promises');
const { build } = require('esbuild');
const { handlePanel } = require('../src/panel');

async function main() {
  const panel = path.join(__dirname, '../static/panel');
  const bundle = await build({ entryPoints: [path.join(panel, 'preview.js')], bundle: true, write: false });
  const assets = new Map([['/panel.js', ['text/javascript', bundle.outputFiles[0].contents]]]);
  for (const [route, file, type] of [
    ['/', 'index.html', 'text/html'], ['/panel.css', 'panel.css', 'text/css'], ['/icon.svg', 'icon.svg', 'image/svg+xml']
  ]) assets.set(route, [type, await readFile(path.join(panel, file))]);
  const entries = new Map();
  const store = {
    get: key => entries.get(key),
    replace(key, revision, entry) {
      if ((entries.get(key)?.revision ?? 0) !== revision) throw new Error('The round changed.');
      entries.set(key, entry);
    }
  };
  const server = http.createServer(async (req, res) => {
    if (req.method === 'GET' && assets.has(req.url)) {
      const [type, body] = assets.get(req.url);
      res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' }).end(body);
      return;
    }
    if (req.method !== 'POST' || req.url !== '/session' || req.headers['content-type'] !== 'application/json') {
      res.writeHead(404).end();
      return;
    }
    try {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4096) throw new Error('Request too large.');
      }
      const state = await handlePanel(store, { id: 'preview', key: 'LOCAL-1' }, JSON.parse(body));
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(state));
    } catch (error) {
      res.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: error.message }));
    }
  });
  server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => {
    console.log('Local panel preview: http://127.0.0.1:' + server.address().port);
  });
}
main().catch(error => { console.error(error); process.exitCode = 1; });
