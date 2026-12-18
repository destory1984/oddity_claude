// The long video "인류가 외계인에게 낸 자기소개서" (goldenRecord, 분석 시리즈 1편): the Voyager Golden Record,
// assets/codex/goldenRecord/final-ko.md (82 lines, 이본's voice; real NASA greeting recordings joined into lines 34, 35, 38, 82).
// Drawn by build/promo/long/render.cjs (window.SCENES, one scene per read line). DRAFT layout: a picture or a row of
// framed pictures per line with short words on top; chapter cards ("3. 인사말") over the first seconds of a chapter.
// Pictures and sources: assets/promo/long/goldenRecord/img/SOURCES.md.
const { W, H, clamp, ease, IMG, GOLD, CYAN } = L;
const X = () => L.ctx;
const T = (s) => (L.TR && L.TR[s] && L.TR[s][L.lang]) || s;
const has = (n) => !!IMG[n];
const RED = 'rgb(255,120,90)';
const COL = { GOLD, CYAN, RED, '#fff': '#fff' };
const CRED = {"bach1": "Elias Gottlob Haussmann / Commons (퍼블릭 도메인)", "beethoven1": "Joseph Karl Stieler / Commons (퍼블릭 도메인)", "beethoven2": "Beethoven in 1823, portrait by Ferdinand Georg Waldmüller (late portrait)", "chuckBerry1": "Chuck Berry, 1957 publicity photo", "cornell1": "P. Hughes / Commons (CC BY 4.0)", "cornell2": "颐园居 / Commons (CC BY 4.0)", "cosmosBook1": "Random House (book cover, 1980)", "drake1": "Raphael Perrino / Commons (CC BY 2.0)", "druyan1": "Bob Lee / Commons (CC BY 2.0)", "druyan2": "Ann Druyan at home in 2025", "ferris1": "Timothy Ferris in 2009 (producer of the record)", "gliese445a": "NASA/Caltech/Palomar", "guqin1": "A guqin (Lingfeng Shenyun, Zhongni form)", "lightDay1": "NASA/Bill Ingalls", "lomax1": "Alan Lomax playing guitar at the Mountain Music Festival, Asheville (1940s)", "mozart1": "Mozart, detail of the family portrait by Johann Nepomuk della Croce, about 1780", "nickSagan1": "Aubrey Gemignani / Commons (퍼블릭 도메인)", "paleBlueDot2": "NASA/JPL-Caltech", "pioneer10a": "NASA/ARC", "pioneerJupiter1": "NASA/ARC", "pioneerLaunch1": "NASA", "plaque1": "NASA/TRW", "plaque2": "NASA/ARC", "plaque3": "Designed by Carl Sagan and Frank Drake. Artwork prepared by Linda Salzman Sagan. Photograph by NASA Ames Resea", "plaqueDrawing1": "Vectors by Oona Räisänen (Mysid), design by Carl Sagan and Frank Drake, art by Linda Salzman Sagan / Commons (", "posterStarTrek1": "Paramount Pictures (poster art by Bob Peak)", "posterStarman1": "Columbia Pictures", "recordCover1": "NASA/JPL-Caltech", "recordCover2": "NASA/JPL-Caltech", "recordCover3": "NASA/JPL / Commons", "recordCover4": "NASA on The Commons / Commons", "recordCoverDiagram1": "NASA/JPL / Commons", "recordDisc1": "NASA/JPL-Caltech", "recordDisc2": "NASA/JPL-Caltech", "recordDisc3": "NASA / Commons", "recordEtch2": "NASA/JPL-Caltech", "recordMount1": "NASA/JPL-Caltech", "recordPic10": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic11": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic12": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic13": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic14": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic15": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic16": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic17": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic19": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic2": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic3": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic4": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic5": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordPic6": "골든 레코드에 실린 사진 (NASA/JPL 갤러리)", "recordingSession1": "NASA/JPL-Caltech", "recordingSession2": "NASA/JPL-Caltech", "sagan1": "NASA/JPL / Commons", "sagan2": "NASA/JPL-Caltech / Commons", "sagan3": "NASA / Commons", "sagan4": "Kenneth C. Zirkel / Commons (CC BY-SA 4.0)", "stravinsky1": "Igor Stravinsky, Bain News Service photo (Library of Congress)", "unAssembly1": "Patrick Gruban, cropped and downsampled by Pine / Commons (CC BY-SA 2.0)", "unHQ2": "Jdforrester / Commons (CC BY 4.0)", "voyager1Launch2": "NASA/JPL-Caltech/KSC", "voyager2Launch1": "NASA/JPL-Caltech", "voyagerArt1": "NASA/JPL-Caltech", "voyagerArt2": "NASA/JPL-Caltech", "voyagerArt3": "NASA/JPL-Caltech", "voyagerArt4": "NASA/JPL-Caltech", "voyagerInstruments1": "NASA/JPL-Caltech", "waldheim1": "Bernard Gotfryd / Commons (퍼블릭 도메인)", "waldheim1986b": "Nxr-at / Commons (CC BY-SA 4.0)"};
const SPEC = {"1": ["c", ["recordDisc3"], [["1977년 여름", 0.3, "GOLD"]]], "2": ["c", ["recordCover2"], [["지원자: 인류 전체", 0.3, "#fff"], ["받는 곳: 미정", 2.2, "CYAN"], ["마감: 반년 남짓", 4.2, "GOLD"]]], "3": ["c", ["recordDisc1", "recordCover3"], [["금을 입힌 구리판", 1.5, "GOLD"], ["사진 · 소리 · 음악", 3.5, "#fff"]]], "4": ["f", ["voyager2Launch1", "voyager1Launch2"], [["보이저 2호 · 1977년 8월 20일", 0.5, "#fff"], ["보이저 1호 · 9월 5일", 2.5, "CYAN"]]], "5": ["c", ["voyagerArt4"], [["사람이 만든 물체 가운데 가장 멀리", 0.5, "GOLD"], ["빛으로 하루", 3, "CYAN"]]], "6": ["c", ["recordCover1"], [["고르고 고른 것", 0.5, "GOLD"], ["일부러 감춘 것", 2.5, "RED"]]], "7": ["c", ["recordDisc2"], [["이름만 남은 사람의 한국어 인사", 0.5, "CYAN"]]], "8": ["t", ["recordCover1"], [["인류가 외계인에게 낸", 0.3, "#fff"], ["자기소개서", 1.0, "GOLD"]]], "9": ["f", ["sagan2", "cosmosBook1"], [["칼 세이건 · 코넬 대학교 천문학자", 0.3, "GOLD"], ["『코스모스』 (1980)", 5, "CYAN"]]], "10": ["c", ["sagan3"], [["외계인에게 편지를 써 본 사람", 0.5, "GOLD"]]], "11": ["f", ["pioneer10a", "pioneerLaunch1"], [["보이저의 선배 둘 · 파이어니어 10호 (1972) · 11호 (1973)", 0.3, "GOLD"], ["10호: 처음으로 소행성대를 건너 목성으로 · 11호: 목성 지나 처음으로 토성으로", 6.5, "#fff"]]], "12": ["f", ["pioneerJupiter1", "plaque1"], [["목성의 힘을 빌려 태양계 밖으로", 0.3, "#fff"], ["세이건 + 프랭크 드레이크 → 금속판", 5, "GOLD"]]], "13": ["f", ["plaque2"], [["태양계, 벌거벗은 남녀", 0.3, "#fff"], ["그림: 린다 살츠먼 세이건", 3.5, "GOLD"]]], "14": ["f", ["plaqueDrawing1"], [["「세금으로 우주에 외설물을?」", 0.5, "RED"]]], "15": ["mosaic", ["plaqueDrawing1"], [["지구에서 먼저 모자이크", 1.0, "RED"]]], "16": ["map", ["pioneerMap"], []], "17": ["map", ["overtakeMap"], []], "18": ["f", ["drake1", "druyan1", "ferris1"], [["드레이크 · 린다 · 앤 드루얀 · 티모시 페리스 · 존 롬버그", 0.3, "GOLD"]]], "19": ["f", ["recordingSession1", "recordDisc1"], [["드레이크: 「레코드로 하자」", 1.5, "GOLD"], ["한 시간 넘게 담을 수 있다", 4, "CYAN"]]], "20": ["f", ["recordEtch2", "recordMount1"], [["계획에 없던 손글씨 → 빈 판으로?", 1.5, "RED"], ["세이건이 NASA 수뇌부를 설득", 8, "GOLD"]]], "21": ["c", ["plaque3"], [["흔적: 사진 한 장", 1, "GOLD"]]], "22": ["f", ["recordDisc1", "recordCoverDiagram1"], [["사진 115장도 소리처럼 홈에 새겼다", 0.3, "GOLD"], ["LP 같은 레코드 · 1분에 16⅔바퀴 · 바늘로 튼다", 2.5, "#fff"]]], "23": ["g", ["recordPic17", "recordPic13", "recordPic4", "recordPic16", "recordPic3", "recordPic19"], [["기호 · 행성 · 사람 · 지구의 삶", 0.3, "#fff"]]], "24": ["slot", ["recordPic15"], [["웨인 밀러의 사진", 0.3, "GOLD"], ["벌거벗은 남자와, 아기를 가진 여자", 2, "#fff"]]], "25": ["slot", ["recordPic15"], [["가장 솔직한 사진", 0.5, "CYAN"]]], "26": ["slot", ["recordPic15"], [["NASA: 이 사진은 뺀다", 0.3, "RED"]]], "27": ["slot", ["recordPic2"], [["존 롬버그의 실루엣", 0.3, "GOLD"], ["배 속의 아기", 3, "CYAN"]]], "28": ["f", ["recordPic2"], [["증명사진을 조금 손본 셈", 0.3, "GOLD"]]], "29": ["g", ["recordPic4", "recordPic6", "recordPic11", "recordPic12", "recordPic5", "recordPic3"], [["나머지는 그대로", 0.3, "#fff"]]], "30": ["f", ["unAssembly1"], [["처음 계획: 유엔 대표들의 인사", 0.3, "GOLD"]]], "31": ["c", ["unHQ2"], [["너무 길었다", 0.5, "RED"], ["프랑스 대표는 보들레르의 시", 3, "CYAN"]]], "32": ["f", ["cornell1", "cornell2"], [["코넬 대학교 사람들이 새로 녹음", 0.3, "GOLD"]]], "33": ["t", ["recordingSession2"], [["55개 언어", 0.3, "GOLD"], ["수메르어부터 그때 가장 많이 쓰던 말까지", 2, "#fff"]]], "34": ["f", ["nickSagan1"], [["영어: 6살 닉 세이건", 0.3, "GOLD"], ["실제 녹음 · NASA", 5, "CYAN"]]], "35": ["wave", ["recordDisc3"], [["아모이 말 (중국 남부)", 0.3, "GOLD"], ["실제 녹음 · NASA", 2, "CYAN"]]], "36": ["t", ["recordPic4"], [["「밥은 드셨어요?」", 0.3, "GOLD"]]], "37": ["wave", ["recordDisc3"], [["그리고, 한국어", 0.5, "GOLD"]]], "38": ["wave", ["recordDisc3"], [["「안녕하세요.」", 0.0, "GOLD"], ["실제 녹음 · NASA", 0.5, "CYAN"]]], "39": ["t", ["voyagerArt1"], [["Soon Hee Shin", 0.3, "#fff"], ["신순희", 2.5, "GOLD"], ["어떤 사람이었는지는 알려지지 않았다", 5, "CYAN"]]], "40": ["c", ["voyagerArt1"], [["가장 멀리 간 물체에 실린 한국어", 0.5, "GOLD"], ["「안녕하세요」 한마디", 2.5, "CYAN"]]], "41": ["f", ["recordPic10"], [["특기: 음악", 0.3, "GOLD"], ["27곡 · 1시간 반", 2.5, "#fff"]]], "42": ["f", ["bach1"], [["첫 곡: 바흐", 0.3, "GOLD"], ["♪ 브란덴부르크 협주곡 2번 1악장 (피아노로 옮김)", 1.2, "#fff"]]], "43": ["f", ["beethoven1", "mozart1", "stravinsky1"], [["베토벤 · 모차르트 「밤의 여왕」 · 스트라빈스키 「봄의 제전」", 0.3, "#fff"]]], "44": ["f", ["lomax1"], [["민속음악학자 앨런 로맥스", 0.3, "GOLD"], ["「서양 고전을 줄이고 민속 음악을」", 3, "CYAN"]]], "45": ["f", ["chuckBerry1"], [["척 베리 「조니 B. 구드」", 0.3, "GOLD"], ["로맥스: 「로큰롤은 유치하다」", 2.8, "RED"]]], "46": ["f", ["sagan4"], [["세이건: 「지구에는 청소년이 아주 많습니다」", 0.3, "GOLD"]]], "47": ["f", ["bach1", "chuckBerry1", "beethoven1"], [["바흐와 베토벤 사이에 로큰롤 한 곡", 0.3, "GOLD"]]], "48": ["t", ["recordCover4"], [["자기소개서에 안 쓰는 것", 0.3, "GOLD"], ["실패 · 다툼 · 부끄러운 일", 2, "RED"]]], "49": ["t", ["recordPic6"], [["전쟁 · 굶주림 · 병", 0.3, "RED"], ["없음", 2.5, "#fff"]]], "50": ["t", ["recordPic11"], [["전쟁은 위협으로 읽힐 수 있다", 0.5, "GOLD"]]], "51": ["g", ["recordPic15", "recordPic6", "recordPic11", "recordPic4", "recordPic12", "recordPic16"], [["가장 좋은 얼굴만 담은 자화상", 0.3, "GOLD"]]], "52": ["t", ["recordDisc2"], [["거짓말일까?", 0.3, "RED"], ["자기소개서일까?", 1.8, "GOLD"]]], "53": ["t", ["recordDisc1"], [["무엇을 쓰고 무엇을 뺄지 고르는 손길", 0.3, "#fff"], ["= 되고 싶은 모습", 4, "GOLD"]]], "54": ["f", ["waldheim1"], [["추천인 · 레코드의 첫 음성", 0.3, "GOLD"], ["쿠르트 발트하임 · 유엔 사무총장", 2.5, "#fff"]]], "55": ["f", ["waldheim1986b"], [["1986년: 자서전에서 빠진 발칸 반도 근무", 0.3, "RED"], ["전쟁범죄 가담 증거는 나오지 않았다", 6, "CYAN"]]], "56": ["c", ["voyagerArt3"], [["지금도 지구의 첫인사", 0.5, "GOLD"]]], "57": ["t", ["druyan1"], [["개인사", 0.3, "GOLD"], ["딱 한 줄의 솔직한 고백", 1.5, "#fff"]]], "58": ["f", ["druyan1", "guqin1"], [["1977년 6월 1일", 0.3, "GOLD"], ["고금 곡 「흐르는 물」을 찾았다는 전화", 2.5, "#fff"]]], "59": ["f", ["druyan1", "sagan2"], [["사랑 고백, 그리고 결혼 약속", 0.5, "GOLD"]]], "60": ["f", ["druyan1"], [["이틀 뒤: 뇌파와 심장 소리 1시간", 0.3, "#fff"], ["→ 1분 남짓으로 줄여 실음", 4, "GOLD"]]], "61": ["c", ["voyagerArt4"], [["사랑에 빠진 지 이틀 된 사람의 소리", 0.5, "GOLD"]]], "62": ["f", ["druyan2"], [["1981년 결혼", 0.3, "GOLD"]]], "63": ["t", ["recordCover3"], [["합격 발표", 0.3, "GOLD"]]], "64": ["f", ["recordCoverDiagram1", "recordPic14"], [["펄서 14개로 표시한 태양의 자리", 0.5, "GOLD"]]], "65": ["f", ["gliese445a"], [["약 4만 년 뒤 · 글리제 445", 0.5, "GOLD"], ["그래도 2광년 가까이 떨어진 곳", 5, "CYAN"]]], "66": ["t", ["voyagerArt2"], [["답장을 상상하다", 0.3, "GOLD"]]], "67": ["f", ["posterStarTrek1"], [["「스타 트렉: 더 모션 픽처」 (1979)", 0.3, "GOLD"], ["비저 (V'Ger)", 3, "CYAN"]]], "68": ["t", ["posterStarTrek1"], [["VOYAGER", 0.3, "#fff"], ["V · · · GER", 3, "GOLD"]]], "69": ["f", ["posterStarman1"], [["「스타맨」 (1984)", 0.3, "GOLD"], ["레코드를 받고 찾아온 외계인", 2, "#fff"]]], "70": ["t", ["chuckBerry1"], [["1978년 미국 코미디 프로그램", 0.3, "#fff"], ["외계인의 첫 메시지", 3.5, "GOLD"]]], "71": ["f", ["chuckBerry1"], [["「척 베리를 더 보내 주세요.」", 0, "GOLD"]]], "72": ["f", ["lomax1", "sagan4"], [["세이건의 승리", 0.5, "GOLD"]]], "73": ["c", ["sagan1"], [["읽힐 가능성: 아주 낮다", 0.5, "CYAN"]]], "74": ["c", ["paleBlueDot2"], [["「이 병을 우주의 바다에 띄운다는 것 자체가」", 0.5, "#fff"], ["「희망적인 것을 말해 준다」", 6, "GOLD"]]], "75": ["c", ["recordDisc3"], [["자기소개서는 쓰는 사람을 바꾼다", 0.5, "GOLD"]]], "76": ["g", ["recordPic4", "recordPic3", "recordPic6", "recordPic16", "recordPic11", "recordPic5"], [["1977년의 인류", 0.3, "GOLD"]]], "77": ["map", ["lightDay1"], []], "78": ["f", ["voyagerInstruments1"], [["남은 과학 장비: 2개", 0.5, "GOLD"], ["자기장을 재는 장치 · 주변 가스의 떨림을 듣는 장치", 2.5, "#fff"]]], "79": ["c", ["recordCover4"], [["10억 년 넘게", 0.5, "GOLD"]]], "80": ["f", ["recordEtch2", "recordDisc3"], [["「모든 세계, 모든 시대의 음악가들에게」", 0.8, "GOLD"]]], "81": ["f", ["recordPic10", "beethoven2"], [["마지막 곡: 베토벤 「카바티나」", 0.3, "GOLD"]]], "82": ["end", ["recordDisc3"], [["「안녕하세요.」", 2.5, "GOLD"]]]};
const SEC = {"1": "0. 제출", "9": "1. 작성자들", "22": "2. 증명사진", "30": "3. 인사말", "41": "4. 특기", "48": "5. 경력 사항", "54": "6. 추천인", "57": "7. 개인사", "63": "8. 합격 발표", "73": "9. 맺음"};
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
// Where the two Voyagers are (late 2026) and where they head: a plain map of the Sun, the planets' orbits, the
// edge of the solar wind and the two tracks, to scale in distance (3 px a million... no: 3 px per AU, Earth-Sun distance),
// directions only roughly (Voyager 1 rose north of the planets' plane past Titan, Voyager 2 went south past Neptune).
function voyagerMap(t, dur, mode = 'voyager') {
  L.sky(1, t);
  const c = X(), sx = mode === 'voyager' ? W * 0.24 : W * 0.5, sy = H * 0.4, au = 2.6;
  const orbit = (r, a, col = 'rgba(255,255,255,0.35)', dash = []) => { c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 2; c.setLineDash(dash); c.beginPath(); c.arc(sx, sy, r * au, 0, 7); c.stroke(); c.restore(); };
  const a0 = fade(t, 0.2, 1);
  // the edge of the solar wind (heliopause): both Voyagers crossed it near 120 AU (2012, 2018)
  c.save(); c.globalAlpha = a0 * 0.5; const gr = c.createRadialGradient(sx, sy, 100 * au, sx, sy, 122 * au);
  gr.addColorStop(0, 'rgba(90,140,255,0)'); gr.addColorStop(1, 'rgba(90,140,255,0.22)'); c.fillStyle = gr; c.beginPath(); c.arc(sx, sy, 122 * au, 0, 7); c.fill(); c.restore();
  orbit(120, a0, 'rgba(140,190,255,0.7)', [12, 10]);
  L.text(T('태양풍이 닿는 끝'), sx - 120 * au * 0.62, sy - 120 * au * 0.82, { size: 28, weight: 700, color: 'rgb(150,200,255)', alpha: a0 });
  [[5.2, '목성'], [9.5, '토성'], [19.2, '천왕성'], [30, '해왕성']].forEach(([r, s], i) => { orbit(r, a0); if (i === 3) L.text(T(s), sx, sy + r * au + 22, { size: 22, weight: 600, alpha: a0 * 0.8 }); });
  c.save(); c.globalAlpha = a0; c.fillStyle = '#ffd860'; c.shadowColor = '#ffb000'; c.shadowBlur = 25; c.beginPath(); c.arc(sx, sy, 9, 0, 7); c.fill(); c.restore();
  L.text(T('태양'), sx - 40, sy - 26, { size: 26, weight: 700, color: GOLD, alpha: a0 });
  // one probe: a line out to where it is now, then a dashed arrow on to where it heads. dead: no signal any more.
  const probe = (dist, ang, at, name, far, toward, col, dead = '') => {
    const k = ease(clamp((t - at) / 2.5)), dx = Math.cos(ang), dy = -Math.sin(ang), up = dy < 0;
    const ex = sx + dx * dist * au * k, ey = sy + dy * dist * au * k, al = dx < -0.3 ? 'left' : dx > 0.3 ? 'right' : 'center';
    const lx = ex + (al === 'left' ? 20 : al === 'right' ? -20 : 0);
    c.save(); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(sx + dx * 12, sy + dy * 12); c.lineTo(ex, ey); c.stroke();
    if (k >= 1) {
      const m = clamp((t - at - 2.8) / 1.5), fx = ex + dx * 170 * m, fy = ey + dy * 170 * m;
      c.setLineDash([10, 10]); c.globalAlpha = 0.85; c.beginPath(); c.moveTo(ex, ey); c.lineTo(fx, fy); c.stroke(); c.setLineDash([]);
      if (m > 0.9) { const hx = -dx, hy = -dy; c.fillStyle = col; c.beginPath(); c.moveTo(fx + dx * 18, fy + dy * 18); c.lineTo(fx + hx * 6 - hy * 13, fy + hy * 6 + hx * 13); c.lineTo(fx + hx * 6 + hy * 13, fy + hy * 6 - hx * 13); c.fill(); }
      c.globalAlpha = 1;
      L.text(T(toward), fx + dx * 40, fy + dy * 40 + (up ? -12 : 12), { size: 26, weight: 700, color: col, alpha: clamp(m * 2 - 1), align: al === 'center' ? 'center' : dx < 0 ? 'right' : 'left' });
    }
    c.fillStyle = dead ? '#888' : '#fff'; c.beginPath(); c.arc(ex, ey, 9, 0, 7); c.fill(); c.restore();
    if (k > 0.95) {
      const ta = al === 'center' ? 'center' : dx < 0 ? 'left' : 'right';
      L.text(T(name), lx, ey + (up ? -62 : 46), { size: 34, weight: 800, color: col, align: ta });
      L.text(T(far), lx, ey + (up ? -24 : 84), { size: 26, weight: 600, align: ta });
      if (dead) L.text(T(dead), lx, ey + (up ? 18 : 120), { size: 24, weight: 700, color: RED, align: ta, alpha: fade(t, at + 3.2), back: 'rgba(0,0,0,0.55)' });
    }
  };
  const P10 = [139, Math.PI - 0.12], P11 = [117, -0.15], PCOL = 'rgb(200,200,210)';
  if (mode === 'voyager') {
    probe(173, 0.45, 0.8, '보이저 1호', '지구에서 약 259억 km · 빛으로 하루', '뱀주인자리 쪽으로', GOLD);
    probe(144, -0.6, 2.0, '보이저 2호', '약 216억 km', '공작자리 쪽으로', CYAN);
  } else {
    probe(P10[0], P10[1], 0.8, '파이어니어 10호', '약 213억 km', '황소자리 알데바란 쪽으로', PCOL, '신호 끊김 · 2003년');
    probe(P11[0], P11[1], 2.0, '파이어니어 11호', '약 177억 km', '독수리자리 쪽으로', PCOL, '신호 끊김 · 1995년');
    if (mode === 'overtake') probe(173, 0.45, 3.5, '보이저 1호', '1998년에 10호보다 멀리', '', GOLD);
  }
  const title = mode === 'voyager' ? '보이저는 지금 어디에' : mode === 'overtake' ? '가장 멀리 간 것: 보이저 1호' : '두 선배는 지금 어디에';
  const tx = mode === 'voyager' ? W * 0.8 : W * 0.5;
  L.text(T(title), tx, H * 0.06, { size: 46, weight: 800, color: GOLD, alpha: fade(t, 0.3), back: 'rgba(0,0,0,0.6)' });
  if (mode === 'voyager') {
    L.text(T('2026년 11월'), tx, H * 0.19, { size: 32, weight: 600, alpha: fade(t, 0.6) });
    // New York lit gold when Voyager 1 reached a light-day (17 Nov 2026): a small inset at the end
    const ia = fade(t, Math.max(6, dur - 4.5));
    if (ia > 0) { framed('lightDay1', [W * 0.69, H * 0.42, W * 0.27, H * 0.3], ia); L.text(T('뉴욕은 금빛 불로 축하했다'), W * 0.825, H * 0.76, { size: 26, weight: 700, color: GOLD, alpha: ia }); L.credit(T('사진: NASA/Bill Ingalls · 지도: 단순하게 그린 것 (거리는 비율대로)'), ia); return; }
  }
  L.credit(T('그림: 단순하게 그린 것 (거리는 비율대로, 방향은 대강) · 거리는 2026년 11월 무렵 (파이어니어는 계산값)'), a0);
}
// The title card over the first seconds (also the thumbnail frame): big words over the gold record.
const THUMB_V = 3;
const THUMBS = [
  [[['인류의', '#fff']], [['자기소개서', '#ffd400']]],
  [[['외계인에게', '#fff']], [['「안녕하세요」', '#ffd400']]],
  [[['NASA가 뺀', '#fff']], [['사진 한 장', '#ffd400']]],
  [[['안녕하세요,', '#fff']], [['외계인 여러분', '#ffd400']]],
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
    const wAll = parts.reduce((w, [s]) => w + c.measureText(s).width, 0);
    if (wAll > W * 0.62) { size = Math.floor(size * W * 0.62 / wAll); c.font = f(size); }
    c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    let x = 80;
    for (const [s, col] of parts) { c.strokeStyle = '#1a0f00'; c.lineWidth = size * 0.2; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); x += c.measureText(s).width; }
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
function credits(imgs, a = 1) {
  const s = [...new Set(imgs.map((n) => CRED[n]).filter(Boolean))].join(' · ');
  if (s) L.credit(T('사진: ') + s, a);
}
function chapterCard(n, t) {
  const name = SEC[n]; if (!name || n === 1) return;
  const a = clamp((2.6 - t) / 0.6);
  if (a <= 0) return;
  const c = X(); c.save(); c.globalAlpha = a * 0.85; c.fillStyle = '#05060c'; c.fillRect(0, 0, W, H); c.restore();
  L.text(T('인류의 자기소개서'), W / 2, H * 0.36, { size: 36, weight: 600, color: CYAN, alpha: a });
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
      if (n === 1 && has(imgs[i])) { // the opening: the record on the right, room for the title on the left
        const z = 1 + 0.05 * t / 14, s = H * 1.08 * z;
        L.fit(IMG[imgs[i]], { box: [W - s * 0.92, (H - s) / 2, s, s], cover: true, alpha: out });
      } else if (has(imgs[i])) L.fit(IMG[imgs[i]], { k: t / 14, zoom: 0.08, alpha: out });
      topShade(0.65, 0.42);
      words(list, tt);
      credits([imgs[i]], out);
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
    } else if (kind === 'slot') {
      // The photo NASA took out (Wayne Miller's, not shown here: still under copyright) as an empty frame in the
      // row of record pictures; it lights up, gets stamped out, and Lomberg's silhouette takes its place (line 27).
      blurBack('recordPic6', t);
      const row = ['recordPic4', 'recordPic6', null, 'recordPic11', 'recordPic5'], bw = W * 0.17, gap = W * 0.022, x0 = (W - (bw * 5 + gap * 4)) / 2, y = H * 0.3, bh = H * 0.42;
      row.forEach((im, j) => { if (im) framed(im, [x0 + j * (bw + gap), y + bh * 0.15, bw, bh * 0.7], 0.55); });
      const sx = x0 + 2 * (bw + gap), c = X();
      if (n === 27) {
        framed('recordPic2', [sx - bw * 0.15, y, bw * 1.3, bh], fade(t, 0.2));
        L.text(T('그 자리에 들어간 그림'), sx + bw / 2, y + bh + 40, { size: 30, weight: 700, color: GOLD, alpha: fade(t, 0.6) });
      } else {
        const glow = n === 25 ? 0.5 + 0.5 * Math.sin(t * 3) : 0.3;
        c.save(); c.fillStyle = 'rgba(255,214,120,0.08)'; c.fillRect(sx - bw * 0.15, y, bw * 1.3, bh);
        c.setLineDash([14, 10]); c.lineWidth = 5; c.strokeStyle = `rgba(255,214,120,${0.5 + glow * 0.5})`; c.strokeRect(sx - bw * 0.15, y, bw * 1.3, bh); c.restore();
        L.text('?', sx + bw / 2, y + bh * 0.42, { size: 150, weight: 800, color: GOLD, alpha: 0.85 });
        L.text(T('웨인 밀러의 사진'), sx + bw / 2, y + bh * 0.78, { size: 28, weight: 700, alpha: 0.9 });
        L.text(T('(저작권 때문에 여기서는 보여 드리지 않습니다)'), sx + bw / 2, y + bh + 40, { size: 24, weight: 500, color: 'rgba(255,255,255,0.7)' });
        if (n === 26) {
          const k = clamp((t - 1) / 0.4);
          if (k > 0) { c.save(); c.globalAlpha = k; c.strokeStyle = RED; c.lineWidth = 12; c.lineCap = 'round';
            c.beginPath(); c.moveTo(sx - bw * 0.1, y + bh * 0.05); c.lineTo(sx + bw * 1.1, y + bh * 0.95); c.moveTo(sx + bw * 1.1, y + bh * 0.05); c.lineTo(sx - bw * 0.1, y + bh * 0.95); c.stroke(); c.restore(); }
        }
      }
      words(list, tt, 0.08);
      credits(row.filter(Boolean).slice(0, 1));
    } else if (kind === 'map') {
      // line 16 opens on the Pioneer plaque ("이 그림 한 장이었습니다", read by 9.1 s) and turns to the map at "두 선배는"
      const cut = imgs[0] === 'pioneerMap' ? 9.5 : 0;
      if (t >= cut - 0.6) voyagerMap(Math.max(0, t - cut), dur - cut, imgs[0] === 'pioneerMap' ? 'pioneer' : imgs[0] === 'overtakeMap' ? 'overtake' : 'voyager');
      if (t < cut) {
        const c = X(); c.save(); c.globalAlpha = clamp((cut - t) / 0.6);
        blurBack('plaque2', t);
        framed('plaque2', [W * 0.15, H * 0.17, W * 0.7, H * 0.62], 1, t / cut);
        words([['외계인에게 보낸 첫 편지 = 이 그림 한 장', 0.3, 'GOLD']], t, 0.07);
        credits(['plaque2']);
        c.restore();
      }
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
