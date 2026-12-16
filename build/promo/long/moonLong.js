// The long video 「달은 어떻게 태어났을까」 (assets/codex/moonLong/final-ko.md, 31 lines, 이본's voice), drawn by
// build/promo/long/render.cjs: window.SCENES, each from a read line (at) until the next scene's line.
// The user picked it first from the long-video list on 2026-12-16 and OK'd the photo picks at 21:09 ("응 그대로 진행해").
// Real pictures (sources in assets/promo/moonLong-img/SOURCES.md and THIRD-PARTY.md): NASA Apollo, JSC, Cassini,
// DSCOVR EPIC, Goddard; Revera's full Moon; Darwin's portrait; the Chang'e 6 soil at Expo 2025; Tim Bertelink's
// Hadean Earth; the Alma harbour tides. Drawings: the three old ideas, the oblique hit, the iron sinking,
// the hot ring, the two ways the ring became the Moon, the two blobs deep in the Earth, the Moon drifting away.
const { W, H, clamp, ease, lerp, IMG, GOLD, CYAN } = L;
const X = () => L.ctx;
// On-screen words in other languages: build/promo/long/moonLong-i18n.json (Korean → en, ja, zh), when made.
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const has = (n) => !!IMG[n];
const cover = (n, o = {}) => (has(n) ? L.fit(IMG[n], { k: 0, zoom: 0.08, ...o }) : L.sky(1));
const inout = (t, dur, a = 0.6, b = 0.6) => clamp(Math.min(t / a, (dur - t) / b));
const black = () => { const c = X(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); };
const RED = 'rgb(255,120,90)';

function figure(big, small, x, y, a = 1, color = GOLD, size = 72) {
  if (a <= 0) return;
  L.text(big, x, y, { size, color, alpha: a });
  if (small) L.text(small, x, y + size * 0.86, { size: 32, weight: 600, alpha: a });
}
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
function ball(x, y, r, a, c0, c1) {
  if (a <= 0 || r <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
}
const earth = (x, y, r, a = 1) => ball(x, y, r, a, '#7fb6ff', '#1d4aa8');
const young = (x, y, r, a = 1) => ball(x, y, r, a, '#ffb070', '#8a2a10'); // the young, molten Earth
const moon = (x, y, r, a = 1) => ball(x, y, r, a, '#eeeae2', '#8d8a84');
const theia = (x, y, r, a = 1) => ball(x, y, r, a, '#d9a37a', '#6b3a22');
function cross(x, y, s, a) { // a red X over a crossed-out idea
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a; c.strokeStyle = RED; c.lineWidth = 12; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); c.restore();
}
// A picture with a white frame and a soft shadow, fitted inside a box.
function framed(n, box, a = 1) {
  if (!has(n) || a <= 0) return;
  const im = IMG[n], [bx, by, bw, bh] = box, s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight);
  const w = im.naturalWidth * s, h = im.naturalHeight * s, x = bx + (bw - w) / 2, y = by + (bh - h) / 2, c = X();
  c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 30; c.fillStyle = '#000'; c.fillRect(x, y, w, h); c.restore();
  L.fit(im, { box: [x, y, w, h], cover: true, alpha: a });
  c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.strokeRect(x, y, w, h); c.restore();
}

// The three old ideas, side by side (lines 4, 5, 9, 10). out: [fission, capture, co-formation] crossed out (0 → 1).
function threeIdeas(a, t, out = [0, 0, 0], dim = [0, 0, 0]) {
  if (a <= 0) return;
  const cx = [W * 0.2, W * 0.5, W * 0.8], y = H * 0.42, c = X();
  const names = [T('떨어져 나왔다'), T('붙잡았다'), T('나란히 생겼다')];
  for (let i = 0; i < 3; i++) {
    const ai = a * (1 - 0.65 * dim[i]) * clamp((t - i * 0.5) / 0.6);
    if (ai <= 0) continue;
    const x = cx[i];
    c.save(); c.globalAlpha = ai; c.fillStyle = 'rgba(255,255,255,0.06)'; c.beginPath(); c.roundRect(x - 270, y - 230, 540, 470, 28); c.fill(); c.restore();
    if (i === 0) { // a fast-spinning Earth throwing off a lump
      const u = ease(clamp(((t - 0.3) % 4) / 2.5));
      earth(x - 40, y, 110, ai);
      c.save(); c.globalAlpha = ai; c.strokeStyle = CYAN; c.lineWidth = 4;
      c.beginPath(); c.arc(x - 40, y, 140, -2.4, -0.9); c.stroke(); c.restore();
      arrow(x - 40 + 140 * Math.cos(-0.9) - 10, y + 140 * Math.sin(-0.9) - 12, x - 40 + 140 * Math.cos(-0.9) + 12, y + 140 * Math.sin(-0.9) + 10, CYAN, 4, ai);
      moon(x + 70 + 90 * u, y - 10 * u, 34, ai);
    } else if (i === 1) { // a passing Moon caught
      const u = ease(clamp(((t - 0.8) % 4) / 2.5));
      earth(x, y + 10, 80, ai);
      c.save(); c.globalAlpha = ai * 0.6; c.strokeStyle = GOLD; c.setLineDash([10, 10]); c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - 260, y - 190); c.quadraticCurveTo(x + 40, y - 170, x + 140, y - 40); c.stroke();
      c.beginPath(); c.arc(x, y + 10, 150, 0, 7); c.stroke(); c.restore();
      const px = lerp(x - 240, x + 150 * Math.cos(-0.3), u), py = lerp(y - 180, y + 10 + 150 * Math.sin(-0.3), u);
      moon(px, py, 30, ai);
    } else { // Earth and Moon forming side by side from one cloud
      const u = ease(clamp(((t - 1.3) % 4) / 2.5));
      c.save(); c.globalAlpha = ai * (1 - u) * 0.5;
      for (let k = 0; k < 60; k++) { const an = k * 2.4, rr = 40 + (k * 37) % 190; c.fillStyle = '#b9b2a6'; c.beginPath(); c.arc(x + rr * Math.cos(an), y + rr * Math.sin(an) * 0.6, 5, 0, 7); c.fill(); }
      c.restore();
      earth(x - 60, y, 80 * (0.4 + 0.6 * u), ai);
      moon(x + 130, y - 20, 28 * (0.4 + 0.6 * u), ai);
    }
    L.text(names[i], x, y + 190, { size: 42, alpha: ai, color: GOLD });
    cross(x, y - 10, 150, a * out[i]);
  }
}

function thumbCard(a) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a;
  const g = c.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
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
  say([[T('달은 어떻게'), '#fff']], 190, 130);
  say([[T('태어났을까?'), '#ffd400']], 390, 170);
  c.restore();
}

window.SCENES = [
  // 1: the title over the full Moon filling the frame (also the thumbnail, the user's pick 12-16), then the Moon drawn back.
  { at: 1, draw({ t, dur }) {
    const sw = 2.2;
    black();
    // the drawn-back Moon goes under the fading full-frame one, so its photo's edge never shows on top
    if (t > sw && has('moon')) L.view(IMG.moon, { cx: 0.5, cy: 0.5, vw: 2.2 - 0.25 * (t - sw) / (dur - sw), alpha: clamp((t - sw) / 0.8) });
    if (t < sw + 0.8) cover('moon', { k: 0, zoom: 0, alpha: clamp((sw + 0.8 - t) / 0.8) });
    L.credit(T('사진: Gregory H. Revera (CC BY-SA 3.0)'));
    thumbCard(clamp((sw - t) / 0.5));
  } },
  // 2: George Darwin, 1879.
  { at: 2, draw({ t, dur }) {
    L.sky(1, t * 2);
    framed('darwin', [W * 0.08, H * 0.08, W * 0.36, H * 0.66], clamp(t / 0.6));
    figure(T('1879년'), T('조지 다윈 (찰스 다윈의 아들, 천문학자)'), W * 0.69, H * 0.26, clamp((t - 0.6) / 0.6), GOLD, 96);
    const u = clamp((t - 4) / 0.8);
    if (u > 0) {
      young(W * 0.63, H * 0.56, 70, u); moon(W * 0.63 + 120 + 60 * ease(clamp((t - 4.5) / 3)), H * 0.56 - 30, 24, u);
      arrow(W * 0.63 + 70, H * 0.56 - 10, W * 0.63 + 120 + 30, H * 0.56 - 28, CYAN, 4, u);
      L.text(T('빨리 돌던 지구에서 떨어져 나갔다?'), W * 0.69, H * 0.68, { size: 34, weight: 600, alpha: u });
    }
    L.credit(T('사진: J. Russell & Sons, Smithsonian Institution Libraries'));
  } },
  // 3: the Pacific as the scar.
  { at: 3, draw({ t, dur }) {
    black();
    if (has('pacific')) L.view(IMG.pacific, { cx: 0.5, cy: 0.5, vw: 1.9 - 0.2 * t / dur });
    L.tag(T('태평양이 달이 떨어져 나간 자리?'), clamp(t / 0.6));
    L.credit(T('사진: NASA/NOAA (DSCOVR EPIC, 2015)'));
  } },
  // 4-5: the three ideas; "bring the rocks home".
  { at: 4, draw({ t, line, after }) {
    L.sky(1, t * 2);
    threeIdeas(1, t);
    L.text(T('달은 어디서 왔을까: 세 가지 생각'), W / 2, H * 0.08, { size: 48, color: '#fff', alpha: clamp(t / 0.6) });
    if (after(5) > 0) L.text(T('답은 달의 돌에'), W / 2, H * 0.72, { size: 52, color: GOLD, alpha: after(5) });
  } },
  // 6: Apollo, 382 kg.
  { at: 6, draw({ t, dur }) {
    black();
    cover('apollo', { cover: false, k: t / dur, zoom: 0.08 });
    topShade(0.7);
    figure(T('382 kg'), T('1969 → 1972 · 아폴로 우주인 12명'), W / 2, H * 0.1, clamp((t - 0.8) / 0.6), GOLD, 84);
    L.credit(T('사진: NASA (아폴로 17호, 해리슨 슈미트)'));
  } },
  // 7: the lab: oxygen's fingerprint.
  { at: 7, draw({ t, dur }) {
    cover('lab', { k: t / dur, zoom: 0.08 });
    topShade(0.7);
    L.text(T('돌의 「지문」: 산소의 무게 섞임 비율'), W / 2, H * 0.1, { size: 50, color: GOLD, alpha: clamp(t / 0.6) });
    L.credit(T('사진: NASA/James Blair (존슨 우주센터 월석 실험실)'));
  } },
  // 8: Mars meteorite vs Moon rock.
  { at: 8, draw({ t, line, after }) {
    L.sky(1, t * 2);
    framed('marsRock', [W * 0.04, H * 0.14, W * 0.44, H * 0.5], clamp(t / 0.6));
    L.text(T('화성에서 온 운석'), W * 0.26, H * 0.7, { size: 40, alpha: clamp(t / 0.6) });
    L.text(T('지구 돌과 지문이 다름'), W * 0.26, H * 0.76, { size: 32, weight: 600, color: RED, alpha: clamp((t - 1) / 0.6) });
    const b = clamp((t - (line(8).s + (line(8).e - line(8).s) * 0.45)) / 0.6);
    framed('moonRock', [W * 0.52, H * 0.14, W * 0.44, H * 0.5], b);
    L.text(T('달의 돌'), W * 0.74, H * 0.7, { size: 40, alpha: b });
    L.text(T('지구 돌과 거의 똑같음'), W * 0.74, H * 0.76, { size: 32, weight: 600, color: CYAN, alpha: clamp((b * 0.6 - 0.1) / 0.5) });
    L.credit(T('사진: NASA/JSC (ALH84001 · 아폴로 16호 68815)'));
  } },
  // 9: capture loses.
  { at: 9, draw({ t }) {
    L.sky(1, t * 2);
    threeIdeas(1, 99, [0, clamp((t - 0.8) / 0.6), 0]);
    L.text(T('재료는 지구 바로 곁에서 왔다'), W / 2, H * 0.72, { size: 46, color: GOLD, alpha: clamp((t - 1.2) / 0.6) });
  } },
  // 10: the other two fall short: too little iron; spin 2-3 h needed, 5 h at most.
  { at: 10, draw({ t, dur, line }) {
    L.sky(1, t * 2);
    const half = line(10).s + (line(10).e - line(10).s) * 0.38;
    threeIdeas(1, 99, [clamp((t - half - 6) / 0.6), 1, clamp((t - 3) / 0.6)], [0, 1, 0]);
    L.text(T('쇠가 너무 적다'), W * 0.8, H * 0.7, { size: 38, color: RED, alpha: clamp((t - 2) / 0.6) });
    const a2 = clamp((t - half) / 0.6);
    L.text(T('두세 시간에 한 바퀴 필요'), W * 0.2, H * 0.7, { size: 34, weight: 600, alpha: a2 });
    L.text(T('→ 다섯 시간이 최대'), W * 0.2, H * 0.76, { size: 38, color: RED, alpha: clamp((t - half - 4) / 0.6) });
  } },
  // 11: once heated: the easy-to-fly-off stuff is missing.
  { at: 11, draw({ t, dur }) {
    black();
    cover('moonRock', { k: t / dur, zoom: 0.1, dim: 0.35 });
    topShade(0.7);
    figure(T('날아가기 쉬운 성분이 적다'), T('→ 한 번 뜨겁게 달궈졌다'), W / 2, H * 0.12, clamp(t / 0.6), GOLD, 60);
    L.credit(T('사진: NASA (아폴로 16호 68815)'));
  } },
  // 12: the Genesis Rock; a sea of molten rock.
  { at: 12, draw({ t, dur, line }) {
    black();
    cover('genesis', { cover: false, k: t / dur, zoom: 0.08 });
    L.tag(T('아폴로 15호 · 「창세기의 돌」 (15415)'), clamp(t / 0.6));
    const u = clamp((t - (line(12).e - 4.5)) / 0.8);
    if (u > 0) L.text(T('갓 생긴 달의 겉 = 녹은 돌의 바다'), W / 2, H * 0.12, { size: 46, color: GOLD, alpha: u, back: true });
    L.credit(T('사진: NASA'));
  } },
  // 13-15: the giant impact: two teams, 1984 in Kona, Theia.
  { at: 13, draw({ t, dur, line, after }) {
    black();
    cover('impact', { k: t / dur, zoom: 0.12 });
    topShade(0.7);
    if (t < line(14).s) L.text(T('1970년대 중반 · 미국의 두 연구 팀'), W / 2, H * 0.1, { size: 48, color: GOLD, alpha: clamp((t - 0.5) / 0.6) });
    else if (t < line(15).s) L.text(T('1984년 · 하와이 코나 학회'), W / 2, H * 0.1, { size: 48, color: GOLD, alpha: after(14) });
    else figure(T('테이아'), T('화성만 한 천체 · 달의 여신을 낳은 어머니의 이름'), W / 2, H * 0.1, after(15), GOLD, 84);
    L.credit(T('그림: NASA/JPL-Caltech (다른 별 곁의 충돌을 그린 것)'));
  } },
  // 16: the oblique hit, drawn.
  { at: 16, draw({ t, dur }) {
    L.sky(1, t);
    const ex = W * 0.55, ey = H * 0.5, R = 200;
    const u = ease(clamp(t / 3.2));
    const tx = lerp(W * 0.05, ex - R * 0.75, u), ty = lerp(H * 0.1, ey - R * 0.85, u);
    const hit = clamp((t - 3.2) / 0.4);
    young(ex, ey, R, 1);
    if (hit < 1) theia(tx, ty, R * 0.53, 1);
    else {
      const s = clamp((t - 3.6) / 4), c = X();
      c.save();
      for (let k = 0; k < 90; k++) {
        const an = -2.6 + (k % 30) * 0.06, sp = 0.4 + ((k * 53) % 100) / 100, d = R * (0.9 + 2.4 * s * sp);
        c.globalAlpha = 0.85 * (1 - s * 0.5); c.fillStyle = k % 3 ? '#ffb070' : '#fff0c0';
        c.beginPath(); c.arc(ex + d * Math.cos(an) + 30 * s * k % 50, ey + d * Math.sin(an), 6 + (k % 5) * 3, 0, 7); c.fill();
      }
      c.restore();
      ball(ex - R * 0.5, ey - R * 0.6, R * 0.6 * (1 - s * 0.5), 1 - s, '#fff6d0', 'rgba(255,140,60,0)');
    }
    arrow(W * 0.05 + 80, H * 0.1 + 40, W * 0.05 + 230, H * 0.1 + 110, GOLD, 6, clamp(1 - t / 2));
    L.text(T('테이아'), tx, ty - R * 0.53 - 30, { size: 38, color: GOLD, alpha: 1 - hit });
    L.text(T('갓 생긴 지구'), ex, ey + R + 46, { size: 38 });
    L.text(T('정면이 아니라 비스듬히'), W / 2, H * 0.08, { size: 46, color: '#fff', alpha: clamp((t - 1) / 0.6) });
    L.text(T('그림: 계산을 단순하게 그린 것'), W - 40, H - 228, { size: 20, weight: 500, align: 'right', color: 'rgba(255,255,255,0.75)' });
  } },
  // 17: iron sinks into the Earth; light rock flies off.
  { at: 17, draw({ t, dur }) {
    L.sky(1, t);
    const ex = W * 0.4, ey = H * 0.5, R = 230, c = X();
    young(ex, ey, R, 1);
    const core = R * (0.3 + 0.25 * ease(clamp((t - 0.5) / 3)));
    ball(ex, ey, core, 1, '#c9c9d4', '#555a66');
    L.text(T('쇠는 지구 속으로'), ex, ey, { size: 34, color: '#111', weight: 800 });
    const u = clamp((t - 2) / 4);
    c.save(); c.globalAlpha = clamp((t - 2) / 0.6);
    for (let k = 0; k < 40; k++) { const an = -0.6 + (k % 10) * 0.12, d = R + 30 + 380 * u * (0.3 + ((k * 37) % 70) / 100); c.fillStyle = '#d8cfc0'; c.beginPath(); c.arc(ex + d * Math.cos(an), ey + d * Math.sin(an), 5 + (k % 4) * 2, 0, 7); c.fill(); }
    c.restore();
    L.text(T('가벼운 겉돌이 튀어 나감'), W * 0.78, H * 0.22, { size: 36, color: GOLD, alpha: clamp((t - 2.5) / 0.6) });
    figure(T('그래서 달은 쇠가 아주 적다'), '', W / 2, H * 0.74, clamp((t - dur + 4) / 0.6), '#fff', 46);
  } },
  // 18: Saturn's rings, then the hot ring of rock round the young Earth.
  { at: 18, draw({ t, dur, line }) {
    const sw = (line(18).e - line(18).s) * 0.45;
    if (t < sw + 0.8) { black(); cover('saturn', { cover: false, k: t / sw, zoom: 0.06, alpha: clamp((sw + 0.8 - t) / 0.8) }); L.credit(T('사진: NASA/JPL/Space Science Institute (카시니)'), clamp((sw + 0.3 - t) / 0.3)); }
    if (t > sw) {
      const a = clamp((t - sw) / 0.8), c = X(), ex = W / 2, ey = H * 0.5;
      c.save(); c.globalAlpha = a; c.fillStyle = '#04050b'; c.fillRect(0, 0, W, H); c.restore();
      c.save(); c.globalAlpha = a;
      for (let r = 240; r < 520; r += 6) { c.strokeStyle = `rgba(255,${120 + (r % 60)},60,${0.25 + 0.2 * Math.sin(r * 0.3)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(ex, ey, r * 1.6, r * 0.42, -0.12, 0, 7); c.stroke(); }
      c.restore();
      young(ex, ey, 160, a);
      L.text(T('얼음이 아니라 수천 도로 달궈진 돌의 고리'), W / 2, H * 0.12, { size: 46, color: GOLD, alpha: a });
    }
  } },
  // 19: two answers: over centuries, or within hours.
  { at: 19, draw({ t, dur, line }) {
    L.sky(1, t);
    const c = X();
    const p = [[W * 0.27, T('몇백 년에 걸쳐 뭉쳤다')], [W * 0.73, T('몇 시간 만에 바로')]];
    const half = (line(19).e - line(19).s) * 0.5;
    p.forEach(([x, name], i) => {
      const a = clamp((t - (i ? half : 0.2)) / 0.6);
      if (a <= 0) return;
      const y = H * 0.46, u = ease(clamp((t - (i ? half : 0.2) - 0.6) / 4));
      young(x - 120, y, 90, a);
      if (i === 0) {
        c.save(); c.globalAlpha = a * (1 - u * 0.8);
        for (let k = 0; k < 70; k++) { const an = k * 0.0897 + t * 0.2, rr = 170 + (k * 13) % 60; c.fillStyle = '#ffb070'; c.beginPath(); c.arc(x - 120 + rr * Math.cos(an), y + rr * Math.sin(an) * 0.35, 4, 0, 7); c.fill(); }
        c.restore();
        moon(x + 140, y - 20, 14 + 26 * u, a);
      } else {
        arrow(x - 30, y - 40, x + 110, y - 60, GOLD, 5, a);
        moon(x + 150, y - 60, 40, a * u + a * 0.3);
      }
      L.text(name, x, H * 0.72, { size: 42, color: GOLD, alpha: a });
    });
    L.text(T('두 가지 계산'), W / 2, H * 0.1, { size: 46, alpha: clamp(t / 0.6) });
  } },
  // 20: three clues, one collision.
  { at: 20, draw({ t, dur }) {
    black();
    if (has('moon')) L.view(IMG.moon, { cx: 0.5, cy: 0.5, vw: 1.6, dim: 0.55 });
    const items = [T('지구와 닮은 지문'), T('쇠가 적은 몸'), T('한 번 녹았던 겉')];
    items.forEach((s, i) => L.text('✓ ' + s, W / 2, H * (0.3 + i * 0.12), { size: 56, color: GOLD, alpha: clamp((t - 0.4 - i * 1.0) / 0.6) }));
    L.text(T('하지만 풀리지 않은 물음도'), W / 2, H * 0.72, { size: 42, alpha: clamp((t - dur + 3.5) / 0.6) });
    L.credit(T('사진: Gregory H. Revera (CC BY-SA 3.0)'));
  } },
  // 21-22: the biggest question: made of Theia, yet Earth's fingerprint.
  { at: 21, draw({ t, line, after }) {
    L.sky(1, t);
    const c = X(), x = W * 0.3, y = H * 0.48, r = 170;
    // pie: share of the Moon from Theia (most of it, in the classic sums)
    const a = clamp(t / 0.6), sh = 0.7 * ease(clamp((t - 0.6) / 1.5));
    moon(x, y, r, a);
    c.save(); c.globalAlpha = a * 0.85; c.fillStyle = '#d9a37a'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + sh * Math.PI * 2); c.closePath(); c.fill(); c.restore();
    L.text(T('계산대로라면 달의 재료는 상당 부분 테이아'), x, y + r + 60, { size: 34, weight: 600, alpha: a, color: '#d9a37a' });
    const b = after(22);
    if (b > 0) {
      L.text(T('그런데 지문은'), W * 0.72, H * 0.34, { size: 44, alpha: b });
      earth(W * 0.64, H * 0.5, 60, b); L.text('=', W * 0.72, H * 0.5, { size: 70, alpha: b, color: GOLD }); moon(W * 0.8, H * 0.5, 40, b);
      L.text(T('지구와 구별이 안 될 만큼 같다'), W * 0.72, H * 0.66, { size: 38, color: GOLD, alpha: clamp((t - line(22).s - 1) / 0.6) });
    }
  } },
  // 23: two answers: Theia was born next door; or all mixed into one hot cloud.
  { at: 23, draw({ t, line }) {
    L.sky(1, t);
    const half = line(23).s + (line(23).e - line(23).s) * 0.35;
    const a1 = clamp((t - 0.3) / 0.6), a2 = clamp((t - half) / 0.6), c = X();
    earth(W * 0.18, H * 0.45, 70, a1); theia(W * 0.32, H * 0.45, 40, a1);
    L.text(T('테이아도 지구 바로 곁에서 생겼다'), W * 0.25, H * 0.66, { size: 36, color: GOLD, alpha: a1 });
    if (a2 > 0) {
      const x = W * 0.72, y = H * 0.45;
      c.save(); c.globalAlpha = a2;
      for (let k = 0; k < 9; k++) { const g = c.createRadialGradient(x, y, 10, x, y, 120 + k * 22); g.addColorStop(0, 'rgba(255,200,140,0.18)'); g.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 120 + k * 22 + 30 * Math.sin(t + k), 90 + k * 16, 0, 0, 7); c.fill(); }
      c.restore();
      young(x, y, 60, a2 * 0.8);
      L.text(T('뜨거운 증기 덩어리로 통째로 섞였다'), x, H * 0.66, { size: 36, color: GOLD, alpha: a2 });
    }
    L.text(T('과학자들의 답'), W / 2, H * 0.1, { size: 46, alpha: clamp(t / 0.6) });
  } },
  // 24: the two blobs deep in the Earth (a drawing: no free picture of them exists).
  { at: 24, draw({ t, dur }) {
    black(); L.sky(0.6);
    const c = X(), ex = W * 0.42, ey = H * 0.5, R = 330, a = clamp(t / 0.6);
    c.save(); c.globalAlpha = a;
    // the Earth cut in half: crust/mantle, outer core, inner core
    ball(ex, ey, R, 1, '#f09a4a', '#a3401a');
    ball(ex, ey, R * 0.55, 1, '#ffd36a', '#d38a1e');
    ball(ex, ey, R * 0.19, 1, '#fff4c8', '#f2c94c');
    c.strokeStyle = 'rgba(127,182,255,0.9)'; c.lineWidth = 8; c.beginPath(); c.arc(ex, ey, R, 0, 7); c.stroke();
    c.restore();
    // two blobs on the core: under Africa (upper right) and under the Pacific (lower left)
    const b = clamp((t - 1.5) / 1), blob = (an, col) => {
      const bx = ex + R * 0.62 * Math.cos(an), by = ey + R * 0.62 * Math.sin(an);
      c.save(); c.globalAlpha = b; c.fillStyle = col; c.beginPath();
      for (let i = 0; i <= 20; i++) { const q = (i / 20) * Math.PI * 2, rr = 70 * (1 + 0.25 * Math.sin(q * 3 + an)); const px = bx + rr * 1.3 * Math.cos(q), py = by + rr * Math.sin(q); i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.fill(); c.restore(); return [bx, by];
    };
    const [ax, ay] = blob(-0.7, '#7a1f3d'), [px, py] = blob(2.45, '#7a1f3d');
    L.text(T('아프리카 아래'), ax + 260, ay - 40, { size: 36, align: 'left', alpha: b, color: GOLD });
    L.text(T('태평양 아래'), px - 140, py + 120, { size: 36, align: 'right', alpha: b, color: GOLD });
    L.text(T('깊이 2,900 km'), W * 0.8, H * 0.5, { size: 40, alpha: clamp((t - 3) / 0.6) });
    L.text(T('가라앉은 테이아의 흔적일까? (아직 가설)'), W / 2, H * 0.08, { size: 44, color: '#fff', alpha: clamp((t - 4) / 0.6) });
    L.text(T('그림: 지구 속을 단순하게 그린 것'), W - 40, H - 228, { size: 20, weight: 500, align: 'right', color: 'rgba(255,255,255,0.75)' });
  } },
  // 25: new rocks: Chang'e 5 (2020), Chang'e 6 (2024, the far side).
  { at: 25, draw({ t, dur }) {
    black();
    cover('change6', { k: t / dur, zoom: 0.1 });
    topShade(0.7);
    figure(T('창어 6호 · 2024'), T('처음 가져온 달 뒷면의 흙 (2025 오사카 엑스포 전시)'), W / 2, H * 0.1, clamp(t / 0.6), GOLD, 64);
    L.credit(T('사진: Nat4Eben (CC BY-SA 4.0)'));
  } },
  // 26-27: the young Moon, ten times nearer; a day of about 5 hours.
  { at: 26, draw({ t, dur, line, after }) {
    black();
    cover('earlyEarth', { k: t / dur, zoom: 0.08 });
    topShade(0.7);
    if (t < line(27).s) figure(T('열 배 넘게 가까이'), T('하늘에서도 열 배 넘게 크게'), W / 2, H * 0.1, clamp(t / 0.6), GOLD, 72);
    else figure(T('하루 = 5시간 안팎'), T('그때의 지구 (추정)'), W / 2, H * 0.1, after(27), GOLD, 72);
    L.credit(T('그림: Tim Bertelink (CC BY-SA 4.0)'));
  } },
  // 28: the Moon drifts away; tides brake the spin; the day grows to 24 h.
  { at: 28, draw({ t, dur }) {
    L.sky(1, t);
    const u = ease(clamp(t / (dur - 1))), ex = W * 0.18, ey = H * 0.5;
    earth(ex, ey, 80);
    const mx = lerp(ex + 220, W * 0.86, u);
    const c = X(); c.save(); c.strokeStyle = 'rgba(255,255,255,0.3)'; c.setLineDash([8, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(ex + 90, ey); c.lineTo(mx - 30, ey); c.stroke(); c.restore();
    moon(mx, ey, 26);
    const hrs = Math.round(lerp(5, 24, u));
    figure(T('하루') + ` ${hrs}` + T('시간'), '', W / 2, H * 0.2, clamp(t / 0.6), GOLD, 80);
    L.text(T('바닷물을 당기는 힘이 지구의 자전에 제동'), W / 2, H * 0.7, { size: 38, alpha: clamp((t - 2) / 0.6) });
    L.text(T('그림 (거리는 실제 비율이 아님)'), W - 40, H - 228, { size: 20, weight: 500, align: 'right', color: 'rgba(255,255,255,0.75)' });
  } },
  // 29: 3.8 cm a year, measured with a laser on Apollo 11's mirror.
  { at: 29, draw({ t, dur, line }) {
    black();
    const sw = (line(29).e - line(29).s) * 0.5;
    if (t < sw + 0.8) { cover('mirror', { cover: false, k: t / sw, zoom: 0.06, alpha: clamp((sw + 0.8 - t) / 0.8) }); }
    if (t > sw) cover('laser', { k: (t - sw) / (dur - sw), zoom: 0.06, alpha: clamp((t - sw) / 0.8) });
    topShade(0.7);
    figure(T('1년에 3.8 cm'), T('손톱이 자라는 빠르기'), W / 2, H * 0.1, clamp((t - 0.6) / 0.6), GOLD, 80);
    L.credit(t < sw ? T('사진: NASA (아폴로 11호 레이저 반사경)') : T('사진: NASA/Goddard (레이저 측정소)'));
  } },
  // 30: without that hit: no Moon, tides from the Sun only, less than half.
  { at: 30, draw({ t, dur, line }) {
    black();
    const sw = (line(30).e - line(30).s) * 0.45;
    cover('tideHigh', { k: t / dur, zoom: 0.05 });
    cover('tideLow', { k: t / dur, zoom: 0.05, alpha: clamp((t - sw) / 1.2) });
    L.tag(t < sw ? T('밀물') : T('썰물 (같은 항구)'), 1);
    L.text(T('달이 없다면 밀물과 썰물은 지금의 절반도 안 된다'), W / 2, H * 0.12, { size: 44, color: GOLD, alpha: clamp((t - sw - 1) / 0.6), back: true });
    L.credit(T('사진: Dylan Kereluk (CC BY 2.0) · 캐나다 펀디만 앨마 항구'));
  } },
  // 31: say hello to the Moon tonight.
  { at: 31, draw({ t, dur }) {
    black();
    if (has('moon')) L.view(IMG.moon, { cx: 0.5, cy: 0.5, vw: 1.9 + 0.8 * ease(clamp(t / dur)) });
    L.text(T('갓 생긴 지구가 크게 한 대 맞고 얻은 선물'), W / 2, H * 0.1, { size: 46, color: GOLD, alpha: clamp((t - 2) / 0.6) });
    L.credit(T('사진: Gregory H. Revera (CC BY-SA 3.0)'));
  } },
];
