// Small sets for the film set that are not part of Lova City: Lova's real bedroom (UNDRESSED prologue) and the
// SWAG magazine he picks up. Built around the origin in metres; props with kind 'film_*' (film.js loadProps).
// Room: x -1.8..1.8, z -2.1..2.1, ceiling 2.7. Desk against the north wall (-Z), window on the west wall (-X) with
// the night outside, bed along the east wall, door in the south wall.
import * as THREE from 'three';

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.8, metalness: o.metal ?? 0,
  emissive: o.glow ? (o.glowColor || color) : '#000', emissiveIntensity: o.glow ?? 0, map: o.map || null, transparent: !!o.opacity, opacity: o.opacity ?? 1, side: o.side || THREE.FrontSide });
function box(g, w, h, d, x, y, z, mat, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function cyl(g, r0, r1, h, x, y, z, mat, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function room() {
  const g = new THREE.Group();
  const wall = M('#cfc8bd', { rough: 0.95 }), trim = M('#e9e4da', { rough: 0.6 }), dark = M('#141416', { rough: 0.5 });
  // Wooden floor: planks with a little variation.
  const floorTex = canvasTex(512, 512, (x, w, h) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) {
      const v = 0.85 + ((i * 7 + j * 13) % 5) * 0.04; x.fillStyle = `rgb(${110 * v | 0},${76 * v | 0},${50 * v | 0})`;
      x.fillRect(i * 64, j * 171 + (i % 2) * 60, 63, 170);
    }
    x.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 8; i++) x.fillRect(i * 64 + 63, 0, 1, h);
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 3);
  box(g, 3.6, 0.05, 4.2, 0, -0.025, 0, M('#ffffff', { map: floorTex, rough: 0.55 }));
  box(g, 3.6, 0.05, 4.2, 0, 2.725, 0, M('#d8d3ca', { rough: 1 }));                      // ceiling
  // Walls (west wall with a window opening z -1.6..-0.4, y 0.9..2.2).
  box(g, 3.7, 2.7, 0.1, 0, 1.35, -2.15, wall); box(g, 3.7, 2.7, 0.1, 0, 1.35, 2.15, wall);
  box(g, 0.1, 2.7, 4.2, 1.85, 1.35, 0, wall);
  box(g, 0.1, 2.7, 0.5, -1.85, 1.35, -1.85, wall); box(g, 0.1, 2.7, 2.5, -1.85, 1.35, 0.85, wall);
  box(g, 0.1, 0.9, 1.2, -1.85, 0.45, -1.0, wall); box(g, 0.1, 0.5, 1.2, -1.85, 2.45, -1.0, wall);
  // Window: frame, mullion, cold glass, and the night outside (dark blue sky, a few lit windows across the street).
  box(g, 0.06, 0.05, 1.2, -1.82, 0.9, -1.0, trim); box(g, 0.06, 0.05, 1.2, -1.82, 2.2, -1.0, trim);
  box(g, 0.06, 1.3, 0.04, -1.82, 1.55, -1.0, trim); box(g, 0.25, 0.03, 1.3, -1.72, 0.9, -1.0, trim);   // sill
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.3), M('#9fb4d8', { opacity: 0.12, rough: 0.05 }));
  glass.position.set(-1.84, 1.55, -1.0); glass.rotation.y = Math.PI / 2; g.add(glass);
  const night = canvasTex(512, 384, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#06102a'); gr.addColorStop(1, '#1c2f5c'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#0a0f1c'; x.fillRect(0, h * 0.42, w * 0.55, h); x.fillRect(w * 0.62, h * 0.3, w * 0.38, h);   // buildings
    for (let i = 0; i < 40; i++) { const lit = (i * 37) % 7 < 2; x.fillStyle = lit ? '#ffc27a' : '#1a2238'; x.fillRect(20 + (i % 8) * 30, h * 0.48 + Math.floor(i / 8) * 34, 14, 18); }
    for (let i = 0; i < 30; i++) { const lit = (i * 53) % 9 < 2; x.fillStyle = lit ? '#cfe0ff' : '#18203a'; x.fillRect(w * 0.65 + (i % 6) * 28, h * 0.36 + Math.floor(i / 6) * 36, 12, 20); }
  });
  const out = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.5), M('#000000', { map: night, glow: 1, glowColor: '#ffffff' }));
  out.material.emissiveMap = night; out.material.emissiveIntensity = 0.55; out.position.set(-5, 1.6, -1.0); out.rotation.y = Math.PI / 2; g.add(out);
  // Skirting, door (south wall), a poster above the bed.
  box(g, 3.6, 0.08, 0.02, 0, 0.04, -2.09, trim); box(g, 0.02, 0.08, 4.2, 1.79, 0.04, 0, trim);
  box(g, 0.9, 2.05, 0.05, -0.9, 1.025, 2.09, M('#e5e0d6', { rough: 0.5 })); cyl(g, 0.02, 0.02, 0.1, -0.55, 1.0, 2.04, M('#b9b9b9', { metal: 1, rough: 0.3 }), 10).rotation.x = Math.PI / 2;
  const poster = canvasTex(256, 360, (x, w, h) => {
    x.fillStyle = '#16121c'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0207a'; x.beginPath(); x.arc(w / 2, h * 0.42, 80, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#f2efe8'; x.font = 'bold 44px sans-serif'; x.textAlign = 'center'; x.fillText('ONE TAKE', w / 2, h * 0.86);
  });
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.84), M('#ffffff', { map: poster, rough: 0.7 })); pm.position.set(1.79, 1.6, 1.0); pm.rotation.y = -Math.PI / 2; g.add(pm);
  // Desk, drawers, office chair.
  const wood = M('#2a2420', { rough: 0.45 });
  box(g, 1.4, 0.04, 0.7, 0, 0.75, -1.75, wood);
  box(g, 0.04, 0.73, 0.66, -0.68, 0.365, -1.75, wood); box(g, 0.42, 0.73, 0.66, 0.47, 0.365, -1.75, wood);
  for (let i = 0; i < 3; i++) box(g, 0.38, 0.2, 0.01, 0.47, 0.6 - i * 0.23, -1.415, M('#34302b', { rough: 0.4 }));
  const chair = new THREE.Group(); chair.position.set(0, 0, -0.92); g.add(chair);
  box(chair, 0.5, 0.08, 0.48, 0, 0.47, 0, M('#1b1b1f', { rough: 0.7 }));
  box(chair, 0.48, 0.62, 0.07, 0, 0.86, 0.26, M('#1b1b1f', { rough: 0.7 })).rotation.x = -0.12;
  cyl(chair, 0.03, 0.03, 0.36, 0, 0.26, 0, M('#808086', { metal: 1, rough: 0.3 }), 12);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; box(chair, 0.03, 0.03, 0.3, Math.sin(a) * 0.15, 0.06, Math.cos(a) * 0.15, M('#2a2a2e', { metal: 0.6, rough: 0.4 }), a); }
  // Laptop open on the desk (screen faces +Z, toward the chair): its glow is cold.
  box(g, 0.34, 0.015, 0.24, 0.05, 0.778, -1.62, M('#9a9ca3', { metal: 0.8, rough: 0.35 }));
  const lid = new THREE.Group(); lid.position.set(0.05, 0.785, -1.74); lid.rotation.x = -0.28; g.add(lid);
  box(lid, 0.34, 0.23, 0.01, 0, 0.115, 0, M('#9a9ca3', { metal: 0.8, rough: 0.35 }));
  const scr = canvasTex(256, 170, (x, w, h) => {
    x.fillStyle = '#0d1424'; x.fillRect(0, 0, w, h);                     // a music project open, nothing written
    for (let i = 0; i < 6; i++) { x.fillStyle = ['#2b6df0', '#21b07a', '#d94a7a'][i % 3]; x.fillRect(30, 20 + i * 22, 30 + (i * 41) % 140, 12); }
    x.fillStyle = '#ffffff22'; x.fillRect(0, 0, 22, h);
  });
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.2), M('#000000', { map: scr, glow: 1, glowColor: '#ffffff' })); sm.material.emissiveMap = scr; sm.material.emissiveIntensity = 0.9;
  sm.position.set(0, 0.115, 0.006); lid.add(sm);
  // Desk lamp (warm, the only light in the room): weighted base, two arms, shade pointing down at the desk.
  const lampMat = M('#1e1e22', { metal: 0.5, rough: 0.35 });
  cyl(g, 0.08, 0.08, 0.025, 0.52, 0.782, -1.9, lampMat);
  const arm1 = box(g, 0.02, 0.4, 0.02, 0.52, 0.98, -1.95, lampMat); arm1.rotation.x = -0.25;
  const arm2 = box(g, 0.02, 0.34, 0.02, 0.43, 1.2, -1.86, lampMat); arm2.rotation.z = 1.0;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.13, 24, 1, true), M('#1e1e22', { metal: 0.5, rough: 0.35, side: THREE.DoubleSide }));
  shade.position.set(0.32, 1.17, -1.8); shade.rotation.z = 0.5; shade.castShadow = true; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), M('#fff1d6', { glow: 6, glowColor: '#ffd9a0' })); bulb.position.set(0.31, 1.13, -1.8); g.add(bulb);
  // Clutter: papers, a mug, a phone face down, headphones.
  const paper = M('#f1efe9', { rough: 0.9 });
  for (const [x, z, r] of [[-0.22, -1.88, 0.2], [-0.15, -1.62, -0.35], [0.33, -1.55, 0.6]]) box(g, 0.21, 0.002, 0.297, x, 0.772, z, paper, r);
  cyl(g, 0.04, 0.04, 0.1, -0.55, 0.82, -1.9, M('#c9c3b8', { rough: 0.3 }));
  box(g, 0.075, 0.01, 0.155, -0.42, 0.775, -1.5, M('#0a0a0c', { rough: 0.2, metal: 0.3 }), 0.3);
  // Bed with duvet and pillow along the east wall.
  box(g, 1.05, 0.3, 2.05, 1.27, 0.15, 1.0, M('#2a2622', { rough: 0.6 }));
  box(g, 1.0, 0.2, 1.95, 1.27, 0.4, 1.02, M('#dcd8d0', { rough: 1 }));
  box(g, 1.02, 0.08, 1.4, 1.27, 0.53, 1.3, M('#3a4a63', { rough: 1 }));
  box(g, 0.6, 0.12, 0.35, 1.27, 0.56, 0.2, M('#ecebe6', { rough: 1 }));
  // Shelf above the desk corner with the button stereo (the ending: he presses play) and a few records.
  box(g, 0.8, 0.03, 0.25, 1.3, 1.5, -1.97, wood);
  box(g, 0.42, 0.2, 0.16, 1.22, 1.615, -1.97, M('#26262b', { rough: 0.4, metal: 0.4 }));
  for (let i = 0; i < 2; i++) cyl(g, 0.055, 0.055, 0.01, 1.1 + i * 0.24, 1.615, -1.885, M('#0b0b0d', { rough: 0.3 }), 20).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) box(g, 0.035, 0.022, 0.01, 1.16 + i * 0.04, 1.69, -1.887, M(i === 1 ? '#3ec46d' : '#8c8c92', { glow: i === 1 ? 1 : 0 }));
  for (let i = 0; i < 5; i++) box(g, 0.012, 0.3, 0.3, 1.5 + i * 0.03, 1.665, -1.97, M(['#c8102e', '#f2f0ea', '#1c1c22', '#e0207a', '#2b3f66'][i], { rough: 0.6 }));
  // Rug under the chair.
  box(g, 1.6, 0.01, 1.1, 0, 0.005, -0.9, M('#5b2533', { rough: 1 }));
  return g;
}

// SWAG magazine: cover in front (+Y face), pages, spine on -X. Held in the hand from the moment Lova takes it.
function swag() {
  const g = new THREE.Group();
  const cover = canvasTex(256, 340, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ff2d7a'); gr.addColorStop(1, '#7a1cff'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffffff'; x.font = 'bold 86px Impact, sans-serif'; x.textAlign = 'center'; x.fillText('SWAG', w / 2, 92);
    x.fillStyle = '#1a0f22'; x.beginPath(); x.ellipse(w / 2, h * 0.62, 62, 95, 0, 0, Math.PI * 2); x.fill();      // a figure on the cover
    x.beginPath(); x.arc(w / 2, h * 0.36, 34, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffe14a'; x.font = 'bold 22px sans-serif'; x.fillText('4 THE LOVERS', w / 2, h - 22);
  });
  const mats = [M('#efece6'), M('#efece6'), M('#ffffff', { map: cover, rough: 0.35 }), M('#f4f2ee', { rough: 0.6 }), M('#efece6'), M('#efece6')];
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.006, 0.28), mats); m.castShadow = true; m.receiveShadow = true; g.add(m);
  return g;
}

export const SETS = { film_room: room, film_swag: swag };
