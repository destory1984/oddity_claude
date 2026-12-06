# -*- coding: utf-8 -*-
"""Writes src/core/pianoCity.js: the notes and drums of the piano tune 반짝이는 거리, bar by bar.

  python -P build/piano-city.py

A bright city-pop piece in F major, written new (the user, 2026-12-06: a 1982 Japanese city-pop
song; its melody and chords are not used, only the manner; of three trial takes in
assets/codex/bgm/city1.py "다로 게임에 넣어", the piano with a light kit and fills): major seventh
and ninth chords, short off-beat chords as a guitar's cutting, a bouncing octave bass, a sunny
tune in syncopated sixteenths, the last chorus in octaves; kick, snare on two and four, hi-hats,
a fill of snare and toms before each part and a crash on its first beat.

The game's tune is 16 bars of 8 s (128 s): 58 bars at 108.75 a minute.
Each note: [second in its bar, MIDI note, volume, seconds held, role] (b the bass at a chord's
head, h the chord held, c the bass's other notes and the short chords, m melody, u the melody's
lower octave in the last chorus). Each drum: {kind, at, volume, pan, hz?}.
"""
import io, json, os, random, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAR_S = 8
BEAT = 128 / 232
BAR = BEAT * 4

def midi(n):
    l, m, o = re.match(r'([A-G])([#b]?)(\d)', n).groups()
    return 12 * (int(o) + 1) + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[l] + {'#': 1, 'b': -1, '': 0}[m]

CH = {
    'Fmaj9':   ('F2', 'A3 C4 E4 G4'),
    'Em7':     ('E2', 'G3 B3 D4'),
    'A7':      ('A2', 'G3 C#4 E4'),
    'Dm9':     ('D2', 'F3 A3 C4 E4'),
    'Cm7':     ('C2', 'Bb3 Eb4 G4'),
    'F13':     ('F2', 'Eb3 A3 D4'),
    'Bbmaj9':  ('Bb1', 'A3 C4 D4 F4'),
    'Am7':     ('A2', 'G3 C4 E4'),
    'Gm9':     ('G2', 'F3 Bb3 D4 A4'),
    'C13sus':  ('C2', 'Bb3 D4 F4 A4'),
    'C13':     ('C2', 'Bb3 E4 A4'),
    'D7b9':    ('D2', 'F#3 C4 Eb4'),
    'Dbmaj7':  ('Db2', 'C4 F4 Ab4'),
    'F7':      ('F2', 'Eb3 A3 C4'),
    'Bbmaj7':  ('Bb1', 'A3 D4 F4'),
    'C7sus':   ('C2', 'Bb3 C4 F4'),
    'D7':      ('D2', 'C4 F#4 A4'),
    'C7':      ('C2', 'Bb3 E4 G4'),
    'Fend':    ('F2', 'C3 A3 E4 G4 C5'),
}
# Bars: (chords with their beat, melody as (beat, note, beats held)).
# (Bars two and four not Em7 A7 and Cm7 F13: GPT heard the opening of Confirmation in them.)
INTRO = [([(0, 'Fmaj9')], []), ([(0, 'Gm9'), (2, 'C13')], []), ([(0, 'Dm9')], []), ([(0, 'Bbmaj9'), (2, 'C13')], [])]
A = [
    ([(0, 'Bbmaj9')],              [(0.5, 'D5', 0.5), (1, 'C5', 0.5), (1.5, 'A4', 1), (2.75, 'C5', 0.25), (3, 'D5', 1)]),
    ([(0, 'Am7')],                 [(0, 'E5', 0.75), (0.75, 'C5', 0.75), (1.5, 'A4', 2)]),
    ([(0, 'Gm9')],                 [(0.5, 'F4', 0.5), (1, 'G4', 0.5), (1.5, 'A4', 0.5), (2, 'Bb4', 0.75), (2.75, 'A4', 0.25), (3, 'G4', 1)]),
    ([(0, 'C13sus'), (2, 'C13')],  [(0, 'F4', 1.5), (2, 'E4', 0.5), (2.5, 'G4', 0.5), (3, 'A4', 1)]),
    ([(0, 'Bbmaj9')],              [(0.5, 'D5', 0.5), (1, 'F5', 0.5), (1.5, 'E5', 1), (2.75, 'D5', 0.25), (3, 'C5', 1)]),
    ([(0, 'Am7'), (2, 'D7b9')],    [(0, 'C5', 0.75), (0.75, 'A4', 0.75), (1.5, 'G4', 0.5), (2, 'F#4', 1.5)]),
    ([(0, 'Gm9')],                 [(0.5, 'Bb4', 0.5), (1, 'A4', 0.5), (1.5, 'G4', 0.5), (2, 'F4', 0.75), (2.75, 'G4', 0.25), (3, 'A4', 1)]),
    ([(0, 'C13sus')],              [(0, 'G4', 3)]),
]
B = [
    ([(0, 'Dbmaj7')],              [(0, 'F5', 0.75), (0.75, 'Eb5', 0.75), (1.5, 'C5', 1.5), (3.5, 'Ab4', 0.5)]),
    ([(0, 'Cm7'), (2, 'F7')],      [(0, 'Bb4', 0.75), (0.75, 'C5', 0.75), (1.5, 'Eb5', 1), (2.5, 'D5', 0.5), (3, 'C5', 1)]),
    ([(0, 'Bbmaj7')],              [(0, 'D5', 0.75), (0.75, 'F5', 0.75), (1.5, 'A5', 1.5), (3.5, 'G5', 0.5)]),
    ([(0, 'C7sus'), (2, 'C7')],    [(0, 'F5', 1), (1, 'E5', 1), (2, 'G5', 2)]),
]
C7 = [
    ([(0, 'Fmaj9')],               [(0, 'A5', 0.75), (0.75, 'G5', 0.75), (1.5, 'E5', 0.5), (2, 'F5', 1.5), (3.5, 'C5', 0.5)]),
    ([(0, 'Am7'), (2, 'D7')],      [(0, 'E5', 0.75), (0.75, 'C5', 0.75), (1.5, 'A4', 0.5), (2, 'F#5', 1), (3, 'E5', 0.5), (3.5, 'D5', 0.5)]),
    ([(0, 'Gm9')],                 [(0, 'D5', 0.75), (0.75, 'F5', 0.75), (1.5, 'A5', 1), (2.5, 'G5', 0.5), (3, 'F5', 1)]),
    ([(0, 'C13')],                 [(0, 'E5', 1.5), (1.5, 'G5', 0.5), (2, 'A5', 0.5), (2.5, 'Bb5', 1.5)]),
    ([(0, 'Fmaj9')],               [(0, 'A5', 0.75), (0.75, 'G5', 0.75), (1.5, 'E5', 0.5), (2, 'F5', 1.5), (3.5, 'A5', 0.5)]),
    ([(0, 'Am7'), (2, 'D7')],      [(0, 'C6', 0.75), (0.75, 'A5', 0.75), (1.5, 'F#5', 0.5), (2, 'A5', 1), (3, 'G5', 1)]),
    ([(0, 'Bbmaj7'), (2, 'C7sus')], [(0, 'F5', 0.75), (0.75, 'D5', 0.75), (1.5, 'F5', 0.5), (2, 'E5', 1), (3, 'G5', 1)]),
]
END_A = ([(0, 'Fmaj9')], [(0, 'F5', 3)])
END_B = ([(0, 'Fmaj9'), (2, 'C13')], [(0, 'F5', 2), (3, 'C5', 0.5), (3.5, 'E5', 0.5)])
S = (INTRO + A + B + C7 + [END_A] + INTRO + A + B + C7 + [END_B] + C7 + [END_A]
     + [([(0, 'Fend')], []), ([], [])])
assert len(S) == 58, len(S)
LAST_CHORUS = range(44, 56)
# The bass's figure: (beat, interval above the root, volume, beats held), per two beats or four.
BASS4 = [(0, 0, 0.46, 0.7), (0.75, 0, 0.24, 0.2), (1.5, 12, 0.26, 0.25), (2, 0, 0.4, 0.7), (2.75, 7, 0.24, 0.2), (3.5, 12, 0.26, 0.3)]
BASS2 = [(0, 0, 0.46, 0.7), (0.75, 0, 0.24, 0.2), (1.5, 12, 0.26, 0.3)]
# The piano's short chords, as a guitar's cutting, on the off-beats.
STAB4 = [0.5, 1.75, 2.5, 3.5]
STAB2 = [0.5, 1.5]

OUT = []
DR = []
rnd = random.Random(7)
def P(at, m, v, L, role): OUT.append((max(0, at), m, v, min(7, L), role))
def D(at, kind, v, pan=0, hz=None): DR.append((max(0, at), kind, v, pan, hz))
for k, (chords, mel) in enumerate(S):
    s = k * BAR
    last = k == len(S) - 2
    lift = 0.85 + (0.08 if k >= 4 else 0) + (0.08 if k in LAST_CHORUS else 0)
    for j, (beat, c) in enumerate(chords):
        bass, voc = CH[c]
        at = s + beat * BEAT
        span = (4 - beat) if j == len(chords) - 1 else (chords[j + 1][0] - beat)
        notes = [midi(v) for v in voc.split()]
        if last:
            P(at, midi(bass), 0.45, 7, 'b')
            for q, m in enumerate(notes): P(at + 0.06 * q, m, 0.2, 7, 'h')
            continue
        for b, iv, v, held in (BASS4 if span >= 4 else BASS2):
            P(at + b * BEAT + (rnd.random() - 0.5) * 0.01, midi(bass) + iv, v * lift, held * BEAT, 'b' if b == 0 else 'c')
        for q, m in enumerate(notes): P(at + 0.01 * q, m, 0.12 * lift, span * BEAT, 'h')
        for b in (STAB4 if span >= 4 else STAB2):
            for q, m in enumerate(notes[-3:]): P(at + b * BEAT + 0.008 * q + (rnd.random() - 0.5) * 0.01, m, 0.13 * lift, 0.14, 'c')
    for beat, nm, held in mel:
        when = s + beat * BEAT + (rnd.random() - 0.5) * 0.02
        v = (0.4 + 0.07 * rnd.random()) * lift
        m = midi(nm)
        P(when, m, v, held * BEAT + 0.3, 'm')
        if k in LAST_CHORUS: P(when + 0.01, m - 12, v * 0.55, held * BEAT + 0.2, 'u')

# The kit (take C of the trial): kick on one, the and of two and three; snare on two and four;
# hi-hats on the eighths, an open one now and then; before each part a fill (the last beat, or
# from beat three before the four bigger turns) and a crash on the part's first beat.
STARTS = [4, 12, 16, 24, 28, 36, 40, 48, 56]
BIG = {11, 23, 39, 47}
fills = {st - 1 for st in STARTS}
for k in range(len(S) - 1):
    s = k * BAR
    if k in STARTS: D(s, 'crash', 0.09 if k in (16, 40, 48) else 0.06, 0.4)
    if k == len(S) - 2: D(s, 'kick', 0.2); continue
    fill_at = (2 if k in BIG else 3) if k in fills else 4
    D(s, 'kick', 0.2); D(s + 1.75 * BEAT, 'kick', 0.12)
    if fill_at > 2.5: D(s + 2.5 * BEAT, 'kick', 0.16)
    D(s + BEAT, 'snare', 0.11, -0.1)
    if fill_at > 3: D(s + 3 * BEAT, 'snare', 0.12, -0.1)
    for e in range(8):
        if e / 2 >= fill_at: break
        if e == 7 and k % 2: D(s + e * BEAT / 2, 'openHat', 0.05, 0.3); continue
        D(s + e * BEAT / 2, 'hat', 0.05 if e % 2 == 0 else 0.03, 0.3)
    if k in BIG:
        for q, (kind, hz) in enumerate([('snare', 0), ('snare', 0), ('tom', 190), ('tom', 190), ('tom', 140), ('tom', 140), ('tom', 100), ('tom', 100)]):
            D(s + (2 + q / 4) * BEAT, kind, 0.08 + 0.008 * q, [-0.1, -0.1, 0.3, 0.3, 0, 0, -0.3, -0.3][q], hz or None)
    elif k in fills:
        for q, (kind, hz) in enumerate([('snare', 0), ('tom', 180), ('tom', 130), ('tom', 95)]):
            D(s + (3 + q / 4) * BEAT, kind, 0.1, [-0.1, 0.3, 0, -0.3][q], hz or None)

bars = [[] for _ in range(16)]
for (at, n, v, L, role) in sorted(OUT):
    k = min(15, int((at + 0.005) // BAR_S))
    bars[k].append([round(max(0, at - BAR_S * k), 3), n, round(v, 2), round(L, 2), role])
drums = [[] for _ in range(16)]
for (at, kind, v, pan, hz) in sorted(DR, key=lambda d: d[0]):
    k = min(15, int((at + 0.005) // BAR_S))
    d = {'kind': kind, 'at': round(max(0, at - BAR_S * k), 3), 'volume': round(v, 3), 'pan': pan}
    if hz: d['hz'] = hz
    drums[k].append(d)
dump = lambda b: '  ' + json.dumps(b, separators=(',', ':')).replace('"', "'")
dumpd = lambda b: dump(b).replace("'kind'", 'kind').replace("'at'", 'at').replace("'volume'", 'volume').replace("'pan'", 'pan').replace("'hz'", 'hz')
js = ("// Made by build/piano-city.py: do not edit by hand. The piano tune 반짝이는 거리, sixteen bars:\n"
      "// each note [second in its bar, MIDI note, volume, seconds held, role] (b the bass at a chord's\n"
      "// head, h the chord held, c the bass's other notes and the short chords, m melody, u the\n"
      "// melody's lower octave).\n"
      "export const CITY = [\n" + ',\n'.join(dump(b) for b in bars) + ",\n];\n"
      "// Its drums, bar by bar ({ kind, at, volume, pan, hz? }, as ui/sound.js jazzDrum plays them).\n"
      "export const CITY_DRUMS = [\n" + ',\n'.join(dumpd(b) for b in drums) + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoCity.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', sum(len(b) for b in drums), 'drums', len(js), 'bytes', [len(b) for b in bars])
