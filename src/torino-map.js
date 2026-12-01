// Torino map → editor coordinates in metres. Pure data, no imports of three: shared by the editor
// (torino.js) and by tools/make-torino.mjs, which writes the ready-made project.
// The map is aligned to Turin's street grid, not to true north: +X runs along Via Garibaldi towards
// the Po (real bearing 116.5°), -Z runs along Via Roma towards Porta Palazzo (real bearing 26.5°).
// Origin: Piazza Castello. Streets, squares and buildings come from tools/torino (real GTT network,
// Overture footprints, Comune di Torino tree census, OSM-geocoded landmarks).

// Grid coordinates (u along Via Garibaldi, v along Via Roma) → editor x, z.
export const P = (u, v) => [u, -v];
export const GRID_BEARING = 26.5; // real bearing of the map's "north" (-Z), degrees clockwise from true north

// Real bearing (degrees clockwise from true north) and distance → editor x, z.
export function bearing(deg, d) {
  const a = (deg - GRID_BEARING) * Math.PI / 180;
  return [Math.sin(a) * d, -Math.cos(a) * d];
}

// Landmarks, in grid coordinates (u, v): footprint corners and heights in metres.
export const LM = {
  madama: { u: -101, v: 41 },                      // Palazzo Madama, centre of Piazza Castello, Juvarra front faces Via Garibaldi (west)
  piazzetta: { u0: -200, u1: -122, v: 127 },       // Palagi's gate with the Dioscuri, between Piazza Castello and Piazzetta Reale
  sanlorenzo: { u: -236, v: 122 },                 // Guarini's dome on the north-west corner of Piazza Castello
  duomo: { bell: [-270, 294], sindone: [-207, 266], dome: [-238, 262] },
  carignano: { dome: [-40, -165] },
  regio: { fly: [85, 75] },
  mole: { u: 519, v: 108, side: 50, h: 167.5 },
  littoria: { u: -205, v: -71, side: 15, h: 87 },
  sancarlo: { u: -167, v: -392, v0: -469, cristina: -153, carlo: -185 },
  portanuova: { u0: -262, u1: -92, v: -1045 },
  vittorio: { u0: 688, u1: 1024 },
  granmadre: { u: 1270, v: -346 },
  cappuccini: { u: 1290, v: -680, h: 48 },
  consolata: { dome: [-866, 380], bell: [-832, 354] },
  palatina: { u: -381, v: 404 },
  repubblica: { u0: -650, u1: -432, v0: 375, v1: 690 },
  cittadella: { u: -975, v: -400 },
  superga: { u: 5170, v: 3840, h: 430 },
  intesa: { u: -1400, v: -886, h: 167 },          // grattacielo Intesa Sanpaolo, Porta Susa
  regione: { u: 420, v: -5000, h: 205 },          // grattacielo della Regione Piemonte, Lingotto
  lingotto: { u: 560, v: -4850 },
};

// Bridges over the Po (grid coordinates).
export const BRIDGES = {
  vittorio: { a: [992, -264], b: [1182, -315], w: 22, arches: 5 },  // Ponte Vittorio Emanuele I: Piazza Vittorio → Gran Madre
  umberto: { a: [915, -1020], b: [1072, -1020], w: 22, arches: 3 },  // Ponte Umberto I on Corso Vittorio Emanuele II
  regina: { a: [1450, 537], b: [1615, 537], w: 30, arches: 3 },     // Ponte Regina Margherita
};

// Collina torinese and Alps (real bearings, for the far backdrop).
export const ALPS = { a0: 195, a1: 395, r0: 6000, r1: 7300 };      // from Monviso (SW) to Monte Rosa (N)
export const SUN = { az: 235, el: 32 };                            // afternoon sun over the Alps

// Where each kit piece sits in the world (its local origin, editor x, z).
export const TORINO_CENTER = {
  torino_sky: [0, 0], torino_alps: [0, 0], torino_terrain: [0, 0], torino_suburbs: [0, 0], torino_ground: [0, 0], torino_houses: [0, 0], torino_trees: [0, 0], torino_lamps: [0, 0], torino_cars: [0, 0],
  torino_po: P(1090, -290),
  torino_mole: P(LM.mole.u, LM.mole.v),
  torino_madama: P(LM.madama.u, LM.madama.v),
  torino_reale: P(-180, 250),
  torino_duomo: P(-238, 262),
  torino_carignano: P(-12, -165),
  torino_regio: P(73, 73),
  torino_sancarlo: P(LM.sancarlo.u, LM.sancarlo.v),
  torino_littoria: P(LM.littoria.u, LM.littoria.v),
  torino_portanuova: P(-177, -1100),
  torino_granmadre: P(LM.granmadre.u, LM.granmadre.v),
  torino_cappuccini: P(LM.cappuccini.u, LM.cappuccini.v),
  torino_consolata: P(-861, 377),
  torino_palatina: P(LM.palatina.u, LM.palatina.v),
  torino_portapalazzo: P(-541, 530),
  torino_monuments: P(-95, -20),
  torino_skyline: P(LM.intesa.u, LM.intesa.v),
  torino_superga: P(LM.superga.u, LM.superga.v),
};
