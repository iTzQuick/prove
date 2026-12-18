// Low-poly figure on a Mixamo skeleton: faceted rigid pieces hung on the bones (no skinning), dressed by an outfit.
// The motion-captured skeleton moves; every piece follows its bone, like a jointed figurine.
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

// Q: the figure's finish. Low poly by default; smooth (outfit.smooth) for the realistic prologue: more sides, smooth normals.
const Q = { sides: 1, detail: 0, flat: true };
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.7, metalness: o.metal ?? 0, flatShading: Q.flat, emissive: o.glow ? color : '#000', emissiveIntensity: o.glow ? 1.5 : 0 });

// Outfit: colours of skin, hair, top, sleeves, pants, shoes, plus accessories.
export const OUTFITS = {
  andres: { skin: '#a8714f', hair: '#16110f', top: '#c8102e', topShine: true, sleeves: '#c8102e', pants: '#17161b', shoes: '#f2f0ea',
    chain: true, glasses: true, hairStyle: 'fade', build: 1.04 },
  nina: { skin: '#e1b293', hair: '#2a1712', top: '#141317', sleeves: '#141317', pants: '#1d1c22', shoes: '#141317',
    hairStyle: 'bun', headphones: true, build: 0.92 },
  kai: { skin: '#5e3a2a', hair: '#0e0b0a', top: '#f1efe8', sleeves: '#f1efe8', pants: '#232129', shoes: '#f1efe8', hairStyle: 'long', build: 0.92 },
  roxy: { skin: '#d9a07c', hair: '#6a1640', top: '#e0207a', sleeves: '#d9a07c', pants: '#e0207a', shoes: '#ffffff', hairStyle: 'pony', build: 0.9 },
  // UNDRESSED (4 the lovers). lova and kringe are stand-ins until the user's references arrive; girl follows
  // music/refs/ragazza-telefono.png (pink crop tee and pyjama shorts, auburn spiral curls, barefoot, phone).
  lova: { skin: '#c99272', hair: '#15100d', top: '#f3f1ec', sleeves: '#f3f1ec', pants: '#2b3f66', shoes: '#f2f0ea',
    chain: true, pendant: true, hairStyle: 'fade', build: 1.0 },
  kringe: { skin: '#b07a58', hair: '#0f0c0a', top: '#1c1c22', sleeves: '#1c1c22', pants: '#8a8f99', shoes: '#ffffff',
    chain: true, hairStyle: 'fade', glasses: true, build: 1.06 },
  girl: { skin: '#c48a64', hair: '#8a3b1c', top: '#f4a9cf', sleeves: '#c48a64', pants: '#f4a9cf', shoes: '#c48a64',
    hairStyle: 'curls', crop: true, shorts: true, phone: true, build: 0.9 },
  // Lova in the real world (prologue): same clothes, smooth finish instead of facets.
  lovaReal: { skin: '#c99272', hair: '#15100d', top: '#f3f1ec', sleeves: '#f3f1ec', pants: '#2b3f66', shoes: '#f2f0ea',
    chain: true, pendant: true, hairStyle: 'fade', build: 1.0, smooth: true },
  lu: { skin: '#f0c7a8', hair: '#d8c08a', top: '#b9bcc6', topShine: true, sleeves: '#b9bcc6', pants: '#16151a', shoes: '#16151a', hairStyle: 'bob', build: 0.9 },
};

// Faceted tapered limb between two world points, built in world space then moved into the bone's frame.
function limb(a, b, r0, r1, mat, sides = 7, flat = [1, 1]) {
  const len = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(r1, r0, len, sides * Q.sides, 1);
  g.scale(flat[0], 1, flat[1]);
  const m = new THREE.Mesh(g, mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}
function blob(p, r, mat, detail = 0, s = [1, 1, 1]) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail + Q.detail), mat);
  m.position.copy(p); m.scale.set(...s); return m;
}

export function buildFigure(source, outfitName) {
  const o = typeof outfitName === 'string' ? OUTFITS[outfitName] : outfitName;
  Object.assign(Q, o.smooth ? { sides: 3, detail: 2, flat: false } : { sides: 1, detail: 0, flat: true });
  const root = SkeletonUtils.clone(source);
  root.traverse(c => { if (c.isSkinnedMesh || c.isMesh) c.visible = false; });
  root.updateMatrixWorld(true);
  const B = (n) => root.getObjectByName('mixamorig' + n);
  const P = (n) => B(n).getWorldPosition(new THREE.Vector3());
  const mats = {
    skin: M(o.skin, { rough: 0.6 }), hair: M(o.hair, { rough: 0.8 }), top: M(o.top, { rough: o.topShine ? 0.28 : 0.8, metal: o.topShine ? 0.15 : 0 }),
    sleeves: M(o.sleeves, { rough: o.topShine ? 0.28 : 0.8, metal: o.topShine ? 0.15 : 0 }), pants: M(o.pants, { rough: 0.85 }), shoes: M(o.shoes, { rough: 0.5 }),
    gold: M('#e2b340', { rough: 0.25, metal: 1 }), black: M('#0a0a0c', { rough: 0.15, metal: 0.3 }),
  };
  const k = o.build || 1;
  const parts = [];                       // [boneName, mesh built in world space]
  const add = (bone, mesh) => parts.push([bone, mesh]);
  // Torso: pelvis, belly, chest (flattened front to back), neck, head.
  add('Hips', limb(P('Hips').add(new THREE.Vector3(0, -0.06, 0)), P('Spine1'), 0.15 * k, 0.14 * k, mats.pants, 8, [1.2, 0.8]));
  add('Spine1', limb(P('Spine1'), P('Spine2'), 0.14 * k, 0.16 * k, o.crop ? mats.skin : mats.top, 8, [1.2, 0.8]));
  add('Spine2', limb(P('Spine2'), P('Neck'), 0.165 * k, 0.15 * k, mats.top, 8, [1.25, 0.78]));
  add('Neck', limb(P('Neck'), P('Head'), 0.055, 0.05, mats.skin, 6));
  const head = P('Head'), top = P('HeadTop_End'), hc = head.clone().lerp(top, 0.45);
  add('Head', blob(hc, 0.105, mats.skin, 1, [0.92, 1.12, 1.0]));
  // Hair.
  const hairCap = (s, dy = 0.03, dz = -0.012) => blob(hc.clone().add(new THREE.Vector3(0, dy, dz)), 0.11, mats.hair, 1, s);
  if (o.hairStyle === 'fade') add('Head', hairCap([0.95, 0.7, 1.0], 0.05));
  if (o.hairStyle === 'bun') { add('Head', hairCap([0.97, 1.0, 1.02])); add('Head', blob(hc.clone().add(new THREE.Vector3(0, 0.1, -0.09)), 0.055, mats.hair, 0)); }
  if (o.hairStyle === 'long') { add('Head', hairCap([1.0, 1.05, 1.05])); add('Head', limb(hc.clone().add(new THREE.Vector3(0, 0.02, -0.07)), hc.clone().add(new THREE.Vector3(0, -0.28, -0.08)), 0.1, 0.12, mats.hair, 7, [1.1, 0.6])); }
  if (o.hairStyle === 'pony') { add('Head', hairCap([0.97, 1.0, 1.02])); add('Head', limb(hc.clone().add(new THREE.Vector3(0, 0.06, -0.1)), hc.clone().add(new THREE.Vector3(0, -0.22, -0.16)), 0.04, 0.025, mats.hair, 6)); }
  if (o.hairStyle === 'curls') { // big volume of spiral curls: a cap plus a ring of faceted blobs down to the shoulders
    add('Head', hairCap([1.12, 1.1, 1.12], 0.04));
    for (let i = 0; i < 18; i++) {
      const a = Math.PI * (0.15 + 1.7 * (i % 9) / 8), row = Math.floor(i / 9), r = 0.13 + row * 0.02;
      add('Head', blob(hc.clone().add(new THREE.Vector3(Math.cos(a) * r, 0.02 - row * 0.13, -Math.abs(Math.sin(a)) * r * 0.9 + 0.02 - row * 0.02)), 0.06, mats.hair, 0));
    }
  }
  if (o.hairStyle === 'bob') { add('Head', hairCap([1.04, 1.0, 1.06])); add('Head', blob(hc.clone().add(new THREE.Vector3(0, -0.04, -0.02)), 0.11, mats.hair, 1, [1.08, 0.75, 1.05])); }
  // The face points +Z in the bind pose: glasses, chain, headphones.
  if (o.glasses) add('Head', limb(hc.clone().add(new THREE.Vector3(-0.07, 0.015, 0.088)), hc.clone().add(new THREE.Vector3(0.07, 0.015, 0.088)), 0.022, 0.022, mats.black, 4, [1, 0.35]));
  if (o.chain) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.01, 4, 10), mats.gold); c.position.copy(P('Neck')).add(new THREE.Vector3(0, -0.04, 0.035)); c.rotation.x = Math.PI / 2 - 0.5; c.scale.set(1.15, 1, 1); add('Spine2', c); }
  if (o.pendant) { // the heart pendant: glows red (it carries Lova into the trips)
    const sh = new THREE.Shape(); sh.moveTo(0, -0.02); sh.bezierCurveTo(0.03, 0.005, 0.02, 0.03, 0, 0.015); sh.bezierCurveTo(-0.02, 0.03, -0.03, 0.005, 0, -0.02);
    const h = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }), M('#ff1e3c', { glow: true }));
    h.name = 'pendant'; h.position.copy(P('Neck')).add(new THREE.Vector3(0, -0.15, 0.135 * k + 0.03)); h.scale.setScalar(1.3); add('Spine2', h);   // on the chest, outside the shirt
  }
  if (o.headphones) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 4, 10, Math.PI), mats.black); h.position.copy(P('Neck')).add(new THREE.Vector3(0, -0.02, 0.03)); h.rotation.x = Math.PI / 2 + 0.2; add('Spine2', h); }
  // Arms and legs, both sides.
  for (const s of ['Left', 'Right']) {
    add(s + 'Shoulder', limb(P(s + 'Shoulder'), P(s + 'Arm'), 0.065 * k, 0.065 * k, mats.top, 6));
    add(s + 'Arm', blob(P(s + 'Arm'), 0.07 * k, mats.sleeves, 0));
    add(s + 'Arm', limb(P(s + 'Arm'), P(s + 'ForeArm'), 0.058 * k, 0.048 * k, mats.sleeves, 6));
    add(s + 'ForeArm', blob(P(s + 'ForeArm'), 0.048 * k, mats.sleeves, 0));
    add(s + 'ForeArm', limb(P(s + 'ForeArm'), P(s + 'Hand'), 0.046 * k, 0.038 * k, mats.sleeves, 6));
    const hand = P(s + 'Hand'), fing = P(s + 'HandMiddle1'), tip = fing.clone().add(fing.clone().sub(hand).multiplyScalar(0.9));
    add(s + 'Hand', limb(hand, tip, 0.03, 0.026, mats.skin, 5, [1.3, 0.55]));
    add(s + 'Hand', limb(hand.clone().lerp(fing, 0.2), P(s + 'HandThumb2'), 0.014, 0.012, mats.skin, 4));
    add(s + 'UpLeg', blob(P(s + 'UpLeg'), 0.085 * k, mats.pants, 0));
    add(s + 'UpLeg', limb(P(s + 'UpLeg'), P(s + 'Leg'), 0.085 * k, 0.062 * k, mats.pants, 7));
    add(s + 'Leg', blob(P(s + 'Leg'), 0.062 * k, mats.pants, 0));
    add(s + 'Leg', limb(P(s + 'Leg'), P(s + 'Foot'), 0.06 * k, 0.048 * k, o.shorts ? mats.skin : mats.pants, 7));
    // Sneaker: from the ankle to the toe tip, sitting on the ground.
    const ankle = P(s + 'Foot'), toe = P(s + 'Toe_End'), heel = ankle.clone().add(new THREE.Vector3(0, 0, -0.06));
    heel.y = toe.y = Math.min(toe.y, 0.04) + 0.035;
    add(s + 'Foot', limb(heel, toe.clone().add(new THREE.Vector3(0, 0, 0.02)), 0.05, 0.042, mats.shoes, 6, [1, 0.75]));
    add(s + 'Foot', limb(ankle, heel.clone().lerp(toe, 0.35), 0.048, 0.05, mats.shoes, 6));
  }
  if (o.phone) { // black slab with a lit screen (the screen is a practical light source on the face in the call)
    const ph = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.155, 0.01), mats.black); const h = P('RightHand'); ph.position.copy(h.clone().lerp(P('RightHandMiddle1'), 0.6)); add('RightHand', ph);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.14), M('#bcd6ff', { glow: true })); sc.name = 'phoneScreen'; sc.position.copy(ph.position).add(new THREE.Vector3(0, 0, 0.0055)); add('RightHand', sc);
  }
  // Hang every piece on its bone, keeping its world placement in the bind pose.
  for (const [bone, mesh] of parts) {
    const b = B(bone);
    mesh.applyMatrix4(new THREE.Matrix4().copy(b.matrixWorld).invert());
    mesh.castShadow = true; mesh.receiveShadow = true;
    b.add(mesh);
  }
  return { root, pieces: parts.map(p => p[1]) };
}
