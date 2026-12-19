// The long video "달에 두고 온 이삿짐" (moonLeft, 분석 시리즈 2편): what Apollo left on the Moon read as a move-out,
// "humanity went to the Moon to win, not to live"; assets/codex/moonLeft/final-ko.md (84 lines, 이본's voice).
// Drawn by build/promo/long/render.cjs (window.SCENES, one scene per read line). DRAFT layout: a picture or a row of
// framed pictures per line with short words on top; chapter cards ("3. 두고 간 가구") over the first seconds of a chapter.
// Pictures and sources: assets/promo/long/moonLeft/img/SOURCES.md. Generated from a SPEC table (one row per line).
const { W, H, clamp, ease, IMG, GOLD, CYAN } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const has = (n) => !!IMG[n];
const RED = 'rgb(255,120,90)';
const COL = { GOLD, CYAN, RED, '#fff': '#fff' };
const CRED = {"aldrinBoot1": "NASA", "aldrinFlag1": "NASA/Neil Armstrong", "alsep1": "NASA", "apollo13Tv1": "NASA", "apollo15Cover1": "Heritage Auctions / Commons (퍼블릭 도메인)", "apollo15Crew1": "NASA", "apollo1Crew1": "NASA", "artemis2Crew1": "NASA/Josh Valcarcel", "artemisAccords1": "Ravimahiind / Commons (CC0)", "artemisLaunch1": "NASA/Brandon Hancock", "ascentStage1": "NASA/Michael Collins", "dukeFamily1": "NASA", "earthrise1": "NASA/William Anders", "fallenAstronaut1": "NASA", "fallenAstronaut2": "NASA", "fallenAstronaut3": "NASA", "fecalBag1": "NASA", "flagBlown1": "NASA", "gagarin1": "Arto Jousi / Commons (퍼블릭 도메인)", "golfBall1": "NASA", "goodwillDisc1": "NASA", "goodwillKorea1": "NASA", "hammerFeather1": "NASA", "hasselblad1": "NASA/Charles Conrad", "intrepidOrbit1": "NASA", "kennedy1": "NASA", "komarov1": "Valentin Cheredintsev / TASS / Commons (CC BY 4.0)", "laserGoddard1": "NASA/Goddard Space Flight Center", "lmLiftoff1": "NASA", "lmParts1": "NASA", "lroApollo11": "NASA/GSFC/Arizona State University", "lroApollo15a": "NASA/GSFC/Arizona State University", "lroApollo17a": "NASA/GSFC/Arizona State University", "lroFlagShadow16": "NASA/GSFC/Arizona State University", "lroFlagShadow17": "NASA/GSFC/Arizona State University", "moonRocks1": "NASA", "moonSouthPole1": "NASA/GSFC/Arizona State University", "n1Rocket1": "미국 국가정찰국 / Commons (퍼블릭 도메인)", "nasaCatalog1": "NASA", "nasaCatalog2": "NASA", "outerSpaceTreaty1": "ITU / Commons (CC BY 2.0)", "plaque11": "NASA", "retroreflector2": "NASA", "rover1": "NASA", "sampleBox1": "NASA", "saturnVMuseum1": "Jim Evans / Commons (CC BY-SA 4.0)", "schmitt1": "NASA", "seismogram1": "NASA", "shepard1": "NASA/Edgar Mitchell", "shepardGolf1": "NASA"};
const SPEC = {"1": ["c", ["lroApollo11"], [["2023년 봄 · 한국 달 탐사선 다누리", 0.3, "GOLD"]]], "2": ["f", ["lroApollo11", "lroApollo17a"], [["아폴로 11호 자리 · 아폴로 17호 자리", 0.3, "#fff"], ["사람이 떠난 지 반세기", 4, "GOLD"]]], "3": ["g", ["rover1", "plaque11", "dukeFamily1", "fallenAstronaut1", "aldrinFlag1", "retroreflector2"], [["차 · 문패 · 가족사진 · 쓰레기봉투", 0.3, "#fff"]]], "4": ["t", ["aldrinBoot1"], [["다시 올 생각이 없었구나", 1.5, "GOLD"]]], "5": ["c", ["lroApollo17a"], [["달의 빈집", 0.5, "GOLD"]]], "6": ["c", ["goodwillDisc1"], [["이 원판 안에, 눈에 안 보이는 글씨로", 0.5, "GOLD"], ["한국에서 보낸 인사", 2.5, "#fff"]]], "7": ["t", ["earthrise1"], [["달에 두고 온", 0.3, "#fff"], ["이삿짐", 1.0, "GOLD"]]], "8": ["t", ["earthrise1"], [["이사 간 이유", 0.3, "GOLD"], ["살려고 간 것이 아니었다", 1.5, "#fff"]]], "9": ["f", ["gagarin1", "kennedy1"], [["1961년 4월 · 가가린, 첫 우주 비행", 0.3, "#fff"], ["5월 · 케네디 「10년 안에 달로」", 3, "GOLD"]]], "10": ["c", ["kennedy1"], [["목표: 소련보다 먼저", 0.5, "RED"]]], "11": ["t", ["kennedy1"], [["「아폴로는 돈 값을 한다」", 0.3, "#fff"], ["1960년대 대부분의 조사에서 절반 아래", 2, "RED"], ["Launius (2003)", 4, "CYAN"]]], "12": ["t", ["aldrinFlag1"], [["깃발을 꽂고", 0.3, "#fff"], ["증거를 챙겨", 1.3, "#fff"], ["무사히 돌아온다", 2.3, "GOLD"]]], "13": ["f", ["nasaCatalog1", "nasaCatalog2"], [["NASA가 2012년에 낸 짐 목록", 0.3, "GOLD"]]], "14": ["f", ["nasaCatalog2", "hasselblad1", "rover1"], [["적힌 것만 800가지 가까이", 0.3, "GOLD"]]], "15": ["f", ["sampleBox1", "moonRocks1"], [["가져온 것: 월석 382 kg", 0.3, "GOLD"]]], "16": ["t", ["intrepidOrbit1"], [["남긴 것: 약 100톤", 0.3, "RED"], ["(추정 · 일부러 부딪힌 로켓 포함)", 1.5, "#fff"], ["가져온 것: 0.38톤", 3, "GOLD"]]], "17": ["t", ["sampleBox1"], [["수백 배", 0.3, "RED"]]], "18": ["f", ["ascentStage1"], [["돌아오는 배는 작았다", 0.3, "#fff"], ["배낭과 덧신까지 문밖으로", 3, "RED"]]], "19": ["f", ["lmParts1", "lmLiftoff1"], [["윗부분은 타고 돌아오고 · 아랫부분은 달에", 0.3, "GOLD"], ["아폴로 11호 착륙선 · 아폴로 17호 이륙 (TV 화면)", 3, "#fff"]]], "20": ["f", ["rover1"], [["월면차 · 접어서 싣고 간 전기차", 0.3, "GOLD"], ["4대 3,800만 달러 (1971)", 3, "#fff"]]], "21": ["c", ["lroApollo15a"], [["세 번의 임무, 세 대 모두 두고 왔다", 0.5, "GOLD"]]], "22": ["f", ["hasselblad1"], [["필름만 가져왔다", 0.3, "GOLD"], ["카메라는 달에", 2.5, "CYAN"]]], "23": ["f", ["alsep1"], [["일부러 두고 와서 일을 시킨 짐", 0.3, "GOLD"], ["지진계 · 측정 장비", 2.5, "#fff"]]], "24": ["f", ["seismogram1"], [["1977년 9월 30일 · 수신 중단", 0.3, "RED"], ["까닭: 예산", 2.5, "GOLD"]]], "25": ["f", ["plaque11"], [["문패", 0.3, "GOLD"]]], "26": ["c", ["plaque11"], [["「우리는 모든 인류를 위해 평화롭게 왔다」", 0.5, "GOLD"]]], "27": ["c", ["plaque11"], [["서명: 암스트롱 · 콜린스 · 올드린 · 닉슨", 0.3, "#fff"]]], "28": ["f", ["plaque11", "aldrinFlag1"], [["모든 인류를 위해", 0.3, "#fff"], ["이름은 미국", 2, "RED"]]], "29": ["f", ["goodwillDisc1"], [["실리콘 원판 · 지름 약 4 cm", 0.3, "GOLD"], ["73개국 지도자의 인사", 2.5, "#fff"]]], "30": ["f", ["goodwillKorea1"], [["NASA → 미국 국무부 → 각 나라", 0.3, "#fff"], ["73개국 가운데 한국", 3, "GOLD"]]], "31": ["c", ["goodwillDisc1"], [["한국의 인사가 먼저 달에", 0.5, "GOLD"]]], "32": ["f", ["plaque11", "goodwillDisc1"], [["문패는 미국이 · 이웃들의 인사는 발치에", 0.3, "GOLD"]]], "33": ["f", ["flagBlown1"], [["엔진 바람에 쓰러진 첫 깃발", 0.3, "RED"], ["사진: 비슷한 장면 (아폴로 14호 이륙)", 2, "#fff"]]], "34": ["f", ["lroFlagShadow16", "lroFlagShadow17"], [["그림자로 확인된 깃발 (12 · 16 · 17호)", 0.3, "GOLD"], ["색은 하얗게 바랬을 것 (추정)", 3, "CYAN"]]], "35": ["c", ["aldrinFlag1"], [["백기?", 0.8, "#fff"]]], "36": ["f", ["shepard1"], [["앨런 셰퍼드 · 아폴로 14호", 0.3, "GOLD"], ["허락받은 골프공 두 개", 2.5, "#fff"]]], "37": ["f", ["shepardGolf1", "golfBall1"], [["「몇 마일이고 날아간다」", 0.3, "GOLD"], ["실제: 약 22 m · 약 37 m", 3, "CYAN"]]], "38": ["f", ["hammerFeather1"], [["데이브 스콧 · 망치와 깃털", 0.3, "GOLD"], ["똑같이 떨어졌다", 3, "#fff"]]], "39": ["c", ["hammerFeather1"], [["카메라 앞의 실험", 0.3, "#fff"], ["누가 보라고 하는 이사", 2.5, "GOLD"]]], "40": ["c", ["dukeFamily1"], [["찰리 듀크의 가족사진 · 아폴로 16호", 0.3, "GOLD"]]], "41": ["f", ["apollo1Crew1"], [["아폴로 1호 · 훈련 중 화재로 숨진 세 사람", 0.3, "#fff"]]], "42": ["f", ["gagarin1", "komarov1"], [["가가린 · 코마로프", 0.3, "GOLD"], ["두 사람의 아내 → 프랭크 보먼", 2.5, "#fff"]]], "43": ["f", ["apollo1Crew1", "gagarin1", "komarov1"], [["편을 가르지 않은 추모", 0.5, "GOLD"]]], "44": ["f", ["fallenAstronaut2", "fallenAstronaut3"], [["「쓰러진 우주인」 · 숨진 14명의 이름", 0.3, "GOLD"], ["손가락만 한 알루미늄 인형", 3, "#fff"]]], "45": ["f", ["apollo15Crew1"], [["같은 아폴로 15호", 0.5, "#fff"]]], "46": ["f", ["apollo15Crew1", "apollo15Cover1"], [["스콧 · 워든 · 어윈", 0.3, "GOLD"], ["허락 없는 봉투 약 400장", 2.5, "RED"]]], "47": ["f", ["apollo15Cover1"], [["예비 승무원에서 빠짐 · 징계 · 비공개 청문회", 0.3, "RED"], ["셋 다 다시 우주에 못 갔다", 3, "#fff"]]], "48": ["f", ["fallenAstronaut1"], [["복제품 950개 · 개당 750달러 광고", 0.3, "RED"], ["철회 전 한 점 팔림", 2.5, "#fff"]]], "49": ["t", ["fallenAstronaut1"], [["추모는 달에", 0.3, "GOLD"], ["장사는 지구에서", 1.5, "RED"]]], "50": ["f", ["fecalBag1"], [["똥 · 오줌 · 토한 것", 0.3, "RED"]]], "51": ["t", ["nasaCatalog2"], [["흔히 96봉지", 0.3, "#fff"], ["NASA 목록: 63개", 1.8, "GOLD"], ["정확한 봉지 수: 아무도 모름", 3.5, "CYAN"]]], "52": ["t", ["sampleBox1"], [["돌 하나라도 더", 0.5, "GOLD"]]], "53": ["t", ["lroApollo11"], [["이 봉투들은 이제 보호를 받는다", 0.5, "RED"]]], "54": ["f", ["lroApollo11"], [["NASA 권고 (2011)", 0.3, "GOLD"], ["75 m 안으로 들어가지 말 것 · 2 km 안에 내리지 말 것", 2, "#fff"]]], "55": ["t", ["lroApollo11"], [["2020년 미국 법", 0.3, "GOLD"], ["NASA와 일하는 회사는 지키기로 약속", 1.5, "#fff"]]], "56": ["f", ["aldrinBoot1", "lroApollo11"], [["쓰레기 → 유적", 0.5, "GOLD"]]], "57": ["f", ["fecalBag1"], [["열어 보자는 제안", 0.3, "CYAN"], ["반세기를 버틴 세균?", 2.5, "#fff"]]], "58": ["f", ["fecalBag1"], [["똥 봉투 속 살균제", 0.3, "#fff"], ["살아 있다면 → 화성 갈 때 더 조심", 2.5, "GOLD"]]], "59": ["t", ["lroApollo11"], [["지키자 vs 열어 보자", 0.5, "GOLD"]]], "60": ["f", ["outerSpaceTreaty1"], [["1967년 우주 조약 8조", 0.3, "GOLD"], ["보낸 물건은 보낸 나라 것", 2, "#fff"]]], "61": ["t", ["aldrinFlag1"], [["똥 봉투까지 미국 것", 0.5, "GOLD"]]], "62": ["f", ["outerSpaceTreaty1"], [["우주 조약 2조", 0.3, "GOLD"], ["달 땅은 어느 나라 것도 될 수 없다", 2, "#fff"]]], "63": ["t", ["earthrise1"], [["땅은 주인이 없고", 0.3, "#fff"], ["쓰레기는 주인이 있다", 1.5, "GOLD"]]], "64": ["t", ["lroApollo17a"], [["반세기 넘게", 0.3, "#fff"], ["아무도 내리지 않았다", 1.5, "GOLD"]]], "65": ["c", ["kennedy1"], [["목적 달성", 0.5, "GOLD"]]], "66": ["f", ["apollo13Tv1"], [["1970년 4월 13일 · 아폴로 13호", 0.3, "GOLD"], ["3대 방송사: 생중계 안 함", 2, "RED"], ["약 9분 뒤 사고", 5, "#fff"]]], "67": ["f", ["schmitt1"], [["지질학자 해리슨 슈미트 · 아폴로 17호", 0.3, "GOLD"], ["마지막 세 번은 과학 중심", 3, "#fff"]]], "68": ["t", ["saturnVMuseum1"], [["1966년 NASA 59억 달러", 0.3, "#fff"], ["→ 지금 돈 약 84조 원", 1.5, "GOLD"], ["2025년 한국 국방비 61.2조 원", 3.5, "CYAN"]]], "69": ["t", ["sampleBox1"], [["1966년 한국 GDP 약 39억 달러", 0.3, "#fff"], ["< NASA 한 해 예산", 2, "GOLD"], ["+ 베트남 전쟁", 4, "RED"]]], "70": ["f", ["n1Rocket1"], [["소련 달 로켓 N1 · 4번 쏘아 4번 실패", 0.3, "RED"], ["1989년에야 달 계획을 인정", 4, "#fff"]]], "71": ["f", ["saturnVMuseum1"], [["아폴로 18 · 19 · 20호 취소", 0.3, "RED"], ["남은 새턴 V는 박물관에", 2.5, "#fff"]]], "72": ["f", ["retroreflector2", "laserGoddard1"], [["아직 일하는 거울", 0.3, "GOLD"], ["달은 해마다 약 3.8 cm 멀어진다", 3, "#fff"]]], "73": ["f", ["lroApollo11", "laserGoddard1"], [["착륙 조작설?", 0.3, "RED"], ["궤도선 사진 · 다누리 · 중국 관측소", 2.5, "#fff"]]], "74": ["t", ["lroApollo17a"], [["이사는 진짜였다", 0.3, "GOLD"], ["다시 찾아갈 만큼 급하지 않았을 뿐", 1.8, "#fff"]]], "75": ["f", ["artemis2Crew1", "artemisLaunch1"], [["아르테미스 2호 · 2026년 4월", 0.3, "GOLD"], ["첫 착륙 목표: 2028년", 3, "#fff"]]], "76": ["t", ["artemisLaunch1"], [["중국: 2030년까지 달에 사람을", 0.3, "RED"], ["미국: 중국보다 먼저", 2, "GOLD"]]], "77": ["t", ["earthrise1"], [["다시 이사 가는 이유", 0.3, "#fff"], ["이웃이 생겼다", 1.5, "GOLD"]]], "78": ["f", ["artemisAccords1"], [["아르테미스 약정 · 한국 2021년, 10번째 서명", 0.3, "GOLD"]]], "79": ["f", ["moonSouthPole1"], [["새 착륙지: 달의 남극", 0.3, "GOLD"], ["아폴로 옛집과 멀다", 2.5, "#fff"]]], "80": ["g", ["rover1", "aldrinFlag1", "dukeFamily1", "fallenAstronaut1", "retroreflector2", "plaque11"], [["우리가 한 이사", 0.3, "GOLD"]]], "81": ["t", ["aldrinBoot1"], [["이기려고 갔고", 0.3, "#fff"], ["짐을 두고 떠났고", 1.5, "#fff"], ["반세기 동안 내리지 않았다", 3, "RED"]]], "82": ["f", ["dukeFamily1", "fallenAstronaut1", "apollo1Crew1"], [["사람은 사람을 기억하는 짐을 챙겼다", 0.5, "GOLD"]]], "83": ["t", ["lroApollo11"], [["할 일 목록", 0.5, "GOLD"]]], "84": ["end", ["earthrise1"], [["「반세기 묵은 쓰레기봉투 회수」", 0.3, "GOLD"], ["「단, 유적이니 조심해서」", 2, "CYAN"]]]};
const SEC = {"1": "0. 퇴실 날", "8": "1. 이사 간 이유", "13": "2. 짐 목록", "19": "3. 두고 간 가구", "25": "4. 문패", "36": "5. 놀다 간 흔적", "40": "6. 두고 간 편지", "50": "7. 쓰레기봉투", "54": "8. 쓰레기에서 유적으로", "60": "9. 집주인", "64": "10. 연락 두절", "75": "11. 다시 이사 가는 이유"};
const fade = (t, at, d = 0.6) => clamp((t - at) / d);
function topShade(a = 0.6, to = 0.4) {
  const c = X(), g = c.createLinearGradient(0, 0, 0, H * to);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H * to);
}
function framed(n, box, a = 1, k = 0) {
  if (!has(n) || a <= 0) return;
  const im = IMG[n], [bx, by, bw, bh] = box, s = Math.min(bw / im.naturalWidth, bh / im.naturalHeight);
  const w = im.naturalWidth * s, h = im.naturalHeight * s, x = bx + (bw - w) / 2, y = by + (bh - h) / 2, c = X();
  c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 30; c.fillStyle = '#000'; c.fillRect(x, y, w, h); c.restore();
  L.fit(im, { box: [x, y, w, h], cover: true, alpha: a, k, zoom: 0.05 });
  c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.strokeRect(x, y, w, h); c.restore();
  return [x, y, w, h];
}
// A blurred, darkened copy of a picture over the whole frame, so a row of framed pictures does not float on empty sky.
function blurBack(n, t) {
  if (!has(n)) { L.sky(1, t); return; }
  const c = X(); c.save(); c.filter = 'blur(26px) saturate(0.8)';
  L.fit(IMG[n], { k: t / 20, zoom: 0.1, dim: 0.5 });
  c.restore();
  c.save(); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, W, H); c.restore();
}
// The title card over the first seconds (also the thumbnail frame): big words over the gold record.
const THUMB_V = 0;
const THUMBS = [
  [[['달에 버리고 온', '#fff']], [['짐 100톤', '#ffd400']]],
  [[['이기려고', '#fff']], [['갔다', '#ffd400']]],
  [[['똥 봉투도', '#fff']], [['유적입니다', '#ffd400']]],
];
function thumbCard(a) {
  if (a <= 0) return;
  const c = X();
  c.save(); c.globalAlpha = a;
  const g = c.createLinearGradient(0, 0, W * 0.75, 0); g.addColorStop(0, 'rgba(0,0,0,0.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const say = (parts, y, size) => {
    const f = (z) => (L.lang === 'ko' ? `400 ${z}px Jalnan, sans-serif` : `900 ${z}px ${L.font}`);
    c.font = f(size);
    const wAll = parts.reduce((w, [s]) => w + c.measureText(T(s)).width, 0);
    if (wAll > W * 0.56) { size = Math.floor(size * W * 0.56 / wAll); c.font = f(size); }
    c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    let x = 80;
    for (const [s0, col] of parts) { const s = T(s0); c.strokeStyle = '#1a0f00'; c.lineWidth = size * 0.2; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); x += c.measureText(s).width; }
  };
  const [l1, l2] = THUMBS[THUMB_V];
  say(l1, 430, 150);
  say(l2, 650, 210);
  c.restore();
}
// Words: stacked boxes from the top, each fading in at its time.
function words(list, t, y0 = 0.08) {
  list.forEach(([s, at, col], i) => L.text(T(s), W / 2, H * (y0 + i * 0.1), { size: i ? 40 : 46, weight: 700, color: COL[col] || col, alpha: fade(t, at), back: 'rgba(0,0,0,0.6)' }));
}
// A sound wave drawn while a real recording plays.
function wave(t, a = 1) {
  const c = X(); c.save(); c.globalAlpha = a; c.strokeStyle = GOLD; c.lineWidth = 4; c.beginPath();
  for (let x = W * 0.15; x <= W * 0.85; x += 6) {
    const u = (x - W * 0.15) / (W * 0.7), env = Math.sin(Math.PI * u);
    const y = H * 0.5 + env * 90 * Math.sin(x * 0.045 + t * 9) * (0.5 + 0.5 * Math.sin(x * 0.011 - t * 3));
    if (x === W * 0.15) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.stroke(); c.restore();
}
CRED.moonFull1 = 'Gregory H. Revera (CC BY-SA 3.0)';
function credits(imgs, a = 1) {
  const s = [...new Set(imgs.map((n) => CRED[n]).filter(Boolean))].map(T).join(' · ');
  if (s) L.credit(T('사진: ') + s, a);
}
function chapterCard(n, t) {
  const name = SEC[n]; if (!name || n === 1) return;
  const a = clamp((2.6 - t) / 0.6);
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a * 0.85; c.fillStyle = '#05060c'; c.fillRect(0, 0, W, H); c.restore();
  L.text(T('달에 두고 온 이삿짐'), W / 2, H * 0.36, { size: 36, weight: 600, color: CYAN, alpha: a });
  L.text(T(name), W / 2, H * 0.47, { size: 96, weight: 800, color: GOLD, alpha: a });
}
function scene(n) {
  const [kind, imgs, list] = SPEC[n];
  return { at: n, draw({ t, dur }) {
    const tt = n === 1 ? Math.max(0, t - 3) : SEC[n] ? Math.max(0, t - 2.2) : t;
    if (kind === 'c' || kind === 'end') {
      const out = kind === 'end' ? clamp((dur - t) / 2.5) : 1;
      L.sky(1, t);
      const i = Math.min(imgs.length - 1, Math.floor(t / (dur / imgs.length)));
      if (n === 1 && has(imgs[i])) { // the opening: a whole full Moon on the right while the title card shows (the thumbnail frame), then the orbiter photo
        const z = 1 + 0.05 * t / 14, s = H * 1.08 * z;
        const mk = has('moonFull1') ? clamp((t - 3) / 1) : 1;
        if (mk < 1) { const ms = H * 0.56 * (1 + 0.02 * t), c = X(); c.save(); c.globalCompositeOperation = 'lighten'; L.fit(IMG.moonFull1, { box: [W * 0.78 - ms / 2, (H - ms) / 2, ms, ms], cover: false, alpha: out * (1 - mk) }); c.restore(); }
        if (mk > 0) L.fit(IMG[imgs[i]], { box: [W - s * 0.92, (H - s) / 2, s, s], cover: true, alpha: out * mk });
      } else if (has(imgs[i])) L.fit(IMG[imgs[i]], { k: t / 14, zoom: 0.08, alpha: out });
      topShade(0.65, 0.42);
      words(list, tt);
      credits([n === 1 && t < 3.5 && has('moonFull1') ? 'moonFull1' : imgs[i]], out);
    } else if (kind === 'f') {
      blurBack(imgs[0], t);
      const k = imgs.length, gap = W * 0.025, bw = (W * 0.9 - gap * (k - 1)) / k;
      const top = list.length > 1 ? 0.22 : 0.15;
      imgs.forEach((im, j) => framed(im, [W * 0.05 + j * (bw + gap), H * top, bw, H * (0.77 - top)], fade(t, j * 0.5), t / dur));
      words(list, tt, 0.07);
      credits(imgs);
    } else if (kind === 'g') {
      blurBack(imgs[0], t);
      imgs.forEach((im, j) => framed(im, [W * (0.04 + (j % 3) * 0.315), H * (0.2 + Math.floor(j / 3) * 0.29), W * 0.3, H * 0.27], fade(t, j * 0.35)));
      words(list, tt, 0.08);
      credits(imgs.slice(0, 1));
    } else if (kind === 'mosaic') {
      blurBack(imgs[0], t);
      const r = framed(imgs[0], [W * 0.2, H * 0.22, W * 0.6, H * 0.56], 1);
      if (r) { // blocks over the figures' middle, as a newspaper blurred them
        const k = fade(t, 0.8), c = X(), [x, y, w, h] = r, bx = x + w * 0.62, by = y + h * 0.42, bw2 = w * 0.3, bh2 = h * 0.22, s = 18;
        c.save(); c.globalAlpha = k;
        for (let yy = 0; yy < bh2; yy += s) for (let xx = 0; xx < bw2; xx += s) { const v = 150 + ((xx * 7 + yy * 13) % 60); c.fillStyle = `rgb(${v},${v - 20},${v - 40})`; c.fillRect(bx + xx, by + yy, s, s); }
        c.restore();
      }
      words(list, tt, 0.08);
      credits(imgs);
    } else if (kind === 'wave') {
      L.sky(1, t);
      if (imgs[0] && has(imgs[0])) L.fit(IMG[imgs[0]], { k: t / 14, zoom: 0.08, dim: 0.78 });
      wave(t, 0.9);
      words(list, tt, 0.12);
    } else {
      L.sky(1, t);
      if (imgs[0] && has(imgs[0])) { L.fit(IMG[imgs[0]], { k: t / 14, zoom: 0.08, dim: 0.62 }); credits(imgs); }
      list.forEach(([s, at, col], i) => L.text(T(s), W / 2, H * (0.3 + i * 0.13), { size: i ? 60 : 70, weight: 800, color: COL[col] || col, alpha: fade(tt, at) }));
    }
    if (n === 1) thumbCard(clamp((3 - t) / 0.8));
    chapterCard(n, t);
  } };
}
window.SCENES = Object.keys(SPEC).map(Number).sort((a, b) => a - b).map(scene);
