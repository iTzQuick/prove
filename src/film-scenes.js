// Sequences for the film set (film.html?scene=<id>). Times in seconds from the start of the sequence; audio.start is
// where the sequence begins in the song. Actor frame for camera offsets: +Z = where the actor walks, +X = his left.
const BPM = 136, BEAT = 60 / BPM, BAR = BEAT * 4;
// UNDRESSED bar lines (music/undressed.json downbeats): bar(n) = 0.302 + n bars; bar(1) ≈ 2.07 is the teleport.
const bar = (n) => +(0.302 + n * BAR).toFixed(3);
const PRO = 26;                                       // prologue length before the song starts (s)

// Bone poses on top of the motion capture (degrees, local XYZ of the Mixamo bones). Tuned on the coupe's seats.
export const POSES = {
  sit: { Spine: [-6, 0, 0], LeftUpLeg: [-85, 0, 0], RightUpLeg: [-85, 0, 0], LeftLeg: [50, 0, 0], RightLeg: [50, 0, 0], LeftFoot: [-15, 0, 0], RightFoot: [-15, 0, 0] },
};
POSES.drive = POSES.sit;
// Slumped over the desk, head down (the crisis): on top of sit.
POSES.slump = { Spine: [5, 0, 0], Spine1: [5, 0, 0], Spine2: [4, 0, 0], Neck: [6, 0, 0], Head: [12, 0, 0] };
// Hands on the coupe's steering wheel (centre -0.4, 0.9, -0.1 in the car frame, rim radius 0.18, tilted back).
export const WHEEL = { Left: [-0.57, 0.93, -0.08], Right: [-0.23, 0.93, -0.08] };
// Camaro interior points (car frame): where Lova holds his hands up to look at them, and the rear-view mirror.
const HANDS_AT = [-0.4, 1.0, 0.27], MIRROR = [0.02, 1.25, 0.06];
const MIRROR_GRIP = [-0.08, 1.22, 0.05], KEY_GRIP = [-0.224, 0.816, -0.1], KNOB = [-0.08, 0.71, 0.25], KNOB_1ST = [-0.125, 0.695, 0.175];
const DOOR_R = [0.6, 1.1, 0.45], KRINGE_FACE = [0.4, 1.17, 0.5], AHEAD = [-0.4, 1.12, -4];

export const SCENES = {
  'pose-test': {
    title: 'Prova posa seduta', duration: 1, fps: 24, exposure: 1.05,
    light: { dir: [0.06, 0.12, -1], color: '#ffae6e', intensity: 3.2, fill: 1.2, sky: '#ffd9c2', ground: '#6a5060' },
    skipPieces: ['lova_studio', 'lova_bedroom', 'lova_rooftop', 'lova_villa'],
    props: [{ name: 'car', kind: 'lova_car', at: [6.3, 0, 150], yaw: 0, glass: 0.18 }],
    actors: [
      { name: 'Lova', rig: 'Xbot', outfit: 'lova', clips: [{ name: 'idle' }], ride: { prop: 'car', seat: [-0.4, 0.55, 0.47], pose: POSES.drive, reach: WHEEL } },
      { name: 'Kringe', rig: 'Xbot', outfit: 'kringe', clips: [{ name: 'idle' }], ride: { prop: 'car', seat: [0.4, 0.55, 0.5], pose: POSES.sit } },
    ],
    shots: [
      { name: 'lato', t0: 0, t1: 0.5, focal: 35, fstop: 8, in: 'car', from: [-4.5, 1.1, 0.3], aim: [0, 0.8, 0.3], shake: 0 },
      { name: 'davanti', t0: 0.5, t1: 1, focal: 28, fstop: 8, in: 'car', from: [0, 1.25, -3.6], aim: [0, 0.9, 0.4], shake: 0 },
    ],
  },
  // UNDRESSED, episode 1 of "4 the lovers" (music/undressed-storia.md). Shot grammar from docs/cinematografia.md:
  // motivated light (one practical per space, key from the short side), lens by intent, cuts on bars/beats,
  // 180° line kept (in the car the line runs Lova–Kringe: cameras stay on the windscreen side), eyelines that meet
  // in the split screen and break when she is let down.
  //
  // Prologue — the real world: night, Lova alone at his desk, no music (ambience only). PRO seconds of prologue,
  // then the song starts (audio.delay) on the heart pendant lighting up; at song 2.0 s he dematerializes.
  'undressed-prologo': {
    title: 'UNDRESSED — prologo (mondo reale)',
    duration: PRO + 2.0, fps: 24,
    audio: { file: 'music/undressed.wav', start: 0, delay: PRO },
    exposure: 1.25, noCity: true,
    // Moonlight through the west window (cold, it only enters through the opening), almost no ambient.
    light: { dir: [-1, 0.42, 0.12], color: '#7d9be0', intensity: 0.9, fill: 0.06, sky: '#2a3a66', ground: '#1a1410', soft: 0.04 },
    glitches: [{ t: PRO + 2.0, dur: 0.9, amp: 1 }],
    rig: [
      // The desk lamp is the key of the room (warm, 8:1 against the moon); it dies when the pendant takes over.
      { type: 'point', at: [0.31, 1.1, -1.8], color: '#ffb066', power: [[0, 2.4], [PRO - 1.6, 2.4], [PRO - 1.3, 0.8], [PRO - 1.0, 1.9], [PRO - 0.5, 0.25], [PRO, 0]] },
      { type: 'point', at: [0.05, 0.95, -1.55], color: '#8fb0ff', power: 0.18 },           // laptop screen
      { type: 'glow', on: 'Lova', color: '#ff1e3c', power: 0.2, dist: 0.3 },              // the pendant (keyed glow)
    ],
    props: [
      { name: 'stanza', kind: 'film_room', at: [0, 0, 0] },
      // SWAG on the desk; he picks it up (16.2) and holds it to read (cover toward him).
      { name: 'swag', kind: 'film_swag', at: [[16.2, [0.22, 0.776, -1.5]], [17.6, [0.0, 0.9, -1.3]], [21.6, [0.0, 0.9, -1.3]], [22.4, [0.02, 0.776, -1.52]]],
        rot: [[16.2, [0, 15, 0]], [17.6, [50, 0, 0]], [21.6, [50, 0, 0]], [22.4, [0, 4, 0]]] },
    ],
    actors: [
      { name: 'Lova', rig: 'Xbot', outfit: 'lovaReal', clips: [{ name: 'idle' }, { name: 'headShake' }],
        timeline: [{ t: 0, clip: 0 }, { t: 10.6, clip: 1, fade: 0.4 }, { t: 13.4, clip: 0, fade: 0.6 }],
        at: [0, 0, -0.92], yaw: 180, sitAt: [0, 0.56, -0.95], pose: { ...POSES.sit, ...POSES.slump },
        reachWorld: true,
        reach: {
          // Facing -Z, his right hand is on world +X.
          Right: [[15.0, [0.2, 0.8, -1.43]], [15.8, [0.24, 0.79, -1.5]], [16.2, [0.24, 0.79, -1.5]], [17.6, [0.12, 0.9, -1.3]], [21.6, [0.12, 0.9, -1.3]], [22.4, [0.16, 0.8, -1.48]]],
          Left: [[16.8, [-0.2, 0.8, -1.43]], [17.6, [-0.12, 0.9, -1.3]], [21.6, [-0.12, 0.9, -1.3]], [22.4, [-0.16, 0.8, -1.48]]],
        },
        // The pendant: dark, a first flicker while he looks at SWAG, pulses, then blazes as the song starts.
        glow: [[0, 0], [19.6, 0], [20.2, 1.2], [20.7, 0.15], [21.6, 1.8], [22.1, 0.4], [23.0, 2.5], [23.8, 1.0], [25.0, 3.5], [PRO, 6], [PRO + 1.2, 10]],
        fx: [{ t: PRO + 1.0, dur: 1.0, mode: 'out' }] },
    ],
    shots: [
      // Establishing: wide from the door, slow push-in. The lamp's pool in a dark room, the cold window behind.
      { name: 'La stanza', t0: 0, t1: 6, focal: 24, fstop: 2.8, p0: [1.35, 1.62, 1.85], p1: [1.05, 1.55, 1.15], target: 'Lova', focus: 'Lova', shake: 0.003 },
      // Insert over the shoulder: the music project open, nothing written.
      { name: 'Schermo', t0: 6, t1: 10, focal: 50, fstop: 2, p0: [0.28, 1.28, -1.02], p1: [0.22, 1.24, -1.18], target: [0.05, 0.9, -1.74], focus: 0.75, shake: 0.003 },
      // Profile from the window side: the lamp lights the far side of his face (short side), the moon rims him.
      { name: 'Profilo', t0: 10, t1: 14.5, focal: 50, fstop: 1.8, p0: [-1.62, 1.2, -1.22], p1: [-1.55, 1.19, -1.18], target: 'Lova', lookOffset: [0, 0.06, 0], focus: 'Lova', shake: 0.002 },
      // Over the shoulder: his hand goes to SWAG; a slow push.
      { name: 'Prende SWAG', t0: 14.5, t1: 18.5, focal: 35, fstop: 2.2, p0: [0.5, 1.5, -0.35], p1: [0.38, 1.42, -0.52], target: [0.1, 0.85, -1.4], focus: 1.0, shake: 0.003 },
      // From the desk, the magazine soft in the foreground: focus racks from SWAG to him as the pendant flickers.
      { name: 'Il ciondolo si accende', t0: 18.5, t1: 22.5, focal: 35, fstop: 1.8, p0: [0.16, 1.13, -2.0], p1: [0.14, 1.13, -1.95], target: 'Lova', look: 'chest', lookOffset: [0, 0.12, 0],
        focus: [[18.5, 0.72], [20.0, 'Lova']], pull: 0.8, shake: 0.002 },
      // Close-up of the pendant: its red light grows and becomes the key; the lamp dies.
      { name: 'Luce rossa', t0: 22.5, t1: PRO, focal: 85, fstop: 2, p0: [-0.42, 1.24, -1.95], p1: [-0.4, 1.23, -1.9], target: 'Lova', look: 'chest', lookOffset: [0, -0.07, 0], focus: 'Lova', shake: 0.002 },
      // Song: "I'm doing this 4 LOVERS" — push-in on his face in red light; he breaks apart into fragments.
      { name: '4 the lovers', t0: PRO, t1: PRO + 2.0, focal: 35, fstop: 2, p0: [-0.05, 1.22, -2.02], p1: [-0.04, 1.2, -1.85], target: 'Lova', focus: 'Lova', shake: 0.004 },
    ],
  },
  // From the teleport to the arrival under the studio. Times = song time; render from song 2.0 s (frame 48): the
  // prologue covers 0–2.0.
  'undressed-auto': {
    title: 'UNDRESSED — macchina e chiamata (0:02-0:42)',
    duration: 42.6, fps: 24,
    audio: { file: 'music/undressed.wav', start: 0 },
    exposure: 1.05,
    // Low sun ahead down the boulevard (the car faces it while parked): warm, with a violet sky fill.
    light: { dir: [0.06, 0.12, -1], color: '#ffae6e', intensity: 3.2, fill: 1.2, sky: '#ffd9c2', ground: '#6a5060' },
    skipPieces: ['lova_studio', 'lova_rooftop', 'lova_villa'],
    glitches: [{ t: 2.0, dur: 0.9, amp: 1 }],
    props: [{
      name: 'car', kind: 'lova_car', glass: 0.18,
      // Closed Camaro SS parked on the east kerb, nose to the sun; peels out on "Bounce!" (15.7 s), right turn into
      // Neon Street under the monorail, stops across from the studio as the call ends.
      drive: { path: [[6.3, 150], [5.6, 130], [4.0, 90], [3.8, 30], [4.0, 0], [5.5, -10], [10, -16.5], [18, -20], [30, -23.2], [54, -23.8]],
        t0: 15.6, t1: 41.6, accel: 4.5, decel: 2.6 },
      // Kringe opens the passenger door, gets in, closes it.
      // Lova tilts the rear-view mirror; turns the key (bar 6); first gear (bar 7).
      parts: { doorR: [[0, 0], [8.5, 0], [8.85, 62], [9.8, 62], [10.3, 0]], rvm: [[7.45, [0, 0, 0]], [7.75, [4, -9, 0]]],
        key: [[11.5, [0, 0, 0]], [11.75, [0, 0, -75]], [12.2, [0, 0, -75]], [12.35, [0, 0, -60]]], gear: [[13.55, [0, 0, 0]], [13.9, [-18, 0, 10]]] },
    }],
    actors: [
      // Rematerializes in the driver seat (fragments assembling), pendant still blazing, then looks around lost.
      // 6-9 s (no vocals): he lifts his hands and looks at them, grabs the rear-view mirror with his right hand and
      // studies his new face; a man drops into the passenger seat: Lova starts, recognizes Kringe ("Kringo Wassup?"),
      // fist bump; he turns the key (bar 6), puts it in first (bar 7), and on "Bounce!" they peel out.
      { name: 'Lova', rig: 'Xbot', outfit: 'lova', clips: [{ name: 'idle' }, { name: 'headShake' }], show: [2.0],
        timeline: [{ t: 0, clip: 0 }, { t: 3.4, clip: 1, fade: 0.4 }, { t: 5.3, clip: 0, fade: 0.5 }],
        fx: [{ t: 2.0, dur: 1.1, mode: 'in' }], glow: [[2.0, 14], [3.2, 6], [5.0, 1.5], [9, 1.5]],
        look: { at: [[5.6, HANDS_AT], [6.85, HANDS_AT], [7.2, MIRROR], [8.7, MIRROR], [8.84, DOOR_R], [9.25, DOOR_R], [9.55, KRINGE_FACE],
          [10.6, KRINGE_FACE], [11.0, [-0.22, 0.8, -0.19]], [11.9, [-0.22, 0.8, -0.19]], [12.3, AHEAD], [12.75, AHEAD], [13.0, [-0.05, 0.72, 0.17]], [13.95, [-0.09, 0.71, 0.1]], [14.3, AHEAD]],
          w: [[5.45, 0], [5.95, 1], [15.4, 1], [16.2, 0]] },
        poseKeys: [{ pose: { Spine: [-7, 0, 0], Spine1: [-5, 0, 0], Neck: [-4, 0, 0] }, w: [[8.7, 0], [8.84, 1], [9.3, 1], [9.8, 0]] }],
        ride: { prop: 'car', seat: [-0.4, 0.55, 0.47], pose: POSES.drive, reach: {
          Left: [[5.6, WHEEL.Left], [6.05, [-0.6, 1.0, 0.27]], [6.45, [-0.56, 1.04, 0.24]], [6.8, [-0.6, 0.99, 0.27]], [7.25, WHEEL.Left],
            [8.7, WHEEL.Left], [8.84, [-0.6, 1.1, 0.2]], [9.4, [-0.58, 1.0, 0.25]], [9.85, WHEEL.Left]],
          Right: { at: [[5.6, WHEEL.Right], [6.05, [-0.2, 1.0, 0.27]], [6.45, [-0.24, 0.96, 0.29]], [6.8, [-0.2, 1.01, 0.26]],
            [7.45, MIRROR_GRIP], [7.75, MIRROR_GRIP], [8.7, MIRROR_GRIP], [8.84, [-0.26, 1.12, 0.2]], [9.4, [-0.26, 1.02, 0.25]],
            [9.95, [-0.05, 1.0, 0.25]], [10.4, [-0.05, 1.0, 0.25]], [10.85, WHEEL.Right], [11.3, KEY_GRIP], [12.25, KEY_GRIP], [12.6, WHEEL.Right],
            [13.0, KNOB], [13.55, KNOB], [13.9, KNOB_1ST], [14.6, KNOB_1ST], [15.0, WHEEL.Right]],
            roll: [[11.5, 0], [11.75, -75], [12.2, -75], [12.35, 0]] } } } },
      // Unseen until he opens the passenger door and drops in (8.5 s); fist bump with Lova.
      { name: 'Kringe', rig: 'Xbot', outfit: 'kringe', clips: [{ name: 'walk' }, { name: 'idle' }, { name: 'agree' }], show: [8.5],
        timeScale: 0.97 / (BEAT * 2), start: 3.6, path: [[9.4, 0.15, 160.5], [9.4, 0.15, 152.2], [7.8, 0.15, 150.4]],
        timeline: [{ t: 0, clip: 0 }, { t: 8.6, clip: 1, fade: 0.3 }, { t: 10.4, clip: 2, fade: 0.3 }, { t: 12.8, clip: 1, fade: 0.8 }],
        ride: { t0: 8.55, enter: 1.0, prop: 'car', seat: [0.4, 0.55, 0.5], pose: POSES.sit,
          reach: { Left: { at: [[9.6, [0.03, 1.0, 0.25]]], w: [[9.55, 0], [9.95, 1], [10.4, 1], [10.8, 0]] } } } },
      // The girl on the phone, in her pink bedroom (sixth floor of the white residence): sweet, then let down.
      { name: 'Ragazza', rig: 'Xbot', outfit: 'girl', clips: [{ name: 'idle' }, { name: 'sad_pose' }], show: [23.5, 41.2],
        timeline: [{ t: 0, clip: 0 }, { t: 36.7, clip: 1, fade: 1.2 }],
        at: [-41.2, 16.35, 15.7], yaw: 35, reach: { Right: [-0.11, 1.58, 0.02] } },
    ],
    shots: [
      { name: 'Macchina vuota', t0: 0, t1: 2.0, focal: 35, fstop: 2.8, p0: [10.6, 1.5, 141.4], p1: [10.4, 1.5, 141.9], target: 'car', focus: 'car', shake: 0.004 },
      // From the passenger seat: the fragments fly in and assemble into Lova at the wheel. Key from the windscreen
      // (the sun) on his short side, violet rim from the rear window.
      { name: 'Rimaterializzazione', t0: 2.0, t1: bar(3), focal: 28, fstop: 2.2, in: 'car', from: [0.35, 1.08, -0.15], to: [0.33, 1.07, -0.2], look: 'Lova', focus: 'Lova', shake: 0.003,
        rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.4 }, { type: 'rim', on: 'Lova', color: '#9a7cff', power: 1.0 }, { type: 'glow', on: 'Lova', color: '#ff1e3c', power: 0.05 }] },
      // His hands: from above the wheel, wide, hands sharp in the foreground; the focus then pulls to his face behind.
      { name: 'Le mani', t0: bar(3), t1: bar(3) + 3 * BEAT, focal: 24, fstop: 2, in: 'car', from: [-0.36, 1.15, -0.24], to: [-0.37, 1.14, -0.19], aim: [-0.4, 1.06, 0.4],
        focus: [[bar(3), 0.48], [6.35, 'Lova']], pull: 0.45, shake: 0.003,
        rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.2 }, { type: 'rim', on: 'Lova', color: '#9a7cff', power: 0.8 }] },
      // From the passenger seat: his right hand goes up and grabs the rear-view mirror, tilts it toward himself.
      { name: 'Afferra lo specchietto', t0: bar(3) + 3 * BEAT, t1: bar(4) + BEAT, focal: 28, fstop: 2.2, in: 'car', from: [0.38, 1.13, 0.25], to: [0.36, 1.13, 0.2], aim: [-0.14, 1.2, 0.2], focus: 'Lova', shake: 0.003,
        rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.2 }, { type: 'rim', on: 'Lova', color: '#9a7cff', power: 0.8 }] },
      // As soon as he holds it: close-up of his face in the mirror (flipped, framed by the housing).
      { name: 'Il viso nello specchio', t0: bar(4) + BEAT, t1: bar(4) + 3 * BEAT, mirror: true, focal: 50, fstop: 2.8, in: 'car', from: [0.005, 1.25, 0.092], to: [0.0, 1.25, 0.1], look: 'Lova', focus: 'Lova', shake: 0.002,
        rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.3 }, { type: 'rim', on: 'Lova', color: '#9a7cff', power: 0.9 }] },
      // Two-shot from the driver's side of the dash: the passenger door opens, a man drops in, Lova jumps; then he sees
      // it is Kringe: "Kringo Wassup?".
      { name: 'Lo spavento', t0: bar(4) + 3 * BEAT, t1: bar(5) + 2 * BEAT, focal: 24, fstop: 2.2, in: 'car', from: [-0.22, 1.1, -0.6], to: [-0.2, 1.1, -0.55], aim: [0.12, 1.02, 0.45], focus: 'Lova', shake: 0.004,
        rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.2 }, { type: 'rim', on: 'Kringe', color: '#ffb27a', power: 1.0 }] },
      // Through the windscreen (hood mount): the fist bump.
      { name: 'Il saluto', t0: bar(5) + 2 * BEAT, t1: bar(6), focal: 40, fstop: 2.8, in: 'car', from: [0, 1.12, -1.35], aim: [0, 1.04, 0.4], focus: 'Lova', shake: 0.002,
        rig: [{ type: 'fill', on: 'Lova', color: '#c9a0ff', power: 0.6 }] },
      // On Lova turning the key, from the passenger seat: his profile and his hand at the ignition; the dash lights up.
      { name: 'La chiave', t0: bar(6), t1: bar(7), focal: 28, fstop: 2.2, in: 'car', from: [0.3, 1.06, -0.45], to: [0.28, 1.06, -0.41], aim: [-0.3, 0.98, 0.18],
        focus: 'Lova', shake: [[11.7, 0.002], [11.85, 0.006]],
        rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.1 }, { type: 'point', on: 'car', local: [-0.3, 0.92, -0.26], color: '#ff3a5a', power: [[11.72, 0], [11.85, 0.12]] }] },
      // Low by the tunnel: his hand on the gear knob, into first.
      { name: 'La marcia', t0: bar(7), t1: bar(8), focal: 28, fstop: 2.2, in: 'car', from: [0.2, 1.05, -0.02], to: [0.19, 1.03, 0.01], aim: [-0.06, 0.71, 0.16], focusDist: 0.45, shake: 0.005,
        rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.0 }, { type: 'point', on: 'car', local: [-0.3, 0.92, -0.26], color: '#ff3a5a', power: 0.12 },
          { type: 'point', on: 'car', local: [0.12, 0.98, 0.0], color: '#ffc49a', power: 0.08 }] },
      // "FANTASTIC!": Lova at the wheel, eyes on the road, ready.
      { name: 'Pronti', t0: bar(8), t1: bar(8) + 2 * BEAT, focal: 50, fstop: 2, in: 'car', from: [0.18, 1.06, -0.62], to: [0.16, 1.06, -0.58], look: 'Lova', focus: 'Lova', shake: 0.006,
        rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.2 }, { type: 'rim', on: 'Lova', color: '#9a7cff', power: 0.8 }] },
      // Low on the road by the rear wheel: on "Bounce!" the car tears out of frame.
      { name: 'Sgommata', t0: bar(8) + 2 * BEAT, t1: bar(9), focal: 35, fstop: 2.8, p0: [4.1, 0.28, 153.8], target: [5.35, 0.4, 151.4], focusDist: 2.8, shake: 0.004 },
      // Camera car ahead, 3/4 front: on the acceleration the Camaro closes in, then the follower settles.
      { name: 'Camera car', t0: bar(9), t1: bar(11), focal: 35, fstop: 2.8, in: 'car', lag: 0.55, from: [-2.3, 1.05, -6.0], to: [-1.9, 1.0, -5.0], aim: [0, 0.9, 0], focus: 'car', shake: 0.01 },
      // Single on Lova driving, from the passenger side of the dash (still the windscreen side): sun on his short side.
      { name: 'Lova guida', t0: bar(11), t1: bar(12), focal: 50, fstop: 2, in: 'car', from: [0.18, 1.06, -0.62], look: 'Lova', focus: 'Lova', shake: 0.006,
        rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.2 }, { type: 'rim', on: 'Lova', color: '#9a7cff', power: 0.8 }] },
      // High and wide: the red car small on the palm boulevard, the follower drone catching up.
      { name: 'Drone', t0: bar(12), t1: 24.1, focal: 24, fstop: 4, in: 'car', lag: 0.8, from: [-6, 16, 20], to: [-3, 10, 9], aim: [0, 0, -14], focus: 'car', shake: 0.02 },
      // The call. Sweet: medium close-ups at eye level, eyelines meet across the split (he looks right, she left);
      // her face lit by the phone screen.
      { name: 'Chiamata — dolce', t0: 24.1, t1: bar(16), split: [
        { focal: 50, fstop: 2, in: 'car', from: [0.28, 1.1, -0.7], to: [0.24, 1.09, -0.6], look: 'Lova', focus: 'Lova', shake: 0.005,
          rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.2 }] },
        { focal: 50, fstop: 2, p0: [-39.85, 17.92, 16.45], p1: [-39.95, 17.9, 16.35], target: 'Ragazza', focus: 'Ragazza', shake: 0.003,
          rig: [{ type: 'key', on: 'Ragazza', side: 'short', color: '#ffc39a', power: 0.9 }, { type: 'glow', on: 'Ragazza', piece: 'phoneScreen', color: '#bcd6ff', power: 0.35 }] }] },
      // Closer: close-ups, tighter lenses, the world falls away.
      { name: 'Chiamata — vicini', t0: bar(16), t1: bar(19), split: [
        { focal: 85, fstop: 2, in: 'car', from: [0.12, 1.08, -0.85], to: [0.1, 1.08, -0.78], look: 'Lova', focus: 'Lova', shake: 0.006,
          rig: [{ type: 'key', on: 'Lova', side: 'short', color: '#ffb27a', power: 1.2 }] },
        { focal: 85, fstop: 1.8, p0: [-39.6, 17.95, 16.75], p1: [-39.65, 17.93, 16.65], target: 'Ragazza', focus: 'Ragazza', shake: 0.003,
          rig: [{ type: 'glow', on: 'Ragazza', piece: 'phoneScreen', color: '#bcd6ff', power: 0.45 }] }] },
      // Let down: he looks ahead at the road (eyelines break); she is seen from above and wider, alone in the room.
      { name: 'Chiamata — delusa', t0: bar(19), t1: 41.0, split: [
        { focal: 35, fstop: 2.8, in: 'car', from: [-0.4, 1.12, -1.25], to: [-0.4, 1.1, -1.12], look: 'Lova', focus: 'Lova', shake: 0.004 },
        { focal: 24, fstop: 2.8, p0: [-38.8, 18.65, 19.3], p1: [-38.75, 18.8, 19.38], target: 'Ragazza', focus: 'Ragazza', shake: 0.002,
          rig: [{ type: 'glow', on: 'Ragazza', piece: 'phoneScreen', color: '#bcd6ff', power: 0.3 }] }] },
      // Arrival: low angle, moderate wide, the car pulls up in front of the studio.
      { name: 'Arrivo sotto lo studio', t0: 41.0, t1: 42.6, focal: 35, fstop: 4, p0: [60.6, 0.45, -28.6], p1: [60.4, 0.5, -28.4], target: 'car', lag: 0.25, focus: 'car', shake: 0.005 },
    ],
  },
  // Test: Andres walks down the palm boulevard at sunset, steps on the beat. Two shots cut on the downbeat.
  'walk-test': {
    title: 'Prova camminata — boulevard al tramonto',
    duration: BAR * 4, fps: 24,
    audio: { file: 'music/undressed.wav', start: 9.149 },          // a downbeat (music/undressed.json)
    exposure: 1.05,
    light: { dir: [0.06, 0.12, -1], color: '#ffae6e', intensity: 3.2, fill: 1.2, sky: '#ffd9c2', ground: '#6a5060' },
    skipPieces: ['lova_studio', 'lova_bedroom', 'lova_rooftop'],
    actors: [{
      name: 'Andres', rig: 'Xbot', outfit: 'andres', clips: [{ name: 'walk' }],
      // One walk cycle (two steps) per two beats: 0.97 s clip → 0.882 s.
      timeScale: 0.97 / (BEAT * 2),
      path: [[-10.4, 0.15, 56], [-10.4, 0.15, 10]],
    }],
    shots: [
      { name: 'Steadicam davanti', t0: 0, t1: BAR * 2, focal: 35, fstop: 2, follow: 'Andres', from: [0.35, 1.25, 3.4], to: [0.2, 1.4, 2.7], look: 'chest', focus: 'Andres', shake: 0.012 },
      { name: 'Profilo dalla strada', t0: BAR * 2, t1: BAR * 4, focal: 85, fstop: 1.8, follow: 'Andres', from: [-4.2, 1.45, 0.9], to: [-4.2, 1.5, -0.6], look: 'head', focus: 'Andres', shake: 0.008 },
    ],
  },
};
