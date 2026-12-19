"""Puts the voices and quiet music under a long video drawn by build/promo/long/render.cjs.
Each line's voice starts at its time in assets/promo/long/<name>/<lang>-timing.json; the music
(the starryPiano tune of the Shorts, looped) runs under it at MUSIC_UNDER_VOICE, fading in and out.
Run: python -P build/promo/long/mix.py <name> [lang]  ->  assets/promo/long/<name>/<name>-<lang>.mp4
"""
import json, os, subprocess, sys

HERE = os.path.dirname(__file__)
ROOT = os.path.join(HERE, '..', '..', '..')
MUSIC = os.path.join(ROOT, 'assets', 'promo', 'ko', 'starryPiano', 'audio.webm')
MUSIC_UNDER_VOICE = 0.22
# Another music track (already shaped, e.g. louder where nobody speaks): MIX_MUSIC=<file> MIX_VOL=1.0.
MUSIC = os.environ.get('MIX_MUSIC', MUSIC)
MUSIC_UNDER_VOICE = float(os.environ.get('MIX_VOL', MUSIC_UNDER_VOICE))
# MIX_GAIN=<dB>: a fixed gain and a limiter in place of loudnorm. loudnorm in one pass evens out
# the loudness as it goes, so a quiet stretch of music with no voice (milkyLong's 8 minutes of
# photos) came out as loud as the speech; a fixed gain keeps the levels as mixed.
GAIN = os.environ.get('MIX_GAIN')
NORM = f'volume={GAIN}dB,alimiter=limit=0.89:level=disabled' if GAIN else 'loudnorm=I=-14:TP=-1.5:LRA=11'


def main(name, lang='ko'):
    d = os.path.join(ROOT, 'assets', 'promo', 'long', name)
    timing = json.load(open(os.path.join(d, f'{lang}-timing.json'), encoding='utf-8'))
    total = timing['total']
    voices = []
    # MIX_NOVOICE=1: no voices at all (a music video whose lines are only read on screen); the music
    # is then the whole sound.
    for i, ln in enumerate([] if os.environ.get('MIX_NOVOICE') == '1' else timing['lines'], 1):
        f = os.path.join(d, os.environ.get('LONG_VOICE', 'voice'), f'{name}-{i:03d}-{lang}.mp3')  # LONG_VOICE: see timing.py
        if not os.path.exists(f):
            if os.environ.get('DRAFT') == '1':  # a draft may go out before every voice is in: that line is silent
                print('draft: no voice yet for line', i)
                continue
            sys.exit(f'missing voice {f}')
        voices.append((f, ln['s']))
    # Many inputs: mix the voices in a first pass into one track (an ffmpeg filter per voice).
    track = os.path.join(d, f'{lang}-voices.wav')
    args, graph = ['-f', 'lavfi', '-t', f'{total:.3f}', '-i', 'anullsrc=r=48000:cl=stereo'], ['[0:a]anull[v0]']
    for n, (f, at) in enumerate(voices, 1):
        args += ['-i', f]
        graph.append(f'[{n}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(at * 1000)}:all=1[v{n}]')
    graph.append(''.join(f'[v{n}]' for n in range(len(voices) + 1)) + f'amix=inputs={len(voices) + 1}:normalize=0:duration=longest,apad=whole_dur={total:.3f}[a]')
    script = os.path.join(d, f'{lang}-voices.txt')
    open(script, 'w', encoding='utf-8').write(';\n'.join(graph))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *args, '-/filter_complex', script, '-map', '[a]', '-t', f'{total:.3f}', track], check=True)
    draft = os.environ.get('DRAFT') == '1'  # the quick review copy from render.cjs DRAFT=1
    video = os.path.join(d, f'{lang}-video-draft.mp4' if draft else f'{lang}-video.mp4')
    out = os.path.join(d, f'{name}-{lang}-draft.mp4' if draft else f'{name}-{lang}.mp4')
    music = (f'[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{total:.3f},asetpts=PTS-STARTPTS,'
             f'afade=t=in:d=2,afade=t=out:st={total - 4:.3f}:d=4,volume={MUSIC_UNDER_VOICE}[m]')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-i', track, '-stream_loop', '-1', '-i', MUSIC,
                    '-filter_complex', music + ';[1:a][m]amix=inputs=2:normalize=0:duration=first,' + NORM + ',aresample=48000[a]',
                    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', f'{total:.3f}', out], check=True)
    print(out, f'{total:.1f} s')


main(*sys.argv[1:])
