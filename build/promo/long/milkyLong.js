// The long video 「은하수 아래 10분」 (assets/codex/milkyLong/final-ko.md, 10 read lines), drawn by
// build/promo/long/render.cjs: window.SCENES, each from a read line until the next scene's line.
// About two minutes read by 이본, then eight quiet minutes of real photos of the Milky Way under
// slow piano (the user, 2026-12-12: "은하수로 10분 영상", "10분으로 하고 대본 써 와").
// Real pictures (sources in THIRD-PARTY.md): ESO/S. Brunier's panorama, ESA/Gaia/DPAC's sky map,
// ESA/Webb's Galactic Centre, NASA/Don Pettit from the space station, NASA/JPL-Caltech's Andromeda,
// and ESO's night skies over Paranal, ALMA and La Silla (all CC BY 4.0). Drawn: the Galaxy from
// above and edge-on (lines 3 and 4), marked 그림.
const { W, H, clamp, ease, lerp, IMG, GOLD, CYAN } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;

// A picture as tall as the frame, its view sliding from fraction a to b of the way across.
function pan(im, u, { a = 0, b = 1, cy = 0.5, dim = 0, zoom = 1 } = {}) {
  const vw = Math.min(1, (W * im.naturalHeight) / (H * im.naturalWidth)) / zoom; // as tall as the frame, or as wide
  const cx = vw / 2 + (1 - vw) * lerp(a, b, u);
  return L.view(im, { cx, cy, vw, dim });
}
function drawnTag() { L.text(T('그림'), 60, 70, { size: 30, align: 'left', back: 'rgba(0,0,0,0.55)' }); }
const rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
function dot(x, y, r, col) { const c = X(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function glow(x, y, r, col) {
  const c = X(), g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
// The Galaxy from above: two arms of stars round a bright bar, turning slowly. Returns the Sun's place.
function galaxy(cx, cy, R, t, tilt = 1) {
  // A faint even disc of stars under the arms, then four arms, then the round bulge (round seen
  // from any side), so turning it edge-on leaves a thin disc with a bump in the middle.
  for (let i = 0; i < 2400; i++) {
    const r = Math.sqrt(rnd(i + 301)) * R * 1.05, a = rnd(i + 302) * Math.PI * 2;
    dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r * tilt + (rnd(i + 303) - 0.5) * 6, 0.7 + rnd(i + 304), `rgba(255,236,205,${0.12 + 0.25 * (1 - r / R)})`);
  }
  for (let i = 0; i < 5200; i++) {
    const r = R * (0.16 + 0.84 * Math.pow(rnd(i + 7), 1.2)), arm = (i % 4) * Math.PI / 2;
    const a = arm + 2.2 * Math.log(r / (R * 0.16)) + (rnd(i + 99) - 0.5) * 0.45 + t * 0.01;
    dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r * tilt + (rnd(i + 98) - 0.5) * 4, 0.8 + 1.6 * rnd(i + 51), `rgba(255,236,205,${0.25 + 0.6 * (1 - r / R)})`);
  }
  const c = X(), g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 0.24);
  g.addColorStop(0, 'rgba(255,225,170,0.95)'); g.addColorStop(1, 'rgba(255,220,160,0)');
  c.save(); c.translate(cx, cy); c.scale(1, Math.max(tilt, 0.45)); c.translate(-cx, -cy);
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R * 0.24, 0, 7); c.fill(); c.restore();
  const sa = 2.6 + t * 0.01, sr = R * 0.58;
  return [cx + Math.cos(sa) * sr, cy + Math.sin(sa) * sr * tilt];
}

// The quiet eight minutes: one photo after another, each sliding slowly, with where it was taken.
const GALLERY = [
  { im: 'vlt-panorama-cc', say: '파라날 천문대의 거대 망원경 VLT 위로|은하수가 활처럼 걸렸습니다.', a: 0, b: 1, place: '칠레 파라날 천문대 · 해발 2,635m', credit: 'F. Char/ESO (CC BY 4.0)' },
  { im: 'potw2606a', say: '망원경이 쏘는 레이저는 하늘에 가짜 별을 만들어,|공기의 흔들림을 바로잡는 데 씁니다.', a: 0.2, b: 0.8, place: '파라날 · 초록빛 대기광 위의 은하수', credit: 'A. Trigo/ESO (CC BY 4.0)' },
  { im: 'uhd_beletsky_alma_15', say: '해발 5,000m, 알마 전파망원경 안테나들 위로|은하수가 섰습니다.', a: 0.3, b: 0.7, place: '칠레 차난토르 고원 · 알마 전파망원경 · 해발 5,000m', credit: 'ESO/Y. Beletsky (CC BY 4.0)' },
  { im: 'potw1938a', say: '은하수의 볼록한 중심부입니다.|검은 줄무늬는 별빛을 가리는 먼지입니다.', cy0: 0.35, cy1: 0.6, place: '차난토르 고원 · 은하수를 마주한 사람', credit: 'ESO/P. Horálek (CC BY 4.0)' },
  { im: 'potw2128a', say: '지평선의 희미한 붉은빛과 초록빛은 대기광,|높은 하늘의 공기가 내는 빛입니다.', a: 0.15, b: 0.75, place: '파라날 · 레이저를 쏘는 망원경과 은하수', credit: 'ESO/P. Horálek (CC BY 4.0)' },
  { im: 'uhd_img_9252_cc', say: '알마 안테나들 사이로 은하수의 중심부가 솟아오릅니다.', a: 0.6, b: 0.3, place: '알마 안테나 위의 은하수', credit: 'ESO (CC BY 4.0)' },
  { im: 'potw2602a', say: '은하수 아래 두 얼룩은 마젤란 구름,|왼쪽 빛 기둥은 황도광입니다.', a: 0.25, b: 0.75, place: '파라날 · 은하수와 마젤란 구름', credit: 'J. Looten/ESO (CC BY 4.0)' },
  { im: 'uhd_img_4329_cc', say: '어안 렌즈로 하늘 전체를 한 장에 담았습니다.|은하수는 하늘을 한 바퀴 두르는 띠입니다.', cy0: 0.42, cy1: 0.55, place: '칠레 라실라 천문대 · 하늘 전체를 한 장에', credit: 'ESO/B. Tafreshi (twanight.org) (CC BY 4.0)' },
  { im: 'pettit', say: '돈 페팃이 우주정거장에 붙은 드래건 우주선 창으로 찍었습니다.|오른쪽은 밤의 지구입니다.', a: 0.0, b: 0.75, place: '국제우주정거장에서 본 은하수', credit: 'NASA/Don Pettit' },
  { im: 'gcMilkyway', say: '하늘 전체를 이어 붙인 은하수입니다.|가운데 볼록한 곳이 우리 은하의 중심입니다.', a: 0.2, b: 0.8, place: '하늘 한 바퀴를 두른 은하수', credit: 'ESO/S. Brunier (CC BY 4.0)' },
];
const XF = 3; // seconds of a cross-fade between gallery photos
// Every gallery photo slides and slowly closes in, so none stands still (the user: "사진이
// 고정되어있으면, 답답해... 다른 사진들처럼 조금씩 움직여"), but gently: the slide is half the a → b
// span given above, round its middle, and the zoom 9% (the user: "사진 움직이는 속도를 절반으로
// 줄여.. 멀미 난다").
function shot(g, u) {
  const im = IMG[g.im], zoom = 1 + 0.09 * u, half = (x0, x1) => [(3 * x0 + x1) / 4, (x0 + 3 * x1) / 4];
  if (g.cy0 !== undefined) { const [c0, c1] = half(g.cy0, g.cy1); L.view(im, { cx: 0.5, cy: lerp(c0, c1, u), vw: 1 / zoom }); }
  else { const [a, b] = half(g.a, g.b); pan(im, u, { a, b, zoom }); }
}

window.SCENES = [
  // 1-2: the whole band (ESO/S. Brunier), then closer, where dust darkens it.
  { at: 1, draw({ t, dur, line, after }) {
    const im = IMG.gcMilkyway, z = ease(after(2, 4));
    L.view(im, { cx: 0.5, cy: 0.5, vw: lerp(1, 0.38, z) });
    if (z > 0.6) L.ring(W * 0.47, H * 0.5, 120, T('어두운 곳 = 빛을 가리는 먼지'), { k: (z - 0.6) * 2.5, side: 'up', len: 140 });
    L.credit(T('사진: ESO/S. Brunier (CC BY 4.0)'));
  } },
  // 3: drawn: the Galaxy from above, then turned to be seen from the side: a thin disc with a bump.
  { at: 3, draw({ t, k }) {
    L.sky(0.6);
    const u = ease(clamp((k(3) - 0.45) / 0.35)), tilt = lerp(0.7, 0.06, u);
    const [sx, sy] = galaxy(W * 0.5, H * 0.45, 420, t, tilt);
    X().strokeStyle = CYAN; X().lineWidth = 4; X().beginPath(); X().arc(sx, sy, 18, 0, 7); X().stroke();
    L.text(T('태양'), sx, sy - 48, { size: 36, color: CYAN });
    L.text(T('은하 중심'), W * 0.5, H * 0.45 - lerp(150, 70, u), { size: 32, color: GOLD });
    L.text(T('위에서 본 모습'), W * 0.5, 120, { size: 34, alpha: 1 - u });
    if (u > 0.6) L.text(T('옆에서 보면 납작한 원반'), W * 0.5, H * 0.45 + 120, { size: 38, color: GOLD, back: true, alpha: (u - 0.6) / 0.4 });
    drawnTag();
  } },
  // 4: drawn: the disc edge-on, the Sun inside it; along the disc, stars pile up into a band.
  { at: 4, draw({ t, k }) {
    L.sky(0.5);
    const c = X(), cx = W * 0.5, cy = H * 0.42;
    for (let i = 0; i < 2200; i++) {
      const x = (rnd(i + 11) - 0.5) * 1500, f = 1 - Math.abs(x) / 750, y = (rnd(i + 23) - 0.5) * 70 * (0.3 + f) + (rnd(i + 37) - 0.5) * 20;
      dot(cx + x, cy + y, 0.8 + 1.4 * rnd(i + 5), `rgba(255,236,205,${0.25 + 0.6 * f})`);
    }
    glow(cx, cy, 150, 'rgba(255,220,160,0.6)');
    const sx = cx + 330, a = ease(clamp(k(4) * 1.4));
    c.strokeStyle = CYAN; c.lineWidth = 4; c.beginPath(); c.arc(sx, cy, 16, 0, 7); c.stroke();
    L.text(T('태양'), sx, cy - 48, { size: 34, color: CYAN });
    c.strokeStyle = 'rgba(140,225,255,0.85)'; c.lineWidth = 5; c.lineCap = 'round';
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(sx + d * 30, cy); c.lineTo(sx + d * (30 + 320 * a), cy); c.stroke(); }
    c.beginPath(); c.moveTo(sx, cy - 30); c.lineTo(sx, cy - 30 - 120 * a); c.stroke();
    if (a > 0.8) {
      L.text(T('원반을 따라 보면 별이 겹쳐 띠가 된다'), cx, cy + 150, { size: 38, color: GOLD, back: true });
      L.text(T('위로 보면 별이 듬성하다'), sx, cy - 200, { size: 30, color: '#fff', back: true });
    }
    drawnTag();
  } },
  // 5: Gaia's map of the sky.
  { at: 5, draw({ t, dur }) {
    L.sky(0.3); L.fit(IMG.ssGaiaSky, { cover: false, k: t / dur, zoom: 0.08 });
    L.tag(T('가이아 위성이 그린 우리 은하의 별 지도'));
    L.credit(T('그림: ESA/Gaia/DPAC (CC BY-SA 3.0 IGO)'));
  } },
  // 6: back to the band, closing in on the centre, toward Sagittarius.
  { at: 6, draw({ t, dur }) {
    L.view(IMG.gcMilkyway, { cx: 0.5, cy: 0.5, vw: lerp(0.5, 0.2, ease(t / dur)) });
    L.ring(W * 0.5, H * 0.5, 90, T('은하 중심'), { note: T('궁수자리 A* · 약 2만 6천 광년'), k: t / 3, side: 'right', len: 120 });
    L.credit(T('사진: ESO/S. Brunier (CC BY 4.0)'));
  } },
  // 7: Webb in infrared, past the dust.
  { at: 7, draw({ t, dur }) {
    L.fit(IMG.coreWebb, { k: t / dur, zoom: 0.08 });
    L.tag(T('제임스 웹이 적외선으로 본 은하 중심 가까이'));
    L.credit(T('사진: ESA/Webb, NASA & CSA, F. Peißker 외 (CC BY 4.0)'));
  } },
  // 8: from the space station.
  { at: 8, draw({ t, dur }) {
    pan(IMG.pettit, t / dur, { a: 0, b: 0.5, zoom: 1 + 0.1 * t / dur });
    L.tag(T('국제우주정거장에서 본 은하수'));
    L.credit(T('사진: NASA/Don Pettit'));
  } },
  // 9-10: Andromeda: what a galaxy like ours looks like from outside; it stays under line 10 (subscribe).
  { at: 9, draw({ t, dur }) {
    L.sky(0.4); L.fit(IMG.gcAndromeda, { cover: false, k: t / dur, zoom: 0.1 });
    L.tag(T('이웃 안드로메다 은하'));
    L.credit(T('사진: NASA/JPL-Caltech'));
  } },
  // 11: the quiet eight minutes, then the end card.
  { at: 11, draw({ t, dur, line }) {
    const END = 14, run = dur - END, per = run / GALLERY.length;
    if (t < run) {
      const i = Math.min(GALLERY.length - 1, Math.floor(t / per)), u = (t - i * per) / per;
      shot(GALLERY[i], u);
      if (i + 1 < GALLERY.length && t > (i + 1) * per - XF) {
        const c = X(); c.save(); c.globalAlpha = clamp((t - ((i + 1) * per - XF)) / XF);
        shot(GALLERY[i + 1], 0); c.restore();
      }
      const g = GALLERY[i], fade = clamp(Math.min(t - i * per - 2, (i + 1) * per - XF - t) / 2);
      // Where it was taken (top left), whose photo (top right), and what is in it (bottom, like a subtitle;
      // the user: "사진 설명도 자막으로 붙여.. 뭘 보고 있는지 정도는..").
      L.text(T(g.place), 60, 70, { size: 32, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: fade, color: GOLD });
      L.text(T(g.credit), W - 40, 70, { size: 20, weight: 500, align: 'right', color: 'rgba(255,255,255,0.7)', alpha: fade });
      // The first photo's words wait until the read line under it has ended (no two subtitles at once).
      const from = Math.max(i * per + 3, i ? 0 : line(11).e + 1);
      const sf = clamp(Math.min(t - from, (i + 1) * per - XF - 4 - t) / 1.5);
      if (sf > 0) T(g.say).split('|').forEach((row, j, all) => L.text(row, W / 2, H - 60 - (all.length - 1 - j) * 62, { size: 42, weight: 600, back: 'rgba(0,0,0,0.55)', alpha: sf }));
    } else {
      const u = t - run;
      L.view(IMG.gcMilkyway, { cx: 0.5, cy: 0.5, vw: 1, dim: 0.55 * clamp(u / 3) });
      const a = clamp((u - 1.5) / 2);
      L.text('Space Oddity', W / 2, H * 0.42, { size: 84, weight: 800, alpha: a });
      L.text(T('할머니의 수첩'), W / 2, H * 0.53, { size: 56, hand: true, color: GOLD, alpha: a });
      L.text(T('구글 플레이에서 찾아보세요'), W / 2, H * 0.64, { size: 32, weight: 600, alpha: a });
    }
  } },
];
