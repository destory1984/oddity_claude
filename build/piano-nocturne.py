# -*- coding: utf-8 -*-
"""Writes src/core/pianoNocturne.js: the notes of the piano tune 별빛 녹턴, bar by bar.

  python -P build/piano-nocturne.py

One of five variations on 별밤 피아노 (the user, 2026-12-04: "너무 똑같은 곡만 들으니까,
지루하네.. 변주로 5곡 더", then of the fourth, "4 녹턴은 게임에 넣어"). D flat major, sixteen
bars of 8 s, no drums: each bar's chord spread slowly and wide from the bass up, two high chord
notes touched late in the bar, three long melody notes, each echoed an octave up two thirds of a
second later. Written in F and moved down four semitones. Each note: [second in its bar, MIDI
note, volume, seconds held, role]; role b bass, h the chord, c the high touches and the echoes,
m melody.
"""
import io, json, os, random, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHIFT = -4
SWING = 0.66


def mid(n):
    l, m, o = re.match(r'([A-G])([#b]?)(\d)', n).groups()
    return 12 * (int(o) + 1) + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[l] + {'#': 1, 'b': -1, '': 0}[m]


# Chords in F: bass and the notes above it, low to high.
CH = {'Bb': ('Bb2', 'A3 D4 E4 A4'), 'C': ('C3', 'Bb3 D4 G4 A4'), 'F': ('F2', 'A3 E4 G4 C5'), 'Gm': ('G2', 'Bb3 F4 A4 D5'),
      'Am': ('A2', 'G3 C4 E4 A4'), 'Dm': ('D3', 'C4 F4 A4 E5'), 'A7': ('A2', 'G3 C#4 E4 Bb4'), 'Eb': ('Eb3', 'G3 D4 F4 Bb4'),
      'Db': ('Db3', 'Ab3 C4 F4 Ab4'), 'Bbm': ('Bb2', 'G3 Db4 F4 Bb4'), 'Fend': ('F2', 'C3 A3 E4 G4 C5')}
# Where the melody notes fall in a bar (seconds).
RH = {'l': [1, 3, 5], 't': [1, 4], 'e': [1, 2, 3]}
TUNE = """Bb l A5 G5 D5|F l E5 G5 C6|Gm l D6 A5 F5|Dm t E5 A5
Bb l A5 G5 E5|C l D5 G5 A5|Am l C6 G5 E5|Dm t F5 D5
Db l Ab5 C6 Eb6|Eb l D6 Bb5 G5|F l A5 C6 G5|A7 t E5 C#5
Bb l D5 A5 G5|Bbm l F5 Bb5 Db6|C l C6 A5 G5|Fend e A5 C6 F6"""

rnd = random.Random(11)
OUT = []


def P(n, t, v, L, role):
    OUT.append((k, max(0.0, t), n + SHIFT, v, min(7.0, L), role))


for k, line in enumerate(TUNE.replace('\n', '|').split('|')):
    p = line.split()
    bass, chord = CH[p[0]]
    mel = list(zip(RH[p[1]], p[2:]))
    b = mid(bass)
    cn = [mid(c) for c in chord.split()]
    part = k // 4
    lift = 1 + (0.1 if part == 2 else 0) + (0.25 if part == 3 else 0)
    J = lambda: (rnd.random() - 0.5) * 0.03
    if k == 15:   # the last chord, rolled slowly, and the tune rising to the tonic
        P(b, 0, 0.6 * lift, 7, 'b')
        for j, m in enumerate(cn): P(m, 0.02 + 0.12 * j, 0.3 * lift, 7, 'h')
        for at, n in mel: P(mid(n), at + J(), 0.47 * lift, 7, 'm')
        continue
    P(b, 0, 0.5 * lift, 7, 'b')
    P(b + 12, 0.14, 0.22 * lift, 7, 'b')
    for j, m in enumerate(cn): P(m, 0.28 + 0.14 * j, 0.26 * lift, 7, 'h')
    P(cn[-1] + 12, 6 + J(), 0.13 * lift, 5, 'c')
    P(cn[-2] + 12, 7 + J(), 0.11 * lift, 4, 'c')
    for at, n in mel:
        w = at + J() * 2
        P(mid(n), w, (0.44 + 0.08 * rnd.random()) * lift, 6, 'm')
        P(mid(n) + 12, w + SWING, 0.15 * lift, 5, 'c')

bars = [[] for _ in range(16)]
for (k, t, n, v, L, role) in sorted(OUT, key=lambda x: (x[0], x[1])):
    bars[k].append([round(t, 2), n, round(v, 2), round(L, 1), role])
lines = ',\n'.join('  ' + json.dumps(b, separators=(',', ':')).replace('"', "'") for b in bars)
js = ("// Made by build/piano-nocturne.py: do not edit by hand. The piano tune 별빛 녹턴, sixteen bars:\n"
      "// each note [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the chord,\n"
      "// c the high touches and the melody's echo an octave up, m melody).\n"
      "export const NOCTURNE = [\n" + lines + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoNocturne.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', len(js), 'bytes')
