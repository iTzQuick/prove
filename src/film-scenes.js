// Sequences for the film set (film.html?scene=<id>). Times in seconds from the start of the sequence; audio.start is
// where the sequence begins in the song. Actor frame for camera offsets: +Z = where the actor walks, +X = his left.
const BPM = 136, BEAT = 60 / BPM, BAR = BEAT * 4;

// Bone poses on top of the motion capture (degrees, local XYZ of the Mixamo bones). Tuned on the coupe's seats.
export const POSES = {
  sit: { Spine: [-6, 0, 0], LeftUpLeg: [-85, 0, 0], RightUpLeg: [-85, 0, 0], LeftLeg: [50, 0, 0], RightLeg: [50, 0, 0], LeftFoot: [-15, 0, 0], RightFoot: [-15, 0, 0] },
};
POSES.drive = POSES.sit;
// Hands on the coupe's steering wheel (centre -0.4, 0.9, -0.1 in the car frame, rim radius 0.18, tilted back).
export const WHEEL = { Left: [-0.57, 0.93, -0.08], Right: [-0.23, 0.93, -0.08] };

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
  // UNDRESSED, episode 1 of "4 the lovers" — blocking of the opening, from the start of the song to the arrival under
  // the studio (music/undressed-storia.md). Times = song time. Lova and Kringe wear stand-in outfits until the references.
  'undressed-auto': {
    title: 'UNDRESSED — macchina e chiamata (0:00-0:42)',
    duration: 42.6, fps: 24,
    audio: { file: 'music/undressed.wav', start: 0 },
    exposure: 1.05,
    light: { dir: [0.06, 0.12, -1], color: '#ffae6e', intensity: 3.2, fill: 1.2, sky: '#ffd9c2', ground: '#6a5060' },
    skipPieces: ['lova_studio', 'lova_rooftop', 'lova_villa'],
    glitches: [{ t: 2.0, dur: 0.9, amp: 1 }],                       // teleport from the real world at 2.0 s
    props: [{
      name: 'car', kind: 'lova_car', glass: 0.18,
      // Parked on the east kerb of the boulevard, nose to the sun; peels out on "Bounce!" (15.7 s), right turn into
      // Neon Street under the monorail, stops across from the studio as the call ends.
      drive: { path: [[6.3, 150], [5.6, 130], [4.0, 90], [3.8, 30], [4.0, 0], [5.5, -10], [10, -16.5], [18, -20], [30, -23.2], [54, -23.8]],
        t0: 15.6, t1: 41.6, accel: 4.5, decel: 2.6 },
    }],
    actors: [
      { name: 'Lova', rig: 'Xbot', outfit: 'lova', clips: [{ name: 'idle' }, { name: 'headShake' }], show: [2.0],
        timeline: [{ t: 0, clip: 1 }, { t: 8.6, clip: 0, fade: 0.6 }],
        ride: { prop: 'car', seat: [-0.4, 0.55, 0.47], pose: POSES.drive, reach: WHEEL } },
      // Walks up the east sidewalk to the passenger door (arrives at "Kringo Wassup?", 9.0 s), then sits.
      { name: 'Kringe', rig: 'Xbot', outfit: 'kringe', clips: [{ name: 'walk' }, { name: 'idle' }, { name: 'agree' }], show: [3.6],
        timeScale: 0.97 / (BEAT * 2), start: 3.6, path: [[9.4, 0.15, 160.5], [9.4, 0.15, 152.2], [7.9, 0.15, 150.6]],
        timeline: [{ t: 0, clip: 0 }, { t: 9.0, clip: 2, fade: 0.2 }, { t: 12.5, clip: 1, fade: 0.8 }],
        ride: { t0: 9.0, prop: 'car', seat: [0.4, 0.55, 0.5], pose: POSES.sit } },
      // The girl on the phone, in her pink bedroom (sixth floor of the white residence): sweet, then let down.
      { name: 'Ragazza', rig: 'Xbot', outfit: 'girl', clips: [{ name: 'idle' }, { name: 'sad_pose' }], show: [23.5, 41.2],
        timeline: [{ t: 0, clip: 0 }, { t: 36.7, clip: 1, fade: 1.2 }],
        at: [-41.2, 16.35, 15.7], yaw: 35, reach: { Right: [-0.11, 1.58, 0.02] } },
    ],
    shots: [
      { name: 'Macchina vuota', t0: 0, t1: 2.0, focal: 35, fstop: 2.8, p0: [10.6, 1.5, 141.4], p1: [10.4, 1.5, 141.9], target: 'car', focus: 'car', shake: 0.004 },
      { name: 'Lova spaesato', t0: 2.0, t1: 5.3, focal: 24, fstop: 2, in: 'car', from: [0.42, 1.06, -0.15], to: [0.38, 1.05, -0.05], look: 'Lova', focus: 'Lova', shake: 0.004 },
      { name: 'Arriva Kringe', t0: 5.3, t1: 9.0, focal: 40, fstop: 2, p0: [10.6, 1.35, 145.2], p1: [10.5, 1.35, 145.8], target: 'Kringe', focus: 'Kringe', shake: 0.006 },
      { name: 'Kringo Wassup', t0: 9.0, t1: 15.6, focal: 24, fstop: 2.8, in: 'car', from: [0, 1.12, -1.3], to: [0, 1.1, -1.15], aim: [0, 1.0, 0.5], focus: 'Lova', shake: 0.004 },
      { name: 'Sgommata', t0: 15.6, t1: 19.5, focal: 24, fstop: 2.8, p0: [8.6, 0.35, 154.6], target: 'car', focus: 'car', shake: 0.012 },
      { name: 'Carrello laterale', t0: 19.5, t1: 21.8, focal: 35, fstop: 2.8, in: 'car', from: [2.6, 0.9, 0.7], to: [2.4, 0.8, -0.5], aim: [0, 0.85, 0], focus: 'car', shake: 0.02 },
      { name: 'Drone sul boulevard', t0: 21.8, t1: 24.1, focal: 24, fstop: 4, in: 'car', from: [6, 14, 16], to: [3, 9, 5], aim: [0, 0, -12], focus: 'car', shake: 0.03 },
      { name: 'Chiamata 1', t0: 24.1, t1: 29.3, split: [
        { focal: 35, fstop: 2, in: 'car', from: [-0.4, 1.12, -1.2], to: [-0.4, 1.1, -1.05], look: 'Lova', focus: 'Lova', shake: 0.006 },
        { focal: 40, fstop: 2, p0: [-39.5, 17.55, 18.6], p1: [-39.7, 17.5, 18.2], target: 'Ragazza', focus: 'Ragazza', shake: 0.004 }] },
      { name: 'Chiamata 2', t0: 29.3, t1: 34.6, split: [
        { focal: 85, fstop: 2.2, in: 'car', from: [-1.9, 1.12, -0.9], to: [-1.8, 1.1, -0.75], look: 'Lova', focus: 'Lova', shake: 0.008 },
        { focal: 85, fstop: 2, p0: [-39.9, 17.62, 17.4], p1: [-40.0, 17.6, 17.2], target: 'Ragazza', focus: 'Ragazza', shake: 0.004 }] },
      { name: 'Chiamata 3', t0: 34.6, t1: 41.0, split: [
        { focal: 28, fstop: 2, in: 'car', from: [0.32, 1.1, 0.05], to: [0.28, 1.08, -0.05], look: 'Lova', focus: 'Lova', shake: 0.005 },
        { focal: 28, fstop: 2, p0: [-42.4, 17.3, 18.1], p1: [-42.2, 17.35, 17.8], target: 'Ragazza', focus: 'Ragazza', shake: 0.004 }] },
      { name: 'Arrivo sotto lo studio', t0: 41.0, t1: 42.6, focal: 28, fstop: 4, p0: [63, 3.6, -29.5], p1: [62.5, 3.2, -29.2], target: 'car', focus: 'car', shake: 0.01 },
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
