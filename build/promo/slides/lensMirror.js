// The Short 은하 한 조각이 네 번 찍혔다 (build/promo/lensMirror-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. One photo, ESA/Webb's Picture of the Month for
// September 2026 (potm2609a, the cluster MACS J0454.1-0300; ESA/Webb, NASA & CSA, L. Furtak,
// S. Fujimoto; CC BY 4.0; source in THIRD-PARTY.md), 4256 x 4117.
// The four rings stand on images 10.11, 10.12, 10.13 and 10.14 of Meena et al. 2026
// (arXiv:2601.10097, Table 3): one knot of a galaxy at z = 2.91 seen four times. The red needle
// is their system 19 (z = 6.70). Their RA/Dec were put on the photo through its own AVM
// coordinates (Spatial.ReferenceValue/ReferencePixel/Scale, rotation -69.56 degrees).
const { ctx, W, H, d, clamp, ease, text, IMG, GOLD } = window.LIB;
const PW = 4256, PH = 4117;
const KNOTS = [[1769, 1218], [1671, 1260], [1650, 1271], [1633, 1281]];
const ARC = [1700, 1255];
const NEEDLE = [3256, 2690];
const CORE = [2060, 1900];
const MID = [PW / 2, PH / 2];
const FOCUS_Y = H * 0.52; // the point looked at sits a little under the middle (captions above)

// Draw the photo with the point (cx, cy) at the focus, vh of its pixels tall on screen.
function view(cx, cy, vh) {
  const s = H / vh;
  const x0 = W / 2 - cx * s, y0 = FOCUS_Y - cy * s;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(IMG.lensWebb, x0, y0, PW * s, PH * s);
  return ([px, py]) => [x0 + px * s, y0 + py * s, s];
}
function shadeTop() {
  const gr = ctx.createLinearGradient(0, 0, 0, H * 0.36);
  gr.addColorStop(0, 'rgba(0,0,0,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H * 0.36);
}
function ring(x, y, r, a = 1, color = GOLD, width = 2.4) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = color; ctx.lineWidth = width * d; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 8 * d;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.restore();
}
const lerp = (a, b, t) => a + (b - a) * t;
const glerp = (a, b, t) => a * Math.pow(b / a, t); // even zoom speed
const along = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
const CYAN = 'rgb(130,225,255)';
// Rings on the four images of the one knot, coming up one after another from k0 to k1.
function knots(at, k, k0, k1, fade = 1) {
  KNOTS.forEach((p, i) => {
    const [x, y] = at(p);
    const t = clamp((k - k0 - (i * (k1 - k0)) / 4) / ((k1 - k0) / 4));
    ring(x, y, 14 * d * (1.6 - 0.6 * ease(t)), ease(t) * fade, CYAN, 2.6);
  });
}

const V0 = PH, V_CORE = 2700, V_ARC = 1250, V_KNOT = 430, V_TIGHT = 340, V_NEEDLE = 700, V_BOTH = 3900;
window.PARTS = [
  // 1: the whole photo, slowly closing in.
  (s, film, k) => { view(MID[0], MID[1], glerp(V0, 3500, ease(k))); shadeTop(); },
  // 2: in towards the golden crowd at the middle.
  (s, film, k) => { const z = ease(k); const c = along(MID, CORE, z); view(c[0], c[1], glerp(3500, V_CORE, z)); shadeTop(); },
  // 3: over to the orange arc, a ring round it.
  (s, film, k) => {
    const z = ease(clamp(k / 0.7));
    const c = along(CORE, ARC, z);
    const at = view(c[0], c[1], glerp(V_CORE, V_ARC, z));
    const [x, y, sc] = at(ARC);
    ring(x, y, Math.max(70 * d, 300 * sc), clamp((k - 0.55) / 0.2));
    shadeTop();
  },
  // 4: the arc, held and drawing a little closer.
  (s, film, k) => { view(ARC[0], ARC[1], glerp(V_ARC, 1000, ease(k))); shadeTop(); },
  // 5: down into the thin bright thread; the same knot ringed four times.
  (s, film, k) => {
    const z = ease(clamp(k / 0.3));
    const at = view(lerp(ARC[0], 1700, z), lerp(ARC[1], 1250, z), glerp(1000, V_KNOT, z));
    knots(at, k, 0.25, 0.6);
    shadeTop();
  },
  // 6: closer still on the three packed together.
  (s, film, k) => {
    const z = ease(clamp(k / 0.6));
    const at = view(lerp(1700, 1702, z), lerp(1250, 1252, z), glerp(V_KNOT, V_TIGHT, z));
    knots(at, 1, 0, 1);
    shadeTop();
  },
  // 7: across to the thin red needle, far down to the right.
  (s, film, k) => {
    const z = ease(clamp(k / 0.6));
    const c = along([1702, 1252], NEEDLE, z);
    const v = z < 0.5 ? glerp(V_TIGHT, 2400, z * 2) : glerp(2400, V_NEEDLE, z * 2 - 1);
    const at = view(c[0], c[1], v);
    const [x, y, sc] = at(NEEDLE);
    ring(x, y, Math.max(60 * d, 150 * sc), clamp((k - 0.6) / 0.15), 'rgb(255,140,120)');
    shadeTop();
  },
  // 8: back out until both are in sight, each ringed.
  (s, film, k) => {
    const z = ease(clamp(k / 0.6));
    const both = [2478, 1972];
    const c = along(NEEDLE, both, z);
    const at = view(c[0], c[1], glerp(V_NEEDLE, V_BOTH, z));
    const a = clamp((k - 0.45) / 0.2);
    const [x1, y1, sc] = at(ARC), [x2, y2] = at(NEEDLE);
    ring(x1, y1, Math.max(50 * d, 300 * sc), a, CYAN);
    ring(x2, y2, Math.max(40 * d, 150 * sc), a, 'rgb(255,140,120)');
    shadeTop();
  },
  // 9: the whole photo, a hall of mirrors.
  (s, film, k) => { view(MID[0], MID[1], glerp(V_BOTH, V0, ease(clamp(k / 0.8)))); shadeTop(); },
];
