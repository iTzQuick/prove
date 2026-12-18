// Lova City kit: low-poly neon sunset city of the L.O.V.A. video, at real scale (metres), from lova-map.js.
// Every piece is built in world coordinates and shifted so its origin sits at LOVA_CENTER[kind].
import * as THREE from 'three';
import {
  rng, CITY, BLVD, BLVD_EDGE, CROSS_Z, CROSS, AVE_X, AVE, NEON_Z, NEON, MONO, STUDIO, RESID, BEDROOM, VILLA,
  DOWNTOWN, SUN, RESERVED, inRect, onRoad, LOVA_CENTER,
} from './lova-map.js';
import { sculptGeometry, sculptModel } from './sculpt.js';
import { SCULPTS, RECIPES, PALM_CROWN } from './sculpt-library.js';

const C = {
  asphalt: '#3a3744', asphaltWet: '#24202f', walk: '#c9b4ad', kerb: '#e2d6cf', ground: '#bba6a4',
  yellow: '#f2c230', white: '#f4f1ec', trunk: '#9a7a5a', frond: '#3f8a4a', frondDark: '#2f6e3c',
  glass: '#3b5480', glassDark: '#26304f', towerWhite: '#f1ece6', concrete: '#d9d2cc', metal: '#9aa1ad',
  pink: '#ff3fa4', cyan: '#2ff3ff', purple: '#a54bff', red: '#ff2a3c', warm: '#ffc77a',
  carRed: '#d01f26', seatRed: '#c3141e', black: '#18181c', wood: '#c9a27a', pinkWall: '#e9b3c6',
};
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, flatShading: true, ...extra });
const glassMat = (color = '#9fc4ff', opacity = 0.22) => new THREE.MeshStandardMaterial({ color, roughness: 0.08, metalness: 0.1, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
// Neon and lit windows: unlit, not tone-mapped, so they read as light sources in day and night shots.
const neon = (color = '#ffffff') => new THREE.MeshBasicMaterial({ color, toneMapped: false });

function add(out, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; out.push(m); return m;
}
function boxW(out, material, x0, x1, y0, y1, z0, z1) {
  return add(out, new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
}
function cylW(out, material, r0, r1, h, x, y, z, seg = 10) {
  return add(out, new THREE.CylinderGeometry(r0, r1, h, seg), material, x, y + h / 2, z);
}
// One draw call for many copies. Items: x, y, z, rx, ry, rz (order YXZ), sx, sy, sz, c (colour).
function instanced(geo, material, list, opts = {}) {
  const im = new THREE.InstancedMesh(geo, material, Math.max(1, list.length));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), col = new THREE.Color();
  const pos = new THREE.Vector3(), sc = new THREE.Vector3();
  list.forEach((it, i) => {
    q.setFromEuler(e.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ'));
    m4.compose(pos.set(it.x, it.y || 0, it.z), q, sc.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1));
    im.setMatrixAt(i, m4);
    if (it.c) im.setColorAt(i, col.set(it.c));
  });
  im.count = list.length;
  im.castShadow = opts.shadow !== false; im.receiveShadow = opts.receive !== false;
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.computeBoundingSphere();
  return im;
}
// Unit box with its base at y = 0: an instance's sy is its height.
const unitBox = () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
const bx = (x0, x1, y0, y1, z0, z1, c) => ({ x: (x0 + x1) / 2, y: y0, z: (z0 + z1) / 2, sx: Math.abs(x1 - x0), sy: y1 - y0, sz: Math.abs(z1 - z0), c });

// Rounded rectangle (or with a rectangular notch on the z0 side) extruded upward from y0 by h.
// Shape coordinates are (x, -z), so after rotateX(-90°) the shape lies on the ground plane.
function roundSlab(x0, x1, z0, z1, r, y0, h, notch = null) {
  const s = new THREE.Shape(), Y = (z) => -z;
  s.moveTo(x0 + r, Y(z0));
  if (notch) { s.lineTo(notch[0], Y(z0)); s.lineTo(notch[0], Y(z0 + notch[2])); s.lineTo(notch[1], Y(z0 + notch[2])); s.lineTo(notch[1], Y(z0)); }
  s.lineTo(x1 - r, Y(z0)); s.quadraticCurveTo(x1, Y(z0), x1, Y(z0 + r));
  s.lineTo(x1, Y(z1 - r)); s.quadraticCurveTo(x1, Y(z1), x1 - r, Y(z1));
  s.lineTo(x0 + r, Y(z1)); s.quadraticCurveTo(x0, Y(z1), x0, Y(z1 - r));
  s.lineTo(x0, Y(z0 + r)); s.quadraticCurveTo(x0, Y(z0), x0 + r, Y(z0));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 3 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
  return g;
}

// ------------------------------------------------------------------ sky
function skyDome(radius, stops, sunDir) {
  const g = new THREE.SphereGeometry(radius, 48, 24);
  const p = g.attributes.position, colors = [], col = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    stops(v, col, sunDir ? (v.clone().setY(0).normalize().dot(sunDir) + 1) / 2 : 0);
    colors.push(col.r, col.g, col.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false }));
}
function sky() {
  const west = new THREE.Vector3(0, 0, -1);
  const glowC = new THREE.Color('#ffcf6a'), orange = new THREE.Color('#ff8a4c'), pink = new THREE.Color('#f27aa6'),
    lilac = new THREE.Color('#b77cc9'), top = new THREE.Color('#5b4aa8'), east = new THREE.Color('#9a76c4'), below = new THREE.Color('#6e4a5e');
  const dome = skyDome(4300, (v, col, w) => {
    const e = Math.asin(v.y);
    if (e < 0) { col.copy(below); return; }
    const t = Math.min(1, e / (Math.PI / 2));
    const horizon = east.clone().lerp(orange, Math.pow(w, 1.4)).lerp(glowC, Math.pow(w, 8));
    col.copy(horizon).lerp(pink, Math.min(1, t * 4)).lerp(lilac, Math.min(1, t * 2.2)).lerp(top, Math.pow(t, 0.8));
  }, west);
  dome.renderOrder = -10; dome.frustumCulled = false;
  const e = SUN.el * Math.PI / 180;
  const sunPos = new THREE.Vector3(0, 4100 * Math.sin(e), -4100 * Math.cos(e));
  const sun = new THREE.Mesh(new THREE.CircleGeometry(170, 24), new THREE.MeshBasicMaterial({ color: '#fff1b8', toneMapped: false, fog: false }));
  sun.position.copy(sunPos); sun.lookAt(0, 0, 0); sun.renderOrder = -9;
  const halo = new THREE.Mesh(new THREE.CircleGeometry(520, 24), new THREE.MeshBasicMaterial({ color: '#ffb36a', transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false }));
  halo.position.copy(sunPos).multiplyScalar(1.02); halo.lookAt(0, 0, 0); halo.renderOrder = -9;
  // A few faceted low-poly clouds, pink toward the sun and lilac behind.
  const r = rng(77), list = [];
  for (let k = 0; k < 40; k++) {
    const ang = r() * Math.PI * 2, d = 900 + r() * 2200, x = Math.sin(ang) * d, z = -Math.cos(ang) * d;
    if (Math.abs(x) < 400 && z < 0) continue; // keep the boulevard view to the sun clear
    const s = 30 + r() * 50, w = z < 0 ? 1 : 0;
    for (let j = 0; j < 4; j++) list.push({ x: x + (r() - 0.5) * 160, y: 260 + r() * 260, z: z + (r() - 0.5) * 100, sx: s * 1.8, sy: s * 0.4, sz: s, ry: r() * 6,
      c: w ? ['#ffb0c4', '#ffa37a', '#f58ab8'][j % 3] : ['#c79ad8', '#a988d6', '#d6a2cf'][j % 3] });
  }
  const cl = instanced(new THREE.IcosahedronGeometry(1, 0), mat('#ffffff', { emissive: '#5a2a50', emissiveIntensity: 0.5 }), list, { shadow: false, receive: false });
  return [dome, halo, sun, cl];
}
function skyNight() {
  const horizon = new THREE.Color('#7a3fa8'), mid = new THREE.Color('#3a2470'), top = new THREE.Color('#120d33'), below = new THREE.Color('#1a1230');
  const dome = skyDome(3950, (v, col) => {
    const e = Math.asin(v.y);
    if (e < 0) { col.copy(below); return; }
    const t = Math.min(1, e / (Math.PI / 2));
    col.copy(horizon).lerp(mid, Math.min(1, t * 3)).lerp(top, Math.pow(t, 0.6));
  });
  dome.renderOrder = -8; dome.frustumCulled = false; // drawn after the sunset sky and its sun: covers them
  const r = rng(5), pos = [];
  for (let i = 0; i < 1400; i++) {
    const a = r() * Math.PI * 2, e = Math.asin(0.08 + r() * 0.92), d = 3800;
    pos.push(Math.cos(e) * Math.sin(a) * d, Math.sin(e) * d, -Math.cos(e) * Math.cos(a) * d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, toneMapped: false, fog: false }));
  stars.renderOrder = -7; stars.frustumCulled = false;
  const moon = new THREE.Mesh(new THREE.CircleGeometry(60, 16), new THREE.MeshBasicMaterial({ color: '#f6e9ff', toneMapped: false, fog: false }));
  moon.position.set(1400, 1500, -3200); moon.lookAt(0, 0, 0); moon.renderOrder = -7;
  return [dome, stars, moon];
}

// ------------------------------------------------------------------ ground and streets
function ground() {
  const out = [];
  const m = add(out, new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), mat(C.ground, { flatShading: false }), 0, -0.02, (CITY.z0 + CITY.z1) / 2);
  m.castShadow = false;
  return out;
}

function boulevard() {
  const out = [], asphalt = [], walks = [], kerbs = [], marks = [], yellow = [], wet = [];
  const z0 = BLVD.z1, z1 = BLVD.z0 + 300;
  // Ocean Boulevard: carriageway, kerbs and raised sidewalks.
  asphalt.push(bx(-BLVD.hw, BLVD.hw, 0, 0.02, z0, z1));
  for (const s of [-1, 1]) {
    walks.push(bx(s * BLVD.hw, s * BLVD_EDGE, 0, 0.15, z0, z1));
    kerbs.push(bx(s * (BLVD.hw - 0.02), s * (BLVD.hw + 0.25), 0, 0.17, z0, z1));
  }
  // Double yellow centre line, white dashed lane lines.
  for (const s of [-1, 1]) yellow.push(bx(s * 0.08, s * 0.22, 0.02, 0.03, z0, z1));
  for (let z = z1; z > z0; z -= 9) for (const s of [-1, 1]) marks.push(bx(s * 3.68, s * 3.82, 0.02, 0.03, z - 3, z));
  // Cross streets and avenues.
  const X0 = CITY.x0 - 300, X1 = CITY.x1 + 300;
  for (const cz of CROSS_Z) {
    (cz === NEON_Z ? wet : asphalt).push(bx(X0, X1, 0.005, 0.025, cz - CROSS.hw, cz + CROSS.hw));
    for (const s of [-1, 1]) walks.push(bx(X0, X1, 0, 0.15, cz + s * CROSS.hw, cz + s * (CROSS.hw + CROSS.walk)));
    for (let x = X0; x < X1; x += 8) if (Math.abs(x) > BLVD.hw + 1) yellow.push(bx(x, x + 3, 0.025, 0.035, cz - 0.07, cz + 0.07));
    // Zebra crossings on both sides of every boulevard intersection.
    for (const s of [-1, 1]) {
      const zc = cz + s * (CROSS.hw + 2.2);
      for (let x = -BLVD.hw + 0.4; x < BLVD.hw - 0.4; x += 1.1) marks.push(bx(x, x + 0.55, 0.03, 0.04, zc - 1.5, zc + 1.5));
      const xc = s * (BLVD.hw + 2.2);
      for (let z = cz - CROSS.hw + 0.4; z < cz + CROSS.hw - 0.4; z += 1.1) marks.push(bx(xc - 1.5, xc + 1.5, 0.03, 0.04, z, z + 0.55));
    }
  }
  for (const ax of AVE_X) {
    asphalt.push(bx(ax - AVE.hw, ax + AVE.hw, 0.004, 0.024, CITY.z0 - 300, CITY.z1 + 300));
    for (const s of [-1, 1]) walks.push(bx(ax + s * AVE.hw, ax + s * (AVE.hw + AVE.walk), 0, 0.15, CITY.z0 - 300, CITY.z1 + 300));
    for (let z = CITY.z1 + 300; z > CITY.z0 - 300; z -= 9) marks.push(bx(ax - 0.07, ax + 0.07, 0.026, 0.036, z - 3, z));
  }
  out.push(instanced(unitBox(), mat(C.asphalt), asphalt, { shadow: false }));
  out.push(instanced(unitBox(), mat(C.asphaltWet, { roughness: 0.18, metalness: 0.35 }), wet, { shadow: false }));
  out.push(instanced(unitBox(), mat(C.walk), walks, { shadow: false }));
  out.push(instanced(unitBox(), mat(C.kerb), kerbs, { shadow: false }));
  out.push(instanced(unitBox(), mat(C.white), marks, { shadow: false }));
  out.push(instanced(unitBox(), mat(C.yellow), yellow, { shadow: false }));
  // Traffic lights at the four corners of each boulevard intersection: pole, arm over the lanes, signal head.
  const poles = [], arms = [], heads = [], lamps = [];
  for (const cz of CROSS_Z) for (const [sx, sz] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) {
    const x = sx * (BLVD.hw + 0.8), z = cz + sz * (CROSS.hw + 4.4);
    poles.push({ x, y: 0, z, sx: 0.22, sy: 6.2, sz: 0.22 });
    arms.push(bx(Math.min(x, x - sx * 6), Math.max(x, x - sx * 6), 5.9, 6.1, z - 0.08, z + 0.08));
    const hx = x - sx * 4.5;
    heads.push(bx(hx - 0.2, hx + 0.2, 4.9, 5.95, z - 0.2, z + 0.2));
    lamps.push({ x: hx, y: 5.7, z: z + sz * 0.21, sx: 0.22, sy: 0.22, sz: 0.04, c: '#ff3b30' });
    lamps.push({ x: hx, y: 5.2, z: z + sz * 0.21, sx: 0.22, sy: 0.22, sz: 0.04, c: '#3dff7a' });
  }
  out.push(instanced(unitBox(), mat('#2a2c33', { metalness: 0.4, roughness: 0.5 }), [...poles, ...arms, ...heads]));
  out.push(instanced(new THREE.BoxGeometry(1, 1, 1), neon(), lamps, { shadow: false }));
  return out;
}

// Royal palms: straight pale trunk with a ring at the top and a crown of drooping fronds.
function palmList() {
  const r = rng(11), list = [];
  for (const s of [-1, 1]) for (let z = BLVD.z0 + 280; z > BLVD.z1 + 50; z -= 14) {
    if (CROSS_Z.some(cz => Math.abs(z - cz) < CROSS.hw + CROSS.walk + 3)) continue;
    list.push({ x: s * (BLVD.hw + 1.6), z, h: 11 + r() * 4, lean: (r() - 0.5) * 0.08 });
  }
  for (const s of [-1, 1]) for (let x = NEON.x0 + 8; x < NEON.x1 + 120; x += 18) list.push({ x, z: NEON_Z + s * (CROSS.hw + 1.3), h: 9 + r() * 3, lean: (r() - 0.5) * 0.1 });
  for (const s of [-1, 1]) for (let x = -NEON.x0 - 8; x > -340; x -= 20) list.push({ x, z: NEON_Z + s * (CROSS.hw + 1.3), h: 9 + r() * 3, lean: (r() - 0.5) * 0.1 });
  return list;
}
// Sculpted palms (sculpt-library.js): one trunk and one frond geometry, instanced for every palm.
// The trunk recipe is 10.6 m tall and is scaled to each palm's height; the crown follows PALM_CROWN.
function palms() {
  const r = rng(13), trunks = [], fronds = [];
  const H = 10.6;
  for (const p of palmList()) {
    const k = p.h / H;
    trunks.push({ x: p.x, y: 0, z: p.z, sx: 0.9 + k * 0.1, sy: k, sz: 0.9 + k * 0.1, rz: p.lean, ry: r() * 6 });
    const top = H * k - 0.05, tx = p.x - Math.sin(p.lean) * top, ty = Math.cos(p.lean) * top;
    const a0 = r() * 360;
    for (const [ry, rx] of PALM_CROWN) {
      fronds.push({ x: tx, y: ty, z: p.z, ry: (a0 + ry + (r() - 0.5) * 20) * Math.PI / 180, rx: (rx + (r() - 0.5) * 14) * Math.PI / 180,
        sx: 0.85 + r() * 0.3, sy: 1, sz: 0.85 + r() * 0.3, c: r() < 0.5 ? '#ffffff' : '#c9dcb8' });
    }
  }
  return [
    instanced(sculptGeometry(RECIPES.palmTrunk), new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.95 }), trunks),
    instanced(sculptGeometry(RECIPES.palmFrond, { flat: true }), new THREE.MeshStandardMaterial({ color: '#3e8a46', roughness: 0.8, flatShading: true, side: THREE.DoubleSide }), fronds),
  ];
}

// Street lamps between the palms: tall pole, arm over the road, glowing head.
function lights() {
  const out = [], poles = [], arms = [], heads = [];
  for (const s of [-1, 1]) for (let z = BLVD.z0 + 273; z > BLVD.z1 + 50; z -= 28) {
    if (CROSS_Z.some(cz => Math.abs(z - cz) < CROSS.hw + CROSS.walk + 3)) continue;
    const x = s * (BLVD.hw + 0.6);
    poles.push({ x, y: 0, z, sx: 0.18, sy: 8.6, sz: 0.18 });
    arms.push(bx(x, x - s * 2.2, 8.4, 8.55, z - 0.06, z + 0.06));
    heads.push({ x: x - s * 2.2, y: 8.15, z, sx: 0.7, sy: 0.25, sz: 0.35 });
  }
  for (const s of [-1, 1]) for (let x = -330; x < 330; x += 24) {
    if (Math.abs(x) < BLVD_EDGE + 2) continue;
    const z = NEON_Z + s * (CROSS.hw + 0.5);
    poles.push({ x, y: 0, z, sx: 0.15, sy: 6.5, sz: 0.15 });
    heads.push({ x, y: 6.4, z: z - s * 0.6, sx: 0.3, sy: 0.2, sz: 1.2 });
  }
  out.push(instanced(unitBox(), mat('#33363f', { metalness: 0.4, roughness: 0.5 }), [...poles, ...arms]));
  out.push(instanced(unitBox(), neon('#ffe2b0'), heads, { shadow: false }));
  return out;
}

// ------------------------------------------------------------------ buildings
const SHOP_COLORS = ['#b65a45', '#c97a5a', '#e8a987', '#e9d5bd', '#e48aa0', '#9ed3c0', '#d98c6a', '#f0c9a8', '#c0685a'];
const NEON_COLORS = [C.pink, C.cyan, C.purple, '#ff7a3c', C.pink, C.cyan];
// A building with decorated street faces. face: { axis: tangent axis 'x' | 'z', at: plane coordinate, dir: ±1 (outward), a0, a1 }.
function decorate(B, f, h, storeys, r, kind) {
  const { axis, at, dir, a0, a1 } = f, w = a1 - a0, o = at + dir * 0.06;
  const box = (t0, t1, y0, y1, dpt, c, list) => {
    const d0 = o, d1 = o + dir * dpt;
    // axis = the face's tangent axis: a face running along z sticks out along x, and vice versa.
    list.push(axis === 'z' ? bx(Math.min(d0, d1), Math.max(d0, d1), y0, y1, t0, t1, c) : bx(t0, t1, y0, y1, Math.min(d0, d1), Math.max(d0, d1), c));
  };
  if (kind !== 'tower') {
    // Shop front: dark glass, door, neon fascia strip, sometimes an awning.
    box(a0 + 0.5, a1 - 0.5, 0.3, 3.1, 0.08, r() < 0.3 ? '#3a2d4a' : '#2c3550', B.shopGlass);
    const neonC = NEON_COLORS[Math.floor(r() * NEON_COLORS.length)];
    box(a0 + 0.3, a1 - 0.3, 3.35, 3.55, 0.14, neonC, B.neon);
    if (r() < 0.6) box(a0 + 0.3, a1 - 0.3, h - 0.7, h - 0.55, 0.14, NEON_COLORS[Math.floor(r() * NEON_COLORS.length)], B.neon);
    if (r() < 0.45) {
      const awn = [C.pink, '#2f9fb0', '#e9e1d6', '#ff7a5c'][Math.floor(r() * 4)];
      box(a0 + 0.6, a1 - 0.6, 2.9, 3.15, 1.6, awn, B.trim);
    }
    // Upper windows with sills.
    for (let k = 1; k < storeys; k++) {
      const y = 3.8 + (k - 1) * 3.4 + 0.9;
      for (let t = a0 + 1.6; t < a1 - 1.4; t += 2.8) {
        box(t, t + 1.3, y, y + 1.6, 0.05, r() < 0.25 ? C.warm : '#33405e', r() < 0.25 ? B.lit : B.win);
        box(t - 0.1, t + 1.4, y - 0.15, y, 0.18, '#f1e6da', B.trim);
      }
    }
    box(a0 - 0.1, a1 + 0.1, h - 0.4, h, 0.35, '#f3e9df', B.trim); // cornice
    // Vertical neon sign blade on some corners.
    if (r() < 0.35 && w > 10) {
      const t = r() < 0.5 ? a0 + 1 : a1 - 1.6, nc = NEON_COLORS[Math.floor(r() * NEON_COLORS.length)];
      box(t, t + 0.6, 4.2, Math.min(h - 0.8, 9.5), 1.1, '#241c33', B.trim);
      box(t - 0.06, t + 0.66, 4.3, Math.min(h - 0.9, 9.4), 1.16, nc, B.neon);
    }
  }
}
function newBatch() { return { body: [], shopGlass: [], neon: [], trim: [], win: [], lit: [] }; }
function flushBatch(out, B, bodyMat) {
  out.push(instanced(unitBox(), bodyMat || mat('#ffffff'), B.body));
  out.push(instanced(unitBox(), mat('#ffffff', { roughness: 0.2, metalness: 0.2 }), B.shopGlass, { shadow: false }));
  out.push(instanced(unitBox(), mat('#ffffff'), B.trim));
  out.push(instanced(unitBox(), mat('#ffffff', { roughness: 0.25, metalness: 0.2 }), B.win, { shadow: false }));
  out.push(instanced(unitBox(), neon(), [...B.neon, ...B.lit], { shadow: false }));
}

// Low-rise brick and stucco shops (2-3 storeys) lining Ocean Boulevard up to the monorail and one block beyond.
function shops() {
  const out = [], B = newBatch(), r = rng(21);
  const blocks = [[300, 208], [192, 98], [82, -12], [-28, -122], [-138, -232]];
  for (const s of [-1, 1]) for (const [za, zb] of blocks) {
    let z = za - 0.5;
    while (z > zb + 4) {
      const w = Math.min(z - zb - 0.5, 9 + r() * 12), depth = 14 + r() * 8, storeys = 2 + Math.floor(r() * 2), h = 3.8 + (storeys - 1) * 3.4 + 0.6;
      const x0 = s * BLVD_EDGE, x1 = s * (BLVD_EDGE + depth), zz0 = z - w, zz1 = z;
      if (!RESERVED.some(R => inRect((x0 + x1) / 2, (zz0 + zz1) / 2, R, 2))) {
        B.body.push(bx(Math.min(x0, x1), Math.max(x0, x1), 0, h, zz0, zz1, SHOP_COLORS[Math.floor(r() * SHOP_COLORS.length)]));
        decorate(B, { axis: 'z', at: x0, dir: -s, a0: zz0, a1: zz1 }, h, storeys, r, 'shop');
        // Corner shops also face the cross street.
        if (CROSS_Z.some(cz => Math.abs(zz1 - (cz - CROSS.hw - CROSS.walk)) < 1.2)) decorate(B, { axis: 'x', at: zz1, dir: 1, a0: Math.min(x0, x1), a1: Math.max(x0, x1) }, h, storeys, r, 'shop');
        if (CROSS_Z.some(cz => Math.abs(zz0 - (cz + CROSS.hw + CROSS.walk)) < 1.2)) decorate(B, { axis: 'x', at: zz0, dir: -1, a0: Math.min(x0, x1), a1: Math.max(x0, x1) }, h, storeys, r, 'shop');
      }
      z -= w + 0.3;
    }
  }
  flushBatch(out, B);
  return out;
}

// Neon Street: dark purple and teal fronts, neon outlines, glowing shop windows and floating hologram signs.
function neonStreet() {
  const out = [], B = newBatch(), r = rng(31), holo = [], holoBox = [], vents = [];
  const sides = [[1, NEON_Z + CROSS.hw + CROSS.walk, NEON.x0 + 18], [-1, NEON_Z - CROSS.hw - CROSS.walk, STUDIO.x1 + 4]];
  for (const [s, zEdge, xStart] of sides) {
    let x = xStart;
    while (x < NEON.x1) {
      const w = 8 + r() * 9, depth = 14 + r() * 6, storeys = 2 + Math.floor(r() * 3), h = 3.8 + (storeys - 1) * 3.4 + 0.6;
      const z0 = zEdge, z1 = zEdge + s * depth;
      B.body.push(bx(x, x + w, 0, h, Math.min(z0, z1), Math.max(z0, z1), ['#3b2a55', '#2a3d4f', '#4a2546', '#26283c', '#3f3150'][Math.floor(r() * 5)]));
      decorate(B, { axis: 'x', at: z0, dir: -s, a0: x, a1: x + w }, h, storeys, r, 'shop');
      // Neon outline along the roof edge and down the corners.
      const nc = NEON_COLORS[Math.floor(r() * NEON_COLORS.length)], f = z0 - s * 0.1;
      B.neon.push(bx(x + 0.1, x + w - 0.1, h - 0.15, h, f - 0.08, f + 0.08, nc));
      for (const xe of [x + 0.1, x + w - 0.25]) B.neon.push(bx(xe, xe + 0.15, 3.6, h, f - 0.08, f + 0.08, nc));
      // Glowing shop interior.
      B.lit.push(bx(x + 0.8, x + w - 0.8, 0.4, 2.9, f - s * 0.05, f - s * 0.12, ['#9a3f86', '#3f8d99', '#6c4a9e'][Math.floor(r() * 3)]));
      if (r() < 0.55) {
        const hc = [C.cyan, C.pink, C.purple][Math.floor(r() * 3)], hx = x + w / 2, hz = f - s * 1.4, hy = Math.min(h + 2.2, 7.5);
        (r() < 0.5 ? holo : holoBox).push({ x: hx, y: hy, z: hz, sx: 1.1, sy: 1.1, sz: 1.1, ry: r(), rx: 0.4, c: hc });
        B.trim.push(bx(hx - 0.05, hx + 0.05, h - 1.5, hy - 0.6, f - s * 0.1, f - s * 1.4, '#2a2a33'));
      }
      if (r() < 0.3) vents.push({ x: x + w / 2, y: 0, z: NEON_Z + (r() - 0.5) * 6, sx: 1.4, sy: 0.05, sz: 0.9 });
      x += w + 0.3;
    }
  }
  flushBatch(out, B);
  out.push(instanced(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, toneMapped: false }), holo, { shadow: false }));
  out.push(instanced(new THREE.BoxGeometry(1.4, 1.4, 1.4), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, toneMapped: false }), holoBox, { shadow: false }));
  out.push(instanced(unitBox(), mat('#5b5866', { metalness: 0.6, roughness: 0.4 }), vents, { shadow: false }));
  return out;
}

// Tower styles seen in the gallery: white round towers ringed by balconies, twisted towers, glass slabs.
function towerInto(T, x, z, h, kind, r, lit = 0.18) {
  const fl = 3.2;
  if (kind === 'round') {
    const rad = 9 + r() * 7;
    T.cores.push({ x, y: 0, z, sx: rad, sy: h, sz: rad, c: r() < 0.5 ? C.glass : '#4a6a9a' });
    for (let y = fl; y < h; y += fl) T.rings.push({ x, y, z, sx: rad + 0.9, sy: 0.32, sz: rad + 0.9 });
    T.rings.push({ x, y: h, z, sx: rad + 0.4, sy: 1.2, sz: rad + 0.4 });
    for (let k = 0; k < h / fl * 0.6; k++) if (r() < lit) { const a = r() * 6.28, y = fl * (1 + Math.floor(r() * (h / fl - 1))); T.lit.push({ x: x + Math.cos(a) * (rad + 0.02), y: y + 0.6, z: z + Math.sin(a) * (rad + 0.02), sx: 2, sy: 1.6, sz: 0.1, ry: -a + Math.PI / 2, c: C.warm }); }
  } else if (kind === 'twist') {
    const w = 18 + r() * 8, d = 18 + r() * 8, tw = (r() < 0.5 ? -1 : 1) * (0.5 + r()) * Math.PI / 180;
    let k = 0;
    for (let y = 0; y < h; y += fl, k++) {
      T.cores.push({ x, y, z, sx: w, sy: fl - 0.35, sz: d, ry: k * tw * 3, c: '#4d6b9e', box: true });
      T.rings.push({ x, y: y + fl - 0.35, z, sx: w + 1.2, sy: 0.35, sz: d + 1.2, ry: k * tw * 3, box: true });
    }
  } else {
    const w = 20 + r() * 16, d = 16 + r() * 10, c = ['#6f8fbf', '#9ab7d8', '#5f6f9a', '#a08cc0'][Math.floor(r() * 4)];
    T.cores.push({ x, y: 0, z, sx: w, sy: h, sz: d, c, box: true });
    for (let y = fl * 3; y < h; y += fl * 3) T.rings.push({ x, y, z, sx: w + 0.3, sy: 0.5, sz: d + 0.3, box: true });
    T.rings.push({ x, y: h, z, sx: w * 0.6, sy: 4, sz: d * 0.6, box: true });
  }
}
function flushTowers(out, T) {
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 18).translate(0, 0.5, 0);
  out.push(instanced(cyl, mat('#ffffff', { roughness: 0.25, metalness: 0.25 }), T.cores.filter(t => !t.box)));
  out.push(instanced(cyl, mat(C.towerWhite), T.rings.filter(t => !t.box)));
  out.push(instanced(unitBox(), mat('#ffffff', { roughness: 0.3, metalness: 0.2 }), T.cores.filter(t => t.box)));
  out.push(instanced(unitBox(), mat(C.towerWhite), T.rings.filter(t => t.box)));
  out.push(instanced(new THREE.PlaneGeometry(1, 1), neon(), T.lit, { shadow: false }));
}
// Behind the shop rows: blocks of mid-rise and high-rise towers, taller toward downtown (-Z).
function towers() {
  const out = [], r = rng(41), T = { cores: [], rings: [], lit: [] }, mid = newBatch();
  for (let x = CITY.x0 + 12; x < CITY.x1 - 12; x += 36) for (let z = CITY.z1 - 14; z > CITY.z0 + 12; z -= 36) {
    const jx = x + (r() - 0.5) * 8, jz = z + (r() - 0.5) * 8;
    if (onRoad(jx, jz, 16)) continue;
    if (Math.abs(jx) < BLVD_EDGE + 30 && jz > -240) continue; // the shop rows
    if (jx > NEON.x0 && jx < NEON.x1 + 20 && Math.abs(jz - NEON_Z) < 48) continue; // Neon Street fronts
    if (RESERVED.some(R => inRect(jx, jz, R, 22))) continue;
    if (r() < 0.12) continue; // a few plazas and parking lots
    const far = Math.max(0, -jz) / 420;
    const h = r() < 0.35 - far * 0.2 ? 12 + r() * 14 : 30 + r() * 50 + far * 90 + (Math.abs(jx) < 90 ? 20 : 0);
    if (h < 28) { // mid-rise stucco block with windows on all sides
      const w = 18 + r() * 10, d = 18 + r() * 10, storeys = Math.round(h / 3.4);
      mid.body.push(bx(jx - w / 2, jx + w / 2, 0, h, jz - d / 2, jz + d / 2, SHOP_COLORS[Math.floor(r() * SHOP_COLORS.length)]));
      for (const [axis, at, dir, a0, a1] of [['x', jz + d / 2, 1, jx - w / 2, jx + w / 2], ['x', jz - d / 2, -1, jx - w / 2, jx + w / 2], ['z', jx + w / 2, 1, jz - d / 2, jz + d / 2], ['z', jx - w / 2, -1, jz - d / 2, jz + d / 2]])
        decorate(mid, { axis, at, dir, a0, a1 }, h, storeys, r, 'shop');
      continue;
    }
    towerInto(T, jx, jz, h, ['round', 'round', 'twist', 'slab'][Math.floor(r() * 4)], r);
  }
  // The white curved towers that line the far end of the boulevard (seen in every sunset shot).
  for (const s of [-1, 1]) for (let z = -250; z > CITY.z0; z -= 46) towerInto(T, s * (BLVD_EDGE + 16 + r() * 6), z - r() * 10, 70 + r() * 70, r() < 0.7 ? 'round' : 'twist', r);
  flushTowers(out, T);
  flushBatch(out, mid);
  return out;
}
// Downtown at the end of the boulevard, toward the sun: dense high-rise cluster, simpler detail.
function downtown() {
  const out = [], r = rng(51), T = { cores: [], rings: [], lit: [] };
  for (let z = DOWNTOWN.z0 - 20; z > DOWNTOWN.z1; z -= 42) for (let x = -DOWNTOWN.x; x <= DOWNTOWN.x; x += 42) {
    const jx = x + (r() - 0.5) * 12, jz = z + (r() - 0.5) * 12;
    if (Math.abs(jx) < BLVD_EDGE + 14) continue;
    if (r() < 0.15) continue;
    const peak = 1 - Math.min(1, Math.abs(jz + 850) / 600) * 0.5 - Math.min(1, Math.abs(jx) / DOWNTOWN.x) * 0.4;
    towerInto(T, jx, jz, 60 + r() * 120 * peak + 80 * peak, ['round', 'round', 'twist', 'slab', 'slab'][Math.floor(r() * 5)], r, 0.1);
  }
  flushTowers(out, T);
  return out;
}

// ------------------------------------------------------------------ monorail
function monorail() {
  const out = [], { z, deck } = MONO, conc = mat(C.concrete), pillars = [];
  boxW(out, conc, MONO.x0, MONO.x1, deck - 1.4, deck, z - 3.2, z + 3.2); // deck
  for (const s of [-1, 1]) {
    boxW(out, conc, MONO.x0, MONO.x1, deck, deck + 1.1, z + s * 3.0, z + s * 3.2); // parapets
    boxW(out, mat('#c8c2bc'), MONO.x0, MONO.x1, deck, deck + MONO.beamH, z + s * 1.6 - MONO.beamW / 2, z + s * 1.6 + MONO.beamW / 2); // guideways
  }
  // Glowing underside strips (cyan and pink), seen from the street at night.
  boxW(out, neon(C.cyan), MONO.x0, MONO.x1, deck - 1.45, deck - 1.38, z - 3.25, z - 3.0);
  boxW(out, neon(C.pink), MONO.x0, MONO.x1, deck - 1.45, deck - 1.38, z + 3.0, z + 3.25);
  // Portal frames: two columns on the sidewalk edges and a cross beam under the deck, so the street stays clear.
  const zc = CROSS.hw + 0.7;
  for (let x = MONO.x0; x <= MONO.x1; x += MONO.span) {
    if (Math.abs(x) < BLVD_EDGE + 1) continue;
    for (const s of [-1, 1]) pillars.push({ x, y: 0, z: z + s * zc, sx: 1.1, sy: deck - 1.4, sz: 1.1 });
    pillars.push({ x, y: deck - 2.4, z, sx: 1.4, sy: 1.0, sz: 2 * zc + 1.1 });
  }
  for (const sx of [-1, 1]) for (const s of [-1, 1]) pillars.push({ x: sx * (BLVD_EDGE + 1.5), y: 0, z: z + s * zc, sx: 1.1, sy: deck - 1.4, sz: 1.1 });
  for (const sx of [-1, 1]) pillars.push({ x: sx * (BLVD_EDGE + 1.5), y: deck - 2.4, z, sx: 1.4, sy: 1.0, sz: 2 * zc + 1.1 });
  out.push(instanced(unitBox(), conc, pillars));
  // Three-car white train on the north guideway, just west of the boulevard.
  const tz = z + 1.6, y0 = deck + MONO.beamH - 0.4, carGap = 1;
  for (let i = 0; i < MONO.cars; i++) {
    const x0 = MONO.trainX - i * (MONO.carL + carGap), x1 = x0 - MONO.carL;
    boxW(out, mat('#f4f4f6', { roughness: 0.35 }), x1, x0, y0, y0 + MONO.carH, tz - MONO.carW / 2, tz + MONO.carW / 2);
    boxW(out, mat('#1f2a44', { roughness: 0.15, metalness: 0.3 }), x1 + 0.6, x0 - 0.6, y0 + 1.6, y0 + 2.7, tz - MONO.carW / 2 - 0.02, tz + MONO.carW / 2 + 0.02); // window band
    boxW(out, neon(C.cyan), x1 + 0.2, x0 - 0.2, y0 + 1.2, y0 + 1.35, tz - MONO.carW / 2 - 0.03, tz + MONO.carW / 2 + 0.03);
    boxW(out, neon(C.pink), x1 + 0.2, x0 - 0.2, y0 + 0.5, y0 + 0.62, tz - MONO.carW / 2 - 0.03, tz + MONO.carW / 2 + 0.03);
  }
  // Rounded nose on the leading car (facing +X).
  const nose = add(out, new THREE.SphereGeometry(1, 10, 6, 0, Math.PI), mat('#f4f4f6', { roughness: 0.35 }), MONO.trainX, y0 + MONO.carH / 2, tz);
  nose.rotation.y = Math.PI / 2; nose.scale.set(MONO.carW / 2, MONO.carH / 2, 2.2);
  return out;
}

// ------------------------------------------------------------------ LOVA Studio tower, studio and roof terrace
function studioTower() {
  const out = [], { x0, x1, z0, z1, floorY, roomH, h } = STUDIO, glass = mat('#2d4570', { roughness: 0.12, metalness: 0.4 });
  boxW(out, glass, x0, x1, 4.5, floorY - 0.3, z0, z1);
  const bands = [];
  for (let y = 4.5; y < floorY; y += 3.6) bands.push(bx(x0 - 0.15, x1 + 0.15, y, y + 0.4, z0 - 0.15, z1 + 0.15));
  for (let x = x0; x <= x1 + 0.01; x += 4) for (const zz of [z0 - 0.12, z1 + 0.12]) bands.push(bx(x - 0.12, x + 0.12, 4.5, floorY, zz - 0.06, zz + 0.06));
  out.push(instanced(unitBox(), mat('#dfe3ea'), bands));
  boxW(out, mat('#dfe3ea'), x0, x1, floorY - 0.3, floorY, z0, z1);              // penthouse floor slab
  boxW(out, mat('#dfe3ea'), x0 - 0.4, x1 + 0.4, floorY + roomH, h, z0 - 0.4, z1 + 0.4); // roof slab
  // Penthouse glass walls with mullions; the interior is the lova_studio piece.
  const gm = glassMat('#9fc4ff', 0.18);
  boxW(out, gm, x0, x1, floorY, floorY + roomH, z0, z0 + 0.04);
  boxW(out, gm, x0, x1, floorY, floorY + roomH, z1 - 0.04, z1);
  boxW(out, gm, x0, x0 + 0.04, floorY, floorY + roomH, z0, z1);
  boxW(out, gm, x1 - 0.04, x1, floorY, floorY + roomH, z0, z1);
  const mull = [];
  for (let x = x0; x <= x1 + 0.01; x += 2) for (const zz of [z0, z1]) mull.push(bx(x - 0.06, x + 0.06, floorY, floorY + roomH, zz - 0.06, zz + 0.06));
  for (let zz = z0; zz <= z1 + 0.01; zz += 2) for (const x of [x0, x1]) mull.push(bx(x - 0.06, x + 0.06, floorY, floorY + roomH, zz - 0.06, zz + 0.06));
  out.push(instanced(unitBox(), mat('#1c1f27', { metalness: 0.5 }), mull, { shadow: false }));
  // Lobby on Neon Street (+Z face): dark base, canopy, red-lit elevator doorway with its call button.
  boxW(out, mat('#1d1a26'), x0, x1, 0, 4.5, z0, z1);
  boxW(out, mat('#2a2633'), x0 + 8, x1 - 8, 4.2, 4.5, z1, z1 + 3);
  const dx = (x0 + x1) / 2;
  boxW(out, neon('#ff2238'), dx - 1.5, dx + 1.5, 0, 3.0, z1 + 0.01, z1 + 0.05);
  boxW(out, mat('#120d14'), dx - 1.7, dx - 1.5, 0, 3.1, z1, z1 + 0.15); boxW(out, mat('#120d14'), dx + 1.5, dx + 1.7, 0, 3.1, z1, z1 + 0.15);
  boxW(out, mat('#120d14'), dx - 1.7, dx + 1.7, 3.0, 3.2, z1, z1 + 0.15);
  add(out, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12).rotateX(Math.PI / 2), neon('#ff2a2a'), dx + 2.1, 1.15, z1 + 0.06);
  boxW(out, neon(C.pink), dx - 5, dx + 5, 4.6, 5.3, z1 + 3, z1 + 3.1); // "LOVA STUDIO" light bar
  return out;
}

// LOVA recording studio, penthouse at 50.4 m (from the reference renders): a control room with a skyline window,
// a lowered ceiling tray with red and magenta neon coves and downlights, red LED strips at the floor, the mixing
// desk facing a glass wall onto a foam-lined vocal booth, red velvet sofas, a black leather chair, red-ringed
// speakers. The furniture and gear are sculpted (sculpt-studio.js). The lounge and the corridor stay to the east.
function placeSculpt(out, name, x, y, z, ryDeg = 0) {
  const g = sculptModel(SCULPTS[name]);
  g.position.set(x, y, z); g.rotation.y = ryDeg * Math.PI / 180; out.push(g); return g;
}
// Builds objects in a local frame (front toward -Z), then places and turns the whole group.
function inFrame(out, x, y, z, ryDeg, build) {
  const list = []; build(list);
  const g = new THREE.Group(); for (const m of list) g.add(m);
  g.position.set(x, y, z); g.rotation.y = ryDeg * Math.PI / 180; out.push(g); return g;
}
function glowLight(out, color, intensity, distance, x, y, z) {
  const l = new THREE.PointLight(color, intensity, distance, 1.6); l.position.set(x, y, z); out.push(l); return l;
}
// Pyramid acoustic foam on one wall face: rectangle u0..u1 (along the wall) x v0..v1 (height), facing `dir`.
function foamWall(list, dir, fixed, u0, u1, v0, v1, cut) {
  const step = 0.15;
  for (let u = u0 + step / 2; u < u1; u += step) for (let v = v0 + step / 2; v < v1; v += step) {
    if (cut && u > cut[0] && u < cut[1] && v > cut[2] && v < cut[3]) continue;
    if (dir === '+z') list.push({ x: u, y: v, z: fixed, rx: Math.PI / 2 });
    if (dir === '-z') list.push({ x: u, y: v, z: fixed, rx: -Math.PI / 2 });
    if (dir === '+x') list.push({ x: fixed, y: v, z: u, rz: -Math.PI / 2 });
    if (dir === '-x') list.push({ x: fixed, y: v, z: u, rz: Math.PI / 2 });
  }
}
// Mixing desk in its own frame: the engineer sits at +Z and looks toward -Z.
function mixingDesk(list) {
  const top = mat('#1d1c22', { roughness: 0.4, metalness: 0.2 }), leg = mat('#141318', { roughness: 0.5, metalness: 0.3 });
  boxW(list, top, -1.6, 1.6, 0.74, 0.8, -0.45, 0.5);
  // Slanted A-frame legs, a foot bar and a back panel.
  for (const x of [-1.45, 1.45]) for (const s of [-1, 1]) {
    const b = add(list, new THREE.BoxGeometry(0.07, 0.86, 0.08), leg, x, 0.37, s * 0.21); b.rotation.x = -s * 0.5;
  }
  for (const x of [-1.45, 1.45]) boxW(list, leg, x - 0.035, x + 0.035, 0, 0.04, -0.44, 0.44);
  boxW(list, leg, -1.4, 1.4, 0.3, 0.72, -0.42, -0.4);
  boxW(list, neon('#ff1f3a'), -1.5, 1.5, 0.705, 0.725, 0.47, 0.5);               // red LED under the front edge
  boxW(list, neon('#ff1f3a'), -1.35, 1.35, 0.005, 0.02, -0.38, -0.33);           // and its glow on the floor
  // Sloped console: faders near the engineer, rows of knobs, LED meters at the far edge.
  const con = new THREE.Group(); con.position.set(0, 0.84, -0.08); con.rotation.x = 0.16; list.push(con);
  const cl = [];
  boxW(cl, mat('#24232b', { roughness: 0.45, metalness: 0.25 }), -1.0, 1.0, -0.05, 0.0, -0.3, 0.3);
  boxW(cl, mat('#18171c'), -1.0, 1.0, 0.0, 0.07, -0.3, -0.24);
  const caps = [], slots = [], knobs = [], leds = [];
  for (let i = 0; i < 28; i++) {
    const x = -0.92 + i * 0.068;
    slots.push({ x, y: 0.002, z: 0.17, sx: 0.008, sy: 0.004, sz: 0.2 });
    caps.push({ x, y: 0.015, z: 0.1 + ((i * 7) % 5) * 0.03, sx: 0.034, sy: 0.022, sz: 0.022, c: i % 8 === 7 ? '#d8202c' : '#b8bcc6' });
    for (let r = 0; r < 4; r++) knobs.push({ x, y: 0.012, z: -0.15 + r * 0.055, c: r === 0 ? '#d8202c' : r === 3 ? '#3b6dff' : '#c7cad2' });
    for (let k = 0; k < 6; k++) leds.push({ x, y: 0.012 + k * 0.009, z: -0.238, sx: 0.03, sy: 0.006, sz: 0.004, c: k > 4 ? '#ff2a2a' : k > 3 ? '#ffd23a' : '#3cff6a' });
  }
  cl.push(instanced(unitBox(), mat('#0a0a0c'), slots, { shadow: false }));
  cl.push(instanced(unitBox(), mat('#ffffff', { roughness: 0.35, metalness: 0.4 }), caps, { shadow: false }));
  cl.push(instanced(new THREE.CylinderGeometry(0.011, 0.013, 0.024, 8), mat('#ffffff', { roughness: 0.4, metalness: 0.3 }), knobs, { shadow: false }));
  cl.push(instanced(unitBox(), neon(), leds, { shadow: false }));
  for (const m of cl) con.add(m);
  // Screen with the session in cyan, keyboard and mouse, laptop, MIDI keyboard, outboard rack.
  boxW(list, mat('#101014'), -0.04, 0.04, 0.8, 1.0, -0.4, -0.34);
  const scr = new THREE.Group(); scr.position.set(0, 1.2, -0.38); scr.rotation.x = -0.08; list.push(scr);
  const sl = [];
  boxW(sl, mat('#0d0d11'), -0.42, 0.42, -0.26, 0.26, -0.02, 0.02);
  boxW(sl, neon('#53d6ff'), -0.39, 0.39, -0.23, 0.23, 0.021, 0.024);
  boxW(sl, neon('#e9fbff'), -0.39, 0.39, 0.16, 0.23, 0.025, 0.027);
  boxW(sl, neon('#1d5c9a'), -0.39, -0.25, -0.23, 0.16, 0.025, 0.027);
  for (const m of sl) scr.add(m);
  boxW(list, mat('#e9e9ec'), -0.24, 0.24, 0.8, 0.818, 0.3, 0.44);
  add(list, new THREE.SphereGeometry(0.025, 8, 6).scale(1, 0.5, 1.5), mat('#e9e9ec'), 0.38, 0.81, 0.37);
  boxW(list, mat('#c9ccd3', { metalness: 0.7, roughness: 0.3 }), -1.45, -1.12, 0.8, 0.815, 0.04, 0.27);
  const lid = new THREE.Group(); lid.position.set(-1.285, 0.815, 0.04); lid.rotation.x = -0.32; list.push(lid);
  const ll = []; boxW(ll, mat('#c9ccd3', { metalness: 0.7, roughness: 0.3 }), -0.165, 0.165, 0, 0.22, -0.008, 0); boxW(ll, neon('#9ec9ff'), -0.15, 0.15, 0.012, 0.205, 0.001, 0.003);
  for (const m of ll) lid.add(m);
  boxW(list, mat('#141417'), 0.82, 1.5, 0.8, 0.86, 0.12, 0.38);
  const wk = [], bk = [];
  for (let i = 0; i < 25; i++) wk.push({ x: 0.84 + i * 0.026 + 0.012, y: 0.862, z: 0.31, sx: 0.023, sy: 0.012, sz: 0.12 });
  for (let i = 0; i < 24; i++) if (i % 7 !== 2 && i % 7 !== 6) bk.push({ x: 0.84 + i * 0.026 + 0.025, y: 0.872, z: 0.285, sx: 0.014, sy: 0.014, sz: 0.07 });
  list.push(instanced(unitBox(), mat('#f4f4f2'), wk, { shadow: false }), instanced(unitBox(), mat('#111114'), bk, { shadow: false }));
  const rack = new THREE.Group(); rack.position.set(1.18, 0.8, -0.18); rack.rotation.x = -0.35; list.push(rack);
  const rl = [], rk = [], rled = [];
  boxW(rl, mat('#1c1b21', { roughness: 0.4, metalness: 0.3 }), -0.38, 0.38, 0, 0.36, -0.08, 0.08);
  for (let u = 0; u < 4; u++) {
    boxW(rl, mat(u % 2 ? '#2b2a31' : '#34333b', { metalness: 0.5, roughness: 0.35 }), -0.37, 0.37, 0.02 + u * 0.085, 0.095 + u * 0.085, 0.08, 0.085);
    for (let k = 0; k < 7; k++) rk.push({ x: -0.3 + k * 0.08, y: 0.058 + u * 0.085, z: 0.095, rx: Math.PI / 2, c: '#c7cad2' });
    rled.push({ x: 0.33, y: 0.058 + u * 0.085, z: 0.087, sx: 0.02, sy: 0.012, sz: 0.004, c: u % 2 ? '#3cff6a' : '#ff3a3a' });
  }
  rl.push(instanced(new THREE.CylinderGeometry(0.012, 0.014, 0.02, 8), mat('#ffffff', { metalness: 0.4, roughness: 0.4 }), rk, { shadow: false }));
  rl.push(instanced(unitBox(), neon(), rled, { shadow: false }));
  for (const m of rl) rack.add(m);
}
function studio() {
  const out = [], { x0, x1, z0, z1, floorY: y, roomH } = STUDIO;
  const ceil = y + roomH - 0.25;                                      // 3.95 m
  const wall = mat('#857683', { roughness: 0.85 }), wallDark = mat('#3a333d', { roughness: 0.9 }), panel = mat('#2a252d', { roughness: 0.95 });
  const CR = { x0: x0 + 0.6, x1: 49, z0: z0 + 0.6, z1: z0 + 12 };    // control room
  const BO = { x0: 49.2, x1: 54, z0: CR.z0, z1: CR.z0 + 6 };         // vocal booth
  // Floors and the ceiling of the whole penthouse.
  boxW(out, mat('#26212a', { roughness: 0.35, metalness: 0.15 }), x0 + 0.05, x1 - 0.05, y, y + 0.02, z0 + 0.05, z1 - 0.05);
  boxW(out, mat('#1a181d', { roughness: 1 }), BO.x0, BO.x1, y + 0.02, y + 0.03, BO.z0, BO.z1);
  boxW(out, mat('#141217'), x0 + 0.05, x1 - 0.05, ceil, ceil + 0.2, z0 + 0.05, z1 - 0.05);

  // ---- control room walls
  const W = { y0: y, y1: ceil };
  // West wall with the big skyline window (frame, mullion, faint glass).
  const win = { x0: 41.4, x1: 47.4, y0: y + 0.85, y1: y + 2.85 };
  boxW(out, wall, CR.x0, CR.x1, W.y0, win.y0, CR.z0 - 0.2, CR.z0);
  boxW(out, wall, CR.x0, CR.x1, win.y1, W.y1, CR.z0 - 0.2, CR.z0);
  boxW(out, wall, CR.x0, win.x0, win.y0, win.y1, CR.z0 - 0.2, CR.z0);
  boxW(out, wall, win.x1, CR.x1, win.y0, win.y1, CR.z0 - 0.2, CR.z0);
  const frame = mat('#121115', { metalness: 0.5, roughness: 0.4 });
  for (const [a, b, c, d] of [[win.x0, win.x1, win.y0 - 0.06, win.y0], [win.x0, win.x1, win.y1, win.y1 + 0.06], [win.x0 - 0.06, win.x0, win.y0, win.y1], [win.x1, win.x1 + 0.06, win.y0, win.y1], [44.37, 44.43, win.y0, win.y1]])
    boxW(out, frame, a, b, c, d, CR.z0 - 0.04, CR.z0 + 0.03);
  boxW(out, glassMat('#9ab8ff', 0.1), win.x0, win.x1, win.y0, win.y1, CR.z0 - 0.12, CR.z0 - 0.1);
  // South wall (solid, acoustic panels) and the back wall toward the corridor, with the door.
  boxW(out, wall, x0 + 0.4, CR.x0, W.y0, W.y1, CR.z0 - 0.2, CR.z1);
  boxW(out, wall, x0 + 0.05, 55.4, W.y0, W.y1, CR.z1, CR.z1 + 0.2);
  boxW(out, wall, 57.8, x1 - 0.05, W.y0, W.y1, CR.z1, CR.z1 + 0.2);
  boxW(out, wall, 55.4, 57.8, y + 2.6, W.y1, CR.z1, CR.z1 + 0.2);                      // opening lounge → north side
  boxW(out, neon('#ff2fd2'), 55.4, 57.8, y + 2.56, y + 2.6, CR.z1 - 0.01, CR.z1 + 0.21);
  boxW(out, mat('#17141a'), 47.4, 48.6, y, y + 2.3, CR.z1 - 0.03, CR.z1 + 0.23);
  boxW(out, neon('#ff2a40'), 47.4, 48.6, y + 2.3, y + 2.34, CR.z1 - 0.04, CR.z1 - 0.02);
  const panels = [];
  for (const zc of [-60.2, -58.7, -57.2, -55.2, -53.7]) panels.push(bx(CR.x0, CR.x0 + 0.06, y + 0.9, y + 2.5, zc - 0.6, zc + 0.6));
  for (const xc of [41.9, 43.4, 44.9]) panels.push(bx(xc - 0.6, xc + 0.6, y + 0.9, y + 2.5, CR.z1 - 0.06, CR.z1));
  for (const xc of [CR.x0 + 0.38, 48.25]) panels.push(bx(xc - 0.3, xc + 0.3, y + 0.85, y + 2.85, CR.z0, CR.z0 + 0.06));
  out.push(instanced(unitBox(), panel, panels));
  // Partition: glass wall onto the booth, glass door to the hallway.
  const PX = CR.x1, gl = { z0: -60.6, z1: -55.8, y0: y + 0.85, y1: y + 2.7 };
  boxW(out, wall, PX, PX + 0.2, W.y0, gl.y0, BO.z0, BO.z1);
  boxW(out, wall, PX, PX + 0.2, gl.y1, W.y1, BO.z0, BO.z1);
  boxW(out, wall, PX, PX + 0.2, gl.y0, gl.y1, BO.z0, gl.z0);
  boxW(out, wall, PX, PX + 0.2, gl.y0, gl.y1, gl.z1, BO.z1);
  for (const [a, b, c, d] of [[gl.z0, gl.z1, gl.y0 - 0.05, gl.y0], [gl.z0, gl.z1, gl.y1, gl.y1 + 0.05], [gl.z0 - 0.05, gl.z0, gl.y0, gl.y1], [gl.z1, gl.z1 + 0.05, gl.y0, gl.y1]])
    boxW(out, frame, PX - 0.02, PX + 0.22, c, d, a, b);
  boxW(out, glassMat('#b8c8ff', 0.16), PX + 0.08, PX + 0.12, gl.y0, gl.y1, gl.z0, gl.z1);
  const door = { z0: -54.4, z1: -53.4 };
  boxW(out, wall, PX, PX + 0.2, W.y0, W.y1, BO.z1, door.z0);
  boxW(out, wall, PX, PX + 0.2, y + 2.25, W.y1, door.z0, door.z1);
  boxW(out, wall, PX, PX + 0.2, W.y0, W.y1, door.z1, CR.z1);
  boxW(out, glassMat('#b8c8ff', 0.2), PX + 0.08, PX + 0.12, y, y + 2.25, door.z0, door.z1);
  boxW(out, frame, PX + 0.06, PX + 0.14, y, y + 2.25, door.z1 - 0.06, door.z1);

  // ---- ceiling tray: lowered soffit around the room, neon coves on its inner edge, downlights
  const so = 0.75, sy = y + 3.35, sm = mat('#1c1a20', { roughness: 0.9 });
  boxW(out, sm, CR.x0, CR.x1, sy, ceil, CR.z0, CR.z0 + so);
  boxW(out, sm, CR.x0, CR.x1, sy, ceil, CR.z1 - so, CR.z1);
  boxW(out, sm, CR.x0, CR.x0 + so, sy, ceil, CR.z0, CR.z1);
  boxW(out, sm, CR.x1 - so, CR.x1, sy, ceil, CR.z0, CR.z1);
  const red = neon('#ff1f36'), mag = neon('#ff2fd2');
  boxW(out, red, CR.x0 + so, CR.x1 - so, sy + 0.04, sy + 0.1, CR.z0 + so, CR.z0 + so + 0.03);
  boxW(out, red, CR.x0 + so, CR.x1 - so, sy + 0.04, sy + 0.1, CR.z1 - so - 0.03, CR.z1 - so);
  boxW(out, red, CR.x0 + so, CR.x0 + so + 0.03, sy + 0.04, sy + 0.1, CR.z0 + so, CR.z1 - so);
  boxW(out, mag, CR.x1 - so - 0.03, CR.x1 - so, sy + 0.04, sy + 0.1, CR.z0 + so, CR.z1 - so);
  // Neon edge along the top of the walls too (the glowing lines of the reference).
  boxW(out, red, CR.x0, CR.x1, sy - 0.04, sy, CR.z0 + 0.02, CR.z0 + 0.05);
  boxW(out, red, CR.x0 + 0.02, CR.x0 + 0.05, sy - 0.04, sy, CR.z0, CR.z1);
  boxW(out, mag, CR.x1 - 0.05, CR.x1 - 0.02, sy - 0.04, sy, CR.z0, CR.z1);
  boxW(out, red, CR.x0, CR.x1, sy - 0.04, sy, CR.z1 - 0.05, CR.z1 - 0.02);
  const dl = [];
  for (let x = CR.x0 + 1.2; x < CR.x1 - 0.8; x += 1.6) for (const z of [CR.z0 + so / 2, CR.z1 - so / 2]) dl.push({ x, y: sy - 0.005, z, rx: Math.PI / 2 });
  for (let z = CR.z0 + 1.8; z < CR.z1 - 1; z += 1.6) for (const x of [CR.x0 + so / 2, CR.x1 - so / 2]) dl.push({ x, y: sy - 0.005, z, rx: Math.PI / 2 });
  out.push(instanced(new THREE.CircleGeometry(0.07, 12), neon('#fff3e6'), dl, { shadow: false }));
  // Red LED strips along the foot of the walls.
  boxW(out, red, CR.x0 + 0.05, CR.x0 + 0.08, y + 0.03, y + 0.07, CR.z0, CR.z1);
  boxW(out, red, CR.x0, CR.x1, y + 0.03, y + 0.07, CR.z1 - 0.08, CR.z1 - 0.05);
  boxW(out, red, CR.x0, win.x0, y + 0.03, y + 0.07, CR.z0 + 0.05, CR.z0 + 0.08);
  boxW(out, red, win.x1, CR.x1, y + 0.03, y + 0.07, CR.z0 + 0.05, CR.z0 + 0.08);

  // ---- furniture and gear
  inFrame(out, 45.6, y, -58.2, -90, mixingDesk);
  placeSculpt(out, 'officeChair', 44.55, y, -58.05, -100);
  inFrame(out, 45.6, y, -58.2, -90, (l) => { l.push(...[-1.95, 1.95].map(x => { const g = sculptModel(SCULPTS.monitorStand); g.position.set(x, 0, -0.55); g.rotation.y = x < 0 ? -0.25 : 0.25; return g; })); });
  placeSculpt(out, 'speakerTall', 48.35, y, -60.6, 70);
  placeSculpt(out, 'speakerTall', 48.35, y, -55.5, 110);
  placeSculpt(out, 'sofaRed', 43.6, y, -60.9, 180);
  placeSculpt(out, 'sofaRed', 41.15, y, -54.6, -90);
  boxW(out, mat('#141217', { roughness: 0.3, metalness: 0.4 }), 42.2, 43.2, y, y + 0.4, -55.4, -53.8);   // low side table
  // Room glow: red from the coves, magenta toward the glass, a little cyan from the screen.
  glowLight(out, '#ff2a3e', 18, 10, 43.4, y + 3.1, -56.5);
  glowLight(out, '#ff2a3e', 12, 8, 46.5, y + 3.1, -52.6);
  glowLight(out, '#ff3ad8', 12, 8, 48.2, y + 3.1, -58.2);
  glowLight(out, '#ffe6e0', 5, 7, 45.4, y + 3.3, -58.2);
  glowLight(out, '#5fd8ff', 1.5, 3, 46.4, y + 1.5, -58.2);

  // ---- vocal booth: pyramid foam on every wall, condenser mic, music stand, headphones on a hook
  boxW(out, wallDark, BO.x0, BO.x1 + 0.2, W.y0, W.y1, BO.z0 - 0.2, BO.z0);
  boxW(out, wallDark, BO.x1, BO.x1 + 0.2, W.y0, W.y1, BO.z0, BO.z1 + 0.2);
  const bd = { x0: 52.6, x1: 53.6 };
  boxW(out, wallDark, BO.x0, bd.x0, W.y0, W.y1, BO.z1, BO.z1 + 0.2);
  boxW(out, wallDark, bd.x1, BO.x1, W.y0, W.y1, BO.z1, BO.z1 + 0.2);
  boxW(out, wallDark, bd.x0, bd.x1, y + 2.2, W.y1, BO.z1, BO.z1 + 0.2);
  const by = y + 3.1;
  boxW(out, mat('#1b191f', { roughness: 1 }), BO.x0, BO.x1, by, by + 0.1, BO.z0, BO.z1);
  const foam = [];
  foamWall(foam, '+z', BO.z0 + 0.04, BO.x0, BO.x1, y + 0.1, by);
  foamWall(foam, '-x', BO.x1 - 0.04, BO.z0, BO.z1, y + 0.1, by);
  foamWall(foam, '-z', BO.z1 - 0.04, BO.x0, BO.x1, y + 0.1, by, [bd.x0 - 0.05, bd.x1 + 0.05, y, y + 2.25]);
  foamWall(foam, '+x', BO.x0 + 0.04 + 0.2, BO.z0, BO.z1, y + 0.1, by, [gl.z0 - 0.05, gl.z1 + 0.05, gl.y0 - 0.05, gl.y1 + 0.05]);
  out.push(instanced(new THREE.ConeGeometry(0.106, 0.075, 4, 1).rotateY(Math.PI / 4).translate(0, 0.0375, 0), mat('#232228', { roughness: 1 }), foam, { shadow: false }));
  boxW(out, red, BO.x0 + 0.25, BO.x1 - 0.1, by - 0.08, by - 0.03, BO.z0 + 0.12, BO.z0 + 0.15);
  boxW(out, red, BO.x1 - 0.15, BO.x1 - 0.12, by - 0.08, by - 0.03, BO.z0 + 0.1, BO.z1 - 0.1);
  placeSculpt(out, 'micStand', 51.3, y + 0.03, -58.3, 90);
  placeSculpt(out, 'musicStand', 51.0, y + 0.03, -59.6, 60);
  cylW(out, mat('#2a2a30', { metalness: 0.6 }), 0.012, 0.012, 0.1, 50.4, y + 1.84, BO.z0 + 0.12, 8).rotation.x = Math.PI / 2;
  placeSculpt(out, 'headphones', 50.4, y + 1.78, BO.z0 + 0.2, 0);
  glowLight(out, '#ff3048', 7, 6, 52.8, by - 0.3, -60.2);
  glowLight(out, '#eae4f0', 11, 6, 51.0, by - 0.5, -57.4);

  // ---- lounge (east, x 54.2–72): beige sofa and red armchairs facing the skyline window, pool table under
  // pendants, bar against the back wall with a red-lit bottle shelf, gold records on the booth, plants.
  const LO = { x0: BO.x1 + 0.2, x1: x1 - 0.05, z0: CR.z0, z1: CR.z1 };
  const dark = mat('#141217', { roughness: 0.3, metalness: 0.4 }), gold = mat('#d9a93a', { metalness: 0.9, roughness: 0.25 });
  placeSculpt(out, 'rugDark', 65.5, y + 0.02, -58.3, 0);
  placeSculpt(out, 'sofaBeige', 65.5, y + 0.02, -56.75, 0);
  placeSculpt(out, 'armchairRed', 63.05, y + 0.02, -58.6, -90);
  placeSculpt(out, 'armchairRed', 67.95, y + 0.02, -58.6, 90);
  placeSculpt(out, 'coffeeTable', 65.5, y + 0.03, -58.6, 0);
  placeSculpt(out, 'sideTable', 63.7, y + 0.02, -56.85, 0);
  placeSculpt(out, 'plantBig', 70.9, y + 0.02, -60.5, 20);
  placeSculpt(out, 'plantTall', 60.8, y + 0.02, -60.8, 0);
  placeSculpt(out, 'plantTall', 71.2, y + 0.02, -55.2, 90);
  placeSculpt(out, 'poolTable', 59.6, y + 0.02, -52.5, 0);
  for (const px of [58.9, 60.3]) placeSculpt(out, 'pendant', px, ceil - 1.98, -52.5, 0);
  boxW(out, dark, 61.5, 62.1, y + 0.9, y + 2.2, LO.z1 - 0.05, LO.z1);                            // cue rack
  for (let k = 0; k < 5; k++) { const c = cylW(out, mat('#b58a5a'), 0.008, 0.014, 1.45, 61.6 + k * 0.1, y + 0.75, LO.z1 - 0.08, 5); c.rotation.z = 0.05; }
  // Bar: counter with a red LED kick, a lit bottle shelf on the wall behind, stools in front.
  const bar = { x0: 63.4, x1: 69.6, z0: LO.z1 - 1.5, z1: LO.z1 - 0.95 };
  boxW(out, mat('#1b1a20', { roughness: 0.5 }), bar.x0, bar.x1, y, y + 1.02, bar.z0, bar.z1);
  boxW(out, mat('#0c0c0f', { roughness: 0.15, metalness: 0.5 }), bar.x0 - 0.05, bar.x1 + 0.05, y + 1.02, y + 1.07, bar.z0 - 0.12, bar.z1 + 0.02);
  boxW(out, red, bar.x0, bar.x1, y + 0.05, y + 0.09, bar.z0 - 0.02, bar.z0);
  boxW(out, mag, bar.x0, bar.x1, y + 0.98, y + 1.0, bar.z0 - 0.06, bar.z0 - 0.04);
  boxW(out, mat('#2a1d22'), bar.x0 + 0.2, bar.x1 - 0.2, y, y + 0.9, LO.z1 - 0.45, LO.z1);        // back counter
  const R = rng(31), bottles = [], shelf = mat('#101013', { metalness: 0.4, roughness: 0.3 });
  for (const sh of [1.45, 1.85, 2.25]) {
    boxW(out, shelf, bar.x0 + 0.4, bar.x1 - 0.4, y + sh - 0.03, y + sh, LO.z1 - 0.3, LO.z1);
    boxW(out, red, bar.x0 + 0.4, bar.x1 - 0.4, y + sh - 0.035, y + sh - 0.03, LO.z1 - 0.28, LO.z1 - 0.25);
    for (let bxp = bar.x0 + 0.5; bxp < bar.x1 - 0.45; bxp += 0.13 + R() * 0.05)
      bottles.push({ x: bxp, y: y + sh, z: LO.z1 - 0.15, sx: 1, sy: 0.8 + R() * 0.5, sz: 1, c: ['#7a1020', '#2f5a2a', '#c98a2a', '#e8e2d0', '#3a1a40'][Math.floor(R() * 5)] });
  }
  out.push(instanced(new THREE.CylinderGeometry(0.035, 0.04, 0.3, 8).translate(0, 0.15, 0), glassMat('#ffffff', 0.85), bottles, { shadow: false }));
  boxW(out, neon('#ff1f3a'), bar.x0 + 0.4, bar.x1 - 0.4, y + 1.2, y + 2.4, LO.z1 - 0.02, LO.z1);      // red-lit back panel
  for (let k = 0; k < 6; k++) placeSculpt(out, 'barStool', bar.x0 + 0.55 + k * 1.02, y + 0.02, bar.z0 - 0.42, 0);
  // Gold records framed on the booth's outer wall (facing the lounge).
  const record = (list, ry) => {
    boxW(list, mat('#0d0c10', { roughness: 0.4 }), -0.34, 0.34, -0.42, 0.42, -0.03, 0);
    boxW(list, mat('#f1ece4'), -0.3, 0.3, -0.38, 0.38, -0.034, -0.03);
    add(list, new THREE.CylinderGeometry(0.22, 0.22, 0.006, 32).rotateX(Math.PI / 2), gold, 0, 0.06, -0.04);
    add(list, new THREE.CylinderGeometry(0.06, 0.06, 0.008, 20).rotateX(Math.PI / 2), mat('#c2182c'), 0, 0.06, -0.042);
    boxW(list, gold, -0.18, 0.18, -0.3, -0.27, -0.04, -0.034);
  };
  for (const zc of [-60.2, -58.4, -56.6]) inFrame(out, LO.x0 + 0.01, y + 1.65, zc, -90, record);
  // Lounge coves and floor LEDs.
  for (const [a, b] of [[z0 + 0.5, z0 + 0.65], [CR.z1 - 0.15, CR.z1 - 0.02]]) boxW(out, mag, 54.4, x1 - 0.3, y + roomH - 0.45, y + roomH - 0.35, a, b);
  boxW(out, red, LO.x0 + 0.02, LO.x0 + 0.05, y + 0.03, y + 0.07, LO.z0, BO.z1 + 0.2);
  const dl2 = [];
  for (let x = 57; x < 71; x += 2.2) for (const z of [-59.6, -55.8]) dl2.push({ x, y: ceil - 0.005, z, rx: Math.PI / 2 });
  out.push(instanced(new THREE.CircleGeometry(0.07, 12), neon('#fff3e6'), dl2, { shadow: false }));
  glowLight(out, '#ffd2b0', 18, 11, 65.5, y + 3.2, -57.8);
  glowLight(out, '#ff3ad8', 16, 10, 67.5, y + 3.2, -52.6);
  glowLight(out, '#ffc890', 10, 6, 59.6, y + 1.9, -52.5);

  // ---- north side (behind the back wall, up to the elevators): media room to the west, an open kitchen and a
  // dining table to the east, gold records in the middle. Same palette: dark walls, red and magenta neon.
  const NZ = { z0: CR.z1 + 0.2, z1: z1 - 2.5 };                                                     // -49.2 … -34.5
  // Opening from the lounge into the north side (the back wall is cut at x 55.4–57.8).
  // Media room: TV on the back wall, low console, red sofa and armchairs on a rug, guitars on stands.
  boxW(out, mat('#0b0b0e', { roughness: 0.2, metalness: 0.4 }), 42.3, 45.9, y + 0.95, y + 2.95, NZ.z0, NZ.z0 + 0.06);
  boxW(out, neon('#2a3c78'), 42.4, 45.8, y + 1.0, y + 2.9, NZ.z0 + 0.061, NZ.z0 + 0.064);
  boxW(out, neon('#ff2fd2'), 42.25, 45.95, y + 0.92, y + 0.95, NZ.z0, NZ.z0 + 0.03);
  boxW(out, dark, 41.7, 46.5, y, y + 0.48, NZ.z0, NZ.z0 + 0.45);
  boxW(out, red, 41.8, 46.4, y + 0.02, y + 0.05, NZ.z0 + 0.44, NZ.z0 + 0.47);
  for (const sx of [41.95, 46.25]) placeSculpt(out, 'speakerTall', sx, y + 0.02, NZ.z0 + 0.45, 180);
  placeSculpt(out, 'rugRed', 44.1, y + 0.02, -46.2, 0);
  placeSculpt(out, 'sofaRed', 44.1, y + 0.02, -44.65, 0);
  placeSculpt(out, 'armchairRed', 41.75, y + 0.02, -46.4, -90);
  placeSculpt(out, 'armchairRed', 46.45, y + 0.02, -46.4, 90);
  placeSculpt(out, 'coffeeTable', 44.1, y + 0.03, -46.5, 0);
  placeSculpt(out, 'plantBig', 41.1, y + 0.02, -43.2, 0);
  ['guitarRed', 'guitarWhite', 'guitarBlack'].forEach((gname, k) => {
    const zc = -40.6 + k * 0.75;
    placeSculpt(out, 'guitarStand', 41.0, y + 0.02, zc, -90);
    inFrame(out, 41.0, y + 0.02, zc, -90, (l) => { const g = sculptModel(SCULPTS[gname]); g.position.set(0, 0, -0.07); g.rotation.x = 0.32; l.push(g); });
  });
  placeSculpt(out, 'plantTall', 41.1, y + 0.02, -38.2, 0);
  // Gold records on the back wall between the media room and the opening.
  for (const xc of [49.4, 50.6, 51.8, 53.0]) inFrame(out, xc, y + 1.7, NZ.z0 + 0.01, 180, record);
  boxW(out, red, 48.8, 53.6, y + 2.35, y + 2.38, NZ.z0, NZ.z0 + 0.03);
  // Planters beside the elevators.
  placeSculpt(out, 'plantTall', 53.3, y + 0.02, NZ.z1 - 0.5, 0);
  placeSculpt(out, 'plantTall', 58.6, y + 0.02, NZ.z1 - 0.5, 0);
  // Kitchen along the elevator wall: base units, a dark worktop, wall cabinets with a red light under them.
  const K = { x0: 60.4, x1: 71.6 }, cab = mat('#1e1c22', { roughness: 0.45, metalness: 0.2 }), top = mat('#0e0e11', { roughness: 0.12, metalness: 0.5 });
  boxW(out, cab, K.x0, K.x1, y, y + 0.88, NZ.z1 - 0.65, NZ.z1);
  boxW(out, top, K.x0 - 0.02, K.x1, y + 0.88, y + 0.92, NZ.z1 - 0.68, NZ.z1);
  boxW(out, cab, K.x0, K.x1, y + 1.55, y + 2.35, NZ.z1 - 0.38, NZ.z1);
  boxW(out, red, K.x0, K.x1, y + 1.53, y + 1.55, NZ.z1 - 0.36, NZ.z1 - 0.33);
  boxW(out, neon('#ff4a5a'), K.x0, K.x1, y + 0.93, y + 1.5, NZ.z1 - 0.01, NZ.z1);                   // glowing splashback
  const handles = [];
  for (let hx = K.x0 + 0.3; hx < K.x1; hx += 0.6) handles.push(bx(hx - 0.2, hx + 0.2, y + 0.78, y + 0.8, NZ.z1 - 0.67, NZ.z1 - 0.65), bx(hx - 0.2, hx + 0.2, y + 1.6, y + 1.62, NZ.z1 - 0.4, NZ.z1 - 0.38));
  out.push(instanced(unitBox(), mat('#9a9aa2', { metalness: 0.8, roughness: 0.3 }), handles, { shadow: false }));
  boxW(out, mat('#2b2b31', { metalness: 0.6, roughness: 0.3 }), 66.0, 66.8, y + 0.92, y + 0.935, NZ.z1 - 0.55, NZ.z1 - 0.1);   // hob
  boxW(out, mat('#26252b', { metalness: 0.7, roughness: 0.25 }), 70.6, 71.6, y, y + 2.35, NZ.z1 - 0.7, NZ.z1);              // tall fridge
  // Island with a waterfall top and a red LED kick, four stools.
  const IS = { x0: 63.4, x1: 67.8, z0: -39.2, z1: -38.2 };
  boxW(out, cab, IS.x0 + 0.05, IS.x1 - 0.05, y + 0.1, y + 0.9, IS.z0 + 0.25, IS.z1);
  boxW(out, mat('#ece6e0', { roughness: 0.2, metalness: 0.1 }), IS.x0, IS.x1, y + 0.9, y + 0.95, IS.z0, IS.z1);
  for (const ex of [IS.x0, IS.x1 - 0.05]) boxW(out, mat('#ece6e0', { roughness: 0.2, metalness: 0.1 }), ex, ex + 0.05, y, y + 0.9, IS.z0, IS.z1);
  boxW(out, red, IS.x0 + 0.1, IS.x1 - 0.1, y + 0.03, y + 0.07, IS.z0 + 0.23, IS.z0 + 0.25);
  for (let k = 0; k < 4; k++) placeSculpt(out, 'barStool', IS.x0 + 0.65 + k * 1.03, y + 0.02, IS.z0 - 0.4, 0);
  for (const px of [64.4, 65.6, 66.8]) placeSculpt(out, 'pendant', px, ceil - 1.98 + 0.25, -38.7, 0);
  // Dining: long dark table for eight, velvet chairs, three pendants.
  const DT = { x: 65.6, z: -44.2 };
  boxW(out, mat('#121115', { roughness: 0.2, metalness: 0.3 }), DT.x - 1.4, DT.x + 1.4, y + 0.72, y + 0.76, DT.z - 0.5, DT.z + 0.5);
  for (const lx of [DT.x - 1.1, DT.x + 1.1]) boxW(out, mat('#0c0b0e', { metalness: 0.5 }), lx - 0.04, lx + 0.04, y, y + 0.72, DT.z - 0.4, DT.z + 0.4);
  for (const cx of [-0.9, 0, 0.9]) {
    placeSculpt(out, 'diningChair', DT.x + cx, y + 0.02, DT.z + 0.68, 0);
    placeSculpt(out, 'diningChair', DT.x + cx, y + 0.02, DT.z - 0.68, 180);
  }
  placeSculpt(out, 'diningChair', DT.x - 1.75, y + 0.02, DT.z, 90);
  placeSculpt(out, 'diningChair', DT.x + 1.75, y + 0.02, DT.z, -90);
  for (const px of [-0.8, 0, 0.8]) placeSculpt(out, 'pendant', DT.x + px, ceil - 1.98 + 0.1, DT.z, 0);
  placeSculpt(out, 'plantBig', 71.0, y + 0.02, -48.4, -30);
  placeSculpt(out, 'rugLong', 56.6, y + 0.02, -44.0, 90);
  placeSculpt(out, 'loveseatRed', 58.1, y + 0.02, -44.0, 90);
  placeSculpt(out, 'sideTable', 58.1, y + 0.02, -42.4, 0);
  // Corridor wall with the red-lit elevator doors and its call button.
  boxW(out, mat('#2a1418'), x0 + 0.05, x1 - 0.05, y, ceil, z1 - 2.5, z1 - 2.3);
  boxW(out, neon('#ff1f3a'), 54, 57.2, y, y + 2.6, z1 - 2.52, z1 - 2.5);
  add(out, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12).rotateX(Math.PI / 2), neon('#ff3030'), 57.7, y + 1.15, z1 - 2.53);
  // Neon coves along the back wall and the elevator wall, red LEDs at the floor, downlights.
  boxW(out, neon('#ff2a40'), x0 + 0.3, x1 - 0.3, y + roomH - 0.4, y + roomH - 0.3, NZ.z0 + 0.1, NZ.z0 + 0.2);
  boxW(out, mag, x0 + 0.3, x1 - 0.3, y + roomH - 0.4, y + roomH - 0.3, NZ.z1 - 0.2, NZ.z1 - 0.1);
  boxW(out, red, x0 + 0.3, 55.4, y + 0.03, y + 0.07, NZ.z0, NZ.z0 + 0.03);
  boxW(out, red, 57.8, K.x0, y + 0.03, y + 0.07, NZ.z1 - 0.03, NZ.z1);
  const dl3 = [];
  for (let x = 42; x < 71; x += 2.4) for (const z of [-46.8, -41.6, -37.2]) dl3.push({ x, y: ceil - 0.005, z, rx: Math.PI / 2 });
  out.push(instanced(new THREE.CircleGeometry(0.07, 12), neon('#fff3e6'), dl3, { shadow: false }));
  glowLight(out, '#ff2a3e', 20, 12, 44.1, y + 3.2, -45.2);
  glowLight(out, '#ffd2b0', 16, 10, 65.6, y + 2.6, -44.2);
  glowLight(out, '#ff3ad8', 16, 11, 66.0, y + 3.2, -37.6);
  glowLight(out, '#ff4a5a', 12, 10, 52.0, y + 3.0, -45.5);
  glowLight(out, '#ffd2b0', 8, 9, 43.0, y + 3.0, -39.5);
  return out;
}
function rooftop() {
  const out = [], { x0, x1, z0, z1, h } = STUDIO;
  boxW(out, mat('#5b4f4a'), x0, x1, h, h + 0.05, z0, z1); // deck
  const rail = glassMat('#bfe3ff', 0.25), top = mat('#d8dde5', { metalness: 0.6, roughness: 0.3 });
  for (const [a, b, c, d] of [[x0, x1, z0, z0 + 0.04], [x0, x1, z1 - 0.04, z1], [x0, x0 + 0.04, z0, z1], [x1 - 0.04, x1, z0, z1]]) {
    boxW(out, rail, a, b, h, h + 1.1, c, d);
    boxW(out, top, a - 0.03, b + 0.03, h + 1.1, h + 1.15, c - 0.03, d + 0.03);
  }
  boxW(out, mat('#d6d1cb'), x1 - 10, x1 - 1, h, h + 3.6, z1 - 8, z1 - 1); // elevator overrun with door
  boxW(out, neon('#ff2238'), x1 - 6.5, x1 - 4.5, h, h + 2.3, z1 - 8.02, z1 - 8.0);
  // Planters with small palms, loungers and deck lights.
  const pl = [[x0 + 2, z0 + 2], [x1 - 2, z0 + 2], [x0 + 2, z1 - 2], [(x0 + x1) / 2, z1 - 2]];
  for (const [px, pz] of pl) {
    boxW(out, mat('#2b2b30'), px - 0.6, px + 0.6, h, h + 0.7, pz - 0.6, pz + 0.6);
    cylW(out, mat(C.trunk), 0.08, 0.12, 2.4, px, h + 0.7, pz, 6);
    for (let k = 0; k < 7; k++) { const f = add(out, new THREE.ConeGeometry(0.25, 1.6, 3).rotateX(Math.PI / 2).translate(0, 0, 0.8), mat(C.frond), px, h + 3.1, pz); f.rotation.set(0.5, k * 0.9, 0, 'YXZ'); }
  }
  for (const lx of [x0 + 6, x0 + 9]) {
    boxW(out, mat('#efe9e2'), lx - 0.35, lx + 0.35, h + 0.05, h + 0.4, z0 + 3, z0 + 5);
    const back = boxW(out, mat('#efe9e2'), lx - 0.35, lx + 0.35, h + 0.4, h + 0.9, z0 + 4.8, z0 + 5.0); back.rotation.x = -0.4;
  }
  const dl = [];
  for (let x = x0 + 1; x < x1; x += 3) for (const zz of [z0 + 0.4, z1 - 0.4]) dl.push({ x, y: h + 0.06, z: zz, sx: 0.2, sy: 0.04, sz: 0.2 });
  out.push(instanced(unitBox(), neon('#ffd9a0'), dl, { shadow: false }));
  return out;
}

// ------------------------------------------------------------------ residence and the pink bedroom
function residence() {
  const out = [], { x0, x1, z0, z1, h, storey, floor } = RESID, white = mat(C.towerWhite), core = mat('#3e5380', { roughness: 0.2, metalness: 0.3 });
  const notch = [BEDROOM.x0, BEDROOM.x1, BEDROOM.z1 - z0 - 0.6]; // the bedroom floor leaves its room open
  for (let k = 0; k * storey < h; k++) {
    const y = k * storey;
    add(out, roundSlab(x0, x1, z0, z1, 5, y, 0.35), white);
    add(out, roundSlab(x0 + 0.6, x1 - 0.6, z0 + 0.6, z1 - 0.6, 4.4, y + 0.35, storey - 0.35, k === floor ? notch : null), k === 0 ? mat('#2d2a35') : core);
  }
  add(out, roundSlab(x0, x1, z0, z1, 5, h, 0.6), white);
  add(out, roundSlab(x0 + 1, x0 + 10, z0 + 8, z0 + 18, 1.5, h + 0.6, 3), white); // rooftop plant room
  // Balcony glass rails on the west face.
  for (let k = 1; k * storey < h; k++) if (k !== floor) boxW(out, glassMat('#d6ecff', 0.3), x0 + 5, x1 - 5, k * storey + 0.35, k * storey + 1.4, z0 - 0.02, z0 + 0.02);
  // Entrance with a pink neon line.
  boxW(out, neon(C.pink), x0 + 12, x0 + 20, 3.6, 3.75, z0 - 0.1, z0 + 0.05);
  return out;
}
function bedroom() {
  const out = [], { x0, x1, z0, z1 } = BEDROOM, y = RESID.floor * RESID.storey + 0.35, H = RESID.storey - 0.35;
  const wall = mat(C.pinkWall), floor = mat('#c9986a');
  boxW(out, floor, x0, x1, y, y + 0.02, z0, z1);
  boxW(out, mat('#f3dbe4'), x0, x1, y + H - 0.02, y + H, z0, z1); // ceiling
  boxW(out, wall, x0, x0 + 0.12, y, y + H, z0, z1);              // headboard wall (east side of the room is +X)
  boxW(out, wall, x1 - 0.12, x1, y, y + H, z0, z1);
  boxW(out, wall, x0, x1, y, y + H, z1 - 0.12, z1);                // back wall with the door
  boxW(out, mat('#f5ece8'), x1 - 2.0, x1 - 1.1, y, y + 2.1, z1 - 0.14, z1 - 0.12);
  // Floor-to-ceiling window on the west wall (toward downtown), two mullions.
  boxW(out, glassMat('#cfe6ff', 0.12), x0, x1, y, y + H, z0, z0 + 0.03);
  for (const xx of [x0 + 0.05, x0 + (x1 - x0) / 3, x0 + (x1 - x0) * 2 / 3, x1 - 0.05]) boxW(out, mat('#e9e4e0'), xx - 0.04, xx + 0.04, y, y + H, z0, z0 + 0.06);
  // Queen bed, headboard against the x0 wall, pink bedding and pillows.
  const bz = (z0 + z1) / 2 + 0.3;
  boxW(out, mat('#f4e8ea'), x0 + 0.12, x0 + 2.22, y, y + 0.35, bz - 0.8, bz + 0.8);
  boxW(out, mat('#f3a5c3'), x0 + 0.5, x0 + 2.3, y + 0.35, y + 0.58, bz - 0.85, bz + 0.85);
  boxW(out, mat('#f7d4e2'), x0 + 0.12, x0 + 0.3, y, y + 1.15, bz - 0.85, bz + 0.85);
  for (const dz of [-0.42, 0.42]) boxW(out, mat('#fbe1ea'), x0 + 0.3, x0 + 0.7, y + 0.58, y + 0.78, bz + dz - 0.32, bz + dz + 0.32);
  for (const dz of [-1.25, 1.25]) {
    boxW(out, mat('#f0e2d6'), x0 + 0.12, x0 + 0.6, y, y + 0.55, bz + dz - 0.25, bz + dz + 0.25);
    cylW(out, mat('#fff0d8', { emissive: '#ffcc88', emissiveIntensity: 0.8 }), 0.08, 0.13, 0.22, x0 + 0.36, y + 0.55, bz + dz, 10);
  }
  // Pink neon wave sign above the headboard.
  const pts = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector3(x0 + 0.16, y + 1.75 + Math.sin(t * Math.PI * 3) * 0.22, bz - 0.9 + t * 1.8)); }
  add(out, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.025, 6), neon('#ff4fd8'));
  // Round rug, monstera plant by the window, round mirror on the side wall.
  add(out, new THREE.CylinderGeometry(1.1, 1.1, 0.015, 20), mat('#f6eef0'), x0 + 2.9, y + 0.03, bz);
  cylW(out, mat('#e9e4de'), 0.22, 0.18, 0.45, x1 - 0.5, y, z0 + 0.5, 10);
  for (let k = 0; k < 7; k++) { const f = add(out, new THREE.ConeGeometry(0.18, 0.7, 3).rotateX(Math.PI / 2).translate(0, 0, 0.35), mat('#3f8a4a'), x1 - 0.5, y + 0.6, z0 + 0.5); f.rotation.set(-0.2 + (k % 3) * 0.25, k * 0.9, 0, 'YXZ'); }
  add(out, new THREE.CircleGeometry(0.35, 16), mat('#d9e6f2', { metalness: 0.6, roughness: 0.1 }), x1 - 0.13, y + 1.5, z1 - 1.0).rotation.y = -Math.PI / 2;
  return out;
}

// ------------------------------------------------------------------ villa with pool (night party)
// Walled garden, lit pool, deck with loungers, bar and DJ table under string lights, modern white house at the back
// whose glass front glows warm. Ground y = 0, deck top 0.15, water surface 0.02.
function villa() {
  const out = [], { x0, x1, z0, z1 } = VILLA, [hx0, hx1, hz0, hz1] = VILLA.house, [px0, px1, pz0, pz1] = VILLA.pool;
  const white = mat(C.towerWhite), stone = mat('#d8cfc4'), dark = mat('#26222c'), R = rng(71);
  const warm = mat('#ffcf96', { emissive: '#ffb066', emissiveIntensity: 0.9 });
  // Lawn and garden wall with the gate on the street side (z0).
  const gx0 = -76, gx1 = -68;
  for (const [a, b, c, d] of [[x0, gx0, z0, z0 + 0.3], [gx1, x1, z0, z0 + 0.3], [x0, x1, z1 - 0.3, z1], [x0, x0 + 0.3, z0, z1], [x1 - 0.3, x1, z0, z1]]) {
    boxW(out, white, a, b, 0, 2.4, c, d);
    boxW(out, mat('#e9e2da'), a - 0.05, b + 0.05, 2.4, 2.5, c - 0.05, d + 0.05);
  }
  for (const gx of [gx0, gx1]) boxW(out, white, gx - 0.5, gx + 0.5, 0, 3.0, z0 - 0.2, z0 + 0.5);
  boxW(out, neon(C.pink), gx0, gx1, 2.9, 3.0, z0 - 0.25, z0 - 0.15);
  // Stone path from the gate to the deck.
  for (let z = z0 + 1.2; z < pz0 - 4; z += 1.3) boxW(out, stone, -73.6, -70.4, 0, 0.08, z, z + 0.9);
  // Deck around the pool and up to the house, with the pool cut out.
  const dx0 = px0 - 5, dx1 = px1 + 7, dz0 = pz0 - 4, dz1 = hz0;
  const lawn = mat('#3e7a47'); // lawn around the deck (never over the pool)
  boxW(out, lawn, x0, x1, 0, 0.04, z0, dz0); boxW(out, lawn, x0, x1, 0, 0.04, dz1, z1);
  boxW(out, lawn, x0, dx0, 0, 0.04, dz0, dz1); boxW(out, lawn, dx1, x1, 0, 0.04, dz0, dz1);
  boxW(out, stone, dx0, dx1, 0, 0.15, dz0, pz0);
  boxW(out, stone, dx0, dx1, 0, 0.15, pz1, dz1);
  boxW(out, stone, dx0, px0, 0, 0.15, pz0, pz1);
  boxW(out, stone, px1, dx1, 0, 0.15, pz0, pz1);
  // Pool: tiled basin, glowing water, coping and underwater lights.
  const tile = mat('#7fd6e6');
  boxW(out, tile, px0, px1, -1.6, -1.5, pz0, pz1);
  for (const [a, b, c, d] of [[px0, px1, pz0, pz0 + 0.1], [px0, px1, pz1 - 0.1, pz1], [px0, px0 + 0.1, pz0, pz1], [px1 - 0.1, px1, pz0, pz1]]) boxW(out, tile, a, b, -1.6, 0.0, c, d);
  boxW(out, new THREE.MeshStandardMaterial({ color: '#0b86c4', emissive: '#0fa6ee', emissiveIntensity: 0.75, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.9, flatShading: true }), px0 + 0.1, px1 - 0.1, -0.08, 0.02, pz0 + 0.1, pz1 - 0.1);
  const cop = mat('#f2ede6');
  for (const [a, b, c, d] of [[px0 - 0.4, px1 + 0.4, pz0 - 0.4, pz0], [px0 - 0.4, px1 + 0.4, pz1, pz1 + 0.4], [px0 - 0.4, px0, pz0, pz1], [px1, px1 + 0.4, pz0, pz1]]) boxW(out, cop, a, b, 0.15, 0.2, c, d);
  const ul = [];
  for (let x = px0 + 2; x < px1 - 1; x += 4) for (const zz of [pz0 + 0.12, pz1 - 0.12]) ul.push({ x, y: -0.6, z: zz, sx: 0.4, sy: 0.25, sz: 0.04 });
  out.push(instanced(unitBox(), neon('#bff6ff'), ul, { shadow: false }));
  // Loungers along both long sides of the pool, towels in neon colours.
  const towel = ['#ff3fa4', '#2ff3ff', '#ffc77a', '#a54bff'];
  let k = 0;
  for (let x = px0 + 1.5; x < px1 - 1; x += 3.2) for (const [zz, dir] of [[pz0 - 2.2, 1], [pz1 + 2.2, -1]]) {
    inFrame(out, x, 0.15, zz, dir > 0 ? 0 : 180, (L) => {
      boxW(L, mat('#f4f1ec'), -0.35, 0.35, 0.2, 0.38, -0.9, 0.6);
      const b = boxW(L, mat('#f4f1ec'), -0.35, 0.35, 0.38, 0.95, 0.55, 0.65); b.rotation.x = 0.5;
      boxW(L, mat(towel[k++ % 4]), -0.3, 0.3, 0.38, 0.41, -0.7, 0.4);
      for (const [lx, lz] of [[-0.3, -0.8], [0.3, -0.8], [-0.3, 0.5], [0.3, 0.5]]) boxW(L, dark, lx - 0.03, lx + 0.03, 0, 0.2, lz - 0.03, lz + 0.03);
    });
  }
  // House: glass ground floor, white cantilevered upper floor, flat roof, neon accent lines.
  boxW(out, white, hx0, hx1, 0, 0.3, hz0, hz1);
  boxW(out, warm, hx0 + 0.6, hx1 - 0.6, 0.3, 3.6, hz0 + 3, hz1 - 0.4); // warm lit interior volume
  boxW(out, glassMat('#ffe2b8', 0.28), hx0 + 0.4, hx1 - 0.4, 0.3, 3.6, hz0 + 2.9, hz0 + 2.95);
  for (let x = hx0 + 0.4; x <= hx1 - 0.3; x += 4) boxW(out, white, x - 0.08, x + 0.08, 0.3, 3.6, hz0 + 2.85, hz0 + 3.0);
  boxW(out, white, hx0, hx0 + 0.4, 0.3, 3.6, hz0 + 2.9, hz1);
  boxW(out, white, hx1 - 0.4, hx1, 0.3, 3.6, hz0 + 2.9, hz1);
  boxW(out, white, hx0, hx1, 0.3, 3.6, hz1 - 0.4, hz1);
  const ux0 = hx0 + 4, ux1 = hx1 - 2, uz0 = hz0 - 4;
  boxW(out, white, ux0, ux1, 3.6, 4.0, uz0, hz1);                 // upper floor slab, 4 m over the terrace
  boxW(out, warm, ux0 + 0.5, ux1 - 0.5, 4.0, 7.0, uz0 + 3, hz1 - 0.5);
  boxW(out, glassMat('#ffe2b8', 0.25), ux0 + 0.3, ux1 - 0.3, 4.0, 7.0, uz0 + 2.9, uz0 + 2.95);
  boxW(out, white, ux0, ux0 + 0.4, 4.0, 7.0, uz0 + 2.9, hz1); boxW(out, white, ux1 - 0.4, ux1, 4.0, 7.0, uz0 + 2.9, hz1);
  boxW(out, white, ux0, ux1, 4.0, 7.0, hz1 - 0.4, hz1);
  boxW(out, glassMat('#d6ecff', 0.3), ux0, ux1, 4.0, 5.1, uz0, uz0 + 0.05); // balcony rail
  boxW(out, white, ux0 - 0.5, ux1 + 0.5, 7.0, 7.4, uz0 - 0.5, hz1 + 0.3);   // roof
  boxW(out, neon(C.pink), ux0, ux1, 3.5, 3.6, uz0 - 0.02, uz0 + 0.04);      // pink line under the cantilever
  boxW(out, neon(C.cyan), ux0 - 0.5, ux1 + 0.5, 7.4, 7.48, uz0 - 0.52, uz0 - 0.46);
  for (const sx of [ux0 + 0.4, ux1 - 0.4]) boxW(out, white, sx - 0.15, sx + 0.15, 0.15, 3.6, uz0 + 0.3, uz0 + 0.6); // columns
  // Outdoor bar on the east side of the deck, DJ table on the terrace facing the pool.
  inFrame(out, px1 + 4.5, 0.15, (pz0 + pz1) / 2, 90, (L) => {
    boxW(L, dark, -2.5, 2.5, 0, 1.1, -0.4, 0.4);
    boxW(L, mat('#f2ede6'), -2.6, 2.6, 1.1, 1.16, -0.5, 0.5);
    boxW(L, neon(C.purple), -2.5, 2.5, 0.08, 0.14, -0.42, -0.4);
    boxW(L, dark, -2.5, 2.5, 0, 2.2, 1.6, 1.9);                                // back shelf
    const bottles = [];
    for (let i = 0; i < 22; i++) bottles.push({ x: -2.3 + i * 0.21, y: 1.25, z: 1.55, sx: 0.07, sy: 0.28 + (i % 3) * 0.05, sz: 0.07, c: ['#ff3fa4', '#2ff3ff', '#ffc77a', '#7dff8a'][i % 4] });
    L.push(instanced(unitBox(), neon(), bottles, { shadow: false }));
    for (let i = -2; i <= 2; i++) placeSculpt(L, 'barStool', i * 1.0, 0, -1.0, 0);
  });
  inFrame(out, (px0 + px1) / 2, 0.15, pz1 + 6.5, 180, (L) => {
    boxW(L, dark, -1.2, 1.2, 0, 1.0, -0.4, 0.4);
    boxW(L, neon(C.cyan), -1.2, 1.2, 0.5, 0.56, -0.42, -0.4);
    for (const dx of [-0.6, 0.6]) cylW(L, mat('#141317'), 0.22, 0.22, 0.04, dx, 1.0, 0, 18);
    boxW(L, mat('#2a2a32'), -0.2, 0.2, 1.0, 1.06, -0.15, 0.15);
    for (const dx of [-1.8, 1.8]) placeSculpt(L, 'speakerTall', dx, 0, 0, 0);
  });
  // Lounge corner with sofas around a fire pit, west of the pool.
  const fx = px0 - 2.5, fz = pz1 + 5;
  cylW(out, mat('#3a3640'), 0.9, 1.0, 0.45, fx, 0.15, fz, 12);
  add(out, new THREE.ConeGeometry(0.5, 0.9, 5), neon('#ff8a2a'), fx, 0.95, fz);
  placeSculpt(out, 'sofaBeige', fx, 0.15, fz - 2.4, 0);
  placeSculpt(out, 'sofaBeige', fx + 2.4, 0.15, fz, -90);
  placeSculpt(out, 'armchairRed', fx, 0.15, fz + 2.4, 180);
  // String lights: poles at the deck corners, warm bulbs sagging between them.
  const poles = [[dx0 + 0.3, dz0 + 0.3], [dx1 - 0.3, dz0 + 0.3], [dx1 - 0.3, uz0 - 0.5], [dx0 + 0.3, uz0 - 0.5]];
  for (const [x, z] of poles) cylW(out, dark, 0.05, 0.06, 4.6, x, 0.15, z, 6);
  const bulbs = [], tops = poles.map(([x, z]) => new THREE.Vector3(x, 4.75, z));
  const runs = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]];
  const wire = mat('#18181c');
  for (const [a, b] of runs) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, p = tops[a].clone().lerp(tops[b], t); p.y -= Math.sin(Math.PI * t) * 1.1; pts.push(p);
      if (i > 0 && i < 24) bulbs.push({ x: p.x, y: p.y - 0.1, z: p.z, sx: 0.07, sy: 0.1, sz: 0.07 });
    }
    add(out, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.012, 4), wire).castShadow = false;
  }
  out.push(instanced(unitBox(), neon('#ffd9a0'), bulbs, { shadow: false }));
  // Palms along the garden wall and small shrubs.
  for (const [x, z] of [[x0 + 2, z0 + 3], [x1 - 2, z0 + 3], [x0 + 2, (z0 + z1) / 2], [x1 - 2, (z0 + z1) / 2], [x0 + 2, z1 - 3], [x1 - 2, z1 - 3], [gx0 - 2, z0 + 2.5], [gx1 + 2, z0 + 2.5]])
    placeSculpt(out, 'palm', x, 0, z, R() * 360);
  for (let i = 0; i < 14; i++) {
    const x = x0 + 1.2 + R() * (x1 - x0 - 2.4), z = z0 + 1.2 + R() * 14;
    if (Math.abs(x + 72) < 3) continue;
    add(out, new THREE.IcosahedronGeometry(0.6 + R() * 0.5, 0), mat(C.frondDark), x, 0.4, z);
  }
  // Night lights: pool glow, terrace, bar (shown only with the camera inside the villa).
  glowLight(out, '#3fd6ff', 30, 22, (px0 + px1) / 2, 0.8, (pz0 + pz1) / 2);
  glowLight(out, '#ffb066', 22, 18, (px0 + px1) / 2, 3.2, uz0 + 1);
  glowLight(out, '#c06bff', 14, 12, px1 + 4.5, 2.4, (pz0 + pz1) / 2);
  glowLight(out, '#ff8a2a', 10, 9, fx, 1.4, fz);
  return out;
}

// ------------------------------------------------------------------ props
// Red muscle coupe in the style of a Camaro SS (4.78 x 1.9 x 1.35 m), front toward -Z: src/sculpt-camaro.js.
const car = () => [sculptModel(SCULPTS.camaro)];

const BUILDERS = {
  lova_sky: sky, lova_sky_night: skyNight, lova_ground: ground, lova_boulevard: boulevard, lova_palms: palms, lova_lights: lights,
  lova_shops: shops, lova_neon_street: neonStreet, lova_monorail: monorail, lova_towers: towers, lova_downtown: downtown,
  lova_studio_tower: studioTower, lova_studio: studio, lova_rooftop: rooftop, lova_residence: residence, lova_bedroom: bedroom,
  lova_villa: villa,
};
const PROPS = { lova_car: car };
// Pieces that only frame the world: not part of the location pack box.
export const LOVA_BACKDROP = ['lova_sky', 'lova_sky_night', 'lova_ground', 'lova_downtown'];

export function buildLovaPiece(kind) {
  const g = new THREE.Group();
  if (PROPS[kind]) { for (const m of PROPS[kind]()) g.add(m); g.userData.materials = []; return g; }
  const inner = new THREE.Group();
  const [cx, cz] = LOVA_CENTER[kind];
  inner.position.set(-cx, 0, -cz);
  for (const m of BUILDERS[kind]()) inner.add(m);
  g.add(inner);
  g.userData.materials = [];
  g.userData.backdrop = LOVA_BACKDROP.includes(kind);
  return g;
}
export const isLovaKind = (k) => k in BUILDERS || k in PROPS;
