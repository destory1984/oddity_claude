// 우주 관광 추천코스, in the journal's flight tab: a press jumps her to the start of a round
// and the orbit lock carries her round by itself, until a key is pressed (the user,
// 2026-11-02: "지금 내가 돌고 있는 비행 경로도 되게 좋거든.. 이런걸 얘기하는거야", "1번은 지금 내가
// 돌고 있는 궤도", "우주 관광 추천코스라는 이름으로 메뉴에 만들고"). The rest are what amateur
// astronomers' lists name most often (Sky at Night's hundred, Astronomy Trek's ten,
// Astronomy's and New Atlas's beginners' lists, counted 2026-11-02), those the game draws.
// M33 goes with M31, 15 degrees from it; the Crab and Ring nebulae are not in the game.
//
// body: what she goes round. lapS: a round in seconds. A round is kept in one of four ways:
//   sun: from and toward, in the directions of core/startSpots.js, measured to the Sun;
//   sky: a thing of the fixed sky stands overDeg above the plane of the round, so that it
//     keeps passing over the body; 'milkyWay': the plane is the galaxy's and the band runs
//     behind the body all the way round;
//   rings: inclined overDeg to the rings, starting roundDeg from the Sun's side.
//   rail: round a stretch of the aurora over the night side, which no lock can do: the
//     lock goes round a body, and the ring shows on the night side only (the user,
//     2026-11-02: "오로라만 집중적으로 보는 곳으로", "이건 맴돌기가 아니네..."). atKm: how high the
//     point she looks at stands, in the curtain (100 to 1,500 km up); highKm: how high she
//     flies; rangeKm: how far off she goes round it, through the curtain twice a lap;
//     startS: how far into a lap it starts, where the curtains stand thickest.
//   rail.oval: along the aurora's ring instead (ovalAt below): the course Drifting Over
//     the Aurora since 2026-11-25; the round above is no longer flown.
//   rail.orbit: a low round of the whole body, through midnight, dawn, noon and dusk,
//     looking ahead along the way at lookDeg under the level, so the horizon stands low in
//     the view and the Sun comes up over it (an orbital sunrise; the user, 2026-11-18:
//     "2", for a course of the dawn layers drawn in shaders/air.frag). highKm: how high.
//   rail.cupola: a round over both poles, looking out of a side window from inside the
//     station's cupola (main.js cupolaView draws the window and what floats in it).
// rollDeg: the view turned, for a band that lies across a tall screen.
// learn: an explainer, listed in the journal under 이야기 → 우주 상식, not with the courses
//   flown for the view (the user, 2026-11-27: "추천 우주멍 코스에서 우주 상식을 별도의 탭으로
//   빼자", "그럼 이야기에 넣을까", "그래도 우주멍은 위로 올려. 7개로 해").
// koOnly: a space fact made in Korean only, hidden from the journal in the other languages
// (the user, 2026-12-14: "앞으로 우주 상식은 한국어로만 개발. 나머지 언어는 개발 중단", "코스는 가려").
import { orientationFrom, right, up } from './orientation.js';
import { GALACTIC_CENTRE, GALACTIC_POLE, GALAXIES, NEBULAE, fromEquatorial } from './sky.js';
import { outOf, sunFrame } from './startSpots.js';
import { t } from './i18n.js';

export const COURSES = [
  { id: 'auroraDrift', body: 'earth', lapS: 240, rail: { oval: { latDeg: 65.8, ringDeg: 67, highKm: 420, atKm: 200, aheadDeg: 35, fromDeg: -45, toDeg: 45 }, loops: true, startS: 0, fades: [239.2] }, name: t('오로라 유영'), todo: t('북극을 두른 오로라 고리를 따라 밤하늘을 날며, 강물처럼 길게 이어진 빛의 커튼을 봅니다.') },
  // At the height of the round the user flew; its plane leans to the line of day and night,
  // for the Sun in view puts out the rest (the user, 2026-11-02: "태양이 안 보였으면 좋겠어").
  // Half the pace it had (the user, 2026-12-04: "지구 한 바퀴... 회전 속도 절반으로"): 240 s a round.
  { id: 'earthRound', body: 'earth', lapS: 240, radii: 4.31, name: t('지구 한 바퀴'), todo: t('네 분 동안 지구를 한 바퀴 비행합니다. 낮과 밤, 오로라가 차례로 지나갑니다.'),
    sun: { from: [0.5, 0, -0.87], toward: [0, 1, 0] } },
  // 360 s a lap: the layers last about eight seconds, the Sun about half a minute to come up.
  // In the station's cupola, round the Earth over both poles through day, dusk, night and
  // dawn, looking out of a side window square to the way she goes, so the Sun, which stays
  // in the plane of the round, never stands in the window. 1,000 km up, higher than the
  // station's 400 km, for more of the Earth in the window (the user, 2026-11-19: "조금 더
  // 고도를 높이면?"); 105 minutes a round as at that height, flown at twice the pace (the
  // user: "지구 이동 속도를 2배로"; main.js CUPOLA_PACE). overHorizonDeg: how far over the
  // horizon the middle of the view stands; leadS: when she passes over Seoul at night.
  { id: 'cupola', body: 'earth', lapS: 3150, rail: { cupola: true, cabin: 'assets/cupola/frame.webp', highKm: 1000, overHorizonDeg: 5, startS: 0, leadS: 700 }, name: t('큐폴라에서 본 지구'), todo: t('큐폴라는 국제우주정거장 아래쪽에 달린, 창 일곱 개짜리 둥근 전망대입니다. 그 창 안에서 지구를 내려다봅니다. 낮과 노을, 밤의 도시 불빛이 지나갑니다.') },
  // Apollo 11's way (the user, 2026-11-19: "그럼 아폴로 하자"): a parking orbit round the
  // Earth, the burn for the Moon, the three days' coast, into orbit round the Moon behind it,
  // and the earthrise. legs: when each part ends, in seconds.
  { id: 'apollo11', body: 'earth', lapS: 1100, rail: { apollo: true, dock: { from: 714, hold: [724, 729], holdKm: 45, top: 731, topKm: 40, topCabin: 'assets/tours/eagle-top.webp', hatchKm: [1.8, 0.6], capture: 741, latch: 748, pullS: 1.2, to: 752, farKm: 150, nearKm: 12, sizeKm: 9 }, undock: { from: 490, part: 491.5, to: 522.5, nearKm: 14, farKm: 150, sizeKm: 9 }, burns: [{ from: 130, to: 150, power: 0.85, buzz: true }, { from: 322, to: 340, power: 0.8, buzz: true }, { from: 509, to: 594.6, power: 0.45, landing: true }, { from: 700, to: 712, power: 0.6, buzz: true }, { from: 800, to: 820, power: 0.8, buzz: true }], landing: { dust: 560, contact: 594, touch: 594.6, lamp: [714, 1592, 902, 1700], gauge: [547.5, 1652.5, 87] }, cabin: 'assets/tours/apollo-cabin.webp', cabins: [{ at: 0, cabin: 'assets/tours/apollo-cabin.webp' }, { at: 490, cabin: 'assets/tours/eagle-cabin.webp', aim: [-0.12, -0.12] }, { at: 731, cabin: 'assets/tours/eagle-top.webp', tilt: -Math.PI / 2, aim: [-0.03, 0.11], captionY: 74 }, { at: 752, cabin: 'assets/tours/apollo-cabin.webp' }], glow: { from: 980, peak: 1005, to: 1035 }, shakes: [{ from: 19, peak: 23, to: 60, power: 0.65 }, { from: 49, peak: 50, to: 53, power: 0.65 }, { from: 71, peak: 72, to: 75, power: 0.65 }, { from: 491.5, peak: 491.6, to: 492.6 }, { from: 594.6, peak: 594.7, to: 596.2 }, { from: 741, peak: 741.1, to: 742.6 }, { from: 749.2, peak: 749.3, to: 751 }], still: [[-26, 100], [130, 150], [322, 342], [505, 750], [800, 820], [980, 1100]], fades: [99.2, 1099.2], loops: true, ascent: { liftoff: 20, insert: 92, insertKm: 185 }, sounds: [[20, 'liftoff'], [26, 'roll'], [50, 'staging'], [52, 'ascent'], [72, 'staging'], [491.5, 'parting'], [594, 'contact'], [594.6, 'touchdown'], [700, 'ascent'], [741, 'capture'], [748.95, 'latches'], [982, 'burnLong'], [1003, 'burnLong'], [1056, 'chute']], captions: [{ at: -25, text: t('1969년 7월 16일, 미국 플로리다의 케네디 우주센터. 왼쪽의 큰 건물에서 로켓을 세워서 조립합니다.') }, { at: -18, text: t('다 만든 로켓은 운반차에 실려 시속 1.6km로, 5.6km 떨어진 발사대까지 갑니다.') }, { at: -11, text: t('39A 발사대에 선 아폴로 11호의 새턴 5호. 높이 110m, 연료를 채우면 2,900톤입니다.') }, { at: 1, text: t('그날 아침, 세 사람은 새턴 5호 꼭대기의 사령선에 누워 있습니다.') }, { at: 11, text: t('발사 9초 전, 1단 엔진 다섯 개에 불이 붙습니다.') }, { at: 21, text: t('이륙! 높이 110m의 새턴 5호가 떠오릅니다. 발사탑을 벗어나자 관제가 휴스턴으로 넘어갑니다.') }, { at: 36, text: t('기체를 돌려 동쪽 바다 쪽으로 눕기 시작합니다. 곧 소리보다 빨라집니다.') }, { at: 50, text: t('약 2분 42초 뒤 1단이 떨어져 나갑니다. 그동안 연료와 산화제 2천 톤을 태웠습니다.') }, { at: 66, text: t('2단과 3단이 차례로 타고, 발사 11분 49초 만에 고도 190km 궤도에 오릅니다.') }, { at: 82, text: t('창밖의 하늘이 검어지고, 둥근 지구의 가장자리가 보입니다.') }, { at: 102, text: t('지구 궤도에 올랐습니다. 지구를 한 바퀴 반 돌며 우주선을 점검합니다.') }, { at: 112, text: t('창밖은 고도 190km. 타고 있는 사람은 암스트롱, 올드린, 콜린스 세 사람입니다.') }, { at: 122, text: t('곧 3단 로켓을 다시 켜고 달로 가는 길에 오릅니다.') }, { at: 134, text: t('엔진이 6분 가까이 타며 우주선은 시속 3만 9천km까지 빨라집니다.') }, { at: 162, text: t('지구가 점점 작아집니다. 달까지 38만km, 사흘이 걸리는 길입니다.') }, { at: 200, text: t('가는 동안 우주선은 한쪽만 햇볕에 달궈지지 않게 천천히 돌았습니다. 바비큐 굴리기라고 불렀습니다.') }, { at: 250, text: t('7월 19일, 달 뒤편으로 들어서면 지구와의 무선이 끊깁니다.') }, { at: 294, text: t('달 뒤편에서 엔진을 켜 속도를 줄여야 달 궤도에 붙잡힙니다.') }, { at: 342, text: t('달 궤도에 들어섰습니다. 아래는 지구에서는 한 번도 보이지 않는 달의 뒤편입니다.') }, { at: 368, text: t('곧 달의 지평선 위로 지구가 떠오릅니다. 지구돋이입니다.') }, { at: 400, text: t('지구돋이를 처음 사진으로 남긴 것은 1968년 크리스마스이브, 아폴로 8호였습니다.') }, { at: 467, text: t('7월 20일, 암스트롱과 올드린이 착륙선 이글로 옮겨 탑니다. 콜린스는 사령선 컬럼비아에 남습니다.') }, { at: 493, text: t('이글이 컬럼비아에서 떨어져 나왔습니다. 이제 이글의 세모난 창으로 봅니다.') }, { at: 509, text: t('엔진을 켜고 고요의 바다로 내려가기 시작합니다. 12분 동안의 하강입니다.') }, { at: 525, text: t('경보 "1202"가 울립니다. 켜 둔 레이더가 컴퓨터를 바쁘게 해 울렸지만, 컴퓨터는 착륙에 꼭 필요한 일만 남기고 계속했습니다.') }, { at: 545, text: t('컴퓨터가 고른 자리는 바위가 널린 분화구였습니다. 암스트롱이 손으로 몰아 넘어갑니다.') }, { at: 565, text: t('"60초." 연료가 얼마 남지 않았다고 지상에서 알립니다. 엔진 바람에 먼지가 날립니다.') }, { at: 597, text: t('"휴스턴, 여기는 고요의 기지. 이글은 착륙했다." 한국 시간으로 7월 21일 새벽 5시 17분이었습니다.') }, { at: 615, text: t('창밖은 잿빛 땅과 검은 하늘, 그리고 지구입니다.') }, { at: 632, text: t('원래는 한숨 자고 나갈 계획이었지만, 두 사람은 바로 나가겠다고 했습니다.') }, { at: 660, text: t('여섯 시간 반 뒤 암스트롱이 첫발을 디뎠습니다. "한 사람에게는 작은 한 걸음이지만, 인류에게는 위대한 도약이다."') }, { at: 680, text: t('둘은 2시간 31분 동안 걸으며 성조기를 세우고 돌과 흙 21.5kg을 모았습니다. 바람이 없어 발자국은 오래 남습니다.') }, { at: 700, text: t('21시간 36분 만에 이글의 윗부분이 아랫부분을 발사대 삼아 떠오릅니다.') }, { at: 720, text: t('엔진 바람에 성조기가 쓰러지는 것을 올드린이 창으로 보았습니다.') }, { at: 726, text: t('컬럼비아가 다가옵니다. 콜린스가 혼자 달을 돌며 기다리고 있었습니다.') }, { at: 731, text: t('이글의 천장 창으로 올려다봅니다. 컬럼비아가 머리 위로 내려옵니다.') }, { at: 741, text: t('탐침이 걸리는 순간 두 배가 크게 흔들렸습니다. 콜린스가 손으로 자세를 바로잡았습니다.') }, { at: 752, text: t('네 시간쯤 뒤 이글은 컬럼비아와 다시 만나 붙었습니다. 다시 사령선의 창입니다.') }, { at: 772, text: t('세 사람이 다시 모였습니다. 이글의 윗부분은 떼어 달 궤도에 남겨 두었습니다.') }, { at: 804, text: t('달 뒤편에서 엔진이 2분 반 동안 타며 지구로 향합니다.') }, { at: 816, text: t('그때까지 컬럼비아는 달 궤도를 서른 바퀴 돌았습니다.') }, { at: 836, text: t('달이 작아집니다. 지구까지 이틀 반 길입니다.') }, { at: 880, text: t('돌아오는 길에 세 사람은 TV 중계로 지구의 사람들에게 고맙다는 인사를 전했습니다.') }, { at: 930, text: t('7월 24일, 지구가 다가옵니다. 들어가는 각도가 조금만 어긋나도 대기에 튕겨 나가거나 타 버립니다.') }, { at: 984, text: t('시속 4만km로 대기에 부딪힙니다. 바닥의 방열판이 수천 도의 열을 견딥니다.') }, { at: 1004, text: t('불꽃에 둘러싸여 몇 분 동안 무선이 끊깁니다.') }, { at: 1042, text: t('작은 낙하산 두 개가 먼저 펴져 캡슐을 붙잡습니다.') }, { at: 1056, text: t('고도 3km. 큰 낙하산 세 개가 펴집니다.') }, { at: 1080, text: t('태평양에 내렸습니다. 항공모함 호넷이 세 사람을 맞았습니다. 8일 3시간 18분의 여행이었습니다.') }], cabinKeys: [{ cabin: 'assets/tours/apollo-cabin.webp', does: 'sound', label: 'Sound', hit: [862, 150, 935, 265], lever: [862, 152, 938, 264], down: { src: 'assets/tours/apollo-switch-down.webp', x: 840, y: 130, w: 220, h: 170 }, labelY: 160 }, { cabin: 'assets/tours/apollo-cabin.webp', does: 'music', label: 'Music', hit: [965, 170, 1040, 280], lever: [962, 173, 1038, 281], down: { src: 'assets/tours/apollo-switch-down.webp', x: 840, y: 130, w: 220, h: 170 }, labelY: 180 }, { cabin: 'assets/tours/apollo-cabin.webp', does: 'caption', label: 'Caption', hit: [1065, 185, 1140, 295], lever: [1063, 186, 1139, 298], down: { src: 'assets/tours/apollo-switch3-down.webp', x: 1040, y: 150, w: 140, h: 150 }, labelY: 196 }, { cabin: 'assets/tours/eagle-cabin.webp', does: 'sound', label: 'Sound', hit: [704, 1165, 800, 1300], lever: [704, 1165, 800, 1309], down: { src: 'assets/tours/eagle-switch-down.webp', x: 690, y: 1150, w: 350, h: 180 }, labelY: 1170 }, { cabin: 'assets/tours/eagle-cabin.webp', does: 'music', label: 'Music', hit: [814, 1165, 910, 1300], lever: [814, 1165, 910, 1309], down: { src: 'assets/tours/eagle-switch-down.webp', x: 690, y: 1150, w: 350, h: 180 }, labelY: 1170 }, { cabin: 'assets/tours/eagle-cabin.webp', does: 'caption', label: 'Caption', hit: [926, 1165, 1022, 1300], lever: [926, 1165, 1022, 1309], down: { src: 'assets/tours/eagle-switch-down.webp', x: 690, y: 1150, w: 350, h: 180 }, labelY: 1170 }], pace: 1, countdowns: [{ at: 20, from: 20, beeps: 10, said: t('발사까지'), go: t('이륙!') }, { at: 130, from: 25, beeps: 10, said: t('달로 가는 점화까지'), go: t('점화!'), goCue: 'none' }, { at: 322, from: 20, beeps: 10, said: t('달 궤도 진입 점화까지'), go: t('점화!'), goCue: 'none' }, { at: 800, from: 30, beeps: 10, said: t('지구로 돌아가는 점화까지'), go: t('점화!'), goCue: 'none' }], met: [[20, 0], [92, 0.197], [130, 2.73], [294, 75.83], [490, 100.2], [595, 102.76], [660, 109.41], [700, 124.37], [748, 128.05], [800, 135.4], [980, 195.05], [1080, 195.3]], phases: [[20, t('발사')], [100, t('지구 궤도')], [130, t('달로 가는 길')], [300, t('달 궤도')], [490, t('달로 내려가는 중')], [595, t('달 표면')], [700, t('달 궤도')], [800, t('지구로 가는 길')], [980, t('대기권 진입')], [1080, t('태평양')]], startS: -26, photos: [{ from: -26, to: -12, src: 'assets/tours/kennedy-pan.webp', pan: [5, 90], zoom: [1.06, 1] }, { from: -12, to: 0, src: 'assets/tours/pad.webp', pan: [61, 61], zoom: [1, 3.2], origin: '50% 32%' }], parkKm: 190, moonKm: 110, legs: { launch: 100, park: 30, burn: 50, coast: 230, rise: 290, undock: 405, land: 495, liftoff: 600, dock: 650, tei: 700, teiEnd: 720, home: 880, chute: 940, end: 980 } }, name: t('아폴로 11호의 길'), todo: t('지구를 돌다 달로 떠나, 사흘 길을 건너 달 뒤편을 돌며 지구돋이를 봅니다.') },
  // Discovery's flight that let Hubble go, STS-31, April 1990 (the user, 2026-11-19:
  // "우주왕복선 중에서 유명한게 뭐였지? 그거 관광 비행 코스"; the flight chosen with GPT): from the
  // aft flight deck, Hubble just let go of, over the Earth; the shuttle backs away and the
  // telescope goes small; at the end the view turns to the horizon ahead.
  { id: 'discovery', body: 'earth', lapS: 480, rail: { shuttle: true, arm: true, craftLook: 'hubble1990', cabin: 'assets/tours/shuttle-cabin.webp', floaters: ['assets/tours/candy.webp'], pace: 50, nearKm: 14, farKm: 600, turnS: 330, loops: true, fades: [479.2], startS: -30, photos: [{ from: -30, to: -14, src: 'assets/tours/hubble-grapple.webp', pan: [30, 62], zoom: [1.08, 1] }, { from: 440, to: 480, src: 'assets/tours/pillars.webp', pan: [18, 48], zoom: [1.15, 1], origin: '50% 30%' }], countdowns: [{ at: 0, from: 10, beeps: 10, said: t('허블 분리 카운트다운'), go: t('분리!'), goCue: 'click' }], met: [[-30, 30.55], [0, 31.07], [330, 32.6], [480, 33.2]], phases: [[-30, t('놓기 전')], [0, t('놓아줌')], [40, t('멀어지는 중')], [330, t('지구 궤도')]], captions: [{ at: -29, text: t('1990년 4월 25일, 지구 위 612km. 우주 왕복선 디스커버리의 로봇팔이 허블 우주망원경을 들고 있습니다.') }, { at: -18, text: t('팔을 움직이는 사람은 스티븐 홀리. 이제 허블을 우주에 놓아줄 차례입니다.') }, { at: 1, text: t('허블이 팔에서 떨어졌습니다. 이제 혼자 우주에 떠 있습니다.') }, { at: 14, text: t('길이 13m, 무게 11톤. 버스 한 대만 한 망원경입니다.') }, { at: 42, text: t('디스커버리가 허블에게서 천천히 멀어집니다.') }, { at: 68, text: t('이름은 천문학자 에드윈 허블에게서 왔습니다. 우리 은하 밖에도 은하가 있고, 우주가 커지고 있다는 것을 밝힌 사람입니다.') }, { at: 96, text: t('별이 반짝이는 것은 공기가 별빛을 흔들기 때문입니다. 허블은 공기가 없는 우주에서 흔들림 없는 별빛을 봅니다.') }, { at: 124, text: t('거울의 지름은 2.4m. 허블은 95분마다 지구를 한 바퀴 돕니다.') }, { at: 152, text: t('그런데 첫 사진이 흐렸습니다. 거울 가장자리가 머리카락 굵기의 50분의 1만큼 잘못 깎여 있었습니다.') }, { at: 180, text: t('1993년 우주비행사들이 찾아가, 안경을 씌우듯 흐림을 바로잡는 장치를 달았습니다.') }, { at: 208, text: t('그 뒤로도 2009년까지 모두 다섯 번 찾아가 허블을 고치고 새 장비를 달았습니다.') }, { at: 236, text: t('창밖의 허블은 2002년에 고치러 갔을 때 찍은 실제 사진입니다.') }, { at: 264, text: t('1995년, 허블은 빈 하늘의 작은 점 하나를 열흘 동안 보았습니다. 그 안에 은하가 3천 개쯤 있었습니다.') }, { at: 292, text: t('허블은 우주가 얼마나 빨리 커지는지 재어, 우주의 나이를 더 정확히 알게 해 주었습니다.') }, { at: 334, text: t('디스커버리가 앞쪽 지평선으로 몸을 돌립니다. 나흘 뒤 지구로 돌아갑니다.') }, { at: 364, text: t('그 뒤 36년. 허블은 지금도 지구를 돌며 하늘을 보고 있습니다.') }, { at: 395, text: t('허블이 보낸 자료로 쓴 논문은 2만 편이 넘습니다.') }, { at: 442, text: t('1995년 허블이 찍은 「창조의 기둥」. 별이 태어나는 가스 기둥으로, 6,500광년 떨어져 있습니다.') }, { at: 458, text: t('맨 왼쪽 기둥의 길이는 약 4광년. 허블이 본 수많은 우주 가운데 하나입니다.') }] }, name: t('우주 왕복선 디스커버리와 허블'), todo: t('1990년 우주 왕복선 디스커버리가 허블 우주망원경을 우주에 놓아준 날, 조종실 창으로 멀어지는 허블을 봅니다.') },
  // Bruce McCandless's flight on the MMU from Challenger, 7 February 1984, the first
  // untethered spacewalk, seen from inside his helmet (the user, 2026-11-20: "우주 왕복선에서 우주
  // 유영하는걸 추천 코스로", "우주 유영을 1인칭 시점으로"): Challenger (a cut-out of the photo he
  // took) in Hubble's place, falling back to about 100 m and coming near again.
  { id: 'mmu', body: 'earth', lapS: 340, rail: { shuttle: true, mmu: true, craftModel: 'challenger', doorsS: [-44, -36], armPose: { yaw: 0.12, pitch: 0.12, elbow: -0.15 }, noseDeg: 35, feel: true, air: 'assets/tours/helmet-air.mp3', hands: 'assets/tours/helmet-hands.webp', cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp' }, { at: -4, cabin: 'assets/tours/helmet-rim.webp' }], floaters: [], nearS: [-62, -46], farOutKm: 900, nearOutKm: 80, outS: [-32, -20], roundS: [-22, -10], figureOutKm: 11, figureKm: 3.4, figure: { src: 'assets/tours/mmu-figure.webp', aspect: 1029 / 900, width: 1 }, pace: 50, nearKm: 7, farKm: 140, turnS: 100000, aimOff: [0, 0], craftKm: 46, kmAt: [[0, 140], [20, 150], [170, 280], [230, 280], [320, 150], [340, 140]], figureEndKm: 50, loops: true, fades: [339.2], startS: -64, photos: [{ from: -8, to: 2.5, fadeS: 2.5, src: 'assets/tours/mmu-face.webp', pan: [50, 50], zoom: [1, 4.5], origin: '54% 22%' }], phases: [[-64, t('챌린저 곁')], [0, t('홀로 나는 중')], [230, t('돌아가는 중')]], captions: [{ at: -62, text: t('1984년 2월 7일, 지구 위를 도는 우주 왕복선 챌린저.') }, { at: -32, text: t('브루스 매캔들리스가 등에 추진기를 메고 화물칸에서 나옵니다.') }, { at: -20, text: t('줄 하나 없이 우주를 나는 첫 우주 유영입니다.') }, { at: -14, text: t('이제 그의 헬멧 안으로 들어갑니다.') }, { at: 3, text: t('등에 멘 추진기의 이름은 MMU. 질소 가스를 뿜는 작은 분사구 24개로 움직입니다.') }, { at: 28, text: t('양손의 손잡이로 앞뒤, 위아래로 가고 몸을 돌립니다.') }, { at: 55, text: t('이제 챌린저와 그를 잇는 줄은 없습니다. 그 스스로가 작은 우주선입니다.') }, { at: 85, text: t('둘 다 시속 2만 8천km로 지구를 돌고 있지만, 함께 돌기에 서로는 거의 멈춘 듯 보입니다.') }, { at: 115, text: t('챌린저가 점점 작아집니다. 그는 약 100m까지 멀어졌습니다.') }, { at: 150, text: t('15년 전 아폴로 11호 때, 매캔들리스는 휴스턴에서 달 위의 암스트롱과 교신하던 사람이었습니다.') }, { at: 180, text: t('떠나며 그는 말했습니다. "닐에게는 작은 한 걸음이었겠지만, 내게는 엄청나게 큰 도약이다."') }, { at: 210, text: t('그는 이 추진기를 만드는 일에 오래 힘을 보탰습니다.') }, { at: 240, text: t('이제 챌린저로 돌아갑니다.') }, { at: 270, text: t('이날 동료 로버트 스튜어트도 같은 추진기로 날았습니다.') }, { at: 300, text: t('이날의 우주 유영은 5시간 55분 동안 이어졌습니다.') }] }, name: t('줄 하나 없이 우주 유영'), todo: t('1984년 줄 하나 없이 우주를 난 첫 사람, 브루스 매캔들리스의 헬멧 안에서 멀어지는 챌린저를 봅니다.') },
  // Starship's fifth flight, 13 October 2024 (the user, 2026-11-22: "스페이스X 이륙 -> 착륙은
  // 어때?", "1안" (the flight whose booster the tower caught), "3" (the liftoff and the catch
  // from the ground, the flight between from a camera on the booster), "만들어"). stage: the
  // stretches drawn on the ground at Starbase (render/starshipStage.js); the rest from the
  // booster over the Gulf of Mexico (starshipAt). hotStage: the ship lighting and leaving.
  // The Moon's birth (the user, 2026-11-24: "테이아 달 형성론을 3D로 만들어볼까", "개발 시작"): the
  // giant impact, drawn by render/theiaStage.js; its seconds are THEIA's there.
  { id: 'theia', learn: true, body: 'earth', lapS: 238, rail: { theia: true, stage: [[-2, 248]], sounds: [[50, 'theiaHit'], [134, 'theiaGather']], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [0, 237.9], still: [[-60, 248]], phases: [[0, t('다가오는 테이아')], [50, t('충돌')], [62, t('파편의 팔')], [90, t('불타는 원반')], [130, t('달의 탄생')], [164, t('멀어지는 달')], [208, t('오늘의 지구와 달')]], captions: [
    { at: 1, text: t('45억 년 전쯤, 태양계가 생긴 지 얼마 안 됐을 때입니다. 갓 생긴 지구 곁으로 화성만 한 천체가 다가옵니다. 테이아라고 부릅니다.') },
    { at: 14, text: t('달이 어떻게 생겼는지는 오랫동안 수수께끼였습니다. 아폴로가 가져온 달의 돌이 지구의 돌과 무척 닮아, 이 충돌설이 가장 널리 받아들여집니다.') },
    // Where Theia came from (the user, 2026-11-25: "테이아는 어디에서 온거야", "넣어"; checked
    // by Codex): Belbruno & Gott 2005 (at the Earth's L4 or L5), Hopp et al., Science 2025.
    { at: 27, text: t('테이아의 고향은 아직 모릅니다. 지구와 같은 궤도에서 자랐다는 설도 있고, 지구보다 태양에 가까운 곳에서 생겼다는 2025년 연구도 있습니다.') },
    { at: 39, text: t('대표적인 모형에서는 테이아가 정면이 아니라 비스듬히, 45도쯤으로 부딪힌 것으로 봅니다.') },
    { at: 52, text: t('두 천체의 겉이 녹아 섞이고, 엄청난 양의 돌이 하늘로 뿜어져 나갑니다.') },
    { at: 64, text: t('뿜어진 돌은 긴 팔처럼 늘어나 지구를 감습니다. 테이아의 금속 핵은 지구 속으로 가라앉아, 원래 있던 지구의 핵과 합쳐졌습니다.') },
    { at: 75, text: t('튀어 나간 것은 주로 가벼운 겉돌이었습니다. 그래서 달은 금속이 적고, 핵이 아주 작습니다.') },
    { at: 85, text: t('지구의 겉과 속 많은 곳이 녹아, 수천 도의 마그마 바다가 됩니다.') },
    { at: 92, text: t('녹은 돌과 돌 증기가 지구를 도는 원반이 됩니다. 토성의 고리처럼 빛나지만 훨씬 뜨겁습니다.') },
    { at: 108, text: t('원반의 돌들이 서로 부딪히며 뭉치기 시작합니다.') },
    { at: 124, text: t('지구 반지름의 3배쯤보다 안쪽에서는, 지구가 돌무더기를 잡아늘려 크게 뭉치지 못합니다.') },
    { at: 136, text: t('그 바깥에서 돌들이 뭉쳐 달이 됩니다. 원반의 돌들이 몇백 년에 걸쳐 뭉쳤다는 계산도, 충돌 직후 몇 시간 만에 달 크기의 덩어리가 생겼다는 계산도 있습니다.') },
    { at: 150, text: t('갓 생긴 달은 지구에서 2만 4천km, 지금 거리(38만km)의 15분의 1쯤 되는 곳을 돌았습니다. 하늘에서는 지금보다 지름이 15배쯤 크게 보였을 것입니다.') },
    { at: 166, text: t('그 뒤로 달은 조금씩 멀어졌습니다. 지금도 1년에 3.8cm씩 멀어지는 것을, 아폴로가 달에 놓고 온 거울에 레이저를 쏘아 잽니다.') },
    { at: 180, text: t('지구의 하루도 길어졌습니다. 그때 하루는 5시간쯤이었을 것으로 보며, 지금은 24시간입니다.') },
    { at: 194, text: t('지구는 식어 굳고, 바다가 생겼습니다.') },
    { at: 208, text: t('지금의 지구와 달입니다. 달은 38만km, 지구 반지름의 60배 떨어져 있습니다.') },
    // (The user, 2026-11-25: "지구의 위성은 다른 행성에 비해서 매우 크다는거 넣고"; checked by Codex:
    // the Moon 0.273 of the Earth across, the next of the eight planets' moons Triton, 0.055.)
    { at: 218, text: t('달의 지름은 지구의 4분의 1이 넘습니다. 여덟 행성의 위성 가운데, 자기 행성에 견주어 이만큼 큰 위성은 달뿐입니다.') },
    { at: 230, text: t('여기서 본 것은 가장 널리 받아들여지는 설을 따른 것이고, 아직 정해지지 않은 부분이 많습니다.') },
  ] }, name: t('달의 탄생, 테이아 충돌'), todo: t('45억 년 전쯤 화성만 한 천체가 지구에 부딪혀, 흩어진 돌이 모여 달이 되기까지를 봅니다.') },
  // How the Solar System turns, smallest first (the user, 2026-11-24: "태양계 공전에 대해서
  // 설명하는 우주멍 만들자", "작은 것부터 설명해봐", "만들어"): drawn by render/orbitStage.js,
  // whose ORBITS its seconds keep to; sizes, distances and paces not to scale (said at once).
  { id: 'orbits', learn: true, body: 'earth', lapS: 470, rail: { orbits: true, stage: [[-2, 480]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [0, 45.8, 303.8, 379.8, 469.9], still: [[-60, 480]], phases: [[-1, t('지구의 자전')], [46, t('지구의 공전')], [100, t('행성들의 공전')], [150, t('태양의 자전')], [162, t('태양을 따라가는 행성들')], [220, t('이웃 별들')], [304, t('은하의 중심')], [340, t('블랙홀을 도는 걸까')], [380, t('은하를 도는 태양')]], captions: [
    { at: 1, text: t('태양계는 모두 돌고 있습니다. 작은 것부터 차례로 봅니다. 크기와 거리는 보기 쉽게 줄였고, 시간은 빠르게 돌렸습니다.') },
    { at: 15, text: t('지구는 스스로 하루에 한 바퀴 돕니다. 자전이라고 합니다. 북쪽에서 내려다보면 시계 반대 방향입니다.') },
    { at: 29, text: t('축은 23.4도 기울어 있습니다. 태양을 향한 쪽은 낮, 반대쪽은 밤입니다.') },
    { at: 48, text: t('이제 태양 둘레입니다. 지구는 1년에 한 바퀴 태양을 돕니다.') },
    { at: 63, text: t('지구의 축은 1년 내내 같은 쪽을 가리킵니다. 북반구가 태양 쪽으로 기울 때는 여름, 반대쪽으로 기울 때는 겨울입니다.') },
    { at: 82, text: t('태양과 지구는 1억 5천만km 떨어져 있습니다. 지구는 초속 30km로 이 길을 갑니다.') },
    { at: 102, text: t('다른 행성들도 모두 같은 방향으로 태양을 돕니다.') },
    { at: 116, text: t('태양에 가까울수록 빠릅니다. 수성은 88일, 목성은 12년, 해왕성은 165년에 한 바퀴입니다.') },
    { at: 134, text: t('멀수록 태양이 끄는 힘이 약해, 더 천천히 더 먼 길을 돕니다. 케플러가 이 규칙을 찾았습니다.') },
    { at: 152, text: t('태양도 스스로 돕니다. 흑점을 따라가 보면 적도에서 25일쯤에 한 바퀴 돕니다.') },
    { at: 164, text: t('태양은 가만히 있지 않습니다. 행성들과 함께 은하 속을 나아갑니다. 태양이 끌고 가는 것이 아니라, 모두 함께 갑니다.') },
    { at: 177, text: t('그래서 은하에서 보면 행성들은 나선을 그리며 태양을 따라갑니다. 행성들이 도는 판은 태양이 나아가는 쪽과 60도쯤 기울어 있습니다.') },
    { at: 190, text: t('실제로는 태양이 훨씬 빨라, 지구가 한 바퀴 도는 동안 지구 궤도의 48배를 나아갑니다. 나선이 보이게 태양을 느리게 그렸습니다.') },
    { at: 200, text: t('실제 비율로 그리면 나선이 길게 늘어나, 옆에서 보면 얕은 물결처럼 보입니다. 다른 행성들의 거리는 줄여 그렸습니다.') },
    { at: 209, text: t('같은 길을 태양이 가는 쪽에서 보면, 다시 스프링처럼 보입니다.') },
    { at: 221, text: t('태양 곁의 별들도 모두 함께 은하를 달립니다. 가까운 별 몇을 찾아가 봅니다. 별 사이의 거리는 줄여 그렸습니다.') },
    { at: 235, text: t('알파 센타우리. 태양 둘이 80년에 한 번 서로를 돌고, 멀리 작은 붉은 별 프록시마가 따라갑니다.') },
    { at: 241, text: t('가장 가까운 별이라 SF에 자주 나옵니다. 영화 「아바타」의 판도라도, 소설 「삼체」의 외계인이 사는 곳도 여기입니다.') },
    { at: 258, text: t('트라피스트-1. 작은 붉은 별을 지구만 한 행성 일곱이 돕니다. 모두 20일 안에 한 바퀴를 돕니다.') },
    { at: 275, text: t('케플러-16. 태양 둘이 41일마다 서로를 돌고, 토성만 한 행성이 그 둘을 함께 돕니다. 태양이 둘 지는 행성입니다.') },
    { at: 291, text: t('케플러-452. 태양을 닮은 별을 지구보다 조금 큰 행성이 385일에 한 바퀴 돕니다. 다만 정말 행성인지는 아직 논쟁 중입니다.') },
    { at: 299, text: t('곁의 별들도 함께 달리지만, 조금씩 빠르기가 달라 언젠가 흩어집니다.') },
    { at: 305, text: t('은하 한가운데에는 블랙홀 궁수자리 A*가 있습니다. 무게는 태양의 약 400만 배입니다.') },
    { at: 317, text: t('아주 가까운 별들은 이 블랙홀을 빠르게 돕니다. 그중 S2는 약 16년에 한 바퀴 돕니다.') },
    { at: 329, text: t('블랙홀의 힘이 은하를 이기는 곳은 이렇게 중심 바로 곁뿐입니다.') },
    { at: 343, text: t('그럼 2만 6천 광년 떨어진 태양도 이 블랙홀을 도는 걸까요?') },
    { at: 351, text: t('태양을 은하 중심 쪽으로 당기는 것은 은하에 퍼진 별, 기체와 먼지, 보이지 않는 암흑물질 모두의 힘입니다.') },
    { at: 358, text: t('그 힘에서 블랙홀의 몫은 2만 5천분의 1쯤입니다. 점 2만 5천 개 가운데 하나입니다.') },
    { at: 366, text: t('그래서 블랙홀이 없다고 해도, 태양은 거의 같은 길로 은하를 계속 돕니다.') },
    { at: 373, s: 6.5, text: t('은하 전체 무게의 대부분은 보이지 않는 암흑물질로 여겨집니다. 별들이 모인 원반보다 훨씬 넓게 퍼져 있습니다.') },
    { at: 382, text: t('태양도 태양계의 모든 것과 함께 이 중심을 돕니다. 초속 230km로 달려도, 한 바퀴에 2억 3천만 년이 걸립니다.') },
    { at: 395, text: t('나선팔도 함께 돕니다. 다만 별이 잠시 몰린 자리라, 별들은 팔을 드나들며 저마다 제 빠르기로 돕니다. 팔이 도는 실제 빠르기는 연구마다 다릅니다.') },
    { at: 410, text: t('태양은 은하를 돌며 원반의 위아래를 오갑니다. 한 바퀴에 두세 번, 약 300광년까지 멀어집니다. 잘 보이게 열 배 넘게 키워 그렸습니다.') },
    { at: 422, text: t('분홍빛은 새 별이 태어나는 구름입니다. 태양도 46억 년 전 이런 구름에서 태어났습니다.') },
    { at: 436, text: t('6600만 년 전 소행성이 떨어져 새를 뺀 공룡이 사라졌을 때, 태양은 이 길의 3분의 2쯤을 와 있었습니다.') },
    { at: 453, text: t('태양이 한 바퀴를 돌아 다시 이 자리에 왔습니다. 지난번 이 자리에서 지구에는 첫 공룡이 나타나고 있었습니다.') },
    { at: 461, text: t('오늘 밤에도 우리는 지구와 함께 돌고, 태양과 함께 초속 230km로 은하를 달립니다. 느끼지 못할 뿐입니다.') },
  ] }, name: t('태양계는 어떻게 도는가'), todo: t('지구의 자전에서 은하를 도는 태양까지, 작은 움직임부터 차례로 봅니다.') },
  { id: 'moonFace', learn: true, body: 'earth', lapS: 264, rail: { voice: ['ko', 'en', 'ja', 'zh'], moonFace: true, stage: [[-2, 274]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [0, 263.9], still: [[-60, 274]], phases: [[-1, t('달의 공전')], [34, t('달의 자전')], [72, t('왜 한쪽 얼굴일까')], [132, t('지구의 밀물과 썰물')], [170, t('명왕성과 카론')], [204, t('에리스와 디스노미아')], [228, t('파트로클로스와 메노이티오스')]], captions: [
    { at: 1, text: t('달은 지구 둘레를 27.3일에 한 바퀴 돕니다. 공전이라고 합니다. 크기와 거리는 보기 쉽게 줄였고, 시간은 빠르게 돌렸습니다.') },
    { at: 12, text: t('달은 평균 38만km 떨어져 있습니다. 지구 지름의 약 30배입니다.') },
    { at: 23, text: t('도는 방향은 지구의 자전과 같습니다. 지구 북극 위에서 내려다보면 둘 다 시계 반대 방향입니다.') },
    { at: 36, text: t('달도 스스로 돕니다. 달에 빨간 점을 찍어 봅니다.') },
    { at: 48, text: t('바깥쪽은 스스로 돌지 않는 달을 그려 본 것입니다. 빨간 점이 늘 같은 쪽을 가리켜, 지구에서는 앞면과 뒷면이 번갈아 보일 것입니다.') },
    { at: 60, text: t('달은 한 바퀴 공전하는 동안 꼭 한 바퀴 자전합니다. 둘 다 27.3일입니다. 그래서 빨간 점이 지구를 향하고, 우리는 거의 늘 달의 같은 얼굴만 봅니다.') },
    { at: 74, text: t('왜 꼭 같을까요? 갓 생긴 달은 지금보다 훨씬 빨리 스스로 돌았던 것으로 봅니다.') },
    { at: 84, text: t('지구가 당기는 힘은 가까운 쪽에 더 셉니다. 그래서 달은 지구 쪽과 그 반대쪽으로 조금 늘어납니다. 잘 보이게 아주 크게 부풀려 그렸습니다.') },
    { at: 96, text: t('달이 빨리 돌면, 몸이 바로 따라 변하지 못해 볼록한 곳이 앞으로 밀려 나갑니다. 지구는 그곳을 되당겨 달의 자전에 브레이크를 겁니다.') },
    { at: 109, text: t('자전이 점점 느려지다 공전과 같아지면, 볼록한 곳이 늘 지구를 향해 브레이크가 거의 걸리지 않습니다. 이것을 조석 고정이라고 합니다.') },
    { at: 121, text: t('달은 생긴 뒤 이른 시기에 이렇게 묶인 것으로 봅니다. 목성과 토성의 큰 위성들도 대부분 제 행성에 한쪽 얼굴만 보입니다.') },
    { at: 133, text: t('같은 일이 지구에도 일어납니다. 달이 지구의 바다를 당겨 부풀립니다. 밀물과 썰물입니다. 크게 부풀렸고, 실제 바닷물의 움직임은 이보다 복잡합니다.') },
    { at: 146, text: t('지구가 달의 공전보다 훨씬 빨리 돌아, 바다의 볼록한 곳이 앞서 갑니다. 달이 그것을 되당겨, 하루가 100년에 약 2밀리초씩 길어집니다.') },
    { at: 158, text: t('앞서 가는 볼록한 곳은 달을 공전 방향으로 조금씩 끕니다. 앞으로 떠밀린 달은 더 큰 궤도로 올라가, 지금 해마다 약 3.8cm씩 멀어집니다.') },
    { at: 171, text: t('제 짝에게 늘 한쪽 얼굴만 보이는 천체는 달뿐일까요?') },
    { at: 177, text: t('왜소행성 명왕성과 카론입니다. 카론의 지름은 명왕성의 절반쯤으로, 짝에 견주어 아주 큰 위성입니다.') },
    { at: 188, text: t('둘은 6.4일마다 서로를 돌고, 둘 다 같은 6.4일에 한 바퀴 자전합니다. 서로 한쪽 얼굴만 마주 보는, 서로 묶인 짝입니다.') },
    { at: 206, text: t('왜소행성 에리스와 위성 디스노미아입니다. 에리스는 명왕성과 크기가 비슷하고, 평균적으로 태양에서 더 멀리 있습니다.') },
    { at: 216, text: t('에리스의 자전과 디스노미아의 공전은 모두 약 15.8일입니다. 에리스도 위성에 늘 같은 면을 보인다는 연구가 2023년에 실렸습니다.') },
    { at: 230, text: t('목성과 같은 궤도에서 태양을 도는 소행성 파트로클로스와 메노이티오스입니다. 둘 다 지름 100km 남짓인, 크기가 비슷한 짝입니다.') },
    { at: 241, text: t('둘은 4.3일마다 서로를 돌며, 서로 한쪽 얼굴만 마주 봅니다. 2033년 NASA의 탐사선 루시가 찾아갈 예정입니다.') },
    { at: 251, text: t('지구의 자전도 조금씩 느려져, 아주 먼 훗날에는 지구도 달에 한쪽 얼굴만 보이게 될 수 있습니다. 하지만 그보다 먼저, 약 50억 년 뒤 태양이 적색 거성으로 부풀어 오릅니다.') },
  ] }, name: t('달은 왜 한쪽 얼굴만 보일까'), todo: t('달이 한 바퀴 공전하는 동안 꼭 한 바퀴 자전하는 까닭을, 갓 생긴 달부터 서로 묶인 짝들까지 봅니다.') },
  // Why the near side has smooth dark seas and the far side is all craters (the user,
  // 2026-11-26: "달의 뒷면은 왜 곰보이고, 앞면은 매끈한다에 대해서 우주멍 만들어보자", "만들어봐"):
  // drawn by render/moonSidesStage.js, whose SIDES its seconds keep to. Checked by Codex
  // (assets/codex/moonsides/answer1.md): Burns 2013 (seas 31% / 1%), Gallant 2009, Wieczorek
  // 2013 and NASA (crust some 40 / up to 60 km), Lawrence 1998, Roy 2014, Jones 2022,
  // Jutzi & Asphaug 2011, Zhang 2024 (Chang'e 6 basalt 2.807 Ga); the four ideas are said
  // to be ideas. (The user, 2026-11-26: "지구의 중력 방패가 될 수도 있지않나?": Le Feuvre &
  // Wieczorek 2011, a few % when the Moon was within 30 Earth radii, 0.1% today; "하나 <- 이건
  // 너무 억지 아니냐. 멀다며": Roy 2014 has the Moon some 3 Earth radii off, the Earth
  // 20 times wider in its sky; He & Li 2025, Nature Geoscience, the far side's mantle some
  // 100 degrees cooler; answer2.md, answer3.md; "셋 다 넣고 개발해".)
  // ("아직 정설은 없는거지?", "그럼 그런 얘기도 마무리에 넣어": no settled answer; heat-making
  // elements a strong explanation, crust thickness and mantle make-up studied too, where
  // the elements came from argued: Moriarty 2021, Elardo 2020, Li 2026; answer4.md.)
  { id: 'moonSides', learn: true, body: 'earth', lapS: 238, rail: { moonSides: true, stage: [[-2, 248]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [0, 237.9], still: [[-60, 248]], phases: [[-1, t('앞면의 바다')], [22, t('곰보 뒷면')], [44, t('지구가 막아 줬을까')], [60, t('바다가 생기다')], [104, t('반으로 자른 달')], [134, t('설 하나: 뜨거운 지구')], [150, t('설 둘: 열을 내는 원소')], [166, t('설 셋: 큰 충돌')], [182, t('설 넷: 둘째 달')], [198, t('뒷면의 돌')], [218, t('다시 앞면')]], captions: [
    { at: 1, text: t('지구에서 보는 달의 앞면입니다. 검은 얼룩이 넓게 퍼져 있어, 옛사람들은 여기서 방아 찧는 토끼를 보았습니다.') },
    { at: 11, text: t('검은 곳을 바다라고 부르지만 물은 없습니다. 굳은 용암이 덮은 평평한 땅이라 매끈하고, 크레이터가 적습니다.') },
    { at: 23, text: t('달을 돌려, 지구에서는 보이지 않는 뒷면으로 갑니다. 1959년 소련의 루나 3호가 처음 사진을 찍었습니다.') },
    { at: 33, text: t('뒷면에는 바다가 거의 없습니다. 바다가 앞면은 3분의 1쯤 덮지만, 뒷면은 1%쯤뿐입니다. 크레이터 위에 크레이터가 겹친 고지대입니다.') },
    { at: 45, text: t('지구가 앞면을 가려 줘서 운석을 덜 맞았을까요? 아닙니다. 달에서 보면 지구는 하늘의 아주 작은 부분만 가립니다.') },
    { at: 53, text: t('지구의 중력도 방패가 되지 못했습니다. 달이 가까웠던 옛날에도 몇 %를 막는 데 그쳤습니다. 크기와 거리는 보기 쉽게 줄였습니다.') },
    { at: 61, text: t('앞면도 처음에는 뒷면처럼 크레이터투성이였습니다. 큰 소행성이 부딪혀, 지름 수백 km의 커다란 구덩이도 파였습니다.') },
    { at: 72, text: t('약 39억 년 전부터 30억 년 전 무렵까지, 달 속에서 녹은 돌이 갈라진 틈을 따라 올라와 낮은 곳부터 채웠습니다.') },
    { at: 86, text: t('용암은 옛 크레이터를 덮어 묻고, 식어서 검은 현무암이 되었습니다. 그래서 바다는 어둡고 매끈합니다.') },
    { at: 96, text: t('바다에도 그 뒤에 떨어진 운석의 크레이터가 있지만 훨씬 적습니다. 바다가 고지대보다 젊다는 표시입니다.') },
    { at: 105, text: t('왜 앞면에만 용암이 나왔을까요? 달을 반으로 잘라 봅니다.') },
    { at: 113, text: t('2012년 쌍둥이 탐사선 그레일이 달의 중력을 재어 겉껍질의 두께를 알아냈습니다. 앞면 쪽은 40km쯤, 뒷면은 두꺼운 곳이 60km쯤입니다. 잘 보이게 두껍게 그렸습니다.') },
    { at: 124, text: t('껍질이 얇은 앞면에서는 녹은 돌이 뚫고 나왔고, 두꺼운 뒷면에서는 대부분 막혔습니다.') },
    { at: 135, text: t('그럼 겉껍질의 두께는 왜 다를까요? 아직 정답은 없고, 몇 가지 설이 있습니다.') },
    { at: 141, text: t('하나. 갓 생긴 달은 지금보다 훨씬 가까웠고, 지구는 녹은 돌로 뜨겁게 빛났습니다. 그 열에 앞면이 데워져, 더 차가운 뒷면에 껍질의 재료가 먼저 굳어 쌓였다는 설입니다.') },
    { at: 151, text: t('둘. 1998년 루나 프로스펙터가 재어 보니, 토륨처럼 열을 내는 방사성 원소가 앞면 서쪽의 큰 바다 둘레에 몰려 있었습니다.') },
    { at: 159, text: t('이 원소들이 내는 열이 앞면 속을 오래 녹여, 용암이 많이 나왔다는 설입니다.') },
    { at: 167, text: t('셋. 뒷면 남쪽에는 지름 2,500km에 이르는, 태양계에서 손꼽히게 큰 충돌 구덩이가 있습니다. 남극-에이킨 분지입니다.') },
    { at: 175, text: t('이 충돌이 달 속을 휘저어, 열을 내는 원소를 앞면 쪽으로 밀어냈다는 설입니다.') },
    { at: 183, text: t('넷. 달 곁에 작은 달이 하나 더 있다가, 천천히 뒷면에 부딪혀 두꺼운 고지대를 덮었다는 설도 있습니다.') },
    { at: 199, text: t('2024년 중국의 창어 6호가 뒷면의 돌을 처음 지구로 가져왔습니다. 남극-에이킨 분지 안에서 떠 왔습니다.') },
    { at: 205, text: t('그 돌을 보니 뒷면에도 28억 년 전쯤 용암이 흘렀습니다. 다만 앞면보다 훨씬 적었습니다.') },
    { at: 211, text: t('2025년에는 그 돌로, 옛날 뒷면의 맨틀이 앞면보다 100도쯤 차가웠다는 연구도 나왔습니다. 뒷면의 돌이 더 모이면 답이 가까워질 것입니다.') },
    { at: 219, text: t('아직 정설은 없습니다. 열을 내는 원소가 앞면에 몰린 것이 유력한 설명이지만, 껍질의 두께와 맨틀의 성분도 함께 연구되고, 그 원소가 왜 앞면에 몰렸는지도 논쟁 중입니다.') },
    { at: 228, text: t('앞면이 늘 지구를 향하는 까닭은 「달은 왜 한쪽 얼굴만 보일까」에서 볼 수 있습니다.') },
  ] }, name: t('달의 뒷면은 왜 곰보일까'), todo: t('매끈한 검은 바다가 달의 앞면에만 있는 까닭을, 달을 반으로 잘라 보며 찾아봅니다.') },
  // How old is sunlight? (render/sunlightStage.js, whose SUNLIGHT its seconds keep to; the user,
  // 2026-11-27: "햇빛은 몇 살일까로 목록에 올려", "이거 우주 상식에 넣자", "만들어"). The time a
  // photon's energy takes out of the radiative zone: 10,000 to 170,000 years (Mitalas & Sills
  // 1992 give some 170,000; "millions of years" is an older, rougher sum).
  { id: 'sunlight', learn: true, body: 'earth', lapS: 167.17, rail: { voice: ['ko', 'en', 'ja', 'zh'], sunlight: true, stage: [[-2, 177.17]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [0, 167.07], still: [[-60, 177.17]], phases: [[-1, t('아침의 햇빛')], [9.8, t('8분 20초')], [17.44, t('태양의 속')], [29.7, t('빛의 비틀걸음')], [82.71, t('끓는 바깥층')], [98.14, t('빛이 쪼개지다')], [108.54, t('지구로')], [123.23, t('중성미자')], [152.43, t('다시 아침')]], captions: [
    { at: 1, text: t('오늘 아침 우리에게 닿은 햇빛은 몇 살일까요?') },
    { at: 5.5, text: t('햇빛이 태양을 떠나 지구까지 오는 데는 8분 20초가 걸립니다.') },
    { at: 10.88, text: t('하지만 그것은 마지막 길일 뿐입니다. 햇빛의 여행은 태양 속 깊은 곳에서 시작됩니다.') },
    { at: 18.61, text: t('태양을 반으로 잘라 봅니다. 한가운데의 핵은 1,500만 도입니다.') },
    { at: 23.91, text: t('핵에서는 수소가 합쳐져 헬륨이 되고, 그때 에너지가 아주 큰 빛인 감마선이 나옵니다.') },
    { at: 30.86, text: t('빛은 1초에 30만 km를 가는 것으로 알려져 있습니다.') },
    { at: 35.46, text: t('그런데 태양 속은 너무 빽빽해서, 1cm도 못 가 알갱이에 부딪히고 방향이 바뀝니다.') },
    { at: 42.82, text: t('술 취한 사람처럼 비틀대며, 아주 조금씩 바깥으로 나아갑니다. 이 길은 보기 쉽게 크게 그렸습니다.') },
    { at: 51.02, text: t('이렇게 복사층을 빠져나오는 데 수만 년에서 17만 년쯤 걸립니다. 계산하는 방법에 따라 다릅니다.') },
    { at: 59.79, text: t('오늘 아침 우리에게 닿은 빛의 기운이 태어났을 때, 지구는 석기 시대였습니다.') },
    { at: 65.88, text: t('청동기도, 문자도, 도시도 모두 이 빛이 태양 속을 헤매는 동안 생겼습니다.') },
    { at: 72.95, text: t('헤맨 시간을 17만 년으로 보면, 그 97%는 석기 시대였습니다. 청동기부터 오늘까지는 마지막 3%입니다.') },
    { at: 83.89, text: t('태양의 바깥쪽 3분의 1에서는 끓는 물처럼 뜨거운 가스가 오르내립니다.') },
    { at: 91.21, text: t('빛의 기운은 이 흐름에 실려 태양 표면까지 올라옵니다. 몇 주에서 몇 달 걸립니다.') },
    { at: 99.35, text: t('빛은 부딪힐 때마다 기운을 나눠, 감마선 알갱이 하나가 태양 표면에 닿을 때는 눈에 보이는 빛 알갱이 수십만 개가 됩니다.') },
    { at: 109.8, text: t('태양 표면에 닿은 빛은 이제 막힘없이 달려, 8분 20초 만에 지구에 닿습니다.') },
    { at: 117.44, text: t('1억 5천만 km의 길입니다. 크기와 거리는 보기 쉽게 줄여 그렸습니다.') },
    { at: 124.36, text: t('그런데 핵에서 빛과 함께 태어나는 알갱이가 또 있습니다. 중성미자입니다.') },
    { at: 130.58, text: t('중성미자는 전기를 띠지 않고, 물질과 거의 반응하지 않는 아주 가벼운 알갱이입니다.') },
    { at: 136.68, text: t('그래서 거의 막히지 않고 2초 만에 태양을 빠져나와, 8분 남짓 뒤 지구에 닿습니다.') },
    { at: 143.66, text: t('지구도 그냥 뚫고 지나갑니다. 지금도 엄지손톱만 한 넓이로 1초에 수백억 개가 우리 몸을 지나갑니다.') },
    { at: 153.72, text: t('오늘 아침의 햇빛은, 석기 시대에 태양 속에서 길을 떠난 기운입니다.') },
    { at: 159.27, text: t('내일 아침의 햇빛도, 지금 태양 속 어딘가를 헤매고 있습니다.') },
  ] }, name: t('햇빛은 몇 살일까'), todo: t('오늘 아침의 햇빛이 태양 속에서 길을 떠난 때를 찾아, 태양을 반으로 잘라 봅니다.') },
  // What people have seen in the Moon's dark seas, culture by culture (the user, 2026-11-28:
  // "달 토끼가 문화권에 따라서 다르게 보인다고 하네. 여러가지 소개해봐", "달 토끼 시작하자",
  // "gpt한테 검수 받아", "만들어"): drawn by render/moonFiguresStage.js, whose FIGS its seconds
  // keep to. Checked by GPT 2026-11-28: Jataka 316 (the fire did not burn the hare), the
  // Florentine Codex (one god struck the Moon's face with a rabbit), A Midsummer Night's Dream
  // 5.1, the Prose Edda (Hjúki and Bil), Te Ara (Rona), Chang'e 5 basalt about 2.0 Ga (so the
  // seas' age is left without a number), Vietnam's Cuội.
  { id: 'moonFigures', learn: true, body: 'earth', lapS: 166, rail: { voice: ['ko', 'en', 'ja', 'zh'], moonFigures: true, stage: [[-2, 176]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [0, 165.9], still: [[-60, 176]], phases: [[-1, t('보름달의 무늬')], [12.5, t('방아 찧는 토끼')], [44.5, t('나무 아래 꾸오이')], [51.5, t('불에 뛰어든 토끼')], [77.5, t('너무 밝은 달')], [90.5, t('달 속의 사람')], [104.5, t('물동이와 여인들')], [125.5, t('여인의 얼굴')], [132.5, t('거꾸로 뜬 달')], [140.5, t('달의 바다')]], captions: [
    { at: 1, text: t('보름달에는 어두운 무늬가 있습니다.') },
    { at: 6.5, text: t('같은 달 무늬에서, 사람들은 저마다 다른 모습을 보았습니다.') },
    { at: 13, text: t('한국에서는 계수나무 아래 떡방아 찧는 옥토끼를 떠올렸습니다.') },
    { at: 26, text: t('일본의 달토끼도 절구에 떡을 찧습니다.') },
    { at: 32, text: t('중국 이야기 속 옥토끼는 영원히 살게 하는 약을 찧습니다.') },
    { at: 38, text: t('달의 여신 항아와 함께 산다고 하지요. 그 곁에 두꺼비를 그리기도 했습니다.') },
    { at: 45, text: t('베트남에서는 커다란 나무 아래 앉아 있는 꾸오이를 떠올립니다.') },
    { at: 52, text: t('인도의 불교 설화에는 굶주린 노인을 만난 토끼가 나옵니다.') },
    { at: 58, text: t('대접할 것이 없던 토끼는 제 몸을 불에 던졌습니다.') },
    { at: 64, text: t('노인은 모습을 바꾼 신이었고, 불은 토끼를 해치지 않았습니다.') },
    { at: 70.5, text: t('신은 그 마음을 기려 달에 토끼 모습을 남겼습니다.') },
    { at: 78, text: t('아즈텍 설화에서는 처음에 달도 태양만큼 밝았다고 합니다.') },
    { at: 84, text: t('한 신이 토끼로 달의 얼굴을 쳐서 빛을 줄였다고 하지요.') },
    { at: 91, text: t('유럽에는 나뭇단을 진 남자가 달에 산다는 이야기가 있습니다.') },
    { at: 97.5, text: t('셰익스피어의 『한여름 밤의 꿈』에서는 배우가 등불을 들고 이 달 속 사람을 연기합니다.') },
    { at: 105, text: t('북유럽 신화에서는 달의 신이 물동이를 메고 가던 남매를 데려갔습니다.') },
    { at: 112, text: t('마오리의 한 설화에서는 물을 뜨러 가던 로나가 달을 욕했다가 끌려 올라갔습니다.') },
    { at: 119, text: t('하와이의 한 이야기에서는 여신 히나가 달에서 나무껍질 천을 만듭니다.') },
    { at: 126, text: t('옆으로 돌린 여인의 얼굴을 보는 사람들도 있습니다.') },
    { at: 133, text: t('남반구에서는 달이 거의 거꾸로 떠서, 토끼가 물구나무를 섭니다.') },
    { at: 142, text: t("어두운 무늬는 '달의 바다'. 오래전 흘러나온 용암이 굳은 평원입니다.") },
    { at: 148.5, text: t('달은 지구에 거의 같은 면을 보여, 우리는 모두 비슷한 무늬를 올려다봅니다.') },
    { at: 155.5, text: t('그 무늬 위에 사람들은 저마다의 이야기를 지었습니다.') },
    { at: 160.5, text: t('오늘 밤, 당신에게는 무엇이 보이나요?') },
  ] }, name: t('달에는 누가 살까'), todo: t('보름달의 같은 무늬를 두고, 나라마다 사람들이 무엇을 보았는지 그려 봅니다.') },
  // Why the aurora is green (the user, 2026-11-28: "“오로라 색깔은 대기 속 원자가 정한다”로
  // 만들까", "gpt 자문 받고 만들어"): drawn by render/auroraColorsStage.js, whose PARTS its seconds
  // keep to. Checked by GPT 2026-11-28: NOAA and NASA aurora pages (electrons sped up in the
  // field, not the wind itself; green O 557.7 nm about 100-200 km, red O 630 nm above about
  // 200 km, overlapping; N2 blue and red), lifetimes 0.7 s and about 110 s (JGR 2016), USGS
  // (G5 on 10 May 2024, the first since 2003), KASI (Hwacheon, the dawn of 12 May 2024), ESO
  // and NASA (Jupiter: UV, also seen in visible light), EPSC 2024 (Perseverance, 18 March 2024).
  { id: 'auroraColors', learn: true, body: 'earth', lapS: 257, rail: { voice: ['ko', 'en', 'ja', 'zh'], auroraColors: true, stage: [[-2, 267]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [0, 256.9], still: [[-60, 267]], phases: [[-1, t('초록 커튼')], [13, t('태양에서 온 기운')], [47.1, t('부딪혀 빛나는 공기')], [69.9, t('산소의 초록')], [92, t('산소의 빨강')], [128.5, t('질소의 보라')], [151.1, t('기다리는 시간')], [194.1, t('한국에 온 오로라')], [222.7, t('다른 행성의 오로라')], [245, t('다시 초록 커튼')]], captions: [
    { at: 1, text: t('북극의 밤하늘에 초록빛 커튼이 일렁입니다. 오로라입니다.') },
    { at: 7.5, text: t('그런데 왜 하필 초록일까요? 가끔은 빨강과 보라도 보입니다.') },
    { at: 13.5, text: t('오로라는 태양에서 시작됩니다. 태양은 늘 아주 작은 알갱이들을 바람처럼 내보냅니다. 이것을 태양풍이라고 합니다.') },
    { at: 22.2, text: t('지구는 커다란 자석과 같아서, 눈에 보이지 않는 방패가 지구를 둘러싸고 있습니다.') },
    { at: 29.8, text: t('태양풍이 이 방패를 세게 흔들면, 방패 안에 있던 전자가 힘을 얻습니다.') },
    { at: 36.2, s: 11.5, text: t('전자들은 지구 자석이 안내하는 보이지 않는 길을 따라 내려옵니다. 이 길은 극 한가운데가 아니라 극에서 조금 떨어진 곳에 닿습니다. 그 자리를 이으면 극을 둘러싼 고리가 됩니다.') },
    { at: 48, text: t('내려온 전자는 땅에서 100km부터 수백 km 높이의 공기와 부딪힙니다.') },
    { at: 55.8, text: t('부딪혀 힘을 받은 산소와 질소는 그 힘을 빛으로 내놓습니다. 네온사인 속 기체가 전기를 받아 빛나는 것과 같은 원리입니다.') },
    { at: 64.3, text: t('산소와 질소는 내놓는 빛의 색이 다릅니다. 그래서 오로라에 여러 색이 생깁니다.') },
    { at: 70.4, text: t('초록빛은 주로 높이 100에서 200km쯤의 산소가 냅니다.') },
    { at: 76.1, text: t('이 높이에서는 산소의 초록빛이 잘 만들어지고, 우리 눈도 빨강보다 초록을 잘 느낍니다.') },
    { at: 83.8, text: t('그래서 오로라는 대개 초록으로 보입니다. 희미할 때는 맨눈에 희끄무레하게 보이고, 사진이 색을 더 잘 담습니다.') },
    { at: 92.5, text: t('빨간빛은 주로 200km보다 높은 곳의 산소가 냅니다.') },
    { at: 98, text: t('산소가 초록빛을 내기까지는 평균 1초도 걸리지 않습니다.') },
    { at: 107.4, text: t('빨간빛은 다릅니다. 산소가 빨간빛을 내기까지는 평균 2분 가까이 걸립니다.') },
    { at: 114.1, text: t('그 사이 다른 공기와 부딪히면, 빛을 내지 못하고 힘을 잃어버립니다.') },
    { at: 120.6, text: t('낮은 곳은 공기가 빽빽해 빛을 내기 전에 부딪히기 쉽습니다. 그래서 산소의 빨간빛은 주로 공기가 드문 높은 곳에서 보입니다.') },
    { at: 129.2, text: t('질소 분자도 파란빛과 붉은빛을 냅니다. 섞여서 보라나 분홍으로 보이기도 합니다.') },
    { at: 136.6, text: t('특히 커튼의 아랫단에서 잘 드러납니다.') },
    { at: 142.1, text: t('그래서 빨강이 위에, 보라나 분홍이 아래에 보이기도 합니다. 다만 색은 서로 겹치고, 늘 다 나타나지는 않습니다.') },
    { at: 151.6, text: t('그럼 왜 높이마다 색이 다를까요? 빛마다 나오기 전에 기다리는 시간이 다르기 때문입니다.') },
    { at: 160.1, text: t('산소의 빨간빛은 2분 가까이, 초록빛은 1초가 안 되게 기다립니다. 질소의 빛은 곧바로 나옵니다.') },
    { at: 168.6, text: t('공기가 드문 높은 곳에서는 오래 기다려도 부딪힐 일이 거의 없어, 빨간빛까지 살아남습니다.') },
    { at: 177.1, text: t('가운데쯤에서는 빨간빛이 기다리다 부딪혀 꺼지고, 금방 나오는 초록빛이 남습니다.') },
    { at: 185.6, text: t('공기가 빽빽한 낮은 곳에서는 초록빛도 자주 꺼져, 곧바로 나오는 질소의 빛이 드러납니다.') },
    { at: 194.6, text: t('2024년 5월, 아주 강한 지자기 폭풍이 왔습니다. 가장 높은 등급인 G5는 2003년 이후 처음이었습니다.') },
    { at: 204.1, text: t('오로라 고리가 평소보다 훨씬 남쪽으로 넓어져, 5월 12일 새벽 강원도 화천에서도 붉은 오로라가 찍혔습니다.') },
    { at: 214.7, text: t('높은 곳의 붉은 오로라는 멀리서도 보기 좋습니다. 둥근 지구 너머로 높은 부분이 고개를 내밀기 때문입니다.') },
    { at: 223.2, text: t('목성에서는 수소가 강한 자외선 오로라를 만듭니다. 눈에 보이는 빛으로도 관측되었습니다.') },
    { at: 231.2, text: t('화성에는 행성 전체를 감싸는 자기장이 없어, 어떤 오로라는 밤하늘 전체로 퍼집니다.') },
    { at: 238, text: t('2024년 3월, 퍼서비어런스가 화성 땅에서 초록빛 오로라를 처음 관측했습니다.') },
    { at: 245.5, text: t('빛깔에는 어떤 기체가 어디서 빛나는지 단서가 담겨 있습니다. 초록 커튼은 하늘 높은 곳의 산소가 보낸 빛이었습니다.') },
  ] }, name: t('오로라는 왜 초록빛일까'), todo: t('오로라의 빛깔이 하늘 높은 곳 어떤 기체에서, 어느 높이에서 나오는지 대기를 잘라 봅니다.') },
  // Does the full Moon make people strange? (the user, 2026-11-29: "루나 얘기 .. 만들자", "그대로
  // 만들어", "넣고 반복 플레이해"): drawn by render/lunaticStage.js, whose PARTS its seconds keep to.
  // Checked by GPT 2026-11-29: lunatic from Latin lunaticus (now a slur); tides from the Moon's
  // pull differing across the Earth's 12,700 km, across a body 2 m tall about 3e-13 m/s^2, a 1 kg
  // book 3 m over the head about 1e-11 (30 times); Thompson and Adams 1996 (one emergency
  // department, 4 years, 150,999 visits, no rise on full Moon days); Rotton and Kelly 1985 (37
  // studies); Arliss et al. 2005 (564,039 North Carolina births, 1997-2001); Casiraghi et al. 2021
  // (sleep later and shorter 3 to 5 days before the full Moon, more so without electric light;
  // not repeated by Cordi et al. 2014).
  // (No dark blink at 0: it blacked out the opening, the user: "앞부분에 검은 화면이 나온다".)
  { id: 'lunatic', learn: true, body: 'moon', lapS: 177.47, rail: { voice: ['ko', 'en', 'ja', 'zh'], lunatic: true, stage: [[-2, 187.47]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [177.37], still: [[-60, 187.47]], phases: [[-1, t('루나틱')], [40, t('달이 당기는 힘')], [86.51, t('응급실과 출생')], [123.87, t('기억의 장난')], [134, t('잠과 달빛')]], captions: [
    { at: 0, text: t('영어에는 사람을 ‘미쳤다’고 낮춰 부르는 ‘루나틱’이라는 말이 있습니다.') },
    { at: 8, text: t('달을 뜻하는 라틴어 ‘루나’에서 나온 말입니다.') },
    { at: 16, text: t('옛날에는 보름달이 사람을 미치거나 거칠어지게 한다는 믿음이 있었습니다.') },
    { at: 24, text: t('보름달이 뜨면 늑대인간으로 변한다는 이야기도 있지요.') },
    { at: 32, text: t('정말 보름달은 사람을 이상하게 만들까요? 하나씩 따져 봅시다.') },
    { at: 40, text: t('첫째, 달이 바닷물을 당기듯 우리 몸속 물도 당긴다는 생각입니다.') },
    { at: 48, text: t('밀물과 썰물은 달이 지구의 가까운 쪽과 먼 쪽을 다르게 당겨서 생깁니다. 지구는 지름이 1만 3천 km나 되어 그 차이가 큽니다.') },
    { at: 59.88, text: t('사람 몸은 2m 남짓입니다. 달이 머리와 발을 다르게 당기는 정도는 아주 작습니다.') },
    { at: 67.88, text: t('머리 위 3m에 놓인 책 한 권이 머리와 발을 다르게 당기는 정도가, 달의 서른 배쯤 됩니다.') },
    { at: 76.51, text: t('그리고 달은 보름달일 때나 보이지 않을 때나 늘 당기고 있습니다. 보름달이라고 더 세게 당기지 않습니다.') },
    { at: 86.51, text: t('둘째, 보름달 밤에는 응급실이 붐비고 범죄가 늘어난다는 이야기입니다.') },
    { at: 94.51, text: t('한 응급실의 4년 치 환자 약 15만 명을 살펴보니, 보름달이 뜬 날이라고 환자가 늘지 않았습니다.') },
    { at: 103.69, text: t('연구 37편을 모아 봐도 달의 모양과 범죄나 사고 사이에 뚜렷한 관계는 나오지 않았습니다.') },
    { at: 111.96, text: t('셋째, 보름달에 아기가 많이 태어난다는 이야기입니다. 미국 노스캐롤라이나의 출생 약 56만 건에서도 그런 차이는 없었습니다.') },
    { at: 123.87, text: t('그런데 왜 이런 믿음이 오래갈까요? 보름달 밤의 일만 “역시 보름달이네” 하고 더 잘 기억하기 때문일 수 있습니다.') },
    { at: 134, text: t('다만 잠은 조금 다를지도 모릅니다.') },
    { at: 142, text: t('2021년 한 연구에서는 보름달 며칠 전에 더 늦게 잠들고 덜 자는 경향이 보였습니다.') },
    { at: 150.71, text: t('전깃불이 없는 마을에서 더 뚜렷했고, 연구진은 이른 저녁의 밝은 달빛을 한 이유로 봅니다. 같은 결과가 나오지 않은 연구도 있습니다.') },
    { at: 161.47, text: t('보름달이 사람을 미치게 한다는 근거는 찾지 못했습니다. 다만 밝은 달빛이 잠을 조금 늦출 수는 있습니다.') },
  ] }, name: t('보름달이 뜨면 사람이 이상해질까'), todo: t('루나틱이라는 말에서 시작해, 보름달에 얽힌 믿음을 연구로 하나씩 따져 봅니다.') },
  // How was the distance to a star measured? (the user, 2026-11-30: "센타우리가 4광년 거리에 있다는건
  // 어떻게 알았어?", "만들어", "그대로 만들어"), drawn by render/parallaxStage.js; captions checked by
  // GPT (assets/codex/parallax/answer1.md): Bessel 1838 (61 Cygni) the first reliable one, Henderson
  // observing Alpha Centauri at the Cape before him (1832-33) but publishing in 1839; the coin's
  // thickness 200 m off (1.5 arcseconds, the largest shift in half a year); Voyager 1 at 17 km/s.
  { id: 'parallax', learn: true, body: 'earth', lapS: 194.37, rail: { voice: ['ko', 'en', 'ja', 'zh'], parallax: true, stage: [[-2, 204.37]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [194.27], still: [[-60, 204.37]], phases: [[-1, t('별까지 얼마나 멀까')], [9, t('손가락 실험')], [36, t('지구의 두 눈')], [72, t('1838년')], [100.66, t('4.37광년')], [129.82, t('오늘의 별 지도')], [147.82, t('밝기가 오르내리는 별')]], captions: [
    { at: 0, text: t('밤하늘의 별은 얼마나 멀까요? 줄자를 댈 수도, 직접 가 볼 수도 없습니다.') },
    { at: 9, text: t('실마리는 우리 눈에 있습니다. 팔을 뻗어 손가락을 세우고, 한쪽 눈씩 번갈아 감아 보세요.') },
    { at: 18, text: t('손가락이 먼 배경을 두고 옆으로 뜁니다. 가까이 댈수록 더 많이 뜁니다.') },
    { at: 27, text: t('두 눈의 간격과 손가락이 옮겨 보이는 정도를 알면, 손가락까지의 거리를 구할 수 있습니다.') },
    { at: 36, text: t('별에도 같은 방법을 씁니다. 두 눈 대신, 반년 간격을 두고 지구에서 바라봅니다.') },
    { at: 45, text: t('지구는 태양을 돌아, 반년 뒤에는 약 3억 km 떨어진 반대편에 옵니다.') },
    { at: 54, text: t('그러면 가까운 별은 훨씬 먼 별들을 배경으로 조금 자리를 옮겨 보입니다.') },
    { at: 63, text: t('그 정도는 아주 작습니다. 가까운 알파 센타우리도 200m 밖 동전 두께만큼입니다.') },
    { at: 72, text: t('그래서 오랫동안 아무도 재지 못했습니다. 지구가 태양을 돈다면 별자리도 달라 보여야 하는데, 왜 그대로냐는 반론도 있었습니다.') },
    { at: 82.59, text: t('1838년, 독일의 베셀이 백조자리 61번 별의 거리를 처음으로 믿을 만하게 쟀습니다.') },
    { at: 91.66, text: t('이듬해 헨더슨도, 남아프리카에서 먼저 관측해 둔 알파 센타우리의 거리를 발표했습니다.') },
    { at: 100.66, text: t('각도와 지구 궤도의 크기로 삼각형을 풀면 거리가 나옵니다. 알파 센타우리는 빛으로 약 4.37년, 41조 km 거리입니다.') },
    { at: 111.82, text: t('곁의 작은 별 프록시마는 조금 더 가까운 4.24광년으로, 태양 다음으로 가장 가까운 별입니다.') },
    { at: 120.82, text: t('가장 멀리 간 탐사선 보이저 1호의 빠르기로도, 이 거리를 가려면 약 7만 7천 년이 걸립니다.') },
    { at: 129.82, text: t('별의 자리가 해마다 같은 주기로 달라 보이는 것은, 지구가 태양을 돈다는 증거이기도 했습니다.') },
    { at: 138.82, text: t('우주 망원경 가이아는 같은 방법으로 10억 개가 넘는 별의 거리를 알아냈습니다.') },
    { at: 147.82, text: t('더 먼 별은 옮겨 보이는 정도가 너무 작아 재기 어렵습니다. 그때는 밝기가 규칙적으로 바뀌는 별, 세페이드를 씁니다.') },
    { at: 157.11, text: t('1912년 헨리에타 리빗은, 밝기가 한 번 오르내리는 데 오래 걸리는 세페이드일수록 실제로 더 밝다는 것을 밝혔습니다.') },
    { at: 167.25, text: t('실제 밝기와 보이는 밝기를 견주면 거리를 압니다. 오늘날 그 눈금은 가까운 세페이드의 시차로 맞춥니다.') },
    { at: 176.25, text: t('허블은 안드로메다의 세페이드로 거리를 재어, 그곳이 우리 은하 밖의 다른 은하임을 1925년에 알렸습니다.') },
    { at: 185.32, text: t('두 눈으로 손가락을 보는 원리가, 별까지의 거리를 재는 도구가 된 것입니다.') },
  ] }, name: t('별까지의 거리는 어떻게 쟀을까'), todo: t('한쪽 눈씩 감으면 손가락이 뛰는 원리로, 별까지의 거리를 잰 이야기입니다.') },
  // Why does the Milky Way look like a band? (the user, 2026-11-30: "은하수는 우리 은하잖아. 그런데
  // 왜 한쪽으로만 있어?", "우주상식에 넣고, 쇼츠로 만들자"), drawn by render/milkyBandStage.js; captions
  // checked by GPT (assets/codex/milkyBand/answer1.md): no thickness given (it depends on what is
  // measured), "half the sky above the horizon", not "seen at once", Korea's summer and winter skies.
  { id: 'milkyBand', learn: true, body: 'earth', lapS: 144.2, rail: { voice: ['ko', 'en', 'ja', 'zh'], milkyBand: true, stage: [[-2, 154.2]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [144.1], still: [[-60, 154.2]], phases: [[-1, t('은하수')], [36, t('납작한 원반')], [72.2, t('땅에 가린 절반')], [90.2, t('여름과 겨울')], [117.2, t('검은 틈')], [126.2, t('안에서 본 은하')]], captions: [
    { at: 0, text: t('밤하늘을 가로지르는 은하수. 태양계가 속한 우리 은하의 모습입니다.') },
    { at: 9, text: t('은하수의 뿌연 빛은, 맨눈으로 하나하나 구별하기 어려운 수많은 별의 빛입니다.') },
    { at: 18, text: t('그런데 우리가 은하 안에 있다면, 왜 은하수는 사방에 고르게 보이지 않을까요?') },
    { at: 27, text: t('사실 띠 바깥에 보이는 별들도 대부분 우리 은하의 별입니다.') },
    { at: 36, text: t('실마리는 은하의 모양입니다. 우리 은하의 별들은 지름 약 10만 광년의 납작한 원반에 많이 모여 있습니다.') },
    { at: 45.2, text: t('넓적한 부침개 속에 들어가 있다고 생각해 보세요.') },
    { at: 54.2, text: t('부침개의 납작한 면을 따라 보면 길게 이어지고, 그 면을 벗어나 보면 금방 끝납니다.') },
    { at: 63.2, text: t('그래서 원반을 따라 별빛이 겹겹이 쌓여, 은하수는 하늘을 한 바퀴 두른 띠가 됩니다.') },
    { at: 72.2, text: t('다만 땅 위에서는 하늘의 절반쯤만 지평선 위에 있고, 나머지는 지구에 가립니다.') },
    { at: 81.2, text: t('그래서 그 띠의 일부만 지평선 위로 보입니다. 시간과 계절에 따라 보이는 부분도 달라집니다.') },
    { at: 90.2, text: t('밝기도 방향마다 다릅니다. 태양계는 은하 중심에서 약 2만 6천 광년 떨어져 있기 때문입니다.') },
    { at: 99.2, text: t('한국에서는 여름밤, 은하 중심 쪽인 궁수자리 방향의 은하수가 넓고 밝게 보입니다.') },
    { at: 108.2, text: t('겨울밤 오리온자리 옆으로는 은하 바깥쪽을 보게 되어, 은하수가 더 희미합니다.') },
    { at: 117.2, text: t('은하수의 검은 틈은 별이 없는 곳이 아니라, 먼지가 뒤쪽 별빛을 가린 곳입니다.') },
    { at: 126.2, text: t('은하수는 우리가 우리 은하 안에서, 납작한 원반을 따라 바라본 모습입니다.') },
    { at: 135.2, text: t('우리 은하를 밖에서 찍은 사진은 아직 없습니다. 나선 모양은 관측을 바탕으로 짐작해 그린 것입니다.') },
  ] }, name: t('은하수는 왜 띠로 보일까'), todo: t('우리 은하 안에 있는데, 은하수는 왜 하늘에 띠로만 보이는지 알아봅니다.') },
  // Why was a small rocket enough to leave the Moon? (the user, 2026-12-01: "지구를 떠나는 로켓은
  // 어마어마하게 큰 데, 아폴로11호가 달을 떠나는데에는 아주 작은 로켓만 있었잖아. 그게 어떻게
  // 가능해?", "쇼츠로 만들자", "나", "그대로 만들어"), drawn by render/liftoffStage.js.
  { id: 'liftoff', learn: true, body: 'earth', lapS: 139.38, rail: { voice: ['ko', 'en', 'ja', 'zh'], liftoff: true, stage: [[-2, 149.38]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [139.28], still: [[-60, 149.38]], phases: [[-1, t('새턴 5호와 이글')], [30.53, t('약한 중력')], [59.89, t('연료를 들 연료')], [87.79, t('공기가 없는 달')], [105.79, t('가벼운 짐')], [126.38, t('작은 로켓으로 충분')]], captions: [
    { at: 0, text: t('1969년 7월, 아폴로 11호는 높이 110m, 무게 약 2,900톤의 새턴 5호를 타고 지구를 떠났습니다.') },
    { at: 10.8, text: t('그런데 달을 떠날 때 탄 것은 이글의 윗부분, 높이 약 3.8m에 무게 약 5톤인 작은 로켓이었습니다.') },
    { at: 21.53, text: t('600배나 가벼운 로켓으로 어떻게 달을 떠날 수 있었을까요?') },
    { at: 30.53, text: t('첫째, 달은 지구보다 훨씬 작고 가벼워서, 당기는 힘이 지구의 6분의 1입니다.') },
    { at: 39.53, text: t('지구 둘레를 돌려면 초속 8km 가까이 내야 하지만, 달 둘레는 초속 1.7km면 됩니다.') },
    { at: 48.63, text: t('지구에서는 올라가는 동안 중력이 속도를 깎고 공기도 앞을 막아서, 더해 줘야 하는 속도를 모두 합치면 초속 9km가 넘습니다.') },
    { at: 59.89, text: t('둘째, 로켓은 앞으로 쓸 연료까지 모두 싣고 들어 올려야 합니다.') },
    { at: 68.89, text: t('그 연료를 들어 올릴 연료가 또 필요해서, 내야 할 빠르기가 커질수록 필요한 연료는 더욱 가파르게 늘어납니다.') },
    { at: 78.44, text: t('그래서 새턴 5호는 무게의 약 90%가 연료였고, 다 쓴 단을 버리며 세 단으로 나눠 올라갔습니다.') },
    { at: 87.79, text: t('셋째, 달에는 공기가 없습니다. 공기를 가르는 매끈한 몸체도, 바람을 버틸 보강도 필요 없습니다.') },
    { at: 96.79, text: t('이글은 잠깐 위로 오른 뒤, 공기 걱정 없이 몸을 기울여 옆으로 속도를 높였습니다.') },
    { at: 105.79, text: t('넷째, 이글이 갈 곳은 지구가 아니라 달 궤도에서 기다리던 컬럼비아였습니다. 짐은 두 사람과 월석 약 22kg뿐이었습니다.') },
    { at: 116.46, text: t('지구로 돌아오는 주엔진은 컬럼비아에 붙어 있던 기계선에 있었고, 지구에 들어설 때는 공기가 브레이크가 되어 주었습니다.') },
    { at: 126.38, text: t('당기는 힘이 약하고, 공기가 없고, 짐이 가벼워서, 작은 로켓으로도 충분했던 것입니다.') },
  ] }, name: t('달을 떠날 땐 왜 작은 로켓이면 될까'), todo: t('지구를 떠난 거대한 새턴 5호와 달을 떠난 작은 이글, 그 차이의 까닭을 알아봅니다.') },
  // Into what is the universe expanding? (the user, 2026-12-01: "다음 우주 상식 주제 우주는 무엇
  // 속으로 팽창하는 걸까?", "보통 풍선으로 설명하더라", "2차원 세상이라고 하면 되잖음", "은하간 거리는
  // 멀어지지만, 같은 은하 내 별 간의 거리는 멀어지지않잖아", "그대로 만들어"), drawn by
  // render/expansionStage.js.
  { id: 'expansion', learn: true, body: 'earth', lapS: 141.58, rail: { voice: ['ko', 'en', 'ja', 'zh'], expansion: true, stage: [[-2, 151.58]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [141.48], still: [[-60, 151.58]], phases: [[-1, t('무엇 속으로?')], [27, t('부푸는 풍선')], [63, t('2차원 세상')], [92.69, t('그대로인 은하 안')], [121.54, t('볼 수 있는 우주')]], captions: [
    { at: 0, text: t('우주가 커지고 있다면, 무엇 속으로 커지는 걸까요? 우주 바깥에 빈 곳이 있는 걸까요?') },
    { at: 9, text: t('1929년 허블은, 먼 은하일수록 더 빨리 멀어진다는 것을 알아냈습니다.') },
    { at: 18, text: t('그러면 은하들이 한 점에서 터져 나와 빈 곳으로 날아가는 것 같습니다. 하지만 그렇지 않습니다.') },
    { at: 27, text: t('풍선에 점을 찍고, 점 하나를 은하 하나라고 해 봅시다. 풍선을 불면 점들이 모두 서로 멀어집니다.') },
    { at: 36, text: t('점이 움직인 것이 아니라, 점 사이의 고무가 늘어난 것입니다. 우주에서도 은하 사이의 공간이 늘어납니다.') },
    { at: 45, text: t('어느 은하에서 보아도 다른 은하가 멀어지고, 멀리 있을수록 더 빨리 멀어집니다. 허블이 본 그대로입니다.') },
    { at: 54, text: t('그래서 우주에는 중심이 없습니다. 어느 은하도 가운데가 아닙니다.') },
    { at: 63, text: t('풍선 겉면을 납작한 2차원 세상이라고 해 봅시다. 그 세상 사람들은 앞뒤와 좌우만 알고, 위아래는 모릅니다.') },
    { at: 72.81, text: t('그 세상에는 끝도 가장자리도 없습니다. 한 방향으로 계속 가면 제자리로 돌아올 뿐입니다.') },
    { at: 81.81, text: t('풍선이 부푸는 바깥은 2차원 세상에는 없는 방향입니다. 우리 우주도 바깥의 빈 곳 없이, 안의 거리만 늘어납니다.') },
    { at: 92.69, text: t('그런데 은하 안의 별들 사이는 멀어지지 않습니다. 풍선에 붙인 동전이 커지지 않는 것과 같습니다.') },
    { at: 101.69, text: t('별들은 중력으로, 우리 몸은 원자끼리 붙잡는 힘으로 묶여 있어서, 공간이 늘어나도 떨어지지 않습니다. 태양계도 그대로입니다.') },
    { at: 112.54, text: t('가까운 은하끼리도 그렇습니다. 안드로메다 은하는 오히려 우리 은하 쪽으로 다가오고 있습니다.') },
    { at: 121.54, text: t('우리가 볼 수 있는 우주는 지름 약 930억 광년입니다. 그 너머가 끝없이 이어지는지는 아직 아무도 모릅니다.') },
    { at: 132.58, text: t('그래서 무엇 속으로 커지느냐는 물음에, 지금 과학의 답은 "무엇 속으로도 아니다"입니다.') },
  ] }, name: t('우주는 무엇 속으로 팽창하는 걸까'), todo: t('우주가 커진다면 바깥에 빈 곳이 있을까? 풍선과 2차원 세상으로 알아봅니다.') },
  // Was the Earth's sea water there from the start? (the user, 2026-12-01: "지구의 바닷물은 처음부터
  // 지구에 있었을까?는 어때", "gpt 검토 받아", "그대로 만들어"; captions checked by GPT,
  // assets/codex/ocean/check-answer.md), drawn by render/oceanStage.js.
  { id: 'ocean', learn: true, body: 'earth', lapS: 134.15, rail: { voice: ['ko', 'en', 'ja', 'zh'], ocean: true, stage: [[-2, 144.15]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [134.05], still: [[-60, 144.15]], phases: [[-1, t('불덩이 지구')], [36, t('물이 온 두 길')], [63.23, t('물의 지문')], [100.79, t('아직 풀리지 않은 물음')]], captions: [
    { at: 0, text: t('지구 겉면의 70%를 덮은 바다. 이 물은 처음부터 지구에 있었을까요?') },
    { at: 9, text: t('46억 년 전 갓 태어난 지구는 온통 녹은 바위로 덮인, 불덩이였습니다.') },
    { at: 18, text: t('그 뒤 테이아라는 큰 천체와 부딪혀, 겉이 다시 한 번 크게 녹았을 것으로 봅니다.') },
    { at: 27, text: t('이렇게 뜨거운 곳에 바다가 있을 수는 없습니다. 그럼 물은 어디에서 왔을까요?') },
    { at: 36, text: t('첫째 생각은, 물이나 물을 만드는 재료가 처음부터 지구를 이룬 바위 속에 있었다는 것입니다.') },
    { at: 45, text: t('화산이 뿜은 김이 하늘을 덮었고, 지구가 식자 그 김이 비가 되어 오랫동안 내렸습니다.') },
    { at: 54, text: t('둘째 생각은, 물을 머금은 소행성이나 혜성이 지구가 자라는 동안이나 그 뒤에 물을 날라 왔다는 것입니다.') },
    { at: 63.23, text: t('어느 쪽인지 알아보려고, 과학자들은 물의 "지문"을 견줍니다.') },
    { at: 72.23, text: t('물 가운데에는 조금 무거운 물이 섞여 있는데, 그 비율이 물이 생긴 곳마다 다릅니다.') },
    { at: 81.23, text: t('2014년 로제타 탐사선이 잰 혜성의 물은 무거운 물이 지구 바다의 세 배쯤이었지만, 그 뒤 다시 잰 결과는 엇갈립니다.') },
    { at: 91.79, text: t('반면 탄소를 많이 품은 소행성에서 온 일부 운석의 물은, 지구 바다와 비율이 비슷했습니다.') },
    { at: 100.79, text: t('지금은 지구가 자라며 모은 바위 덩어리가 물의 중요한 출처였다고 보지만, 어떤 재료가 얼마나 보탰는지는 아직 다투고 있습니다.') },
    { at: 112.15, text: t('44억 년 전 돌 알갱이에도 물의 흔적이 남아 있어, 바다는 생각보다 일찍 생긴 것 같습니다.') },
    { at: 121.15, text: t('아직 답이 다 나온 것은 아닙니다. 다만 바닷물 속에는 우주에서 온 물이 섞여 있을지도 모릅니다.') },
  ] }, name: t('지구의 바닷물은 처음부터 있었을까'), todo: t('불덩이였던 지구에 바다는 어떻게 생겼을까? 물이 온 길을 따라가 봅니다.') },
  // Was the gold in my ring born in a collision of stars? (the user, 2026-12-01: "내 금반지는 별들의
  // 충돌에서 태어났을까?", "그대로 만들어"; captions checked by GPT, assets/codex/gold/check-answer.md),
  // drawn by render/goldStage.js.
  { id: 'gold', learn: true, body: 'earth', lapS: 136.95, rail: { voice: ['ko', 'en', 'ja', 'zh'], gold: true, stage: [[-2, 146.95]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [136.85], still: [[-60, 146.95]], phases: [[-1, t('금반지의 금')], [18, t('철에서 멈추는 별')], [45, t('중성자별의 충돌')], [91.21, t('지구로 온 금')]], captions: [
    { at: 0, text: t('손가락의 금반지. 이 금은 어디에서 왔을까요?') },
    { at: 9, text: t('금은 땅에서 캐지만, 땅에서 만들어진 것은 아닙니다. 금 원자는 우주에서 만들어졌습니다.') },
    { at: 18, text: t('별은 속에서 가벼운 원자를 붙여 무거운 원자를 만듭니다. 수소에서 헬륨, 탄소, 산소가 생깁니다.') },
    { at: 27, text: t('그런데 철까지 가면 더는 붙여도 힘이 나오지 않습니다. 보통의 별은 금을 거의 만들지 못합니다.') },
    { at: 36, text: t('그럼 금은 어디서 생길까요? 금이 생기려면 훨씬 더 엄청난 곳이 필요합니다.') },
    { at: 45, text: t('그런 곳이 바로 중성자별입니다. 큰 별이 터지고 남은, 도시만 한 크기에 태양보다 무거운 별입니다.') },
    { at: 54, text: t('중성자별 둘이 서로 돌다가 부딪히면, 중성자가 아주 많은 물질이 밖으로 튀어나와 금 같은 무거운 원자가 만들어질 수 있습니다.') },
    { at: 64.21, text: t('2017년, 과학자들은 1억 3천만 광년 떨어진 곳에서 그런 충돌을 처음으로 보았습니다.') },
    { at: 73.21, text: t('시공간이 떨리는 중력파가 먼저 닿았고, 곧 망원경들이 그 빛을 찾아냈습니다.') },
    { at: 82.21, text: t('그 빛의 색과 변화를 살펴보니, 금 같은 무거운 원자가 생겼다는 예상과 잘 맞았습니다.') },
    { at: 91.21, text: t('태양계가 생기기 훨씬 전 우주에서 만들어진 금은 가스와 먼지 구름에 섞였고, 그 구름에서 약 46억 년 전 태양과 지구가 태어났습니다.') },
    { at: 101.89, text: t('다만 금이 모두 이렇게 생겼는지는 아직 모릅니다. 아주 드문 별의 폭발이 보탰다는 생각도 있습니다.') },
    { at: 110.98, text: t('어린 지구에서 금 대부분은 녹은 철에 섞여 한가운데로 내려갔습니다. 우리가 캐는 금은, 가라앉지 않고 겉에 남은 금이나 나중에 운석이 실어 온 금일 수 있습니다.') },
    { at: 123.95, text: t('그러니 금반지 속 금은 지구보다 오래된, 아마도 별들의 충돌에서 온 것입니다.') },
  ] }, name: t('내 금반지는 별들의 충돌에서 태어났을까'), todo: t('금반지의 금은 어디에서 왔을까? 별이 부딪힌 자리를 찾아갑니다.') },
  // Why do all the planets go round the same way? (the user, 2026-12-01: "왜 태양계의 모든 행성은 같은
  // 방향으로 공전하는가?", "그대로 만들어"; captions checked by GPT, assets/codex/sameWay/check-answer.md),
  // drawn by render/sameWayStage.js.
  { id: 'sameWay', learn: true, body: 'earth', lapS: 134.81, rail: { voice: ['ko', 'en', 'ja', 'zh'], sameWay: true, stage: [[-2, 144.81]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [134.71], still: [[-60, 144.81]], phases: [[-1, t('가지런한 행성들')], [18.77, t('천천히 도는 구름')], [45.77, t('납작한 원반')], [63.77, t('행성의 탄생')], [82.56, t('실제 원반')], [102.41, t('금성과 천왕성')]], captions: [
    { at: 0, text: t('태양계의 여덟 행성은 모두 같은 방향으로 태양을 돕니다. 북쪽 위에서 내려다보면 모두 시계 반대 방향입니다.') },
    { at: 9.77, text: t('게다가 거의 한 평면 위에서 돕니다. 왜 이렇게 가지런할까요?') },
    { at: 18.77, text: t('46억 년 전, 태양계는 차가운 가스와 먼지 구름이었습니다. 그 구름은 아주 천천히 돌고 있었습니다.') },
    { at: 27.77, text: t('구름이 제 무게에 끌려 오그라들기 시작하자, 도는 빠르기가 점점 빨라졌습니다.') },
    { at: 36.77, text: t('피겨 선수가 펼친 팔을 몸에 붙이면 더 빨리 도는 것과 같습니다.') },
    { at: 45.77, text: t('구름이 모여드는 동안, 도는 힘 때문에 옆으로는 덜 줄어들고 가스와 먼지가 서로 부딪히며 납작한 원반이 되었습니다.') },
    { at: 54.77, text: t('가운데에 가장 많이 모인 것이 태양이 되었습니다.') },
    { at: 63.77, text: t('원반 속 먼지와 얼음 알갱이가 뭉쳐 행성으로 자랐고, 목성과 토성은 둘레의 가스도 많이 끌어모았습니다.') },
    { at: 72.77, text: t('행성들은 모두 같은 원반에서, 원반이 돌던 방향 그대로 태어났습니다. 그래서 지금도 같은 방향으로, 거의 한 평면에서 돕니다.') },
    { at: 82.56, text: t('이런 원반은 실제로 볼 수 있습니다. 칠레의 알마 망원경이 찍은, 약 450광년 떨어진 어린 별 HL 타우리의 원반입니다.') },
    { at: 93.41, text: t('원반에 난 어두운 틈들은, 자라는 행성이 지나가며 길을 쓸어 낸 자리일 수 있다고 봅니다.') },
    { at: 102.41, text: t('행성들은 대부분 자전도 같은 방향으로 하지만, 금성과 천왕성은 거꾸로 자전하고, 천왕성은 옆으로 누운 채 돕니다.') },
    { at: 112.12, text: t('큰 충돌이나 두꺼운 대기 같은 까닭을 생각하지만, 아직 확실하지는 않습니다. 그래도 공전 방향은 둘 다 같습니다.') },
    { at: 121.81, text: t('행성들이 같은 방향으로 도는 것은, 모두 한 구름에서 태어났다는 흔적입니다.') },
  ] }, name: t('행성들은 왜 모두 같은 방향으로 돌까'), todo: t('태양계의 행성들이 한 방향으로 도는 까닭을, 천천히 돌던 구름과 원반에서 찾아봅니다.') },
  // Can spinning a spaceship make gravity? (the user, 2026-12-02: "우주선을 돌리기만 하면 인공중력을
  // 만들 수 있을까?", "만들어봐"; captions checked by GPT, assets/codex/spinGravity/check-answer.md),
  // drawn by render/spinGravityStage.js.
  { id: 'spinGravity', learn: true, body: 'earth', lapS: 135.67, rail: { voice: ['ko', 'en', 'ja', 'zh'], spinGravity: true, stage: [[-2, 145.67]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [135.57], still: [[-60, 145.67]], phases: [[-1, t('둥둥 뜨는 우주인')], [18.13, t('도는 바퀴의 바닥')], [63.49, t('빠르기와 크기')], [91.87, t('실제로 해 본 일')]], captions: [
    { at: 0, text: t('영화 속 우주선은 바퀴처럼 빙글빙글 돕니다. 정말 돌리기만 하면 중력이 생길까요?') },
    { at: 9, text: t('우주정거장 안의 사람들은 둥둥 떠 있습니다. 중력이 없어서가 아니라, 정거장과 함께 지구 쪽으로 계속 떨어지고 있어서입니다.') },
    { at: 18.13, text: t('이제 커다란 바퀴 모양 우주선을 돌려 봅니다. 바퀴의 바깥 테두리 안쪽 면이 바닥이 됩니다.') },
    { at: 27.13, text: t('몸은 곧장 나아가려 하는데, 바닥이 계속 안쪽으로 밀어 방향을 꺾어 줍니다.') },
    { at: 36.13, text: t('그 미는 힘이 발바닥에 느껴집니다. 지구에서 바닥이 우리를 받쳐 줄 때와 같은 느낌입니다.') },
    { at: 45.13, text: t('그래서 바퀴 안에서는 바깥쪽이 아래, 가운데 쪽이 위가 됩니다. 걷고, 물을 따르고, 잠도 잘 수 있습니다.') },
    { at: 54.39, text: t('다만 한가운데 떠 있으면 바닥으로 끌려가지 않습니다. 바닥이 몸을 받쳐 주며 함께 돌아야 무게를 느낍니다.') },
    { at: 63.49, text: t('작은 바퀴는 빨리 돌려야 합니다. 지름 100m 바퀴로 지구만 한 무게를 내려면 1분에 4바퀴쯤 돌아야 합니다.') },
    { at: 73.87, text: t('빨리 돌면 이상한 일이 생깁니다. 공을 던지면 휘어 보이고, 고개를 돌리면 어지러울 수 있습니다.') },
    { at: 82.87, text: t('지구에서처럼 무게를 느끼며 1분에 2바퀴쯤으로 천천히 돌리려면, 지름이 450m쯤 되는 바퀴가 필요합니다.') },
    { at: 91.87, text: t('1966년 제미니 11호는 줄로 이은 아제나 로켓과 함께 돌며, 우주에서 처음으로 아주 약한 인공중력을 만들어 보았습니다.') },
    { at: 101.86, text: t('1970년대에는 지름 1.8km 바퀴에 1만 명이 사는 우주 도시 그림도 나왔습니다.') },
    { at: 110.86, text: t('하지만 그렇게 큰 바퀴는 짓기도 어렵고 비용도 많이 들어, 아직 없습니다. 그래서 오늘의 우주인들은 여전히 둥둥 떠서 지냅니다.') },
    { at: 122.67, text: t('그러니 답은 \'그렇다\'입니다. 도는 바닥이 몸을 받쳐 주면 됩니다. 크게 만들수록 천천히 돌아도 됩니다.') },
  ] }, name: t('우주선을 돌리기만 하면 인공중력을 만들 수 있을까'), todo: t('바퀴 모양 우주선을 돌리면 정말 바닥이 생길까? 도는 바닥이 몸을 받쳐 주는 원리를 봅니다.') },
  // Why does the Moon look bigger at the horizon? (the user, 2026-12-02: "지평선의 달은 왜 머리 위의 달보다
  // 커 보일까? 실제 크기와 달 착시의 차이", "그대로 만들어"; captions checked by GPT,
  // assets/codex/moonIllusion/check-answer.md), drawn by render/moonIllusionStage.js.
  { id: 'moonIllusion', learn: true, body: 'earth', lapS: 139.34, rail: { voice: ['ko', 'en', 'ja', 'zh'], moonIllusion: true, stage: [[-2, 149.34]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [139.24], still: [[-60, 149.34]], phases: [[-1, t('커 보이는 달')], [19.29, t('실제 크기')], [50.69, t('오랜 수수께끼')], [60.98, t('하늘의 모양')], [80.71, t('견줄 것')], [108.34, t('아직 모르는 것')]], captions: [
    { at: 0, text: t('지평선 위로 막 떠오른 보름달은 유난히 크게 보입니다. 높이 오르면 작아 보이고요. 달이 정말 커진 걸까요?') },
    { at: 9.61, text: t('같은 밤 같은 배율로 사진을 찍어 재 보면, 두 달의 크기는 거의 같습니다. 오히려 지평선의 달이 조금 더 작습니다.') },
    { at: 19.29, text: t('머리 바로 위의 달은 지평선의 달보다 약 6,300km 더 가깝기 때문입니다. 그래서 지평선의 달은 겉보기 지름이 약 1.6% 작지만, 눈으로는 알아채기 어렵습니다.') },
    { at: 32.69, text: t('팔을 쭉 뻗고 한쪽 눈을 감으면, 새끼손가락 끝 하나로 어느 쪽 달이든 가려집니다. 생각보다 작지요?') },
    { at: 41.69, text: t('그러니 커 보이는 것은 달이 아니라 우리 머리가 만든 착시입니다. 이것을 \'달 착시\'라고 부릅니다.') },
    { at: 50.69, text: t('이 착시는 아주 오래전부터 알려졌습니다. 2,300년도 더 전에 아리스토텔레스가, 그 뒤 프톨레마이오스가 이 수수께끼를 적어 두었습니다.') },
    { at: 60.98, text: t('한 가지 설명은 하늘의 모양입니다. 우리는 하늘을 둥근 지붕이 아니라 납작한 그릇처럼, 지평선 쪽이 더 멀다고 느낍니다.') },
    { at: 71.71, text: t('눈에 같은 크기로 비치는 것이 더 멀리 있다고 느끼면, 뇌는 그것을 더 크다고 여깁니다.') },
    { at: 80.71, text: t('또 하나는 견줄 것입니다. 지평선의 달 옆에는 건물과 나무가 있지만, 머리 위의 달 둘레에는 텅 빈 하늘뿐입니다.') },
    { at: 90.34, text: t('동그라미 둘레에 작은 것들을 두면 커 보이고, 큰 것들을 두면 작아 보이는 착시와 비슷합니다.') },
    { at: 99.34, text: t('종이를 말아 만든 대롱으로 주변 풍경을 가리고 달만 보면, 착시가 줄어들기도 합니다.') },
    { at: 108.34, text: t('하지만 어느 설명도 이 착시를 다 풀지는 못해, 과학자들은 아직도 다투고 있습니다.') },
    { at: 117.34, text: t('지평선의 태양이 커 보이는 것도, 별자리가 지평선 가까이에서 커 보이는 것도 같은 착시입니다.') },
    { at: 126.34, text: t('오늘 밤 달이 크게 떠오르면, 높이 오른 뒤에도 같은 배율로 사진을 찍어 견주어 보세요. 크기는 거의 같습니다.') },
  ] }, name: t('지평선의 달은 왜 머리 위의 달보다 커 보일까'), todo: t('지평선에 막 떠오른 달은 왜 그렇게 클까? 실제 크기와 달 착시의 차이를 봅니다.') },
  // Why was Pluto taken off the list of planets? (the user, 2026-12-03: "다음 주제는 명왕성은 왜 행성 자리에서
  // 내려왔을까?", "그대로 만들어"; captions checked by GPT, assets/codex/pluto/check1-answer.md),
  // drawn by render/plutoStage.js.
  { id: 'pluto', learn: true, body: 'earth', lapS: 141.23, rail: { voice: ['ko', 'en', 'ja', 'zh'], pluto: true, stage: [[-2, 151.23]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [141.13], still: [[-60, 151.23]], phases: [[-1, t('아홉 번째 행성')], [19.02, t('잴수록 가벼운 별')], [49.57, t('해왕성 너머의 친구들')], [68.75, t('행성의 기준')], [99.09, t('왜소행성')], [109.01, t('뉴호라이즌스')]], captions: [
    { at: 0, text: t('1930년, 스물네 살 클라이드 톰보는 며칠 간격으로 찍은 밤하늘 사진 두 장에서, 움직인 점 하나를 찾았습니다.') },
    { at: 10.02, text: t('해왕성 너머의 새 행성, 명왕성. 그 뒤 76년 동안 태양계의 아홉 번째 행성이었습니다.') },
    { at: 19.02, text: t('처음에는 지구만큼 무거울 거라는 추정도 있었습니다. 그런데 관측이 쌓일수록, 생각보다 훨씬 가볍다는 걸 알게 됐습니다.') },
    { at: 28.49, text: t('1978년, 위성 카론이 도는 모습을 보고 무게를 알아냈습니다. 지구의 약 500분의 1이고, 크기도 우리 달보다 작았습니다.') },
    { at: 39.08, text: t('도는 길도 남달랐습니다. 아주 길쭉해서, 1979년부터 1999년까지는 해왕성보다 태양에 더 가까웠습니다.') },
    { at: 49.57, text: t('1992년부터는 해왕성 너머에서 얼음 천체가 잇달아 발견되었습니다. 명왕성은 혼자가 아니었습니다.') },
    { at: 58.57, text: t('2005년, 명왕성만 한 에리스가 발견됐습니다. 나중에 보니 명왕성보다 더 무거웠습니다. 이것도 행성일까요?') },
    { at: 68.75, text: t('비슷한 천체가 더 나오면 어디까지 행성이라 불러야 할까요? 천문학자들은 기준을 정하기로 했습니다.') },
    { at: 77.78, text: t('2006년 국제천문연맹이 정한 행성은 이렇습니다. 태양을 돌고, 스스로 당기는 힘으로 둥글어지고, 제 길 둘레에서 가장 힘센 천체일 것.') },
    { at: 90.09, text: t('명왕성은 앞의 두 가지는 맞았습니다. 하지만 제 길의 얼음 천체들을 휘어잡을 만큼 힘이 세지는 않았습니다.') },
    { at: 99.09, text: t('그래서 명왕성은 에리스, 세레스와 함께 \'왜소행성\'이 되었습니다. 작아서 빠진 것이 아니라, 행성을 가르는 기준이 생긴 것입니다.') },
    { at: 109.01, text: t('2015년, 뉴호라이즌스호가 명왕성 곁을 지나며 하트 무늬와 얼음 평원, 얼음산, 푸른 빛 대기를 찍었습니다.') },
    { at: 119.23, text: t('작지만 얼음이 흐르고 겉모습이 바뀌는 세계였습니다. 명왕성도 행성으로 부르자는 과학자들은 지금도 있습니다.') },
    { at: 128.23, text: t('뉴호라이즌스호에는 톰보의 유골 일부가 실려 있습니다. 명왕성을 찾은 사람이, 마침내 명왕성 곁을 지나간 셈입니다.') },
  ] }, name: t('명왕성은 왜 행성 자리에서 내려왔을까'), todo: t('76년 동안 아홉 번째 행성이던 명왕성. 행성을 가르는 기준이 생긴 날을 찾아갑니다.') },
  // Why are some spacesuits white and others orange? (the user, 2026-12-04: "우주복은 왜 어떤 것은
  // 하얗고 어떤 것은 주황색일까?", "그대로 만들어"; captions checked by GPT,
  // assets/codex/spacesuit/check1-answer.md), drawn by render/spacesuitStage.js.
  { id: 'spacesuit', learn: true, body: 'earth', lapS: 147.23, rail: { voice: ['ko', 'en', 'ja', 'zh'], spacesuit: true, stage: [[-2, 157.23]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [147.13], still: [[-60, 157.23]], phases: [[-1, t('두 가지 우주복')], [19.08, t('하얀 우주복')], [61.15, t('주황 우주복')], [113.58, t('요즘의 우주복')]], captions: [
    { at: 0, text: t('우주복 사진을 보면, 어떤 것은 하얗고 어떤 것은 주황색입니다. 왜 색이 다를까요?') },
    { at: 9, text: t('우주선 밖에서 일할 때는 보통 하얀 우주복을 입습니다. 주황 우주복은 발사와 귀환 때 우주선 안에서 입는 옷입니다.') },
    { at: 19.08, text: t('먼저 하얀 우주복. 지구 둘레 우주에서는 물체가 햇빛을 받으면 섭씨 120도쯤까지 뜨거워지고, 그늘에서는 영하 160도쯤까지 차가워질 수 있습니다.') },
    { at: 30.61, text: t('하얀색은 햇빛을 잘 튕겨 냅니다. 우주복이 햇볕에 달궈지지 않게 겉을 하얗게 만든 것입니다.') },
    { at: 39.61, text: t('까만 우주에서 하얀 옷은 눈에도 잘 띕니다. 동료도, 지상에서 영상을 보는 사람도 우주인을 쉽게 찾습니다.') },
    { at: 48.76, text: t('하얀 옷끼리는 헷갈려서, 아폴로 13호부터 선장의 우주복에는 빨간 줄을 둘렀습니다. 지금 우주정거장에서도 줄무늬로 우주인을 가립니다.') },
    { at: 61.15, text: t('이번엔 주황 우주복. 로켓이 오르고 내릴 때, 우주선에 공기가 새면 몸을 지켜 주는 옷입니다.') },
    { at: 70.15, text: t('우주선 안에서 입는 이 옷은, 바깥에서 입는 옷만큼 햇빛 반사가 중요하지는 않습니다. 대신 구조할 때 잘 보이는 색이 중요합니다.') },
    { at: 80.62, text: t('비상 탈출 뒤 바다에 떨어지거나, 바다에 내린 우주선에서 급히 나와야 할 수도 있습니다. 그때는 구조대가 사람을 빨리 찾아야 합니다.') },
    { at: 91.78, text: t('이 선명한 주황색은 바다에서 눈에 잘 띕니다. \'국제 오렌지\'라고 부르는 색입니다.') },
    { at: 100.78, text: t('챌린저호 사고 뒤, 1988년부터 왕복선 승무원은 발사와 귀환 때 주황 우주복을 입었습니다. 별명은 \'호박 옷\'이었습니다.') },
    { at: 113.58, text: t('달로 가는 아르테미스 우주인들도 오르내릴 때 주황 우주복을 입습니다.') },
    { at: 122.58, text: t('하지만 모두 주황은 아닙니다. 러시아 소유스 우주인은 흰 바탕에 파란 줄, 스페이스X 우주인은 흰색과 검은색 우주복을 입습니다.') },
    { at: 134.23, text: t('우주 밖에서 입는 하얀 우주복은 햇빛에 덜 뜨거워지려고, 주황 우주복은 바다에서 찾기 쉬우려고. 색에도 우주인을 지키는 까닭이 있습니다.') },
  ] }, name: t('우주복은 왜 어떤 것은 하얗고 어떤 것은 주황색일까'), todo: t('우주 밖의 하얀 옷과 오르내릴 때의 주황 옷. 색마다 숨은 까닭을 찾아갑니다.') },
  // Why did the Face on Mars go away? (the user, 2026-12-05: "화성의 사람 얼굴은 조명이 바뀌자
  // 달라졌다", "가급적 실제 사진으로 써", "만들어"; the captions checked twice by GPT,
  // assets/codex/cydonia/answer1.md, answer2.md), drawn by render/cydoniaStage.js.
  { id: 'cydonia', learn: true, body: 'earth', lapS: 138.5, rail: { voice: ['ko', 'en', 'ja', 'zh'], cydonia: true, stage: [[-2, 148.5]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [138.39], still: [[-60, 148.5]], phases: [[-1, t('화성의 얼굴')], [36.66, t('그림자가 그린 눈')], [68.59, t('더 선명한 눈')], [98.33, t('평범한 언덕')], [109.17, t('얼굴을 찾는 뇌')]], captions: [
    { at: 0, text: t('1976년 7월 25일, 바이킹 1호 궤도선이 화성 북쪽 시도니아 지역을 찍었습니다.') },
    { at: 9.29, text: t('사진 한가운데, 크기가 2km쯤 되는 언덕에 두 눈과 코, 입이 있었습니다. 하늘을 올려다보는 사람 얼굴이었습니다.') },
    { at: 18.65, text: t('NASA는 며칠 뒤 이 사진을 공개하며, 그림자가 눈과 코와 입처럼 보이게 만든 것이라고 덧붙였습니다.') },
    { at: 27.65, text: t('그런데 이 말보다 사진이 더 유명해졌습니다. 외계 문명이 세운 조각이라는 이야기까지 퍼졌습니다.') },
    { at: 36.66, text: t('이 사진을 찍을 때 해는 지평선 위 10도쯤, 아주 낮게 떠 있었습니다. 낮은 해는 작은 언덕에도 긴 그림자를 만듭니다.') },
    { at: 47.66, text: t('언덕의 굴곡과 그림자가 얼굴처럼 보였고, 사진을 보내다 생긴 검은 점도 눈과 콧구멍 일부처럼 보였습니다.') },
    { at: 56.66, text: t('사진도 흐렸습니다. 한 점이 50m쯤이라, 언덕의 긴 쪽도 수십 개의 점으로만 찍혔습니다. 자잘한 생김새는 모두 뭉개졌습니다.') },
    { at: 68.59, text: t('1998년, 마스 글로벌 서베이어가 같은 언덕을 열 배쯤 더 선명하게 찍었습니다. 해가 비추는 방향도 달랐습니다.') },
    { at: 78.13, text: t('얼굴은 흐릿해졌습니다. 2001년에는 한 점이 2m쯤인 사진을 다시 찍었습니다. 눈과 입이 있던 자리에는 울퉁불퉁한 비탈뿐이었습니다.') },
    { at: 89.33, text: t('2006년과 2007년의 새 사진, 그리고 사진으로 되살린 입체 모습에서도 평범한 언덕이었습니다.') },
    { at: 98.33, text: t('시도니아에는 오랜 세월 땅이 깎이고 무너지며 남은 언덕이 많습니다. 물과 얼음도 그 모습을 바꾸었을 것으로 봅니다.') },
    { at: 109.17, text: t('그럼 왜 얼굴로 보였을까요? 우리 뇌는 점 두 개와 선 하나가 눈과 입처럼 놓여 있으면 얼굴로 받아들이기도 합니다.') },
    { at: 119.77, text: t('구름이나 콘센트, 달의 무늬에서 얼굴을 보는 것도 같은 까닭입니다. 이것을 파레이돌리아라고 부릅니다.') },
    { at: 128.77, text: t('화성의 얼굴은 언덕이 아니라 빛과 그림자, 흐린 사진, 그리고 우리 눈이 함께 만든 얼굴이었습니다.') },
  ] }, name: t('화성의 얼굴은 왜 사라졌을까'), todo: t('1976년 화성 사진에 찍힌 사람 얼굴. 같은 언덕을 다른 빛, 더 선명한 눈으로 다시 찍어 봅니다.') },
  // Where does the space station's oxygen come from? (the user, 2026-12-05: "우주정거장의 산소는
  // 어디서 만들어질까?", "만들어"; the captions checked twice by GPT, assets/codex/o2/check1-answer.md,
  // check2-answer.md), drawn by render/issOxygenStage.js.
  { id: 'issOxygen', learn: true, body: 'earth', lapS: 129.08, rail: { voice: ['ko', 'en', 'ja', 'zh'], issOxygen: true, stage: [[-2, 139.08]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [128.97], still: [[-60, 139.08]], phases: [[-1, t('정거장의 숨')], [18.44, t('물을 쪼개다')], [36.9, t('되살리는 물')], [74.43, t('땀과 오줌에서 온 산소')], [92.43, t('숨을 지키는 장치')]], captions: [
    { at: 0, text: t('국제우주정거장에는 보통 일곱 명쯤이 지냅니다. 창문도 열 수 없는 이곳에서, 숨 쉴 산소는 어디서 올까요?') },
    { at: 9.44, text: t('지구에서 실어 오는 산소도 있지만, 그것은 모자랄 때를 위한 몫입니다. 산소는 주로 정거장에서 직접 만듭니다.') },
    { at: 18.44, text: t('재료는 물입니다. 물에 전기를 흘리면 산소와 수소로 나뉩니다. 학교 과학실의 물 전기 분해와 같은 원리입니다.') },
    { at: 27.9, text: t('전기는 태양 전지판에서 옵니다. 미국 쪽과 러시아 쪽에 이런 산소 발생 장치가 있습니다.') },
    { at: 36.9, text: t('그럼 그 물은 어디서 올까요? 물도 지구에서 실어 오지만, 무겁고 귀해서 쓴 물을 되살려 씁니다.') },
    { at: 47.01, text: t('먼저 공기 속 습기를 모읍니다. 우주인이 내쉰 숨과 흘린 땀에서 나온 물기입니다.') },
    { at: 56.01, text: t('오줌에서도 물을 뽑아냅니다. 증발시키고 여러 번 걸러, 다시 마실 수 있는 물로 만듭니다.') },
    { at: 65.01, text: t('2023년, NASA는 미국 쪽에서 모은 물의 98%쯤을 되살리게 되었다고 밝혔습니다.') },
    { at: 74.43, text: t('이렇게 되찾은 물은 마시는 데도, 산소를 만드는 데도 씁니다.') },
    { at: 83.43, text: t('그러니 우주인이 숨 쉬는 산소의 일부는, 땀과 오줌에서 되찾은 물로 만든 셈입니다.') },
    { at: 92.43, text: t('산소를 만드는 것만큼, 내쉰 숨의 이산화탄소를 빼내는 일도 중요합니다. 닫힌 방에서는 이산화탄소가 쌓이기 때문입니다.') },
    { at: 102.08, text: t('장치가 고장 날 때를 위한 비상 산소도 있습니다. 화학 반응으로 산소를 내놓는 "산소 양초"입니다.') },
    { at: 111.08, text: t('달이나 화성에서 오래 지내려면, 이렇게 물과 공기를 되살리는 기술이 꼭 필요합니다.') },
    { at: 120.08, text: t('우주에서는 숨 쉴 산소도, 마실 물도, 할 수 있는 만큼 되살려 씁니다.') },
  ] }, name: t('우주정거장의 산소는 어디서 올까'), todo: t('창문도 열 수 없는 정거장. 숨 쉴 산소를 물에서 만드는 길을 따라갑니다.') },
  // Why are sunsets on Mars blue? (the user, 2026-12-06: "1번으로 만들어"; the captions checked
  // twice by GPT, assets/codex/marsSunset/check1-answer.md, check2-answer.md), drawn by
  // render/marsSunsetStage.js.
  { id: 'marsSunset', learn: true, body: 'earth', lapS: 131.93, rail: { voice: ['ko', 'en', 'ja', 'zh'], marsSunset: true, stage: [[-2, 141.93]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [131.83], still: [[-60, 141.93]], phases: [[-1, t('거꾸로 물드는 하늘')], [20.79, t('지구의 하늘')], [50.93, t('화성의 먼지')], [77.93, t('파란 빛무리')], [104.93, t('화성의 저녁')]], captions: [
    { at: 0, text: t('지구의 하늘은 낮에 파랗고, 노을은 붉습니다. 화성은 낮 하늘이 누런 주황빛이고, 해 질 무렵에는 해 둘레가 파랗게 물듭니다.') },
    { at: 11.69, text: t('2015년 4월, 화성 탐사 로버 큐리오시티가 해 지는 모습을 찍었습니다. 해 둘레가 파랗게 물들어 있었습니다.') },
    { at: 20.79, text: t('먼저 지구부터 볼까요. 햇빛에는 여러 색이 섞여 있고, 지구의 공기는 그중 파란빛을 사방으로 잘 흩뿌립니다.') },
    { at: 31.37, text: t('그렇게 흩어진 파란빛 덕분에, 맑은 낮에는 하늘이 파랗게 보입니다.') },
    { at: 40.37, text: t('해 질 녘에는 햇빛이 공기를 더 길게 지나옵니다. 파란빛은 오는 길에 흩어지고, 붉은빛이 남아 눈에 닿습니다.') },
    { at: 50.93, text: t('화성의 공기는 아주 옅습니다. 땅에서 잰 기압이 지구의 100분의 1도 안 됩니다.') },
    { at: 59.93, text: t('대신 화성 하늘에는 밀가루처럼 아주 고운 먼지가 늘 떠 있습니다. 녹슨 쇠 빛깔의 먼지입니다.') },
    { at: 68.93, text: t('이 먼지가 노란빛과 붉은빛을 하늘 곳곳으로 흩뿌려, 낮 하늘을 누런 주황빛으로 물들입니다.') },
    { at: 77.93, text: t('파란빛도 먼지에 흩어집니다. 다만 노란빛이나 붉은빛보다, 원래 가던 방향에서 덜 벗어납니다.') },
    { at: 86.93, text: t('해 질 녘에는 이 차이가 두드러져, 해 둘레에 파란 빛무리가 보입니다. 지구의 붉은 노을과는 다른 모습입니다.') },
    { at: 95.93, text: t('화성은 태양에서 더 멉니다. 그래서 해의 지름이 지구에서 보는 것의 3분의 2쯤입니다.') },
    { at: 104.93, text: t('높이 뜬 먼지가 햇빛을 흩뿌려, 해가 진 뒤에도 길게는 두 시간까지 하늘이 희미하게 밝기도 합니다.') },
    { at: 113.93, text: t('과학자들은 이런 노을 사진으로, 화성의 먼지가 얼마나 높이 떠 있는지도 알아냅니다.') },
    { at: 122.93, text: t('언젠가 화성에 사람이 간다면, 그 파란 노을을 직접 바라볼 수도 있겠지요.') },
  ] }, name: t('화성의 노을은 왜 파랄까'), todo: t('낮 하늘은 누런 주황빛, 노을은 해 둘레만 파란 화성. 지구와 거꾸로 물드는 하늘의 까닭을 따라갑니다.') },
  // What colour is the Sun? (the user, 2026-12-06: "이거 만들자"; the captions checked twice by
  // GPT, assets/codex/sunColor/check1-answer.md, check2-answer.md), drawn by render/sunColorStage.js.
  { id: 'sunColor', learn: true, body: 'earth', lapS: 127.36, rail: { voice: ['ko', 'en', 'ja', 'zh'], sunColor: true, stage: [[-2, 137.36]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [127.26], still: [[-60, 137.36]], phases: [[-1, t('흰 태양')], [18, t('햇빛의 색')], [55.19, t('낮은 태양')], [82.19, t('공기 밖의 태양')], [109.19, t('색을 입힌 태양')]], captions: [
    { at: 0, text: t('태양을 흔히 노랗거나 빨갛게 그립니다. 하지만 우주에서 보는 태양은 흰색에 가깝습니다.') },
    { at: 9, text: t('국제우주정거장에서 찍은 실제 사진입니다. 태양이 하얗게 빛나고 있습니다.') },
    { at: 18, text: t('햇빛에는 여러 색의 빛이 섞여 있습니다. 함께 우리 눈에 들어오면 하얗게 보입니다.') },
    { at: 27, text: t('비 갠 뒤의 무지개는, 물방울이 햇빛 속에 섞여 있던 색을 나누어 보여 주는 것입니다.') },
    { at: 36, text: t('햇빛이 공기 분자에 부딪히면, 파란빛이 붉은빛보다 몇 배나 더 많이 사방으로 흩어집니다. 그 빛이 눈에 들어와 하늘이 파랗게 보입니다.') },
    { at: 46.19, text: t('그래도 맑은 한낮, 높이 뜬 태양은 흰색에 가깝습니다. 늘 노란 것은 아닙니다.') },
    { at: 55.19, text: t('태양이 낮게 뜨면, 햇빛이 공기를 더 길게 지납니다. 파란빛이 더 흩어져 노랗거나 붉게 보입니다.') },
    { at: 64.19, text: t('해돋이와 해넘이 때는 붉은 태양이 익숙합니다.') },
    { at: 73.19, text: t('한낮의 햇빛 아래 흰 종이를 떠올려 보세요. 대체로 하얗게 보입니다.') },
    { at: 82.19, text: t('달에는 빛을 흩뿌릴 공기가 거의 없어, 낮에도 하늘이 까맣습니다. 태양은 그 하늘에서 하얗게 빛납니다.') },
    { at: 91.19, text: t('별은 표면 온도에 따라 색이 달라집니다. 더 뜨거우면 푸른빛, 덜 뜨거우면 붉은빛을 띱니다.') },
    { at: 100.19, text: t('태양은 "황색 왜성"이라고도 부릅니다. 하지만 실제로 노랗게 보인다는 뜻은 아닙니다.') },
    { at: 109.19, text: t('초록, 금빛, 보랏빛 태양 사진도 있습니다. 눈에 안 보이는 빛을 관측 위성이 찍어 색을 입힌 것입니다.') },
    { at: 118.19, text: t('다음 맑은 날에는 태양 대신, 햇빛 아래 흰 종이를 살펴보세요. 그 빛도 태양에서 왔습니다.') },
  ] }, name: t('태양은 무슨 색일까'), todo: t('노랗게 그리던 태양, 우주에서 보면 흰색에 가깝습니다. 노랗고 붉게 보이는 까닭을 따라갑니다.') },
  // How big is a shooting star? (the user, 2026-12-07: "2번", "만들어", "응 넣어"; the captions
  // checked twice by GPT, assets/codex/meteor/check1-answer.md, check2-answer.md), drawn by
  // render/meteorStage.js.
  { id: 'meteorSize', learn: true, body: 'earth', lapS: 129.97, rail: { voice: ['ko', 'en', 'ja', 'zh'], meteorSize: true, stage: [[-2, 139.97]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [129.87], still: [[-60, 139.97]], phases: [[-1, t('별똥별')], [13, t('우주의 부스러기')], [57.12, t('빠르기와 높이')], [96.13, t('떨어지는 우주 먼지')]], captions: [
    { at: 0, text: t('밤하늘에 별똥별이 지나가면, 사람들은 소원을 빕니다.') },
    { at: 6.5, text: t('그런데 그 빛을 낸 알갱이는 얼마나 클까요?') },
    { at: 13, text: t('모래알만 한 알갱이도 별똥별이 됩니다. 작은 자갈만 한 것도 있습니다.') },
    { at: 19.8, text: t('별이 떨어지는 것이 아닙니다. 혜성이나 소행성의 작은 부스러기가 지구 대기권으로 뛰어드는 것입니다.') },
    { at: 28.63, text: t('혜성은 얼음과 먼지가 뭉친 덩어리입니다. 태양 가까이 오면 얼음이 기체로 바뀌며, 그 속의 먼지가 풀려나 혜성이 지나간 길에 남습니다.') },
    { at: 39.59, text: t('지구가 해마다 비슷한 때에 그 먼지 길을 지나가면, 별똥별이 늘어납니다. 이것이 유성우입니다.') },
    { at: 49.41, text: t('8월의 페르세우스 유성우는 스위프트-터틀 혜성이 남긴 먼지에서 옵니다.') },
    { at: 57.12, text: t('작은 알갱이가 이렇게 밝게 빛나는 까닭은, 엄청나게 빠르기 때문입니다.') },
    { at: 63.67, text: t('초속 11km에서 72km. 총알보다 10배에서 70배쯤 빠릅니다.') },
    { at: 71.49, text: t('땅에서 100km쯤 위에서, 알갱이는 대부분 타서 없어집니다.') },
    { at: 77.99, text: t('이때 빛나는 것은 알갱이 자체보다, 알갱이에서 나온 뜨거운 기체와 그 둘레의 공기입니다.') },
    { at: 86.15, text: t('그래서 작은 알갱이가 하늘에 긴 빛줄기를 긋습니다. 밝은 별똥별은 수백 km 떨어진 곳에서도 보입니다.') },
    { at: 96.13, text: t('유난히 밝은 별똥별은 화구(fireball)라고 부릅니다. 드물게는 보름달보다 밝은 것도 있습니다.') },
    { at: 103.74, text: t('이런 우주 먼지는 날마다 지구 대기권으로 들어옵니다. 하루에 수십 톤으로 보는 연구도 있습니다.') },
    { at: 112.43, text: t('다 타지 않고 땅까지 내려온 아주 작은 알갱이가, 도시 지붕의 빗물받이에서도 발견됐습니다.') },
    { at: 120.41, text: t('오늘 밤 소원을 빈 별똥별도, 어쩌면 혜성이 남긴 모래알만 한 알갱이였을지 모릅니다.') },
  ] }, name: t('별똥별은 얼마나 클까'), todo: t('소원을 빌던 별똥별, 그 빛을 낸 알갱이는 모래알만 하기도 합니다. 그 정체와 빛나는 까닭을 따라갑니다.') },
  // Why do stars twinkle? (the user, 2026-12-08: "이거 만들자", "검수 끝나면 바로 만들어"; the
  // captions checked three times by GPT, assets/codex/twinkle/check1-answer.md → check3-answer.md),
  // drawn by render/twinkleStage.js.
  { id: 'twinkle', learn: true, body: 'earth', lapS: 137.01, rail: { voice: ['ko', 'en', 'ja', 'zh'], twinkle: true, stage: [[-2, 147.01]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [136.91], still: [[-60, 147.01]], phases: [[-1, t('반짝이는 별')], [22.46, t('흔들리는 공기')], [58.68, t('별과 행성, 지평선')], [92.86, t('공기 밖에서')]], captions: [
    { at: 0, text: t('반짝반짝 작은 별. 그런데 별은 왜 반짝일까요?') },
    { at: 6.61, text: t('반짝임은 별이 깜빡여서 생기는 것이 아닙니다. 별빛은 대체로 꾸준히 우주를 건너옵니다.') },
    { at: 15.59, text: t('반짝임을 만드는 것은 별과 우리 눈 사이에 있는 지구의 공기입니다.') },
    { at: 22.46, text: t('공기는 가만히 있지 않습니다. 따뜻한 공기와 찬 공기가 쉬지 않고 뒤섞입니다.') },
    { at: 30.54, text: t('빛은 그런 공기를 지날 때마다 조금씩 꺾입니다. 뜨거운 아스팔트 위 풍경이 아른거리는 것도 비슷한 일입니다.') },
    { at: 40.72, text: t('별빛은 땅에 닿기 전, 높이마다 흔들리는 공기층을 여러 번 지나며 이리저리 꺾입니다.') },
    { at: 49.82, text: t('그래서 눈에 들어오는 별빛이 밝아졌다 어두워졌다 합니다. 색이 잠깐씩 바뀌어 보이기도 합니다.') },
    { at: 58.68, text: t('별은 너무 멀어서 한 점으로 보입니다. 점 하나는 조금만 흔들려도 티가 납니다.') },
    { at: 66.85, text: t('행성은 별보다 덜 반짝입니다. 가까워서 아주 작은 원반으로 보이기 때문입니다. 원반 곳곳의 흔들림이 서로를 메워 줍니다.') },
    { at: 77.49, text: t('지평선 가까운 별은 더 반짝입니다. 빛이 더 두꺼운 공기를 비스듬히 지나오기 때문입니다.') },
    { at: 85.61, text: t('하늘 높이 부는 센 바람도 공기를 휘저어 별빛을 흔듭니다.') },
    { at: 92.86, text: t('공기 밖, 우주로 나가면 공기가 만드는 반짝임은 사라집니다.') },
    { at: 99.36, text: t('허블 우주망원경을 우주에 올린 까닭 가운데 하나도, 별빛을 흐리고 흔드는 공기를 피하기 위해서였습니다.') },
    { at: 107.95, text: t('땅 위의 큰 망원경은 하늘로 레이저를 쏘아, 90km쯤 높이의 나트륨 원자를 빛나게 해 가짜 별을 만듭니다.') },
    { at: 118.06, text: t('그 가짜 별이 흔들리는 모양을 1초에 1,000번쯤 재어, 거울 모양을 바꿔 흔들림을 바로잡습니다.') },
    { at: 126.17, text: t('오늘 밤 별이 반짝인다면, 그 반짝임은 별이 아니라 우리 머리 위의 공기가 만든 것입니다.') },
  ] }, name: t('별은 왜 반짝일까'), todo: t('반짝반짝 작은 별, 그 반짝임은 별이 아니라 우리 머리 위의 공기가 만듭니다. 그 까닭을 따라갑니다.') },
  // A history of Moon probes (the user, 2026-12-08: "두 개로 나눠서 만들어"; the captions checked
  // three times by GPT, assets/codex/moonProbes/check1-answer.md → check3-answer.md), drawn by
  // render/moonProbesStage.js.
  { id: 'moonProbes', learn: true, body: 'earth', lapS: 148.81, rail: { voice: ['ko', 'en', 'ja', 'zh'], moonProbes: true, stage: [[-2, 158.81]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [148.71], still: [[-60, 158.81]], phases: [[-1, t('처음 닿은 달')], [29.08, t('무사히 내리다')], [54.35, t('사람이 걷다')], [81.18, t('다시 달로')], [122.52, t('달의 남극')]], captions: [
    { at: 0, text: t('1959년 1월, 소련의 루나 1호가 처음으로 달 곁을 지나갔습니다. 달에 부딪히려다 빗나간 것이었습니다.') },
    { at: 10.8, text: t('같은 해 9월, 루나 2호가 달에 그대로 부딪혔습니다. 사람이 만든 물건이 다른 천체에 처음 닿은 순간입니다.') },
    { at: 20.89, text: t('한 달 뒤 루나 3호는 달 뒤로 돌아가, 지구에서는 볼 수 없는 뒷면을 처음 찍었습니다.') },
    { at: 29.08, text: t('1966년 루나 9호가 처음으로 달에 무사히 내려, 달 표면에서 찍은 첫 사진을 보내왔습니다.') },
    { at: 37.7, text: t('달 땅이 먼지에 푹 빠질 만큼 무르지 않을까 걱정했지만, 착륙선을 받칠 만큼은 단단했습니다.') },
    { at: 47.17, text: t('미국의 서베이어호들도 달에 내려, 아폴로가 내릴 땅을 미리 살폈습니다.') },
    { at: 54.35, text: t('1969년, 아폴로 11호의 암스트롱과 올드린이 처음으로 달에 발을 디뎠습니다.') },
    { at: 63.26, text: t('1972년 아폴로 17호까지, 열두 명이 달 위를 걸었습니다.') },
    { at: 71.06, text: t('1970년 소련의 루노호트 1호는 다른 천체 위를 달린 첫 로버였습니다. 지구에서 사람이 조종했습니다.') },
    { at: 81.18, text: t('그 뒤로 달 탐사는 한동안 뜸했습니다. 1990년대부터 일본과 미국의 탐사선이 다시 달로 향했습니다.') },
    { at: 92.13, text: t('2009년 미국의 달 정찰 궤도선은, 아폴로 착륙선이 남긴 아랫부분과 우주인의 발자국 길까지 찍었습니다.') },
    { at: 103.11, text: t('2019년 중국의 창어 4호가 처음으로 달 뒷면에 내렸습니다. 지구와 바로 통신이 안 돼, 중계 위성을 먼저 띄웠습니다.') },
    { at: 114.35, text: t('2022년 한국의 다누리가 달 궤도에 들어갔습니다. 한국의 첫 달 궤도선입니다.') },
    { at: 122.52, text: t('2023년 인도의 찬드라얀 3호는, 그때까지 가장 남쪽인 남위 69도쯤의 땅에 내렸습니다.') },
    { at: 131.92, text: t('남극 가까이 늘 그늘진 구덩이에는 얼음이 있을 수 있어, 앞으로 기지를 세울 후보로 꼽힙니다.') },
    { at: 140.37, text: t('부딪히는 것부터 시작한 달 탐사는, 이제 다시 사람을 달에 내리려 하고 있습니다.') },
  ] }, name: t('달 탐사선의 역사'), todo: t('달에 처음 닿은 탐사선은 달에 부딪혔습니다. 그 뒤 무사히 내리고, 사람이 걷고, 다시 달로 가기까지를 따라갑니다.') },
  // A history of Mars probes (the user, 2026-12-08: "두 개로 나눠서 만들어"; the captions checked
  // three times by GPT, assets/codex/marsProbes/check1-answer.md → check3-answer.md), drawn by
  // render/marsProbesStage.js.
  { id: 'marsProbes', learn: true, body: 'earth', lapS: 145.37, rail: { voice: ['ko', 'en', 'ja', 'zh'], marsProbes: true, stage: [[-2, 155.37]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [145.27], still: [[-60, 155.37]], phases: [[-1, t('험한 길')], [27.49, t('처음 닿다')], [56.38, t('첫 로버들')], [91.25, t('하늘 크레인과 헬리콥터')], [126.43, t('지금의 화성')]], captions: [
    { at: 0, text: t('화성 가는 길은 험합니다. 1960년부터 1996년까지, 화성 도전은 절반 넘게 실패했습니다.') },
    { at: 10.71, text: t('1965년 미국의 마리너 4호가 화성 곁을 지나며, 처음으로 화성을 가까이서 찍었습니다.') },
    { at: 19.46, text: t('운하와 숲을 꿈꾸던 사람들 앞에, 사진 속 화성은 구덩이 많은 메마른 땅이었습니다.') },
    { at: 27.49, text: t('1971년 마리너 9호는 처음으로 화성을 도는 궤도선이 되어, 거대한 화산과 협곡을 찾아냈습니다.') },
    { at: 36.8, text: t('같은 해 소련의 마스 3호가 처음으로 화성에 내려 신호를 보냈지만, 약 20초 만에 끊겼습니다.') },
    { at: 46.21, text: t('1976년 미국의 바이킹 1호가 화성에 내려, 6년 넘게 일하며 붉은 땅과 하늘을 찍어 보냈습니다.') },
    { at: 56.38, text: t('1997년 패스파인더가 에어백에 싸여 통통 튀며 내렸고, 작은 로버 소저너를 내보냈습니다.') },
    { at: 66.92, text: t('전자레인지만 한 소저너는, 화성을 달린 첫 로버였습니다.') },
    { at: 74.03, text: t('2004년 쌍둥이 로버 스피릿과 오퍼튜니티가 내렸습니다. 목표는 90일이었습니다.') },
    { at: 82.83, text: t('오퍼튜니티는 15년 가까이 45km 넘게 달리며, 옛날 물이 있었던 흔적을 찾았습니다.') },
    { at: 91.25, text: t('2012년 큐리오시티는 공중에서 밧줄로 내려 주는 하늘 크레인으로 내렸습니다. 자동차만 한 로버입니다.') },
    { at: 101.15, text: t('큐리오시티는 지금도 샤프 산을 오르며, 오래전 물이 있던 곳의 흔적을 살피고 있습니다.') },
    { at: 108.85, text: t('2021년 퍼서비어런스가 내렸습니다. 언젠가 지구로 가져오려고, 흙과 돌을 통에 담아 모으고 있습니다.') },
    { at: 118.65, text: t('함께 간 작은 헬리콥터 인저뉴어티는, 다른 행성에서 처음으로 동력 비행을 했습니다.') },
    { at: 126.43, text: t('같은 해 중국의 주룽도 화성에 내려, 화성에서 로버를 굴린 두 번째 나라가 되었습니다.') },
    { at: 135.28, text: t('지금도 화성에서는 로버와 궤도선들이 일하고 있습니다. 하지만 사람은 아직 아무도 가지 못했습니다.') },
  ] }, name: t('화성 탐사선의 역사'), todo: t('절반 넘게 실패한 험한 길에서, 90일 계획으로 15년 가까이 달린 로버까지. 사람은 아직 가지 못한 화성을 따라갑니다.') },
  // Are the colours in space photos real? (the user, 2026-12-08: "1번 색은 진짜일까 만들어"; the captions
  // checked twice by GPT, assets/codex/spaceColor/check1-answer.md → check2-answer.md), drawn by
  // render/spaceColorStage.js.
  { id: 'spaceColor', learn: true, body: 'earth', lapS: 147.64, rail: { voice: ['ko', 'en', 'ja', 'zh'], spaceColor: true, stage: [[-2, 157.64]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [147.54], still: [[-60, 157.64]], phases: [[-1, t('화려한 사진')], [18.07, t('보이지 않는 빛')], [54.2, t('고양이 머리 성운')], [99.21, t('허블과 웹')], [126.46, t('맨눈으로 보면')]], captions: [
    { at: 0, text: t('제임스 웹 우주망원경이 찍은 우주 사진은 눈부시게 화려합니다. 그런데 우리 눈으로 보아도 저런 색일까요?') },
    { at: 11.57, text: t('웹은 사람 눈에 보이지 않는 적외선으로 우주를 봅니다.') },
    { at: 18.07, text: t('적외선은 무지개의 빨강 바깥에 있는 빛입니다. 이마에 대는 체온계도 적외선으로 열을 잽니다.') },
    { at: 27.5, text: t('눈에 보이지 않는 빛을 찍었으니, 원래는 눈에 보이는 색이 없습니다. 그래서 과학자들이 색을 입힙니다.') },
    { at: 35.87, text: t('대개 빨강에서 더 먼 적외선은 빨갛게, 덜 먼 적외선은 파랗게 칠합니다. 무지개의 순서를 따른 것입니다.') },
    { at: 45.11, text: t('그러니 웹 사진의 색은 꾸며 낸 장식이 아니라, 눈에 안 보이는 빛을 읽기 쉽게 옮긴 것입니다.') },
    { at: 54.2, text: t('2026년 10월, 허블과 웹이 용골자리 성운의 같은 곳을 찍었습니다. 고양이 머리라고 불리는 먼지 기둥입니다.') },
    { at: 64.33, text: t('지구에서 약 7,500광년, 등을 돌리고 앉아 고개를 옆으로 돌린 고양이처럼 보이는 기둥입니다.') },
    { at: 73.06, text: t('이 기둥의 길이는 대략 7광년입니다. 빛도 한쪽 끝에서 다른 끝까지 가는 데 약 7년 걸립니다.') },
    { at: 81.78, text: t('기둥을 품은 용골자리 성운은 약 300광년, 우리 은하는 약 10만 광년에 이릅니다.') },
    { at: 90.1, text: t('우리 은하를 지구만큼 줄이면, 이 기둥은 약 900m, 축구장 아홉 개쯤 되는 길이입니다.') },
    { at: 99.21, text: t('사람 눈에 가까운 빛을 보는 허블 사진에서, 이 기둥은 짙은 갈색 먼지 덩어리로 보입니다.') },
    { at: 107.66, text: t('허블 사진의 색도, 산소와 수소와 황이 내는 빛을 골라 색으로 나타낸 것입니다.') },
    { at: 116.17, text: t('적외선은 먼지를 더 잘 지나옵니다. 그래서 웹 사진에서는 기둥 속 모양과, 가려졌던 별들이 더 많이 보입니다.') },
    { at: 126.46, text: t('같은 곳을 맨눈으로 보면, 성운은 희미한 얼룩일 뿐 사진 같은 색과 무늬는 보이지 않습니다.') },
    { at: 135.46, text: t('웹 사진의 색은 눈에 안 보이는 빛을 옮긴 것입니다. 그 덕에 우리는 눈으로 못 보는 우주를 봅니다.') },
  ] }, name: t('우주 사진의 색은 진짜일까'), todo: t('제임스 웹의 화려한 사진, 눈으로 보아도 저런 색일까요? 고양이 머리 성운을 허블과 웹의 눈으로 견주며 따라갑니다.') },
  // How many galaxies are there? (the user, 2026-12-08: "은하 몇 개일까도 만들어"; the captions checked
  // three times by GPT, assets/codex/galaxyCount), drawn by render/galaxyCountStage.js.
  { id: 'galaxyCount', learn: true, body: 'earth', lapS: 150.1, rail: { voice: ['ko', 'en', 'ja', 'zh'], galaxyCount: true, stage: [[-2, 160.1]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [150], still: [[-60, 160.1]], phases: [[-1, t('우리 은하가 전부?')], [19.37, t('소용돌이 구름')], [47.54, t('허블의 별')], [81.44, t('늘어나는 숫자')], [128.75, t('수천억 개')]], captions: [
    { at: 0, text: t('밤하늘의 뿌연 띠, 은하수. 100년 전에는 우리 은하가 우주의 전부라고 여기는 천문학자가 많았습니다.') },
    { at: 10.08, text: t('그때 천문학자들은 우주에 은하가 우리 은하 하나뿐인지, 다른 은하도 있는지 다투고 있었습니다.') },
    { at: 19.37, text: t('하늘에는 소용돌이 모양의 흐릿한 구름들이 보였습니다. 안드로메다도 그중 하나였습니다.') },
    { at: 27.77, text: t('이 구름은 우리 은하 안에 있을까, 아니면 훨씬 먼 바깥의 다른 은하일까?') },
    { at: 37.15, text: t('1920년, 두 천문학자 섀플리와 커티스가 이 문제를 두고 공개 토론을 벌였습니다. 결론은 나지 않았습니다.') },
    { at: 47.54, text: t('1923년, 에드윈 허블이 안드로메다 안에서 밝기가 규칙적으로 바뀌는 별을 찾았습니다.') },
    { at: 56.64, text: t('이런 별은 밝기가 바뀌는 주기로 진짜 밝기를 알 수 있어, 거리를 잴 수 있습니다.') },
    { at: 65.15, text: t('재어 보니 안드로메다는 우리 은하보다 훨씬 멀었습니다. 바깥에 있는 또 하나의 은하였습니다.') },
    { at: 74.47, text: t('우주는 우리 은하 하나보다 훨씬 넓었습니다. 은하는 셀 수 없이 많았습니다.') },
    { at: 81.44, text: t('1934년에는 망원경이 닿는 우주에 은하가 1억 개쯤 있다는 어림이 나왔습니다.') },
    { at: 89.99, text: t('망원경이 좋아질수록 숫자는 늘었습니다. 1980년 무렵에는 1,000억 개쯤이라는 말도 나왔습니다.') },
    { at: 99.22, text: t('1995년, 허블 우주망원경이 텅 빈 듯한 하늘 한 점을 열흘 동안 찍자, 은하 약 3,000개가 나왔습니다.') },
    { at: 110.47, text: t('2016년에는 너무 흐려 안 보이는 작은 은하까지 셈해, 2조 개라는 어림이 나왔습니다.') },
    { at: 119.25, text: t('2022년부터는 제임스 웹 우주망원경이 더 멀고 더 흐린 은하들을 새로 찾아내고 있습니다.') },
    { at: 128.75, text: t('은하 수는 얼마나 흐린 은하까지 세는지, 좁은 하늘을 온 우주로 어떻게 넓혀 셈하는지에 따라 달라집니다.') },
    { at: 138.19, text: t('100년 전에는 은하가 하나뿐인지를 다퉜는데, 지금은 보이는 우주에 은하가 적어도 수천억 개라고 봅니다.') },
  ] }, name: t('우주에 은하는 몇 개일까'), todo: t('100년 전에는 우리 은하가 우주의 전부라고 여기는 천문학자가 많았습니다. 은하를 세어 온 길을 따라갑니다.') },
  // Where did the Sun's sibling stars go? (the user, 2026-12-08: "상식으로 만들어봐"; the captions checked
  // three times by GPT, assets/codex/sunSiblings), drawn by render/sunSiblingsStage.js.
  { id: 'sunSiblings', learn: true, body: 'earth', lapS: 143.36, rail: { voice: ['ko', 'en', 'ja', 'zh'], sunSiblings: true, stage: [[-2, 153.36]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [143.26], still: [[-60, 153.36]], phases: [[-1, t('함께 태어난 별들')], [30.58, t('흩어진 형제')], [66.58, t('형제를 알아보는 단서')], [92.86, t('형제 후보들')], [122.83, t('아직 찾는 중')]], captions: [
    { at: 0, text: t('태양은 혼자 태어났을까요? 46억 년 전, 다른 별들과 함께 태어났을 것입니다.') },
    { at: 8.27, text: t('별은 가스 구름 속에서 무리 지어 태어납니다. 오리온 성운에서는 지금도 별이 태어납니다.') },
    { at: 16.5, text: t('플레이아데스처럼, 함께 태어난 별들이 아직 모여 있는 별무리도 볼 수 있습니다.') },
    { at: 24.08, text: t('태양도 이런 무리 속에서, 많은 형제 별과 함께 태어났을 것입니다.') },
    { at: 30.58, text: t('운석에는 태양계가 갓 태어날 무렵, 금방 사라지는 원소가 있었던 흔적이 남아 있습니다.') },
    { at: 38.52, text: t('그 원소가 가까운 무거운 별에서 왔다는 해석도 있습니다. 그렇다면 태양 둘레는 다른 별들로 붐볐을 것입니다.') },
    { at: 48.33, text: t('하지만 별무리는 시간이 지나며 풀어집니다. 46억 년 동안 태양은 은하를 약 20바퀴 돌았습니다.') },
    { at: 57.37, text: t('형제들은 은하 곳곳으로 흩어졌습니다. 수천억 개 별 사이에서 어떻게 찾을까요?') },
    { at: 66.58, text: t('첫째 단서는 성분입니다. 같은 구름에서 태어난 별은 원소 비율이 비슷할 수 있습니다.') },
    { at: 75.01, text: t('나이와 움직임도 맞아야 합니다. 태양과 나이가 비슷하고, 지나온 길도 가까워야 합니다.') },
    { at: 83.26, text: t('나이와 성분이 비슷한 M67 별무리는 고향 후보였지만, 2012년 연구는 가능성이 낮다고 봤습니다.') },
    { at: 92.86, text: t('2014년, 헤라클레스자리의 별 HD 162826이 형제 후보로 발표됐습니다. 쌍안경으로 보이는 별입니다.') },
    { at: 103.24, text: t('하지만 2016년 연구는 이 별의 움직임으로 보아, 형제일 가능성이 아주 낮다고 봤습니다.') },
    { at: 111.74, text: t('2018년에 나온 공작자리의 후보 HD 186302도, 2020년 연구에서 궤도가 형제의 조건에 맞지 않았습니다.') },
    { at: 122.83, text: t('아직 확정된 형제는 없습니다. 가이아 위성이 2025년까지 잰 별 수십억 개의 자료로 계속 찾고 있습니다.') },
    { at: 132.92, text: t('무거운 형제 별은 먼저 죽었겠지만, 작은 형제 별들은 지금도 어딘가에서 빛나고 있을지 모릅니다.') },
  ] }, name: t('태양의 형제 별들은 어디로 갔을까'), todo: t('태양은 46억 년 전 다른 별들과 함께 태어났을 것입니다. 흩어진 형제 별을 찾아온 길을 따라갑니다.') },
  // Why do Webb and Roman have fuel for twice their goal? (the user, 2026-12-10: "상식에 먼저 넣자"; the captions
  // checked twice by GPT, assets/codex/scopeFuel), drawn by render/scopeFuelStage.js.
  { id: 'scopeFuel', learn: true, body: 'earth', lapS: 137.51, rail: { voice: ['ko'], scopeFuel: true, stage: [[-2, 147.51]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [137.41], still: [[-60, 147.51]], phases: [[-1, t('망원경의 연료')], [31.77, t('왜 더 싣지 않을까')], [65.91, t('웹의 발사')], [90.92, t('로먼의 발사')], [118.92, t('연료 말고도')]], captions: [
    { at: 0, text: t('제임스 웹과 로먼 우주망원경은 지구에서 약 150만 km 떨어진 L2 부근에서 우주를 봅니다.') },
    { at: 7.95, text: t('해와 지구의 중력 덕분에 머물기 좋은 곳이지만, 가만히 두면 조금씩 벗어납니다.') },
    { at: 14.47, text: t('그래서 웹은 약 3주마다, 로먼은 약 4주마다 엔진을 잠깐 켜 궤도를 바로잡습니다. 연료가 떨어지면 자리를 지킬 수 없습니다.') },
    { at: 24.14, text: t('햇빛도 망원경을 조금씩 밀어 돌리려 합니다. 이렇게 쌓인 힘을 엔진으로 덜어 내는 데에도 연료가 듭니다.') },
    { at: 31.77, text: t('그럼 연료를 넉넉히 실으면 되지 않을까요? 웹은 5년 임무, 10년 목표로 설계됐고, 연료도 10년을 기준으로 실었습니다.') },
    { at: 41.26, text: t('더 싣기 어려운 까닭은 무게입니다. 로켓이 그 먼 곳까지 실어 나를 수 있는 무게는 정해져 있습니다.') },
    { at: 49.38, text: t('연료를 늘리면 거울이나 장비처럼 다른 것을 덜어야 합니다. 웹은 연료까지 합쳐 발사 때 약 6.2톤이었습니다.') },
    { at: 58.77, text: t('장비의 수명도 있습니다. 연료가 남아도 장비가 고장 나면 관측을 멈출 수 있습니다.') },
    { at: 65.91, text: t('2021년 12월 25일, 웹이 아리안 5 로켓으로 발사됐습니다. 로켓은 웹을 계획한 길에 매우 정확하게 올려놓았습니다.') },
    { at: 75.48, text: t('덕분에 가는 길에 방향을 바로잡는 데 예상보다 연료를 훨씬 적게 썼습니다.') },
    { at: 81.98, text: t('발사 뒤 계산해 보니, 남은 연료로 20년 넘게 관측할 수 있을 것으로 추산됐습니다. 목표였던 10년의 두 배가 넘습니다.') },
    { at: 90.92, text: t('2026년 8월 30일, 로먼이 팰컨 헤비 로켓으로 발사됐습니다. 로먼도 10년 임무를 기준으로 연료를 계획했습니다.') },
    { at: 100.2, text: t('연료는 무게를 넉넉히 9.8톤으로 잡고 계획했지만, 실제 로먼은 약 8.1톤이었습니다. 덕분에 연료 탱크를 10년치보다 더 채울 수 있었습니다.') },
    { at: 111.05, text: t('가는 길의 첫 방향 수정에는 연료 200kg을 예상했지만, 실제로는 약 18kg만 썼습니다.') },
    { at: 118.92, text: t('NASA는 로먼이 연료로는 22년 넘게 관측할 수 있다고 밝혔습니다. 실제 기간은 장비 상태에 따라 짧아질 수 있습니다.') },
    { at: 127.74, text: t('로먼은 나중에 로봇이 연료를 넣을 수 있게 설계됐습니다. 하지만 150만 km 밖까지 연료를 넣으러 갈 로봇이나 계획은 아직 없습니다.') },
  ] }, name: t('웹과 로먼은 어떻게 연료를 두 배로 남겼을까'), todo: t('제임스 웹과 로먼은 10년을 목표로 연료를 싣고 떠났습니다. 그런데 둘 다 20년 넘게 쓸 연료가 남았습니다.') },
  // Does time really slow down beside a black hole? (the user, 2026-12-10: "그럼 그 포인트를 주제로 써보는건?", "만들어";
  // the captions checked twice by GPT, assets/codex/blackholeTime), drawn by render/blackholeTimeStage.js.
  { id: 'blackholeTime', learn: true, body: 'earth', lapS: 145.4, rail: { blackholeTime: true, stage: [[-2, 155.4]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [145.3], still: [[-60, 155.4]], phases: [[-1, t('영화 속 설정')], [18, t('중력이 늦추는 시간')], [45, t('블랙홀')], [72, t('부서지지 않으려면')], [90, t('빨리 도는 블랙홀')], [117, t('실제라면')]], captions: [
    { at: 0, text: t('영화 인터스텔라에는 블랙홀 곁의 행성에서 1시간이 지구의 7년이 된다는 설정이 나옵니다.') },
    { at: 9, text: t('시간이 약 6만 배 느리게 가는 셈입니다. 이런 일이 정말 일어날 수 있을까요?') },
    { at: 18, text: t('중력이 강하게 작용하는 곳일수록 시간은 느리게 갑니다. 아인슈타인의 일반 상대성 이론이 말하는 것입니다.') },
    { at: 27, text: t('지구에서도 일어납니다. GPS 위성의 시계는 땅 위의 시계보다 하루에 약 100만분의 38초 빨리 갑니다.') },
    { at: 36, text: t('이 차이를 고치지 않으면 GPS의 위치 계산이 하루에 10km 넘게 어긋날 수 있습니다.') },
    { at: 45, text: t('블랙홀은 빛조차 빠져나오지 못하는 곳입니다. 그 경계를 사건의 지평선이라고 합니다.') },
    { at: 54, text: t('2019년, 사람이 처음으로 블랙홀의 그림자를 찍었습니다. 5,500만 광년 떨어진 은하 M87 한가운데의 블랙홀입니다.') },
    { at: 63, text: t('영화 속 블랙홀 가르강튀아는 해보다 약 1억 배 무거운 것으로 설정됐습니다.') },
    { at: 72, text: t('블랙홀 곁의 위험은 가까운 쪽과 먼 쪽을 다르게 당겨 찢는 힘입니다. 작은 블랙홀 가까이에서는 사람도 찢길 수 있습니다.') },
    { at: 81, text: t('거꾸로 아주 큰 블랙홀은 이 힘이 약합니다. 영화 속 행성은 길게 늘어나지만 찢어지지 않고 버티는 것으로 계산됐습니다.') },
    { at: 90, text: t('하지만 돌지 않는 블랙홀이라면, 행성이 안정되게 돌 수 있는 가장 가까운 곳에서도 시간은 약 1.4배만 느려집니다.') },
    { at: 99, text: t('그래서 영화의 과학 자문을 맡은 물리학자 킵 손은 가르강튀아를 거의 최대 속도로 도는 블랙홀로 정했습니다.') },
    { at: 108, text: t('아주 빨리 도는 블랙홀 곁에서는 지평선에 매우 가까운 궤도를 돌 수 있어, 시간이 수만 배 느려질 수 있습니다.') },
    { at: 117, text: t('하지만 가스를 빨아들이는 블랙홀은 최대 속도에 조금 못 미치게 돈다는 계산이 있습니다. 그 정도면 가장 가까운 궤도에서도 시간은 약 11배 느려집니다.') },
    { at: 126, text: t('그곳은 살기도 어렵습니다. 바깥에서 들어오는 빛이 크게 세지고 푸른 쪽으로 바뀌어, 위험한 방사선이 될 수 있다는 지적이 있습니다.') },
    { at: 135, text: t('블랙홀 곁에서 시간이 느려지는 것은 진짜입니다. 6만 배는 극단적인 설정이지만, 11배라도 그곳의 1년 동안 지구에서는 11년이 흐릅니다.') },
  ] }, name: t('블랙홀 옆에서는 정말 시간이 느리게 갈까'), todo: t('영화 인터스텔라에서는 블랙홀 곁의 1시간이 지구의 7년입니다. 그런 일이 정말 일어날 수 있는지 따라갑니다.') },
  // Why have we found only about 6,000 planets round other stars? (the user, 2026-12-13: "외계 행성 6000여 개 이야기.. 상식으로
  // 만들어보자", "항성은 몇 억개, 행성은 몇 천개. 적게 찾았다는게 포인트야"; the captions checked by GPT, assets/codex/exoCount),
  // drawn by render/exoCountStage.js.
  { id: 'exoCount', learn: true, body: 'earth', lapS: 223.94, rail: { voice: ['ko', 'en', 'ja', 'zh'], exoCount: true, stage: [[-2, 233.94]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [223.84], still: [[-60, 233.94]], phases: [[-1, t('별은 18억, 행성은 6,000')], [27.57, t('보이지 않는 행성')], [113.09, t('그래서 별을 본다')], [201.38, t('지금도 찾는 중')]], captions: [
    { at: 0, text: t('가이아 위성의 자료에는 우리 은하의 별 약 18억 개가 담겨 있습니다.') },
    { at: 9, text: t('1990년까지 0개였던 외계 행성은, 지금도 6,000개 남짓입니다. 별 28만 개에 하나꼴입니다.') },
    { at: 18.57, text: t('별마다 행성이 평균 하나 넘게 있을 것으로 봅니다. 그런데 왜 이렇게 조금밖에 못 찾았을까요?') },
    { at: 27.57, text: t('첫째, 행성은 스스로 빛을 내지 못하고 별빛을 조금 되비출 뿐입니다. 멀리서 보면, 태양은 지구보다 눈에 보이는 빛을 약 100억 배 더 많이 냅니다.') },
    { at: 39.17, text: t('둘째, 너무 붙어 있습니다. 멀리서 보면 행성은 별 바로 곁의 작은 점입니다. 등대 불빛 옆의 반딧불이를 찍는 것과 같습니다.') },
    { at: 49.39, text: t('인류가 만든 가장 강력한 망원경 중 하나인 허블 우주망원경으로 찍은 명왕성의 가장 자세한 모습도, 고작 이 정도입니다. 외계 행성은 그보다 수천 배 넘게 멀리 있습니다.') },
    { at: 62.78, text: t('명왕성 너머에 제9 행성이 있을지도 모른다는 가설이 있습니다. 있다면 우리 태양계 안에 있을 텐데, 아직 찾지 못했습니다.') },
    { at: 72.32, text: t('어릴 적 과학 잡지에서 본 외계 행성 그림도, 뉴스에 나오는 바로 옆에서 찍은 듯한 모습도, 대부분 사람이 그린 상상화입니다.') },
    { at: 81.32, text: t('그래서 사진으로 찍어서 찾은 행성은 100개가 안 됩니다. 2004년에 처음으로 외계 행성이 사진에 찍혔습니다.') },
    { at: 90.32, text: t('이 사진들 가운데 가장 가까운 것은 12광년, 가장 먼 것은 490광년쯤 떨어져 있습니다. 어느 것이나 별 곁의 작은 점으로 찍혔습니다.') },
    { at: 100.97, text: t('별빛을 가리고, 별에서 멀리 떨어진, 갓 태어나 아직 뜨거운 큰 행성을 노립니다. 2022년 웹 우주망원경도 이렇게 외계 행성을 찍었습니다.') },
    { at: 113.09, text: t('그래서 행성 대신 별을 봅니다. 행성이 끌어당기면 별이 조금 흔들립니다. 1995년, 태양 같은 별의 첫 행성도 이렇게 찾았습니다.') },
    { at: 125.45, text: t('목성 때문에 태양은 초속 약 12m로 흔들리지만, 지구 때문에 흔들리는 속도는 초속 약 9cm에 그칩니다.') },
    { at: 134.45, text: t('그래서 흔들림으로는 크고 별에 바짝 붙은 행성이 먼저 찾아집니다. 이렇게 찾은 행성이 1,200개쯤입니다.') },
    { at: 143.45, text: t('가장 많이 쓴 방법은 별빛입니다. 행성이 별 앞을 지나가면 별빛이 조금 어두워집니다.') },
    { at: 152.45, text: t('멀리서 보면, 지구가 태양 앞을 지날 때 햇빛은 약 1만 2천분의 1 줄어듭니다.') },
    { at: 161.45, text: t('게다가 행성이 별 앞을 지나가는 것이 보이려면, 우리와 일직선에 놓여야 합니다. 지구 같은 궤도라면 그럴 확률은 약 200분의 1입니다.') },
    { at: 172.49, text: t('지구 같은 행성은 1년에 한 번만 별 앞을 지나갑니다. 여러 번 지나가는 것을 보려면 몇 년을 지켜봐야 합니다.') },
    { at: 181.92, text: t('2009년에 올라간 케플러 우주망원경은 별 15만여 개를 4년 동안 지켜봤습니다. 케플러로 확인한 행성은 약 2,600개입니다.') },
    { at: 192.38, text: t('확인된 행성 가운데 4,800개쯤, 넷 중 셋이 이렇게 별빛이 어두워지는 것을 보고 찾았습니다.') },
    { at: 201.38, text: t('2026년에도 행성 388개가 새로 확인됐습니다. 약 40광년 떨어진 트라피스트-1에는 지구와 크기가 비슷한 행성이 일곱 개 있습니다.') },
    { at: 213.54, text: t('별은 18억 개를 기록했지만, 행성은 6,000개 남짓입니다. 행성이 적은 것이 아니라, 찾기가 어려운 것입니다.') },
  ] }, name: t('외계 행성은 왜 6,000개밖에 못 찾았을까'), todo: t('별은 18억 개를 기록했지만, 확인한 외계 행성은 6,000개 남짓입니다. 행성이 왜 그렇게 찾기 어려운지 따라갑니다.') },
  // How would Miller's planet look from the ship, and the sky from the planet? (the user, 2026-12-12: "밀러 행성에서 어떻게
  // 보이는지만 궁금한거임"; the physics ray-traced in build/physics/miller-sky.py, the captions checked by GPT and Gemini,
  // assets/codex/holeSight), drawn by render/holeSightStage.js.
  { id: 'holeSight', learn: true, body: 'earth', lapS: 205.95, rail: { voice: ['ko', 'en', 'ja', 'zh'], holeSight: true, stage: [[-2, 215.95]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [205.78], still: [[-60, 215.95]], phases: [[-1, t('영화 속 밀러 행성')], [30.28, t('우주선에서 보면')], [117.95, t('행성에서 보면')], [190.59, t('두 풍경')]], captions: [
    { at: 0, text: t('블랙홀 바로 곁의 행성에 내린 사람을, 멀리 우주선에서 들여다보면 어떻게 보일까요?') },
    { at: 9, text: t('영화 인터스텔라의 밀러 행성이 그런 곳입니다. 두 사람이 행성에 내려갔다 오는 동안, 우주선에 남은 사람은 23년을 기다렸습니다.') },
    { at: 18.19, text: t('그 행성의 1시간은 지구의 7년, 시간이 약 6만 배 느리게 갑니다. 블랙홀 곁에서는 실제로 시간이 느려집니다. 6만 배는 아주 극단적인 값이지만요.') },
    { at: 30.28, text: t('블랙홀 속이라면 답은 간단합니다. 빛조차 빠져나오지 못하니 아예 보이지 않습니다. 하지만 밀러 행성은 블랙홀 바깥이라, 빛이 빠져나올 수 있습니다.') },
    { at: 41.56, text: t('그런데 영화 속 블랙홀은 거의 한계까지 빠르게 돌고, 밀러 행성은 그 곁을 빛의 절반쯤 되는 빠르기로 돕니다. 그래서 빛이 아주 이상한 모습으로 빠져나옵니다.') },
    { at: 53.44, text: t('우주선에서 보면, 밀러 행성은 둥근 행성이 아니라 블랙홀 그림자 가장자리의 가느다란 빛줄기로 보입니다. 행성의 빛이 블랙홀 둘레를 여러 바퀴 감고 나서야 빠져나오기 때문입니다.') },
    { at: 67.2, text: t('놀랍게도 그 빛은 대부분 거의 제 색입니다. 빠르게 도는 행성이 빛을 앞으로 던져 주어, 중력에 빼앗긴 만큼을 되찾기 때문입니다. 방향에 따라 조금 더 붉거나 푸르게 보일 뿐입니다.') },
    { at: 81.85, text: t('대신 아주 느리고 어둡습니다. 행성의 1초가 우주선에는 17시간에 걸쳐 나뉘어 도착합니다. 빛이 그만큼 묽어지니, 평균하면 수만 배 어둡습니다.') },
    { at: 94.61, text: t('두 사람이 손을 한 번 드는 모습도 17시간에 걸쳐 흘러나오고, 행성에서의 3시간 남짓이 23년에 걸쳐 조금씩 새어 나옵니다.') },
    { at: 104.06, text: t('착륙선도 마찬가지입니다. 내려갈수록 움직임이 점점 느려지다가, 행성에 닿으면 그 빛줄기 속으로 녹아듭니다. 23년 뒤 다시 떠오르면, 빛줄기에서 빠져나와 점점 원래의 속도를 되찾습니다.') },
    { at: 117.95, text: t('그럼 거꾸로, 행성에서 바깥을 보면 어떨까요? 하늘의 거의 절반은 시커먼 블랙홀 그림자입니다. 나머지 하늘은 뜻밖에 평범해 보이지만, 아주 작은 한 점에 바깥 하늘의 모습이 몰려 보입니다.') },
    { at: 131.57, text: t('그 한 점 속에서는 바깥 세상이 엄청나게 빨리 감기한 것처럼 흐릅니다. 행성의 1분 동안, 그 점 너머로는 몇 달이 흘러갑니다.') },
    { at: 141.8, text: t('빛도 달라집니다. 빛은 물결이고, 물결의 마루와 마루 사이의 길이를 파장이라고 합니다. 파장이 짧을수록 빛은 세지고, 눈에 보이는 빛보다 짧으면 자외선, 더 짧으면 엑스선입니다.') },
    { at: 155.15, text: t('그 한 점에서는 빛의 파장이 수만 배 넘게 짧아집니다. 노래를 아주 빨리 틀면 초음파가 되듯, 평범한 별빛이 엑스선까지 짧아져 쏟아집니다.') },
    { at: 167.43, text: t('우주를 가득 채운 아주 희미한 빛, 우주 배경 복사도 그 점으로 몰려 강해집니다. 2016년 체코 연구진이 논문으로 실제 계산해 보니, 이 빛만으로 행성 표면이 900도 가까이 달궈집니다.') },
    { at: 181.59, text: t('행성의 바다는 끓어 없어지고, 사람도 버틸 수 없습니다. 영화는 이 부분을 그리지 않았습니다.') },
    { at: 190.59, text: t('이제 답할 수 있습니다. 우주선에서 본 밀러 행성은 23년에 걸쳐 새어 나오는 희미한 빛줄기이고, 행성에서 본 하늘은 한 점으로 쏟아지는 빨리 감기와 방사선입니다.') },
  ] }, name: t('인터스텔라의 밀러 행성에 내린 사람들은 어떻게 보일까'), todo: t('영화 인터스텔라의 밀러 행성은 블랙홀 바로 곁에 있습니다. 멀리 우주선에서 보면, 그리고 그 행성에서 하늘을 보면 어떻게 보일까요?') },
  // Why is the universe growing faster and faster? (the user, 2026-12-13: "암흑 에너지에 대해서 우주상식
  // 만들어볼까", "1번 물음에 2번 반전으로 해", "가 제목으로 만들어"; the captions checked twice by GPT and
  // Gemini, assets/codex/darkEnergy), drawn by render/darkEnergyStage.js.
  { id: 'darkEnergy', learn: true, koOnly: true, body: 'earth', lapS: 163.08, rail: { voice: ['ko'], darkEnergy: true, stage: [[-2, 173.08]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [162.98], still: [[-60, 173.08]], phases: [[-1, t('느려질까, 빨라질까')], [28, t('별의 폭발로 재다')], [76, t('암흑 에너지')], [108.2, t('먼 미래의 밤하늘')]], captions: [
    { at: 0, text: t('우주는 커지고 있습니다. 그런데 은하들이 멀어지는 빠르기는 점점 느려지고 있을까요, 빨라지고 있을까요?') },
    { at: 9, text: t('위로 던진 공은 지구의 중력에 끌려 점점 느려집니다. 은하들도 서로를 중력으로 당기니, 우주가 커지는 것도 점점 느려질 거라고 과학자들은 예상했습니다.') },
    { at: 19, text: t('1990년대, 두 연구팀이 얼마나 느려지는지 재 보기로 했습니다. 그것을 알면 우주의 앞날을 알 수 있기 때문입니다.') },
    { at: 28, text: t('잣대는 별의 폭발, 초신성입니다. 어떤 종류의 초신성은 터질 때의 밝기를 알 수 있어서, 얼마나 어둡게 보이는지로 거리를 잴 수 있습니다.') },
    { at: 37.94, text: t('멀리 있는 초신성의 빛은 아주 오래전에 떠난 빛입니다. 그래서 먼 초신성까지의 거리와 멀어지는 빠르기를 함께 재면, 우주가 그동안 어떻게 커져 왔는지 알 수 있습니다.') },
    { at: 48.48, text: t('1998년, 결과가 나왔습니다. 먼 초신성들이 예상보다 더 어두웠습니다. 우주가 느려졌다면 있어야 할 자리보다, 더 멀리 있었던 것입니다.') },
    { at: 58, text: t('우주가 커지는 것은 느려지는 것이 아니라, 오히려 점점 빨라지고 있었습니다. 예상과 정반대였습니다.') },
    { at: 67, text: t('두 팀은 따로 재서 같은 답을 얻었고, 두 팀을 이끈 세 과학자가 2011년 노벨 물리학상을 받았습니다.') },
    { at: 76, text: t('무엇이 우주를 점점 빨리 커지게 할까요? 아직 아무도 모릅니다. 과학자들은 이 정체 모를 원인에 암흑 에너지라는 이름을 붙였습니다.') },
    { at: 85, text: t('계산해 보면 암흑 에너지는 우주 전체의 약 70%입니다. 별과 우리 몸 같은 보통 물질은 5%쯤이고, 나머지 약 25%는 보이지 않으면서 중력으로 끌어당기는 암흑 물질입니다.') },
    { at: 97.77, text: t('암흑 에너지가 앞으로도 똑같이 작용할지도 아직 모릅니다. 최근 관측에서는 조금씩 변하고 있을지도 모른다는 결과도 나와, 여러 망원경이 계속 재고 있습니다.') },
    { at: 108.2, text: t('지금처럼 계속 밀어낸다면, 우주의 앞날은 어떻게 될까요?') },
    { at: 117.2, text: t('먼 은하들은 점점 더 빨리 멀어져서, 언젠가는 그 은하들이 새로 내보내는 빛이 우리에게 영영 닿지 못하게 됩니다. 은하들은 점점 희미해지다가, 하나씩 밤하늘에서 사라집니다.') },
    { at: 128.8, text: t('우리 은하와 안드로메다 은하처럼 가까운 은하들은 중력으로 묶여 있어서 남습니다. 먼 미래에는 이들이 합쳐져, 커다란 은하 하나가 될 가능성이 큽니다.') },
    { at: 138.35, text: t('수천억 년 뒤 그 은하에 사는 천문학자가 밤하늘을 본다면, 다른 은하는 사실상 보이지 않습니다. 우주에 은하가 단 하나뿐인 것처럼 보일 것입니다.') },
    { at: 148.08, text: t('그 천문학자는 우주가 커지고 있다는 것도, 빅뱅이 있었다는 것도 알아내기 아주 어렵습니다. 우리는 그 흔적을 아직 볼 수 있는, 운 좋은 때에 살고 있습니다.') },
  ] }, name: t('우주는 왜 점점 빨리 커질까'), todo: t('중력에 끌려 느려질 줄 알았던 우주가 오히려 빨라지고 있었습니다. 그 까닭 암흑 에너지와, 은하가 사라진 먼 미래의 밤하늘을 따라갑니다.') },
  // We have already shouted into space: the Arecibo message against the dark forest of the novel
  // 「삼체」 (the user, 2026-12-14: "삼체가 다음달에 시즌2 발표한데... 여기에서 우주상식 만들어볼거 찾아보자",
  // "근데 전파가 너무 약해서 들을 수 있을까?", "응 대본 써"; the captions checked twice by GPT and Gemini,
  // assets/codex/darkForest), drawn by render/darkForestStage.js.
  { id: 'darkForest', learn: true, koOnly: true, body: 'earth', lapS: 161.65, rail: { voice: ['ko'], darkForest: true, stage: [[-2, 171.65]], latDeg: 0, atKm: 0, sunwardKm: 0, highKm: 2000, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -1, fades: [161.55], still: [[-60, 171.65]], phases: [[-1, t('암흑의 숲')], [19.79, t('1974년의 외침')], [69.95, t('누가 들을 수 있을까')], [118.03, t('그 뒤로')]], captions: [
    { at: 0, text: t('소설 「삼체」로 널리 알려진 암흑의 숲이라는 생각이 있습니다. 우주의 문명들은 서로를 경계하는 사냥꾼과 같아서, 위치를 들킨 문명은 공격받을 수 있다는 것입니다.') },
    { at: 10.79, text: t('그러니 살아남으려면 숨을 죽이고, 내가 어디 있는지 절대 알리지 말아야 합니다. 물론 소설 속 이야기이고, 정말 그런지는 아무도 모릅니다.') },
    { at: 19.79, text: t('그런데 인류는 이미 소리를 친 적이 있습니다. 1974년, 푸에르토리코의 아레시보 전파 망원경에서였습니다.') },
    { at: 28.79, text: t('지름 300미터가 넘는 접시로, 전파를 한 방향으로 좁게 모아 쏘았습니다. 그때까지 인류가 일부러 우주로 보낸 메시지 가운데 손꼽히게 강했습니다.') },
    { at: 38.65, text: t('메시지는 0과 1, 1,679개로 된 그림이었습니다. 1부터 10까지의 숫자, 생명을 이루는 원소, DNA, 사람의 모습, 태양계, 그리고 이 망원경까지 그려 넣었습니다.') },
    { at: 51.95, text: t('태양계 그림에서는 세 번째 행성, 지구만 한 칸 올려 그렸습니다. 우리가 사는 곳은 여기라는 표시였습니다.') },
    { at: 60.95, text: t('과녁은 헤라클레스자리에 있는 큰 별 무리, M13입니다. 별 수십만 개가 모인 곳으로, 약 2만 5천 광년 떨어져 있습니다.') },
    { at: 69.95, text: t('그럼 누가 이 소리를 들을 수 있을까요? 받는 쪽에 아주 큰 전파 망원경이 있고 때와 방향을 맞춰 듣고 있다면, 수만 광년 밖에서도 잡을 수 있을 만큼 강했다고 봅니다.') },
    { at: 80.32, text: t('문제는 그 때와 방향입니다. 메시지는 3분이 채 안 되게 한 번 보내고 끝났습니다. 신호가 지나가는 그 짧은 순간, 마침 지구 쪽을 향해 귀를 대고 있어야 합니다.') },
    { at: 91.01, text: t('채널도 하나뿐이었습니다. 라디오 채널 하나에만 실어 보낸 셈이라, 마침 그 채널을 맞추고 있어야 들립니다.') },
    { at: 100.01, text: t('게다가 M13도 은하를 돌며 움직입니다. 전파가 닿을 2만 5천 년 뒤에는, 그 자리도 처음 겨냥한 곳과 조금 달라져 있습니다.') },
    { at: 109.03, text: t('TV나 라디오 전파가 새어 나간 것은 어떨까요? 사방으로 흩어지면서 약해져, 멀리서는 아주 큰 망원경으로도 잡기 어렵습니다.') },
    { at: 118.03, text: t('사실 아레시보 메시지는 답장을 받으려던 것이 아니었습니다. 망원경 성능을 크게 높인 것을 축하하는 기념식에서 보낸 것이었습니다.') },
    { at: 127.03, text: t('그 뒤로도 인류는 가끔 소리쳤습니다. 2008년에는 과자 광고 한 편을, 노르웨이의 레이더로 약 46광년 떨어진 큰곰자리의 별을 향해 쏘았습니다.') },
    { at: 137.1, text: t('결국 우리는 어두운 숲에서 몇 번 소리를 지르긴 했지만, 아레시보 메시지조차 3분도 안 되게, 한 채널로, 아주 좁은 한 방향을 향해 외친 셈입니다.') },
    { at: 146.65, text: t('들은 이가 있을 가능성은 아주 작습니다. M13에서 누가 듣고 곧바로 답한다 해도, 답장이 돌아오기까지 약 5만 년이 걸립니다.') },
  ] }, name: t('암흑의 숲 이론, 그런데 우리는 이미 우주에 소리쳤다'), todo: t('들키면 위험하다는 암흑의 숲에서, 인류는 1974년에 이미 우리를 그린 그림을 우주로 보냈습니다. 그 소리를 누가 들을 수 있을까요?') },
  { id: 'starship', body: 'earth', lapS: 440, rail: { starship: true, stage: [[-20, 30], [372, 460]], hotStage: { from: 158, to: 178, nearKm: 11, farKm: 400, sizeKm: 30, sideKm: 6, aimKm: 9 }, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }, { at: 30, cabin: 'assets/tours/booster-up.webp' }, { at: 184, cabin: 'assets/tours/booster-down.webp' }, { at: 372, cabin: 'assets/tours/none.webp', captionY: 76 }], stageShakes: [{ from: 0.5, peak: 2.5, to: 9, power: 1 }, { from: 407.8, peak: 408.2, to: 410.5, power: 0.6 }], floaters: [], loops: true, fades: [30, 372, 439.2], startS: -44, burns: [{ from: -3, to: 20, power: 0.9, buzz: true }, { from: 20, to: 158, power: 0.55 }, { from: 188, to: 226, power: 0.6, buzz: true }, { from: 381, to: 407, power: 0.75, buzz: true }], shakes: [{ from: -3, peak: 2, to: 30 }, { from: 158, peak: 159, to: 163 }, { from: 406.8, peak: 407, to: 409 }], still: [[-60, 30], [372, 460]], photos: [{ from: -44, to: -32, src: 'assets/tours/starbase-sat.webp', pan: [60, 76], zoom: [1, 2.4], origin: '74% 90%', credit: 'SpaceFrom.Space, CC BY 2.0' }, { from: -32, to: -20, src: 'assets/tours/starship-pad.webp', pan: [57, 57], zoom: [1.1, 1.4], origin: '50% 12%', credit: 'Steve Jurvetson, CC BY 2.0' }], sounds: [[1.3, 'liftoff'], [158, 'staging'], [408.1, 'capture']], countdowns: [{ at: 0, from: 20, beeps: 10, said: t('발사까지'), go: t('이륙!') }], phases: [[-44, t('발사대')], [0, t('발사')], [158, t('단 분리')], [184, t('돌아오는 길')], [381, t('착륙')], [407, t('붙잡음')]], captions: [{ at: -43, text: t('2024년 10월 13일 아침, 미국 텍사스 남쪽 바닷가의 발사장. 높이 121m, 지금까지 만든 가장 큰 로켓입니다.') }, { at: -31, text: t('전날 밤의 발사대. 불 밝힌 탑 옆에서 로켓이 기다립니다.') }, { at: -19, text: t('아래는 1단 슈퍼 헤비, 위는 2단 스타십. 둘 다 다시 쓰려고 만든 로켓입니다.') }, { at: 2, text: t('1단 바닥의 엔진 33개에 불이 붙습니다.') }, { at: 34, text: t('1단 옆에 붙은 카메라로 봅니다. 하늘이 점점 검어집니다.') }, { at: 70, text: t('가장 큰 공기의 힘을 견디고 지나갑니다. 곧 소리보다 몇 배 빨라집니다.') }, { at: 120, text: t('2분 반 동안 연료 3,400톤을 태웠습니다.') }, { at: 158, text: t('2단이 1단에 붙은 채로 엔진을 켜고 떨어져 나갑니다. 핫 스테이징이라고 합니다.') }, { at: 186, text: t('1단은 몸을 돌려 엔진을 다시 켜고, 떠나온 발사장으로 되돌아갑니다.') }, { at: 232, text: t('고도 약 95km. 이제 떨어지며 격자 날개로 방향을 잡습니다.') }, { at: 300, text: t('1단에서 떨어져 나간 2단은 우주로 올라가 지구를 3분의 2 바퀴쯤 돌고, 1시간 남짓 뒤 인도양에 내렸습니다.') }, { at: 374, text: t('다시 발사장. 1단이 하늘에서 내려옵니다.') }, { at: 383, text: t('엔진 13개를 켜고 속도를 줄입니다.') }, { at: 394, text: t('마지막엔 엔진 세 개만 켜고 탑 옆으로 내려옵니다.') }, { at: 407, text: t('탑의 두 팔이 70m 높이의 1단을 공중에서 붙잡았습니다. 처음 해낸 일이었습니다.') }, { at: 420, text: t('발사부터 7분 만의 일이었습니다.') }], track: { alt: [[30, 2.5], [60, 12], [100, 35], [158, 65], [200, 92], [215, 95], [260, 82], [320, 40], [372, 3]], down: [[30, 0.3], [60, 3], [100, 20], [158, 62], [200, 86], [215, 88], [260, 70], [320, 26], [372, 1]], tilt: [[30, 0], [60, 14], [100, 34], [158, 52], [176, 60], [190, -60], [226, -55], [300, -15], [372, 0]] } }, name: t('스타십, 하늘에서 붙잡은 로켓'), todo: t('2024년 거대한 로켓이 날아올랐다 돌아와, 발사탑의 두 팔에 붙잡히기까지를 땅과 로켓에서 봅니다.') },
  // A walk on Mars along Perseverance's tracks, landing site to Van Zyl Overlook (the user,
  // 2026-11-23: "화성 산책하는 것 같은 3D 모션", "가+나로 만들어"): drawn on the ground
  // (render/marsStage.js, whose MARS_WALK its seconds keep to); before it, a moment over Mars.
  { id: 'marsWalk', body: 'mars', lapS: 835, rail: { marsWalk: true, stage: [[0, 751.2]], orbitFrom: 751, latDeg: 18, atKm: 0, sunwardKm: 0, highKm: 900, rangeKm: 300, cabin: 'assets/tours/none.webp', cabins: [{ at: -100, cabin: 'assets/tours/none.webp', captionY: 76 }], floaters: [], loops: true, startS: -7, fades: [0, 750.5, 834.9], still: [[-60, 751.2]], phases: [[-7, t('화성')], [0, t('착륙지')], [40, t('바퀴 자국을 따라')], [393, t('밴 질 전망대')], [412, t('첫 비행')], [475, t('먼지 회오리')], [503, t('포보스 일식')], [557, t('태양이 질 무렵')], [585, t('빛나는 구름')], [611, t('저녁별 지구')], [655, t('포보스')], [703, t('초록 오로라')], [751, t('궤도에서 본 오로라')], [806, t('화성의 해돋이')]], captions: [
    { at: -6, text: t('화성의 예제로 분화구로 내려갑니다.') },
    { at: 1, text: t('2021년 2월 18일, 퍼서비어런스가 이곳에 내렸습니다. 사흘째 날 돛대 위 카메라로 찍은 360도 사진입니다.') },
    { at: 20, text: t('아래는 탐사선의 갑판입니다. 멀리 보이는 산들은 너비 45km인 분화구의 가장자리입니다.') },
    { at: 42, text: t('이제 탐사선이 실제로 지나간 길을 따라 걷습니다. 땅은 궤도선이 25cm까지 찍은 사진과 높이로 만들었습니다.') },
    { at: 60, text: t('솔 14. 내린 지 14일째, 처음으로 바퀴를 굴려 6m를 갔다 왔습니다. 화성의 하루를 솔이라고 하며, 지구의 하루보다 40분쯤 깁니다.') },
    { at: 96, text: t('솔 15. 하루에 몇십 m씩, 바퀴와 카메라를 시험하며 나아갑니다.') },
    { at: 216, text: t('솔 31. 헬리콥터를 내려놓을 평평한 땅을 찾아 이리저리 다닙니다.') },
    { at: 280, text: t('솔 43. 여기서 배 밑에 달고 온 헬리콥터 인제뉴어티를 땅에 내려놓았습니다. 나중에 이곳은 "라이트 형제 비행장"이라는 이름을 얻었습니다.') },
    { at: 332, text: t('헬리콥터에서 물러나, 비행을 지켜볼 자리로 갑니다.') },
    { at: 392.5, text: t('솔 52, 밴 질 전망대. 헬리콥터에서 65m 떨어진 이곳에서 13일을 머물렀습니다.') },
    { at: 398, text: t('헬리콥터 쪽으로 돌아봅니다. 탐사선의 돛대 카메라처럼 크게 당겨 봅니다.') },
    { at: 412.5, text: t('2021년 4월 19일, 솔 58. 날개 두 쌍이 1분에 2,400번씩 돌기 시작합니다.') },
    { at: 423, text: t('3m 높이로 떠올라 제자리에서 96도 돕니다. 화성의 공기는 지구의 1%뿐이라, 날기가 무척 어렵습니다.') },
    { at: 455.5, text: t('39초 만에 내려앉았습니다. 다른 행성에서 처음 해낸 동력 비행이었습니다.') },
    { at: 476, text: t('몇 시간 뒤, 태양이 서쪽으로 기웁니다.') },
    { at: 481, text: t('들판 멀리 먼지 회오리가 일어납니다. 예제로 분화구에서 퍼서비어런스가 여러 번 찍은, 높이 수백 m까지 솟는 회오리입니다.') },
    { at: 493, text: t('햇볕에 데워진 땅에서 더운 공기가 돌며 솟아올라 먼지를 감아올립니다.') },
    { at: 504, text: t('태양을 크게 당겨 봅니다.') },
    { at: 511, text: t('2022년 4월 2일, 퍼서비어런스는 화성의 달 포보스가 태양 앞을 지나는 모습을 찍었습니다.') },
    { at: 526, text: t('포보스는 지름 22km쯤의 울퉁불퉁한 감자 모양이라 태양을 다 가리지 못하고, 그림자도 감자 모양입니다.') },
    { at: 540, text: t('포보스는 화성을 하루에 세 바퀴 넘게 돕니다. 그래서 40초 남짓 만에 태양 앞을 지나갑니다.') },
    { at: 558, text: t('태양이 집니다. 화성의 노을은 파랗습니다. 고운 먼지가 파란빛을 태양 쪽으로 더 많이 보내 태양 둘레만 파랗게 물듭니다.') },
    { at: 573, text: t('태양이 지구에서 볼 때의 3분의 2 크기로 작습니다. 화성은 태양에서 1.5배 멀리 있습니다.') },
    { at: 587, text: t('태양이 진 뒤, 높은 구름에 아직 햇빛이 닿아 진주빛으로 빛납니다. 2021년 큐리오시티가 찍은 빛나는 구름입니다.') },
    { at: 600, text: t('물이나 이산화탄소가 언 얼음 알갱이의 구름으로, 60km보다 높이 뜬 것도 있습니다.') },
    { at: 613, text: t('하늘이 어두워지자 서쪽 낮은 곳에 파란 별 하나가 나타납니다. 지구입니다.') },
    { at: 627, text: t('곁의 작은 점은 달입니다. 2014년 큐리오시티가 화성에서 지구와 달을 함께 찍었습니다.') },
    { at: 655, text: t('밤이 깊어지면 화성의 달 포보스가 서쪽에서 떠오릅니다. 화성이 한 바퀴 도는 동안 세 바퀴 넘게 돌아, 태양과 반대로 서쪽에서 떠서 동쪽으로 집니다.') },
    { at: 671, text: t('당겨 보면 태양 쪽만 가늘게 빛나는 감자 모양입니다. 지구에서 본 달의 3분의 1쯤 크기로 보입니다.') },
    { at: 687, text: t('포보스는 화성에 조금씩 다가가고 있어, 수천만 년 뒤에는 부서지거나 화성에 떨어질 것으로 봅니다.') },
    { at: 705, text: t('2024년 3월, 큰 태양 폭풍이 닿은 밤, 퍼서비어런스가 화성 땅에서 처음으로 오로라를 찍었습니다.') },
    { at: 719, text: t('지구의 커튼 같은 오로라와 달리 하늘 전체가 엷은 초록빛으로 물듭니다. 화성에는 지구 같은 큰 자기장이 없어, 태양에서 온 알갱이가 대기 곳곳에 부딪힙니다.') },
    { at: 737, text: t('이제 하늘로 올라가, 이 오로라를 위에서 내려다봅니다.') },
    { at: 753, text: t('화성 위로 올라왔습니다. 밤쪽을 지나 남쪽으로 갑니다.') },
    { at: 765, text: t('남반구의 땅속 바위에는 옛 자기가 군데군데 남아 있어, 그 위로 오로라가 띠처럼 맺힙니다.') },
    { at: 779, text: t('2021년부터 아랍에미리트의 화성 탐사선 아말이 궤도에서 이 오로라를 찍었습니다. 사진은 자외선이라, 여기서는 퍼서비어런스가 본 초록빛으로 그렸습니다.') },
    { at: 793, text: t('큰 태양 폭풍이 닿으면 밤쪽 전체가 엷게 빛납니다. 궤도에서는 메이븐이 보았고, 땅에서 퍼서비어런스가 본 것이 이 빛입니다.') },
    { at: 807, text: t('화성의 가장자리 너머로 태양이 떠오릅니다.') },
    { at: 820, text: t('퍼서비어런스는 그 뒤로도 달려, 솔 2,000을 넘기며 45km 넘게 갔습니다.') },
  ] }, name: t('화성 산책, 퍼서비어런스의 바퀴 자국'), todo: t('2021년 퍼서비어런스가 화성에 내린 곳에서 바퀴 자국을 따라 걸으며, 헬리콥터 인저뉴어티의 첫 비행과 화성의 노을을 봅니다.') },
  { id: 'orbitSunrise', body: 'earth', lapS: 360, rail: { orbit: true, highKm: 400, lookDeg: 12, startS: 22 }, name: t('궤도 일출'), todo: t('우주정거장 높이에서 밤의 지구를 지나며, 지평선이 붉게 물들고 얇은 대기층이 빛나다 태양이 떠오르는 것을 봅니다.') },
  { id: 'milkyWay', body: 'earth', lapS: 180, radii: 8, rollDeg: 35, sky: 'milkyWay', name: t('은하수 일주'), todo: t('은하수가 놓인 평면을 따라 지구 둘레를 비행합니다. 은하 중심에서 출발합니다.') },
  { id: 'orion', body: 'earth', lapS: 150, radii: 6, sky: 'm42', overDeg: 16, name: t('오리온 대성운'), todo: t('지구를 돌면서 겨울 밤하늘의 붉은 성운을 봅니다.') },
  { id: 'andromeda', body: 'moon', lapS: 150, radii: 7, sky: 'm31', overDeg: 16, name: t('안드로메다은하'), todo: t('달을 돌면서 안드로메다은하와 곁의 삼각형자리 은하를 봅니다.') },
  { id: 'pleiades', body: 'earth', lapS: 150, radii: 6, sky: 'm45', overDeg: 16, name: t('플레이아데스'), todo: t('지구를 돌면서 일곱 자매 별무리를 봅니다.') },
  // In the place of the low round of the Moon (the user, 2026-11-24: "아폴로 8호가 달 저공비행
  // 대신이야").
  // Apollo 8's round of the Moon, seen out of the command module's window (lunarAt); a
  // lap in 30 minutes, four times the true pace (the user, 2026-11-24, of the ground
  // going by at eight: "달 표면 움직이는 속도를 1/2로"); near a half moon (main.js).
  { id: 'apollo8', body: 'moon', lapS: 1800, rail: { lunar: true, sunEarthDeg: 105, cabin: 'assets/tours/apollo-cabin.webp', highKm: 110, overHorizonDeg: 12, riseS: 70, hold: [84, 150], startS: 0, pace: 1, loops: true, floaters: [], fades: [1799.9], phases: [[0, t('달의 뒷면')], [70, t('지구돋이')], [170, t('달의 앞면')], [1070, t('다시 뒷면으로')]], captions: [
    { at: 1, text: t('1968년 12월 24일, 아폴로 8호. 사람이 처음으로 달을 돌고 있습니다. 달 위 110km, 한 바퀴에 2시간입니다.') },
    { at: 16, text: t('창밖은 달의 뒷면입니다. 지구에서는 한 번도 보이지 않는 쪽입니다.') },
    { at: 32, text: t('뒷면을 지나는 동안은 달이 가로막아 지구와 무전이 끊깁니다.') },
    { at: 56, text: t('곧 앞쪽 지평선 위로 지구가 떠오릅니다.') },
    { at: 76, text: t('"저기 좀 봐! 지구가 떠오르고 있어. 정말 예쁘다." 사령관 프랭크 보먼') },
    { at: 92, text: t('윌리엄 앤더스가 서둘러 컬러 필름을 끼워 찍은 사진이 "지구돋이"입니다.') },
    { at: 110, text: t('실제로 창밖의 지구는 엄지손톱만 했습니다. 여기서는 잘 보이게 크게 그렸습니다.') },
    { at: 128, text: t('세 사람은 달을 보러 와서, 지구를 발견했다고 말했습니다.') },
    { at: 180, text: t('달에는 공기가 없어, 태양이 낮게 드는 곳에서는 크레이터 그림자가 길고 검게 떨어집니다.') },
    { at: 260, text: t('짐 러벨은 달을 "넓고 쓸쓸하고 험한 곳"이라 했습니다. 그래서 지구가 우주의 오아시스로 보였다고 했습니다.') },
    { at: 360, text: t('그날 밤 세 사람은 창세기의 첫 구절을 읽어 지구로 보냈습니다.') },
    { at: 460, text: t('아폴로 8호는 달을 열 바퀴 돌고, 크리스마스에 지구로 돌아오는 길에 올랐습니다.') },
    { at: 700, text: t('지금 보는 것은 2시간 걸리는 한 바퀴를 4배 빠르게 보인 것입니다.') },
    { at: 1076, text: t('다시 달의 뒷면으로 들어갑니다. 지구는 등 뒤로 저뭅니다.') },
  ] }, name: t('아폴로 8호 창밖의 달'), todo: t('처음으로 사람이 달을 돈 아폴로 8호의 창으로, 달 뒷면과 지구돋이를 봅니다.') },
  { id: 'jupiterMoons', body: 'jupiter', lapS: 180, radii: 5, name: t('목성과 위성들'), todo: t('목성을 돌면서 구름 띠와 안쪽 위성들을 봅니다.'),
    sun: { from: [0.7, 0.1, 0.7], toward: [-0.7, 0.1, 0.7] } },
  { id: 'saturnRings', body: 'saturn', lapS: 180, radii: 4.6, name: t('토성의 고리'), todo: t('고리 위로 비스듬히 토성 둘레를 비행합니다. 고리에 드리운 그림자가 보입니다.'),
    rings: { overDeg: 16, roundDeg: 30 } },
  { id: 'redMars', body: 'mars', lapS: 120, radii: 4, name: t('붉은 화성'), todo: t('화성의 두 극 위로 돌면서 낮과 밤의 경계를 지나갑니다.'),
    sun: { from: [0.8, 0.1, 0.6], toward: [-0.1, 0.95, 0.2] } },
  { id: 'venusPhases', body: 'venus', lapS: 120, radii: 5.5, name: t('금성의 위상'), todo: t('금성을 돌면서 둥근 모습이 초승달처럼 변하는 것을 봅니다.'),
    sun: { from: [1, 0.05, 0], toward: [0, 0, 1] } },
  { id: 'coronaDrift', body: 'sun', lapS: 180, radii: 4.5, rollDeg: 35, sky: 'milkyWay', name: t('태양 코로나 유영'), todo: t('태양 가까이에서 코로나를 따라 비행합니다. 뒤로 은하수가 흐릅니다.') },
  { id: 'magellan', body: 'moon', lapS: 150, radii: 7, sky: 'lmc', overDeg: 14, name: t('마젤란은하'), todo: t('달을 돌면서 남쪽 하늘의 큰 은하와 작은 은하를 봅니다.') },
];

export const courseById = (id) => COURSES.find((course) => course.id === id) ?? null;

const rad = (deg) => (deg * Math.PI) / 180;
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const length = Math.hypot(...v) || 1;
  return v.map((n) => n / length);
};
const mix = (a, u, b, v) => u.map((n, i) => a * n + b * v[i]);
const squareTo = (v, n) => unit(mix(1, v, -dot(v, n), n));

// How far she looks under the body, so that it stands over her head and not behind her.
const DIP = 0.14;

// The direction of a thing of the fixed sky.
function skyWay(id) {
  const thing = [...GALAXIES, ...NEBULAE].find((x) => x.id === id);
  return fromEquatorial(thing.raH, thing.decDeg);
}

// The round: `from` the body's centre to where it starts, and `along` the way it goes.
function roundOf(course, frame, ringNormal) {
  if (course.sun) {
    const from = unit(outOf(frame, course.sun.from));
    return { from, along: squareTo(outOf(frame, course.sun.toward), from) };
  }
  if (course.rings) {
    const { overDeg, roundDeg } = course.rings;
    const sunSide = squareTo(frame.toSun, ringNormal);
    const flat = mix(Math.cos(rad(roundDeg)), sunSide, Math.sin(rad(roundDeg)), cross(ringNormal, sunSide));
    return { from: mix(Math.cos(rad(overDeg)), flat, Math.sin(rad(overDeg)), ringNormal), along: unit(cross(ringNormal, flat)) };
  }
  const galaxy = course.sky === 'milkyWay';
  const thing = galaxy ? GALACTIC_CENTRE : skyWay(course.sky);
  const flat = squareTo(galaxy ? GALACTIC_POLE : [0, 1, 0], thing);
  const over = rad(course.overDeg ?? 0);
  const looking = mix(Math.cos(over), thing, -Math.sin(over), flat);
  const normal = mix(Math.sin(over), thing, Math.cos(over), flat);
  const from = looking.map((n) => -n);
  return { from, along: cross(normal, from) };
}

// Where a rail has her after `seconds`, looking at the point it goes round.
export function railAt(course, body, sun, seconds, moon = null, hubble = null, earth = null) {
  if (course.rail.mmu && seconds < 0) return mmuAt(course, body, hubble, seconds, sun);
  if (course.rail.shuttle) return shuttleAt(course, body, hubble, seconds, sun);
  if (course.rail.starship) return starshipAt(course, body, seconds, sun);
  if (course.rail.apollo) return apolloAt(course, body, moon, seconds, sun);
  if (course.rail.orbit) return orbitAt(course, body, sun, seconds);
  if (course.rail.cupola) return cupolaAt(course, body, sun, seconds);
  if (course.rail.lunar) return lunarAt(course, body, sun, seconds, earth);
  if (course.rail.orbitFrom !== undefined && seconds >= course.rail.orbitFrom) return marsOrbitAt(course, body, sun, seconds);
  if (course.rail.oval) return ovalAt(course, body, sun, seconds);
  // (Over midnight, Earth a strip at the foot of the view (the user, 2026-11-02: "지구가 조금
  // 보여야해"); facing the Sun the view rises by sunwardKm, for the Sun, drawn large, stands
  // on the horizon there, and in view it puts out the aurora and the stars. The user, 2026-11-02: "태양은 안 나와야해... 다 없어지네".)
  const { latDeg, atKm, sunwardKm, highKm, rangeKm } = course.rail;
  const away = unit([body.position[0] - sun.position[0], 0, body.position[2] - sun.position[2]]);
  const over = mix(Math.cos(rad(latDeg)), away, Math.sin(rad(latDeg)), [0, 1, 0]);
  const east = unit(cross(over, [0, 1, 0]));
  const north = cross(over, east);
  const turn = (2 * Math.PI * seconds) / course.lapS;
  const aside = mix(Math.cos(turn), east, Math.sin(turn), north);
  const position = body.position.map((n, i) => n + over[i] * (body.radiusKm + highKm) + aside[i] * rangeKm);
  const facingSun = Math.max(0, dot(aside, away));
  const point = body.position.map((n, i) => n + over[i] * (body.radiusKm + atKm + sunwardKm * facingSun));
  return { position, orientation: orientationFrom(point.map((n, i) => n - position[i]), over) };
}

// Along the aurora's ring (rail.oval; the user, 2026-11-25, of the old round of one
// stretch: "코스를 좀 바꿔보자", "나"): on the night side, flying along the ring that stands
// at ringDeg about the spin axis, a little to the equator's side of it (latDeg) at highKm,
// from fromDeg to toDeg round the pole (0 is midnight, the east positive), looking ahead
// along the ring aheadDeg on to a point atKm up in the curtain, so it runs on ahead like
// a river, the night Earth under it.
function ovalAt(course, body, sun, seconds) {
  const { latDeg, ringDeg, highKm, atKm, aheadDeg, fromDeg, toDeg } = course.rail.oval;
  const night = unit([body.position[0] - sun.position[0], 0, body.position[2] - sun.position[2]]);
  const east = unit(cross([0, 1, 0], night));
  const outAt = (phiDeg, lat) => {
    const round = mix(Math.cos(rad(phiDeg)), night, Math.sin(rad(phiDeg)), east);
    return mix(Math.cos(rad(lat)), round, Math.sin(rad(lat)), [0, 1, 0]);
  };
  const k = ((seconds % course.lapS) + course.lapS) % course.lapS / course.lapS;
  const phi = fromDeg + (toDeg - fromDeg) * k;
  const over = outAt(phi, latDeg);
  const position = body.position.map((n, i) => n + over[i] * (body.radiusKm + highKm));
  const ahead = outAt(phi + Math.sign(toDeg - fromDeg) * aheadDeg, ringDeg);
  const point = body.position.map((n, i) => n + ahead[i] * (body.radiusKm + atKm));
  return { position, orientation: orientationFrom(point.map((n, i) => n - position[i]), over) };
}

// The round passes over a place (rail.plan, set when the course starts: core/surface.js
// gives where Korea will be when she is over it): plan.over, the way to it from the
// Earth's middle then; plan.on, square to it in the plane that holds it and the night;
// plan.atS, when she is over it. She looks out of the side window away from the Sun
// (which stays in that plane, so never in the window), and for a few minutes at dusk and
// dawn, while the Sun is just under the horizon, she turns slowly to look along the
// horizon toward it, where the dawn layers burn (shaders/air.frag), and back.
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// How much to turn toward the aurora, and which way (along the ground). Earth's aurora
// rings stand at 67 degrees north and south about the spin axis, y (core/glows.js); she
// turns toward the nearest point of the nearer ring, 500 km up, among those she can look
// at with the Sun 80 degrees or more from the middle of the view, when one is within
// 3,800 km, at night only. (Turned nearer the Sun, the ground she looked at over the
// curtains lay past the day-night line and shone grey in daylight: the axis here stands
// square to the Earth's path, so there is no polar night.)
export function auroraGlance(position, body, sunUpDeg, toSun, dipRad = 0) {
  const out = unit(position.map((n, i) => n - body.position[i]));
  const lat = (Math.asin(out[1]) * 180) / Math.PI;
  const ring = rad(67) * (lat < 0 ? -1 : 1);
  const r = body.radiusKm + 500;
  let best = null;
  for (let k = 0; k < 96; k++) {
    const lon = (2 * Math.PI * k) / 96;
    const point = [body.position[0] + Math.cos(ring) * Math.cos(lon) * r, body.position[1] + Math.sin(ring) * r, body.position[2] + Math.cos(ring) * Math.sin(lon) * r];
    const to = point.map((n, i) => n - position[i]);
    const km = Math.hypot(...to);
    if (best && km >= best.km) continue;
    const flat = mix(1, to, -dot(to, out), out);
    if (Math.hypot(...flat) < 1e-6) continue;
    const toward = unit(flat);
    const look = mix(Math.cos(dipRad), toward, -Math.sin(dipRad), out);
    if (toSun && dot(look, toSun) > 0.15) continue;
    best = { km, toward };
  }
  const night = smooth(-6, -18, sunUpDeg);
  if (!best) return { weight: 0, toward: out, lat };
  return { weight: 0.9 * night * smooth(3800, 2200, best.km), toward: best.toward, lat };
}

// After the walk on Mars (rail.orbitFrom): up over the night side, south toward the aurora
// over the southern highlands, low enough at first to see it stand over the horizon, then
// out to 4,000 km for the whole night side, and round toward the Sun until it comes up
// over the edge of the globe (the user, 2026-11-24: "화성의 오로라를 공중에서 보는건어떄?").
function marsOrbitAt(course, body, sun, seconds) {
  const u = seconds - course.rail.orbitFrom;
  const away = unit([body.position[0] - sun.position[0], 0, body.position[2] - sun.position[2]]);
  const north = [0, 1, 0];
  const side = unit(cross(north, away));
  // (The Sun, drawn large, stays behind the globe while she is straight over midnight;
  // the round toward it brings it up over the edge.)
  const phi = rad(40) * smooth(54, 76, u);
  const lat = rad(12 - 42 * smooth(0, 30, u) + 22 * smooth(32, 50, u));
  const flat = mix(Math.cos(phi), away, Math.sin(phi), side);
  const out = mix(Math.cos(lat), flat, Math.sin(lat), north);
  const highKm = 350 * Math.pow(4000 / 350, smooth(18, 48, u));
  const position = body.position.map((n, i) => n + out[i] * (body.radiusKm + highKm));
  // Low: looking south a little under the horizon; high: at the globe's middle; at the
  // end, turned a little toward where the Sun comes up.
  const dip = Math.acos(body.radiusKm / (body.radiusKm + highKm)) + 0.06;
  const south = squareTo(north.map((n) => -n), out);
  const low = mix(Math.cos(dip), south, -Math.sin(dip), out);
  const toMiddle = out.map((n) => -n);
  // (Not quite at the middle: at a point 40 degrees south of under her, so the aurora's
  // band over the south stands in the middle of the view and the globe fills the top.)
  const ring = mix(Math.cos(rad(-40)), out, Math.sin(rad(-40)), squareTo(north, out));
  const toRing = unit(body.position.map((n, i) => n + ring[i] * body.radiusKm - position[i]));
  const k = smooth(22, 46, u);
  let forward = unit(mix(1 - k, low, k, unit(mix(1, toRing, 0.25, toMiddle))));
  const toSun = sun.position.map((n, i) => n - position[i]);
  const sunSide = squareTo(unit(toSun), toMiddle);
  forward = unit(mix(1, forward, 0.35 * smooth(52, 68, u), sunSide));
  const up = unit(mix(1 - k, out, k, north));
  return { position, orientation: orientationFrom(forward, up) };
}

function cupolaAt(course, body, sun, seconds) {
  const { highKm, overHorizonDeg, plan } = course.rail;
  const frame = sunFrame(body.position, sun.position);
  const over = plan?.over ?? frame.toSun.map((n) => -n);
  const on = plan?.on ?? frame.aside;
  const turn = (2 * Math.PI * (seconds - (plan?.atS ?? 0))) / course.lapS;
  const out = mix(Math.cos(turn), over, Math.sin(turn), on);
  const position = body.position.map((n, i) => n + out[i] * (body.radiusKm + highKm));
  const normal = cross(over, on);
  const side = dot(normal, frame.toSun) > 0 ? normal.map((n) => -n) : normal;
  const horizon = (Math.acos(body.radiusKm / (body.radiusKm + highKm)) * 180) / Math.PI;
  // The Sun's height over the level, in degrees; it looks 18 degrees in radius here.
  const c = dot(out, frame.toSun);
  const sunUp = (Math.asin(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
  const glance = smooth(-66, -60, sunUp) * (1 - smooth(-54, -50, sunUp));
  const sunward = squareTo(frame.toSun, out);
  let ahead = unit(mix(1 - glance, side, glance, sunward));
  // When the aurora is near on the night side, she turns slowly along the ground to it and
  // back (the user, 2026-11-19: "돌다가, 오로라가 보이면, 그쪽으로 패닝해줘").
  const aurora = auroraGlance(position, body, sunUp, frame.toSun, rad(horizon + overHorizonDeg));
  if (aurora.weight > 0) ahead = unit(mix(1 - aurora.weight, ahead, aurora.weight, aurora.toward));
  const dip = rad(horizon + overHorizonDeg * (1 - glance) + 3 * glance);
  const look = mix(Math.cos(dip), ahead, -Math.sin(dip), out);
  return { position, orientation: orientationFrom(look, out) };
}

// Round the Moon low, looking ahead out of the command module's window (rail.lunar; the
// user, 2026-11-24, of seeing the Moon's ground as from the cupola: "큐폴라처럼", "가"):
// Apollo 8's round, 110 km up, in the plane of the Earth and the line square to it and to
// the Sun, so the ground ahead where the Earth comes up stands on the line of day and
// night, its craters long in shadow. Seen from the far side, the Earth comes up over the
// horizon ahead riseS into a lap; she looks up after it a while (hold: [from, to]) so it
// stays in the window, then lets it go over the top. overHorizonDeg: how far over the
// middle of the view the horizon stands.
function lunarAt(course, body, sun, seconds, earth) {
  const { highKm, overHorizonDeg, riseS, hold } = course.rail;
  const R = body.radiusKm;
  const toSun = unit(sun.position.map((n, i) => n - body.position[i]));
  const e = earth ? unit(earth.position.map((n, i) => n - body.position[i])) : toSun;
  let p = cross(e, toSun);
  p = Math.hypot(...p) > 1e-3 ? unit(p) : squareTo([0, 1, 0], e);
  // The horizon's dip under the level, and where round the lap the Earth stands on it.
  const dipH = Math.acos(R / (R + highKm));
  const rise = Math.acos(Math.sin(dipH));
  const th = rise + (2 * Math.PI * (seconds - riseS)) / course.lapS;
  const out = mix(-Math.cos(th), e, Math.sin(th), p);
  const ahead = mix(Math.sin(th), e, Math.cos(th), p);
  const position = body.position.map((n, i) => n + out[i] * (R + highKm));
  // Looking ahead and down, so the horizon stands overHorizonDeg over the middle of the view;
  // while the Earth is held, raised to keep it 8 degrees over the horizon's place.
  const d = dipH + rad(overHorizonDeg);
  const earthUp = Math.asin(Math.max(-1, Math.min(1, dot(e, out)))) + d;
  const lift = Math.max(0, earthUp - rad(overHorizonDeg + 8));
  const w = smooth(hold[0], hold[0] + 12, seconds) * (1 - smooth(hold[1], hold[1] + 25, seconds));
  const pitch = d - lift * w;
  const look = mix(Math.cos(pitch), ahead, -Math.sin(pitch), out);
  return { position, orientation: orientationFrom(look, out) };
}

// Where the cupola course is to pass over a place, startS + leadS into the course:
// `toward(seconds)` gives the way to the place then, from the Earth's middle.
export function cupolaPlan(course, body, sun, toward) {
  const atS = course.rail.startS + course.rail.leadS;
  const place = unit(toward(course.rail.leadS));
  const frame = sunFrame(body.position, sun.position);
  const night = frame.toSun.map((n) => -n);
  // Round the poles (Earth's spin axis is y): over Seoul, then over the polar night and
  // its aurora, both north and south (the user, 2026-11-19: "돌다가, 오로라가 보이면,
  // 그쪽으로 패닝해줘"; a round in the plane of the night stayed far from it).
  const planeOn = (over) => {
    const on = mix(1, [0, 1, 0], -over[1], over);
    return Math.hypot(...on) < 1e-6 ? frame.aside : unit(on);
  };
  // She looks out to the side, so she passes the place by as far as the middle of the
  // view reaches over the ground: beta, the arc from under her to there.
  const { highKm, overHorizonDeg } = course.rail;
  const R = body.radiusKm;
  const nadir = rad(90 - ((Math.acos(R / (R + highKm)) * 180) / Math.PI + overHorizonDeg));
  const beta = Math.asin(Math.min(1, ((R + highKm) / R) * Math.sin(nadir))) - nadir;
  const normal = cross(place, planeOn(place));
  const side = dot(normal, frame.toSun) > 0 ? normal.map((n) => -n) : normal;
  const over = unit(mix(Math.cos(beta), place, Math.sin(beta), side));
  return { over, on: planeOn(over), atS };
}

// Apollo 11's way, in the plane of the Earth, the Moon and a level line square to them:
// u from the Earth to the Moon, w square to it (the way she goes at the burn). The burn is
// on the far side of the Earth from the Moon, going w; the coast is a curve out on the w
// side that comes in behind the Moon going -w, at moonKm over its far side; the round of
// the Moon then brings her over its limb, toward the Earth: the earthrise.
const lerp = (a, b, x) => a + (b - a) * x;
const bez = (p0, p1, p2, p3, x) => p0.map((_, i) => {
  const y = 1 - x;
  return y * y * y * p0[i] + 3 * y * y * x * p1[i] + 3 * y * x * x * p2[i] + x * x * x * p3[i];
});
// The way to look, turned from `a` toward `b` by x, going round through `via` (so that a
// half turn does not pass through nothing).
function turnLook(a, b, x, via) {
  const c = Math.max(-1, Math.min(1, dot(a, b)));
  const side = mix(1, b, -c, a);
  const way = Math.hypot(...side) > 1e-3 ? unit(side) : unit(squareTo(via, a));
  const t = Math.acos(c) * x;
  return unit(mix(Math.cos(t), a, Math.sin(t), way));
}
function apolloAt(course, earth, moon, seconds, sun = null) {
  const { parkKm, moonKm, legs } = course.rail;
  const toMoon = moon.position.map((n, i) => n - earth.position[i]);
  const u = unit(toMoon);
  const w = unit(cross([0, 1, 0], u));
  const n = cross(u, w);
  const Re = earth.radiusKm + parkKm;
  const Rm = moon.radiusKm + moonKm;
  // (The launch first, from Florida: legs.launch seconds; the legs below count from its end.)
  if (legs.launch && seconds < legs.launch) return launchAt(course, earth, seconds, sun, w);
  const s = Math.max(0, seconds - (legs.launch ?? 0));
  const lookAhead = (position, out, ahead, overDeg, rBody) => {
    const horizon = Math.acos(rBody / Math.hypot(...position.map((v, i) => v - (out.centre)[i])));
    const dip = horizon - rad(overDeg);
    const look = mix(Math.cos(dip), ahead, -Math.sin(dip), out.way);
    return look;
  };
  if (s < legs.burn) {
    // Round the Earth, from a quarter turn before the far side to the burn, then on a
    // little, rising: the parking orbit and the burn.
    const x = s / legs.burn;
    const angle = lerp(-0.5 * Math.PI, 0.35 * Math.PI, x);
    const out = mix(-Math.cos(angle), u, Math.sin(angle), w);
    const ahead = mix(Math.sin(angle), u, Math.cos(angle), w);
    const rise = s > legs.park ? ((s - legs.park) / (legs.burn - legs.park)) ** 2 * 900 : 0;
    const position = earth.position.map((v, i) => v + out[i] * (Re + rise));
    const look = lookAhead(position, { centre: earth.position, way: out }, ahead, 6, earth.radiusKm);
    return { position, orientation: orientationFrom(look, out) };
  }
  // Where the coast starts: where the burn left her, and its way.
  const a0 = 0.35 * Math.PI;
  const p0out = mix(-Math.cos(a0), u, Math.sin(a0), w);
  const p0 = earth.position.map((v, i) => v + p0out[i] * (Re + 900));
  const p0way = mix(Math.sin(a0), u, Math.cos(a0), w);
  const far = moon.position.map((v, i) => v + u[i] * Rm);
  const reach = Math.hypot(...toMoon);
  const c1 = p0.map((v, i) => v + p0way[i] * reach * 0.45);
  const c2 = far.map((v, i) => v + w[i] * reach * 0.12);
  if (s < legs.coast) {
    const x = (s - legs.burn) / (legs.coast - legs.burn);
    // Speeding up after the burn, slowing at the end to the pace of the round of the Moon.
    const along = smoothstep01(x);
    const position = bez(p0, c1, c2, far, along);
    const tangent = unit(bez(p0, c1, c2, far, Math.min(1, along + 0.001)).map((v, i) => v - position[i]));
    const toEarth = unit(earth.position.map((v, i) => v - position[i]));
    // (Toward the Moon as seen from where she was at 85% of the way: close to it, its
    // middle swings round too fast to follow.)
    const seenFrom = bez(p0, c1, c2, far, Math.min(along, 0.9));
    const toMoonNow = unit(moon.position.map((v, i) => v - seenFrom[i]));
    // Back at the Earth going small for the first part, then round to the Moon ahead;
    // at the end down to the horizon of the Moon, as the round of it begins.
    const turn = smoothstep01((x - 0.32) / 0.3);
    let look = turnLook(toEarth, toMoonNow, turn, squareTo(cross(n, toEarth), toEarth));
    // Just after the burn, round from ahead to the Earth behind, over the top.
    const back = smoothstep01(x / 0.25);
    if (back < 1) look = turnLook(tangent, toEarth, back, squareTo(n, tangent));
    const out = unit(position.map((v, i) => v - moon.position[i]));
    if (x > 0.7) {
      const ahead = w.map((v) => -v);
      const level = lookAhead(position, { centre: moon.position, way: out }, ahead, 8, moon.radiusKm);
      look = unit(mix(1 - smoothstep01((x - 0.7) / 0.3), look, smoothstep01((x - 0.7) / 0.3), level));
    }
    // Head up as round the Earth at first, then square to the plane, then out from the Moon.
    const fromEarth = unit(position.map((v, i) => v - earth.position[i]));
    let above = unit(mix(1 - smoothstep01(x / 0.12), fromEarth, smoothstep01(x / 0.12), n));
    if (x > 0.7) above = unit(mix(1 - smoothstep01((x - 0.7) / 0.3), above, smoothstep01((x - 0.7) / 0.3), out));
    return { position, orientation: orientationFrom(look, above) };
  }
  // Round the Moon from over its far side, going -w, so that the Earth comes up over the
  // limb ahead a quarter turn on, at legs.rise: quick at first, easing to a slow round that
  // goes on to the end of the lap with the Earth over the limb (the user, 2026-11-19, of
  // three minutes of grey ground and black sky that then stood still: "이 화면에서 꽤 오래
  // 있는데, 이유는?").
  const slow = (0.16 * Math.PI) / 260;
  const orbitAngle = (t) => {
    const x = Math.min(1, (t - legs.coast) / (legs.rise - legs.coast));
    return t < legs.rise
      ? slow * (t - legs.coast) + (0.5 * Math.PI - slow * (legs.rise - legs.coast)) * (1 - (1 - x) ** 2)
      : 0.5 * Math.PI + slow * (t - legs.rise);
  };
  const outAt = (a) => mix(Math.cos(a), u, -Math.sin(a), w);
  const aheadAt = (a) => mix(-Math.sin(a), u, -Math.cos(a), w);
  const R = moon.radiusKm;
  const atMoon = (a, h) => moon.position.map((v, i) => v + outAt(a)[i] * (R + h));
  const moonLook = (position, a, overDeg) => lookAhead(position, { centre: moon.position, way: outAt(a) }, aheadAt(a), overDeg, R);
  const frameOf = (look, above) => ({ orientation: orientationFrom(look, above) });
  // Along the way or back along it, whichever is turned from the Sun (drawn large, it
  // washes the window out: the far side before the burn home was all glare).
  const moonLookShaded = (position, a, overDeg) => {
    const ahead = aheadAt(a);
    const toSunHere = sun ? unit(sun.position.map((v, i) => v - position[i])) : null;
    const way = toSunHere && dot(ahead, toSunHere) > 0 ? ahead.map((v) => -v) : ahead;
    return lookAhead(position, { centre: moon.position, way: outAt(a) }, way, overDeg, R);
  };
  if (s < legs.undock) {
    const a = orbitAngle(s);
    const position = atMoon(a, moonKm);
    return { position, ...frameOf(moonLook(position, a, 3), outAt(a)) };
  }
  // Eagle's way down to the Sea of Tranquillity: off the round, slowing, from moonKm to the
  // ground at aLand, where the Earth stands 20 degrees up ahead (cos aLand = -sin 20°). The view
  // tips down to the ground ahead, and up again at the touch (the user, 2026-11-19: "달
  // 착륙까지 이어 붙여. 지구까지 귀환하자").
  const EYE = 0.008;
  const aUndock = orbitAngle(legs.undock);
  const aLand = Math.acos(-Math.sin(rad(20)));
  const toEarthFrom = (position) => unit(earth.position.map((v, i) => v - position[i]));
  const groundLook = (position) => {
    const up = unit(position.map((v, i) => v - moon.position[i]));
    const level = squareTo(toEarthFrom(position), up);
    return unit(mix(Math.cos(rad(3)), level, Math.sin(rad(3)), up));
  };
  // The last of it as Armstrong flew it, past the boulders of the crater the computer had
  // chosen (the user, 2026-11-20: "이렇게 하자", "이글 하강 장면 만들고"): from legs.hover
  // [from, to] low and level, highKm down to lowKm, going on ahead aheadKm over the ground;
  // then down onto it. The view kept ahead and down all the way, where the Sun behind her
  // throws her shadow (main.js cabinGround).
  const hover = course.rail.hover ?? { from: 478, to: 493, highKm: 0.05, lowKm: 0.015, aheadKm: 0.3 };
  const span = legs.land - legs.undock;
  const xH = (hover.from - legs.undock) / span, xD = (hover.to - legs.undock) / span;
  const dA = hover.aheadKm / moon.radiusKm;
  const descent = (t) => {
    const x = Math.min(1, Math.max(0, (t - legs.undock) / span));
    let a, h;
    if (x < xH) {
      const k = x / xH;
      a = aUndock + (aLand - dA - aUndock) * (1 - (1 - k) ** 1.6);
      h = EYE + hover.highKm + (moonKm - hover.highKm) * (1 - k) ** 2.2;
    } else if (x < xD) {
      const k = (x - xH) / (xD - xH);
      a = aLand - dA + 0.92 * dA * smooth(0, 1, k);
      h = EYE + hover.highKm + (hover.lowKm - hover.highKm) * smooth(0, 1, k);
    } else {
      const k = (x - xD) / (1 - xD);
      a = aLand - 0.08 * dA * (1 - k);
      h = EYE + hover.lowKm * (1 - k) ** 1.5;
    }
    const over = 3 - 24 * smooth(0.45, 0.8, x);
    const position = atMoon(a, h);
    // Toward her shadow as she comes low: along the ground away from the Sun, when that is
    // within 60 degrees of her way (the Sun behind her, as the course's clock is set for).
    let ahead = aheadAt(a);
    if (sun) {
      const out = outAt(a);
      const toSun = unit(sun.position.map((v, i) => v - position[i]));
      const k0 = dot(toSun, out);
      const away = unit(toSun.map((v, i) => -(v - out[i] * k0)));
      const k = smooth(0.7, xH, x);
      if (k0 > 0 && dot(away, ahead) > 0.5 && k > 0) ahead = unit(mix(1 - k, ahead, k, away));
    }
    const look = lookAhead(position, { centre: moon.position, way: outAt(a) }, ahead, over, R);
    return { position, look, up: outAt(a) };
  };
  if (s < legs.land) {
    const d = descent(s);
    return { position: d.position, ...frameOf(d.look, d.up) };
  }
  const ground = atMoon(aLand, EYE);
  const landed = descent(legs.land);
  if (s < legs.liftoff) {
    const look = turnLook(landed.look, groundLook(ground), smoothstep01((s - legs.land) / 8), outAt(aLand));
    return { position: ground, ...frameOf(look, outAt(aLand)) };
  }
  // The ascent stage rises off the descent stage and tips over toward the way ahead.
  if (s < legs.dock) {
    const x = (s - legs.liftoff) / (legs.dock - legs.liftoff);
    const a = aLand + 0.03 * Math.PI * x * x;
    const position = atMoon(a, EYE + 18 * x ** 1.8);
    const look = turnLook(groundLook(ground), moonLook(position, a, 6), smoothstep01(x / 0.4), outAt(a));
    return { position, ...frameOf(look, outAt(a)) };
  }
  // Docked again with Columbia (a jump, hidden by the change of window), round to the far
  // side, and the burn home there at legs.tei.
  const aTei = 2 * Math.PI;
  if (s < legs.tei) {
    const a = aTei - 0.2 * Math.PI * (1 - (s - legs.dock) / (legs.tei - legs.dock));
    const position = atMoon(a, moonKm);
    return { position, ...frameOf(moonLookShaded(position, a, 3), outAt(a)) };
  }
  const burnRise = (t) => ((Math.min(t, legs.teiEnd) - legs.tei) / (legs.teiEnd - legs.tei)) ** 2 * 600;
  if (s < legs.teiEnd) {
    const a = aTei + slow * 4 * (s - legs.tei);
    const position = atMoon(a, moonKm + burnRise(s));
    return { position, ...frameOf(moonLookShaded(position, a, 3), outAt(a)) };
  }
  // Home: a curve from where the burn left her to the edge of the air on the Earth's day
  // side, entryKm up, going level; then down through the air, and under the parachutes.
  const RE = earth.radiusKm;
  const toSun = sun ? unit(sun.position.map((v, i) => v - earth.position[i])) : w;
  let dirE = squareTo(unit(mix(0.75, toSun, 0.65, w)), n);
  const aEnd = aTei + slow * 4 * (legs.teiEnd - legs.tei);
  const q0 = atMoon(aEnd, moonKm + 600);
  let tIn = unit(cross(n, dirE));
  if (dot(tIn, dirE.map((v, i) => earth.position[i] + v * RE - q0[i])) < 0) tIn = tIn.map((v) => -v);
  // Under the parachutes over the Pacific, in daylight (rail.splash, the way to the spot
  // from the Earth's middle at the end, set by main.js): the way in runs west to it, so that
  // the morning Sun there is behind (main.js apolloPlan).
  if (course.rail.splash) {
    const spot = course.rail.splash;
    // (Longitude grows along cross(spot, up): core/surface.js surfaceDirection.)
    const west = unit(cross([0, 1, 0], spot));
    const arcEnd = 0.204;
    dirE = unit(mix(Math.cos(arcEnd), spot, -Math.sin(arcEnd), west));
    tIn = unit(mix(Math.sin(arcEnd), spot, Math.cos(arcEnd), west));
  }
  const entryKm = 120;
  const E = earth.position.map((v, i) => v + dirE[i] * (RE + entryKm));
  const homeReach = Math.hypot(...E.map((v, i) => v - q0[i]));
  const h1 = q0.map((v, i) => v + aheadAt(aEnd)[i] * homeReach * 0.3);
  const h2 = E.map((v, i) => v - tIn[i] * homeReach * 0.4);
  const overEarth = (arc, h) => {
    const outE = unit(mix(Math.cos(arc), dirE, Math.sin(arc), tIn));
    const aheadE = unit(mix(-Math.sin(arc), dirE, Math.cos(arc), tIn));
    const position = earth.position.map((v, i) => v + outE[i] * (RE + h));
    return { position, outE, aheadE };
  };
  if (s < legs.home) {
    const x = (s - legs.teiEnd) / (legs.home - legs.teiEnd);
    // Quick off the Moon, slowing at the end to the pace of the way into the air.
    const along = smoothstep01(x);
    const position = bez(q0, h1, h2, E, along);
    const toMoonNow = unit(moon.position.map((v, i) => v - position[i]));
    const toEarthNow = toEarthFrom(position);
    let look = turnLook(toMoonNow, toEarthNow, smoothstep01((x - 0.3) / 0.3), squareTo(n, toMoonNow));
    // From the way ahead at the burn round to the Moon behind, in the first few seconds.
    const burnLook = moonLookShaded(q0, aEnd, 3);
    if (x < 0.18) look = turnLook(burnLook, look, smoothstep01(x / 0.18), outAt(aEnd));
    const fromEarth = unit(position.map((v, i) => v - earth.position[i]));
    if (x > 0.85) {
      const tangent = unit(bez(q0, h1, h2, E, Math.min(1, along + 0.001)).map((v, i) => v - position[i]));
      const level = lookAhead(position, { centre: earth.position, way: fromEarth }, tangent, 3, RE);
      look = unit(mix(1 - smooth(0.85, 1, x), look, smooth(0.85, 1, x), level));
    }
    let above = unit(mix(1 - smooth(0.6, 1, x), n, smooth(0.6, 1, x), fromEarth));
    // (Head up off the Moon at the burn, rolling to square to the plane as she turns.)
    if (x < 0.15) above = unit(mix(1 - smoothstep01(x / 0.15), outAt(aEnd), smoothstep01(x / 0.15), above));
    return { position, ...frameOf(look, above) };
  }
  if (s < legs.chute) {
    const x = (s - legs.home) / (legs.chute - legs.home);
    const e = overEarth(0.2 * (1 - (1 - x) ** 2), entryKm - 75 * smoothstep01(x));
    return { position: e.position, ...frameOf(lookAhead(e.position, { centre: earth.position, way: e.outE }, e.aheadE, 2, RE), e.outE) };
  }
  // Under the two drogues from 45 km to 3 km, then under the three mains to the sea (the
  // mains opened at about 3 km), a few metres over the water at the end.
  const x = Math.min(1, (s - legs.chute) / (legs.end - legs.chute));
  const k = 0.35;
  const hKm = x < k ? 3 + 42 * (1 - smoothstep01(x / k)) : 0.004 + 2.996 * (1 - (x - k) / (1 - k)) ** 1.4;
  const e = overEarth(0.2 + 0.004 * x, hKm);
  const over = 2 - 10 * smoothstep01(x);
  return { position: e.position, ...frameOf(lookAhead(e.position, { centre: earth.position, way: e.outE }, e.aheadE, over, RE), e.outE) };
}
// Apollo 11's launch (the user, 2026-11-19: "휴스턴에서 카운트 다운하고 출발하는 것부터
// 시작하자"; the countdown was Kennedy's, Houston took over as the tower was cleared): from
// the top of the Saturn V on the pad (rail.pad, the way to it from the Earth's middle, set by
// main.js), lying on their backs: the sky high up over the sea to the east, then pitching over
// east as it climbs to the orbit, insertKm up and 1,500 km downrange at ascent.insert.
function launchAt(course, earth, seconds, sun, w) {
  const { liftoff, insert, insertKm } = course.rail.ascent;
  const toSun = sun ? unit(sun.position.map((v, i) => v - earth.position[i])) : w;
  const pad = course.rail.pad ?? unit(mix(0.7, toSun, 0.7, w));
  // (Longitude grows along cross(pad, up): core/surface.js surfaceDirection.)
  const east = unit(cross(pad, [0, 1, 0]));
  const x = Math.min(1, Math.max(0, (seconds - liftoff) / (insert - liftoff)));
  const arc = (1500 / earth.radiusKm) * x * x;
  const h = 0.11 + insertKm * x ** 1.6;
  const up = unit(mix(Math.cos(arc), pad, Math.sin(arc), east));
  const ahead = unit(mix(-Math.sin(arc), pad, Math.cos(arc), east));
  const position = earth.position.map((v, i) => v + up[i] * (earth.radiusKm + h));
  // (Looking east or west, whichever has the Sun behind: drawn large, it fills the window.)
  const away = dot(ahead, toSun) > 0 ? ahead.map((v) => -v) : ahead;
  // (Low over the horizon: the sky drawn from the ground is blue only near it.)
  const e = rad(6 - 3 * smoothstep01(x / 0.85));
  const look = unit(mix(Math.cos(e), away, Math.sin(e), up));
  return { position, orientation: orientationFrom(look, up) };
}
const smoothstep01 = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
// Starship's booster over the Gulf of Mexico (rail.track: alt, km up; down, km east of the
// pad; tilt, degrees its nose leans from upright toward the east (on the way back, toward the
// west), each at course seconds): where it is, its nose, and the pad's own up and east.
// rail.pad: the pad (main.js starshipPlan); without it, east of the Sun's side, as for Apollo.
const linear = (marks, s) => {
  if (s <= marks[0][0]) return marks[0][1];
  for (let i = 1; i < marks.length; i++) {
    if (s < marks[i][0]) {
      const [s0, v0] = marks[i - 1];
      const [s1, v1] = marks[i];
      return v0 + (v1 - v0) * ((s - s0) / (s1 - s0));
    }
  }
  return marks[marks.length - 1][1];
};
export function starshipTrack(course, earth, seconds, sun = null) {
  const { track } = course.rail;
  const toSun = sun ? unit(sun.position.map((v, i) => v - earth.position[i])) : [1, 0, 0];
  const pad = course.rail.pad ?? toSun;
  const east = unit(cross(pad, [0, 1, 0]));
  const north = cross(east, pad);
  const down = linear(track.down, seconds);
  const arc = down / earth.radiusKm;
  const up = unit(mix(Math.cos(arc), pad, Math.sin(arc), east));
  const ahead = unit(mix(-Math.sin(arc), pad, Math.cos(arc), east));
  const position = earth.position.map((v, i) => v + up[i] * (earth.radiusKm + linear(track.alt, seconds)));
  const tilt = rad(linear(track.tilt, seconds));
  const nose = unit(mix(Math.cos(tilt), up, Math.sin(tilt), ahead));
  return { position, nose, up, ahead, north };
}
// The view from the camera on the booster: up along it (cabin booster-up) until it turns
// back after the ship has gone, then down past its grid fin to the ground it is coming back
// to (cabin booster-down), the turn between over flip seconds.
function starshipAt(course, earth, seconds, sun) {
  const { position, nose, up, ahead, north } = starshipTrack(course, earth, seconds, sun);
  const hs = course.rail.hotStage;
  // Up along it, from a little to its side (the camera is on its flank), at a point a little
  // way up the ship sitting on it, the booster's axis upright in the view (render/craft.js
  // draws the ship there, main.js starshipStep).
  const eye = position.map((n, i) => n - north[i] * hs.sideKm);
  const aimAt = position.map((n, i) => n + nose[i] * (hs.nearKm + hs.aimKm));
  const upView = unit(aimAt.map((n, i) => n - eye[i]));
  // Down past the fin: 30 degrees off straight down, toward the coast it is coming back to,
  // so the ground is seen to grow as it falls (the user, 2026-11-22: was 60, the ground
  // seemed not to move: "지표가 왜 안 움직여", "가+나로 만들어").
  const toward = ahead.map((v) => -v);
  const downView = unit(mix(-Math.cos(rad(30)), up, Math.sin(rad(30)), toward));
  const x = smoothstep01((seconds - 176) / 12);
  let look = unit(mix(1 - x, upView, x, downView));
  let screenUp = x < 0.5 ? squareTo(nose, look) : squareTo(toward, look);
  // Falling, the booster sways as its grid fins steer it, and slowly rolls a little each
  // way: a few slow waves of yaw, pitch and roll, growing in as it turns down.
  if (x > 0) {
    const s = seconds;
    const yaw = rad(3.5 * Math.sin(s * 0.53) + 1.5 * Math.sin(s * 1.31 + 1)) * x;
    const pitch = rad(2.5 * Math.sin(s * 0.71 + 2) + 1 * Math.sin(s * 1.7)) * x;
    const roll = rad(14 * Math.sin(s * 0.11) + 3 * Math.sin(s * 0.47 + 0.5)) * x;
    const side = cross(look, screenUp);
    look = unit(look.map((n, i) => n + side[i] * Math.tan(yaw) + screenUp[i] * Math.tan(pitch)));
    const side2 = cross(look, screenUp);
    screenUp = squareTo(mix(Math.cos(roll), screenUp, Math.sin(roll), side2), look);
  }
  return { position: x < 0.5 ? eye : position, orientation: orientationFrom(look, screenUp) };
}
// A value along [[seconds, value], ...], eased between the marks, held before and after.
function eased(marks, s) {
  if (s <= marks[0][0]) return marks[0][1];
  for (let i = 1; i < marks.length; i++) {
    const [s1, v1] = marks[i];
    if (s < s1) {
      const [s0, v0] = marks[i - 1];
      return v0 + (v1 - v0) * smoothstep01((s - s0) / (s1 - s0));
    }
  }
  return marks[marks.length - 1][1];
}

// Discovery backing away from Hubble: she stands above and behind it (the Earth below it
// in the view, its horizon over it), from nearKm to farKm on a slow curve, swinging a
// little round it; after turnS she turns to the horizon ahead along the way east.
function shuttleAt(course, earth, hubble, seconds, sun) {
  const { nearKm, farKm, turnS } = course.rail;
  const s = Math.max(0, seconds);
  const up = unit(hubble.position.map((v, i) => v - earth.position[i]));
  // East or west, whichever looks away from the Sun (drawn large, it would fill the view).
  const eastward = unit(cross([0, 1, 0], up));
  const sunWay = sun ? sun.position.map((v, i) => v - hubble.position[i]) : [0, 0, 0];
  const east = dot(eastward, sunWay) > 0 ? eastward.map((v) => -v) : eastward;
  const north = cross(up, east);
  const away = smoothstep01((s - 40) / (course.lapS - 40));
  // (rail.kmAt: [seconds, km] the distance instead, eased between, for McCandless's flight out and back.)
  // (Let go at 0 s, Hubble drifts off a little before she backs away.)
  const km = course.rail.kmAt ? eased(course.rail.kmAt, s) : nearKm * (farKm / nearKm) ** away * (1 + 0.3 * smoothstep01(s / 40));
  const az = rad(-25 + 50 * smoothstep01(s / course.lapS));
  const back = mix(-Math.cos(az), east, Math.sin(az), north);
  const el = rad(35);
  const offset = mix(Math.cos(el), back, Math.sin(el), up);
  const position = hubble.position.map((v, i) => v + offset[i] * km);
  const toHubble = unit(hubble.position.map((v, i) => v - position[i]));
  const r = Math.hypot(...position.map((v, i) => v - earth.position[i]));
  // (The horizon up in the upper windows of the drawn flight deck, out of the bars.)
  const dip = Math.acos(earth.radiusKm / r) + rad(12);
  const out = unit(position.map((v, i) => v - earth.position[i]));
  const ahead = squareTo(east, out);
  const level = mix(Math.cos(dip), ahead, -Math.sin(dip), out);
  const turn = smoothstep01((s - turnS) / 60);
  // Hubble in the upper right window, not behind the bars in the middle of the drawing:
  // she looks a little below and left of it.
  const sr = unit(cross(out, toHubble));
  const su = cross(toHubble, sr);
  const [offUp, offSide] = course.rail.aimOff ?? [0.3, 0.17];
  const aimed = unit(toHubble.map((v, i) => v - offUp * su[i] - offSide * sr[i]));
  const look = turn > 0 ? turnLook(aimed, level, turn, out) : aimed;
  return { position, orientation: orientationFrom(look, out) };
}

// McCandless flying himself (main.js mmuFly): where he floats, given as the way from
// Challenger (km), and looking at her, his head up away from the Earth.
export function mmuFlyAt(earth, hubble, rel) {
  const position = hubble.position.map((v, i) => v + rel[i]);
  const out = unit(position.map((v, i) => v - earth.position[i]));
  return { position, orientation: orientationFrom(unit(rel.map((v) => -v)), out) };
}

// McCandless's course before he is in his helmet (seconds < 0), the way the user drew it
// (2026-11-20): Challenger far off, near until it is as in his own photo of it, its bay
// opening (the pictures change, rail.craftPhotos), he coming out of it, the eye going round
// to him floating alone over the Earth, then (under the photo of his visor) into his helmet,
// where shuttleAt takes over at 0 s from where he floats.
function mmuFrame(earth, hubble, sun) {
  const up = unit(hubble.position.map((v, i) => v - earth.position[i]));
  const eastward = unit(cross([0, 1, 0], up));
  const sunWay = sun ? sun.position.map((v, i) => v - hubble.position[i]) : [0, 0, 0];
  const east = dot(eastward, sunWay) > 0 ? eastward.map((v) => -v) : eastward;
  const north = cross(up, east);
  const az = rad(-25);
  const back = mix(-Math.cos(az), east, Math.sin(az), north);
  const el = rad(35);
  const offset = mix(Math.cos(el), back, Math.sin(el), up);
  const side = unit(cross(up, back));
  return { up, offset, back, side };
}
const along = (a, b, x) => a.map((n, i) => n + (b[i] - n) * x);
// How the 3D Challenger lies (render/challenger3d.js): her open bay toward the
// side the eye first comes from, which is also the way McCandless leaves it, her nose
// across the view and tipped `noseDeg` up it, as in his photo of her (S84-27020).
export function mmuShipFacing(course, earth, hubble, sun) {
  const f = mmuFrame(earth, hubble, sun);
  const bay = f.offset;
  const lift = unit(f.up.map((v, i) => v - bay[i] * dot(f.up, bay)));
  const tip = rad(course.rail.noseDeg ?? 35);
  return { forward: unit(mix(Math.cos(tip), f.side, Math.sin(tip), lift)), up: bay };
}
// Where McCandless floats (km), or null while he is in the bay or the view is his own.
export function mmuFigure(course, earth, hubble, sun, seconds) {
  const [from, to] = course.rail.outS;
  if (seconds < from || seconds >= 0) return null;
  const f = mmuFrame(earth, hubble, sun);
  const startKm = course.rail.figureEndKm ?? course.rail.kmAt[0][1];
  const x = smoothstep01((seconds - from) / (to - from));
  return hubble.position.map((v, i) => v + f.offset[i] * (0.6 + (startKm - 0.6) * x));
}
function mmuAt(course, earth, hubble, seconds, sun) {
  const f = mmuFrame(earth, hubble, sun);
  const [farS, nearS] = course.rail.nearS;
  const [outFrom, outTo] = course.rail.outS;
  const [roundFrom, roundTo] = course.rail.roundS;
  const startKm = course.rail.kmAt[0][1];
  const he = mmuFigure(course, earth, hubble, sun, Math.max(outFrom, Math.min(-1e-6, seconds))) ?? hubble.position;
  // Far, coming near Challenger, from his side of it.
  const d = eased([[farS, course.rail.farOutKm], [nearS, course.rail.nearOutKm]], seconds);
  const byShip = hubble.position.map((v, i) => v + f.offset[i] * d);
  // Round to him: beside him and a little above, looking down past him to the Earth.
  const dip = rad(10);
  const beside = mix(Math.cos(dip), f.side, Math.sin(dip), f.up);
  const byHim = he.map((v, i) => v + beside[i] * course.rail.figureOutKm);
  const go = smoothstep01((seconds - roundFrom) / (roundTo - roundFrom));
  const position = along(byShip, byHim, go);
  // Looking at Challenger, then at him as he comes out.
  const target = seconds < outFrom ? hubble.position : along(hubble.position, he, smoothstep01((seconds - outFrom) / (outTo - outFrom)));
  const look = unit(target.map((v, i) => v - position[i]));
  const out = unit(position.map((v, i) => v - earth.position[i]));
  return { position, orientation: orientationFrom(look, out) };
}

// The orbital sunrise's round: from midnight (0 s) toward the Sun's side, square to the
// Sun's pole, looking ahead.
function orbitAt(course, body, sun, seconds) {
  const { highKm, lookDeg } = course.rail;
  const frame = sunFrame(body.position, sun.position);
  const night = frame.toSun.map((n) => -n);
  const turn = (2 * Math.PI * seconds) / course.lapS;
  const out = mix(Math.cos(turn), night, Math.sin(turn), frame.aside);
  const ahead = mix(-Math.sin(turn), night, Math.cos(turn), frame.aside);
  const position = body.position.map((n, i) => n + out[i] * (body.radiusKm + highKm));
  const look = mix(Math.cos(rad(lookDeg)), ahead, -Math.sin(rad(lookDeg)), out);
  return { position, orientation: orientationFrom(look, out) };
}

// Where a round starts and the slide that carries her along it, with the bodies where
// they are now. ringNormal: of the body, for a round kept to its rings.
export function courseStart(course, body, sun, ringNormal = null, moon = null, hubble = null, earth = null) {
  if (course.rail) return { ...railAt(course, body, sun, course.rail.startS, moon, hubble, earth), slide: {} };
  const frame = sunFrame(body.position, sun.position);
  const { from, along } = roundOf(course, frame, ringNormal);
  const km = course.radii * body.radiusKm;
  const looking = from.map((n) => -n);
  const normal = cross(from, along);
  const roll = rad(course.rollDeg ?? 0);
  const above = mix(Math.cos(roll), normal, Math.sin(roll), cross(looking, normal));
  const stand = {
    position: body.position.map((n, i) => n + from[i] * km),
    orientation: orientationFrom(mix(Math.cos(DIP), looking, -Math.sin(DIP), above), above),
  };
  const speed = (2 * Math.PI * km) / course.lapS;
  const side = dot(along, right(stand.orientation)) * speed;
  const rise = dot(along, up(stand.orientation)) * speed;
  return { ...stand, slide: { sideSpeed: Math.abs(side), sideSign: side < 0 ? -1 : 1, riseSpeed: Math.abs(rise), riseSign: rise < 0 ? -1 : 1 } };
}
