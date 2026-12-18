"""Cuts a Short of one tour course from one long shot (build/promo/shoot.cjs): the frames as
they were recorded, the captions of a take over them, the shot's own sound (the game's
music, faded out over the end) and the end card, 30 seconds (a Short may run 60). cut.py
holds every frame in memory, 10 GB for a long shot, so this goes straight to ffmpeg.
Run: python -P build/promo/tour.py <lang> <shot> <take>  ->  assets/promo/tour-<shot>-<take>-<lang>.mp4
"""
import json, os, subprocess, sys
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'promo')
SIZE = (1080, 1920)
START_S = 0.1
# Seconds of the shot used, each shot its own (a Short runs 60 s at most, end card too).
SHOT_S = {'auroraDrift': 24.9, 'orbits': 47.9, 'moon': 52.5, 'sides': 60.0, 'sunlight': 60.0, 'figures': 60.0, 'redAurora': 60.0, 'galaxyHold': 60.0, 'milkyBand': 60.0, 'parallax': 60.0, 'liftoff': 60.0, 'expansion': 60.0, 'ocean': 60.0, 'gold': 60.0, 'theia': 60.0, 'moonIllusion': 60.0, 'sameWay': 60.0, 'plutoMass': 60.0, 'cydoniaFace': 60.0, 'stationAir': 60.0, 'marsBlue': 60.0, 'sunWhite': 60.0, 'meteorSand': 60.0, 'twinkleAir': 60.0, 'photoColor': 60.0, 'spacesuitOut': 60.0, 'eclipseLuck': 60.0, 'ringsYoung': 60.0, 'romanFirst': 60.0, 'lensMirror': 60.0, 'fuelTwice': 60.0, 'rabbitHut': 60.0, 'lopsidedHole': 60.0, 'catNebula': 60.0, 'coreWater': 60.0, 'galaxyCount': 60.0, 'holeTime': 60.0, 'sunSiblings': 60.0, 'coreNight': 60.0, 'geminids': 60.0, 'christmasStar': 60.0, 'exoCount': 60.0, 'millerHeat': 60.0, 'millerSight': 60.0, 'marsSpoon': 60.0, 'superMoon': 60.0, 'moonLanding': 60.0, 'heraCrater': 60.0, 'apophisNear': 60.0, 'perihelionWinter': 60.0, 'kamoMoon': 60.0, 'romanErase': 60.0}
# The end card's seconds (the Moon's is longer: 하린 reads its last line over it).
END_S = {'moon': 6.1, 'sides': 6.0, 'sunlight': 6.0, 'figures': 6.0, 'redAurora': 6.0, 'galaxyHold': 6.0, 'milkyBand': 6.0, 'parallax': 6.0, 'liftoff': 6.0, 'expansion': 6.0, 'ocean': 6.0, 'gold': 6.0, 'theia': 6.0, 'moonIllusion': 6.0, 'sameWay': 6.0, 'plutoMass': 6.0, 'cydoniaFace': 6.0, 'stationAir': 6.0, 'marsBlue': 6.0, 'sunWhite': 6.0, 'meteorSand': 6.0, 'twinkleAir': 6.0, 'photoColor': 6.0, 'spacesuitOut': 6.0, 'eclipseLuck': 6.0, 'ringsYoung': 6.0, 'romanFirst': 6.0, 'lensMirror': 6.0, 'fuelTwice': 6.0, 'rabbitHut': 6.0, 'lopsidedHole': 6.0, 'catNebula': 6.0, 'coreWater': 6.0, 'galaxyCount': 6.0, 'holeTime': 6.0, 'sunSiblings': 6.0, 'coreNight': 6.0, 'geminids': 6.0, 'christmasStar': 6.0, 'exoCount': 6.0, 'millerHeat': 6.0, 'millerSight': 6.0, 'marsSpoon': 6.0, 'superMoon': 6.0, 'moonLanding': 6.0, 'heraCrater': 6.0, 'apophisNear': 6.0, 'perihelionWinter': 6.0, 'kamoMoon': 6.0, 'romanErase': 6.0}
FADE_S = 2.5
# From and to (s) of each caption of a take: <shot>-<take>-<n>.png (captions.cjs).
TAKES = {
    'auroraDrift': {
        '1': [(0, 6), (6, 13), (13, 20), (20, 24.9)],
        '2': [(0, 9), (9, 24.9)],
    },
    # Drawn frame by frame (build/promo/orbits.cjs): its times are from 0, its music the
    # shot music60.
    'orbits': {
        '1': [(0, 6), (6, 13), (13, 20), (20, 29), (29, 38), (38, 47.8)],
    },
    'moon': {
        '1': [(0.2, 2.57), (2.57, 5.5), (5.5, 7.1), (7.4, 12.1), (12.1, 17.2), (17.5, 22.6), (22.9, 27.29), (27.29, 30.0), (30.3, 33.58), (33.58, 36.54), (36.54, 39.0), (39.3, 42.8), (42.8, 44.79), (44.79, 48.4), (48.7, 52.5)],
    },
    # (Timed from sides-timing.json.)
    'sides': {'1': []},
    'sunlight': {'1': []},
    'figures': {'1': []},
    'redAurora': {'1': []},
    'galaxyHold': {'1': []},
    'milkyBand': {'1': []},
    'parallax': {'1': []},
    'liftoff': {'1': []},
    'expansion': {'1': []},
    'ocean': {'1': []},
    'moonIllusion': {'1': []},
    'sameWay': {'1': []},
    'plutoMass': {'1': []},
    'cydoniaFace': {'1': []},
    'stationAir': {'1': []},
    'marsBlue': {'1': []},
    'sunWhite': {'1': []},
    'meteorSand': {'1': []},
    'twinkleAir': {'1': []},
    'photoColor': {'1': []},
    'spacesuitOut': {'1': []},
    'eclipseLuck': {'1': []},
    'ringsYoung': {'1': []},
    'romanFirst': {'1': []},
    'lensMirror': {'1': []},
    'fuelTwice': {'1': []},
    'rabbitHut': {'1': []},
    'lopsidedHole': {'1': []}, 'catNebula': {'1': []}, 'coreWater': {'1': []}, 'galaxyCount': {'1': []}, 'holeTime': {'1': []}, 'sunSiblings': {'1': []}, 'coreNight': {'1': []}, 'geminids': {'1': []}, 'christmasStar': {'1': []}, 'exoCount': {'1': []}, 'millerHeat': {'1': []}, 'millerSight': {'1': []}, 'marsSpoon': {'1': []}, 'superMoon': {'1': []}, 'moonLanding': {'1': []}, 'heraCrater': {'1': []}, 'apophisNear': {'1': []}, 'perihelionWinter': {'1': []}, 'kamoMoon': {'1': []}, 'romanErase': {'1': []},
    'gold': {'1': []},
    'theia': {'1': []},
}
# A shot drawn frame by frame takes its sound from another shot.
# From galaxyCount on (2026-12-11) a Short takes one of the game's calm piano tunes, recorded as the game
# plays it (build/promo/tune-record.cjs), not 별밤 피아노 every time (the user: "앞으로 만들 것부터",
# "이미 있는 곡을 돌려 쓰기"); Shorts made before keep theirs.
MUSIC = {'orbits': 'music60', 'moon': 'music60', 'sides': 'music60', 'sunlight': 'music60', 'figures': 'music60', 'redAurora': 'music60', 'galaxyHold': 'music60', 'milkyBand': 'music60', 'parallax': 'music60', 'liftoff': 'music60', 'expansion': 'music60', 'ocean': 'music60', 'gold': 'music60', 'theia': 'music60', 'moonIllusion': 'music60', 'sameWay': 'music60', 'plutoMass': 'music60', 'cydoniaFace': 'starryPiano', 'stationAir': 'starryPiano', 'marsBlue': 'starryPiano', 'sunWhite': 'starryPiano', 'meteorSand': 'starryPiano', 'twinkleAir': 'starryPiano', 'photoColor': 'starryPiano', 'spacesuitOut': 'starryPiano', 'eclipseLuck': 'starryPiano', 'ringsYoung': 'starryPiano', 'romanFirst': 'starryPiano', 'lensMirror': 'starryPiano', 'fuelTwice': 'starryPiano', 'rabbitHut': 'starryPiano', 'lopsidedHole': 'starryPiano', 'catNebula': 'starryPiano', 'coreWater': 'starryPiano', 'galaxyCount': 'voyage', 'holeTime': 'hazy', 'sunSiblings': 'gentle', 'coreNight': 'dream', 'geminids': 'slowWaves', 'christmasStar': 'island', 'exoCount': 'lateBallad', 'millerHeat': 'nocturne', 'millerSight': 'gentle', 'marsSpoon': 'dream', 'superMoon': 'slowWaves', 'moonLanding': 'lateBallad', 'heraCrater': 'voyage', 'apophisNear': 'nocturne', 'perihelionWinter': 'gentle', 'kamoMoon': 'dream', 'romanErase': 'slowWaves'}
# A voice over the music: when (s) each line starts, its file
# assets/promo/<lang>/voice/<name>Short2-<nn>-<lang>.mp3 (하린, made by the TTS session),
# the last over the end card; the film's parts and captions are timed to these lines
# (build/promo/moon.cjs PARTS). The music is turned down under it.
# Which take of 하린's lines a Short reads (the Milky Way's script was rewritten simpler: Short3).
VOICE_TAKE = {'milkyBand': 'Short3', 'plutoMass': '', 'cydoniaFace': '', 'stationAir': '', 'marsBlue': '', 'sunWhite': '', 'meteorSand': '', 'twinkleAir': '', 'photoColor': '', 'spacesuitOut': '', 'eclipseLuck': '', 'ringsYoung': '', 'romanFirst': '', 'lensMirror': '', 'fuelTwice': '', 'rabbitHut': '', 'lopsidedHole': '', 'catNebula': '', 'coreWater': '', 'galaxyCount': '', 'holeTime': '', 'sunSiblings': '', 'coreNight': '', 'geminids': '', 'christmasStar': '', 'exoCount': '', 'millerHeat': '', 'millerSight': '', 'marsSpoon': '', 'superMoon': '', 'moonLanding': '', 'heraCrater': '', 'apophisNear': '', 'perihelionWinter': '', 'kamoMoon': '', 'romanErase': ''}
VOICE = {'sides': [], 'sunlight': [], 'figures': [], 'redAurora': [], 'galaxyHold': [], 'milkyBand': [], 'parallax': [], 'liftoff': [], 'expansion': [], 'ocean': [], 'gold': [], 'theia': [], 'moon': [0.45, 2.82, 5.75, 7.65, 12.35, 17.75, 23.15, 27.54, 30.55, 33.83, 36.79, 39.55, 43.05, 45.04, 48.95, 53.1], 'moonIllusion': [], 'sameWay': [], 'plutoMass': [], 'cydoniaFace': [], 'stationAir': [], 'marsBlue': [], 'sunWhite': [], 'meteorSand': [], 'twinkleAir': [], 'photoColor': [], 'spacesuitOut': [], 'eclipseLuck': [], 'ringsYoung': [], 'romanFirst': [], 'lensMirror': [], 'fuelTwice': [], 'rabbitHut': [], 'lopsidedHole': [], 'catNebula': [], 'coreWater': [], 'galaxyCount': [], 'holeTime': [], 'sunSiblings': [], 'coreNight': [], 'geminids': [], 'christmasStar': [], 'exoCount': [], 'millerHeat': [], 'millerSight': [], 'marsSpoon': [], 'superMoon': [], 'moonLanding': [], 'heraCrater': [], 'apophisNear': [], 'perihelionWinter': [], 'kamoMoon': [], 'romanErase': []}
MUSIC_UNDER_VOICE = 0.5
# Shorts with no end card: the film stops on its last line and loops straight back to the title;
# the line read over the end card is not said (the user, 2026-12-07: "게임 소개는 아예 뺄까", "그래 빼").
# The game's name stays at the top of every frame and in the description.
# Since "지금 만들어져 있는 것도 모두 빼" (same night) no Short has one; END_CARD = True brings it back.
END_CARD = False


# A caption whose last row is the joke: [caption number, second the joke is read] from <name>-timing.json.
JOKE = {}


def main(lang, name, take):
    # (The Moon's film is timed to 하린's lines in each language: build/promo/moon-timing.py.)
    timing = os.path.join(ROOT, lang, f'{name}-timing.json')
    if os.path.exists(timing):
        t = json.load(open(timing, encoding='utf-8'))
        TAKES[name][take] = [tuple(x) for x in t['spans']]
        JOKE[name] = t.get('joke')
        SHOT_S[name], END_S[name], VOICE[name] = t['shot'], t['end'], t['voice']
    # (One recording for every language: the bare view has no words on it.)
    # (A drawn shot has the names over the stage in its language: one for each.)
    folder = os.path.abspath(os.path.join(ROOT, lang if name in MUSIC else 'ko', name))
    times = json.load(open(os.path.join(folder, 'times.json')))
    rel = [t - times[0] for t in times]
    picked = [i for i, t in enumerate(rel) if START_S <= t <= START_S + SHOT_S[name]]
    # The end card on a darkened, blurred last look.
    # (A drawn shot ends in a dip to black: its end card lies on a frame from before it.)
    last = Image.open(os.path.join(folder, f'{picked[-1 - (15 if name in MUSIC else 0)]:05d}.jpg')).convert('RGB').resize(SIZE, Image.LANCZOS)
    back = last.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * 0.35)).convert('RGBA')
    card = os.path.join(ROOT, lang, 'captions', f'end-{name}.png')
    back.alpha_composite(Image.open(card if os.path.exists(card) else os.path.join(ROOT, lang, 'captions', 'end.png')).convert('RGBA'))
    end = os.path.join(folder, f'end-{lang}.jpg')
    back.convert('RGB').save(end, quality=95)
    # Each frame stays until the next was recorded.
    lines = []
    for a, b in zip(picked, picked[1:]):
        lines += [f"file '{os.path.join(folder, f'{a:05d}.jpg')}'".replace('\\', '/'), f'duration {rel[b] - rel[a]:.4f}']
    lines += [f"file '{os.path.join(folder, f'{picked[-1]:05d}.jpg')}'".replace('\\', '/')]
    frames = os.path.join(folder, 'frames.txt')
    open(frames, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    if not END_CARD:
        END_S[name] = 0.0
        VOICE[name] = VOICE[name][:-1]
    total = rel[picked[-1]] - rel[picked[0]] + END_S.get(name, 5.0)
    if total > 180:  # (Shorts run up to 3 minutes since 2024-10; most here aim at 60 s)
        raise SystemExit(f'{total:.1f} s is longer than a Short')
    sound = os.path.abspath(os.path.join(ROOT, 'ko', MUSIC[name])) if name in MUSIC else folder
    # (Music recorded apart starts a second in, past its first quiet.)
    offset = 1.0 if name in MUSIC else START_S + times[0] - json.load(open(os.path.join(folder, 'audio.json')))['start']
    spans = TAKES[name][take]
    # (Each caption: start, end, picture, fade in, fade out. The joke's caption is cut in two: without
    # its last row till the joke is read, then whole, the row popping up with the words.)
    shows = []
    for n, (a, b) in enumerate(spans, 1):
        png = os.path.join(ROOT, lang, 'captions', f'{name}-{take}-{n}.png')
        joke = JOKE.get(name)
        if joke and joke[0] == n and a < joke[1] < b:
            shows += [(a, joke[1], png[:-4] + 'a.png', True, False), (joke[1], b, png, False, True)]
        else:
            shows.append((a, b, png, True, True))
    inputs = ['-f', 'concat', '-safe', '0', '-i', frames]
    graph = [f'[0:v]fps=30,scale={SIZE[0]}:{SIZE[1]}[f0]']
    for n, (a, b, png, fades_in, fades_out) in enumerate(shows, 1):
        # The first words (the title) are there at full strength from the very first frame: a
        # viewer swiping the feed decides in the first second, and a title still fading in read
        # as an empty screen (the user, 2026-12-06: "제목 처음부터 밝게 띄우는 거 넣어").
        first = n == 1 and a < 0.5
        if first:
            a = 0.0
        length = round(b - a, 2)
        inputs += ['-loop', '1', '-t', str(length), '-framerate', '30', '-i', png]
        fade_in = '' if first or not fades_in else 'fade=t=in:st=0:d=0.4:alpha=1,'
        fade_out = f'fade=t=out:st={length - 0.4}:d=0.4:alpha=1,' if fades_out else ''
        graph.append(f'[{n}:v]format=rgba,{fade_in}{fade_out}setpts=PTS+{a}/TB[w{n}]')
        graph.append(f'[f{n - 1}][w{n}]overlay=eof_action=pass[f{n}]')
    k = len(shows)
    # (The music looped when a film runs longer than its recording.)
    inputs += ['-stream_loop', '-1', '-i', os.path.join(sound, 'audio.webm'), '-loop', '1', '-t', str(END_S.get(name, 5.0) or 0.1), '-framerate', '30', '-i', end]
    if not END_CARD:
        graph.append(f'[f{k}]scale=in_range=pc:out_range=tv,format=yuv420p,setsar=1[v]')
    else:
        graph.append(f'[f{k}]scale=in_range=pc:out_range=tv,format=yuv420p,setsar=1[main]')
        graph.append(f'[{k + 2}:v]fps=30,scale={SIZE[0]}:{SIZE[1]}:in_range=pc:out_range=tv,format=yuv420p,setsar=1[end]')
        graph.append('[main][end]concat=n=2:v=1:a=0[v]')
    music = (f'[{k + 1}:a]atrim={offset:.3f}:{offset + total:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.3,'
             f'afade=t=out:st={(total if name in MUSIC else min(total, rel[-1] - START_S)) - FADE_S:.3f}:d={FADE_S},apad=whole_dur={total:.3f}')
    # (Without the voice files yet, a film with the music alone, to look at.)
    voiced = name in VOICE and os.path.exists(os.path.join(ROOT, lang, 'voice', f'{name}{VOICE_TAKE.get(name, "Short2")}-01-{lang}.mp3'))
    if name in VOICE and not voiced:
        print('no voice yet: the music alone')
    if voiced:
        said = []
        for n, at in enumerate(VOICE[name], 1):
            inputs += ['-i', os.path.join(ROOT, lang, 'voice', f'{name}{VOICE_TAKE.get(name, "Short2")}-{n:02d}-{lang}.mp3')]
            graph.append(f'[{k + 2 + n}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(at * 1000)}:all=1[v{n}]')
            said.append(f'[v{n}]')
        graph.append(music + f',aresample=48000,aformat=channel_layouts=stereo,volume={MUSIC_UNDER_VOICE}[m]')
        graph.append(f'[m]{"".join(said)}amix=inputs={len(said) + 1}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
    else:
        graph.append(music + ',loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
    film = os.path.join(ROOT, f'tour-{name}-{take}-{lang}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(graph), '-map', '[v]', '-map', '[a]',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-c:a', 'aac', '-b:a', '192k',
                    '-movflags', '+faststart', film], check=True)
    print(film, f'{total:.1f} s, {len(picked)} frames')


main(*sys.argv[1:4])
