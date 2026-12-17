#!/usr/bin/env node
// Builds the claude.ai Artifact version of Blocking Studio into dist/artifact/:
// - page body only (claude.ai adds the <html>/<head> skeleton), title and CSS inlined at the top
// - Three.js r160 from cdn.jsdelivr.net (the only script hosts the Artifact CSP allows)
// - the Lova City viewer (index.html) and its modules, the Lova City project and (if present) the local Elements library as supporting files
// Usage: node tools/build-artifact.cjs
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'dist', 'artifact');
const THREE = 'https://cdn.jsdelivr.net/npm/three@0.160.0';

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'src'), { recursive: true });

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); // the Lova City viewer
const version = (html.match(/name="app-version" content="([^"]+)"/) || [])[1] || 'dev';
const style = (html.match(/<style>[\s\S]*?<\/style>/) || [''])[0];
const body = html.split(/<body[^>]*>/)[1].split('</body>')[0]
  .replace(/<script type="module" src="src\/viewer\.js[^"]*"><\/script>/, '');

const modules = fs.readdirSync(path.join(ROOT, 'src')).filter(f => f.endsWith('.js'));
const imports = { three: `${THREE}/build/three.module.js`, 'three/addons/': `${THREE}/examples/jsm/` };
for (const f of modules) {
  fs.copyFileSync(path.join(ROOT, 'src', f), path.join(OUT, 'src', f));
  imports[`./src/${f}`] = `./src/${f}?v=${version}`;
}

const page = `<title>Lova City</title>
<meta name="claude:search" content="A 3D viewer of Lova City, a low-poly neon city at 1:1 scale. Pick a viewpoint, switch between sunset and night, orbit or walk through palm boulevards, towers and a furnished penthouse recording studio. Like a walkable virtual film set.">
<meta name="app-version" content="${version}">
${style}
<script type="importmap">${JSON.stringify({ imports }, null, 2)}</script>
${body.trim()}
<script type="module" src="src/viewer.js?v=${version}"></script>
`;
fs.writeFileSync(path.join(OUT, 'index.html'), page);

const extra = [...fs.readdirSync(path.join(ROOT, 'projects')).filter(f => f.endsWith('.json')).map(f => [`projects/${f}`, 'projects']), ['higgsfield/elements.json', 'higgsfield']];
for (const [rel, dir] of extra) {
  const src = path.join(ROOT, rel);
  if (!fs.existsSync(src)) continue;
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  fs.copyFileSync(src, path.join(OUT, rel));
}
console.log('dist/artifact pronto, versione', version);
console.log(fs.readdirSync(OUT, { recursive: true }).filter(f => /\./.test(f)).join('\n'));
