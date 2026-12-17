#!/usr/bin/env python3
"""Mette a tempo un testo scritto: ogni riga riceve inizio e fine nella canzone.

Uso: python3 tools/lyrics-align.py canzone.wav testo.txt [--out music/<nome>-testo.json] [--model medium]
Il riconoscimento vocale (faster-whisper, parole con i tempi, senza filtro pause) serve solo a sapere QUANDO
cade ogni parola: le parole giuste sono quelle del testo. Le parole del testo vengono abbinate a quelle
riconosciute per somiglianza (difflib), le righe senza abbinamenti prendono i tempi per interpolazione.
"""
import argparse, difflib, json, re, subprocess, sys, unicodedata
import numpy as np

norm = lambda w: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', w.lower()).encode('ascii', 'ignore').decode())

def words_of(audio, model, prompt):
    from faster_whisper import WhisperModel
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', audio, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    m = WhisperModel(model, device='cpu', compute_type='int8')
    segs, _ = m.transcribe(a, language='it', initial_prompt=prompt, word_timestamps=True, vad_filter=False,
                           condition_on_previous_text=False, beam_size=5)
    out = []
    for s in segs:
        for w in s.words or []:
            out.append((norm(w.word), w.start, w.end, w.word.strip()))
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('audio'); ap.add_argument('lyrics'); ap.add_argument('--out'); ap.add_argument('--model', default='medium')
    a = ap.parse_args()
    lines = [l.strip() for l in open(a.lyrics) if l.strip()]
    lw = [(i, norm(w)) for i, l in enumerate(lines) for w in l.split() if norm(w)]
    rec = [w for w in words_of(a.audio, a.model, ' '.join(lines[:12])) if w[0]]
    print(f'{len(rec)} parole riconosciute, {len(lw)} nel testo', file=sys.stderr)
    # Fuzzy alignment on the word sequences.
    sm = difflib.SequenceMatcher(None, [w for _, w in lw], [r[0] for r in rec], autojunk=False)
    t = [None] * len(lw)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): t[blk.a + k] = (rec[blk.b + k][1], rec[blk.b + k][2])
    # Near-misses inside replaced spans: pair by similarity.
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag != 'replace': continue
        for i in range(i1, i2):
            best = max(range(j1, j2), key=lambda j: difflib.SequenceMatcher(None, lw[i][1], rec[j][0]).ratio())
            if difflib.SequenceMatcher(None, lw[i][1], rec[best][0]).ratio() > 0.6: t[i] = (rec[best][1], rec[best][2])
    # Keep times increasing, interpolate the gaps.
    known = [k for k in range(len(t)) if t[k]]
    last = -1
    for k in known:
        if t[k][0] < last: t[k] = None
        else: last = t[k][0]
    known = [k for k in range(len(t)) if t[k]]
    for k in range(len(t)):
        if t[k]: continue
        p = max([q for q in known if q < k], default=None); n = min([q for q in known if q > k], default=None)
        if p is not None and n is not None:
            f = (k - p) / (n - p); s = t[p][1] + f * (t[n][0] - t[p][1]); t[k] = (s, s + 0.25)
        elif p is not None: t[k] = (t[p][1] + 0.3 * (k - p), t[p][1] + 0.3 * (k - p) + 0.25)
        elif n is not None: t[k] = (max(0, t[n][0] - 0.3 * (n - k)), max(0, t[n][0] - 0.3 * (n - k)) + 0.25)
    res = []
    for i, l in enumerate(lines):
        ks = [k for k, (li, _) in enumerate(lw) if li == i]
        matched = sum(1 for k in ks if k in known)
        res.append({'line': i + 1, 'text': l, 'start': round(t[ks[0]][0], 2), 'end': round(t[ks[-1]][1], 2), 'sure': round(matched / max(1, len(ks)), 2)})
        print(f"{res[-1]['start']:6.2f}–{res[-1]['end']:6.2f}  {'  ' if res[-1]['sure'] >= 0.5 else '? '}{l}", file=sys.stderr)
    out = a.out or re.sub(r'\.txt$', '', a.lyrics) + '.json'
    json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1)
    print('→', out, file=sys.stderr)

if __name__ == '__main__':
    main()
