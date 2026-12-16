// Writes projects/lova.blocking.json: Lova City at real scale (lova-map.js) with one shot for each place of the
// L.O.V.A. video gallery: the boulevard at sunset, the aerial view, Neon Street at night, the recording studio,
// the rooftop terrace, the pink bedroom, the car (front view), the lobby elevator.
// Who is not in a shot waits far below the ground (PARK), so every shot shows only its own cast.
// Run: node tools/make-lova.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LOVA_CENTER, BLVD, NEON_Z, STUDIO, RESID, BEDROOM } from '../src/lova-map.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const id = () => 'l' + (++n).toString(36).padStart(4, '0');
const r2 = (v) => v.map(x => +(+x).toFixed(2));
const PARK = [0, -600, 0];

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
  ['lova_sign', 'Insegna L.O.V.A.', '#ff3fa4'],
  ['lova_towers', 'Torri bianche e grattacieli', '#f1ece6'],
  ['lova_downtown', 'Downtown (skyline in fondo)', '#9ab7d8'],
  ['lova_studio_tower', 'Torre LOVA Studio', '#2d4570'],
  ['lova_studio', 'Studio di registrazione', '#ff2a3c'],
  ['lova_rooftop', 'Terrazza sul tetto', '#5b4f4a'],
  ['lova_residence', 'Residenza bianca', '#f1ece6'],
  ['lova_bedroom', 'Camera rosa', '#e9b3c6'],
];
const objects = kit.map(([kind, name, color, hidden = false]) => ({
  id: id(), kind, name, tag: '', role: 'set', color, desc: '', hidden,
  base: { p: [LOVA_CENTER[kind][0], 0, LOVA_CENTER[kind][1]], r: [0, 0, 0], s: [1, 1, 1], pose: null },
}));

// ---- poses (joint convention of src/mannequin.js)
const P = {
  stand: { j: { shoulder_l: [0, 0, 8], shoulder_r: [0, 0, -8] }, hipsY: 0 },
  walk: { j: { hip_l: [-25, 0, 0], knee_l: [12, 0, 0], hip_r: [20, 0, 0], knee_r: [28, 0, 0], ankle_r: [-10, 0, 0], shoulder_l: [22, 0, 6], shoulder_r: [-22, 0, -6], elbow_l: [-15, 0, 0], elbow_r: [-25, 0, 0] }, hipsY: 0 },
  walk2: { j: { hip_r: [-25, 0, 0], knee_r: [12, 0, 0], hip_l: [20, 0, 0], knee_l: [28, 0, 0], ankle_l: [-10, 0, 0], shoulder_r: [22, 0, -6], shoulder_l: [-22, 0, 6], elbow_r: [-15, 0, 0], elbow_l: [-25, 0, 0] }, hipsY: 0 },
  drive: { j: { hip_l: [-80, 0, 0], hip_r: [-80, 0, 0], knee_l: [75, 0, 0], knee_r: [75, 0, 0], shoulder_l: [-55, 0, 10], shoulder_r: [-55, 0, -10], elbow_l: [-35, 0, 0], elbow_r: [-35, 0, 0] }, hipsY: -0.54 },
  ride: { j: { hip_l: [-80, 0, 0], hip_r: [-80, 0, 0], knee_l: [75, 0, 0], knee_r: [75, 0, 0], shoulder_l: [-10, 0, 10], shoulder_r: [-20, 0, -40], elbow_r: [-90, 0, 0], head: [0, -20, 0] }, hipsY: -0.54 },
  sitDesk: { j: { hip_l: [-85, 0, 0], hip_r: [-85, 0, 0], knee_l: [85, 0, 0], knee_r: [85, 0, 0], spine: [8, 0, 0], shoulder_l: [-50, 0, 12], shoulder_r: [-50, 0, -12], elbow_l: [-40, 0, 0], elbow_r: [-40, 0, 0] }, hipsY: -0.42 },
  dap: { j: { shoulder_r: [-70, 0, -20], elbow_r: [-60, 0, 0], shoulder_l: [0, 0, 8] }, hipsY: 0 },
  lean: { j: { spine: [15, 0, 0], shoulder_l: [-45, 0, 10], shoulder_r: [-45, 0, -10], elbow_l: [-30, 0, 0], elbow_r: [-30, 0, 0] }, hipsY: 0 },
  phoneSit: { j: { hip_l: [-90, 25, 35], hip_r: [-90, -25, -35], knee_l: [150, 0, 0], knee_r: [150, 0, 0], shoulder_r: [-80, 0, -10], elbow_r: [-100, 0, 0], shoulder_l: [-20, 0, 10], elbow_l: [-40, 0, 0], head: [10, 0, 0] }, hipsY: -0.82 },
};
const K = (t, p, yaw, pose) => ({ t, p: r2(p), r: [0, yaw, 0], s: [1, 1, 1], ...(pose ? { pose: JSON.parse(JSON.stringify(pose)) } : {}) });

// ---- cast and the car (Element tags to link in the Elements tab)
const cast = {
  lova: { name: 'Lova', tag: '@char_lova_v1', color: '#3a6fe0', height: 1.8,
    desc: 'Low-poly Lova: young man, short dark wavy hair, thin moustache, white wraparound sunglasses, iced-out chain with a white broken-heart pendant, black tee with white piping, black shorts with a red graphic, white socks, red-black-white high-top sneakers, silver watch.' },
  bass: { name: 'Amico (I love BASS)', tag: '@char_bass_friend_v1', color: '#eeeeee', height: 1.8,
    desc: 'Low-poly young man, short dark hair, black sunglasses, white tee printed "I (heart) BASS", straight black leather trousers with a red belt, red boots, silver watch.' },
  girl: { name: 'Ragazza (riccia)', tag: '@char_curly_girl_v1', color: '#d64598', height: 1.65,
    desc: 'Low-poly young woman, long voluminous copper-auburn ringlet curls, warm brown skin, pink cropped tee and pink shorts, barefoot.' },
  car: { name: 'Coupé rossa', tag: '@prop_red_coupe_v1', color: '#d01f26',
    desc: 'One red American muscle coupe, 4.78 m long, glossy red paint, black wheels, black hood vent, red leather interior with front bucket seats.' },
};
const ID = {};
for (const [k, c] of Object.entries(cast)) {
  ID[k] = id();
  objects.push({ id: ID[k], kind: k === 'car' ? 'lova_car' : 'mannequin', name: c.name, tag: c.tag, role: k === 'car' ? 'prop' : 'character',
    color: c.color, desc: c.desc, hidden: false, ...(c.height ? { height: c.height } : {}),
    base: { p: PARK, r: [0, 0, 0], s: [1, 1, 1], pose: k === 'car' ? null : P.stand } });
}
// Seats in the car (car faces -Z with yaw 0; seated people face -Z too: yaw 180).
const seat = (c, side) => [c[0] + side * 0.42, c[1] + 0.02, c[2] + 0.42];

// ---- light presets (azimuth relative to the camera: 0 = from the camera, 180 = backlight)
const SUNSET = { az: 180, el: 4, intensity: 2.6, color: '#ffae6e', fill: 0.55, soft: 0.35 };
const NIGHT = { az: 150, el: 30, intensity: 1.0, color: '#9a86ff', fill: 0.75, soft: 0.6 };
const NIGHT_SKY = { showKinds: ['lova_sky_night'], hideKinds: ['lova_sky'] };
const panel = (genre, light = 'Custom') => ({ genre, era: '2020s', tempo: 'Single shot', body: '35mm Film', lens: 'Clean Sharp', aperture: 'f/4 Moderate', light, palette: 'sunset pink, orange, neon magenta and cyan' });

const STYLE = 'stylised low-poly 3D animated film, synthwave neon palette';
const LOC = {
  blvd: { tag: '@loc_lova_boulevard_sunset_v1', time: 'sunset, sun low at the end of the boulevard',
    desc: 'Low-poly four-lane palm boulevard at sunset: double yellow centre line, two- and three-storey brick and stucco shops with pink and cyan neon strips, an elevated monorail bridge crossing the road with giant pink neon letters L.O.V.A. on top, white round towers ringed with balconies and glass high-rises, the sun setting at the end of the road' },
  aerial: { tag: '@loc_lova_city_aerial_v1', time: 'sunset',
    desc: 'Low-poly neon city seen from 120 m at sunset: a straight palm boulevard running to a downtown cluster of white round towers and glass high-rises, an elevated monorail crossing it, low-rise shops along the road, pink and orange sky' },
  neon: { tag: '@loc_lova_neon_street_night_v1', time: 'night, wet asphalt',
    desc: 'Low-poly neon street at night under an elevated monorail viaduct: wet dark asphalt reflecting magenta, cyan and purple neon, dark shop fronts outlined in neon, floating wireframe hologram signs, palm trees, steam from a vent, the glowing tower of the studio' },
  studio: { tag: '@loc_lova_studio_night_v1', time: 'night',
    desc: 'Low-poly penthouse recording studio at night: long black mixing console with faders, laptop and MIDI keyboard facing a floor-to-ceiling window onto a skyline of lit towers, red and magenta neon cove lighting in the ceiling, a red velvet sofa, a giant red-ringed speaker, a foam-lined vocal booth with a condenser microphone, a beige lounge sofa' },
  roof: { tag: '@loc_lova_rooftop_night_v1', time: 'night',
    desc: 'Low-poly rooftop terrace of a glass tower at night: dark deck, frameless glass railing, potted palms, two white loungers, warm deck lights, a red-lit elevator door; beyond the railing a skyline of white round towers and glass high-rises under a purple starry sky' },
  bedroom: { tag: '@loc_lova_pink_bedroom_sunset_v1', time: 'sunset, warm light through the window',
    desc: 'Low-poly pink bedroom on the sixth floor: pink walls, queen bed with pink bedding and white pillows, a pink neon wave sign above the headboard, two bedside lamps, round white rug, monstera plant, floor-to-ceiling window onto white towers and palm trees at sunset' },
  car: { tag: '@loc_lova_boulevard_sunset_v1', time: 'sunset, sun behind the camera',
    desc: 'Low-poly palm boulevard at sunset seen over the bonnet of a red coupe: shops with neon strips, the monorail bridge, white towers' },
  lobby: { tag: '@loc_lova_studio_lobby_night_v1', time: 'night',
    desc: 'Low-poly glass tower lobby on a neon street at night: dark base, canopy with a pink light bar, a doorway glowing deep red, a single round red call button beside it' },
};

function shot(num, o) {
  const s = {
    id: `SC01_SH${String(num).padStart(2, '0')}`, duration: o.dur || 8, aspect: '16:9', resolution: '1080p', model: 'cs4', rig: o.rig, easing: 'smooth',
    panel: panel(o.genre || 'General'), light: { ...o.light },
    camBase: { p: r2(o.cam[0].p), target: r2(o.cam[0].target), focal: o.focal },
    camKeys: o.cam.length > 1 ? o.cam.map(c => ({ t: c.t, p: r2(c.p), target: r2(c.target), focal: c.focal || o.focal })) : [],
    tracks: {}, beats: (o.beats || []).map(([t0, t1, text]) => ({ t0, t1, text })), purpose: o.purpose,
    audio: o.audio || '', locks: 'no brand logos; no extra people; keep the low-poly look', loc: { ...o.loc }, onlyPieces: o.pieces,
    musicVideo: true, useBlockingVideo: true, useStartFrame: true, move: o.move || 'static',
    ...(o.night ? NIGHT_SKY : {}),
  };
  for (const k of Object.keys(cast)) s.tracks[ID[k]] = o[k] || [K(0, PARK, 0, k === 'car' ? null : P.stand)];
  return s;
}

const L = cast.lova.tag, B = cast.bass.tag, G = cast.girl.tag, CAR = cast.car.tag;
const shots = [];

// 1 — Ocean Boulevard at sunset: the coupe drives away toward the sun, under the L.O.V.A. bridge.
{
  const c0 = [1.9, 0, 95], c1 = [1.9, 0, 15];
  shots.push(shot(1, {
    rig: 'dolly', move: 'push', focal: 32, light: SUNSET, loc: LOC.blvd, genre: 'Epic',
    pieces: ['lova_boulevard', 'lova_shops', 'lova_monorail', 'lova_sign', 'lova_towers', 'lova_downtown', 'lova_palms'],
    cam: [{ t: 0, p: [2.6, 1.3, 112], target: [0, 10, -300] }, { t: 8, p: [2.6, 1.3, 92], target: [0, 10, -300] }],
    car: [K(0, c0, 0), K(8, c1, 0)],
    lova: [K(0, seat(c0, -1), 180, P.drive), K(8, seat(c1, -1), 180, P.drive)],
    bass: [K(0, seat(c0, 1), 180, P.ride), K(8, seat(c1, 1), 180, P.ride)],
    purpose: `${CAR} with ${L} driving and ${B} beside him rolls away from the camera down the palm boulevard toward the setting sun, passing under the monorail bridge with the giant pink neon letters L.O.V.A.`,
    beats: [[0, 4, `${CAR} accelerates gently down the middle lanes, tail lights glowing.`], [4, 8, `It approaches the monorail bridge; the L.O.V.A. letters glow above it against the sun.`]],
    audio: 'Engine rumble fading away, warm wind, distant monorail hum.',
  }));
}
// 2 — Aerial: the whole city at sunset, drone pushing toward downtown.
shots.push(shot(2, {
  rig: 'drone', move: 'push', focal: 28, light: { ...SUNSET, az: 165, el: 6 }, loc: LOC.aerial, genre: 'Epic',
  pieces: ['lova_boulevard', 'lova_shops', 'lova_monorail', 'lova_sign', 'lova_towers', 'lova_downtown', 'lova_studio_tower', 'lova_residence', 'lova_neon_street'],
  cam: [{ t: 0, p: [70, 120, 300], target: [0, 0, -260] }, { t: 8, p: [55, 105, 210], target: [0, 0, -300] }],
  car: [K(0, [1.9, 0, 120], 0), K(8, [1.9, 0, 40], 0)],
  purpose: 'Aerial establishing shot of the whole low-poly neon city at sunset: the palm boulevard runs straight to the downtown towers and the sun, the monorail crosses it, a red coupe drives toward the bridge',
  audio: 'Wind at altitude, soft city hum below.',
}));
// 3 — Neon Street at night: Lova and his friend walk toward the camera under the monorail.
shots.push(shot(3, {
  night: true, rig: 'steadicam', move: 'pull', focal: 28, light: NIGHT, loc: LOC.neon,
  pieces: ['lova_neon_street', 'lova_monorail', 'lova_studio_tower', 'lova_palms'],
  cam: [{ t: 0, p: [104, 1.5, NEON_Z - 0.4], target: [70, 3.2, NEON_Z] }, { t: 8, p: [96, 1.5, NEON_Z - 0.4], target: [60, 3.2, NEON_Z] }],
  lova: [K(0, [92, 0, NEON_Z - 1.2], 90, P.walk), K(4, [88, 0, NEON_Z - 1.2], 90, P.walk2), K(8, [84, 0, NEON_Z - 1.2], 90, P.walk)],
  bass: [K(0, [92.5, 0, NEON_Z + 0.4], 90, P.walk2), K(4, [88.5, 0, NEON_Z + 0.4], 90, P.walk), K(8, [84.5, 0, NEON_Z + 0.4], 90, P.walk2)],
  purpose: `${L} and ${B} walk side by side toward the camera down the wet neon street at night, under the monorail viaduct, neon reflections on the asphalt`,
  beats: [[0, 4, `${L} and ${B} walk toward the camera in step.`], [4, 8, `${L} nods to the beat; steam drifts behind them.`]],
  audio: 'Neon buzz, footsteps on wet asphalt, a monorail passing overhead.',
}));
// 4 — Recording studio: Lova at the console, his friend fist-bumps him, the skyline in the window.
{
  const y = STUDIO.floorY, zw = STUDIO.z0 + 0.6;
  shots.push(shot(4, {
    night: true, rig: 'slider', move: 'right', focal: 24, light: { ...NIGHT, az: 200, el: 40, intensity: 1.2, color: '#ff6a7e', fill: 0.9 }, loc: LOC.studio,
    pieces: ['lova_studio', 'lova_downtown', 'lova_towers'],
    cam: [{ t: 0, p: [51, y + 1.7, zw + 8.5], target: [46.5, y + 1.0, zw + 3] }, { t: 8, p: [52.5, y + 1.7, zw + 8.5], target: [47, y + 1.0, zw + 3] }],
    lova: [K(0, [47, y, zw + 5.1], 180, P.sitDesk)],
    bass: [K(0, [48.6, y, zw + 5.0], 220, P.stand), K(4, [48.4, y, zw + 4.7], 225, P.dap), K(8, [48.6, y, zw + 5.0], 220, P.stand)],
    purpose: `${L} sits at the long mixing console of the penthouse studio at night, the skyline glowing through the window; ${B} steps in and they fist-bump`,
    beats: [[0, 4, `${L} works the faders, head nodding.`], [4, 8, `${B} leans in and they fist-bump; red neon glows above.`]],
    audio: 'Muffled bass from the monitors, a laugh.',
  }));
}
// 5 — Rooftop terrace: Lova leans on the glass railing over the skyline.
{
  const h = STUDIO.h;
  shots.push(shot(5, {
    night: true, rig: 'crane', move: 'orbit', focal: 28, light: NIGHT, loc: LOC.roof, pieces: ['lova_rooftop', 'lova_towers', 'lova_downtown'],
    cam: [{ t: 0, p: [62, h + 1.9, STUDIO.z0 + 6], target: [50, h + 1.2, STUDIO.z0 - 40] }, { t: 8, p: [58, h + 2.2, STUDIO.z0 + 6.5], target: [50, h + 1.2, STUDIO.z0 - 40] }],
    lova: [K(0, [60.5, h + 0.05, STUDIO.z0 + 0.7], 180, P.lean)],
    purpose: `${L} leans on the frameless glass railing of the rooftop terrace at night, looking out over the skyline of white round towers and glass high-rises`,
    beats: [[0, 8, `${L} rests his forearms on the railing and looks out at the city lights.`]],
    audio: 'High wind, distant traffic, a soft synth pad.',
  }));
}
// 6 — Pink bedroom: the girl sits cross-legged on the bed with her phone, the towers in the window.
{
  const y = RESID.floor * RESID.storey + 0.35, bz = (BEDROOM.z0 + BEDROOM.z1) / 2 + 0.3;
  shots.push(shot(6, {
    rig: 'tripod', focal: 24, light: { az: 250, el: 8, intensity: 2.0, color: '#ffb48a', fill: 0.7, soft: 0.5 }, loc: LOC.bedroom,
    pieces: ['lova_bedroom', 'lova_towers'],
    cam: [{ t: 0, p: [BEDROOM.x1 - 0.45, y + 1.45, BEDROOM.z1 - 0.45], target: [BEDROOM.x0 + 0.8, y + 0.9, bz - 0.6] }],
    girl: [K(0, [BEDROOM.x0 + 1.3, y + 0.58, bz], 90, P.phoneSit)],
    purpose: `${G} sits cross-legged on the pink bed with her phone, the neon wave glowing above the headboard and the towers at sunset beyond the window`,
    beats: [[0, 8, `${G} scrolls her phone, smiles and tilts her head.`]],
    audio: 'Quiet room tone, a phone notification.',
  }));
}
// 7 — Front view over the bonnet: the two friends in the coupe, the boulevard behind them.
{
  const c = [1.9, 0, 40];
  shots.push(shot(7, {
    rig: 'gimbal', move: 'static', focal: 35, light: { ...SUNSET, az: 10, el: 6 }, loc: LOC.car, pieces: ['lova_boulevard', 'lova_shops', 'lova_palms', 'lova_towers'],
    cam: [{ t: 0, p: [c[0], 1.45, c[2] - 3.6], target: [c[0], 1.05, c[2] + 0.5] }],
    car: [K(0, c, 0)],
    lova: [K(0, seat(c, -1), 180, P.drive)],
    bass: [K(0, seat(c, 1), 180, P.ride)],
    purpose: `Front view through the windscreen of ${CAR}: ${L} drives, ${B} rides beside him with one arm up, palms and neon shop fronts sliding past behind them`,
    beats: [[0, 8, `${L} drives with one hand, ${B} vibes to the music.`]],
    audio: 'Car stereo bass, engine, wind.',
  }));
}
// 8 — Studio lobby: the two friends walk into the red-lit elevator doorway.
{
  const dx = (STUDIO.x0 + STUDIO.x1) / 2, z1 = STUDIO.z1;
  shots.push(shot(8, {
    night: true, rig: 'steadicam', move: 'push', focal: 28, light: { ...NIGHT, az: 180, el: 10, color: '#ff3048' }, loc: LOC.lobby, pieces: ['lova_studio_tower', 'lova_neon_street'],
    cam: [{ t: 0, p: [dx, 1.6, z1 + 9], target: [dx, 1.5, z1] }, { t: 8, p: [dx, 1.6, z1 + 5], target: [dx, 1.5, z1] }],
    lova: [K(0, [dx + 0.6, 0, z1 + 5], 180, P.walk), K(8, [dx + 0.6, 0, z1 + 0.8], 180, P.walk2)],
    bass: [K(0, [dx - 0.6, 0, z1 + 5.2], 180, P.walk2), K(8, [dx - 0.6, 0, z1 + 1.0], 180, P.walk)],
    purpose: `Seen from behind, ${L} and ${B} walk toward the doorway glowing deep red at the base of the studio tower`,
    beats: [[0, 8, `${L} and ${B} walk side by side into the red light.`]],
    audio: 'Neon buzz, footsteps, an elevator chime.',
  }));
}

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
