import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  BAR_S, BARS_PER_TUNE, CHORDS, MELODY, SUNRISE, TUNES, NEW_TUNES, PIANO_SAMPLES, barPlan, moodFor, tuneFor, nextTuneBar, tuneOrder, newTuneFirst, barInOrder, keptMusic, midiOf, pianoSample,
} from '../src/core/music.js';

const BARS = BARS_PER_TUNE * TUNES.length;

test('a bar lasts eight seconds and the four chords come round in order', () => {
  assert.equal(BAR_S, 8);
  assert.equal(CHORDS.length, 4);
  // (The music box itself is played on the piano: the next tune, 새벽, shows the pad.)
  for (let bar = 16; bar < 24; bar++) assert.deepEqual(barPlan(bar, 'near').pad, TUNES[1].chords[bar % 4].pad);
  // The first tune is the old music box: A minor, F, C, G under A minor pentatonic.
  assert.deepEqual(CHORDS.map((c) => c.bass), [110, 87.31, 130.81, 98]);
  assert.deepEqual(CHORDS[0].pad, [220, 261.63, 329.63]);
  assert.deepEqual(MELODY, [440, 523.25, 587.33, 659.26, 783.99, 880, 1046.5, 1174.66]);
});

test('a hundred and twelve tunes take turns, sixteen bars each, and come round again', () => {
  assert.equal(TUNES.length, 112);
  assert.equal(BARS_PER_TUNE, 16);
  assert.deepEqual(TUNES.map((t) => t.name), ['오르골', '새벽', '먼 바다', '자장가', '별무리', '깊은 밤', '유영', '빗방울', '가야금', '오로라', '회전목마',
    '눈송이', '등불', '달빛 왈츠', '풀밭', '시계탑', '모닥불', '은하수', '반딧불',
    '샛별', '꼬리별', '고래자리', '은빛 비', '목성의 띠', '토성 고리', '얼음 달', '모래바람', '등대', '종이학', '바람개비', '별똥비', '오솔길', '물수제비', '할머니 마루', '수첩 한 장', '해바라기', '첫눈', '봄비', '저녁놀', '연못', '나비', '고요의 바다', '붉은 행성', '우주정거장', '별자리', '은하 건너', '꿈길', '소라 껍데기', '귀갓길', '창백한 푸른 점',
    '달무리', '초승달', '그믐달', '보름달', '일식의 그늘', '태양풍 너머', '오르트 구름', '명왕성의 하트', '타이탄의 호수', '유로파의 바다', '보이저', '먼 신호', '다락방 무전기', '다락방', '밤바다', '파도 소리', '바닷가 마을', '갈매기', '빛의 커튼', '은행잎', '낙엽', '고드름', '매화', '민들레 홀씨', '솔바람', '대나무 숲', '풍경 소리', '고갯마루', '징검다리', '실타래', '뜨개질', '찻잔', '옛날 사진', '편지', '우체통', '기차역', '막차', '골목길', '가로등', '열기구', '종이비행기', '연날리기', '낡은 망원경', '천문대', '궤도', '무중력', '소행성대', '안드로메다', '북극성', '별빛 편지', '별밤 피아노', '늦은 밤의 발라드', '밤하늘 산책', '별빛 녹턴', '푸른 밤 블루스', '다정한 밤', '흐린 달밤', '꿈결', '고요한 항해', '반짝이는 거리', '느린 파도', '섬의 오후']);
  assert.equal(new Set(TUNES.map((t) => t.id)).size, 112);
  assert.equal(tuneFor(0).id, 'box');
  assert.equal(tuneFor(15).id, 'box');
  assert.equal(tuneFor(16).id, 'dawn');
  assert.equal(tuneFor(6 * 16 - 1).id, 'night');
  assert.equal(tuneFor(6 * 16).id, 'drift');
  assert.equal(tuneFor(10 * 16).id, 'carousel');
  assert.equal(tuneFor(11 * 16).id, 'snow');
  assert.equal(tuneFor(19 * 16 - 1).id, 'firefly');
  assert.equal(tuneFor(BARS - 1).id, 'island');
  assert.equal(tuneFor(BARS).id, 'box');
  // Skipping ahead lands on the first bar of the following tune.
  assert.equal(nextTuneBar(0), 16);
  assert.equal(nextTuneBar(15), 16);
  assert.equal(nextTuneBar(16), 32);
  assert.equal(tuneFor(nextTuneBar(BARS - 3)).id, 'box');
});

// The tunes of pad and bells (all but the piano tune, tested on its own below).
const BELL_TUNES = TUNES.filter((t) => !t.piano);

test('every tune has four chords, eight melody notes of its own and a bell', () => {
  for (const tune of BELL_TUNES) {
    assert.equal(tune.chords.length, 4, tune.id);
    for (const c of tune.chords) {
      assert.ok(c.bass > 70 && c.bass < 135, `${tune.id} bass ${c.bass}`);
      assert.equal(c.pad.length, 3);
      for (const f of c.pad) assert.ok(f >= 170 && f <= 370, `${tune.id} pad ${f}`);
    }
    assert.equal(tune.melody.length, 8, tune.id);
    assert.deepEqual(tune.melody, [...tune.melody].sort((a, b) => a - b));
    assert.ok(tune.melody[0] >= 290 && tune.melody[7] <= 1760, tune.id);
    assert.deepEqual(tune.slots, [...tune.slots].sort((a, b) => a - b));
    assert.ok(tune.slots[0] === 0 && tune.slots[tune.slots.length - 1] <= 7, tune.id);
    assert.ok(tune.bell.length >= 0.8 && tune.bell.length <= 3 && tune.bell.overtone >= 2 && tune.bell.overtoneVolume <= 0.3, tune.id);
  }
  // No two tunes share both their chords and their scale.
  const marks = BELL_TUNES.map((t) => JSON.stringify([t.chords, t.melody]));
  assert.equal(new Set(marks).size, BELL_TUNES.length);
});

test('a tune with a figure walks along it; the notes of a bar are not all the same', () => {
  const withFigure = TUNES.filter((t) => t.motif);
  assert.deepEqual(withFigure.map((t) => t.id), ['drift', 'gayageum', 'aurora', 'carousel', 'lantern', 'waltz', 'meadow', 'clock', 'campfire', 'firefly',
    'comet', 'jupiterBands', 'saturnRings', 'dustStorm', 'paperCrane', 'pinwheel', 'path', 'skippingStone', 'notebookPage', 'sunset', 'butterfly', 'station', 'constellations', 'dreamPath', 'wayHome', 'paleBlueDot',
    'crescent', 'fullMoon', 'eclipseShadow', 'plutoHeart', 'europaSea', 'voyager', 'farSignal', 'atticRadio', 'waves', 'seasideVillage', 'seagull', 'lightCurtain', 'ginkgo', 'fallenLeaves', 'dandelion', 'bamboo', 'hillPass', 'steppingStones', 'yarn', 'knitting', 'letter', 'postbox', 'trainStation', 'alley', 'balloon', 'paperPlane', 'kite', 'observatory', 'orbit', 'andromeda', 'starlightLetter']);
  for (const tune of withFigure) {
    assert.ok(tune.motif.length >= 8 && tune.motif.every((n) => Number.isInteger(n) && n >= 0 && n < 8), tune.id);
    // Neighbours in the figure are never the same note twice.
    tune.motif.forEach((n, i) => assert.notEqual(n, tune.motif[(i + 1) % tune.motif.length], tune.id));
    const first = TUNES.indexOf(tune) * BARS_PER_TUNE;
    const heard = new Set();
    for (let bar = first; bar < first + BARS_PER_TUNE; bar++) for (const note of barPlan(bar, 'near').notes) heard.add(note.freq);
    assert.ok(heard.size >= 5, `${tune.id} ${heard.size}`);
  }
  assert.equal(BELL_TUNES.filter((t) => t.bell.wave).every((t) => t.bell.wave === 'triangle'), true);
});

test('the same bar always sounds the same', () => {
  assert.deepEqual(barPlan(13, 'near'), barPlan(13, 'near'));
  assert.notDeepEqual(barPlan(13, 'near').notes, barPlan(14, 'near').notes);
});

test("melody notes come from the tune's five-note scale, inside the bar, and stay quiet", () => {
  for (let bar = 0; bar < BARS; bar++) {
    const tune = tuneFor(bar);
    if (tune.piano || tune.pianoOf) continue;
    for (const mood of ['near', 'deep', 'surface']) {
      const { notes, pad, bass, bell } = barPlan(bar, mood);
      assert.ok(pad.length === 3 && bass > 35 && bass < 140);
      assert.equal(bell, tune.bell);
      for (const note of notes) {
        assert.ok(tune.melody.includes(note.freq), `${note.freq}`);
        assert.ok(note.at >= 0 && note.at < BAR_S - 0.5);
        assert.ok(note.volume > 0 && note.volume <= 0.05);
      }
      const times = notes.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
    }
  }
});

test('near a world each tune is busier than in deep space; on the ground it rests', () => {
  TUNES.forEach((tune, i) => {
    if (tune.piano) return;
    const count = (mood) => {
      let total = 0;
      // Four turns of this tune.
      for (let turn = 0; turn < 4; turn++) {
        for (let k = 0; k < BARS_PER_TUNE; k++) total += barPlan(turn * BARS + i * BARS_PER_TUNE + k, mood).notes.length;
      }
      return total;
    };
    assert.ok(count('near') > count('deep') * 1.5, tune.id);
    assert.ok(count('deep') > 0, tune.id);
    assert.equal(count('surface'), 0);
    // Two to five notes a bar near a world: never crowded, never empty for long.
    const perBar = count('near') / (4 * BARS_PER_TUNE);
    assert.ok(perBar >= 2 && perBar <= 5, `${tune.id}: ${perBar}`);
  });
  // Deep space drops the pad an octave.
  assert.deepEqual(barPlan(16, 'deep').pad, TUNES[1].chords[0].pad.map((f) => f / 2));
});

test('the mood follows where the traveler is', () => {
  assert.equal(moodFor({ restingOn: 'moon', surfaceKm: 0 }), 'surface');
  assert.equal(moodFor({ restingOn: null, surfaceKm: 9000 }), 'near');
  assert.equal(moodFor({ restingOn: null, surfaceKm: 300000 }), 'near');
  assert.equal(moodFor({ restingOn: null, surfaceKm: 300001 }), 'deep');
});

test('each sitting the tunes go round in a chance order, every tune once a round', () => {
  // A stand-in for chance: always the last place, then the first.
  assert.deepEqual(tuneOrder(() => 0.999), TUNES.map((_, i) => i));
  const turned = tuneOrder(() => 0);
  assert.deepEqual([...turned].sort((a, b) => a - b), TUNES.map((_, i) => i));
  assert.notDeepEqual(turned, TUNES.map((_, i) => i));
  const firsts = new Set();
  for (let k = 0; k < 200; k++) firsts.add(tuneOrder()[0]);
  assert.ok(firsts.size >= 8, `${firsts.size}`);

  const order = [3, 0, 10, 1, 2, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, ...TUNES.slice(19).map((_, i) => 19 + i)];
  assert.equal(tuneFor(barInOrder(0, order)).id, TUNES[3].id);
  assert.equal(tuneFor(barInOrder(15, order)).id, TUNES[3].id);
  assert.equal(tuneFor(barInOrder(16, order)).id, TUNES[0].id);
  assert.equal(tuneFor(barInOrder(32, order)).id, TUNES[10].id);
  // Skipping to the next tune lands on its first bar.
  assert.equal(barInOrder(nextTuneBar(5), order) % BARS_PER_TUNE, 0);
  // A round later the same tune comes back, with other notes.
  const again = TUNES.length * BARS_PER_TUNE;
  assert.equal(tuneFor(barInOrder(again, order)).id, TUNES[3].id);
  assert.notEqual(barInOrder(again, order), barInOrder(0, order));
  const heard = new Set();
  for (let p = 0; p < again; p += BARS_PER_TUNE) heard.add(tuneFor(barInOrder(p, order)).id);
  assert.equal(heard.size, TUNES.length);
});

test('after a change of language the music carries on where it stood, or starts afresh', () => {
  const order = tuneOrder(() => 0.3);
  assert.deepEqual(keptMusic({ order, bar: 37 }), { order, bar: 37 });
  // A broken or old note: the music starts afresh.
  assert.equal(keptMusic(null), null);
  assert.equal(keptMusic({ order, bar: -1 }), null);
  assert.equal(keptMusic({ order, bar: 1.5 }), null);
  assert.equal(keptMusic({ order: order.slice(1), bar: 3 }), null);
  assert.equal(keptMusic({ order: order.map(() => 0), bar: 3 }), null);
});

test('the Strauss opening climbs C, G, C twice, turns major to minor, then minor to major', () => {
  const lines = SUNRISE.brass.filter(([, , , notes]) => notes.length === 1).map(([, , , [note]]) => note);
  assert.deepEqual(lines, [261.63, 392, 523.25, 261.63, 392, 523.25]);
  const thirds = SUNRISE.brass.filter(([, , , notes]) => notes.length > 1).map(([, , , notes]) => notes[3]);
  assert.deepEqual(thirds, [329.63, 311.13, 311.13, 329.63]);
  const times = SUNRISE.brass.map(([at]) => at);
  assert.deepEqual(times, [...times].sort((a, b) => a - b));
  assert.equal(times[times.length - 1], SUNRISE.climax);
  for (const [at, length] of SUNRISE.brass) assert.ok(at + length < SUNRISE.seconds);
});

test('the piano tune plays its sixteen bars from recorded notes, softer away from worlds', () => {
  const at = TUNES.findIndex((t) => t.id === 'starryPiano');
  assert.ok(TUNES[at].piano);
  const first = at * BARS_PER_TUNE;
  const notes = (mood) => {
    const all = [];
    for (let k = 0; k < BARS_PER_TUNE; k++) {
      const plan = barPlan(first + k, mood);
      assert.deepEqual(Object.keys(plan), ['piano', 'drums']);
      const times = plan.piano.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
      all.push(...plan.piano);
    }
    return all;
  };
  const near = notes('near');
  for (const n of near) {
    assert.ok(n.midi >= midiOf('F2') && n.midi <= midiOf('E6'), `${n.midi}`);
    assert.ok(n.at >= 0 && n.at < BAR_S - 0.5 && n.volume > 0 && n.volume <= 0.8 && n.length >= 3 && n.length <= 10);
    // Every note is a recording played at most a semitone and a half off.
    const { rate } = pianoSample(n.midi);
    assert.ok(rate >= 2 ** (-1.5 / 12) && rate <= 2 ** (1.5 / 12));
  }
  assert.ok(notes('deep').length < near.length);
  assert.ok(notes('surface').length < notes('deep').length);
  // On the ground only the bass and the rolled chord at the start of each bar.
  assert.ok(notes('surface').every((n) => n.at < 0.3));
  // The last part is the loudest.
  const loud = (k) => Math.max(...barPlan(first + k, 'near').piano.map((n) => n.volume));
  assert.ok(loud(12) > loud(0));
  // Drums only in the second half, near a world, each bar's groove its own.
  const drums = (k, mood = 'near') => barPlan(first + k, mood).drums;
  for (let k = 0; k < 7; k++) assert.equal(drums(k).length, 0);
  assert.ok(drums(7).length === 1 && drums(7)[0].kind === 'swell');
  for (let k = 8; k < 15; k++) assert.ok(drums(k).length >= 10, `${k}`);
  for (let k = 8; k < 14; k++) assert.notDeepEqual(drums(k).map((d) => [d.kind, Math.round(d.at)]), drums(k + 1).map((d) => [d.kind, Math.round(d.at)]));
  assert.ok(drums(14).some((d) => d.kind === 'tom'));
  assert.equal(drums(10, 'deep').length + drums(10, 'surface').length, 0);
  assert.equal(PIANO_SAMPLES.length, 22);
  assert.deepEqual(pianoSample(midiOf('D#4')), { name: 'Ds4', rate: 1 });
});

test('the newest tunes lead the order until each has been heard once', () => {
  const order = tuneOrder(() => 0.3);
  const at = (id) => TUNES.findIndex((t) => t.id === id);
  assert.deepEqual(NEW_TUNES, ['island', 'slowWaves', 'city', 'voyage', 'dream', 'hazy', 'gentle', 'blues', 'nocturne', 'nightWalk', 'lateBallad', 'starryPiano']);
  const led = newTuneFirst(order, []);
  assert.deepEqual(led.slice(0, 12), [at('island'), at('slowWaves'), at('city'), at('voyage'), at('dream'), at('hazy'), at('gentle'), at('blues'), at('nocturne'), at('nightWalk'), at('lateBallad'), at('starryPiano')]);
  assert.deepEqual([...led].sort((a, b) => a - b), TUNES.map((_, i) => i));
  assert.equal(newTuneFirst(order, ['island', 'slowWaves', 'city', 'voyage', 'dream', 'hazy', 'gentle', 'blues', 'starryPiano', 'nightWalk', 'nocturne'])[0], at('lateBallad'));
  assert.equal(newTuneFirst(order, ['island', 'slowWaves', 'city', 'voyage', 'dream', 'hazy', 'gentle', 'blues', 'starryPiano', 'lateBallad', 'nightWalk', 'nocturne']), order);
});

test('eleven of the tunes are played on the piano: the chord at the head of each bar and the notes the bells would have', () => {
  assert.deepEqual(TUNES.filter((t) => t.pianoOf).map((t) => t.id),
    ['box', 'lullaby', 'drift', 'carousel', 'waltz', 'campfire', 'paleBlueDot', 'voyager', 'letter', 'andromeda', 'starlightLetter']);
  for (const tune of TUNES.filter((t) => t.pianoOf)) {
    const first = TUNES.indexOf(tune) * BARS_PER_TUNE;
    for (let k = 0; k < BARS_PER_TUNE; k++) {
      const near = barPlan(first + k, 'near');
      assert.equal(near.drums.length, 0);
      assert.equal(near.piano.length, 4 + 3 + near.notes.length, tune.id);
      for (const n of near.piano) assert.ok(n.midi >= midiOf('A1') && n.midi <= midiOf('C7') && n.at >= 0 && n.at < BAR_S && n.volume > 0 && n.volume <= 0.6, `${tune.id} ${JSON.stringify(n)}`);
      const times = near.piano.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
      // On the ground the chord alone.
      assert.equal(barPlan(first + k, 'surface').piano.length, 4);
    }
  }
});

test('the written-out piano tunes play their notes, fewer away from worlds, and have no drums', () => {
  for (const [id, all] of [['lateBallad', 378], ['nightWalk', 823], ['nocturne', 213]]) writtenTune(id, all);
});

function writtenTune(id, all) {
  const first = TUNES.findIndex((t) => t.id === id) * BARS_PER_TUNE;
  const count = { near: 0, deep: 0, surface: 0 };
  for (const mood of ['near', 'deep', 'surface']) {
    for (let k = 0; k < BARS_PER_TUNE; k++) {
      const plan = barPlan(first + k, mood);
      assert.equal(plan.drums.length, 0);
      const times = plan.piano.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
      for (const n of plan.piano) {
        assert.ok(n.midi >= midiOf('A1') && n.midi <= midiOf('C7') && n.at >= 0 && n.at < BAR_S && n.volume > 0 && n.volume <= 0.8 && n.length >= 0.5 && n.length <= 7, JSON.stringify(n));
      }
      assert.ok(plan.piano.length >= 2, `${mood} ${k}`);
      count[mood] += plan.piano.length;
    }
  }
  assert.equal(count.near, all);
  assert.ok(count.deep < count.near && count.surface < count.deep);
}

test('the blues tune plays its notes and, near a world only, a few drums at its turns', () => {
  const first = TUNES.findIndex((t) => t.id === 'blues') * BARS_PER_TUNE;
  const count = { near: 0, deep: 0, surface: 0 };
  let drums = 0;
  for (const mood of ['near', 'deep', 'surface']) {
    for (let k = 0; k < BARS_PER_TUNE; k++) {
      const plan = barPlan(first + k, mood);
      if (mood !== 'near') assert.equal(plan.drums.length, 0);
      else drums += plan.drums.length;
      for (const d of plan.drums) assert.ok(['kick', 'brush', 'sweep'].includes(d.kind) && d.at >= 0 && d.at < BAR_S && d.volume > 0 && d.volume <= 0.2, JSON.stringify(d));
      const times = plan.piano.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
      // (The grace notes sliding into the melody are short: 0.12 s.)
      for (const n of plan.piano) assert.ok(n.midi >= midiOf('A1') && n.midi <= midiOf('C7') && n.at >= 0 && n.at < BAR_S && n.volume > 0 && n.volume <= 0.8 && n.length >= 0.1 && n.length <= 7, JSON.stringify(n));
      assert.ok(plan.piano.length >= 2, `${mood} ${k}`);
      count[mood] += plan.piano.length;
    }
  }
  assert.equal(count.near, 263);
  assert.ok(count.deep < count.near && count.surface < count.deep);
  // Drums only now and then: 22 strokes in 128 s, and most bars have none.
  assert.equal(drums, 22);
  assert.ok([...Array(BARS_PER_TUNE).keys()].filter((k) => barPlan(first + k, 'near').drums.length === 0).length >= 8);
});

test('the tender tune 다정한 밤 plays its notes, fewer away from worlds, and has no drums', () => {
  const first = TUNES.findIndex((t) => t.id === 'gentle') * BARS_PER_TUNE;
  const count = { near: 0, deep: 0, surface: 0 };
  for (const mood of ['near', 'deep', 'surface']) {
    for (let k = 0; k < BARS_PER_TUNE; k++) {
      const plan = barPlan(first + k, mood);
      assert.equal(plan.drums.length, 0);
      const times = plan.piano.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
      // (The hammer-ons into the melody are short: 0.14 s.)
      for (const n of plan.piano) assert.ok(n.midi >= midiOf('A1') && n.midi <= midiOf('C7') && n.at >= 0 && n.at < BAR_S && n.volume > 0 && n.volume <= 0.8 && n.length >= 0.1 && n.length <= 7, JSON.stringify(n));
      assert.ok(plan.piano.length >= 2, `${mood} ${k}`);
      count[mood] += plan.piano.length;
    }
  }
  assert.equal(count.near, 483);
  assert.ok(count.deep < count.near && count.surface < count.deep);
});

test('the smoky tune 흐린 달밤 plays its notes, fewer away from worlds, and has no drums', () => {
  const first = TUNES.findIndex((t) => t.id === 'hazy') * BARS_PER_TUNE;
  const count = { near: 0, deep: 0, surface: 0 };
  for (const mood of ['near', 'deep', 'surface']) {
    for (let k = 0; k < BARS_PER_TUNE; k++) {
      const plan = barPlan(first + k, mood);
      assert.equal(plan.drums.length, 0);
      const times = plan.piano.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
      // (The notes the melody is sung into from are short, 0.16 s; the loop's bass goes down to G1.)
      for (const n of plan.piano) assert.ok(n.midi >= midiOf('G1') && n.midi <= midiOf('C7') && n.at >= 0 && n.at < BAR_S && n.volume > 0 && n.volume <= 0.8 && n.length >= 0.1 && n.length <= 7, JSON.stringify(n));
      assert.ok(plan.piano.length >= 2, `${mood} ${k}`);
      count[mood] += plan.piano.length;
    }
  }
  assert.equal(count.near, 437);
  assert.ok(count.deep < count.near && count.surface < count.deep);
});

test('the dreamy tune 꿈결 plays its notes, fewer away from worlds, and has no drums', () => {
  const first = TUNES.findIndex((t) => t.id === 'dream') * BARS_PER_TUNE;
  const count = { near: 0, deep: 0, surface: 0 };
  for (const mood of ['near', 'deep', 'surface']) {
    for (let k = 0; k < BARS_PER_TUNE; k++) {
      const plan = barPlan(first + k, mood);
      assert.equal(plan.drums.length, 0);
      const times = plan.piano.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
      // (Its lowest note is the bridge's B1.)
      for (const n of plan.piano) assert.ok(n.midi >= midiOf('A1') && n.midi <= midiOf('C7') && n.at >= 0 && n.at < BAR_S && n.volume > 0 && n.volume <= 0.8 && n.length >= 0.5 && n.length <= 7, JSON.stringify(n));
      assert.ok(plan.piano.length >= 2, `${mood} ${k}`);
      count[mood] += plan.piano.length;
    }
  }
  assert.equal(count.near, 571);
  assert.ok(count.deep < count.near && count.surface < count.deep);
});

test('the jazz ballad 고요한 항해 plays its notes, fewer away from worlds, and has no drums', () => {
  const first = TUNES.findIndex((t) => t.id === 'voyage') * BARS_PER_TUNE;
  const count = { near: 0, deep: 0, surface: 0 };
  for (const mood of ['near', 'deep', 'surface']) {
    for (let k = 0; k < BARS_PER_TUNE; k++) {
      const plan = barPlan(first + k, mood);
      assert.equal(plan.drums.length, 0);
      const times = plan.piano.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
      // (The slides into the melody are short: 0.13 s.)
      for (const n of plan.piano) assert.ok(n.midi >= midiOf('A1') && n.midi <= midiOf('C7') && n.at >= 0 && n.at < BAR_S && n.volume > 0 && n.volume <= 0.8 && n.length >= 0.1 && n.length <= 7, JSON.stringify(n));
      assert.ok(plan.piano.length >= 2, `${mood} ${k}`);
      count[mood] += plan.piano.length;
    }
  }
  assert.equal(count.near, 413);
  assert.ok(count.deep < count.near && count.surface < count.deep);
});

test('the city-pop tune 반짝이는 거리 plays its notes and, near a world only, a light kit with fills', () => {
  const first = TUNES.findIndex((t) => t.id === 'city') * BARS_PER_TUNE;
  const count = { near: 0, deep: 0, surface: 0 };
  const kinds = new Set();
  let drums = 0;
  for (const mood of ['near', 'deep', 'surface']) {
    for (let k = 0; k < BARS_PER_TUNE; k++) {
      const plan = barPlan(first + k, mood);
      if (mood !== 'near') assert.equal(plan.drums.length, 0);
      else drums += plan.drums.length;
      for (const d of plan.drums) {
        kinds.add(d.kind);
        assert.ok(d.at >= 0 && d.at < BAR_S && d.volume > 0 && d.volume <= 0.2 && (d.kind !== 'tom' || d.hz > 0), JSON.stringify(d));
      }
      const times = plan.piano.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
      // (The short off-beat chords last 0.14 s; the bass goes down to B flat 1.)
      for (const n of plan.piano) assert.ok(n.midi >= midiOf('Bb1') && n.midi <= midiOf('C7') && n.at >= 0 && n.at < BAR_S && n.volume > 0 && n.volume <= 0.8 && n.length >= 0.1 && n.length <= 7, JSON.stringify(n));
      assert.ok(plan.piano.length >= 2, `${mood} ${k}`);
      count[mood] += plan.piano.length;
    }
  }
  assert.equal(count.near, 1544);
  assert.ok(count.deep < count.near && count.surface < count.deep);
  assert.equal(drums, 751);
  assert.deepEqual([...kinds].sort(), ['crash', 'hat', 'kick', 'openHat', 'snare', 'tom']);
});

test('the island tune 섬의 오후 plays its notes and, near a world only, a few brushes at its turns', () => {
  const first = TUNES.findIndex((t) => t.id === 'island') * BARS_PER_TUNE;
  const count = { near: 0, deep: 0, surface: 0 };
  let drums = 0;
  for (const mood of ['near', 'deep', 'surface']) {
    for (let k = 0; k < BARS_PER_TUNE; k++) {
      const plan = barPlan(first + k, mood);
      if (mood !== 'near') assert.equal(plan.drums.length, 0);
      else drums += plan.drums.length;
      for (const d of plan.drums) assert.ok(['kick', 'brush', 'sweep'].includes(d.kind) && d.at >= 0 && d.at < BAR_S && d.volume > 0 && d.volume <= 0.2, JSON.stringify(d));
      const times = plan.piano.map((n) => n.at);
      assert.deepEqual(times, [...times].sort((a, b) => a - b));
      // (The grace notes sliding into the melody are short: 0.12 s.)
      for (const n of plan.piano) assert.ok(n.midi >= midiOf('A1') && n.midi <= midiOf('C7') && n.at >= 0 && n.at < BAR_S && n.volume > 0 && n.volume <= 0.8 && n.length >= 0.1 && n.length <= 7, JSON.stringify(n));
      assert.ok(plan.piano.length >= 2, `${mood} ${k}`);
      count[mood] += plan.piano.length;
    }
  }
  assert.equal(count.near, 541);
  assert.ok(count.deep < count.near && count.surface < count.deep);
  // Drums only in the second half and at its turns: 24 strokes, most bars have none.
  assert.equal(drums, 24);
  assert.ok([...Array(BARS_PER_TUNE).keys()].filter((k) => barPlan(first + k, 'near').drums.length === 0).length >= 8);
});
