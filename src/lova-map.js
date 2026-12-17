// Lova City map → world coordinates in metres (1 unit = 1 m). Pure data, no imports of three: shared by the
// editor (lova.js) and by tools/make-lova.mjs, which writes the ready-made project.
// Rebuilt from the Higgsfield gallery of the L.O.V.A. video (low-poly neon sunset city):
// -Z = west, down Ocean Boulevard toward the downtown towers and the setting sun; +X = north.
// Real-world sizes: 3.5 m lanes, 6 m sidewalks, 3.5 m storeys in shops, 3.2 m in towers, 4.78 m coupe.
// Seeded random numbers (mulberry32): the same city every time.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const CITY = { x0: -360, x1: 360, z0: -420, z1: 300 };

// Ocean Boulevard: four lanes (2 + 2, 3.5 m), double yellow centre line, 6 m sidewalks with royal palms.
export const BLVD = { hw: 7.5, walk: 6, z0: CITY.z1, z1: -1500 }; // carriageway half-width; runs far into downtown
export const BLVD_EDGE = BLVD.hw + BLVD.walk; // 13.5: building line
// Cross streets (two lanes, 3 m sidewalks); Neon Street is the one under the monorail.
export const CROSS_Z = [200, 90, -20, -130, -240, -350];
export const CROSS = { hw: 5, walk: 3 };
// North-south avenues parallel to the boulevard (two lanes each way, no palms).
export const AVE_X = [-240, -120, 120, 240];
export const AVE = { hw: 7, walk: 3 };
export const NEON_Z = -20;
export const NEON = { x0: 18, x1: 200 }; // neon shop fronts on Neon Street, east of the boulevard (+X)

// Monorail on a concrete viaduct along Neon Street; it crosses the boulevard on a bridge.
export const MONO = { z: NEON_Z, deck: 9, beamW: 1.0, beamH: 1.6, x0: CITY.x0 - 200, x1: CITY.x1 + 200, span: 30,
  trainX: -40, cars: 3, carL: 12, carW: 3, carH: 3.6 };

// LOVA Studio: glass tower on Neon Street; the recording studio is the penthouse floor, the terrace is the roof.
export const STUDIO = { x0: 40, x1: 72, z0: -62, z1: -32, floorY: 50.4, roomH: 4.2, h: 55.2 }; // h = roof terrace level
// Pink bedroom: white residence with rounded corners west of the boulevard, bedroom on the 6th floor (y = 16 m),
// floor-to-ceiling window looking west toward the downtown towers.
export const RESID = { x0: -64, x1: -30, z0: 14, z1: 46, h: 32, storey: 3.2, floor: 5 };
export const BEDROOM = { x0: -44, x1: -38.5, z0: 14.6, z1: 19.6 }; // 5.5 x 5 m room, floor-to-ceiling window on the z0 (west) wall

// Villa with pool (UNDRESSED party at night): walled lot behind the west shops, gate on the cross street at z = 90,
// pool in the garden, two-storey white house at the back. Ground level y = 0.
export const VILLA = { x0: -100, x1: -44, z0: 104, z1: 186, house: [-94, -54, 154, 180], pool: [-86, -62, 124, 140] };

// Downtown: the tower cluster at the end of the boulevard; the sun sets right on the boulevard axis.
export const DOWNTOWN = { z0: -420, z1: -1400, x: 260 };
export const SUN = { el: 3 }; // straight down the boulevard (-Z), 3 degrees above the horizon

// Main boulevard intersection with Neon Street, where the crosswalks and traffic lights are.
export const XING = { x: 0, z: NEON_Z };

// Places where no generic building goes (rectangles x0, x1, z0, z1).
export const RESERVED = [
  [STUDIO.x0 - 4, STUDIO.x1 + 4, STUDIO.z0 - 4, STUDIO.z1 + 4],
  [RESID.x0 - 4, RESID.x1 + 4, RESID.z0 - 4, RESID.z1 + 4],
  [VILLA.x0 - 2, VILLA.x1 + 2, VILLA.z0 - 2, VILLA.z1 + 2],
];
export const inRect = (x, z, [x0, x1, z0, z1], m = 0) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m;
export const onRoad = (x, z, m = 0) =>
  Math.abs(x) < BLVD_EDGE + m || CROSS_Z.some(cz => Math.abs(z - cz) < CROSS.hw + CROSS.walk + m)
  || AVE_X.some(ax => Math.abs(x - ax) < AVE.hw + AVE.walk + m);

// Where each kit piece sits in the world (its local origin): the prompt uses it to say where a piece is in frame.
export const LOVA_CENTER = {
  lova_sky: [0, 0],
  lova_sky_night: [0, 0],
  lova_ground: [0, (CITY.z0 + CITY.z1) / 2],
  lova_boulevard: [0, 120],
  lova_palms: [0, 60],
  lova_lights: [0, 60],
  lova_shops: [-24, 150],
  lova_neon_street: [(NEON.x0 + NEON.x1) / 2, NEON_Z],
  lova_monorail: [0, MONO.z],
  lova_towers: [-90, -200],
  lova_downtown: [0, -900],
  lova_studio_tower: [(STUDIO.x0 + STUDIO.x1) / 2, (STUDIO.z0 + STUDIO.z1) / 2],
  lova_studio: [(STUDIO.x0 + STUDIO.x1) / 2, (STUDIO.z0 + STUDIO.z1) / 2],
  lova_rooftop: [(STUDIO.x0 + STUDIO.x1) / 2, (STUDIO.z0 + STUDIO.z1) / 2],
  lova_residence: [(RESID.x0 + RESID.x1) / 2, (RESID.z0 + RESID.z1) / 2],
  lova_bedroom: [(BEDROOM.x0 + BEDROOM.x1) / 2, (BEDROOM.z0 + BEDROOM.z1) / 2],
  lova_villa: [(VILLA.x0 + VILLA.x1) / 2, (VILLA.z0 + VILLA.z1) / 2],
};
