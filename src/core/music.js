import { t } from './i18n.js';
import { LATE_BALLAD } from './pianoBallad.js';
import { NIGHT_WALK } from './pianoNightWalk.js';
import { NOCTURNE } from './pianoNocturne.js';
import { BLUES, BLUES_DRUMS } from './pianoBlues.js';
import { GENTLE } from './pianoGentle.js';
import { HAZY } from './pianoHazy.js';
import { DREAM } from './pianoDream.js';
import { VOYAGE } from './pianoVoyage.js';
import { CITY, CITY_DRUMS } from './pianoCity.js';
import { WAVES } from './pianoWaves.js';
import { ISLAND, ISLAND_DRUMS } from './pianoIsland.js';
// Background music, decided here and played by ui/sound.js. No sound files: a slow pad
// of three notes per bar under a few bell notes, different every bar but always the
// same for a given bar number. A hundred tunes take turns, each with its own four chords,
// five-note scale, beat and bell.

export const BAR_S = 8;
// Each tune plays this many bars (about two minutes), then the next one starts.
export const BARS_PER_TUNE = 16;

const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
// 'A4' → 69, 'C4' → 60, 'Bb2' → 46.
export function midiOf(name) {
  const [, letter, mark, octave] = name.match(/^([A-G])([#b]?)(\d)$/);
  return 12 * (Number(octave) + 1) + STEPS[letter] + { '#': 1, b: -1, '': 0 }[mark];
}
// 'A4' → 440, 'Bb2' → 116.54, 'F#4' → 369.99.
function hz(name) {
  return Math.round(440 * 2 ** ((midiOf(name) - 69) / 12) * 100) / 100;
}
const chord = (bass, ...pad) => ({ bass: hz(bass), pad: pad.map(hz) });
const scale = (names) => names.split(' ').map(hz);

// A minor, F, C, G: the pad's three notes (Hz) and a bass note under them.
export const CHORDS = [
  chord('A2', 'A3', 'C4', 'E4'),
  chord('F2', 'F3', 'A3', 'C4'),
  chord('C3', 'G3', 'C4', 'E4'),
  chord('G2', 'G3', 'B3', 'D4'),
];
// A minor pentatonic over two octaves: any of these fits any of the chords.
export const MELODY = scale('A4 C5 D5 E5 G5 A5 C6 D6');

// slots: where a melody note may fall inside a bar, in seconds.
// busy: the share of slots that sound near a world (deep space: about a third of it).
// bell: how long a note rings, and its overtone (a multiple of the note, and how loud);
//   wave: 'triangle' for a plucked sound (a sine, the music box, when left out).
// motif: a figure, as places in the melody; the notes that sound walk along it in
//   order instead of being picked by chance (which notes sound is still by chance).
export const TUNES = [
  {
    id: 'box', name: t('오르골'), pianoOf: true,
    chords: CHORDS, melody: MELODY,
    slots: [0, 1, 2, 3, 4, 5, 6, 7], busy: 0.45,
    bell: { length: 1.4, overtone: 3, overtoneVolume: 0.2 },
  },
  {
    // C major, bright and open.
    id: 'dawn', name: t('새벽'),
    chords: [chord('C3', 'G3', 'C4', 'E4'), chord('A2', 'A3', 'C4', 'E4'), chord('F2', 'A3', 'C4', 'F4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('C5 D5 E5 G5 A5 C6 D6 E6'),
    slots: [0, 1, 2, 3, 4, 5, 6, 7], busy: 0.5,
    bell: { length: 1.0, overtone: 2, overtoneVolume: 0.25 },
  },
  {
    // D dorian: minor with a raised sixth, like a calm sea.
    id: 'sea', name: t('먼 바다'),
    chords: [chord('D2', 'A3', 'D4', 'F4'), chord('G2', 'G3', 'B3', 'D4'), chord('C3', 'G3', 'C4', 'E4'), chord('A2', 'A3', 'C4', 'E4')],
    melody: scale('D5 F5 G5 A5 C6 D6 F6 G6'),
    slots: [0, 1.5, 3, 4, 5.5, 7], busy: 0.5,
    bell: { length: 1.8, overtone: 3, overtoneVolume: 0.15 },
  },
  {
    // F major in threes: a cradle song.
    id: 'lullaby', name: t('자장가'), pianoOf: true,
    chords: [chord('F2', 'A3', 'C4', 'F4'), chord('D2', 'A3', 'D4', 'F4'), chord('Bb2', 'Bb3', 'D4', 'F4'), chord('C3', 'G3', 'C4', 'E4')],
    melody: scale('C5 D5 F5 G5 A5 C6 D6 F6'),
    slots: [0, 1.33, 2.67, 4, 5.33, 6.67], busy: 0.6,
    bell: { length: 1.6, overtone: 4, overtoneVolume: 0.12 },
  },
  {
    // E minor, high and glassy.
    id: 'stars', name: t('별무리'),
    chords: [chord('E2', 'G3', 'B3', 'E4'), chord('C3', 'G3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4'), chord('D2', 'A3', 'D4', 'F#4')],
    melody: scale('E5 G5 A5 B5 D6 E6 G6 A6'),
    slots: [0, 0.5, 1, 2, 3, 4, 4.5, 5, 6, 7], busy: 0.35,
    bell: { length: 0.9, overtone: 2, overtoneVolume: 0.3 },
  },
  {
    // D minor, low and slow, one long note at a time.
    id: 'night', name: t('깊은 밤'),
    chords: [chord('D2', 'A3', 'D4', 'F4'), chord('A2', 'A3', 'C4', 'E4'), chord('Bb2', 'Bb3', 'D4', 'F4'), chord('F2', 'A3', 'C4', 'F4')],
    melody: scale('D4 F4 G4 A4 C5 D5 F5 G5'),
    slots: [0, 2, 4, 6], busy: 0.7,
    bell: { length: 2.6, overtone: 2, overtoneVolume: 0.2 },
  },
  // The five below came later (2026-10-03: six were heard too often). Each also has a
  // figure of its own, so they do not sound like the first six with other notes.
  {
    // G major in fives: a slow climb and back down.
    id: 'drift', name: t('유영'), pianoOf: true,
    chords: [chord('G2', 'G3', 'B3', 'D4'), chord('E2', 'G3', 'B3', 'E4'), chord('C3', 'G3', 'C4', 'E4'), chord('D2', 'A3', 'D4', 'F#4')],
    melody: scale('G4 A4 B4 D5 E5 G5 A5 B5'),
    slots: [0, 1.6, 3.2, 4.8, 6.4], busy: 0.62,
    bell: { length: 2.0, overtone: 2, overtoneVolume: 0.18 },
    motif: [0, 2, 3, 5, 7, 5, 3, 2],
  },
  {
    // B minor, many short drops: rain on a window.
    id: 'rain', name: t('빗방울'),
    chords: [chord('B2', 'F#3', 'B3', 'D4'), chord('G2', 'G3', 'B3', 'D4'), chord('D2', 'A3', 'D4', 'F#4'), chord('A2', 'A3', 'C#4', 'E4')],
    melody: scale('D5 E5 F#5 A5 B5 D6 E6 F#6'),
    slots: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7], busy: 0.24,
    bell: { length: 0.8, overtone: 4, overtoneVolume: 0.1, wave: 'triangle' },
  },
  {
    // The five notes of a Korean tune on G, plucked: two close together, then a wait.
    id: 'gayageum', name: t('가야금'),
    chords: [chord('G2', 'G3', 'C4', 'D4'), chord('C3', 'G3', 'C4', 'E4'), chord('G2', 'G3', 'A3', 'D4'), chord('D2', 'A3', 'D4', 'E4')],
    melody: scale('D4 E4 G4 A4 C5 D5 E5 G5'),
    slots: [0, 0.4, 2, 2.4, 4, 5, 5.4, 7], busy: 0.5,
    bell: { length: 1.3, overtone: 2, overtoneVolume: 0.3, wave: 'triangle' },
    motif: [3, 5, 4, 3, 2, 3, 5, 7, 6, 5, 3, 2],
  },
  {
    // D major, wide and bright, a falling line.
    id: 'aurora', name: t('오로라'),
    chords: [chord('D2', 'A3', 'D4', 'F#4'), chord('B2', 'F#3', 'B3', 'D4'), chord('G2', 'G3', 'B3', 'D4'), chord('A2', 'A3', 'C#4', 'E4')],
    melody: scale('A4 B4 D5 E5 F#5 A5 B5 D6'),
    slots: [0, 1, 2, 3, 4, 5, 6, 7], busy: 0.4,
    bell: { length: 2.4, overtone: 3, overtoneVolume: 0.12 },
    motif: [7, 6, 4, 5, 4, 2, 3, 1],
  },
  {
    // B flat major in threes, up and down like a merry-go-round.
    id: 'carousel', name: t('회전목마'), pianoOf: true,
    chords: [chord('Bb2', 'Bb3', 'D4', 'F4'), chord('G2', 'G3', 'Bb3', 'D4'), chord('Eb2', 'G3', 'Bb3', 'Eb4'), chord('F2', 'A3', 'C4', 'F4')],
    melody: scale('Bb4 C5 D5 F5 G5 Bb5 C6 D6'),
    slots: [0, 1.33, 2.67, 4, 5.33, 6.67], busy: 0.62,
    bell: { length: 1.1, overtone: 2, overtoneVolume: 0.22 },
    motif: [0, 2, 4, 1, 3, 5, 2, 4, 6, 4, 2, 1],
  },
  // The nine below made it twenty (the user, 2026-10-07: "BGM 더 넣자. 20개 채워").
  {
    // A major, high and thin, with gaps: snow coming down.
    id: 'snow', name: t('눈송이'),
    chords: [chord('A2', 'A3', 'C#4', 'E4'), chord('F#2', 'F#3', 'A3', 'C#4'), chord('D2', 'A3', 'D4', 'F#4'), chord('E2', 'G#3', 'B3', 'E4')],
    melody: scale('A4 B4 C#5 E5 F#5 A5 B5 C#6'),
    slots: [0, 1, 2.5, 4, 5, 6.5], busy: 0.42,
    bell: { length: 1.5, overtone: 4, overtoneVolume: 0.1 },
  },
  {
    // E dorian, low and warm, a small figure that turns back on itself.
    id: 'lantern', name: t('등불'),
    chords: [chord('E2', 'G3', 'B3', 'E4'), chord('A2', 'A3', 'C#4', 'E4'), chord('D2', 'A3', 'D4', 'F#4'), chord('B2', 'F#3', 'B3', 'D4')],
    melody: scale('E4 F#4 A4 B4 D5 E5 F#5 A5'),
    slots: [0, 2, 3, 4, 6, 7], busy: 0.55,
    bell: { length: 2.0, overtone: 2, overtoneVolume: 0.22 },
    motif: [0, 3, 2, 4, 3, 5, 4, 2],
  },
  {
    // G minor in threes: a slow waltz.
    id: 'waltz', name: t('달빛 왈츠'), pianoOf: true,
    chords: [chord('G2', 'G3', 'Bb3', 'D4'), chord('Eb2', 'G3', 'Bb3', 'Eb4'), chord('Bb2', 'Bb3', 'D4', 'F4'), chord('D2', 'A3', 'D4', 'F#4')],
    melody: scale('G4 Bb4 C5 D5 F5 G5 Bb5 C6'),
    slots: [0, 1.33, 2.67, 4, 5.33, 6.67], busy: 0.55,
    bell: { length: 1.4, overtone: 3, overtoneVolume: 0.15 },
    motif: [4, 3, 1, 2, 4, 5, 7, 5, 4, 2, 3, 1],
  },
  {
    // F major, plucked and quick: a walk across a field.
    id: 'meadow', name: t('풀밭'),
    chords: [chord('F2', 'A3', 'C4', 'F4'), chord('C3', 'G3', 'C4', 'E4'), chord('D2', 'A3', 'D4', 'F4'), chord('Bb2', 'Bb3', 'D4', 'F4')],
    melody: scale('F4 G4 A4 C5 D5 F5 G5 A5'),
    slots: [0, 0.5, 1, 2, 3, 4, 4.5, 5, 6, 7], busy: 0.4,
    bell: { length: 0.9, overtone: 2, overtoneVolume: 0.25, wave: 'triangle' },
    motif: [0, 2, 4, 3, 2, 4, 5, 7, 5, 4, 2, 1],
  },
  {
    // C major, a short bright bell on every beat, always coming back to the same note.
    id: 'clock', name: t('시계탑'),
    chords: [chord('C3', 'G3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4'), chord('A2', 'A3', 'C4', 'E4'), chord('F2', 'A3', 'C4', 'F4')],
    melody: scale('G4 A4 C5 D5 E5 G5 A5 C6'),
    slots: [0, 1, 2, 3, 4, 5, 6, 7], busy: 0.58,
    bell: { length: 0.8, overtone: 5, overtoneVolume: 0.12 },
    motif: [2, 4, 2, 5, 2, 6, 3, 0],
  },
  {
    // E minor, plucked, in pairs with a gap: sparks from a fire.
    id: 'campfire', name: t('모닥불'), pianoOf: true,
    chords: [chord('E2', 'G3', 'B3', 'E4'), chord('D2', 'A3', 'D4', 'F#4'), chord('C3', 'G3', 'C4', 'E4'), chord('B2', 'F#3', 'B3', 'D4')],
    melody: scale('B4 D5 E5 F#5 G5 B5 D6 E6'),
    slots: [0, 1.5, 2, 3.5, 4, 5.5, 6, 7], busy: 0.45,
    bell: { length: 1.2, overtone: 3, overtoneVolume: 0.18, wave: 'triangle' },
    motif: [1, 2, 4, 2, 1, 0, 2, 4, 5, 4, 2, 0],
  },
  {
    // E flat major, long notes far apart, the longest ring of all.
    id: 'galaxy', name: t('은하수'),
    chords: [chord('Eb2', 'G3', 'Bb3', 'Eb4'), chord('C3', 'G3', 'C4', 'Eb4'), chord('Ab2', 'Ab3', 'C4', 'Eb4'), chord('Bb2', 'Bb3', 'D4', 'F4')],
    melody: scale('Bb4 C5 Eb5 F5 G5 Bb5 C6 Eb6'),
    slots: [0, 1, 3, 4, 5, 7], busy: 0.5,
    bell: { length: 2.8, overtone: 2, overtoneVolume: 0.12 },
  },
  {
    // F sharp minor, high: two quick notes and a wait, lights going on and off.
    id: 'firefly', name: t('반딧불'),
    chords: [chord('F#2', 'F#3', 'A3', 'C#4'), chord('D2', 'A3', 'D4', 'F#4'), chord('A2', 'A3', 'C#4', 'E4'), chord('E2', 'G#3', 'B3', 'E4')],
    melody: scale('C#5 E5 F#5 A5 B5 C#6 E6 F#6'),
    slots: [0, 0.3, 1.5, 3, 3.3, 4.5, 6, 6.3], busy: 0.38,
    bell: { length: 0.8, overtone: 3, overtoneVolume: 0.2 },
    motif: [5, 4, 2, 4, 5, 7, 6, 4, 2, 1, 2, 4],
  },
  // (밀물, "the tide", stood among the twenty above till the user said "노래 밀물은 빼줘".)
  // The thirty below made it forty-nine (the user, 2026-10-19: "음악을 30곡 더 만들어"): other
  // keys and modes (lydian, mixolydian, phrygian among them), other progressions, beats
  // and bells, made by a script that checked each against the rules in tests/music.test.js.
  {
    // G major, high and plain: the last star before the day.
    id: 'morningStar', name: t('샛별'),
    chords: [chord('G2', 'G3', 'B3', 'D4'), chord('D2', 'F#3', 'A3', 'D4'), chord('E2', 'G3', 'B3', 'E4'), chord('C3', 'G3', 'C4', 'E4')],
    melody: scale('G4 A4 B4 D5 E5 G5 A5 B5'),
    slots: [0, 1, 2, 3, 4, 5, 6, 7], busy: 0.42,
    bell: { length: 1.2, overtone: 3, overtoneVolume: 0.18 },
  },
  {
    // D lydian, bright with the raised fourth: something passing fast.
    id: 'comet', name: t('꼬리별'),
    chords: [chord('D2', 'F#3', 'A3', 'D4'), chord('E2', 'G#3', 'B3', 'E4'), chord('D2', 'F#3', 'A3', 'D4'), chord('A2', 'A3', 'C#4', 'E4')],
    melody: scale('D5 E5 F#5 G#5 A5 B5 C#6 D6'),
    slots: [0, 0.5, 1.5, 3, 3.5, 4.5, 6], busy: 0.45,
    bell: { length: 0.9, overtone: 2, overtoneVolume: 0.22, wave: "triangle" },
    motif: [0, 2, 4, 6, 7, 6, 4, 2],
  },
  {
    // A minor, low and slow: a big thing moving far off.
    id: 'whale', name: t('고래자리'),
    chords: [chord('A2', 'A3', 'C4', 'E4'), chord('F2', 'F3', 'A3', 'C4'), chord('D2', 'F3', 'A3', 'D4'), chord('E2', 'G3', 'B3', 'E4')],
    melody: scale('A4 C5 D5 E5 G5 A5 C6 D6'),
    slots: [0, 2.5, 4, 6.5], busy: 0.6,
    bell: { length: 2.6, overtone: 2, overtoneVolume: 0.12 },
  },
  {
    // E dorian, quick soft drops.
    id: 'silverRain', name: t('은빛 비'),
    chords: [chord('E2', 'G3', 'B3', 'E4'), chord('A2', 'A3', 'C#4', 'E4'), chord('D2', 'F#3', 'A3', 'D4'), chord('A2', 'A3', 'C#4', 'E4')],
    melody: scale('E5 G5 A5 B5 D6 E6 G6 A6'),
    slots: [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0], busy: 0.28,
    bell: { length: 0.8, overtone: 4, overtoneVolume: 0.12, wave: "triangle" },
  },
  {
    // C mixolydian, round and turning.
    id: 'jupiterBands', name: t('목성의 띠'),
    chords: [chord('C3', 'G3', 'C4', 'E4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('F2', 'F3', 'A3', 'C4'), chord('C3', 'G3', 'C4', 'E4')],
    melody: scale('C5 D5 E5 F5 G5 A5 A#5 C6'),
    slots: [0, 1, 2, 4, 5, 6], busy: 0.48,
    bell: { length: 1.4, overtone: 3, overtoneVolume: 0.2 },
    motif: [0, 2, 4, 2, 5, 4, 2, 1],
  },
  {
    // F major in threes: rings going round.
    id: 'saturnRings', name: t('토성 고리'),
    chords: [chord('F2', 'F3', 'A3', 'C4'), chord('A2', 'A3', 'C4', 'E4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('C3', 'G3', 'C4', 'E4')],
    melody: scale('F4 G4 A4 C5 D5 F5 G5 A5'),
    slots: [0, 1.33, 2.67, 4, 5.33, 6.67], busy: 0.55,
    bell: { length: 1.6, overtone: 2, overtoneVolume: 0.2 },
    motif: [0, 1, 2, 4, 2, 1, 3, 2, 0, 2, 4, 5],
  },
  {
    // B minor, glassy and high.
    id: 'iceMoon', name: t('얼음 달'),
    chords: [chord('B2', 'F#3', 'B3', 'D4'), chord('G2', 'G3', 'B3', 'D4'), chord('D2', 'F#3', 'A3', 'D4'), chord('A2', 'A3', 'C#4', 'E4')],
    melody: scale('B4 D5 E5 F#5 A5 B5 D6 E6'),
    slots: [0, 0.75, 2, 3, 3.75, 5, 6], busy: 0.38,
    bell: { length: 1.0, overtone: 5, overtoneVolume: 0.15 },
  },
  {
    // D phrygian, dry and dark: a wind on Mars.
    id: 'dustStorm', name: t('모래바람'),
    chords: [chord('D2', 'F3', 'A3', 'D4'), chord('D#2', 'G3', 'A#3', 'D#4'), chord('D2', 'F3', 'A3', 'D4'), chord('C3', 'G3', 'C4', 'D#4')],
    melody: scale('D4 D#4 F4 G4 A4 A#4 C5 D5'),
    slots: [0, 0.4, 2, 2.4, 4, 4.4, 6, 6.4], busy: 0.4,
    bell: { length: 0.9, overtone: 3, overtoneVolume: 0.25, wave: "triangle" },
    motif: [4, 3, 1, 0, 1, 3, 4, 6],
  },
  {
    // A major, a long note now and then: a light turning.
    id: 'lighthouse', name: t('등대'),
    chords: [chord('A2', 'A3', 'C#4', 'E4'), chord('D2', 'F#3', 'A3', 'D4'), chord('A2', 'A3', 'C#4', 'E4'), chord('E2', 'G#3', 'B3', 'E4')],
    melody: scale('A4 B4 C#5 E5 F#5 A5 B5 C#6'),
    slots: [0, 2.5, 4, 6.5], busy: 0.65,
    bell: { length: 2.8, overtone: 2, overtoneVolume: 0.1 },
  },
  {
    // G dorian, light and folded.
    id: 'paperCrane', name: t('종이학'),
    chords: [chord('G2', 'G3', 'A#3', 'D4'), chord('C3', 'G3', 'C4', 'E4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('D2', 'F3', 'A3', 'D4')],
    melody: scale('G4 A#4 C5 D5 F5 G5 A#5 C6'),
    slots: [0, 1, 1.5, 3, 4, 5, 5.5, 7], busy: 0.42,
    bell: { length: 1.1, overtone: 3, overtoneVolume: 0.2, wave: "triangle" },
    motif: [0, 2, 1, 3, 2, 4, 3, 5],
  },
  {
    // E major, quick and turning in fives.
    id: 'pinwheel', name: t('바람개비'),
    chords: [chord('E2', 'G#3', 'B3', 'E4'), chord('F#2', 'F#3', 'A3', 'C#4'), chord('A2', 'A3', 'C#4', 'E4'), chord('B2', 'F#3', 'B3', 'D#4')],
    melody: scale('E4 F#4 G#4 B4 C#5 E5 F#5 G#5'),
    slots: [0, 1.6, 3.2, 4.8, 6.4], busy: 0.6,
    bell: { length: 0.8, overtone: 4, overtoneVolume: 0.15 },
    motif: [0, 1, 2, 3, 4, 3, 2, 1],
  },
  {
    // F# minor, scattered high notes.
    id: 'meteorShower', name: t('별똥비'),
    chords: [chord('F#2', 'F#3', 'A3', 'C#4'), chord('B2', 'F#3', 'B3', 'D4'), chord('D2', 'F#3', 'A3', 'D4'), chord('E2', 'G#3', 'B3', 'E4')],
    melody: scale('F#4 A4 B4 C#5 E5 F#5 A5 B5'),
    slots: [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0], busy: 0.28,
    bell: { length: 0.8, overtone: 3, overtoneVolume: 0.25 },
  },
  {
    // D major, walking.
    id: 'path', name: t('오솔길'),
    chords: [chord('D2', 'F#3', 'A3', 'D4'), chord('G2', 'G3', 'B3', 'D4'), chord('A2', 'A3', 'C#4', 'E4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('D4 E4 F#4 G4 A4 B4 C#5 D5'),
    slots: [0, 1, 2, 4, 5, 6], busy: 0.5,
    bell: { length: 1.2, overtone: 2, overtoneVolume: 0.22, wave: "triangle" },
    motif: [0, 1, 2, 3, 4, 3, 2, 1],
  },
  {
    // B flat major, three hops and a sink.
    id: 'skippingStone', name: t('물수제비'),
    chords: [chord('A#2', 'F3', 'A#3', 'D4'), chord('D#2', 'G3', 'A#3', 'D#4'), chord('F2', 'F3', 'A3', 'C4'), chord('G2', 'G3', 'A#3', 'D4')],
    melody: scale('A#4 C5 D5 F5 G5 A#5 C6 D6'),
    slots: [0, 0.4, 2, 2.4, 4, 4.4, 6, 6.4], busy: 0.45,
    bell: { length: 0.9, overtone: 4, overtoneVolume: 0.18 },
    motif: [2, 4, 5, 7, 5, 4, 2, 0],
  },
  {
    // E flat major, warm and slow: an afternoon on the porch.
    id: 'porch', name: t('할머니 마루'),
    chords: [chord('D#2', 'G3', 'A#3', 'D#4'), chord('C3', 'G3', 'C4', 'D#4'), chord('F2', 'F3', 'G#3', 'C4'), chord('A#2', 'F3', 'A#3', 'D4')],
    melody: scale('D#4 F4 G4 A#4 C5 D#5 F5 G5'),
    slots: [0, 1.5, 3, 4, 5.5, 7], busy: 0.45,
    bell: { length: 2.2, overtone: 2, overtoneVolume: 0.12 },
  },
  {
    // C major, plain like handwriting.
    id: 'notebookPage', name: t('수첩 한 장'),
    chords: [chord('C3', 'G3', 'C4', 'E4'), chord('F2', 'F3', 'A3', 'C4'), chord('A2', 'A3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('C5 D5 E5 F5 G5 A5 B5 C6'),
    slots: [0, 1, 2, 3, 4, 5, 6, 7], busy: 0.4,
    bell: { length: 1.3, overtone: 3, overtoneVolume: 0.15 },
    motif: [0, 2, 4, 3, 1, 3, 5, 4],
  },
  {
    // G mixolydian, open and sunny.
    id: 'sunflower', name: t('해바라기'),
    chords: [chord('G2', 'G3', 'B3', 'D4'), chord('F2', 'F3', 'A3', 'C4'), chord('G2', 'G3', 'B3', 'D4'), chord('C3', 'G3', 'C4', 'E4')],
    melody: scale('G4 A4 B4 D5 E5 G5 A5 B5'),
    slots: [0, 0.75, 2, 3, 3.75, 5, 6], busy: 0.5,
    bell: { length: 1.0, overtone: 2, overtoneVolume: 0.25, wave: "triangle" },
  },
  {
    // A dorian, few soft notes.
    id: 'firstSnow', name: t('첫눈'),
    chords: [chord('A2', 'A3', 'C4', 'E4'), chord('D2', 'F#3', 'A3', 'D4'), chord('A2', 'A3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('A4 C5 D5 E5 G5 A5 C6 D6'),
    slots: [0, 2, 4, 6], busy: 0.62,
    bell: { length: 2.4, overtone: 4, overtoneVolume: 0.1 },
  },
  {
    // F major, light drops.
    id: 'springRain', name: t('봄비'),
    chords: [chord('F2', 'F3', 'A3', 'C4'), chord('D2', 'F3', 'A3', 'D4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('C3', 'G3', 'C4', 'E4')],
    melody: scale('F5 G5 A5 C6 D6 F6 G6 A6'),
    slots: [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0], busy: 0.3,
    bell: { length: 0.8, overtone: 2, overtoneVolume: 0.15, wave: "triangle" },
  },
  {
    // D major, warm and sinking.
    id: 'sunset', name: t('저녁놀'),
    chords: [chord('D2', 'F#3', 'A3', 'D4'), chord('G2', 'G3', 'B3', 'D4'), chord('B2', 'F#3', 'B3', 'D4'), chord('A2', 'A3', 'C#4', 'E4')],
    melody: scale('D4 E4 F#4 A4 B4 D5 E5 F#5'),
    slots: [0, 1.5, 3, 4, 5.5, 7], busy: 0.45,
    bell: { length: 2.0, overtone: 2, overtoneVolume: 0.14 },
    motif: [7, 6, 5, 4, 3, 2, 1, 0],
  },
  {
    // E minor, still water and a ripple.
    id: 'pond', name: t('연못'),
    chords: [chord('E2', 'G3', 'B3', 'E4'), chord('A2', 'A3', 'C4', 'E4'), chord('C3', 'G3', 'C4', 'E4'), chord('D2', 'F#3', 'A3', 'D4')],
    melody: scale('E4 G4 A4 B4 D5 E5 G5 A5'),
    slots: [0, 2.5, 4, 6.5], busy: 0.6,
    bell: { length: 2.5, overtone: 3, overtoneVolume: 0.1 },
  },
  {
    // B major, fluttering.
    id: 'butterfly', name: t('나비'),
    chords: [chord('B2', 'F#3', 'B3', 'D#4'), chord('E2', 'G#3', 'B3', 'E4'), chord('B2', 'F#3', 'B3', 'D#4'), chord('F#2', 'F#3', 'A#3', 'C#4')],
    melody: scale('B4 C#5 D#5 F#5 G#5 B5 C#6 D#6'),
    slots: [0, 0.4, 2, 2.4, 4, 4.4, 6, 6.4], busy: 0.42,
    bell: { length: 0.8, overtone: 5, overtoneVolume: 0.12, wave: "triangle" },
    motif: [3, 4, 3, 5, 4, 6, 5, 7],
  },
  {
    // C minor, wide and empty: the Moon's plain.
    id: 'seaOfTranquility', name: t('고요의 바다'),
    chords: [chord('C3', 'G3', 'C4', 'D#4'), chord('G#2', 'G#3', 'C4', 'D#4'), chord('F2', 'F3', 'G#3', 'C4'), chord('A#2', 'F3', 'A#3', 'D4')],
    melody: scale('C5 D#5 F5 G5 A#5 C6 D#6 F6'),
    slots: [0, 2, 4, 6], busy: 0.62,
    bell: { length: 2.9, overtone: 2, overtoneVolume: 0.1 },
  },
  {
    // E phrygian, Mars in the distance.
    id: 'redPlanet', name: t('붉은 행성'),
    chords: [chord('E2', 'G3', 'B3', 'E4'), chord('F2', 'F3', 'A3', 'C4'), chord('D2', 'F3', 'A3', 'D4'), chord('E2', 'G3', 'B3', 'E4')],
    melody: scale('E4 G4 A4 B4 D5 E5 G5 A5'),
    slots: [0, 0.5, 1.5, 3, 3.5, 4.5, 6], busy: 0.4,
    bell: { length: 1.4, overtone: 3, overtoneVolume: 0.2 },
  },
  {
    // A mixolydian, a steady loop round the Earth.
    id: 'station', name: t('우주정거장'),
    chords: [chord('A2', 'A3', 'C#4', 'E4'), chord('G2', 'G3', 'B3', 'D4'), chord('D2', 'F#3', 'A3', 'D4'), chord('E2', 'G3', 'B3', 'E4')],
    melody: scale('A4 B4 C#5 D5 E5 F#5 G5 A5'),
    slots: [0, 1, 2, 3, 4, 5, 6, 7], busy: 0.38,
    bell: { length: 1.0, overtone: 2, overtoneVolume: 0.2, wave: "triangle" },
    motif: [0, 4, 2, 5, 3, 6, 4, 7],
  },
  {
    // F lydian, dots joined by lines.
    id: 'constellations', name: t('별자리'),
    chords: [chord('F2', 'F3', 'A3', 'C4'), chord('G2', 'G3', 'B3', 'D4'), chord('C3', 'G3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('F4 G4 A4 B4 C5 D5 E5 F5'),
    slots: [0, 1, 1.5, 3, 4, 5, 5.5, 7], busy: 0.4,
    bell: { length: 1.6, overtone: 3, overtoneVolume: 0.18 },
    motif: [0, 4, 1, 5, 2, 6, 3, 7],
  },
  {
    // B flat dorian, far and slow.
    id: 'acrossTheGalaxy', name: t('은하 건너'),
    chords: [chord('A#2', 'F3', 'A#3', 'C#4'), chord('D#2', 'G3', 'A#3', 'D#4'), chord('F2', 'F3', 'G#3', 'C4'), chord('G#2', 'G#3', 'C4', 'D#4')],
    melody: scale('A#4 C#5 D#5 F5 G#5 A#5 C#6 D#6'),
    slots: [0, 1.5, 3, 4, 5.5, 7], busy: 0.42,
    bell: { length: 2.4, overtone: 2, overtoneVolume: 0.12 },
  },
  {
    // G major in threes, sleepy.
    id: 'dreamPath', name: t('꿈길'),
    chords: [chord('G2', 'G3', 'B3', 'D4'), chord('B2', 'F#3', 'B3', 'D4'), chord('C3', 'G3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('G4 A4 B4 D5 E5 G5 A5 B5'),
    slots: [0, 1.33, 2.67, 4, 5.33, 6.67], busy: 0.5,
    bell: { length: 1.8, overtone: 2, overtoneVolume: 0.15 },
    motif: [0, 2, 4, 2, 0, 1, 3, 1],
  },
  {
    // D dorian, the sea heard in a shell.
    id: 'seashell', name: t('소라 껍데기'),
    chords: [chord('D2', 'F3', 'A3', 'D4'), chord('G2', 'G3', 'B3', 'D4'), chord('C3', 'G3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('D4 F4 G4 A4 C5 D5 F5 G5'),
    slots: [0, 1.6, 3.2, 4.8, 6.4], busy: 0.48,
    bell: { length: 1.5, overtone: 4, overtoneVolume: 0.12 },
  },
  {
    // A flat major, the road home at dusk.
    id: 'wayHome', name: t('귀갓길'),
    chords: [chord('G#2', 'G#3', 'C4', 'D#4'), chord('F2', 'F3', 'G#3', 'C4'), chord('A#2', 'F3', 'A#3', 'C#4'), chord('D#2', 'G3', 'A#3', 'D#4')],
    melody: scale('G#4 A#4 C5 D#5 F5 G#5 A#5 C6'),
    slots: [0, 1, 2, 4, 5, 6], busy: 0.45,
    bell: { length: 1.6, overtone: 2, overtoneVolume: 0.2, wave: "triangle" },
    motif: [4, 3, 2, 1, 0, 1, 2, 3],
  },
  // One more, the fiftieth again (the user, 2026-10-19: "노래 한 곡 더 넣어").
  {
    // A flat lydian, slow and far: Earth seen from six billion km away.
    id: 'paleBlueDot', name: t('창백한 푸른 점'), pianoOf: true,
    chords: [chord('G#2', 'G#3', 'C4', 'D#4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('G#2', 'G#3', 'C4', 'D#4'), chord('D#2', 'G3', 'A#3', 'D#4')],
    melody: scale('G#4 A#4 C5 D#5 F5 G#5 A#5 C6'),
    slots: [0, 2.5, 4, 6.5], busy: 0.62,
    bell: { length: 2.7, overtone: 3, overtoneVolume: 0.12 },
    motif: [4, 2, 0, 1, 3, 5, 7, 5],
  },
  // The fifty below made it a hundred (the user, 2026-11-01: "음악 50곡 늘려줘"): other keys, modes,
  // progressions and beats again, from a script checked against tests/music.test.js.
  {
    // A minor, a slow ring round the Moon.
    id: 'moonHalo', name: t('달무리'),
    chords: [chord('A2', 'A3', 'C4', 'E4'), chord('F2', 'F3', 'A3', 'C4'), chord('G2', 'G3', 'B3', 'D4'), chord('A2', 'A3', 'C4', 'E4')],
    melody: scale('A4 C5 D5 E5 G5 A5 C6 D6'),
    slots: [0, 2, 4, 6], busy: 0.66,
    bell: { length: 2.6, overtone: 3, overtoneVolume: 0.1 },
  },
  {
    // G major, thin and rising.
    id: 'crescent', name: t('초승달'),
    chords: [chord('G2', 'G3', 'B3', 'D4'), chord('C3', 'G3', 'C4', 'E4'), chord('E2', 'G3', 'B3', 'E4'), chord('D2', 'F#3', 'A3', 'D4')],
    melody: scale('G4 A4 B4 D5 E5 G5 A5 B5'),
    slots: [0, 0.5, 1.5, 3, 3.5, 4.5, 6], busy: 0.45,
    bell: { length: 1.1, overtone: 3, overtoneVolume: 0.16 },
    motif: [0, 2, 4, 5, 4, 2, 1, 3],
  },
  {
    // C minor, the last thin light before morning.
    id: 'lastCrescent', name: t('그믐달'),
    chords: [chord('C3', 'G3', 'C4', 'D#4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('G#2', 'G#3', 'C4', 'D#4'), chord('A#2', 'F3', 'A#3', 'D4')],
    melody: scale('C5 D#5 F5 G5 A#5 C6 D#6 F6'),
    slots: [0, 2.5, 4, 6.5], busy: 0.64,
    bell: { length: 2.5, overtone: 2, overtoneVolume: 0.12 },
  },
  {
    // E major in threes, round and full.
    id: 'fullMoon', name: t('보름달'),
    chords: [chord('E2', 'G#3', 'B3', 'E4'), chord('G#2', 'G#3', 'B3', 'D#4'), chord('A2', 'A3', 'C#4', 'E4'), chord('B2', 'F#3', 'B3', 'D#4')],
    melody: scale('E4 F#4 G#4 B4 C#5 E5 F#5 G#5'),
    slots: [0, 1.33, 2.67, 4, 5.33, 6.67], busy: 0.52,
    bell: { length: 1.8, overtone: 2, overtoneVolume: 0.16 },
    motif: [7, 5, 6, 4, 5, 3, 4, 2],
  },
  {
    // F sharp phrygian, a held breath and a few close notes.
    id: 'eclipseShadow', name: t('일식의 그늘'),
    chords: [chord('F#2', 'F#3', 'A3', 'C#4'), chord('G2', 'G3', 'B3', 'D4'), chord('E2', 'G3', 'B3', 'E4'), chord('F#2', 'F#3', 'A3', 'C#4')],
    melody: scale('F#4 G4 B4 C#5 D5 F#5 G5 B5'),
    slots: [0, 3, 3.5, 4, 7], busy: 0.6,
    bell: { length: 2.2, overtone: 3, overtoneVolume: 0.14 },
    motif: [0, 3, 1, 4, 2, 5, 3, 6],
  },
  {
    // D lydian, fine and fast, blown outward.
    id: 'beyondSolarWind', name: t('태양풍 너머'),
    chords: [chord('D2', 'F#3', 'A3', 'D4'), chord('E2', 'G#3', 'B3', 'E4'), chord('A2', 'A3', 'C#4', 'E4'), chord('D2', 'F#3', 'A3', 'D4')],
    melody: scale('D5 E5 F#5 G#5 A5 B5 C#6 D6'),
    slots: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7], busy: 0.26,
    bell: { length: 0.8, overtone: 4, overtoneVolume: 0.1, wave: 'triangle' },
  },
  {
    // E flat minor, the farthest and emptiest.
    id: 'oortCloud', name: t('오르트 구름'),
    chords: [chord('D#2', 'F#3', 'A#3', 'D#4'), chord('B2', 'F#3', 'B3', 'D#4'), chord('G#2', 'G#3', 'B3', 'D#4'), chord('F2', 'F3', 'G#3', 'C#4')],
    melody: scale('D#4 F#4 G#4 A#4 C#5 D#5 F#5 G#5'),
    slots: [0, 2, 4, 6], busy: 0.66,
    bell: { length: 2.9, overtone: 2, overtoneVolume: 0.08 },
  },
  {
    // B major, small and warm a long way out.
    id: 'plutoHeart', name: t('명왕성의 하트'),
    chords: [chord('B2', 'F#3', 'B3', 'D#4'), chord('F#2', 'F#3', 'A#3', 'C#4'), chord('G#2', 'G#3', 'B3', 'D#4'), chord('E2', 'G#3', 'B3', 'E4')],
    melody: scale('B4 C#5 D#5 F#5 G#5 B5 C#6 D#6'),
    slots: [0, 1.5, 3, 4, 5.5, 7], busy: 0.5,
    bell: { length: 2.0, overtone: 4, overtoneVolume: 0.1 },
    motif: [2, 0, 3, 1, 4, 2, 5, 7, 5, 3],
  },
  {
    // C dorian, slow waves of cold liquid.
    id: 'titanLakes', name: t('타이탄의 호수'),
    chords: [chord('C3', 'G3', 'C4', 'D#4'), chord('F2', 'F3', 'A3', 'C4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('F2', 'F3', 'A3', 'C4')],
    melody: scale('C5 D#5 F5 G5 A#5 C6 D#6 F6'),
    slots: [0, 1.6, 3.2, 4.8, 6.4], busy: 0.58,
    bell: { length: 1.9, overtone: 3, overtoneVolume: 0.12 },
  },
  {
    // A flat lydian, moving under the ice.
    id: 'europaSea', name: t('유로파의 바다'),
    chords: [chord('G#2', 'G#3', 'C4', 'D#4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('C3', 'G3', 'C4', 'D#4'), chord('A#2', 'F3', 'A#3', 'D4')],
    melody: scale('G#4 A#4 C5 D5 D#5 F5 G5 G#5'),
    slots: [0, 0.75, 2, 3, 3.75, 5, 6], busy: 0.45,
    bell: { length: 1.5, overtone: 5, overtoneVolume: 0.1 },
    motif: [4, 5, 7, 5, 4, 2, 1, 2],
  },
  {
    // A mixolydian, steady and going away.
    id: 'voyager', name: t('보이저'), pianoOf: true,
    chords: [chord('A2', 'A3', 'C#4', 'E4'), chord('G2', 'G3', 'B3', 'D4'), chord('D2', 'F#3', 'A3', 'D4'), chord('A2', 'A3', 'C#4', 'E4')],
    melody: scale('A4 B4 C#5 E5 F#5 A5 B5 C#6'),
    slots: [0, 1.5, 3, 4, 5.5, 7], busy: 0.5,
    bell: { length: 1.7, overtone: 2, overtoneVolume: 0.16 },
    motif: [0, 1, 3, 2, 4, 3, 5, 4, 6, 5],
  },
  {
    // F dorian, short beeps in pairs.
    id: 'farSignal', name: t('먼 신호'),
    chords: [chord('F2', 'F3', 'G#3', 'C4'), chord('D#2', 'G3', 'A#3', 'D#4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('C3', 'G3', 'C4', 'D#4')],
    melody: scale('F4 G#4 A#4 C5 D#5 F5 G#5 A#5'),
    slots: [0, 0.4, 2, 2.4, 4, 4.4, 6, 6.4], busy: 0.42,
    bell: { length: 0.9, overtone: 5, overtoneVolume: 0.12 },
    motif: [7, 4, 2, 4, 7, 6, 3, 1],
  },
  {
    // E minor, a key tapped by hand.
    id: 'atticRadio', name: t('다락방 무전기'),
    chords: [chord('E2', 'G3', 'B3', 'E4'), chord('G2', 'G3', 'B3', 'D4'), chord('D2', 'F#3', 'A3', 'D4'), chord('C3', 'G3', 'C4', 'E4')],
    melody: scale('E4 G4 A4 B4 D5 E5 G5 A5'),
    slots: [0, 0.35, 0.7, 2, 4, 4.35, 4.7, 6], busy: 0.42,
    bell: { length: 0.9, overtone: 3, overtoneVolume: 0.2, wave: 'triangle' },
    motif: [3, 5, 7, 6, 4, 2, 0, 2],
  },
  {
    // D major, dust in a stripe of light.
    id: 'attic', name: t('다락방'),
    chords: [chord('D2', 'F#3', 'A3', 'D4'), chord('B2', 'F#3', 'B3', 'D4'), chord('E2', 'G3', 'B3', 'E4'), chord('A2', 'A3', 'C#4', 'E4')],
    melody: scale('D4 E4 F#4 A4 B4 D5 E5 F#5'),
    slots: [0, 1, 2, 4, 5, 6], busy: 0.5,
    bell: { length: 2.1, overtone: 2, overtoneVolume: 0.14 },
  },
  {
    // B minor, dark water breathing.
    id: 'nightSea', name: t('밤바다'),
    chords: [chord('B2', 'F#3', 'B3', 'D4'), chord('G2', 'G3', 'B3', 'D4'), chord('A2', 'A3', 'C#4', 'E4'), chord('B2', 'F#3', 'B3', 'D4')],
    melody: scale('B4 D5 E5 F#5 A5 B5 D6 E6'),
    slots: [0, 1.6, 3.2, 4.8, 6.4], busy: 0.58,
    bell: { length: 2.3, overtone: 2, overtoneVolume: 0.12 },
  },
  {
    // G mixolydian, long swells and a small run.
    id: 'waves', name: t('파도 소리'),
    chords: [chord('G2', 'G3', 'B3', 'D4'), chord('C3', 'G3', 'C4', 'E4'), chord('F2', 'F3', 'A3', 'C4'), chord('C3', 'G3', 'C4', 'E4')],
    melody: scale('G4 A4 B4 D5 E5 G5 A5 B5'),
    slots: [0, 1, 3, 3.67, 4.33, 5, 7], busy: 0.45,
    bell: { length: 1.6, overtone: 3, overtoneVolume: 0.14 },
    motif: [1, 3, 2, 5, 4, 7, 6, 4],
  },
  {
    // F major, plucked and homely.
    id: 'seasideVillage', name: t('바닷가 마을'),
    chords: [chord('F2', 'F3', 'A3', 'C4'), chord('A2', 'A3', 'C4', 'E4'), chord('D2', 'F3', 'A3', 'D4'), chord('A#2', 'F3', 'A#3', 'D4')],
    melody: scale('F4 G4 A4 C5 D5 F5 G5 A5'),
    slots: [0, 1, 1.5, 3, 4, 5, 5.5, 7], busy: 0.42,
    bell: { length: 1.2, overtone: 3, overtoneVolume: 0.18, wave: 'triangle' },
    motif: [5, 3, 1, 0, 1, 3, 5, 7],
  },
  {
    // C lydian, wide leaps over the water.
    id: 'seagull', name: t('갈매기'),
    chords: [chord('C3', 'G3', 'C4', 'E4'), chord('D2', 'F#3', 'A3', 'D4'), chord('B2', 'F#3', 'B3', 'D4'), chord('E2', 'G3', 'B3', 'E4')],
    melody: scale('C5 D5 E5 F#5 G5 A5 B5 C6'),
    slots: [0, 0.5, 1.5, 3, 3.5, 4.5, 6], busy: 0.45,
    bell: { length: 1.0, overtone: 2, overtoneVolume: 0.2 },
    motif: [0, 4, 3, 7, 6, 2, 1, 5],
  },
  {
    // E major in long breaths, for the aurora (the user, 2026-11-02, in place of 돛단배: "한 곡
    // 더 만들어").
    id: 'lightCurtain', name: t('빛의 커튼'),
    chords: [chord('E2', 'G#3', 'B3', 'E4'), chord('G#2', 'G#3', 'B3', 'E4'), chord('A2', 'A3', 'C#4', 'E4'), chord('B2', 'F#3', 'B3', 'D#4')],
    melody: scale('E5 F#5 G#5 B5 C#6 E6 F#6 G#6'),
    slots: [0, 2, 3, 5, 6], busy: 0.42,
    bell: { length: 1.8, overtone: 2, overtoneVolume: 0.2 },
    motif: [4, 3, 2, 0, 1, 2, 3, 5, 4, 2],
  },
  {
    // D mixolydian, yellow and falling one by one.
    id: 'ginkgo', name: t('은행잎'),
    chords: [chord('D2', 'F#3', 'A3', 'D4'), chord('C3', 'G3', 'C4', 'E4'), chord('D2', 'F#3', 'A3', 'D4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('D5 E5 F#5 A5 B5 D6 E6 F#6'),
    slots: [0, 0.75, 2, 3, 3.75, 5, 6], busy: 0.45,
    bell: { length: 1.0, overtone: 4, overtoneVolume: 0.12, wave: 'triangle' },
    motif: [7, 5, 6, 4, 5, 3, 4, 2],
  },
  {
    // G minor, a slow drift downward.
    id: 'fallenLeaves', name: t('낙엽'),
    chords: [chord('G2', 'G3', 'A#3', 'D4'), chord('C3', 'G3', 'C4', 'D#4'), chord('F2', 'F3', 'A3', 'C4'), chord('A#2', 'F3', 'A#3', 'D4')],
    melody: scale('G4 A#4 C5 D5 F5 G5 A#5 C6'),
    slots: [0, 1, 2, 4, 5, 6], busy: 0.5,
    bell: { length: 1.6, overtone: 2, overtoneVolume: 0.16 },
    motif: [7, 4, 2, 4, 7, 6, 3, 1],
  },
  {
    // C sharp minor, high and cold, drops from the eaves.
    id: 'icicles', name: t('고드름'),
    chords: [chord('E2', 'G#3', 'C#4', 'E4'), chord('A2', 'A3', 'C#4', 'E4'), chord('E2', 'G#3', 'B3', 'E4'), chord('B2', 'F#3', 'B3', 'D#4')],
    melody: scale('C#5 E5 F#5 G#5 B5 C#6 E6 F#6'),
    slots: [0, 0.5, 1.5, 3, 3.5, 4.5, 6], busy: 0.45,
    bell: { length: 0.8, overtone: 5, overtoneVolume: 0.12 },
  },
  {
    // A hirajoshi, a few plucked notes in late winter.
    id: 'plumBlossom', name: t('매화'),
    chords: [chord('A2', 'A3', 'C4', 'E4'), chord('D2', 'F3', 'A3', 'D4'), chord('F2', 'F3', 'A3', 'C4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('A4 B4 C5 E5 F5 A5 B5 C6'),
    slots: [0, 3, 3.5, 4, 7], busy: 0.6,
    bell: { length: 2.0, overtone: 2, overtoneVolume: 0.16, wave: 'triangle' },
  },
  {
    // E lydian, light and carried off.
    id: 'dandelion', name: t('민들레 홀씨'),
    chords: [chord('E2', 'G#3', 'B3', 'E4'), chord('F#2', 'F#3', 'A#3', 'C#4'), chord('E2', 'G#3', 'C#4', 'E4'), chord('F#2', 'F#3', 'A#3', 'C#4')],
    melody: scale('E5 F#5 G#5 A#5 B5 C#6 D#6 E6'),
    slots: [0, 0.35, 0.7, 2, 4, 4.35, 4.7, 6], busy: 0.42,
    bell: { length: 0.9, overtone: 3, overtoneVolume: 0.14 },
    motif: [0, 3, 1, 4, 2, 5, 3, 6],
  },
  {
    // D dorian on five notes, a long low sigh.
    id: 'pineWind', name: t('솔바람'),
    chords: [chord('D2', 'F3', 'A3', 'D4'), chord('F2', 'F3', 'A3', 'C4'), chord('C3', 'G3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('D4 E4 G4 A4 B4 D5 E5 G5'),
    slots: [0, 1.6, 3.2, 4.8, 6.4], busy: 0.58,
    bell: { length: 2.4, overtone: 2, overtoneVolume: 0.14 },
  },
  {
    // G dorian, knocks of hollow wood.
    id: 'bamboo', name: t('대나무 숲'),
    chords: [chord('G2', 'G3', 'A#3', 'D4'), chord('F2', 'F3', 'A3', 'C4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('C3', 'G3', 'C4', 'E4')],
    melody: scale('G4 A#4 C5 D5 F5 G5 A#5 C6'),
    slots: [0, 0.4, 2, 2.4, 4, 4.4, 6, 6.4], busy: 0.42,
    bell: { length: 0.8, overtone: 3, overtoneVolume: 0.2, wave: 'triangle' },
    motif: [2, 0, 3, 1, 4, 2, 5, 7, 5, 3],
  },
  {
    // B mixolydian, a bell stirred now and then.
    id: 'windChime', name: t('풍경 소리'),
    chords: [chord('B2', 'F#3', 'B3', 'D#4'), chord('E2', 'G#3', 'B3', 'E4'), chord('B2', 'F#3', 'B3', 'D#4'), chord('A2', 'A3', 'C#4', 'E4')],
    melody: scale('B4 C#5 D#5 F#5 G#5 B5 C#6 D#6'),
    slots: [0, 3, 3.5, 4, 7], busy: 0.6,
    bell: { length: 2.8, overtone: 5, overtoneVolume: 0.1 },
  },
  {
    // E dorian, a walk up and a look back.
    id: 'hillPass', name: t('고갯마루'),
    chords: [chord('E2', 'G3', 'B3', 'E4'), chord('D2', 'F#3', 'A3', 'D4'), chord('A2', 'A3', 'C#4', 'E4'), chord('E2', 'G3', 'B3', 'E4')],
    melody: scale('E4 G4 A4 B4 D5 E5 G5 A5'),
    slots: [0, 1.5, 3, 4, 5.5, 7], busy: 0.5,
    bell: { length: 1.3, overtone: 2, overtoneVolume: 0.24, wave: 'triangle' },
    motif: [4, 5, 7, 5, 4, 2, 1, 2],
  },
  {
    // C major, two quick steps and a stop.
    id: 'steppingStones', name: t('징검다리'),
    chords: [chord('C3', 'G3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4'), chord('F2', 'F3', 'A3', 'C4'), chord('A2', 'A3', 'C4', 'E4')],
    melody: scale('C5 D5 E5 G5 A5 C6 D6 E6'),
    slots: [0, 0.4, 2, 2.4, 4, 4.4, 6, 6.4], busy: 0.42,
    bell: { length: 0.9, overtone: 3, overtoneVolume: 0.16 },
    motif: [0, 1, 3, 2, 4, 3, 5, 4, 6, 5],
  },
  {
    // B flat mixolydian, turning and unwinding.
    id: 'yarn', name: t('실타래'),
    chords: [chord('A#2', 'F3', 'A#3', 'D4'), chord('D#2', 'G3', 'A#3', 'D#4'), chord('F2', 'F3', 'G#3', 'C4'), chord('D#2', 'G3', 'A#3', 'D#4')],
    melody: scale('A#4 C5 D5 F5 G5 A#5 C6 D6'),
    slots: [0, 1, 1.5, 3, 4, 5, 5.5, 7], busy: 0.42,
    bell: { length: 1.3, overtone: 4, overtoneVolume: 0.1 },
    motif: [3, 5, 7, 6, 4, 2, 0, 2],
  },
  {
    // F sharp minor, even stitches, one after another.
    id: 'knitting', name: t('뜨개질'),
    chords: [chord('F#2', 'F#3', 'A3', 'C#4'), chord('A2', 'A3', 'C#4', 'E4'), chord('D2', 'F#3', 'A3', 'D4'), chord('E2', 'G#3', 'B3', 'E4')],
    melody: scale('F#4 A4 B4 C#5 E5 F#5 A5 B5'),
    slots: [0, 1, 2, 3, 4, 5, 6, 7], busy: 0.42,
    bell: { length: 1.0, overtone: 2, overtoneVolume: 0.2 },
    motif: [0, 2, 4, 5, 4, 2, 1, 3],
  },
  {
    // E flat major, steam in a quiet kitchen.
    id: 'teacup', name: t('찻잔'),
    chords: [chord('D#2', 'G3', 'A#3', 'D#4'), chord('C3', 'G3', 'C4', 'D#4'), chord('G#2', 'G#3', 'C4', 'D#4'), chord('A#2', 'F3', 'A#3', 'D4')],
    melody: scale('D#4 F4 G4 A#4 C5 D#5 F5 G5'),
    slots: [0, 1, 3, 3.67, 4.33, 5, 7], busy: 0.45,
    bell: { length: 1.7, overtone: 3, overtoneVolume: 0.1 },
  },
  {
    // A flat major, faded and fond.
    id: 'oldPhotos', name: t('옛날 사진'),
    chords: [chord('G#2', 'G#3', 'C4', 'D#4'), chord('C3', 'G3', 'C4', 'D#4'), chord('F2', 'F3', 'G#3', 'C4'), chord('D#2', 'G3', 'A#3', 'D#4')],
    melody: scale('G#4 A#4 C5 D#5 F5 G#5 A#5 C6'),
    slots: [0, 2.5, 4, 6.5], busy: 0.64,
    bell: { length: 2.6, overtone: 2, overtoneVolume: 0.1 },
  },
  {
    // F mixolydian, line after line.
    id: 'letter', name: t('편지'), pianoOf: true,
    chords: [chord('F2', 'F3', 'A3', 'C4'), chord('D#2', 'G3', 'A#3', 'D#4'), chord('D2', 'F3', 'A3', 'D4'), chord('C3', 'G3', 'C4', 'D#4')],
    melody: scale('F4 G4 A4 C5 D5 F5 G5 A5'),
    slots: [0, 1, 2, 4, 5, 6], busy: 0.5,
    bell: { length: 1.5, overtone: 3, overtoneVolume: 0.12 },
    motif: [1, 3, 2, 5, 4, 7, 6, 4],
  },
  {
    // D flat major, a red box on a corner.
    id: 'postbox', name: t('우체통'),
    chords: [chord('A#2', 'F3', 'A#3', 'C#4'), chord('F#2', 'F#3', 'A#3', 'C#4'), chord('G#2', 'G#3', 'C4', 'D#4'), chord('D#2', 'F#3', 'A#3', 'D#4')],
    melody: scale('C#5 D#5 F5 G#5 A#5 C#6 D#6 F6'),
    slots: [0, 0.75, 2, 3, 3.75, 5, 6], busy: 0.45,
    bell: { length: 1.1, overtone: 2, overtoneVolume: 0.2, wave: 'triangle' },
    motif: [5, 3, 1, 0, 1, 3, 5, 7],
  },
  {
    // A major, steady as wheels.
    id: 'trainStation', name: t('기차역'),
    chords: [chord('A2', 'A3', 'C#4', 'E4'), chord('F#2', 'F#3', 'A3', 'C#4'), chord('D2', 'F#3', 'A3', 'D4'), chord('B2', 'F#3', 'B3', 'D4')],
    melody: scale('A4 B4 C#5 E5 F#5 A5 B5 C#6'),
    slots: [0, 1, 2, 3, 4, 5, 6, 7], busy: 0.42,
    bell: { length: 0.9, overtone: 4, overtoneVolume: 0.12 },
    motif: [0, 4, 3, 7, 6, 2, 1, 5],
  },
  {
    // D minor in threes, an empty carriage at night.
    id: 'lastTrain', name: t('막차'),
    chords: [chord('D2', 'F3', 'A3', 'D4'), chord('C3', 'G3', 'C4', 'E4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('A2', 'A3', 'C4', 'E4')],
    melody: scale('D4 F4 G4 A4 C5 D5 F5 G5'),
    slots: [0, 1.33, 2.67, 4, 5.33, 6.67], busy: 0.52,
    bell: { length: 2.0, overtone: 2, overtoneVolume: 0.14 },
  },
  {
    // B dorian, round a corner and round again.
    id: 'alley', name: t('골목길'),
    chords: [chord('B2', 'F#3', 'B3', 'D4'), chord('E2', 'G#3', 'B3', 'E4'), chord('D2', 'F#3', 'A3', 'D4'), chord('A2', 'A3', 'C#4', 'E4')],
    melody: scale('B4 D5 E5 F#5 A5 B5 D6 E6'),
    slots: [0, 0.5, 1.5, 3, 3.5, 4.5, 6], busy: 0.45,
    bell: { length: 1.0, overtone: 3, overtoneVolume: 0.22, wave: 'triangle' },
    motif: [2, 3, 5, 3, 2, 0, 1, 3, 4, 1],
  },
  {
    // F minor, one lamp and a long dark.
    id: 'streetlight', name: t('가로등'),
    chords: [chord('F2', 'F3', 'G#3', 'C4'), chord('G#2', 'G#3', 'C4', 'D#4'), chord('A#2', 'F3', 'A#3', 'C#4'), chord('D#2', 'G3', 'A#3', 'D#4')],
    melody: scale('F4 G#4 A#4 C5 D#5 F5 G#5 A#5'),
    slots: [0, 2, 4, 6], busy: 0.66,
    bell: { length: 2.8, overtone: 3, overtoneVolume: 0.08 },
  },
  {
    // G lydian, rising with no hurry.
    id: 'balloon', name: t('열기구'),
    chords: [chord('G2', 'G3', 'B3', 'D4'), chord('A2', 'A3', 'C#4', 'E4'), chord('B2', 'F#3', 'B3', 'D4'), chord('F#2', 'F#3', 'A3', 'C#4')],
    melody: scale('G4 A4 B4 C#5 D5 E5 F#5 G5'),
    slots: [0, 1.5, 3, 4, 5.5, 7], busy: 0.5,
    bell: { length: 1.9, overtone: 2, overtoneVolume: 0.14 },
    motif: [0, 3, 1, 4, 2, 5, 3, 6],
  },
  {
    // C mixolydian, a throw, a glide, a dip.
    id: 'paperPlane', name: t('종이비행기'),
    chords: [chord('C3', 'G3', 'C4', 'E4'), chord('A#2', 'F3', 'A#3', 'D4'), chord('F2', 'F3', 'A3', 'C4'), chord('G2', 'G3', 'A#3', 'D4')],
    melody: scale('C5 D5 E5 G5 A5 C6 D6 E6'),
    slots: [0, 1, 3, 3.67, 4.33, 5, 7], busy: 0.45,
    bell: { length: 0.9, overtone: 2, overtoneVolume: 0.24, wave: 'triangle' },
    motif: [4, 5, 7, 5, 4, 2, 1, 2],
  },
  {
    // E mixolydian, pulled up by the string.
    id: 'kite', name: t('연날리기'),
    chords: [chord('E2', 'G#3', 'B3', 'E4'), chord('A2', 'A3', 'C#4', 'E4'), chord('D2', 'F#3', 'A3', 'D4'), chord('E2', 'G#3', 'B3', 'E4')],
    melody: scale('E5 F#5 G#5 B5 C#6 E6 F#6 G#6'),
    slots: [0, 1, 1.5, 3, 4, 5, 5.5, 7], busy: 0.42,
    bell: { length: 1.2, overtone: 2, overtoneVolume: 0.2 },
    motif: [7, 4, 2, 4, 7, 6, 3, 1],
  },
  {
    // B flat dorian, looking and waiting.
    id: 'oldTelescope', name: t('낡은 망원경'),
    chords: [chord('A#2', 'F3', 'A#3', 'C#4'), chord('D#2', 'G3', 'A#3', 'D#4'), chord('F2', 'F3', 'G#3', 'C#4'), chord('G#2', 'G#3', 'C4', 'D#4')],
    melody: scale('A#4 C#5 D#5 F5 G#5 A#5 C#6 D#6'),
    slots: [0, 2.5, 4, 6.5], busy: 0.64,
    bell: { length: 2.2, overtone: 4, overtoneVolume: 0.1 },
  },
  {
    // F sharp dorian, a dome opening at dusk.
    id: 'observatory', name: t('천문대'),
    chords: [chord('F#2', 'F#3', 'A3', 'C#4'), chord('A2', 'A3', 'C#4', 'E4'), chord('B2', 'F#3', 'B3', 'D#4'), chord('E2', 'G#3', 'B3', 'E4')],
    melody: scale('F#4 A4 B4 C#5 E5 F#5 A5 B5'),
    slots: [0, 1, 2, 4, 5, 6], busy: 0.5,
    bell: { length: 1.8, overtone: 3, overtoneVolume: 0.14 },
    motif: [2, 0, 3, 1, 4, 2, 5, 7, 5, 3],
  },
  {
    // D phrygian, going round and never landing.
    id: 'orbit', name: t('궤도'),
    chords: [chord('D2', 'F3', 'A3', 'D4'), chord('D#2', 'G3', 'A#3', 'D#4'), chord('F2', 'F3', 'A3', 'C4'), chord('D#2', 'G3', 'A#3', 'D#4')],
    melody: scale('D4 D#4 G4 A4 A#4 D5 D#5 G5'),
    slots: [0, 1, 2, 3, 4, 5, 6, 7], busy: 0.42,
    bell: { length: 1.2, overtone: 2, overtoneVolume: 0.18 },
    motif: [7, 5, 6, 4, 5, 3, 4, 2],
  },
  {
    // E flat lydian, nothing comes down.
    id: 'weightless', name: t('무중력'),
    chords: [chord('D#2', 'G3', 'A#3', 'D#4'), chord('F2', 'F3', 'A3', 'C4'), chord('D#2', 'G3', 'A#3', 'D#4'), chord('D2', 'F3', 'A3', 'D4')],
    melody: scale('D#5 F5 G5 A5 A#5 C6 D6 D#6'),
    slots: [0, 3, 3.5, 4, 7], busy: 0.6,
    bell: { length: 2.5, overtone: 2, overtoneVolume: 0.14 },
  },
  {
    // G sharp minor, small stones passing.
    id: 'asteroidBelt', name: t('소행성대'),
    chords: [chord('G#2', 'G#3', 'B3', 'D#4'), chord('E2', 'G#3', 'B3', 'E4'), chord('F#2', 'F#3', 'A#3', 'C#4'), chord('B2', 'F#3', 'B3', 'D#4')],
    melody: scale('G#4 B4 C#5 D#5 F#5 G#5 B5 C#6'),
    slots: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7], busy: 0.26,
    bell: { length: 0.8, overtone: 3, overtoneVolume: 0.18, wave: 'triangle' },
  },
  {
    // B lydian, another galaxy, wide and far.
    id: 'andromeda', name: t('안드로메다'), pianoOf: true,
    chords: [chord('B2', 'F#3', 'B3', 'D#4'), chord('F2', 'F3', 'G#3', 'C#4'), chord('F#2', 'F#3', 'A#3', 'C#4'), chord('D#2', 'F#3', 'A#3', 'D#4')],
    melody: scale('B4 C#5 D#5 F5 F#5 G#5 A#5 B5'),
    slots: [0, 2.5, 4, 6.5], busy: 0.64,
    bell: { length: 2.7, overtone: 3, overtoneVolume: 0.1 },
    motif: [0, 4, 3, 7, 6, 2, 1, 5],
  },
  {
    // A dorian, one note that does not move.
    id: 'northStar', name: t('북극성'),
    chords: [chord('A2', 'A3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4'), chord('A2', 'A3', 'C4', 'E4'), chord('D2', 'F#3', 'A3', 'D4')],
    melody: scale('A4 C5 D5 E5 G5 A5 C6 D6'),
    slots: [0, 1, 3, 3.67, 4.33, 5, 7], busy: 0.45,
    bell: { length: 1.4, overtone: 5, overtoneVolume: 0.1 },
  },
  {
    // C major in threes, a word from long ago.
    id: 'starlightLetter', name: t('별빛 편지'), pianoOf: true,
    chords: [chord('A2', 'A3', 'C4', 'E4'), chord('F2', 'F3', 'A3', 'C4'), chord('C3', 'G3', 'C4', 'E4'), chord('G2', 'G3', 'B3', 'D4')],
    melody: scale('C5 D5 E5 G5 A5 C6 D6 E6'),
    slots: [0, 1.33, 2.67, 4, 5.33, 6.67], busy: 0.52,
    bell: { length: 2.2, overtone: 3, overtoneVolume: 0.12 },
    motif: [3, 5, 7, 6, 4, 2, 0, 2],
  },
  // A tune on a real piano, after a recording the user liked (2026-12-04: "음악 좋은데.. 이런
  // 풍으로 BGM 만들어보자", "피아노 소리로", "진짜 피아노 소리처럼", "3번으로 좀 더 길게 만들어.
  // 2분 가량", "만들어"). F major with jazz chords (major ninths, elevenths), slow, no drums; its
  // last part grows louder, as the recording did. Played from recorded notes of the
  // Salamander Grand Piano (ui/sound.js), not by the pad and bells: see PIANO_SCORE below.
  { id: 'starryPiano', name: t('별밤 피아노'), piano: true },
  // A second piano tune, a jazz ballad in E flat with no drums (the user, 2026-12-04: "피아노로 다른
  // 곡 하나 더 만들어봐", of a waltz "곡이 너무 단조로워. 초딩 곡도 아니고", then "발라드도 넣어"). Its notes
  // are written out whole in core/pianoBallad.js (made by build/piano-ballad.py).
  { id: 'lateBallad', name: t('늦은 밤의 발라드'), piano: true, played: LATE_BALLAD },
  // A third piano tune, quicker: D minor at 120 beats a minute, both hands pushing 3+3+2, after
  // a second recording (the user, 2026-12-04: "이번에는 이런 풍으로 한 번 만들어보자", "이게 제일
  // 낫다.. 이걸 게임에 넣자"). core/pianoNightWalk.js, made by build/piano-nightwalk.py.
  { id: 'nightWalk', name: t('밤하늘 산책'), piano: true, played: NIGHT_WALK },
  // The fourth, the quietest: a variation on 별밤 피아노 in D flat with no drums, slow wide chords
  // and each melody note echoed an octave up (the user, 2026-12-04: "변주로 5곡 더", "4 녹턴은
  // 게임에 넣어"). core/pianoNocturne.js, made by build/piano-nocturne.py.
  { id: 'nocturne', name: t('별빛 녹턴'), piano: true, played: NOCTURNE },
  // The fifth, a slow blues ballad in D minor, written new in the manner of a 1975 guitar ballad
  // (its melody not used; the user, 2026-12-06: "만들어", "드럼은 아주 가끔만 넣어", "가 + 가끔 드럼으로
  // 넣어"): held jazz chords, notes slid into from a half step below, a kick and a brush only at
  // the turns. core/pianoBlues.js, made by build/piano-blues.py.
  { id: 'blues', name: t('푸른 밤 블루스'), piano: true, played: BLUES, drums: BLUES_DRUMS },
  // The sixth, tender and slow in E major, written new in the manner of a 1983 guitar instrumental
  // (its melody not used; the user, 2026-12-06: "이 곡도 피아노 곡으로 만들어보자", of two trial takes
  // "가로 게임에 넣어"): the chord picked in triplets like a guitar, the tune doubled a sixth below,
  // hammer-ons from a whole step below, no drums. core/pianoGentle.js, made by build/piano-gentle.py.
  { id: 'gentle', name: t('다정한 밤'), piano: true, played: GENTLE },
  // The seventh, slow and smoky in G minor, written new in the manner of a 1994 trip-hop song (its
  // melody and the loop it sampled not used; the user, 2026-12-06: "이것도 음악으로 만들어보자", of two
  // trial takes "가로 게임에 넣어", the piano alone): a four-bar minor loop coming round, chords held
  // like strings, a sung-sounding tune. No drums. core/pianoHazy.js, made by build/piano-trip.py.
  { id: 'hazy', name: t('흐린 달밤'), piano: true, played: HAZY },
  // The eighth, slow and dreamy in D major, written new in the manner of a 2016 dream-pop song (its
  // melody not used; the user, 2026-12-06, of two trial takes: "가", the piano alone): a guitar-like
  // figure of eighths that never stops over a four-chord loop, a hushed tune in a narrow range, no
  // drums. core/pianoDream.js, made by build/piano-dream.py.
  { id: 'dream', name: t('꿈결'), piano: true, played: DREAM },
  // The ninth, a slow jazz ballad in B minor, written new in the manner of a 1989 guitar instrumental
  // (its melody not used; the user, 2026-12-06: "이 곡도 만들자", of two trial takes "가로 넣어", the
  // piano alone): minor ninth chords, tune and chords together, the last part in octaves. No drums.
  // core/pianoVoyage.js, made by build/piano-voyage.py.
  { id: 'voyage', name: t('고요한 항해'), piano: true, played: VOYAGE },
  // The tenth, bright city pop in F major, written new in the manner of a 1982 Japanese song (its
  // melody and chords not used; the user, 2026-12-06: "이걸로 한 번 만들어봐", "나에 드럼 필인도
  // 가끔 넣어봐", of three trial takes "다로 게임에 넣어"): short off-beat chords as a guitar's
  // cutting, a bouncing octave bass, a sunny syncopated tune; a light kit with fills before each
  // part, near a world only. core/pianoCity.js, made by build/piano-city.py.
  { id: 'city', name: t('반짝이는 거리'), piano: true, played: CITY, drums: CITY_DRUMS },
  // The eleventh, a slow jazz-blues ballad in A flat, written new in the manner of a 1989 guitar
  // instrumental (its recording, melody and chords not used; the user, 2026-12-07: "이걸로 음악
  // 만들어봐", of two trial takes "가를 게임에 넣자"): major sevenths and ninths held and touched
  // again on beat three, the tune sliding into notes from a half step below like a bent string,
  // its second half again broader. No drums. core/pianoWaves.js, made by build/piano-waves.py.
  { id: 'slowWaves', name: t('느린 파도'), piano: true, played: WAVES },
  // The twelfth, a slow island tune in E major, written new in the manner of a Korean indie song
  // named after Okinawa (its recording, melody and chords not used; the user, 2026-12-10: "이걸로
  // 음악 만들어봐", of two trial takes "나로 해 넣어"): its first half rolls major-ninth chords and
  // holds them, a few high notes answering each phrase like light on water; its second half rocks
  // the chord in a slow ukulele-like strum, with a few brushes at the turns, near a world only.
  // core/pianoIsland.js, made by build/piano-okinawa.py.
  { id: 'island', name: t('섬의 오후'), piano: true, played: ISLAND, drums: ISLAND_DRUMS },
];

// The piano tune, bar by bar: [bass, chord (rolled from the bottom), melody [[second, note]]].
// The beat is a second; a note between beats falls two thirds of the way, swung, with the drums
// (the user, 2026-12-04: "드럼이랑 피아노랑 따로 놀아").
// Four parts of four bars: the chords, again darker (A minor 7, D minor 9), a turn through
// B flat major 9, A7 and D minor 9, and the first chords coming home to F major 9.
const PIANO_SCORE = [
  ['Bb2', 'A3 D4 E4 A4', [[1, 'A5'], [2.66, 'G5'], [3.66, 'E5'], [5, 'F5']]],
  ['C3', 'Bb3 D4 G4 A4', [[1, 'G5'], [2.66, 'C6'], [3.66, 'A5'], [5, 'G5']]],
  ['F2', 'A3 E4 G4 C5', [[1, 'E5'], [2.66, 'G5'], [3.66, 'F5'], [5, 'D5']]],
  ['G2', 'Bb3 F4 A4 D5', [[1, 'F5'], [2.66, 'A5'], [3.66, 'G5'], [6, 'E5']]],
  ['Bb2', 'A3 D4 E4 A4', [[1, 'A5'], [2.66, 'G5'], [3.66, 'E5'], [5, 'F5']]],
  ['C3', 'Bb3 E4 G4 D5', [[1, 'G5'], [2, 'A5'], [3, 'C6'], [5, 'D6']]],
  ['A2', 'G3 C4 E4 A4', [[1, 'E5'], [2.66, 'C5'], [3.66, 'D5'], [5, 'E5']]],
  ['D3', 'C4 F4 A4 E5', [[1, 'F5'], [2.66, 'E5'], [3.66, 'D5'], [6, 'A4']]],
  ['Bb2', 'A3 D4 F4 C5', [[1, 'D5'], [2, 'F5'], [3, 'A5'], [4.66, 'C6']]],
  ['A2', 'G3 C#4 E4 Bb4', [[1, 'A5'], [2.66, 'G5'], [4, 'E5'], [6, 'C#5']]],
  ['D3', 'C4 F4 A4 E5', [[1, 'D5'], [2, 'E5'], [3, 'F5'], [4.66, 'A5']]],
  ['C3', 'Bb3 D4 G4 A4', [[1, 'G5'], [2.66, 'F5'], [4, 'D5'], [6, 'E5']]],
  ['Bb2', 'A3 D4 E4 A4', [[1, 'A5'], [2.66, 'G5'], [3.66, 'E5'], [5, 'F5']]],
  ['C3', 'Bb3 D4 G4 A4', [[1, 'G5'], [2.66, 'C6'], [3.66, 'D6'], [5, 'E6']]],
  ['A2', 'G3 C4 E4 A4', [[1, 'C6'], [2.66, 'A5'], [3.66, 'G5'], [5, 'E5']]],
  ['F2', 'C3 A3 E4 G4 C5', [[1, 'F5'], [2, 'A5'], [3, 'C6']]],
];
// Where an off-beat note falls inside a one-second beat.
const SWING = 0.66;
// Brushed jazz drums in the second half of the piano tune only (the user, 2026-12-04: "재즈스러운
// 드럼을 살짝 넣어보자", "드럼 소리 절반으로", "드럼은 지금의 절반만 들어오게", meaning half the
// tune, "드럼은 변주가 전혀 없네"): a groove of its own in each bar, brushes before the last
// part, toms rolling down before the end. Bar (0..15) → its groove.
const DRUM_PLAN = { 8: 'plain', 9: 'skip', 10: 'stick', 11: 'brushes', 12: 'plain', 13: 'skip', 14: 'toms' };

// The drums in bar `k` of the piano tune: [{ kind, at, volume, pan, hz? }], kind one of ride,
// brush, hat, kick, stick (the rim), tom, crash, swell (a cymbal rising into the next bar).
// None on the ground or in deep space.
function drumBar(k, bar, mood) {
  if (mood !== 'near') return [];
  const hits = [];
  // A hand is never the same twice: a little off in time and in strength.
  const hit = (kind, at, volume, pan = 0, hz) => {
    const n = hits.length;
    hits.push({ kind, at: Math.max(0, at + (chance(bar, n + 700) - 0.5) * 0.012), volume: volume * (0.85 + 0.25 * chance(bar, n + 800)), pan, ...(hz ? { hz } : {}) });
  };
  if (k === 7) hit('swell', 6.7, 0.05, 0.4);
  if (k === 15) {
    hit('crash', 0, 0.06, 0.4);
    hit('kick', 0, 0.2);
  }
  const groove = DRUM_PLAN[k];
  if (!groove) return hits.sort((a, b) => a.at - b.at);
  const lift = k >= 12 ? 1 : 0.85;
  if (k === 12) hit('crash', 0, 0.07, 0.4);
  let rides = [0, 2, 4, 6];
  let pickups = [1, 5];
  let brushes = [1, 3, 5, 7];
  let kicks = [0, 4];
  let sticks = [];
  let ghosts = [];
  if (groove === 'skip') {
    rides = [0, 2, 3 + SWING, 4, 6];
    pickups = [5];
    kicks = [0, 2 + SWING];
    ghosts = [6 + SWING];
  }
  if (groove === 'stick') {
    pickups = [1, 3, 5];
    brushes = [1, 5];
    sticks = [3, 7];
  }
  if (groove === 'brushes' || groove === 'toms') {
    rides = [0, 2, 4];
    pickups = [1];
    brushes = [1, 3, 5];
  }
  for (const at of rides) hit('ride', at, 0.1 * lift * (at === 0 ? 1.25 : 1), 0.35);
  for (const at of pickups) hit('ride', at + SWING, 0.06 * lift, 0.35);
  for (const at of brushes) {
    hit('brush', at, 0.05 * lift, -0.25);
    hit('hat', at, 0.1 * lift, 0.1);
  }
  for (const at of ghosts) hit('brush', at, 0.025 * lift, -0.25);
  for (const at of kicks) hit('kick', at, (at === 0 ? 0.22 : 0.13) * lift);
  for (const at of sticks) hit('stick', at, 0.12 * lift, -0.1);
  if (groove === 'brushes') [6, 6 + SWING, 7, 7 + SWING].forEach((at, j) => hit('brush', at, (0.035 + 0.01 * j) * lift, -0.25));
  if (groove === 'toms') [[6, 170], [6 + SWING, 150], [7, 125], [7 + SWING, 100]].forEach(([at, hz], j) => hit('tom', at, (0.07 + 0.015 * j) * lift, 0.3 - 0.2 * j, hz));
  return hits.sort((a, b) => a.at - b.at);
}

// The notes of F major the melody keeps to; in the last part a note a third below joins some.
const PIANO_SCALE = 'F4 G4 A4 C5 D5 E5 F5 G5 A5 C6 D6 E6'.split(' ').map(midiOf);

// The recorded piano notes (public/assets/music/piano/<name>.mp3), every third semitone; any
// other note is the nearest one played a little faster or slower.
export const PIANO_SAMPLES = ['A1', 'C2', 'D#2', 'F#2', 'A2', 'C3', 'D#3', 'F#3', 'A3', 'C4', 'D#4', 'F#4', 'A4', 'C5', 'D#5', 'F#5', 'A5', 'C6', 'D#6', 'F#6', 'A6', 'C7']
  .map((name) => ({ name: name.replace('#', 's'), midi: midiOf(name) }));
// The recorded note to play for MIDI note `midi`, and the speed that turns it into that note.
export function pianoSample(midi) {
  let best = PIANO_SAMPLES[0];
  for (const s of PIANO_SAMPLES) if (Math.abs(s.midi - midi) < Math.abs(best.midi - midi)) best = s;
  return { name: best.name, rate: 2 ** ((midi - best.midi) / 12) };
}

// The piano's notes in bar `k` (0..15) of its tune, for `bar` (only for the small, steady
// unevenness of a hand): [{ midi, at, volume, length }] in time order. Near a world all of it;
// in deep space the chords and the melody alone, softer; on the ground the chords alone.
function pianoBar(k, bar, mood) {
  const [bass, chordNames, melody] = PIANO_SCORE[k];
  const part = Math.floor(k / 4);
  const last = k === PIANO_SCORE.length - 1;
  const lift = 1 + (part === 2 ? 0.1 : 0) + (part === 3 ? 0.25 : 0);
  const chordNotes = chordNames.split(' ').map(midiOf);
  const notes = [];
  const add = (midi, at, volume, length) => notes.push({ midi, at, volume: volume * lift, length });
  add(midiOf(bass), 0, 0.6, last ? 10 : 9);
  chordNotes.forEach((m, j) => add(m, 0.02 + 0.045 * j, 0.3, last ? 10 : 8.5));
  if (mood !== 'surface') {
    const full = mood === 'near';
    if (full && !last && (part === 0 || part === 3 || k % 2 === 0)) add(midiOf(bass) + 12, 4, 0.25, 5);
    if (full && !last && part === 2) [...chordNotes, ...chordNotes].slice(0, 6).forEach((m, j) => add(m, 4 + Math.floor(j / 2) + (j % 2 ? SWING : 0), 0.17, 3));
    else if (full && !last) chordNotes.slice(2).forEach((m, j) => add(m, 4 + 0.05 * j, 0.17, 5));
    melody.forEach(([at, name], i) => {
      const m = midiOf(name);
      const when = at + (chance(bar, i + 400) - 0.5) * 0.03;
      add(m, when, (0.42 + 0.1 * chance(bar, i + 500)) * (full ? 1 : 0.8), last ? 8 : 4.5);
      const below = PIANO_SCALE[PIANO_SCALE.indexOf(m) - 2];
      if (full && part === 3 && below && chance(bar, i + 600) < 0.5) add(below, when + 0.02, 0.22, 4);
    });
  }
  return notes.sort((a, b) => a.at - b.at);
}

// How much of a tune's busyness is left in each mood.
const BUSY = { near: 1, deep: 0.36, surface: 0 };

// Steady numbers in 0..1 for (bar, n), the same every time.
function chance(bar, n) {
  let x = (Math.imul(bar + 1, 0x9e3779b1) ^ Math.imul(n + 1, 0x85ebca6b)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

// 'surface' while standing on a world, 'near' within 300,000 km of one, else 'deep'.
export function moodFor({ restingOn, surfaceKm }) {
  if (restingOn) return 'surface';
  return surfaceKm <= 300000 ? 'near' : 'deep';
}

// The tune that bar number `bar` belongs to.
export function tuneFor(bar) {
  return TUNES[Math.floor(bar / BARS_PER_TUNE) % TUNES.length];
}

// The first bar of the tune after the one `bar` is in.
export function nextTuneBar(bar) {
  return (Math.floor(bar / BARS_PER_TUNE) + 1) * BARS_PER_TUNE;
}

// The tunes in a chance order for one sitting (random: a function giving 0..1), so the
// game does not open with the same tune every time. Every tune comes once a round.
export function tuneOrder(random = Math.random) {
  const order = TUNES.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// The newest tunes lead the order until each has once been heard (sound.js keeps which have:
// `heard`, a list of ids), so a player hears them without waiting out a round of a hundred.
export const NEW_TUNES = ['island', 'slowWaves', 'city', 'voyage', 'dream', 'hazy', 'gentle', 'blues', 'nocturne', 'nightWalk', 'lateBallad', 'starryPiano'];
export function newTuneFirst(order, heard) {
  const first = NEW_TUNES.filter((id) => !heard.includes(id)).map((id) => TUNES.findIndex((tune) => tune.id === id)).filter((at) => at >= 0);
  if (!first.length) return order;
  return [...first, ...order.filter((i) => !first.includes(i))];
}

// A bar of a piano tune whose notes are written out whole (core/pianoBallad.js): near a world
// all of it; in deep space the bass, each measure's first chord and the melody, softer; on the
// ground the bass and those chords alone.
function playedBar(played, k, mood) {
  const roles = mood === 'near' ? 'bhcmu' : mood === 'deep' ? 'bhm' : 'bh';
  return played[k].filter((note) => roles.includes(note[4]))
    .map(([at, midi, volume, length, role]) => ({ midi, at, volume: mood === 'deep' && role === 'm' ? volume * 0.8 : volume, length }));
}

// Where the music stood when the page was loaded anew for another language: { order, bar }
// as sound's musicPlace() gave it (`bar`: bars played so far). Null when it does not fit
// these tunes, and the music then starts afresh.
export function keptMusic(saved) {
  if (!saved || !Array.isArray(saved.order) || !Number.isInteger(saved.bar) || saved.bar < 0) return null;
  const sorted = [...saved.order].sort((a, b) => a - b);
  if (sorted.length !== TUNES.length || !sorted.every((n, i) => n === i)) return null;
  return { order: [...saved.order], bar: saved.bar };
}

// The bar number to play at `position` (bars played so far in this sitting) when the
// tunes go round in `order`: the same place in the tune, in a later round each time
// round, so a tune's notes differ from its last turn.
export function barInOrder(position, order) {
  const turn = Math.floor(position / BARS_PER_TUNE);
  const round = Math.floor(turn / order.length);
  return (round * TUNES.length + order[turn % order.length]) * BARS_PER_TUNE + (position % BARS_PER_TUNE);
}

// What to play in bar number `bar`:
// { bass, pad: [3 Hz], notes: [{ freq, at, volume }], bell: { length, overtone, overtoneVolume } },
// or for the piano tune { piano: [{ midi, at, volume, length }], drums: [{ kind, at, volume, pan }] }.
export function barPlan(bar, mood) {
  const tune = tuneFor(bar);
  // The piano tune: { piano: notes, drums } (pianoBar, drumBar), and no pad, bass or bells.
  // (A written-out tune's drums, if it has any, only near a world, as drumBar's.)
  if (tune.played) return { piano: playedBar(tune.played, bar % BARS_PER_TUNE, mood), drums: tune.drums && mood === 'near' ? tune.drums[bar % BARS_PER_TUNE].map((d) => ({ ...d })) : [] };
  if (tune.piano) return { piano: pianoBar(bar % BARS_PER_TUNE, bar, mood), drums: drumBar(bar % BARS_PER_TUNE, bar, mood) };
  const { bass, pad } = tune.chords[bar % tune.chords.length];
  const octave = mood === 'deep' ? 0.5 : 1;
  const notes = [];
  tune.slots.forEach((slot, i) => {
    if (chance(bar, i) >= tune.busy * BUSY[mood]) return;
    notes.push({
      freq: tune.motif
        ? tune.melody[tune.motif[(bar * tune.slots.length + i) % tune.motif.length]]
        : tune.melody[Math.floor(chance(bar, i + 100) * tune.melody.length)],
      // A little off the beat, like a hand-wound music box.
      at: Math.min(BAR_S - 0.6, slot + chance(bar, i + 200) * 0.3),
      volume: 0.02 + chance(bar, i + 300) * 0.025,
    });
  });
  // (notes: the melody as the bells would have it, kept for what reads the tune's notes.)
  if (tune.pianoOf) return { piano: pianoOfBar(tune.chords[bar % tune.chords.length], notes, mood), drums: [], notes };
  return { bass: bass * octave, pad: pad.map((f) => f * octave), notes, bell: tune.bell };
}

// Eleven of the hundred tunes played on the recorded piano in place of the pad, bass and bells
// (TUNES pianoOf; the user, 2026-12-04, having heard each beside its piano version: "지금
// 테스트 중인 10곡은 모두 피아노로 바꿔서 넣어", then "오르골도 피아노로 바꿔"): the same notes, the chord rolled from the
// bass at the head of the bar and, near a world, touched again halfway through, for a piano's
// chord dies away where the pad's was held.
const midiOfHz = (freq) => Math.round(69 + 12 * Math.log2(freq / 440));
function pianoOfBar({ bass, pad }, notes, mood) {
  const out = [{ midi: midiOfHz(bass), at: 0, volume: 0.55, length: 9 }];
  pad.forEach((freq, j) => out.push({ midi: midiOfHz(freq), at: 0.02 + 0.05 * j, volume: 0.3, length: 8.5 }));
  if (mood === 'near') {
    out.push({ midi: midiOfHz(bass) + 12, at: 4, volume: 0.2, length: 5 });
    pad.slice(1).forEach((freq, j) => out.push({ midi: midiOfHz(freq), at: 4 + 0.05 * j, volume: 0.15, length: 5 }));
  }
  for (const note of notes) out.push({ midi: midiOfHz(note.freq), at: note.at, volume: Math.min(0.6, note.volume * 13), length: 4.5 });
  return out.sort((a, b) => a.at - b.at);
}

// The opening of Richard Strauss's Also sprach Zarathustra (1896) for the ship stopping
// before the slab (core/craftScenes.js monolith; the user, 2026-11-01: "모노리스 애니 보여줄
// 때, 짜라수트라 틀어주는건?", "넣어"). Played by ui/sound.js, as no recording of it may be
// used. About 30 s in the score, cut to 16: at `climax` the last chord comes as the Sun
// stands on the slab. brass: [at, length, volume, notes]; drum: [at, Hz].
const TUTTI = (third) => ['C3', 'G3', 'C4', third, 'G4', 'C5'].map(hz);
export const SUNRISE = {
  seconds: 17,
  climax: 12.4,
  pedal: hz('C2'),
  brass: [
    [1, 1.5, 0.11, [hz('C4')]],
    [2.5, 1.5, 0.11, [hz('G4')]],
    [4, 0.9, 0.12, [hz('C5')]],
    [4.9, 0.8, 0.05, TUTTI('E4')],
    [5.7, 1.5, 0.05, TUTTI('D#4')],
    [8.6, 1.3, 0.12, [hz('C4')]],
    [9.9, 1.3, 0.12, [hz('G4')]],
    [11.2, 0.7, 0.13, [hz('C5')]],
    [11.9, 0.5, 0.065, TUTTI('D#4')],
    [12.4, 3.6, 0.085, TUTTI('E4')],
  ],
  drum: [6.4, 6.73, 7.06, 7.39, 7.72, 8.05].map((at, i) => [at, hz(i % 2 ? 'G2' : 'C3')]),
};
