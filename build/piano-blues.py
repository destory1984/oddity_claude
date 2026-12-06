# -*- coding: utf-8 -*-
"""Writes src/core/pianoBlues.js: the notes and drums of the piano tune 푸른 밤 블루스, bar by bar.

  python -P build/piano-blues.py

A slow blues ballad in D minor, written new (the user, 2026-12-06: a piano piece in the manner of
a 1975 guitar ballad, its melody not used; "만들어", "드럼은 아주 가끔만 넣어", then of the trial
takes in assets/codex/bgm/blues1.py "가 + 가끔 드럼으로 넣어"): take A, the chord held and touched
again softly on beat three, the melody sliding into some notes from a half step below; drums only
at the turns of the tune. GPT checked the melody against the ballad it was after (no melody
taken; assets/codex/bgm/blues1-check-answer.md).

The game's tune is 16 bars of 8 s (128 s), so the 17 measures of the trial become 22 at 1.4545 s
a beat: one measure of the first chord alone, the 16 measures, the last phrase (measures 13 to
16) again, and the closing chord. Each note: [second in its bar, MIDI note, volume, seconds held,
role] (b bass, h the chord at a measure's head, c the soft chord on beat three, m melody and the
grace notes sliding into it, u the melody's lower octave). Each drum: {kind, at, volume, pan}.
"""
import io, json, os, random, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAR_S = 8
BEAT = BAR_S * 16 / 88       # 22 measures of 4 beats in 128 s
MEAS = BEAT * 4

def mid(n):
    l, a, o = re.match(r'([A-G])([#b]?)(\d)', n).groups()
    return 12 * (int(o) + 1) + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[l] + {'#': 1, 'b': -1, '': 0}[a]

# Chords: bass, then the right hand's voicing (no bass under A1, the lowest recorded note).
CH = {
    'Dm9':    ('D2', 'F3 C4 E4 A4'),
    'G13':    ('G2', 'F3 B3 E4 A4'),
    'Bbmaj7': ('Bb1', 'F3 A3 D4 F4'),
    'A7#9':   ('A1', 'G3 C#4 C5'),
    'A7b9':   ('A1', 'G3 C#4 Bb4'),
    'Ebmaj7': ('Eb2', 'G3 Bb3 D4 A4'),
    'Gm9':    ('G2', 'F3 Bb3 D4 A4'),
    'Fmaj7':  ('F2', 'E3 A3 C4 G4'),
    'Em7b5':  ('E2', 'D3 G3 Bb3 D4'),
    'Cm9':    ('C2', 'Eb3 Bb3 D4 G4'),
    'F13':    ('F2', 'Eb3 A3 D4 G4'),
    'Dend':   ('D2', 'A2 F3 C4 E4 A4'),
}
# Measures: (chords with their beat, melody as (beat, note, beats held, slide-from)).
S = [
    ([(0, 'Dm9')],               [(0.5, 'E5', 1.5, 'D#5'), (2, 'D5', 0.5, None), (2.5, 'C5', 1.5, None)]),
    ([(0, 'G13')],               [(0.5, 'A4', 1, None), (1.5, 'B4', 0.5, None), (2, 'D5', 2, 'C#5')]),
    ([(0, 'Bbmaj7')],            [(0, 'F5', 2, 'E5'), (3, 'D5', 1, None)]),
    ([(0, 'A7#9')],              [(0, 'C#5', 1, None), (1, 'E5', 1, None), (2, 'G5', 2, 'F#5')]),
    ([(0, 'Dm9')],               [(0, 'F5', 1, None), (1, 'E5', 0.5, None), (1.5, 'D5', 0.5, None), (2, 'A4', 2, 'Ab4')]),
    ([(0, 'Ebmaj7')],            [(0.5, 'G4', 1, None), (1.5, 'Bb4', 0.5, None), (2, 'D5', 1, 'C#5'), (3, 'A4', 1, None)]),
    ([(0, 'Gm9')],               [(0, 'Bb4', 1.5, None), (1.5, 'A4', 0.5, None), (2, 'F4', 2, None)]),
    ([(0, 'A7b9')],              [(0.5, 'E4', 1, None), (1.5, 'G4', 1, None), (2.5, 'C#5', 1.5, 'C5')]),
    ([(0, 'Fmaj7')],             [(0, 'C5', 1, None), (1, 'E5', 1, None), (2, 'G5', 2, 'F#5')]),
    ([(0, 'Em7b5'), (2, 'A7b9')], [(0, 'Bb5', 1.5, 'A5'), (1.5, 'G5', 0.5, None), (2, 'E5', 1, None), (3, 'C#5', 1, None)]),
    ([(0, 'Dm9')],               [(0, 'D5', 1, None), (1, 'F5', 1, None), (2, 'A5', 2, 'G#5')]),
    ([(0, 'Cm9'), (2, 'F13')],   [(0, 'G5', 1, None), (1, 'Eb5', 1, None), (2, 'D5', 2, None)]),
    ([(0, 'Bbmaj7')],            [(0, 'D5', 1, None), (1, 'C5', 0.5, None), (1.5, 'A4', 0.5, None), (2, 'F5', 2, 'E5')]),
    ([(0, 'Gm9')],               [(0, 'E5', 1, None), (1, 'D5', 1, None), (2, 'Bb4', 2, None)]),
    ([(0, 'Em7b5')],             [(0, 'A4', 1.5, 'G#4'), (1.5, 'Bb4', 0.5, None), (2, 'D5', 2, None)]),
    ([(0, 'A7#9')],              [(0, 'C#5', 1, None), (1, 'G4', 1, None), (2, 'E4', 2, 'D#4')]),
    ([(0, 'Dend')],              [(0.5, 'E5', 1, 'D#5'), (1.5, 'D5', 0.5, None), (2, 'A5', 5, None)]),
]
INTRO = ([(0, 'Dm9')], [(3, 'A4', 1, None)])
TUNE = [INTRO] + S[:16] + S[12:16] + [S[16]]
assert len(TUNE) == 22

OUT = []
rnd = random.Random(3)
def P(t, n, v, L, role): OUT.append((max(0, t), n, v, min(7, L), role))
for k, (chords, mel) in enumerate(TUNE):
    s = k * MEAS
    last = k == len(TUNE) - 1
    again = k >= 17                   # the last phrase played a second time
    lift = 1.0 + (0.12 if k >= 9 else 0) - (0.1 if last else 0) - (0.08 if k == 0 else 0)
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
        # Long notes get a soft octave below in the last phrase, both times.
        if k >= 13 and held >= 2: P(when + 0.03, mid(nm) - 12, v * 0.35, held * BEAT, 'u')

# Drums, only at the turns: a felt kick and a long brush sweep where a phrase starts, a small
# brush roll into the second half and into the closing chord, one brush tap on beat 4 twice.
DR = []
def D(t, kind, volume, pan): DR.append((t, kind, volume, pan))
for k in (5, 9, 13, 17):
    D(k * MEAS, 'kick', 0.2, 0)
    D(k * MEAS, 'sweep', 0.06, -0.2)
for k in (10, 12):
    D(k * MEAS + 3 * BEAT, 'brush', 0.07, -0.25)
for k in (8, 20):
    for q in range(6): D(k * MEAS + 3 * BEAT + q * BEAT / 6, 'brush', 0.03 + 0.008 * q, -0.25)

bars = [[] for _ in range(16)]
for (t, n, v, L, role) in sorted(OUT):
    k = min(15, int((t + 0.005) // BAR_S))
    bars[k].append([round(max(0, t - BAR_S * k), 3), n, round(v, 2), round(L, 2), role])
drums = [[] for _ in range(16)]
for (t, kind, v, pan) in sorted(DR):
    k = min(15, int((t + 0.005) // BAR_S))
    drums[k].append({'kind': kind, 'at': round(max(0, t - BAR_S * k), 3), 'volume': round(v, 3), 'pan': pan})
dump = lambda b: '  ' + json.dumps(b, separators=(',', ':'), ensure_ascii=False).replace('"', "'")
js = ("// Made by build/piano-blues.py: do not edit by hand. The piano tune 푸른 밤 블루스, sixteen bars:\n"
      "// each note [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the chord at a\n"
      "// measure's head, c the soft chord on beat three, m melody and its grace notes, u the melody's\n"
      "// lower octave).\n"
      "export const BLUES = [\n" + ',\n'.join(dump(b) for b in bars) + ",\n];\n"
      "// Its few drums, bar by bar ({ kind, at, volume, pan }, as ui/sound.js jazzDrum plays them).\n"
      "export const BLUES_DRUMS = [\n" + ',\n'.join(dump(b).replace("'kind'", 'kind').replace("'at'", 'at').replace("'volume'", 'volume').replace("'pan'", 'pan') for b in drums) + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoBlues.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', sum(len(b) for b in drums), 'drums', len(js), 'bytes', [len(b) for b in bars])
