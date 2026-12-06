# -*- coding: utf-8 -*-
"""Writes src/core/pianoDream.js: the notes of the piano tune 꿈결, bar by bar.

  python -P build/piano-dream.py

A slow dreamy piece in D major, written new (the user, 2026-12-06: a piece from a 2016 dream-pop
song; its melody is not used, only the manner; of two trial takes in assets/codex/bgm/dream1.py
"가", the piano alone): a guitar-like figure of eighths that never stops over a plain four-chord
loop, a hushed tune in a narrow range played an octave above the figure and softly at its own
height. No drums.

The game's tune is 16 bars of 8 s (128 s): 44 bars at 0.7273 s a beat (82.5 a minute).
Each note: [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the figure's
first note in a bar, c the rest of the figure and the bass's second note, m melody, u the
melody's soft double at the figure's height).
"""
import io, json, os, random, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAR_S = 8
BEAT = BAR_S * 16 / (44 * 4)
BAR = BEAT * 4
E8 = BEAT / 2

def midi(n):
    l, m, o = re.match(r'([A-G])([#b]?)(\d)', n).groups()
    return 12 * (int(o) + 1) + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[l] + {'#': 1, 'b': -1, '': 0}[m]

# Bass, then the notes the figure of eighths runs through (low to high).
CH = {
    'Dmaj7':  ('D2', 'A3 D4 F#4 C#5'),
    'Bm7':    ('B1', 'A3 C#4 D4 A4'),
    'Gmaj9':  ('G2', 'B3 D4 F#4 A4'),
    'Asus':   ('A2', 'A3 D4 E4 A4'),
    'A':      ('A2', 'A3 C#4 E4 A4'),
    'Bm9':    ('B1', 'A3 D4 F#4 C#5'),
    'Gmaj7':  ('G2', 'B3 D4 F#4 B4'),
    'Em9':    ('E2', 'G3 D4 F#4 B4'),
    'A7sus':  ('A2', 'G3 D4 E4 A4'),
    'Dadd9':  ('D2', 'A3 D4 E4 F#4'),
}
# (The second chord was F#m7 in the trial; Bm7 here, so the loop is not I-iii-IV-V, the order of
# a much-litigated 1973 song: GPT, assets/codex/bgm/dream1-check-answer.md.)
LOOP = ['Dmaj7', 'Bm7', 'Gmaj9', 'Asus']
BRIDGE = ['Bm9', 'Gmaj7', 'Em9', 'A7sus']
# The figure: eight eighths over the four notes, the same every bar, like a picked guitar.
FIG = [0, 2, 3, 1, 2, 3, 2, 1]
# Hushed phrases, one bar each: (beat, note, beats held).
V1 = [[(1, 'F#4', 1), (2, 'A4', 1.5), (3.5, 'F#4', 0.5)],
      [(0, 'E4', 2), (2.5, 'C#4', 1.5)],
      [(1, 'D4', 1), (2, 'F#4', 1), (3, 'A4', 1)],
      [(0, 'B4', 1.5), (1.5, 'A4', 2.5)]]
V2 = [[(1, 'A4', 1), (2, 'B4', 1), (3, 'A4', 1)],
      [(0, 'F#4', 2), (2.5, 'E4', 1.5)],
      [(1, 'D4', 0.5), (1.5, 'E4', 0.5), (2, 'F#4', 2)],
      [(0, 'E4', 4)]]
VB = [[(0, 'F#4', 1.5), (1.5, 'D4', 0.5), (2, 'C#4', 2)],
      [(0, 'D4', 1), (1, 'F#4', 1), (2, 'B4', 2)],
      [(0, 'A4', 1.5), (1.5, 'G4', 0.5), (2, 'F#4', 2)],
      [(0, 'E4', 2), (2, 'A4', 2)]]
# The song in the game: the loop alone, two verses, bridge, two verses, the loop alone, bridge,
# two verses, the loop fading and the closing chord: 44 bars.
INST = [(c, []) for c in LOOP]
TUNE = (INST + list(zip(LOOP, V1)) + list(zip(LOOP, V2)) + list(zip(BRIDGE, VB)) + list(zip(LOOP, V1)) + list(zip(LOOP, V2))
        + INST + list(zip(BRIDGE, VB)) + list(zip(LOOP, V1)) + list(zip(LOOP, V2)) + INST[:3] + [('Dadd9', [])])
assert len(TUNE) == 44
OUT = []
rnd = random.Random(5)
def P(at, m, v, L, role): OUT.append((max(0, at), m, v, min(7, L), role))
for k, (c, mel) in enumerate(TUNE):
    s = k * BAR
    last = k == len(TUNE) - 1
    lift = 0.85 + (0.08 if k >= 4 else 0) + (0.1 if 12 <= k < 24 or 28 <= k < 40 else 0)
    bass, voc = CH[c]
    notes = [midi(v) for v in voc.split()]
    if last:
        P(s, midi(bass), 0.42, 7, 'b')
        for q, m in enumerate(notes): P(s + 0.2 * q, m, 0.16, 7, 'h')
        continue
    P(s, midi(bass), 0.42 * lift, BAR + 0.4, 'b')
    if k % 2: P(s + 2.5 * BEAT, midi(bass), 0.22 * lift, 1.5 * BEAT, 'c')
    for q, f in enumerate(FIG):
        P(s + q * E8 + (rnd.random() - 0.5) * 0.015, notes[f], (0.15 if q % 2 else 0.18) * lift, 1.6, 'h' if q == 0 else 'c')
    for beat, nm, held in mel:
        when = s + beat * BEAT + (rnd.random() - 0.5) * 0.04
        v = (0.33 + 0.06 * rnd.random()) * lift
        P(when, midi(nm) + 12, v, held * BEAT + 1.0, 'm')            # the tune an octave above the figure
        P(when + 0.02, midi(nm), v * 0.35, held * BEAT + 0.6, 'u')   # and softly at its own height

bars = [[] for _ in range(16)]
for (at, n, v, L, role) in sorted(OUT):
    k = min(15, int((at + 0.005) // BAR_S))
    bars[k].append([round(max(0, at - BAR_S * k), 3), n, round(v, 2), round(L, 2), role])
lines = ',\n'.join('  ' + json.dumps(b, separators=(',', ':')).replace('"', "'") for b in bars)
js = ("// Made by build/piano-dream.py: do not edit by hand. The piano tune 꿈결, sixteen bars: each note\n"
      "// [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the figure's first note in a\n"
      "// bar, c the rest of the figure and the bass's second note, m melody, u its soft double below).\n"
      "export const DREAM = [\n" + lines + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoDream.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', len(js), 'bytes', [len(b) for b in bars])
