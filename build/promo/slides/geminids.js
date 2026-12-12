// The Short 쌍둥이자리 유성우, 부모가 다르다? (build/promo/geminids-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Parts 1 and 7 are a real photo of Geminids over
// Kitt Peak (KPNO/NOIRLab/NSF/AURA/R. Sparks, iotw2352a, CC BY 4.0); part 5 is Rubens's The Fall of
// Phaeton (National Gallery of Art, CC0); parts 2, 3, 4, 6 and 8 are drawn and marked 그림.
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, shade, text, sky, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,230,255)';
const WORDS = {
  ko: { kitt: '미국 키트피크 천문대 위의 쌍둥이자리 유성우', kittCredit: '사진: KPNO/NOIRLab/NSF/AURA/R. Sparks (CC BY 4.0)',
    drawn: '그림', comet: '혜성', dust: '흘린 먼지', shower: '지구가 지나가면 유성우',
    rock: '3200 파에톤', rockSub: '꼬리 없는 돌덩이 소행성',
    sun: '해', mercury: '수성 궤도', earth: '지구 궤도', hot: '해에 가장 가까울 때 700도 넘게',
    rubens: '루벤스 「파에톤의 추락」 (1605년쯤)', rubensCredit: '미국 국립미술관 (퍼블릭 도메인)',
    stream: '파에톤의 먼지 길', mid: '12월 중순',
    peak: '절정: 12월 14일 밤 11시 무렵', moon: '달은 밤 10시 전에 짐',
    probe: '데스티니 플러스', plan: '2028년 발사 예정 · 2030년쯤 파에톤 곁을 지남' },
  en: { kitt: 'Geminids over Kitt Peak National Observatory, USA', kittCredit: 'Photo: KPNO/NOIRLab/NSF/AURA/R. Sparks (CC BY 4.0)',
    drawn: 'Drawing', comet: 'Comet', dust: 'Dust it sheds', shower: 'Earth passes through: a meteor shower',
    rock: '3200 Phaethon', rockSub: 'A rocky asteroid with no tail',
    sun: 'Sun', mercury: "Mercury's orbit", earth: "Earth's orbit", hot: 'Over 700 °C at its closest to the Sun',
    rubens: 'Rubens, The Fall of Phaeton (about 1605)', rubensCredit: 'National Gallery of Art (public domain)',
    stream: "Phaethon's dust trail", mid: 'Mid-December',
    peak: 'Best: nights of December 13 and 14', moon: 'The Moon sets early',
    probe: 'DESTINY+', plan: 'Launch planned 2028 · passes Phaethon around 2030' },
  ja: { kitt: 'キットピーク天文台（アメリカ）の流星群', kittCredit: '写真：KPNO/NOIRLab/NSF/AURA/R. Sparks (CC BY 4.0)',
    drawn: '絵', comet: '彗星', dust: 'まき散らしたちり', shower: '地球が通ると流星群',
    rock: '3200 フェートン', rockSub: '尾のない岩の小惑星',
    sun: '太陽', mercury: '水星の軌道', earth: '地球の軌道', hot: '太陽に最も近づくと700度以上',
    rubens: 'ルーベンス「パエトンの墜落」（1605年ごろ）', rubensCredit: 'ワシントン・ナショナル・ギャラリー（パブリックドメイン）',
    stream: 'フェートンのちりの道', mid: '12月中旬',
    peak: 'ピーク：12月14日 夜11時ごろ', moon: '月は早く沈む',
    probe: 'DESTINY+', plan: '2028年打ち上げ予定 · 2030年ごろ通過' },
  zh: { kitt: '美国基特峰天文台上空的双子座流星雨', kittCredit: '照片：KPNO/NOIRLab/NSF/AURA/R. Sparks (CC BY 4.0)',
    drawn: '示意图', comet: '彗星', dust: '撒下的尘埃', shower: '地球穿过时：流星雨',
    rock: '3200 法厄同', rockSub: '没有彗尾的岩石小行星',
    sun: '太阳', mercury: '水星轨道', earth: '地球轨道', hot: '最靠近太阳时超过700度',
    rubens: '鲁本斯《法厄同的坠落》（约1605年）', rubensCredit: '美国国家美术馆（公有领域）',
    stream: '法厄同的尘埃带', mid: '12月中旬',
    peak: '极大：12月14日晚上10点左右', moon: '月亮落得早',
    probe: 'DESTINY+', plan: '计划2028年发射 · 2030年左右飞掠法厄同' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const MID = H * 0.5;
function drawnBadge(x = W * 0.08, y = H * 0.31) { T(w.drawn, x, y, { size: 12, align: 'left', back: true, color: 'rgba(255,255,255,0.9)' }); }
function credit(s, y = H * 0.66) { T(s, W * 0.44, y, { size: 8, color: 'rgba(255,255,255,0.7)' }); }
function focus(im, fx, fy, z = 1, sx = W * 0.45, sy = MID) {
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z;
  const iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  ctx.drawImage(im, clamp(sx - fx * iw, W - iw, 0), clamp(sy - fy * ih, H - ih, 0), iw, ih);
}
const rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
function dot(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function glow(x, y, r, col) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}
// A lumpy grey rock of radius r.
function rock(x, y, r, spin = 0) {
  ctx.fillStyle = 'rgb(120,112,104)'; ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2 + spin, rr = r * (0.82 + 0.18 * rnd(i % 24 + 7)); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.86); }
  ctx.fill();
  for (let i = 0; i < 6; i++) dot(x + (rnd(i + 30) - 0.5) * r, y + (rnd(i + 60) - 0.5) * r * 0.8, r * (0.04 + 0.05 * rnd(i + 90)), 'rgba(70,64,60,0.9)');
}
// Dust strung along a path p(u), u in 0..1, shown up to k.
function dustAlong(p, n, k, col, seed) {
  for (let i = 0; i < n; i++) { const u = rnd(seed + i); if (u > k) continue; const [x, y] = p(u); dot(x + (rnd(seed + i + 400) - 0.5) * 10 * d, y + (rnd(seed + i + 800) - 0.5) * 10 * d, (0.8 + rnd(seed + i + 1200)) * d, col); }
}
const PX = W * 0.44, PY = H * 0.48;

window.PARTS = [
  // 1: Geminids over Kitt Peak, full screen.
  (s, film, k) => { sky(); focus(IMG.gmKitt, 0.45, 0.4, 1 + 0.08 * k); shade(0.7, 0.36); T(w.kitt, W * 0.44, H * 0.62, { size: 11, back: true }); credit(w.kittCredit); },
  // 2: drawn: a comet sheds dust along its path; the Earth runs into it.
  (s, film, k) => {
    sky(0.6); drawnBadge();
    const path = (u) => [W * 0.1 + u * W * 0.68, H * 0.56 - Math.sin(u * Math.PI * 0.8) * H * 0.14];
    dustAlong(path, 500, ease(clamp(k * 1.4)), 'rgba(255,225,170,0.85)', 3);
    const [cx, cy] = path(Math.min(0.98, 0.25 + 0.73 * ease(clamp(k * 1.4))));
    glow(cx, cy, 22 * d, 'rgba(180,230,255,0.9)'); dot(cx, cy, 5 * d, '#fff');
    T(w.comet, cx, cy - 30 * d, { size: 12, color: CYAN, back: true });
    T(w.dust, W * 0.3, H * 0.6, { size: 11, color: GOLD });
    if (k > 0.55) T(w.shower, W * 0.44, H * 0.65, { size: 13, color: GOLD, back: true });
  },
  // 3: drawn: Phaethon, a rock with no tail.
  (s, film, k) => {
    sky(0.6); drawnBadge();
    rock(PX, PY, 70 * d, s * 0.15);
    T(w.rock, PX, PY + 100 * d, { size: 15, color: GOLD, back: true });
    T(w.rockSub, PX, PY + 136 * d, { size: 11.5, color: 'rgba(255,255,255,0.9)' });
  },
  // 4: drawn: Phaethon's long orbit dips inside Mercury's, then it glows hot.
  (s, film, k) => {
    sky(0.5); drawnBadge();
    const sx = W * 0.4, sy = H * 0.48;
    glow(sx, sy, 34 * d, 'rgba(255,220,120,1)'); dot(sx, sy, 12 * d, 'rgb(255,240,190)');
    T(w.sun, sx, sy + 34 * d, { size: 10.5, color: GOLD });
    ctx.lineWidth = 1.5 * d; ctx.setLineDash([4 * d, 5 * d]);
    ctx.strokeStyle = 'rgba(200,200,200,0.6)'; ctx.beginPath(); ctx.arc(sx, sy, 44 * d, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,200,255,0.6)'; ctx.beginPath(); ctx.arc(sx, sy, 112 * d, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    // Phaethon's ellipse: perihelion 0.14 AU against Earth's 1 AU (112 px), focus at the Sun.
    const q = 0.14 * 112 * d, Q = 2.4 * 112 * d * 0.62, a = (q + Q) / 2, c = a - q, b = Math.sqrt(a * a - c * c);
    const ex = sx + c;
    ctx.strokeStyle = 'rgba(255,190,120,0.9)'; ctx.lineWidth = 2 * d; ctx.beginPath(); ctx.ellipse(ex, sy, a, b, 0, 0, 7); ctx.stroke();
    const u = Math.PI * ease(clamp(k * 1.5)), px = ex + a * Math.cos(u), py = sy - b * Math.sin(u);
    const hot = clamp((k - 0.5) * 3);
    if (hot > 0) glow(px, py, 26 * d * hot, 'rgba(255,110,40,0.95)');
    rock(px, py, 9 * d, s);
    T(w.mercury, sx, sy - 54 * d, { size: 9.5, color: 'rgba(220,220,220,0.9)' });
    T(w.earth, sx + 30 * d, sy - 122 * d, { size: 9.5, color: CYAN });
    if (k > 0.55) T(w.hot, W * 0.44, H * 0.65, { size: 12.5, color: 'rgb(255,150,90)', back: true });
  },
  // 5: Rubens's Fall of Phaeton.
  (s, film, k) => { sky(); focus(IMG.gmRubens, 0.55, 0.4, 1 + 0.06 * k); shade(0.7, 0.36); T(w.rubens, W * 0.44, H * 0.62, { size: 11, back: true }); credit(w.rubensCredit); },
  // 6: drawn: the Earth's orbit crosses the dust stream in mid-December.
  (s, film, k) => {
    sky(0.5); drawnBadge();
    const sx = W * 0.44, sy = H * 0.48, r = 100 * d;
    glow(sx, sy, 22 * d, 'rgba(255,220,120,1)'); dot(sx, sy, 8 * d, 'rgb(255,240,190)');
    ctx.strokeStyle = 'rgba(120,200,255,0.6)'; ctx.lineWidth = 1.5 * d; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.stroke();
    const cx0 = sx + Math.cos(-0.62) * r, cy0 = sy + Math.sin(-0.62) * r;
    const path = (u) => { const x = W * 0.2 + u * W * 0.62; return [x, cy0 + (x - cx0) * 0.3]; };
    dustAlong(path, 600, 1, 'rgba(255,200,140,0.8)', 21);
    T(w.stream, W * 0.64, cy0 + (W * 0.64 - cx0) * 0.3 + 30 * d, { size: 11, color: GOLD });
    // The Earth runs round to where the stream crosses its orbit.
    const a0 = -2.2, a1 = -0.62, a = a0 + (a1 - a0) * ease(clamp(k * 1.3));
    const ex = sx + Math.cos(a) * r, ey = sy + Math.sin(a) * r;
    glow(ex, ey, 14 * d, 'rgba(120,200,255,0.8)'); dot(ex, ey, 6 * d, 'rgb(90,160,255)');
    if (k > 0.7) T(w.mid, W * 0.44, H * 0.65, { size: 14, color: CYAN, back: true });
  },
  // 7: Kitt Peak again, with when to look.
  (s, film, k) => {
    sky(); focus(IMG.gmKitt, 0.3, 0.3, 1.15 + 0.06 * k); shade(0.7, 0.36);
    T(w.peak, W * 0.44, H * 0.6, { size: 13, color: GOLD, back: true });
    T(w.moon, W * 0.44, H * 0.64, { size: 11.5, back: true }); credit(w.kittCredit, H * 0.675);
  },
  // 8: drawn: a probe flies past Phaethon.
  (s, film, k) => {
    sky(0.6); drawnBadge();
    rock(W * 0.5, PY, 46 * d, s * 0.2);
    const t = ease(clamp(k * 1.2)), x = W * 0.16 + t * W * 0.62, y = PY - 70 * d + t * 20 * d;
    ctx.fillStyle = 'rgb(220,220,230)'; ctx.fillRect(x - 8 * d, y - 6 * d, 16 * d, 12 * d);
    ctx.fillStyle = 'rgb(60,100,190)'; ctx.fillRect(x - 30 * d, y - 3 * d, 20 * d, 6 * d); ctx.fillRect(x + 10 * d, y - 3 * d, 20 * d, 6 * d);
    T(w.probe, x, y - 22 * d, { size: 12, color: CYAN, back: true });
    T(w.plan, W * 0.44, H * 0.65, { size: 11, color: 'rgba(255,255,255,0.92)', back: true });
  },
];
