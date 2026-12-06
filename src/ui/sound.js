// Synthesized game sounds (Web Audio): every cue is built from oscillators and a noise
// buffer, but one: star dust's sprinkle is a wave breaking on a shore, a recording
// (public/assets/sounds/stardust.mp3, 1.9 s, 24 KB; CC BY, THIRD-PARTY.md). The piano tune
// plays recorded piano notes (public/assets/music/piano/, 22 notes, 1.2 MB; CC BY).

import { callFor } from '../core/voice.js';
import { BAR_S, SUNRISE, NEW_TUNES, barPlan, tuneFor, nextTuneBar, tuneOrder, newTuneFirst, barInOrder, keptMusic, pianoSample, PIANO_SAMPLES } from '../core/music.js';

const MUTE_KEY = 'oddity.muted';
const MUSIC_KEY = 'oddity.music';
// Music sits well under the effects.
const PAD_VOLUME = 0.02;
const BASS_VOLUME = 0.03;
const MASTER_VOLUME = 0.8;
// The piano tune about as loud as the others, a little under (2 dB, measured on a turn of
// each against the music box).
const PIANO_VOLUME = 0.65;
const HEARD_KEY = 'oddity.heardTune';
// The drums of the piano tune, against the piano: from the trial mix the user heard
// (assets/codex/bgm/jazzy-piano-drums7.mp3), whose drum levels were written for a piano
// about twice as loud as the game's, and halved there ("드럼 소리 절반으로").
const DRUM_VOLUME = 0.25;

// Which of the newest tunes (core/music.js NEW_TUNES) have been heard once in this browser:
// their ids, kept as one string with commas.
function heardNewTunes() {
  try {
    return (localStorage.getItem(HEARD_KEY) ?? '').split(',').filter(Boolean);
  } catch {
    return [...NEW_TUNES];
  }
}

function saveHeardNewTune(id) {
  try {
    const heard = heardNewTunes();
    if (!heard.includes(id)) localStorage.setItem(HEARD_KEY, [...heard, id].join(','));
  } catch {
    // Not remembered: it leads again next time.
  }
}

function loadMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

// Background music is on unless the player turned it off.
function loadMusic() {
  try {
    return localStorage.getItem(MUSIC_KEY) !== '0';
  } catch {
    return true;
  }
}

function saveMusic(on) {
  try {
    localStorage.setItem(MUSIC_KEY, on ? '1' : '0');
  } catch {
    // Not remembered in this window; still applies now.
  }
}

function saveMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Not remembered in this window; still applies now.
  }
}

// `music`: where the music stood before the page was loaded anew for another language
// ({ order, bar }, core/music.js keptMusic): it carries on from there, the same tune.
export function createSound({ music } = {}) {
  const kept = keptMusic(music);
  let ctx = null;
  let master;
  let noiseBuffer;
  // A recording looped quietly under the effects (the helmet's fan and breath):
  // { url, buffer, src, gain }.
  const loops = new Map();
  let engine;
  const FLIGHT_VOLUME = 0.8;
  let muted = loadMuted();
  let musicOn = loadMusic();
  let musicBus;
  let sleepBus;
  let sleepLevel = 1;
  // Effects (cues, the flight sound) go through their own switch, so effects and music
  // can be turned off separately. `muted` means the effects are off.
  let sfx;
  // When the next bar of music starts (audio clock) and which bar it is.
  let nextBarAt = 0;
  // Bars played so far; the tunes go round in an order drawn afresh each sitting.
  let barNumber = kept?.bar ?? 0;
  const order = kept?.order ?? newTuneFirst(tuneOrder(), heardNewTunes());
  let playing = null;
  // The bars still sounding, each through its own gain ({ out, until }), so that a jump
  // to the next tune can fade them out at once.
  let barBuses = [];

  // Browsers only allow audio after a user gesture, so this runs on the first key or tap.
  function ensure() {
    if (ctx) return ctx;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    ctx = new AudioContextClass();
    master = ctx.createGain();
    master.gain.value = MASTER_VOLUME;
    // The sleep timer turns everything down, music and effects alike, on its own gain after
    // the master (the user, 2026-11-18, "잠들기 하면, 음악도 꺼지는거지?" then "그렇게 해": the
    // engine's hum went on). The music switch, the effects switch and scene ducking stay apart.
    sleepBus = ctx.createGain();
    sleepBus.gain.value = sleepLevel;
    master.connect(sleepBus);
    sleepBus.connect(ctx.destination);
    sfx = ctx.createGain();
    sfx.gain.value = muted ? 0 : 1;
    sfx.connect(master);
    musicBus = ctx.createGain();
    musicBus.gain.value = musicOn ? 1 : 0;
    musicBus.connect(master);

    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    loadDust();
    loadPage();
    loadPiano();

    // Flight: a quiet wind and nothing else (there is no air out here; it is a game).
    // A soft band of noise with a lower one under it, swelling slowly like gusts.
    // Faster flight slides it a little higher. (It had a snapping cape and a whoosh on
    // setting off at first; those were too much.)
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(sfx);
    const air = ctx.createBufferSource();
    air.buffer = noiseBuffer;
    air.loop = true;
    const rush = ctx.createBiquadFilter();
    rush.type = 'bandpass';
    rush.frequency.value = 300;
    rush.Q.value = 0.6;
    const rushLevel = ctx.createGain();
    rushLevel.gain.value = 1;
    air.connect(rush).connect(rushLevel).connect(gain);
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 160;
    const lowLevel = ctx.createGain();
    lowLevel.gain.value = 0.8;
    air.connect(low).connect(lowLevel).connect(gain);
    const gust = ctx.createOscillator();
    gust.frequency.value = 0.23;
    const gustDepth = ctx.createGain();
    gustDepth.gain.value = 0.2;
    gust.connect(gustDepth).connect(rushLevel.gain);
    gust.start();
    air.start();
    engine = { gain, rush, low };

    return ctx;
  }

  // hold: seconds from its start that it keeps its full level before dying away (0: it
  // begins to die away as soon as it has swelled, a plucked note).
  function tone({ freq, to = freq, type = 'sine', start = 0, length = 0.2, volume = 0.2, out = sfx, attack = 0.01, hold = 0 }) {
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to !== freq) osc.frequency.exponentialRampToValueAtTime(to, t + length);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(volume, t + attack);
    if (hold > attack) env.gain.setValueAtTime(volume, t + hold);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(env).connect(out);
    osc.start(t);
    osc.stop(t + length + 0.05);
  }

  // One held note of the pad: two slightly detuned triangles behind a low-pass filter,
  // swelling in over 2.5 s and fading out over 3 s so bars melt into each other.
  function padNote(freq, start, volume, out = musicBus) {
    const t = ctx.currentTime + start;
    const end = t + BAR_S + 3;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(volume, t + 2.5);
    env.gain.setValueAtTime(volume, end - 3);
    env.gain.linearRampToValueAtTime(0.0001, end);
    filter.connect(env).connect(out);
    for (const cents of [-6, 6]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = cents;
      osc.connect(filter);
      osc.start(t);
      osc.stop(end + 0.05);
    }
  }

  // The recorded piano notes by name ('Ds4'), filled in as they arrive, and a small hall for
  // them: a convolver whose echo is noise dying away over 1.8 s, made here.
  const pianoBuffers = new Map();
  let pianoHall = null;
  function loadPiano() {
    if (typeof fetch !== 'function') return;
    for (const { name } of PIANO_SAMPLES) {
      fetch(`${import.meta.env.BASE_URL}assets/music/piano/${name}.mp3`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((bytes) => new Promise((done, fail) => ctx.decodeAudioData(bytes, done, fail)))
        .then((buffer) => { pianoBuffers.set(name, buffer); })
        .catch(() => {});
    }
    const length = Math.floor(ctx.sampleRate * 1.8);
    const echo = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = echo.getChannelData(c);
      // Silent for the first 20 ms, then noise falling 60 dB over the 1.8 s.
      for (let i = Math.floor(ctx.sampleRate * 0.02); i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp((-6.9 * i) / length) * 0.08;
    }
    pianoHall = ctx.createConvolver();
    pianoHall.buffer = echo;
    const wet = ctx.createGain();
    wet.gain.value = 0.25;
    pianoHall.connect(wet).connect(musicBus);
  }

  // One piano note: its recording played at the speed that makes `midi`, let go after
  // `length` seconds (a 0.4 s release, as a damper falls).
  function pianoNote({ midi, at, volume, length }, start, out) {
    const { name, rate } = pianoSample(midi);
    const buffer = pianoBuffers.get(name);
    if (!buffer) return;
    const t = ctx.currentTime + start + at;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    const env = ctx.createGain();
    const end = t + Math.min(length, buffer.duration / rate);
    env.gain.setValueAtTime(volume * PIANO_VOLUME, t);
    env.gain.setValueAtTime(volume * PIANO_VOLUME, Math.max(t, end - 0.4));
    env.gain.linearRampToValueAtTime(0.0001, end);
    src.connect(env).connect(out);
    src.start(t);
    src.stop(end + 0.05);
  }

  // One stroke of the brushed drums ({ kind, at, volume, pan, hz } from core/music.js), made
  // here from sines and the noise buffer as the other cues are.
  function jazzDrum({ kind, at, volume, pan, hz }, start, out) {
    const t = ctx.currentTime + start + at;
    const v = volume * DRUM_VOLUME;
    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
    if (panner.pan) panner.pan.value = pan;
    panner.connect(out);
    const noise = (type, freq, q, attack, length, level) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(level, t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + attack + length);
      src.connect(filter).connect(env).connect(panner);
      src.start(t, Math.random());
      src.stop(t + attack + length + 0.05);
    };
    const ring = (freqs, attack, length, level) => {
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(level, t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + attack + length);
      env.connect(panner);
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        osc.frequency.value = f;
        osc.connect(env);
        osc.start(t);
        osc.stop(t + attack + length + 0.05);
      }
    };
    const thump = (from, to, length, level) => {
      const osc = ctx.createOscillator();
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.exponentialRampToValueAtTime(to, t + 0.12);
      const env = ctx.createGain();
      env.gain.setValueAtTime(level, t);
      env.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(env).connect(panner);
      osc.start(t);
      osc.stop(t + length + 0.05);
    };
    if (kind === 'ride') {
      ring([3150, 4280, 5620, 6940, 8230, 9710], 0.003, 1.4, v * 0.1);
      noise('highpass', 5000, 0.7, 0.003, 1.2, v * 0.5);
    } else if (kind === 'brush') noise('bandpass', 3500, 0.6, 0.12, 0.35, v);
    else if (kind === 'hat') noise('highpass', 7000, 0.7, 0.002, 0.08, v);
    // The city-pop tune's kit: an open hi-hat and a snare (its rattle and its skin).
    else if (kind === 'openHat') noise('highpass', 7000, 0.7, 0.002, 0.3, v);
    else if (kind === 'snare') {
      noise('bandpass', 1800, 0.8, 0.001, 0.16, v);
      thump(220, 180, 0.1, v * 0.4);
    }
    else if (kind === 'kick') thump(88, 48, 0.5, v);
    else if (kind === 'stick') noise('bandpass', 2600, 1.5, 0.001, 0.05, v);
    else if (kind === 'tom') thump(hz * 1.25, hz, 0.5, v);
    // A brush swept slowly round the snare: a soft swell of a beat and a half (the blues tune).
    else if (kind === 'sweep') noise('bandpass', 2500, 0.5, 1.4, 1.5, v);
    else if (kind === 'crash' || kind === 'swell') {
      const attack = kind === 'swell' ? 1.2 : 0.004;
      ring([2730, 3910, 5170, 6420, 7980], attack, 2.6, v * 0.06);
      noise('highpass', 3000, 0.7, attack, 2.6, v * 0.8);
    }
  }

  // plan from core/music.js barPlan(); start is seconds from now.
  function playBar(plan, start) {
    const out = ctx.createGain();
    out.connect(musicBus);
    barBuses = barBuses.filter((bar) => bar.until > ctx.currentTime);
    if (plan.piano) {
      barBuses.push({ out, until: ctx.currentTime + start + BAR_S + 10.1 });
      if (pianoHall) out.connect(pianoHall);
      for (const note of plan.piano) pianoNote(note, start, out);
      for (const beat of plan.drums) jazzDrum(beat, start, out);
      return;
    }
    barBuses.push({ out, until: ctx.currentTime + start + BAR_S + 3.1 });
    for (const freq of plan.pad) padNote(freq, start, PAD_VOLUME, out);
    tone({ freq: plan.bass, start, length: BAR_S, volume: BASS_VOLUME, out });
    for (const note of plan.notes) {
      const { length, overtone, overtoneVolume, wave = 'sine' } = plan.bell;
      tone({ freq: note.freq, type: wave, start: start + note.at, length, volume: note.volume, out });
      tone({ freq: note.freq * overtone, start: start + note.at, length: length * 0.3, volume: note.volume * overtoneVolume, out });
    }
  }

  // attack: seconds to swell from silence. 0 starts at full volume, which is a hard
  // tick at the front of the sound.
  function noise({ start = 0, length = 0.1, volume = 0.2, type = 'highpass', freq = 2000, to = freq, attack = 0, hold = 0, out = sfx }) {
    const t = ctx.currentTime + start;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    // The buffer holds two seconds: a longer sound (a rocket's roar) goes round it.
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, t);
    if (to !== freq) filter.frequency.exponentialRampToValueAtTime(to, t + length);
    const env = ctx.createGain();
    if (attack > 0) {
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(volume, t + attack);
    } else {
      env.gain.setValueAtTime(volume, t);
    }
    if (hold > attack) env.gain.setValueAtTime(volume, t + hold);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    src.connect(filter).connect(env).connect(out);
    src.start(t);
    src.stop(t + length + 0.05);
  }

  // Kalimba: a sine with a quick decay, a faint octave overtone and a tiny tine click.
  function pluck(freq, start = 0, volume = 0.16, length = 0.9) {
    tone({ freq, start, length, volume });
    tone({ freq: freq * 2, start, length: length * 0.4, volume: volume * 0.25 });
    noise({ start, length: 0.015, volume: volume * 0.5, freq: 4000 });
  }

  // Star dust, 1.9 s as ui/vanish.js's DUST_S: a sprinkle and nothing else (the high
  // glints and the closing chime it had at first were taken out, the user, 2026-10-20:
  // "원래 있던 벨 소리 같은건 없애줘"). The sprinkle (the user, of 공유마당's "잔잔히 밀려오는
  // 파도소리": "여기에 있는 소리 써보자"): the 1.9 s of a wave breaking, 19.1 s into it,
  // its low roar taken out (high-pass at 1.2 kHz) so that it is sand or powder thrown
  // rather than the sea. Played forward as she scatters, backward as she gathers.
  // Till it has come (or if it cannot), the soft hiss of before stands in.
  // A page of the notebook turned: public/assets/sounds/page.mp3 (3 s, 24 KB; Pixabay,
  // THIRD-PARTY.md), three turns of paper cut from one recording, one in each second.
  const PAGE_TURNS = 3;
  const PAGE_TURN_S = 0.8;
  const PAGE_VOLUME = 0.35;
  let pageBuffer = null;
  let pageTurn = 0;
  function loadPage() {
    if (typeof fetch !== 'function') return;
    fetch(`${import.meta.env.BASE_URL}assets/sounds/page.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((bytes) => new Promise((done, fail) => ctx.decodeAudioData(bytes, done, fail)))
      .then((buffer) => { pageBuffer = buffer; })
      .catch(() => {});
  }

  let dustBuffers = null;
  function loadDust() {
    if (typeof fetch !== 'function') return;
    fetch(`${import.meta.env.BASE_URL}assets/sounds/stardust.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      // (The callback form: older Safari has no promise from decodeAudioData.)
      .then((bytes) => new Promise((done, fail) => ctx.decodeAudioData(bytes, done, fail)))
      .then((ahead) => {
        const back = ctx.createBuffer(1, ahead.length, ahead.sampleRate);
        const from = ahead.getChannelData(0);
        const to = back.getChannelData(0);
        for (let i = 0; i < from.length; i += 1) to[i] = from[from.length - 1 - i];
        dustBuffers = [ahead, back];
      })
      .catch(() => {});
  }
  // (At 0.6 it was as loud as the 'discovered' tune; it comes far more often. 0.4 was
  // halved, the user, 2026-10-20: "음량을 절반으로"; halved again to 0.1: "음량 다시 절반으로".)
  const DUST_VOLUME = 0.1;
  const DUST_FADE = 0.5;
  const DUST_SHELF_HZ = 6000;
  const DUST_SHELF_DB = -4;

  function stardust(going) {
    // Its highs a little softer: 4 dB off above 6 kHz (the user, 2026-10-20: "소리 중에서
    // 고음을 약간만 줄여봐").
    const soft = ctx.createBiquadFilter();
    soft.type = 'highshelf';
    soft.frequency.value = DUST_SHELF_HZ;
    soft.gain.value = DUST_SHELF_DB;
    soft.connect(sfx);
    if (dustBuffers) {
      const src = ctx.createBufferSource();
      src.buffer = dustBuffers[going ? 0 : 1];
      const level = ctx.createGain();
      // Faded out over its last half second: played backward it ended on the loudest
      // moment of the wave's break, cut off (the user, 2026-10-20: "끝 소리가 딱
      // 끊어진다. fade out 되게").
      const t = ctx.currentTime;
      const end = t + src.buffer.duration;
      level.gain.setValueAtTime(DUST_VOLUME, t);
      level.gain.setValueAtTime(DUST_VOLUME, end - DUST_FADE);
      level.gain.linearRampToValueAtTime(0, end);
      src.connect(level).connect(soft);
      src.start(t);
    } else {
      noise(going
        ? { start: 0, length: 1.5, volume: 0.00875, type: 'highpass', freq: 4500, to: 9000, attack: 0.08, out: soft }
        : { start: 0.35, length: 1.5, volume: 0.00875, type: 'highpass', freq: 9000, to: 4500, attack: 1.2, out: soft });
    }
  }

  // Music box: high, bell-like, with a third-harmonic shimmer.
  function bell(freq, start = 0, volume = 0.1) {
    tone({ freq, start, length: 1.1, volume });
    tone({ freq: freq * 3, start, length: 0.35, volume: volume * 0.2 });
  }

  const PENTATONIC = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  // A brass note: two saws a little apart, through a filter that opens as the note is blown.
  function brass(freq, start, length, volume, out) {
    const t = ctx.currentTime + start;
    const env = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1;
    filter.frequency.setValueAtTime(freq * 2, t);
    filter.frequency.exponentialRampToValueAtTime(Math.min(5000, freq * 7), t + 0.14);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(volume, t + 0.07);
    env.gain.setValueAtTime(volume, t + Math.max(0.08, length - 0.1));
    env.gain.exponentialRampToValueAtTime(0.0001, t + length + 0.3);
    filter.connect(env).connect(out);
    for (const detune of [-5, 5]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + length + 0.35);
    }
  }

  // A kettledrum: a falling note, its overtone and the stick's thud.
  function drum(freq, start, volume, out) {
    tone({ freq, to: freq * 0.92, start, length: 0.55, volume, out });
    tone({ freq: freq * 1.5, start, length: 0.25, volume: volume * 0.35, out });
    noise({ start, length: 0.08, volume: volume * 0.7, type: 'lowpass', freq: 500, to: 180, out });
  }

  // The background music steps aside for `seconds`, for music that belongs to a scene.
  function quietMusic(seconds) {
    const { gain } = musicBus;
    gain.cancelScheduledValues(ctx.currentTime);
    gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    if (musicOn) gain.setTargetAtTime(1, ctx.currentTime + seconds, 0.8);
  }

  // The long sounds of a scene played again (a rocket's roar runs ten seconds) go
  // through a bus of their own, so that leaving the scene can still them at once.
  let sceneBus = null;
  function scene() {
    if (!sceneBus) {
      sceneBus = ctx.createGain();
      sceneBus.connect(sfx);
    }
    sceneBus.gain.cancelScheduledValues(ctx.currentTime);
    sceneBus.gain.setValueAtTime(1, ctx.currentTime);
    return sceneBus;
  }

  // Wind past a parachute for `seconds`: a soft band of noise that swells twice a
  // breath, with a low flutter of the canopy under it.
  function burnFor(seconds) {
    const out = scene();
    for (let at = 0; at < seconds; at += 7) {
      const length = Math.min(7.6, seconds - at + 0.6);
      noise({ start: at, length, volume: 0.2, type: 'lowpass', freq: 260, to: 200, attack: 0.4, out });
      noise({ start: at, length, volume: 0.06, type: 'bandpass', freq: 1100, to: 800, attack: 0.4, out });
    }
    tone({ freq: 58, to: 50, length: seconds, volume: 0.12, attack: 0.5, out });
  }

  // A big engine burning under her for `seconds` (Apollo's burns, the user, 2026-11-20: "달
  // 뒷면에서 엔진 켤 때에 엔진 소리 및 진동 추가", "점화할 때에 진동과 소리"): in space it is
  // heard through the ship itself, so mostly low. A thump and a gasp as the valves open; a
  // deep rumble that throbs a little, a hiss of the flow on it and a growl under it; then
  // cut, a clunk of the valves closing and the rumble gone in a third of a second.
  // power 0..1: how loud (the lander's descent engine, throttled, is the softest).
  function engineBurn(seconds, power = 1) {
    const out = scene();
    const t = ctx.currentTime;
    const end = t + seconds;
    const p = Math.max(0.2, Math.min(1, power));
    // Opening.
    noise({ length: 0.3, volume: 0.3 * p, type: 'lowpass', freq: 650, to: 140, attack: 0.02, out });
    tone({ freq: 74, to: 46, length: 0.55, volume: 0.16 * p, out });
    noise({ start: 0.04, length: 1.1, volume: 0.09 * p, type: 'bandpass', freq: 1100, to: 380, attack: 0.08, out });
    // The rumble: low noise through a gain that a slow wobble moves.
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 150;
    low.Q.value = 0.8;
    const body = ctx.createGain();
    body.gain.setValueAtTime(0.0001, t);
    body.gain.exponentialRampToValueAtTime(0.42 * p, t + 0.7);
    body.gain.setValueAtTime(0.42 * p, end - 0.05);
    body.gain.exponentialRampToValueAtTime(0.0001, end + 0.32);
    const throb = ctx.createGain();
    throb.gain.value = 1;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 6.5;
    const depth = ctx.createGain();
    depth.gain.value = 0.22;
    lfo.connect(depth).connect(throb.gain);
    src.connect(low).connect(body).connect(throb).connect(out);
    src.start(t);
    src.stop(end + 0.4);
    lfo.start(t);
    lfo.stop(end + 0.4);
    // The flow's hiss riding on it, and the growl under it.
    for (let at = 0; at < seconds; at += 7) {
      const length = Math.min(7.4, seconds - at + 0.3);
      const first = at === 0, last = at + 7 >= seconds;
      noise({ start: at, length, volume: 0.05 * p, type: 'bandpass', freq: 900, to: 760, attack: first ? 0.6 : 0.35, hold: last ? length - 0.3 : length - 0.6, out });
    }
    tone({ freq: 44, to: 41, length: seconds + 0.3, volume: 0.14 * p, attack: 0.6, hold: seconds - 0.05, out });
    tone({ freq: 88, to: 82, type: 'triangle', length: seconds + 0.3, volume: 0.025 * p, attack: 0.6, hold: seconds - 0.05, out });
    // Cut off.
    noise({ start: seconds, length: 0.16, volume: 0.22 * p, type: 'lowpass', freq: 800, to: 200, out });
    tone({ freq: 96, to: 62, start: seconds, length: 0.3, volume: 0.1 * p, out });
  }

  function windDown(seconds) {
    const out = scene();
    noise({ length: seconds, volume: 0.1, type: 'bandpass', freq: 420, to: 300, attack: seconds * 0.7, out });
    for (let at = 0.6; at < seconds - 1.6; at += 2.3) {
      noise({ start: at, length: 2.1, volume: 0.11, type: 'bandpass', freq: 650, to: 420, attack: 0.9, out });
    }
    tone({ freq: 70, to: 62, type: 'triangle', length: seconds, volume: 0.04, attack: seconds * 0.5, out });
  }

  // The shutter's "찰칵", `at` seconds from now (the cue `shutter` below tells how it was made).
  function snap(at) {
    noise({ start: at, length: 0.085, volume: 0.24, type: 'highpass', freq: 2200, attack: 0.025, hold: 0.045 });
    noise({ start: at, length: 0.085, volume: 0.12, type: 'bandpass', freq: 3500, attack: 0.025, hold: 0.045 });
    noise({ start: at + 0.055, length: 0.07, volume: 0.2, type: 'highpass', freq: 3000, attack: 0.012, hold: 0.035 });
    noise({ start: at + 0.055, length: 0.07, volume: 0.2, type: 'bandpass', freq: 1100, attack: 0.012, hold: 0.035 });
    noise({ start: at + 0.095, length: 0.2, volume: 0.3, type: 'highpass', freq: 2000, attack: 0.04, hold: 0.06 });
    noise({ start: at + 0.095, length: 0.26, volume: 0.2, type: 'bandpass', freq: 3600, to: 1900, attack: 0.04, hold: 0.1 });
  }

  const CUES = {
    // The Moon's birth (core/courses.js theia; the user, 2026-11-24, of four things to mend:
    // "1~4 다 고쳐", the fourth no sound): the blow, a crack and a long deep boom dying into a
    // rumble over nine seconds; and as the Moon gathers, a low chord swelling in and away.
    // (Space carries no sound: these are the film's, kept low.)
    theiaHit: () => {
      noise({ length: 0.3, volume: 0.13, type: 'bandpass', freq: 700, to: 200, attack: 0.005 });
      noise({ length: 7, volume: 0.33, type: 'lowpass', freq: 220, to: 50, attack: 0.04 });
      tone({ freq: 58, to: 26, length: 6.5, volume: 0.24, attack: 0.03, hold: 0.8 });
      noise({ start: 0.8, length: 9, volume: 0.17, type: 'lowpass', freq: 110, to: 45, attack: 1.2 });
    },
    theiaGather: () => {
      for (const [freq, volume] of [[110, 0.042], [165, 0.03], [220, 0.021]]) tone({ freq, length: 8, volume, attack: 2.5, type: 'triangle', hold: 4 });
      noise({ length: 7, volume: 0.036, type: 'lowpass', freq: 320, attack: 2.5 });
    },
    // The 우주멍 clock's card turning over (ui/calm.js; the user, 2026-11-24: "넘어갈 때마다
    // 소리 내", "플립 시계 소리는 저런게 아닌데", of three "2로 해"): played as the card starts
    // to fold, a small "딸깍" as it is let go 0.3 s on, then a plastic "탁" as its lower half
    // lands at 0.6 s (a hard front, the card ringing at about 950 Hz and 2.1 kHz for 50 ms,
    // a low knock) and a small bounce after it.
    flip: () => {
      const ring = (start, freq, q, volume, length) => {
        const t = ctx.currentTime + start;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = freq;
        filter.Q.value = q;
        const env = ctx.createGain();
        env.gain.setValueAtTime(volume, t);
        env.gain.exponentialRampToValueAtTime(0.0001, t + length);
        src.connect(filter).connect(env).connect(sfx);
        src.start(t);
        src.stop(t + length + 0.02);
      };
      const slap = (start, k) => {
        ring(start, 3800, 1.2, 0.35 * k, 0.012);
        ring(start, 950, 9, 1.1 * k, 0.055);
        ring(start, 2100, 8, 0.63 * k, 0.04);
        ring(start, 420, 6, 0.56 * k, 0.05);
      };
      ring(0.3, 5000, 2, 0.18, 0.008);
      ring(0.3, 1800, 6, 0.21, 0.02);
      slap(0.6, 1);
      slap(0.628, 0.25);
    },
    // A page of the notebook turned (a journal tab pressed; the user, 2026-10-23: "수첩 탭
    // 넘길 때마다 종이 넘기는 소리"): a dry swish rising as the page lifts, a flutter of its
    // edge, and a soft pat as it lies down.
    // Now a recording (the user's pick, "이거"): page.mp3 holds three turns, each in its own
    // second, played in turn; till it has come, the swish made here stands in.
    page: () => {
      if (pageBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = pageBuffer;
        const gain = ctx.createGain();
        gain.gain.value = PAGE_VOLUME;
        src.connect(gain).connect(sfx);
        src.start(0, pageTurn, PAGE_TURN_S);
        pageTurn = (pageTurn + 1) % PAGE_TURNS;
        return;
      }
      noise({ length: 0.22, volume: 0.11, type: 'bandpass', freq: 1700, to: 4200, attack: 0.05, hold: 0.08 });
      noise({ start: 0.09, length: 0.09, volume: 0.05, type: 'highpass', freq: 5200, attack: 0.02 });
      noise({ start: 0.19, length: 0.12, volume: 0.07, type: 'lowpass', freq: 900, to: 320, attack: 0.01 });
    },
    discovered: () => [523, 659, 784, 880, 1047].forEach((f, i) => pluck(f, i * 0.1, 0.14)),
    // Touching down: a soft low thump, no tick. (It was a burst of noise at full volume
    // with a plucked note, which came out as a hard "tack".)
    landed: () => {
      noise({ length: 0.3, volume: 0.16, type: 'lowpass', freq: 420, to: 140, attack: 0.03 });
      tone({ freq: 174, to: 131, length: 0.55, volume: 0.13 });
    },
    // A camera taking a picture: "삐빅" as it finds its focus, then "찰칵" (the user,
    // 2026-10-06: "찰칵 소리를 조금 더 찰칵스럽게 (일반적으로 많이 쓰이는 그 소리)", and then
    // a recording to go by, "초점음+써터음 1회" of pgtd.tistory.com/283). Made here after
    // measuring that recording, which is not in the game: two beeps of 3,886 Hz, 45 ms
    // each and 15 ms apart; nothing for a fifth of a second; then 0.2 s of hiss about
    // 5 kHz in three bursts, two quick ones 40 ms apart and the loudest 0.11 s after the
    // first, dying away over 60 ms. (Before it: two soft puffs of noise, then two ticks.)
    shutter: () => {
      for (const at of [0, 0.06]) {
        tone({ freq: 3886, type: 'square', start: at, length: 0.056, volume: 0.022, attack: 0.004, hold: 0.042 });
        tone({ freq: 3886, start: at, length: 0.056, volume: 0.04, attack: 0.004, hold: 0.042 });
      }
      snap(0.35);
    },
    // The "찰칵" alone, with no "삐빅" before it: for pictures taken one after another
    // (Euclid's fifteen squares of sky; the user, 2026-10-06: "찰칵만 하고").
    snap: () => snap(0),
    mission: () => [784, 988, 784, 1175, 1568].forEach((f, i) => bell(f, i * 0.12)),
    complete: () => [523, 659, 784, 1047, 988, 784, 1047, 1319].forEach((f, i) => bell(f, i * 0.16, 0.12)),
    // Stopping: "puk", like sinking into a cushion: muffled low noise only, no note.
    // The user chose it by ear from eleven candidates. (Tried before and not liked: a
    // band of noise that began at full volume, 2,600 Hz, a sharp "tack"; a breath of low
    // noise under a falling note; two music-box notes; a shoe skid with two squeaks; a
    // low thump of 0.2 s, then of 0.1 s.)
    brake: () => noise({ length: 0.14, volume: 0.2, type: 'lowpass', freq: 380, to: 140, attack: 0.02 }),
    // The flight practice puts her back where the try began: two soft notes falling, half a
    // second (the user, 2026-10-20: "여기에서 무서운 소리가 왜 이리 길어"; it borrowed the
    // lander's topple, a groan and a thud 2.6 s long).
    practiceBack: () => {
      pluck(784, 0, 0.12, 0.5);
      pluck(587, 0.14, 0.12, 0.5);
    },
    // Star dust (ui/vanish.js: Sora in 우주멍, the scanner switched on or off): a wave's
    // wash with its roar taken out, as if powder were scattered (the user,
    // 2026-10-20: "별빛 효과(스캐너, 소라)가 날 때에는 가루가 뿌려지는 듯한 효과음 넣어줘").
    dustAway: () => stardust(true),
    dustBack: () => stardust(false),
    click: () => pluck(1319, 0, 0.05, 0.2),
    // Docking: air rushing up as the approach begins, a tick for each count, then the
    // latch: a low clunk and two rising bells. Letting go plays the bells falling.
    // The sounds of docking are at 50% of what they were; the voice that counts is as it was (the user,
    // 2026-10-06: "도킹 준비 중. 삼이일영하고 피식~하는 소리.. 너무 크거든.. 음량을 70%로 줄여", then "60%", then "성우 목소리는 100% 올리고, 효과음만 이대로", then "효과음 50%").
    docking: () => {
      noise({ length: 1.2, volume: 0.05, type: 'bandpass', freq: 500, to: 1700 });
      pluck(392, 0, 0.05, 0.8);
    },
    count: () => tone({ freq: 880, length: 0.09, volume: 0.035 }),
    // Contact: a low clunk and, with it, pshhh, the seal filling with air, bright at first
    // and sinking as it fades; two rising bells close it. (The craft jolts at the same
    // moment: core/dock.js latchJolt.)
    dock: () => {
      noise({ length: 0.16, volume: 0.2, type: 'lowpass', freq: 700, to: 180 });
      tone({ freq: 98, length: 0.4, volume: 0.11 });
      noise({ start: 0.05, length: 1.6, volume: 0.16, type: 'highpass', freq: 4200, to: 1400 });
      noise({ start: 0.05, length: 0.9, volume: 0.07, type: 'bandpass', freq: 2600, to: 900 });
      bell(659, 0.9, 0.05);
      bell(988, 1.08, 0.05);
    },
    // Apollo's docking done the hard way (main.js apolloDock; the user, 2026-11-20: "도킹이
    // 저렇게 쉽다구? 다시 해봐"). rcs: one of Columbia's small jets, a short dry hiss heard
    // faintly across the gap. capture: the probe's head caught by the drogue, a metal clack
    // and a creak as the two ships swing. latches: the probe drawn in and the twelve latches
    // round the tunnel firing almost as one, a ripple of clunks and a bang.
    rcs: () => {
      noise({ length: 0.3, volume: 0.035, type: 'bandpass', freq: 2600, to: 1500, attack: 0.01 });
    },
    capture: () => {
      noise({ length: 0.09, volume: 0.2, type: 'bandpass', freq: 2400, to: 900, attack: 0.004 });
      tone({ freq: 640, to: 590, type: 'triangle', length: 0.25, volume: 0.03 });
      tone({ freq: 120, to: 80, length: 0.3, volume: 0.1 });
      noise({ start: 0.35, length: 1.4, volume: 0.035, type: 'bandpass', freq: 380, to: 260, attack: 0.3 });
    },
    latches: () => {
      for (let k = 0; k < 12; k++) {
        const at = 0.02 * k + 0.008 * Math.sin(k * 5.1);
        noise({ start: at, length: 0.07, volume: 0.09, type: 'lowpass', freq: 1500, to: 400 });
      }
      noise({ start: 0.24, length: 0.35, volume: 0.3, type: 'lowpass', freq: 600, to: 120 });
      tone({ freq: 86, to: 58, start: 0.24, length: 0.6, volume: 0.16 });
      noise({ start: 0.3, length: 1.2, volume: 0.05, type: 'highpass', freq: 3800, to: 1500 });
    },
    // Eagle let go of: the latches springing back, a hollow knock, and the gap opening.
    parting: () => {
      noise({ length: 0.12, volume: 0.2, type: 'lowpass', freq: 900, to: 220 });
      tone({ freq: 104, to: 70, length: 0.4, volume: 0.12 });
      noise({ start: 0.06, length: 0.9, volume: 0.05, type: 'bandpass', freq: 1800, to: 700, attack: 0.05 });
    },
    // Eagle's feet on the Moon: the engine already cut by the burn's end, a deep thud of
    // the legs taking her weight and the frame settling.
    touchdown: () => {
      noise({ length: 0.4, volume: 0.32, type: 'lowpass', freq: 420, to: 90, attack: 0.01 });
      tone({ freq: 62, to: 40, length: 0.7, volume: 0.2 });
      noise({ start: 0.18, length: 0.5, volume: 0.06, type: 'bandpass', freq: 700, to: 300, attack: 0.05 });
    },
    // The contact light: one soft tone, as the lamp comes on.
    contact: () => tone({ freq: 1480, length: 0.35, volume: 0.03, attack: 0.01, hold: 0.25 }),
    // McCandless's jets, one burst for each press (main.js mmuFly, the user, 2026-11-20:
    // "칙칙하면서 소리도 나고", then "한 번에 한 번씩만"): a soft knock and a hiss of nitrogen
    // falling away over 0.45 s, lower for a push ahead, higher for one back.
    jet: () => {
      noise({ length: 0.45, volume: 0.05, type: 'bandpass', freq: 2300, to: 1200, attack: 0.015 });
      tone({ freq: 90, to: 55, length: 0.12, volume: 0.028 });
    },
    jetBack: () => {
      noise({ length: 0.45, volume: 0.045, type: 'bandpass', freq: 3300, to: 1800, attack: 0.015 });
      tone({ freq: 110, to: 70, length: 0.12, volume: 0.025 });
    },
    // Challenger's line: shot out with a rising swish, the hook catching with a clack, and
    // the winch humming for the ten seconds he is reeled in.
    lineShoot: () => {
      noise({ length: 0.75, volume: 0.05, type: 'highpass', freq: 900, to: 5200, attack: 0.06 });
      tone({ freq: 260, to: 820, type: 'triangle', length: 0.6, volume: 0.012, attack: 0.05 });
    },
    lineLatch: () => {
      noise({ length: 0.12, volume: 0.11, type: 'lowpass', freq: 900, to: 220 });
      tone({ freq: 150, length: 0.2, volume: 0.05 });
      noise({ start: 0.025, length: 0.05, volume: 0.04, type: 'highpass', freq: 5200 });
    },
    reel: () => {
      tone({ freq: 70, to: 96, type: 'sawtooth', length: 10, volume: 0.009, attack: 0.4, hold: 9.3 });
      noise({ length: 10, volume: 0.01, type: 'bandpass', freq: 420, to: 520, attack: 0.4, hold: 9.3 });
    },
    // Nitrogen running low: three short beeps.
    lowFuel: () => [0, 0.16, 0.32].forEach((at) => tone({ freq: 1320, start: at, length: 0.09, volume: 0.03, attack: 0.005 })),
    // A jump, six seconds like the flash (ui/warp.js). All bells and clear tones, no low
    // noise: music-box notes climbing a five-note scale faster and faster for 2.6 s, a
    // bright chord as the screen goes white, then a few slow chimes drifting down as
    // the new place appears. (The first version was a band of noise swept up from
    // 200 Hz, which sounded like breaking wind.)
    warp: () => {
      const scale = [392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637, 3136];
      scale.forEach((freq, k) => {
        // Bunched toward the end: the last notes are a tenth of a second apart.
        const at = 2.6 * (1 - (1 - k / scale.length) ** 1.7);
        bell(freq, at, 0.03 + 0.045 * (k / scale.length));
      });
      // A thin, high shimmer under the climb.
      tone({ freq: 1568, to: 3136, start: 0.6, length: 2.1, volume: 0.018 });
      noise({ start: 1.6, length: 1.2, volume: 0.035, type: 'highpass', freq: 6000, to: 9000 });
      // Arrival: a wide, bright chord.
      [1047, 1319, 1568, 2093, 2637].forEach((freq, i) => bell(freq, 2.72 + i * 0.03, 0.085 - i * 0.008));
      tone({ freq: 523, start: 2.72, length: 1.6, volume: 0.05 });
      // Settling: slow chimes stepping down.
      [[2093, 3.5], [1568, 4.0], [1319, 4.5], [1047, 5.0]].forEach(([freq, at], i) => bell(freq, at, 0.045 - i * 0.007));
    },
    undock: () => {
      noise({ length: 0.25, volume: 0.18, type: 'bandpass', freq: 900, to: 2400 });
      bell(988, 0.02, 0.07);
      bell(659, 0.16, 0.07);
    },
    // A rocket leaves its pad (the launch played again, core/replay.js `sounds`): the
    // engines light with a bark, then a deep roar swells for a second and thins for ten
    // as it climbs away, with a crackle riding on it and a low note under it.
    liftoff: () => {
      const out = scene();
      noise({ length: 0.5, volume: 0.3, type: 'bandpass', freq: 700, to: 250, attack: 0.04, out });
      noise({ length: 11, volume: 0.42, type: 'lowpass', freq: 240, to: 90, attack: 1.1, out });
      noise({ start: 0.3, length: 8, volume: 0.1, type: 'bandpass', freq: 1500, to: 500, attack: 0.9, out });
      tone({ freq: 55, to: 41, length: 9, volume: 0.2, attack: 1.2, out });
      // The crackle: short hard bursts, thick at first and thinning.
      for (let k = 0; k < 34; k++) {
        const at = 0.5 + 8.5 * (k / 34) ** 1.4 + 0.11 * Math.sin(k * 7.3);
        noise({ start: at, length: 0.05, volume: 0.12 * (1 - k / 40), type: 'bandpass', freq: 2200 + 900 * Math.sin(k * 3.1), out });
      }
    },
    // The stages part: a clunk and a puff, then the second stage's engine, a thinner
    // hiss going away.
    staging: () => {
      const out = scene();
      noise({ length: 0.14, volume: 0.34, type: 'lowpass', freq: 800, to: 200, out });
      tone({ freq: 110, to: 70, length: 0.35, volume: 0.2, out });
      noise({ start: 0.08, length: 0.7, volume: 0.16, type: 'highpass', freq: 3000, to: 1200, out });
      noise({ start: 0.6, length: 6, volume: 0.14, type: 'bandpass', freq: 500, to: 220, attack: 0.5, out });
    },
    // The first stage lights again to come down: a roar that grows until it stands on
    // the deck (the thump of that is 'landed'), and the legs lock out with two clicks.
    landingBurn: () => {
      const out = scene();
      noise({ length: 3.7, volume: 0.36, type: 'lowpass', freq: 160, to: 420, attack: 3.1, out });
      noise({ length: 3.7, volume: 0.09, type: 'bandpass', freq: 900, to: 1800, attack: 3.1, out });
      tone({ freq: 46, to: 62, length: 3.7, volume: 0.16, attack: 3, out });
      noise({ start: 0.9, length: 0.05, volume: 0.2, type: 'bandpass', freq: 1800, out });
      noise({ start: 1.05, length: 0.05, volume: 0.2, type: 'bandpass', freq: 1500, out });
    },
    // A small engine lighting to leave the Moon (an ascent stage, a return rocket): a
    // bang as it parts from what it stood on, then a hiss that thins as it goes.
    ascent: () => {
      const out = scene();
      noise({ length: 0.12, volume: 0.32, type: 'lowpass', freq: 900, to: 250, out });
      tone({ freq: 120, to: 80, length: 0.3, volume: 0.16, out });
      noise({ start: 0.05, length: 5, volume: 0.2, type: 'bandpass', freq: 700, to: 260, attack: 0.25, out });
      noise({ start: 0.05, length: 3, volume: 0.07, type: 'highpass', freq: 3200, to: 1800, attack: 0.2, out });
    },
    // A rover's wheels turning: a low whirr with its cleats ticking.
    roll: () => {
      const out = scene();
      tone({ freq: 96, to: 104, type: 'triangle', length: 3.2, volume: 0.07, attack: 0.3, out });
      tone({ freq: 192, to: 208, type: 'triangle', length: 3.2, volume: 0.03, attack: 0.3, out });
      for (let k = 0; k < 14; k++) noise({ start: 0.2 + k * 0.21, length: 0.03, volume: 0.07, type: 'bandpass', freq: 1300, out });
    },
    // The Korean greeting on Voyager's golden record (core/craftScenes.js goldenRecord), in
    // a Korean voice whatever the game's language (the record's own words).
    hello: () => {
      if (muted || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
      const words = new SpeechSynthesisUtterance('안녕하세요');
      words.lang = 'ko-KR';
      const voice = window.speechSynthesis.getVoices().find((v) => v.lang?.startsWith('ko'));
      if (voice) words.voice = voice;
      words.rate = 0.95;
      words.volume = 0.5;
      window.speechSynthesis.speak(words);
    },
    // The slab on the Moon calling out to Jupiter as the Sun first touches it (core/craftScenes.js
    // moonSlab): a high whine beating fast, four seconds, kept soft (in the film it hurt).
    signal: () => {
      const out = scene();
      for (let k = 0; k < 16; k++) tone({ freq: 2600, start: k * 0.25, length: 0.2, volume: 0.03, attack: 0.01, hold: 0.15, out });
      tone({ freq: 1300, start: 0, length: 4, volume: 0.015, attack: 0.3, hold: 3.6, out });
    },
    // Something breaks off: a sharp crack and a ring.
    clunk: () => {
      const out = scene();
      noise({ length: 0.07, volume: 0.36, type: 'bandpass', freq: 1700, to: 600, out });
      tone({ freq: 330, to: 180, length: 0.4, volume: 0.1, out });
    },
    // Two small things thrown out, one after the other.
    toss: () => {
      const out = scene();
      for (const at of [0, 0.14]) {
        noise({ start: at, length: 0.06, volume: 0.2, type: 'bandpass', freq: 2400, out });
        tone({ freq: 620, to: 880, start: at, length: 0.16, volume: 0.07, out });
      }
    },
    // A lander going over: its frame groans, and it comes down on its side.
    topple: () => {
      const out = scene();
      tone({ freq: 240, to: 110, type: 'triangle', length: 1.5, volume: 0.09, attack: 0.2, out });
      noise({ start: 0.2, length: 1.2, volume: 0.05, type: 'bandpass', freq: 500, to: 250, attack: 0.3, out });
      noise({ start: 2.1, length: 0.3, volume: 0.2, type: 'lowpass', freq: 420, to: 140, attack: 0.03, out });
      tone({ freq: 150, to: 110, start: 2.1, length: 0.5, volume: 0.12, out });
    },
    // Something hits the ground at kilometres a second: a crack, a deep boom rolling
    // away, and what it threw up pattering down.
    impact: () => {
      const out = scene();
      noise({ length: 0.09, volume: 0.5, type: 'bandpass', freq: 2600, to: 700, out });
      noise({ length: 2.6, volume: 0.45, type: 'lowpass', freq: 300, to: 60, attack: 0.02, out });
      tone({ freq: 70, to: 34, length: 2.2, volume: 0.3, out });
      for (let k = 0; k < 12; k++) noise({ start: 0.5 + k * 0.17 + 0.05 * Math.sin(k * 5.1), length: 0.04, volume: 0.09 * (1 - k / 14), type: 'bandpass', freq: 1500 + 500 * Math.sin(k * 2.3), out });
    },
    // Coming down under a parachute where there is air (Titan, Mars): wind past the
    // canopy, swelling and sinking, for the whole way down. `chute` runs seventeen
    // seconds (Huygens), `chuteShort` five (Pathfinder, before its air bags hit).
    chute: () => windDown(17),
    chuteShort: () => windDown(5),
    // A ball in air bags hits and springs back: a soft thud and a rubbery note rising.
    bounce: () => {
      const out = scene();
      noise({ length: 0.22, volume: 0.22, type: 'lowpass', freq: 520, to: 160, attack: 0.02, out });
      tone({ freq: 110, to: 190, type: 'triangle', length: 0.3, volume: 0.13, out });
    },
    // Burning up in an atmosphere (Cassini into Saturn): a roar that grows for ten
    // seconds with a crackle on it, and is cut off as the craft comes apart.
    burnUp: () => {
      const out = scene();
      noise({ length: 10, volume: 0.4, type: 'lowpass', freq: 180, to: 700, attack: 9.6, out });
      noise({ length: 10, volume: 0.1, type: 'bandpass', freq: 1200, to: 3000, attack: 9.6, out });
      tone({ freq: 52, to: 90, length: 10, volume: 0.16, attack: 9.5, out });
      for (let k = 0; k < 26; k++) {
        const at = 3 + 7 * (k / 26) ** 0.7 + 0.09 * Math.sin(k * 6.1);
        noise({ start: at, length: 0.05, volume: 0.05 + 0.006 * k, type: 'bandpass', freq: 2000 + 800 * Math.sin(k * 2.7), out });
      }
      // It comes apart: a crack, and pieces fizzing out.
      noise({ start: 10, length: 0.1, volume: 0.4, type: 'bandpass', freq: 2400, to: 800, out });
      noise({ start: 10.05, length: 1.6, volume: 0.14, type: 'highpass', freq: 3500, to: 1500, out });
    },
    // Two people hopping about on the Moon for twelve seconds (Apollo 11): a soft pat
    // and a small note springing up at each landing, one of them a little lower.
    hops: () => {
      const out = scene();
      for (const [period, freq, volume] of [[0.8, 392, 0.07], [0.75, 330, 0.05]]) {
        for (let at = period; at < 12.05; at += period) {
          noise({ start: at, length: 0.09, volume: volume * 1.6, type: 'lowpass', freq: 500, to: 200, attack: 0.01, out });
          tone({ freq, to: freq * 1.5, type: 'triangle', start: at, length: 0.18, volume, out });
        }
      }
    },
    // Sputnik's signal: a beep of 0.3 s and as long a pause, for twenty seconds.
    beeps: () => {
      const out = scene();
      for (let k = 0; k < 33; k++) tone({ freq: 1000, start: k * 0.6, length: 0.3, volume: 0.05, attack: 0.02, out });
    },
    // A main engine burning in space for a long while (Juno at Jupiter, 21 s): a steady
    // low hiss that comes on at once and is cut at the end. burnShort: the ship before the
    // slab, whose engine is out by the time the brass comes in.
    burnLong: () => burnFor(21),
    burnShort: () => burnFor(11.5),
    // The opening of Also sprach Zarathustra (core/music.js SUNRISE), the background music
    // standing aside: an organ's low C, the brass, the drums, a cymbal on the last chord.
    sunrise: () => {
      const out = scene();
      quietMusic(SUNRISE.seconds);
      const { pedal, climax } = SUNRISE;
      tone({ freq: pedal, length: 16.5, volume: 0.07, attack: 1.2, hold: 13.5, out });
      brass(pedal * 2, 0, 16, 0.016, out);
      for (const [at, length, volume, notes] of SUNRISE.brass) {
        for (const freq of notes) brass(freq, at, length, volume, out);
      }
      for (const [at, freq] of SUNRISE.drum) drum(freq, at, 0.22, out);
      drum(pedal * 2, climax, 0.34, out);
      noise({ start: climax, length: 3.4, volume: 0.09, type: 'highpass', freq: 4500, to: 2500, attack: 0.02, out });
    },
    // It stands: two bells over the thump.
    stood: () => {
      bell(784, 0.25, 0.08);
      bell(1175, 0.45, 0.08);
    },
  };

  // The hum inside the station (the cupola course): fans and pumps that never stop, a low band of
  // noise and two faint tones of a fan, swelling a little now and then.
  let hum = null;
  function cabinHum(on) {
    if (!ensure()) return;
    if (!hum) {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(sfx);
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 420;
      const lowLevel = ctx.createGain();
      // (Half as loud as at first: the user, 2026-11-19, "화이트 노이즈는 음량을 절반으로".)
      lowLevel.gain.value = 0.275;
      src.connect(low).connect(lowLevel).connect(gain);
      for (const [hz, level] of [[118, 0.05], [236, 0.02], [61, 0.04]]) {
        const tone = ctx.createOscillator();
        tone.frequency.value = hz;
        const toneLevel = ctx.createGain();
        toneLevel.gain.value = level;
        tone.connect(toneLevel).connect(gain);
        tone.start();
      }
      const sway = ctx.createOscillator();
      sway.frequency.value = 0.07;
      const swayDepth = ctx.createGain();
      swayDepth.gain.value = 0.06;
      sway.connect(swayDepth).connect(lowLevel.gain);
      sway.start();
      src.start();
      hum = gain;
    }
    hum.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, on ? 1.2 : 0.4);
  }

  // A course's caption read aloud (public/assets/voice/<course>-NN.mp3) (the user, 2026-11-26, the
  // Moon course dubbed in 하린's voice: "넣어. 개발해"), one of the effects (the user: "효과음 =
  // TTS 목소리"), so that turning the sound off quiets it too, as it does the docking
  // voice (the user: "TTS 목소리는 소리 없애면 같이 조용해져야지"). One line at a time; a new one
  // cuts the last.
  const voices = new Map();
  let voiceSrc = null;
  let voiceWant = '';
  function stopVoice() {
    voiceWant = '';
    try { voiceSrc?.stop(); } catch { /* already ended */ }
    voiceSrc = null;
  }
  function sayVoice(url, from = 0) {
    if (!ctx || muted) return;
    stopVoice();
    voiceWant = url;
    const asked = performance.now();
    const play = (buffer) => {
      // (A line still loading starts as far in as the wait took, to stay with its caption.)
      const at = from + (performance.now() - asked) / 1000;
      if (voiceWant !== url || !buffer || at >= buffer.duration - 0.3) return;
      const gain = ctx.createGain();
      gain.gain.value = 0.9;
      gain.connect(sfx);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(gain);
      src.onended = () => { if (voiceSrc === src) voiceSrc = null; gain.disconnect(); };
      src.start(ctx.currentTime, at);
      voiceSrc = src;
    };
    readyVoice(url);
    voices.get(url)?.then(play);
  }
  // Fetched and decoded ahead, so that the line starts with its caption.
  function readyVoice(url) {
    if (!ctx || voices.has(url)) return;
    voices.set(url, fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((bytes) => new Promise((done, fail) => ctx.decodeAudioData(bytes, done, fail)))
      .catch(() => { voices.delete(url); return null; }));
  }

  return {
    cabinHum,
    sayVoice,
    readyVoice,
    stopVoice,
    // A gain of its own (after the master) keeps scene ducking and the switches from undoing sleep.
    sleepVolume(level, seconds = 0) {
      sleepLevel = level;
      if (!ctx || !sleepBus) return;
      const gain = sleepBus.gain;
      const now = ctx.currentTime;
      if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now);
      else {
        const current = gain.value;
        gain.cancelScheduledValues(now);
        gain.setValueAtTime(current, now);
      }
      gain.linearRampToValueAtTime(level, now + seconds);
    },
    unlock() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
    },
    cue(name) {
      if (!ctx || muted || !CUES[name]) return;
      CUES[name]();
    },
    // A big engine for `seconds` (engineBurn above).
    burn(seconds, power) {
      if (!ctx || muted || !noiseBuffer || !(seconds > 0.5)) return;
      engineBurn(seconds, power);
    },
    // Still a scene's long sounds (the scene was left before its end).
    hushScene() {
      if (ctx && sceneBus) sceneBus.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      if (ctx && musicOn) {
        musicBus.gain.cancelScheduledValues(ctx.currentTime);
        musicBus.gain.setTargetAtTime(1, ctx.currentTime, 0.4);
      }
    },
    // { gain, pitch, sparkle } from core/audio.js engineSound(); called every frame.
    engine({ gain, pitch }) {
      if (!ctx) return;
      const t = ctx.currentTime;
      // A little quieter than the first flight sounds were.
      engine.gain.gain.setTargetAtTime(gain * FLIGHT_VOLUME, t, 0.3);
      // pitch runs 330..660 with speed: the wind slides from 300 up to 750 Hz.
      const k = Math.max(0, Math.min(1, (pitch - 330) / 330));
      engine.rush.frequency.setTargetAtTime(300 + 450 * k, t, 0.5);
      engine.low.frequency.setTargetAtTime(160 + 120 * k, t, 0.5);
    },
    // Called every frame with the mood from core/music.js moodFor(); starts each bar a
    // little ahead of time so the audio clock, not the frame rate, keeps the beat.
    music(mood) {
      if (!ctx || !musicOn || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      // After a pause or a hidden tab, pick up from now rather than catching up.
      if (nextBarAt < now) nextBarAt = now + 0.1;
      if (nextBarAt - now > 0.5) return;
      const bar = barInOrder(barNumber, order);
      playBar(barPlan(bar, mood), nextBarAt - now);
      playing = tuneFor(bar).name;
      if (NEW_TUNES.includes(tuneFor(bar).id)) saveHeardNewTune(tuneFor(bar).id);
      barNumber += 1;
      nextBarAt += BAR_S;
    },
    musicOn: () => musicOn,
    // Where the music stands, kept over a reload (createSound's `music`).
    musicPlace: () => ({ order: [...order], bar: barNumber }),
    // The name of the tune being played (null before the first bar).
    tuneName: () => playing,
    // Jump to the next tune now; returns its name. The bars that are sounding fade out
    // and the new tune's first bar starts a third of a second on. (It used to wait for
    // the coming bar, up to 8 s: the user, 2026-10-04: "다음곡으로 안 넘어가는데?")
    nextTune() {
      barNumber = nextTuneBar(barNumber);
      if (ctx) {
        for (const bar of barBuses) bar.out.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
        barBuses = [];
        nextBarAt = ctx.currentTime + 0.35;
      }
      return tuneFor(barInOrder(barNumber, order)).name;
    },
    setMusic(on) {
      musicOn = on;
      saveMusic(on);
      if (ctx) {
        musicBus.gain.cancelScheduledValues(ctx.currentTime);
        musicBus.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.3);
      }
    },
    // Spoken by the browser's own voice (no sound files): in Korean on a device set to
    // Korean, in English on any other (core/voice.js). Silent when muted or when the
    // browser has no speech.
    // Speech queues: a new line waits for the one being said, and a countdown would
    // drift late. So anything still being said is cut off first.
    say(text) {
      if (muted || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) window.speechSynthesis.cancel();
      // The speaker is named outright: with the language alone the device chooses.
      // (The list of voices fills in a moment after the page opens.)
      const call = callFor(text, navigator.language, window.speechSynthesis.getVoices());
      const words = new SpeechSynthesisUtterance(call.text);
      words.lang = call.lang;
      if (call.voice) words.voice = call.voice;
      words.rate = 1.2;
      // Half of what it was (0.9): the voice stood out over everything else.
      words.volume = 0.45;
      window.speechSynthesis.speak(words);
    },
    // Stop talking at once (the docking was called off).
    hush() {
      window.speechSynthesis?.cancel();
    },
    muted: () => muted,
    // A quiet loop on or off, through the effects switch (off with them); fetched
    // the first time, faded in and out over a second (2026-11-20, McCandless's helmet: the
    // suit's fan and his breath, the user: "소리는 작게 해").
    ambient(url, on, volume = 0.3) {
      if (!ctx) return;
      let loop = loops.get(url);
      if (!loop) {
        if (!on) return;
        loop = { buffer: null, src: null, gain: ctx.createGain(), want: on, loading: true };
        loop.gain.gain.value = 0;
        loop.gain.connect(sfx);
        loops.set(url, loop);
        fetch(url)
          .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
          .then((bytes) => new Promise((done, fail) => ctx.decodeAudioData(bytes, done, fail)))
          .then((buffer) => { loop.buffer = buffer; loop.loading = false; })
          .catch(() => { loop.loading = false; });
      }
      if (loop.buffer && !loop.src) {
        loop.src = ctx.createBufferSource();
        loop.src.buffer = loop.buffer;
        loop.src.loop = true;
        // (The encoder's silence at either end left out of the loop.)
        loop.src.loopStart = 0.06;
        loop.src.loopEnd = loop.buffer.duration - 0.06;
        loop.src.connect(loop.gain);
        loop.src.start(ctx.currentTime, 0.06);
      }
      if (loop.want !== on || loop.level !== volume) {
        loop.want = on;
        loop.level = volume;
        const now = ctx.currentTime;
        loop.gain.gain.cancelScheduledValues(now);
        loop.gain.gain.setValueAtTime(loop.gain.gain.value, now);
        loop.gain.gain.linearRampToValueAtTime(on ? volume : 0, now + 1.2);
      }
    },
    // A short soft hiss: the spacewalker's thruster puffing.
    puff() {
      if (!ctx || muted || !noiseBuffer) return;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 3200;
      band.Q.value = 0.8;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.5);
      src.connect(band).connect(gain).connect(sfx);
      src.start(t, Math.random());
      src.stop(t + 0.55);
    },
    setMuted(value) {
      muted = value;
      saveMuted(muted);
      if (muted) { window.speechSynthesis?.cancel(); stopVoice(); }
      if (ctx) sfx.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.05);
    },
  };
}
