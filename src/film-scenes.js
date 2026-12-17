// Sequences for the film set (film.html?scene=<id>). Times in seconds from the start of the sequence; audio.start is
// where the sequence begins in the song. Actor frame for camera offsets: +Z = where the actor walks, +X = his left.
const BPM = 136, BEAT = 60 / BPM, BAR = BEAT * 4;

export const SCENES = {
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
