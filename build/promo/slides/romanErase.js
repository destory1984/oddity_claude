// The Short 별이 사라졌는데 성공이라고? (build/promo/romanErase-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Real photos (sources in THIRD-PARTY.md and
// assets/promo/romanErase-img/SOURCES.md), copied to assets/promo/shortPhotos/:
// - rceScope: Roman, artist's picture (NASA Goddard).
// - rceLight: Alcatraz lighthouse at night (Stan Fong, CC BY-SA 3.0); rceFly: a firefly (Terry Priest, CC BY-SA 4.0).
// - rceStar1 → 3: stills of Roman's coronagraph test on Beta Carinae, the starlight dimmed step by step
//   (NASA, JPL, Caltech/IPAC, STScI).
// - rcePlanet: Webb's direct image of the HR 8799 planets, star masked (NASA, ESA, CSA, STScI).
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, photo, shade, text, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,225,255)';
const WORDS = {
  ko: { shot: '로먼이 찍은 밝은 별', dark: '거의 깜깜', masked: '별빛 가리개를 켠 로먼 (그림)', left: '남은 빛: 아주 조금',
    light: '사진: Stan Fong (CC BY-SA 3.0), Terry Priest (CC BY-SA 4.0)', star: '별 = 등대', planet: '행성 = 반딧불이',
    jpl: '영상: NASA, JPL, Caltech/IPAC, STScI', beta: '용골자리 베타 (113광년)', test: '로먼 코로나그래프 시험',
    zero: '알려진 행성: 0', webb: '사진: NASA, ESA, CSA, STScI (제임스 웹)',
    hr: '다른 별의 행성을 직접 찍은 사진 (웹, HR 8799)', goal: '로먼의 목표: 이런 사진', scope: '그림: NASA Goddard' },
  en: { shot: 'A bright star imaged by Roman', dark: 'Almost dark', masked: 'Roman with its starlight blocker on (illustration)', left: 'Very little light left', light: 'Image: Stan Fong (CC BY-SA 3.0), Terry Priest (CC BY-SA 4.0)', star: 'Star = lighthouse', planet: 'Planet = firefly', jpl: 'Video: NASA, JPL, Caltech/IPAC, STScI', beta: 'Beta Carinae (113 light-years)', test: 'Roman coronagraph test', zero: 'Known planets: 0', webb: 'Image: NASA, ESA, CSA, STScI (James Webb)', hr: 'Direct image of planets around another star (Webb, HR 8799)', goal: 'Roman’s goal: images like this', scope: 'Illustration: NASA Goddard' },
  ja: { shot: 'ローマンが撮影した明るい星', dark: 'ほぼ真っ暗', masked: '星の光を隠す装置を使うローマン（図）', left: '残った光：ごくわずか', light: '写真：Stan Fong (CC BY-SA 3.0), Terry Priest (CC BY-SA 4.0)', star: '星＝灯台', planet: '惑星＝ホタル', jpl: '映像：NASA, JPL, Caltech/IPAC, STScI', beta: 'りゅうこつ座ベータ星（113光年）', test: 'ローマンのコロナグラフ試験', zero: '既知の惑星：0', webb: '写真：NASA, ESA, CSA, STScI（ジェイムズ・ウェッブ）', hr: '他の恒星の惑星を直接撮影（ウェッブ、HR 8799）', goal: 'ローマンの目標：こんな写真', scope: 'イラスト：NASA Goddard' },
  zh: { shot: '罗曼拍摄的明亮恒星', dark: '几乎全黑', masked: '开启星光遮挡器的罗曼（插图）', left: '剩余光线：极少', light: '图片：Stan Fong (CC BY-SA 3.0), Terry Priest (CC BY-SA 4.0)', star: '恒星＝灯塔', planet: '行星＝萤火虫', jpl: '视频：NASA, JPL, Caltech/IPAC, STScI', beta: '船底座β星（113光年）', test: '罗曼日冕仪测试', zero: '已知行星：0', webb: '图片：NASA, ESA, CSA, STScI（詹姆斯·韦布）', hr: '直接拍到的系外行星（韦布，HR 8799）', goal: '罗曼的目标：拍出这样的图', scope: '插图：NASA Goddard' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const CX = W * 0.46;
const credit = (s, y = H * 0.685) => T(s, CX, y, { size: 7.5, color: 'rgba(255,255,255,0.75)', back: true });
const black = () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };
const fade = (k, t, span = 0.08) => ease(clamp((k - t) / span));
const alpha = (a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; fn(); ctx.restore(); };
// The coronagraph stills, square, in the middle (left of YouTube's buttons).
const SQ = [W * 0.17, H * 0.31, W * 0.58, W * 0.58];
const frameBox = (a = 1) => alpha(a, () => {
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2 * d; ctx.strokeRect(...SQ);
});

window.PARTS = [
  // 1 (title, then the line): the bright star, then the coronagraph switched on: nearly dark.
  (s, film, k) => {
    black();
    photo(IMG.rceStar1, { k, zoom: 0.04, box: SQ });
    const a = fade(k, 0.35, 0.3);
    photo(IMG.rceStar2, { k, zoom: 0.04, box: SQ, alpha: a });
    photo(IMG.rceStar3, { k, zoom: 0.04, box: SQ, alpha: fade(k, 0.6, 0.25) });
    frameBox();
    T(w.shot, CX, SQ[1] + 14 * d, { size: 8, back: true });
    alpha(fade(k, 0.8, 0.08), () => T(w.dark, CX, SQ[1] + SQ[3] * 0.5, { size: 14, color: GOLD, back: true }));
    shade(0.8);
    credit(w.jpl);
  },
  // 2: the same dark square: the star has no known planets, picked on purpose.
  (s, film, k) => {
    black();
    photo(IMG.rceStar3, { k, zoom: 0.04, box: SQ });
    frameBox();
    alpha(fade(k, 0.15, 0.1), () => T(w.beta, CX, SQ[1] + SQ[3] + 18 * d, { size: 10, color: GOLD, back: true }));
    alpha(fade(k, 0.45, 0.1), () => T(w.zero, CX, SQ[1] + SQ[3] * 0.5, { size: 14, color: GOLD, back: true }));
    shade(0.8);
    credit(w.jpl);
  },
  // 3: Roman with its coronagraph (artist's picture), then the bright star going out again.
  (s, film, k) => {
    black();
    const b = fade(k, 0.45, 0.12);
    photo(IMG.rceScope, { k, zoom: 0.08, box: [0, H * 0.29, W, H * 0.38], alpha: 1 - b });
    alpha(1 - b, () => T(w.masked, CX, H * 0.655, { size: 10, back: true }));
    alpha(b, () => {
      photo(IMG.rceStar1, { k, zoom: 0.04, box: SQ });
      photo(IMG.rceStar3, { k, zoom: 0.04, box: SQ, alpha: fade(k, 0.55, 0.3) });
      frameBox();
      alpha(fade(k, 0.85, 0.08), () => T(w.left, CX, SQ[1] + SQ[3] * 0.5, { size: 14, color: GOLD, back: true }));
    });
    shade(0.8);
    credit(b < 0.5 ? w.scope : w.jpl);
  },
  // 4: the lighthouse (lamp at 832, 538 of rceLight), a firefly in a circle beside the lamp.
  (s, film, k) => {
    black();
    const im = IMG.rceLight, sc = (H / im.naturalHeight) * (1 + 0.08 * k);
    const lx = W * 0.4, ly = H * 0.42;
    ctx.drawImage(im, lx - 832 * sc, ly - 538 * sc, im.naturalWidth * sc, im.naturalHeight * sc);
    alpha(fade(k, 0.35, 0.1), () => {
      const r = W * 0.1, x = lx + W * 0.27, y = ly + H * 0.1;
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
      const f = IMG.rceFly, fs = (r * 2.4) / f.naturalWidth;
      ctx.drawImage(f, x - f.naturalWidth * fs * 0.55, y - f.naturalHeight * fs * 0.6, f.naturalWidth * fs, f.naturalHeight * fs);
      ctx.restore();
      ctx.strokeStyle = 'rgb(200,255,120)'; ctx.lineWidth = 3 * d; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      T(w.planet, x, y + r + 16 * d, { size: 10, color: 'rgb(200,255,120)', back: true });
    });
    alpha(fade(k, 0.15, 0.1), () => T(w.star, lx, ly - 70 * d, { size: 10, color: GOLD, back: true }));
    shade(0.85);
    credit(w.light);
  },
  // 5: Webb's HR 8799 planets: what Roman practises for (slides.cjs dips to black at the end).
  (s, film, k) => {
    black();
    photo(IMG.rcePlanet, { k, zoom: 0.06, box: SQ });
    frameBox();
    T(w.hr, CX, SQ[1] + 14 * d, { size: 8, back: true });
    alpha(fade(k, 0.12, 0.1), () => T(w.goal, CX, SQ[1] + SQ[3] + 18 * d, { size: 11, color: GOLD, back: true }));
    shade(0.8);
    credit(w.webb);
  },
];
