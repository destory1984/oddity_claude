// The long video 「은하수와 함께하는 바흐 골드베르크 변주곡」, drawn by build/promo/long/render.cjs:
// twelve minutes of real photos of the Milky Way under Kimiko Ishizaka's CC0 recording of the Aria,
// Variation 13 and the Aria da capo, with no voice (the user, 2026-12-12: "차라리 은하수와 함께 하는
// 바흐의 골드베르그 변주곡.. 뭐 이렇게 할까.. 목소리 없애고, 자막만으로 처리하고"). The read lines and the
// drawn scenes of the first, narrated version (v1.1.119) are gone: "1, 2번 고쳐" (too much to read for a
// music video; drawings do not suit it). Each photo carries one short line on what it shows.
// Photos (sources in THIRD-PARTY.md): ESO's night skies over Paranal, ALMA and La Silla, ESA/Webb's
// Galactic Centre, NASA/Don Pettit from the space station, ESO/S. Brunier's panorama.
// assets/codex/milkyLong/final-ko.md holds one empty line, so render.cjs draws no subtitle; the
// narrated script is kept as final-ko-narrated.md.
const { W, H, clamp, lerp, IMG, GOLD } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;

// A picture as tall as the frame, its view sliding from fraction a to b of the way across.
function pan(im, u, { a = 0, b = 1, cy = 0.5, dim = 0, zoom = 1 } = {}) {
  const vw = Math.min(1, (W * im.naturalHeight) / (H * im.naturalWidth)) / zoom; // as tall as the frame, or as wide
  const cx = vw / 2 + (1 - vw) * lerp(a, b, u);
  return L.view(im, { cx, cy, vw, dim });
}

// One photo after another, each sliding slowly, with where it was taken, whose it is and one line on
// what it shows (lines checked by GPT, assets/codex/milkyLong check8). The first is the thumbnail's photo.
const GALLERY = [
  { im: 'uhd_beletsky_alma_15', say: '해발 5,000m, 알마 전파망원경 위의 은하수', a: 0.3, b: 0.7, place: '칠레 차난토르 고원 · 알마 전파망원경 · 해발 5,000m', credit: 'ESO/Y. Beletsky (CC BY 4.0)' },
  { im: 'vlt-panorama-cc', say: '파라날 천문대 VLT 위로 활처럼 걸린 은하수', a: 0, b: 1, place: '칠레 파라날 천문대 · 해발 2,635m', credit: 'F. Char/ESO (CC BY 4.0)' },
  { im: 'potw2606a', say: '망원경이 쏘는 레이저는 하늘에 가짜 별을 만듭니다', a: 0.2, b: 0.8, place: '파라날 · 레이저를 쏘는 망원경', credit: 'A. Trigo/ESO (CC BY 4.0)' },
  { im: 'potw1938a', say: '은하수의 중심부, 검은 줄무늬는 먼지입니다', cy0: 0.35, cy1: 0.6, place: '차난토르 고원 · 은하수를 마주한 사람', credit: 'ESO/P. Horálek (CC BY 4.0)' },
  { im: 'coreWebb', say: '제임스 웹이 적외선으로 본 우리 은하의 중심', a: 0.3, b: 0.7, place: '우리 은하의 중심 · 2만 6천 광년', credit: 'ESA/Webb, NASA & CSA, F. Peißker 외 (CC BY 4.0)' },
  { im: 'potw2128a', say: '지평선의 붉은빛과 초록빛은 대기광입니다', a: 0.15, b: 0.75, place: '파라날 · 레이저를 쏘는 망원경과 은하수', credit: 'ESO/P. Horálek (CC BY 4.0)' },
  { im: 'uhd_img_9252_cc', say: '알마 안테나 사이로 솟는 은하수 중심부', a: 0.6, b: 0.3, place: '알마 안테나 위의 은하수', credit: 'ESO (CC BY 4.0)' },
  { im: 'potw2602a', say: '은하수 아래 두 얼룩은 이웃 은하, 마젤란 구름', a: 0.25, b: 0.75, place: '파라날 · 은하수와 마젤란 구름', credit: 'J. Looten/ESO (CC BY 4.0)' },
  { im: 'uhd_img_4329_cc', say: '어안 렌즈로 담은 하늘 전체, 은하수는 하늘을 두르는 띠', cy0: 0.42, cy1: 0.55, place: '칠레 라실라 천문대 · 하늘 전체를 한 장에', credit: 'ESO/B. Tafreshi (twanight.org) (CC BY 4.0)' },
  { im: 'pettit', say: '우주정거장 창밖으로 본 은하수와 밤의 지구', a: 0.0, b: 0.75, place: '국제우주정거장에서 본 은하수', credit: 'NASA/Don Pettit' },
  { im: 'gcMilkyway', say: '하늘 한 바퀴를 이어 붙인 은하수', a: 0.2, b: 0.8, place: '하늘 한 바퀴를 두른 은하수', credit: 'ESO/S. Brunier (CC BY 4.0)' },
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

// The title card on the first second and a half, which is also the thumbnail (the user, 2026-12-12:
// "썸네일용 컷 안 넣었네"). The video is a music video now, Bach's Goldberg Variations under the Milky
// Way with no voice ("차라리 은하수와 함께 하는 바흐의 골드베르그 변주곡.. 뭐 이렇게 할까.. 목소리 없애고,
// 자막만으로 처리하고"), so the words are quiet: the piece's name over the ALMA antennas and the Milky Way.
const THUMB = [[[T('은하수와 함께하는'), '#fff']], [[T('바흐 '), '#fff'], [T('골드베르크 변주곡'), '#ffd400']]];
function thumbCard(a) {
  if (a <= 0) return;
  L.view(IMG.uhd_beletsky_alma_15, { cx: 0.5, cy: 0.42, vw: 1, alpha: a });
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
  say(THUMB[1], 350, 132);
  c.restore();
}

// The music, Kimiko Ishizaka's Open Goldberg Variations (CC0): which piece is playing, shown small at the
// top left for 10 s as each begins. The times are where assets/promo/long/milkyLong/music.m4a joins the three
// recordings (3 s cross-fades; `at` is the video's own clock, from render.cjs): Aria 299.5 s, Variation 13 254.5 s, Aria da capo 170.1 s.
const PIECES = [[0, '아리아'], [296.5, '제13변주'], [547.95, '아리아 다 카포']];
function musicTag(at, y = 70) {
  for (const [from, name] of PIECES) {
    const a = clamp(Math.min(at - from - 2, from + 12 - at) / 1.2);
    if (a <= 0) continue;
    L.text(T('♪ 바흐 · 골드베르크 변주곡 · ') + T(name), 60, y, { size: 28, weight: 600, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: a });
    L.text(T('연주: 이시자카 기미코 (CC0)'), 60, y + 48, { size: 22, weight: 500, align: 'left', color: 'rgba(255,255,255,0.75)', alpha: a });
  }
}

window.SCENES = [
  // The whole video is one scene: the title card, then the photos, then the game's card at the end.
  { at: 1, draw({ dur, at }) {
    const END = 14, run = dur - END, per = run / GALLERY.length, t = at;
    if (t < run) {
      const i = Math.min(GALLERY.length - 1, Math.floor(t / per)), u = (t - i * per) / per;
      shot(GALLERY[i], u);
      if (i + 1 < GALLERY.length && t > (i + 1) * per - XF) {
        const c = X(); c.save(); c.globalAlpha = clamp((t - ((i + 1) * per - XF)) / XF);
        shot(GALLERY[i + 1], 0); c.restore();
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
      L.view(IMG.gcMilkyway, { cx: 0.5, cy: 0.5, vw: 1, dim: 0.55 * clamp(u / 3) });
      const a = clamp((u - 1.5) / 2);
      L.text('Space Oddity', W / 2, H * 0.42, { size: 84, weight: 800, alpha: a });
      L.text(T('할머니의 수첩'), W / 2, H * 0.53, { size: 56, hand: true, color: GOLD, alpha: a });
      L.text(T('구글 플레이에서 찾아보세요'), W / 2, H * 0.64, { size: 32, weight: 600, alpha: a });
    }
  } },
];
