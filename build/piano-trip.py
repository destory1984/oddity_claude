# -*- coding: utf-8 -*-
"""Writes src/core/pianoHazy.js: the notes of the piano tune 흐린 달밤, bar by bar.

  python -P build/piano-trip.py

A slow, smoky piece in G minor, written new (the user, 2026-12-06: a piece from a 1994 trip-hop
song; its melody and the loop it sampled are not used, only the manner; of two trial takes in
assets/codex/bgm/trip1.py "가로 게임에 넣어", the piano alone): a four-bar minor loop that keeps
coming round, the bass pushing an octave up on the "and" of two, chords held like strings, a
sung-sounding tune slid into from below, the first verse once an octave up. No drums.

The game's tune is 16 bars of 8 s (128 s): 37 bars at 0.8649 s a beat (about 69 a minute).
Each note: [second in its bar, MIDI note, volume, seconds held, role].
"""
import io, json, os, random, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAR_S = 8
BEAT = BAR_S * 16 / (37 * 4)
BAR = BEAT * 4
SW = 0.62              # where a swung sixteenth falls inside an eighth

def midi(n):
    l, m, o = re.match(r'([A-G])([#b]?)(\d)', n).groups()
    return 12 * (int(o) + 1) + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[l] + {'#': 1, 'b': -1, '': 0}[m]

CH = {
    'Gm9':    ('G1', 'Bb3 D4 F4 A4'),
    'Ebmaj9': ('Eb2', 'G3 Bb3 D4 F4'),
    'Cm11':   ('C2', 'Eb3 Bb3 F4 G4'),
    'D7b13':  ('D2', 'C4 F#4 Bb4'),
    'Bbmaj7': ('Bb1', 'A3 D4 F4'),
    'Am7b5':  ('A1', 'G3 C4 Eb4'),
    'Gm':     ('G1', 'D3 Bb3 D4 G4'),
}
LOOP = ['Gm9', 'Ebmaj9', 'Cm11', 'D7b13']
BRIDGE = ['Ebmaj9', 'Bbmaj7', 'Am7b5', 'D7b13']
# Melody phrases, one bar each: (beat, note, beats held, bend-from or None).
P1 = [[(1, 'D5', 0.5, 'C5'), (1.5, 'F5', 1, None), (2.5, 'D5', 1.5, None)],
      [(0.5, 'Bb4', 0.5, None), (1, 'C5', 0.5, None), (1.5, 'D5', 2.5, 'Db5')],
      [(1, 'G5', 1, 'F5'), (2, 'F5', 0.5, None), (2.5, 'Eb5', 0.5, None), (3, 'C5', 1, None)],
      [(0, 'D5', 3, 'C#5'), (3.5, 'A4', 0.5, None)]]
P2 = [[(0, 'Bb4', 0.5, None), (0.5, 'D5', 0.5, None), (1, 'G5', 1.5, 'F#5'), (2.5, 'F5', 0.5, None), (3, 'D5', 1, None)],
      [(0.5, 'F5', 0.5, None), (1, 'G5', 0.5, None), (1.5, 'Bb5', 2, 'A5'), (3.5, 'G5', 0.5, None)],
      [(0, 'F5', 1, None), (1, 'Eb5', 0.5, None), (1.5, 'C5', 0.5, None), (2, 'Eb5', 1, 'D5'), (3, 'D5', 1, None)],
      [(0, 'C#5', 0.5, None), (0.5, 'D5', 3.5, None)]]
PB = [[(0, 'G5', 2, 'F5'), (2, 'F5', 1, None), (3, 'D5', 1, None)],
      [(0, 'F5', 1.5, None), (1.5, 'D5', 0.5, None), (2, 'Bb4', 2, None)],
      [(0.5, 'C5', 0.5, None), (1, 'Eb5', 1, 'D5'), (2, 'G5', 1.5, None), (3.5, 'F#5', 0.5, None)],
      [(0, 'A5', 2, 'G#5'), (2, 'F#5', 1, None), (3, 'D5', 1, None)]]
# The song in the game: the loop alone, verse, verse, bridge, the first verse an octave up, the
# second verse, bridge, the first verse, the loop again and the closing chord: 37 bars.
TUNE = ([(c, []) for c in LOOP] + list(zip(LOOP, P1)) + list(zip(LOOP, P2)) + list(zip(BRIDGE, PB))
        + list(zip(LOOP, P1)) + list(zip(LOOP, P2)) + list(zip(BRIDGE, PB)) + list(zip(LOOP, P1))
        + [(c, []) for c in LOOP] + [('Gm', [])])
assert len(TUNE) == 37
OUT = []
rnd = random.Random(11)
def P(at, m, v, L, role): OUT.append((max(0, at), m, v, min(7, L), role))
for k, (c, mel) in enumerate(TUNE):
    s = k * BAR
    last = k == len(TUNE) - 1
    high = 16 <= k < 20
    lift = 0.85 + (0.1 if k >= 4 else 0) + (0.1 if 12 <= k < 32 else 0)
    bass, voc = CH[c]
    notes = [midi(v) for v in voc.split()]
    if last:
        P(s, midi(bass), 0.45, 7, 'b')
        for q, m in enumerate(notes): P(s + 0.15 * q, m, 0.2, 7, 'h')
        continue
    # Left hand: the root on 1, again an octave up on the "and" of 2 (the loop's push).
    P(s, midi(bass), 0.5 * lift, BAR + 0.3, 'b')
    P(s + 1.5 * BEAT, midi(bass) + 12, 0.22 * lift, 2 * BEAT, 'c')
    # Right hand: the chord held like strings, touched again softly late in the bar.
    for q, m in enumerate(notes): P(s + 0.03 + 0.05 * q, m, 0.19 * lift, BAR + 0.4, 'h')
    for q, m in enumerate(notes[1:]): P(s + 3 * BEAT + 0.5 * BEAT * SW * 2 + 0.03 * q, m, 0.09 * lift, BEAT, 'c')
    for beat, nm, held, bend in mel:
        when = s + beat * BEAT + (rnd.random() - 0.5) * 0.05
        v = (0.4 + 0.08 * rnd.random()) * lift
        m = midi(nm) + (12 if high and midi(nm) < midi('E5') else 0)
        if bend: P(when - 0.11, m - (midi(nm) - midi(bend)), v * 0.5, 0.16, 'm')   # sung into from below
        P(when, m, v, held * BEAT + 0.9, 'm')
        if held >= 2: P(when + 0.02, m - 12, v * 0.3, held * BEAT, 'u')          # a voice's body

bars = [[] for _ in range(16)]
for (at, n, v, L, role) in sorted(OUT):
    k = min(15, int((at + 0.005) // BAR_S))
    bars[k].append([round(max(0, at - BAR_S * k), 3), n, round(v, 2), round(L, 2), role])
lines = ',\n'.join('  ' + json.dumps(b, separators=(',', ':')).replace('"', "'") for b in bars)
js = ("// Made by build/piano-trip.py: do not edit by hand. The piano tune 흐린 달밤, sixteen bars:\n"
      "// each note [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the held chord,\n"
      "// c the bass's octave push and the late soft chord, m melody and the notes it is sung into from,\n"
      "// u the melody's lower octave under long notes).\n"
      "export const HAZY = [\n" + lines + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoHazy.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', len(js), 'bytes', [len(b) for b in bars])
