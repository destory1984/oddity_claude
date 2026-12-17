// The long video 「달에 두고 온 것들」 (assets/codex/moonLeft/final-ko.md, 37 lines, 이본's voice), drawn by
// build/promo/long/render.cjs: window.SCENES, each from a read line (at) until the next scene's line.
// The user picked the topic on 2026-12-18 ("4번으로 하자") and OK'd the Korean script ("좋아, 사진 모으고 목소리 입혀").
// Real pictures: NASA (public domain), sources in assets/promo/long/moonLeft/img/SOURCES.md. LRO pictures:
// NASA/GSFC/Arizona State University. Drawings: the bag-versus-rock scale, the microbes, the two ringing
// curves (Earth and Moon), the laser to the Moon and the Moon drifting away, the to-do list.
const { W, H, clamp, ease, lerp, IMG, GOLD, CYAN } = L;
const X = () => L.ctx;
// On-screen words in other languages: build/promo/long/moonLeft-i18n.json (Korean → en, ja, zh), when made.
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const has = (n) => !!IMG[n];
const cover = (n, o = {}) => (has(n) ? L.fit(IMG[n], { k: 0, zoom: 0.08, ...o }) : L.sky(1));
const black = () => { const c = X(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); };
const RED = 'rgb(255,120,90)';
const DIM = 'rgba(255,255,255,0.55)';
const NASA = '사진: NASA';
const LRO = '사진: NASA/GSFC/Arizona State University (LRO)';

function figure(big, small, x, y, a = 1, color = GOLD, size = 72) {
  if (a <= 0) return;
  L.text(big, x, y, { size, color, alpha: a });
  if (small) L.text(small, x, y + size * 0.86, { size: 32, weight: 600, alpha: a });
}
function shade(a = 0.55) { const c = X(); c.save(); c.globalAlpha = a; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); }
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
const moon = (x, y, r, a = 1) => ball(x, y, r, a, '#f0efe8', '#8a8880');
function ring(x, y, r, a = 1, col = GOLD) {
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore();
}
// A picture with a white frame and a soft shadow, fitted inside a box.
function framed(n, box, a = 1, filter = '') {
  if (!has(n) || a <= 0) return;
  const im = IMG[n], [bx, by, bw, bh] = box, s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight);
  const w = im.naturalWidth * s, h = im.naturalHeight * s, x = bx + (bw - w) / 2, y = by + (bh - h) / 2, c = X();
  c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 30; c.fillStyle = '#000'; c.fillRect(x, y, w, h); c.restore();
  c.save(); if (filter) c.filter = filter; L.fit(im, { box: [x, y, w, h], cover: true, alpha: a }); c.restore();
  c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.strokeRect(x, y, w, h); c.restore();
  return [x, y, w, h];
}
const note = (s, x, y, a = 1, size = 34, color = '#fff') => L.text(s, x, y, { size, weight: 600, color, alpha: a });
const box = (s, x, y, a = 1, size = 40, color = GOLD) => L.text(s, x, y, { size, weight: 700, color, alpha: a, back: 'rgba(0,0,0,0.6)' });
const drawn = () => L.credit(T('그림: 단순하게 그린 것'));
function card(lines, y0, a = 1, gap = 90) { lines.forEach(([s, size, col], i) => L.text(s, W / 2, y0 + i * gap, { size, color: col || '#fff', alpha: a })); }
// A small sealed bag (drawn), for the scale and the microbes.
function bag(x, y, s, a = 1) {
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(225,230,235,0.85)'; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(-40, -55, 80, 110, 14); c.fill(); c.stroke();
  c.fillStyle = 'rgba(120,100,70,0.55)'; c.beginPath(); c.ellipse(0, 18, 26, 22, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(80,80,90,0.9)'; c.beginPath(); c.moveTo(-40, -38); c.lineTo(40, -38); c.stroke();
  c.restore();
}
function rockPile(x, y, s, a = 1) {
  for (const [dx, dy, r] of [[-30, 10, 26], [20, 14, 30], [-4, -18, 24], [34, -14, 18]]) ball(x + dx * s, y + dy * s, r * s, a, '#bdb6ad', '#55504a');
}
// A ringing curve: a sine whose height dies away with time constant tau (seconds on a 0 → 60 min axis).
function ringing(x0, y0, w, h, tau, k, color, a = 1) {
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a; c.strokeStyle = color; c.lineWidth = 3; c.beginPath();
  const n = Math.floor(600 * clamp(k));
  for (let i = 0; i <= n; i++) { const u = i / 600, amp = Math.exp(-u * 60 / tau) * (u < 0.02 ? u / 0.02 : 1); const y = y0 + Math.sin(i * 0.9) * h * amp; i ? c.lineTo(x0 + u * w, y) : c.moveTo(x0, y); }
  c.stroke(); c.restore();
}
function microbes(cx, cy, n, t, a = 1, col = 'rgb(140,225,140)') {
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a; c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const an = i * 2.39996 + t * 0.2, r = 30 + (i * 37) % 120;
    c.beginPath(); c.ellipse(cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.7, 9, 5, an, 0, 7); c.fill();
  }
  c.restore();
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
  say([[T('달에 두고 온'), '#fff']], 190, 120);
  say([[T('똥 96봉지'), '#ffd400']], 380, 170);
  c.restore();
}

window.SCENES = [
  // 1: twelve people walked on the Moon and brought back 382 kg of rock (title card first: also the thumbnail).
  { at: 1, draw({ t }) {
    cover('aldrinBoot1', { k: t / 12 });
    const a = clamp((3 - t) / 0.8);
    if (a > 0) thumbCard(a);
    const b = clamp((t - 3) / 0.6);
    box(T('1969 → 1972 · 달 위를 걸은 사람 12명'), W / 2, H * 0.1, b, 40);
    box(T('가져온 달의 돌 382 kg'), W / 2, H * 0.2, clamp((t - 5.5) / 0.6), 40, CYAN);
    const crews = [['11호', '닐 암스트롱 · 버즈 올드린'], ['12호', '피트 콘래드 · 앨런 빈'], ['14호', '앨런 셰퍼드 · 에드거 미첼'],
      ['15호', '데이비드 스콧 · 제임스 어윈'], ['16호', '존 영 · 찰리 듀크'], ['17호', '유진 서넌 · 해리슨 슈미트']];
    crews.forEach(([m, names], i) => {
      const a = clamp((t - 3.3 - i * 0.25) / 0.5), y = H * (0.33 + i * 0.065);
      L.text(T('아폴로 ' + m), W * 0.045, y, { size: 28, weight: 700, align: 'left', color: GOLD, alpha: a, back: 'rgba(0,0,0,0.6)' });
      L.text(T(names), W * 0.15, y, { size: 28, weight: 600, align: 'left', alpha: a, back: 'rgba(0,0,0,0.6)' });
    });
    L.credit(T(NASA + ' (아폴로 11호, 올드린의 발자국)'));
  } },
  // 2: to carry the rocks they had to make room: only the top half of the lander flew home.
  { at: 2, draw({ t }) {
    cover('ascentStage1', { k: t / 10 });
    topShade(0.7, 0.35);
    note(T('지구로 날아오른 것은 착륙선의 윗부분뿐'), W / 2, H * 0.1, clamp(t / 0.6), 44, GOLD);
    note(T('나머지는 달에'), W / 2, H * 0.19, clamp((t - 2) / 0.6), 40);
    L.credit(T(NASA + ' (아폴로 11호 상승단, 뒤로 지구)'));
  } },
  // 3: what became of them? And one thing scientists want back.
  { at: 3, draw({ t }) {
    L.sky(1, t);
    const a = clamp((t - 2.5) / 0.8);
    bag(W / 2, H * 0.45, 2.2, a * 0.25);
    L.text('?', W / 2, H * 0.45, { size: 260, color: GOLD, alpha: a });
    note(T('과학자들이 다시 가져오고 싶은 것 하나'), W / 2, H * 0.12, clamp(t / 0.6), 46);
  } },
  // 4: since 2009 the LRO orbiter has looked down on the landing sites: lander bases and foot trails (circled).
  { at: 4, draw({ t }) {
    L.sky(1, t);
    const r1 = framed('lroApollo12b', [W * 0.04, H * 0.15, W * 0.44, H * 0.63], clamp(t / 0.6));
    const r2 = framed('lroApollo17a', [W * 0.52, H * 0.15, W * 0.44, H * 0.63], clamp((t - 1) / 0.6));
    note(T('아폴로 12호 착륙지'), W * 0.26, H * 0.115, clamp(t / 0.6), 32, GOLD);
    note(T('아폴로 17호 착륙지'), W * 0.74, H * 0.115, clamp((t - 1) / 0.6), 32, GOLD);
    box(T('달 궤도 탐사선 LRO · 2009 →'), W / 2, H * 0.045, clamp(t / 0.6), 30, CYAN);
    const at = (r, fx, fy) => [r[0] + fx * r[2], r[1] + fy * r[3]];
    const mark = (r, fx, fy, rad, name, k, side) => { if (!r) return; const [x, y] = at(r, fx, fy); L.ring(x, y, rad, T(name), { k, side, len: 70 }); };
    mark(r1, 0.37, 0.47, 26, '착륙선 아랫부분', clamp((t - 1.5) / 1.2), 'right');
    mark(r1, 0.76, 0.8, 26, '서베이어 3호', clamp((t - 2.5) / 1.2), 'up');
    mark(r1, 0.09, 0.19, 24, '실험 장비', clamp((t - 3.5) / 1.2), 'right');
    mark(r2, 0.61, 0.54, 24, '착륙선 아랫부분', clamp((t - 3) / 1.2), 'up');
    mark(r2, 0.95, 0.75, 20, '월면차', clamp((t - 4.5) / 1.2), 'left');
    if (r1) { const [x, y] = at(r1, 0.56, 0.52), k = clamp((t - 5.5) / 0.6); L.text(T('↖ 발자국 길'), x + 10, y + 34, { size: 30, color: CYAN, align: 'left', alpha: k }); }
    L.credit(T(LRO));
  } },
  // 5: no wind, no rain: the tracks stay.
  { at: 5, draw({ t }) {
    L.sky(1, t);
    const r = framed('lroApollo15a', [W * 0.08, H * 0.1, W * 0.5, H * 0.72], 1);
    if (r) {
      const at = (fx, fy) => [r[0] + fx * r[2], r[1] + fy * r[3]];
      const mark = (fx, fy, rad, name, k, side) => { const [x, y] = at(fx, fy); L.ring(x, y, rad, T(name), { k, side, len: 60 }); };
      mark(0.456, 0.495, 26, '착륙선 아랫부분', clamp((t - 0.8) / 1.2), 'down');
      mark(0.933, 0.571, 22, '월면차', clamp((t - 1.8) / 1.2), 'down');
      mark(0.109, 0.305, 22, '실험 장비', clamp((t - 2.8) / 1.2), 'up');
      const [x, y] = at(0.7, 0.64), k = clamp((t - 3.6) / 0.6);
      L.text(T('↑ 월면차 바퀴 자국'), x, y, { size: 30, color: GOLD, align: 'center', alpha: k, back: 'rgba(0,0,0,0.55)' });
    }
    note(T('바람 없음'), W * 0.78, H * 0.3, clamp(t / 0.6), 56, CYAN);
    note(T('비 없음'), W * 0.78, H * 0.42, clamp((t - 0.8) / 0.6), 56, CYAN);
    note(T('→ 50년 전 자국 그대로'), W * 0.78, H * 0.56, clamp((t - 2) / 0.6), 40, GOLD);
    note(T('아폴로 15호 착륙지'), W * 0.33, H * 0.065, 1, 32, GOLD);
    L.credit(T(LRO));
  } },
  // 6: three rovers parked where they were left.
  { at: 6, draw({ t }) {
    cover('rover1', { k: t / 8 });
    box(T('월면차 3대 · 아폴로 15 · 16 · 17호'), W / 2, H * 0.08, clamp(t / 0.6), 40);
    L.credit(T(NASA + ' (아폴로 15호 월면차)'));
  } },
  // 7: the cameras: film home, bodies left: about twelve.
  { at: 7, draw({ t }) {
    cover('hasselblad1', { k: t / 10, ay: 0.35 });
    box(T('필름만 지구로'), W * 0.25, H * 0.1, clamp((t - 1) / 0.6), 40, CYAN);
    box(T('카메라 몸체는 달에 · 약 12대'), W * 0.25, H * 0.2, clamp((t - 3) / 0.6), 40);
    box(T('스웨덴 핫셀블라드 · 지금도 손꼽히는 비싼 카메라'), W * 0.25, H * 0.3, clamp((t - 4.5) / 0.6), 30, '#fff');
    L.credit(T(NASA + ' (아폴로 12호, 가슴에 단 핫셀블라드 카메라)'));
  } },
  // 8: six flags; the first did not stand long.
  { at: 8, draw({ t }) {
    cover('aldrinFlag1', { k: t / 8, ay: 0.4 });
    box(T('성조기 6개'), W / 2, H * 0.08, clamp(t / 0.6), 44);
    L.credit(T(NASA + ' (아폴로 11호)'));
  } },
  // 9: Apollo 11's flag blew over at liftoff (Aldrin saw it from the window).
  { at: 9, draw({ t }) {
    cover('flagBlown1', { k: t / 8 });
    topShade(0.7, 0.3);
    note(T('아폴로 11호 깃발: 이륙할 때 엔진 바람에 쓰러짐'), W / 2, H * 0.08, clamp(t / 0.6), 40, GOLD);
    note(T('올드린의 증언'), W / 2, H * 0.16, clamp((t - 1.5) / 0.6), 32);
    L.credit(T(NASA + ' (아폴로 14호가 이륙하며 찍은 깃발, 엔진 바람에 날림)'));
  } },
  // 10: three flags still stand: their shadows show in LRO pictures.
  { at: 10, draw({ t }) {
    L.sky(1, t);
    const r1 = framed('lroFlagShadow16', [W * 0.08, H * 0.1, W * 0.38, H * 0.66], clamp(t / 0.6));
    const r2 = framed('lroFlagShadow17', [W * 0.54, H * 0.1, W * 0.38, H * 0.66], clamp((t - 1) / 0.6));
    const mark = (r, fx, fy, rad, name, k, side) => { if (r) L.ring(r[0] + fx * r[2], r[1] + fy * r[3], rad, T(name), { k, side, len: 60 }); };
    mark(r1, 0.574, 0.479, 26, '깃발과 그림자', clamp((t - 2) / 1.2), 'left');
    mark(r1, 0.812, 0.846, 44, '착륙선 아랫부분', clamp((t - 3) / 1.2), 'left');
    if (r2) L.ring(r2[0] + 0.177 * r2[2], r2[1] + 0.604 * r2[3], 26, T('깃발과 그림자'), { k: clamp((t - 2.5) / 1.2), side: 'right', len: 140 });
    mark(r2, 0.253, 0.894, 40, '착륙선 아랫부분', clamp((t - 3.5) / 1.2), 'right');
    note(T('아폴로 16호 · 네모 안은 4배 확대'), W * 0.27, H * 0.82, clamp(t / 0.6), 32, GOLD);
    note(T('아폴로 17호 · 네모 안은 4배 확대'), W * 0.73, H * 0.82, clamp((t - 1) / 0.6), 32, GOLD);
    box(T('깃발 그림자 → 아직 서 있다 (12 · 16 · 17호)'), W / 2, H * 0.05, clamp((t - 2) / 0.6), 34, CYAN);
    L.credit(T(LRO));
  } },
  // 11: fifty years of unfiltered sunlight: the colours may have bleached. Nobody has checked.
  { at: 11, draw({ t, dur }) {
    L.sky(1, t);
    const k = clamp(t / Math.max(4, dur - 2));
    framed('aldrinFlag1', [W * 0.2, H * 0.12, W * 0.6, H * 0.66], 1, `saturate(${1 - k}) brightness(${1 + 0.25 * k})`);
    box(T('추정: 색이 바랬을지도'), W / 2, H * 0.06, clamp((t - 1) / 0.6), 36, GOLD);
    L.credit(T(NASA + ' · 색이 빠지는 모습은 꾸민 것'));
  } },
  // 12: Alan Shepard, Apollo 14, two golf balls and a club head on a tool handle.
  { at: 12, draw({ t }) {
    L.sky(1, t);
    framed('shepard1', [W * 0.05, H * 0.06, W * 0.4, H * 0.76], 1);
    figure(T('앨런 셰퍼드'), T('아폴로 14호 · 1971'), W * 0.7, H * 0.28, clamp(t / 0.6), GOLD, 80);
    note(T('몰래 챙긴 골프공 2개'), W * 0.7, H * 0.5, clamp((t - 1.5) / 0.6), 40);
    note(T('장비 손잡이 + 골프채 머리'), W * 0.7, H * 0.6, clamp((t - 3.5) / 0.6), 34, CYAN);
    L.credit(T(NASA));
  } },
  // 13: one-handed swing; "Miles and miles and miles!"
  { at: 13, draw({ t }) {
    cover('shepardGolf1', { k: t / 8 });
    box(T('「몇 마일이고 날아간다!」'), W / 2, H * 0.12, clamp((t - 2.5) / 0.6), 56);
    L.credit(T(NASA + ' (지구로 보낸 TV 화면을 찍은 사진)'));
  } },
  // 14: fifty years later a photo analysis: the second ball went about 37 m (a bar against "miles").
  { at: 14, draw({ t }) {
    L.sky(1, t);
    note(T('2021년, 사진을 다시 분석'), W / 2, H * 0.1, clamp(t / 0.6), 40, CYAN);
    const x0 = W * 0.1, y = H * 0.5, mile = W * 0.8, k = ease(clamp((t - 1) / 1.2)), g = ease(clamp((t - 3) / 1.5));
    const c = X(); c.save(); c.globalAlpha = 0.5 * k; c.strokeStyle = '#fff'; c.lineWidth = 4; c.setLineDash([14, 10]);
    c.beginPath(); c.moveTo(x0, y - 60); c.lineTo(x0 + mile * k, y - 60); c.stroke(); c.restore();
    note(T('「몇 마일」 (1마일 = 약 1,600 m)'), x0 + mile / 2, y - 110, k, 34, DIM);
    const real = mile * 37 / 1600 * 3; // drawn three times longer than scale so it can be seen
    c.save(); c.globalAlpha = g; c.strokeStyle = GOLD; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y + 40); c.lineTo(x0 + real * g, y + 40); c.stroke(); c.restore();
    ball(x0 + real * g, y + 40, 12, g, '#fff', '#ccc');
    figure(T('약 37 m'), T('두 번째 공'), x0 + 260, y + 130, clamp((t - 4) / 0.6), GOLD, 64);
    L.credit(T('분석: Andy Saunders, USGA (2021) · 그림: 단순하게 그린 것 (37 m 막대는 세 배로 키움)'));
  } },
  // 15: not miles, but the first and so far only golf shots on the Moon.
  { at: 15, draw({ t }) {
    cover('golfBall1', { k: t / 10 });
    box(T('달에서 친 처음이자 아직 유일한 골프공'), W / 2, H * 0.1, clamp(t / 0.6), 40);
    note(T('공은 이 사진 어딘가에 (너무 작아 거의 안 보임)'), W / 2, H * 0.19, clamp((t - 2) / 0.6), 32);
    L.credit(T(NASA + ' (아폴로 14호)'));
  } },
  // 16: Charlie Duke left a family photo.
  { at: 16, draw({ t }) {
    cover('dukeFamily1', { k: t / 6, zoom: 0.5, ax: 0.45, ay: 0.5 });
    box(T('찰리 듀크 · 아폴로 16호 · 1972'), W / 2, H * 0.08, clamp(t / 0.6), 40);
    L.credit(T(NASA));
  } },
  // 17: what he wrote on the back.
  { at: 17, draw({ t }) {
    cover('dukeFamily1', { k: 1, zoom: 0.5, ax: 0.45, ay: 0.5 });
    shade(clamp(t / 0.8) * 0.6);
    card([[T('「지구라는 행성에서 온'), 52, '#fff'], [T('우주비행사 듀크의 가족'), 52, '#fff'], [T('1972년 4월, 달에 내리다」'), 52, GOLD]], H * 0.32, clamp((t - 0.4) / 0.8), 90);
    note(T('사진 뒷면의 글'), W / 2, H * 0.68, clamp((t - 1) / 0.6), 30, DIM);
    L.credit(T(NASA));
  } },
  // 18: Fallen Astronaut and the plaque: 14 names, 8 American and 6 Soviet.
  { at: 18, draw({ t }) {
    const r = cover('fallenAstronaut1', { k: t / 12, zoom: 0.4 });
    topShade(0.7, 0.32);
    if (Array.isArray(r)) L.ring(r[0] + 0.5375 * r[2], r[1] + 0.548 * r[3], 70, T('조각상'), { k: clamp((t - 1.5) / 1.2), side: 'right', len: 120 });
    note(T('「추락한 우주인」 · 아폴로 15호 · 높이 약 9 cm'), W / 2, H * 0.08, clamp(t / 0.6), 40, GOLD);
    note(T('목숨을 잃은 14명: 미국 8명 · 소련 6명'), W / 2, H * 0.17, clamp((t - 4) / 0.6), 38);
    L.credit(T(NASA));
  } },
  // 19: what did they leave most of? Not flags, not cameras.
  { at: 19, draw({ t }) {
    L.sky(1, t);
    note(T('달에 가장 많이 두고 온 것은?'), W / 2, H * 0.4, clamp((t - 2.5) / 0.6), 72, GOLD);
    note(T('깃발 ✕ · 카메라 ✕'), W / 2, H * 0.56, clamp((t - 5) / 0.6), 44, DIM);
  } },
  // 20: poo: bags of faeces, urine and vomit; 96 bags at six sites, as commonly cited.
  { at: 20, draw({ t }) {
    L.sky(1, t);
    framed('fecalBag1', [W * 0.05, H * 0.1, W * 0.45, H * 0.62], clamp(t / 0.5));
    figure('96', T('봉지 · 여섯 착륙지 모두 합쳐 (흔히 인용되는 수)'), W * 0.74, H * 0.32, clamp((t - 4) / 0.6), GOLD, 200);
    note(T('대변 · 소변 · 토한 것'), W * 0.74, H * 0.62, clamp((t - 2) / 0.6), 40);
    note(T('아폴로 때의 배설물 봉지'), W * 0.275, H * 0.78, clamp(t / 0.5), 28, DIM);
    L.credit(T('사진: NASA SP-368 (1975)'));
  } },
  // 21: no reason to bring them home: every gram went to rock.
  { at: 21, draw({ t }) {
    L.sky(1, t);
    const c = X(), a = clamp(t / 0.6), tilt = 0.18 * ease(clamp((t - 1) / 1.5));
    c.save(); c.translate(W / 2, H * 0.55); c.rotate(-tilt);
    c.strokeStyle = '#ddd'; c.lineWidth = 8; c.globalAlpha = a; c.beginPath(); c.moveTo(-420, 0); c.lineTo(420, 0); c.stroke(); c.restore();
    c.save(); c.globalAlpha = a; c.fillStyle = '#ddd'; c.beginPath(); c.moveTo(W / 2, H * 0.55); c.lineTo(W / 2 - 40, H * 0.72); c.lineTo(W / 2 + 40, H * 0.72); c.closePath(); c.fill(); c.restore();
    bag(W / 2 - 360 * Math.cos(tilt), H * 0.55 - 70 + 360 * Math.sin(tilt), 0.9, a);
    rockPile(W / 2 + 360 * Math.cos(tilt), H * 0.55 - 50 - 360 * Math.sin(tilt), 1.3, a);
    note(T('두고 감'), W / 2 - 360, H * 0.8, a, 40, DIM);
    note(T('싣고 옴'), W / 2 + 360, H * 0.8, a, 40, GOLD);
    note(T('1그램이라도 돌을 더'), W / 2, H * 0.12, clamp((t - 1.5) / 0.6), 48, GOLD);
    drawn();
  } },
  // 22: now scientists want them back.
  { at: 22, draw({ t }) {
    L.sky(1, t);
    framed('fecalBag1', [W * 0.3, H * 0.14, W * 0.4, H * 0.56], 1);
    box(T('다시 가져오자 · NASA 연구자의 제안'), W / 2, H * 0.08, clamp((t - 0.8) / 0.6), 40, CYAN);
    L.credit(T('사진: NASA SP-368 (1975)'));
  } },
  // 23: human bodies carry countless microbes: did they survive 50 years of vacuum, cold and sunlight?
  { at: 23, draw({ t }) {
    L.sky(1, t);
    bag(W / 2, H * 0.45, 2.6, 1);
    microbes(W / 2, H * 0.45, 34, t, clamp((t - 1.5) / 0.8));
    note(T('진공'), W * 0.2, H * 0.3, clamp((t - 3.5) / 0.5), 50, CYAN);
    note(T('영하 170 °C의 밤'), W * 0.2, H * 0.45, clamp((t - 4) / 0.5), 44, CYAN);
    note(T('걸러지지 않은 햇빛'), W * 0.2, H * 0.6, clamp((t - 4.5) / 0.5), 44, CYAN);
    note(T('50년 넘게 살아남았을까?'), W * 0.78, H * 0.45, clamp((t - 6) / 0.6), 50, GOLD);
    drawn();
  } },
  // 24: an experiment nobody could run on purpose happened by itself.
  { at: 24, draw({ t }) {
    L.sky(1, t);
    bag(W / 2, H * 0.45, 2.6, 1);
    microbes(W / 2, H * 0.45, 34, t + 8, 0.6);
    box(T('저절로 이루어진 실험'), W / 2, H * 0.14, clamp(t / 0.6), 52, GOLD);
    note('1969 → 2026', W / 2, H * 0.78, clamp((t - 1) / 0.6), 44, DIM);
    drawn();
  } },
  // 25: if they did, we must be far more careful not to carry microbes to Mars.
  { at: 25, draw({ t }) {
    L.sky(1, t);
    cover('mars1', { cover: false, k: t / 10, zoom: 0.05 });
    box(T('살아남았다면 → 화성에 갈 때 더 조심해야'), W / 2, H * 0.08, clamp((t - 1) / 0.6), 40);
    L.credit(T(NASA + ' (화성)'));
  } },
  // 26: a similar stir once: Apollo 12 visited Surveyor 3, which had landed two and a half years before.
  { at: 26, draw({ t }) {
    cover('surveyorConrad1', { k: t / 10 });
    box(T('서베이어 3호 · 1967년 착륙'), W * 0.3, H * 0.08, clamp((t - 1.5) / 0.6), 38);
    box(T('아폴로 12호가 찾아감 · 1969년'), W * 0.3, H * 0.17, clamp((t - 4) / 0.6), 38, CYAN);
    L.credit(T(NASA + ' (피트 콘래드와 서베이어 3호, 촬영 앨런 빈)'));
  } },
  // 27: the camera came home and grew a microbe from human mouths: "it survived on the Moon!"
  { at: 27, draw({ t }) {
    cover('surveyorConrad2', { k: t / 10 });
    shade(0.35);
    box(T('떼어 온 카메라 속에서 입속 세균이 자라남'), W / 2, H * 0.1, clamp(t / 0.6), 40);
    note(T('「달에서 살아남은 세균!」'), W / 2, H * 0.45, clamp((t - 3) / 0.6), 70, GOLD);
    L.credit(T(NASA + ' (아폴로 12호)'));
  } },
  // 28: later: more likely Earth germs got in during the tests. Still open: open the bags and see.
  { at: 28, draw({ t }) {
    L.sky(1, t);
    note(T('「달에서 살아남은 세균!」'), W / 2, H * 0.22, 1, 54, DIM);
    const c = X(), k = clamp((t - 0.6) / 0.6);
    c.save(); c.strokeStyle = RED; c.lineWidth = 6; c.globalAlpha = k; c.beginPath(); c.moveTo(W * 0.27, H * 0.22); c.lineTo(W * 0.27 + W * 0.46 * k, H * 0.22); c.stroke(); c.restore();
    note(T('검사할 때 지구 세균이 들어갔을 가능성이 더 크다'), W / 2, H * 0.38, clamp((t - 1.5) / 0.6), 40);
    bag(W / 2, H * 0.55, 1.2, clamp((t - 5) / 0.6));
    note(T('답은 아직 봉지 속에'), W / 2, H * 0.71, clamp((t - 6) / 0.6), 44, GOLD);
  } },
  // 29: one more thing left: the ascent stage that flew the crew back up.
  { at: 29, draw({ t }) {
    cover('ascentStage1', { k: t / 10, zoom: 0.25, ay: 0.55 });
    box(T('상승단: 착륙선의 윗부분'), W / 2, H * 0.08, clamp((t - 1.5) / 0.6), 40);
    L.credit(T(NASA + ' (아폴로 11호 상승단)'));
  } },
  // 30: Apollo 12 crashed its empty ascent stage on purpose, to check the seismometer and look inside the Moon.
  { at: 30, draw({ t }) {
    cover('seismometer1', { k: t / 10 });
    topShade(0.7, 0.32);
    note(T('빈 상승단을 일부러 떨어뜨림'), W / 2, H * 0.08, clamp((t - 2) / 0.6), 42, GOLD);
    note(T('놓고 온 지진계로 재기 위해'), W / 2, H * 0.17, clamp((t - 5) / 0.6), 36);
    L.credit(T(NASA + ' (아폴로 12호 지진계)'));
  } },
  // 31: the shaking did not stop: close to an hour, the Moon rang like a bell.
  { at: 31, draw({ t }) {
    L.sky(1, t);
    const r = framed('seismogram1', [W * 0.06, H * 0.12, W * 0.88, H * 0.5], clamp(t / 0.6));
    figure(T('한 시간 가까이'), T('종처럼 울린 달'), W / 2, H * 0.72, clamp((t - 2) / 0.6), GOLD, 64);
    L.credit(T(NASA + ' (아폴로 12호 상승단 충돌 지진 기록)'));
  } },
  // 32: on Earth it would have died away much sooner: the Moon's inside is very different.
  { at: 32, draw({ t }) {
    L.sky(1, t);
    const x0 = W * 0.12, w = W * 0.76, k = clamp(t / 4);
    note(T('지구'), W * 0.07, H * 0.26, 1, 40, CYAN); ringing(x0, H * 0.26, w, 90, 3, k, CYAN);
    note(T('달'), W * 0.07, H * 0.52, 1, 40, GOLD); ringing(x0, H * 0.52, w, 90, 25, k, GOLD);
    const c = X(); c.save(); c.globalAlpha = 0.6; c.strokeStyle = '#fff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0, H * 0.68); c.lineTo(x0 + w, H * 0.68); c.stroke(); c.restore();
    note(T('0분'), x0, H * 0.72, 1, 26, DIM); note(T('약 1시간'), x0 + w, H * 0.72, 1, 26, DIM);
    note(T('달 속은 지구와 아주 다르다'), W / 2, H * 0.1, clamp((t - 3) / 0.6), 46, GOLD);
    L.credit(T('그림: 단순하게 그린 것 (실제 기록이 아님)'));
  } },
  // 33: the ringing fed the "hollow alien spaceship" rumour; scientists point to bone-dry, cracked rock.
  { at: 33, draw({ t }) {
    L.sky(1, t);
    const c = X(), mx = W * 0.27, my = H * 0.45, R = 190;
    moon(mx, my, R, clamp(t / 0.6));
    c.save(); c.globalAlpha = clamp((t - 0.6) / 0.6) * 0.9; c.fillStyle = '#0b0d14'; c.beginPath(); c.arc(mx, my, R * 0.72, 0, Math.PI * 2); c.fill(); c.restore();
    note(T('?'), mx, my + 30, clamp((t - 1) / 0.6), 120, DIM);
    note(T('「달은 속이 빈 외계인 우주선」'), W * 0.68, H * 0.3, clamp((t - 0.5) / 0.6), 46, DIM);
    const k = clamp((t - 3) / 0.6);
    c.save(); c.strokeStyle = RED; c.lineWidth = 6; c.globalAlpha = k; c.beginPath(); c.moveTo(W * 0.46, H * 0.3); c.lineTo(W * 0.46 + W * 0.44 * k, H * 0.3); c.stroke(); c.restore();
    note(T('과학자들의 설명'), W * 0.68, H * 0.46, clamp((t - 4) / 0.6), 36, CYAN);
    note(T('물기 없이 바싹 마르고 잘게 금이 간 돌'), W * 0.68, H * 0.55, clamp((t - 4.6) / 0.6), 40, GOLD);
    note(T('→ 흔들림이 쉽게 사그라들지 않는다'), W * 0.68, H * 0.64, clamp((t - 5.4) / 0.6), 40, GOLD);
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 34: still working after fifty years: the mirrors of Apollo 11, 14 and 15.
  { at: 34, draw({ t }) {
    cover('retroreflector2', { k: t / 10 });
    box(T('레이저 반사경 · 아폴로 11 · 14 · 15호'), W / 2, H * 0.08, clamp((t - 2) / 0.6), 40);
    L.credit(T(NASA + ' (아폴로 11호 반사경)'));
  } },
  // 35: fire a laser from Earth, the mirror sends it straight back; the round trip gives the distance.
  { at: 35, draw({ t }) {
    cover('laserGoddard1', { k: t / 10, ay: 0.3 });
    topShade(0.7, 0.32);
    note(T('지구에서 쏜 레이저 → 달의 거울 → 다시 지구'), W / 2, H * 0.08, clamp(t / 0.6), 40, GOLD);
    note(T('걸린 시간 → 달까지의 거리'), W / 2, H * 0.17, clamp((t - 3) / 0.6), 38, CYAN);
    L.credit(T(NASA + ' (고다드 우주비행센터에서 달로 쏜 레이저)'));
  } },
  // 36: a corner of three mirrors at right angles sends light back the way it came, from any angle (like a bike reflector).
  { at: 36, draw({ t }) {
    L.sky(1, t);
    const c = X(), cx = W * 0.4, cy = H * 0.5, s = 260, a = clamp(t / 0.6);
    // the corner seen from the front: three faces meeting at the middle
    const P = [[0, -1], [0.87, 0.5], [-0.87, 0.5]].map(([x, y]) => [cx + x * s, cy + y * s]);
    const shades = ['rgba(170,200,235,0.55)', 'rgba(120,150,200,0.55)', 'rgba(90,115,165,0.55)'];
    for (let i = 0; i < 3; i++) {
      const p0 = P[i], p1 = P[(i + 1) % 3], mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
      c.save(); c.globalAlpha = a; c.fillStyle = shades[i]; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(p0[0], p0[1]); c.lineTo(mid[0] + (mid[0] - cx) * 0.15, mid[1] + (mid[1] - cy) * 0.15); c.lineTo(p1[0], p1[1]); c.closePath(); c.fill(); c.stroke(); c.restore();
    }
    // a ray coming in from the top right, bouncing off the three faces and going back out parallel
    const k = clamp((t - 1) / 3), G = 'rgb(120,255,140)';
    const pts = [[W * 0.95, H * 0.12], [cx + 90, cy - 70], [cx - 70, cy + 40], [cx + 30, cy + 110], [W * 0.95 - 60, cy + 110 - 340]];
    let left = k * 4;
    c.save(); c.strokeStyle = G; c.lineWidth = 6; c.lineCap = 'round'; c.shadowColor = G; c.shadowBlur = 12;
    for (let i = 0; i < 4 && left > 0; i++) {
      const f = Math.min(1, left); left -= 1;
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f); c.stroke();
    }
    c.restore();
    note(T('유리 조각마다 세 면이 직각으로'), W * 0.78, H * 0.5, clamp((t - 0.5) / 0.6), 40, CYAN);
    note(T('비스듬히 들어와도 → 온 방향으로'), W * 0.78, H * 0.6, clamp((t - 4) / 0.6), 36, GOLD);
    note(T('= 자전거 뒤 반사판의 원리'), W * 0.78, H * 0.7, clamp((t - 6) / 0.6), 34);
    L.credit(T('그림: 단순하게 그린 것'));
  } },
  // 37: fifty years of measuring: the Moon drifts 3.8 cm a year, about as fast as fingernails grow.
  { at: 37, draw({ t }) {
    L.sky(1, t);
    const ex = W * 0.16, y = H * 0.46, mx = W * 0.7 + W * 0.08 * ease(clamp((t - 1) / 5));
    earth(ex, y, 90, 1); moon(mx, y, 30, 1);
    const c = X(); c.save(); c.strokeStyle = 'rgba(120,255,140,0.8)'; c.lineWidth = 3; c.setLineDash([16, 12]);
    c.beginPath(); c.moveTo(ex + 92, y); c.lineTo(mx - 32, y); c.stroke(); c.restore();
    figure(T('해마다 3.8 cm'), T('지구에서 멀어지는 달'), W / 2, H * 0.72, clamp((t - 2) / 0.6), GOLD, 72);
    note(T('손톱이 자라는 빠르기쯤'), W / 2, H * 0.12, clamp((t - 5) / 0.6), 40, CYAN);
    L.credit(T('그림: 단순하게 그린 것 (크기와 거리는 실제 비율이 아님)'));
  } },
  // 38: flags fading, golf balls lying where they fell, mirrors still returning light.
  { at: 38, draw({ t }) {
    L.sky(1, t);
    framed('aldrinFlag1', [W * 0.03, H * 0.18, W * 0.3, H * 0.52], clamp(t / 0.6), 'saturate(0.3) brightness(1.15)');
    framed('shepard1', [W * 0.35, H * 0.18, W * 0.3, H * 0.52], clamp((t - 1.5) / 0.6));
    framed('retroreflector1', [W * 0.67, H * 0.18, W * 0.3, H * 0.52], clamp((t - 3) / 0.6));
    L.credit(T(NASA));
  } },
  // 39: people are going back; one line on their to-do list: "collect the 50-year-old poo bags". Fade.
  { at: 39, draw({ t, dur }) {
    const out = clamp((dur - t) / 2.5), k = clamp((t - 0.5) / 1);
    if (t < 4) cover('artemisLaunch1', { k: t / 8, alpha: out });
    else cover('earthrise1', { k: (t - 4) / 10, alpha: out });
    shade(0.5 * clamp((t - 4.5) / 0.8) * out);
    const a = clamp((t - 5) / 0.6) * out, x = W * 0.07;
    L.text(T('달 할 일 목록'), x, H * 0.24, { size: 46, align: 'left', color: CYAN, alpha: a });
    [T('□ 깃발 다시 세우기'), T('□ 골프공 찾기'), T('□ 거울 닦기')].forEach((s, i) => L.text(s, x, H * (0.36 + i * 0.1), { size: 42, weight: 600, align: 'left', alpha: a * 0.8 }));
    L.text(T('□ 50년 묵은 똥 봉지 회수'), x, H * 0.66, { size: 52, align: 'left', color: GOLD, alpha: clamp((t - 7.5) / 0.5) * out });
    L.credit(T(t < 4 ? NASA + ' (아르테미스 2호 발사, 2026)' : NASA + ' (아폴로 8호, 지구돋이)'), out);
  } },
];
