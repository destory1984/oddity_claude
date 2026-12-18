// The Short 중국이 가져올 소행성 흙, 달 조각일까? (build/promo/kamoMoon-lines.json), drawn by
// build/promo/slides.cjs: one part to each line. Real photos (sources in THIRD-PARTY.md and
// assets/promo/kamoMoon-img/SOURCES.md), copied to assets/promo/shortPhotos/:
// - kmoMoon: the full Moon from Apollo 11 on the way home, AS11-44-6667 (NASA). (DSCOVR's Moon crossing Earth
//   looked wrong to the user, 2026-12-18: "지구 옆을 지나는 달 사진이 이상해".)
// - kmoScope: Kamo'oalewa from CFHT, 2016-04-28, the asteroid tracked so stars streak
//   (Richard Wainscoat/CFHT/CADC, CC BY 4.0).
// - kmoOrbit: 2016 HO3's quasi-satellite loop around Earth (NASA/JPL-Caltech, 2016).
// - kmoBruno: Giordano Bruno crater and its bright rays, from LRO (NASA SVS; NASA/GSFC/ASU).
// - kmoLab: David Scott at a lunar sample glovebox (NASA); kmoRock: Genesis Rock 15415, Apollo 15 (NASA).
// - kmoPair: Earth and the Moon from Galileo, 1992 (NASA/JPL/USGS).
// No CNSA picture: no licence for reuse was found (kamoMoon-img/SOURCES.md).
// Nothing but photos under the bottom 30% or right of 85%; captions in the top 12 → 28%.
const { ctx, W, H, d, clamp, ease, photo, shade, text, IMG, lang, GOLD } = window.LIB;
const CYAN = 'rgb(140,225,255)';
const WORDS = {
  ko: { apollo11: '사진: NASA (아폴로 11호)', fullMoon: '아폴로 11호가 찍은 달',
    cfht: '사진: R. Wainscoat/CFHT (CC BY 4.0)', kamo: '카모오알레와', seen: '2016년, 지구에서 망원경으로 본 모습',
    jpl: '그림: NASA/JPL-Caltech', sun: '해', earth: '지구', loop: '카모오알레와가 도는 길',
    lro: '사진: NASA/GSFC/애리조나 주립대 (LRO)', bruno: '달의 조르다노 브루노 충돌구',
    nasa: '사진: NASA', lab: '아폴로 달 돌을 살피는 과학자', rock: '아폴로 15호가 가져온 달 돌',
    galileo: '사진: NASA/JPL/USGS (갈릴레오 탐사선)', parcel: '택배?', moon: '달' },
  en: { apollo11: 'Image: NASA (Apollo 11)', fullMoon: 'The Moon, photographed by Apollo 11', cfht: 'Image: R. Wainscoat/CFHT (CC BY 4.0)', kamo: 'Kamo\'oalewa', seen: 'Seen from Earth through a telescope in 2016', jpl: 'Illustration: NASA/JPL-Caltech', sun: 'Sun', earth: 'Earth', loop: 'Kamo\'oalewa’s orbit', lro: 'Image: NASA/GSFC/Arizona State University (LRO)', bruno: 'Giordano Bruno crater on the Moon', nasa: 'Image: NASA', lab: 'Scientists examining Apollo Moon rocks', rock: 'Moon rock brought back by Apollo 15', galileo: 'Image: NASA/JPL/USGS (Galileo spacecraft)', parcel: 'Special delivery?', moon: 'Moon' },
  ja: { apollo11: '写真：NASA（アポロ11号）', fullMoon: 'アポロ11号が撮影した月', cfht: '写真：R. Wainscoat/CFHT (CC BY 4.0)', kamo: 'カモオアレワ', seen: '2016年、地上の望遠鏡で見た姿', jpl: 'イラスト：NASA/JPL-Caltech', sun: '太陽', earth: '地球', loop: 'カモオアレワの軌道', lro: '写真：NASA/GSFC/アリゾナ州立大学 (LRO)', bruno: '月のジョルダーノ・ブルーノ・クレーター', nasa: '写真：NASA', lab: 'アポロの月の岩石を調べる科学者', rock: 'アポロ15号が持ち帰った月の岩石', galileo: '写真：NASA/JPL/USGS（ガリレオ探査機）', parcel: '宅配便？', moon: '月' },
  zh: { apollo11: '图片：NASA（阿波罗11号）', fullMoon: '阿波罗11号拍摄的月球', cfht: '图片：R. Wainscoat/CFHT (CC BY 4.0)', kamo: '卡莫奥阿莱瓦', seen: '2016年用地面望远镜看到的样子', jpl: '插图：NASA/JPL-Caltech', sun: '太阳', earth: '地球', loop: '卡莫奥阿莱瓦的轨道', lro: '图片：NASA/GSFC/亚利桑那州立大学 (LRO)', bruno: '月球上的焦尔达诺·布鲁诺撞击坑', nasa: '图片：NASA', lab: '研究阿波罗月球岩石的科学家', rock: '阿波罗15号带回的月岩', galileo: '图片：NASA/JPL/USGS（伽利略探测器）', parcel: '快递？', moon: '月球' },
};
const w = WORDS[lang] ?? WORDS.ko;
const T = (str, x, y, o = {}) => text(str, x, y, { ...o, size: (o.size ?? 14) * 1.35 });
const CX = W * 0.46;
const credit = (s, y = H * 0.685) => T(s, CX, y, { size: 7.5, color: 'rgba(255,255,255,0.75)', back: true });
const black = () => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };
const fade = (k, t, span = 0.08) => ease(clamp((k - t) / span));
const alpha = (a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; fn(); ctx.restore(); };

// A photo drawn so that its point (px, py) sits at the canvas point (cx, cy), scale sc; returns a mapper.
function at(im, px, py, cx, cy, sc) {
  ctx.drawImage(im, cx - px * sc, cy - py * sc, im.naturalWidth * sc, im.naturalHeight * sc);
  return ([x, y]) => [cx + (x - px) * sc, cy + (y - py) * sc];
}
function pointer(label, [x, y], [lx, ly], a = 1, color = '#fff', align = 'center') {
  alpha(a, () => {
    ctx.strokeStyle = color; ctx.lineWidth = 2 * d;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 3.5 * d, 0, 7); ctx.fill();
    T(label, lx, ly - 4 * d, { size: 10, color, back: true, align });
  });
}
function ring(x, y, r, color, a = 1) {
  alpha(a, () => {
    ctx.strokeStyle = color; ctx.lineWidth = 3 * d; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  });
}

window.PARTS = [
  // 1 (title, then the landing): the full Moon from Apollo 11, closing in (the title asks: a piece of the Moon?).
  (s, film, k) => {
    black();
    // The whole disc under the captions: its centre (960, 965) of kmoMoon, radius about 700 px.
    at(IMG.kmoMoon, 960, 965, W * 0.5, H * 0.545, (W * 0.36 / 700) * (1 + 0.06 * k));
    shade(0.8);
    alpha(fade(k, 0.45, 0.1), () => T(w.fullMoon, CX, H * 0.655, { size: 10, back: true }));
    credit(w.apollo11);
  },
  // 2: the asteroid from Earth: a dot in the noise (the asteroid at 408, 274 of kmoScope), circled.
  (s, film, k) => {
    black();
    const m = at(IMG.kmoScope, 408, 274, W * 0.5, H * 0.47, (W / 560) * (1 + 0.35 * ease(k)));
    const [x, y] = m([408, 274]);
    ring(x, y, 40 * d, GOLD, fade(k, 0.2, 0.1));
    alpha(fade(k, 0.2, 0.1), () => T(w.kamo, x, y + 58 * d, { size: 12, color: GOLD, back: true }));
    alpha(fade(k, 0.4, 0.1), () => T(w.seen, CX, H * 0.63, { size: 9, back: true }));
    shade(0.8);
    credit(w.cfht);
  },
  // 3: JPL's orbit picture: the Sun, Earth, and the loop around Earth (Sun 764, 341; Earth 1311, 464).
  (s, film, k) => {
    black();
    const sc = (W / 1250) * (1 + 0.3 * ease(k));
    const m = at(IMG.kmoOrbit, 1080, 420, W * 0.5, H * 0.47, sc);
    const a = fade(k, 0.12, 0.1);
    pointer(w.sun, m([764, 341]), [m([764, 341])[0], H * 0.36], a, GOLD);
    pointer(w.earth, m([1311, 464]), [W * 0.3, H * 0.56], fade(k, 0.3, 0.1), CYAN, 'left');
    pointer(w.loop, m([1395, 360]), [W * 0.62, H * 0.33], fade(k, 0.5, 0.1), GOLD);
    shade(0.8);
    credit(w.jpl);
  },
  // 4: Giordano Bruno crater and its rays on the Moon, closing in.
  (s, film, k) => {
    black();
    photo(IMG.kmoBruno, { k, zoom: 0.3, ax: 0.5, ay: 0.5, box: [0, H * 0.3, W, H * 0.42] });
    shade(0.85);
    alpha(fade(k, 0.3, 0.1), () => T(w.bruno, CX, H * 0.63, { size: 10, color: GOLD, back: true }));
    credit(w.lro);
  },
  // 5: the lab, then the Apollo 15 rock.
  (s, film, k) => {
    black();
    const box = [0, H * 0.3, W, H * 0.38];
    photo(IMG.kmoLab, { k, zoom: 0.08, box });
    photo(IMG.kmoRock, { k, zoom: 0.08, box, alpha: fade(k, 0.5, 0.12), ay: 0.6 });
    shade(0.8);
    const lab = 1 - fade(k, 0.5, 0.12);
    alpha(lab, () => T(w.lab, CX, H * 0.63, { size: 10, back: true }));
    alpha(1 - lab, () => T(w.rock, CX, H * 0.63, { size: 10, back: true }));
    credit(w.nasa);
  },
  // 6: the joke: Earth and the Moon from Galileo, a dotted arrow from the Moon to Earth with a parcel.
  (s, film, k) => {
    black();
    const sc = (H * 0.5) / 2164;
    const m = at(IMG.kmoPair, 850, 1082, W * 0.47, H * 0.48, sc * (1 + 0.06 * k));
    const [mx, my] = m([1391, 1755]), [ex, ey] = m([620, 900]);
    const a = fade(k, 0.25, 0.1);
    alpha(a, () => {
      ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3 * d; ctx.setLineDash([6 * d, 6 * d]);
      const cx = (mx + ex) / 2 + 80 * d, cy = (my + ey) / 2 + 40 * d;
      ctx.beginPath(); ctx.moveTo(mx - 20 * d, my - 30 * d); ctx.quadraticCurveTo(cx, cy, ex + 40 * d, ey + 40 * d); ctx.stroke();
      ctx.restore();
      // The parcel: a small brown box riding the arrow.
      const t = ease(clamp((k - 0.3) / 0.5));
      const px = (1 - t) * (1 - t) * (mx - 20 * d) + 2 * (1 - t) * t * cx + t * t * (ex + 40 * d);
      const py = (1 - t) * (1 - t) * (my - 30 * d) + 2 * (1 - t) * t * cy + t * t * (ey + 40 * d);
      const b = 14 * d;
      ctx.fillStyle = 'rgb(196,150,98)'; ctx.fillRect(px - b, py - b, b * 2, b * 2);
      ctx.strokeStyle = 'rgb(120,86,50)'; ctx.lineWidth = 2 * d; ctx.strokeRect(px - b, py - b, b * 2, b * 2);
      ctx.beginPath(); ctx.moveTo(px, py - b); ctx.lineTo(px, py + b); ctx.stroke();
      T(w.parcel, px + b + 4 * d, py - b - 8 * d, { size: 10, color: GOLD, back: true, align: 'left' });
    });
    shade(0.8);
    credit(w.galileo);
  },
];
