import { t } from './i18n.js';
// Days played again at a craft, not at a place: while she is docked with it, the same
// "그날로" button plays them (the user, 2026-10-06: "제임스웹은 렌즈 펼치고, 가림막
// 펼치는게, 빅이벤트 아니었나? 그것도 만들어줘", then of eight more: "다 넣어").
//
// Such a scene is an `unfold`: for every moment, how far each of the craft's moving
// parts has come, most of them 0 (as it began) → 1 (as it ended). render/craftUnfold.js
// builds the craft with those parts loose (CRAFT_UNFOLD) and render/craft.js shows that
// one in place of the craft while the scene runs.

const clamp = (n) => Math.max(0, Math.min(1, n));
const ease = (t, from, to) => {
  const u = clamp((t - from) / (to - from));
  return u * u * (3 - 2 * u);
};

export const CRAFT_SCENES = {
  // Webb left folded to fit inside its rocket and opened itself over two weeks on the
  // way to L2, in this order: the two pallets that carry the sunshield go down (28
  // December 2021), the tower lifts the telescope clear (29th), the two side booms pull
  // the shield out into a kite (31st), its five layers are drawn tight (3 and 4 January
  // 2022), the secondary mirror's three legs swing out (5th), and the two wings of the
  // main mirror latch (7th and 8th). Drawn as seconds.
  jwst: {
    name: t('웹이 펼쳐지다'),
    day: t('2022년 1월 8일'),
    seconds: 44,
    downAt: 37,
    sounds: [[7, 'roll'], [10.5, 'roll'], [14, 'roll'], [17.5, 'roll'], [21, 'roll'], [24.5, 'roll'], [28, 'roll'], [31, 'roll'], [34, 'clunk'], [34.1, 'roll'], [37, 'clunk'], [37.5, 'stood']],
    lines: [
      { at: 0, text: t('2021년 12월 25일, 웹은 로켓에 들어가도록 종이접기처럼 접힌 채 떠났습니다. 가는 길에 스스로 펼쳐야 합니다.') },
      { at: 7, text: t('사흘 뒤, 햇빛 가리개를 실은 앞뒤 받침대가 내려갑니다. 이어 망원경을 받친 탑이 1.2m 솟습니다.') },
      { at: 14, text: t('양옆으로 팔이 뻗어 나가며 가리개를 연 모양으로 펼칩니다. 테니스장만 한 넓이입니다.') },
      { at: 21, text: t('머리카락만큼 얇은 막 다섯 겹을 한 겹씩 팽팽하게 당깁니다. 겹과 겹 사이로 열이 빠져나갑니다.') },
      { at: 28, text: t('보조 거울을 받친 세 다리가 펴집니다. 이어 접혀 있던 주거울의 양 날개가 차례로 제자리에 잠깁니다.') },
      { at: 37, text: t('2022년 1월 8일, 다 펼쳤습니다. 하나만 어긋나도 끝인 곳이 344군데였지만 모두 제대로 움직였습니다.') },
    ],
    unfold(t) {
      return {
        pallets: ease(t, 7, 11.5),
        tower: ease(t, 11.5, 14),
        booms: ease(t, 14, 20.5),
        // The layers part one after another: 0 → 1 is all five.
        tension: ease(t, 21, 27.5),
        secondary: ease(t, 28, 31),
        wingLeft: ease(t, 31, 34),
        wingRight: ease(t, 34, 37),
      };
    },
  },
  // Voyager 1 turns its cameras back toward home one last time (the story 'paleBlueDot'
  // tells of the picture; this is the taking of it). looking: the cameras are at work;
  // sweep: how far they have turned across the planets; cards: how many of the six
  // pictures have come (Neptune, Uranus, Saturn, Jupiter, Earth, Venus); earth: Earth's
  // picture brought forward, 0 → 1; sagan: Carl Sagan's photograph has come up beside it.
  voyager1: {
    name: t('태양계 가족사진'),
    day: t('1990년 2월 14일'),
    seconds: 44,
    downAt: 31,
    sounds: [[9, 'shutter'], [11.2, 'shutter'], [13.4, 'shutter'], [15.6, 'shutter'], [17.8, 'shutter'], [20, 'shutter'], [30, 'stood']],
    lines: [
      { at: 0, text: t('1990년 2월 14일. 보이저 1호는 태양에서 60억km, 해왕성 궤도 너머에 있습니다. 맡은 일은 다 끝났습니다.') },
      { at: 6, text: t('칼 세이건이 여러 해를 졸랐습니다. 마지막으로 뒤돌아 고향을 찍자고. 카메라가 태양 쪽으로 돕니다.') },
      { at: 13, text: t('해왕성, 천왕성, 토성, 목성, 지구, 금성. 사진 60장에 행성 여섯이 담깁니다. 화성과 수성은 빠졌습니다.') },
      { at: 22, text: t('지구는 한 픽셀의 8분의 1쯤 되는 점입니다. 렌즈에 번진 햇살 줄기 속에 떠 있습니다.') },
      { at: 31, text: t('"저 점을 보라. 저기가 우리의 집이다." 세이건은 그 점을 창백한 푸른 점이라고 불렀습니다.') },
      { at: 38, text: t('34분 뒤 보이저의 카메라는 영영 꺼졌습니다. 보이저는 지금도 별 사이를 날고 있습니다.') },
    ],
    unfold(t) {
      return {
        looking: ease(t, 6, 8) * (1 - ease(t, 22, 23.5)),
        sweep: clamp((t - 8) / 13),
        cards: Math.max(0, Math.min(6, (t - 9) / 2.2)),
        earth: ease(t, 24, 30),
        // His photograph comes up as his words are told, and stays.
        sagan: ease(t, 31, 32.5),
      };
    },
  },
  // Hubble's first servicing (Endeavour, December 1993). shuttle: it has come up under
  // the telescope; out: the two astronauts are out at work; fix: the corrective optics
  // have gone in; away: the shuttle has let go and backed off.
  hubble: {
    name: t('허블의 안경'),
    day: t('1993년 12월'),
    seconds: 48,
    downAt: 34,
    sounds: [[13, 'dock'], [21, 'roll'], [24.5, 'roll'], [28, 'clunk'], [34, 'undock'], [42, 'stood']],
    lines: [
      { at: 0, text: t('1990년에 올라간 허블은 눈이 나빴습니다. 거울 가장자리가 머리카락 굵기의 50분의 1만큼 더 깎였습니다.') },
      { at: 7, text: t('1993년 12월, 우주왕복선 엔데버가 쫓아 올라가 로봇 팔로 허블을 붙잡아 짐칸 위에 세웁니다.') },
      { at: 14, text: t('우주비행사들이 둘씩 번갈아 닷새 동안 다섯 번, 모두 35시간을 밖에서 일합니다.') },
      { at: 21, text: t('공중전화 부스만 한 보정 장치를 밀어 넣습니다. 동전만 한 거울들이 허블의 안경이 됩니다.') },
      { at: 29, text: t('태양 전지판과 자이로스코프도 새것으로 갈았습니다. 허블을 놓아주고 엔데버는 물러납니다.') },
      { at: 38, text: t('몇 주 뒤에 온 사진은 또렷했습니다. 허블은 그 뒤로 네 번 더 고쳐 가며 30년 넘게 일하고 있습니다.') },
    ],
    unfold(t) {
      return {
        shuttle: ease(t, 7, 13),
        out: ease(t, 14, 18) * (1 - ease(t, 30, 33)),
        fix: ease(t, 21, 28),
        away: ease(t, 34, 42),
      };
    },
  },
  // The station built piece by piece. built: how many of its eight groups have come
  // and joined (Zarya, Unity, Zvezda, Destiny with the middle of the truss, the truss
  // and wings to one side, then the other, the forward labs, the side rooms); the
  // part after the point is how far the next one has come.
  iss: {
    name: t('우주정거장을 짓다'),
    day: t('1998년 11월 20일'),
    seconds: 50,
    downAt: 42.4,
    sounds: [[8.8, 'clunk'], [13.6, 'clunk'], [18.4, 'clunk'], [23.2, 'clunk'], [28, 'clunk'], [32.8, 'clunk'], [37.6, 'clunk'], [42.4, 'clunk'], [43, 'stood']],
    lines: [
      { at: 0, text: t('1998년 11월 20일, 러시아의 자랴가 먼저 올라갑니다. 정거장의 첫 조각입니다.') },
      { at: 9, text: t('12월에 우주왕복선이 미국의 유니티를 싣고 와 붙입니다. 2000년 7월에는 즈베즈다가 와서 잠잘 방이 생깁니다.') },
      { at: 19, text: t('2000년 11월 2일 첫 세 사람이 들어왔습니다. 그날부터 정거장에 사람이 없던 날은 하루도 없습니다.') },
      { at: 24, text: t('등뼈 같은 트러스가 양옆으로 자라고 태양 전지 날개 여덟 장이 펴집니다. 다 펴면 축구장만 합니다.') },
      { at: 33, text: t('미국의 하모니, 유럽의 콜럼버스, 일본의 키보가 붙고, 지구를 내려다보는 창 큐폴라가 달립니다.') },
      { at: 43, text: t('2011년에 다 지었습니다. 13년 동안 40번 넘게 실어 날랐습니다. 무게 420톤, 너비 109m입니다.') },
    ],
    unfold(t) {
      return { built: Math.max(0, Math.min(8, (t - 4) / 4.8)) };
    },
  },
  // Sputnik 1 leaves its rocket. fairing: the nose cone has gone; sep: the rocket has
  // fallen behind; whips: the four antennas have sprung back; beeps: how many beeps
  // have gone out (each a shell of light swelling from the ball).
  sputnik: {
    name: t('스푸트니크의 첫 신호'),
    day: t('1957년 10월 4일'),
    seconds: 36,
    downAt: 13,
    sounds: [[6, 'clunk'], [8.5, 'toss'], [14, 'beeps']],
    lines: [
      { at: 0, text: t('1957년 10월 4일 밤. 소련의 R-7 로켓이 지름 58cm, 무게 83.6kg의 쇠공을 싣고 궤도에 오릅니다.') },
      { at: 6, text: t('덮개가 벗겨지고 로켓이 공을 밀어냅니다. 접혀 있던 안테나 넷이 뒤로 펴집니다.') },
      { at: 14, text: t('"삐, 삐, 삐." 사람이 만든 첫 달이 96분에 한 바퀴씩 지구를 돕니다. 누구나 라디오로 들을 수 있었습니다.') },
      { at: 22, text: t('전지는 21일 만에 다했고, 석 달 뒤 대기에 떨어져 탔습니다. 우주 시대는 이 소리로 시작됐습니다.') },
      { at: 30, text: t('놀란 미국은 이듬해 NASA를 만들었습니다. 12년 뒤에는 사람이 달에 섰습니다.') },
    ],
    unfold(t) {
      return {
        fairing: ease(t, 6, 8.5),
        sep: ease(t, 8.5, 12),
        whips: ease(t, 11.5, 13),
        beeps: Math.max(0, Math.min(t, 34) - 14) / 0.6,
        // Its bubble is up for the first seven seconds of them.
        say: ease(t, 14.3, 14.7) * (1 - ease(t, 21, 21.5)),
      };
    },
  },
  // Parker Solar Probe goes into the corona for the first time. heat: how hot its
  // shield glows; flow: how far the corona's streamers have gone by (model units).
  parker: {
    name: t('태양을 만지다'),
    day: t('2021년 4월 28일'),
    seconds: 40,
    downAt: 14,
    sounds: [[8, 'chute'], [25, 'chuteShort']],
    lines: [
      { at: 0, text: t('2021년 4월 28일. 파커 태양 탐사선이 여덟 번째로 태양에 다가갑니다. 태양에서 1,300만km입니다.') },
      { at: 7, text: t('탄소 방패의 앞면은 1,400도까지 달아오릅니다. 두께 11cm 방패 뒤의 기계들은 30도쯤입니다.') },
      { at: 14, text: t('태양풍이 태양에서 풀려나는 경계를 넘어 코로나로 들어섰습니다. 처음으로 별의 대기를 만졌습니다.') },
      { at: 22, text: t('다섯 시간 동안 그 안에 머물며 코로나의 물줄기 같은 결을 지나갔습니다. 태양 전지는 그늘로 접었습니다.') },
      { at: 31, text: t('2024년 12월에는 610만km까지 다가갔습니다. 초속 192km, 사람이 만든 것 가운데 가장 빠릅니다.') },
    ],
    unfold(t) {
      return {
        heat: (0.25 * ease(t, 0, 6) + 0.75 * ease(t, 6, 14)) * (1 - 0.8 * ease(t, 31, 38)),
        flow: Math.max(0, t - 6) * 0.9,
        // Its bubble ("앗 뜨거. 앗 뜨거. 그래도 간다") is up as it goes into the corona.
        say: ease(t, 13.5, 13.9) * (1 - ease(t, 19.5, 20)),
      };
    },
  },
  // Cassini lets Huygens go toward Titan. away: how far the probe has gone, 0 → 1,
  // slower and slower as it is seen to shrink; spin: how far it has turned (radians).
  cassini: {
    name: t('하위헌스를 떠나보내다'),
    day: t('2004년 12월 25일'),
    seconds: 34,
    downAt: 7,
    sounds: [[7, 'clunk'], [7.15, 'toss']],
    lines: [
      { at: 0, text: t('2004년 12월 25일. 토성에 온 지 반년, 카시니가 7년을 업고 온 하위헌스를 타이탄 쪽으로 겨눕니다.') },
      { at: 7, text: t('용수철 셋이 탐사선을 밀어냅니다. 1분에 일곱 바퀴씩 팽이처럼 돌며 초속 35cm로 멀어집니다.') },
      { at: 14, text: t('하위헌스에는 엔진이 없습니다. 도는 힘으로 자세를 지키며 20일을 날아갑니다. 깨어 있는 것은 시계뿐입니다.') },
      { at: 22, text: t('2005년 1월 14일 타이탄의 안개 속으로 들어갔습니다. 카시니가 위를 지나며 신호를 받아 지구로 보냈습니다.') },
    ],
    unfold(t) {
      // say: Cassini's bubble ("도착하면 꼭 연락해") is up as the probe draws away.
      return { away: 1 - (1 - clamp((t - 7) / 24)) ** 2, spin: Math.max(0, t - 7) * 2.5, say: ease(t, 12, 12.4) * (1 - ease(t, 18, 18.5)) };
    },
  },
  // The Roadster shown to the sky. open: the fairing's two halves have swung away;
  // gone: Earth has fallen behind.
  roadster: {
    name: t('스타맨의 출발'),
    day: t('2018년 2월 6일'),
    seconds: 38,
    downAt: 12,
    sounds: [[6, 'clunk'], [6.2, 'ascent']],
    lines: [
      { at: 0, text: t('2018년 2월 6일. 팰컨 헤비의 첫 시험 비행입니다. 시험 짐으로 콘크리트 덩이 대신 빨간 차를 실었습니다.') },
      { at: 6, text: t('덮개가 둘로 갈라져 떨어져 나갑니다. 운전석에는 우주복을 입힌 인형 스타맨이 앉아 있습니다.') },
      { at: 13, text: t('차에서는 데이비드 보위의 노래 스페이스 오디티가 흘렀습니다. 계기판에는 "당황하지 마시오"라고 적었습니다.') },
      { at: 21, text: t('지구를 등진 모습이 네 시간 동안 생중계됐습니다. 그 뒤 엔진을 한 번 더 켜 화성 궤도 너머로 떠났습니다.') },
      { at: 29, text: t('지금은 557일에 한 바퀴씩 태양을 돕니다. 수천만 년 안에 지구나 금성에 떨어질 수 있다고 합니다.') },
    ],
    unfold(t) {
      // say: Starman's bubble ("당황하지 마시오") is up as the fairing has opened.
      return { open: ease(t, 6, 12), gone: ease(t, 12, 34), say: ease(t, 9, 9.4) * (1 - ease(t, 14.5, 15)) };
    },
  },
  // Not a craft's but the slab's (core/curios.js), played from beside it, not docked: the
  // ship comes in from afar and stops before it (the user, 2026-10-16: "모노리스는 동영상
  // 없음?", then picked of three "우주선이 다가와 멈추는 장면"). Made up, as the two are,
  // so its day is the novel's year. come: the ship's way in, 0 → 1; burn: its engines are
  // lit; glint: the Sun stands on the slab's top edge; say: the ship's bubble.
  monolith: {
    name: t('판 앞에 멈춘 우주선'),
    day: t('소설 속 2010년'),
    seconds: 32,
    downAt: 16,
    // The brass comes in as the engine goes out; its last chord is the Sun on the slab.
    sounds: [[0.5, 'burnShort'], [12, 'sunrise'], [16, 'stood']],
    lines: [
      { at: 0, text: t('지어낸 이야기입니다. 우주선 한 척이 목성까지 날아와, 목성과 이오 사이에 떠 있는 판 앞에서 속도를 줄입니다.') },
      { at: 8, text: t('우주선은 엔진 불을 끄고, 가운데 바퀴를 천천히 돌리며 판 쪽으로 미끄러져 갑니다.') },
      { at: 16, text: t('우주선이 판 앞에 멈춥니다. 판의 두께, 너비, 높이는 1:4:9, 1, 2, 3을 각각 제곱한 수입니다.') },
      { at: 24, text: t('태양이 판의 꼭대기에 걸렸습니다. 누가 왜 두었는지는 아직 아무도 모릅니다.') },
    ],
    unfold(t) {
      return {
        come: ease(t, 0, 16),
        burn: t > 0.5 && t < 12 ? 1 - ease(t, 9, 12) : 0,
        glint: ease(t, 24, 27),
        say: ease(t, 17.5, 17.9) * (1 - ease(t, 22.1, 22.5)),
      };
    },
  },
  // The slab on the Moon (core/curios.js moonSlab), played from beside it as the one by
  // Jupiter is (the user, 2026-10-16: "달의 모노리스 애니 만들어"): as in the novel and
  // the film, people come down into the pit dug round it, one puts a glove to it, and as
  // the Sun first comes over it the slab sends a piercing call toward Jupiter. walk: the
  // four come in, 0 → 1; touch: one steps up to it and lays a hand on it; sun: the Sun
  // rises behind it; signal: the call goes up (seconds since it began, 0 before); cower:
  // they shrink from the sound.
  moonSlab: {
    name: t('달의 판이 깨어나다'),
    day: t('소설 속 어느 날'),
    seconds: 36,
    downAt: 32,
    sounds: [[25, 'signal'], [29, 'signal']],
    lines: [
      { at: 0, text: t('지어낸 이야기입니다. 달의 티코 분화구에서 자기장이 이상한 곳을 파 보니, 판 하나가 묻혀 있었습니다.') },
      { at: 8, text: t('우주복을 입은 사람들이 파낸 구덩이로 내려와 판을 둘러섭니다. 판은 아주 오래전부터 거기 묻혀 있었습니다.') },
      { at: 16, text: t('한 사람이 장갑 낀 손으로 판을 쓸어 봅니다. 다 같이 판 앞에 서서 사진을 찍으려 합니다.') },
      { at: 24, text: t('그때 태양이 판 위로 떠올라 처음으로 햇빛이 닿습니다. 판이 날카로운 신호를 목성 쪽으로 쏘아 보냅니다.') },
    ],
    unfold(t) {
      return {
        walk: ease(t, 0, 12),
        touch: ease(t, 15, 18) * (1 - ease(t, 21, 23)),
        sun: ease(t, 20, 25),
        signal: t >= 25 ? t - 25 : 0,
        cower: ease(t, 25, 26.5),
      };
    },
  },
  // Russell's teapot (core/curios.js), played from beside it (the user, 2026-10-16: "오늘
  // 만든 다른 곳도 애니 넣고"): his figure told in four lines while the beams of great
  // telescopes sweep the sky near it and never find it; then, here, it is: its lid hops
  // and it steams. sweep: how far the beams have come in (0 → 1 → 0); pop: the lid up;
  // steam: seconds of steam (0 before); twirl: one turn of it, 0 → 1.
  teapot: {
    name: t('아무도 못 본 찻주전자'),
    day: t('1952년'),
    seconds: 32,
    downAt: 28,
    sounds: [[24.6, 'click'], [25.4, 'click']],
    lines: [
      { at: 0, text: t('1952년, 철학자 버트런드 러셀은 이렇게 썼습니다. 지구와 화성 사이에 작은 사기 찻주전자가 태양을 돈다고 해 봅시다.') },
      { at: 8, text: t('찻주전자는 너무 작아서 아무리 큰 망원경으로도 보이지 않습니다. 그러니 아무도 없다고 증명할 수 없습니다.') },
      { at: 16, text: t('러셀은 증명할 수 없다는 까닭만으로 믿으라고 할 수는 없다고 했습니다. 증명은 있다고 말하는 쪽이 해야 합니다.') },
      { at: 24, text: t('그런데 이 게임 속 우주에서는 찻주전자가 정말 여기 떠 있습니다.') },
    ],
    unfold(t) {
      return {
        sweep: ease(t, 6, 14) * (1 - ease(t, 17, 22)),
        pop: ease(t, 24.5, 24.8) * (1 - ease(t, 25.1, 25.4)) + ease(t, 25.4, 25.7) * (1 - ease(t, 26, 26.3)),
        steam: t >= 25 ? t - 25 : 0,
        twirl: ease(t, 27, 30),
      };
    },
  },
  // The little star with a rose (core/curios.js; the book is not named), played from
  // beside it: an empty little chair moved a few steps at a time while the Sun sets again
  // and again, the volcanoes swept (their smoke puffs up), a baobab sprout pulled as it
  // grows, and the rose under its glass. Nobody is drawn. day: how far the Sun has gone
  // round (turns); chair: which of its spots the chair has come to (0 → 3); puff: the
  // smoke swells; grow: the sprout grows, 0 → 1, then is gone (pulled); lift: the glass
  // raised; sway: the rose sways.
  rose: {
    name: t('작은 별의 하루'),
    day: t('책 속 어느 날'),
    seconds: 32,
    downAt: 28,
    sounds: [[20.5, 'click']],
    lines: [
      { at: 0, text: t('책 속 이야기를 닮은 별입니다. 아주 작아서, 의자를 몇 걸음만 옮기면 태양이 지는 것을 또 볼 수 있습니다.') },
      { at: 8, text: t('별의 주인은 아침마다 화산을 청소합니다. 불이 꺼진 화산도 언제 깰지 모르니 똑같이 청소합니다.') },
      { at: 16, text: t('바오밥 싹은 보이는 대로 뽑아야 합니다. 그냥 두면 뿌리가 별을 뚫고 별을 쪼갠다고 합니다.') },
      { at: 24, text: t('유리 덮개 아래 장미 한 송이가 바람을 피해 있습니다. 주인이 날마다 물을 주고 돌보는 꽃입니다.') },
    ],
    unfold(t) {
      return {
        // One turn in 6 s at first, 2.5 s before (the user, 2026-10-18: "처음에 태양이
        // 너무 빨리 돌아"), then slower still.
        day: t < 8 ? t / 6 : 8 / 6 + (t - 8) / 12,
        chair: Math.min(3, t / 2.5),
        puff: t >= 8 && t < 16 ? Math.abs(Math.sin((t - 8) * 2.4)) : 0,
        grow: t >= 20.5 ? 0 : ease(t, 15, 20),
        pulled: t >= 20.5,
        lift: ease(t, 24, 25.5) * (1 - ease(t, 29.5, 31)),
        sway: t >= 24 ? Math.sin((t - 24) * 2.2) : 0,
      };
    },
  },
  // The seven curios of 2026-10-16's evening (core/curios.js), each with a scene of its
  // own (the user: "새로 만든 것들은 애니 모두 넣고"). Made up but the golden record's.
  // The Moon Rabbit: pound: the pestle's beat (0 up → 1 down); cakes: how many lie by the
  // mortar; bloom: the cassia's flowers lit.
  moonRabbit: {
    name: t('옥토끼의 떡방아'),
    day: t('옛이야기 속 보름날'),
    seconds: 32,
    downAt: 28,
    sounds: [3, 4.2, 5.4, 6.6, 7.8, 9, 10.2, 11.4, 12.6, 13.8, 15, 16.2, 17.4, 18.6, 19.8, 21, 22.2, 23.4].map((at) => [at, 'brake']),
    lines: [
      { at: 0, text: t('옛사람들은 보름달의 어두운 무늬를 보고, 계수나무 아래에서 토끼가 방아를 찧는다고 했습니다.') },
      { at: 8, text: t('한국에서는 떡방아를 찧는다고 했고, 중국에서는 늙지 않는 약을 찧는다고 했습니다.') },
      { at: 16, text: t('그 무늬는 39억 년 전쯤 큰 충돌 자리에 용암이 흘러들어 굳은 낮은 땅, 달의 바다입니다.') },
      { at: 24, text: t('2013년 달에 내린 중국의 월면차 이름도 옥토끼라는 뜻의 위투였습니다.') },
    ],
    unfold(t) {
      const beat = t >= 2.4 && t < 24 ? ((t - 2.4) % 1.2) / 1.2 : 0;
      return { pound: beat < 0.5 ? beat * 2 : 2 - beat * 2, cakes: Math.min(8, Math.floor(Math.max(0, t - 3) / 2.6)), bloom: ease(t, 24, 28) };
    },
  },
  // The Magpie Bridge, seen on Chilseok: gather: the birds flying in to their places in the
  // arch (0 → 1); meet: the weaver's and the herdsman's stars come along it to its middle;
  // rain: the tears that fall as rain after (0 → 1).
  magpieBridge: {
    name: t('까치와 까마귀의 다리'),
    day: t('칠월 칠석'),
    seconds: 34,
    downAt: 30,
    sounds: [[16, 'docking'], [25, 'mission']],
    lines: [
      { at: 0, text: t('하늘나라의 직녀는 베를 짜고 견우는 소를 몰았습니다. 둘은 혼인한 뒤 일을 게을리했습니다.') },
      { at: 8, text: t('화가 난 옥황상제는 둘을 은하수 양쪽에 떼어 놓고, 일 년에 한 번만 만나게 했습니다.') },
      { at: 16, text: t('칠석날이 되면 까치와 까마귀가 날아올라 머리를 맞대고 은하수에 다리를 놓습니다.') },
      { at: 24, text: t('둘이 다리 위에서 만나 흘린 눈물이 칠석날 내리는 비라고 합니다.') },
    ],
    unfold(t) {
      return { gather: ease(t, 15, 23), meet: ease(t, 23, 27), rain: ease(t, 27, 29) };
    },
  },
  // The whale and the petunias: appear: they come out of nowhere (0 → 1); tumble: how far
  // the whale has turned looking round; spin: the bowl turning.
  whale: {
    name: t('난데없는 고래와 화분'),
    day: t('소설 속 어느 날'),
    seconds: 32,
    downAt: 28,
    sounds: [[2, 'warp']],
    lines: [
      { at: 0, text: t('어느 우스운 소설에서는, 날아가던 미사일 두 발이 갑자기 고래 한 마리와 피튜니아 화분 하나로 바뀝니다.') },
      { at: 8, text: t('난데없이 하늘에 생겨난 고래는 이게 뭔지, 자기가 누군지 궁금해하며 떨어집니다.') },
      { at: 16, text: t('화분은 이런 일이 처음이 아니라는 듯 아무렇지 않게 빙글빙글 돕니다.') },
      { at: 24, text: t('이 게임 속 우주에서는 다행히 둘 다 떨어지지 않고 지구 앞에 떠 있습니다.') },
    ],
    unfold(t) {
      return { appear: ease(t, 1.5, 3.5), tumble: t < 24 ? Math.sin(t * 0.7) : Math.sin(24 * 0.7) * (1 - ease(t, 24, 27)), spin: t * 0.9 };
    },
  },
  // The wheel station and the hole: speed: how fast the wheel turns (1 as ever); go: a
  // small craft's way from the station into the hole (0 → 1); flash: the hole flares as
  // it goes in.
  ringStation: {
    name: t('구멍 너머로'),
    day: t('영화 속 어느 날'),
    seconds: 32,
    downAt: 28,
    sounds: [[9, 'docking'], [19.5, 'warp']],
    lines: [
      { at: 0, text: t('지어낸 이야기입니다. 토성 곁에 누군가 두고 간 구멍이 나타났습니다. 둘레의 빛이 휘어 보입니다.') },
      { at: 8, text: t('정거장은 바퀴처럼 돌며 안쪽에 무게를 만듭니다. 작은 우주선 한 척이 정거장을 떠납니다.') },
      { at: 16, text: t('우주선이 구멍 속으로 들어가자 빛이 한 번 번쩍입니다. 구멍 너머는 먼 은하라고 합니다.') },
      { at: 24, text: t('이런 구멍, 웜홀은 이론으로만 있을 수 있다고 할 뿐 아직 아무도 본 적이 없습니다.') },
    ],
    unfold(t) {
      return { speed: 1 + 2 * ease(t, 4, 8), go: ease(t, 9, 19.5), flash: t >= 19.5 ? Math.max(0, 1 - (t - 19.5) / 2) : 0 };
    },
  },
  // The potato farm: grow: the shoots come up (0 → 1); drive: the rover coming home (0 →
  // 1); glow: the lamp in the house lit.
  potatoFarm: {
    name: t('화성의 감자 농사'),
    day: t('소설 속 어느 날'),
    seconds: 32,
    downAt: 28,
    sounds: [[24, 'roll']],
    lines: [
      { at: 0, text: t('지어낸 이야기입니다. 화성에 홀로 남은 사람이 둥근 집 안에 흙을 깔고 감자를 심었습니다.') },
      { at: 8, text: t('물은 로켓 연료를 태워 얻고, 흙은 화성 흙에 거름을 섞어 만들었습니다.') },
      { at: 16, text: t('싹이 줄지어 돋아납니다. 실제 화성 흙에는 독이 되는 소금이 섞여 있어 그대로는 키우기 어렵습니다.') },
      { at: 24, text: t('구조대가 올 때까지 그는 감자로 버텼습니다. 이 게임 속 화성에도 그 밭이 남아 있습니다.') },
    ],
    unfold(t) {
      return { grow: ease(t, 8, 22), drive: ease(t, 24, 30), glow: ease(t, 4, 6) };
    },
  },
  // Voyager's golden record (real): spin: how far it has turned (radians); sing: notes
  // going out from it (seconds, 0 before); hello: the Korean greeting heard.
  goldenRecord: {
    name: t('지구의 인사'),
    day: t('1977년 9월 5일'),
    seconds: 34,
    downAt: 30,
    sounds: [[25.5, 'hello']],
    lines: [
      { at: 0, text: t('1977년 9월 5일 떠난 보이저 1호에는 금으로 입힌 구리 음반이 한 장 실려 있습니다.') },
      { at: 8, text: t('파도 소리, 웃음소리, 고래의 노래, 음악 27곡, 그리고 55개 언어의 인사가 들어 있습니다.') },
      { at: 16, text: t('겉면에는 트는 법과, 펄서 14개로 태양의 자리를 알리는 지도가 새겨져 있습니다.') },
      { at: 24, text: t('한국어 인사는 "안녕하세요"입니다. 보이저 1호는 지금 지구에서 250억km 넘게 떨어져 있습니다.') },
    ],
    unfold(t) {
      return { spin: t * 0.55, sing: t >= 8 ? t - 8 : 0 };
    },
  },
  // The little robot: work: where it is in one round of its work (picks the cube up,
  // carries it, sets it on the tower); stacked: how many more cubes the tower has; look:
  // it looks up at the sky at the end.
  robot: {
    name: t('작은 로봇의 하루'),
    day: t('만화 영화 속 어느 날'),
    seconds: 32,
    downAt: 28,
    sounds: [[6, 'click'], [12, 'brake'], [18, 'click'], [21, 'brake']],
    lines: [
      { at: 0, text: t('지어낸 이야기입니다. 아무도 없는 명왕성에서 작은 로봇 하나가 오늘도 일을 합니다.') },
      { at: 8, text: t('흩어진 쓰레기를 주워 담아, 네모난 덩어리로 꾹꾹 눌러 뭉칩니다.') },
      { at: 16, text: t('뭉친 덩어리를 차곡차곡 쌓아 올리면, 탑이 또 한 층 높아집니다.') },
      { at: 24, text: t('일을 마친 로봇이 고개를 들어 하늘을 봅니다. 저 멀리 밝은 점 하나가 태양입니다.') },
    ],
    unfold(t) {
      return { carry: ease(t, 4, 12), lift: ease(t, 12, 16), set: ease(t, 16, 21), back: ease(t, 21, 23), look: ease(t, 24, 26.5) };
    },
  },
  // Juno's one chance to be caught by Jupiter. burn: its main engine is lit; spin: how
  // far it has turned (radians; it spins faster for the burn and slows after).
  juno: {
    name: t('주노의 목성 도착'),
    day: t('2016년 7월 4일'),
    seconds: 40,
    downAt: 30,
    sounds: [[9, 'burnLong'], [30, 'stood']],
    lines: [
      { at: 0, text: t('2016년 7월 4일. 5년 동안 28억km를 날아온 주노가 목성에 다가갑니다. 기회는 한 번뿐입니다.') },
      { at: 7, text: t('흔들리지 않으려고 도는 빠르기를 1분에 두 바퀴에서 다섯 바퀴로 올립니다. 그리고 엔진을 켭니다.') },
      { at: 14, text: t('35분 동안 엔진을 태워 초속 542m를 줄여야 목성에 붙잡힙니다. 지구에서는 48분 늦게 압니다.') },
      { at: 22, text: t('목성의 방사선은 기계를 금세 망가뜨립니다. 주노의 두뇌는 두께 1cm 티타늄 금고 안에 있습니다.') },
      { at: 30, text: t('엔진이 꺼졌습니다. 1초도 어긋나지 않았습니다. 햇빛으로 움직이는 탐사선이 가장 멀리 간 기록입니다.') },
    ],
    unfold(t) {
      return { burn: t >= 9 && t < 30 ? 1 : 0, spin: 1.2 * t + 1.8 * (Math.max(0, t - 8) - Math.max(0, t - 33)) };
    },
  },
  // The thirteen craft that had no day yet (the user, 2026-10-06: "도킹할 수 있는 모든
  // 곳에는 애니 넣어"). Six meet a world that goes by behind them (pass: 0 → 1 across the
  // view), two look down and take one picture (looking: the camera is at work; snap: the
  // picture has come up), and the rest have values of their own.
  voyager2: {
    name: t('해왕성을 스치다'),
    day: t('1989년 8월 25일'),
    seconds: 36,
    downAt: 14,
    sounds: [[14, 'shutter'], [22, 'shutter'], [30, 'stood']],
    lines: [
      { at: 0, text: t('1989년 8월 25일. 떠난 지 12년, 보이저 2호가 해왕성에 다가갑니다. 이 행성에 온 탐사선은 지금까지 이것 하나뿐입니다.') },
      { at: 7, text: t('태양에서 45억km. 햇빛이 지구의 900분의 1이라, 사진이 흐려지지 않게 몸을 돌려 가며 오래 찍습니다.') },
      { at: 14, text: t('구름 꼭대기 위 4,950km를 지나갑니다. 지구만 한 검은 폭풍과 시속 2,000km의 바람을 봤습니다.') },
      { at: 22, text: t('다섯 시간 뒤 위성 트리톤을 지납니다. 영하 235도의 얼음 땅에서 검은 연기가 8km 높이로 솟고 있었습니다.') },
      { at: 29, text: t('목성, 토성, 천왕성, 해왕성. 네 행성을 모두 들른 탐사선도 이것뿐입니다. 2018년에는 태양권 밖으로 나갔습니다.') },
    ],
    unfold(t) {
      return { pass: clamp((t - 2) / 32) };
    },
  },
  pioneer10: {
    name: t('목성을 처음 만나다'),
    day: t('1973년 12월 4일'),
    seconds: 35,
    downAt: 14,
    sounds: [[14, 'shutter'], [28, 'stood']],
    lines: [
      { at: 0, text: t('1973년 12월 4일. 파이어니어 10호가 목성에 다가갑니다. 화성 너머로 간 탐사선은 이것이 처음입니다.') },
      { at: 7, text: t('소행성대를 지나다 부서질 것이라고 걱정했습니다. 일곱 달 동안 지났지만 큰 탈은 없었습니다.') },
      { at: 14, text: t('구름 꼭대기에서 13만km를 지나갑니다. 방사선이 사람이 죽는 양의 수백 배라 기계 몇이 탈이 났습니다.') },
      { at: 21, text: t('목성 사진 500장쯤을 보냈습니다. 이 길이 열려 보이저가 뒤따를 수 있었습니다.') },
      { at: 28, text: t('몸에는 사람 둘과 지구의 자리를 새긴 금빛 판이 붙어 있습니다. 2003년 1월 마지막 신호가 왔습니다.') },
    ],
    unfold(t) {
      // say: its bubble ("목성아. 스마일~") is up, from a second and a half before the shutter.
      return { pass: clamp((t - 2) / 31), say: ease(t, 12.3, 12.7) * (1 - ease(t, 15.6, 16)) };
    },
  },
  pioneer11: {
    name: t('토성을 처음 만나다'),
    day: t('1979년 9월 1일'),
    seconds: 35,
    downAt: 14,
    sounds: [[14, 'shutter'], [28, 'stood']],
    lines: [
      { at: 0, text: t('1979년 9월 1일. 떠난 지 6년 반, 파이어니어 11호가 토성에 다가갑니다. 토성에 온 첫 탐사선입니다.') },
      { at: 7, text: t('오는 길에 목성의 중력을 빌려 방향을 틀고, 태양계를 가로질러 날아왔습니다.') },
      { at: 14, text: t('고리 바깥을 지나 구름 꼭대기 위 2만 1천km를 스칩니다. 고리 평면을 지날 때 모두 숨을 죽였습니다.') },
      { at: 21, text: t('새 고리 F를 찾았고, 모르고 있던 작은 위성 곁을 수천km 차이로 스쳐 지나갔습니다.') },
      { at: 28, text: t('뒤따르던 보이저 1호와 2호는 이 길이 안전한 것을 알고 왔습니다. 신호는 1995년 11월에 끊겼습니다.') },
    ],
    unfold(t) {
      // say: Saturn's bubble ("첫 손님이네요") is up, from a second and a half before the shutter.
      return { pass: clamp((t - 2) / 31), say: ease(t, 12.3, 12.7) * (1 - ease(t, 15.6, 16)) };
    },
  },
  newHorizons: {
    name: t('가장 먼 만남'),
    day: t('2019년 1월 1일'),
    seconds: 36,
    downAt: 14,
    sounds: [[14, 'shutter'], [29, 'stood']],
    lines: [
      { at: 0, text: t('2019년 1월 1일. 명왕성을 지난 지 3년 반, 뉴호라이즌스가 카이퍼 벨트의 작은 천체 아로코스에 다가갑니다.') },
      { at: 7, text: t('태양에서 65억km. 사람이 만든 것이 찾아간 가장 먼 천체입니다. 신호가 지구에 닿는 데 여섯 시간이 걸립니다.') },
      { at: 14, text: t('3,500km 곁을 초속 14km로 지나갑니다. 길이 36km, 붉은 덩어리 둘이 붙은 눈사람 모양이었습니다.') },
      { at: 22, text: t('둘은 아주 천천히 다가와 살며시 붙었습니다. 45억 년 전 행성이 만들어지던 때의 모습 그대로입니다.') },
      { at: 29, text: t('아로코스는 포우하탄 말로 하늘이라는 뜻입니다. 뉴호라이즌스는 지금도 태양계 밖으로 날고 있습니다.') },
    ],
    unfold(t) {
      // say: its bubble ("눈사람이에요?") is up, from a second and a half before the shutter.
      return { pass: clamp((t - 2) / 32), say: ease(t, 12.3, 12.7) * (1 - ease(t, 15.6, 16)) };
    },
  },
  europaClipper: {
    name: t('화성의 힘을 빌리다'),
    day: t('2025년 3월 1일'),
    seconds: 35,
    downAt: 14,
    sounds: [[14, 'shutter'], [28, 'stood']],
    lines: [
      { at: 0, text: t('2024년 10월 14일 유로파 클리퍼가 떠났습니다. 날개를 펴면 30m가 넘는, NASA가 행성으로 보낸 가장 큰 탐사선입니다.') },
      { at: 7, text: t('목성까지 곧장 갈 힘은 없습니다. 먼저 화성 곁을 지나며 그 중력으로 길을 바꿉니다.') },
      { at: 14, text: t('2025년 3월 1일, 화성 위 884km를 지나갑니다. 지나는 김에 열화상 카메라와 레이더를 시험했습니다.') },
      { at: 21, text: t('2026년 12월에는 지구 곁을 지나며 속도를 얻습니다. 29억km를 날아 2030년 4월 목성에 닿습니다.') },
      { at: 28, text: t('목성의 달 유로파를 49번 스쳐 지나며 얼음 밑 바다를 살핍니다. 지구의 바다를 다 합친 것의 두 배쯤 되는 물입니다.') },
    ],
    unfold(t) {
      // say: its bubble ("화성아. 구멍 났어?") is up, from a second and a half before the shutter.
      return { pass: clamp((t - 2) / 31), say: ease(t, 12.3, 12.7) * (1 - ease(t, 15.6, 16)) };
    },
  },
  lucy: {
    name: t('소행성에 달이 있었다'),
    day: t('2023년 11월 1일'),
    seconds: 35,
    downAt: 14,
    sounds: [[14, 'shutter'], [15.5, 'discovered'], [21, 'shutter']],
    lines: [
      { at: 0, text: t('2023년 11월 1일. 목성 트로이 소행성으로 가던 루시가 연습 삼아 작은 소행성 딘키네시 곁을 지납니다.') },
      { at: 7, text: t('초속 4.5km, 430km 거리. 카메라 받침대가 소행성을 놓치지 않고 따라 도는지 시험하는 날입니다.') },
      { at: 14, text: t('너비 790m인 소행성 뒤에서 작은 달이 나타났습니다. 아무도 모르던 달입니다.') },
      { at: 21, text: t('더 지나가서 보니 그 달은 덩어리 둘이 붙은 것이었습니다. 이런 달은 처음 봤습니다. 이름은 셀람입니다.') },
      { at: 28, text: t('루시는 12년 동안 소행성 열한 곳을 찾아갑니다. 이름은 320만 년 전 사람 화석 루시에서 왔습니다.') },
    ],
    unfold(t) {
      // say: its bubble ("누구냐. 넌") is up, between the two shutters.
      return { pass: clamp((t - 2) / 31), moon: ease(t, 14, 19), pair: ease(t, 21, 25), say: ease(t, 16.2, 16.6) * (1 - ease(t, 20, 20.4)) };
    },
  },
  bepiColombo: {
    name: t('수성을 처음 스치다'),
    day: t('2021년 10월 1일'),
    seconds: 35,
    downAt: 14,
    sounds: [[14, 'shutter'], [28, 'stood']],
    lines: [
      { at: 0, text: t('2018년 10월 20일 베피콜롬보가 떠났습니다. 유럽의 궤도선과 일본의 궤도선 미오가 한 몸으로 묶여 갑니다.') },
      { at: 7, text: t('수성은 태양의 중력 깊숙이 있어 가서 멈추기가 어렵습니다. 지구 한 번, 금성 두 번, 수성 여섯 번을 스치며 속도를 줄입니다.') },
      { at: 14, text: t('2021년 10월 1일, 수성 위 199km를 처음 지나갑니다. 몸에 달린 작은 카메라로 분화구투성이 땅을 찍었습니다.') },
      { at: 21, text: t('2024년 엔진의 힘이 달려 길을 바꿨습니다. 도착은 2025년 12월에서 2026년 11월로 열한 달 늦어졌습니다.') },
      { at: 28, text: t('수성에 닿으면 둘은 갈라져 따로 돕니다. 이름은 수성을 여러 번 스치는 길을 찾아낸 이탈리아 과학자에게서 왔습니다.') },
    ],
    unfold(t) {
      // say: its bubble is up, from a second and a half before the shutter.
      return { pass: clamp((t - 2) / 31), say: ease(t, 12.3, 12.7) * (1 - ease(t, 15.6, 16)) };
    },
  },
  akatsuki: {
    name: t('다섯 해 만의 두 번째 시도'),
    day: t('2015년 12월 7일'),
    seconds: 35,
    downAt: 21,
    sounds: [[21, 'stood'], [29, 'shutter']],
    lines: [
      { at: 0, text: t('2010년 5월 21일 아카쓰키가 다네가시마에서 떠났습니다. 이름은 새벽이라는 뜻입니다.') },
      { at: 7, text: t('그해 12월 7일 금성 곁에서 엔진을 켰지만 2분 반 만에 꺼졌습니다. 탐사선은 금성을 지나쳐 태양을 돌기 시작했습니다.') },
      { at: 14, text: t('주 엔진은 깨져 못 쓰게 되었습니다. 다섯 해 동안 태양을 돌며 금성을 다시 만날 날을 기다렸습니다.') },
      { at: 21, text: t('2015년 12월 7일, 자세를 잡는 작은 엔진 넷을 20분 동안 켰습니다. 이번에는 금성 둘레에 들었습니다.') },
      { at: 28, text: t('곧 구름 꼭대기에서 길이 1만 km의 활 모양 무늬를 찍었습니다. 아래의 높은 땅이 공기를 밀어 올려 생긴 물결입니다.') },
    ],
    unfold(t) {
      // bow: the white bow over the highlands has shown; say: its bubble is up, once it is in.
      return { pass: clamp((t - 2) / 31), bow: ease(t, 28, 30), say: ease(t, 22.5, 22.9) * (1 - ease(t, 26.4, 26.8)) };
    },
  },
  mangalyaan: {
    name: t('첫 시도에 화성으로'),
    day: t('2014년 9월 24일'),
    seconds: 35,
    downAt: 21,
    sounds: [[21, 'stood'], [29, 'shutter']],
    lines: [
      { at: 0, text: t('2013년 11월 5일 망갈리안이 인도 스리하리코타에서 떠났습니다. 인도가 다른 행성으로 보낸 첫 탐사선입니다.') },
      { at: 7, text: t('로켓의 힘이 모자라 곧장 가지 못했습니다. 지구를 한 달 가까이 돌며 궤도를 키운 뒤 12월 1일 화성으로 떠났습니다.') },
      { at: 14, text: t('열 달을 날아 화성에 다가갔습니다. 300일 동안 쉬던 주 엔진을 이틀 전에 4초 동안 켜 보니 멀쩡했습니다.') },
      { at: 21, text: t('2014년 9월 24일, 엔진을 23분 동안 켜 속도를 줄였습니다. 화성이 탐사선을 붙잡았습니다.') },
      { at: 28, text: t('첫 시도에 화성 궤도에 든 나라는 인도가 처음입니다. 여섯 달을 버티게 만든 탐사선은 여덟 해 가까이 일했습니다.') },
    ],
    unfold(t) {
      // burn: the main engine is lit; say: its bubble is up, once the engine is out.
      return { pass: clamp((t - 2) / 31), burn: ease(t, 21, 21.6) * (1 - ease(t, 24.4, 25)), say: ease(t, 25.4, 25.8) * (1 - ease(t, 28.6, 29)) };
    },
  },
  dawn: {
    name: t('왜행성에 처음 닿다'),
    day: t('2015년 3월 6일'),
    seconds: 35,
    downAt: 21,
    sounds: [[21, 'stood'], [29, 'shutter']],
    lines: [
      { at: 0, text: t('2007년 9월 27일 돈 탐사선이 떠났습니다. 태양계가 처음 생기던 때를 알아보러 소행성대로 갔습니다.') },
      { at: 7, text: t('이온 엔진을 썼습니다. 미는 힘은 종이 한 장 무게쯤이지만, 몇 해를 쉬지 않고 켜 둘 수 있습니다.') },
      { at: 14, text: t('2011년 7월 소행성 베스타에 닿아 열네 달을 돌았습니다. 그러고는 궤도를 떠나 세레스로 향했습니다.') },
      { at: 21, text: t('2015년 3월 6일, 세레스가 탐사선을 붙잡았습니다. 왜행성의 궤도에 든 것도, 두 천체의 궤도에 차례로 든 것도 이 탐사선이 처음입니다.') },
      { at: 28, text: t('충돌구 안에 밝은 점들이 보였습니다. 땅속의 짠물이 올라와 마르고 남은 소금이었습니다.') },
    ],
    unfold(t) {
      // ion: the ion engine's pale beam is on; bright: the salt in the crater has shown.
      return { pass: clamp((t - 2) / 31), ion: ease(t, 7, 7.6) * (1 - ease(t, 20, 21)), bright: ease(t, 28, 30), say: ease(t, 30.3, 30.7) * (1 - ease(t, 33.6, 34)) };
    },
  },
  juice: {
    name: t('달과 지구를 잇달아 스치다'),
    day: t('2024년 8월 20일'),
    seconds: 35,
    downAt: 14,
    sounds: [[19.5, 'shutter'], [28, 'stood']],
    lines: [
      { at: 0, text: t('2023년 4월 14일 주스가 프랑스령 기아나에서 떠났습니다. 목성의 얼음 위성 셋을 살피러 가는 유럽의 탐사선입니다.') },
      { at: 7, text: t('길이 16m 레이더 안테나가 펴지다 걸렸습니다. 한 달 가까이 몸을 흔들고 햇볕에 데운 끝에 풀어냈습니다.') },
      { at: 14, text: t('2024년 8월 19일 달을, 하루 뒤 지구를 스쳤습니다. 달과 지구의 중력을 잇달아 빌린 탐사선은 처음입니다.') },
      { at: 21, text: t('2025년 8월에는 금성을 스쳤습니다. 지구를 두 번 더 스친 뒤 2031년 7월 목성에 닿습니다.') },
      { at: 28, text: t('2034년에는 가니메데 둘레에 듭니다. 지구의 달이 아닌 다른 달을 도는 첫 탐사선이 됩니다.') },
    ],
    unfold(t) {
      // The Moon goes by first (about 14 s), then Earth (about 19.5 s); say: its bubble.
      return { pass: clamp((t - 6) / 27), say: ease(t, 17.6, 18) * (1 - ease(t, 21, 21.4)) };
    },
  },
  mro: {
    name: t('낙하산을 찍다'),
    day: t('2012년 8월 6일'),
    seconds: 35,
    downAt: 14,
    sounds: [[14, 'shutter'], [15.2, 'discovered']],
    lines: [
      { at: 0, text: t('2012년 8월 6일. 화성 정찰 궤도선이 화성을 돕니다. 오늘은 땅이 아니라 하늘을 찍어야 합니다.') },
      { at: 7, text: t('큐리오시티가 대기로 뛰어들었습니다. 낙하산에 매달려 있는 시간은 2분도 안 됩니다.') },
      { at: 14, text: t('찰칵. 340km 떨어진 곳에서 낙하산과 그 아래 매달린 탐사차를 찍었습니다. 낙하산 지름은 16m입니다.') },
      { at: 21, text: t('2008년 피닉스가 내려올 때도 이렇게 찍었습니다. 다른 행성에 내리는 모습을 찍은 것은 그때가 처음입니다.') },
      { at: 28, text: t('2006년 3월에 도착해 지금껏 화성을 돕니다. 카메라는 300km 높이에서 책상만 한 것을 알아봅니다.') },
    ],
    unfold(t) {
      return { looking: t >= 7 && t < 20 ? 1 : 0, snap: ease(t, 14.2, 15.2) };
    },
  },
  lro: {
    name: t('달에 남은 발자국'),
    day: t('2009년 7월 17일'),
    seconds: 35,
    downAt: 14,
    sounds: [[14, 'shutter'], [15.2, 'discovered']],
    lines: [
      { at: 0, text: t('2009년 6월 18일 떠난 달 정찰 궤도선이 나흘 반 만에 달에 닿았습니다. 달의 가장 자세한 지도를 만들러 왔습니다.') },
      { at: 7, text: t('7월, 카메라를 시험하며 아폴로가 내렸던 자리 위를 지납니다. 40년 만에 다시 보는 곳입니다.') },
      { at: 14, text: t('찰칵. 착륙선의 아랫단이 그대로 서 있고 긴 그림자가 졌습니다. 7월 17일에 사진을 내놓았습니다.') },
      { at: 21, text: t('나중에 더 낮게 날며 찍은 사진에는 우주인들이 걸어 다닌 발자국 길과 월면차 바퀴 자국까지 보입니다.') },
      { at: 28, text: t('달의 남극에서는 영하 238도인 그늘을 쟀습니다. 태양계에서 잰 가장 추운 곳에 듭니다.') },
    ],
    unfold(t) {
      return { looking: t >= 7 && t < 20 ? 1 : 0, snap: ease(t, 14.2, 15.2) };
    },
  },
  // burn: its engines are lit; flick: the time, for the flame's flicker.
  danuri: {
    name: t('다누리, 달에 닿다'),
    day: t('2022년 12월 17일'),
    seconds: 35,
    downAt: 21,
    sounds: [[14, 'burnLong'], [21, 'stood']],
    lines: [
      { at: 0, text: t('2022년 8월 5일 한국의 첫 달 탐사선 다누리가 떠났습니다. 연료를 아끼려고 넉 달 반을 돌아가는 길을 골랐습니다.') },
      { at: 7, text: t('태양 쪽으로 155만km까지 나갔다가 돌아옵니다. 가는 길에 지구와 달을 한 장에 담은 사진도 찍었습니다.') },
      { at: 14, text: t('12월 17일 새벽, 엔진을 13분 동안 켜 속도를 줄입니다. 달의 중력에 붙잡혔습니다.') },
      { at: 21, text: t('다섯 번에 나눠 줄일 계획이었지만 세 번 만에 해냈습니다. 12월 27일 달 위 100km 궤도에 들어섰습니다.') },
      { at: 28, text: t('한국은 달에 탐사선을 보낸 일곱 번째 나라가 됐습니다. 싣고 간 카메라는 햇빛이 들지 않는 분화구 속을 찍습니다.') },
    ],
    unfold(t) {
      return { burn: t >= 14 && t < 21 ? 1 : 0, flick: t };
    },
  },
  // planet: where the planet is across the line from its star to the telescope (-1 → 1;
  // a crossing every five seconds from the eighth, three in all); dots: how many
  // measures have been drawn, one every half second (render/craftUnfold.js keplerTransit
  // puts the dips in the row of dots by the same count).
  kepler: {
    name: t('별빛이 깜빡이다'),
    day: t('2009년 3월 7일'),
    seconds: 38,
    downAt: 14,
    sounds: [[10.5, 'click'], [15.5, 'click'], [20.5, 'click'], [22, 'discovered']],
    lines: [
      { at: 0, text: t('2009년 3월 7일 케플러가 떠났습니다. 백조자리와 거문고자리 사이, 하늘 한 조각만 4년 동안 바라봅니다.') },
      { at: 7, text: t('별 15만 개의 밝기를 30분마다 잽니다. 행성이 별 앞을 지나면 별빛이 아주 조금 어두워집니다.') },
      { at: 14, text: t('지구만 한 행성이 태양만 한 별을 가리면 빛은 만분의 1쯤 줄어듭니다. 세 번 되풀이되면 행성으로 칩니다.') },
      { at: 22, text: t('이렇게 행성 2,600개 넘게를 찾았습니다. 별에는 행성이 있는 것이 보통이라는 것을 알게 됐습니다.') },
      { at: 30, text: t('2013년 자세를 잡는 바퀴가 고장 났지만 햇빛의 미는 힘으로 균형을 잡아 더 일했습니다. 2018년 연료가 다해 잠들었습니다.') },
    ],
    unfold(t) {
      const s = t - 8;
      return {
        planet: s >= 0 && s < 15 ? ((s % 5) / 5) * 2 - 1 : 9,
        dots: Math.max(0, Math.min(30, Math.floor(s / 0.5))),
      };
    },
  },
  chandra: {
    name: t('엑스선의 첫 빛'),
    day: t('1999년 8월 19일'),
    seconds: 37,
    downAt: 21,
    sounds: [[14, 'clunk'], [21, 'shutter'], [22.4, 'discovered']],
    lines: [
      { at: 0, text: t('1999년 7월 23일 찬드라가 우주왕복선 컬럼비아에 실려 올라갑니다. 선장 아일린 콜린스는 왕복선을 지휘한 첫 여성입니다.') },
      { at: 7, text: t('왕복선이 올린 것 가운데 가장 무거운 짐이었습니다. 엑스선은 공기에 막혀 땅에 닿지 않아 우주에서 봐야 합니다.') },
      { at: 14, text: t('지구에서 달까지의 3분의 1 되는 곳까지 나가는 길쭉한 궤도를 돕니다. 8월 12일 덮개를 엽니다.') },
      { at: 21, text: t('8월 19일, 첫 사진입니다. 320년쯤 전에 터진 별의 잔해 카시오페이아 A, 그 한가운데에 아무도 못 본 점이 있었습니다.') },
      { at: 29, text: t('터지고 남은 중성자별이었습니다. 찬드라는 그 뒤로 블랙홀과 은하단을 25년 넘게 지켜보고 있습니다.') },
    ],
    unfold(t) {
      return { looking: t >= 14 && t < 29 ? 1 : 0, snap: ease(t, 21.2, 22.4) };
    },
  },
  // tiles: how many squares of sky have been taken (six in all).
  euclid: {
    name: t('어두운 우주의 지도'),
    day: t('2023년 7월 1일'),
    seconds: 38,
    downAt: 12,
    // A click for every square as it comes (the user, 2026-10-06: "조각이 나올 떄마다
    // 찰칵해줘", then "찰칵만 하고, 각각이 올라오는 시간을 좀 빨리해줘... 반복되니까 지루하네"):
    // then "5초에 다 올라오게 해줘", then "그림을 6개로 줄이는건?"): six in five seconds, one
    // every five sixths of a second, with no beeps before them. (There were fifteen, a
    // second and a half apart.)
    sounds: [...Array.from({ length: 6 }, (_, k) => [7 + (k * 5) / 6, 'snap']), [12, 'stood']],
    lines: [
      { at: 0, text: t('2023년 7월 1일 유럽의 유클리드가 떠났습니다. 한 달 뒤 지구에서 150만km 떨어진 제자리에 닿았습니다.') },
      { at: 7, text: t('지름 1.2m 거울로 하늘을 한 조각씩 찍어 이어 붙입니다. 한 번에 보름달 두 개 반 넓이가 담깁니다.') },
      { at: 14, text: t('6년 동안 하늘의 3분의 1, 은하 수십억 개를 담습니다. 100억 년 전의 은하까지 봅니다.') },
      { at: 22, text: t('은하의 모양이 조금씩 찌그러진 것을 재면, 보이지 않는 암흑 물질이 어디에 있는지 알 수 있습니다.') },
      { at: 30, text: t('우주의 95%는 암흑 물질과 암흑 에너지입니다. 그것이 무엇인지는 아직 아무도 모릅니다.') },
    ],
    unfold(t) {
      return { tiles: Math.max(0, Math.min(6, (t - 7) * 1.2)) };
    },
  },
  // built: how many of its four groups have come and joined (the core, the first crew's
  // ship, Wentian, Mengtian); the part after the point is how far the next one has come.
  tiangong: {
    name: t('하늘 궁전을 짓다'),
    day: t('2021년 4월 29일'),
    seconds: 40,
    downAt: 28,
    sounds: [[4, 'clunk'], [12, 'dock'], [20, 'clunk'], [28, 'clunk'], [28.6, 'stood']],
    lines: [
      { at: 0, text: t('2021년 4월 29일, 중국의 우주정거장 톈궁의 첫 조각 톈허가 올라갑니다. 길이 16.6m, 사람이 사는 방입니다.') },
      { at: 8, text: t('6월 17일 선저우 12호가 첫 세 사람을 태우고 와 붙습니다. 셋은 석 달을 머물렀습니다.') },
      { at: 16, text: t('2022년 7월 24일 실험실 원톈이 옵니다. 앞문에 붙은 뒤 옆문으로 옮겨 답니다.') },
      { at: 24, text: t('10월 31일 두 번째 실험실 멍톈이 올라갑니다. 11월 3일 옆문으로 옮겨 달자 T자 모양이 됐습니다. 첫 조각을 올린 지 1년 반 만입니다.') },
      { at: 32, text: t('무게는 국제우주정거장의 4분의 1쯤입니다. 세 사람이 여섯 달씩 번갈아 살고 있습니다.') },
    ],
    unfold(t) {
      return { built: [0, 8, 16, 24].reduce((sum, from) => sum + clamp((t - from) / 4), 0) };
    },
  },
  // The seven of 2026-10-15 (the user: "애니는?", then "한꺼번에 다 만들어").
  // Hayabusa2 at Ryugu: dust flies up at the first touch (dust1), the crater the copper
  // lump made shows (crater), and dust flies again at the second touch beside it (dust2).
  hayabusa2: {
    name: t('류구에 두 번 내리다'),
    day: t('2019년 7월 11일'),
    seconds: 35,
    downAt: 24.5,
    sounds: [[15, 'clunk'], [21, 'shutter'], [24.5, 'stood']],
    lines: [
      { at: 0, text: t('2014년 12월 3일 하야부사2가 다네가시마에서 떠났습니다. 2018년 6월 지름 900m의 소행성 류구에 닿았습니다.') },
      { at: 7, text: t('류구는 팽이 모양이고 온통 돌무더기였습니다. 평평한 곳이 없어 내리는 날을 넉 달 미뤘습니다.') },
      { at: 14, text: t('2019년 2월 22일 첫 착지. 뿔 끝이 땅에 닿는 순간 작은 총알을 쏘아 튀어 오른 흙을 담았습니다.') },
      { at: 21, text: t('4월에는 구리 덩어리를 쏘아 구덩이를 팠고, 7월 11일 그 곁에 다시 내렸습니다. 땅속의 흙까지 담았습니다.') },
      { at: 28, text: t('2020년 12월 6일 캡슐이 호주 사막에 떨어졌습니다. 흙 5.4g 안에서 생명의 재료인 아미노산이 나왔습니다.') },
    ],
    unfold(t) {
      return { pass: clamp((t - 2) / 31), dust1: clamp((t - 15) / 3.5), crater: ease(t, 21, 22), dust2: clamp((t - 24.5) / 3.5), say: ease(t, 10.5, 10.9) * (1 - ease(t, 13.6, 14)) };
    },
  },
  // SOHO at L1: the Sun comes in and stays; a disc is put before it (cover) and the faint
  // corona round it shows (corona); a small comet dives into the Sun and is gone (comet).
  soho: {
    name: t('태양을 가리면 보이는 것'),
    day: t('1995년 12월 2일'),
    seconds: 35,
    downAt: 25,
    sounds: [[7.5, 'clunk'], [25, 'discovered']],
    lines: [
      { at: 0, text: t('1995년 12월 2일 소호가 떠났습니다. 지구에서 태양 쪽으로 150만km, L1 점에 자리 잡고 태양을 지켜봅니다.') },
      { at: 7, text: t('카메라 앞에 작은 원판을 세워 태양의 밝은 몸을 가립니다. 그러면 둘레로 뻗은 희미한 코로나가 보입니다.') },
      { at: 14, text: t('1998년 6월 연락이 끊겼습니다. 한 달 만에 아레시보 전파 망원경으로 찾아냈고, 석 달 만에 다시 깨웠습니다.') },
      { at: 21, text: t('사진 속에 태양으로 뛰어들다 녹아 없어지는 작은 혜성이 자꾸 보였습니다. 사진은 누구나 볼 수 있게 올라옵니다.') },
      { at: 28, text: t('2024년 3월, 그 사진으로 찾은 혜성이 5,000개가 되었습니다. 대부분 집에서 사진을 들여다본 사람들이 찾았습니다.') },
    ],
    unfold(t) {
      return { pass: clamp((t - 1) / 14), cover: ease(t, 7, 8.5), corona: ease(t, 8, 10), comet: clamp((t - 21) / 4), say: ease(t, 25.6, 26) * (1 - ease(t, 29.2, 29.6)) };
    },
  },
  // Solar Orbiter: the Sun comes in and stays, small flares flicker on it (fires, flick:
  // the time), and it tips over until its south pole is turned to the watcher (tilt).
  solarOrbiter: {
    name: t('태양의 남극을 보다'),
    day: t('2025년 3월'),
    seconds: 35,
    downAt: 28,
    sounds: [[14.5, 'click'], [28, 'shutter'], [29.2, 'discovered']],
    lines: [
      { at: 0, text: t('2020년 2월 10일 솔라 오비터가 미국 플로리다에서 떠났습니다. 유럽과 미국이 함께 만든 태양 탐사선입니다.') },
      { at: 7, text: t('태양 쪽 방패는 500도 넘게 달궈집니다. 방패에 낸 작은 문을 열고 그 틈으로 태양을 들여다봅니다.') },
      { at: 14, text: t('처음 찍은 사진에 아주 작은 불꽃이 가득했습니다. 크기가 작은 나라만 해서 캠프파이어라는 이름이 붙었습니다.') },
      { at: 21, text: t('금성을 스칠 때마다 궤도가 조금씩 기울었습니다. 2025년 2월에는 태양의 적도에서 17도 기울었습니다.') },
      { at: 28, text: t('2025년 3월 태양의 남극을 처음 찍었습니다. 남극의 자기장은 한쪽으로 모이지 않고 뒤섞여 있었습니다.') },
    ],
    unfold(t) {
      return { pass: clamp((t - 1) / 14), fires: ease(t, 14, 15) * (1 - ease(t, 20.5, 21.5)), flick: t, tilt: ease(t, 21, 27.5), say: ease(t, 24, 24.4) * (1 - ease(t, 27.2, 27.6)) };
    },
  },
  // Tianwen-1 at Mars: the planet comes in and stays, the lander drops away from the
  // orbiter toward it (drop), and where it came down shows as a spark (site).
  tianwen1: {
    name: t('주룽을 내려보내다'),
    day: t('2021년 5월 15일'),
    seconds: 35,
    downAt: 21,
    sounds: [[14.5, 'clunk'], [21, 'stood']],
    lines: [
      { at: 0, text: t('2020년 7월 23일 톈원 1호가 하이난섬 원창에서 떠났습니다. 궤도선, 착륙선, 탐사차를 한꺼번에 실었습니다.') },
      { at: 7, text: t('2021년 2월 10일 화성 궤도에 들었습니다. 석 달 동안 내릴 자리인 유토피아 평원을 내려다보았습니다.') },
      { at: 14, text: t('5월 15일, 착륙선이 궤도선에서 떨어져 나갑니다. 낙하산을 펴고, 엔진을 켜고 내려앉습니다.') },
      { at: 21, text: t('5월 22일 탐사차 주룽이 땅으로 내려섰습니다. 계획한 90일을 넘겨 1년 가까이 1,921m를 달렸습니다.') },
      { at: 28, text: t('처음 가는 길에 궤도에 들고, 내리고, 달리기까지 해낸 나라는 중국이 처음입니다. 이름은 불의 신 축융에서 왔습니다.') },
    ],
    unfold(t) {
      return { pass: clamp((t - 2) / 31), drop: clamp((t - 14.5) / 6), site: ease(t, 21, 22), say: ease(t, 11, 11.4) * (1 - ease(t, 14.1, 14.5)) };
    },
  },
  // OSIRIS-REx at Bennu: the asteroid comes in and stays, and at the touch stones and
  // dust burst up from it (dust).
  osirisRex: {
    name: t('베누에 손을 대다'),
    day: t('2020년 10월 20일'),
    seconds: 35,
    downAt: 14.5,
    sounds: [[14.5, 'clunk'], [21, 'stood']],
    lines: [
      { at: 0, text: t('2016년 9월 8일 오시리스-렉스가 떠났습니다. 2018년 12월 지름 500m의 소행성 베누에 닿았습니다.') },
      { at: 7, text: t('고운 모래밭일 줄 알았던 베누는 큰 바위투성이였습니다. 내릴 자리로 지름 20m의 나이팅게일 분화구를 골랐습니다.') },
      { at: 14, text: t('2020년 10월 20일, 팔 끝을 땅에 6초 동안 댔습니다. 질소를 뿜어 튀어 오른 돌과 흙을 머리에 담았습니다.') },
      { at: 21, text: t('땅은 거의 버티지 못했습니다. 팔은 50cm 가까이 파고들었고, 그대로 있었다면 탐사선이 빠져들 뻔했습니다.') },
      { at: 28, text: t('2023년 9월 24일 캡슐이 미국 유타 사막에 내렸습니다. 121.6g이 들어 있었고, 그 안에서 생명의 재료가 나왔습니다.') },
    ],
    unfold(t) {
      return { pass: clamp((t - 2) / 31), dust: clamp((t - 14.5) / 5), say: ease(t, 10.6, 11) * (1 - ease(t, 13.8, 14.2)) };
    },
  },
  // Hera: Didymos and its small moon come in; DART flies into the moon (dart: 0 → 1 is
  // its flight to the hit), it flashes (flash), and a tail of stones grows from it (tail).
  // orbit: how far the small moon has gone round.
  hera: {
    name: t('부딪힌 자리를 보러'),
    day: t('2022년 9월 26일'),
    seconds: 35,
    downAt: 21,
    sounds: [[4.5, 'clunk'], [21, 'stood']],
    lines: [
      { at: 0, text: t('2022년 9월 26일. 미국의 다트가 초속 6km로 소행성 디모르포스에 부딪혔습니다. 일부러 부딪힌 것입니다.') },
      { at: 7, text: t('디모르포스는 지름 150m쯤, 큰 소행성 디디모스를 도는 작은 달입니다. 지구로 오는 돌을 밀어낼 수 있는지 시험했습니다.') },
      { at: 14, text: t('한 바퀴에 11시간 55분 걸리던 것이 32분 줄었습니다. 부서져 나간 돌이 꼬리처럼 1만km 넘게 뻗었습니다.') },
      { at: 21, text: t('2024년 10월 7일 유럽의 헤라가 떠났습니다. 2025년 3월 화성을 스치며 작은 위성 데이모스를 찍었습니다.') },
      { at: 28, text: t('2026년 12월 디디모스에 닿아 부딪힌 자리를 살핍니다. 싣고 간 작은 위성 하나는 디모르포스에 내려앉아 봅니다.') },
    ],
    unfold(t) {
      return { pass: clamp(t / 33), orbit: 0.3 * t, dart: clamp((t - 1.5) / 3), flash: ease(t, 4.5, 4.8) * (1 - ease(t, 5.2, 7)), tail: ease(t, 14, 20), say: ease(t, 23, 23.4) * (1 - ease(t, 26.6, 27)) };
    },
  },
  // TESS: strips of sky come up one after another round the pole, thirteen to a half of
  // the sky (strips), and then one star dims now and then as a planet crosses it (blink).
  tess: {
    name: t('하늘을 띠로 나누어 보다'),
    day: t('2018년 4월 18일'),
    seconds: 35,
    downAt: 22,
    sounds: [[7, 'snap'], [22, 'discovered']],
    lines: [
      { at: 0, text: t('2018년 4월 18일 테스가 미국 플로리다에서 떠났습니다. 케플러가 하늘 한 조각을 봤다면 테스는 하늘 거의 전부를 봅니다.') },
      { at: 7, text: t('카메라 넷이 길게 이어진 하늘의 띠 하나를 27일 동안 바라봅니다. 그다음 옆 띠로 넘어갑니다.') },
      { at: 14, text: t('달과 박자를 맞춘 궤도를 13.7일에 한 바퀴 돕니다. 달에 끌려 흔들리지 않아 오래 머물 수 있습니다.') },
      { at: 21, text: t('가까이 있는 밝은 별들을 봅니다. 그래서 찾은 행성은 다른 망원경으로 그 공기까지 살펴볼 수 있습니다.') },
      { at: 28, text: t('행성 후보를 7,000개 넘게 찾았고 그중 600개 넘게가 행성으로 밝혀졌습니다. 지구만 한 행성도 여럿입니다.') },
    ],
    unfold(t) {
      return { strips: Math.max(0, Math.min(13, (t - 7) * 1.1)), blink: t >= 22 ? t - 22 : -1, say: ease(t, 9, 9.4) * (1 - ease(t, 12.2, 12.6)) };
    },
  },
};
