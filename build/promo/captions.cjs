// Draws the promo video's captions and its end card as see-through 1080 x 1920 pictures,
// in the game's own fonts (Pretendard and the hand of Gaegu, served by the dev server).
// Run: node build/promo/captions.cjs <lang>  ->  assets/promo/<lang>/captions/<n>.png
const fs = require('fs');
const path = require('path');
const { chromium, executablePath } = require('./env.cjs');

const DEV = process.env.PROMO_DEV || 'http://localhost:4417/oddity_claude/';
const ROOT = path.join(__dirname, '..', '..', 'assets', 'promo');

// One line for each shot of the cut (build/promo/cut.py CUT), in its order.
const FIRST = {
  ko: {
    earth: '할머니가 적다 만 우주 탐험 수첩',
    fly: '내 손으로 직접 날아서',
    eclipse: '달에서 보는 일식',
    aurora: '오로라 위를 날고',
    apollo: '달에 내리던 순간으로',
    // (The Great Red Spot is not always on the side filmed: the cut of 2026-10-28 had none.)
    jupiter: '목성의 구름 띠를 지나',
    saturn: '토성의 고리까지',
    end: { title: '할머니의 수첩', note: '본격 우주멍 힐링 비행 게임', find: '구글 플레이에서 찾아보세요', store: 'Space Oddity - 할머니의 수첩' },
  },
  en: {
    earth: "Grandma's unfinished space notebook",
    fly: 'Fly there with your own hands',
    naro: 'Watch the launches again',
    aurora: 'Fly over the aurora',
    apollo: 'Be there when Apollo 11 lands',
    jupiter: "Pass Jupiter's Great Red Spot",
    saturn: "Out to Saturn's rings",
    journal: 'Fill all 208 slots',
    end: { title: "Grandma's Notes", note: 'A chill space-gazing flight game', find: 'Find it on Google Play', store: "Space Oddity - Grandma's Notes" },
  },
};
// The "그날로" film (FILM=thatday): the same end card.
const THAT_DAY = {
  ko: {
    dart: '다트가 소행성에 부딪히던 날로',
    hayabusa: '하야부사2와 류구에 내려앉고',
    soho: '태양을 가리면 코로나가 보이고',
    osiris: '베누의 흙을 한 줌 떠 오고',
    herschel: '죽음의 별을 닮은 분화구를 찍고',
    tess: '새 행성을 찾아 하늘을 훑어요',
    end: FIRST.ko.end,
  },
  en: {
    dart: 'Be there the day DART hit an asteroid',
    hayabusa: 'Touch down on Ryugu with Hayabusa2',
    soho: 'Hide the Sun and see its corona',
    osiris: 'Grab a handful of Bennu',
    herschel: "Find the Death Star's crater",
    tess: 'Sweep the sky for new worlds',
    end: FIRST.en.end,
  },
};
// The space-out film (FILM=gaze): the first two shots as in the first film, then what
// space-out is (the user, 2026-10-16: "1,2는 그대로 쓰고, 그 이후는 우주멍에 대해서 소개하는 글").
const GAZE = {
  ko: {
    earth: FIRST.ko.earth,
    fly: FIRST.ko.fly,
    // (Broken by hand: balanced, it fell as "멍때리고 싶을 / 땐 우주멍".)
    spaceout: '멍때리고 싶을 땐\n우주멍',
    // (Was "소라도 숨고, 우주만 남아요": the user, 2026-10-16, "의미 전달 0%"; they picked this.)
    hide: '캐릭터도 숨기고 풍경만 오롯이',
    aurora: '오로라 위에 가만히 떠서',
    jupiter: '목성의 폭풍을 바라보다 보면',
    calm: '그냥 바라만 봐도 돼요',
    // (Still in closed testing: nobody but the testers could find it on Google Play. The
    // user, 2026-10-16: "차라리 출시 준비 중이라고 해라".)
    end: { ...FIRST.ko.end, find: '구글 플레이 출시 준비 중' },
  },
  en: {
    earth: FIRST.en.earth,
    fly: FIRST.en.fly,
    spaceout: 'Want to zone out? Tap "Just looking"',
    hide: 'Hide the character too: just the view',
    aurora: 'Float over the aurora',
    jupiter: "Watch Jupiter's storm go by",
    calm: 'You can just look. That is all',
    end: { ...FIRST.en.end, find: 'Coming soon to Google Play' },
  },
};
// The Shorts of the tour courses (FILM=tour, build/promo/tour.py).
const TOUR = {
  ko: {
    'auroraDrift-1-1': '우주에서 본 오로라',
    'auroraDrift-1-2': '높이 400km,\n우주정거장이 나는 곳',
    'auroraDrift-1-3': '태양에서 온 입자가\n공기와 부딪쳐 빛난다',
    'auroraDrift-1-4': '소리 없는 빛의 커튼',
    'auroraDrift-2-1': '오늘 밤, 오로라 속을\n날아 볼까요',
    'auroraDrift-2-2': '소리 없는 빛의 커튼',
    // 태양계는 어떻게 도는가 (build/promo/orbits.cjs), agreed with the user 2026-11-25.
    'orbits-1-1': '지구는 하루에 한 바퀴,\n스스로 돕니다',
    'orbits-1-2': '축이 늘 같은 쪽을 가리켜\n여름과 겨울이 옵니다',
    'orbits-1-3': '수성은 88일,\n해왕성은 165년에 한 바퀴',
    'orbits-1-4': '해도 멈춰 있지 않습니다.\n행성들은 나선을 그리며 따라갑니다',
    'orbits-1-5': '곁의 별들도 함께 달립니다.\n가장 가까운 별, 알파 센타우리',
    'orbits-1-6': '은하 한가운데에는\n블랙홀 궁수자리 A*.\n수천억 개의 별이 이 중심을 돕니다',
    end: FIRST.ko.end,
    // (The course's own last words above, in place of the note: the user, 2026-11-25,
    // missing them: "오늘 밤에도 우리는 초속 230km로 은하를 달립니다 이거 어디감?", "넣어".)
    'end-orbits': { ...FIRST.ko.end, lead: '오늘 밤에도 우리는\n초속 230km로\n은하를 달립니다', note: '' },
  },
  en: {
    'auroraDrift-1-1': 'The aurora, seen from space',
    'auroraDrift-1-2': '400 km up,\nwhere the space station flies',
    'auroraDrift-1-3': 'Particles from the Sun\nset the air glowing',
    'auroraDrift-1-4': 'Silent curtains of light',
    'auroraDrift-2-1': 'Shall we fly\ninto the aurora tonight?',
    'auroraDrift-2-2': 'Silent curtains of light',
    'orbits-1-1': 'The Earth turns once a day,\non its own',
    'orbits-1-2': 'Its axis always points one way:\nso summer and winter come',
    'orbits-1-3': 'Mercury goes round in 88 days,\nNeptune in 165 years',
    'orbits-1-4': 'The Sun does not stand still.\nThe planets follow it in helices',
    'orbits-1-5': 'The stars nearby race along too.\nThe nearest: Alpha Centauri',
    'orbits-1-6': 'At the heart of the galaxy,\nthe black hole Sagittarius A*.\nHundreds of billions of stars go round it',
    end: FIRST.en.end,
    'end-orbits': { ...FIRST.en.end, lead: 'Tonight, too, we race\nthrough the galaxy\nat 230 km a second', note: '' },
  },
  ja: {
    'orbits-1-1': '地球は一日に一回、\n自分で回ります',
    'orbits-1-2': '地軸がいつも同じ向きを指すから\n夏と冬が来ます',
    'orbits-1-3': '水星は88日、\n海王星は165年で一周',
    'orbits-1-4': '太陽も止まってはいません。\n惑星たちはらせんを描いて\nついていきます',
    'orbits-1-5': '近くの星々も一緒に駆けています。\nいちばん近い星、\nアルファ・ケンタウリ',
    'orbits-1-6': '銀河の真ん中には\nブラックホール、いて座A*。\n数千億の星がこの中心を回ります',
    'end-orbits': { title: 'おばあちゃんの手帳', note: '', find: 'Google Play で探してみてください', store: 'Space Oddity: おばあちゃんの手帳', lead: '今夜も私たちは\n秒速230kmで\n銀河を駆けています' },
  },
  zh: {
    'orbits-1-1': '地球每天\n自己转一圈',
    'orbits-1-2': '地轴总是指向同一个方向，\n所以有了夏天和冬天',
    'orbits-1-3': '水星88天，\n海王星165年绕一圈',
    'orbits-1-4': '太阳也没有停下来。\n行星们画着螺旋\n跟着它前进',
    'orbits-1-5': '附近的恒星也一起奔跑。\n最近的是半人马座α',
    'orbits-1-6': '银河系的正中央\n是黑洞人马座A*。\n数千亿颗恒星绕着它转',
    'end-orbits': { title: '奶奶的笔记本', note: '', find: '在 Google Play 上搜索', store: 'Space Oddity: 奶奶的笔记本', lead: '今夜，我们也以\n每秒230公里\n在银河中奔驰' },
  },
};
// The Moon Short's lines (build/promo/moon-lines.json: what 하린 says and how its caption
// breaks), one caption a line, the last over the end card.
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'moon-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`moon-1-${i + 1}`] = show; });
  TOUR[lang]['end-moon'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The far side Short's lines (build/promo/sides-lines.json), in the same way.
const SIDES_TITLE = { ko: '<em>달의 뒷면은</em>\n왜 곰보일까', en: "Why Is the Moon's\n<em>Far Side</em>\nSo Pitted?", ja: '<em>月の裏側</em>は\nなぜあばただらけ\nなのか', zh: '<em>月球背面</em>\n为什么坑坑洼洼' };
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'sides-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  // (The film's title first, over the near side: the user, 2026-11-26: "제목이 안 보이네".)
  TOUR[lang]['sides-1-1'] = SIDES_TITLE[lang];
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`sides-1-${i + 2}`] = show; });
  TOUR[lang]['end-sides'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The sunlight Short's lines (build/promo/sunlight-lines.json), in the same way (the user,
// 2026-11-27: "이제 이걸로 쇼츠 만들자", "만들어").
const SUNLIGHT_TITLE = { ko: '<em>햇빛은</em>\n몇 살일까', en: 'How Old Is\n<em>Sunlight</em>?', ja: '<em>日の光</em>は\n何歳？', zh: '<em>阳光</em>\n几岁了？' };
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'sunlight-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  TOUR[lang]['sunlight-1-1'] = SUNLIGHT_TITLE[lang];
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`sunlight-1-${i + 2}`] = show; });
  TOUR[lang]['end-sunlight'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The Short of 달에는 누가 살까 (build/promo/figures-lines.json), in the same way (the user,
// 2026-11-28: "이제 쇼츠로 만들자", "gpt 자문 받고 만들어").
const FIGURES_TITLE = { ko: '달에는\n<em>누가</em> 살까', en: 'Who Lives on\nthe <em>Moon</em>?', ja: '月には\n<em>誰</em>が住んでいる？', zh: '月亮上\n住着<em>谁</em>？' };
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'figures-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  TOUR[lang]['figures-1-1'] = FIGURES_TITLE[lang];
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`figures-1-${i + 2}`] = show; });
  TOUR[lang]['end-figures'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The Short of 한국 하늘의 붉은 오로라 (build/promo/redAurora-lines.json), in the same way (the
// user, 2026-11-29: "그 방향으로 콘티 만들어", "그대로 만들어").
const RED_AURORA_TITLE = { ko: '한국 하늘에\n<em>오로라</em>?', en: 'An <em>Aurora</em>\nover Korea?', ja: '韓国の空に\n<em>オーロラ</em>？', zh: '韩国上空\n出现<em>极光</em>？' };
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'redAurora-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  TOUR[lang]['redAurora-1-1'] = RED_AURORA_TITLE[lang];
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`redAurora-1-${i + 2}`] = show; });
  TOUR[lang]['end-redAurora'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The Short of 태양이 도는 은하 중심, 거기엔 뭐가 있을까 (build/promo/galaxyHold-lines.json), in
// the same way (the user, 2026-11-30: "그 주제로 콘티 만들어", "그대로 만들어"; the title after
// "제목이 .. 끌리지않아", "은하 중심에는 뭐가 있을까? 뭐 그런 뉘앙스면 좋겠는데", "1번으로 바꿔").
const GALAXY_HOLD_TITLE = { ko: '태양이 도는 <em>은하 중심</em>\n거기엔 뭐가 있을까?', en: 'What Lies at the\n<em>Centre</em> We Circle?', ja: '太陽が回る<em>銀河の中心</em>\nそこには何がある？', zh: '太阳绕着转的<em>银河中心</em>\n那里有什么？' };
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'galaxyHold-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  TOUR[lang]['galaxyHold-1-1'] = GALAXY_HOLD_TITLE[lang];
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`galaxyHold-1-${i + 2}`] = show; });
  TOUR[lang]['end-galaxyHold'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The Short of 은하수는 우리 은하인데, 왜 한쪽에만 보일까 (build/promo/milkyBand-lines.json), in the
// same way (the user, 2026-11-30: "쇼츠 초안도 만들어", "그대로 만들어").
const MILKY_BAND_TITLE = { ko: '은하수는 우리 은하인데\n왜 <em>띠</em>로만 보일까?', en: 'The Milky Way Is Our Galaxy\nWhy Only a <em>Band</em>?', ja: '天の川は銀河なのに\nなぜ<em>帯</em>だけ？', zh: '银河就是我们的银河系\n为什么只是一条<em>带</em>？' };
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'milkyBand-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  TOUR[lang]['milkyBand-1-1'] = MILKY_BAND_TITLE[lang];
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`milkyBand-1-${i + 2}`] = show; });
  TOUR[lang]['end-milkyBand'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The Short of 손가락 하나로 별까지 거리를 잰다고? (build/promo/parallax-lines.json), in the same
// way (the user, 2026-12-01: "그대로 만들어"; retitled 12-02: "제목이 .. 의미가 좀 다가오지않는다", "1번으로 바꿔").
const PARALLAX_TITLE = { ko: '손가락 하나로\n<em>별까지 거리를?</em>', en: 'Measure a Star\n<em>with One Finger?</em>', ja: '指一本で\n<em>星までの距離を？</em>', zh: '一根手指\n<em>测出星星的距离？</em>' };
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'parallax-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  TOUR[lang]['parallax-1-1'] = PARALLAX_TITLE[lang];
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`parallax-1-${i + 2}`] = show; });
  TOUR[lang]['end-parallax'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The Short of 지구를 떠날 땐 110m, 달을 떠날 땐 3m (build/promo/liftoff-lines.json), in the same way
// (the user, 2026-12-01: "이대로 쇼츠용 영상 만들자").
const LIFTOFF_TITLE = { ko: '지구 떠날 땐 <em>2,900톤</em>\n달 떠날 땐 <em>5톤</em>?', en: 'Earth <em>2,900 t</em>\nMoon <em>5 t</em>?', ja: '地球からは<em>2,900トン</em>\n月からは<em>5トン</em>？', zh: '离开地球<em>2900吨</em>\n离开月球<em>5吨</em>？' };
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'liftoff-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  TOUR[lang]['liftoff-1-1'] = LIFTOFF_TITLE[lang];
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`liftoff-1-${i + 2}`] = show; });
  TOUR[lang]['end-liftoff'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The Short of 우주는 커지는데, 무엇 속으로 커질까 (build/promo/expansion-lines.json), in the same way
// (the user, 2026-12-01: "쇼츠로 만들자, 콘티 만들어", "그대로 만들어").
const EXPANSION_TITLE = { ko: '우주는 커지는데\n<em>무엇 속으로</em> 커질까?', en: 'The Universe Grows:\n<em>Into What?</em>', ja: '宇宙は広がる\n<em>何の中へ？</em>', zh: '宇宙在膨胀\n<em>往哪里胀？</em>' };
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'expansion-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  TOUR[lang]['expansion-1-1'] = EXPANSION_TITLE[lang];
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`expansion-1-${i + 2}`] = show; });
  TOUR[lang]['end-expansion'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The Short of 바다는 처음부터 지구에 있었을까 (build/promo/ocean-lines.json), in the same way
// (the user, 2026-12-01: "쇼츠로 만들자", "그대로 만들어").
const OCEAN_TITLE = { ko: '바다는 처음부터\n<em>지구에 있었을까?</em>', en: 'Was the Sea\n<em>Always Here?</em>', ja: '海は最初から\n<em>地球にあった？</em>', zh: '海洋一开始\n<em>就在地球上吗？</em>' };
for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'ocean-lines.json'), 'utf8')))) {
  if (lang === '_') continue;
  TOUR[lang] ??= {};
  TOUR[lang]['ocean-1-1'] = OCEAN_TITLE[lang];
  lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`ocean-1-${i + 2}`] = show; });
  TOUR[lang]['end-ocean'] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
}
// The Shorts of 내 금반지는 별에서 왔을까? and 달은 어떻게 태어났을까? (build/promo/gold-lines.json,
// theia-lines.json), in the same way (the user, 2026-12-01: "금반지, 테이아는 쇼츠로 만들어", "다 고쳐").
const MORE_TITLES = {
  gold: { ko: '내 금반지는\n<em>별에서 왔을까?</em>', en: 'Did My Ring\'s Gold\n<em>Come from the Stars?</em>', ja: '私の金の指輪は\n<em>星から来たの？</em>', zh: '我的金戒指\n<em>来自星星吗？</em>' },
  theia: { ko: '달은 어떻게\n<em>태어났을까?</em>', en: 'How Was\n<em>the Moon Born?</em>', ja: '月はどうやって\n<em>生まれたの？</em>', zh: '月球是\n<em>怎么诞生的？</em>' },
  // (커 보이는 저 달, 사실은 더 작다?: build/promo/moonIllusion-lines.json; the user, 2026-12-02: "1.6%로 고치고 그대로 만들어".)
  moonIllusion: { ko: '커 보이는 저 달\n<em>사실은 더 작다?</em>', en: 'That Big Moon\n<em>Is Actually Smaller?</em>', ja: '大きく見えるあの月\n<em>実は小さい？</em>', zh: '看起来很大的月亮\n<em>其实更小？</em>' },
  // (행성 8개가 전부 같은 방향으로 태양을 도는 이유: build/promo/sameWay-lines.json; the user, 2026-12-03: "A로 해", "응 그대로 만들어".)
  sameWay: { ko: '행성들은 왜\n<em>같은 방향으로 돌까?</em>', en: 'Why Do Planets\n<em>Orbit One Way?</em>', ja: '惑星はなぜ\n<em>同じ向きに回る？</em>', zh: '行星为何\n<em>朝同一方向公转？</em>' },
  // (잴 때마다 가벼워진 행성, 명왕성: build/promo/plutoMass-lines.json; the user, 2026-12-03: "B로 해", "응 그대로 만들어".)
  plutoMass: { ko: '명왕성 1984년 소멸설\n<em>학술지에 실린 농담</em>', en: 'Pluto Gone by 1984?\n<em>A 1980 Journal Joke</em>', ja: '冥王星1984年消滅説\n<em>学術誌に載った冗談</em>', zh: '冥王星1984年消失说\n<em>学术期刊上的玩笑</em>' },
  // (NASA가 찍은 화성의 사람 얼굴: build/promo/cydoniaFace-lines.json; the user, 2026-12-05: "만들어".)
  cydoniaFace: { ko: 'NASA가 찍은\n<em>화성의 사람 얼굴</em>', en: 'NASA Photographed\n<em>a Face on Mars</em>', ja: 'NASAが撮った\n<em>火星の人の顔</em>', zh: 'NASA拍到的\n<em>火星人脸</em>' },
  // (우주인이 숨 쉬는 산소, 일부는 오줌에서 왔다: build/promo/stationAir-lines.json; the user, 2026-12-05: "응 만들어".)
  stationAir: { ko: '우주정거장 산소\n<em>오줌에서 되찾은 물로?</em>', en: 'Station Oxygen\n<em>from Urine Water?</em>', ja: 'ISSの酸素\n<em>尿から再生した水で？</em>', zh: '空间站的氧气\n<em>来自尿液回收水？</em>' },
  // (화성의 노을은 해 둘레가 파랗다: build/promo/marsBlue-lines.json; the user, 2026-12-06: "응 만들어".)
  marsBlue: { ko: "화성의 노을은\n<em>무슨 색일까?</em>", en: "A Sunset on Mars:\n<em>What Colour?</em>", ja: "火星の夕焼けは\n<em>何色？</em>", zh: "火星的晚霞\n<em>是什么颜色？</em>" },
  // (태양은 노랗지 않다. 흰색이다: build/promo/sunWhite-lines.json; the user, 2026-12-06: "응 만들어".)
  sunWhite: { ko: '우주에서 찍은 태양\n<em>노랗지 않았다</em>', en: 'The Sun from Space\n<em>Isn\'t Yellow</em>', ja: '宇宙で撮った太陽\n<em>黄色くなかった</em>', zh: '从太空拍的太阳\n<em>不是黄色的</em>' },
  // (소원 빈 별똥별, 모래알만 했을 수도: build/promo/meteorSand-lines.json; the user, 2026-12-07: "한국어 쇼츠도 개발해").
  meteorSand: { ko: "소원 빈 별똥별\n<em>얼마만 할까?</em>", en: "Your Shooting Star\n<em>in Your Hand</em>?", ja: "願いをかけた流れ星\n<em>手にのせたら</em>？", zh: "你许愿的流星\n<em>放在手里</em>有多大？" },
  // (별은 반짝이지 않는다?: build/promo/twinkleAir-lines.json; the user, 2026-12-08: "쇼츠도 만들어").
  twinkleAir: { ko: "우주비행사는\n<em>반짝이는 별</em>을 못 본다?", en: "Astronauts Never See\n<em>Stars Twinkle</em>?", ja: "宇宙飛行士は\n<em>またたく星</em>を見られない？", zh: "宇航员看不到\n<em>星星闪烁</em>？" },
  // (우주 사진의 색은 진짜일까: build/promo/photoColor-lines.json; the user, 2026-12-09: "우주 사진.. 만들어").
  photoColor: { ko: '우주 사진의 색은\n<em>진짜일까?</em>', en: 'Are Space Photo\nColours <em>Real?</em>', ja: '宇宙写真の色は\n<em>本物？</em>', zh: '太空照片的颜色\n<em>是真的吗？</em>' },
  // (우주복 없이 나가면 터질까, 개기일식의 우연, 토성 고리는 상어보다 젊을까: build/promo/slides.cjs; the user, 2026-12-09: "그대로 만들어").
  spacesuitOut: { ko: '우주복 없이 나가면\n<em>몸이 터질까?</em>', en: 'No Spacesuit\n<em>Would You Burst?</em>', ja: '宇宙服なしで出たら\n<em>体は破裂する？</em>', zh: '不穿宇航服进太空\n<em>身体会爆开吗？</em>' },
  eclipseLuck: { ko: '해와 달이 딱 맞는 건\n<em>우연일까?</em>', en: 'A Perfect Eclipse\n<em>by Chance?</em>', ja: '太陽と月がぴったり\n<em>偶然？</em>', zh: '太阳和月亮刚好吻合\n<em>是巧合吗？</em>' },
  ringsYoung: { ko: '토성 고리는\n<em>상어보다 젊다?</em>', en: 'Rings Younger\n<em>Than Sharks?</em>', ja: '土星の輪は\n<em>サメより若い？</em>', zh: '土星环\n<em>比鲨鱼还年轻？</em>' },
  // (은하 한 조각이 네 번 찍혔다: build/promo/lensMirror-lines.json; the user, 2026-12-10: "넣고 만들어").
  lensMirror: { ko: '은하 한 조각이\n<em>네 번 찍혔다?</em>' },
  // (NASA 망원경, 연료가 2배로 남은 이유?: build/promo/fuelTwice-lines.json; the user, 2026-12-10: "이본 목소리로 만들어").
  fuelTwice: { ko: 'NASA 망원경\n연료 <em>2배</em> 남은 이유?', en: 'Why NASA Telescopes Have\n<em>Twice</em> the Fuel Left', ja: 'NASA望遠鏡の燃料が\n<em>2倍</em>残った理由は？', zh: 'NASA望远镜为何\n还剩<em>两倍多</em>燃料？' },
  // (달 뒷면 오두막의 정체는?: build/promo/rabbitHut-lines.json; the user, 2026-12-10: "옥토끼 신비한 오두막으로 쇼츠 만들어").
  rabbitHut: { ko: '달 뒷면\n<em>오두막</em>의 정체는?', en: 'A Hut on the\n<em>Far Side of the Moon?</em>', ja: '月の裏側の\n<em>小屋</em>の正体は？', zh: '月球背面的\n<em>小屋</em>是什么？' },
  // (인터스텔라 블랙홀은 일부러 덜 정확하게: build/promo/lopsidedHole-lines.json; the user, 2026-12-11: "1번으로 쇼츠 만들어").
  lopsidedHole: { ko: '인터스텔라 블랙홀\n<em>일부러</em> 틀리게 그렸다?', en: 'Interstellar Drew It\n<em>Wrong on Purpose</em>?', ja: 'インターステラー\n<em>わざと</em>違えた？', zh: '《星际穿越》黑洞\n<em>故意</em>画错了？' },
  // (허블엔 검은 기둥, 웹엔 별이 가득: build/promo/catNebula-lines.json; the user, 2026-12-11: "응 둘 다 만들어").
  catNebula: { ko: '허블엔 검은 기둥\n웹엔 <em>별이 가득</em>?', en: 'Hubble: a dark pillar\nWebb: <em>full of stars</em>?', ja: 'ハッブルでは黒い柱\nウェッブでは<em>星だらけ</em>？', zh: '哈勃看到黑柱\n韦布看到<em>繁星</em>？' },
  // (블랙홀 곁에서 물이: build/promo/coreWater-lines.json; the user, 2026-12-11: "응 둘 다 만들어").
  coreWater: { ko: '블랙홀 바로 옆에서\n<em>물</em>이 발견됐다?' },
  // (우주에 은하는 몇 개일까 / 블랙홀 곁의 시간 / 태양의 형제 별: build/promo/<name>-lines.json; the user, 2026-12-11: "은하는 몇 개, 블랙홀, 태양의 형제별은 쇼츠로 만들어").
  galaxyCount: { ko: '우주에 은하는\n<em>몇 개</em>일까?' },
  coreNight: { ko: '은하 중심엔\n<em>밤이 없다</em>?', en: 'No night at the\n<em>galactic center</em>?', ja: '銀河の中心に\n<em>夜はない</em>？', zh: '银河系中心\n<em>没有夜晚</em>？' },
  holeTime: { ko: '블랙홀 곁의 1시간이\n지구의 <em>7년</em>?' },
  geminids: { ko: '쌍둥이자리 유성우\n<em>부모</em>가 다르다?', en: 'The Geminids Have\n<em>an Odd Parent</em>?', ja: 'ふたご座流星群\n<em>親</em>が違う？', zh: '双子座流星雨\n<em>母体</em>不一样？' },
  christmasStar: { ko: '베들레헴의 별\n2020년에 <em>다시 떴다</em>?', en: "Bethlehem's Star\n<em>Back in 2020</em>?", ja: 'ベツレヘムの星\n2020年に<em>再び</em>？', zh: '伯利恒之星\n2020年<em>重现</em>？' },
  sunSiblings: { ko: '태양의 <em>형제 별</em>은\n어디로 갔을까?', en: 'Where Did the Sun\'s\n<em>Sibling Stars</em> Go?', ja: '太陽の<em>兄弟星</em>は\nどこへ行った？', zh: '太阳的<em>兄弟恒星</em>\n去了哪里？' },
  exoCount: { ko: "뉴스 속 외계 행성 사진\n<em>진짜는 따로</em> 있다?", en: "Exoplanet Pictures in the News:\n<em>Which Ones Are Real</em>?", ja: "ニュースの系外惑星\n<em>本物は別</em>にある？", zh: "新闻里的系外行星照片\n<em>哪些才是真的</em>？" },
  millerHeat: { ko: '인터스텔라 밀러 행성\n실제라면 <em>900도</em>?', en: "Interstellar's Miller's Planet:\nReally <em>900 °C</em>?", ja: 'インターステラーのミラーの惑星\n本当は<em>900度</em>？', zh: '《星际穿越》米勒星球\n真实会是<em>900度</em>？' },
  millerSight: { ko: "인터스텔라 밀러 행성\n<em>사람이 보일까</em>?", en: "Miller's Planet in Interstellar:\n<em>Could You See People</em>?", ja: "インターステラーの\nミラーの惑星\n<em>人は見える</em>？", zh: "《星际穿越》米勒星球\n<em>看得到人吗</em>？" },
  marsSpoon: { ko: '화성에서 찍힌 <em>숟가락</em>\n실제 크기는?', en: 'A <em>Spoon</em> on Mars:\nHow Big Is It?', ja: '火星で撮られた<em>スプーン</em>\n本当の大きさは？', zh: '火星上拍到的<em>勺子</em>\n实际有多大？' },
  // (달 착륙은 세트장이었을까: build/promo/moonLanding-lines.json; the user, 2026-12-14: "1번 달 착륙 대본 써", "달 착륙 대본으로 진행해").
  moonLanding: { ko: '달 착륙은 세트장?\n<em>그 자리를 다시 찍었다</em>', en: 'Landing Faked?\n<em>We Looked Again</em>', ja: '月面着陸は\nセット撮影？\n<em>その場所を撮り直した</em>', zh: '登月是摄影棚拍的？\n<em>再拍一次那个地方</em>' },
  // (4년 뒤의 디모르포스: build/promo/heraCrater-lines.json; the user, 2026-12-16: "이걸로 쇼츠", "응 만들어"; Korean only so far).
  heraCrater: { ko: '우주선으로 들이받은 소행성\n<em>4년 뒤 가 보니</em>', en: 'We Rammed an Asteroid\n<em>4 Years Later</em>', ja: 'ぶつけられた小惑星\n<em>4年後の姿</em>', zh: '被飞船撞过的小行星\n<em>四年后的样子</em>' },
  // (아포피스 2029년 근접 통과: build/promo/apophisNear-lines.json; the user, 2026-12-16: "응 쇼츠로 써봐", "응 그대로 그려"; Korean first).
  apophisNear: { ko: '방송 위성보다\n<em>가까이 오는 소행성</em>' },
  // (중국 톈원 2호의 카모오알레와 시료, 로먼 코로나그래프 시험: build/promo/kamoMoon-lines.json, romanErase-lines.json; the user, 2026-12-18: "ㅇㅇ 둘 다 진행해", "ㅇㅇ 맡겨").
  kamoMoon: { ko: '중국이 가져올 소행성 흙\n<em>달 조각일까?</em>', en: 'China\'s asteroid soil\n<em>From the Moon?</em>', ja: '小惑星の土は\n<em>月のかけら？</em>', zh: '小行星土壤\n<em>是月球碎片吗？</em>' },
  romanErase: { ko: '별이 사라졌는데\n<em>성공이라고?</em>', en: 'A star vanished\n<em>A success?</em>', ja: '星が消えたのに\n<em>成功なの？</em>', zh: '恒星消失了\n<em>这也算成功？</em>' },
  // (지구 근일점은 한겨울: build/promo/perihelionWinter-lines.json; the user, 2026-12-16: "1번 지구 근일점 쇼츠도 만들어보자", "응 그대로 그려"; Korean first).
  perihelionWinter: { ko: '태양에 가장 가까운 날이\n<em>한겨울이다</em>' },
  // (슈퍼문, 맨눈으로 구별될까: build/promo/superMoon-lines.json; the user, 2026-12-14: "반전은 a", "수퍼문 만들어").
  superMoon: { ko: '올해 가장 큰 보름달\n<em>맨눈으로</em> 구별될까?', en: "Biggest Full Moon\nof the Year:\n<em>Can You Spot It?</em>", ja: "今年いちばん\n大きな満月\n<em>肉眼で</em>わかる？", zh: "今年最大的满月\n<em>肉眼</em>看得出来吗？" },
  romanFirst: { ko: '제임스 웹 사진이\n<em>여기선 점 하나?</em>', en: "Webb's Photo\n<em>Just a Speck Here?</em>", ja: 'ウェッブの名写真が\n<em>ここでは点ひとつ？</em>', zh: '韦布的名照\n<em>在这里只是一个点？</em>' },
};
for (const [name, titles] of Object.entries(MORE_TITLES)) {
  for (const [lang, lines] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, `${name}-lines.json`), 'utf8')))) {
    if (!Array.isArray(lines)) continue; // ('_' is a note, 'least' the parts' shortest seconds)
    TOUR[lang] ??= {};
    TOUR[lang][`${name}-1-1`] = titles[lang];
    lines.slice(0, -1).forEach(([, show], i) => { TOUR[lang][`${name}-1-${i + 2}`] = show; });
    // (A Short whose joke is the last row of a caption (<name>-lines.json "joke": { line, at }) has
    // that caption once more without the row, shown till the joke is read: the user, 2026-12-14,
    // of millerSight's "망원경 말고 책을…" on screen before the words: "millerSight 고쳐".)
    const joke = JSON.parse(fs.readFileSync(path.join(__dirname, `${name}-lines.json`), 'utf8')).joke;
    if (joke?.at?.[lang] !== undefined) TOUR[lang][`${name}-1-${joke.line + 1}a`] = lines[joke.line - 1][1].split('\n').slice(0, -1).join('\n');
    TOUR[lang][`end-${name}`] = { ...(TOUR[lang]['end-orbits'] ?? FIRST[lang].end), lead: lines.at(-1)[1], note: '' };
  }
}
const LINES = { thatday: THAT_DAY, gaze: GAZE, tour: TOUR }[process.env.FILM] ?? FIRST;

// (Gaegu and Pretendard have no kana or kanji: Japanese in a Japanese face of Windows.)
const CJK = {
  ja: ".line, .end .lead, .end .title, .end .note { font-family: 'BIZ UDPGothic', 'Yu Gothic', 'Meiryo', sans-serif !important; font-weight: 700 !important; }\n.end .find, .end .find b { font-family: 'BIZ UDPGothic', 'Yu Gothic', 'Meiryo', sans-serif !important; }\n.end .title { font-size: 38px !important; }",
  zh: ".line, .end .lead, .end .title, .end .note { font-family: 'Microsoft YaHei', 'DengXian', sans-serif !important; font-weight: 700 !important; }\n"
    + ".end .find, .end .find b { font-family: 'Microsoft YaHei', 'DengXian', sans-serif !important; }\n.end .title { font-size: 40px !important; }",
};
const page = (body, lang) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="${DEV}fonts/pretendard/pretendardvariable-dynamic-subset.css">
<link rel="stylesheet" href="${DEV}fonts/gaegu/400.css">
<style>
html, body { margin: 0; width: 405px; height: 720px; background: transparent; overflow: hidden; }
/* YouTube Shorts lays its own things over the film: its logo row at the top (8 to 12%),
   the channel, the title and the subscribe key at the foot (the last 12% and more), the
   like, comment and share keys down the right (from 65%). So the words stand at the top,
   between 13% and 25%, clear of the sides. */
.band { position: absolute; left: 0; right: 0; top: 0; height: 215px; display: flex; flex-direction: column; justify-content: flex-start; align-items: center; padding: 94px 40px 0; box-sizing: border-box;
  background: linear-gradient(to top, rgba(5, 9, 28, 0) 0%, rgba(5, 9, 28, 0.82) 30%, rgba(5, 9, 28, 0.94) 100%); }
.kick { font: 700 11px/1 Pretendard Variable, Pretendard, sans-serif; letter-spacing: 0.32em; color: #f2c46b; margin-bottom: 12px; }
.line { font: 400 37px/1.15 Gaegu, cursive; color: #fdf8ec; text-align: center; word-break: keep-all; text-wrap: balance; text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6); }
/* A word to keep (<em>): gold, as the game's own highlights. */
.line em { font-style: normal; color: #ffd27a; }
.end { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 86px; text-align: center; }
.end .lead { font: 400 34px/1.15 Gaegu, cursive; color: #fdf8ec; margin-bottom: 26px; text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6); }
.end img { width: 120px; image-rendering: pixelated; margin-bottom: 14px; }
.end .name { font: 800 40px/1 Pretendard Variable, Pretendard, sans-serif; color: #fdf8ec; letter-spacing: 0.02em; }
.end .title { font: 400 50px/1.1 Gaegu, cursive; color: #f2c46b; margin-top: 8px; }
.end .note { font: 400 27px/1.2 Gaegu, cursive; color: #fdf8ec; margin-top: 22px; word-break: keep-all; }
.end .find { font: 500 13px/1.5 Pretendard Variable, Pretendard, sans-serif; color: #c9d3f2; margin-top: 30px; padding: 9px 16px; border: 1px solid rgba(242, 196, 107, 0.55); border-radius: 999px; word-break: keep-all; max-width: 250px; }
.end .find b { display: block; font-weight: 800; font-size: 15px; color: #fdf8ec; white-space: nowrap; margin-top: 2px; }
${CJK[lang] ?? ''}
</style></head><body>${body}</body></html>`;

(async () => {
  const lang = process.argv[2];
  const lines = LINES[lang];
  const out = path.join(ROOT, lang, 'captions');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath, });
  const p = await (await browser.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 8 / 3 })).newPage();
  // (From the dev server's own origin, or the fonts are refused as another site's.)
  await p.goto(`${DEV}fonts/gaegu/400.css`);
  for (const [key, line] of Object.entries(lines)) {
    // (ONLY=<name>: just one Short's pictures.)
    if (process.env.ONLY && !key.includes(process.env.ONLY)) continue;
    const body = key.startsWith('end')
      ? `<div class="end">${line.lead ? `<div class="lead">${line.lead.replace(/\n/g, '<br>')}</div>` : ''}<img src="${DEV}assets/seora-sprites/cheer-big-1.webp"><div class="name">Space Oddity</div><div class="title">${line.title}</div>${line.note ? `<div class="note">${line.note.replace(/\n/g, '<br>')}</div>` : ''}<div class="find">${line.find}<b>${line.store}</b></div></div>`
      : `<div class="band"><div class="kick">SPACE ODDITY</div><div class="line">${line.replace(/\n/g, '<br>')}</div></div>`;
    await p.setContent(page(body, lang), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    // (The orbit Short's lines are broken by hand: each part kept whole on its line, the
    // letters made smaller till the longest fits.)
    if (key.startsWith('orbits')) {
      await p.evaluate(() => {
        const el = document.querySelector('.line');
        if (!el) return;
        el.style.whiteSpace = 'nowrap';
        let size = 37;
        // (The band's width less its sides: the line itself grows with what it holds.)
        const room = el.parentElement.clientWidth - 80;
        while (el.getBoundingClientRect().width > room && size > 24) el.style.fontSize = `${--size}px`;
      });
    }
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(out, `${key}.png`), omitBackground: true });
  }
  await browser.close();
  console.log(out);
})();
