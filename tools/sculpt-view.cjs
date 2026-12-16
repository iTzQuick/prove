#!/usr/bin/env node
// Looks at a sculpt: renders a model of src/sculpt-library.js (by name) or a model JSON file from four views
// into one PNG, with a 1 m grid and a 1.8 m person for scale, and prints its real size in metres.
// Usage: node tools/sculpt-view.cjs <name|model.json> [--out view.png] [--no-person]
//        node tools/sculpt-view.cjs --list
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const target = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--out');
const out = path.resolve(opt('--out', `sculpt-${path.basename(target || 'list', '.json')}.png`));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const srv = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/tools/sculpt-view.html`);
  try {
    await page.waitForFunction(() => window.ready, null, { timeout: 15000 });
    if (args.includes('--list')) { console.log((await page.evaluate(() => window.sculptNames())).join('\n')); }
    else {
      const opts = { person: !args.includes('--no-person') };
      const info = target.endsWith('.json')
        ? await page.evaluate(([m, o]) => window.renderModel(m, o), [JSON.parse(fs.readFileSync(target, 'utf8')), opts])
        : await page.evaluate(([n, o]) => window.renderNamed(n, o), [target, opts]);
      await page.locator('canvas').screenshot({ path: out });
      console.log(`${target}: ${info.size.join(' x ')} m (L x A x P) → ${out}`);
    }
  } catch (e) { console.error('errore:', e.message); process.exitCode = 1; }
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  await browser.close(); srv.close();
});
