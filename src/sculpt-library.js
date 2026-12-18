// Sculpt library: realistic models sculpted from recipes (see sculpt.js). Real sizes in metres, +Y up,
// vehicles face -Z. Look at any of them with: node tools/sculpt-view.cjs <name>
import { STUDIO_SCULPTS } from './sculpt-studio.js';
import { camaro } from './sculpt-camaro.js';

const RED = '#c8151d', BLACK = '#15161a', GLASS = '#1a2232', CHROME = '#b9bec7';
const circle = (r, n = 24, y = 0) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, y, Math.sin(i / n * Math.PI * 2) * r]);

// Red American muscle coupe, 4.78 x 1.90 x 1.35 m: long bonnet, short deck, wide hips, low greenhouse.
const coupe = {
  parts: [
    { color: RED, rough: 0.28, metal: 0.35, sculpt: {
      base: { type: 'loft', axis: 'z', steps: 48, seg: 40, sections: [
        { at: -2.39, w: 1.66, h: 0.42, y: 0.5, n: 4, tw: 0.9 },
        { at: -2.28, w: 1.84, h: 0.6, y: 0.5, n: 5, tw: 0.92 },
        { at: -1.9, w: 1.89, h: 0.68, y: 0.52, n: 6, tw: 0.9 },
        { at: -1.4, w: 1.9, h: 0.72, y: 0.54, n: 6, tw: 0.88 },
        { at: -0.9, w: 1.9, h: 0.76, y: 0.55, n: 6, tw: 0.86 },
        { at: 0.2, w: 1.88, h: 0.76, y: 0.56, n: 6, tw: 0.84 },
        { at: 1.4, w: 1.9, h: 0.78, y: 0.57, n: 6, tw: 0.85 },
        { at: 2.0, w: 1.87, h: 0.76, y: 0.59, n: 6, tw: 0.88 },
        { at: 2.3, w: 1.8, h: 0.64, y: 0.6, n: 5, tw: 0.9 },
        { at: 2.39, w: 1.66, h: 0.5, y: 0.6, n: 4, tw: 0.9 },
      ] },
      ops: [
        { op: 'clamp', axis: 'y', min: 0.2 },
        // Wheel arches: push the flanks in around each wheel, then a dark wheel well.
        ...[-1.4, 1.4].map(z => ({ op: 'brush', mode: 'draw', at: [0.95, 0.36, z], dir: [-1, 0, 0], radius: 0.5, strength: 0.12, mirror: 'x', falloff: 'flat' })),
        ...[-1.4, 1.4].map(z => ({ op: 'paint', at: [0.9, 0.36, z], radius: 0.43, color: '#0c0c0e', mirror: 'x' })),
        // Power bulge on the bonnet, shoulder line along the flanks, rear haunches.
        { op: 'brush', mode: 'inflate', at: [0, 0.92, -1.3], radius: 0.45, strength: 0.03 },
        { op: 'stroke', mode: 'crease', path: [[0.93, 0.78, -2.1], [0.94, 0.8, 0], [0.94, 0.82, 2.1]], radius: 0.08, strength: 0.01, mirror: 'x' },
        { op: 'brush', mode: 'inflate', at: [0.9, 0.7, 1.35], radius: 0.6, strength: 0.025, mirror: 'x' },
        { op: 'smooth', iterations: 1, factor: 0.35 },
        // Black lower bumpers and sills, black bonnet vent.
        { op: 'paint', below: 0.27, color: BLACK },
        { op: 'paint', box: [-0.35, 0.35, 0.85, 1.2, -1.85, -1.2], color: BLACK },
        // Wide black grille between the headlights.
        { op: 'paint', box: [-0.55, 0.55, 0.36, 0.56, -2.5, -2.2], color: BLACK },
      ],
    } },
    // Greenhouse: dark glass with a body-colour roof (windscreen base well behind the front axle).
    { name: 'glass', color: GLASS, rough: 0.12, metal: 0.4, sculpt: {
      base: { type: 'loft', axis: 'z', steps: 64, seg: 64, sections: [
        { at: -0.62, w: 1.6, h: 0.1, y: 0.92, n: 4 },
        { at: 0.0, w: 1.42, h: 0.84, y: 0.93, n: 4, tw: 0.8 },
        { at: 0.7, w: 1.42, h: 0.86, y: 0.93, n: 4, tw: 0.8 },
        { at: 1.15, w: 1.46, h: 0.5, y: 0.94, n: 4, tw: 0.84 },
        { at: 1.55, w: 1.56, h: 0.1, y: 0.95, n: 4 },
      ] },
      ops: [{ op: 'clamp', axis: 'y', min: 0.9 }, { op: 'paint', box: [-0.66, 0.66, 1.27, 1.5, 0.02, 0.86], color: RED }],
    } },
    // Wheels: tyres (lathe around the axle) and dark multi-spoke rims.
    { color: BLACK, rough: 0.9, rot: [0, 0, 90], copies: [[0.83, 0.36, -1.4], [-0.83, 0.36, -1.4], [0.83, 0.36, 1.4], [-0.83, 0.36, 1.4]],
      sculpt: { base: { type: 'lathe', seg: 32, profile: [[0.23, -0.135], [0.32, -0.145], [0.355, -0.11], [0.362, 0], [0.355, 0.11], [0.32, 0.145], [0.23, 0.135]] } } },
    { color: '#2b2d33', rough: 0.35, metal: 0.7, rot: [0, 0, 90], copies: [[0.84, 0.36, -1.4], [-0.84, 0.36, -1.4], [0.84, 0.36, 1.4], [-0.84, 0.36, 1.4]],
      sculpt: { base: { type: 'lathe', seg: 10, profile: [[0, 0.12], [0.06, 0.1], [0.235, 0.13], [0.235, -0.1], [0, -0.1]] } } },
    // Headlights, tail lights, side mirrors.
    { glow: true, color: '#fff4dc', copies: [[0.58, 0.6, -2.33]], mirror: 'x',
      sculpt: { base: { type: 'sphere', radii: [0.22, 0.055, 0.08], seg: [16, 8] } } },
    { glow: true, color: '#ff1a2a', copies: [[0.6, 0.74, 2.37]], mirror: 'x',
      sculpt: { base: { type: 'sphere', radii: [0.24, 0.05, 0.04], seg: [16, 8] } } },
    { color: RED, rough: 0.3, metal: 0.35, copies: [[0.88, 1.0, -0.3]], mirror: 'x',
      sculpt: { base: { type: 'sphere', radii: [0.11, 0.07, 0.09], seg: [12, 8] }, ops: [{ op: 'brush', mode: 'grab', at: [0.11, 0, 0], radius: 0.08, dir: [0.04, 0, 0.03] }] } },
    // Interior: red bucket seats, rear bench, black dashboard, steering wheel on the left (-X).
    { color: '#b3121c', rough: 0.6, copies: [[0.4, 0.32, 0.55]], mirror: 'x', sculpt: { base: { type: 'loft', axis: 'z', steps: 10, seg: 20, sections: [
      { at: -0.28, w: 0.5, h: 0.14, y: 0.08, n: 4 }, { at: 0.2, w: 0.52, h: 0.2, y: 0.1, n: 4 }] } } },
    { color: '#b3121c', rough: 0.6, copies: [[0.4, 0.4, 0.8]], mirror: 'x', rot: [-14, 0, 0], sculpt: { base: { type: 'loft', axis: 'y', steps: 12, seg: 20, sections: [
      { at: 0, w: 0.5, h: 0.14, y: 0, n: 4 }, { at: 0.45, w: 0.52, h: 0.16, y: 0, n: 4 }, { at: 0.62, w: 0.34, h: 0.14, y: 0, n: 3 }, { at: 0.78, w: 0.28, h: 0.12, y: 0, n: 3 }] } } },
    { color: '#b3121c', rough: 0.6, pos: [0, 0.32, 1.35], sculpt: { base: { type: 'loft', axis: 'x', steps: 10, seg: 16, sections: [
      { at: -0.62, w: 0.5, h: 0.45, y: 0.22, n: 4 }, { at: 0.62, w: 0.5, h: 0.45, y: 0.22, n: 4 }] } } },
    { color: BLACK, rough: 0.7, pos: [0, 0, -0.4], sculpt: { base: { type: 'loft', axis: 'x', steps: 8, seg: 16, sections: [
      { at: -0.78, w: 0.4, h: 0.32, y: 0.78, n: 4 }, { at: 0.78, w: 0.4, h: 0.32, y: 0.78, n: 4 }] } } },
    { color: BLACK, rough: 0.5, pos: [-0.4, 0.9, -0.1], rot: [-62, 0, 0], sculpt: { base: { type: 'tube', path: circle(0.18, 24), r: 0.022, seg: [8, 48], caps: false } } },
  ],
};


// Royal palm (about 12 m): pale grey trunk, slightly swollen at the base and mid-height, with growth rings,
// a smooth green crownshaft, and a crown of long arching fronds made of drooping leaflets.
const palmTrunk = {
  base: { type: 'tube', path: [[0, 0, 0], [0.05, 3, 0.02], [0.12, 6.5, 0.03], [0.15, 9.5, 0.02], [0.16, 10.6, 0]], seg: [12, 60],
    radius: [[0, 0.42], [0.05, 0.31], [0.45, 0.3], [0.8, 0.24], [0.88, 0.24], [0.9, 0.27], [1, 0.21]] },
  ops: [
    { op: 'noise', amp: 0.025, freq: 1.4, seed: 3 },
    ...Array.from({ length: 22 }, (_, i) => ({ op: 'brush', mode: 'draw', at: [0.1 * (i / 22), 0.6 + i * 0.4, 0], radius: 0.36, strength: -0.006, falloff: 'sharp' })),
    { op: 'paint', above: 9.1, color: '#6f9a4a' },
  ],
};
const palmFrond = {
  base: { type: 'ribbon', up: [0, 1, 0], fold: 0.5, cols: 6, steps: 36,
    path: [[0, 0, 0], [0, 0.55, 1.0], [0, 0.65, 2.0], [0, 0.25, 3.0], [0, -0.6, 3.8]],
    width: [[0, 0.08], [0.12, 0.9], [0.55, 1.05], [0.9, 0.5], [1, 0.05]],
    serrate: { count: 26, depth: 0.55 } },
  ops: [{ op: 'twist', axis: 'z', from: 0.5, to: 3.8, deg: 25 }],
};
// Crown: 14 fronds in three tiers (yaw, pitch): young ones rising, mature ones level, old ones hanging.
export const PALM_CROWN = [
  ...[0, 72, 144, 216, 288].map(a => [a + 10, -38]),
  ...[0, 60, 120, 180, 240, 300].map(a => [a + 40, -5]),
  ...[0, 120, 240].map(a => [a + 75, 35]),
];
const palm = {
  parts: [
    { color: '#a39a8c', rough: 0.95, sculpt: { ...palmTrunk, color: '#a39a8c' } },
    { color: '#3e8a46', rough: 0.8, flat: true, sculpt: palmFrond,
      copies: PALM_CROWN.map(([ry, rx]) => [0.16, 10.55, 0, ry, rx]) },
  ],
};

export const SCULPTS = { coupe, camaro, palm, ...STUDIO_SCULPTS };
export const RECIPES = { palmTrunk, palmFrond };
