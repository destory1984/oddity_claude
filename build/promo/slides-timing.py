"""Times a Short drawn by build/promo/slides.cjs to 하린's lines in one language (as photoColor-timing.py):
each line has its own part, shown as long as the line is read; when each caption stands and each
line is read (build/promo/tour.py). The lines are assets/promo/<lang>/voice/<name>-NN-<lang>.mp3,
the last one (the game's name) not read (tour.py END_CARD = False) but still counted.
Run: python -P build/promo/slides-timing.py <name> <lang>  ->  assets/promo/<lang>/<name>-timing.json
"""
import json, os, subprocess, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'promo')
LEAD, GAP, TAIL = 0.25, 0.35, 0.25  # seconds before a part's line, between lines, after it
CAPTION_EARLY = 0.25  # a caption comes up this much before its line
TITLE = 3.0  # seconds of the title over the first photo before the first line


def length(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def main(name, lang):
    global LEAD, TAIL, TITLE
    if lang == 'ja':
        # (Japanese reads longest: tighter gaps and a shorter title keep it near 60 s.)
        LEAD, TAIL, TITLE = 0.15, 0.15, 2.5
    spec = json.load(open(os.path.join(os.path.dirname(__file__), f'{name}-lines.json'), encoding='utf-8'))
    n_lines = len(spec['ko'])
    # (A Short may hold some parts longer than their lines: {"part number": seconds}, e.g. a zoom.)
    least = {int(k) - 1: v for k, v in spec.get('least', {}).items()}
    N = n_lines - 1  # lines over the parts; the last one is the game's name
    folder = os.path.join(ROOT, lang, 'voice')
    lines = [length(os.path.join(folder, f'{name}-{n:02d}-{lang}.mp3')) for n in range(1, n_lines + 1)]
    starts, spans, films = [0.0] * N, [None] * N, []
    t0 = 0.0
    for i in range(N):
        t = t0 + LEAD + (TITLE if i == 0 else 0)
        starts[i] = round(t, 2)
        film = round(max(t + lines[i] + TAIL - t0 + 0.05, least.get(i, 0)), 1)
        films.append(film)
        end = t0 + film
        spans[i] = [round(max(t0 + (TITLE if i == 0 else 0), starts[i] - CAPTION_EARLY), 2), round(end - 0.1, 2)]
        t0 = end
    end_s = round(0.5 + lines[N] + 1.2, 1)
    out = {'films': films, 'spans': [[0.2, TITLE - 0.1]] + spans, 'voice': starts + [round(t0 + 0.5, 2)], 'shot': round(t0 - 0.1, 2), 'end': end_s}
    # (The joke's row of its caption comes up as the joke is read: spec "joke": { line, at: {lang: s} },
    # at = seconds into that line's mp3; tour.py shows <name>-1-<line + 1>a.png till then.)
    joke = spec.get('joke')
    if joke and lang in joke.get('at', {}):
        out['joke'] = [joke['line'] + 1, round(starts[joke['line'] - 1] + joke['at'][lang], 2)]
    json.dump(out, open(os.path.join(ROOT, lang, f'{name}-timing.json'), 'w', encoding='utf-8'))
    print(name, lang, f'{t0:.1f} s', films)
    if t0 > 60:
        print('longer than 60 s')


main(sys.argv[1], sys.argv[2])
