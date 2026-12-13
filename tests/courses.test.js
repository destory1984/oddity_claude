import { test } from 'vitest';
import assert from 'node:assert/strict';
import { COURSES, courseById, courseStart, cupolaPlan, railAt, mmuShipFacing, mmuFlyAt } from '../src/core/courses.js';
import fs from 'node:fs';
import { BODIES } from '../src/core/bodies.js';
import { forward } from '../src/core/orientation.js';
import { GALACTIC_POLE, GALAXIES, NEBULAE, fromEquatorial } from '../src/core/sky.js';
import { right, up } from '../src/core/orientation.js';
import { FIGURES } from '../src/render/moonFigures.js';
import { FIGS, END } from '../src/render/moonFiguresStage.js';
import { PARTS as LUNATIC_PARTS, END as LUNATIC_END } from '../src/render/lunaticStage.js';
import { PARTS as PARALLAX_PARTS, END as PARALLAX_END } from '../src/render/parallaxStage.js';
import { PARTS as MILKY_BAND_PARTS, END as MILKY_BAND_END } from '../src/render/milkyBandStage.js';
import { PARTS as LIFTOFF_PARTS, END as LIFTOFF_END } from '../src/render/liftoffStage.js';
import { PARTS as EXPANSION_PARTS, END as EXPANSION_END } from '../src/render/expansionStage.js';
import { PARTS as OCEAN_PARTS, END as OCEAN_END } from '../src/render/oceanStage.js';
import { PARTS as GOLD_PARTS, END as GOLD_END } from '../src/render/goldStage.js';
import { PARTS as SAME_WAY_PARTS, END as SAME_WAY_END } from '../src/render/sameWayStage.js';
import { PARTS as SPIN_PARTS, END as SPIN_END } from '../src/render/spinGravityStage.js';
import { PARTS as ILLUSION_PARTS, END as ILLUSION_END } from '../src/render/moonIllusionStage.js';
import { PARTS as PLUTO_PARTS, END as PLUTO_END } from '../src/render/plutoStage.js';
import { PARTS as SUIT_PARTS, END as SUIT_END } from '../src/render/spacesuitStage.js';
import { PARTS as CYD_PARTS, END as CYD_END } from '../src/render/cydoniaStage.js';
import { PARTS as O2_PARTS, END as O2_END } from '../src/render/issOxygenStage.js';
import { PARTS as MS_PARTS, END as MS_END } from '../src/render/marsSunsetStage.js';
import { PARTS as SC_PARTS, END as SC_END } from '../src/render/sunColorStage.js';
import { PARTS as MT_PARTS, END as MT_END, KNOTS as MT_KNOTS } from '../src/render/meteorStage.js';
import { PARTS as TW_PARTS, END as TW_END, KNOTS as TW_KNOTS } from '../src/render/twinkleStage.js';
import { PARTS as MP_PARTS, END as MP_END, KNOTS as MP_KNOTS } from '../src/render/moonProbesStage.js';
import { PARTS as MSP_PARTS, END as MSP_END, KNOTS as MSP_KNOTS } from '../src/render/marsProbesStage.js';
import { PARTS as SCL_PARTS, END as SCL_END, KNOTS as SCL_KNOTS } from '../src/render/spaceColorStage.js';
import { PARTS as GC_PARTS, END as GC_END, KNOTS as GC_KNOTS } from '../src/render/galaxyCountStage.js';
import { PARTS as SS_PARTS, END as SS_END, KNOTS as SS_KNOTS } from '../src/render/sunSiblingsStage.js';
import { PARTS as SF_PARTS, END as SF_END, KNOTS as SF_KNOTS } from '../src/render/scopeFuelStage.js';
import { PARTS as BT_PARTS, END as BT_END, KNOTS as BT_KNOTS } from '../src/render/blackholeTimeStage.js';
import { PARTS as HS_PARTS, END as HS_END, KNOTS as HS_KNOTS } from '../src/render/holeSightStage.js';
import { PARTS as DE_PARTS, END as DE_END, KNOTS as DE_KNOTS, SHARES as DE_SHARES } from '../src/render/darkEnergyStage.js';
import { PARTS as DF_PARTS, END as DF_END, KNOTS as DF_KNOTS, MESSAGE as DF_MESSAGE } from '../src/render/darkForestStage.js';
import { PARTS as EC_PARTS, END as EC_END, KNOTS as EC_KNOTS, YEARS as EC_YEARS, METHODS as EC_METHODS } from '../src/render/exoCountStage.js';
import { PARTS as AURORA_PARTS, END as AURORA_END, KNOTS as AURORA_KNOTS, COURSE_END as AURORA_COURSE_END } from '../src/render/auroraColorsStage.js';

const body = (id) => BODIES.find((b) => b.id === id);
const sun = { position: [0, 0, 0] };
const at = (id) => ({ ...body(id), position: [150000000, 3000, 80000000] });
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
const unit = (v) => v.map((n) => n / Math.hypot(...v));
const velocity = ({ orientation, slide }) => {
  const r = right(orientation);
  const u = up(orientation);
  return r.map((n, i) => n * slide.sideSpeed * slide.sideSign + u[i] * slide.riseSpeed * slide.riseSign);
};

test('twenty-eight rounds, the aurora first, then the one the user was flying, each of a known body', () => {
  assert.equal(COURSES.length, 56);
  assert.equal(COURSES[0].id, 'auroraDrift');
  assert.equal(COURSES[1].id, 'earthRound');
  assert.equal(new Set(COURSES.map((c) => c.id)).size, 56);
  for (const c of COURSES) {
    assert.ok(body(c.body), c.id);
    assert.ok(c.name && c.todo, c.id);
    assert.equal(courseById(c.id), c);
  }
});

test('every round starts clear of the ground, going square to the body at the speed of its lap', () => {
  for (const c of COURSES.filter((x) => !x.rail)) {
    const b = at(c.body);
    const start = courseStart(c, b, sun, [0.1, 0.99, 0.05]);
    const out = start.position.map((n, i) => n - b.position[i]);
    const range = Math.hypot(...out);
    assert.ok(range > b.radiusKm * 1.2, c.id);
    const going = velocity(start);
    assert.ok(Math.abs(dot(unit(going), unit(out))) < 0.1, c.id);
    assert.ok(Math.abs(Math.hypot(...going) - (2 * Math.PI * range) / c.lapS) / Math.hypot(...going) < 0.03, c.id);
  }
});

test('the aurora rail runs along the ring on the night side, ahead along it and above the ground', () => {
  const c = courseById('auroraDrift');
  const o = c.rail.oval;
  const b = at('earth');
  const point = (seconds) => railAt(c, b, sun, seconds);
  const out = (p) => unit(p.position.map((n, i) => n - b.position[i]));
  const night = unit([b.position[0] - sun.position[0], 0, b.position[2] - sun.position[2]]);
  for (const s of [0, 60, 120, 180, 239]) {
    const p = point(s);
    const o2 = p.position.map((n, i) => n - b.position[i]);
    // At its height, at its latitude, on the night side.
    assert.ok(Math.abs(Math.hypot(...o2) - (b.radiusKm + o.highKm)) < 1, `${s}`);
    assert.ok(Math.abs(Math.asin(out(p)[1]) * 180 / Math.PI - o.latDeg) < 0.01, `${s}`);
    assert.ok(dot(unit([o2[0], 0, o2[2]]), night) > Math.cos((Math.max(Math.abs(o.fromDeg), Math.abs(o.toDeg)) + 0.1) * Math.PI / 180), `${s}`);
    // Looking ahead the way it goes, not back.
    const going = point(s + 0.5).position.map((n, i) => n - p.position[i]);
    assert.ok(dot(forward(p.orientation), unit(going)) > 0.3, `${s}`);
  }
  // Round again from the start once a lap is done.
  assert.ok(Math.hypot(...point(0).position.map((n, i) => n - point(c.lapS).position[i])) < 1);
});

test('she looks at the body from the start', () => {
  for (const c of COURSES.filter((x) => !x.rail)) {
    const b = at(c.body);
    const start = courseStart(c, b, sun, [0.1, 0.99, 0.05]);
    const toward = unit(b.position.map((n, i) => n - start.position[i]));
    assert.ok(dot(forward(start.orientation), toward) > 0.85, c.id);
  }
});

test('the Milky Way round lies in the galaxy\'s plane', () => {
  const b = at('earth');
  const start = courseStart(courseById('milkyWay'), b, sun);
  const out = unit(start.position.map((n, i) => n - b.position[i]));
  assert.ok(Math.abs(dot(out, GALACTIC_POLE)) < 0.01);
  assert.ok(Math.abs(dot(unit(velocity(start)), GALACTIC_POLE)) < 0.05);
});

test('a thing of the sky stands over the plane of its round by what is asked', () => {
  for (const c of COURSES.filter((x) => x.sky && x.sky !== 'milkyWay')) {
    const b = at(c.body);
    const start = courseStart(c, b, sun);
    const thing = [...GALAXIES, ...NEBULAE].find((x) => x.id === c.sky);
    const way = fromEquatorial(thing.raH, thing.decDeg);
    const out = unit(start.position.map((n, i) => n - b.position[i]));
    assert.ok(Math.abs(dot(way, out) + Math.cos((c.overDeg * Math.PI) / 180)) < 1e-6, c.id);
  }
});

test('the orbital sunrise goes round low, from the night side toward the Sun, looking ahead', () => {
  const c = courseById('orbitSunrise');
  const b = at('earth');
  const toSun = unit(sun.position.map((n, i) => n - b.position[i]));
  const point = (seconds) => railAt(c, b, sun, seconds);
  const out = (p) => p.position.map((n, i) => n - b.position[i]);
  for (const s of [0, 30, 90, 200, 359]) assert.ok(Math.abs(Math.hypot(...out(point(s))) - (b.radiusKm + 400)) < 1, s);
  // From midnight at 0 s it starts on the night side and comes to noon half a lap on.
  assert.ok(dot(unit(out(point(0))), toSun) < -0.99);
  assert.ok(dot(unit(out(point(c.rail.startS))), toSun) < -0.5);
  assert.ok(dot(unit(out(point(c.lapS / 2))), toSun) > 0.99);
  // Looking ahead where it goes, 12 degrees under the level.
  const p = point(c.rail.startS);
  const going = point(c.rail.startS + 0.5).position.map((n, i) => n - p.position[i]);
  const look = forward(p.orientation);
  const level = unit(going);
  assert.ok(Math.abs(Math.asin(-dot(look, unit(out(p)))) * 180 / Math.PI - 12) < 0.5);
  assert.ok(dot(look, level) > 0.97);
});

test('the cupola course goes over both poles 1,000 km up, past the planned place, the Sun in sight never in the window', () => {
  const c = { ...courseById('cupola'), rail: { ...courseById('cupola').rail } };
  const b = at('earth');
  const toSun = unit(sun.position.map((n, i) => n - b.position[i]));
  // A place on the night side, 37.6 degrees north, standing still for the test.
  const place = unit([-toSun[0] * 0.79, 0.61, -toSun[2] * 0.79]);
  c.rail.plan = cupolaPlan(c, b, sun, () => place);
  const out = (s) => unit(railAt(c, b, sun, s).position.map((n, i) => n - b.position[i]));
  let north = -1, south = 1, worst = -1;
  for (let s = 0; s < c.lapS; s += 15) {
    const p = railAt(c, b, sun, s);
    assert.ok(Math.abs(Math.hypot(...p.position.map((n, i) => n - b.position[i])) - (b.radiusKm + 1000)) < 1, s);
    north = Math.max(north, out(s)[1]);
    south = Math.min(south, out(s)[1]);
    // Looking toward the Sun only while the Earth hides it (the dusk and dawn glance).
    const dip = Math.acos(b.radiusKm / (b.radiusKm + 1000));
    if (Math.asin(dot(out(s), toSun)) > -dip) worst = Math.max(worst, dot(forward(p.orientation), toSun));
  }
  assert.ok(north > 0.99 && south < -0.99, 'over both poles');
  assert.ok(worst < 0.5, `the Sun in sight at least 60 degrees from the middle of the view (${worst})`);
  // At leadS it is beside the place, near enough to see it in the middle of the view.
  const by = dot(out(c.rail.leadS), place);
  assert.ok(by > Math.cos((25 * Math.PI) / 180) && by < 0.9999, String(by));
});

test('every picture and sound a course names is there in public/', () => {
  const named = new Set();
  const walk = (v) => {
    if (typeof v === 'string' && /\.(png|webp|jpg|mp3)$/.test(v)) named.add(v);
    else if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x);
  };
  for (const c of COURSES) walk(c.rail ?? {});
  assert.ok(named.size >= 18, String(named.size));
  for (const path of named) assert.ok(fs.existsSync(`public/${path}`), path);
});

test("McCandless's Challenger lies square: her nose across her open bay, both unit long", () => {
  const c = courseById('mmu');
  const earth = { position: [150000000, 0, 0] };
  const hubble = { position: [150000000 + 6900, 300, 200] };
  const { forward: f, up: u } = mmuShipFacing(c, earth, hubble, sun);
  assert.ok(Math.abs(Math.hypot(...f) - 1) < 1e-9 && Math.abs(Math.hypot(...u) - 1) < 1e-9);
  assert.ok(Math.abs(dot(f, u)) < 1e-9, String(dot(f, u)));
});

test('flying himself, McCandless stands where his way from Challenger says and looks back at her', () => {
  const earth = { position: [150000000, 0, 0] };
  const hubble = { position: [150000000 + 6900, 300, 200] };
  const rel = [120, -40, 30];
  const { position, orientation } = mmuFlyAt(earth, hubble, rel);
  assert.deepEqual(position.map((v, i) => Math.round(v - hubble.position[i])), rel);
  const look = forward(orientation);
  const back = unit(rel.map((v) => -v));
  assert.ok(dot(look, back) > 0.9999, String(dot(look, back)));
});

test("Apollo's burns at the far side of the Moon fire with the Earth hidden, and none overlaps another", () => {
  const apollo = courseById('apollo11');
  const earth = { position: [0, 0, 0], radiusKm: 6371 };
  const moon = { position: [384400, 0, 0], radiusKm: 1737 };
  const sun = { position: [0, 0, -1.5e8] };
  const hidden = (t) => {
    const p = railAt(apollo, earth, sun, t, moon, null).position;
    const d = earth.position.map((v, i) => v - p[i]);
    const l = Math.hypot(...d);
    const m = moon.position.map((v, i) => v - p[i]);
    const along = m.reduce((s, v, i) => s + (v * d[i]) / l, 0);
    return along > 0 && Math.hypot(...m.map((v, i) => v - (d[i] / l) * along)) < moon.radiusKm;
  };
  const burns = apollo.rail.burns;
  for (const at of [322, 800]) {
    const b = burns.find((k) => k.from === at);
    assert.ok(b, at);
    for (let t = b.from; t <= b.to; t += 2) assert.ok(hidden(t), `${t}`);
    // Each with its countdown, whose own sound gives way to the burn's.
    assert.equal(apollo.rail.countdowns.find((c) => c.at === at)?.goCue, 'none');
  }
  const sorted = [...burns].sort((a, b) => a.from - b.from);
  for (let i = 1; i < sorted.length; i++) assert.ok(sorted[i].from > sorted[i - 1].to, sorted[i].from);
  // The landing's engine with no buzz (the user: "진동은 별로고").
  assert.ok(!burns.find((b) => b.landing).buzz);
});

test("the Moon's figures: every one drawn on the disc, each shown inside the lap, captions in order", () => {
  const c = courseById('moonFigures');
  assert.ok(c.learn);
  assert.equal(c.lapS, END);
  for (const [name, f] of Object.entries(FIGURES)) {
    for (const s of f.strokes) {
      assert.equal(s.p.length % 2, 0, name);
      for (let i = 0; i < s.p.length; i += 2) assert.ok(Math.hypot(s.p[i], s.p[i + 1]) < 0.99, `${name} ${s.p[i]}, ${s.p[i + 1]}`);
    }
  }
  for (const [name, from, to] of FIGS) {
    assert.ok(FIGURES[name], name);
    assert.ok(from >= 0 && to > from && to <= END, name);
  }
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < END - 4);
});

test('the aurora colours: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('auroraColors');
  assert.ok(c.learn);
  assert.equal(c.lapS, AURORA_COURSE_END);
  assert.equal(AURORA_KNOTS.at(-1)[1], AURORA_END);
  AURORA_KNOTS.slice(1).forEach(([c1, s1], i) => assert.ok(c1 > AURORA_KNOTS[i][0] && s1 > AURORA_KNOTS[i][1]));
  const parts = Object.values(AURORA_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], AURORA_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < AURORA_COURSE_END - 4);
});

test('the full Moon course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('lunatic');
  assert.ok(c.learn);
  const parts = Object.values(LUNATIC_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], LUNATIC_END);
  assert.ok(c.lapS >= LUNATIC_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the star-distance course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('parallax');
  assert.ok(c.learn);
  const parts = Object.values(PARALLAX_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], PARALLAX_END);
  assert.ok(c.lapS >= PARALLAX_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the Milky Way course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('milkyBand');
  assert.ok(c.learn);
  const parts = Object.values(MILKY_BAND_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], MILKY_BAND_END);
  assert.ok(c.lapS >= MILKY_BAND_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the Moon liftoff course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('liftoff');
  assert.ok(c.learn);
  const parts = Object.values(LIFTOFF_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], LIFTOFF_END);
  assert.ok(c.lapS >= LIFTOFF_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the expanding universe course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('expansion');
  assert.ok(c.learn);
  const parts = Object.values(EXPANSION_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], EXPANSION_END);
  assert.ok(c.lapS >= EXPANSION_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the sea water course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('ocean');
  assert.ok(c.learn);
  const parts = Object.values(OCEAN_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], OCEAN_END);
  assert.ok(c.lapS >= OCEAN_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the gold course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('gold');
  assert.ok(c.learn);
  const parts = Object.values(GOLD_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], GOLD_END);
  assert.ok(c.lapS >= GOLD_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the same-way course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('sameWay');
  assert.ok(c.learn);
  const parts = Object.values(SAME_WAY_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], SAME_WAY_END);
  assert.ok(c.lapS >= SAME_WAY_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the spinning-wheel course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('spinGravity');
  assert.ok(c.learn);
  const parts = Object.values(SPIN_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], SPIN_END);
  assert.ok(c.lapS >= SPIN_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the moon-illusion course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('moonIllusion');
  assert.ok(c.learn);
  const parts = Object.values(ILLUSION_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], ILLUSION_END);
  assert.ok(c.lapS >= ILLUSION_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the Pluto course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('pluto');
  assert.ok(c.learn);
  const parts = Object.values(PLUTO_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], PLUTO_END);
  assert.ok(c.lapS >= PLUTO_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the spacesuit course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('spacesuit');
  assert.ok(c.learn);
  const parts = Object.values(SUIT_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], SUIT_END);
  assert.ok(c.lapS >= SUIT_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the Face on Mars course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('cydonia');
  assert.ok(c.learn);
  const parts = Object.values(CYD_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], CYD_END);
  assert.ok(c.lapS >= CYD_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the space station oxygen course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('issOxygen');
  assert.ok(c.learn);
  const parts = Object.values(O2_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], O2_END);
  assert.ok(c.lapS >= O2_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the Mars sunset course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('marsSunset');
  assert.ok(c.learn);
  const parts = Object.values(MS_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], MS_END);
  assert.ok(c.lapS >= MS_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the Sun colour course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('sunColor');
  assert.ok(c.learn);
  const parts = Object.values(SC_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], SC_END);
  assert.ok(c.lapS >= SC_END);
  const at = c.rail.captions.map((x) => x.at);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the shooting-star course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('meteorSize');
  assert.ok(c.learn);
  const parts = Object.values(MT_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], MT_END);
  assert.equal(MT_KNOTS.at(-1)[1], MT_END);
  assert.ok(c.lapS >= MT_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the twinkling-star course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('twinkle');
  assert.ok(c.learn);
  const parts = Object.values(TW_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], TW_END);
  assert.equal(TW_KNOTS.at(-1)[1], TW_END);
  assert.ok(c.lapS >= TW_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the Moon-probe course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('moonProbes');
  assert.ok(c.learn);
  const parts = Object.values(MP_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], MP_END);
  assert.equal(MP_KNOTS.at(-1)[1], MP_END);
  assert.ok(c.lapS >= MP_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the Mars-probe course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('marsProbes');
  assert.ok(c.learn);
  const parts = Object.values(MSP_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], MSP_END);
  assert.equal(MSP_KNOTS.at(-1)[1], MSP_END);
  assert.ok(c.lapS >= MSP_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the space-colour course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('spaceColor');
  assert.ok(c.learn);
  const parts = Object.values(SCL_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], SCL_END);
  assert.equal(SCL_KNOTS.at(-1)[1], SCL_END);
  assert.ok(c.lapS >= SCL_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the galaxy-count course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('galaxyCount');
  assert.ok(c.learn);
  const parts = Object.values(GC_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], GC_END);
  assert.equal(GC_KNOTS.at(-1)[1], GC_END);
  assert.ok(c.lapS >= GC_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the sun-siblings course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('sunSiblings');
  assert.ok(c.learn);
  const parts = Object.values(SS_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], SS_END);
  assert.equal(SS_KNOTS.at(-1)[1], SS_END);
  assert.ok(c.lapS >= SS_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the telescope-fuel course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('scopeFuel');
  assert.ok(c.learn);
  const parts = Object.values(SF_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], SF_END);
  assert.equal(SF_KNOTS.at(-1)[1], SF_END);
  assert.ok(c.lapS >= SF_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the black-hole-time course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('blackholeTime');
  assert.ok(c.learn);
  const parts = Object.values(BT_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], BT_END);
  assert.equal(BT_KNOTS.at(-1)[1], BT_END);
  assert.ok(c.lapS >= BT_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the exoplanet-count course: its parts follow one another inside the lap, captions in order, counts add up', () => {
  const c = courseById('exoCount');
  assert.ok(c.learn);
  const parts = Object.values(EC_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], EC_END);
  assert.equal(EC_KNOTS.at(-1)[1], EC_END);
  assert.ok(c.lapS >= EC_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 22);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
  // The grid's dots and the yearly bars both add up to the 6,477 counted on 2026-12-13.
  assert.equal(EC_METHODS.reduce((s, [, n]) => s + n, 0), 6477);
  assert.equal(EC_YEARS.reduce((s, [, n]) => s + n, 0), 6477);
});

test('the Miller planet course: its parts follow one another inside the lap, captions in order', () => {
  const c = courseById('holeSight');
  assert.ok(c.learn);
  const parts = Object.values(HS_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], HS_END);
  assert.equal(HS_KNOTS.at(-1)[1], HS_END);
  assert.ok(c.lapS >= HS_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 17);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
});

test('the dark-energy course: its parts follow one another inside the lap, captions in order, shares add to 100', () => {
  const c = courseById('darkEnergy');
  assert.ok(c.learn);
  const parts = Object.values(DE_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], DE_END);
  assert.equal(DE_KNOTS.at(-1)[1], DE_END);
  assert.ok(c.lapS >= DE_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
  assert.equal(DE_SHARES.reduce((s, [, n]) => s + n, 0), 100);
});

test('the dark-forest course: its parts follow one another inside the lap, captions in order, the message is 23 x 73 = 1,679 bits', () => {
  const c = courseById('darkForest');
  assert.ok(c.learn);
  const parts = Object.values(DF_PARTS);
  parts.forEach(([a, b], i) => {
    assert.ok(b > a);
    if (i) assert.equal(a, parts[i - 1][1]);
  });
  assert.equal(parts.at(-1)[1], DF_END);
  assert.equal(DF_KNOTS.at(-1)[1], DF_END);
  assert.ok(c.lapS >= DF_KNOTS.at(-1)[0]);
  const at = c.rail.captions.map((x) => x.at);
  assert.equal(at.length, 16);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
  assert.ok(at.at(-1) < c.lapS - 4);
  assert.equal(DF_MESSAGE.length, 73);
  assert.ok(DF_MESSAGE.every((row) => row.length === 23));
  assert.equal(DF_MESSAGE.length * 23, 1679);
});

test('a Korean-only space fact is hidden in the other languages and carries only Korean voices', () => {
  // The user, 2026-12-14: "앞으로 우주 상식은 한국어로만 개발. 나머지 언어는 개발 중단", "코스는 가려".
  const koOnly = COURSES.filter((c) => c.koOnly).map((c) => c.id);
  assert.ok(koOnly.includes('darkEnergy') && koOnly.includes('darkForest'), koOnly.join());
  for (const c of COURSES.filter((c) => c.koOnly)) {
    assert.ok(c.learn, c.id);
    assert.deepEqual(c.rail.voice, ['ko'], c.id);
  }
  const journal = fs.readFileSync(new URL('../src/ui/journal.js', import.meta.url), 'utf8');
  assert.match(journal, /courses\.all\(\)\.filter\(\(c\) => !c\.koOnly \|\| language\(\) === 'ko'\)/);
});
