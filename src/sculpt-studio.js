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

// Red velvet three-seat sofa (2.2 x 0.85 x 0.9 m) with soft seat and back cushions and rounded arms.
const sofaRed = (color = VELVET) => ({
  parts: [
    { color: '#2a1a14', rough: 0.6, flat: true, copies: [[-1.0, 0, -0.34], [1.0, 0, -0.34], [-1.0, 0, 0.34], [1.0, 0, 0.34]],
      sculpt: { base: { type: 'cylinder', r0: 0.025, r1: 0.03, h: 0.08, seg: [6, 1] } } },
    { color, rough: 0.95, flat: true, sculpt: { base: { type: 'loft', axis: 'x', steps: 8, seg: 16, sections: [
      { at: -1.0, w: 0.86, h: 0.24, y: 0.2, n: 6 }, { at: 1.0, w: 0.86, h: 0.24, y: 0.2, n: 6 }] } } },
    { color, rough: 0.95, flat: true, sculpt: { base: { type: 'loft', axis: 'x', steps: 8, seg: 16, sections: [
      { at: -1.0, w: 0.2, h: 0.6, y: 0.5, x: 0.33, n: 5 }, { at: 1.0, w: 0.2, h: 0.6, y: 0.5, x: 0.33, n: 5 }] } } },
    // Seat cushions.
    { color, rough: 0.95, flat: true, copies: [[-0.64, 0, 0], [0, 0, 0], [0.64, 0, 0]], sculpt: {
      base: { type: 'loft', axis: 'x', steps: 8, seg: 16, sections: [
        { at: -0.31, w: 0.6, h: 0.12, y: 0.4, x: -0.06, n: 4 }, { at: -0.27, w: 0.66, h: 0.17, y: 0.4, x: -0.06, n: 4 },
        { at: 0.27, w: 0.66, h: 0.17, y: 0.4, x: -0.06, n: 4 }, { at: 0.31, w: 0.6, h: 0.12, y: 0.4, x: -0.06, n: 4 }] },
      ops: [{ op: 'brush', mode: 'inflate', at: [0, 0.5, -0.06], radius: 0.3, strength: 0.012 }] } },
    // Back cushions against the backrest.
    { color, rough: 0.95, flat: true, copies: [[-0.64, 0, 0], [0, 0, 0], [0.64, 0, 0]], sculpt: {
      base: { type: 'loft', axis: 'x', steps: 8, seg: 16, sections: [
        { at: -0.31, w: 0.13, h: 0.36, y: 0.66, x: 0.16, n: 4 }, { at: -0.27, w: 0.19, h: 0.42, y: 0.66, x: 0.16, n: 4 },
        { at: 0.27, w: 0.19, h: 0.42, y: 0.66, x: 0.16, n: 4 }, { at: 0.31, w: 0.13, h: 0.36, y: 0.66, x: 0.16, n: 4 }] },
      ops: [{ op: 'brush', mode: 'inflate', at: [0, 0.66, 0.06], radius: 0.25, strength: 0.012 }] } },
    // Rounded arms.
    { color, rough: 0.95, flat: true, copies: [[1.05, 0, 0]], mirror: 'x', sculpt: {
      base: { type: 'loft', axis: 'z', steps: 10, seg: 16, sections: [
        { at: -0.43, w: 0.16, h: 0.5, y: 0.31, n: 4, nt: 2.4 }, { at: -0.38, w: 0.2, h: 0.56, y: 0.32, n: 5, nt: 2.4 },
        { at: 0.38, w: 0.2, h: 0.58, y: 0.33, n: 5, nt: 2.4 }, { at: 0.43, w: 0.16, h: 0.52, y: 0.32, n: 4, nt: 2.4 }] } } },
  ],
});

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

export const STUDIO_SCULPTS = {
  officeChair, sofaRed: sofaRed(), speakerTall: speaker({ w: 0.52, h: 1.05, d: 0.48, wr: 0.19 }),
  monitor: speaker({ w: 0.24, h: 0.36, d: 0.28, wr: 0.085 }), monitorStand: speaker({ w: 0.3, h: 0.46, d: 0.34, wr: 0.11, stand: 1.0 }),
  micStand, headphones, musicStand,
};
