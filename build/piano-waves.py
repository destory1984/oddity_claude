# -*- coding: utf-8 -*-
"""Writes src/core/pianoWaves.js: the notes of the piano tune 느린 파도, bar by bar.

  python -P build/piano-waves.py

A slow jazz-blues ballad in A-flat major, written new (the user, 2026-12-07: music from a 1989
instrumental guitar ballad, its recording, melody and chords not used; of the two trial takes in
assets/codex/bgm/riviera1.py "가를 게임에 넣자"): take A, the piano alone, the chord held and
touched again softly on beat three, the melody sliding into some notes from a half step below
like a bent string. No drums. GPT checked the tune against the ballad it was after (no melody or
progression taken; assets/codex/bgm/riviera1-check-answer.md).

The game's tune is 16 bars of 8 s (128 s), so the trial becomes 26 measures at 1.2308 s a beat:
one measure of the first chord alone, the 16 measures, their second half again (broader, long
notes doubled an octave below), and the closing chord. Each note: [second in its bar, MIDI note,
volume, seconds held, role] (b bass, h the chord at a measure's head, c the soft chord on beat
three, m melody and the grace notes sliding into it, u the melody's lower octave).
"""
import io, json, os, random, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAR_S = 8
BEAT = BAR_S * 16 / 104      # 26 measures of 4 beats in 128 s
MEAS = BEAT * 4

def mid(n):
    l, a, o = re.match(r'([A-G])([#b]?)(\d)', n).groups()
    return 12 * (int(o) + 1) + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[l] + {'#': 1, 'b': -1, '': 0}[a]

# Chords: bass, then the right hand's voicing (no bass under A1, the lowest recorded note).
CH = {
    'Abmaj9': ('Ab2', 'G3 C4 Eb4 Bb4'),
    'Dbmaj9': ('Db2', 'F3 C4 Eb4 Ab4'),
    'Cm9':    ('C2', 'Eb3 Bb3 D4 G4'),
    'F7#9':   ('F2', 'Eb3 A3 Ab4'),
    'Bbm9':   ('Bb1', 'Ab3 Db4 F4 C5'),
    'Eb13':   ('Eb2', 'Db3 G3 C4 F4'),
    'Fm9':    ('F2', 'Ab3 Eb4 G4'),
    'Gb13':   ('Gb2', 'Fb3 Bb3 Eb4'),
    'Abend':  ('Ab2', 'Eb3 C4 G4 Bb4 Eb5'),
}
# Measures: (chords with their beat, melody as (beat, note, beats held, slide-from)).
A = [
    ([(0, 'Abmaj9')],              [(0.5, 'C5', 1, 'B4'), (1.5, 'Eb5', 0.5, None), (2, 'G5', 1.5, None), (3.5, 'F5', 0.5, None)]),
    ([(0, 'Dbmaj9')],              [(0, 'Eb5', 2, 'D5'), (2.5, 'C5', 0.5, None), (3, 'Ab4', 1, None)]),
    ([(0, 'Abmaj9')],              [(0.5, 'Bb4', 1, None), (1.5, 'C5', 0.5, 'B4'), (2, 'Eb5', 2, 'D5')]),
    ([(0, 'Cm9'), (2, 'F7#9')],    [(0, 'G5', 1, None), (1, 'F5', 0.5, None), (1.5, 'Eb5', 0.5, None), (2, 'Ab5', 2, 'G5')]),
    ([(0, 'Bbm9')],                [(0, 'F5', 1.5, None), (1.5, 'Db5', 0.5, None), (2, 'C5', 1, None), (3, 'Bb4', 1, None)]),
    ([(0, 'Eb13')],                [(0.5, 'G4', 1, 'F#4'), (1.5, 'Bb4', 0.5, None), (2, 'C5', 2, 'B4')]),
    ([(0, 'Abmaj9'), (2, 'Fm9')],  [(0, 'Eb5', 1, None), (1, 'C5', 1, None), (2, 'Ab4', 1, None), (3, 'G4', 1, None)]),
    ([(0, 'Bbm9'), (2, 'Eb13')],   [(0, 'F4', 1.5, None), (1.5, 'Ab4', 0.5, None), (2, 'Bb4', 2, 'A4')]),
    ([(0, 'Dbmaj9')],              [(0, 'F5', 1, 'E5'), (1, 'Ab5', 1, None), (2, 'C6', 2, 'B5')]),
    ([(0, 'Gb13')],                [(0, 'Bb5', 1, None), (1, 'Ab5', 0.5, None), (1.5, 'Gb5', 0.5, None), (2, 'Eb5', 2, 'D5')]),
    ([(0, 'Cm9')],                 [(0, 'D5', 1, 'Db5'), (1, 'Eb5', 1, None), (2, 'G5', 2, None)]),
    ([(0, 'F7#9')],                [(0, 'Ab5', 1.5, 'G5'), (1.5, 'F5', 0.5, None), (2, 'Eb5', 1, None), (3, 'C5', 1, None)]),
    ([(0, 'Bbm9')],                [(0, 'Db5', 1, None), (1, 'F5', 1, None), (2, 'Ab5', 2, 'G5')]),
    ([(0, 'Eb13')],                [(0, 'G5', 1, None), (1, 'F5', 0.5, None), (1.5, 'Eb5', 0.5, None), (2, 'C5', 2, 'B4')]),
    ([(0, 'Abmaj9')],              [(0, 'Bb4', 1, None), (1, 'C5', 1, None), (2, 'Eb5', 1.5, None), (3.5, 'Gb5', 0.5, None)]),
    ([(0, 'Bbm9'), (2, 'Eb13')],   [(0, 'Eb5', 1, None), (1, 'Db5', 1, None), (2, 'C5', 1, None), (3, 'Bb4', 1, 'A4')]),
]
END = ([(0, 'Abend')], [(0.5, 'C5', 1, 'B4'), (1.5, 'Bb4', 0.5, None), (2, 'Ab5', 5, None)])
INTRO = ([(0, 'Abmaj9')], [(3, 'Eb5', 1, None)])
TUNE = [INTRO] + A + A[8:] + [END]
assert len(TUNE) == 26

OUT = []
rnd = random.Random(3)
def P(t, n, v, L, role): OUT.append((max(0, t), n, v, min(7, L), role))
for k, (chords, mel) in enumerate(TUNE):
    s = k * MEAS
    last = k == len(TUNE) - 1
    lift = 1.0 + (0.12 if k >= 17 else 0) - (0.1 if last else 0) - (0.08 if k == 0 else 0)
    for beat, c in chords:
        bass, voc = CH[c]
        at = s + beat * BEAT
        L = (MEAS - beat * BEAT if len(chords) == 1 else 2 * BEAT) + 0.6
        if last: L = 7
        P(at, mid(bass), 0.55 * lift, L, 'b')
        notes = [mid(v) for v in voc.split()]
        for q, m in enumerate(notes): P(at + 0.02 + 0.04 * q, m, 0.24 * lift, L, 'h')
        if len(chords) == 1 and not last:
            for q, m in enumerate(notes[1:]): P(at + 2 * BEAT + 0.03 * q, m, 0.13 * lift, 2 * BEAT, 'c')
    for beat, nm, held, slide in mel:
        when = s + beat * BEAT + (rnd.random() - 0.5) * 0.05
        v = (0.46 + 0.08 * rnd.random()) * lift
        if slide: P(when - 0.09, mid(slide), v * 0.55, 0.12, 'm')
        P(when, mid(nm), v, held * BEAT + 1.2, 'm')
        # Long notes get a soft octave below in the second time through.
        if k >= 17 and held >= 2: P(when + 0.03, mid(nm) - 12, v * 0.35, held * BEAT, 'u')

bars = [[] for _ in range(16)]
for (t, n, v, L, role) in sorted(OUT):
    k = min(15, int((t + 0.005) // BAR_S))
    bars[k].append([round(max(0, t - BAR_S * k), 3), n, round(v, 2), round(L, 2), role])
dump = lambda b: '  ' + json.dumps(b, separators=(',', ':'), ensure_ascii=False).replace('"', "'")
js = ("// Made by build/piano-waves.py: do not edit by hand. The piano tune 느린 파도, sixteen bars:\n"
      "// each note [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the chord at a\n"
      "// measure's head, c the soft chord on beat three, m melody and its grace notes, u the melody's\n"
      "// lower octave).\n"
      "export const WAVES = [\n" + ',\n'.join(dump(b) for b in bars) + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoWaves.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', len(js), 'bytes', [len(b) for b in bars])
