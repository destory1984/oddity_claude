// The long video 「밤의 지구와 함께하는 사티 짐노페디」 (the user, 2026-12-14: "사티의 「짐노페디 좋음. 클래식
// 후보로 올려", "짐노페디 먼저 만들어", "좋아, 이걸로 영상 만들어"; then on the first cut of still photos
// "너무 심심한데", "1,2,3 다 해봐" and, after a lo-fi channel's drawn girl, "응 그렇게 만들어").
// The picture is three layers put together by build/promo/long/window.py:
//   1. NASA's time-lapses from the International Space Station (Crew Earth Observations, public domain),
//      slowed and cross-faded, seen through
//   2. a painted window of the station with a girl in headphones beside it (art/window.png), and
//   3. this script, drawn with OVERLAY=1 on a transparent canvas: the title, the piece, a line for each pass,
//      and a small globe that shows where the station is (each pass's start and end from NASA's notes,
//      joined by a great circle, the dot moving along it as the time-lapse runs).
// The passes are from different nights, put in the order of one night: sunset, cities, lightning, aurora,
// sunrise. Music: Satie's Gymnopédie No. 1, played by the computer from the Mutopia Project score (public
// domain) on the Salamander Grand Piano V3 samples (CC BY 3.0) (assets/promo/long/nightGymnopedie/render.py).
// Sources in THIRD-PARTY.md and assets/promo/long/nightGymnopedie/sources.json.
// assets/codex/nightGymnopedie/final-ko.md holds one empty line, so render.cjs draws no subtitle.
const { W, H, clamp, lerp, GOLD } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;

// The passes, in seconds of the video (the same table as window.py's), each with where it starts and ends.
const PASSES = window.PASSES || [];
const MASK = window.LANDMASK ? Uint8Array.from(atob(window.LANDMASK), (ch) => ch.charCodeAt(0)) : null;
const rad = Math.PI / 180;

// Great circle between two [lat, lon] points, f = 0 → 1.
function gc(a, b, f) {
  const [p1, l1] = [a[0] * rad, a[1] * rad], [p2, l2] = [b[0] * rad, b[1] * rad];
  const v1 = [Math.cos(p1) * Math.cos(l1), Math.cos(p1) * Math.sin(l1), Math.sin(p1)];
  const v2 = [Math.cos(p2) * Math.cos(l2), Math.cos(p2) * Math.sin(l2), Math.sin(p2)];
  const d = Math.acos(clamp(v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2], -1, 1));
  if (d < 1e-6) return a;
  const s1 = Math.sin((1 - f) * d) / Math.sin(d), s2 = Math.sin(f * d) / Math.sin(d);
  const v = [s1 * v1[0] + s2 * v2[0], s1 * v1[1] + s2 * v2[1], s1 * v1[2] + s2 * v2[2]];
  return [Math.atan2(v[2], Math.hypot(v[0], v[1])) / rad, Math.atan2(v[1], v[0]) / rad];
}

// A small globe, centred on c = [lat, lon]: land, the pass's track, the station's dot.
function globe(cx, cy, R, c, pass, f, a) {
  if (a <= 0) return;
  const x = X(), [p0, l0] = [c[0] * rad, c[1] * rad];
  const proj = (lat, lon) => {
    const p = lat * rad, l = lon * rad - l0;
    const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
    return [cx + R * Math.cos(p) * Math.sin(l), cy - R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)), cosc];
  };
  x.save(); x.globalAlpha = a;
  const g = x.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
  g.addColorStop(0, '#1b3a6b'); g.addColorStop(1, '#081428');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
  x.strokeStyle = 'rgba(140,225,255,0.55)'; x.lineWidth = 2; x.stroke();
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip();
  x.fillStyle = 'rgba(150,175,205,0.55)';
  // Land, pixel by pixel from an equirectangular mask (window.py data): each point of the disc is turned back
  // into latitude and longitude and looked up, so coasts that go round the back cannot cut across the disc
  // (the user, 2026-12-14: "지도가 깨졌다").
  if (MASK) {
    const S = Math.ceil(2 * R), img = x.createImageData(S, S), d = img.data;
    const sp0 = Math.sin(p0), cp0 = Math.cos(p0);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = (i + 0.5 - R) / R, v = -(j + 0.5 - R) / R, rr = u * u + v * v;
      if (rr > 1) continue;
      const w = Math.sqrt(1 - rr);
      const lat = Math.asin(v * cp0 + w * sp0), lon = l0 + Math.atan2(u, w * cp0 - v * sp0);
      let mx = Math.floor(((lon / rad + 540) % 360) * 4), my = Math.min(719, Math.floor((90 - lat / rad) * 4));
      const bit = (MASK[(my * 1440 + mx) >> 3] >> (7 - (mx & 7))) & 1;
      if (bit) { const k = (j * S + i) * 4; d[k] = 150; d[k + 1] = 175; d[k + 2] = 205; d[k + 3] = 140 * (0.75 + 0.25 * w); }
    }
    const c = document.createElement('canvas'); c.width = S; c.height = S; c.getContext('2d').putImageData(img, 0, 0);
    x.drawImage(c, cx - R, cy - R);
  }
  // The pass: done part bright, rest faint.
  const N = 60;
  for (const [from, to, st] of [[0, f, 'rgba(255,214,120,0.95)'], [f, 1, 'rgba(255,214,120,0.3)']]) {
    x.strokeStyle = st; x.lineWidth = 3; x.beginPath(); let on = false;
    for (let i = 0; i <= N; i++) {
      const q = gc(pass.from, pass.to, from + (to - from) * i / N), [px, py, z] = proj(q[0], q[1]);
      if (z < 0) { on = false; continue; }
      if (!on) { x.moveTo(px, py); on = true; } else x.lineTo(px, py);
    }
    x.stroke();
  }
  const q = gc(pass.from, pass.to, f), [px, py] = proj(q[0], q[1]);
  x.fillStyle = '#fff'; x.shadowColor = 'rgba(255,214,120,1)'; x.shadowBlur = 14;
  x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill();
  x.restore(); x.restore();
}

// The title card on the first second and a half, which is also the thumbnail (drawn over the painting).
const THUMB = [[[T('밤의 지구와 함께하는'), '#fff']], [[T('사티 '), '#fff'], [T('짐노페디'), '#ffd400']]];
function thumbCard(a) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a;
  const say = (parts, y, size) => {
    const f = (z) => (L.lang === 'ko' ? `400 ${z}px Jalnan, sans-serif` : `900 ${z}px ${L.font}`);
    c.font = f(size); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    let x = 650; // over the window, clear of the girl
    for (const [t, col] of parts) {
      c.strokeStyle = '#0a0f35'; c.lineWidth = size * 0.2; c.strokeText(t, x, y);
      c.fillStyle = col; c.fillText(t, x, y);
      x += c.measureText(t).width;
    }
  };
  say(THUMB[0], 260, 96);
  say(THUMB[1], 420, 150);
  c.restore();
}

function musicTag(at, y) {
  const a = clamp(Math.min(at - 2, 12 - at) / 1.2);
  if (a <= 0) return;
  L.text(T('♪ 사티 · 짐노페디 1번'), 60, y, { size: 28, weight: 600, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: a });
  L.text(T('컴퓨터 연주 · 악보 Mutopia (퍼블릭 도메인) · 피아노 음원 Salamander (CC BY 3.0)'), 60, y + 48, { size: 22, weight: 500, align: 'left', color: 'rgba(255,255,255,0.75)', alpha: a });
}

window.SCENES = [
  { at: 1, draw({ at, dur }) {
    const t = at;
    thumbCard(clamp((1.6 - t) / 0.5));
    musicTag(t, 130);
    const i = PASSES.findIndex((p) => t >= p.t0 && t < p.t1);
    if (i >= 0 && t < dur - 12) {
      const p = PASSES[i], u = (t - p.t0) / (p.t1 - p.t0);
      const fade = clamp(Math.min(t - Math.max(p.t0, 1.6) - 1.5, p.t1 - 2 - t) / 1.5);
      L.text(T(p.place), 60, 70, { size: 32, align: 'left', back: 'rgba(0,0,0,0.5)', alpha: fade, color: GOLD });
      L.text(T('영상: NASA (국제우주정거장 승무원)'), W - 40, 70, { size: 20, weight: 500, align: 'right', back: 'rgba(0,0,0,0.5)', alpha: fade });
      // The globe turns with the station: centred a little behind the dot.
      const q = gc(p.from, p.to, u), cen = gc(p.from, p.to, Math.max(0, u - 0.15));
      globe(W - 190, H - 230, 130, [cen[0] * 0.8, cen[1]], p, u, fade);
      L.text(T('지금 이 근처'), W - 190, H - 70, { size: 22, weight: 600, color: 'rgba(255,255,255,0.8)', alpha: fade });
      const sf = clamp(Math.min(t - Math.max(p.t0, 1.6) - 4, p.t1 - 4 - t) / 1.5);
      if (sf > 0) L.text(T(p.say), W / 2 - 120, H - 60, { size: 40, weight: 600, back: 'rgba(0,0,0,0.55)', alpha: sf });
    } else if (t >= dur - 12) {
      const u = t - (dur - 12);
      const c = X(); c.save(); c.fillStyle = `rgba(0,0,0,${0.55 * clamp(u / 3)})`; c.fillRect(0, 0, W, H); c.restore();
      const a = clamp((u - 1.5) / 2);
      L.text('Space Oddity', W / 2, H * 0.42, { size: 84, weight: 800, alpha: a });
      L.text(T('할머니의 수첩'), W / 2, H * 0.53, { size: 56, hand: true, color: GOLD, alpha: a });
      L.text(T('구글 플레이에서 찾아보세요'), W / 2, H * 0.64, { size: 32, weight: 600, alpha: a });
    }
  } },
];
