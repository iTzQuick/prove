// Writes projects/lova.blocking.json: Lova City at real scale (lova-map.js), environment only (no people, no
// vehicles, no sign), with one empty location shot for each place of the L.O.V.A. video gallery: the boulevard at
// sunset, the aerial view, Neon Street at night, the recording studio, the rooftop terrace, the pink bedroom, the
// boulevard from the sidewalk, the studio lobby.
// Run: node tools/make-lova.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LOVA_CENTER, BLVD, NEON_Z, STUDIO, RESID, BEDROOM, VILLA } from '../src/lova-map.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const id = () => 'l' + (++n).toString(36).padStart(4, '0');
const r2 = (v) => v.map(x => +(+x).toFixed(2));

const kit = [
  ['lova_sky', 'Cielo al tramonto', '#f27aa6', false],
  ['lova_sky_night', 'Cielo di notte (stelle)', '#3a2470', true],
  ['lova_ground', 'Terreno città', '#bba6a4'],
  ['lova_boulevard', 'Ocean Boulevard e strade', '#3a3744'],
  ['lova_palms', 'Palme', '#3f8a4a'],
  ['lova_lights', 'Lampioni', '#33363f'],
  ['lova_shops', 'Negozi bassi del boulevard', '#c97a5a'],
  ['lova_neon_street', 'Neon Street', '#a54bff'],
  ['lova_monorail', 'Monorotaia sopraelevata', '#d9d2cc'],
  ['lova_towers', 'Torri bianche e grattacieli', '#f1ece6'],
  ['lova_downtown', 'Downtown (skyline in fondo)', '#9ab7d8'],
  ['lova_studio_tower', 'Torre LOVA Studio', '#2d4570'],
  ['lova_studio', 'Studio di registrazione', '#ff2a3c'],
  ['lova_rooftop', 'Terrazza sul tetto', '#5b4f4a'],
  ['lova_residence', 'Residenza bianca', '#f1ece6'],
  ['lova_bedroom', 'Camera rosa', '#e9b3c6'],
  ['lova_villa', 'Villa con piscina', '#36e0ff'],
];
const objects = kit.map(([kind, name, color, hidden = false]) => ({
  id: id(), kind, name, tag: '', role: 'set', color, desc: '', hidden,
  base: { p: [LOVA_CENTER[kind][0], 0, LOVA_CENTER[kind][1]], r: [0, 0, 0], s: [1, 1, 1], pose: null },
}));

// ---- light presets (azimuth relative to the camera: 0 = from the camera, 180 = backlight)
const SUNSET = { az: 180, el: 4, intensity: 2.6, color: '#ffae6e', fill: 0.55, soft: 0.35 };
const NIGHT = { az: 150, el: 30, intensity: 1.0, color: '#9a86ff', fill: 0.75, soft: 0.6 };
const NIGHT_SKY = { showKinds: ['lova_sky_night'], hideKinds: ['lova_sky'] };
const panel = (genre, light = 'Custom') => ({ genre, era: '2020s', tempo: 'Single shot', body: '35mm Film', lens: 'Clean Sharp', aperture: 'f/4 Moderate', light, palette: 'sunset pink, orange, neon magenta and cyan' });

const STYLE = 'stylised low-poly 3D animated film, synthwave neon palette';
const LOC = {
  blvd: { tag: '@loc_lova_boulevard_sunset_v1', time: 'sunset, sun low at the end of the boulevard',
    desc: 'Low-poly four-lane palm boulevard at sunset: double yellow centre line, two- and three-storey brick and stucco shops with pink and cyan neon strips, an elevated monorail bridge crossing the road, white round towers ringed with balconies and glass high-rises, the sun setting at the end of the road' },
  aerial: { tag: '@loc_lova_city_aerial_v1', time: 'sunset',
    desc: 'Low-poly neon city seen from 120 m at sunset: a straight palm boulevard running to a downtown cluster of white round towers and glass high-rises, an elevated monorail crossing it, low-rise shops along the road, pink and orange sky' },
  neon: { tag: '@loc_lova_neon_street_night_v1', time: 'night, wet asphalt',
    desc: 'Low-poly neon street at night under an elevated monorail viaduct: wet dark asphalt reflecting magenta, cyan and purple neon, dark shop fronts outlined in neon, floating wireframe hologram signs, palm trees, steam from a vent, the glowing tower of the studio' },
  studio: { tag: '@loc_lova_studio_night_v1', time: 'night',
    desc: 'Low-poly penthouse recording studio control room at night: black mixing desk on slanted legs with a sloped console of faders and knobs, a screen glowing cyan, a laptop, a MIDI keyboard and an outboard rack, a black leather office chair, red-ringed studio speakers, a wide window onto a skyline of lit towers, a lowered ceiling tray with red and magenta neon coves and downlights, red LED strips at the floor, two red velvet sofas, dark acoustic panels, a glass wall onto a foam-lined vocal booth' },
  roof: { tag: '@loc_lova_rooftop_night_v1', time: 'night',
    desc: 'Low-poly rooftop terrace of a glass tower at night: dark deck, frameless glass railing, potted palms, two white loungers, warm deck lights, a red-lit elevator door; beyond the railing a skyline of white round towers and glass high-rises under a purple starry sky' },
  bedroom: { tag: '@loc_lova_pink_bedroom_sunset_v1', time: 'sunset, warm light through the window',
    desc: 'Low-poly pink bedroom on the sixth floor: pink walls, queen bed with pink bedding and white pillows, a pink neon wave sign above the headboard, two bedside lamps, round white rug, monstera plant, floor-to-ceiling window onto white towers and palm trees at sunset' },
  walk: { tag: '@loc_lova_boulevard_sunset_v1', time: 'sunset, sun low at the end of the boulevard',
    desc: 'Low-poly palm boulevard at sunset seen from the sidewalk: row of tall palms and street lamps, brick and stucco shop fronts with neon strips and awnings, a crosswalk and traffic lights, white round towers beyond' },
  booth: { tag: '@loc_lova_vocal_booth_night_v1', time: 'night',
    desc: 'Low-poly vocal booth at night: walls lined with black pyramid acoustic foam, a silver large-diaphragm condenser microphone in a shock mount with a round pop filter on a boom stand, a perforated music stand, closed-back headphones on a wall hook, a red neon strip near the ceiling, a big glass window onto the red-lit control room' },
  lounge: { tag: '@loc_lova_studio_lounge_night_v1', time: 'night',
    desc: 'Low-poly penthouse lounge of a recording studio at night: a pool table with red felt under two black dome pendants, a beige sofa and red velvet armchairs around a round black coffee table on a dark rug, a bar with red velvet stools and a red-lit bottle shelf, gold records framed on a black wall, magenta neon coves, floor-to-ceiling windows onto glass high-rises under a purple starry sky' },
  living: { tag: '@loc_lova_penthouse_living_night_v1', time: 'night',
    desc: 'Low-poly penthouse living area at night: a red velvet sofa and armchairs facing a big wall TV, electric guitars on stands by the window, a long dark dining table with red velvet chairs under black dome pendants, an open kitchen with a white island and red bar stools, a glowing red splashback, red and magenta neon coves, floor-to-ceiling windows onto the night skyline' },
  villa: { tag: '@loc_lova_villa_pool_night_v1', time: 'night',
    desc: 'Low-poly villa garden at night: a long rectangular pool glowing cyan with underwater lights, white loungers with neon-coloured towels, a stone deck, an outdoor bar with glowing bottles, a DJ table between tall speakers, a fire pit with sofas, warm string lights sagging between poles, palm trees along a white garden wall, a modern two-storey white house with a cantilevered upper floor, a pink neon line and a glass front glowing warm' },
  lobby: { tag: '@loc_lova_studio_lobby_night_v1', time: 'night',
    desc: 'Low-poly glass tower lobby on a neon street at night: dark base, canopy with a pink light bar, a doorway glowing deep red, a single round red call button beside it' },
};

function shot(num, o) {
  return {
    id: `SC01_SH${String(num).padStart(2, '0')}`, duration: o.dur || 8, aspect: '16:9', resolution: '1080p', model: 'cs4', rig: o.rig, easing: 'smooth',
    panel: panel(o.genre || 'General'), light: { ...o.light },
    camBase: { p: r2(o.cam[0].p), target: r2(o.cam[0].target), focal: o.focal },
    camKeys: o.cam.length > 1 ? o.cam.map(c => ({ t: c.t, p: r2(c.p), target: r2(c.target), focal: c.focal || o.focal })) : [],
    tracks: {}, beats: [], purpose: o.purpose,
    audio: o.audio || '', locks: 'no people; no vehicles; no text or logos; keep the low-poly look', loc: { ...o.loc }, onlyPieces: o.pieces,
    musicVideo: false, useBlockingVideo: true, useStartFrame: true, move: o.move || 'static',
    ...(o.night ? NIGHT_SKY : {}),
  };
}

const shots = [];
const ys = STUDIO.floorY, zw = STUDIO.z0 + 0.6, hr = STUDIO.h;
const yb = RESID.floor * RESID.storey + 0.35, bz = (BEDROOM.z0 + BEDROOM.z1) / 2 + 0.3;
const dx = (STUDIO.x0 + STUDIO.x1) / 2;
// 1 — Ocean Boulevard at sunset, down the middle of the road toward the sun.
shots.push(shot(1, {
  rig: 'dolly', move: 'push', focal: 32, light: SUNSET, loc: LOC.blvd, genre: 'Epic',
  pieces: ['lova_boulevard', 'lova_shops', 'lova_monorail', 'lova_towers', 'lova_downtown', 'lova_palms'],
  cam: [{ t: 0, p: [2.6, 1.3, 112], target: [0, 10, -300] }, { t: 8, p: [2.6, 1.3, 92], target: [0, 10, -300] }],
  purpose: 'Empty palm boulevard at sunset, slow push down the middle lanes toward the setting sun, under the monorail bridge, between the neon shop fronts and the white towers',
  audio: 'Warm wind in the palms, distant monorail hum.',
}));
// 2 — Aerial: the whole city at sunset.
shots.push(shot(2, {
  rig: 'drone', move: 'push', focal: 28, light: { ...SUNSET, az: 165, el: 6 }, loc: LOC.aerial, genre: 'Epic',
  pieces: ['lova_boulevard', 'lova_shops', 'lova_monorail', 'lova_towers', 'lova_downtown', 'lova_studio_tower', 'lova_residence', 'lova_neon_street'],
  cam: [{ t: 0, p: [70, 120, 300], target: [0, 0, -260] }, { t: 8, p: [55, 105, 210], target: [0, 0, -300] }],
  purpose: 'Aerial establishing shot of the whole low-poly neon city at sunset: the palm boulevard runs straight to the downtown towers and the sun, the monorail crosses it',
  audio: 'Wind at altitude, soft city hum below.',
}));
// 3 — Neon Street at night, under the monorail.
shots.push(shot(3, {
  night: true, rig: 'steadicam', move: 'push', focal: 28, light: NIGHT, loc: LOC.neon,
  pieces: ['lova_neon_street', 'lova_monorail', 'lova_studio_tower', 'lova_palms'],
  cam: [{ t: 0, p: [104, 1.5, NEON_Z - 0.4], target: [70, 3.2, NEON_Z] }, { t: 8, p: [96, 1.5, NEON_Z - 0.4], target: [60, 3.2, NEON_Z] }],
  purpose: 'Empty wet neon street at night under the monorail viaduct, slow walk forward between the neon-outlined shop fronts and hologram signs',
  audio: 'Neon buzz, dripping water, a monorail passing overhead.',
}));
// 4 — Recording studio: the control room, console, skyline window on the left, glass onto the booth on the right.
const STUDIO_LIGHT = { ...NIGHT, az: 200, el: 40, intensity: 0.5, color: '#ff6a7e', fill: 0.3 };
shots.push(shot(4, {
  night: true, rig: 'slider', move: 'right', focal: 24, light: STUDIO_LIGHT, loc: LOC.studio,
  pieces: ['lova_studio', 'lova_downtown', 'lova_towers'],
  cam: [{ t: 0, p: [42.4, ys + 1.6, -51.2], target: [47.2, ys + 1.0, -58.6] }, { t: 8, p: [43.4, ys + 1.6, -51.2], target: [47.8, ys + 1.0, -58.6] }],
  purpose: 'Empty penthouse recording studio at night: the mixing console and the black leather chair, the skyline window, red and magenta neon coves, the glass wall onto the foam-lined vocal booth',
  audio: 'Room tone, faint hum of the equipment.',
}));
// 5 — Rooftop terrace over the skyline.
shots.push(shot(5, {
  night: true, rig: 'crane', move: 'orbit', focal: 28, light: NIGHT, loc: LOC.roof, pieces: ['lova_rooftop', 'lova_towers', 'lova_downtown'],
  cam: [{ t: 0, p: [62, hr + 1.9, STUDIO.z0 + 6], target: [50, hr + 1.2, STUDIO.z0 - 40] }, { t: 8, p: [58, hr + 2.2, STUDIO.z0 + 6.5], target: [50, hr + 1.2, STUDIO.z0 - 40] }],
  purpose: 'Empty rooftop terrace at night, the glass railing and the skyline of white round towers and glass high-rises under a starry purple sky',
  audio: 'High wind, distant traffic.',
}));
// 6 — Pink bedroom.
shots.push(shot(6, {
  rig: 'tripod', focal: 24, light: { az: 250, el: 8, intensity: 2.0, color: '#ffb48a', fill: 0.7, soft: 0.5 }, loc: LOC.bedroom,
  pieces: ['lova_bedroom', 'lova_towers'],
  cam: [{ t: 0, p: [BEDROOM.x1 - 0.45, yb + 1.45, BEDROOM.z1 - 0.45], target: [BEDROOM.x0 + 0.8, yb + 0.9, bz - 0.6] }],
  purpose: 'Empty pink bedroom at sunset: the bed with the pink neon wave above the headboard, the floor-to-ceiling window onto the towers',
  audio: 'Quiet room tone, distant city.',
}));
// 7 — The boulevard from the sidewalk, palms and shop fronts.
shots.push(shot(7, {
  rig: 'gimbal', move: 'left', focal: 28, light: { ...SUNSET, az: 120, el: 6 }, loc: LOC.walk, pieces: ['lova_boulevard', 'lova_shops', 'lova_palms', 'lova_lights', 'lova_towers'],
  cam: [{ t: 0, p: [-11.5, 1.6, 60], target: [6, 3.5, 20] }, { t: 8, p: [-11.5, 1.6, 52], target: [6, 3.5, 12] }],
  purpose: 'Empty boulevard at sunset seen from the sidewalk, tracking past the palms and the neon shop fronts toward the crosswalk and the traffic lights',
  audio: 'Palm fronds rustling, a traffic light ticking.',
}));
// 8 — Studio lobby on Neon Street.
shots.push(shot(8, {
  night: true, rig: 'steadicam', move: 'push', focal: 28, light: { ...NIGHT, az: 180, el: 10, color: '#ff3048' }, loc: LOC.lobby, pieces: ['lova_studio_tower', 'lova_neon_street'],
  cam: [{ t: 0, p: [dx, 1.6, STUDIO.z1 + 9], target: [dx, 1.5, STUDIO.z1] }, { t: 8, p: [dx, 1.6, STUDIO.z1 + 5], target: [dx, 1.5, STUDIO.z1] }],
  purpose: 'Slow push toward the doorway glowing deep red at the base of the studio tower, on the empty neon street at night',
  audio: 'Neon buzz, an elevator chime.',
}));

// 9 — Vocal booth: the condenser microphone, the pop filter, through the glass the control room.
shots.push(shot(9, {
  night: true, rig: 'tripod', focal: 24, light: STUDIO_LIGHT, loc: LOC.booth, pieces: ['lova_studio', 'lova_downtown'],
  cam: [{ t: 0, p: [53.5, ys + 1.6, -55.9], target: [49.6, ys + 1.3, -59.2] }],
  purpose: 'Empty vocal booth lined with black pyramid foam: the condenser microphone with its pop filter, a music stand, headphones on the wall, and through the glass the control room glowing red',
  audio: 'Dead quiet booth, muffled room tone.',
}));

// 10 — Studio lounge: pool table, bar, sofas toward the window.
shots.push(shot(10, {
  night: true, rig: 'tripod', focal: 18, light: STUDIO_LIGHT, loc: LOC.lounge, pieces: ['lova_studio', 'lova_downtown'],
  cam: [{ t: 0, p: [56.0, ys + 1.4, -50.4], target: [66, ys + 0.6, -58.5] }],
  purpose: 'Empty studio lounge: the pool table under the pendants, the bar with its red-lit bottle shelf, the sofa and armchairs facing the skyline window',
  audio: 'Low music through the wall, ice in a glass.',
}));
// 11 — Living area behind the studio: TV corner, dining table, open kitchen.
shots.push(shot(11, {
  night: true, rig: 'tripod', focal: 18, light: STUDIO_LIGHT, loc: LOC.living, pieces: ['lova_studio', 'lova_downtown'],
  cam: [{ t: 0, p: [55.5, ys + 1.8, -48.5], target: [62, ys + 0.6, -40] }],
  purpose: 'Empty penthouse living area: the dining table under the pendants, the kitchen island and the glowing splashback, the red sofa corner',
  audio: 'Fridge hum, distant city.',
}));

// 12 — Villa with pool at night (UNDRESSED party).
const [vpx0, vpx1, vpz0, vpz1] = VILLA.pool;
shots.push(shot(12, {
  night: true, rig: 'crane', move: 'push', focal: 24, light: { ...NIGHT, az: 200, el: 25 }, loc: LOC.villa, pieces: ['lova_villa', 'lova_palms', 'lova_towers'],
  cam: [{ t: 0, p: [vpx0 - 3, 3.2, vpz0 - 8], target: [(vpx0 + vpx1) / 2 + 2, 1.2, VILLA.house[2]] }, { t: 8, p: [vpx0 - 1, 2.4, vpz0 - 5], target: [(vpx0 + vpx1) / 2 + 2, 1.2, VILLA.house[2]] }],
  purpose: 'Empty villa garden at night: the glowing pool, the loungers, the string lights, the bar and the DJ table, the white house glowing warm at the back',
  audio: 'Pool filter hum, crickets, distant city.',
}));
const project = {
  version: 1,
  meta: {
    project: 'Lova City', scene: 'SC01', look: STYLE,
    styleLock: 'Look: strongly faceted low-poly 3D world with flat-shaded polygons and crisp edges; Miami-style neon city: palm boulevards, brick and stucco low-rise shops with neon strips, white round towers ringed with balconies, glass high-rises, an elevated monorail; saturated sunset palette of pink, orange and lilac, at night deep purple with magenta and cyan neon; soft real light and shadows, no outlines.',
    locationTag: LOC.blvd.tag, locationDesc: LOC.blvd.desc, timeOfDay: 'sunset',
  },
  objects, shots, current: 0,
};
fs.mkdirSync(path.join(ROOT, 'projects'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'projects', 'lova.blocking.json'), JSON.stringify(project, null, 2));
console.log('projects/lova.blocking.json:', objects.length, 'pezzi,', shots.length, 'shot');
