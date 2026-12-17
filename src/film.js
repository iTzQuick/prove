// Lova City film set: renders a music-video sequence frame by frame (offline, deterministic) with real lenses,
// depth of field, bloom on the neons, film grain and characters driven by motion capture.
// film.html?scene=<id>  ·  headless: await film.ready; film.info(); film.frame(i) → PNG data URL  (tools/film-render.cjs)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { buildObject } from './objects.js';
import { SCENES } from './film-scenes.js';
import { buildFigure } from './film-figure.js';

const params = new URLSearchParams(location.search);
const SC = SCENES[params.get('scene') || 'walk-test'];
const W = +(params.get('w') || SC.width || 1920), H = +(params.get('h') || SC.height || 1080), FPS = SC.fps || 24;
const SENSOR = { w: 0.036, h: 0.036 * H / W };                         // 16:9 crop of a full-frame sensor (20.25 mm)

// ------------------------------------------------------------------ renderer and post
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = SC.exposure ?? 1.0;
canvas.style.width = '100vw'; canvas.style.height = `${100 * H / W}vw`;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 9500);
const hemi = new THREE.HemisphereLight('#dfe6ff', '#6a6258', 1.0);
const sun = new THREE.DirectionalLight('#ffffff', 3);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
scene.add(hemi, sun, sun.target);

// Every frame is the average of SAMPLES renders: the lens moves across the aperture (true depth of field with
// round bokeh), time moves across a 180° shutter (motion blur), the pixel grid jitters (anti-aliasing).
const SAMPLES = +(params.get('samples') || SC.samples || 24);
const rtOpt = { type: THREE.HalfFloatType, depthBuffer: true };
const sampleRT = new THREE.WebGLRenderTarget(W, H, rtOpt), accumRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const addQuad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms: { map: { value: sampleRT.texture }, w: { value: 1 } }, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  // Clamp: a mirror-like highlight can overflow half floats (Inf), and the bloom would spread it as black blocks.
  fragmentShader: `uniform sampler2D map; uniform float w; varying vec2 vUv;
    void main(){ vec3 c = texture2D(map, vUv).rgb; if (any(isnan(c)) || any(isinf(c))) c = vec3(0.0);
      gl_FragColor = vec4(clamp(c, 0.0, 40.0) * w, 1.0); }`,
}));
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); composer.setSize(W, H);
const accumPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, tAccum: { value: accumRT.texture } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tAccum; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tAccum, vUv).rgb, 1.0); }',
});
accumPass.uniforms.tAccum.value = accumRT.texture;   // ShaderPass clones its uniforms: point back at the real target
composer.addPass(accumPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.55, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());
// Film look: soft vignette, fine grain; the seed changes every frame.
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, seed: { value: 0 }, grain: { value: 0.03 }, vig: { value: 0.3 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float seed, grain, vig; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; d.x *= ${(W / H).toFixed(4)};
      c.rgb *= 1.0 - vig * smoothstep(0.35, 1.05, length(d) * 1.25);
      c.rgb += (h(vUv * 1000.0) - 0.5) * grain; gl_FragColor = c; }`,
});
composer.addPass(grade);

// Lens: focal length on a full-frame sensor (16:9 crop) and the f-number give the field of view and the aperture
// radius f / 2N. Each sample moves the camera inside that disc and shears the frustum so the plane in focus stays put.
const lens = { f: 0.035, N: 2, s: 5 };
function setLens(focal, fstop, focusDist) {
  lens.f = focal / 1000; lens.N = fstop; lens.s = Math.max(focusDist, lens.f * 4);
  camera.fov = 2 * Math.atan(SENSOR.h / (2 * lens.f)) * 180 / Math.PI; camera.updateProjectionMatrix();
}
function applyAperture(u, v, jx, jy) {
  const r = lens.f / (2 * lens.N), ox = u * r, oy = v * r;
  camera.translateX(ox); camera.translateY(oy); camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const e = camera.projectionMatrix.elements;
  e[8] = -e[0] * ox / lens.s + jx * 2 / W; e[9] = -e[5] * oy / lens.s + jy * 2 / H;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
// Low-discrepancy samples: lens points on a disc (golden angle), time and pixel jitter from other sequences.
const R2 = (i, a) => (0.5 + a * i) % 1;
function samplePlan(n) {
  const out = [];
  for (let j = 0; j < n; j++) {
    const rr = Math.sqrt((j + 0.5) / n), th = j * 2.39996323;
    out.push({ u: rr * Math.cos(th), v: rr * Math.sin(th), dt: R2(j, 0.7548776662) - 0.5, jx: R2(j, 0.5698402910) - 0.5, jy: R2(j, 0.6180339887) - 0.5 });
  }
  // Shuffle time against the lens so neither pattern shows.
  const ts = out.map(o => o.dt).sort(() => 0);
  for (let j = 0; j < n; j++) out[j].dt = ts[(j * 7) % n];
  return out;
}
const PLAN = samplePlan(SAMPLES);

// ------------------------------------------------------------------ city
async function loadCity() {
  const project = await (await fetch('projects/lova.blocking.json')).json();
  for (const o of project.objects.filter(o => o.role === 'set' && !(SC.skipPieces || []).includes(o.kind))) {
    const g = buildObject(o.kind, o.color);
    g.position.fromArray(o.base.p); g.rotation.set(...o.base.r.map(v => v * Math.PI / 180)); g.scale.fromArray(o.base.s);
    if (o.kind === 'lova_sky') g.visible = !SC.night;
    if (o.kind === 'lova_sky_night') g.visible = !!SC.night;
    scene.add(g);
  }
  // Interior lamps never matter outdoors; they cost a lot.
  scene.traverse(o => { if (o.isPointLight && !SC.interior) o.visible = false; });
}

// ------------------------------------------------------------------ actors
const gltfCache = new Map();
const loadGltf = (url) => { if (!gltfCache.has(url)) gltfCache.set(url, new GLTFLoader().loadAsync(url)); return gltfCache.get(url); };
const actors = [];
async function loadActors() {
  for (const a of SC.actors) {
    const src = await loadGltf(`assets/mocap/${a.rig}.glb`);
    const clips = [];
    for (const c of a.clips) clips.push((await loadGltf(`assets/mocap/${c.from || a.rig}.glb`)).animations.find(k => k.name === c.name));
    const fig = buildFigure(src.scene, a.outfit);
    scene.add(fig.root);
    const mixer = new THREE.AnimationMixer(fig.root);
    const actions = clips.map(c => { const x = mixer.clipAction(c); x.play(); x.setEffectiveWeight(0); return x; });
    const actor = { ...a, fig, mixer, actions, clipsData: clips };
    if (a.path) { actor.speed = measureWalkSpeed(actor, 0); actor.strike = heelStrike(actor, 0); }
    actors.push(actor);
  }
}
// Speed of an in-place walk cycle: how fast the planted foot slides backward, so the body moves without foot skating.
function measureWalkSpeed(actor, k) {
  const { mixer, actions, fig, clipsData } = actor, clip = clipsData[k];
  actions.forEach((x, i) => x.setEffectiveWeight(i === k ? 1 : 0));
  const L = fig.root.getObjectByName('mixamorigLeftToeBase'), R = fig.root.getObjectByName('mixamorigRightToeBase');
  const n = 120, pos = [], v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    mixer.setTime(clip.duration * i / n); fig.root.updateMatrixWorld(true);
    pos.push([L.getWorldPosition(v).clone(), R.getWorldPosition(new THREE.Vector3()).clone()]);
  }
  // Only the frames where a toe is on the ground (within 2 cm of its lowest point) count.
  const speeds = [];
  for (const f of [0, 1]) {
    const minY = Math.min(...pos.map(p => p[f].y));
    for (let i = 0; i < n; i++) if (pos[i][f].y < minY + 0.02 && pos[i + 1][f].y < minY + 0.02) speeds.push(-(pos[i + 1][f].z - pos[i][f].z) / (clip.duration / n));
  }
  speeds.sort((a, b) => a - b);
  return speeds[Math.floor(speeds.length / 2)];                      // median contact speed (m/s, model faces +Z)
}

// Clip time when the left heel touches down (lowest ankle): steps then land on the beat from the actor's start.
function heelStrike(actor, k) {
  const { mixer, fig, clipsData } = actor, clip = clipsData[k], A = fig.root.getObjectByName('mixamorigLeftFoot'), v = new THREE.Vector3();
  let best = 0, by = Infinity;
  for (let i = 0; i < 120; i++) { const t = clip.duration * i / 120; mixer.setTime(t); fig.root.updateMatrixWorld(true); const y = A.getWorldPosition(v).y; if (y < by) { by = y; best = t; } }
  return best;
}
// Piecewise path: [{t, p:[x,y,z]}] walked at the measured speed; the actor turns along it smoothly.
function placeActor(a, t) {
  const tw = Math.max(0, t - (a.start || 0));
  const scale = a.timeScale || 1;
  // Animation weights: one clip at a time with crossfades from a.timeline [{t, clip, fade}]
  const tl = a.timeline || [{ t: 0, clip: 0 }];
  let cur = tl[0];
  for (const e of tl) if (t >= e.t) cur = e;
  const prev = tl[tl.indexOf(cur) - 1];
  const fade = cur.fade || 0.3, w = prev ? Math.min(1, (t - cur.t) / fade) : 1;
  a.actions.forEach((x, i) => x.setEffectiveWeight(i === cur.clip ? w : prev && i === prev.clip ? 1 - w : 0));
  a.mixer.setTime(tw * scale + (a.strike || 0));
  // Position along the polyline at the walking speed.
  const pts = a.path.map(p => new THREE.Vector3(...p));
  let d = tw * a.speed * scale, i = 0;
  while (i < pts.length - 2 && d > pts[i].distanceTo(pts[i + 1])) { d -= pts[i].distanceTo(pts[i + 1]); i++; }
  const seg = pts[i + 1].clone().sub(pts[i]), len = seg.length();
  const p = pts[i].clone().addScaledVector(seg.normalize(), Math.min(d, len));
  a.fig.root.position.copy(p);
  a.fig.root.rotation.y = Math.atan2(seg.x, seg.z);
  a.fig.root.updateMatrixWorld(true);
}

// ------------------------------------------------------------------ camera
// Smooth noise for a hand-held / steadicam float.
const sn = (t, f, ph) => Math.sin(t * f + ph) * 0.6 + Math.sin(t * f * 2.13 + ph * 1.7) * 0.3 + Math.sin(t * f * 4.7 + ph * 0.3) * 0.1;
const ease = (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const v3 = (a) => new THREE.Vector3(...a);
function actorPoint(name, part = 'head') {
  const a = actors.find(x => x.name === name);
  const bone = a.fig.root.getObjectByName(part === 'head' ? 'mixamorigHead' : part === 'chest' ? 'mixamorigSpine2' : 'mixamorigHips');
  return bone.getWorldPosition(new THREE.Vector3());
}
// A shot: { t0, t1, focal, fstop, follow:'Andres', offset:[[k, x,y,z], ...] (in the actor's frame: +Z = where he walks),
//           look:'head'|'chest', or p0/p1 + target; shake: metres; focus: actor | metres }
function cameraAt(t) {
  const s = SC.shots.find(x => t >= x.t0 && t < x.t1) || SC.shots[SC.shots.length - 1];
  const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))));
  let pos, target;
  if (s.follow) {
    const a = actors.find(x => x.name === s.follow), root = a.fig.root;
    const off = v3(s.from).lerp(v3(s.to || s.from), k);
    const yaw = root.rotation.y, c = Math.cos(yaw), sN = Math.sin(yaw);
    // Actor frame: +Z forward, +X to his left. Smooth the hips' sway out of the camera move (steadicam).
    const base = root.position.clone();
    pos = base.clone().add(new THREE.Vector3(off.x * c + off.z * sN, off.y, -off.x * sN + off.z * c));
    target = actorPoint(s.follow, s.look || 'head');
    target.x = THREE.MathUtils.lerp(target.x, base.x, 0.6); target.z = THREE.MathUtils.lerp(target.z, base.z, 0.6);
    if (s.lookOffset) target.add(v3(s.lookOffset));
  } else {
    pos = v3(s.p0).lerp(v3(s.p1 || s.p0), k); target = v3(s.t0p || s.target).lerp(v3(s.t1p || s.target), k);
  }
  const amp = s.shake ?? 0.01;
  pos.add(new THREE.Vector3(sn(t, 1.1, 1) * amp, sn(t, 0.9, 2) * amp * 0.7, sn(t, 0.7, 3) * amp * 0.5));
  camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(target);
  camera.rotateZ(sn(t, 0.6, 5) * amp * 0.6);
  // Focus on the actor (z-depth of the head) or at a fixed distance.
  let fd = s.focusDist || 8;
  if (s.focus) { const fp = actorPoint(s.focus, 'head'); fd = fp.sub(camera.position).dot(camera.getWorldDirection(new THREE.Vector3())); }
  setLens(s.focal, s.fstop, fd);
  return s;
}

// ------------------------------------------------------------------ light
function setSun(focus, sm) {
  const L = SC.light;
  const dir = v3(L.dir).normalize();
  if (sm) dir.add(new THREE.Vector3(sm.jy, 0, sm.jx).multiplyScalar(L.soft ?? 0.02)).normalize();   // soft shadow: the sun is a disc
  sun.color.set(L.color); sun.intensity = L.intensity; hemi.intensity = L.fill; hemi.color.set(L.sky || '#dfe6ff'); hemi.groundColor.set(L.ground || '#6a6258');
  const span = 22, sc = sun.shadow.camera;
  Object.assign(sc, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 400 }); sc.updateProjectionMatrix();
  sun.position.copy(focus).addScaledVector(dir, 150); sun.target.position.copy(focus); sun.target.updateMatrixWorld();
}

// ------------------------------------------------------------------ frames
const SHUTTER = (SC.shutter ?? 180) / 360;                              // 180°: open half of each frame
function frame(i) {
  const t = i / FPS;
  renderer.setRenderTarget(accumRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.setRenderTarget(null);
  let shot;
  for (const sm of PLAN) {
    const ts = t + sm.dt * SHUTTER / FPS;
    for (const a of actors) placeActor(a, ts);
    shot = cameraAt(ts);
    // Stay inside one shot: a sample never reaches across a cut.
    if (cameraAt(t) !== shot) shot = cameraAt(t);
    applyAperture(sm.u, sm.v, sm.jx, sm.jy);
    setSun(actors.length ? actors[0].fig.root.position : camera.position, sm);
    renderer.setRenderTarget(sampleRT); renderer.render(scene, camera);
    addQuad.material.uniforms.w.value = 1 / PLAN.length;
    renderer.setRenderTarget(accumRT); renderer.autoClear = false; addQuad.render(renderer); renderer.autoClear = true;
  }
  renderer.setRenderTarget(null);
  grade.uniforms.seed.value = (i * 7.31) % 100;
  composer.render();
  document.getElementById('info').textContent = `${SC.title} · ${t.toFixed(2)} s · ${shot.name || ''} ${shot.focal} mm f/${shot.fstop}`;
  return canvas.toDataURL('image/png');
}

const ready = (async () => {
  await loadCity(); await loadActors();
  return true;
})();
window.film = {
  ready, frame, scene, camera, actors, placeActor, info: () => ({ title: SC.title, fps: FPS, frames: Math.round(SC.duration * FPS), width: W, height: H, audio: SC.audio, speeds: actors.map(a => a.speed) }),
};
// Preview in a browser: plays in real time.
if (!navigator.webdriver) ready.then(() => { const t0 = performance.now(); const loop = () => { frame(Math.floor((performance.now() - t0) / 1000 * FPS) % Math.round(SC.duration * FPS)); requestAnimationFrame(loop); }; loop(); });
