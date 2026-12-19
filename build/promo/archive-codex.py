"""Moves the work folders of videos that are already public on YouTube out of assets/codex into
assets/codex/_OLD (the user, 2026-12-19: "유튭에 올리고 공개된 것들은 _OLD 디렉토리 만들어서 그쪽으로
옮겨", then "매일 그렇게 해"). Runs every day after the Shorts upload.

A name counts as public when
- Shorts: one of its files in assets/promo/_OLD/upload_done/*.json has "posted", and none of its
  files is still waiting in assets/promo/upload/queue or assets/promo/upload/hold;
- long videos: assets/promo/long/<name>/uploaded.txt says "public" with a time already past, and
  never says PRIVATE (a video taken back to private is being reworked).
For each public name, the folders assets/codex/<name>, <name>Short and those in ALIAS are moved,
and the loose files assets/codex/voice-<name>*.txt with them.

Run: python -P build/promo/archive-codex.py [--dry]
"""
import datetime, glob, json, os, re, shutil, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
CODEX = os.path.join(ROOT, 'assets', 'codex')
OLD = os.path.join(CODEX, '_OLD')
PROMO = os.path.join(ROOT, 'assets', 'promo')
# Shorts whose work folder has another name (set name -> codex folders).
ALIAS = {
    'cydoniaFace': ['cydonia', 'cydoniaShort'], 'eclipseLuck': ['eclipseShort'], 'marsBlue': ['marsBlue2'],
    'redAurora': ['aurora'], 'ringsYoung': ['ringsShort'], 'romanFirst': ['romanShort'],
    'romanLong': ['roman'], 'spacesuitOut': ['spacesuit', 'spacesuitShort'],
    'sunWhite': ['sunColor', 'sunColorShort'], 'theia': ['theiaShort'], 'sunlight': ['sunlight-short'],
}
SET = re.compile(r'^(?:\d+-)?(.+?)-(?:ko|en|ja|zh)\.')


def shorts_public():
    posted = set()
    for p in glob.glob(os.path.join(PROMO, '_OLD', 'upload_done', '*.json')):
        m = SET.match(os.path.basename(p))
        try:
            if m and json.load(open(p, encoding='utf-8')).get('posted'):
                posted.add(m.group(1))
        except (ValueError, OSError):
            pass
    waiting = set()
    for d in ('queue', 'hold'):
        for f in os.listdir(os.path.join(PROMO, 'upload', d)):
            m = SET.match(f)
            if m:
                waiting.add(m.group(1))
    return posted - waiting


def long_public(now):
    names = set()
    for p in glob.glob(os.path.join(PROMO, 'long', '*', 'uploaded.txt')):
        t = open(p, encoding='utf-8').read()
        if 'PRIVATE' in t:
            continue
        times = [datetime.datetime.strptime(d + ' ' + (h or '00:00'), '%Y-%m-%d %H:%M')
                 for d, h in re.findall(r'public (\d{4}-\d\d-\d\d)(?: (\d\d:\d\d))?', t)]
        times += [datetime.datetime.strptime(d, '%Y-%m-%d') for d in re.findall(r'\((\d{4}-\d\d-\d\d) public', t)]
        if times and max(times) <= now:
            names.add(os.path.basename(os.path.dirname(p)))
    return names


def main():
    dry = '--dry' in sys.argv
    names = shorts_public() | long_public(datetime.datetime.now())
    os.makedirs(OLD, exist_ok=True)
    moved = []
    for n in sorted(names):
        folders = list(dict.fromkeys([n, n + 'Short'] + ALIAS.get(n, [])))
        loose = [f for f in os.listdir(CODEX) if os.path.isfile(os.path.join(CODEX, f))
                 and any(f.startswith('voice-' + x) for x in folders)]
        for f in folders + loose:
            src = os.path.join(CODEX, f)
            if os.path.exists(src) and (f in loose or os.path.isdir(src)) \
                    and not os.path.exists(os.path.join(OLD, f)):
                if not dry:
                    shutil.move(src, os.path.join(OLD, f))
                moved.append(f)
    print(('would move: ' if dry else 'moved: ') + (', '.join(moved) or 'nothing'))


if __name__ == '__main__':
    main()
