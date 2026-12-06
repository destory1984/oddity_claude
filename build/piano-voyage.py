# -*- coding: utf-8 -*-
"""Writes src/core/pianoVoyage.js: the notes of the piano tune 고요한 항해, bar by bar.

  python -P build/piano-voyage.py

A slow jazz ballad in B minor, written new (the user, 2026-12-06: a piece from a 1989 guitar
instrumental; its melody is not used, only the manner; of two trial takes in
assets/codex/bgm/jazz1.py "가로 넣어", the piano alone): minor ninth and eleventh chords, the tune
and the chords played together with a soft comping stab, notes slid into from a half step below,
the last part with the tune in octaves. No drums.

The game's tune is 16 bars of 8 s (128 s): 32 measures at 60 a minute: two of chords alone, the
eight of the first part, the eight of the second, the first again in octaves, the second's last
four in octaves, the closing chord and a bar for it to ring.
Each note: [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the chord at a
measure's head, c the bass's fifth and the comping stab, m melody and its slides, u the melody's
lower octave).
"""
import io, json, os, random, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAR_S = 8
BEAT = 1.0
BAR = BEAT * 4

def midi(n):
    l, m, o = re.match(r'([A-G])([#b]?)(\d)', n).groups()
    return 12 * (int(o) + 1) + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[l] + {'#': 1, 'b': -1, '': 0}[m]

CH = {
    'Bm9':     ('B1', 'A3 D4 F#4 C#5'),
    'Gmaj7#11': ('G2', 'F#3 B3 C#4 E4'),
    'Em9':     ('E2', 'G3 D4 F#4 B4'),
    'F#7b9':   ('F#2', 'E3 A#3 C#4 G4'),
    'Dmaj9':   ('D2', 'F#3 C#4 E4 A4'),
    'C#m7b5':  ('C#2', 'B3 E4 G4'),
    'F#7':     ('F#2', 'E3 A#3 C#4'),
    'Gmaj9':   ('G2', 'F#3 B3 D4 A4'),
    'F#m7':    ('F#2', 'E3 A3 C#4'),
    'A13':     ('A2', 'G3 C#4 F#4'),
    'Em7':     ('E2', 'G3 B3 D4'),        # not Gmaj7: GPT heard the 7 chords from Autumn Leaves' first phrase
    'Bend':    ('B1', 'F#2 A3 D4 F#4 C#5'),
}
t = 1 / 3
# Bars: (chords with their beat, melody as (beat, note, beats held, slid into from)).
A = [
    ([(0, 'Bm9')],                  [(2 * t, 'F#4', t, None), (1, 'B4', 1, 'A#4'), (2, 'D5', 2 * t, None), (2 + 2 * t, 'C#5', 1 + t, None)]),
    ([(0, 'Gmaj7#11')],             [(0, 'B4', 1.5, None), (1.5, 'A4', 0.5, None), (2, 'F#4', 2, None)]),
    ([(0, 'Em9')],                  [(2 * t, 'G4', t, None), (1, 'B4', 1, None), (2, 'D5', 1, 'C#5'), (3, 'F#5', 1, None)]),
    ([(0, 'F#7b9')],                [(0, 'E5', 1.5, None), (1.5, 'D5', 0.5, None), (2, 'C#5', 1, None), (3, 'A#4', 1, None)]),
    ([(0, 'Dmaj9')],                [(0, 'A4', 2 * t, None), (2 * t, 'C#5', t, None), (1, 'E5', 2, 'D#5'), (3, 'F#5', 1, None)]),
    ([(0, 'C#m7b5'), (2, 'F#7')],   [(0, 'E5', 1, None), (1, 'D5', 2 * t, None), (1 + 2 * t, 'B4', t, None), (2, 'A#4', 2, None)]),
    ([(0, 'Bm9')],                  [(0, 'C#5', 1, 'C5'), (1, 'D5', 1, None), (2, 'F#5', 2, None)]),
    ([(0, 'Bm9')],                  [(0, 'E5', 1, None), (1, 'D5', 1, None), (2, 'B4', 2, None)]),
]
B = [
    ([(0, 'Gmaj9')],                [(0, 'F#5', 2, 'F5'), (2, 'E5', 2 * t, None), (2 + 2 * t, 'D5', 1 + t, None)]),
    ([(0, 'F#m7')],                 [(0, 'C#5', 1, None), (1, 'E5', 1, None), (2, 'A5', 2, None)]),
    ([(0, 'Em9')],                  [(0, 'G5', 1.5, None), (1.5, 'F#5', 0.5, None), (2, 'D5', 2, None)]),
    ([(0, 'A13')],                  [(0, 'C#5', 1, None), (1, 'E5', 1, None), (2, 'F#5', 1, None), (3, 'G5', 1, None)]),
    ([(0, 'Dmaj9')],                [(0, 'F#5', 2, None), (2, 'A5', 2, 'G#5')]),
    ([(0, 'Em7')],                  [(0, 'B5', 1, None), (1, 'A5', 2 * t, None), (1 + 2 * t, 'F#5', t, None), (2, 'D5', 2, None)]),
    ([(0, 'C#m7b5')],               [(0, 'E5', 1, None), (1, 'G5', 1, None), (2, 'F#5', 1, None), (3, 'E5', 1, None)]),
    ([(0, 'F#7b9')],                [(0, 'D5', 1, None), (1, 'C#5', 1, None), (2, 'A#4', 2, None)]),
]
INTRO = [([(0, 'Bm9')], []), ([(0, 'Gmaj7#11')], [])]
TUNE = INTRO + A + B + A + B[4:] + [([(0, 'Bend')], [(1, 'F#5', 3, None)]), ([], [])]
assert len(TUNE) == 32
OUT = []
rnd = random.Random(3)
def P(at, m, v, L, role): OUT.append((max(0, at), m, v, min(7, L), role))
for k, (chords, mel) in enumerate(TUNE):
    s = k * BAR
    last = k == 30
    octaves = 18 <= k < 30
    lift = 0.85 + (0.1 if k >= 2 else 0) + (0.08 if k >= 10 else 0) + (0.1 if octaves else 0)
    for j, (beat, c) in enumerate(chords):
        bass, voc = CH[c]
        at = s + beat * BEAT
        span = (4 - beat) if j == len(chords) - 1 else (chords[j + 1][0] - beat)
        notes = [midi(v) for v in voc.split()]
        if last:
            P(at, midi(bass), 0.45, 7, 'b')
            for q, m in enumerate(notes): P(at + 0.1 * q, m, 0.2, 7, 'h')
            continue
        P(at, midi(bass), 0.48 * lift, span * BEAT + 0.4, 'b')
        if span >= 4: P(at + 2 * BEAT, midi(bass) + 7, 0.2 * lift, 2 * BEAT, 'c')
        for q, m in enumerate(notes): P(at + 0.02 + 0.05 * q, m, 0.2 * lift, span * BEAT + 0.3, 'h')
        # A soft stab on the last third of beat two, as a guitar's comping.
        if span >= 4:
            for q, m in enumerate(notes[1:]): P(at + 1 + 2 * t + 0.02 * q, m, 0.1 * lift, 0.9, 'c')
    for beat, nm, held, slide in mel:
        when = s + beat * BEAT + (rnd.random() - 0.5) * 0.04
        v = (0.42 + 0.08 * rnd.random()) * lift
        m = midi(nm)
        if slide: P(when - 0.09, midi(slide), v * 0.5, 0.13, 'm')
        P(when, m, v, held * BEAT + 1.0, 'm')
        if octaves: P(when + 0.012, m - 12, v * 0.6, held * BEAT + 0.8, 'u')

bars = [[] for _ in range(16)]
for (at, n, v, L, role) in sorted(OUT):
    k = min(15, int((at + 0.005) // BAR_S))
    bars[k].append([round(max(0, at - BAR_S * k), 3), n, round(v, 2), round(L, 2), role])
lines = ',\n'.join('  ' + json.dumps(b, separators=(',', ':')).replace('"', "'") for b in bars)
js = ("// Made by build/piano-voyage.py: do not edit by hand. The piano tune 고요한 항해, sixteen bars:\n"
      "// each note [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the chord at a\n"
      "// measure's head, c the bass's fifth and the comping stab, m melody and its slides, u the\n"
      "// melody's lower octave).\n"
      "export const VOYAGE = [\n" + lines + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoVoyage.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', len(js), 'bytes', [len(b) for b in bars])
