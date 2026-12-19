"""Times a long (landscape) video to its read lines (the user, 2026-12-10: "로먼 망원경 소개와 이번에
공개된 사진들을 분석하는 10분짜리 유튭 영상 만들어보자"). The lines are the numbered lines of
assets/codex/<name>/final-ko.md; their voices are assets/promo/long/<name>/voice/<name>-NNN-<lang>.mp3.
A line without its voice yet is timed from its length in letters, so the pictures can be drawn first.
Run: python -P build/promo/long/timing.py <name> [lang]  ->  assets/promo/long/<name>/<lang>-timing.json
"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(__file__)
ROOT = os.path.join(HERE, '..', '..', '..')
LEAD = 1.2      # seconds before the first line
GAP = 0.45      # between lines
SECTION = 1.1   # more before a line that opens a section ([...] above it in final-ko.md)
TAIL = 4.0      # after the last line
# More seconds after some lines, to hold a picture (build/promo/long/<name>-hold.json: {"16": 3.5}).
# NOVOICE=1: a video with no voice, its lines only read on screen (the user, 2026-12-12, milkyLong as a
# music video: "목소리 없애고, 자막만으로 처리하고"). Each line stays up long enough to read at an
# easy pace, READ letters a second, and at least SHORTEST seconds.
NOVOICE = os.environ.get('NOVOICE') == '1'
READ, SHORTEST = 5.5, 3.5


def length(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def main(name, lang='ko'):
    # LONG_SCRIPT=<file name in assets/codex/<name>/> and LONG_VOICE=<folder> pick another version of a video
    # (goldenRecord v2: LONG_SCRIPT=draft-ko-v2-cynical.md LONG_VOICE=voice-v2); the defaults are final-<lang>.md and voice/.
    text = open(os.path.join(ROOT, 'assets', 'codex', name, os.environ.get('LONG_SCRIPT', f'final-{lang}.md')), encoding='utf-8').read()
    lines, opens, pending = [], set(), False
    for row in text.splitlines():
        if row.startswith('['):
            pending = True
        m = re.match(r'^(\d+)\. (.*)$', row)
        if m:
            if pending:
                opens.add(len(lines))
            pending = False
            lines.append(m.group(2))
    hp = os.path.join(HERE, f'{name}-hold.json')
    hold = {int(k): v for k, v in json.load(open(hp)).items()} if os.path.exists(hp) else {}
    folder = os.path.join(ROOT, 'assets', 'promo', 'long', name, os.environ.get('LONG_VOICE', 'voice'))
    out, t, guessed = [], LEAD, 0
    for i, said in enumerate(lines):
        if i and i in opens:
            t += SECTION
        f = os.path.join(folder, f'{name}-{i + 1:03d}-{lang}.mp3')
        if NOVOICE:
            d = max(SHORTEST, len(re.sub(r'\s', '', said)) / READ + 1.0)
        elif os.path.exists(f):
            d = length(f)
        else:
            d = len(re.sub(r'\s', '', said)) / 6.3 + 0.3
            guessed += 1
        out.append({'s': round(t, 2), 'e': round(t + d, 2), 'text': said, 'open': i in opens})
        t += d + GAP + hold.get(i + 1, 0)
    total = round(t - GAP + TAIL, 2)
    json.dump({'lines': out, 'total': total}, open(os.path.join(ROOT, 'assets', 'promo', 'long', name, f'{lang}-timing.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(name, lang, f'{len(lines)} lines, {total:.1f} s ({total / 60:.1f} min)', 'read on screen' if NOVOICE else f'{guessed} guessed' if guessed else 'all voiced')


main(*sys.argv[1:])
