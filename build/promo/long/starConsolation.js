// The long video 「별이 빛나는 밤과 함께하는 리스트 위안」 (the user, 2026-12-14: "리스트, 위안 3번 ... 이것도
// 만들어보자", "사진은 별이 빛나는 밤으로 해", "좋아, 이걸로 영상 만들어"). Drawn like
// build/promo/long/auroraNocturne.js: real photos of starry nights and star trails under Liszt's Consolation
// No. 3 (S.172/3). No free recording was good enough ("둘 다 음질이 별로임"), so the music is played by the
// computer from the Mutopia Project score (CC BY 3.0) on the Salamander Grand Piano V3 samples (CC BY 3.0),
// with the score's own markings and a breathing tempo (assets/promo/long/starConsolation/render4.py, its tempo
// and loudness learned from three human recordings by align.py; the user on the first, plain take:
// "초등학생이 치는 것 같아.. 조성진처럼 애잔하게 쳐봐", on render3 "조성진 연주 듣고오니까, 더 잘 쳐야하겠어",
// then "좋아, 이걸로 영상 만들어", and its opening from render3: "도입부는 2번째꺼가 더 낫다"). No voice.
// Photos (sources in THIRD-PARTY.md and assets/promo/long/starConsolation/sources.json): Unsplash and
// Momentum Dash photographers and Tashi Ldawa (CC0), and an ISS photo processed by Kevin M. Gill (CC BY 4.0).
// Captions checked by GPT (assets/codex/starConsolation/check1*).
// assets/codex/starConsolation/final-ko.md holds one empty line, so render.cjs draws no subtitle.
const { W, H, clamp, lerp, IMG, GOLD } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;

// The photos are 3:2, so as wide as the frame they are taller than it: each slides gently up or down
// (cy0 -> cy1, the picture's point at the frame's centre) and slowly closes in.
const GALLERY = [
  { im: 'snHouse', say: '별의 궤적 사진은 카메라 셔터를 오래 열어 두고 찍습니다', cy0: 0.45, cy1: 0.55, place: '외딴집 위의 별 궤적', credit: 'Samuele Errico Piccarini / Unsplash (CC0)' },
  { im: 'snRidge', say: '별이 움직여 보이는 것은 지구가 돌기 때문입니다', cy0: 0.55, cy1: 0.45, place: '산등성이 위의 별 궤적', credit: 'Ahmadreza Sajadi / Unsplash (CC0)' },
  { im: 'snNorway', say: '한 시간이면 별은 하늘에서 15도쯤 움직여 보입니다', cy0: 0.45, cy1: 0.55, place: '노르웨이 · 눈 덮인 산', credit: 'Jamie MacPherson / Momentum Dash (CC0)' },
  { im: 'snCircle', say: '북쪽 하늘의 별들은 북극성을 중심으로 도는 것처럼 보입니다', cy0: 0.55, cy1: 0.45, place: '북극성 둘레를 도는 별', credit: 'Shihao Mei / Unsplash (CC0)' },
  { im: 'snRock', say: '사람들은 아주 오래전부터 별을 보며 길과 계절을 알았습니다', cy0: 0.45, cy1: 0.55, place: '별 아래의 바위그림', credit: 'Tashi Ldawa (CC0)' },
  { im: 'snIss', say: '우주정거장에서는 지구 대기의 맨 위가 희미하게 빛나는 대기광이 보입니다', cy0: 0.55, cy1: 0.45, place: '국제우주정거장에서 본 별 궤적', credit: 'NASA/ISS · Kevin M. Gill (CC BY 4.0)' },
  { im: 'snSail', say: '불빛이 없는 곳에서는 맨눈으로 별을 수천 개나 볼 수 있습니다', cy0: 0.55, cy1: 0.45, place: '고요한 바다 위의 별밤', credit: 'Muhammad Yeakub Hasan (CC0)' },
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
const THUMB = [[[T('별이 빛나는 밤과 함께하는'), '#fff']], [[T('리스트 '), '#fff'], [T('위안'), '#ffd400']]];
function thumbCard(a) {
  if (a <= 0) return;
  L.view(IMG.snCircle, { cx: 0.5, cy: 0.5, vw: 1, alpha: a });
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
  L.text(T('♪ 리스트 · 위안 3번 (S.172)'), 60, y, { size: 28, weight: 600, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: a });
  L.text(T('컴퓨터 연주 · 악보 Mutopia · 피아노 음원 Salamander (CC BY 3.0)'), 60, y + 48, { size: 22, weight: 500, align: 'left', color: 'rgba(255,255,255,0.75)', alpha: a });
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
