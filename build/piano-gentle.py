# -*- coding: utf-8 -*-
"""Writes src/core/pianoGentle.js: the notes of the piano tune 다정한 밤, bar by bar.

  python -P build/piano-gentle.py

A tender slow piece in E major, written new (the user, 2026-12-06: a piano piece from a 1983
guitar instrumental, its melody not used, only the manner; of the two trial takes in
assets/codex/bgm/gentle1.py "가로 게임에 넣어"): a lilting 12/8, the chord picked in triplets
like a guitar, soft major-seventh and add-nine chords, the tune doubled a sixth below like a
guitar's double stops, hammer-ons from a whole step below, bell-like high notes at the end.

The game's tune is 16 bars of 8 s (128 s), so the 20 measures of the trial become 26 at 1.2308 s
a beat: two measures of the chords picked alone, the 16 measures, the bridge (measures 13 to 16)
again, and the last four. Each note: [second in its bar, MIDI note, volume, seconds held, role]
(b bass, h the chord's first note and the picked notes on the beat, c the other picked notes,
m melody and its hammer-ons, u the sixth below and the closing bells).
"""
import io, json, os, random, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAR_S = 8
BEAT = BAR_S * 16 / 104      # 26 measures of 4 beats in 128 s
BAR = BEAT * 4
T3 = BEAT / 3

def midi(n):
    l, m, o = re.match(r'([A-G])([#b]?)(\d)', n).groups()
    return 12 * (int(o) + 1) + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[l] + {'#': 1, 'b': -1, '': 0}[m]

CH = {
    'Emaj9':  ('E2', 'B3 D#4 F#4 G#4'),
    'G#m7':   ('G#2', 'F#3 B3 D#4'),
    'Amaj7':  ('A2', 'G#3 C#4 E4'),
    'B7sus':  ('B1', 'A3 E4 F#4'),
    'B7':     ('B1', 'A3 D#4 F#4'),
    'C#m9':   ('C#2', 'E3 B3 D#4'),
    'Aadd9':  ('A2', 'E3 B3 C#4'),
    'Bsus':   ('B1', 'F#3 E4'),
    'B':      ('B1', 'F#3 D#4'),
    'F#m9':   ('F#2', 'A3 E4 G#4'),
    'Am6':    ('A2', 'C4 E4 F#4'),
    'E/G#':   ('G#2', 'E3 B3 D#4'),
    'F#m7':   ('F#2', 'E3 A3 C#4'),
    'E69':    ('E2', 'B2 F#3 C#4 G#4'),
}
t = 1 / 3
# Bars: (chords with their beat, melody as (beat, note, beats held, hammer-on from a whole step below)).
S = [
    ([(0, 'Emaj9')],             [(2 * t, 'B4', t, 0), (1, 'G#5', 1 + t, 1), (2 + t, 'F#5', t, 0), (2 + 2 * t, 'E5', 1 + t, 0)]),
    ([(0, 'G#m7')],              [(2 * t, 'D#5', t, 0), (1, 'F#5', 1, 1), (2, 'D#5', 2 * t, 0), (2 + 2 * t, 'B4', 1 + t, 0)]),
    ([(0, 'Amaj7')],             [(0, 'C#5', 2 * t, 0), (2 * t, 'E5', t, 0), (1, 'G#5', 1.5, 0), (2 + 2 * t, 'A5', t, 0), (3, 'G#5', 1, 0)]),
    ([(0, 'B7sus'), (2, 'B7')],  [(0, 'F#5', 1, 1), (1, 'E5', 2 * t, 0), (1 + 2 * t, 'D#5', 2 + t, 0)]),
    ([(0, 'C#m9')],              [(2 * t, 'G#4', t, 0), (1, 'D#5', 1 + t, 1), (2 + t, 'E5', t, 0), (2 + 2 * t, 'G#5', 1 + t, 0)]),
    ([(0, 'G#m7')],              [(0, 'F#5', 2 * t, 0), (2 * t, 'D#5', t, 0), (1, 'B4', 2, 0), (3, 'C#5', 1, 0)]),
    ([(0, 'Aadd9')],             [(0, 'B4', 1, 1), (1, 'C#5', 2 * t, 0), (1 + 2 * t, 'E5', t, 0), (2, 'F#5', 2, 1)]),
    ([(0, 'Bsus'), (2, 'B')],    [(0, 'E5', 1, 0), (1, 'D#5', 3, 0)]),
    ([(0, 'Emaj9')],             [(2 * t, 'E5', t, 0), (1, 'B5', 1 + t, 1), (2 + t, 'G#5', t, 0), (2 + 2 * t, 'F#5', 1 + t, 0)]),
    ([(0, 'G#m7')],              [(0, 'G#5', 2 * t, 0), (2 * t, 'F#5', t, 0), (1, 'D#5', 1, 0), (2, 'B4', 2, 0)]),
    ([(0, 'Amaj7')],             [(0, 'C#5', 2 * t, 0), (2 * t, 'E5', t, 0), (1, 'A5', 1 + t, 1), (2 + t, 'G#5', t, 0), (2 + 2 * t, 'E5', 1 + t, 0)]),
    ([(0, 'Bsus'), (2, 'B')],    [(0, 'F#5', 2, 1), (2, 'D#5', 2, 0)]),
    ([(0, 'F#m9')],              [(0, 'A5', 1, 0), (1, 'G#5', 2 * t, 0), (1 + 2 * t, 'F#5', t, 0), (2, 'C#5', 2, 1)]),
    ([(0, 'G#m7')],              [(0, 'B5', 1, 1), (1, 'G#5', 2 * t, 0), (1 + 2 * t, 'F#5', t, 0), (2, 'D#5', 2, 0)]),
    ([(0, 'Amaj7')],             [(0, 'E5', 2 * t, 0), (2 * t, 'G#5', t, 0), (1, 'C#6', 2, 1), (3, 'B5', 1, 0)]),
    ([(0, 'Am6')],               [(0, 'C6', 1.5, 0), (1.5, 'A5', 0.5, 0), (2, 'F#5', 2, 0)]),
    ([(0, 'E/G#')],              [(0, 'G#5', 1, 0), (1, 'B5', 1, 0), (2, 'E6', 2, 1)]),
    ([(0, 'F#m7')],              [(0, 'C#6', 1, 0), (1, 'A5', 1, 0), (2, 'E5', 2, 0)]),
    ([(0, 'Bsus'), (2, 'B')],    [(0, 'F#5', 1, 1), (1, 'E5', 1, 0), (2, 'D#5', 2, 0)]),
    ([(0, 'E69')],               [(0, 'G#5', 2 * t, 0), (2 * t, 'B5', t, 0), (1, 'E6', 4, 0)]),
]
SCALE = [midi(n) % 12 for n in 'E4 F#4 G#4 A4 B4 C#5 D#5'.split()]
def sixth_below(m):
    # A diatonic sixth below (a third above, an octave down); none for notes outside E major.
    if m % 12 not in SCALE: return None
    i = SCALE.index(m % 12); up = SCALE[(i + 2) % 7]
    return m - 12 + ((up - m % 12) % 12)

INTRO = [([(0, 'Emaj9')], []), ([(0, 'Amaj7')], [(3 + 2 * t, 'B4', t, 0)])]
TUNE = INTRO + S[:16] + S[12:16] + S[16:]
assert len(TUNE) == 26
OUT = []
rnd = random.Random(7)
def P(at, m, v, L, role): OUT.append((max(0, at), m, v, min(7, L), role))
for k, (chords, mel) in enumerate(TUNE):
    s = k * BAR
    last = k == len(TUNE) - 1
    again = 18 <= k < 22
    lift = 0.9 + (0.1 if k >= 10 else 0) + (0.12 if 14 <= k < 25 else 0) - (0.08 if k < 2 else 0)
    for j, (beat, c) in enumerate(chords):
        bass, voc = CH[c]
        at = s + beat * BEAT
        span = (4 - beat) if j == len(chords) - 1 else (chords[j + 1][0] - beat)
        L = span * BEAT + 0.5
        notes = [midi(v) for v in voc.split()]
        if last:
            P(at, midi(bass), 0.5, 7, 'b')
            for q, m in enumerate(notes): P(at + 0.12 * q, m, 0.22, 7, 'h')
            continue
        P(at, midi(bass), 0.5 * lift, L, 'b')
        # The chord picked gently in triplets, low to high and back, like a guitar.
        pat = [0, 1, 2, 1, 2, 1] if len(notes) < 4 else [0, 1, 2, 3, 2, 1]
        for q in range(1, int(round(span * 3))):
            m = notes[pat[q % len(pat)] % len(notes)]
            P(at + q * T3 + (rnd.random() - 0.5) * 0.02, m, (0.12 if q % 3 else 0.15) * lift, 1.4, 'c' if q % 3 else 'h')
        P(at + 0.03, notes[0], 0.16 * lift, L, 'h')
    for beat, nm, held, ham in mel:
        when = s + beat * BEAT + (rnd.random() - 0.5) * 0.04
        v = (0.42 + 0.08 * rnd.random()) * lift
        m = midi(nm)
        if ham: P(when - 0.1, m - 2, v * 0.5, 0.14, 'm')          # the hammer-on, a whole step below
        P(when, m, v, held * BEAT + 1.0, 'm')
        lo = sixth_below(m)
        if k >= 6 and held >= 1 and lo: P(when + 0.015, lo, v * 0.42, held * BEAT + 0.6, 'u')
    if last:
        # Bell-like high notes over the last chord, as a guitar's harmonics.
        for q, nm in enumerate(['B5', 'E6', 'G#6', 'B6']):
            P(s + 2 * BEAT + q * T3 * 1.5, midi(nm), 0.16, 5, 'u')

bars = [[] for _ in range(16)]
for (at, n, v, L, role) in sorted(OUT):
    k = min(15, int((at + 0.005) // BAR_S))
    bars[k].append([round(max(0, at - BAR_S * k), 3), n, round(v, 2), round(L, 2), role])
lines = ',\n'.join('  ' + json.dumps(b, separators=(',', ':')).replace('"', "'") for b in bars)
js = ("// Made by build/piano-gentle.py: do not edit by hand. The piano tune 다정한 밤, sixteen bars:\n"
      "// each note [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the chord's first\n"
      "// note and the picked notes on the beat, c the other picked notes, m melody and its hammer-ons,\n"
      "// u the sixth below and the closing bells).\n"
      "export const GENTLE = [\n" + lines + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoGentle.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', len(js), 'bytes', [len(b) for b in bars])
