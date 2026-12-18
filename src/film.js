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
import { SETS } from './film-sets.js';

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
// Light rig (docs/cinematografia.md): a small pool of point lights for key / fill / rim / practicals, placed per shot
// around the subject. Always in the scene (intensity 0 when unused): changing the light count would recompile shaders.
const rigLights = Array.from({ length: 5 }, () => { const l = new THREE.PointLight('#ffffff', 0, 0, 2); scene.add(l); return l; });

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
// Digital glitch (UNDRESSED teleport between the real world and the trip): torn rows, RGB split, scanlines,
// colour blocks. SC.glitches: [{ t, dur, amp }], a triangle envelope around t.
const glitch = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, amt: { value: 0 }, seed: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float amt, seed; varying vec2 vUv;
    float h(float n){ return fract(sin(n * 12.9898 + seed * 78.233) * 43758.5453); }
    void main(){ vec2 uv = vUv; float bl = floor(uv.y * 14.0), fine = floor(uv.y * 90.0);
      uv.x += (h(bl) - 0.5) * 0.25 * amt * step(0.55, h(bl + 7.0)) + (h(fine) - 0.5) * 0.02 * amt;
      float sp = 0.014 * amt;
      vec3 c = vec3(texture2D(tDiffuse, uv + vec2(sp, 0.0)).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - vec2(sp, 0.0)).b);
      c *= 1.0 - 0.3 * amt * step(0.5, fract(vUv.y * ${(H / 3).toFixed(1)}));
      vec2 cell = floor(vUv * vec2(16.0, 9.0));
      float on = step(1.0 - 0.18 * amt, h(cell.x * 3.1 + cell.y * 17.7));
      c = mix(c, vec3(h(cell.x + 1.0), 0.15, 1.0 - h(cell.y + 2.0)) * 1.4, on * 0.6);
      gl_FragColor = vec4(c, 1.0); }`,
});
composer.addPass(glitch);
function glitchAt(t) {
  let a = 0;
  for (const g of SC.glitches || []) a = Math.max(a, (g.amp ?? 1) * Math.max(0, 1 - Math.abs(t - g.t) / (g.dur / 2)));
  return a;
}
// Film look: soft vignette, fine grain; the seed changes every frame.
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, seed: { value: 0 }, grain: { value: 0.03 }, vig: { value: 0.3 }, mir: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float seed, grain, vig, mir; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){ vec2 uv = vUv; if (mir > 0.5) uv.x = 1.0 - uv.x;
      vec4 c = texture2D(tDiffuse, uv); vec2 d = vUv - 0.5; d.x *= ${(W / H).toFixed(4)};
      if (mir > 0.5) {               // seen in the rear-view mirror: flipped, inside a rounded black housing, slight tint
        vec2 q = abs(d) - vec2(0.80, 0.40); float r = 0.09, sd = length(max(q + r, 0.0)) - r;
        c.rgb *= vec3(0.93, 0.95, 1.0);
        c.rgb = mix(c.rgb, vec3(0.018), smoothstep(0.0, 0.006, sd));
      }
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
function applyAperture(u, v, jx, jy, vw = W) {
  const r = lens.f / (2 * lens.N), ox = u * r, oy = v * r;
  camera.translateX(ox); camera.translateY(oy); camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const e = camera.projectionMatrix.elements;
  e[8] = -e[0] * ox / lens.s + jx * 2 / vw; e[9] = -e[5] * oy / lens.s + jy * 2 / H;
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
  if (SC.noCity) return;                                              // interiors of the real world (prologue)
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

// ------------------------------------------------------------------ props (vehicles)
// SC.props: [{ name, kind, at:[x,y,z], yaw, drive: { path:[[x,z],...], y, t0, t1, accel, decel } }]. A drive follows a
// smooth curve through the path with a trapezoid speed profile (start from rest, cruise, stop at the end).
const D2R = Math.PI / 180;
const props = [];
function loadProps() {
  for (const pr of SC.props || []) {
    const g = SETS[pr.kind] ? SETS[pr.kind](pr) : buildObject(pr.kind, '#ffffff'); scene.add(g);
    // glass: see-through windows (interior shots); ghost: the whole vehicle half transparent (pose checks).
    const glassMeshes = [];
    g.traverse(m => { if (m.isMesh && m.name === 'glass') glassMeshes.push(m); });
    if (pr.glass != null) for (const m of glassMeshes) {
      // The greenhouse is one sculpt with a body-colour roof painted on: keep the painted (non-glass) faces opaque.
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, col = geo.attributes.color, n = geo.attributes.position.count;
      const freq = new Map();                                    // the glass colour is the darkest one (roof = body colour)
      for (let i = 0; i < n; i += 3) { const k = [col.getX(i), col.getY(i), col.getZ(i)].map(v => v.toFixed(3)).join(); freq.set(k, (freq.get(k) || 0) + 1); }
      const lum = (k) => k.split(',').map(Number).reduce((a, v, j) => a + v * [0.3, 0.59, 0.11][j], 0);
      const gc = [...freq.keys()].filter(k => freq.get(k) > 6).sort((a, b) => lum(a) - lum(b))[0].split(',').map(Number);
      const keep = (want) => {
        const g2 = new THREE.BufferGeometry(), idx = [];
        for (let i = 0; i < n; i += 3) { const isG = Math.abs(col.getX(i) - gc[0]) + Math.abs(col.getY(i) - gc[1]) + Math.abs(col.getZ(i) - gc[2]) < 0.02; if (!isG === want) idx.push(i, i + 1, i + 2); }
        for (const k in geo.attributes) g2.setAttribute(k, geo.attributes[k]);
        g2.setIndex(idx); return g2;
      };
      const roof = new THREE.Mesh(keep(true), m.material); roof.castShadow = true; roof.receiveShadow = true;
      roof.position.copy(m.position); roof.rotation.copy(m.rotation); roof.scale.copy(m.scale); m.parent.add(roof);
      m.geometry = keep(false);
      m.material = m.material.clone(); m.material.transparent = true; m.material.depthWrite = false; m.material.opacity = pr.glass; m.castShadow = false;
    }
    if (pr.ghost) g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.2; m.material.depthWrite = false; } });
    const P = { ...pr, obj: g };
    if (pr.drive) {
      const d = P.drive = { ...pr.drive };
      d.curve = new THREE.CatmullRomCurve3(d.path.map(q => new THREE.Vector3(q[0], d.y || 0, q[1])), false, 'centripetal');
      d.L = d.curve.getLength();
      const T = d.t1 - d.t0, A = 1 / (2 * d.accel) + 1 / (2 * d.decel);
      d.v = (T - Math.sqrt(Math.max(0, T * T - 4 * A * d.L))) / (2 * A);   // cruise speed that covers L in T
    }
    props.push(P);
  }
}
function driveS(d, t) {
  const T = d.t1 - d.t0, tt = Math.min(Math.max(t - d.t0, 0), T), ta = d.v / d.accel, tb = d.v / d.decel;
  if (tt < ta) return 0.5 * d.accel * tt * tt;
  if (tt < T - tb) return 0.5 * d.accel * ta * ta + d.v * (tt - ta);
  const r = T - tt; return d.L - 0.5 * d.decel * r * r;
}
// Where a prop is at time t (position + yaw), without moving it: chase cameras read the past to lag behind.
function propPose(pr, t) {
  if (pr.drive) {
    const d = pr.drive, u = THREE.MathUtils.clamp(driveS(d, t) / d.L, 0, 1), tan = d.curve.getTangentAt(u);
    return { p: d.curve.getPointAt(u), yaw: Math.atan2(-tan.x, -tan.z) };            // vehicles face -Z
  }
  return { p: v3(keyed(pr.at || [0, 0, 0], t)), yaw: keyed(pr.yaw || 0, t) * D2R };
}
const _Y = new THREE.Vector3(0, 1, 0);
function propFrame(pr, t) {
  const { p, yaw } = propPose(pr, t);
  return new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(_Y, yaw), new THREE.Vector3(1, 1, 1));
}
// A follower that reacts late: the vehicle's state `lag` seconds ago, carried forward at the speed and turn rate it
// had then. Cruising, it matches; when the car accelerates, brakes or turns, the camera catches up a beat later.
function propFrameLagged(pr, t, lag) {
  const dt = 1 / 48, a = propPose(pr, t - lag - dt), b = propPose(pr, t - lag);
  const p = b.p.clone().addScaledVector(b.p.clone().sub(a.p), lag / dt);
  let dy = b.yaw - a.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  return new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(_Y, b.yaw + dy * lag / dt), new THREE.Vector3(1, 1, 1));
}
function placeProp(pr, t) {
  const { p, yaw } = propPose(pr, t);
  pr.obj.position.copy(p); pr.obj.rotation.set(0, yaw, 0);
  if (pr.rot) pr.obj.rotation.set(...keyed(pr.rot, t).map(x => x * D2R), 'YXZ');     // keyed full rotation (held magazine)
  // attach: { actor, bone, t0, t1, offset:[x,y,z], rot:[deg] } — held in a hand from t0 (the magazine).
  const at = pr.attach;
  if (at && t >= at.t0 && t < (at.t1 ?? 1e9)) {
    const b = actors.find(a => a.name === at.actor)?.fig.root.getObjectByName('mixamorig' + at.bone);
    if (b) {
      b.updateMatrixWorld(true);
      const m = b.matrixWorld.clone().multiply(new THREE.Matrix4().compose(v3(at.offset || [0, 0, 0]),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...(at.rot || [0, 0, 0]).map(x => x * D2R))), new THREE.Vector3(1, 1, 1)));
      m.decompose(pr.obj.position, pr.obj.quaternion, new THREE.Vector3());
    }
  }
  // Animated parts by name: { doorR: [[t, deg], ...] } rotates about Y at the hinge; [[t, [x,y,z]], ...] adds an euler
  // rotation (degrees) to the part's own (gear lever, ignition key, mirror).
  for (const [part, keys] of Object.entries(pr.parts || {})) {
    const v = keyed(keys, t), e = typeof v === 'number' ? [0, v, 0] : v;
    pr.obj.traverse(m => {
      if (m.name !== part) return;
      const r0 = m.userData.r0 || (m.userData.r0 = m.rotation.clone());
      m.rotation.set(r0.x + e[0] * D2R, r0.y + e[1] * D2R, r0.z + e[2] * D2R, r0.order);
    });
  }
  pr.obj.updateMatrixWorld(true);
}
const propByName = (n) => props.find(p => p.name === n);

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
// Extra bone rotations (degrees, local XYZ) on top of the motion capture: sitting, hands on the wheel, phone at the ear.
function applyPose(a, pose, w = 1) {
  for (const [bn, e] of Object.entries(pose || {})) {
    const b = a.fig.root.getObjectByName('mixamorig' + bn);
    if (b) b.quaternion.multiply(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(e[0] * D2R, e[1] * D2R, e[2] * D2R)), w));
  }
}
// Keyed values: a constant, or [[t, value], ...] eased between keys (numbers or [x,y,z]).
function keyed(v, t) {
  if (!Array.isArray(v) || !Array.isArray(v[0])) return v;
  if (t <= v[0][0]) return v[0][1];
  for (let i = 0; i < v.length - 1; i++) if (t < v[i + 1][0]) {
    const k = ease((t - v[i][0]) / (v[i + 1][0] - v[i][0])), a = v[i][1], b = v[i + 1][1];
    return Array.isArray(a) ? a.map((x, j) => x + (b[j] - x) * k) : a + (b - a) * k;
  }
  return v[v.length - 1][1];
}
// Two-bone IK: turns the arm so the hand reaches `target` (world), elbow bent toward `pole` (world).
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
function aimBone(bone, from, to) {           // rotate bone (world space) so the direction `from` turns into `to`
  const dq = _q.setFromUnitVectors(from.clone().normalize(), to.clone().normalize());
  const pw = bone.parent.getWorldQuaternion(_q2.clone()), bw = bone.getWorldQuaternion(new THREE.Quaternion());
  bone.quaternion.copy(pw.invert().multiply(dq.multiply(bw)));
  bone.updateMatrixWorld(true);
}
function reachIK(root, side, target, pole) {
  const up = root.getObjectByName(`mixamorig${side}Arm`), lo = root.getObjectByName(`mixamorig${side}ForeArm`), en = root.getObjectByName(`mixamorig${side}Hand`);
  const W = (o) => o.getWorldPosition(new THREE.Vector3());
  const a = W(up), b = W(lo), c = W(en), l1 = a.distanceTo(b), l2 = b.distanceTo(c);
  const d = THREE.MathUtils.clamp(a.distanceTo(target), 0.05, l1 + l2 - 1e-3);
  const dir = target.clone().sub(a).normalize();
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const pv = pole.clone().sub(a); pv.addScaledVector(dir, -pv.dot(dir)).normalize();
  const elbow = a.clone().addScaledVector(dir, l1 * cosA).addScaledVector(pv, l1 * sinA);
  aimBone(up, b.clone().sub(a), elbow.clone().sub(a));
  aimBone(lo, W(en).sub(W(lo)), target.clone().sub(W(lo)));
}
// reach: { Left|Right: [x,y,z] } hand targets in the vehicle frame (riders) or in the actor's own frame (+Z ahead, +X his left).
const WORLD = new THREE.Object3D();
function applyReach(a, reach, frame) {
  if (!reach) return;
  if (a.reachWorld) frame = WORLD;
  const root = a.fig.root;
  for (const [side, pk0] of Object.entries(reach)) {
    // A target, keyed targets, or { at, w, roll }: w blends the IK over the motion capture, roll (degrees) turns the hand
    // about the forearm (turning a key).
    const pk = Array.isArray(pk0) ? { at: pk0 } : pk0;
    const w = THREE.MathUtils.clamp(keyed(pk.w ?? 1, a._t), 0, 1);
    if (w < 1e-3) continue;
    const p = keyed(pk.at, a._t);
    const target = frame.localToWorld(new THREE.Vector3(...p));
    const up = root.getObjectByName(`mixamorig${side}Arm`), lo = root.getObjectByName(`mixamorig${side}ForeArm`), hd = root.getObjectByName(`mixamorig${side}Hand`);
    const q0 = up.quaternion.clone(), q1 = lo.quaternion.clone();
    const sh = up.getWorldPosition(new THREE.Vector3());
    const out = root.localToWorld(new THREE.Vector3(side === 'Left' ? 0.6 : -0.6, -0.9, -0.2)).sub(root.position);
    reachIK(root, side, target, sh.clone().add(out));
    if (w < 1) { up.quaternion.slerpQuaternions(q0, up.quaternion.clone(), w); lo.quaternion.slerpQuaternions(q1, lo.quaternion.clone(), w); up.updateMatrixWorld(true); }
    const roll = pk.roll ? keyed(pk.roll, a._t) : 0;
    if (roll) {
      const ax = hd.getWorldPosition(new THREE.Vector3()).sub(lo.getWorldPosition(new THREE.Vector3())).normalize();
      const pw = hd.parent.getWorldQuaternion(new THREE.Quaternion()), bw = hd.getWorldQuaternion(new THREE.Quaternion());
      hd.quaternion.copy(pw.invert().multiply(new THREE.Quaternion().setFromAxisAngle(ax, roll * D2R).multiply(bw))); hd.updateMatrixWorld(true);
    }
  }
}
// look: { at: [[t,[x,y,z]],...], w: [[t,0..1],...] } turns neck and head toward a point (vehicle frame for riders,
// world otherwise); w blends it in and out over the motion capture.
function applyLook(a, frame) {
  const L = a.look; if (!L) return;
  const w = THREE.MathUtils.clamp(keyed(L.w ?? 1, a._t), 0, 1); if (w < 1e-3) return;
  const root = a.fig.root; root.updateMatrixWorld(true);
  const head = root.getObjectByName('mixamorigHead'), neck = root.getObjectByName('mixamorigNeck');
  if (!a._faceFwd) a._faceFwd = new THREE.Vector3(0, 0, 1).applyQuaternion(root.quaternion).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()).invert());
  const target = (L.world ? WORLD : frame).localToWorld(new THREE.Vector3(...keyed(L.at, a._t)));
  for (const [b, share] of [[neck, 0.4], [head, 1]]) {
    const F = a._faceFwd.clone().applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()));
    const Dv = target.clone().sub(head.getWorldPosition(new THREE.Vector3())).normalize();
    const dq = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(F.normalize(), Dv), share * w);
    const pw = b.parent.getWorldQuaternion(new THREE.Quaternion()), bw = b.getWorldQuaternion(new THREE.Quaternion());
    b.quaternion.copy(pw.invert().multiply(dq.multiply(bw))); b.updateMatrixWorld(true);
  }
}
function placeActor(a, t) {
  a.fig.root.visible = !a.show || (t >= a.show[0] && t < (a.show[1] ?? 1e9));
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
  a._t = t;
  const root = a.fig.root;
  // Getting in: ride.enter = duration; from ride.t0 the actor blends from where he stands to the seat.
  const en = a.ride && (a.ride.enter || 0), riding = a.ride && t >= (a.ride.t0 ?? -1e9);
  const wIn = riding && en ? ease(Math.min(1, (t - a.ride.t0) / en)) : 1;
  if (riding) {                                   // seated in a vehicle: the hips land on the seat point (vehicle frame)
    applyPose(a, a.ride.pose, wIn);
    for (const x of a.poseKeys || []) applyPose(a, x.pose, keyed(x.w, t));   // extra keyed poses (a start, a lean)
    const pr = propByName(a.ride.prop);
    root.position.set(0, 0, 0); root.rotation.set(0, pr.obj.rotation.y + (a.ride.yaw ?? 180) * D2R, 0); root.updateMatrixWorld(true);
    const hips = root.getObjectByName('mixamorigHips').getWorldPosition(new THREE.Vector3());
    const seat = pr.obj.localToWorld(new THREE.Vector3(...a.ride.seat)).sub(hips);
    if (wIn < 1) {                                // from the standing spot (end of the walk) into the seat, ducking under the roof
      const st = a.path ? v3(a.path[a.path.length - 1]) : v3(a.at), y0 = root.rotation.y;
      const p = a.path, ys = p ? Math.atan2(p[p.length - 1][0] - p[p.length - 2][0], p[p.length - 1][2] - p[p.length - 2][2]) : (a.yaw || 0) * D2R;
      root.position.lerpVectors(st, seat, wIn); root.position.y += Math.sin(wIn * Math.PI) * 0.05;
      let dy = ((y0 - ys + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      root.rotation.y = ys + dy * wIn;
    } else root.position.copy(seat);
    root.updateMatrixWorld(true);
    applyReach(a, a.ride.reach, pr.obj);
    applyLook(a, pr.obj);
    applyFx(a, t);
    return;
  }
  applyPose(a, a.pose);
  if (!a.path) {
    root.position.fromArray(keyed(a.at, t) || [0, 0, 0]); root.rotation.set(0, keyed(a.yaw || 0, t) * D2R, 0); root.updateMatrixWorld(true);
    if (a.sitAt) {                                // seated on a chair: hips on that world point
      const hips = root.getObjectByName('mixamorigHips').getWorldPosition(new THREE.Vector3());
      root.position.add(v3(a.sitAt).sub(hips)); root.updateMatrixWorld(true);
    }
    applyReach(a, a.reach, root);
    applyLook(a, WORLD);
    applyFx(a, t);
    return;
  }
  // Position along the polyline at the walking speed.
  const pts = a.path.map(p => new THREE.Vector3(...p));
  let d = tw * a.speed * scale, i = 0;
  while (i < pts.length - 2 && d > pts[i].distanceTo(pts[i + 1])) { d -= pts[i].distanceTo(pts[i + 1]); i++; }
  const seg = pts[i + 1].clone().sub(pts[i]), len = seg.length();
  const p = pts[i].clone().addScaledVector(seg.normalize(), Math.min(d, len));
  a.fig.root.position.copy(p);
  a.fig.root.rotation.y = Math.atan2(seg.x, seg.z);
  a.fig.root.updateMatrixWorld(true);
  applyFx(a, t);
}
// Dematerialize / rematerialize (the teleport): fx [{ t, dur, mode:'out'|'in' }]. Each rigid piece breaks away in turn
// (top to bottom going out, bottom to top coming in), flies off spinning and shrinks, glowing; coming in, the reverse.
// glow: [[t, intensity]] on the heart pendant (emissive), which also drives a red practical light (see rigs).
function applyFx(a, t) {
  if (!a._fx) {
    a._fx = a.fig.pieces.map((m, i) => {
      const r = (n) => { const x = Math.sin((i + 1) * 12.9898 * n) * 43758.5453; return x - Math.floor(x); };
      const wp = m.getWorldPosition(new THREE.Vector3());
      m.material = m.material.clone();
      return { m, p: m.position.clone(), q: m.quaternion.clone(), s: m.scale.clone(), e: m.material.emissive.clone(), ei: m.material.emissiveIntensity,
        h: wp.y - a.fig.root.position.y, dir: new THREE.Vector3(r(1) - 0.5, r(2) * 0.8 - 0.1, r(3) - 0.5).normalize(), spin: new THREE.Vector3(r(4), r(5), r(6)).multiplyScalar(9), jit: r(7) };
    });
  }
  const fxs = a.fx || [];
  let phase = 0;                                          // 0 = whole, 1 = fully scattered
  for (const x of fxs) {
    const u = (t - x.t) / x.dur;
    if (x.mode === 'out' && t >= x.t) phase = Math.min(1, u);
    if (x.mode === 'in') { if (t < x.t) phase = 1; else if (u < 1) phase = 1 - u; else phase = 0; }
  }
  const gl = a.glow != null ? keyed(a.glow, t) : null;
  for (const d of a._fx) {
    const order = THREE.MathUtils.clamp(1 - d.h / 1.9, 0, 1) * 0.55 + d.jit * 0.15;   // head first
    const lp = THREE.MathUtils.clamp((phase - order * (1 - 0.3)) / 0.3, 0, 1);
    const sp = lp * lp;
    d.m.visible = lp < 0.999;
    d.m.position.copy(d.p).addScaledVector(d.dir, sp * 70);        // bone space is in cm-scaled units (armature 0.01)
    d.m.quaternion.copy(d.q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(d.spin.x * sp, d.spin.y * sp, d.spin.z * sp)));
    d.m.scale.copy(d.s).multiplyScalar(1 - 0.95 * sp);
    const glow = Math.sin(lp * Math.PI);
    if (d.m.name === 'pendant' && gl != null) { d.m.material.emissiveIntensity = gl; continue; }
    d.m.material.emissive.copy(d.e).lerp(new THREE.Color('#ff2a4a'), glow); d.m.material.emissiveIntensity = THREE.MathUtils.lerp(d.ei, 4, glow);
  }
}

// ------------------------------------------------------------------ camera
// Smooth noise for a hand-held / steadicam float.
const sn = (t, f, ph) => Math.sin(t * f + ph) * 0.6 + Math.sin(t * f * 2.13 + ph * 1.7) * 0.3 + Math.sin(t * f * 4.7 + ph * 0.3) * 0.1;
const ease = (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const v3 = (a) => new THREE.Vector3(...a);
function actorPoint(name, part = 'head') {
  const a = actors.find(x => x.name === name);
  if (part === 'head') {                      // the middle of the head (the Head bone is at the base of the skull)
    const h = a.fig.root.getObjectByName('mixamorigHead').getWorldPosition(new THREE.Vector3());
    return h.lerp(a.fig.root.getObjectByName('mixamorigHeadTop_End').getWorldPosition(new THREE.Vector3()), 0.4);
  }
  const bone = a.fig.root.getObjectByName(part === 'chest' ? 'mixamorigSpine2' : 'mixamorigHips');
  return bone.getWorldPosition(new THREE.Vector3());
}
// A shot: { t0, t1, focal, fstop, shake, focus: actor | prop | metres (focusDist), and one of:
//   follow:'Andres', from/to offsets in the actor's frame (+Z = where he walks, +X his left), look:'head'|'chest'
//   in:'car', from/to and aim (or look: actor) in the vehicle's own frame (-Z = nose, -X = driver side)
//   p0/p1 fixed positions, target: [x,y,z] | actor | prop
// split: [shotA, shotB] puts two views side by side (left, right).
const shotAt = (t) => SC.shots.find(x => t >= x.t0 && t < x.t1) || SC.shots[SC.shots.length - 1];
function pointOf(name, part = 'head', t = null) {
  const pr = propByName(name);
  if (pr) return t == null ? pr.obj.localToWorld(new THREE.Vector3(0, 0.8, 0)) : new THREE.Vector3(0, 0.8, 0).applyMatrix4(propFrame(pr, t));
  return actorPoint(name, part);
}
// Focus distance along the view axis to an actor's head, a vehicle, or metres.
function focusOf(f) {
  if (typeof f === 'number') return f;
  return pointOf(f, 'head').sub(camera.position).dot(camera.getWorldDirection(new THREE.Vector3()));
}
function aimCamera(s, t, k) {
  let pos, target, subject;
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
    subject = base;
  } else if (s.in) {
    const pr = propByName(s.in);
    // lag (s): a camera car or arm that follows the vehicle late — on acceleration the car pulls ahead in the frame,
    // on braking it drifts back. Without lag the camera is hard-mounted (hood, door, interior).
    const fr = s.lag ? propFrameLagged(pr, t, s.lag) : pr.obj.matrixWorld;
    pos = v3(s.from).lerp(v3(s.to || s.from), k).applyMatrix4(fr);
    target = s.aim ? v3(s.aim).applyMatrix4(pr.obj.matrixWorld) : actorPoint(s.look, 'head');
    if (s.lookOffset) target.add(v3(s.lookOffset));
    subject = pr.obj.position;
  } else {
    pos = v3(s.p0).lerp(v3(s.p1 || s.p0), k);
    // On a tripod an operator pans after a moving subject a little late (lag), never locked on it.
    target = typeof s.target === 'string' ? (s.lag && propByName(s.target) ? new THREE.Vector3(0, 0.8, 0).applyMatrix4(propFrameLagged(propByName(s.target), t, s.lag)) : pointOf(s.target, s.look || 'head')) : v3(s.t0p || s.target).lerp(v3(s.t1p || s.target), k);
    if (s.lookOffset) target.add(v3(s.lookOffset));
    subject = typeof s.target === 'string' ? target : pos;
  }
  const amp = keyed(s.shake ?? 0.01, t);
  pos.add(new THREE.Vector3(sn(t, 1.1, 1) * amp, sn(t, 0.9, 2) * amp * 0.7, sn(t, 0.7, 3) * amp * 0.5));
  camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(target);
  camera.rotateZ(sn(t, 0.6, 5) * amp * 0.6 + (s.roll || 0) * D2R);
  // Focus on an actor (z-depth of the head), a vehicle, or a fixed distance.
  // Rack focus: focus [[t, subject], ...] pulls from one subject to the next over `pull` seconds (absolute times).
  let fd = s.focusDist || 8;
  if (Array.isArray(s.focus)) {
    let i = 0; while (i < s.focus.length - 1 && t >= s.focus[i + 1][0]) i++;
    fd = focusOf(s.focus[i][1]);
    if (i > 0) { const kk = ease(Math.min(1, (t - s.focus[i][0]) / (s.pull || 0.7))); fd = THREE.MathUtils.lerp(focusOf(s.focus[i - 1][1]), fd, kk); }
  } else if (s.focus) fd = focusOf(s.focus);
  setLens(keyed(s.focal, t), s.fstop, fd);
  return subject;
}
function cameraAt(t) {
  const s = shotAt(t);
  const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))));
  if (!s.split) aimCamera(s, t, k);
  return s;
}

// ------------------------------------------------------------------ light
function setSun(focus, sm, s) {
  const L = { ...SC.light, ...(s && s.light) };
  const dir = v3(L.dir).normalize();
  if (sm) dir.add(new THREE.Vector3(sm.jy, 0, sm.jx).multiplyScalar(L.soft ?? 0.02)).normalize();   // soft shadow: the sun is a disc
  sun.color.set(L.color); sun.intensity = L.intensity; hemi.intensity = L.fill; hemi.color.set(L.sky || '#dfe6ff'); hemi.groundColor.set(L.ground || '#6a6258');
  const span = 22, sc = sun.shadow.camera;
  Object.assign(sc, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 400 }); sc.updateProjectionMatrix();
  sun.position.copy(focus).addScaledVector(dir, 150); sun.target.position.copy(focus); sun.target.updateMatrixWorld();
}
// Per-shot rig (scene rig + shot rig): motivated sources around the subject, re-aimed for each camera.
//   { type:'key', on, side:'short'|'broad', color, power, dist, height, front }  — short side = the side of the face
//      turned away from the camera (sculpts the face); broad = the side toward it (flatter, softer mood).
//   { type:'rim', on, color, power, dist }          — behind the subject, opposite the camera (separation)
//   { type:'fill', on, color, power }               — soft, from the camera side (the key:fill ratio is power/power)
//   { type:'point', at:[x,y,z] | on + local:[x,y,z] (vehicle frame), color, power, dist } — practicals (dashboard,
//      lamp, phone screen); { type:'glow', on } follows the actor's pendant with its glow keys (red).
function setRig(s, t) {
  rigLights.forEach(l => { l.intensity = 0; });
  const list = [...(SC.rig || []), ...(s.rig || [])].filter(r => t >= (r.t0 ?? -1e9) && t < (r.t1 ?? 1e9));
  list.slice(0, rigLights.length).forEach((r, i) => {
    const l = rigLights[i], pw = keyed(r.power ?? 1, t);
    l.color.set(r.color || '#ffffff'); l.distance = r.range || 0;
    if (r.type === 'point') {
      const pr = r.on && propByName(r.on);
      l.position.copy(pr ? pr.obj.localToWorld(v3(r.local)) : v3(r.at));
      l.intensity = pw; return;
    }
    const a = actors.find(x => x.name === r.on); if (!a || !a.fig.root.visible) return;
    if (r.type === 'glow') {                     // light from a glowing piece: the pendant (keyed) or the phone screen
      const pd = a.fig.root.getObjectByName(r.piece || 'pendant'); if (!pd || !pd.visible) return;
      const n = new THREE.Vector3(0, 0, 1).transformDirection(pd.matrixWorld);
      l.position.copy(pd.getWorldPosition(new THREE.Vector3())).addScaledVector(n, r.dist ?? 0.08);
      l.intensity = pw * (!r.piece && a.glow != null ? keyed(a.glow, t) : 1); return;
    }
    const H = actorPoint(r.on, 'head'), yaw = a.fig.root.rotation.y;
    const F = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const toCam = camera.position.clone().sub(H).setY(0).normalize();
    let R = new THREE.Vector3(F.z, 0, -F.x); if (R.dot(toCam) > 0) R.negate();         // R points away from the camera
    let dir;
    if (r.type === 'key') dir = F.clone().multiplyScalar(r.front ?? 0.75).addScaledVector(R, r.side === 'broad' ? -1 : 1);
    else if (r.type === 'rim') dir = toCam.clone().negate().addScaledVector(R, 0.6);
    else dir = toCam.clone().addScaledVector(R, -0.3);                                 // fill
    dir.normalize().setY(r.height ?? (r.type === 'rim' ? 0.5 : 0.3));
    l.position.copy(H).addScaledVector(dir, r.dist ?? (r.type === 'fill' ? 2 : 1.2));
    l.intensity = pw;
  });
}

// ------------------------------------------------------------------ frames
const SHUTTER = (SC.shutter ?? 180) / 360;                              // 180°: open half of each frame
function frame(i) {
  const t = i / FPS;
  renderer.setRenderTarget(accumRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.setRenderTarget(null);
  let shot;
  shot = shotAt(t);
  for (const sm of PLAN) {
    // Stay inside one shot: a sample never reaches across a cut.
    const ts = THREE.MathUtils.clamp(t + sm.dt * SHUTTER / FPS, shot.t0, shot.t1 - 1e-4);
    for (const pr of props) if (!pr.attach) placeProp(pr, ts);
    for (const a of actors) placeActor(a, ts);
    for (const pr of props) if (pr.attach) placeProp(pr, ts);      // held props follow the hand
    const k = ease(Math.min(1, Math.max(0, (ts - shot.t0) / (shot.t1 - shot.t0))));
    const views = shot.split ? shot.split.map((v, i) => ({ s: v, x: i ? W / 2 + 3 : 0, w: W / 2 - 3 })) : [{ s: shot, x: 0, w: W }];
    renderer.setRenderTarget(sampleRT);
    if (shot.split) { sampleRT.scissorTest = false; sampleRT.viewport.set(0, 0, W, H); renderer.clear(); }
    for (const v of views) {
      sampleRT.viewport.set(v.x, 0, v.w, H); sampleRT.scissor.set(v.x, 0, v.w, H); sampleRT.scissorTest = !!shot.split;
      renderer.setRenderTarget(sampleRT);
      camera.aspect = v.w / H;
      const subject = aimCamera(v.s, ts, k);
      applyAperture(sm.u, sm.v, sm.jx, sm.jy, v.w);
      setSun(subject, sm, v.s);
      setRig(v.s, ts);
      renderer.render(scene, camera);
    }
    sampleRT.viewport.set(0, 0, W, H); sampleRT.scissorTest = false; camera.aspect = W / H;
    addQuad.material.uniforms.w.value = 1 / PLAN.length;
    renderer.setRenderTarget(accumRT); renderer.autoClear = false; addQuad.render(renderer); renderer.autoClear = true;
  }
  renderer.setRenderTarget(null);
  grade.uniforms.seed.value = (i * 7.31) % 100;
  grade.uniforms.mir.value = shot.mirror ? 1 : 0;
  glitch.uniforms.amt.value = glitchAt(t); glitch.uniforms.seed.value = Math.floor(i / 2) * 1.37 % 50;
  composer.render();
  document.getElementById('info').textContent = `${SC.title} · ${t.toFixed(2)} s · ${shot.name || ''} ${shot.split ? 'split' : shot.focal + ' mm f/' + shot.fstop}`;
  return canvas.toDataURL('image/png');
}

const ready = (async () => {
  await loadCity(); loadProps(); await loadActors();
  return true;
})();
window.film = {
  ready, frame, scene, camera, actors, props, placeActor, placeProp, info: () => ({ title: SC.title, fps: FPS, frames: Math.round(SC.duration * FPS), width: W, height: H, audio: SC.audio, speeds: actors.map(a => a.speed) }),
};
// Preview in a browser: plays in real time.
if (!navigator.webdriver) ready.then(() => { const t0 = performance.now(); const loop = () => { frame(Math.floor((performance.now() - t0) / 1000 * FPS) % Math.round(SC.duration * FPS)); requestAnimationFrame(loop); }; loop(); });
