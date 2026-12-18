#!/usr/bin/env node
// Renders a film-set sequence frame by frame and muxes it with the song.
// Usage: node tools/film-render.cjs <scene> [--out film/<scene>.mp4] [--w 1920 --h 1080] [--samples 24] [--frames a-b] [--stills 0,48,120]
//   --stills: only those frames as PNG (quick look), no video.
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const sceneId = args[0];
if (!sceneId) { console.error('uso: node tools/film-render.cjs <scena> [--out file.mp4] [--stills 0,48]'); process.exit(1); }
const out = path.resolve(opt('--out', path.join(ROOT, 'film', `${sceneId}.mp4`)));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const srv = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0, '127.0.0.1', async () => {
  const w = opt('--w'), h = opt('--h'), sp = opt('--samples');
  const q = `scene=${encodeURIComponent(sceneId)}${w ? `&w=${w}` : ''}${h ? `&h=${h}` : ''}${sp ? `&samples=${sp}` : ''}`;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://127.0.0.1:${srv.address().port}/film.html?${q}`);
  try {
    await page.waitForFunction(() => window.film, null, { timeout: 30000 });
    await page.evaluate(() => window.film.ready);
    const info = await page.evaluate(() => window.film.info());
    console.log(`${info.title}: ${info.frames} fotogrammi ${info.width}x${info.height} @ ${info.fps} fps · velocità camminata ${info.speeds.filter(Boolean).map(s => s.toFixed(2)).join(', ')} m/s`);
    const save = async (i, file) => { const d = await page.evaluate((i) => window.film.frame(i), i); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
    if (opt('--stills')) {
      const dir = path.dirname(out); fs.mkdirSync(dir, { recursive: true });
      for (const i of opt('--stills').split(',').map(Number)) { const f = path.join(dir, `${sceneId}_${String(i).padStart(4, '0')}.png`); await save(i, f); console.log('→', f); }
    } else {
      const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'film-'));
      const [a, b] = (opt('--frames') || `0-${info.frames - 1}`).split('-').map(Number);
      const t0 = Date.now();
      for (let i = a; i <= b; i++) {
        await save(i, path.join(tmp, `f${String(i - a).padStart(5, '0')}.png`));
        if ((i - a) % 12 === 0) process.stdout.write(`\r${i - a + 1}/${b - a + 1} · ${((Date.now() - t0) / (i - a + 1) / 1000).toFixed(1)} s/fotogramma   `);
      }
      console.log();
      fs.mkdirSync(path.dirname(out), { recursive: true });
      const ff = ['-y', '-loglevel', 'error', '-framerate', String(info.fps), '-i', path.join(tmp, 'f%05d.png')];
      const audio = info.audio && path.join(ROOT, info.audio.file);
      if (audio && fs.existsSync(audio)) {
        // audio.delay: the song starts that many seconds into the sequence (silence before: the prologue).
        const t = info.audio.start + a / info.fps - (info.audio.delay || 0);
        if (t >= 0) ff.push('-ss', String(t), '-i', audio, '-shortest');
        else ff.push('-i', audio, '-af', `adelay=${Math.round(-t * 1000)}:all=1,apad`, '-shortest');
        ff.push('-c:a', 'aac', '-b:a', '256k');
      }
      ff.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out);
      execFileSync('ffmpeg', ff, { stdio: 'inherit' });
      fs.rmSync(tmp, { recursive: true, force: true });
      console.log('→', out);
    }
  } catch (e) { console.error('errore:', e.message); process.exitCode = 1; }
  if (errors.length) console.error(errors.join('\n'));
  await browser.close(); srv.close();
});
