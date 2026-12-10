// The long video 「로먼 우주망원경」 (assets/codex/romanLong/final-ko.md, 107 lines), drawn by
// build/promo/long/render.cjs: window.SCENES, each from a read line (at) until the next scene's line.
// Real pictures (NASA, public domain; sources in THIRD-PARTY.md): Roman's seven first images, the
// coronagraph's Beta Carinae clip and photos of the instrument, Hubble, Webb's mirror, Nancy Grace Roman.
// Drawings: the L2 map, the three mirrors, the light bands, the field of view, the coronagraph's
// ideas (eclipse, lighthouse and firefly, the moving mirror), microlensing, Orion in the sky.
// Every circled thing's place was checked on the picture itself (fractions of its width and height).
const { W, H, clamp, ease, lerp, IMG, GOLD, CYAN } = L;
const X = () => L.ctx;
// On-screen words in other languages: build/promo/long/romanLong-i18n.json (Korean → en, ja, zh).
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;

// Places in the pictures (fractions).
const P = {
  cliffs: [0.489, 0.71], gum31: [0.48, 0.56], jewel: [0.785, 0.789], jet: [0.610, 0.548], pn: [0.2184, 0.7135],
  n119: [0.68, 0.72], lmcGal: [0.29, 0.63],
  n1316: [0.466, 0.455], n1317: [0.368, 0.37], shellLow: [0.42, 0.665], shellRight: [0.645, 0.29],
  abellCore: [0.525, 0.33], abellCore2: [0.527, 0.53], spike: [0.32, 0.795],
  gcHeart: [0.39, 0.625], gcDust: [0.49, 0.49],
  trapezium: [0.52, 0.50],
};

// Moving from one view to another over t (0 → 1).
const mix = (a, b, t) => ({ cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), vw: Math.exp(lerp(Math.log(a.vw), Math.log(b.vw), t)) });
const FULL = (im) => ({ cx: 0.5, cy: 0.5, vw: 0.92 });

// A heading in the middle of the frame (section openings), fading in and out over a.
function heading(big, small, a) {
  if (a <= 0) return;
  const c = X(); c.save(); c.fillStyle = `rgba(0,0,0,${0.45 * a})`; c.fillRect(0, H * 0.36, W, H * 0.24); c.restore();
  L.text(big, W / 2, H * 0.455, { size: 78, alpha: a, color: GOLD });
  if (small) L.text(small, W / 2, H * 0.545, { size: 36, weight: 600, alpha: a });
}
const inout = (t, dur, a = 0.5, b = 0.5) => clamp(Math.min(t / a, (dur - t) / b));

// A number card: big figure, small words, at x, y.
// Where the photos in this video can be seen at full size.
function photosAt(y, a) {
  if (a <= 0) return;
  L.text(T('동영상에서 보여 드린 사진은 여기서 직접 보실 수 있습니다'), W / 2, y, { size: 32, weight: 600, alpha: a });
  L.text('https://science.nasa.gov/mission/roman-space-telescope/', W / 2, y + 56, { size: 40, color: CYAN, alpha: a, back: true });
}

// Side by side with Hubble or Webb, in the hold after a section (the user, 2026-12-11: "허블이나 웹 사진이 있으면 같이 비교해").
// panels: [[img, name, note, color, credit]]. Draws and returns true while from <= t < to.
function compare(t, from, to, title, panels) {
  if (t < from || t >= to) return false;
  const a = clamp((t - from) / 0.6) * clamp((to - t) / 0.4);
  const c = X();
  c.save(); c.fillStyle = '#05060a'; c.fillRect(0, 0, W, H); c.restore();
  L.sky(0.5 * a);
  const n = panels.length, gap = 40, bw = (W - 160 - (n - 1) * gap) / n, bh = n === 3 ? 470 : 520, y0 = 160;
  L.text(title, W / 2, 90, { size: 50, alpha: a });
  L.text(T('사진끼리의 크기 비율은 실제와 다름'), W / 2, H - 196, { size: 20, weight: 500, color: 'rgba(255,255,255,0.7)', alpha: a });
  panels.forEach(([im, name, note, color, credit], i) => {
    const x = 80 + i * (bw + gap), ai = a * clamp((t - from - 0.3 - i * 0.5) / 0.6);
    if (ai <= 0) return;
    c.save(); c.globalAlpha = ai; c.fillStyle = '#000'; c.fillRect(x, y0, bw, bh); c.restore();
    L.fit(IMG[im], { box: [x, y0, bw, bh], cover: false, alpha: ai });
    c.save(); c.globalAlpha = ai; c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 2; c.strokeRect(x, y0, bw, bh); c.restore();
    L.text(name, x + bw / 2, y0 + bh + 50, { size: 44, color, alpha: ai });
    if (note) L.text(note, x + bw / 2, y0 + bh + 100, { size: 28, weight: 600, alpha: ai });
    // credit lines, wrapped to the panel
    c.save(); c.font = "500 18px 'Pretendard Variable', sans-serif";
    const rows = []; let cur = '';
    for (const w of credit.split(' ')) { const nx = cur ? cur + ' ' + w : w; if (c.measureText(nx).width > bw - 20 && cur) { rows.push(cur); cur = w; } else cur = nx; }
    if (cur) rows.push(cur); c.restore();
    rows.forEach((r, j) => L.text(r, x + bw / 2, y0 + bh + 140 + j * 24, { size: 18, weight: 500, color: 'rgba(255,255,255,0.7)', alpha: ai }));
  });
  return true;
}
const ROMAN = T('사진: NASA (로먼, 2026)');

// The title card on the first second, which is also the thumbnail (the user, 2026-12-11: big heavy words like a YouTube thumbnail, "이렇게 있어야해").
const THUMB = [[[T('차세대 '), '#ffd400'], [T('우주 망원경,'), '#fff']], [[T('로먼'), '#7fd8ff'], [T('의 '), '#fff'], [T('첫 사진'), '#ff3b3b']]];
function thumbCard(a) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a;
  const g = c.createLinearGradient(0, 0, 0, H * 0.55); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // two lines of big outlined words at the top, the key words in yellow
  const say = (parts, y, size) => {
    // Jalnan has no kana or hanzi: other languages use their own heaviest font, shrunk to fit the width.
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
  say(THUMB[0], 175, 120);
  say(THUMB[1], 390, 190);
  // Hubble, small, in a box at the bottom right
  const bw = 520, bh = 330, bx = W - bw - 70, by = H - bh - 70;
  c.fillStyle = '#000'; c.fillRect(bx, by, bw, bh);
  c.restore();
  L.fit(IMG.romanBuilt, { box: [bx, by, bw, bh], cover: true, alpha: a });
  c.save(); c.globalAlpha = a;
  c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(bx, by, bw, bh);
  c.font = L.lang === 'ko' ? '400 56px Jalnan, sans-serif' : `900 56px ${L.font}`; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  c.strokeStyle = '#0a0f35'; c.lineWidth = 12; c.strokeText(T('로먼'), bx + 24, by + bh - 24); c.fillStyle = '#fff'; c.fillText(T('로먼'), bx + 24, by + bh - 24);
  // frame
  c.lineWidth = 18; c.strokeStyle = '#3b4cff'; c.strokeRect(9, 9, W - 18, H - 18);
  c.restore();
}

function figure(big, small, x, y, a = 1, color = GOLD) {
  if (a <= 0) return;
  L.text(big, x, y, { size: 72, color, alpha: a });
  if (small) L.text(small, x, y + 62, { size: 32, weight: 600, alpha: a });
}

// The subscribe / like / bell buttons, pressed one after another over k.
function subscribe(k, bell = false) {
  const c = X();
  const items = bell ? [[T('구독'), 'rgb(230,40,40)'], [T('좋아요'), 'rgb(70,70,80)'], [T('알림'), 'rgb(70,70,80)']] : [[T('구독'), 'rgb(230,40,40)'], [T('좋아요'), 'rgb(70,70,80)']];
  const bw = 300, gap = 60, x0 = W / 2 - (items.length * bw + (items.length - 1) * gap) / 2, y = H * 0.5;
  items.forEach(([name, col], i) => {
    const press = clamp((k - 0.2 - i * 0.22) / 0.12), x = x0 + i * (bw + gap);
    const pop = 1 + 0.12 * Math.sin(Math.PI * clamp(press * 1.2));
    c.save(); c.translate(x + bw / 2, y); c.scale(pop, pop);
    c.fillStyle = press >= 1 ? (i === 0 ? 'rgb(90,90,100)' : 'rgb(40,120,255)') : col;
    c.beginPath(); c.roundRect(-bw / 2, -50, bw, 100, 50); c.fill();
    c.fillStyle = '#fff'; c.font = `700 44px ${L.font}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const icon = name === T('좋아요') ? '👍' : name === T('알림') ? '🔔' : '';
    c.fillText((icon ? icon + ' ' : '') + (press >= 1 && i === 0 ? T('구독중') : name), 0, 2);
    c.restore();
    if (press > 0 && press < 1) { // the tap ring
      c.save(); c.strokeStyle = `rgba(255,255,255,${1 - press})`; c.lineWidth = 6;
      c.beginPath(); c.arc(x + bw * 0.7, y + 10, 30 + 60 * press, 0, 7); c.stroke(); c.restore();
    }
  });
  // the pointer
  const seg = clamp((k - 0.05) / (0.22 * items.length + 0.15)) * items.length;
  const i = Math.min(items.length - 1, Math.floor(seg)), px = x0 + i * (bw + gap) + bw * 0.7, py = y + 10 + 40 * (1 - clamp((seg % 1) * 3));
  if (k > 0.05) {
    c.save(); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 3; c.translate(px, py);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 54); c.lineTo(14, 42); c.lineTo(24, 64); c.lineTo(33, 60); c.lineTo(23, 38); c.lineTo(40, 38); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
}

// A plain telescope drawing for the field-of-view and mirror pictures.
function mirrorDisc(x, y, r, label, sub, a, hex = false) {
  const c = X(); c.save(); c.globalAlpha = a;
  if (hex) {
    const s = r / 4; // 18 hexagons in two rings round an empty centre: 8 s across = 2 r
    const cells = [];
    for (let q = -2; q <= 2; q++) for (let rr = -2; rr <= 2; rr++) { const s3 = -q - rr; if (Math.max(Math.abs(q), Math.abs(rr), Math.abs(s3)) <= 2 && (q || rr)) cells.push([q, rr]); }
    for (const [q, rr] of cells) {
      const hx = x + s * 1.5 * q * 1.0, hy = y + s * Math.sqrt(3) * (rr + q / 2);
      const g = c.createLinearGradient(hx - s, hy - s, hx + s, hy + s); g.addColorStop(0, '#ffe39a'); g.addColorStop(1, '#c99a2e');
      c.fillStyle = g; c.beginPath();
      for (let i = 0; i < 6; i++) { const t = (Math.PI / 3) * i; c[i ? 'lineTo' : 'moveTo'](hx + Math.cos(t) * s * 0.95, hy + Math.sin(t) * s * 0.95); }
      c.closePath(); c.fill();
    }
  } else {
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, '#f4f7ff'); g.addColorStop(1, '#8e9ab3');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = '#04050b'; c.beginPath(); c.arc(x, y, r * 0.15, 0, 7); c.fill();
  }
  c.restore();
  const below = hex ? r * 1.09 : r;
  L.text(label, x, y + below + 60, { size: 44, alpha: a, color: GOLD });
  if (sub) L.text(sub, x, y + below + 112, { size: 30, weight: 600, alpha: a });
}

// A person for scale (1.7 m), drawn as a simple figure standing on y.
function person(x, y, h, a = 1) {
  const c = X(); c.save(); c.globalAlpha = a; c.fillStyle = '#e8ecf5';
  c.beginPath(); c.arc(x, y - h * 0.9, h * 0.1, 0, 7); c.fill();
  c.beginPath(); c.roundRect(x - h * 0.12, y - h * 0.78, h * 0.24, h * 0.42, h * 0.06); c.fill();
  c.fillRect(x - h * 0.1, y - h * 0.4, h * 0.08, h * 0.4); c.fillRect(x + h * 0.02, y - h * 0.4, h * 0.08, h * 0.4);
  c.restore();
}

const SEVEN = [['carina', T('용골자리 성운')], ['lmc', T('대마젤란은하')], ['cgiEclipse', T('용골자리 베타')], ['fornax', T('화로자리 A')], ['abell', T('에이벨 3128')], ['center', T('우리 은하 중심')], ['orion', T('오리온성운')]];
function sevenGrid(a, lit = -1) {
  const c = X();
  const tw = 400, th = 240, gap = 30;
  SEVEN.forEach(([im, name], i) => {
    const row = i < 4 ? 0 : 1, n = row ? 3 : 4, col = row ? i - 4 : i;
    const x = W / 2 - (n * tw + (n - 1) * gap) / 2 + col * (tw + gap), y = row ? H * 0.47 : H * 0.12;
    const ai = clamp(a * 7 - i);
    if (ai <= 0) return;
    L.fit(IMG[im], { box: [x, y, tw, th], alpha: ai * (lit < 0 || lit === i ? 1 : 0.35) });
    c.save(); c.globalAlpha = ai; c.strokeStyle = lit === i ? GOLD : 'rgba(255,255,255,0.5)'; c.lineWidth = lit === i ? 5 : 2; c.strokeRect(x, y, tw, th); c.restore();
    L.text(`${i + 1}. ${name}`, x + tw / 2, y + th + 34, { size: 30, alpha: ai, color: lit === i ? GOLD : '#fff' });
  });
}

window.SCENES = [
  // 1-4: the opening: Roman's Carina, closing in again and again, then back out.
  { at: 1, draw({ t, line, k }) {
    const im = IMG.carina, f = FULL(im);
    const deep = { cx: P.cliffs[0], cy: P.cliffs[1] - 0.02, vw: 0.07 };
    const mid = { cx: 0.5, cy: 0.6, vw: 0.35 };
    let v;
    if (t < line(3).s) { const u = t / line(3).s; v = u < 0.45 ? mix(f, mid, ease(u / 0.45)) : mix(mid, deep, ease((u - 0.45) / 0.55)); }
    else v = mix(deep, f, ease((t - line(3).s) / 4));
    L.view(im, v);
    thumbCard(clamp((1.6 - t) / 0.5));
    if (t > 1.3 && t < 4) L.text(T('10억 픽셀'), W / 2, H * 0.12, { size: 64, color: GOLD, alpha: clamp((t - 1.3) / 0.6) * clamp((4 - t) / 0.6) });
    L.tag(T('로먼 우주망원경 · 첫 사진 (2026년 12월 공개)'), clamp((t - line(3).s) / 0.6));
    if (k(4) > 0) figure(T('허블보다 100배 넓게'), T('그러면서도 허블만큼 또렷하게'), W / 2, H * 0.14, clamp(k(4) * 4));
    L.credit(T('사진: NASA (로먼 우주망원경)'), clamp((t - 1.6) / 0.5));
  } },
  // 5-6: what this video holds.
  { at: 5, draw({ t, k }) {
    L.sky(1, t * 4);
    const items = [T('로먼은 누구인가'), T('허블 · 웹과 무엇이 다른가'), T('첫 사진 일곱 장')];
    items.forEach((s, i) => L.text(`${i + 1}  ${s}`, W * 0.5, H * (0.22 + i * 0.12), { size: 56, alpha: clamp(t / 0.5 - i * 0.6), color: i === 2 ? GOLD : '#fff' }));
    if (k(6) > 0) {
      SEVEN.forEach(([im], i) => {
        const tw = 230, x = W / 2 - (7 * tw + 6 * 16) / 2 + i * (tw + 16), a = clamp(k(6) * 8 - i);
        L.fit(IMG[im], { box: [x, H * 0.6, tw, 140], alpha: a });
      });
    }
  } },
  // 7: subscribe and like.
  { at: 7, draw({ t, dur }) {
    L.view(IMG.carina, { cx: 0.5, cy: 0.55, vw: 0.6 + 0.05 * t / dur, dim: 0.65 });
    L.text(T('이런 우주 이야기가 좋으시면'), W / 2, H * 0.3, { size: 50, alpha: clamp(t / 0.5) });
    subscribe(t / dur);
  } },
  // 8-11: who Nancy Grace Roman was.
  { at: 8, draw({ t, dur, line, k, after }) {
    L.sky(0.7);
    L.fit(IMG.nancy, { box: [W * 0.08, H * 0.08, W * 0.32, H * 0.72], cover: false, k: t / dur, zoom: 0.04 });
    L.text(T('낸시 그레이스 로먼 (1925 → 2018)'), W * 0.24, H * 0.85, { size: 28, weight: 600, alpha: 0.85 });
    const x = W * 0.47;
    L.text(T('낸시 그레이스 로먼 우주망원경'), x, H * 0.2, { size: 56, align: 'left', color: GOLD, alpha: clamp(t / 0.6) });
    L.text(T('NASA의 첫 수석 천문학자'), x, H * 0.34, { size: 50, align: 'left', alpha: after(9) });
    L.text(T('1960년대부터 우주 망원경을 밀어붙임'), x, H * 0.46, { size: 44, weight: 600, align: 'left', alpha: after(10) });
    if (after(11) > 0) { L.text(T('“허블의 어머니”'), x, H * 0.62, { size: 84, align: 'left', color: GOLD, alpha: after(11) }); }
    L.credit(T('사진: NASA (1969년)'));
  } },
  // 12-15: the launch and the road to L2.
  { at: 12, draw({ t, line, k, after }) {
    if (t < line(13).s) {
      L.fit(IMG.falcon, { box: [0, 0, W, H], k: t / line(13).s, zoom: 0.08, ay: 0.35 });
      L.text(T('2026년 8월 30일 · 팰컨 헤비'), W / 2, H * 0.12, { size: 54, color: GOLD, alpha: clamp(t / 0.6) });
      L.credit(T('사진: NASA'));
      return;
    }
    // the map: Sun far left, Earth, the Moon's orbit, L2 1.5 million km beyond.
    L.sky(0.8);
    const c = X(), ey = H * 0.45, ex = W * 0.3, lx = W * 0.78;
    const a = after(13);
    c.save(); c.fillStyle = 'rgba(255,220,130,0.9)'; c.beginPath(); c.arc(-260, ey, 330, 0, 7); c.fill(); c.restore();
    L.text(T('태양'), 90, ey, { size: 34, align: 'left', color: GOLD });
    c.save(); c.fillStyle = '#4c8dff'; c.beginPath(); c.arc(ex, ey, 34, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.setLineDash([6, 8]); c.lineWidth = 2; c.beginPath(); c.arc(ex, ey, 130, 0, 7); c.stroke();
    c.fillStyle = '#ccc'; c.beginPath(); c.arc(ex + 130 * Math.cos(t * 0.4), ey + 130 * Math.sin(t * 0.4), 10, 0, 7); c.fill(); c.restore();
    L.text(T('지구'), ex, ey + 80, { size: 36 });
    const u = ease(clamp(a * 1.4));
    c.save(); c.strokeStyle = 'rgba(255,214,120,0.9)'; c.lineWidth = 4; c.setLineDash([14, 10]);
    c.beginPath(); c.moveTo(ex + 40, ey); c.lineTo(lerp(ex + 40, lx - 20, u), ey); c.stroke(); c.restore();
    if (a > 0.5) {
      L.text(T('약 150만 km'), (ex + lx) / 2, ey - 50, { size: 44, color: GOLD, alpha: clamp((a - 0.5) * 3) });
      c.save(); c.strokeStyle = CYAN; c.lineWidth = 3; c.globalAlpha = clamp((a - 0.6) * 3);
      c.beginPath(); c.ellipse(lx, ey, 90, 60, 0, 0, 7); c.stroke();
      c.fillStyle = CYAN; c.beginPath(); c.arc(lx, ey, 6, 0, 7); c.fill(); c.restore();
      L.text('L2', lx, ey + 100, { size: 48, color: CYAN, alpha: clamp((a - 0.6) * 3) });
      L.text(T('라그랑주 포인트'), lx, ey + 150, { size: 30, weight: 600, color: CYAN, alpha: clamp((a - 0.6) * 3) });
      const r = t * 0.7;
      c.save(); c.globalAlpha = clamp((a - 0.6) * 3); c.fillStyle = '#fff'; c.beginPath(); c.arc(lx + 90 * Math.cos(r), ey + 60 * Math.sin(r), 9, 0, 7); c.fill(); c.restore();
      L.text(T('로먼'), lx + 90 * Math.cos(r), ey + 60 * Math.sin(r) - 30, { size: 28, alpha: clamp((a - 0.6) * 3) });
    }
    if (after(14) > 0) {
      const r = t * 0.5 + 2.6;
      c.save(); c.globalAlpha = after(14); c.fillStyle = GOLD; c.beginPath(); c.arc(lx + 90 * Math.cos(r), ey + 60 * Math.sin(r), 9, 0, 7); c.fill(); c.restore();
      L.text(T('웹'), lx + 90 * Math.cos(r), ey + 60 * Math.sin(r) + 34, { size: 28, color: GOLD, alpha: after(14) });
    }
    if (after(15) > 0) figure(T('넓게, 빠르게'), T('로먼이 하는 일'), W / 2, H * 0.72, after(15));
    L.text(T('그림 · 크기와 거리는 실제 비율이 아님'), W - 40, H - 196, { size: 20, weight: 500, align: 'right', alpha: 0.7 });
  } },
  // 16-20: Hubble and Webb.
  { at: 16, draw({ t, line, after, k }) {
    L.sky(0.6);
    if (t < line(17).s) {
      // the three side by side, each named, before each gets its own look
      const T3 = [['hubble', T('허블'), T('1990년')], ['webbMirror', T('제임스 웹'), T('2021년')], ['romanBuilt', T('로먼'), T('2026년')]];
      const bw = 560, bh = 520, gap = 40, x0 = W / 2 - (3 * bw + 2 * gap) / 2, y0 = 210;
      const out = clamp((line(17).s - t) / 0.5);
      T3.forEach(([im, name, year], i) => {
        const a = ease(clamp((t - 0.3 - i * 0.6) / 0.6)) * out, x = x0 + i * (bw + gap);
        if (a <= 0) return;
        L.fit(IMG[im], { box: [x, y0 + (1 - a) * 40, bw, bh], alpha: a, k: t / 8, zoom: 0.04 });
        const c = X(); c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; c.strokeRect(x, y0 + (1 - a) * 40, bw, bh); c.restore();
        L.text(name, x + bw / 2, y0 + bh + 70, { size: 64, color: i === 1 ? GOLD : i === 2 ? CYAN : '#fff', alpha: a });
        L.text(year, x + bw / 2, y0 + bh + 130, { size: 34, weight: 600, alpha: a });
      });
      L.text(T('세 망원경을 나란히'), W / 2, 110, { size: 52, alpha: clamp(t / 0.5) * out });
      L.credit(T('사진: NASA'), out);
      return;
    }
    const hub = t < line(19).s;
    L.fit(hub ? IMG.hubble : IMG.webbMirror, { box: [0, 0, W * 0.6, H], k: (t - (hub ? line(17).s : line(19).s)) / 12, zoom: 0.05 });
    const x = W * 0.64, a = hub ? after(17) : after(19);
    if (hub) {
      L.text(T('허블'), x, H * 0.14, { size: 72, align: 'left', color: GOLD, alpha: a });
      L.text(T('1990년 발사'), x, H * 0.27, { size: 42, align: 'left', alpha: a });
      L.text(T('길이 약 13m · 큰 버스보다 조금 김'), x, H * 0.36, { size: 38, weight: 600, align: 'left', alpha: a });
      L.text(T('지구 위 약 500km'), x, H * 0.47, { size: 42, align: 'left', alpha: after(18) });
      L.text(T('우주비행사가 5번 찾아가 수리'), x, H * 0.56, { size: 38, weight: 600, align: 'left', alpha: after(18) });
      L.text(T('15년 계획 → 36년 넘게 현역'), x, H * 0.65, { size: 38, color: GOLD, align: 'left', alpha: after(18, 0.8) * clamp((t - line(18).s - 5) / 0.8) });
      L.credit(T('사진: NASA (2009년 마지막 수리 뒤)'));
    } else {
      L.text(T('제임스 웹'), x, H * 0.14, { size: 72, align: 'left', color: GOLD, alpha: a });
      L.text(T('2021년 발사'), x, H * 0.27, { size: 42, align: 'left', alpha: a });
      L.text(T('금빛 거울 6.5m'), x, H * 0.36, { size: 42, align: 'left', alpha: a });
      L.text(T('육각형 거울 18장'), x, H * 0.45, { size: 38, weight: 600, align: 'left', alpha: a });
      L.text(T('테니스장만 한 차양'), x, H * 0.56, { size: 42, align: 'left', alpha: after(20) });
      L.text(T('햇빛의 열을 막는다'), x, H * 0.65, { size: 38, weight: 600, align: 'left', alpha: after(20) });
      L.credit(T('사진: NASA (2017년, 지상 시험)'));
    }
  } },
  // 21-23: Roman, and where its mirror came from.
  { at: 21, draw({ t, dur, after }) {
    L.sky(0.6);
    L.fit(IMG.romanBuilt, { box: [0, 0, W * 0.5, H], k: t / dur, zoom: 0.05, ay: 0.3 });
    const x = W * 0.55;
    L.text(T('로먼'), x, H * 0.14, { size: 72, align: 'left', color: GOLD });
    L.text(T('2026년 발사 · 거울 2.4m'), x, H * 0.27, { size: 42, align: 'left' });
    L.text(T('허블과 같은 크기'), x, H * 0.36, { size: 38, weight: 600, align: 'left' });
    if (after(22) > 0) L.text(T('처음엔 로먼 것이 아니었다'), x, H * 0.5, { size: 44, align: 'left', color: CYAN, alpha: after(22) });
    if (after(23) > 0) {
      L.text(T('2012년 미국 정찰위성 기관이'), x, H * 0.6, { size: 38, weight: 600, align: 'left', alpha: after(23) });
      L.text(T('안 쓰게 된 망원경 2대분 부품을 NASA에'), x, H * 0.67, { size: 38, weight: 600, align: 'left', alpha: after(23) });
    }
    L.credit(T('사진: NASA (2024년, 조립 중인 로먼)'));
  } },
  // 24: the three mirrors to scale, with a person.
  { at: 24, draw({ t, dur }) {
    L.sky(0.6);
    const s = 52; // pixels a metre
    const y = H * 0.4, a = (i) => clamp(t / 0.5 - i * 0.5);
    // Hubble and Roman side by side (the same 2.4 m mirror), Webb beyond them.
    mirrorDisc(W * 0.14, y, 1.2 * s, T('허블 2.4m'), '', a(0));
    mirrorDisc(W * 0.34, y, 1.2 * s, T('로먼 2.4m'), T('대신 시야가 넓다'), a(1));
    L.text('=', W * 0.24, y, { size: 90, color: GOLD, alpha: a(1) });
    mirrorDisc(W * 0.68, y, 3.25 * s, T('웹 6.5m'), T('육각형 18장'), a(2), true);
    const px = W * 0.68 + 3.25 * s + 60, py = y + 3.25 * s * 1.0;
    person(px, py, 1.7 * s, a(2));
    L.text(T('사람 1.7m'), px, py + 30, { size: 24, weight: 600, alpha: a(2) });
    L.text(T('그림 · 거울 크기 비율은 실제대로'), W - 40, H - 196, { size: 20, weight: 500, align: 'right', alpha: 0.7 });
  } },
  // 25-28: what light each sees.
  { at: 25, draw({ t, after }) {
    L.sky(0.5);
    const x0 = W * 0.2, x1 = W * 0.9, y = H * 0.2, c = X();
    // the bands: UV | visible | near IR | mid IR (a log scale, roughly 0.1 → 28 micrometres)
    const pos = (um) => x0 + (x1 - x0) * (Math.log(um / 0.1) / Math.log(280));
    const bands = [[0.1, 0.4, T('자외선'), 'rgb(170,120,255)'], [0.4, 0.7, T('보이는 빛'), null], [0.7, 2.5, T('근적외선'), 'rgb(255,120,90)'], [2.5, 28, T('적외선'), 'rgb(170,50,40)']];
    for (const [a, b, name, col] of bands) {
      if (col) c.fillStyle = col;
      else { const g = c.createLinearGradient(pos(a), 0, pos(b), 0); ['#7a4dff', '#3fa0ff', '#3fd36b', '#ffe04a', '#ff8a2a', '#ff3b3b'].forEach((s, i, A) => g.addColorStop(i / (A.length - 1), s)); c.fillStyle = g; }
      c.fillRect(pos(a), y, pos(b) - pos(a), 46);
      L.text(name, (pos(a) + pos(b)) / 2, y - 36, { size: 32 });
    }
    const rows = [[T('허블'), 0.115, 2.5, 26, '#fff'], [T('웹'), 0.6, 28, 27, GOLD], [T('로먼'), 0.48, 2.3, 28, CYAN]];
    rows.forEach(([name, a, b, n, col], i) => {
      const yy = y + 150 + i * 120, u = ease(after(n, 1.2));
      if (u <= 0) return;
      L.text(name, x0 - 40, yy + 22, { size: 46, align: 'right', color: col, alpha: u });
      c.save(); c.globalAlpha = u; c.fillStyle = col; c.beginPath(); c.roundRect(pos(a), yy, (pos(b) - pos(a)) * u, 44, 22); c.fill(); c.restore();
    });
    if (after(27) > 0) L.text(T('먼지 뒤의 별 · 아주 먼 옛날의 은하'), pos(4), y + 150 + 120 + 80, { size: 28, weight: 600, alpha: after(27) * (1 - after(28)) });
  } },
  // 29-32: the field of view: Hubble's camera against Roman's 18 detectors, on Roman's own Carina.
  { at: 29, draw({ t, after, line }) {
    L.view(IMG.carina, { cx: 0.5, cy: 0.5, vw: 1, dim: 0.35 });
    const c = X(), cx = W * 0.5, cy = H * 0.44;
    // Roman's wide-field camera: 18 detectors in an arc of 6 x 3; its area is about 100 x Hubble's.
    const d = 84, g = 10, u = ease(after(30, 1.4));
    if (u > 0) {
      for (let col = 0; col < 6; col++) for (let row = 0; row < 3; row++) {
        const x = cx + (col - 2.5) * (d + g) - d / 2, y = cy + (row - 1) * (d + g) - d / 2 - Math.abs(col - 2.5) * 14;
        c.save(); c.globalAlpha = u; c.strokeStyle = CYAN; c.lineWidth = 3; c.fillStyle = 'rgba(140,225,255,0.12)'; c.fillRect(x, y, d, d); c.strokeRect(x, y, d, d); c.restore();
      }
      L.text(T('로먼 주 카메라 (감지기 18개)'), cx, cy - 2.2 * (d + g), { size: 38, color: CYAN, alpha: u });
    }
    // Hubble's: about a tenth of the side (a hundredth of the area).
    const hs = Math.sqrt((18 * d * d) / 100);
    c.save(); c.strokeStyle = GOLD; c.lineWidth = 3; c.fillStyle = 'rgba(255,214,120,0.35)';
    const hx = cx + 3.6 * (d + g), hy = cy + 1.6 * (d + g);
    c.globalAlpha = clamp(t / 0.6); c.fillRect(hx, hy, hs, hs); c.strokeRect(hx, hy, hs, hs); c.restore();
    L.text(T('허블 주력 카메라'), hx + hs / 2, hy + hs + 34, { size: 30, color: GOLD, alpha: clamp(t / 0.6) });
    if (after(30) > 0) L.text(T('한 번에 담는 하늘 약 100배'), cx, H * 0.08, { size: 52, alpha: after(30) });
    if (after(31) > 0) L.text(T('모두 합쳐 약 3억 픽셀'), cx, cy + 2.3 * (d + g), { size: 40, alpha: after(31) });
    if (after(32) > 0) {
      c.save(); c.fillStyle = `rgba(0,0,0,${0.88 * after(32)})`; c.fillRect(0, 0, W, H); c.restore();
      L.text(T('허블 · 웹 = 망원 렌즈'), W / 2, H * 0.36, { size: 64, color: GOLD, alpha: after(32) });
      L.text(T('로먼 = 또렷한 광각 렌즈'), W / 2, H * 0.52, { size: 64, color: CYAN, alpha: after(32) });
    }
  } },
  // 33-38: the same place, Webb against Roman: the Cosmic Cliffs inside Roman's Carina.
  { at: 33, draw({ t, line, after }) {
    const im = IMG.carina, f = FULL(im);
    const cliffsView = { cx: P.cliffs[0], cy: P.cliffs[1] - 0.005, vw: 0.11 };
    if (t < line(35).s) {
      L.fit(IMG.webbCliffs, { box: [0, 0, W, H], k: t / 10, zoom: 0.05 });
      L.tag(T('웹 · 용골자리 성운 「우주 절벽」 (2022년)'), after(34));
      L.credit(T('사진: NASA, ESA, CSA, STScI'));
      return;
    }
    if (t < line(36).s) {
      const u = ease(clamp((t - line(35).s - 0.3) / 3.5));
      const m = L.view(im, mix(cliffsView, f, u));
      const [x0, y0] = m(P.cliffs[0] - 0.055, P.cliffs[1] - 0.04), [x1, y1] = m(P.cliffs[0] + 0.055, P.cliffs[1] + 0.025);
      const c = X(); c.save(); c.strokeStyle = GOLD; c.lineWidth = 4; c.globalAlpha = clamp(u * 3); c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.restore();
      if (u > 0.8) L.text(T('웹이 찍은 곳'), (x0 + x1) / 2, y1 + 40, { size: 36, color: GOLD, alpha: (u - 0.8) * 5 });
      L.tag(T('로먼 · 용골자리 성운 (2026년)'), 1);
      L.credit(T('사진: NASA (로먼)'));
      return;
    }
    // side by side
    const c = X();
    L.fit(IMG.webbCliffs, { box: [40, 150, W / 2 - 60, 560] });
    const m = L.view(im, { cx: 0.5, cy: 0.55, vw: 0.7, box: [W / 2 + 20, 150, W / 2 - 60, 560] });
    const [x0, y0] = m(P.cliffs[0] - 0.055, P.cliffs[1] - 0.04), [x1, y1] = m(P.cliffs[0] + 0.055, P.cliffs[1] + 0.025);
    c.save(); c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.restore();
    L.text(T('웹: 깊고 자세하게'), W * 0.25, 110, { size: 44, color: GOLD });
    L.text(T('로먼: 둘레 전체를 한 번에'), W * 0.75, 110, { size: 44, color: CYAN });
    if (after(38) > 0) L.text(T('로먼이 찾고 → 웹이 다가가 본다'), W / 2, 790, { size: 46, alpha: after(38) });
    else if (after(37) > 0) L.text(T('누가 낫다기보다, 하는 일이 다르다'), W / 2, 790, { size: 46, alpha: after(37) });
  } },
  // 39: fast.
  { at: 39, draw({ t, dur }) {
    const u = t / dur;
    L.view(IMG.abell, { cx: lerp(0.25, 0.75, u), cy: 0.45, vw: 0.5, dim: 0.3 });
    figure(T('최대 약 1000배 빠르게'), T('하늘을 넓게 훑는 조사라면, 허블에 견주어'), W / 2, H * 0.14, clamp(t / 0.6));
  } },
  // 40: the second camera.
  { at: 40, draw({ t, dur }) {
    L.fit(IMG.cgiBuilt, { box: [0, 0, W, H], k: t / dur, zoom: 0.06, ay: 0.35 });
    L.text(T('두 번째 카메라: 코로나그래프'), W / 2, H * 0.1, { size: 56, color: GOLD, back: true, alpha: clamp(t / 0.6) });
    L.credit(T('사진: NASA (코로나그래프)'));
  } },
  // 41: the seven first images.
  { at: 41, draw({ t, dur }) { L.sky(0.5); sevenGrid(t / 2); } },
  // 42-47: 1. the Carina Nebula.
  { at: 42, draw({ t, dur, line, after, k }) {
    const agesEnd = line(47).e + 10; // the four ages get line 47 and 10 s more (the user: "화면 전환이 너무 빨라.. 조금 천천히")
    if (compare(t, agesEnd + 0.4, 1e9, T('같은 용골자리성운'), [
      ['hubble-carina', T('허블 2007'), T('성운 가운데 · 사진 48장'), '#fff', 'NASA, ESA, N. Smith (University of California, Berkeley), and The Hubble Heritage Team (STScI/AURA) · CC BY 4.0'],
      ['carina', T('로먼 2026'), T('검 31 부근 · 9시간'), CYAN, ROMAN]])) return;
    const im = IMG.carina, f = FULL(im);
    let v = f;
    const gumV = { cx: 0.49, cy: 0.57, vw: 0.42 }, cliffV = { cx: P.cliffs[0], cy: P.cliffs[1] - 0.01, vw: 0.16 }, jewelV = { cx: 0.72, cy: 0.74, vw: 0.32 };
    if (t >= line(46).s && t < line(47).s) v = mix(f, gumV, ease((t - line(46).s) / 2.5));
    const q = t >= line(47).s ? (t - line(47).s) / (agesEnd - line(47).s) : 0; // 0 → 1 over line 47 and the pause after it
    const ages = { cx: 0.5, cy: 0.56, vw: 0.92 };
    if (t >= line(47).s) v = mix(gumV, ages, ease(q / 0.12));
    if (t < line(46).s) v = mix(f, { cx: 0.5, cy: 0.5, vw: 0.85 }, (t / line(46).s));
    const m = L.view(im, v);
    L.tag(T('① 용골자리 성운'), 1);
    if (t < line(46).s) {
      if (after(43) > 0) figure(T('약 7,500광년'), T('별이 태어나고 죽어 가는 가스와 먼지'), W / 2, H * 0.12, after(43) * (1 - after(44)));
      if (after(44) > 0) figure(T('10억 픽셀 · 1만 9천 제곱광년'), '', W / 2, H * 0.12, after(44) * (1 - after(45)));
      if (after(45) > 0) figure(T('한 달 넘게 → 9시간'), T('예전 망원경과 견주어'), W / 2, H * 0.12, after(45));
    }
    if (t >= line(46).s && t < line(47).s) {
      const [x, y, s] = m(P.gum31[0], P.gum31[1]);
      L.ring(x, y, s * 0.09, T('검 31'), { note: T('무거운 별빛이 깎아 낸 거품'), k: (t - line(46).s - 1.5) / 2, side: 'right', len: 30 });
    }
    if (t >= line(47).s) {
      // four ages of stars, each circled where NASA's close-ups were taken, its close-up beside it
      const steps = [
        [P.jet, 26, T('갓 태어난 별'), T('먼지 속에서 제트를 뿜는 중'), 'jetClose', 'right'],
        [P.gum31, 150, T('젊은 별 무리'), T('거품을 깎아 낸 NGC 3324'), null, 'right'],
        [P.jewel, 70, T('나이 든 별 무리'), T('작은 보석상자 성단'), 'jewelClose', 'left'],
        [P.pn, 22, T('생의 끝에 다가간 별'), T('행성상 성운'), 'pnClose', 'right'],
      ];
      steps.forEach(([pt, r, name, note, close, side], i) => {
        const a = (q - 0.14 - i * 0.2) / 0.2;
        if (a <= 0) return;
        const [x, y] = m(pt[0], pt[1]);
        const cur = a < 1 || i === steps.length - 1;
        L.ring(x, y, r, cur ? name : '', { note: cur ? note : '', k: a * 1.5, side, len: 60, color: cur ? GOLD : 'rgba(255,214,120,0.55)' });
        if (cur && close) {
          const al = clamp(a * 3) * clamp((1 - a) * 6 + (i === steps.length - 1 ? 9 : 0)), bw = 560, bh = 315;
          const bx = x < W / 2 ? W - bw - 60 : 60, by = 120;
          const c = X(); c.save(); c.globalAlpha = al; c.strokeStyle = 'rgba(255,214,120,0.7)'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(x, y); c.lineTo(bx + bw / 2, by + bh); c.stroke(); c.restore();
          L.fit(IMG[close], { box: [bx, by, bw, bh], alpha: al });
          c.save(); c.globalAlpha = al; c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(bx, by, bw, bh); c.restore();
          L.text(T('NASA 확대 사진'), bx + 12, by + 26, { size: 22, weight: 600, align: 'left', alpha: al });
          if (close === 'pnClose') { c.save(); c.globalAlpha = al; c.strokeStyle = CYAN; c.lineWidth = 3; c.beginPath(); c.arc(bx + bw * 0.489, by + bh * 0.494, 26, 0, 7); c.stroke(); c.restore(); }
        }
      });

    }
    L.credit(T('사진: NASA (로먼)'));
  } },
  // 48-54: 2. the bar of the Large Magellanic Cloud.
  { at: 48, draw({ t, line, after }) {
    if (compare(t, line(54).e + 0.4, 1e9, T('대마젤란은하의 막대'), [
      ['hubble-lmcbar', T('허블 2001'), T('막대 속 성단 NGC 1850 (로먼 사진과 다른 곳)'), '#fff', 'ESA, NASA and Martino Romaniello (European Southern Observatory, Germany) · CC BY 4.0'],
      ['lmc', T('로먼 2026'), T('막대의 넓은 부분을 한 장에'), CYAN, ROMAN]])) return;
    const im = IMG.lmc, f = FULL(im);
    let v = mix(f, { cx: 0.5, cy: 0.5, vw: 0.8 }, clamp(t / line(52).s));
    const deep = { cx: 0.42, cy: 0.42, vw: 0.12 };
    if (t >= line(52).s && t < line(54).s) v = mix({ cx: 0.5, cy: 0.5, vw: 0.8 }, deep, ease((t - line(52).s) / 4));
    if (t >= line(54).s) v = mix(deep, { cx: P.lmcGal[0], cy: P.lmcGal[1], vw: 0.16 }, ease((t - line(54).s) / 2.5));
    const m = L.view(im, v);
    L.tag(T('② 대마젤란은하의 막대'), 1);
    if (t < line(51).s) {
      // where it is: a small sky map of the southern sky in the corner.
      const c = X(), a = after(49), bx = W - 470, by = 140;
      if (a > 0) {
        c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(0,0,0,0.65)'; c.beginPath(); c.roundRect(bx, by, 420, 300, 16); c.fill();
        c.fillStyle = 'rgba(220,230,255,0.35)'; c.beginPath(); c.ellipse(bx + 150, by + 150, 95, 55, -0.5, 0, 7); c.fill();
        c.fillStyle = 'rgba(220,230,255,0.25)'; c.beginPath(); c.ellipse(bx + 300, by + 110, 45, 28, -0.3, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(bx + 330, by + 240, 30, 0, 7); c.fill(); c.restore();
        L.text(T('대마젤란은하'), bx + 150, by + 235, { size: 26, alpha: a, color: GOLD });
        L.text(T('소마젤란은하'), bx + 300, by + 160, { size: 20, alpha: a });
        L.text(T('보름달'), bx + 330, by + 290 - 4, { size: 20, alpha: a });
        L.text(T('남반구 밤하늘 (그림)'), bx + 210, by + 30, { size: 22, weight: 600, alpha: a });
      }
      if (after(49) > 0) figure(T('약 16만 광년'), T('우리 은하 곁을 도는 작은 이웃 은하'), W * 0.38, H * 0.12, after(49) * (1 - after(50)));
      if (after(50) > 0) figure(T('맨눈으로 보인다'), T('보름달보다 훨씬 넓게 퍼짐'), W * 0.38, H * 0.12, after(50));
    }
    if (t >= line(51).s && t < line(53).s) {
      if (after(52) > 0) figure(T('28시간 · 2.5테라바이트'), T('별 1천만 → 1천5백만 개'), W / 2, H * 0.12, after(52));
      else figure(T('기기를 맞추려고 찍은 사진'), T('별이 빽빽한 막대 부분'), W / 2, H * 0.12, after(51));
    }
    if (t >= line(53).s && t < line(54).s) {
      // a variable star's light going up and down, drawn as a little graph.
      const c = X(), a = after(53), bx = W - 560, by = 120, u = (t - line(53).s);
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(0,0,0,0.7)'; c.beginPath(); c.roundRect(bx, by, 500, 260, 16); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 4; c.beginPath();
      for (let i = 0; i <= 100; i++) { const x = bx + 30 + i * 4.4, ph = (i / 33 + u * 0.4) % 1; const y = by + 170 - 90 * (ph < 0.2 ? ph / 0.2 : 1 - (ph - 0.2) / 0.8); c[i ? 'lineTo' : 'moveTo'](x, y); }
      c.stroke(); c.restore();
      L.text(T('변광성: 규칙적으로 밝아졌다 어두워짐'), bx + 250, by + 220, { size: 24, alpha: a });
      L.text(T('→ 다음 쇼츠에서'), bx + 250, by + 40, { size: 30, color: GOLD, alpha: a });
    }
    if (t >= line(54).s) {
      const [x, y, s] = m(P.lmcGal[0], P.lmcGal[1]);
      L.ring(x, y, 46, T('훨씬 먼 배경 은하'), { note: T('막대 너머로 비쳐 보임'), k: (t - line(54).s - 2.4) / 1.5, side: 'right', len: 120 });
    }
    L.credit(T('사진: NASA (로먼)'));
  } },
  // 55-58: 3. Beta Carinae: an experiment.
  { at: 55, draw({ t, line, after }) {
    if (t < line(57).s) {
      L.sky(1);
      const c = X(), x = W / 2, y = H * 0.42, g = c.createRadialGradient(x, y, 0, x, y, 120);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.15, 'rgba(220,235,255,0.9)'); g.addColorStop(1, 'rgba(140,180,255,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, 120, 0, 7); c.fill();
      L.tag(T('③ 용골자리 베타 · 사진이 아니라 실험'), 1);
      if (after(56) > 0) figure(T('113광년'), T('남반구에서 맨눈으로 보이는 밝은 별'), W / 2, H * 0.72, after(56));
      L.text(T('그림'), W - 40, H - 196, { size: 20, weight: 500, align: 'right', alpha: 0.7 });
      return;
    }
    L.fit(IMG.cgiTeam, { box: [0, 0, W, H], k: (t - line(57).s) / 12, zoom: 0.05 });
    L.text(T('로먼의 두 번째 카메라: 코로나그래프'), W / 2, H * 0.1, { size: 52, color: GOLD, back: true });
    if (after(58) > 0) L.text(T('NASA의 별명: 별빛 가리는 선글라스 🕶'), W / 2, H * 0.22, { size: 44, back: true, alpha: after(58) });
    L.credit(T('사진: NASA (코로나그래프를 로먼에 다는 날)'));
  } },
  // 59-60: a coronagraph began as a man-made eclipse of the Sun.
  { at: 59, draw({ t, dur, after }) {
    L.fit(IMG.cgiEclipse, { box: [0, 0, W, H], k: t / dur, zoom: 0.05 });
    L.text(T('해를 가리면 → 둘레의 코로나가 보인다'), W / 2, H * 0.12, { size: 50, alpha: clamp(t / 0.6) });
    if (after(60) > 0) figure(T('일부러 만든 개기일식'), '', W / 2, H * 0.72, after(60));
    L.credit(T('그림: NASA'));
  } },
  // 61-63: hide the star, see its planet: ten billion times fainter, a firefly by a lighthouse.
  { at: 61, draw({ t, line, after }) {
    L.sky(0.8);
    const c = X();
    if (t < line(63).s) {
      const x = W * 0.42, y = H * 0.42, cover = ease(after(61, 1.5));
      const g = c.createRadialGradient(x, y, 0, x, y, 260); g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(0.08, 'rgba(255,240,200,0.9)'); g.addColorStop(1, 'rgba(255,200,120,0)');
      c.save(); c.globalAlpha = 1 - 0.85 * cover; c.fillStyle = g; c.beginPath(); c.arc(x, y, 260, 0, 7); c.fill(); c.restore();
      c.save(); c.globalAlpha = cover; c.fillStyle = '#111'; c.beginPath(); c.arc(x, y, 46, 0, 7); c.fill(); c.strokeStyle = '#666'; c.lineWidth = 3; c.stroke(); c.restore();
      const px = x + 260, py = y - 40;
      c.save(); c.globalAlpha = 0.25 + 0.75 * cover; c.fillStyle = 'rgb(110,170,255)'; c.beginPath(); c.arc(px, py, 7, 0, 7); c.fill(); c.restore();
      if (cover > 0.5) L.text(T('행성'), px, py - 36, { size: 32, color: CYAN, alpha: (cover - 0.5) * 2 });
      L.text(T('별'), x, y + 90, { size: 32, alpha: cover });
      if (after(62) > 0) {
        figure(T('약 100억 배'), T('멀리서 보면, 지구는 태양보다 이만큼 어둡다'), W * 0.5, H * 0.1, after(62));
      }
      L.text(T('그림'), W - 40, H - 196, { size: 20, weight: 500, align: 'right', alpha: 0.7 });
      return;
    }
    // a lighthouse on a far sea, a firefly right beside its light.
    const u = t - line(63).s;
    const sea = c.createLinearGradient(0, H * 0.55, 0, H); sea.addColorStop(0, '#0a1430'); sea.addColorStop(1, '#03060f');
    c.fillStyle = sea; c.fillRect(0, H * 0.55, W, H);
    const lx = W * 0.5, ly = H * 0.4;
    c.fillStyle = '#20263a'; c.beginPath(); c.moveTo(lx - 26, H * 0.56); c.lineTo(lx - 14, ly); c.lineTo(lx + 14, ly); c.lineTo(lx + 26, H * 0.56); c.closePath(); c.fill();
    const beam = (u * 0.8) % (Math.PI * 2);
    c.save(); c.globalAlpha = 0.35; c.fillStyle = 'rgb(255,240,190)'; c.beginPath(); c.moveTo(lx, ly - 10);
    c.lineTo(lx + Math.cos(beam) * 1400, ly - 10 + Math.sin(beam) * 120 - 60); c.lineTo(lx + Math.cos(beam) * 1400, ly - 10 + Math.sin(beam) * 120 + 60); c.closePath(); c.fill(); c.restore();
    const g = c.createRadialGradient(lx, ly - 10, 0, lx, ly - 10, 140); g.addColorStop(0, 'rgba(255,250,230,1)'); g.addColorStop(1, 'rgba(255,230,160,0)');
    c.fillStyle = g; c.beginPath(); c.arc(lx, ly - 10, 140, 0, 7); c.fill();
    const fx = lx + 60 + Math.sin(u * 3) * 10, fy = ly - 50 + Math.cos(u * 2.3) * 8;
    c.save(); c.fillStyle = `rgba(190,255,120,${0.5 + 0.5 * Math.sin(u * 6)})`; c.beginPath(); c.arc(fx, fy, 4, 0, 7); c.fill(); c.restore();
    L.ring(fx, fy, 26, T('반딧불이'), { note: T('= 행성'), k: (u - 1) / 1.5, side: 'right', len: 160, color: 'rgb(190,255,120)' });
    L.text(T('등대 = 별'), lx, H * 0.62, { size: 34, alpha: clamp(u / 0.6) });
    L.text(T('그림'), W - 40, H - 196, { size: 20, weight: 500, align: 'right', alpha: 0.7 });
  } },
  // 64-67: light leaks round the mask; two mirrors whose shape is pushed by thousands of pistons.
  { at: 64, draw({ t, line, after }) {
    L.sky(0.4);
    const c = X();
    if (t < line(65).s) {
      const x = W / 2, y = H * 0.42, u = after(64, 2);
      for (let i = 0; i < 9; i++) { c.save(); c.strokeStyle = `rgba(255,230,180,${(0.5 - i * 0.05) * u})`; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 70 + i * 26 + Math.sin(t * 2 + i) * 2, 0, 7); c.stroke(); c.restore(); }
      let s = 3; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 140; i++) { const r = 80 + rnd() * 260, a = rnd() * 7; c.save(); c.globalAlpha = u * rnd() * 0.8; c.fillStyle = 'rgb(255,220,170)'; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 2 + rnd() * 5, 0, 7); c.fill(); c.restore(); }
      c.fillStyle = '#111'; c.beginPath(); c.arc(x, y, 60, 0, 7); c.fill(); c.strokeStyle = '#555'; c.lineWidth = 3; c.stroke();
      L.text(T('가려도 가장자리에서 빛이 꺾이고 번진다'), W / 2, H * 0.1, { size: 46 });
      L.text(T('남은 얼룩'), x + 260, y - 220, { size: 34, color: GOLD, alpha: u });
      L.text(T('그림'), W - 40, H - 196, { size: 20, weight: 500, align: 'right', alpha: 0.7 });
      return;
    }
    // the deformable mirror, side view: a thin sheet over a row of pistons.
    const u = t - line(65).s, x0 = W * 0.18, x1 = W * 0.82, y = H * 0.42, n = 36;
    L.text(T('모양을 바꾸는 거울 2장'), W / 2, H * 0.1, { size: 54, color: GOLD });
    const push = (i) => Math.sin(i * 0.7 + u * 2.2) * Math.sin(i * 0.23 - u) * 14 * clamp(1 - after(67, 4) * 0.85);
    for (let i = 0; i < n; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / n, dy = push(i);
      c.fillStyle = '#5c6578'; c.fillRect(x - 6, y + 40 + dy, 12, 160 - dy);
      c.fillStyle = '#8b95ab'; c.fillRect(x - 10, y + 200, 20, 18);
    }
    c.strokeStyle = 'rgb(200,220,255)'; c.lineWidth = 10; c.beginPath();
    for (let i = 0; i <= n * 4; i++) { const f = i / (n * 4), x = x0 + (x1 - x0) * f, dy = push(f * n - 0.5); c[i ? 'lineTo' : 'moveTo'](x, y + 34 + dy); }
    c.stroke();
    c.fillStyle = '#2a3142'; c.fillRect(x0 - 20, y + 218, x1 - x0 + 40, 30);
    L.text(T('거울 면'), x1 + 40, y + 34, { size: 30, align: 'left', color: 'rgb(200,220,255)' });
    L.text(T('받침 수천 개 (피스톤처럼)'), x1 + 40, y + 140, { size: 30, align: 'left', alpha: after(66) });
    if (after(67) > 0) figure(T('DNA 가닥 굵기보다 작게'), T('그만큼 작은 어긋남까지 바로잡는다'), W / 2, H * 0.77 - 60, after(67));
    L.text(T('그림 · 받침 수는 줄여 그림'), W - 40, H - 196, { size: 20, weight: 500, align: 'right', alpha: 0.7 });
  } },
  // 68-70: NASA's clip: a dark hole opening round Beta Carinae.
  { at: 68, draw({ t, line, after, dur }) {
    L.sky(0.2);
    const u = clamp((t - 0.5) / (line(70).s - 0.5)), n = Math.min(48, 1 + Math.floor(u * 47));
    const s = 860;
    L.fit(IMG[`beta${String(n).padStart(2, '0')}`], { box: [W / 2 - s / 2, 40, s, s], cover: false });
    L.text(T('실제 영상'), W / 2 - s / 2 - 30, 90, { size: 32, align: 'right', color: GOLD });
    if (after(69) > 0) {
      L.text(T('이 별을 고른 까닭'), 120, 280, { size: 36, align: 'left', color: GOLD, alpha: after(69) });
      L.text(T('· 밝아서 작업이 빠르다'), 120, 340, { size: 30, weight: 600, align: 'left', alpha: after(69) });
      L.text(T('· 알려진 행성이 없다'), 120, 390, { size: 30, weight: 600, align: 'left', alpha: after(69) });
    }
    if (after(70) > 0) L.text(T('보이지 않는 것이 성과'), W / 2 + s / 2 + 30, 300, { size: 40, align: 'left', color: CYAN, alpha: after(70) });
    L.credit(T('영상: NASA (로먼 코로나그래프, 용골자리 베타)'));
  } },
  // 71-74: a first in space; 100 → 1000 times better; tens of millions fainter; the next telescope.
  { at: 71, draw({ t, line, after }) {
    L.fit(IMG.cgiOptics, { box: [0, 0, W, H], k: t / 30, zoom: 0.05, dim: 0.45 });
    if (t < line(72).s) {
      L.text(T('스스로 거울 모양을 바꿔 별빛을 지우는 장치'), W / 2, H * 0.3, { size: 48, alpha: after(71) });
      L.text(T('우주에서는 로먼이 처음'), W / 2, H * 0.42, { size: 64, color: GOLD, alpha: after(71, 1.6) });
    } else if (t < line(73).s) figure(T('100 → 1000배'), T('지금까지 우주의 코로나그래프보다'), W / 2, H * 0.32, after(72));
    else if (t < line(74).s) figure(T('별보다 수천만 배 어두운 행성까지'), T('로먼의 목표'), W / 2, H * 0.32, after(73));
    else {
      figure(T('거주 가능 세계 관측선'), T('2040년대를 내다보는 다음 망원경'), W / 2, H * 0.28, after(74));
      L.text(T('지구 닮은 행성을 직접 찍어 생명의 흔적을 찾는다'), W / 2, H * 0.5, { size: 40, weight: 600, alpha: after(74, 2.5) });
    }
    L.credit(T('그림: NASA'));
  } },
  // 75-80: 4. Fornax A.
  { at: 75, draw({ t, line, after }) {
    if (compare(t, line(80).e + 0.4, 1e9, T('같은 은하, 화로자리 A (NGC 1316)'), [
      ['hubble-ngc1316', T('허블 2005'), T('은하 가운데 · 3.8시간'), '#fff', 'NASA, ESA, and The Hubble Heritage Team (STScI/AURA); Acknowledgment: P. Goudfrooij (STScI) · CC BY 4.0'],
      ['fornax', T('로먼 2026'), T('바깥의 희미한 껍질까지'), CYAN, ROMAN]])) return;
    const im = IMG.fornax, f = FULL(im);
    const near = { cx: 0.5, cy: 0.47, vw: 0.75 }, shell = { cx: P.shellLow[0], cy: P.shellLow[1] - 0.02, vw: 0.12 };
    let v = mix(f, near, ease(clamp((t - 1) / (line(77).s - 1))));
    if (t >= line(78).s && t < line(80).s) v = mix(near, shell, ease((t - line(78).s) / 3));
    if (t >= line(80).s) v = mix(shell, f, ease((t - line(80).s) / 3));
    const m = L.view(im, v);
    L.tag(T('④ 화로자리 A'), 1);
    if (t < line(76).s + 1) figure(T('약 6,500만 광년'), '', W / 2, H * 0.12, after(76) * clamp((line(76).s + 1 - t) / 0.4));
    if (t >= line(76).s && t < line(77).s) {
      const [x, y, s] = m(P.n1316[0], P.n1316[1]), [x2, y2] = m(P.n1317[0], P.n1317[1]);
      L.ring(x, y, s * 0.07, T('화로자리 A'), { note: T('큰 타원은하'), k: (t - line(76).s - 1) / 1.5, side: 'right', len: 140 });
      L.ring(x2, y2, s * 0.04, T('나선은하 하나'), { note: T('함께 찍힘'), k: (t - line(76).s - 2.5) / 1.5, side: 'left', len: 120, color: CYAN });
    }
    if (t >= line(77).s && t < line(78).s) {
      const [x, y] = m(P.shellLow[0], P.shellLow[1]), [x2, y2] = m(P.shellRight[0], P.shellRight[1]);
      L.ring(x, y, 100, T('껍질 무늬'), { note: T('겹겹이 둘러싼 고리'), k: (t - line(77).s - 0.5) / 1.5, side: 'left', len: 120 });
      L.ring(x2, y2, 100, '', { k: (t - line(77).s - 1.2) / 1.5, side: 'right', len: 0 });
    }
    if (t >= line(78).s && t < line(80).s) {
      if (after(78) > 0 && t < line(79).s) L.text(T('확대하면: 모두 별 하나하나'), W / 2, H * 0.12, { size: 52, alpha: clamp((t - line(78).s - 2.5) / 0.6) });
      if (after(79) > 0) figure(T('은하 충돌의 화석'), T('약 30억 년 전, 다른 은하와 합쳐진 흔적'), W / 2, H * 0.12, after(79));
    }
    if (after(80) > 0) figure(T('백 장 넘게, 한 달 넘게 → 한 장, 9시간'), '', W / 2, H * 0.12, after(80));
    L.credit(T('사진: NASA (로먼)'));
  } },
  // 81-88: 5. Abell 3128.
  { at: 81, draw({ t, line, after }) {
    const im = IMG.abell, f = FULL(im);
    const core = { cx: 0.52, cy: 0.42, vw: 0.32 }, spike = { cx: P.spike[0] - 0.01, cy: P.spike[1] - 0.01, vw: 0.2 };
    let v = mix(f, core, ease(clamp((t - line(82).s) / 3)));
    if (t >= line(84).s) v = mix(core, spike, ease((t - line(84).s) / 2.5));
    if (t >= line(87).s) v = mix(spike, f, ease((t - line(87).s) / 3));
    const m = L.view(im, v);
    L.tag(T('⑤ 은하단 에이벨 3128'), 1);
    if (t < line(83).s) {
      if (after(82) > 0) figure(T('약 8억 광년'), T('은하 수백 개가 모인 무리'), W / 2, H * 0.12, after(82));
      const [x, y, s] = m(0.525, 0.43);
      L.ring(x, y, s * 0.14, T('은하단 한가운데'), { k: (t - line(82).s - 2.5) / 1.5, side: 'right', len: 120 });
    }
    if (t >= line(83).s && t < line(84).s) {
      L.text(T('이 점들 대부분이 별이 아니라 은하'), W / 2, H * 0.72, { size: 52, alpha: after(83) });
      const [x, y] = m(0.525, 0.33);
      L.ring(x, y, 70, T('이것도 은하'), { note: T('별 수천억 개의 무리'), k: (t - line(83).s - 1) / 1.5, side: 'right', len: 120 });
    }
    if (t >= line(84).s && t < line(87).s) {
      const [x, y] = m(P.spike[0], P.spike[1]);
      L.ring(x, y, 90, T('우리 은하 안의 별'), { note: T('뾰족한 빛살이 있다'), k: (t - line(84).s - 2.2) / 1.5, side: 'right', len: 200 });
      if (after(85) > 0) L.text(T('빛살은 망원경 안에서 생긴다'), W / 2, H * 0.12, { size: 50, alpha: after(85) * (1 - after(86)) });
      if (after(86) > 0) L.text(T('작은 거울 지지대가 만든 무늬 → 망원경마다 다름'), W / 2, H * 0.12, { size: 46, alpha: after(86) });
    }
    if (after(87) > 0 && t < line(88).s) figure(T('4K 모니터 50만 대 넘게'), T('앞으로 할 조사 전체를 실제 해상도로 펼치면'), W / 2, H * 0.12, after(87));
    if (after(88) > 0) figure(T('암흑 물질 · 암흑 에너지'), T('은하가 퍼진 모습에서 찾는 단서'), W / 2, H * 0.12, after(88));
    L.credit(T('사진: NASA (로먼)'));
  } },
  // 89-95: 6. the centre of our galaxy, and microlensing.
  { at: 89, draw({ t, line, after }) {
    if (compare(t, line(95).e + 0.4, 1e9, T('우리 은하 중심'), [
      ['hubble-gc', T('허블 2009'), T('144바퀴 돌며 2,304장'), '#fff', 'NASA, ESA, and Q.D. Wang (University of Massachusetts, Amherst)'],
      ['webb-sgrc', T('제임스 웹 2023'), T('중심 가까운 궁수자리 C'), GOLD, 'NASA, ESA, CSA, STScI, S. Crowe (UVA) · CC BY 4.0'],
      ['center', T('로먼 2026'), T('훨씬 넓게 한 장에'), CYAN, ROMAN]])) return;
    const im = IMG.center, f = { cx: 0.5, cy: 0.5, vw: 1.95 };
    const deep = { cx: 0.6, cy: 0.2, vw: 0.08 };
    if (t < line(91).s || t >= line(94).s) {
      let v = mix(f, { cx: 0.45, cy: 0.55, vw: 1.0 }, ease(clamp(t / line(91).s)));
      if (t >= line(94).s) v = mix({ cx: 0.45, cy: 0.55, vw: 1.0 }, deep, ease((t - line(94).s - 1) / 4));
      const m = L.view(im, v);
      L.tag(T('⑥ 우리 은하의 중심'), 1);
      if (t < line(91).s) {
        if (after(90) > 0) figure(T('시야 28개 · 별 약 3억 개'), '', W / 2, H * 0.12, after(90));
        const [x, y, s] = m(P.gcHeart[0], P.gcHeart[1]);
        L.ring(x, y, 70, T('은하 중심 쪽'), { note: T('먼지 너머의 별 무리'), k: (t - 2) / 1.5, side: 'left', len: 160 });
        const [x2, y2] = m(P.gcDust[0], P.gcDust[1]);
        L.ring(x2, y2, 80, T('어두운 먼지 구름'), { k: (t - line(90).s - 1.5) / 1.5, side: 'right', len: 160, color: CYAN });
      }
      if (t >= line(94).s && t < line(95).s) figure(T('행성 수천 개'), T('되풀이해 찍어 찾아낼 것으로 기대'), W / 2, H * 0.12, after(94));
      if (after(95) > 0) L.text(T('넓게 보면서도 별 하나하나가 또렷하다'), W / 2, H * 0.12, { size: 50, alpha: after(95) });
      L.credit(T('사진: NASA (로먼)'));
      return;
    }
    // microlensing: a near star passes in front of a far one; the far one brightens; a planet adds a bump.
    L.sky(0.6);
    const c = X(), u = t - line(91).s, cx = W * 0.32, cy = H * 0.4;
    L.text(T('별빛의 작은 깜빡임'), W / 2, H * 0.08, { size: 50, color: GOLD });
    const pass = clamp((t - line(92).s) / (line(94).s - line(92).s)), nx = lerp(cx - 260, cx + 260, pass);
    const near = Math.abs(nx - cx), boost = 1 + 4 / (1 + (near / 50) ** 2);
    c.save(); c.fillStyle = 'rgb(255,240,210)'; c.shadowColor = 'rgb(255,240,210)'; c.shadowBlur = 12 * boost; c.beginPath(); c.arc(cx, cy, 8 * Math.sqrt(boost), 0, 7); c.fill(); c.restore();
    L.text(T('먼 별'), cx, cy - 60, { size: 28 });
    if (t >= line(92).s) {
      c.save(); c.fillStyle = 'rgb(255,170,110)'; c.beginPath(); c.arc(nx, cy + 6, 12, 0, 7); c.fill(); c.restore();
      L.text(T('앞의 별'), nx, cy + 56, { size: 28, color: 'rgb(255,170,110)' });
      if (t >= line(93).s) { c.save(); c.fillStyle = CYAN; c.beginPath(); c.arc(nx + 70, cy + 6, 5, 0, 7); c.fill(); c.restore(); L.text(T('행성'), nx + 70, cy - 26, { size: 24, color: CYAN }); }
    }
    // the light curve
    const gx = W * 0.56, gy = H * 0.6, gw = W * 0.38, gh = 300;
    c.save(); c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(gx, gy - gh); c.lineTo(gx, gy); c.lineTo(gx + gw, gy); c.stroke(); c.restore();
    L.text(T('밝기'), gx - 14, gy - gh + 10, { size: 24, align: 'right' });
    L.text(T('시간 →'), gx + gw, gy + 30, { size: 24, align: 'right' });
    if (t >= line(92).s) {
      const planet = t >= line(93).s;
      c.save(); c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath();
      const steps = Math.floor(200 * pass);
      for (let i = 0; i <= steps; i++) {
        const f = i / 200, d = (f - 0.5) * 520;
        let b = 4 / (1 + (d / 50) ** 2);
        if (planet) b += 1.3 * Math.exp(-(((f - 0.635) / 0.012) ** 2));
        c[i ? 'lineTo' : 'moveTo'](gx + gw * f, gy - 30 - b * 52);
      }
      c.stroke(); c.restore();
      if (planet && pass > 0.66) L.ring(gx + gw * 0.635, gy - 30 - (4 / (1 + ((0.135 * 520) / 50) ** 2) + 1.3) * 52, 30, T('행성이 만든 봉우리'), { k: (pass - 0.66) * 6, side: 'up', len: 50, color: CYAN });
    }
    if (after(92) > 0 && t < line(93).s) L.text(T('앞 별의 중력이 렌즈처럼 빛을 모은다'), W / 2, H * 0.72, { size: 40, weight: 600, alpha: after(92) });
    L.text(T('그림'), W - 40, H - 196, { size: 20, weight: 500, align: 'right', alpha: 0.7 });
  } },
  // 96-101: 7. the Orion Nebula, and where it is in Orion.
  { at: 96, draw({ t, line, after }) {
    if (compare(t, line(99).e + 0.4, line(100).s - 0.3, T('같은 오리온성운'), [
      ['hubble-orion', T('허블 2006'), T('105바퀴 돌며 520장'), '#fff', 'NASA, ESA, M. Robberto (Space Telescope Science Institute/ESA) and the Hubble Space Telescope Orion Treasury Project Team · CC BY 4.0'],
      ['orion', T('로먼 2026'), T('시야 8개 · 10시간'), CYAN, ROMAN]])) return;
    const im = IMG.orion;
    if (t >= line(97).s && t < line(98).s) {
      // Orion in the winter sky: the belt, the sword, and the nebula in the sword.
      L.sky(1);
      const c = X(), ox = W * 0.5, oy = H * 0.45, s = 2.2;
      const S = { betel: [-110, -170], bell: [95, -150], rigel: [105, 190], saiph: [-90, 180], alnitak: [-40, 0], alnilam: [0, -8], mintaka: [40, -16], sword1: [8, 60], sword2: [10, 85], sword3: [12, 108] };
      const at = (k) => [ox + S[k][0] * s, oy + S[k][1] * s];
      const u = after(97, 1);
      c.save(); c.globalAlpha = u * 0.5; c.strokeStyle = 'rgba(160,190,255,0.8)'; c.lineWidth = 2;
      for (const [a, b] of [['betel', 'alnitak'], ['bell', 'mintaka'], ['alnitak', 'saiph'], ['mintaka', 'rigel'], ['alnitak', 'alnilam'], ['alnilam', 'mintaka'], ['betel', 'bell']]) { c.beginPath(); c.moveTo(...at(a)); c.lineTo(...at(b)); c.stroke(); }
      c.restore();
      for (const [k, r, col] of [['betel', 9, 'rgb(255,170,110)'], ['bell', 7, '#dfe8ff'], ['rigel', 9, '#cfe0ff'], ['saiph', 6, '#dfe8ff'], ['alnitak', 6, '#fff'], ['alnilam', 6, '#fff'], ['mintaka', 6, '#fff'], ['sword1', 3, '#fff'], ['sword2', 5, 'rgb(255,190,220)'], ['sword3', 3, '#fff']]) {
        const [x, y] = at(k); c.save(); c.globalAlpha = u; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 10; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
      }
      L.text(T('오리온자리'), ox - 330, oy - 380, { size: 44, color: GOLD, alpha: u });
      L.text(T('삼태성 (허리띠)'), at('mintaka')[0] + 40, at('mintaka')[1] - 30, { size: 28, align: 'left', alpha: u });
      const [nx, ny] = at('sword2');
      L.ring(nx, ny, 34, T('오리온성운'), { note: T('칼 부분 · 약 1,500광년'), k: (t - line(97).s - 1.5) / 1.5, side: 'right', len: 200 });
      L.text(T('겨울 밤하늘 (그림)'), W - 40, H - 196, { size: 20, weight: 500, align: 'right', alpha: 0.7 });
      return;
    }
    const f = { cx: 0.5, cy: 0.5, vw: 1.85 }, mid = { cx: 0.52, cy: 0.5, vw: 0.55 }, deep = { cx: P.trapezium[0], cy: P.trapezium[1], vw: 0.14 };
    let v = f;
    if (t >= line(98).s && t < line(100).s) v = mix(f, { cx: 0.5, cy: 0.5, vw: 1.3 }, ease((t - line(98).s) / 6));
    if (t >= line(100).s) v = mix({ cx: 0.5, cy: 0.5, vw: 1.3 }, deep, ease((t - line(100).s) / 4));
    const m = L.view(im, v);
    L.tag(T('⑦ 오리온성운'), 1);
    if (t >= line(98).s && t < line(99).s) {
      figure(T('보름달 네 개보다 넓다'), T('하늘에서 차지하는 넓이'), W / 2, H * 0.12, after(98));
    }
    if (t >= line(99).s && t < line(100).s) figure(T('시야 8개 · 10시간'), '', W / 2, H * 0.12, after(99));
    if (t >= line(100).s) {
      const [x, y] = m(P.trapezium[0], P.trapezium[1]);
      if (t < line(101).s) L.ring(x, y, 90, T('트라페지움 부근'), { note: T('갓 태어난 별 무리'), k: (t - line(100).s - 3.5) / 1.5, side: 'right', len: 160 });
      if (after(101) > 0) figure(T('46억 년 전 우리 태양계도'), T('이런 곳에서 태어났을 것'), W / 2, H * 0.12, after(101));
    }
    L.credit(T('사진: NASA (로먼)'));
  } },
  // 102-105: what comes next.
  { at: 102, draw({ t, dur, line, after }) {
    const u = t / dur;
    L.view(IMG.carina, { cx: lerp(0.3, 0.7, u), cy: 0.5, vw: lerp(0.7, 1, u), dim: 0.35 });
    if (t < line(103).s) L.text(T('로먼의 진짜 일은 이제부터'), W / 2, H * 0.4, { size: 66, color: GOLD, alpha: clamp(t / 0.6) });
    else if (t < line(104).s) [T('우주는 어떻게 커져 왔나'), T('행성은 얼마나 흔한가')].forEach((s, i) => L.text(s, W / 2, H * (0.32 + i * 0.12), { size: 56, alpha: after(103, 0.8 + i * 0.8) }));
    else if (t < line(105).s) {
      figure(T('자료는 처리되는 대로 공개'), T('누구든 들여다볼 수 있다'), W / 2, H * 0.3, after(104));
      photosAt(H * 0.56, after(104, 1.2));
    }
    else {
      L.fit(IMG.hubble, { box: [W * 0.12, H * 0.26, W * 0.32, H * 0.34], cover: false, alpha: after(105) });
      L.text('→', W * 0.5, H * 0.43, { size: 90, alpha: after(105, 1.2) });
      L.fit(IMG.romanBuilt, { box: [W * 0.56, H * 0.2, W * 0.32, H * 0.46], cover: false, alpha: after(105, 1.6) });
    }
  } },
  // 106: thanks, subscribe, the bell.
  { at: 106, draw({ t, dur }) {
    L.view(IMG.orion, { cx: 0.52, cy: 0.5, vw: 0.9, dim: 0.65 });
    L.text(T('끝까지 봐 주셔서 고맙습니다'), W / 2, H * 0.28, { size: 56, alpha: clamp(t / 0.6) });
    subscribe(t / dur, true);
    photosAt(H * 0.66, clamp((t - 1) / 0.6));
  } },
];
