// Sculpted furniture and gear of the LOVA recording studio (see sculpt.js for the recipe format).
// Real sizes in metres, +Y up, the front of every object faces -Z (a person using it looks toward -Z).
// Faceted low-poly look like the reference renders: most parts are flat-shaded.
const LEATHER = '#17171b', CHROME = '#b9bec7', VELVET = '#9c0f1c', DARK = '#1b1a20', RED_GLOW = '#ff2238';
const circle = (r, n = 24, y = 0) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, y, Math.sin(i / n * Math.PI * 2) * r]);
const star = (n, o = 0) => Array.from({ length: n }, (_, i) => o + i * 360 / n);

// Black leather executive office chair: quilted high back with headrest, padded arms, chrome five-star base.
const officeChair = {
  parts: [
    { color: '#26262c', rough: 0.4, metal: 0.6, flat: true, copies: star(5).map(a => [0, 0, 0, a]),
      sculpt: { base: { type: 'tube', path: [[0, 0.13, 0], [0, 0.11, -0.16], [0, 0.085, -0.32]], radius: [[0, 0.035], [1, 0.022]], seg: [6, 6] } } },
    { color: '#0e0e10', rough: 0.6, flat: true, copies: star(5).map(a => [-Math.sin(a * Math.PI / 180) * 0.32, 0.035, -Math.cos(a * Math.PI / 180) * 0.32, a]),
      sculpt: { base: { type: 'sphere', radii: [0.025, 0.035, 0.035], seg: [8, 6] } } },
    { color: '#26262c', rough: 0.4, metal: 0.6, pos: [0, 0.08, 0], sculpt: { base: { type: 'cylinder', r0: 0.06, r1: 0.05, h: 0.07, seg: [10, 1] } } },
    { color: CHROME, rough: 0.2, metal: 0.9, pos: [0, 0.14, 0], sculpt: { base: { type: 'cylinder', r0: 0.026, r1: 0.026, h: 0.3, seg: [10, 1] } } },
    { color: '#26262c', rough: 0.5, metal: 0.3, pos: [0, 0.14, 0], sculpt: { base: { type: 'cylinder', r0: 0.045, r1: 0.04, h: 0.14, seg: [10, 1] } } },
    // Seat: thick padded cushion with a waterfall front edge.
    { color: LEATHER, rough: 0.45, flat: true, sculpt: {
      base: { type: 'loft', axis: 'z', steps: 10, seg: 20, sections: [
        { at: -0.27, w: 0.46, h: 0.05, y: 0.47, n: 3 }, { at: -0.23, w: 0.52, h: 0.12, y: 0.5, n: 4 },
        { at: 0.1, w: 0.54, h: 0.13, y: 0.51, n: 4 }, { at: 0.24, w: 0.52, h: 0.12, y: 0.51, n: 4 }, { at: 0.27, w: 0.46, h: 0.05, y: 0.51, n: 3 }] },
      ops: [{ op: 'brush', mode: 'inflate', at: [0, 0.58, 0], radius: 0.25, strength: 0.012 }] } },
    // High back with headrest, reclined a little, quilted in horizontal bands.
    { color: LEATHER, rough: 0.45, flat: true, sculpt: {
      base: { type: 'loft', axis: 'y', steps: 22, seg: 20, sections: [
        { at: 0.56, w: 0.44, h: 0.08, y: 0.26, n: 4 }, { at: 0.66, w: 0.52, h: 0.13, y: 0.27, n: 4 }, { at: 0.86, w: 0.54, h: 0.14, y: 0.29, n: 4 },
        { at: 1.02, w: 0.5, h: 0.13, y: 0.31, n: 4 }, { at: 1.08, w: 0.38, h: 0.11, y: 0.32, n: 4 }, { at: 1.2, w: 0.4, h: 0.12, y: 0.335, n: 4 },
        { at: 1.25, w: 0.34, h: 0.06, y: 0.34, n: 3 }] },
      ops: [
        ...[0.74, 0.84, 0.94].map(yy => ({ op: 'stroke', mode: 'crease', path: [[-0.25, yy, 0.2], [0, yy, 0.2], [0.25, yy, 0.2]], radius: 0.035, strength: 0.012 })),
        { op: 'brush', mode: 'inflate', at: [0, 0.8, 0.2], radius: 0.18, strength: 0.012 },
      ] } },
    // Arms: chrome loop from the seat up to a black pad.
    { color: CHROME, rough: 0.2, metal: 0.9, flat: true, copies: [[0, 0, 0]], mirror: 'x',
      sculpt: { base: { type: 'tube', path: [[0.25, 0.5, 0.16], [0.3, 0.56, 0.12], [0.31, 0.66, 0.02], [0.3, 0.66, -0.12], [0.26, 0.5, -0.16]], r: 0.014, seg: [6, 20] } } },
    { color: LEATHER, rough: 0.45, flat: true, copies: [[0.305, 0, 0]], mirror: 'x',
      sculpt: { base: { type: 'loft', axis: 'z', steps: 6, seg: 12, sections: [{ at: -0.14, w: 0.06, h: 0.03, y: 0.68, n: 3 }, { at: 0.08, w: 0.07, h: 0.035, y: 0.68, n: 3 }] } } },
  ],
};

// Velvet sofa with soft seat and back cushions and rounded arms: 3 seats = 2.3 x 0.87 x 0.86 m, 1 seat = armchair.
function sofa({ color = VELVET, seats = 3 } = {}) {
  const L = seats * 0.32 + 0.04, at = Array.from({ length: seats }, (_, i) => (i - (seats - 1) / 2) * 0.64);
  return {
  parts: [
    { color: '#2a1a14', rough: 0.6, flat: true, copies: [[-L, 0, -0.34], [L, 0, -0.34], [-L, 0, 0.34], [L, 0, 0.34]],
      sculpt: { base: { type: 'cylinder', r0: 0.025, r1: 0.03, h: 0.08, seg: [6, 1] } } },
    { color, rough: 0.95, flat: true, sculpt: { base: { type: 'loft', axis: 'x', steps: 8, seg: 16, sections: [
      { at: -L, w: 0.86, h: 0.24, y: 0.2, n: 6 }, { at: L, w: 0.86, h: 0.24, y: 0.2, n: 6 }] } } },
    { color, rough: 0.95, flat: true, sculpt: { base: { type: 'loft', axis: 'x', steps: 8, seg: 16, sections: [
      { at: -L, w: 0.2, h: 0.6, y: 0.5, x: 0.33, n: 5 }, { at: L, w: 0.2, h: 0.6, y: 0.5, x: 0.33, n: 5 }] } } },
    // Seat cushions.
    { color, rough: 0.95, flat: true, copies: at.map(x => [x, 0, 0]), sculpt: {
      base: { type: 'loft', axis: 'x', steps: 8, seg: 16, sections: [
        { at: -0.31, w: 0.6, h: 0.12, y: 0.4, x: -0.06, n: 4 }, { at: -0.27, w: 0.66, h: 0.17, y: 0.4, x: -0.06, n: 4 },
        { at: 0.27, w: 0.66, h: 0.17, y: 0.4, x: -0.06, n: 4 }, { at: 0.31, w: 0.6, h: 0.12, y: 0.4, x: -0.06, n: 4 }] },
      ops: [{ op: 'brush', mode: 'inflate', at: [0, 0.5, -0.06], radius: 0.3, strength: 0.012 }] } },
    // Back cushions against the backrest.
    { color, rough: 0.95, flat: true, copies: at.map(x => [x, 0, 0]), sculpt: {
      base: { type: 'loft', axis: 'x', steps: 8, seg: 16, sections: [
        { at: -0.31, w: 0.13, h: 0.36, y: 0.66, x: 0.16, n: 4 }, { at: -0.27, w: 0.19, h: 0.42, y: 0.66, x: 0.16, n: 4 },
        { at: 0.27, w: 0.19, h: 0.42, y: 0.66, x: 0.16, n: 4 }, { at: 0.31, w: 0.13, h: 0.36, y: 0.66, x: 0.16, n: 4 }] },
      ops: [{ op: 'brush', mode: 'inflate', at: [0, 0.66, 0.06], radius: 0.25, strength: 0.012 }] } },
    // Rounded arms.
    { color, rough: 0.95, flat: true, copies: [[L + 0.05, 0, 0]], mirror: 'x', sculpt: {
      base: { type: 'loft', axis: 'z', steps: 10, seg: 16, sections: [
        { at: -0.43, w: 0.16, h: 0.5, y: 0.31, n: 4, nt: 2.4 }, { at: -0.38, w: 0.2, h: 0.56, y: 0.32, n: 5, nt: 2.4 },
        { at: 0.38, w: 0.2, h: 0.58, y: 0.33, n: 5, nt: 2.4 }, { at: 0.43, w: 0.16, h: 0.52, y: 0.32, n: 4, nt: 2.4 }] } } },
  ],
};
}

// Speaker cabinet with a red LED ring around the woofer (the giant studio speaker and the near-field monitors).
// w, h, d: cabinet; wr: woofer radius; stand: height of the stand under it (0 = none).
function speaker({ w = 0.5, h = 0.8, d = 0.45, wr = 0.17, stand = 0 } = {}) {
  const y0 = stand, wy = y0 + h * 0.36, ty = y0 + h * 0.78, fz = -d / 2;
  const parts = [
    { color: '#2a2930', rough: 0.55, flat: true, sculpt: { base: { type: 'loft', axis: 'y', steps: 6, seg: 24, sections: [
      { at: y0, w, h: d, y: 0, n: 7 }, { at: y0 + h, w: w * 0.94, h: d * 0.92, y: 0.02, n: 7 }] } } },
    // Woofer: dark cone, dust cap, red glowing surround.
    { color: '#121216', rough: 0.7, flat: true, pos: [0, wy, fz - 0.005], rot: [-90, 0, 0],
      sculpt: { base: { type: 'lathe', seg: 12, profile: [[0, -0.035], [wr * 0.25, -0.03], [wr * 0.85, 0.012], [wr * 0.9, 0.02]] } } },
    { color: '#34343c', rough: 0.4, metal: 0.4, flat: true, pos: [0, wy, fz - 0.02], rot: [-90, 0, 0],
      sculpt: { base: { type: 'sphere', radii: [wr * 0.24, wr * 0.12, wr * 0.24], seg: [10, 5] } } },
    { glow: true, color: RED_GLOW, pos: [0, wy, fz - 0.012], rot: [90, 0, 0], sculpt: { base: { type: 'tube', path: circle(wr * 0.98, 16), r: wr * 0.09, seg: [6, 32], caps: false } } },
    { color: '#1c1c22', rough: 0.5, flat: true, pos: [0, wy, fz - 0.004], rot: [90, 0, 0], sculpt: { base: { type: 'tube', path: circle(wr * 1.18, 12), r: wr * 0.1, seg: [5, 24], caps: false } } },
    // Tweeter: dome in a dark ring.
    { color: '#3a3a42', rough: 0.3, metal: 0.5, flat: true, pos: [0, ty, fz - 0.01], rot: [-90, 0, 0],
      sculpt: { base: { type: 'sphere', radii: [wr * 0.22, wr * 0.12, wr * 0.22], seg: [10, 5] } } },
    { color: '#111114', rough: 0.6, flat: true, pos: [0, ty, fz - 0.004], rot: [90, 0, 0], sculpt: { base: { type: 'tube', path: circle(wr * 0.36, 10), r: wr * 0.08, seg: [5, 20], caps: false } } },
  ];
  if (stand) parts.push(
    { color: '#1e1e24', rough: 0.4, metal: 0.5, flat: true, sculpt: { base: { type: 'cylinder', r0: 0.035, r1: 0.035, h: stand, seg: [8, 1] } } },
    { color: '#1e1e24', rough: 0.4, metal: 0.5, flat: true, sculpt: { base: { type: 'box', size: [0.3, 0.025, 0.3], seg: [1, 1, 1] } } },
    { color: '#1e1e24', rough: 0.4, metal: 0.5, flat: true, pos: [0, stand - 0.02, 0], sculpt: { base: { type: 'box', size: [w * 0.8, 0.02, d * 0.8], seg: [1, 1, 1] } } },
  );
  return { parts };
}

// Large-diaphragm condenser microphone in a shock mount with a pop filter, on a boom stand (mic at 1.6 m).
const micStand = {
  parts: [
    // Tripod base, pole, boom arm.
    { color: '#1a1a1e', rough: 0.4, metal: 0.6, flat: true, copies: star(3, 30).map(a => [0, 0, 0, a]),
      sculpt: { base: { type: 'tube', path: [[0, 0.5, 0], [0, 0.25, -0.18], [0, 0.01, -0.36]], r: 0.012, seg: [6, 8] } } },
    { color: '#1a1a1e', rough: 0.4, metal: 0.6, flat: true, sculpt: { base: { type: 'cylinder', r0: 0.014, r1: 0.011, h: 1.42, seg: [8, 1] } } },
    { color: '#1a1a1e', rough: 0.4, metal: 0.6, flat: true, sculpt: { base: { type: 'tube', path: [[0, 1.4, 0.18], [0, 1.47, 0], [0, 1.55, -0.2]], r: 0.01, seg: [6, 10] } } },
    // Microphone body (lathe), silver grille, shock mount ring.
    { color: '#c9ccd3', rough: 0.25, metal: 0.85, flat: true, pos: [0, 1.5, -0.22],
      sculpt: { base: { type: 'lathe', seg: 14, profile: [[0, 0], [0.022, 0.005], [0.026, 0.05], [0.028, 0.11], [0.034, 0.13], [0.034, 0.2], [0.03, 0.225], [0.016, 0.235], [0, 0.237]] },
        ops: [{ op: 'paint', above: 1.63, color: '#e6e8ec' }] } },
    { color: '#2b2b30', rough: 0.4, metal: 0.6, flat: true, copies: [[0, 1.56, -0.22], [0, 1.64, -0.22]],
      sculpt: { base: { type: 'tube', path: circle(0.055, 12), r: 0.006, seg: [5, 24], caps: false } } },
    // Pop filter: dark mesh disc in a ring, on a gooseneck.
    { color: '#111114', rough: 0.6, opacity: 0.72, pos: [0, 1.65, -0.36], rot: [90, 0, 0], sculpt: { base: { type: 'cylinder', r0: 0.085, r1: 0.085, h: 0.004, seg: [16, 1] } } },
    { color: '#202024', rough: 0.4, flat: true, pos: [0, 1.65, -0.358], rot: [90, 0, 0], sculpt: { base: { type: 'tube', path: circle(0.088, 16), r: 0.007, seg: [5, 32], caps: false } } },
    { color: '#1a1a1e', rough: 0.4, metal: 0.6, flat: true, sculpt: { base: { type: 'tube', path: [[0, 1.5, -0.05], [0.06, 1.62, -0.15], [0.04, 1.62, -0.3], [0, 1.57, -0.358]], r: 0.005, seg: [5, 16] } } },
  ],
};

// Closed-back studio headphones (hung on a wall hook: band on top).
const headphones = {
  parts: [
    { color: '#1c1c21', rough: 0.4, flat: true, sculpt: { base: { type: 'tube', path: Array.from({ length: 13 }, (_, i) => { const a = Math.PI * i / 12; return [Math.cos(a) * 0.095, Math.sin(a) * 0.11, 0]; }), r: 0.012, seg: [6, 24] } } },
    { color: '#26262c', rough: 0.5, flat: true, copies: [[0.095, -0.03, 0]], mirror: 'x', rot: [0, 0, 90],
      sculpt: { base: { type: 'lathe', seg: 14, profile: [[0, -0.025], [0.05, -0.025], [0.055, 0], [0.05, 0.022], [0.04, 0.03], [0, 0.03]] } } },
  ],
};

// Music stand: tripod, pole and a perforated tilted desk.
const musicStand = {
  parts: [
    { color: '#1c1c20', rough: 0.4, metal: 0.6, flat: true, copies: star(3).map(a => [0, 0, 0, a]),
      sculpt: { base: { type: 'tube', path: [[0, 0.35, 0], [0, 0.15, -0.16], [0, 0.01, -0.3]], r: 0.008, seg: [5, 8] } } },
    { color: '#1c1c20', rough: 0.4, metal: 0.6, flat: true, sculpt: { base: { type: 'cylinder', r0: 0.01, r1: 0.008, h: 1.12, seg: [6, 1] } } },
    { color: '#2a2a30', rough: 0.4, metal: 0.6, flat: true, pos: [0, 1.096, 0.072], rot: [-25, 0, 0], sculpt: { base: { type: 'box', size: [0.5, 0.34, 0.008], seg: [1, 1, 1] } } },
    { color: '#08080a', rough: 0.9, flat: true, rot: [65, 0, 0],
      copies: [-0.18, -0.06, 0.06, 0.18].flatMap(x => [-0.1, 0, 0.1].map(v => [x, 1.25 + 0.906 * v + 0.003, -0.423 * v + 0.006])),
      sculpt: { base: { type: 'cylinder', r0: 0.022, r1: 0.022, h: 0.004, seg: [10, 1] } } },
    { color: '#2a2a30', rough: 0.4, metal: 0.6, flat: true, pos: [0, 1.08, 0.085], sculpt: { base: { type: 'box', size: [0.5, 0.02, 0.05], seg: [1, 1, 1] } } },
  ],
};

// ------------------------------------------------------------------ lounge, media room, dining, kitchen
const WOOD = '#2a1712', BLACK_GLASS = '#121116';
// Round coffee table: black glass top on a chrome pedestal. Side table: small, taller.
const coffeeTable = {
  parts: [
    { color: BLACK_GLASS, rough: 0.15, metal: 0.3, pos: [0, 0.38, 0], sculpt: { base: { type: 'lathe', seg: 32, profile: [[0, 0], [0.55, 0], [0.565, 0.022], [0.55, 0.045], [0, 0.045]] } } },
    { color: CHROME, rough: 0.2, metal: 0.9, sculpt: { base: { type: 'lathe', seg: 24, profile: [[0, 0], [0.3, 0], [0.29, 0.025], [0.08, 0.05], [0.05, 0.1], [0.05, 0.38], [0, 0.38]] } } },
  ],
};
const sideTable = {
  parts: [{ color: BLACK_GLASS, rough: 0.2, metal: 0.4, flat: true, sculpt: { base: { type: 'lathe', seg: 20, profile: [[0, 0], [0.2, 0], [0.19, 0.03], [0.04, 0.05], [0.035, 0.5], [0.25, 0.5], [0.255, 0.52], [0.25, 0.54], [0, 0.54]] } } }],
};
// Rug with a contrasting border: rounded rectangle w x d.
const rug = (w, d, color, border) => ({
  parts: [
    { color: border, rough: 1, flat: true, sculpt: { base: { type: 'loft', axis: 'y', steps: 1, seg: 40, sections: [{ at: 0, w, h: d, y: 0, n: 12 }, { at: 0.012, w, h: d, y: 0, n: 12 }] } } },
    { color, rough: 1, flat: true, sculpt: { base: { type: 'loft', axis: 'y', steps: 1, seg: 40, sections: [{ at: 0, w: w - 0.2, h: d - 0.2, y: 0, n: 12 }, { at: 0.016, w: w - 0.2, h: d - 0.2, y: 0, n: 12 }] } } },
  ],
});
// Potted plants: a leafy bird-of-paradise in a black pot, and a tall fiddle-leaf fig.
const POT = { color: '#17161a', rough: 0.35, metal: 0.1, flat: true, sculpt: { base: { type: 'lathe', seg: 16, profile: [[0, 0], [0.17, 0], [0.23, 0.08], [0.24, 0.46], [0.22, 0.5], [0.2, 0.47], [0, 0.46]] } } };
const plantBig = {
  parts: [
    POT,
    { color: '#2f6e3c', rough: 0.7, flat: true, copies: [0, 40, 85, 130, 170, 215, 255, 300, 335].map((a, i) => [0, 0.45, 0, a, -8 + (i % 3) * 14]),
      sculpt: { base: { type: 'ribbon', up: [0, 1, 0], fold: 0.35, cols: 4, steps: 16,
        path: [[0, 0, 0], [0, 0.35, 0.06], [0, 0.7, 0.2], [0, 0.95, 0.42], [0, 1.05, 0.62]],
        width: [[0, 0.025], [0.42, 0.03], [0.5, 0.2], [0.75, 0.26], [0.95, 0.12], [1, 0.02]] } } },
  ],
};
const plantTall = {
  parts: [
    POT,
    { color: '#5a4030', rough: 0.9, flat: true, sculpt: { base: { type: 'tube', path: [[0, 0.4, 0], [0.03, 1.0, 0.02], [0, 1.65, 0]], radius: [[0, 0.035], [1, 0.02]], seg: [6, 10] } } },
    { color: '#2c6a38', rough: 0.6, flat: true,
      copies: Array.from({ length: 16 }, (_, i) => [0.02 * Math.sin(i), 0.95 + i * 0.045, 0, i * 137.5, -20 + (i % 4) * 12]),
      sculpt: { base: { type: 'ribbon', up: [0, 1, 0], fold: 0.25, cols: 4, steps: 10,
        path: [[0, 0, 0], [0, 0.04, 0.1], [0, 0.03, 0.22], [0, -0.03, 0.34]], width: [[0, 0.03], [0.15, 0.14], [0.6, 0.22], [0.9, 0.12], [1, 0.02]] } } },
  ],
};
// Bar stool: red velvet round seat, chrome column, foot ring, base disc.
const barStool = {
  parts: [
    { color: VELVET, rough: 0.9, flat: true, pos: [0, 0.72, 0], sculpt: { base: { type: 'lathe', seg: 18, profile: [[0, 0], [0.18, 0], [0.2, 0.035], [0.18, 0.075], [0, 0.085]] } } },
    { color: CHROME, rough: 0.2, metal: 0.9, sculpt: { base: { type: 'lathe', seg: 18, profile: [[0, 0], [0.22, 0], [0.21, 0.025], [0.04, 0.04], [0.025, 0.05], [0.025, 0.72], [0, 0.72]] } } },
    { color: CHROME, rough: 0.2, metal: 0.9, sculpt: { base: { type: 'tube', path: circle(0.17, 16, 0.3), r: 0.011, seg: [5, 32], caps: false } } },
  ],
};
// Dining chair: velvet seat and curved back on four thin black legs.
const diningChair = (color = VELVET) => ({
  parts: [
    { color: '#141317', rough: 0.4, metal: 0.5, flat: true, copies: [45, 135, 225, 315].map(a => [0, 0, 0, a]),
      sculpt: { base: { type: 'tube', path: [[0, 0, -0.29], [0, 0.44, -0.24]], r: 0.012, seg: [5, 2] } } },
    { color, rough: 0.9, flat: true, sculpt: { base: { type: 'loft', axis: 'z', steps: 8, seg: 16, sections: [
      { at: -0.24, w: 0.44, h: 0.05, y: 0.46, n: 4 }, { at: -0.2, w: 0.48, h: 0.09, y: 0.47, n: 4 }, { at: 0.2, w: 0.48, h: 0.09, y: 0.47, n: 4 }, { at: 0.24, w: 0.44, h: 0.05, y: 0.47, n: 4 }] } } },
    { color, rough: 0.9, flat: true, sculpt: { base: { type: 'loft', axis: 'y', steps: 8, seg: 16, sections: [
      { at: 0.5, w: 0.42, h: 0.06, y: 0.22, n: 4 }, { at: 0.7, w: 0.46, h: 0.08, y: 0.25, n: 4 }, { at: 0.88, w: 0.44, h: 0.07, y: 0.28, n: 4 }, { at: 0.92, w: 0.38, h: 0.04, y: 0.29, n: 3 }] } } },
  ],
});
// Pendant lamp: black dome shade with a warm glowing bottom, on a cord of the given length.
const pendant = (cord = 1.9) => ({
  parts: [
    { color: '#121115', rough: 0.4, metal: 0.6, flat: true, sculpt: { base: { type: 'lathe', seg: 20, profile: [[0.22, 0], [0.21, 0.05], [0.15, 0.15], [0.07, 0.21], [0.02, 0.23], [0, 0.23]] } } },
    { glow: true, color: '#ffd7a0', pos: [0, 0.01, 0], sculpt: { base: { type: 'cylinder', r0: 0.2, r1: 0.18, h: 0.02, seg: [20, 1] } } },
    { color: '#121115', rough: 0.5, pos: [0, 0.23, 0], sculpt: { base: { type: 'cylinder', r0: 0.004, r1: 0.004, h: cord, seg: [4, 1] } } },
  ],
});
// Electric guitar (body faces -Z), upright: double-cut body, neck, headstock, pickups. Lean it in place.
const guitar = (color) => ({
  parts: [
    { color, rough: 0.25, metal: 0.2, flat: true, sculpt: { base: { type: 'loft', axis: 'y', steps: 24, seg: 20, sections: [
      { at: 0.12, w: 0.08, h: 0.04, y: 0, n: 2.4 }, { at: 0.15, w: 0.27, h: 0.045, y: 0, n: 2.4 }, { at: 0.22, w: 0.34, h: 0.045, y: 0, n: 2.4 },
      { at: 0.3, w: 0.33, h: 0.045, y: 0, n: 2.4 }, { at: 0.38, w: 0.24, h: 0.045, y: 0, n: 2.4 }, { at: 0.47, w: 0.28, h: 0.045, y: 0, n: 2.4 },
      { at: 0.55, w: 0.22, h: 0.045, y: 0, n: 2.4 }, { at: 0.6, w: 0.07, h: 0.04, y: 0, n: 2.4 }] } } },
    { color: '#f2efe8', rough: 0.4, flat: true, pos: [0.03, 0.2, -0.0235], sculpt: { base: { type: 'box', size: [0.2, 0.3, 0.003], seg: [1, 1, 1] } } },
    { color: '#111114', rough: 0.5, flat: true, copies: [[0, 0.28, -0.026], [0, 0.4, -0.026]], sculpt: { base: { type: 'box', size: [0.085, 0.022, 0.008], seg: [1, 1, 1] } } },
    { color: '#3a2418', rough: 0.6, flat: true, pos: [0, 0.55, -0.005], sculpt: { base: { type: 'box', size: [0.05, 0.62, 0.022], seg: [1, 4, 1] } } },
    { color, rough: 0.25, metal: 0.2, flat: true, pos: [0, 1.17, -0.005], sculpt: { base: { type: 'box', size: [0.08, 0.17, 0.016], seg: [1, 1, 1] } } },
  ],
});
const guitarStand = {
  parts: [
    { color: '#141317', rough: 0.4, metal: 0.5, flat: true, copies: [[0, 0, 0, 0], [0, 0, 0, 180]],
      sculpt: { base: { type: 'tube', path: [[-0.17, 0.0, -0.12], [0, 0.12, -0.05], [0.17, 0.0, -0.12]], r: 0.01, seg: [5, 10] } } },
    { color: '#141317', rough: 0.4, metal: 0.5, flat: true, sculpt: { base: { type: 'tube', path: [[0, 0.1, 0.02], [0, 0.45, 0.12], [0, 0.75, 0.18]], r: 0.01, seg: [5, 10] } } },
    { color: '#141317', rough: 0.4, metal: 0.5, flat: true, sculpt: { base: { type: 'tube', path: [[-0.12, 0.14, -0.06], [0, 0.11, -0.02], [0.12, 0.14, -0.06]], r: 0.012, seg: [5, 10] } } },
  ],
};
// Pool table, 2.6 x 1.46 m: turned legs, dark wood frame and rails, red felt, six pockets, a few balls.
const poolTable = {
  parts: [
    { color: WOOD, rough: 0.5, flat: true, copies: [[-1.05, 0, -0.52], [1.05, 0, -0.52], [-1.05, 0, 0.52], [1.05, 0, 0.52]],
      sculpt: { base: { type: 'lathe', seg: 10, profile: [[0.08, 0], [0.09, 0.05], [0.06, 0.16], [0.085, 0.38], [0.055, 0.58], [0.085, 0.64], [0.08, 0.64]] } } },
    { color: WOOD, rough: 0.45, flat: true, sculpt: { base: { type: 'loft', axis: 'x', steps: 4, seg: 24, sections: [
      { at: -1.3, w: 1.46, h: 0.18, y: 0.72, n: 8 }, { at: 1.3, w: 1.46, h: 0.18, y: 0.72, n: 8 }] } } },
    { color: '#9a0f1e', rough: 1, flat: true, pos: [0, 0.79, 0], sculpt: { base: { type: 'box', size: [2.36, 0.02, 1.22], seg: [1, 1, 1] } } },
    { color: WOOD, rough: 0.4, flat: true, copies: [[0, 0.79, -0.67], [0, 0.79, 0.67]], sculpt: { base: { type: 'box', size: [2.6, 0.07, 0.14], seg: [1, 1, 1] } } },
    { color: WOOD, rough: 0.4, flat: true, copies: [[-1.24, 0.79, 0], [1.24, 0.79, 0]], sculpt: { base: { type: 'box', size: [0.14, 0.07, 1.48], seg: [1, 1, 1] } } },
    { color: '#08080a', rough: 0.9, copies: [[-1.17, 0.795, -0.6], [0, 0.795, -0.62], [1.17, 0.795, -0.6], [-1.17, 0.795, 0.6], [0, 0.795, 0.62], [1.17, 0.795, 0.6]],
      sculpt: { base: { type: 'cylinder', r0: 0.055, r1: 0.055, h: 0.07, seg: [12, 1] } } },
    { color: '#f6f3ea', rough: 0.2, copies: [[-0.6, 0.838, 0.1]], sculpt: { base: { type: 'sphere', r: 0.028, seg: [10, 7] } } },
    { color: '#e8b51c', rough: 0.2, copies: [[0.55, 0.838, 0], [0.6, 0.838, 0.06], [0.65, 0.838, 0.12]], sculpt: { base: { type: 'sphere', r: 0.028, seg: [10, 7] } } },
    { color: '#c8151d', rough: 0.2, copies: [[0.6, 0.838, -0.06], [0.65, 0.838, 0], [0.65, 0.838, -0.12]], sculpt: { base: { type: 'sphere', r: 0.028, seg: [10, 7] } } },
    { color: '#1c1c22', rough: 0.2, copies: [[0.7, 0.838, 0.06], [0.7, 0.838, -0.06]], sculpt: { base: { type: 'sphere', r: 0.028, seg: [10, 7] } } },
    { color: '#c9a27a', rough: 0.5, flat: true, sculpt: { base: { type: 'tube', path: [[-1.0, 0.84, 0.3], [0.3, 0.84, 0.48]], radius: [[0, 0.006], [1, 0.013]], seg: [6, 2] } } },
  ],
};

export const STUDIO_SCULPTS = {
  officeChair, sofaRed: sofa(), sofaBeige: sofa({ color: '#d6c1a3' }), armchairRed: sofa({ seats: 1 }), loveseatRed: sofa({ seats: 2 }), speakerTall: speaker({ w: 0.52, h: 1.05, d: 0.48, wr: 0.19 }),
  monitor: speaker({ w: 0.24, h: 0.36, d: 0.28, wr: 0.085 }), monitorStand: speaker({ w: 0.3, h: 0.46, d: 0.34, wr: 0.11, stand: 1.0 }),
  micStand, headphones, musicStand,
  coffeeTable, sideTable, rugRed: rug(3.2, 2.4, '#3d0d18', '#ff2f6a'), rugDark: rug(3.6, 2.6, '#29232c', '#7a1630'), rugLong: rug(3.4, 1.6, '#2b2430', '#5a1a2c'),
  plantBig, plantTall, barStool, diningChair: diningChair(), pendant: pendant(1.75), guitarRed: guitar('#c8151d'), guitarWhite: guitar('#eeeae2'),
  guitarBlack: guitar('#141317'), guitarStand, poolTable,
};
