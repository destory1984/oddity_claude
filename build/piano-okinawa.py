# -*- coding: utf-8 -*-
"""Writes src/core/pianoIsland.js: the notes of the piano tune 섬의 오후, bar by bar.

  python -P build/piano-okinawa.py

A slow island tune in E major, written new (the user, 2026-12-10: music from a Korean indie song
named after Okinawa, its recording, melody and chords not used; of the two trial takes in
assets/codex/bgm/okinawa1.py "나로 해 넣어"): take B, "glint". The first half rolls each chord
slowly and holds it, and the end of every second measure is answered by a few soft notes high up,
like light on water; the second half rocks the chord in a slow strum (down, down-up, up-down-up)
over a bass on 1 and a fifth on the "and" of 2, with a few brushes at the turns. GPT checked the
tune against the song it was after (assets/codex/bgm/okinawa1-check-answer.md).

32 measures at 60 a minute are the game's 16 bars of 8 s (128 s), two measures to a bar.
Each note: [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the chord at a
measure's head: the rolled chord or the strum's first stroke, c the other strokes and the fifth,
m melody and the grace notes sliding into it, u the high answering notes).
"""
import io, json, os, random, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAR_S = 8
BEAT = 1.0
MEAS = BEAT * 4

def mid(n):
    l, a, o = re.match(r'([A-G])([#b]?)(\d)', n).groups()
    return 12 * (int(o) + 1) + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[l] + {'#': 1, 'b': -1, '': 0}[a]

# The score, as in the trial (assets/codex/bgm/okinawa1.py).
CH = {
    'Emaj9':    ('E2',  'G#3 D#4 F#4 B4'),
    'C#m9':     ('C#2', 'E3 B3 D#4 G#4'),
    'Amaj9':    ('A1',  'G#3 C#4 E4 B4'),
    'B13sus':   ('B1',  'A3 C#4 E4 G#4'),
    'G#m7':     ('G#1', 'F#3 B3 D#4'),
    'F#m9':     ('F#1', 'A3 E4 G#4 C#5'),
    'Amaj7#11': ('A1',  'G#3 C#4 D#4 E4'),
    'Cmaj7':    ('C2',  'E3 G3 B3 D4'),
    'Eend':     ('E1',  'B2 G#3 D#4 F#4'),
}
A = [
    ([(0, 'Emaj9')],               [(1, 'B4', 1, None), (2, 'G#4', 0.5, None), (2.5, 'B4', 1.5, None)]),
    ([(0, 'C#m9')],                [(0, 'C#5', 1, None), (1, 'D#5', 0.5, None), (1.5, 'E5', 2.5, None)]),
    ([(0, 'Amaj9')],               [(0.5, 'C#5', 0.5, None), (1, 'B4', 1, None), (2, 'G#4', 2, None)]),
    ([(0, 'B13sus')],              [(0, 'F#4', 1, None), (1, 'A4', 1, None), (2, 'G#4', 1, None), (3, 'F#4', 1, None)]),
    ([(0, 'Emaj9')],               [(1, 'B4', 0.5, None), (1.5, 'E5', 0.5, None), (2, 'F#5', 2, 'F5')]),
    ([(0, 'G#m7'), (2, 'C#m9')],   [(0, 'D#5', 1, None), (1, 'B4', 1, None), (2, 'C#5', 1.5, None), (3.5, 'B4', 0.5, None)]),
    ([(0, 'F#m9')],                [(0, 'A4', 1.5, None), (1.5, 'C#5', 0.5, None), (2, 'E5', 2, None)]),
    ([(0, 'B13sus')],              [(0, 'E5', 1, None), (1, 'C#5', 1, None), (2, 'B4', 2, None)]),
]
B = [
    ([(0, 'Amaj9')],               [(0, 'E5', 1.5, None), (1.5, 'C#5', 0.5, None), (2, 'B4', 2, None)]),
    ([(0, 'G#m7')],                [(0.5, 'B4', 0.5, None), (1, 'D#5', 1, None), (2, 'F#5', 2, None)]),
    ([(0, 'F#m9')],                [(0, 'G#5', 1, None), (1, 'E5', 1, None), (2, 'C#5', 2, None)]),
    ([(0, 'Emaj9')],               [(0, 'D#5', 2, None), (2.5, 'B4', 0.5, None), (3, 'G#4', 1, None)]),
    ([(0, 'Amaj7#11')],            [(0, 'C#5', 1, None), (1, 'D#5', 1, None), (2, 'E5', 2, None)]),
    ([(0, 'Cmaj7')],               [(0, 'G5', 1.5, 'F#5'), (1.5, 'E5', 0.5, None), (2, 'D5', 2, None)]),
    ([(0, 'F#m9'), (2, 'B13sus')], [(0, 'C#5', 1, None), (1, 'A4', 1, None), (2, 'B4', 2, None)]),
    ([(0, 'Emaj9')],               [(0, 'G#4', 1, None), (1, 'B4', 3, None)]),
]
S = A + B + A + B[:7] + [([(0, 'Eend')], [(0.5, 'G#4', 1, None), (1.5, 'B4', 0.5, None), (2, 'E5', 5, None)])]
assert len(S) == 32
# The strum: (beat, which notes of the voicing, down or up, loudness). Up-strokes roll top to bottom.
STRUM = [(0, 'all', 'd', 0.2), (1, 'top', 'd', 0.13), (1.5, 'top', 'u', 0.11),
         (2.5, 'top', 'u', 0.12), (3, 'all', 'd', 0.14), (3.5, 'top', 'u', 0.1)]

OUT, DR = [], []
rnd = random.Random(22)
def P(t, n, v, L, role): OUT.append((max(0, t), n, v, min(7, L), role))
def hum(): return (rnd.random() - 0.5) * 0.03
last = len(S) - 1
for k, (chords, mel) in enumerate(S):
    s = k * MEAS
    lift = 1.1 if k >= 24 else 1.0
    sway = k >= 16
    for j, (beat, c) in enumerate(chords):
        span = (4 - beat) if j == len(chords) - 1 else (chords[j + 1][0] - beat)
        at = s + beat * BEAT
        bass, voc = CH[c]; b = mid(bass); v = [mid(x) for x in voc.split()]
        if b < mid('A1'): b += 12          # the game's lowest recorded note is A1
        if k == last:
            P(at, b, 0.5, 7, 'b')
            for i, m in enumerate(v): P(at + 0.3 * i, m, 0.2, 7 - 0.3 * i, 'h')
            continue
        if sway:
            P(at, b, 0.5 * lift, span * BEAT + 0.6, 'b')
            if span >= 3: P(at + 1.5 * BEAT + hum(), b + 7, 0.24 * lift, 1.5 * BEAT, 'c')
            for off, which, way, vel in STRUM:
                if off >= span: continue
                notes = v if which == 'all' else v[1:]
                if way == 'u': notes = notes[::-1]
                for i, m in enumerate(notes):
                    P(at + off * BEAT + 0.022 * i + hum(), m, vel * lift, 0.7 * BEAT, 'h' if off == 0 else 'c')
        else:
            P(at, b, 0.52, span * BEAT + 0.8, 'b')
            for i, m in enumerate(v):
                P(at + 0.16 * (i + 1) + hum(), m, 0.2, span * BEAT + 0.8 - 0.16 * i, 'h')
    for beat, nm, held, slide in mel:
        when = s + beat * BEAT + (rnd.random() - 0.5) * 0.04
        vv = (0.46 + 0.08 * rnd.random()) * lift
        if slide: P(when - 0.09, mid(slide), vv * 0.55, 0.12, 'm')
        P(when, mid(nm), vv, held * BEAT + 1.0, 'm')
    if k < 16 and k % 2 == 1:
        tail = [mid(nm) for _, nm, _, _ in mel][-2:]
        for i, m in enumerate(tail[::-1] + tail[-1:]):
            P(s + (3 + 0.33 * i) * BEAT + hum(), m + 12, 0.12 - 0.025 * i, 2.0, 'u')

# The few drums of the trial: a felt kick and a long brush swell where a phrase starts, a brush
# tap on beat 4 here and there, a small rising brush roll into measures 17 and 25.
def D(t, kind, vol, pan): DR.append((t, kind, vol, pan))
for k in (8, 16, 20, 24):
    D(k * MEAS, 'kick', 0.2, 0); D(k * MEAS, 'sweep', 0.06, -0.2)
for k in (17, 19, 25, 27):
    D(k * MEAS + 3 * BEAT, 'brush', 0.07, -0.25)
for k in (15, 23):
    for q in range(6):
        D(k * MEAS + 3 * BEAT + q * BEAT / 6, 'brush', 0.03 + 0.008 * q, -0.25)

bars = [[] for _ in range(16)]
for (t, n, v, L, role) in sorted(OUT):
    k = min(15, int((t + 0.005) // BAR_S))
    bars[k].append([round(max(0, t - BAR_S * k), 3), n, round(v, 2), round(L, 2), role])
drums = [[] for _ in range(16)]
for (t, kind, vol, pan) in sorted(DR):
    k = min(15, int((t + 0.005) // BAR_S))
    drums[k].append({'kind': kind, 'at': round(t - BAR_S * k, 3), 'volume': round(vol, 3), 'pan': pan})
dump = lambda b: '  ' + json.dumps(b, separators=(',', ':'), ensure_ascii=False).replace('"', "'")
js = ("// Made by build/piano-okinawa.py: do not edit by hand. The piano tune 섬의 오후, sixteen bars:\n"
      "// each note [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the chord at a\n"
      "// measure's head, c the strum's other strokes and the fifth, m melody and its grace notes, u the\n"
      "// high answering notes).\n"
      "export const ISLAND = [\n" + ',\n'.join(dump(b) for b in bars) + ",\n];\n"
      "// Its few drums, bar by bar ({ kind, at, volume, pan }, as ui/sound.js jazzDrum plays them).\n"
      "export const ISLAND_DRUMS = [\n" + ',\n'.join(dump(b).replace("'kind'", 'kind').replace("'at'", 'at').replace("'volume'", 'volume').replace("'pan'", 'pan') for b in drums) + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoIsland.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', sum(len(b) for b in drums), 'drums', len(js), 'bytes', [len(b) for b in bars])
