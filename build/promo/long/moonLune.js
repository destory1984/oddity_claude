// The long video 「보름달과 함께하는 드뷔시 달빛」, drawn by build/promo/long/render.cjs: real photos of the
// full Moon under Debussy's Clair de lune, one piece to a video. It was first drawn over aurora photos
// ("오로라와 함께하는 드뷔시 달빛"); the user, 2026-12-12: "보름달과 함께하는 드뷔시 달빛, 어때?",
// "영상을 달로 바꾸자는 얘기지". The aurora video of this pair is build/promo/long/auroraNocturne.js.
// No voice: each photo carries where and when it was taken, whose it is and one short line.
// Music: Clair de lune played by Laurens Goedhart (2011, public domain, Wikimedia Commons).
// Photos (sources in THIRD-PARTY.md): NASA/Bill Ingalls and NASA from the space station (public domain),
// Ferouk Bouazza / Unsplash (CC0). Lines checked by GPT (assets/codex/moonLune check1).
// assets/codex/moonLune/final-ko.md holds one empty line, so render.cjs draws no subtitle.
const { W, H, clamp, lerp, IMG, GOLD } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;

// Each photo covers the frame (the wide Capitol one is taller than it, the others wider), starts a
// little closed in (zoom z, 12% unless set) and slides across the room that leaves: from (x0, y0) to
// (x1, y1), as fractions of that room, closing in 8% more (the user on the aurora cut that barely
// moved: "사진 스크롤 안 하네"). Cross-fades are 6 s, eased, the next photo already moving
// ("사진 -> 다음 사진으로 넘어갈 때에 부드럽게 넘어가게 해").
const GALLERY = [
  { im: 'mlCapitol', say: '가장 가까울 때의 보름달은 가장 멀 때보다 약 14% 크게 보입니다', x0: 0.75, x1: 0.95, y0: 0.4, y1: 0.6, place: '미국 워싱턴 D.C. · 국회의사당 위의 슈퍼문 · 2017년 12월', credit: 'NASA/Bill Ingalls (퍼블릭 도메인)' },
  { im: 'mlSoyuz', say: '2016년 11월, 68년 만에 지구에 가장 가까이 온 보름달', x0: 0.5, x1: 0.5, y0: 0.6, y1: 0.4, place: '카자흐스탄 바이코누르 · 소유스 로켓과 슈퍼문 · 2016년 11월', credit: 'NASA/Bill Ingalls (퍼블릭 도메인)' },
  { im: 'mlMonument', say: '지평선 가까이 뜬 달이 커 보이는 건 눈의 착각입니다', x0: 0.35, x1: 0.65, y0: 0.4, y1: 0.6, place: '미국 워싱턴 D.C. · 워싱턴 기념탑과 보름달 · 2013년 9월', credit: 'NASA/Bill Ingalls (퍼블릭 도메인)' },
  { im: 'mlLincoln', say: '달은 해마다 3.8cm씩 지구에서 멀어지고 있습니다', x0: 0.7, x1: 0.9, y0: 0.5, y1: 0.5, place: '미국 워싱턴 D.C. · 링컨 기념관과 보름달 · 2011년 3월', credit: 'NASA/Bill Ingalls (퍼블릭 도메인)' },
  { im: 'mlFace', say: '달은 지구에 거의 같은 쪽을 보여 줍니다', x0: 0.45, x1: 0.55, y0: 0.5, y1: 0.5, z: 1.5, place: '튀니지에서 본 보름달', credit: 'Ferouk Bouazza / Unsplash (CC0)' },
  { im: 'mlGlow', say: '우주정거장에서 본 보름달, 아래의 푸른 띠는 지구의 공기입니다', x0: 0.2, x1: 0.5, y0: 0.4, y1: 0.6, place: '국제우주정거장에서 본 보름달 · 2023년 9월', credit: 'NASA (퍼블릭 도메인)' },
  { im: 'mlLimb', say: '달까지는 약 38만 km, 빛으로 1.3초 거리입니다', x0: 0.5, x1: 0.5, y0: 0.25, y1: 0.0, place: '국제우주정거장에서 본 달과 지구의 가장자리 · 2017년 5월', credit: 'NASA (퍼블릭 도메인)' },
];
// Seconds of a cross-fade between photos.
const XF = 6;
function shot(g, u) {
  const im = IMG[g.im], ar = im.naturalWidth / im.naturalHeight;
  const zoom = (g.z || 1.12) + 0.08 * u, vw = Math.min(1, (W / H) / ar) / zoom;
  const fh = vw * ar * (H / W); // the part of the photo's height in the frame
  const cx = vw / 2 + (1 - vw) * lerp(g.x0, g.x1, u), cy = fh / 2 + (1 - fh) * lerp(g.y0, g.y1, u);
  L.view(im, { cx: clamp(cx, vw / 2, 1 - vw / 2), cy: clamp(cy, fh / 2, 1 - fh / 2), vw });
}

// The title card on the first second and a half, which is also the thumbnail.
const THUMB = [[[T('보름달과 함께하는'), '#fff']], [[T('드뷔시 '), '#fff'], [T('달빛'), '#ffd400']]];
function thumbCard(a) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a;
  shot(GALLERY[0], 0);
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
