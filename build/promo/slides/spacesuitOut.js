// The Short 우주복 없이 나가면 터질까 (build/promo/spacesuitOut-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Photos: NASA, public domain (THIRD-PARTY.md).
const { ctx, W, H, d, clamp, ease, photo, shade, text, sky, feather, IMG, lang, GOLD } = window.LIB;
const WORDS = {
  ko: { earth: '지구', toBlood: '허파 → 피', vacuum: '진공', outOf: '피 → 허파 → 밖', swell: '붓지만', hold: '피부가 붙잡는다', body: '체온 37°C', boil: '침 같은 물기가 끓는다', out: '정신을 잃기까지', sec: '초', breath: '숨을 참으면', lungHurt: '허파가 다친다', chamber: '나사 존슨 우주센터의 진공 시험실', sameCentre: '(사고가 난 방은 아님)', mask: '비행기 객실에 내려온 산소마스크', maskCredit: '사진: DemonDays64 (CC BY 4.0)', t0: '압력이 사라짐', t15: '쓰러짐', t27: '깨어남', s0: '0초', s15: '15초', s27: '27초' },
  en: { earth: 'Earth', toBlood: 'lungs → blood', vacuum: 'Vacuum', outOf: 'blood → lungs → out', swell: 'It swells,', hold: 'but the skin holds', body: 'Body heat 37°C', out: 'until you pass out', sec: 'seconds', chamber: 'A vacuum chamber at NASA Johnson', sameCentre: '(not the room of the accident)', mask: 'Oxygen masks dropped in a plane cabin', maskCredit: 'Photo: DemonDays64 (CC BY 4.0)', t0: 'pressure lost', t15: 'passed out', t27: 'came to', s0: '0 s', s15: '15 s', s27: '27 s' },
  ja: { earth: '地球', toBlood: '肺 → 血液', vacuum: '真空', outOf: '血液 → 肺 → 外', swell: 'むくんでも', hold: '皮ふがつなぎとめる', body: '体温 37°C', out: '意識を失うまで', sec: '秒', chamber: 'NASAジョンソン宇宙センターの真空試験室', sameCentre: '（事故の部屋ではない）', mask: '飛行機の客室に下りた酸素マスク', maskCredit: '写真：DemonDays64（CC BY 4.0）', t0: '圧力が消える', t15: '倒れる', t27: '意識が戻る', s0: '0秒', s15: '15秒', s27: '27秒' },
  zh: { earth: '地球', toBlood: '肺 → 血液', vacuum: '真空', outOf: '血液 → 肺 → 外面', swell: '会肿起来', hold: '但皮肤兜得住', body: '体温 37°C', out: '到失去意识', sec: '秒', chamber: 'NASA约翰逊航天中心的真空舱', sameCentre: '（不是出事的那间）', mask: '飞机客舱里落下的氧气面罩', maskCredit: '照片：DemonDays64（CC BY 4.0）', t0: '失去气压', t15: '倒下', t27: '恢复意识', s0: '0秒', s15: '15秒', s27: '27秒' },
};
const w = WORDS[lang] ?? WORDS.ko;
const MID = H * 0.5; // the middle of the clear band (28 → 70%)

// A person drawn plainly: head, body, arms, legs; s scales it (the swelling).
function person(cx, cy, s, color, line) {
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = color; ctx.strokeStyle = line; ctx.lineWidth = 3 * d / s; ctx.lineJoin = 'round';
  const u = d;
  ctx.beginPath(); ctx.arc(0, -78 * u, 22 * u, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-30 * u, -52 * u, 60 * u, 80 * u, 22 * u); ctx.fill(); ctx.stroke();
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.roundRect(sx > 0 ? 30 * u : -46 * u, -46 * u, 16 * u, 62 * u, 8 * u); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(sx > 0 ? 4 * u : -26 * u, 22 * u, 22 * u, 70 * u, 10 * u); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// One lung, as in part 6: at (x, y), sx = -1 left / 1 right, sc its size.
function lung(x, y, sx, sc, fill) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * sx, sc);
  ctx.beginPath();
  ctx.moveTo(-22 * d, -70 * d);
  ctx.bezierCurveTo(30 * d, -85 * d, 50 * d, 40 * d, 30 * d, 80 * d);
  ctx.bezierCurveTo(0, 95 * d, -40 * d, 80 * d, -38 * d, 40 * d);
  ctx.bezierCurveTo(-40 * d, 0, -40 * d, -55 * d, -22 * d, -70 * d);
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3 * d / sc; ctx.stroke();
  ctx.restore();
}

// The lungs over a blood vessel, with oxygen (blue dots) going into the blood or, in a vacuum,
// out of it: each dot runs its own loop along a path, later dots starting later.
function flow(s, k, vacuum) {
  sky(0.7);
  const cx = W / 2, cy = MID - 40 * d, vy = MID + 105 * d;
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6 * d; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy - 120 * d); ctx.lineTo(cx, cy - 40 * d); ctx.stroke();
  const pale = vacuum ? ease(k * 2) : 0;
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx, cy - 40 * d); ctx.lineTo(cx + sx * 30 * d, cy - 10 * d); ctx.stroke();
    lung(cx + sx * 62 * d, cy + 10 * d, sx, 0.85, `rgba(${Math.round(240 - 50 * pale)},${Math.round(150 + 10 * pale)},${Math.round(160 + 40 * pale)},${0.9 - 0.3 * pale})`);
  }
  // The vessel: a red band under the lungs.
  ctx.strokeStyle = 'rgba(220,60,70,0.9)'; ctx.lineWidth = 16 * d;
  ctx.beginPath(); ctx.moveTo(W * 0.12, vy); ctx.bezierCurveTo(W * 0.35, vy - 30 * d, W * 0.65, vy - 30 * d, W * 0.88, vy); ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const a = (i * 0.618) % 1, side = i % 2 ? 1 : -1;
    const lx = cx + side * (45 + a * 40) * d, ly = cy + ((i * 0.382) % 1 * 90 - 20) * d;
    const bx = cx + side * (40 + a * 60) * d, by = vy - 22 * d;
    const u = clamp((s * 0.45 + a) % 1.4);
    let x, y;
    if (!vacuum) {
      // lungs → down into the vessel → along it
      if (u < 0.5) { const t = ease(u / 0.5); x = lx + (bx - lx) * t; y = ly + (by - ly) * t; }
      else { const t = (u - 0.5) / 0.9; x = bx + side * t * 140 * d; y = by + 4 * d; }
    } else {
      // vessel → up into the lungs → up the windpipe and away
      if (u < 0.45) { const t = ease(u / 0.45); x = bx + (lx - bx) * t; y = by + (ly - by) * t; }
      else if (u < 0.8) { const t = (u - 0.45) / 0.35; x = lx + (cx - lx) * t; y = ly + (cy - 110 * d - ly) * t; }
      else { const t = (u - 0.8) / 0.6; x = cx + Math.sin(i * 2.3) * 90 * d * t; y = cy - 110 * d - t * 160 * d; }
    }
    ctx.globalAlpha = vacuum && u > 0.8 ? clamp(1 - (u - 0.8) / 0.6) : 1;
    ctx.fillStyle = 'rgb(120,200,255)'; ctx.beginPath(); ctx.arc(x, y, 6 * d, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  text(vacuum ? w.vacuum : w.earth, W / 2, vy + 45 * d, { size: 18, color: '#fff' });
  text(vacuum ? w.outOf : w.toBlood, W / 2, vy + 73 * d, { size: 16, color: vacuum ? 'rgb(255,130,110)' : 'rgb(120,200,255)' });
}

window.PARTS = [
  // 1. McCandless floating free, 1984: full screen below the captions (the photo's top is black space).
  (s, film, k) => { sky(0.6); photo(IMG.mmu, { k, zoom: 0.1, ay: 0.4, box: [0, H * 0.16, W, H * 0.84] }); shade(0.65); },
  // 2. A person swells a little, then stops: the skin holds.
  (s, film, k) => {
    sky(0.8);
    const sw = 1 + 0.1 * ease(k * 1.6);
    const hold = ease((k - 0.55) * 4);
    if (hold > 0) {
      ctx.save(); ctx.globalAlpha = hold; ctx.setLineDash([8 * d, 6 * d]); ctx.strokeStyle = GOLD; ctx.lineWidth = 3 * d;
      ctx.beginPath(); ctx.ellipse(W / 2, MID - 10 * d, 92 * d, 135 * d, 0, 0, 7); ctx.stroke(); ctx.restore();
    }
    person(W / 2, MID + 10 * d, 1.05 * sw, 'rgba(255,190,160,0.95)', 'rgba(255,255,255,0.9)');
    text(w.swell, W / 2, MID + 150 * d, { size: 16, color: '#fff' });
    if (hold > 0) { ctx.globalAlpha = hold; text(w.hold, W / 2, MID + 178 * d, { size: 18, color: GOLD }); ctx.globalAlpha = 1; }
  },
  // 3. A drop of water at body heat, bubbling.
  (s, film, k) => {
    sky(0.8);
    const cx = W / 2, cy = MID + 10 * d, r = 95 * d;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 1.6);
    ctx.bezierCurveTo(cx + r * 0.9, cy - r * 0.5, cx + r, cy + r * 0.2, cx + r, cy + r * 0.35);
    ctx.arc(cx, cy + r * 0.35, r, 0, Math.PI);
    ctx.bezierCurveTo(cx - r, cy + r * 0.2, cx - r * 0.9, cy - r * 0.5, cx, cy - r * 1.6);
    const gr = ctx.createLinearGradient(0, cy - r * 1.6, 0, cy + r * 1.35);
    gr.addColorStop(0, 'rgba(140,200,255,0.55)'); gr.addColorStop(1, 'rgba(60,130,230,0.85)');
    ctx.fillStyle = gr; ctx.fill(); ctx.clip();
    // Bubbles rising, more as the line goes on.
    const n = Math.round(6 + 30 * ease(k * 1.5));
    for (let i = 0; i < n; i++) {
      const seed = (i * 0.618) % 1;
      const rise = (s * (0.25 + seed * 0.3) + seed) % 1;
      const bx = cx + (seed - 0.5) * r * 1.6 + Math.sin(s * 3 + i) * 6 * d;
      const by = cy + r * 1.3 - rise * r * 2.6;
      ctx.beginPath(); ctx.arc(bx, by, (3 + seed * 9) * d * (0.5 + rise), 0, 7);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2 * d; ctx.stroke();
    }
    ctx.restore();
    text(w.body, W / 2, MID + 165 * d, { size: 16 });
  },
  // 4 and 5. The lungs over a blood vessel. On Earth (4) the oxygen in the air left after breathing
  // out still goes from the lungs into the blood; in a vacuum (5) that air escapes and the oxygen
  // goes the wrong way, out of the blood, into the lungs and out by the windpipe.
  (s, film, k) => flow(s, k, false),
  (s, film, k) => flow(s, k, true),
  // 6. Lungs swelling when the breath is held.
  (s, film, k) => {
    sky(0.7);
    const sw = 1 + 0.25 * ease(k * 1.4);
    const hurt = ease((k - 0.5) * 3);
    const cx = W / 2, cy = MID;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6 * d; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy - 120 * d); ctx.lineTo(cx, cy - 40 * d); ctx.stroke();
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(cx, cy - 40 * d); ctx.lineTo(cx + sx * 30 * d, cy - 10 * d); ctx.stroke();
      ctx.save(); ctx.translate(cx + sx * 62 * d, cy + 10 * d); ctx.scale(sw * sx, sw);
      ctx.beginPath();
      ctx.moveTo(-22 * d, -70 * d);
      ctx.bezierCurveTo(30 * d, -85 * d, 50 * d, 40 * d, 30 * d, 80 * d);
      ctx.bezierCurveTo(0, 95 * d, -40 * d, 80 * d, -38 * d, 40 * d);
      ctx.bezierCurveTo(-40 * d, 0, -40 * d, -55 * d, -22 * d, -70 * d);
      ctx.fillStyle = `rgba(${Math.round(240 + 15 * hurt)},${Math.round(150 - 80 * hurt)},${Math.round(160 - 90 * hurt)},0.9)`;
      ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3 * d; ctx.stroke();
      ctx.restore();
    }
  },
  // 7. Oxygen masks dropped in a plane cabin (a real photo; they fell by mistake during boarding).
  (s, film, k) => {
    photo(IMG.maskCabin, { k, zoom: 0.1, ay: 0.35 }); shade(0.7);
    text(w.mask, W / 2, H * 0.64, { size: 14, back: true });
    text(w.maskCredit, W / 2, H * 0.675, { size: 9.5, back: true, color: 'rgba(255,255,255,0.85)' });
  },
  // 8. NASA Johnson's Chamber A: the same centre, not the room of the accident.
  (s, film, k) => {
    photo(IMG.chamber, { k, zoom: 0.08, ay: 0.4 }); shade(0.7);
    text(w.chamber, W / 2, H * 0.62, { size: 13, back: true });
    text(w.sameCentre, W / 2, H * 0.62 + 30 * d, { size: 12, back: true, color: 'rgba(255,255,255,0.85)' });
  },
  // 9. LeBlanc's half minute: the pressure gone at 0 s, down at about 15, awake at about 27.
  (s, film, k) => {
    sky(0.7);
    const x0 = 40 * d, x1 = W - 70 * d, y = MID;
    const X = (t) => x0 + (x1 - x0) * (t / 30);
    const now = 30 * clamp(k / 0.85);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 10 * d;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.strokeStyle = now < 15 ? GOLD : now < 27 ? 'rgb(255,110,90)' : 'rgb(140,220,150)';
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(X(now), y); ctx.stroke();
    const marks = [[0, w.s0, w.t0, '#fff'], [15, w.s15, w.t15, 'rgb(255,130,110)'], [27, w.s27, w.t27, 'rgb(140,220,150)']];
    for (const [t, sec, what, col] of marks) {
      const on = now >= t ? 1 : 0.3;
      ctx.globalAlpha = on;
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(t), y, 11 * d, 0, 7); ctx.fill();
      text(sec, X(t), y - 34 * d, { size: 15, color: '#fff' });
      text(what, X(t), y + 40 * d, { size: 14, color: col });
      ctx.globalAlpha = 1;
    }
  },
  // 10. Back to the man floating free.
  (s, film, k) => { sky(0.6); photo(IMG.mmu, { k: 1 - k, zoom: 0.1, ay: 0.4, box: [0, H * 0.16, W, H * 0.84] }); shade(0.65); },
];
