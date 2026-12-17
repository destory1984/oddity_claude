"""The picture of 「밤의 지구와 함께하는 사티 짐노페디」 (build/promo/long/nightGymnopedie.js says why).

  python -P build/promo/long/window.py bg       -> assets/promo/long/nightGymnopedie/bg.mp4 and data.js
  python -P build/promo/long/window.py compose  -> ko-video.mp4 (bg in the window, window.png, ko-overlay.mov)

bg: NASA's ISS time-lapses (clips/, from eol.jsc.nasa.gov, public domain), NASA's title cards cut off,
each stretched to its slot (frames blended, so a 12-frame-a-second clip slowed four times still flows),
brightened where it is very dark, and cross-faded into the next. data.js hands the passes (slot, start and
end of the ground track, words) and the coastlines (land.json, Natural Earth 110 m, public domain) to the
scene script. compose: the time-lapse is fitted into the window's box of art/window.png (whose window is
cut out to alpha), the painting laid over it, the overlay (render.cjs with OVERLAY=1) on top.
"""
import json, os, subprocess, sys

HERE = os.path.dirname(__file__)
NAME = os.environ.get('WIN', 'nightGymnopedie')  # which video: WIN=moonSonata for 「달과 함께하는 베토벤 월광」
D = os.path.join(HERE, '..', '..', '..', 'assets', 'promo', 'long', NAME)
XF = 3.0  # seconds of a cross-fade
# Each pass uses half of what it first did, so the Earth goes by at half the speed (the user, 2026-12-14:
# "지구가 너무 빨리 지나간다. 속도 절반으로"); the last keeps its second half, which has the sunrise.
# Then a quarter of that (2026-12-15: "지상 움직이는 속도 25%로 줄여"): each pass keeps the first quarter of
# its span (the last, its last quarter, the sunrise), the ground track and the place cut to match.
# clip, source seconds used, seconds on screen (with its fade), crop (w, h, x, y as fractions) and brightness,
# where the ground track starts and ends ([lat, lon]), the place and the line shown.
PASSES = [
    ('sunsetchina_iss_20120413', 4.0, 4.75, 30, None, 0.0, [23, 116], [26.9, 119.2],
     '중국 남동부 · 해넘이', '우주정거장에서는 해가 하루에 열여섯 번쯤 집니다'),
    ('Europe-at-Night_ISS061_2020-01', 5.5, 12.06, 55, None, 0.0, [52, -1], [50.7, 6.5],
     '영국 → 서유럽 · 유럽의 밤', '불빛이 끊긴 어두운 곳은 대개 바다입니다'),
    ('lightningstorms_iss_20120218', 3.0, 3.88, 25, None, 0.04, [3, 32.5], [1.85, 33.35],
     '우간다 · 번개', '구름 속에서 번쩍이는 빛은 번개입니다'),
    ('aurBorealis_ISS_20170928', 4.0, 9.0, 55, None, 0.0, [55, -150], [52.4, -139.3],
     '알래스카 남쪽 바다 · 오로라', '오로라는 태양에서 온 입자가 대기와 부딪혀 빛납니다'),
    ('SouthernHemisphere_2018-04', 85.9, 97.0, 82, (0.80, 0.80, 0.0, 0.0), 0.0, [-38.8, 121.3], [-35, 135],
     '오스트레일리아 남쪽 · 남극광과 해돋이', '남쪽 하늘에도 오로라가 뜹니다'),
]


# 「달과 함께하는 베토벤 월광」 (the user, 2026-12-14: "월광은 좋아.. 저걸로 해"): the same window, the Moon
# outside, from NASA's ISS moon time-lapses (eol.jsc.nasa.gov, public domain). No ground track: from/to None.
# The rising-moon clip was taken out: the Moon is a speck that soon hides behind the station's own modules,
# which fill the top of the frame (the user, 2026-12-15: "이건 뭐야?", "응 빼고 다시 구워").
MOON = [
    ('still-small', 0.0, 85.0, 85, None, 0.0, None, None,
     '밤하늘의 달', '달빛은 햇빛이 달 표면에 반사된 빛입니다'),
    ('still-full', 0.0, 85.0, 85, None, 0.0, None, None,
     '보름달', '달은 늘 같은 얼굴을 지구 쪽으로 향합니다'),
    ('MoonCompilation', 0.5, 23.0, 65, None, -1, None, None,
     '지구 대기 가장자리 · 달이 진다', '달이 대기 너머로 질 때는 납작하게 찌그러져 보입니다'),
    ('moonset_iss_20120109', 2.5, 24.0, 85, None, -1, None, None,
     '대서양 위 · 달이 진다', '대기를 지나는 달빛은 붉게 보이기도 합니다'),
    ('moonset_iss_20121229', 2.5, 19.0, 75, None, -1, None, None,
     '남아메리카 위 · 달이 진다', '달은 해마다 3.8cm씩 지구에서 멀어집니다'),
    ('moonglow_iss_20140130', 2.0, 9.5, 54, None, -1, None, None,
     '북태평양 위 · 달빛, 그리고 해돋이', '달빛이 구름을 비추고, 곧 해가 뜹니다'),
]
# The compilation's moons are separate photos that jump about, blended into a swimming double moon (the user,
# 2026-12-15: "달이 너무 빨리 움직여서 불편해.. 어지러움"): those two passes are one photo each, slowly closing in
# (clips/still-full.mp4, still-small.mp4: MoonCompilation at 55 s (whole frame) and 63.5 s, zoom 1 -> 1.07 over 85 s).
if NAME == 'moonSonata':
    PASSES = MOON

# 「폭풍의 지구와 함께하는 쇼팽 발라드」 (the user, 2026-12-15: "쇼팽 「발라드」 1번 만들자", the window: "하린 창가
# 셋째 편"). The piece starts hushed and ends in a storm, so does the window: the Milky Way, night cities,
# aurora, then typhoons and lightning in the coda, and the Sun that does not set at the end. Slots fit
# the 8 min 52 s take that follows Olga Scheps (render.py FOLLOW=scheps).
BALLADE = [
    ('milkywaystars_iss_20120624', 3.5, 20.0, 40, None, 0.0, None, None,
     '대서양 위 · 은하수', '도시 불빛이 드문 바다 위에서는 은하수가 또렷이 보입니다'),
    ('europecitylights_iss_20120414', 2.5, 84.0, 71, None, 0.0, None, None,
     '유럽의 밤', '밝은 불빛이 모인 곳이 큰 도시입니다'),
    ('USnight_iss_20111016', 3.0, 29.0, 62, None, 0.0, None, None,
     '미국의 밤 · 달빛', '달이 밝은 밤에는 구름도 하얗게 보입니다'),
    ('aurora_iss_20110917', 1.5, 22.5, 67, None, 0.0, None, None,
     '남쪽 하늘 · 오로라', '오로라의 초록빛은 산소가 내는 빛입니다'),
    ('borealiscanada_iss_20120202', 3.5, 38.0, 54, None, 0.03, None, None,
     '캐나다 위 · 오로라', '오로라는 북극과 남극 가까운 하늘에 자주 뜹니다'),
    ('pacificaurora_iss_20120122', 3.5, 28.0, 54, None, 0.0, None, None,
     '북태평양 위 · 오로라', '오로라 위쪽의 붉은빛도 산소가 내는 빛입니다'),
    ('tsdoksuri_iss_20120628', 1.0, 80.0, 58, None, -1, None, None,
     '열대 폭풍 독수리', '태풍은 따뜻한 바다에서 힘을 얻습니다'),
    ('irene_iss_20110826', 0.3, 5.6, 36, None, -1, None, None,
     '대서양 · 허리케인 아이린', '태풍과 허리케인은 부르는 이름만 다른 같은 폭풍입니다'),
    ('lightningstorms_iss_20120218', 3.0, 10.5, 49, None, 0.04, None, None,
     '우간다 → 잔지바르 · 번개', '지구에서는 1초에 40번쯤 번개가 칩니다'),
    ('sun_iss_20130106', 1.0, 57.5, 71, None, -1, None, None,
     '해가 지지 않는 궤도', '해마다 며칠은 우주정거장이 지구 그림자에 들지 않고 돕니다'),
]
# Busoni's 1920s Ampico roll (50047) replaced the computer take: 463 s instead of 533 s, so the slots are
# shortened to fit, and the Earth turns three times slower (the user, 2026-12-16: "회전 속도만 좀 느리게 해서
# 굽자"): each pass shows a third of its old source span over its slot.
BALLADE_SLOW = 3
BALLADE_SLOTS = [35, 63, 55, 59, 48, 48, 51, 32, 43, 62]
BALLADE = [(c, a, round(a + (b - a) / BALLADE_SLOW, 2), s, *r)
           for (c, a, b, _, *r), s in zip(BALLADE, BALLADE_SLOTS)]
if NAME == 'chopinBallade':
    PASSES = BALLADE

# 「도시의 밤과 함께하는 거슈윈 랩소디 인 블루」 (the user, 2026-12-17: "랩소디 인 블루로 긴 영상 만들자", window
# "도시의 밤", whole piece). Gershwin's own 1925 Duo-Art roll, in Terry Smythe's own scan of the Play-Rite recut (7094-6872,
# non-commercial; the Aeolian 70947/68787 scan in the same zip has its middle range a semitone low, the user:
# "이상한데?") is 862.9 s; with the 1.5 s lead and a short tail the video is 868 s. New York first, where the
# piece was first played in 1924, then the night flies east over America, Europe, the Nile and India to a
# sunrise for the finale. The love theme (about 9:00 into the roll) falls on the quiet Mediterranean pass.
RHAPSODY = [
    ('eunitedstates_iss_20120129', 3.5, 41.0, 85, None, 0.0, None, None,
     '멕시코만 → 미국 동부 해안', '해안을 따라 도시 불빛이 줄지어 이어집니다'),
    ('EastCoast-Night_ISS061_2019-12', 5.5, 40.4, 80, None, 0.04, None, None,
     '워싱턴 → 뉴욕', '이 곡은 1924년 뉴욕에서 처음 연주되었습니다'),
    ('eastus_iss_20120412', 3.5, 40.0, 85, None, 0.0, None, None,
     '시카고 → 오대호 → 뉴욕', '불빛 사이의 넓고 어두운 곳은 오대호입니다'),
    ('NAatnight_ISS059_2019-05', 3.5, 27.5, 65, None, 0.03, None, None,
     '멕시코시티 → 휴스턴 → 퀘벡', '크게 빛나는 불빛 덩어리 하나하나가 큰 도시입니다'),
    ('acrossUS_iss_20111015', 3.5, 16.0, 50, None, 0.0, None, None,
     '미국 북부 → 캐나다 · 오로라', '구름 사이로 도시 불빛이 비칩니다'),
    ('USatnight_ISS059_2019-05', 3.5, 10.2, 40, None, 0.0, None, None,
     '일리노이 → 플로리다', '플로리다반도는 불빛으로 모양이 드러납니다'),
    ('NightStars_ISS059_2019-05', 3.5, 21.2, 65, None, 0.0, None, None,
     '태평양 → 북아메리카 · 별', '우주정거장은 지구를 한 바퀴 도는 데 90분쯤 걸립니다'),
    ('auroraus_iss_20120413', 4.5, 35.0, 80, None, 0.03, None, None,
     '캐나다 남부 → 오대호 · 오로라', '초록빛 오로라 아래로 도시들이 지나갑니다'),
    ('Europe-Med-atNight_ISS061_2019-11', 5.5, 44.2, 85, None, 0.04, None, None,
     '모로코 → 지브롤터 해협 → 이탈리아', '좁은 해협을 사이에 두고 유럽과 아프리카가 마주 봅니다'),
    ('Nile-at-Night_ISS061_2019-11', 5.5, 46.8, 80, None, 0.04, None, None,
     '지중해 → 나일강 → 사우디아라비아', '나일강 주변의 불빛이 강줄기의 모양을 드러냅니다'),
    ('Nightpass-Africa-and-India_ISS061_2019-10', 5.5, 25.5, 75, None, 0.04, None, None,
     '인도 남부 → 방글라데시', '지평선이 밝아지면 곧 해가 떠오릅니다'),
    ('solstice_iss_20120606', 3.5, 58.0, 111, None, -1, None, None,
     '해돋이', '우주정거장에서는 하루에 열여섯 번쯤 해가 뜹니다'),
]
if NAME == 'gershwinRhapsody':
    PASSES = RHAPSODY

# RIFE=1: the slowed clips get new in-between frames from RIFE (rife-ncnn-vulkan v4.6, MIT, on the GPU) instead
# of ffmpeg's cross-blending, so a clip slowed many times still flows (the user, 2026-12-15: "DLSS 같은 기능
# 없니?", "응 RIFE 받아서 써"). The frames go to <video>/rife/<n>/ (kept, keyed by clip and span).
RIFE = os.environ.get('RIFE') == '1'
RIFE_EXE = os.path.join(HERE, '..', '..', '..', 'assets', 'codex', 'rife', 'rife-ncnn-vulkan-20221029-windows')


def rife_frames(clip, a, b, slot):
    key = f'{clip}_{a}_{b}_{slot}'
    out = os.path.join(D, 'rife', key)
    n = int(round(slot * 30)) + 2
    if os.path.isdir(out) and len(os.listdir(out)) >= n:
        return out
    src = out + '-in'
    for d in (src, out):
        os.makedirs(d, exist_ok=True)
        for x in os.listdir(d): os.remove(os.path.join(d, x))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(a), '-t', str(b - a), '-i',
                    os.path.join(D, 'clips', clip + '.mp4'), '-fps_mode', 'passthrough', os.path.join(src, '%08d.png')], check=True)
    subprocess.run([os.path.join(RIFE_EXE, 'rife-ncnn-vulkan.exe'), '-i', src, '-o', out, '-m',
                    os.path.join(RIFE_EXE, 'rife-v4.6'), '-n', str(n), '-f', 'jpg'], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for x in os.listdir(src): os.remove(os.path.join(src, x))
    os.rmdir(src)
    return out


def bg():
    ins, parts, t, table = [], [], 0.0, []
    for i, (clip, a, b, slot, crop, bright, p0, p1, place, say) in enumerate(PASSES):
        f = []
        if crop:
            f.append(f'crop=iw*{crop[0]}:ih*{crop[1]}:iw*{crop[2]}:ih*{crop[3]}')
        if RIFE:
            ins += ['-framerate', '30', '-i', os.path.join(rife_frames(clip, a, b, slot), '%08d.jpg')]
            f += ['scale=1920:1080:force_original_aspect_ratio=increase', 'crop=1920:1080', 'setsar=1',
                  f'trim=duration={slot}', 'setpts=PTS-STARTPTS', 'fps=30', 'settb=AVTB', 'format=yuv420p']
        else:
            ins += ['-ss', str(a), '-t', str(b - a), '-i', os.path.join(D, 'clips', clip + '.mp4')]
            f += ['scale=1920:1080:force_original_aspect_ratio=increase', 'crop=1920:1080', 'setsar=1',
                  f'setpts={slot / (b - a):.4f}*(PTS-STARTPTS)', 'framerate=fps=30:interp_start=0:interp_end=255:scene=100',
                  f'trim=duration={slot}', 'setpts=PTS-STARTPTS', 'fps=30', 'settb=AVTB', 'format=yuv420p']
        if bright and bright < 0:  # a glaring white limb pressed down (the user, 2026-12-15: "지구 가장자리 밝기 좀 줄여")
            f.insert(-1, 'curves=all=0/0 0.35/0.32 0.65/0.47 1/0.6')
        elif bright:
            f.insert(-1, f'eq=brightness={bright}:gamma=1.35:saturation=1.1')
        parts.append(f'[{i}:v]' + ','.join(f) + f'[c{i}]')
        table.append({'t0': round(t, 2), 't1': round(t + slot, 2), 'from': p0, 'to': p1, 'place': place, 'say': say})
        t += slot - XF
    # cross-fades: xfade needs each offset from the start of the joined stream
    chain, prev, off = [], 'c0', 0.0
    for i in range(1, len(PASSES)):
        off += PASSES[i - 1][3] - XF
        chain.append(f'[{prev}][c{i}]xfade=transition=fade:duration={XF}:offset={off:.2f}[x{i}]')
        prev = f'x{i}'
    graph = ';'.join(parts + chain)
    out = os.path.join(D, 'bg.mp4')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', graph, '-map', f'[{prev}]',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], check=True)
    write_data(table)
    print(out, f'{t + XF:.1f} s;', ' | '.join(f"{p['t0']}-{p['t1']}" for p in table))


def table_only():
    t, table = 0.0, []
    for (clip, a, b, slot, crop, bright, p0, p1, place, say) in PASSES:
        table.append({'t0': round(t, 2), 't1': round(t + slot, 2), 'from': p0, 'to': p1, 'place': place, 'say': say})
        t += slot - XF
    return table


def write_data(table=None):
    """data.js: the passes, and the land as a 1440 x 720 equirectangular bit mask (base64), which the scene
    script reads pixel by pixel to paint the globe; drawing the coast polygons in orthographic view cut
    wedges where a coast went round the back (the user, 2026-12-14: "지도가 깨졌다")."""
    import base64
    from PIL import Image, ImageDraw
    table = table or table_only()
    lp = os.path.join(D, 'land.json')
    mask = ''
    if os.path.exists(lp):
        im = Image.new('1', (1440, 720), 0); dr = ImageDraw.Draw(im)
        for ring in json.load(open(lp)):
            dr.polygon([((lon + 180) * 4, (90 - lat) * 4) for lon, lat in ring], fill=1)
        mask = base64.b64encode(im.tobytes()).decode()
    open(os.path.join(D, 'data.js'), 'w', encoding='utf-8').write(
        'window.PASSES = ' + json.dumps(table, ensure_ascii=False) + ';\nwindow.LANDMASK = ' + json.dumps(mask) + ';\n')


def compose(lang='ko'):
    """The window's time-lapse is made to sit in the painted room (the user, 2026-12-14: "야경과 방 그림이 굉장히
    이질적인데"): the footage is given an HDR look ("밖의 풍경을 좀 더 HDR 스타일로": local contrast, lifted shadows, more colour) and a soft glow, the window glass
    gets a dark rim and a faint sheen (art/glass.png), and the room takes the light of what is outside:
    the footage's average colour, blurred over the whole frame, is screened onto the painting."""
    box = json.load(open(os.path.join(D, 'art', 'window-box.json')))  # {"x":..,"y":..,"w":..,"h":..} on 1920x1080
    x, y, w, h = box['x'], box['y'], box['w'], box['h']
    seg = os.environ.get('SEG')  # "start,seconds": a test piece only, written to <lang>-video-test.mp4
    out = os.path.join(D, f'{lang}-video-test.mp4' if seg else f'{lang}-video.mp4')
    cut = ['-ss', seg.split(',')[0], '-t', seg.split(',')[1]] if seg else []
    hair = os.path.join(D, 'art', 'window-hair.mov')  # the painting with drifting hair (window-hair.py), looped
    win = ['-stream_loop', '-1', '-i', hair] if os.path.exists(hair) else ['-loop', '1', '-framerate', '30', '-i', os.path.join(D, 'art', 'window.png')]
    # The time-lapses get an HDR look; telescope photos (satieGnossienne's and rachmaninoffElegie's screen) are finished pictures and only
    # get a touch of colour (local contrast would bring up their noise).
    look = ('eq=saturation=1.08' if NAME in ('satieGnossienne', 'rachmaninoffElegie', 'rachmaninoffBarcarolle', 'chopinRaindrop') else
            'format=yuv444p,bilateral=sigmaS=2:sigmaR=0.06,'
            'unsharp=13:13:0.9:13:13:0.0,unsharp=13:13:0.5:13:13:0.0,unsharp=5:5:0.4,'  # HDR look: local contrast, then detail
            'curves=all=0/0 0.06/0.06 0.2/0.25 0.5/0.57 1/1,eq=saturation=1.35')
    graph = (f'[0:v]scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},'
             f'{look},format=gbrp,split[b0][b1];'
             f'[b1]gblur=sigma=24[bl];[b0][bl]blend=all_mode=screen:all_opacity=0.32[b];'
             f'color=c=black:s=1920x1080:r=30[k];[k][b]overlay={x}:{y}:shortest=1,format=gbrp,split[bb][bp];'
             f'[bp]scale=8:4,gblur=sigma=1,scale=1920:1080:flags=bicubic,format=gbrp[plate];'
             f'[3:v]format=rgba[gl];[bb][gl]overlay=0:0[bg2];'
             f'[1:v]format=rgba,split[w0][w1];[w1]alphaextract[wa];[w0]format=gbrp[wrgb];'
             f'[wrgb][plate]blend=all_mode=screen:all_opacity=0.35,format=rgba[wt];[wt][wa]alphamerge[win];'
             f'[bg2][win]overlay=0:0:shortest=1[p];[2:v]format=rgba[o];[p][o]overlay=0:0:shortest=1,format=yuv420p[v]')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *cut, '-i', os.path.join(D, 'bg.mp4'), *win, *cut, '-i', os.path.join(D, f'{lang}-overlay.mov'),
                    '-loop', '1', '-i', os.path.join(D, 'art', 'glass.png'),
                    '-filter_complex', graph, '-map', '[v]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', out], check=True)
    print(out)


{'bg': bg, 'compose': compose, 'data': write_data}[sys.argv[1]](*sys.argv[2:])
