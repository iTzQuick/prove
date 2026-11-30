// Writes projects/torino.blocking.json: the centre of Turin at real scale (torino-map.js + torino-data.js)
// with one aerial overview shot from Monte dei Cappuccini. The city is the map: add shots as needed.
// Run: node tools/make-torino.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TORINO_CENTER, LM, P } from '../src/torino-map.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let n = 0;
const id = () => 't' + (++n).toString(36).padStart(4, '0');
const r3 = (v) => v.map(x => +(+x).toFixed(2));

const kit = [
  ['torino_sky', 'Cielo di Torino', '#3f78c4'],
  ['torino_alps', 'Alpi innevate', '#9fb0c6'],
  ['torino_terrain', 'Pianura e collina', '#7f9a55'],
  ['torino_suburbs', 'Resto della città', '#d9c7a6'],
  ['torino_skyline', 'Grattacieli e Lingotto', '#9cb4c4'],
  ['torino_superga', 'Basilica di Superga', '#e9dfc9'],
  ['torino_ground', 'Strade, piazze, giardini', '#bdb5a8'],
  ['torino_houses', 'Isolati del centro', '#e8c77e'],
  ['torino_trees', 'Alberate (censimento reale)', '#4c7a35'],
  ['torino_lamps', 'Lampioni', '#3a4a3f'],
  ['torino_cars', 'Auto parcheggiate', '#8c9196'],
  ['torino_po', 'Po, Murazzi e ponti', '#4d7a80'],
  ['torino_mole', 'Mole Antonelliana', '#ddd6c8'],
  ['torino_madama', 'Palazzo Madama', '#efeae0'],
  ['torino_reale', 'Palazzo Reale e piazzetta', '#d4bf9f'],
  ['torino_duomo', 'Duomo, campanile e Sindone', '#f1ede5'],
  ['torino_carignano', 'Palazzo Carignano', '#a6593c'],
  ['torino_regio', 'Teatro Regio', '#9b6f58'],
  ['torino_littoria', 'Torre Littoria', '#d9d0bb'],
  ['torino_sancarlo', 'Piazza San Carlo (chiese e Caval \'d Brons)', '#e7e1d4'],
  ['torino_portanuova', 'Stazione Porta Nuova', '#d2c0a4'],
  ['torino_granmadre', 'Gran Madre di Dio', '#ece7dc'],
  ['torino_cappuccini', 'Monte dei Cappuccini', '#e5d8bf'],
  ['torino_consolata', 'Santuario della Consolata', '#dcc9a8'],
  ['torino_palatina', 'Porta Palatina', '#a3583c'],
  ['torino_portapalazzo', 'Mercato di Porta Palazzo', '#2f6f4a'],
  ['torino_monuments', 'Monumenti e fontane', '#4e4234'],
];
const objects = kit.map(([kind, name, color]) => ({
  id: id(), kind, name, tag: '', role: 'set', color, desc: '', hidden: false,
  base: { p: [TORINO_CENTER[kind][0], 0, TORINO_CENTER[kind][1]], r: [0, 0, 0], s: [1, 1, 1], pose: null },
}));

const panel = { genre: 'General', era: '2020s', tempo: 'Single shot', body: '35mm Film', lens: 'Clean Sharp', aperture: 'f/4 Moderate', light: 'Custom', palette: '' };
const [mx, mz] = P(LM.mole.u, LM.mole.v);
const shots = [{
  id: 'SC01_SH01', duration: 8, aspect: '16:9', resolution: '1080p', model: 'cs4', rig: 'drone', easing: 'smooth',
  panel: { ...panel, genre: 'Epic' }, light: { az: 160, el: 32, intensity: 2.4, color: '#fff4e2', fill: 0.55, soft: 0.4 },
  camBase: { p: r3([1235, 70, 700]), target: r3([mx - 60, 55, mz - 40]), focal: 35 },
  camKeys: [{ t: 0, p: r3([1235, 70, 700]), target: r3([mx - 60, 55, mz - 40]), focal: 35 }, { t: 8, p: r3([1215, 72, 665]), target: r3([mx - 60, 55, mz - 40]), focal: 35 }],
  tracks: {}, beats: [],
  purpose: 'Classic view of Turin from Monte dei Cappuccini on a clear afternoon: the river Po and the Murazzi below, Piazza Vittorio Veneto and Via Po leading to the city centre, the Mole Antonelliana rising above the roofs, the snow-capped Alps on the horizon',
  audio: 'Light wind on the hill, distant city hum, church bells far away. No music, no dialogue, no narration.',
  locks: 'no text, no logos', loc: { tag: '', desc: '', time: 'clear afternoon' }, onlyPieces: ['torino_mole', 'torino_po', 'torino_houses', 'torino_granmadre', 'torino_alps'],
  musicVideo: false, useBlockingVideo: true, useStartFrame: true, move: 'push',
}];

const project = {
  version: 1,
  meta: {
    project: 'Torino', scene: 'SC01',
    look: 'realistic',
    styleLock: 'Look: real Turin, Italy: baroque and 19th-century arcaded apartment blocks in ochre, cream and pale yellow plaster with green wooden shutters and terracotta tile roofs; grey stone squares; tree-lined avenues; the Mole Antonelliana spire above the roofs; the Alps on the horizon; natural daylight.',
    locationTag: '',
    locationDesc: 'the historic centre of Turin at real scale: Piazza Castello with Palazzo Madama and the Royal Palace, Via Roma and Piazza San Carlo, Via Po to Piazza Vittorio Veneto and the river Po with the Murazzi, the Gran Madre and Monte dei Cappuccini across the river, the Mole Antonelliana, the Quadrilatero Romano and Porta Palazzo; the Turin hill and the Alps around',
    timeOfDay: 'afternoon',
  },
  objects, shots, current: 0,
};

fs.mkdirSync(path.join(ROOT, 'projects'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'projects', 'torino.blocking.json'), JSON.stringify(project, null, 2));
console.log('projects/torino.blocking.json:', objects.length, 'pezzi,', shots.length, 'shot');
