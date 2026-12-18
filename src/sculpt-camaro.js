// Muscle coupe in the style of a sixth-generation Camaro SS (the car of UNDRESSED), about 4.78 x 1.90 x 1.35 m,
// nose toward -Z, driver on the left (-X). Closed hardtop: high beltline, chopped greenhouse with slit side windows and
// wide C-pillars, long bonnet with the SS vent, thin headlights over a wide black grille, horizontal tail lights.
// The body is split front / doors / rear so the doors really open: doorL / doorR hinge at their front edge
// (rotate them about Y: doorR opens with +angle, doorL with -angle). No badges or logos.
const BODY = '#b5121b', BLACK = '#121317', GLASS = '#1a2232', TRIM = '#2a2c31';

// Side profile of the body: superellipse sections along Z (centre y, height h, width w).
const SECTIONS = [
  { at: -2.39, w: 1.74, h: 0.52, y: 0.56, n: 6, tw: 0.92 },
  { at: -2.30, w: 1.88, h: 0.64, y: 0.58, n: 6, tw: 0.9 },
  { at: -2.00, w: 1.90, h: 0.66, y: 0.60, n: 6, tw: 0.9 },
  { at: -1.40, w: 1.92, h: 0.74, y: 0.60, n: 6, tw: 0.88 },
  { at: -0.70, w: 1.92, h: 0.80, y: 0.61, n: 6, tw: 0.86 },
  { at: 0.20, w: 1.90, h: 0.82, y: 0.61, n: 7, tw: 0.84 },
  { at: 1.40, w: 1.93, h: 0.84, y: 0.62, n: 7, tw: 0.86 },
  { at: 2.00, w: 1.90, h: 0.82, y: 0.64, n: 6, tw: 0.9 },
  { at: 2.30, w: 1.84, h: 0.70, y: 0.64, n: 5, tw: 0.9 },
  { at: 2.39, w: 1.72, h: 0.56, y: 0.66, n: 4, tw: 0.9 },
];
const DOOR = { z0: -0.62, z1: 0.73 };
function secAt(z) {
  let i = 0; while (i < SECTIONS.length - 2 && SECTIONS[i + 1].at < z) i++;
  const a = SECTIONS[i], b = SECTIONS[i + 1], t = (z - a.at) / (b.at - a.at), L = (k) => a[k] + (b[k] - a[k]) * t;
  return { at: z, w: L('w'), h: L('h'), y: L('y'), n: L('n'), tw: L('tw') };
}
const span = (z0, z1) => [secAt(z0), ...SECTIONS.filter(s => s.at > z0 + 0.01 && s.at < z1 - 0.01), secAt(z1)];
const wheelOps = (zs) => [
  { op: 'clamp', axis: 'y', min: 0.2 },
  ...zs.map(z => ({ op: 'brush', mode: 'draw', at: [0.96, 0.36, z], dir: [-1, 0, 0], radius: 0.52, strength: 0.12, mirror: 'x', falloff: 'flat' })),
  ...zs.map(z => ({ op: 'paint', at: [0.9, 0.36, z], radius: 0.44, color: '#0c0c0e', mirror: 'x' })),
  { op: 'paint', below: 0.27, color: BLACK },
];
const front = {
  base: { type: 'loft', axis: 'z', steps: 36, seg: 40, sections: span(-2.39, DOOR.z0) },
  ops: [
    ...wheelOps([-1.405]),
    { op: 'brush', mode: 'inflate', at: [0, 0.98, -1.5], radius: 0.4, strength: 0.025 },           // SS bonnet bulge
    { op: 'stroke', mode: 'crease', path: [[0.94, 0.86, -2.1], [0.95, 0.9, -0.7]], radius: 0.07, strength: 0.01, mirror: 'x' },
    { op: 'smooth', iterations: 1, factor: 0.3 },
    { op: 'paint', box: [-0.32, 0.32, 0.9, 1.2, -1.75, -1.25], color: BLACK },                       // bonnet vent
    { op: 'paint', box: [-0.62, 0.62, 0.3, 0.66, -2.5, -2.2], color: BLACK },                        // wide lower grille
    { op: 'paint', box: [-0.45, 0.45, 0.74, 0.84, -2.5, -2.2], color: BLACK },                       // thin upper grille
    { op: 'paint', box: [-0.95, 0.95, 0.2, 0.34, -2.5, -2.1], color: BLACK },                        // splitter
  ],
};
const rear = {
  base: { type: 'loft', axis: 'z', steps: 36, seg: 40, sections: span(DOOR.z1, 2.39) },
  ops: [
    ...wheelOps([1.405]),
    { op: 'brush', mode: 'inflate', at: [0.9, 0.75, 1.4], radius: 0.6, strength: 0.025, mirror: 'x' },  // rear haunches
    { op: 'smooth', iterations: 1, factor: 0.3 },
    { op: 'paint', box: [-0.95, 0.95, 0.2, 0.42, 2.25, 2.5], color: BLACK },                         // diffuser
  ],
};
// Doors: a slab that follows the body side, built from its hinge (front edge) backward.
const door = (side) => ({
  base: { type: 'loft', axis: 'z', steps: 10, seg: 24, sections: [0, 0.4, 0.9, DOOR.z1 - DOOR.z0].map(z => {
    const s = secAt(DOOR.z0 + z);
    return { at: z, w: 0.1, h: s.h * 0.92, y: s.y + 0.01, x: -side * 0.05, n: 6 };
  }) },
  ops: [{ op: 'clamp', axis: 'y', min: 0.25 }, { op: 'paint', below: 0.31, color: BLACK }],
});
// Greenhouse: dark glass, body-colour roof panel and wide C-pillars.
const greenhouse = {
  base: { type: 'loft', axis: 'z', steps: 56, seg: 56, sections: [
    { at: -0.6, w: 1.56, h: 0.08, y: 1.0, n: 4 },
    { at: 0.05, w: 1.38, h: 0.7, y: 1.0, n: 4, tw: 0.74 },
    { at: 0.62, w: 1.38, h: 0.7, y: 1.0, n: 4, tw: 0.74 },
    { at: 1.25, w: 1.46, h: 0.32, y: 1.0, n: 4, tw: 0.8 },
    { at: 1.7, w: 1.6, h: 0.06, y: 1.0, n: 4 },
  ] },
  ops: [
    { op: 'clamp', axis: 'y', min: 0.99 },
    { op: 'paint', box: [-0.62, 0.62, 1.27, 1.5, -0.05, 0.98], color: BODY },     // roof panel
    { op: 'paint', box: [-1, 1, 0.99, 1.5, 0.62, 1.75], color: BODY },             // C-pillars and rear deck edge
    { op: 'paint', box: [-0.5, 0.5, 1.02, 1.33, 0.75, 1.68], color: GLASS },       // rear window between them
  ],
};
const circle = (r, n = 24) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, 0, Math.sin(i / n * Math.PI * 2) * r]);

export const camaro = {
  parts: [
    { name: 'body', color: BODY, rough: 0.25, metal: 0.4, sculpt: front },
    { name: 'body', color: BODY, rough: 0.25, metal: 0.4, sculpt: rear },
    { name: 'glass', color: GLASS, rough: 0.1, metal: 0.4, sculpt: greenhouse },
    { name: 'doorR', color: BODY, rough: 0.25, metal: 0.4, pos: [0.96, 0, DOOR.z0], sculpt: door(1) },
    { name: 'doorL', color: BODY, rough: 0.25, metal: 0.4, pos: [-0.96, 0, DOOR.z0], sculpt: door(-1) },
    // Sills and floor between the axles (under the doors), the door jambs and the interior tub.
    { color: BLACK, rough: 0.8, pos: [0, 0, 0], sculpt: { base: { type: 'box', size: [1.86, 0.12, DOOR.z1 - DOOR.z0], seg: [2, 1, 2] }, ops: [{ op: 'translate', t: [0, 0.26, (DOOR.z0 + DOOR.z1) / 2] }] } },
    { color: TRIM, rough: 0.8, sculpt: { base: { type: 'box', size: [0.22, 0.22, 1.0], seg: [1, 1, 2] }, ops: [{ op: 'translate', t: [0, 0.42, 0.05] }] } },  // centre tunnel
    // Wheels: 20-inch tyres and dark five-spoke rims.
    { color: BLACK, rough: 0.9, rot: [0, 0, 90], copies: [[0.84, 0.355, -1.405], [-0.84, 0.355, -1.405], [0.84, 0.355, 1.405], [-0.84, 0.355, 1.405]],
      sculpt: { base: { type: 'lathe', seg: 32, profile: [[0.24, -0.135], [0.32, -0.145], [0.348, -0.11], [0.355, 0], [0.348, 0.11], [0.32, 0.145], [0.24, 0.135]] } } },
    { color: '#26282d', rough: 0.3, metal: 0.8, rot: [0, 0, 90], copies: [[0.85, 0.355, -1.405], [-0.85, 0.355, -1.405], [0.85, 0.355, 1.405], [-0.85, 0.355, 1.405]],
      sculpt: { base: { type: 'lathe', seg: 10, profile: [[0, 0.12], [0.06, 0.1], [0.245, 0.13], [0.245, -0.1], [0, -0.1]] } } },
    // Thin headlights with LED strips, horizontal tail lights, mirrors.
    { glow: true, color: '#fff4dc', copies: [[0.6, 0.8, -2.31]], mirror: 'x', rot: [0, 10, 0], sculpt: { base: { type: 'sphere', radii: [0.24, 0.035, 0.07], seg: [16, 8] } } },
    { glow: true, color: '#ff1a2a', copies: [[0.56, 0.84, 2.37]], mirror: 'x', sculpt: { base: { type: 'box', size: [0.46, 0.09, 0.04], seg: [2, 1, 1] } } },
    { color: BODY, rough: 0.3, metal: 0.4, copies: [[0.99, 1.04, -0.45]], mirror: 'x', sculpt: { base: { type: 'sphere', radii: [0.11, 0.065, 0.09], seg: [12, 8] } } },
    // Interior: bucket seats, rear bench, dashboard, steering wheel on the left (-X).
    { color: '#1d1d22', rough: 0.7, copies: [[0.4, 0.32, 0.55]], mirror: 'x', sculpt: { base: { type: 'loft', axis: 'z', steps: 10, seg: 20, sections: [
      { at: -0.28, w: 0.5, h: 0.14, y: 0.08, n: 4 }, { at: 0.2, w: 0.52, h: 0.2, y: 0.1, n: 4 }] } } },
    { color: '#1d1d22', rough: 0.7, copies: [[0.4, 0.4, 0.8]], mirror: 'x', rot: [-14, 0, 0], sculpt: { base: { type: 'loft', axis: 'y', steps: 12, seg: 20, sections: [
      { at: 0, w: 0.5, h: 0.14, y: 0, n: 4 }, { at: 0.45, w: 0.52, h: 0.16, y: 0, n: 4 }, { at: 0.62, w: 0.34, h: 0.14, y: 0, n: 3 }, { at: 0.78, w: 0.28, h: 0.12, y: 0, n: 3 }] } } },
    { color: BLACK, rough: 0.7, pos: [0, 0, -0.42], sculpt: { base: { type: 'loft', axis: 'x', steps: 8, seg: 16, sections: [
      { at: -0.8, w: 0.42, h: 0.3, y: 0.86, n: 4 }, { at: 0.8, w: 0.42, h: 0.3, y: 0.86, n: 4 }] } } },
    // Rear-view mirror under the top of the windscreen, angled toward the driver.
    { name: 'rvm', color: BLACK, rough: 0.5, pos: [0.02, 1.25, 0.06], rot: [-6, -38, 0], sculpt: { base: { type: 'box', size: [0.25, 0.07, 0.03], seg: [2, 1, 1] } } },
    { name: 'rvm', color: '#b9c2cc', rough: 0.08, metal: 1, pos: [0.017, 1.25, 0.075], rot: [-6, -38, 0], sculpt: { base: { type: 'box', size: [0.23, 0.055, 0.006], seg: [1, 1, 1] } } },
    // Ignition key in the dash right of the column (turns about Z), and the gear lever on the tunnel (pivots at its base).
    { name: 'key', color: '#c9ccd2', rough: 0.2, metal: 1, pos: [-0.22, 0.8, -0.19], sculpt: { base: { type: 'box', size: [0.014, 0.032, 0.05], seg: [1, 1, 1] } } },
    { color: '#ff1e3c', rough: 0.4, pos: [-0.22, 0.775, -0.165], sculpt: { base: { type: 'sphere', radii: [0.012, 0.018, 0.012], seg: [8, 6] } } },
    { color: BLACK, rough: 0.6, pos: [-0.05, 0.44, 0.17], sculpt: { base: { type: 'box', size: [0.16, 0.04, 0.2], seg: [1, 1, 1] } } },
    { name: 'gear', color: '#9a9ea6', rough: 0.35, metal: 0.2, pos: [-0.05, 0.46, 0.17], sculpt: { base: { type: 'lathe', seg: 12,
      profile: [[0, 0], [0.011, 0], [0.011, 0.21], [0.028, 0.225], [0.03, 0.25], [0.02, 0.27], [0, 0.275]] } } },
    { color: BLACK, rough: 0.5, pos: [0.02, 1.31, 0.03], sculpt: { base: { type: 'box', size: [0.025, 0.08, 0.025], seg: [1, 1, 1] } } },
    { color: BLACK, rough: 0.5, pos: [-0.4, 0.9, -0.1], rot: [-62, 0, 0], sculpt: { base: { type: 'tube', path: circle(0.18, 24), r: 0.022, seg: [8, 48], caps: false } } },
  ],
};
