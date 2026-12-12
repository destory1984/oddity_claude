// The long video 「오로라와 함께하는 쇼팽 녹턴」, the second of the aurora music videos (one piece to a
// video; the user, 2026-12-12: "2개만 만들어서 반응 보고, 다른 것들 만들지 말지 결정하자"). Drawn like
// build/promo/long/auroraLune.js: real photos of the northern lights under Chopin's Nocturne in E-flat,
// Op. 9 No. 2, played by Membeth (2013, CC0, Wikimedia Commons; the user picked it over Peter Johnston's
// Musopen recording, "너무 매말라있음", and two others). No voice.
// Photos (sources in THIRD-PARTY.md): Unsplash photographers (CC0), Alshemal Norway (CC BY 4.0) and
// Denali National Park (public domain). Lines checked by GPT (assets/codex/auroraNocturne).
// assets/codex/auroraNocturne/final-ko.md holds one empty line, so render.cjs draws no subtitle.
const { W, H, clamp, lerp, IMG, GOLD } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;

// The photos are 3:2, so as wide as the frame they are taller than it: each slides gently up or down
// (cy0 -> cy1, the picture's point at the frame's centre) and slowly closes in.
const GALLERY = [
  { im: 'anTrees', say: '오로라는 밤하늘에 커튼처럼 드리웁니다', cy0: 0.45, cy1: 0.55, place: '숲 위로 쏟아지는 오로라', credit: 'Vincent Guth / Unsplash (CC0)' },
  { im: 'anSwirl', say: '빛의 띠가 소용돌이치며 쉬지 않고 모양을 바꿉니다', cy0: 0.55, cy1: 0.45, place: '언덕 위의 오로라', credit: 'Jonathan Bean / Unsplash (CC0)' },
  { im: 'anTromso', say: '붉은빛은 대체로 초록빛보다 더 높은 하늘에서 납니다', cy0: 0.45, cy1: 0.55, place: '노르웨이 트롬쇠 · 크발뢰위아섬', credit: 'Alshemal Norway (CC BY 4.0)' },
  { im: 'anIceland', say: '한겨울 아이슬란드에는 밤이 20시간 가까이 이어지기도 합니다', cy0: 0.55, cy1: 0.45, place: '아이슬란드', credit: 'Vincent Guth / Unsplash (CC0)' },
  { im: 'anBeam', say: '트롬쇠는 오로라를 보러 많은 사람이 찾는 도시입니다', cy0: 0.45, cy1: 0.55, place: '노르웨이 트롬쇠', credit: 'Adithya Ananth / Unsplash (CC0)' },
  { im: 'anDenali', say: '태양 활동이 활발한 시기에는 오로라가 더 밝고 활발해질 수 있습니다', cy0: 0.55, cy1: 0.45, place: '미국 알래스카 · 디날리 국립공원', credit: 'NPS/Denali National Park (퍼블릭 도메인)' },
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
const THUMB = [[[T('오로라와 함께하는'), '#fff']], [[T('쇼팽 '), '#fff'], [T('녹턴'), '#ffd400']]];
function thumbCard(a) {
  if (a <= 0) return;
  L.view(IMG.anTrees, { cx: 0.5, cy: 0.5, vw: 1, alpha: a });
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
  L.text(T('♪ 쇼팽 · 녹턴 2번 (작품 9-2)'), 60, y, { size: 28, weight: 600, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: a });
  L.text(T('연주: Membeth (CC0)'), 60, y + 48, { size: 22, weight: 500, align: 'left', color: 'rgba(255,255,255,0.75)', alpha: a });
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
