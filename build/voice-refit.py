# -*- coding: utf-8 -*-
"""Spaces a voiced course's captions to 하린's lines in every language it is read in.

Each caption gap becomes at least the longest of that caption's voices (public/assets/voice/
<id>-NN.mp3 and <id>-NN-<lang>.mp3) + 0.7 s; a gap that was already longer stays. Every time
of the course (src/core/courses.js: lapS, stage, fades, still, phases, captions) moves with its
caption, and the stage's KNOTS (src/render/<id>Stage.js: course seconds → the stage's own) are
written again so the pictures keep to the same lines. rail.voice becomes the four languages.

  python -P build/voice-refit.py <course id> [--dry] [--ko]

With --ko only the Korean voices are measured (a course not yet in the other languages), and
rail.voice is left as it is.

It prints the old and new caption times and the longest line of each.
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
sys.stdout.reconfigure(encoding='utf-8')
LANGS = ['ko'] if '--ko' in sys.argv else ['ko', 'en', 'ja', 'zh']
PAD = 0.7  # seconds after the longest line before the next caption
TAIL = 1.0  # seconds after the last line's longest voice before the lap ends
NUM = r'-?\d+(?:\.\d+)?'


def length(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def fmt(x):
    x = round(x, 2)
    return str(int(x)) if x == int(x) else repr(x)


def block_of(src, cid):
    a = src.index("{ id: '%s'" % cid)
    b = src.index('\n  { id:', a + 10) if '\n  { id:' in src[a + 10:] else len(src)
    # (The comment lines before the next course belong to it.)
    c = src.rfind('] }, name:', a, b)
    b = src.index('\n', c)
    return a, b


def main(cid, dry):
    src = open('src/core/courses.js', encoding='utf-8').read()
    a, b = block_of(src, cid)
    block = src[a:b]
    caps = [float(m) for m in re.findall(r'\{ at: (%s), text: t\(' % NUM, block)]
    lap = float(re.search(r'lapS: (%s)' % NUM, block).group(1))
    n = len(caps)
    longest = []
    for i in range(n):
        lens = {}
        for lang in LANGS:
            p = 'public/assets/voice/%s-%02d%s.mp3' % (cid, i + 1, '' if lang == 'ko' else '-' + lang)
            if not os.path.exists(p):
                sys.exit('missing ' + p)
            lens[lang] = length(p)
        longest.append(max(lens.items(), key=lambda kv: kv[1]))
    new = [caps[0]]
    for i in range(1, n):
        new.append(round(new[-1] + max(caps[i] - caps[i - 1], longest[i - 1][1] + PAD), 2))
    new_lap = round(new[-1] + max(lap - caps[-1], longest[-1][1] + TAIL), 2)
    olds, news = caps + [lap], new + [new_lap]

    def f(t):
        # Old course seconds → new: as they were before the first caption, along each gap after.
        if t <= olds[0]:
            return t
        for i in range(1, len(olds)):
            if t <= olds[i]:
                return news[i - 1] + (t - olds[i - 1]) * (news[i] - news[i - 1]) / (olds[i] - olds[i - 1])
        return news[-1] + (t - olds[-1])

    for i in range(n):
        print(f'{i + 1:2d}  {fmt(caps[i]):>7} -> {fmt(new[i]):>7}   longest {longest[i][0]} {longest[i][1]:.2f}')
    print(f'lap {fmt(lap)} -> {fmt(new_lap)}')

    # The stage's KNOTS: the old map (course → stage) through the new times.
    sp = 'src/render/%sStage.js' % cid
    stage = open(sp, encoding='utf-8').read()
    m = re.search(r'KNOTS = \[(.*?)\];', stage, re.S)
    # (The stage's end is a name, END, in most stages: kept as it is in the text.)
    end = re.search(r'export const END = (%s);' % NUM, stage)
    END = float(end.group(1)) if end else None
    knots = [(END if x == 'END' else float(x), y.strip()) for x, y in re.findall(r'\[(%s|END),\s*([^\]]+?)\]' % NUM, m.group(1))]

    def num(s):
        return END if s == 'END' else float(s)

    def g(t):
        for i in range(1, len(knots)):
            c0, s0 = knots[i - 1]
            c1, s1 = knots[i]
            if t <= c1:
                s0, s1 = num(s0), num(s1)
                return s0 + (t - c0) * (s1 - s0) / (c1 - c0)
        return None
    points = sorted(set([k[0] for k in knots[:-1]] + [t for t in caps if t > 0]))
    out = []
    for c in points:
        s = next((k[1] for k in knots if k[0] == c), None)
        s = s if s is not None else fmt(g(c))
        out.append((f(c), s))
    out.append((new_lap, knots[-1][1]))
    # (Only the bends: a point on the straight line through its neighbours is left out.)
    def val(s):
        return num(s)
    keep = [out[0]]
    for i in range(1, len(out) - 1):
        (c0, s0), (c1, s1), (c2, s2) = keep[-1], out[i], out[i + 1]
        v0, v1, v2 = val(s0), val(s1), val(s2)
        if None in (v0, v1, v2) or abs(v0 + (c1 - c0) * (v2 - v0) / (c2 - c0) - v1) > 0.005:
            keep.append(out[i])
    keep.append(out[-1])
    inline = '\n' not in m.group(1)
    if inline:
        knots_txt = 'KNOTS = [' + ', '.join(f'[{fmt(c)}, {s}]' for c, s in keep) + '];'
    else:
        knots_txt = 'KNOTS = [\n' + ''.join(f'  [{fmt(c)}, {s}],\n' for c, s in keep) + '];'
    print(knots_txt)

    # The course's own times.
    nb = block
    nb = re.sub(r'(\{ at: )(%s)(, text: t\()' % NUM, lambda mm: mm.group(1) + fmt(f(float(mm.group(2)))) + mm.group(3), nb)
    nb = re.sub(r'lapS: %s' % NUM, 'lapS: ' + fmt(new_lap), nb, count=1)
    nb = re.sub(r'stage: \[\[(%s), (%s)\]\]' % (NUM, NUM), lambda mm: f'stage: [[{mm.group(1)}, {fmt(new_lap + 10)}]]', nb, count=1)
    nb = re.sub(r'still: \[\[(%s), (%s)\]\]' % (NUM, NUM), lambda mm: f'still: [[{mm.group(1)}, {fmt(new_lap + 10)}]]', nb, count=1)
    nb = re.sub(r'fades: \[([^\]]*)\]', lambda mm: 'fades: [' + ', '.join(fmt(f(float(x))) for x in mm.group(1).split(',')) + ']', nb, count=1)
    ph = re.search(r'phases: \[(.*?)\]\], captions', nb, re.S)
    if ph:
        body = re.sub(r'\[(%s), t\(' % NUM, lambda mm: '[' + fmt(f(float(mm.group(1)))) + ', t(', ph.group(1))
        nb = nb[:ph.start(1)] + body + nb[ph.end(1):]
    if len(LANGS) == 4:
        nb = re.sub(r"voice: \[[^\]]*\]", "voice: ['ko', 'en', 'ja', 'zh']", nb, count=1)
    if dry:
        return
    open('src/core/courses.js', 'w', encoding='utf-8', newline='\n').write(src[:a] + nb + src[b:])
    open(sp, 'w', encoding='utf-8', newline='\n').write(stage[:m.start()] + knots_txt + stage[m.end():])
    print('written')


main(sys.argv[1], '--dry' in sys.argv)
