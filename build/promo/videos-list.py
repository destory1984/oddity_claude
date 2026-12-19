"""Keep assets/promo/upload/videos.json: one list of every video on the oddity channel.

videos.json is the record. This script only ADDS what it can find on disk and never drops
what was typed by hand (long videos, "related", "topic", "status"):
  - Shorts from assets/promo/_OLD/upload_done/NN-name-lang.json ("url", "posted", "title")
  - older Shorts from assets/promo/upload/studio-videos.json (id, set, lang; 2026-12-06)

Shape:
  {"sets": {"<name>": {"kind": "short"|"long", "topic": "...", "related": "<long set name>"|null,
                       "langs": {"ko": {"id", "title", "posted", "status", "related_set"}, ...}}}}
  "related"           the long video this Short set should point to (same language).
  langs.<l>.related_set  what is really set in Studio now (null = nothing), filled after a check.

Run: python -X utf8 -P build/promo/videos-list.py
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UP = os.path.join(ROOT, 'assets', 'promo', 'upload')
OUT = os.path.join(UP, 'videos.json')
DONE = os.path.join(ROOT, 'assets', 'promo', '_OLD', 'upload_done')


def load():
    if os.path.exists(OUT):
        with open(OUT, encoding='utf-8') as f:
            return json.load(f)
    return {"sets": {}}


def entry(db, name, kind):
    s = db["sets"].setdefault(name, {"kind": kind, "topic": "", "related": None, "langs": {}})
    return s


def merge_lang(s, lang, **kw):
    cur = s["langs"].setdefault(lang, {})
    for k, v in kw.items():
        if v and not cur.get(k):
            cur[k] = v


def main():
    db = load()
    old = os.path.join(UP, 'studio-videos.json')
    if os.path.exists(old):
        with open(old, encoding='utf-8') as f:
            for v in json.load(f):
                if v.get('set'):
                    merge_lang(entry(db, v['set'], 'short'), v['lang'], id=v['id'])
    if os.path.isdir(DONE):
        for fn in sorted(os.listdir(DONE)):
            m = re.match(r'(\d+)-(.+)-(ko|en|ja|zh)\.json$', fn)
            if not m:
                continue
            with open(os.path.join(DONE, fn), encoding='utf-8') as f:
                j = json.load(f)
            vid = (re.search(r'([\w-]{11})$', j.get('url', '')) or [None, None])[1]
            merge_lang(entry(db, m.group(2), 'short'), m.group(3),
                       id=vid, title=j.get('title'), posted=j.get('posted'))
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(db, f, ensure_ascii=False, indent=1)
    shorts = sum(1 for s in db["sets"].values() if s["kind"] == 'short')
    longs = sum(1 for s in db["sets"].values() if s["kind"] == 'long')
    print(f'videos.json: {shorts} short sets, {longs} long sets')


if __name__ == '__main__':
    main()
