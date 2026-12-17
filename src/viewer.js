// Lova City viewer: shows the city built in Blocking Studio and nothing else.
// Ready-made viewpoints (the shots of projects/lova.blocking.json), sunset or night, orbit or walk.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildObject } from './objects.js';
import { focalToVFov } from './anim.js';

const D2R = Math.PI / 180;
const $ = (s) => document.querySelector(s);
const touch = matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('touch', touch);

// Italian names of the viewpoints, by shot id.
const VIEW_NAMES = {
  SC01_SH01: 'Boulevard al tramonto', SC01_SH02: 'Vista aerea', SC01_SH03: 'Neon Street di notte',
  SC01_SH04: 'Studio di registrazione', SC01_SH05: 'Terrazza sul tetto', SC01_SH06: 'Camera rosa',
  SC01_SH07: 'Dal marciapiede', SC01_SH08: 'Ingresso dello studio', SC01_SH09: 'Cabina di registrazione', SC01_SH10: 'Salotto e biliardo', SC01_SH11: 'Sala, cucina e pranzo', SC01_SH12: 'Villa con piscina',
};

// ------------------------------------------------------------------ three
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(touch ? 1.5 : 2, devicePixelRatio));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#2a1a3a');
const hemi = new THREE.HemisphereLight('#dfe6ff', '#6a6258', 1.0);
const key = new THREE.DirectionalLight('#ffffff', 2.5);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
scene.add(hemi, key, key.target);

const camera = new THREE.PerspectiveCamera(50, 1, 0.15, 9500);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, screenSpacePanning: false, minDistance: 0.5, maxDistance: 3000 });

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// ------------------------------------------------------------------ light
// A shot's light is given relative to its camera (az 0 = from the camera, 180 = backlight):
// turn it into a fixed world direction so it stays put while you look around.
let sun = { dir: new THREE.Vector3(0, 0.1, -1).normalize(), L: { intensity: 2.6, color: '#ffae6e', fill: 0.55 } };
function sunFrom(L, cam) {
  const back = new THREE.Vector3(cam.p[0] - cam.target[0], 0, cam.p[2] - cam.target[2]).normalize();
  if (back.lengthSq() < 0.1) back.set(0, 0, 1);
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), back).normalize().negate();
  const a = L.az * D2R, e = L.el * D2R;
  const flat = back.multiplyScalar(Math.cos(a)).add(right.multiplyScalar(Math.sin(a))).normalize();
  return { dir: flat.multiplyScalar(Math.cos(e)).add(new THREE.Vector3(0, Math.sin(e), 0)).normalize(), L };
}
const focus = new THREE.Vector3();
function updateLight() {
  if (mode === 'walk') focus.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(15));
  else focus.copy(controls.target);
  const span = Math.min(90, Math.max(14, camera.position.distanceTo(focus) * 1.4));
  const dist = Math.max(30, span * 2.5);
  const sc = key.shadow.camera;
  if (sc.right !== span) { Object.assign(sc, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: dist * 3 }); sc.updateProjectionMatrix(); }
  key.position.copy(sun.dir).multiplyScalar(dist).add(focus);
  key.target.position.copy(focus); key.target.updateMatrixWorld();
  key.color.set(sun.L.color); key.intensity = sun.L.intensity * 1.2;
  hemi.intensity = 0.25 + sun.L.fill * 2.2;
}

// ------------------------------------------------------------------ city
let project, pieces = new Map(), night = false;
const rooms = [];
function updateRooms() {
  for (const r of rooms) {
    const on = r.box.containsPoint(camera.position);
    if (on !== r.on) { r.on = on; for (const l of r.lamps) l.visible = on; }
  }
}
async function load() {
  project = await (await fetch('projects/lova.blocking.json', { cache: 'no-cache' })).json();
  const list = project.objects.filter(o => o.role === 'set');
  for (let i = 0; i < list.length; i++) {
    const o = list[i];
    const g = buildObject(o.kind, o.color);
    g.position.fromArray(o.base.p);
    g.rotation.set(o.base.r[0] * D2R, o.base.r[1] * D2R, o.base.r[2] * D2R);
    g.scale.fromArray(o.base.s);
    scene.add(g); pieces.set(o.kind, g);
    // Point lights of an interior (the studio) only light the scene while the camera is inside that piece.
    const lamps = []; g.traverse(c => { if (c.isPointLight) lamps.push(c); });
    if (lamps.length) { g.updateMatrixWorld(true); rooms.push({ box: new THREE.Box3().setFromObject(g).expandByScalar(0.5), lamps, on: true }); }
    $('#bar i').style.width = `${Math.round((i + 1) / list.length * 100)}%`;
    await new Promise(r => setTimeout(r, 0));
  }
  buildViews();
  goTo(project.shots[0], true);
  const ld = $('#loading'); ld.style.opacity = 0; setTimeout(() => ld.remove(), 500);
  showHint();
}

function setNight(on, shot) {
  night = on;
  if (pieces.has('lova_sky')) pieces.get('lova_sky').visible = !on;
  if (pieces.has('lova_sky_night')) pieces.get('lova_sky_night').visible = on;
  const ref = shot || project.shots.find(s => isNightShot(s) === on) || project.shots[0];
  sun = sunFrom(ref.light, ref.camBase);
  document.querySelectorAll('[data-time]').forEach(b => b.classList.toggle('on', (b.dataset.time === 'night') === on));
}
const isNightShot = (s) => (s.showKinds || []).includes('lova_sky_night');

// ------------------------------------------------------------------ viewpoints
let fly = null;
function buildViews() {
  const box = $('#views');
  for (const s of project.shots) {
    const b = document.createElement('button');
    b.textContent = VIEW_NAMES[s.id] || s.id; b.dataset.view = s.id;
    b.onclick = () => goTo(s);
    box.appendChild(b);
  }
}
function goTo(s, instant = false) {
  setNight(isNightShot(s), s);
  document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === s.id));
  const c = s.camBase;
  const to = { p: new THREE.Vector3(...c.p), t: new THREE.Vector3(...c.target), fov: focalToVFov(c.focal, 16 / 9) };
  if (mode === 'walk') setMode('orbit');
  if (instant) { fly = null; camera.position.copy(to.p); controls.target.copy(to.t); camera.fov = to.fov; camera.updateProjectionMatrix(); controls.update(); return; }
  fly = { t0: performance.now(), dur: 1600, from: { p: camera.position.clone(), t: controls.target.clone(), fov: camera.fov }, to };
}
function stepFly(now) {
  if (!fly) return;
  const k = Math.min(1, (now - fly.t0) / fly.dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  // Long trips arc up over the roofs instead of flying through the buildings.
  const lift = Math.sin(Math.PI * e) * Math.min(120, fly.from.p.distanceTo(fly.to.p) * 0.35);
  camera.position.lerpVectors(fly.from.p, fly.to.p, e); camera.position.y += lift;
  controls.target.lerpVectors(fly.from.t, fly.to.t, e);
  camera.fov = THREE.MathUtils.lerp(fly.from.fov, fly.to.fov, e); camera.updateProjectionMatrix();
  camera.lookAt(controls.target);
  if (k >= 1) { fly = null; controls.update(); }
}

// ------------------------------------------------------------------ walk mode
let mode = 'orbit';
const walk = { yaw: 0, pitch: 0, keys: new Set(), stick: { x: 0, y: 0 }, drag: null };
function setMode(m) {
  mode = m; fly = null;
  document.body.classList.toggle('walk', m === 'walk');
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  controls.enabled = m === 'orbit';
  const dir = camera.getWorldDirection(new THREE.Vector3());
  if (m === 'walk') {
    // Too high to walk: come down to eye height on the street below.
    if (camera.position.y > 60) camera.position.y = 1.7;
    walk.yaw = Math.atan2(-dir.x, -dir.z); walk.pitch = Math.max(-1.2, Math.min(1.2, Math.asin(dir.y)));
  } else {
    controls.target.copy(camera.position).add(dir.multiplyScalar(10)); controls.update();
  }
  showHint();
}
canvas.addEventListener('pointerdown', (e) => { if (mode === 'walk') { walk.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', (e) => {
  if (mode !== 'walk' || !walk.drag || walk.drag.id !== e.pointerId) return;
  const s = 0.0045 * (camera.fov / 50);
  walk.yaw -= (e.clientX - walk.drag.x) * s; walk.pitch -= (e.clientY - walk.drag.y) * s;
  walk.pitch = Math.max(-1.3, Math.min(1.3, walk.pitch));
  walk.drag.x = e.clientX; walk.drag.y = e.clientY;
});
const endDrag = (e) => { if (walk.drag && walk.drag.id === e.pointerId) walk.drag = null; };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
addEventListener('keydown', (e) => { walk.keys.add(e.code); if (e.code === 'KeyC') setMode(mode === 'walk' ? 'orbit' : 'walk'); });
addEventListener('keyup', (e) => walk.keys.delete(e.code));
addEventListener('blur', () => walk.keys.clear());

const stick = $('#stick'), knob = $('#stick i');
let stickId = null;
const moveStick = (e) => {
  const r = stick.getBoundingClientRect();
  let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  walk.stick = { x, y }; knob.style.transform = `translate(${x * 40}px, ${y * 40}px)`;
};
stick.addEventListener('pointerdown', (e) => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); });
stick.addEventListener('pointermove', (e) => { if (e.pointerId === stickId) moveStick(e); });
const stopStick = (e) => { if (e.pointerId !== stickId) return; stickId = null; walk.stick = { x: 0, y: 0 }; knob.style.transform = ''; };
stick.addEventListener('pointerup', stopStick); stick.addEventListener('pointercancel', stopStick);

function stepWalk(dt) {
  const k = walk.keys;
  let f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - walk.stick.y;
  let s = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + walk.stick.x;
  const up = (k.has('KeyE') ? 1 : 0) - (k.has('KeyQ') ? 1 : 0);
  const speed = (k.has('ShiftLeft') || k.has('ShiftRight') ? 14 : 4.5) * dt;
  const fw = new THREE.Vector3(-Math.sin(walk.yaw), 0, -Math.cos(walk.yaw)), rt = new THREE.Vector3(-fw.z, 0, fw.x);
  camera.position.addScaledVector(fw, f * speed).addScaledVector(rt, s * speed);
  camera.position.y = Math.max(0.4, camera.position.y + up * speed);
  camera.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
}

// ------------------------------------------------------------------ UI
document.querySelectorAll('[data-time]').forEach(b => b.onclick = () => setNight(b.dataset.time === 'night'));
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode));
$('#full').onclick = () => {
  const el = document.documentElement;
  if (document.fullscreenElement) document.exitFullscreen();
  else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
};
if (touch || !document.documentElement.requestFullscreen) $('#full').remove(); // phones: use "Aggiungi alla schermata Home"
let hintTimer;
function showHint() {
  const h = $('#hint');
  h.textContent = mode === 'walk'
    ? (touch ? 'Trascina per guardarti intorno · usa il cerchio per camminare' : 'Trascina per guardarti intorno · WASD o frecce per camminare · Maiusc corre · Q/E giù/su')
    : (touch ? 'Un dito ruota · due dita spostano e zoomano' : 'Trascina per ruotare · tasto destro sposta · rotella zoom · C per camminare');
  h.style.opacity = 1; clearTimeout(hintTimer); hintTimer = setTimeout(() => { h.style.opacity = 0; }, 6000);
}

// ------------------------------------------------------------------ loop
let last = performance.now();
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (fly) stepFly(now);
  else if (mode === 'walk') stepWalk(dt);
  else controls.update();
  updateLight();
  updateRooms();
  renderer.render(scene, camera);
});

load().catch((e) => { $('#loading').innerHTML = `<div>Impossibile caricare la città.<br><small>${e.message}</small></div>`; });
// Headless hooks (tests, screenshots): viewer.goTo('SC01_SH04'), viewer.look([x,y,z], [tx,ty,tz], focal).
window.viewer = {
  goTo: (id) => goTo(project.shots.find(s => s.id === id), true), setMode, setNight, pieces,
  look: (p, target, focal = 24) => goTo({ ...project.shots[3], id: 'look', camBase: { p, target, focal } }, true),
};
