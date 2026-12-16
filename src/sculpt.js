// Sculpt engine: builds organic, realistic shapes from a JSON "recipe" (base shape + sculpting operations),
// so a sculpted object can live in a project file and is rebuilt identically every time.
//
// recipe = { base: {...}, ops: [...], color?: '#hex' }   → sculptGeometry(recipe): THREE.BufferGeometry
// model  = { parts: [{ sculpt: recipe, color, rough, metal, flat, opacity, glow, pos, rot, scale, mirror, copies }] }
//                                                         → sculptModel(model): THREE.Group
// Units are metres; +Y is up. Bases:
//   box      { size:[w,h,d], seg:[nx,ny,nz] }
//   sphere   { r | radii:[rx,ry,rz], seg:[around, rings] }
//   cylinder { r0, r1, h, seg:[around, along], caps }
//   lathe    { profile:[[r,y],...], seg }                         revolved around Y
//   loft     { axis:'z', sections:[{ at, w, h, y, x, n, nt, nb, tw, bw }], steps, seg }
//            superellipse cross-sections (n = 2 ellipse … 10 nearly a box; nt/nb top/bottom exponents,
//            tw/bw width factor at the top/bottom: < 1 gives tumblehome), interpolated smoothly along the axis
//   tube     { path:[[x,y,z],...], r | radius:[[t,r],...], seg:[around, along], caps }
//   ribbon   { path, width:[[t,w],...], up:[x,y,z], fold, cols, steps, serrate:{ count, depth } }   leaves, fabric
//   plane    { size:[w,d], seg:[nx,nz] }
// Ops (applied in order):
//   brush    { mode: draw|inflate|grab|flatten|pinch|smooth|crease, at:[x,y,z], radius, strength, dir, mirror:'x'|'y'|'z', falloff: smooth|sharp|flat }
//   stroke   { ...brush, path:[[x,y,z],...], spacing }               a brush dragged along a path
//   smooth   { iterations, factor, keepVolume }                       Taubin when keepVolume (no shrinking)
//   subdivide{ levels }                                                 each triangle → 4
//   noise    { amp, freq, seed, octaves }                              displacement along the normals
//   taper    { axis, from, to, s0, s1 }   twist { axis, from, to, deg }   bend { axis, toward, from, to, deg }
//   scale    { s:[x,y,z] }   translate { t:[x,y,z] }   rotate { deg:[x,y,z] }
//   clamp    { axis, min, max }                                        flattens what crosses a plane (flat bottom)
//   paint    { color, at, radius | box:[x0,x1,y0,y1,z0,z1] | above | below | axis, facing:[x,y,z], minDot }
import * as THREE from 'three';

// ------------------------------------------------------------------ mesh data: P (xyz), I (triangles), C (rgb)
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const AX = { x: 0, y: 1, z: 2 };

function newMesh() { return { P: [], I: [], C: null }; }
function addGrid(m, nu, nv, f, closeU = false) {
  const base = m.P.length / 3, cu = closeU ? nu : nu + 1;
  for (let j = 0; j <= nv; j++) for (let i = 0; i < cu; i++) m.P.push(...f(i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = base + j * cu + i, b = base + j * cu + (i + 1) % cu, c = base + (j + 1) * cu + i, d = base + (j + 1) * cu + (i + 1) % cu;
    m.I.push(a, c, b, b, c, d);
  }
  return { base, cu };
}
// Fan cap over one ring of a grid (row j), to a centre point. The fan faces away from the centre of the
// grid, so the two end caps of a tube (or lathe, or loft) both point outward.
function capRing(m, base, cu, row, center) {
  const P = m.P, n = (P.length / 3) - base;
  let ix = 0, iy = 0, iz = 0;
  for (let i = 0; i < n; i++) { const k = 3 * (base + i); ix += P[k]; iy += P[k + 1]; iz += P[k + 2]; }
  const c = P.length / 3; P.push(...center);
  const out = [center[0] - ix / n, center[1] - iy / n, center[2] - iz / n];
  let s = 0;
  for (let i = 0; i < cu; i++) {
    const a = 3 * (base + row * cu + i), b = 3 * (base + row * cu + (i + 1) % cu);
    const ux = P[a] - center[0], uy = P[a + 1] - center[1], uz = P[a + 2] - center[2], vx = P[b] - center[0], vy = P[b + 1] - center[1], vz = P[b + 2] - center[2];
    s += (uy * vz - uz * vy) * out[0] + (uz * vx - ux * vz) * out[1] + (ux * vy - uy * vx) * out[2];
  }
  for (let i = 0; i < cu; i++) {
    const a = base + row * cu + i, b = base + row * cu + (i + 1) % cu;
    if (s >= 0) m.I.push(c, a, b); else m.I.push(c, b, a);
  }
}
// Merge coincident vertices, drop collapsed triangles.
function weld(m, eps = 1e-5) {
  const map = new Map(), remap = new Array(m.P.length / 3), P = [], C = m.C ? [] : null;
  for (let i = 0; i < m.P.length / 3; i++) {
    const k = `${Math.round(m.P[3 * i] / eps)},${Math.round(m.P[3 * i + 1] / eps)},${Math.round(m.P[3 * i + 2] / eps)}`;
    let j = map.get(k);
    if (j === undefined) { j = P.length / 3; map.set(k, j); P.push(m.P[3 * i], m.P[3 * i + 1], m.P[3 * i + 2]); if (C) C.push(m.C[3 * i], m.C[3 * i + 1], m.C[3 * i + 2]); }
    remap[i] = j;
  }
  const I = [];
  for (let t = 0; t < m.I.length; t += 3) {
    const a = remap[m.I[t]], b = remap[m.I[t + 1]], c = remap[m.I[t + 2]];
    if (a !== b && b !== c && a !== c) I.push(a, b, c);
  }
  m.P = P; m.I = I; m.C = C;
}
// Closed shapes: make every triangle face outward (positive signed volume).
function orient(m) {
  let v = 0;
  for (let t = 0; t < m.I.length; t += 3) {
    const a = m.I[t] * 3, b = m.I[t + 1] * 3, c = m.I[t + 2] * 3, P = m.P;
    v += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]);
  }
  if (v < 0) for (let t = 0; t < m.I.length; t += 3) { const x = m.I[t + 1]; m.I[t + 1] = m.I[t + 2]; m.I[t + 2] = x; }
}
function normals(m) {
  const N = new Float32Array(m.P.length);
  for (let t = 0; t < m.I.length; t += 3) {
    const a = m.I[t] * 3, b = m.I[t + 1] * 3, c = m.I[t + 2] * 3, P = m.P;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const k of [a, b, c]) { N[k] += nx; N[k + 1] += ny; N[k + 2] += nz; }
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  return N;
}
function neighbours(m) {
  const nb = Array.from({ length: m.P.length / 3 }, () => new Set());
  for (let t = 0; t < m.I.length; t += 3) {
    const a = m.I[t], b = m.I[t + 1], c = m.I[t + 2];
    nb[a].add(b); nb[a].add(c); nb[b].add(a); nb[b].add(c); nb[c].add(a); nb[c].add(b);
  }
  return nb.map(s => [...s]);
}

// ------------------------------------------------------------------ interpolation helpers
// Profile [[t, v], ...] → value at t (linear).
function prof(p, t, def = 1) {
  if (typeof p === 'number') return p;
  if (!p || !p.length) return def;
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0] || 1));
  return p[p.length - 1][1];
}
// Smooth (Catmull-Rom) interpolation of one numeric field across loft sections.
function secInterp(S, key, at, def) {
  const v = (s) => (s[key] ?? def);
  if (at <= S[0].at) return v(S[0]);
  if (at >= S[S.length - 1].at) return v(S[S.length - 1]);
  let i = 0; while (S[i + 1].at < at) i++;
  const s0 = S[Math.max(0, i - 1)], s1 = S[i], s2 = S[i + 1], s3 = S[Math.min(S.length - 1, i + 2)];
  const t = (at - s1.at) / (s2.at - s1.at), p0 = v(s0), p1 = v(s1), p2 = v(s2), p3 = v(s3);
  const m1 = (p2 - p0) / 2, m2 = (p3 - p1) / 2, t2 = t * t, t3 = t2 * t;
  const out = (2 * t3 - 3 * t2 + 1) * p1 + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2 + (t3 - t2) * m2;
  return Math.min(Math.max(out, Math.min(p1, p2) - Math.abs(p2 - p1) * 0.25), Math.max(p1, p2) + Math.abs(p2 - p1) * 0.25);
}
const spow = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e);

// ------------------------------------------------------------------ bases
const BASES = {
  box({ size = [1, 1, 1], seg = [4, 4, 4] }) {
    const m = newMesh(), [w, h, d] = size, [nx, ny, nz] = seg, hx = w / 2, hz = d / 2;
    addGrid(m, nx, nz, (u, v) => [-hx + u * w, h, -hz + v * d]);
    addGrid(m, nx, nz, (u, v) => [-hx + u * w, 0, -hz + v * d]);
    addGrid(m, nx, ny, (u, v) => [-hx + u * w, v * h, hz]);
    addGrid(m, nx, ny, (u, v) => [-hx + u * w, v * h, -hz]);
    addGrid(m, nz, ny, (u, v) => [hx, v * h, -hz + u * d]);
    addGrid(m, nz, ny, (u, v) => [-hx, v * h, -hz + u * d]);
    weld(m); fixBoxWinding(m); return m;
  },
  sphere({ r = 0.5, radii, seg = [24, 16] }) {
    const m = newMesh(), [rx, ry, rz] = radii || [r, r, r];
    addGrid(m, seg[0], seg[1], (u, v) => {
      const a = u * Math.PI * 2, b = v * Math.PI;
      return [rx * Math.sin(b) * Math.cos(a), ry * Math.cos(b), rz * Math.sin(b) * Math.sin(a)];
    }, true);
    weld(m); orient(m); return m;
  },
  cylinder({ r0 = 0.5, r1 = 0.5, h = 1, seg = [24, 8], caps = true }) {
    const m = newMesh();
    const { base, cu } = addGrid(m, seg[0], seg[1], (u, v) => { const a = u * Math.PI * 2, r = lerp(r0, r1, v); return [r * Math.cos(a), v * h, r * Math.sin(a)]; }, true);
    if (caps) { capRing(m, base, cu, 0, [0, 0, 0]); capRing(m, base, cu, seg[1], [0, h, 0]); }
    weld(m); orient(m); return m;
  },
  lathe({ profile, seg = 24 }) {
    const m = newMesh(), n = profile.length - 1;
    const { base, cu } = addGrid(m, seg, n, (u, v) => { const [r, y] = profile[Math.round(v * n)], a = u * Math.PI * 2; return [r * Math.cos(a), y, r * Math.sin(a)]; }, true);
    if (profile[0][0] > 1e-4) capRing(m, base, cu, 0, [0, profile[0][1], 0]);
    if (profile[n][0] > 1e-4) capRing(m, base, cu, n, [0, profile[n][1], 0]);
    weld(m); orient(m); return m;
  },
  loft({ axis = 'z', sections, steps = 40, seg = 32 }) {
    const S = [...sections].sort((a, b) => a.at - b.at), a0 = S[0].at, a1 = S[S.length - 1].at, m = newMesh();
    const pt = (u, v) => {
      const at = lerp(a0, a1, v), g = (k, d) => secInterp(S, k, at, d);
      const w = g('w', 1), h = g('h', 1), yc = g('y', h / 2), xc = g('x', 0), n = g('n', 2), nt = g('nt', n), nb = g('nb', n), tw = g('tw', 1), bw = g('bw', 1);
      const th = u * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
      const yy = spow(s, 2 / (s >= 0 ? nt : nb)) * h / 2;
      const f = yy >= 0 ? lerp(1, tw, yy / (h / 2 || 1)) : lerp(1, bw, -yy / (h / 2 || 1));
      const xx = xc + spow(c, 2 / (s >= 0 ? nt : nb)) * w / 2 * f;
      return axis === 'z' ? [xx, yc + yy, at] : axis === 'x' ? [at, yc + yy, xx] : [xx, at, yc + yy];
    };
    const { base, cu } = addGrid(m, seg, steps, pt, true);
    const ctr = (at) => { const y = secInterp(S, 'y', at, secInterp(S, 'h', at, 1) / 2), x = secInterp(S, 'x', at, 0); return axis === 'z' ? [x, y, at] : axis === 'x' ? [at, y, x] : [x, at, y]; };
    capRing(m, base, cu, 0, ctr(a0)); capRing(m, base, cu, steps, ctr(a1));
    weld(m); orient(m); return m;
  },
  tube({ path, r = 0.1, radius, seg = [12, 24], caps = true }) {
    const curve = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(...p)));
    const n = seg[1], frames = curve.computeFrenetFrames(n, false), m = newMesh();
    // Parallel-transport normals (Frenet frames can flip on gentle curves).
    const T = frames.tangents, N = [new THREE.Vector3()];
    const up = Math.abs(T[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    N[0].crossVectors(T[0], up).normalize();
    for (let i = 1; i <= n; i++) { const b = new THREE.Vector3().crossVectors(T[i], N[i - 1]); N[i] = new THREE.Vector3().crossVectors(b, T[i]).normalize(); }
    const { base, cu } = addGrid(m, seg[0], n, (u, v) => {
      const i = Math.round(v * n), p = curve.getPointAt(v), rr = radius ? prof(radius, v) : r, a = u * Math.PI * 2;
      const B = new THREE.Vector3().crossVectors(T[i], N[i]);
      return p.clone().addScaledVector(N[i], Math.cos(a) * rr).addScaledVector(B, Math.sin(a) * rr).toArray();
    }, true);
    if (caps) { capRing(m, base, cu, 0, curve.getPointAt(0).toArray()); capRing(m, base, cu, n, curve.getPointAt(1).toArray()); }
    weld(m); orient(m); return m;
  },
  ribbon({ path, width = 0.2, up = [0, 1, 0], fold = 0, cols = 4, steps = 24, serrate = null }) {
    const curve = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(...p))), U = new THREE.Vector3(...up), m = newMesh();
    addGrid(m, cols, steps, (u, v) => {
      const p = curve.getPointAt(v), t = curve.getTangentAt(v), side = new THREE.Vector3().crossVectors(t, U).normalize();
      const nrm = new THREE.Vector3().crossVectors(side, t).normalize();
      let w = prof(width, v);
      if (serrate) w *= 1 - serrate.depth * Math.abs(Math.sin(v * Math.PI * serrate.count));
      const x = (u - 0.5) * 2;                       // -1 … 1 across
      return p.clone().addScaledVector(side, x * w / 2).addScaledVector(nrm, (1 - Math.abs(x)) * fold * w / 2).toArray();
    });
    weld(m); return m;
  },
  plane({ size = [1, 1], seg = [10, 10] }) {
    const m = newMesh();
    addGrid(m, seg[0], seg[1], (u, v) => [(u - 0.5) * size[0], 0, (v - 0.5) * size[1]]);
    weld(m); return m;
  },
};
// Box faces come out with mixed winding: orient each triangle away from the box centre.
function fixBoxWinding(m) {
  let cx = 0, cy = 0, cz = 0; const n = m.P.length / 3;
  for (let i = 0; i < n; i++) { cx += m.P[3 * i]; cy += m.P[3 * i + 1]; cz += m.P[3 * i + 2]; }
  cx /= n; cy /= n; cz /= n;
  for (let t = 0; t < m.I.length; t += 3) {
    const [a, b, c] = [m.I[t], m.I[t + 1], m.I[t + 2]].map(k => new THREE.Vector3(m.P[3 * k], m.P[3 * k + 1], m.P[3 * k + 2]));
    const nrm = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a));
    const mid = a.add(b).add(c).divideScalar(3).sub(new THREE.Vector3(cx, cy, cz));
    if (nrm.dot(mid) < 0) { const x = m.I[t + 1]; m.I[t + 1] = m.I[t + 2]; m.I[t + 2] = x; }
  }
}

// ------------------------------------------------------------------ noise (value noise, fbm)
function hash(x, y, z, s) { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 19.19) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const c = (a, b, d) => hash(xi + a, yi + b, zi + d, s);
  return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
}

// ------------------------------------------------------------------ ops
const FALL = {
  smooth: (t) => { const x = 1 - t; return x * x * (3 - 2 * x); },
  sharp: (t) => Math.pow(1 - t, 3),
  flat: (t) => (t < 0.7 ? 1 : FALL.smooth((t - 0.7) / 0.3)),
};
function brushOnce(m, o, at, N, nb) {
  const P = m.P, R = o.radius || 0.2, s = o.strength ?? 0.1, fall = FALL[o.falloff || 'smooth'];
  const hit = [];
  for (let i = 0; i < P.length / 3; i++) {
    const d = Math.hypot(P[3 * i] - at[0], P[3 * i + 1] - at[1], P[3 * i + 2] - at[2]);
    if (d < R) hit.push([i, fall(d / R)]);
  }
  if (!hit.length) return;
  // Region average point and normal (for draw, flatten, crease).
  const avg = [0, 0, 0], an = [0, 0, 0]; let wsum = 0;
  for (const [i, f] of hit) for (let k = 0; k < 3; k++) { avg[k] += P[3 * i + k] * f; an[k] += N[3 * i + k] * f; wsum += k ? 0 : f; }
  for (let k = 0; k < 3; k++) avg[k] /= wsum;
  const al = Math.hypot(...an) || 1; for (let k = 0; k < 3; k++) an[k] /= al;
  const dir = o.dir ? (() => { const l = Math.hypot(...o.dir) || 1; return o.dir.map(x => x / l); })() : an;
  const old = o.mode === 'smooth' ? P.slice() : null;
  for (const [i, f] of hit) {
    const k = 3 * i;
    switch (o.mode || 'draw') {
      case 'draw': for (let c = 0; c < 3; c++) P[k + c] += dir[c] * s * f; break;
      case 'inflate': for (let c = 0; c < 3; c++) P[k + c] += N[k + c] * s * f; break;
      case 'grab': for (let c = 0; c < 3; c++) P[k + c] += o.dir[c] * f; break; // dir is the full move, metres
      case 'flatten': {
        const dd = (P[k] - avg[0]) * an[0] + (P[k + 1] - avg[1]) * an[1] + (P[k + 2] - avg[2]) * an[2];
        for (let c = 0; c < 3; c++) P[k + c] -= an[c] * dd * Math.min(1, s * 10) * f; break;
      }
      case 'pinch': for (let c = 0; c < 3; c++) P[k + c] += (at[c] - P[k + c]) * Math.min(1, s * 10) * f; break;
      case 'crease': for (let c = 0; c < 3; c++) P[k + c] += ((at[c] - P[k + c]) * 0.5 - dir[c] * 0.1) * Math.min(1, s * 10) * f; break;
      case 'smooth': {
        const L = nb[i]; if (!L.length) break; const q = [0, 0, 0];
        for (const j of L) for (let c = 0; c < 3; c++) q[c] += old[3 * j + c];
        for (let c = 0; c < 3; c++) P[k + c] = lerp(P[k + c], q[c] / L.length, Math.min(1, s * 10) * f); break;
      }
    }
  }
}
function brush(m, o) {
  const N = normals(m), nb = o.mode === 'smooth' ? neighbours(m) : null;
  const pts = [o.at];
  if (o.mirror) { const q = o.at.slice(); q[AX[o.mirror]] *= -1; pts.push(q); }
  for (const at of pts) {
    const oo = (o.mirror && at !== o.at && o.dir) ? { ...o, dir: o.dir.map((x, c) => (c === AX[o.mirror] ? -x : x)) } : o;
    brushOnce(m, oo, at, N, nb);
  }
}
function stroke(m, o) {
  const pts = [], sp = (o.spacing || 0.35) * (o.radius || 0.2);
  for (let i = 0; i + 1 < o.path.length; i++) {
    const a = o.path[i], b = o.path[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(L / sp));
    for (let k = 0; k < n; k++) pts.push(a.map((x, c) => lerp(x, b[c], k / n)));
  }
  pts.push(o.path[o.path.length - 1]);
  const each = (o.strength ?? 0.1) * sp / (o.radius || 0.2); // total effect independent of spacing
  for (const at of pts) brush(m, { ...o, at, strength: o.mode === 'grab' ? undefined : each, dir: o.mode === 'grab' ? o.dir.map(x => x / pts.length) : o.dir });
}
function smooth(m, { iterations = 2, factor = 0.5, keepVolume = true }) {
  const nb = neighbours(m);
  const pass = (lam) => {
    const old = m.P.slice();
    for (let i = 0; i < nb.length; i++) {
      const L = nb[i]; if (!L.length) continue; const q = [0, 0, 0];
      for (const j of L) for (let c = 0; c < 3; c++) q[c] += old[3 * j + c];
      for (let c = 0; c < 3; c++) m.P[3 * i + c] += (q[c] / L.length - old[3 * i + c]) * lam;
    }
  };
  for (let k = 0; k < iterations; k++) { pass(factor); if (keepVolume) pass(-factor * 1.06); }
}
function subdivide(m, { levels = 1 }) {
  for (let l = 0; l < levels; l++) {
    const cache = new Map(), I = [];
    const mid = (a, b) => {
      const k = a < b ? a + ',' + b : b + ',' + a; let i = cache.get(k);
      if (i === undefined) {
        i = m.P.length / 3; cache.set(k, i);
        for (let c = 0; c < 3; c++) m.P.push((m.P[3 * a + c] + m.P[3 * b + c]) / 2);
        if (m.C) for (let c = 0; c < 3; c++) m.C.push((m.C[3 * a + c] + m.C[3 * b + c]) / 2);
      }
      return i;
    };
    for (let t = 0; t < m.I.length; t += 3) {
      const a = m.I[t], b = m.I[t + 1], c = m.I[t + 2], ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
      I.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
    }
    m.I = I;
  }
}
function noise(m, { amp = 0.02, freq = 3, seed = 1, octaves = 3 }) {
  const N = normals(m);
  for (let i = 0; i < m.P.length / 3; i++) {
    let v = 0, a = 1, f = freq, tot = 0;
    for (let o = 0; o < octaves; o++) { v += vnoise(m.P[3 * i] * f, m.P[3 * i + 1] * f, m.P[3 * i + 2] * f, seed + o) * a; tot += a; a *= 0.5; f *= 2; }
    for (let c = 0; c < 3; c++) m.P[3 * i + c] += N[3 * i + c] * amp * v / tot;
  }
}
// Deformers along an axis between `from` and `to` (t = 0 … 1).
function along(m, axis, from, to, fn) {
  const a = AX[axis || 'y'];
  for (let i = 0; i < m.P.length / 3; i++) { const t = clamp01((m.P[3 * i + a] - from) / ((to - from) || 1)); fn(i, t, a); }
}
const OPS = {
  brush, stroke, smooth, subdivide, noise,
  taper(m, { axis = 'y', from = 0, to = 1, s0 = 1, s1 = 0.5 }) {
    along(m, axis, from, to, (i, t, a) => { const s = lerp(s0, s1, t); for (let c = 0; c < 3; c++) if (c !== a) m.P[3 * i + c] *= s; });
  },
  twist(m, { axis = 'y', from = 0, to = 1, deg = 90 }) {
    along(m, axis, from, to, (i, t, a) => {
      const ang = deg * t * Math.PI / 180, [c1, c2] = [0, 1, 2].filter(c => c !== a), x = m.P[3 * i + c1], y = m.P[3 * i + c2];
      m.P[3 * i + c1] = x * Math.cos(ang) - y * Math.sin(ang); m.P[3 * i + c2] = x * Math.sin(ang) + y * Math.cos(ang);
    });
  },
  // Bend: points along `axis` are pushed toward `toward` (another axis), growing with t² (a smooth arc).
  bend(m, { axis = 'y', toward = 'z', from = 0, to = 1, deg = 30 }) {
    const b = AX[toward], L = to - from, k = Math.tan(deg * Math.PI / 180) / (2 * (L || 1));
    along(m, axis, from, to, (i, t) => { const d = t * L; m.P[3 * i + b] += k * d * d; });
  },
  scale(m, { s = [1, 1, 1] }) { for (let i = 0; i < m.P.length; i++) m.P[i] *= s[i % 3]; },
  translate(m, { t = [0, 0, 0] }) { for (let i = 0; i < m.P.length; i++) m.P[i] += t[i % 3]; },
  rotate(m, { deg = [0, 0, 0] }) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...deg.map(d => d * Math.PI / 180))), v = new THREE.Vector3();
    for (let i = 0; i < m.P.length / 3; i++) { v.set(m.P[3 * i], m.P[3 * i + 1], m.P[3 * i + 2]).applyQuaternion(q); m.P[3 * i] = v.x; m.P[3 * i + 1] = v.y; m.P[3 * i + 2] = v.z; }
  },
  clamp(m, { axis = 'y', min = -Infinity, max = Infinity }) { const a = AX[axis]; for (let i = 0; i < m.P.length / 3; i++) m.P[3 * i + a] = Math.min(max, Math.max(min, m.P[3 * i + a])); },
  paint(m, o) {
    const col = new THREE.Color(o.color || '#ffffff'), N = o.facing ? normals(m) : null, a = AX[o.axis || 'y'];
    const f = o.facing ? (() => { const l = Math.hypot(...o.facing); return o.facing.map(x => x / l); })() : null;
    for (let i = 0; i < m.P.length / 3; i++) {
      const x = m.P[3 * i], y = m.P[3 * i + 1], z = m.P[3 * i + 2], v = m.P[3 * i + a];
      if (o.at) {
        const r = o.radius || 0.2, d = Math.hypot(x - o.at[0], y - o.at[1], z - o.at[2]);
        const dm = o.mirror ? Math.hypot(x - o.at[0] * (o.mirror === 'x' ? -1 : 1), y - o.at[1] * (o.mirror === 'y' ? -1 : 1), z - o.at[2] * (o.mirror === 'z' ? -1 : 1)) : Infinity;
        if (d > r && dm > r) continue;
      }
      if (o.box && !(x >= o.box[0] && x <= o.box[1] && y >= o.box[2] && y <= o.box[3] && z >= o.box[4] && z <= o.box[5])) continue;
      if (o.above !== undefined && v < o.above) continue;
      if (o.below !== undefined && v > o.below) continue;
      if (f && N[3 * i] * f[0] + N[3 * i + 1] * f[1] + N[3 * i + 2] * f[2] < (o.minDot ?? 0.5)) continue;
      m.C[3 * i] = col.r; m.C[3 * i + 1] = col.g; m.C[3 * i + 2] = col.b;
    }
  },
};

// ------------------------------------------------------------------ public API
export function sculptMesh(recipe) {
  const b = recipe.base || { type: 'sphere' }, make = BASES[b.type];
  if (!make) throw new Error('sculpt: base sconosciuta ' + b.type);
  const m = make(b);
  const painted = (recipe.ops || []).some(o => o.op === 'paint');
  if (painted) { const c = new THREE.Color(recipe.color || '#ffffff'); m.C = []; for (let i = 0; i < m.P.length / 3; i++) m.C.push(c.r, c.g, c.b); }
  for (const o of recipe.ops || []) {
    const fn = OPS[o.op];
    if (!fn) throw new Error('sculpt: operazione sconosciuta ' + o.op);
    fn(m, o);
  }
  return m;
}
const geoCache = new Map();
export function sculptGeometry(recipe, { flat = false } = {}) {
  const key = JSON.stringify(recipe) + flat;
  if (geoCache.has(key)) return geoCache.get(key);
  const m = sculptMesh(recipe);
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(m.P, 3));
  if (m.C) g.setAttribute('color', new THREE.Float32BufferAttribute(m.C, 3));
  g.setIndex(m.I);
  if (flat) g = g.toNonIndexed();
  g.computeVertexNormals();
  g.computeBoundingSphere();
  geoCache.set(key, g);
  return g;
}
// Material of a model part.
export function partMaterial(p) {
  if (p.glow) return new THREE.MeshBasicMaterial({ color: p.color || '#ffffff', toneMapped: false });
  const painted = (p.sculpt.ops || []).some(o => o.op === 'paint');
  return new THREE.MeshStandardMaterial({
    color: painted ? '#ffffff' : (p.color || '#bbbbbb'), vertexColors: painted, flatShading: !!p.flat,
    roughness: p.rough ?? 0.7, metalness: p.metal ?? 0,
    transparent: p.opacity !== undefined && p.opacity < 1, opacity: p.opacity ?? 1, depthWrite: !(p.opacity < 1),
    side: p.sculpt.base && ['ribbon', 'plane'].includes(p.sculpt.base.type) ? THREE.DoubleSide : THREE.FrontSide,
  });
}
// Whole model: parts placed with pos (m), rot (degrees), scale; mirror: 'x' adds the mirrored twin;
// copies: [[x, y, z, yawDeg, pitchDeg], …] (pitch > 0 tips a part's +Z end down).
export function sculptModel(model) {
  const g = new THREE.Group();
  for (const p of model.parts || []) {
    const recipe = { ...p.sculpt, color: p.sculpt.color || p.color };
    const geo = sculptGeometry(recipe, { flat: !!p.flat }), mat = partMaterial(p);
    const place = (pos, ry = 0, mx = 1, rx = 0) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...(pos || [0, 0, 0]));
      const r = p.rot || [0, 0, 0];
      mesh.rotation.set((r[0] + rx) * Math.PI / 180, (r[1] + ry) * Math.PI / 180, r[2] * Math.PI / 180, 'YXZ');
      const s = p.scale === undefined ? [1, 1, 1] : (typeof p.scale === 'number' ? [p.scale, p.scale, p.scale] : p.scale);
      mesh.scale.set(s[0] * mx, s[1], s[2]);
      mesh.castShadow = !p.glow && !(p.opacity < 1); mesh.receiveShadow = true;
      g.add(mesh);
    };
    const list = p.copies || [[...(p.pos || [0, 0, 0]), 0]];
    for (const c of list) {
      place(c.slice(0, 3), c[3] || 0, 1, c[4] || 0);
      if (p.mirror === 'x') place([-c[0], c[1], c[2]], -(c[3] || 0), -1, c[4] || 0);
    }
  }
  return g; // mirrored copies have a negative scale: three.js flips their face winding by itself
}
