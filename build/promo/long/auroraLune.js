// The long video 「오로라와 함께하는 드뷔시 달빛」, drawn by build/promo/long/render.cjs: real photos of
// the northern lights under Debussy's Clair de lune, one piece to a video (the user, 2026-12-12: "다음 긴
// 영상은 오로라와 함께 하는 클래식으로 하자", "영상 하나에 한 곡씩 넣으라는 뜻이야", "응 달빛부터 만들어").
// No voice, like milkyLong: each photo carries where it was taken, whose it is and one short line.
// Music: Clair de lune played by Laurens Goedhart (2011, public domain, Wikimedia Commons).
// Photos (sources in THIRD-PARTY.md): Unsplash photographers (CC0) and Lisa Hupp/USFWS (public domain).
// Lines checked by GPT (assets/codex/auroraLune check1, check2).
// assets/codex/auroraLune/final-ko.md holds one empty line, so render.cjs draws no subtitle.
const { W, H, clamp, lerp, IMG, GOLD } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;

// The photos are 3:2, so as wide as the frame they are taller than it: each slides gently up or down
// (cy0 -> cy1, the picture's point at the frame's centre) and slowly closes in.
const GALLERY = [
  { im: 'auHouse', say: '태양에서 온 작은 알갱이가 하늘의 기체와 부딪혀 빛납니다', cy0: 0.46, cy1: 0.52, place: '아이슬란드 · 외딴집 위의 오로라', credit: 'Jonatan Pie / Unsplash (CC0)' },
  { im: 'auCabin', say: '개썰매 경주 선수들을 기다리는 오두막 위로 오로라가 떴습니다', cy0: 0.52, cy1: 0.46, place: '미국 알래스카 · 셀라윅 국립 야생동물 보호구역', credit: 'Lisa Hupp/USFWS (퍼블릭 도메인)' },
  { im: 'auLake', say: '오로라는 북극 가까운 하늘에 둥근 띠처럼 나타납니다', cy0: 0.48, cy1: 0.54, place: '숲 위의 오로라', credit: 'Mats-Peter Forss / Unsplash (CC0)' },
  { im: 'auMount', say: '잔잔한 호수에 산과 오로라가 한 번 더 비칩니다', cy0: 0.45, cy1: 0.52, place: '캐나다 재스퍼 국립공원', credit: 'I’m Priscilla / Unsplash (CC0)' },
  { im: 'auRock', say: '초록빛은 대개 100~200km 높이의 산소가 내는 빛입니다', cy0: 0.54, cy1: 0.47, place: '아이슬란드 미바튼 호수', credit: 'Vincent Guth / Unsplash (CC0)' },
  { im: 'auReflect', say: '오로라는 소리 없이 몇 분 만에 모양을 바꿉니다', cy0: 0.47, cy1: 0.53, place: '아이슬란드 소르스뫼르크', credit: 'Jonatan Pie / Unsplash (CC0)' },
];
// Seconds of a cross-fade between photos, eased, with the next photo already moving as it fades in
// (the user, 2026-12-12: "사진 -> 다음 사진으로 넘어갈 때에 부드럽게 넘어가게 해").
const XF = 6;
// Each photo starts a little closed in (12%) so it can move both ways: it slides a fifth of its height
// up or down (the way cy0 -> cy1 points) and a little sideways, and closes in 8% more (the user,
// 2026-12-12, on the first cut that only moved a few pixels: "사진 스크롤 안 하네"). About 6 px a
// second on the frame, slower than milkyLong's first pans that made the user queasy.
function shot(g, u) {
  const zoom = 1.12 + 0.08 * u, down = g.cy1 > g.cy0, i = GALLERY.indexOf(g);
  const cy = down ? lerp(0.41, 0.59, u) : lerp(0.59, 0.41, u);
  const cx = i % 2 ? lerp(0.54, 0.46, u) : lerp(0.46, 0.54, u);
  L.view(IMG[g.im], { cx, cy, vw: 1 / zoom });
}

// The title card on the first second and a half, which is also the thumbnail.
const THUMB = [[[T('오로라와 함께하는'), '#fff']], [[T('드뷔시 '), '#fff'], [T('달빛'), '#ffd400']]];
function thumbCard(a) {
  if (a <= 0) return;
  L.view(IMG.auHouse, { cx: 0.5, cy: 0.46, vw: 1, alpha: a });
  const c = X();
  c.save(); c.globalAlpha = a;
  const g = c.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const say = (parts, y, size) => {
    const f = (z) => (L.lang === 'ko' ? `400 ${z}px Jalnan, sans-serif` : `900 ${z}px ${L.font}`);
    c.font = f(size);
    const wAll = parts.reduce((w, [t]) => w + c.measureText(t).width, 0);
    if (wAll > W - 140) { size = Math.floor(size * (W - 140) / wAll); c.font = f(size); }
    c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    let x = 70;
    for (const [t, col] of parts) {
      c.strokeStyle = '#0a0f35'; c.lineWidth = size * 0.2; c.strokeText(t, x, y);
      c.fillStyle = col; c.fillText(t, x, y);
      x += c.measureText(t).width;
    }
  };
  say(THUMB[0], 190, 96);
  say(THUMB[1], 350, 150);
  c.restore();
}

// Which piece is playing, small at the top left for 10 s from the start.
function musicTag(at, y) {
  const a = clamp(Math.min(at - 2, 12 - at) / 1.2);
  if (a <= 0) return;
  L.text(T('♪ 드뷔시 · 베르가마스크 모음곡 · 달빛'), 60, y, { size: 28, weight: 600, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: a });
  L.text(T('연주: Laurens Goedhart (퍼블릭 도메인)'), 60, y + 48, { size: 22, weight: 500, align: 'left', color: 'rgba(255,255,255,0.75)', alpha: a });
}

window.SCENES = [
  { at: 1, draw({ dur, at }) {
    const END = 12, run = dur - END, per = run / GALLERY.length, t = at;
    if (t < run) {
      const i = Math.min(GALLERY.length - 1, Math.floor(t / per)), u = (t - i * per) / per;
      shot(GALLERY[i], u);
      if (i + 1 < GALLERY.length && t > (i + 1) * per - XF) {
        const c = X(); c.save(); c.globalAlpha = L.ease((t - ((i + 1) * per - XF)) / XF);
        shot(GALLERY[i + 1], (t - (i + 1) * per) / per); c.restore();
      }
      thumbCard(clamp((1.6 - t) / 0.5));
      const g = GALLERY[i], fade = clamp(Math.min(t - Math.max(i * per, 1.6) - 2, (i + 1) * per - XF - t) / 2);
      L.text(T(g.place), 60, 70, { size: 32, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: fade, color: GOLD });
      L.text(T(g.credit), W - 40, 70, { size: 20, weight: 500, align: 'right', color: 'rgba(255,255,255,0.7)', alpha: fade });
      musicTag(t, 130);
      const sf = clamp(Math.min(t - Math.max(i * per, 1.6) - 4, (i + 1) * per - XF - 4 - t) / 1.5);
      if (sf > 0) L.text(T(g.say), W / 2, H - 60, { size: 42, weight: 600, back: 'rgba(0,0,0,0.55)', alpha: sf });
    } else {
      const u = t - run;
      shot(GALLERY[GALLERY.length - 1], 1);
      const c = X(); c.save(); c.fillStyle = `rgba(0,0,0,${0.55 * clamp(u / 3)})`; c.fillRect(0, 0, W, H); c.restore();
      const a = clamp((u - 1.5) / 2);
      L.text('Space Oddity', W / 2, H * 0.42, { size: 84, weight: 800, alpha: a });
      L.text(T('할머니의 수첩'), W / 2, H * 0.53, { size: 56, hand: true, color: GOLD, alpha: a });
      L.text(T('구글 플레이에서 찾아보세요'), W / 2, H * 0.64, { size: 32, weight: 600, alpha: a });
    }
  } },
];
