// The long video 「「딥 임팩트」는 정말 가능할까」 (assets/codex/heraLong/final-ko.md, 36 lines), drawn by
// build/promo/long/render.cjs: window.SCENES, each from a read line (at) until the next scene's line.
// The user, 2026-12-16: "우리 쇼츠 주시청자가 4050이야. 딥 임팩트 다 알거임.. 10분 영상 만들 수 있을 것 같은데?
// 영화 줄거리 -> 프로젝트 목적 -> 4년 전에 뭐 했는지 -> 결과". No film stills, posters or music: the
// film part is told over real comet photos. Real pictures (sources in assets/promo/long/heraLong/img/SOURCES.md
// and THIRD-PARTY.md): NASA/JHUAPL DART, ASI LICIACube, Hubble, SOAR, ESA Hera. Drawings: the push that
// grows over the years, the pair of asteroids and the dip in their light, the recoil, Apophis' path.
const { W, H, clamp, ease, lerp, IMG, GOLD, CYAN } = L;
const X = () => L.ctx;
// On-screen words in other languages: build/promo/long/heraLong-i18n.json (Korean → en, ja, zh).
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const has = (n) => !!IMG[n];
// Draws picture n covering the frame (slow zoom over k), or the starry sky when it is missing.
const cover = (n, o = {}) => (has(n) ? L.fit(IMG[n], { k: 0, zoom: 0.08, ...o }) : L.sky(1));
const inout = (t, dur, a = 0.6, b = 0.6) => clamp(Math.min(t / a, (dur - t) / b));

// Places in the pictures (fractions of width, height).
const P = {
  shadowDidy: [0.4875, 0.483], shadowDimo: [0.567, 0.3025], shadow: [0.566, 0.474],
  fullDimo: [0.2546, 0.1875], fullDidy: [0.49, 0.469],
  wholeDimo: [0.406, 0.517],
};
const mix = (a, b, t) => ({ cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), vw: Math.exp(lerp(Math.log(a.vw), Math.log(b.vw), t)) });

// A heading in the middle of the frame (section openings).
function heading(big, small, a) {
  if (a <= 0) return;
  const c = X(); c.save(); c.fillStyle = `rgba(0,0,0,${0.5 * a})`; c.fillRect(0, H * 0.36, W, H * 0.24); c.restore();
  L.text(big, W / 2, H * 0.455, { size: 78, alpha: a, color: GOLD });
  if (small) L.text(small, W / 2, H * 0.545, { size: 36, weight: 600, alpha: a });
}
// A big figure with small words under it.
function figure(big, small, x, y, a = 1, color = GOLD, size = 72) {
  if (a <= 0) return;
  L.text(big, x, y, { size, color, alpha: a });
  if (small) L.text(small, x, y + size * 0.86, { size: 32, weight: 600, alpha: a });
}
// A dark band at the top, under on-screen words.
function topShade(a = 0.6, to = 0.4) {
  const c = X(), g = c.createLinearGradient(0, 0, 0, H * to);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H * to);
}
function arrow(x0, y0, x1, y1, color, w = 6, a = 1) {
  if (a <= 0) return;
  const c = X(), ang = Math.atan2(y1 - y0, x1 - x0), hl = w * 4;
  c.save(); c.globalAlpha = a; c.strokeStyle = color; c.fillStyle = color; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(ang) * hl * 0.6, y1 - Math.sin(ang) * hl * 0.6); c.stroke();
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - hl * Math.cos(ang - 0.45), y1 - hl * Math.sin(ang - 0.45));
  c.lineTo(x1 - hl * Math.cos(ang + 0.45), y1 - hl * Math.sin(ang + 0.45)); c.closePath(); c.fill(); c.restore();
}
function rock(x, y, r, a = 1, col = '#9a948a', seed = 1) {
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath();
  for (let i = 0; i <= 14; i++) {
    const an = (i / 14) * Math.PI * 2, rr = r * (0.85 + 0.15 * Math.sin(an * 3 + seed) * Math.cos(an * 2 + seed * 2));
    i ? c.lineTo(x + rr * Math.cos(an), y + rr * Math.sin(an)) : c.moveTo(x + rr * Math.cos(an), y + rr * Math.sin(an));
  }
  c.fill(); c.restore();
}
function earth(x, y, r, a = 1) {
  const c = X(); c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, '#7fb6ff'); g.addColorStop(1, '#1d4aa8');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
}
// A to-scale orbit map: the Sun, Earth's orbit, Earth, and DART 11 million km away
// (0.073 of the Sun-Earth distance, just outside Earth's orbit), with a magnified circle for the Moon.
function distMap(a, grow) {
  if (a <= 0) return;
  const c = X(), R = 1150, sx = 154, sy = H * 0.6, ex = sx + R, ey = sy;
  const g1 = ease(clamp(grow / 0.35)), g2 = ease(clamp((grow - 0.3) / 0.35)), g3 = ease(clamp((grow - 0.6) / 0.35));
  c.save(); c.globalAlpha = a;
  // Sun
  const sg = c.createRadialGradient(sx, sy, 4, sx, sy, 90);
  sg.addColorStop(0, 'rgba(255,230,150,1)'); sg.addColorStop(0.35, 'rgba(255,190,80,0.9)'); sg.addColorStop(1, 'rgba(255,170,60,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, 90, 0, 7); c.fill();
  // Earth's orbit
  c.strokeStyle = 'rgba(127,182,255,0.55)'; c.lineWidth = 2.5;
  c.beginPath(); c.arc(sx, sy, R, -0.27 * g1, 0.42 * g1); c.stroke();
  c.restore();
  L.text(T('태양'), sx, sy + 120, { size: 30, weight: 600, alpha: a, color: '#ffd58a' });
  L.text(T('지구 공전 궤도 (태양에서 1억 5천만 km)'), sx + R * 0.58, sy - R * 0.2, { size: 26, weight: 600, alpha: a * g1, color: 'rgba(170,205,255,0.9)' });
  earth(ex, ey, 14, a);
  L.text(T('지구'), ex - 4, ey + 46, { size: 30, weight: 600, alpha: a });
  // DART, 11 million km from Earth, slightly outside Earth's orbit
  const ph = 0.056, dr = R * 1.045, dx = sx + dr * Math.cos(ph), dy = sy - dr * Math.sin(ph);
  if (g2 > 0) {
    c.save(); c.globalAlpha = a * g2; c.strokeStyle = GOLD; c.lineWidth = 2; c.setLineDash([5, 7]);
    c.beginPath(); c.arc(ex, ey, Math.hypot(dx - ex, dy - ey), 0, 7); c.stroke(); c.setLineDash([]); c.restore();
    rock(dx, dy, 9, a * g2, '#d8d0c0', 3);
    L.text(T('DART (지구에서 1,100만 km)'), dx - 60, dy - 44, { size: 30, weight: 600, alpha: a * g2, color: GOLD });
  }
  // Magnified circle: Earth and the Moon
  if (g3 > 0) {
    const ix = 1690, iy = H * 0.62, ir = 120;
    c.save(); c.globalAlpha = a * g3;
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(ex + 16, ey); c.lineTo(ix - ir, iy); c.stroke();
    c.fillStyle = 'rgba(0,0,0,0.75)'; c.beginPath(); c.arc(ix, iy, ir, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.setLineDash([4, 6]);
    c.beginPath(); c.arc(ix, iy, ir * 0.72, 0, 7); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#d8d4cc'; c.beginPath(); c.arc(ix + ir * 0.72 * Math.cos(-0.8), iy + ir * 0.72 * Math.sin(-0.8), 8, 0, 7); c.fill();
    c.restore();
    earth(ix, iy, 16, a * g3);
    L.text(T('지구 곁을 크게 본 것'), ix, iy - ir - 26, { size: 26, weight: 600, alpha: a * g3 });
    L.text(T('달 (38만 km)'), ix, iy + ir + 34, { size: 28, weight: 600, alpha: a * g3, color: '#d8d4cc' });
    L.text(T('DART는 달보다 약 29배 멀리'), W / 2 + 120, H * 0.76, { size: 36, alpha: a * g3, color: '#fff' });
  }
}
// The photo sequences (DART's approach, Hera's turn around the pair): frame i of n, held for each.
function seq(prefix, u, box = [0, 0, W, H], o = {}) {
  const names = Object.keys(IMG).filter((n) => n.startsWith(prefix)).sort();
  if (!names.length) { L.sky(1); return; }
  const i = Math.min(names.length - 1, Math.floor(clamp(u) * names.length));
  L.fit(IMG[names[i]], { box, cover: false, ...o });
}
// The credit of the Liv Tyler photo (Wikimedia Commons; filled in from img/SOURCES.md).
const LIV = T('사진: lichtmaedel2 (CC BY-SA 3.0)');
// A film poster, small, beside the real pictures (the user, 2026-12-16: "포스터는?"; posters only, never film clips).
function poster(n, x, y, h, a) {
  if (!has(n) || a <= 0) return;
  const im = IMG[n], w = h * im.naturalWidth / im.naturalHeight, c = X();
  c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 30; c.fillStyle = '#000'; c.fillRect(x, y, w, h); c.restore();
  L.fit(im, { box: [x, y, w, h], cover: true, alpha: a });
  c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.strokeRect(x, y, w, h); c.restore();
}
const black = () => { const c = X(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); };

// The title card on the first second, which is also the thumbnail.
function thumbCard(a) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a;
  const g = c.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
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
  say([[T('영화 「딥 임팩트」처럼'), '#fff']], 170, 110);
  say([[T('소행성을 '), '#fff'], [T('진짜로'), '#ffd400'], [T(' 들이받았다'), '#ff3b3b']], 370, 150);
  c.lineWidth = 18; c.strokeStyle = '#ff7a1a'; c.strokeRect(9, 9, W - 18, H - 18);
  c.restore();
}

window.SCENES = [
  // 1: the title over Hera's picture of the pair, then a real comet: the film, told in words only.
  { at: 1, draw({ t, dur }) {
    const sw = 2.2; // the thumbnail picture first
    if (t < sw + 0.8 && has('dartWhole')) {
      black();
      L.view(IMG.dartWhole, { cx: 0.5, cy: 0.36, vw: 0.9 - 0.04 * t / sw, alpha: clamp((sw + 0.8 - t) / 0.8) });
    }
    if (t > sw) {
      const a = clamp((t - sw) / 0.8);
      const c = X(); c.save(); c.globalAlpha = a; if (has('cometAlt')) L.view(IMG.cometAlt, { cx: 0.5, cy: 0.68, vw: 0.62 - 0.08 * (t - sw) / (dur - sw) }); c.restore();
      L.tag(T('1998년 · 영화 「딥 임팩트」'), a);
      L.credit(T('사진: NASA/Bill Ingalls (니오와이즈 혜성, 2020)'), a);
      poster('posterDeepImpact', W * 0.72, H * 0.12, H * 0.6, a);
    } else L.credit(T('사진: NASA/Johns Hopkins APL (DART, 충돌 직전)'));
    thumbCard(clamp((sw - t) / 0.5));
  } },
  // 2-4: the plot, still over real comets; the last line over Shoemaker-Levy 9's scars on Jupiter.
  { at: 2, draw({ t, dur, line, after }) {
    cover('comet', { k: t / dur, zoom: 0.1, ax: 0.5, ay: 0.32 });
    topShade();
    L.text(T('고등학생이 찾은 혜성'), W / 2, H * 0.12, { size: 54, color: GOLD, alpha: inout(t, line(3).s + 0.3) });
    if (after(3) > 0 && t < line(4).s) L.text(T('우주선 「메시아」 · 핵폭탄'), W / 2, H * 0.12, { size: 54, color: GOLD, alpha: after(3) });
    if (after(4) > 0) {
      const c = X(); c.save(); c.globalAlpha = after(4); cover('sl9', { k: (t - line(4).s) / (dur - line(4).s), zoom: 0.08 }); c.restore();
      topShade(0.7);
      L.text(T('실제로 일어난 충돌: 1994년, 목성'), W / 2, H * 0.12, { size: 50, color: GOLD, alpha: after(4) });
      L.text(T('혜성 조각들이 남긴 지구만 한 자국'), W / 2, H * 0.2, { size: 34, weight: 600, alpha: after(4, 1.4) });
      L.credit(T('사진: NASA 허블 (슈메이커-레비 9 혜성)'), after(4));
    } else L.credit(T('사진: Philipp Salzgeber (헤일-밥 혜성, 1997, CC BY-SA 2.0 AT)'));
  } },
  // 5-7: the same question twice, then "24 years later".
  { at: 5, draw({ t, line, after }) {
    L.sky(1, t * 3);
    const pa = clamp(t / 0.6) * clamp((line(6).s - t) / 0.5);
    poster('posterDeepImpact', W * 0.2, H * 0.1, H * 0.58, pa);
    poster('posterArmageddon', W * 0.6, H * 0.1, H * 0.58, pa);
    if (t >= line(6).s - 0.5) L.text(T('1998년 「딥 임팩트」 · 「아마겟돈」'), W / 2, H * 0.26, { size: 46, weight: 600, alpha: clamp(t / 0.6) });
    // the joke at the end of line 5 (the user, 2026-12-16: "리브 타일러 예뻤다는 농담도 넣어 / 당시 예뻤던 사진도 한 장 추가"):
    // a free photo of her (Wikimedia Commons, not a film still), over the last third of line 5.
    const liv = has('livTyler') ? clamp((t - (line(5).s + (line(5).e - line(5).s) * 0.62)) / 0.6) * clamp((line(6).s - t) / 0.5) : 0;
    if (liv > 0) {
      const bh = H * 0.66, bw = bh * IMG.livTyler.naturalWidth / IMG.livTyler.naturalHeight, bx = W / 2 - bw / 2, by = H * 0.08;
      L.fit(IMG.livTyler, { box: [bx, by, bw, bh], cover: true, alpha: liv });
      const c = X(); c.save(); c.globalAlpha = liv; c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(bx, by, bw, bh); c.restore();
      L.text(T('리브 타일러 · 2003년'), W / 2, by + bh + 40, { size: 34, alpha: liv, back: true });
      L.credit(LIV, liv);
      return;
    }
    L.text(T('정말 막을 수 있을까?'), W / 2, H * 0.42, { size: 96, color: GOLD, alpha: after(6) });
    if (after(7) > 0) heading(T('24년 뒤, 2022년'), T('처음으로 실제 실험'), after(7));
  } },
  // 8: the dinosaurs' asteroid (a NASA painting).
  { at: 8, draw({ t, dur }) {
    cover('chicxulub', { k: t / dur, zoom: 0.1 });
    topShade();
    figure(T('지름 약 10km'), T('6600만 년 전, 공룡을 없앤 소행성'), W / 2, H * 0.1, clamp(t / 0.6));
    L.credit(T('그림: NASA (Don Davis)'));
  } },
  // 9-10: push it early instead of breaking it: a tiny turn grows over the years.
  { at: 9, draw({ t, line, k, after }) {
    L.sky(1);
    const c = X(), ex = W * 0.86, ey = H * 0.42;
    earth(ex, ey, 70);
    L.text(T('지구'), ex, ey + 110, { size: 34 });
    const sx = W * 0.08, sy = H * 0.42;
    // the old path: straight into Earth
    c.save(); c.strokeStyle = 'rgba(255,90,70,0.8)'; c.setLineDash([14, 12]); c.lineWidth = 4;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex - 75, ey); c.stroke(); c.restore();
    if (t < line(10).s) {
      // breaking it: pieces scatter everywhere
      const u = clamp((t - 1.5) / 3);
      rock(sx + (ex - sx) * 0.45, sy, 34, u < 0.05 ? 1 : 0);
      if (u >= 0.05) for (let i = 0; i < 9; i++) {
        const an = (i / 9) * Math.PI * 2 + 0.3, d = 30 + 260 * u;
        rock(sx + (ex - sx) * 0.45 + (d + i * 8) * Math.cos(an) * 0.9 + 120 * u, sy + d * Math.sin(an), 10 + (i % 3) * 4, 1, '#9a948a', i);
      }
      L.text(T('부수면? 조각이 어디로 갈지 모른다'), W / 2, H * 0.12, { size: 50, alpha: clamp((t - 1.5) / 0.6) });
      L.text(T('밀어서 길을 바꾸자'), W / 2, H * 0.7, { size: 60, color: GOLD, alpha: clamp((t - 0.2) / 0.6) });
      return;
    }
    // pushing it: a small turn that widens with the years
    const u = ease(clamp((t - line(10).s - 1) / 5));
    const bend = (x) => -Math.pow(clamp((x - sx) / (ex - sx)), 1.8) * 260;
    c.save(); c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath();
    for (let i = 0; i <= 60; i++) { const x = sx + (ex - sx + 60) * (i / 60) * u; i ? c.lineTo(x, sy + bend(x)) : c.moveTo(x, sy); }
    c.stroke(); c.restore();
    const ax = sx + (ex - sx + 60) * u;
    rock(ax, sy + bend(ax), 26);
    arrow(sx - 20, sy + 70, sx + 20, sy + 10, CYAN, 6, clamp((t - line(10).s) / 0.6));
    L.text(T('몇 년 앞서 아주 조금'), sx + 30, sy + 120, { size: 32, align: 'left', color: CYAN, alpha: clamp((t - line(10).s) / 0.6) });
    L.text(T('작은 차이가 해마다 쌓인다'), W / 2, H * 0.12, { size: 54, color: GOLD, alpha: clamp((t - line(10).s - 2) / 0.6) });
  } },
  // 11: DART, the spacecraft.
  { at: 11, draw({ t, dur }) {
    cover('dartCraft', { k: t / dur, zoom: 0.06 });
    topShade(0.7);
    figure('DART', T('쌍소행성 궤도 변경 실험'), W / 2, H * 0.1, clamp(t / 0.6), GOLD, 84);
    L.credit(T('그림: NASA/Johns Hopkins APL'));
  } },
  // 12: the pair: Hera's own picture of Didymos and Dimorphos, ringed.
  { at: 12, draw({ t, dur }) {
    if (!has('heraFull')) { L.sky(1); return; }
    const m = L.view(IMG.heraFull, { cx: 0.38, cy: 0.37, vw: 1.05 - 0.05 * t / dur });
    const [x1, y1, s1] = m(...P.fullDidy), [x2, y2] = m(...P.fullDimo);
    L.ring(x1, y1, s1 * 0.13, T('디디모스'), { note: '730m', k: clamp((t - 0.8) / 1), side: 'right', len: 90 });
    L.ring(x2, y2, s1 * 0.045, T('디모르포스'), { note: T('151m · 과녁'), k: clamp((t - 2.5) / 1), side: 'right', color: GOLD, len: 160 });
    L.text(T('둘 다 지구에 위험 없음'), W * 0.05, H * 0.74, { size: 38, align: 'left', alpha: clamp((t - 5) / 0.6) });
    L.credit(T('사진: ESA (헤라, 2026)'));
  } },
  // 13-14: why a pair: the dip in their light each time one passes the other, and the 73 seconds.
  { at: 13, draw({ t, line, after }) {
    L.sky(1);
    const c = X(), cx = W * 0.27, cy = H * 0.4, R = 170, an = t * 0.9;
    c.save(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.setLineDash([8, 10]); c.lineWidth = 2;
    c.beginPath(); c.ellipse(cx, cy, R, R * 0.32, 0, 0, 7); c.stroke(); c.restore();
    const mx = cx + R * Math.cos(an), my = cy + R * 0.32 * Math.sin(an), front = Math.sin(an) > 0;
    if (!front) rock(mx, my, 16, 1, '#c9c2b5', 3);
    rock(cx, cy, 64, 1, '#a59e92', 1);
    if (front) rock(mx, my, 16, 1, '#c9c2b5', 3);
    L.text(T('약 12시간에 한 바퀴'), cx, cy + 150, { size: 34, weight: 600 });
    // the light curve: dips when one hides the other
    const gx = W * 0.52, gw = W * 0.42, gy = H * 0.42, a = after(13, 1.2);
    if (a > 0) {
      c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(gx, gy + 120); c.lineTo(gx + gw, gy + 120); c.stroke();
      c.strokeStyle = CYAN; c.lineWidth = 4; c.beginPath();
      for (let i = 0; i <= 200; i++) {
        const x = gx + gw * i / 200, ph = (i / 200) * 4 * Math.PI + 0.5;
        const dip = Math.exp(-Math.pow((((ph / Math.PI) % 1) - 0.5) * 9, 2));
        i ? c.lineTo(x, gy - dip * 60) : c.moveTo(x, gy - dip * 60);
      }
      c.stroke(); c.restore();
      L.text(T('서로 가릴 때마다 살짝 어두워짐'), gx + gw / 2, gy - 130, { size: 32, weight: 600, alpha: a });
      L.text(T('지구의 망원경으로 잰다'), gx + gw / 2, gy + 170, { size: 32, weight: 600, color: CYAN, alpha: a });
    }
    if (after(14) > 0) {
      c.save(); c.fillStyle = `rgba(0,0,0,${0.88 * after(14)})`; c.fillRect(0, 0, W, H); c.restore();
      figure(T('73초'), T('한 바퀴가 73초만 짧아져도 성공'), W / 2, H * 0.36, after(14), GOLD, 150);
    }
  } },
  // 15-16: the launch, then the vending machine.
  { at: 15, draw({ t, dur, line, after }) {
    const sw = line(15).s + (line(15).e - line(15).s) * 0.45;
    if (t < sw) {
      cover('dartLaunch', { k: t / sw, zoom: 0.08, ay: 0.4 });
      topShade();
      L.text(T('2021년 11월 · 미국 캘리포니아'), W / 2, H * 0.1, { size: 52, color: GOLD, alpha: clamp(t / 0.6) });
      L.credit(T('사진: NASA/Bill Ingalls'));
      return;
    }
    cover('dartCraft', { k: (t - sw) / (dur - sw), zoom: 0.05 });
    topShade(0.7);
    L.text(T('몸통은 자판기만 한 크기'), W / 2, H * 0.1, { size: 54, color: GOLD, alpha: clamp((t - sw) / 0.6) });
    if (after(16) > 0) L.text(T('(음료수는 안 나옴)'), W / 2, H * 0.19, { size: 38, weight: 600, alpha: after(16) });
    L.credit(T('그림: NASA/Johns Hopkins APL'));
  } },
  // 17-18: the day and the distance; nobody steers in the last hours.
  { at: 17, draw({ t, line, after }) {
    L.sky(1, t * 2);
    figure(T('2022년 9월 27일 08:14'), T('한국 시각'), W / 2, H * 0.12, clamp(t / 0.6), GOLD, 64);
    const d = after(17, 1.5) * clamp((t - 2.5) / 0.6);
    L.text(T('지구에서 약 1,100만 km'), W / 2, H * 0.27, { size: 46, alpha: d * (1 - after(18)) });
    distMap(d, clamp((t - 3.0) / 4.5));
    if (after(18) > 0) L.text(T('신호가 오가는 데 1분 넘게 · 마지막 몇 시간은 DART 혼자 과녁을 찾음'), W / 2, H * 0.27, { size: 40, alpha: after(18), color: CYAN });
  } },
  // 19: the approach, one real frame after another.
  { at: 19, draw({ t, dur }) {
    black();
    seq('dartApproach', t / dur, [0, 0, W, H]);
    L.tag(T('DART의 카메라 · 1초에 한 장'), clamp(t / 0.6));
    L.text(T('디모르포스 · 폭 151m'), W / 2, H * 0.1, { size: 46, color: GOLD, alpha: clamp((t / dur - 0.25) / 0.08) });
    L.text(T('축구장 길이의 약 1.4배'), W / 2, H * 0.17, { size: 32, weight: 600, alpha: clamp((t / dur - 0.25) / 0.08) });
    L.credit(T('사진: NASA/Johns Hopkins APL'));
  } },
  // 20: the last full image, then the line goes dead.
  { at: 20, draw({ t, line }) {
    black();
    const cut = line(20).s + (line(20).e - line(20).s) * 0.3;
    if (t < cut + 0.1) {
      if (has('dartLast')) L.fit(IMG.dartLast, { box: [0, 0, W, H], cover: true, k: t / cut, zoom: 0.25, ay: 0.5 });
      L.tag(T('충돌 2초 전 · 마지막 온전한 사진'), clamp(t / 0.5));
      L.credit(T('사진: NASA/Johns Hopkins APL'));
      return;
    }
    // the dead screen: a few rows of noise for a moment, then black, then the speed
    const n = clamp((t - cut) / 0.6);
    if (n < 1) { const c = X(); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.3 * (1 - n) * Math.random()})`; c.fillRect(0, Math.random() * H, W, 3 + Math.random() * 8); } }
    figure(T('시속 2만 2천 km'), T('총알보다 몇 배 빠른 충돌'), W / 2, H * 0.36, clamp((t - cut - 1) / 0.6), GOLD, 90);
  } },
  // 21: LICIACube's view of the plume.
  { at: 21, draw({ t, dur }) {
    black();
    if (has('licia')) L.fit(IMG.licia, { box: [0, 0, W, H], cover: false, k: t / dur, zoom: 0.1 });
    else L.sky(1);
    L.tag(T('리시아큐브 (이탈리아) · 충돌 약 3분 뒤'), clamp(t / 0.6));
    L.credit(T('사진: ASI/NASA'));
  } },
  // 22: the dust tail from Earth (SOAR), then Hubble's split tail.
  { at: 22, draw({ t, dur }) {
    const sw = dur * 0.5;
    if (t < sw) {
      black(); cover('soarTail', { cover: false, k: t / sw, zoom: 0.06 });
      L.tag(T('충돌 이틀 뒤 · 1만 km 넘는 꼬리'), clamp(t / 0.6));
      L.credit(T('사진: CTIO/NOIRLab/SOAR/NSF/AURA'));
    } else {
      black(); cover('hubbleTail', { cover: false, k: (t - sw) / (dur - sw), zoom: 0.06 });
      L.tag(T('허블 · 두 갈래로 갈라진 꼬리'), clamp((t - sw) / 0.6));
      L.credit(T('사진: NASA, ESA, Jian-Yang Li (PSI), Joseph DePasquale (STScI)'));
    }
  } },
  // 23: the result: 73 seconds wanted, 33 minutes got.
  { at: 23, draw({ t, line }) {
    L.sky(1);
    heading(T('결과'), '', clamp(t / 0.5) * clamp((1.6 - t) / 0.4));
    if (t < 1.4) return;
    const c = X(), x0 = W * 0.18, wMax = W * 0.64, y1 = H * 0.36, y2 = H * 0.56, a = clamp((t - 1.4) / 0.6);
    const goal = wMax * 73 / (33 * 60), got = wMax * ease(clamp((t - 2.5) / 2.5));
    c.save(); c.globalAlpha = a;
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(x0, y1 - 30, Math.max(6, goal), 60);
    c.fillStyle = GOLD; c.fillRect(x0, y2 - 30, got, 60); c.restore();
    L.text(T('성공 기준'), x0 - 30, y1, { size: 36, align: 'right', alpha: a });
    L.text(T('73초'), x0 + goal + 24, y1, { size: 44, align: 'left', alpha: a });
    L.text(T('실제'), x0 - 30, y2, { size: 36, align: 'right', alpha: a, color: GOLD });
    const lbl = t > line(23).s + (line(23).e - line(23).s) * 0.7 ? T('33분') : T('30분 넘게');
    L.text(lbl, x0 + got + 24, y2, { size: 56, align: 'left', alpha: clamp((t - 4.5) / 0.6), color: GOLD });
    L.text(T('11시간 55분 → 11시간 22분'), W / 2, H * 0.75, { size: 40, weight: 600, alpha: clamp((t - 6) / 0.6) });
  } },
  // 24: why so much: the recoil from the blasted rock.
  { at: 24, draw({ t, dur }) {
    L.sky(1);
    const c = X(), cx = W * 0.55, cy = H * 0.42, u = clamp(t / dur);
    rock(cx, cy, 120, 1, '#a59e92', 2);
    arrow(cx - 420, cy, cx - 135, cy, CYAN, 10, clamp(t / 0.6));
    L.text(T('우주선이 민 힘'), cx - 420, cy - 60, { size: 34, align: 'left', color: CYAN, alpha: clamp(t / 0.6) });
    const b = clamp((t - 2) / 1.5);
    for (let i = 0; i < 16; i++) {
      const an = Math.PI + (i / 15 - 0.5) * 1.4, d = 140 + 300 * b * (0.6 + 0.4 * ((i * 7) % 5) / 5);
      const x = cx - 100 + d * Math.cos(an), y = cy + d * Math.sin(an) * 0.9;
      c.save(); c.globalAlpha = b * 0.9; c.fillStyle = '#d8cbb3'; c.beginPath(); c.arc(x, y, 6 + (i % 4) * 3, 0, 7); c.fill(); c.restore();
    }
    L.text(T('뒤로 뿜어진 흙과 돌'), cx - 330, cy + 230, { size: 34, weight: 600, alpha: b });
    const r = clamp((t - 4) / 1);
    arrow(cx + 130, cy, cx + 130 + 360 * ease(r), cy, GOLD, 16, r);
    figure(T('3배 넘게'), T('반동까지 더해 밀린 힘'), W * 0.82, H * 0.2, clamp((t - 5) / 0.6), GOLD, 72);
  } },
  // 25: Hera: the launch, then Mars on the way.
  { at: 25, draw({ t, dur, line }) {
    const sw = line(25).s + (line(25).e - line(25).s) * 0.45;
    if (t < sw) {
      cover('heraCraftAlt', { k: t / sw, zoom: 0.06 });
      topShade(0.7);
      figure(T('헤라'), T('유럽우주국(ESA)의 탐사선'), W / 2, H * 0.1, clamp(t / 0.6), GOLD, 80);
      L.credit(T('그림: ESA (CC BY-SA 3.0 IGO)'));
      return;
    }
    cover('heraMars', { k: (t - sw) / (dur - sw), zoom: 0.06, ay: 0.3 });
    topShade();
    L.text(T('2024년 10월 발사 · 2025년 3월 화성 곁을 지남'), W / 2, H * 0.1, { size: 50, color: GOLD, alpha: clamp((t - sw) / 0.6) });
    L.text(T('화성과 위성 데이모스'), W / 2, H * 0.18, { size: 34, weight: 600, alpha: clamp((t - sw - 0.6) / 0.6) });
    L.credit(T('사진: ESA, 색 처리 Andrea Luck (CC BY 2.0)'));
  } },
  // 26: four years later: Hera's picture, closing in on Dimorphos.
  { at: 26, draw({ t, dur }) {
    if (!has('heraFull')) { L.sky(1); return; }
    const u = ease(clamp((t - 1) / (dur - 1.5)));
    L.view(IMG.heraFull, mix({ cx: 0.38, cy: 0.37, vw: 1.05 }, { cx: P.fullDimo[0], cy: P.fullDimo[1], vw: 0.2 }, u));
    L.tag(T('2026년 11월 · 충돌 4년 뒤 · 헤라'), clamp(t / 0.6));
    L.credit(T('사진: ESA (헤라, 2026)'));
  } },
  // 27: before and after, side by side: DART's Dimorphos and Hera's, the flattened face marked.
  { at: 27, draw({ t }) {
    L.sky(0.8);
    const bw = W * 0.4, bh = H * 0.62, y0 = H * 0.12;
    const panels = [['dartWhole', T('2022년 충돌 전 · DART'), [1005 / 2400, 858 / 1714, 0.8]], ['heraDimo', T('2026년 · 헤라'), [0.5, 0.52, 0.62]]];
    panels.forEach(([n, name, [cx, cy, vw]], i) => {
      const x = W * 0.07 + i * (bw + W * 0.06), a = clamp((t - i * 1.2) / 0.6);
      if (!has(n) || a <= 0) return;
      const c = X(); c.save(); c.globalAlpha = a; c.fillStyle = '#000'; c.fillRect(x, y0, bw, bh); c.restore();
      const m = L.view(IMG[n], { cx, cy, vw, box: [x, y0, bw, bh], alpha: a });
      L.text(name, x + bw / 2, y0 + bh + 44, { size: 38, alpha: a, color: i ? GOLD : '#fff' });
      if (i === 1) {
        const pts = [[152 / 560, 250 / 480], [176 / 560, 174 / 480], [245 / 560, 156 / 480]].map(([fx, fy]) => m(fx, fy));
        const la = clamp((t - 3) / 0.8);
        c.save(); c.globalAlpha = la; c.strokeStyle = GOLD; c.lineWidth = 6; c.setLineDash([16, 10]);
        c.beginPath(); pts.forEach(([px, py], j) => (j ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke(); c.restore();
        L.text(T('납작해진 면'), pts[0][0] - 20, pts[0][1] + 10, { size: 36, align: 'right', color: GOLD, alpha: la, back: true });
      }
    });
    L.text(T('경기장만 한 구덩이가 폭 전체에'), W / 2, H * 0.06, { size: 44, alpha: clamp((t - 4) / 0.6) });
    L.credit(T('사진: NASA/Johns Hopkins APL · ESA'));
  } },
  // 28-29: still tumbling: Hera's turn around the pair, then the boulders; the joke over Dimorphos.
  { at: 28, draw({ t, dur, line, after }) {
    black();
    const sw = line(28).s + (line(28).e - line(28).s) * 0.5;
    if (t < sw) {
      seq('heraOrbit', t / sw, [W * 0.15, 0, W * 0.7, H * 0.86]);
      L.tag(T('지금도 마구 뒹굴며 돈다'), clamp(t / 0.6));
      L.credit(T('사진: ESA (헤라, 2026년 11월 13일)'));
    } else if (after(29) <= 0) {
      cover('heraBoulders', { cover: false, k: (t - sw) / (line(29).s - sw), zoom: 0.06 });
      L.tag(T('둘레의 몇 m짜리 바위 수백 개 (점과 줄)'), clamp((t - sw) / 0.6));
      L.credit(T('사진: ESA (헤라)'));
    } else {
      if (has('heraDimo')) L.view(IMG.heraDimo, { cx: 0.5, cy: 0.52, vw: 0.95 - 0.15 * clamp((t - line(29).s) / 6), alpha: after(29) });
      L.credit(T('사진: ESA (헤라)'));
    }
  } },
  // 30: the shadow of Dimorphos on Didymos.
  { at: 30, draw({ t, dur }) {
    if (!has('heraShadow')) { L.sky(1); return; }
    const m = L.view(IMG.heraShadow, { cx: 0.52, cy: 0.4, vw: 0.72 - 0.06 * t / dur });
    const [x, y, s] = m(...P.shadow), [x2, y2] = m(...P.shadowDimo);
    L.ring(x, y, s * 0.03, T('디모르포스의 그림자'), { k: clamp((t - 1) / 1), side: 'right', color: CYAN, len: 160 });
    L.ring(x2, y2, s * 0.045, T('디모르포스'), { k: clamp((t - 2.2) / 1), side: 'right', color: GOLD, len: 140 });
    L.credit(T('사진: ESA (헤라, 2026)'));
  } },
  // 31: the two CubeSats in January.
  { at: 31, draw({ t, dur }) {
    cover('heraCraftAlt', { k: t / dur, zoom: 0.06 });
    topShade(0.7);
    figure(T('2027년 1월'), T('신발 상자만 한 작은 위성 둘 · 하나는 레이더로 속을 들여다봄'), W / 2, H * 0.1, clamp(t / 0.6), GOLD, 64);
    L.credit(T('그림: ESA (CC BY-SA 3.0 IGO)'));
  } },
  // 32-34: the date to remember: Apophis, 13 April 2029.
  { at: 32, draw({ t, line, after }) {
    L.sky(1, t * 2);
    if (t < line(33).s) {
      figure(T('2029년 4월 13일'), T('유럽에서는 13일의 금요일 밤'), W / 2, H * 0.36, clamp(t / 0.6), GOLD, 110);
      return;
    }
    // the drawing: Earth, the ring of TV satellites, Apophis passing inside it
    const c = X(), ex = W * 0.32, ey = H * 0.42, R = 64;
    earth(ex, ey, R);
    const geo = R * 36000 / 6371 * 0.5, apo = R * (32000 + 6371) / 6371 * 0.5;
    c.save(); c.strokeStyle = 'rgba(127,216,255,0.6)'; c.setLineDash([6, 8]); c.lineWidth = 3;
    c.beginPath(); c.arc(ex, ey, geo, 0, 7); c.stroke(); c.restore();
    L.text(T('방송 위성 (3만 6천 km)'), ex, ey - geo - 30, { size: 30, color: CYAN });
    const u = clamp((t - line(33).s - 1) / 7);
    const px = ex - 500 + 1000 * u, py = ey + apo;
    c.save(); c.strokeStyle = 'rgba(255,214,120,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(ex - 500, py); c.lineTo(px, py); c.stroke(); c.restore();
    rock(px, py, 14, 1, '#d8cbb3', 4);
    L.text(T('아포피스 (지름 300m 넘음)'), Math.min(W * 0.55, Math.max(300, px)), py + 45, { size: 32, color: GOLD });
    L.text(T('3만 2천 km'), ex + 60, ey + apo * 0.5, { size: 32, align: 'left', color: GOLD, alpha: after(33, 1.2) });
    if (has('apophis')) L.fit(IMG.apophis, { box: [W * 0.66, H * 0.1, W * 0.3, H * 0.42], cover: false, alpha: after(33, 1.2) });
    if (has('apophis')) L.text(T('레이더로 본 아포피스'), W * 0.81, H * 0.56, { size: 28, weight: 600, alpha: after(33, 1.2) });
    L.text(T('유럽 · 아프리카에서 맨눈으로'), W * 0.81, H * 0.7, { size: 34, alpha: clamp((t - line(33).s - 6) / 0.6) });
    if (after(34) > 0) {
      c.save(); c.fillStyle = `rgba(0,0,0,${0.65 * after(34)})`; c.fillRect(0, 0, W, H); c.restore();
      figure(T('13일의 금요일'), T('날짜는 소행성이 골랐다'), W / 2, H * 0.36, after(34), GOLD, 110);
    }
    if (has('apophis')) L.credit(T('레이더 사진: NASA/JPL-Caltech'));
  } },
  // 35: the first step: the pair from Hera again, pulling back.
  { at: 35, draw({ t, dur }) {
    if (has('heraFull')) L.view(IMG.heraFull, { cx: 0.38, cy: 0.37, vw: 0.7 + 0.4 * ease(clamp(t / dur)) });
    else L.sky(1);
    L.credit(T('사진: ESA (헤라, 2026)'));
  } },
  // 36: the real Deep Impact (2005), the next story.
  { at: 36, draw({ t, dur }) {
    black();
    cover('tempel', { cover: false, k: t / dur, zoom: 0.08 });
    L.tag(T('2005년 · NASA 탐사선 「딥 임팩트」 · 템펠 1 혜성'), clamp(t / 0.6));
    L.credit(T('사진: NASA/JPL-Caltech/UMD'));
  } },
];
