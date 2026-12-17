#!/usr/bin/env python3
"""Analisi di una canzone per il videoclip: tempo (BPM), battute, sezioni, energia e testo con i tempi.

Uso:
  pip install -r tools/requirements-audio.txt          # una volta (librosa, faster-whisper, soundfile)
  python3 tools/song-analyze.py canzone.wav [--out music/<nome>.json] [--model large-v3] [--lang it]
          [--prompt "parole difficili: mi hermano, Andres, ..."] [--no-lyrics]

Scrive un JSON con:
  duration, bpm, beats[] (s), downbeats[] (ogni 4 battute), bars (n.),
  energy[] (RMS ogni 0,5 s, 0..1), sections[] ({start, end, energy, label}),
  lyrics[] ({start, end, text, words:[{start,end,word}]}).
Note:
  - Il testo misto (italiano con inglese e spagnolo) va trascritto con --lang it e un --prompt con le parole
    note: la lingua indicata non traduce, dice solo la lingua principale. Senza --lang il rilevamento automatico
    sbaglia spesso sui pezzi multilingua.
  - Se l'utente dà il testo scritto, quello vale più della trascrizione: usa i tempi di qui e le parole sue.
  - I modelli Whisper si scaricano da huggingface.co la prima volta (large-v3 ≈ 3 GB, medium ≈ 1,5 GB).
"""
import argparse, json, os, subprocess, sys, tempfile

import numpy as np


def load_mono16(path):
    """Audio mono 16 kHz come float32 (via ffmpeg: legge wav, mp3, m4a, ...)."""
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def analyse_music(path):
    import librosa
    y, sr = librosa.load(path, sr=22050, mono=True)
    dur = len(y) / sr
    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
    beats = librosa.frames_to_time(beat_frames, sr=sr)
    bpm = float(np.atleast_1d(tempo)[0])
    # Energy every 0.5 s, normalised.
    rms = librosa.feature.rms(y=y)[0]
    t = librosa.times_like(rms, sr=sr)
    energy = []
    for s in np.arange(0, dur, 0.5):
        m = (t >= s) & (t < s + 0.5)
        energy.append(float(rms[m].mean()) if m.any() else 0.0)
    mx = max(energy) or 1
    energy = [round(e / mx, 3) for e in energy]
    # Sections: timbre/harmony segmentation, snapped to the nearest beat.
    feat = np.vstack([librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13), librosa.feature.chroma_cqt(y=y, sr=sr)])
    k = max(4, min(12, int(dur / 12)))
    bounds = librosa.frames_to_time(librosa.segment.agglomerative(feat, k), sr=sr).tolist() + [dur]
    snap = lambda x: float(beats[np.argmin(np.abs(beats - x))]) if len(beats) else x
    cuts = sorted({round(snap(b), 2) for b in bounds[1:-1]} | {0.0, round(dur, 2)})
    sections = []
    for a, b in zip(cuts, cuts[1:]):
        if b - a < 1.0:
            continue
        seg = energy[int(a * 2):max(int(a * 2) + 1, int(b * 2))]
        e = float(np.mean(seg)) if seg else 0.0
        sections.append({'start': a, 'end': b, 'energy': round(e, 3)})
    for s in sections:
        s['label'] = 'silence' if s['energy'] < 0.08 else 'low' if s['energy'] < 0.45 else 'mid' if s['energy'] < 0.7 else 'high'
    return {
        'duration': round(dur, 2), 'bpm': round(bpm, 2), 'beatSeconds': round(60 / bpm, 4) if bpm else None,
        'beats': [round(float(b), 3) for b in beats], 'downbeats': [round(float(b), 3) for b in beats[::4]],
        'bars': len(beats) // 4, 'energy': energy, 'energyStep': 0.5, 'sections': sections,
    }


def transcribe(path, model, lang, prompt):
    from faster_whisper import WhisperModel
    audio = load_mono16(path)
    m = WhisperModel(model, device='cpu', compute_type='int8')
    segs, info = m.transcribe(audio, beam_size=5, language=lang, initial_prompt=prompt, word_timestamps=True,
                              vad_filter=True, condition_on_previous_text=False)
    out = []
    for s in segs:
        out.append({'start': round(s.start, 2), 'end': round(s.end, 2), 'text': s.text.strip(),
                    'words': [{'start': round(w.start, 2), 'end': round(w.end, 2), 'word': w.word.strip()} for w in (s.words or [])]})
        print(f'[{s.start:6.1f}-{s.end:6.1f}] {s.text.strip()}', file=sys.stderr)
    return {'language': info.language, 'model': model, 'lyrics': out}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('audio')
    ap.add_argument('--out')
    ap.add_argument('--model', default='large-v3')
    ap.add_argument('--lang', default=None)
    ap.add_argument('--prompt', default=None)
    ap.add_argument('--no-lyrics', action='store_true')
    a = ap.parse_args()
    name = os.path.splitext(os.path.basename(a.audio))[0]
    out = a.out or os.path.join(os.path.dirname(__file__), '..', 'music', f'{name}.json')
    res = {'source': os.path.basename(a.audio), **analyse_music(a.audio)}
    print(f"{res['duration']} s · {res['bpm']} BPM · {res['bars']} battute · {len(res['sections'])} sezioni", file=sys.stderr)
    for s in res['sections']:
        print(f"  {s['start']:6.1f}–{s['end']:6.1f}  {s['label']:7s} {'#' * int(s['energy'] * 30)}", file=sys.stderr)
    if not a.no_lyrics:
        res.update(transcribe(a.audio, a.model, a.lang, a.prompt))
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out, 'w') as f:
        json.dump(res, f, ensure_ascii=False, indent=1)
    print('→', os.path.abspath(out), file=sys.stderr)


if __name__ == '__main__':
    main()
