import { named } from './i18n.js';
import { spinOf, surfaceDirection } from './surface.js';
import { t } from './i18n.js';
import { RED_SPOT, redSpotLonDeg } from './vista.js';

// Story places: spots where something real happened. Reaching one logs it in the
// journal and tells its story. Each is added by hand.
//   surface: land on the body within withinKm of the spot (east longitude, north latitude)
//   land: touch the body anywhere
//   near: come within withinKm of the target's surface (a body or a spacecraft)
//   far: go at least beyondKm from the target's centre
export const STORIES = [
  {
    id: 'apollo11', name: t('아폴로 11호 착륙지'), nameEn: 'Apollo 11', year: 1969,
    type: 'surface', body: 'moon', latDeg: 0.674, lonDeg: 23.473, withinKm: 150,
    hint: t('달 고요의 바다(북위 0.7도, 동경 23.5도) 150km 안에 내려앉기'),
    text: t('1969년 7월 20일, 닐 암스트롱과 버즈 올드린이 이곳에 내려 21시간 36분 머물렀습니다.'),
  },
  {
    id: 'viking1', name: t('바이킹 1호 착륙지'), nameEn: 'Viking 1', year: 1976,
    type: 'surface', body: 'mars', latDeg: 22.27, lonDeg: -47.95, withinKm: 150,
    hint: t('화성 크리세 평원(북위 22.3도, 서경 48도) 150km 안에 내려앉기'),
    text: t('1976년 7월 20일 화성에 내려 처음으로 표면 사진을 보내고, 6년 넘게 일했습니다.'),
  },
  {
    id: 'huygens', name: t('하위헌스 착륙지'), nameEn: 'Huygens', year: 2005,
    type: 'surface', body: 'titan', latDeg: -10.57, lonDeg: 167.66, withinKm: 150,
    hint: t('타이탄(남위 10.6도, 서경 192.3도) 150km 안에 내려앉기'),
    text: t('2005년 1월 14일 타이탄에 내렸습니다. 지구에서 가장 먼 곳에 내린 착륙선입니다.'),
  },
  {
    id: 'cassini', name: t('카시니의 마지막 돌입'), nameEn: 'Cassini', year: 2017,
    type: 'land', body: 'saturn',
    hint: t('토성의 구름 꼭대기에 닿기'),
    text: t('13년 동안 토성을 돈 카시니는 2017년 9월 15일 토성 대기로 뛰어들어 타 버렸습니다.'),
  },
  {
    id: 'newHorizons', name: t('뉴허라이즌스의 최근접'), nameEn: 'New Horizons', year: 2015,
    type: 'near', target: 'pluto', withinKm: 12500,
    hint: t('명왕성 표면 12,500km 안을 지나기'),
    text: t('2015년 7월 14일, 9년 반을 날아온 뉴허라이즌스가 명왕성을 12,500km 거리로 스쳐 갔습니다.'),
  },
  {
    id: 'giotto', name: t('지오토의 혜성 통과'), nameEn: 'Giotto', year: 1986,
    type: 'near', target: 'halley', withinKm: 600,
    hint: t('핼리 혜성의 핵 600km 안을 지나기'),
    text: t('1986년 3월 14일 지오토가 핼리의 핵을 596km 거리에서 지나며 혜성 핵을 처음으로 또렷하게 찍었습니다.'),
  },
  {
    id: 'voyager1', name: t('보이저 1호의 길'), nameEn: 'Voyager 1', year: 2012,
    type: 'near', target: 'voyager1', withinKm: 5000,
    hint: t('보이저 1호 5,000km 안까지 따라가기'),
    text: t('1977년 떠난 보이저 1호는 2012년 8월 태양권을 벗어나 별 사이 공간에 들어섰습니다.'),
  },
  // The photograph Voyager 1 took looking back from 6 billion km. Distances between
  // bodies are a hundredth of the real ones here, so that is 60 million km: about as
  // far from Earth as Pluto's orbit.
  {
    id: 'paleBlueDot', name: t('창백한 푸른 점'), nameEn: 'Pale Blue Dot', year: 1990,
    type: 'far', target: 'earth', beyondKm: 6e7,
    hint: t('지구에서 6,000만km 넘게 멀어지기 (실제 거리로 60억km, 명왕성 궤도쯤)'),
    text: t('1990년 2월 14일 보이저 1호가 60억km 밖에서 돌아본 지구는 한 픽셀도 안 되는 푸른 점이었습니다.'),
  },
  // Dokdo, in the East Sea. The map shows 10 km per pixel, so the island cannot be
  // seen on it; a drawing of the islets stands there instead (render/craft.js createDokdo).
  {
    id: 'dokdo', name: t('독도'), nameEn: 'Dokdo',
    type: 'surface', body: 'earth', latDeg: 37.2417, lonDeg: 131.8667, withinKm: 40,
    hint: t('지구 동해의 독도(북위 37.2도, 동경 131.9도) 40km 안에 내려앉기'),
    text: t('대한민국의 가장 동쪽 섬입니다. 울릉도에서 87.4km 떨어져 있고, 동도와 서도와 89개의 바위섬으로 이루어져 있습니다.'),
  },
];

// Landers and rovers still standing where they came down (or, for Luna 2, where it hit):
// [id, name, nameEn, year, latDeg, east lonDeg, the place's name, story].
const MOON_LANDINGS = [
  ['luna2', t('루나 2호 충돌지'), 'Luna 2', 1959, 29.1, 0.0, t('비의 바다 동쪽'), t('1959년 9월 14일 소련의 루나 2호가 이곳에 부딪혔습니다. 사람이 만든 것이 처음으로 다른 천체에 닿았습니다.')],
  ['luna9', t('루나 9호 착륙지'), 'Luna 9', 1966, 7.08, -64.37, t('폭풍의 대양 서쪽'), t('1966년 2월 3일 처음으로 달에 부드럽게 내려 표면 사진을 보냈습니다. 달이 먼지 늪이 아님을 알렸습니다.')],
  ['surveyor1', t('서베이어 1호 착륙지'), 'Surveyor 1', 1966, -2.474, -43.339, t('폭풍의 대양'), t('1966년 6월 미국이 처음으로 달에 부드럽게 내린 착륙선입니다. 사진 1만 1천 장을 보냈습니다.')],
  ['surveyor7', t('서베이어 7호 착륙지'), 'Surveyor 7', 1968, -40.981, -11.513, t('티코 분화구 북쪽'), t('1968년 1월 서베이어의 마지막 착륙선이 티코 분화구 가장자리에 내려 고지대의 흙을 분석했습니다.')],
  ['apollo12', t('아폴로 12호 착륙지'), 'Apollo 12', 1969, -3.0124, -23.4216, t('폭풍의 대양'), t('1969년 11월, 2년 반 전에 내린 서베이어 3호 곁 160m쯤에 내려 그 부품을 떼어 지구로 가져왔습니다.')],
  ['luna16', t('루나 16호 착륙지'), 'Luna 16', 1970, -0.5137, 56.3638, t('풍요의 바다'), t('1970년 9월 사람 없이 달의 흙 101g을 떠서 지구로 가져온 첫 탐사선입니다.')],
  ['lunokhod1', t('루노호트 1호'), 'Lunokhod 1', 1970, 38.2378, -35.0017, t('비의 바다'), t('1970년 11월 루나 17호가 내려놓은 첫 달 탐사차입니다. 바퀴 여덟으로 열 달 동안 10.5km를 달렸습니다.')],
  ['apollo14', t('아폴로 14호 착륙지'), 'Apollo 14', 1971, -3.6453, -17.4714, t('프라 마우로'), t('1971년 2월 앨런 셰퍼드가 이곳에서 골프공 두 개를 쳤습니다. 손수레를 끌고 돌 43kg을 모았습니다.')],
  ['apollo15', t('아폴로 15호 착륙지'), 'Apollo 15', 1971, 26.1322, 3.6339, t('해들리 열구'), t('1971년 7월 처음으로 월면차를 몰았습니다. 깃털과 망치를 함께 떨어뜨려 동시에 닿는 것을 보였습니다.')],
  ['apollo16', t('아폴로 16호 착륙지'), 'Apollo 16', 1972, -8.973, 15.5002, t('데카르트 고지'), t('1972년 4월 달의 고지대에 내린 하나뿐인 아폴로입니다. 월면차로 27km를 달렸습니다.')],
  ['apollo17', t('아폴로 17호 착륙지'), 'Apollo 17', 1972, 20.1908, 30.7717, t('타우루스-리트로 계곡'), t('1972년 12월 사람이 마지막으로 달을 걸은 곳입니다. 지질학자 슈미트가 주황색 흙을 찾았습니다.')],
  ['lunokhod2', t('루노호트 2호'), 'Lunokhod 2', 1973, 25.85, 30.45, t('르 모니에 분화구'), t('1973년 1월 루나 21호가 내려놓은 탐사차입니다. 넉 달 동안 39km를 달려 40년 넘게 기록을 지켰습니다.')],
  ['luna24', t('루나 24호 착륙지'), 'Luna 24', 1976, 12.7145, 62.2129, t('위난의 바다'), t('1976년 8월 달 흙 170g을 가져온 소련의 마지막 달 탐사선입니다. 그 뒤 37년 동안 아무도 달에 내리지 않았습니다.')],
  ['change3', t('창어 3호 착륙지'), "Chang'e 3", 2013, 44.1214, -19.5116, t('비의 바다 북쪽'), t('2013년 12월 중국의 창어 3호가 탐사차 위투(옥토끼)와 함께 내렸습니다. 37년 만의 달 착륙입니다.')],
  ['change4', t('창어 4호 착륙지'), "Chang'e 4", 2019, -45.4446, 177.5991, t('뒷면 폰 카르만 분화구'), t('2019년 1월 3일 처음으로 달의 뒷면에 내렸습니다. 탐사차 위투 2호가 함께 갔습니다.')],
  ['change5', t('창어 5호 착륙지'), "Chang'e 5", 2020, 43.0576, -51.9161, t('폭풍의 대양 북쪽'), t('2020년 12월 달 흙 1,731g을 지구로 가져왔습니다. 44년 만의 달 시료입니다.')],
  ['chandrayaan3', t('찬드라얀 3호 착륙지'), 'Chandrayaan-3', 2023, -69.373, 32.319, t('남극 가까이'), t('2023년 8월 23일 인도의 비크람 착륙선이 달 남극 가까이에 처음 내렸습니다. 탐사차 프라그얀이 함께 갔습니다.')],
  ['slim', t('슬림 착륙지'), 'SLIM', 2024, -13.316, 25.251, t('시오리 분화구'), t('2024년 1월 일본의 슬림이 목표 100m 안에 내렸습니다. 엔진 하나가 떨어져 코를 박은 채로 섰습니다.')],
  ['odysseus', t('오디세우스 착륙지'), 'Odysseus', 2024, -80.13, 1.44, t('남극 말라퍼트 A 분화구'), t('2024년 2월 민간 기업이 만든 착륙선이 처음으로 달에 내렸습니다. 다리가 걸려 옆으로 누웠습니다.')],
  ['change6', t('창어 6호 착륙지'), "Chang'e 6", 2024, -41.6385, -153.9852, t('뒷면 아폴로 분지'), t('2024년 6월 달 뒷면의 흙 1,935g을 처음으로 지구에 가져왔습니다.')],
  ['blueGhost', t('블루 고스트 착륙지'), 'Blue Ghost', 2025, 18.56, 61.81, t('위난의 바다'), t('2025년 3월 2일 민간 착륙선으로는 처음 똑바로 서서 내려, 2주 동안 일하고 달의 일몰을 찍었습니다.')],
];
const MARS_LANDINGS = [
  ['mars3', t('마스 3호 착륙지'), 'Mars 3', 1971, -45, -158, t('남쪽 고지대'), t('1971년 12월 2일 소련의 마스 3호가 화성에 처음 부드럽게 내렸습니다. 신호는 20초도 안 되어 끊겼습니다.')],
  ['viking2', t('바이킹 2호 착륙지'), 'Viking 2', 1976, 47.64, 134.29, t('유토피아 평원'), t('1976년 9월 3일 내려 아침마다 땅에 서리가 끼는 것을 찍었습니다. 3년 7개월 일했습니다.')],
  ['pathfinder', t('패스파인더 착륙지'), 'Pathfinder', 1997, 19.13, -33.22, t('아레스 계곡'), t('1997년 7월 4일 공기 주머니에 싸여 튀며 내렸습니다. 첫 화성 탐사차 소저너가 83일 동안 돌아다녔습니다.')],
  ['beagle2', t('비글 2호 착륙지'), 'Beagle 2', 2003, 11.53, 90.43, t('이시디스 평원'), t('2003년 성탄절에 내린 영국 착륙선입니다. 소식이 끊겼다가 11년 뒤 사진에서 태양전지판이 덜 펴진 채 발견됐습니다.')],
  ['spirit', t('스피릿'), 'Spirit', 2004, -14.5684, 175.4726, t('구세프 분화구'), t('2004년 1월 내린 탐사차입니다. 90일 임무였으나 6년을 일하다 모래에 빠져 멈췄습니다.')],
  ['opportunity', t('오퍼튜니티'), 'Opportunity', 2004, -1.9462, -5.5266, t('메리디아니 평원'), t('90일 임무로 왔다가 14년 동안 45km를 달렸습니다. 2018년 먼지 폭풍 속에서 교신이 끊겼습니다.')],
  ['phoenix', t('피닉스 착륙지'), 'Phoenix', 2008, 68.22, -125.7, t('북극 평원'), t('2008년 5월 화성 북극 가까이 내려 흙 밑의 얼음을 파냈습니다. 겨울이 오자 얼어붙어 멈췄습니다.')],
  ['curiosity', t('큐리오시티'), 'Curiosity', 2012, -4.5895, 137.4417, t('게일 분화구'), t('2012년 8월 자동차만 한 탐사차가 줄에 매달려 내렸습니다. 지금도 샤프산을 오르고 있습니다.')],
  ['insight', t('인사이트 착륙지'), 'InSight', 2018, 4.5024, 135.6234, t('엘리시움 평원'), t('2018년 11월 내려 화성의 지진 1,300번을 듣고 속을 쟀습니다. 4년 뒤 먼지에 덮여 멈췄습니다.')],
  ['perseverance', t('퍼서비어런스'), 'Perseverance', 2021, 18.4447, 77.4508, t('예제로 분화구'), t('2021년 2월 옛 호수 바닥에 내려 돌 시료를 모으고 있습니다. 헬리콥터 인저뉴어티가 72번 날았습니다.')],
  ['zhurong', t('주룽'), 'Zhurong', 2021, 25.066, 109.925, t('유토피아 평원 남쪽'), t('2021년 5월 중국의 첫 화성 탐사차 주룽이 내렸습니다. 1년 동안 1.9km를 달린 뒤 겨울잠에서 깨지 못했습니다.')],
];

const degrees = (value, plus, minus) => t`${value < 0 ? minus : plus} ${Math.abs(value).toFixed(1)}도`;
function landing(body, bodyName, [id, name, nameEn, year, latDeg, lonDeg, place, text]) {
  return {
    id, name, nameEn, year, type: 'surface', body, latDeg, lonDeg, withinKm: 150,
    hint: t`${bodyName} ${place}(${degrees(latDeg, t('북위'), t('남위'))}, ${degrees(lonDeg, t('동경'), t('서경'))}) 150km 안에 내려앉기`,
    text,
  };
}
STORIES.push(
  ...MOON_LANDINGS.map((row) => landing('moon', t('달'), row)),
  ...MARS_LANDINGS.map((row) => landing('mars', t('화성'), row)),
);

// Famous places on the Moon and Mars themselves: craters, seas, mountains. No machine
// stands there, so they get a label and a story but no model (landmark: true).
// [id, name, nameEn, latDeg, east lonDeg, withinKm, story].
const MOON_LANDMARKS = [
  ['tycho', t('티코 분화구'), 'Tycho', -43.31, -11.36, 150, t('1억 800만 년 전에 생긴 지름 85km 분화구입니다. 보름달에 사방으로 뻗은 흰 빛줄기가 여기서 나옵니다.')],
  ['copernicus', t('코페르니쿠스 분화구'), 'Copernicus', 9.62, -20.08, 150, t('지름 93km, 깊이 3.8km의 분화구입니다. 계단처럼 층진 벽과 가운데 봉우리가 뚜렷합니다.')],
  ['tranquillitatis', t('고요의 바다'), 'Mare Tranquillitatis', 8.5, 31.4, 200, t('용암이 굳어 생긴 어두운 평원입니다. 1969년 사람이 처음 달에 내린 곳이 이 바다의 남서쪽입니다.')],
  ['imbrium', t('비의 바다'), 'Mare Imbrium', 32.8, -15.6, 200, t('39억 년 전 큰 충돌로 생긴 지름 1,100km 분지에 용암이 찬 곳입니다. 달 앞면의 둥근 바다 가운데 가장 큽니다.')],
  ['procellarum', t('폭풍의 대양'), 'Oceanus Procellarum', 18.4, -57.4, 200, t('달에서 가장 넓은 바다로 남북으로 2,500km가 넘습니다. 달의 바다 가운데 홀로 대양이라 불립니다.')],
  ['aitken', t('남극-에이트켄 분지'), 'South Pole-Aitken', -53, -169, 300, t('지름 약 2,500km, 깊이 8km로 달에서 가장 크고 오래된 충돌 분지입니다. 달 뒷면 남쪽을 거의 다 차지합니다.')],
  ['shackleton', t('섀클턴 분화구'), 'Shackleton', -89.67, 129.78, 150, t('달 남극에 있는 지름 21km 분화구입니다. 바닥에 햇빛이 한 번도 들지 않아 얼음이 있을 것으로 봅니다.')],
  ['apennines', t('아펜니노 산맥'), 'Montes Apenninus', 18.9, -3.7, 150, t('비의 바다 가장자리를 따라 600km 뻗은 산맥입니다. 가장 높은 하위헌스산은 5,500m입니다.')],
  ['alpineValley', t('알프스 계곡'), 'Vallis Alpes', 48.5, 3.2, 150, t('알프스 산맥을 가로지르는 길이 166km, 폭 10km의 곧은 골짜기입니다.')],
  ['straightWall', t('직선벽'), 'Rupes Recta', -21.8, -7.8, 150, t('길이 110km, 높이 약 300m의 곧은 단층 절벽입니다. 태양이 낮게 비치면 검은 선으로 보입니다.')],
  ['moscoviense', t('모스크바의 바다'), 'Mare Moscoviense', 27.3, 147.9, 200, t('달 뒷면에 드문 바다입니다. 1959년 루나 3호가 처음 찍은 뒷면 사진에서 발견되어 이름이 붙었습니다.')],
  ['tsiolkovskiy', t('치올콥스키 분화구'), 'Tsiolkovskiy', -20.4, 129.1, 150, t('달 뒷면에서 가장 눈에 띄는 분화구입니다. 지름 185km 바닥에 검은 용암이 차 있고 가운데 봉우리가 솟아 있습니다.')],
  // More of the near side, the face seen from Earth.
  ['serenitatis', t('맑음의 바다'), 'Mare Serenitatis', 28.0, 17.5, 200, t('지름 670km쯤의 둥근 바다입니다. 지구에서 보면 달 토끼의 몸통 자리입니다. 아폴로 17호가 그 가장자리에 내렸습니다.')],
  ['crisium', t('위난의 바다'), 'Mare Crisium', 17.0, 59.1, 200, t('다른 바다와 떨어져 홀로 있는 지름 550km쯤의 둥근 바다입니다. 달 동쪽 가장자리에 있어 맨눈으로도 보입니다.')],
  ['plato', t('플라톤 분화구'), 'Plato', 51.6, -9.4, 150, t('지름 100km쯤의 분화구입니다. 바닥을 용암이 매끈하게 채워, 밝은 산맥 사이의 검은 호수처럼 보입니다.')],
  ['aristarchus', t('아리스타르코스 분화구'), 'Aristarchus', 23.7, -47.4, 150, t('달 앞면에서 가장 밝은 곳입니다. 지름 40km의 젊은 분화구로, 둘레보다 두 배쯤 밝게 빛납니다.')],
  // (Not 'kepler': that is the space telescope's id, and labels are kept by id.)
  ['keplerCrater', t('케플러 분화구'), 'Kepler', 8.1, -38.0, 150, t('폭풍의 대양과 섬들의 바다 사이에 있는 지름 30km쯤의 분화구입니다. 밝은 빛줄기가 300km 넘게 뻗어 있습니다.')],
  ['clavius', t('클라비우스 분화구'), 'Clavius', -58.4, -14.4, 150, t('지름 231km로 달 앞면에서 손꼽히게 큰 분화구입니다. 2020년 이곳의 햇빛 드는 땅에서 물 분자가 확인됐습니다.')],
  ['iridum', t('무지개의 만'), 'Sinus Iridum', 44.1, -31.5, 150, t('비의 바다 북서쪽에 반달 모양으로 파인 지름 250km쯤의 만입니다. 쥐라 산맥이 둥글게 둘러싸고 있습니다.')],
  ['reinerGamma', t('라이너 감마'), 'Reiner Gamma', 7.5, -59.0, 150, t('폭풍의 대양에 그려진 길이 70km쯤의 밝은 소용돌이 무늬입니다. 높낮이가 없는 평지에 색만 다릅니다.')],
];
// The sights of Mars: its volcanoes, canyon, basins and ice caps.
const MARS_LANDMARKS = [
  ['olympus', t('올림푸스산'), 'Olympus Mons', 18.65, -133.8, 300, t('높이 22km, 지름 600km쯤의 화산입니다. 에베레스트의 두 배 반 높이로, 태양계에서 알려진 가장 큰 화산입니다.')],
  ['marineris', t('마리너 계곡'), 'Valles Marineris', -13.9, -59.2, 300, t('길이 4,000km, 깊이 7km의 협곡입니다. 화성 둘레의 5분의 1을 가로지르고, 그랜드 캐니언보다 아홉 배 깁니다.')],
  ['tharsis', t('타르시스 세 화산'), 'Tharsis Montes', 1.48, -112.96, 200, t('높이 14 → 18km의 화산 셋이 700km 간격으로 한 줄로 서 있습니다. 가운데 파보니스산은 적도 위에 있습니다.')],
  ['hellas', t('헬라스 분지'), 'Hellas Planitia', -42.4, 70.5, 300, t('지름 2,300km, 깊이 7km의 충돌 분지입니다. 화성에서 가장 낮은 곳이고, 바닥의 기압은 평균의 두 배쯤입니다.')],
  ['northCap', t('북극관'), 'Planum Boreum', 87.0, 0.0, 300, t('지름 1,000km쯤의 얼음 모자입니다. 두께 2km의 물 얼음 위에, 겨울마다 드라이아이스가 1m쯤 덮입니다.')],
  ['southCap', t('남극관'), 'Planum Australe', -87.0, 160.0, 300, t('화성 남극의 얼음 모자입니다. 물 얼음 위에 드라이아이스가 덮여 있고, 그 층은 여름에도 다 사라지지 않습니다.')],
  ['korolev', t('코롤료프 분화구'), 'Korolev', 72.77, 164.58, 150, t('지름 82km의 분화구에 두께 1.8km의 물 얼음이 한 해 내내 녹지 않고 차 있습니다.')],
  ['cydonia', t('시도니아의 얼굴'), 'Cydonia', 40.75, -9.46, 150, t('1976년 바이킹 1호의 사진에서 사람 얼굴처럼 보인 길이 2km쯤의 언덕입니다. 뒤에 또렷한 사진으로 보니 평범한 언덕이었습니다.')],
  ['syrtis', t('시르티스 메이저'), 'Syrtis Major', 8.4, 69.5, 300, t('1659년 하위헌스가 망원경으로 보고 그린, 다른 행성의 지형으로는 처음 기록된 곳입니다. 어두운 현무암 화산 지대입니다.')],
];
const landmark = (body, bodyName) => ([id, name, nameEn, latDeg, lonDeg, withinKm, text]) => ({
  id, name, nameEn, type: 'surface', body, latDeg, lonDeg, withinKm, landmark: true,
  hint: t`${bodyName} ${name}(${degrees(latDeg, t('북위'), t('남위'))}, ${degrees(lonDeg, t('동경'), t('서경'))}) ${withinKm}km 안에 내려앉기`,
  text,
});
STORIES.push(...MOON_LANDMARKS.map(landmark('moon', t('달'))), ...MARS_LANDMARKS.map(landmark('mars', t('화성'))));

// Rosetta flew beside 67P for two years and set Philae down on it.
STORIES.push({
  id: 'rosetta', name: t('로제타와 필레'), nameEn: 'Rosetta', year: 2014,
  type: 'near', target: 'churyumov', withinKm: 300,
  hint: t('추류모프-게라시멘코 혜성의 핵 300km 안을 지나기'),
  text: t('2014년 11월 12일 로제타의 착륙선 필레가 이 혜성에 내렸습니다. 혜성에 내린 첫 탐사선입니다.'),
});

// Twenty places beyond the Moon and Mars (docs/이야기-장소-추가-20.md). lonDeg is the
// longitude on the body's map as the game draws it: the maps of Pluto and Ceres are
// centred on longitude 180, so 180 is taken off the real east longitude there (the hint
// gives the real one). Jupiter, Saturn and Neptune have no ground: the place is a spot
// on the cloud tops, which turns with the planet. Neptune's dark spot is where the map
// shows it.
const where = (latDeg, lonDeg) => `${degrees(latDeg, t('북위'), t('남위'))}, ${degrees(lonDeg, t('동경'), t('서경'))}`;
// On a planet of gas there is nothing to land on and no fixed longitude: the hint says so.
const CLOUD_HINTS = {
  shoemakerLevy: t('목성 남반구(남위 44도) 구름 꼭대기의 충돌 자리 20,000km 안에 닿기'),
  hexagon: t('토성 북극(북위 78도) 구름 꼭대기의 육각형 15,000km 안에 닿기'),
  galileoProbe: t('목성 적도 조금 위(북위 6.5도) 구름 꼭대기의 돌입 자리 20,000km 안에 닿기'),
  greatDarkSpot: t('해왕성 남반구 구름 꼭대기의 검은 점 10,000km 안에 닿기'),
  greatRedSpot: t('목성 남반구(남위 21도) 구름 꼭대기의 붉은 폭풍 20,000km 안에 닿기'),
  whiteSpot: t('토성 북반구(북위 35도) 구름 꼭대기의 하얀 폭풍 15,000km 안에 닿기'),
};
const FAR_PLACES = [
  ['pele', t('이오의 펠레 화산'), 'Pele', 1979, 'io', t('이오'), -18.7, 104.7, 104.7, 300, true,
    t('1979년 3월 보이저 1호가 이오에서 솟는 연기를 찍었습니다. 지구 밖에서 처음 찾은 활화산입니다.')],
  ['tigerStripes', t('엔셀라두스의 호랑이 줄무늬'), 'Tiger Stripes', 2005, 'enceladus', t('엔셀라두스'), -84, 0, 0, 150, true,
    t('2005년 카시니가 남극의 네 줄 균열에서 물과 얼음이 뿜어 나오는 것을 찾았습니다.')],
  ['shoemakerLevy', t('슈메이커-레비 9 충돌'), 'Shoemaker-Levy 9', 1994, 'jupiter', t('목성'), -44, 0, 0, 20000, true,
    t('1994년 7월, 스물한 조각으로 부서진 혜성이 목성 남반구에 차례로 부딪혔습니다.')],
  ['venera13', t('베네라 13호 착륙지'), 'Venera 13', 1982, 'venus', t('금성'), -7.5, -57, -57, 150, false,
    t('1982년 3월 1일 금성에 내려 127분을 버텼습니다. 금성 표면의 첫 컬러 사진을 찍었습니다.')],
  ['tombaughRegio', t('명왕성의 하트, 톰보 지역'), 'Tombaugh Regio', 2015, 'pluto', t('명왕성'), 18, 178, -2, 500, true,
    t('2015년 뉴허라이즌스가 찍은 하트 모양의 밝은 땅입니다. 명왕성을 찾은 톰보의 이름을 붙였습니다.')],
  ['hexagon', t('토성 북극의 육각형'), "Saturn's Hexagon", 1981, 'saturn', t('토성'), 78, 0, 0, 15000, true,
    t('1981년 보이저 2호의 사진에 토성 북극의 여섯 변짜리 구름 띠가 찍혔습니다. 한 변이 지구 지름보다 깁니다.')],
  ['naro', t('나로우주센터'), 'Naro Space Center', 2022, 'earth', t('지구'), 34.43, 127.53, 127.53, 40, false,
    t('2022년 6월 21일 이곳에서 누리호가 위성을 궤도에 올렸습니다. 한국이 만든 발사체로 처음 해낸 일입니다.')],
  ['messenger', t('메신저 충돌지'), 'MESSENGER', 2015, 'mercury', t('수성'), 54.4, -149.9, -149.9, 150, true,
    t('수성을 처음으로 돌던 메신저가 연료가 다해 2015년 4월 30일 이곳에 떨어졌습니다.')],
  ['conamara', t('유로파의 코나마라 혼돈 지형'), 'Conamara Chaos', 1997, 'europa', t('유로파'), 9.7, 86.7, 86.7, 150, true,
    t('얼음판이 부서져 떠다니다 다시 언 모양입니다. 얼음 아래에 바다가 있다는 단서로 꼽힙니다.')],
  ['venera7', t('베네라 7호 착륙지'), 'Venera 7', 1970, 'venus', t('금성'), -5, -9, -9, 150, false,
    t('1970년 12월 15일 금성에 내려 23분 동안 신호를 보냈습니다. 다른 행성 표면에서 온 첫 신호입니다.')],
  ['occator', t('세레스의 오카토르 충돌구'), 'Occator', 2015, 'ceres', t('세레스'), 19.8, -120.7, 59.3, 100, true,
    t('2015년 던이 이 충돌구 바닥의 밝은 점을 찍었습니다. 땅속 소금물이 올라와 남긴 탄산나트륨입니다.')],
  ['lc39a', t('케네디 우주센터 39A 발사대'), 'Launch Complex 39A', 1969, 'earth', t('지구'), 28.61, -80.6, -80.6, 40, false,
    t('1969년 7월 16일 아폴로 11호가 이 발사대에서 떠났습니다. 나흘 뒤 달에 내렸습니다.')],
  ['kraken', t('타이탄의 크라켄 해'), 'Kraken Mare', 2007, 'titan', t('타이탄'), 68, 50, 50, 300, true,
    t('2007년 카시니가 찾은 타이탄에서 가장 큰 바다입니다. 물이 아니라 메탄과 에탄으로 차 있습니다.')],
  ['mordor', t('카론의 붉은 북극, 모르도르'), 'Neverland Regio', 2015, 'charon', t('카론'), 85, 0, 0, 200, true,
    t('카론의 북극은 붉은 갈색입니다. 명왕성에서 빠져나온 기체가 얼어붙고 햇빛에 바뀐 것으로 봅니다.')],
  ['greatDarkSpot', t('해왕성의 대흑점'), 'Great Dark Spot', 1989, 'neptune', t('해왕성'), -18, null, 14, 10000, true,
    t('1989년 보이저 2호가 지구만 한 검은 폭풍을 찍었습니다. 1994년 허블이 다시 보니 사라지고 없었습니다.')],
];
STORIES.push(...FAR_PLACES.map(([id, name, nameEn, year, body, bodyName, latDeg, realLonDeg, lonDeg, withinKm, isLandmark, text]) => ({
  id, name, nameEn, year, type: 'surface', body, latDeg, lonDeg, withinKm, landmark: isLandmark,
  hint: CLOUD_HINTS[id] ?? t`${bodyName}(${where(latDeg, realLonDeg)}) ${withinKm.toLocaleString('ko-KR')}km 안에 내려앉기`,
  text,
})));
STORIES.push(
  {
    id: 'voyager2Neptune', name: t('보이저 2호의 해왕성'), nameEn: 'Voyager 2 at Neptune', year: 1989,
    type: 'near', target: 'neptune', withinKm: 5000,
    hint: t('해왕성 구름 꼭대기 5,000km 안을 지나기'),
    text: t('1989년 8월 25일 보이저 2호가 해왕성 구름 위 4,950km를 지났습니다. 해왕성에 가 본 탐사선은 이것 하나입니다.'),
  },
  {
    id: 'voyager2Uranus', name: t('보이저 2호의 천왕성'), nameEn: 'Voyager 2 at Uranus', year: 1986,
    type: 'near', target: 'uranus', withinKm: 81500,
    hint: t('천왕성 구름 꼭대기 81,500km 안을 지나기'),
    text: t('1986년 1월 24일 보이저 2호가 천왕성 구름 위 81,500km를 지났습니다. 천왕성에 가 본 탐사선은 이것 하나입니다.'),
  },
  {
    id: 'yiSoyeon', name: t('국제우주정거장의 이소연'), nameEn: 'Yi So-yeon on the ISS', year: 2008,
    type: 'near', target: 'iss', withinKm: 3000,
    hint: t('국제우주정거장 3,000km 안까지 가기'),
    text: t('2008년 4월 8일 이소연이 소유스를 타고 떠나 국제우주정거장에 머물렀습니다. 한국인의 첫 우주 비행입니다.'),
  },
  {
    id: 'voyager2Out', name: t('보이저 2호, 별 사이 공간으로'), nameEn: 'Voyager 2 Goes Interstellar', year: 2018,
    type: 'near', target: 'voyager2', withinKm: 5000,
    hint: t('보이저 2호 5,000km 안까지 따라가기'),
    text: t('2018년 11월 5일 보이저 2호가 태양풍이 닿는 범위를 벗어났습니다. 별 사이 공간에 들어선 둘째 탐사선입니다.'),
  },
  {
    id: 'parkerPerihelion', name: t('파커 태양 탐사선의 최근접'), nameEn: 'Parker Solar Probe', year: 2024,
    type: 'near', target: 'parker', withinKm: 5000,
    hint: t('파커 태양 탐사선 5,000km 안까지 가기'),
    text: t('2024년 12월 24일 파커 태양 탐사선이 태양 표면 610만km까지 다가갔습니다. 태양에 가장 가까이 간 탐사선입니다.'),
  },
);

// The road of the ninth tour (core/tours.js): real places a film about Mars was set in,
// and Wadi Rum, a place on Earth that looks like Mars, where its outdoor scenes were shot.
STORIES.push(...[
  ['acidalia', t('아키달리아 평원'), 'Acidalia Planitia', 49.8, -20.7, 300, t('화성 북반구의 넓고 어두운 평원입니다. 지구에서 망원경으로 보이는 어두운 무늬 가운데 하나입니다.')],
  ['schiaparelli', t('스키아파렐리 분화구'), 'Schiaparelli', -2.71, 16.77, 300, t('지름 약 460km의 큰 충돌 분화구입니다. 화성 지도를 그린 이탈리아 천문학자의 이름을 땄습니다.')],
].map(landmark('mars', t('화성'))));
STORIES.push({
  id: 'wadiRum', name: t('와디럼 사막'), nameEn: 'Wadi Rum', type: 'surface', body: 'earth',
  latDeg: 29.58, lonDeg: 35.42, withinKm: 150, landmark: true,
  hint: t('지구 요르단의 와디럼 사막(북위 29.6도, 동경 35.4도) 150km 안에 내려앉기'),
  text: t('요르단 남쪽의 붉은 사막입니다. 「마션」을 비롯해 화성이 나오는 영화의 바깥 장면을 여러 편 이곳에서 찍었습니다.'),
});
// Six more places on Earth (2026-10-04, by the user's pick from nine): where rockets
// left from, where the sky fell, and where the sky is watched. None has a photograph yet.
STORIES.push(
  {
    id: 'baikonur', name: t('바이코누르 우주기지'), nameEn: 'Baikonur Cosmodrome', year: 1957, type: 'surface', body: 'earth',
    latDeg: 45.92, lonDeg: 63.34, withinKm: 60, landmark: false,
    hint: t('지구 카자흐스탄의 바이코누르 우주기지(북위 45.9도, 동경 63.3도) 60km 안에 내려앉기'),
    text: t('1957년 10월 4일 스푸트니크가, 1961년 4월 12일 가가린이 이곳에서 떠났습니다. 카자흐스탄의 초원에 있습니다.'),
  },
  {
    id: 'chicxulub', name: t('칙술루브 충돌구'), nameEn: 'Chicxulub Crater', type: 'surface', body: 'earth',
    latDeg: 21.4, lonDeg: -89.5, withinKm: 150, landmark: true,
    hint: t('지구 멕시코 유카탄반도의 칙술루브 충돌구(북위 21.4도, 서경 89.5도) 150km 안에 내려앉기'),
    text: t('6,600만 년 전 지름 10km쯤의 소행성이 떨어진 자리입니다. 공룡을 비롯해 생물 종의 4분의 3이 사라졌습니다.'),
  },
  {
    id: 'barringer', name: t('배린저 운석공'), nameEn: 'Meteor Crater', type: 'surface', body: 'earth',
    latDeg: 35.03, lonDeg: -111.02, withinKm: 60, landmark: true,
    hint: t('지구 미국 애리조나의 배린저 운석공(북위 35.0도, 서경 111.0도) 60km 안에 내려앉기'),
    text: t('5만 년 전 지름 50m쯤의 쇳덩이 운석이 판 구덩이입니다. 아폴로 우주인들이 이곳에서 달 걷기를 익혔습니다.'),
  },
  {
    id: 'maunaKea', name: t('마우나케아 천문대'), nameEn: 'Mauna Kea Observatories', year: 1970, type: 'surface', body: 'earth',
    latDeg: 19.82, lonDeg: -155.47, withinKm: 60, landmark: false,
    hint: t('지구 하와이의 마우나케아 천문대(북위 19.8도, 서경 155.5도) 60km 안에 내려앉기'),
    text: t('하와이섬의 해발 4,207m 산꼭대기에 망원경 열세 대가 모여 있습니다. 구름 위라 공기가 마르고 맑습니다.'),
  },
  {
    id: 'alma', name: t('아타카마의 알마 전파망원경'), nameEn: 'ALMA', year: 2013, type: 'surface', body: 'earth',
    latDeg: -23.02, lonDeg: -67.75, withinKm: 60, landmark: false,
    hint: t('지구 칠레 아타카마 사막의 알마 전파망원경(남위 23.0도, 서경 67.8도) 60km 안에 내려앉기'),
    text: t('칠레 아타카마 사막의 해발 5,000m 고원에 전파 안테나 66대가 서 있습니다. 별과 행성이 태어나는 곳을 봅니다.'),
  },
  {
    id: 'bohyunsan', name: t('보현산천문대'), nameEn: 'Bohyunsan Observatory', year: 1996, type: 'surface', body: 'earth',
    latDeg: 36.16, lonDeg: 128.98, withinKm: 40, landmark: false,
    hint: t('지구 경북 영천의 보현산천문대(북위 36.2도, 동경 129.0도) 40km 안에 내려앉기'),
    text: t('경북 영천 보현산 꼭대기에 한국에서 가장 큰 지름 1.8m 광학 망원경이 있습니다. 1996년에 문을 열었습니다.'),
  },
);
// Two launch sites more (the user, 2026-10-07: "일본이나 중국은 우주센터 없어?", then "일본/중국
// 센터 넣어"): where SLIM left for the Moon and where Chang'e 5 did. Each has a scene
// of that launch (core/moonScenes.js PLACE_STAGES).
STORIES.push(
  {
    id: 'tanegashima', name: t('다네가시마 우주센터'), nameEn: 'Tanegashima Space Center', year: 2023, type: 'surface', body: 'earth',
    latDeg: 30.4, lonDeg: 130.97, withinKm: 40, landmark: false,
    hint: t('지구 일본 가고시마현의 다네가시마 우주센터(북위 30.4도, 동경 131.0도) 40km 안에 내려앉기'),
    text: t('2023년 9월 7일 이곳에서 H-IIA 로켓이 달 착륙선 슬림을 싣고 떠났습니다. 일본에서 가장 큰 발사장입니다.'),
  },
  {
    id: 'wenchang', name: t('원창 우주발사장'), nameEn: 'Wenchang Space Launch Site', year: 2020, type: 'surface', body: 'earth',
    latDeg: 19.61, lonDeg: 110.95, withinKm: 40, landmark: false,
    hint: t('지구 중국 하이난섬의 원창 우주발사장(북위 19.6도, 동경 111.0도) 40km 안에 내려앉기'),
    text: t('2020년 11월 24일 이곳에서 창정 5호 로켓이 창어 5호를 싣고 떠났습니다. 달의 흙을 가져온 탐사선입니다.'),
  },
);
// (Their names had "수성의" before them until v0.2.165: the user, 2026-10-12, "이번에 만든 것들은
// 다들 '수성의'를 붙였더라"; the Moon's and Mars's places have no such word, and they chose to drop it.)
// Six places on Mercury, four and then two (the user, 2026-10-12: "수성은 관광지가 메신저 충돌지 달랑 하나야?",
// then of the four I named "모두 추가해"): the great basin, a crater of the north pole
// that keeps ice, a cliff of the shrinking planet, and the jumbled ground on the far
// side from the basin. Longitudes are east ones, as Mercury's map and MESSENGER's place.
STORIES.push(...[
  ['caloris', t('칼로리스 분지'), 'Caloris Planitia', 1974, 30.5, 161.2, 500,
    t('지름 1,550km의 큰 충돌 자국입니다. 1974년 매리너 10호가 절반을, 2008년 메신저가 전체를 찍었습니다.')],
  ['prokofiev', t('북극의 얼음 분화구'), 'Prokofiev', 2012, 86, 63.7, 150,
    t('태양에 가장 가까운 행성의 북극 분화구입니다. 햇빛이 들지 않는 바닥에 물 얼음이 있습니다.')],
  ['discoveryRupes', t('디스커버리 절벽'), 'Discovery Rupes', 1974, -56.3, -38.3, 200,
    t('길이 650km, 높이 2km의 절벽입니다. 수성이 식으며 쪼그라들 때 땅이 밀려 올라가 생겼습니다.')],
  ['weirdTerrain', t('기묘한 지형'), 'Weird Terrain', 1974, -30.5, -18.8, 300,
    t('칼로리스 분지의 정반대편입니다. 언덕과 골짜기가 뒤죽박죽이라 매리너 10호 팀이 기묘한 지형이라 불렀습니다.')],
  // Two more that night ("수성은 이걸로 끝?", then "모두 추가해"): the hollows, a landform
  // only Mercury has (at Raditladi, where they stand on the ring of peaks), and the
  // crater whose rays cross half the north.
  ['hollows', t('밝은 구덩이 할로'), 'Hollows of Raditladi', 2011, 27.15, 119.06, 200,
    t('테두리 없이 얕게 꺼진 밝은 구덩이들입니다. 땅속의 물질이 햇볕에 기체가 되어 달아난 자리로 봅니다.')],
  ['hokusai', t('호쿠사이 분화구'), 'Hokusai', 1991, 58.3, 17.7, 200,
    t('밝은 빛줄기가 수천 km를 뻗는 젊은 분화구입니다. 1991년 지구에서 쏜 레이더에 먼저 잡혔습니다.')],
  // The Sun rising twice (the user, 2026-10-12, of three sights offered for Mercury: "1번도
  // 넣자"): it shows only near longitudes 90 and 270, where none of the seven places is,
  // so a place there: Vivaldi, a two-ringed crater at 86 W. Its year is that of the radar
  // finding of Mercury's 59-day turn, from which the Sun's going back was worked out.
  ['vivaldi', t('비발디 분화구'), 'Vivaldi', 1965, 13.7, -85.9, 200,
    t('테두리가 두 겹인 지름 213km의 분화구입니다. 이 경도에는 태양이 떴다가 도로 지고 다시 뜨는 아침이 있습니다.')],
].map(([id, name, nameEn, year, latDeg, lonDeg, withinKm, text]) => ({
  id, name, nameEn, year, type: 'surface', body: 'mercury', latDeg, lonDeg, withinKm, landmark: true,
  hint: t`${t('수성')}(${where(latDeg, lonDeg)}) ${withinKm.toLocaleString('ko-KR')}km 안에 내려앉기`,
  text,
})));
// Two more on Venus, which had two landings and no more (the user, 2026-10-13: "1, 2
// 넣어", "베네라 9호까지 넣자"). Vega 1's place is where its lander came down: the balloon
// was let go over it and drifted a third of the way round the planet. (Longitudes are
// east ones, as Venus's map and the two Veneras' places.)
STORIES.push(...[
  ['vega', t('베가 1호의 풍선'), 'Vega 1', 1985, 7.2, 177.8, 150,
    t('1985년 6월 11일 소련의 베가 1호가 이곳 하늘에 풍선을 띄웠습니다. 구름 속 54km 높이를 이틀 가까이 떠다녔습니다.')],
  ['venera9', t('베네라 9호 착륙지'), 'Venera 9', 1975, 31, -68.4, 150,
    t('1975년 10월 22일 금성에 내려 53분 동안 신호를 보냈습니다. 다른 행성의 땅에서 찍은 첫 사진을 보냈습니다.')],
].map(([id, name, nameEn, year, latDeg, lonDeg, withinKm, text]) => ({
  id, name, nameEn, year, type: 'surface', body: 'venus', latDeg, lonDeg, withinKm, landmark: false,
  hint: t`${t('금성')}(${where(latDeg, lonDeg)}) ${withinKm.toLocaleString('ko-KR')}km 안에 내려앉기`,
  text,
})));
// Three more round Jupiter (the user, 2026-10-13, of what Jupiter lacks: "모두 넣자"):
// where Galileo's probe went in (a spot on the cloud tops, a quarter turn from the
// comet's scar so that the two tags do not stand one over the other), the first place
// on Callisto and the first on Ganymede. Longitudes are east ones (360 less the west).
STORIES.push(...[
  ['galileoProbe', t('갈릴레오 탐사구 돌입지'), 'Galileo Probe', 1995, 'jupiter', t('목성'), 6.5, 0, 90, 20000,
    t('1995년 12월 7일 갈릴레오의 탐사구가 이곳 구름 속으로 뛰어들었습니다. 58분 동안 목성의 공기를 직접 쟀습니다.')],
  ['valhalla', t('칼리스토의 발할라 분지'), 'Valhalla', 1979, 'callisto', t('칼리스토'), 14.7, -56, -56, 300,
    t('1979년 보이저 1호가 찾은 겹겹의 둥근 무늬입니다. 지름 3,800km로, 태양계에서 가장 큰 여러 겹 고리 분지입니다.')],
  ['galileoRegio', t('가니메데의 갈릴레오 지역'), 'Galileo Regio', 1996, 'ganymede', t('가니메데'), 47, -129.6, -129.6, 300,
    t('가니메데에서 가장 큰 어두운 땅입니다. 1996년 갈릴레오가 이 달 곁을 지나며 가니메데에 자기장이 있음을 알아냈습니다.')],
].map(([id, name, nameEn, year, body, bodyName, latDeg, realLonDeg, lonDeg, withinKm, text]) => ({
  id, name, nameEn, year, type: 'surface', body, latDeg, lonDeg, withinKm, landmark: true,
  hint: CLOUD_HINTS[id] ?? t`${bodyName}(${where(latDeg, realLonDeg)}) ${withinKm.toLocaleString('ko-KR')}km 안에 내려앉기`,
  text,
})));
// The Great Red Spot (the user, 2026-10-14, asked what is special on Jupiter: "1번
// 넣자"). The clouds slide (core/vista.js redSpotLonDeg: once round in about 47
// minutes of the picture's clock), so its tag goes with the spot (`redSpot`); lonDeg is
// where the spot stands before they have slid. No scene: nobody can stand on the
// clouds beside it (as at the comet's scar).
STORIES.push({
  id: 'greatRedSpot', name: t('목성의 대적점'), nameEn: 'Great Red Spot', year: 2017, type: 'surface', body: 'jupiter',
  latDeg: RED_SPOT.latDeg, lonDeg: RED_SPOT.lonDeg, withinKm: 20000, landmark: true, redSpot: true,
  hint: CLOUD_HINTS.greatRedSpot,
  text: t('지구보다 큰 폭풍입니다. 1831년부터 쉬지 않고 관측되었습니다. 2017년 7월 10일 주노가 그 위 9,000km를 지나며 처음으로 가까이 찍었습니다.'),
});
// Osiris, the largest bright-rayed crater on Ganymede, told with the oldest scar there:
// the furrows round one point, left by a giant impact (the user, 2026-10-14: "1번
// 이야기로 오시리스 넣자"; Hirata et al. 2020). Its place by the USGS names (38.0 S,
// 166.3 W); the map's longitudes are the real ones there, as at Galileo Regio.
STORIES.push({
  id: 'osiris', name: t('가니메데의 오시리스 분화구'), nameEn: 'Osiris', year: 2020, type: 'surface', body: 'ganymede',
  latDeg: -38, lonDeg: -166.3, withinKm: 300, landmark: true,
  hint: t`${t('가니메데')}(${where(-38, -166.3)}) ${(300).toLocaleString('ko-KR')}km 안에 내려앉기`,
  text: t('가니메데에서 가장 큰 빛줄기 분화구입니다. 하얀 빛줄기가 사방으로 뻗어 있습니다. 2020년에는 가니메데 전체에 남은 훨씬 더 큰 충돌의 흔적이 밝혀졌습니다.'),
});
// Inktomi, the youngest large crater on Rhea, nicknamed "the Splat" for its rays (the
// user, 2026-10-14: "토성가자", then Kevin Gill's colour picture). Its place by the USGS
// names (14.1 S, 112.1 W = 247.9 E); Rhea's map is centred on longitude 180, as Pluto's
// and Ceres's are, so 180 is taken off (the crater sits at u = 0.689 of rhea.webp).
STORIES.push({
  id: 'inktomi', name: t('레아의 잉크토미 분화구'), nameEn: 'Inktomi', year: 2007, type: 'surface', body: 'rhea',
  latDeg: -14.1, lonDeg: 67.9, withinKm: 150, landmark: true,
  hint: t`${t('레아')}(${where(-14.1, -112.1)}) ${(150).toLocaleString('ko-KR')}km 안에 내려앉기`,
  text: t('레아의 큰 지형 가운데 가장 젊은 분화구입니다. 하얀 빛줄기가 나비 날개처럼 퍼져 있습니다. 2007년 8월 카시니가 가까이 지나며 찍었습니다.'),
});
// Saturn's Great White Spot of 2010-11 (the user, 2026-10-15: "1,2 하자", the storm and
// Herschel). The storm's head stood near 35 N; its tail went all the way round, so any
// longitude is the storm's: 120 keeps the tag clear of the hexagon's.
STORIES.push({
  id: 'whiteSpot', name: t('토성의 하얀 폭풍'), nameEn: 'Great White Spot', year: 2010, type: 'surface', body: 'saturn',
  latDeg: 35, lonDeg: 120, withinKm: 15000, landmark: true,
  hint: CLOUD_HINTS.whiteSpot,
  text: t('2010년 12월 토성 북반구에 하얀 폭풍이 솟았습니다. 두 달 만에 꼬리가 토성을 한 바퀴 휘감았습니다. 카시니가 처음부터 끝까지 지켜본 가장 큰 폭풍입니다.'),
});
// Herschel on Mimas, the crater that makes the moon look like the Death Star. Its place
// by the USGS names (1.4 S, 111.8 W = 248.2 E); Mimas's map is centred on longitude 180
// as Rhea's is, so 180 is taken off (the central peak sits at u = 0.689 of mimas.webp).
STORIES.push({
  id: 'herschel', name: t('미마스의 허셜 분화구'), nameEn: 'Herschel', year: 2010, type: 'surface', body: 'mimas',
  latDeg: -1.4, lonDeg: 68.2, withinKm: 100, landmark: true,
  hint: t`${t('미마스')}(${where(-1.4, -111.8)}) ${(100).toLocaleString('ko-KR')}km 안에 내려앉기`,
  text: t('미마스 지름의 3분의 1이 넘는 분화구입니다. 이 구덩이 때문에 미마스는 스타워즈의 "죽음의 별"을 닮았습니다. 2010년 카시니가 가까이 찍었습니다.'),
});
// Three observatories more (the user, 2026-10-18: "칠레에도 유명 천문대 있지않나", "루빈만
// 넣자", then of Africa's: "미어캣, SALT 2개"). Rubin's height is NOIRLab's (2,647 m).
STORIES.push(
  {
    id: 'rubin', name: t('베라 C. 루빈 천문대'), nameEn: 'Vera C. Rubin Observatory', year: 2025, type: 'surface', body: 'earth',
    latDeg: -30.24, lonDeg: -70.74, withinKm: 60, landmark: false,
    hint: t('지구 칠레의 베라 C. 루빈 천문대(남위 30.2도, 서경 70.7도) 60km 안에 내려앉기'),
    text: t('칠레 안데스산맥 해발 2,647m에 있습니다. 32억 화소 카메라로 남쪽 하늘 전체를 사나흘마다 찍습니다.'),
  },
  {
    id: 'meerkat', name: t('카루의 미어캣 전파망원경'), nameEn: 'MeerKAT', year: 2018, type: 'surface', body: 'earth',
    latDeg: -30.71, lonDeg: 21.44, withinKm: 60, landmark: false,
    hint: t('지구 남아프리카공화국 카루의 미어캣 전파망원경(남위 30.7도, 동경 21.4도) 60km 안에 내려앉기'),
    text: t('남아프리카공화국 카루 반사막에 지름 13.5m 접시 안테나 64대가 서 있습니다. 우리 은하 한가운데의 전파 실타래를 찍었습니다.'),
  },
  {
    id: 'salt', name: t('남아프리카 대형 망원경 SALT'), nameEn: 'Southern African Large Telescope', year: 2005, type: 'surface', body: 'earth',
    latDeg: -32.38, lonDeg: 20.81, withinKm: 60, landmark: false,
    hint: t('지구 남아프리카공화국 서덜랜드의 SALT(남위 32.4도, 동경 20.8도) 60km 안에 내려앉기'),
    text: t('남아프리카공화국 서덜랜드의 해발 1,798m 언덕에 있습니다. 육각형 거울 91장을 이어 붙인 지름 11m 망원경입니다.'),
  },
);
// Two more on Earth (the user, 2026-10-18, after "인도나 동남 아시아 쪽은?": "FAST, 잔타르 만타르").
STORIES.push(
  {
    id: 'fast', name: t('구이저우의 FAST 전파망원경'), nameEn: 'FAST', year: 2016, type: 'surface', body: 'earth',
    latDeg: 25.65, lonDeg: 106.86, withinKm: 60, landmark: false,
    hint: t('지구 중국 구이저우의 FAST 전파망원경(북위 25.7도, 동경 106.9도) 60km 안에 내려앉기'),
    text: t('중국 구이저우의 분지에 지름 500m 접시가 놓여 있습니다. 접시가 하나인 전파망원경으로는 세계에서 가장 큽니다.'),
  },
  {
    id: 'jantarMantar', name: t('자이푸르의 잔타르 만타르'), nameEn: 'Jantar Mantar', year: 1734, type: 'surface', body: 'earth',
    latDeg: 26.92, lonDeg: 75.82, withinKm: 40, landmark: false,
    hint: t('지구 인도 자이푸르의 잔타르 만타르(북위 26.9도, 동경 75.8도) 40km 안에 내려앉기'),
    text: t('인도 자이푸르에 돌과 놋쇠로 만든 천문 기구 열아홉 개가 서 있습니다. 가장 큰 해시계는 높이가 27m입니다.'),
  },
);
// Three more on Earth, all observatories of the American West (the user, 2026-10-18).
STORIES.push(
  {
    id: 'lowell', name: t('로웰 천문대'), nameEn: 'Lowell Observatory', year: 1930, type: 'surface', body: 'earth',
    latDeg: 35.2, lonDeg: -111.66, withinKm: 40, landmark: false,
    hint: t('지구 미국 애리조나의 로웰 천문대(북위 35.2도, 서경 111.7도) 40km 안에 내려앉기'),
    text: t('1930년 2월 18일 이곳에서 명왕성을 찾았습니다. 퍼시벌 로웰이 화성을 보려고 1894년에 세운 천문대입니다.'),
  },
  {
    id: 'palomar', name: t('팔로마 천문대'), nameEn: 'Palomar Observatory', year: 1948, type: 'surface', body: 'earth',
    latDeg: 33.36, lonDeg: -116.865, withinKm: 40, landmark: false,
    hint: t('지구 미국 캘리포니아의 팔로마 천문대(북위 33.4도, 서경 116.9도) 40km 안에 내려앉기'),
    text: t('1948년 6월 3일 지름 5.1m의 헤일 망원경이 문을 열었습니다. 1975년까지 세계에서 가장 큰 망원경이었습니다.'),
  },
  {
    id: 'vla', name: t('뉴멕시코의 VLA 전파망원경'), nameEn: 'Very Large Array', year: 1980, type: 'surface', body: 'earth',
    latDeg: 34.08, lonDeg: -107.62, withinKm: 40, landmark: false,
    hint: t('지구 미국 뉴멕시코의 VLA 전파망원경(북위 34.1도, 서경 107.6도) 40km 안에 내려앉기'),
    text: t('1980년 10월 10일 문을 열었습니다. 지름 25m 접시 27개가 Y자 레일 위에서 하나의 망원경처럼 일합니다.'),
  },
);
// Four more (the user, 2026-10-19: "다 넣어"): Luna 3's look at the Moon's far side
// (it burned up in 1960, so it is a place, not a craft: within 6,200 km of the Moon on
// the side away from Earth, `farSideOf`), and three on Earth.
STORIES.push(
  {
    id: 'luna3', name: t('루나 3호의 달 뒷면 사진'), nameEn: 'Luna 3', year: 1959,
    type: 'near', target: 'moon', withinKm: 6200, farSideOf: 'earth',
    hint: t('달 뒤쪽(지구 반대편)에서 달 표면 6,200km 안을 지나기'),
    text: t('1959년 10월 7일 소련의 루나 3호가 달 뒤쪽을 돌며, 사람이 한 번도 본 적 없던 달의 뒷면을 처음 찍었습니다.'),
  },
  {
    id: 'cheomseongdae', name: t('경주 첨성대'), nameEn: 'Cheomseongdae', type: 'surface', body: 'earth',
    latDeg: 35.8347, lonDeg: 129.219, withinKm: 40, landmark: false,
    hint: t('지구 경주의 첨성대(북위 35.8도, 동경 129.2도) 40km 안에 내려앉기'),
    text: t('신라 선덕여왕 때 경주에 세운 돌탑입니다. 동아시아에서 가장 오래된 천문대로 꼽히며, 높이는 9.17m입니다.'),
  },
  {
    id: 'stonehenge', name: t('스톤헨지'), nameEn: 'Stonehenge', type: 'surface', body: 'earth',
    latDeg: 51.1789, lonDeg: -1.8262, withinKm: 40, landmark: false,
    hint: t('지구 영국의 스톤헨지(북위 51.2도, 서경 1.8도) 40km 안에 내려앉기'),
    text: t('영국 솔즈베리 평원에 큰 돌을 둥글게 세운 유적입니다. 하짓날 태양이 돌 사이로 떠오르도록 놓였습니다.'),
  },
  {
    id: 'arecibo', name: t('아레시보 전파망원경'), nameEn: 'Arecibo Telescope', year: 1974, type: 'surface', body: 'earth',
    latDeg: 18.3464, lonDeg: -66.7528, withinKm: 40, landmark: false,
    hint: t('지구 푸에르토리코의 아레시보 전파망원경(북위 18.3도, 서경 66.8도) 40km 안에 내려앉기'),
    text: t('1974년 11월 16일 이곳에서 외계에 보내는 전파 편지를 쏘았습니다. 지름 305m의 접시는 2020년 무너졌습니다.'),
  },
);
// The Eye of the Sahara (the user, 2026-10-21: "사하라의 눈도 넣자"): the Richat
// Structure in Mauritania, a ring 40 km across that astronauts steer by.
STORIES.push(
  {
    id: 'richat', name: t('사하라의 눈'), nameEn: 'Eye of the Sahara', type: 'surface', body: 'earth',
    latDeg: 21.124, lonDeg: -11.402, withinKm: 40, landmark: false,
    hint: t('지구 모리타니의 사하라의 눈(북위 21.1도, 서경 11.4도) 40km 안에 내려앉기'),
    text: t('사하라 사막 한가운데에 있는 지름 40km의 둥근 고리 무늬입니다. 우주에서 보면 눈처럼 보여 우주비행사들이 길잡이로 삼았습니다.'),
  },
);
named(STORIES);

// A place's label shows only from within this many of its body's radii above the
// surface (the Moon: 6,950 km; Mars: 13,560 km), like the craft that circle a planet
// (core/craft.js hiddenCraft). From farther off the names pile up on the disc.
export const SITE_SHOWN_RADII = 4;
export function siteFar(body, position) {
  return Math.hypot(...position.map((n, i) => n - body.position[i])) - body.radiusKm > SITE_SHOWN_RADII * body.radiusKm;
}

const gap = (a, b) => Math.hypot(...a.map((n, i) => n - b[i]));

// A place's east longitude now: its own, or the red spot's after the clouds have slid
// for elapsedS seconds of the picture's clock (render/world.js elapsed).
export function storyLonDeg(story, elapsedS = 0) {
  return story.redSpot ? redSpotLonDeg(elapsedS) : story.lonDeg;
}

// Where the surface places are at game time timeS. They are shown and selected like
// spacecraft (kind 'site', no size), and turn with their body.
export function storySitesAt(timeS, bodies, elapsedS = 0) {
  return STORIES.filter((s) => s.type === 'surface').map((s) => {
    const body = bodies.find((b) => b.id === s.body);
    const up = surfaceDirection(s.latDeg, storyLonDeg(s, elapsedS), spinOf(s.body, timeS));
    return {
      id: s.id, name: s.name, nameEn: s.nameEn, kind: 'site', parent: s.body, radiusKm: 0, landmark: Boolean(s.landmark),
      position: body.position.map((n, i) => n + up[i] * body.radiusKm),
    };
  });
}

// The stories whose place the traveler is at right now.
export function completedStories({ position, restingOn, bodies, craft = [], sites }) {
  return STORIES.filter((s) => {
    if (s.type === 'land') return restingOn === s.body;
    if (s.type === 'surface') {
      return restingOn === s.body && gap(position, sites.find((site) => site.id === s.id).position) <= s.withinKm;
    }
    const target = bodies.find((b) => b.id === s.target) ?? craft.find((c) => c.id === s.target);
    if (s.type === 'far') return Boolean(target) && gap(position, target.position) >= s.beyondKm;
    // Only on the side of the target away from that body (Luna 3, behind the Moon).
    const away = s.farSideOf && bodies.find((b) => b.id === s.farSideOf);
    if (s.farSideOf && !away) return false;
    if (away && target && target.position.reduce((sum, n, i) => sum + (position[i] - n) * (away.position[i] - n), 0) >= 0) return false;
    return Boolean(target) && gap(position, target.position) - target.radiusKm <= s.withinKm;
  }).map((s) => s.id);
}

// True when the body itself is in the way: the place is over the horizon from here.
export function siteHidden(site, body, position) {
  const up = site.position.map((n, i) => (n - body.position[i]) / body.radiusKm);
  const out = position.map((n, i) => n - body.position[i]);
  const distance = Math.hypot(...out);
  if (distance <= body.radiusKm) return false;
  const cos = up.reduce((s, n, i) => s + n * out[i], 0) / distance;
  return cos < body.radiusKm / distance;
}
