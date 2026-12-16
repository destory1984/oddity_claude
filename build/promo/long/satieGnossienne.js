// The long video 「어두운 성운과 함께하는 사티 그노시엔느」 (the user, 2026-12-17: "공개로 해도 될만한 & 조용한 클래식
// 골라" → Satie's Gnossienne No. 1, "음악 먼저 만들어", "좋아 영상도 만들어"). 하린 sits in a dark observatory room
// of the station and watches the telescope's pictures on a big screen (the user picked this over a glass dome and an
// observatory on Earth; not the station window again: "다음번에는 하린 배경을 다른걸로 하자").
// Two passes of this one script (render.cjs):
//   a plain run draws only the pictures, full frame, sliding slowly and cross-fading: it becomes bg.mp4, which
//   window.py compose (WIN=satieGnossienne) fits into the painted screen (art/window.png, its screen cut out);
//   OVERLAY=1 draws the words on a transparent canvas: the title, the piece, and for each picture its name,
//   credit and one line (placed inside the screen's box, window.BOX from data.js).
// Pictures: real photos of dark nebulae (ESO, ESA/Hubble, ESA/Webb, all CC BY 4.0; assets/promo/long/
// satieGnossienne/img-orig/SOURCES.md and THIRD-PARTY.md). Music: Satie's Gnossienne No. 1 (1890), played by the
// computer from the Mutopia Project score (Salabert 1913 edition, typeset by Knute Snortum, CC BY-SA 4.0) on the
// bitKlavier Grand Steinway D samples (CC BY 4.0) (assets/promo/long/satieGnossienne/render.py). Not Salamander
// (the user, 2026-12-17: "이제 살라만다 쓰지마"). No voice: ko-timing.json holds one empty line.
const { W, H, clamp, lerp, IMG, GOLD } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const BOX = window.BOX || { x: 0, y: 0, w: W, h: H };

// Dark first, the bright clouds in the middle, dark again at the end.
const GALLERY = [
  { im: 'gn2Horsehead', place: '말머리성운', say: '짙은 먼지 구름이 뒤의 붉은 빛을 가려 말 머리 모양의 그림자가 생겼습니다', credit: 'ESO (CC BY 4.0)', cy: [0.30, 0.42], z: 1.0 },
  { im: 'gn2Barnard68', place: '바너드 68', say: '먼지 구름이 뒤쪽 별빛을 가려, 별 사이에 구멍이 뚫린 것처럼 보입니다', credit: 'ESO (CC BY 4.0)', cy: [0.58, 0.42] },
  { im: 'gn2PipeNebula', place: '파이프성운', say: '은하수 앞을 가로지르는 검은 먼지 구름입니다', credit: 'ESO (CC BY 4.0)', cy: [0.42, 0.58] },
  { im: 'gn2Cone', place: '원뿔성운', say: '이 사진에 보이는 부분만 해도 길이가 약 2.5광년입니다', credit: 'NASA, Holland Ford (JHU), the ACS Science Team and ESA (CC BY 4.0)', cy: [0.36, 0.56] },
  { im: 'gn2Pillars', place: '창조의 기둥 · 독수리성운', say: '가스와 먼지로 된 기둥 주변에서 새 별이 만들어지고 있습니다', credit: 'NASA, ESA/Hubble and the Hubble Heritage Team (CC BY 4.0)', cy: [0.62, 0.38] },
  { im: 'gn2IC2944', place: '새커리 글로뷸 · IC 2944', say: '밝은 성운 앞을 검은 먼지 구름들이 가리고 있습니다', credit: 'ESO (CC BY 4.0)', cy: [0.40, 0.60] },
  { im: 'gn2CosmicCliffs', place: '우주 절벽 · 용골자리성운', say: '절벽처럼 솟은 봉우리의 높이가 약 7광년입니다', credit: 'NASA, ESA, CSA, and STScI (CC BY 4.0)', cy: [0.50, 0.50], cx: [0.38, 0.62] },
  { im: 'gn2RhoOph', place: '뱀주인자리 로 구름', say: '별이 태어나는 곳 가운데 지구에서 가장 가까운 곳의 하나입니다', credit: 'NASA, ESA, CSA, STScI, K. Pontoppidan (STScI), A. Pagan (STScI) (CC BY 4.0)', cy: [0.40, 0.58] },
  { im: 'gn2Ldn483', place: '암흑성운 LDN 483', say: '짙은 먼지 구름 속에서 새 별이 만들어지고 있습니다', credit: 'ESO (CC BY 4.0)', cy: [0.58, 0.42] },
];
const XF = 6;  // seconds of a cross-fade between pictures
const TOTAL = (L.lines && window.TOTAL_HINT) || 287;
const SLOT = (TOTAL + XF * (GALLERY.length - 1)) / GALLERY.length;
const t0Of = (i) => i * (SLOT - XF);

// A picture covering the frame, sliding a fifth of its height (cy[0] → cy[1]) and closing in a little.
function shot(g, u, a) {
  const im = IMG[g.im];
  const cover = Math.max(W / im.naturalWidth, H / im.naturalHeight);
  const zoom = (g.z || 1.03) + 0.06 * u, vw = (W / (im.naturalWidth * cover)) / zoom;
  const cx = g.cx ? lerp(g.cx[0], g.cx[1], u) : 0.5, cy = lerp(g.cy[0], g.cy[1], u);
  L.view(im, { cx, cy, vw, alpha: a });
}
const ez = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

function pictures(t) {
  const c = X(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  GALLERY.forEach((g, i) => {
    const s = t0Of(i), e = s + SLOT;
    if (t < s || t > e) return;
    const a = i === 0 ? 1 : ez((t - s) / XF);
    shot(g, (t - s) / SLOT, a);
  });
  const fadeOut = clamp((t - (TOTAL - 5)) / 4);  // the last picture goes dark with the last chord
  if (fadeOut > 0) { c.fillStyle = `rgba(0,0,0,${fadeOut})`; c.fillRect(0, 0, W, H); }
}

// The title card on the first second and a half, which is also the thumbnail (drawn over the painting).
const THUMB = [[[T('어두운 성운과 함께하는 '), '#fff']], [[T('사티 '), '#fff'], [T('그노시엔느'), '#ffd400']]];
const TITLE = window.TITLE_AT || { x: BOX.x + 40, y1: BOX.y + 120, y2: BOX.y + 270 };
function thumbCard(a) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a;
  const say = (parts, y, size) => {
    const f = (z) => (L.lang === 'ko' ? `400 ${z}px Jalnan, sans-serif` : `900 ${z}px ${L.font}`);
    c.font = f(size);
    const wAll = parts.reduce((w, [t]) => w + c.measureText(t).width, 0), room = W - TITLE.x - 40;
    if (wAll > room) { size = Math.floor(size * room / wAll); c.font = f(size); }
    c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    let x = TITLE.x;
    for (const [t, col] of parts) {
      c.strokeStyle = '#0a0f35'; c.lineWidth = size * 0.2; c.strokeText(t, x, y);
      c.fillStyle = col; c.fillText(t, x, y);
      x += c.measureText(t).width;
    }
  };
  say(THUMB[0], TITLE.y1, 84);
  say(THUMB[1], TITLE.y2, 140);
  c.restore();
}

function musicTag(at, x, y) {
  const a = clamp(Math.min(at - 2, 12 - at) / 1.2);
  if (a <= 0) return;
  L.text(T('♪ 에릭 사티 · 그노시엔느 1번 (1890)'), x, y, { size: 28, weight: 600, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: a });
  L.text(T('악보 Mutopia Project (CC BY-SA 4.0) · 피아노 음원 bitKlavier (CC BY 4.0)'), x, y + 48, { size: 22, weight: 500, align: 'left', color: 'rgba(255,255,255,0.75)', alpha: a });
}

function words(t) {
  thumbCard(clamp((1.6 - t) / 0.5));
  musicTag(t, BOX.x + 44, BOX.y + 64);
  GALLERY.forEach((g, i) => {
    const s = i === 0 ? 13 : t0Of(i) + XF, e = t0Of(i) + SLOT - XF;  // the first waits for the music tag to go
    if (t < s || t > e || t > TOTAL - 10) return;
    const a = clamp(Math.min(t - s - 0.5, e - t) / 1.5);
    L.text(T(g.place), BOX.x + 44, BOX.y + 64, { size: 30, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: a, color: GOLD });
    L.text(g.credit, BOX.x + BOX.w - 40, BOX.y + BOX.h - 40, { size: 17, weight: 500, align: 'right', back: 'rgba(0,0,0,0.45)', alpha: a });
    const sa = clamp(Math.min(t - s - 4, e - 3 - t) / 1.5);
    if (sa > 0) L.text(T(g.say), BOX.x + BOX.w / 2, BOX.y + BOX.h - 100, { size: 32, weight: 600, back: 'rgba(0,0,0,0.55)', alpha: sa });
  });
}

window.SCENES = [
  { at: 1, draw({ at }) { if (L.overlay) words(at); else pictures(at); } },
];
