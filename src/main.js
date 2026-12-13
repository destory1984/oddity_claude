import {
  BODIES, BODY_DATA, TIME_SCALE, placeBodies, bodyById, nearestSurface, nearestLocalBody, surfaceDistance, AU_KM, withTime,
} from './core/bodies.js';
import { C, speedLimit } from './core/flight.js';
import {
  createState, step, stopNow, totalSpeed, carryAlong, boostLift, velocity, TURN_RATE, ROLL_RATE, START_YAW, keepRange, slideCap,
} from './core/game.js';
import {
  rotateLocal, lookAtDirection, multiply, conjugate, forward, rotateVector, orientationFrom, REAR_VIEW, rearTurn, right, swingToward, turnToward,
} from './core/orientation.js';
import { CRAFT, craftAt, craftById, hiddenCraft, craftPicture } from './core/craft.js';
import { CURIOS, curiosAt, hiddenCurios, carryingCurio, curiosNear, curioHead, setCurioDay, CURIO_ABOUT, BRIDGE_KM, groundSpot } from './core/curios.js';
import { skyLabels } from './core/sky.js';
import { createWorld } from './render/world.js';
import { createStarshipStage } from './render/starshipStage.js';
import { createTheiaStage } from './render/theiaStage.js';
import { createMarsStage } from './render/marsStage.js';
import { createOrbitStage } from './render/orbitStage.js';
import { createMoonStage } from './render/moonStage.js';
import { createMoonSidesStage } from './render/moonSidesStage.js';
import { createSunlightStage } from './render/sunlightStage.js';
import { createAuroraColorsStage } from './render/auroraColorsStage.js';
import { createLunaticStage } from './render/lunaticStage.js';
import { createParallaxStage } from './render/parallaxStage.js';
import { createMilkyBandStage } from './render/milkyBandStage.js';
import { createLiftoffStage } from './render/liftoffStage.js';
import { createExpansionStage } from './render/expansionStage.js';
import { createOceanStage } from './render/oceanStage.js';
import { createGoldStage } from './render/goldStage.js';
import { createSameWayStage } from './render/sameWayStage.js';
import { createSpinGravityStage } from './render/spinGravityStage.js';
import { createMoonIllusionStage } from './render/moonIllusionStage.js';
import { createPlutoStage } from './render/plutoStage.js';
import { createSpacesuitStage } from './render/spacesuitStage.js';
import { createCydoniaStage } from './render/cydoniaStage.js';
import { createIssOxygenStage } from './render/issOxygenStage.js';
import { createMarsSunsetStage } from './render/marsSunsetStage.js';
import { createSunColorStage } from './render/sunColorStage.js';
import { createMeteorStage } from './render/meteorStage.js';
import { createTwinkleStage } from './render/twinkleStage.js';
import { createMoonProbesStage } from './render/moonProbesStage.js';
import { createMarsProbesStage } from './render/marsProbesStage.js';
import { createSpaceColorStage } from './render/spaceColorStage.js';
import { createGalaxyCountStage } from './render/galaxyCountStage.js';
import { createSunSiblingsStage } from './render/sunSiblingsStage.js';
import { createScopeFuelStage } from './render/scopeFuelStage.js';
import { createBlackholeTimeStage } from './render/blackholeTimeStage.js';
import { createExoCountStage } from './render/exoCountStage.js';
import { createHoleSightStage } from './render/holeSightStage.js';
import { createDarkEnergyStage } from './render/darkEnergyStage.js';
import { createDarkForestStage } from './render/darkForestStage.js';
import { createMoonFiguresStage } from './render/moonFiguresStage.js';
import { createVanish, cutOut, pictureOf } from './ui/vanish.js';
import { realCloudMap } from './render/realClouds.js';
import { createInput } from './ui/input.js';
import { createHud } from './ui/hud.js';
import { createMinimap } from './ui/minimap.js';
import { createScanner } from './ui/scanner.js';
import { createPhoto } from './ui/photo.js';
import { createToast } from './ui/toast.js';
import { createBackKey } from './ui/backKey.js';
import { createWarp } from './ui/warp.js';
import { addPhoto, removePhoto, photoPlace, photoCaption } from './core/album.js';
import { ratePhoto, dayOf, sendPostcard, arrivedReplies, replyFor, cardPlace } from './core/postcard.js';
import { isLocalHost } from './core/count.js';
import { pickSpot, fromSpot, toSpot, NEAR_EARTH_ONLY } from './core/startSpots.js';
import { encodePlace, decodePlace, SHARE_BASE, KAKAO_JS_KEY, KAKAO_SDK, courseLink, decodeCourse } from './core/sharePlace.js';
import { skyAnchor, clockTime } from './core/clock.js';
import { teleportSpot, visited } from './core/teleport.js';
import { behindBody, skyBehind, lostInGlare, nearestBodies, nearbyMoons } from './core/markers.js';
import { FACTS } from './core/facts.js';
import { eventMessage, limitText, dateText, withParticle, objectParticle, distanceText, markedName } from './ui/messages.js';
import { MISSIONS, completedMissions } from './core/missions.js';
import {
  updateProgress, recordPhotos, recordStories, recordCraft, recordCurios, recordNote, recordQuiz, createProgress, summarize, score, isComplete,
} from './core/progress.js';
import { STORIES, storySitesAt, completedStories, siteHidden, siteFar } from './core/stories.js';
import {
  loadProgress, saveProgress, loadGuideDone, saveGuideDone, loadAlbum, saveAlbum,
  loadDaily, saveDaily, loadTold, saveTold, loadScreen, saveScreen, saveResume, takeResume, loadStunts, saveStunts, loadViews, saveViews, loadFeel, saveFeel, loadExo, saveExo, loadEclipses, saveEclipses, loadPractice, savePractice,
} from './ui/storage.js';
import { todayData, startAbove } from './core/ephemeris.js';
import { createGuide, updateGuide, skipGuide, guideGoal } from './core/guide.js';
import { createGuideView } from './ui/guide.js';
import { createPractice, updatePractice, practiceGoal, slideSide, tagSpot, aimedAt, jumped, previousLesson, nextLesson, RING_KM, JUMP_TO_KM, ROLL_START, TOP_SPEED } from './core/practice.js';
import { createPracticeView } from './ui/practice.js';
import { createJournal } from './ui/journal.js';
import { createPhotoView } from './ui/photoView.js';
import { addBackKeys, addViewBackKey } from './ui/backKeys.js';
import { offerApp } from './ui/openInApp.js';
import { photoSlides } from './core/photoSlides.js';
import { createStoryCard } from './ui/storyCard.js';
import { createNoteCard } from './ui/noteCard.js';
import { CHANGES } from './core/changes.js';
import { createSay } from './ui/say.js';
import { createMapSky } from './ui/mapSky.js';
import { skyNews, newsLine } from './core/forecast.js';
import { skyEventNews } from './core/skyEvents.js';
import { createSettings } from './ui/settings.js';
import { createLookBack } from './ui/lookBack.js';
import { createPair } from './ui/pair.js';
import { feelFovDeg, easeFovDeg, streakAmount, BASE_FOV_DEG } from './core/speedFeel.js';
import { famousFor } from './core/famous.js';
import { bindTextSize } from './ui/textSize.js';
import { shadowSpot } from './core/shadows.js';
import { errandList, errandTally, errandsDone, whereOf, requestTarget, requestMet, recordDay, recordPlace, streak } from './core/daily.js';
import { palFor } from './core/pal.js';
import { seeFor, SEE_S, REST_ACTIONS, SPRITE_FPS, FRAMES } from './core/sprite.js';
import {
  LANDED, IDLE, AGAIN, IDLE_AFTER_S, IDLE_GAP_S, restLine, REST_SAY_GAP_S, freshLine, milestoneLine, CURIO_HINTS,
  NEAR, NEAR_RADII, DEEP, DEEP_FROM_KM, REAR, PHOTO, JUMP, DOCK, SIGHTS, SIGHT_TELLS, fastLine,
} from './core/lines.js';
import {
  TOURS, tourById, stopName, stopTarget, currentStop, startTour, quitTour, stopReached, stopHint, advanceTour, allToursDone, stampFile, CRANE_FILE,
} from './core/tours.js';
import {
  NOTES, MEMOS, GREETINGS, dueNote, noteById, LAST_SLOT, lastSlotOpen, photoSlots,
} from './core/story.js';
import { createCalm } from './ui/calm.js';
import { createSound } from './ui/sound.js';
import { cueForEvent, engineSound } from './core/audio.js';
import { moodFor } from './core/music.js';
import {
  dockable, DOCK_RANGE_KM, dockedState, wantsToLeave, rideSpeed, startDocking, dockingOffset, countsBetween, isDocked, latchJolt,
  releaseDrift, dockingFacing, DOCK_SECONDS,
} from './core/dock.js';
import { inspectLight } from './core/lamp.js';
import { READINGS, bodyFacts } from './core/readings.js';
import { PHOTO_MORE } from './core/photoMore.js';
import { readingQuizFor, readingKey } from './core/readingQuiz.js';
import { STUNTS, startStunt, stepStunt, stuntStatus, recordStunt, recordText, valueText, stuntById } from './core/stunts.js';
import { STORY_DETAILS } from './core/storyDetails.js';
import { STORY_MORE } from './core/storyMore.js';
import { replayFor, replayFrame, replaySounds, replayOn, replayBeside, replayAt } from './core/replay.js';
import { EXO_STAR, EXO_PLANETS, EXO_IDS, exoBodiesAt, inExo, exoArrival, recordExo, exoNote } from './core/exo.js';
import { createInspectInfo } from './ui/inspectInfo.js';
import { standSpot, startVisit, hasArrived, visitStep, landingCounts, carriedRound } from './core/visit.js';
import { HOME, homeSpot, auroraSpot, AURORA_VIEWS, meteorSpot, poleSpot, POLES, startHome, homeStep, homeArrived } from './core/home.js';
import { VISTAS, VISTA_HELD, vistaSpot, warpSpot } from './core/vista.js';
import { VIEW_CARDS, AURORA_ROUND, AURORA_STAMP, VIEWS_STAMP, cardFile, arriveAt, roundDone } from './core/viewCards.js';
import { spinOf, spinAngle, SPIN_DAY_S, EARTH_START_SPIN, surfaceDirection } from './core/surface.js';
import { lockRefusal, lockWaiting, lockLetGo, lockKeyState } from './core/orbitLock.js';
import { COURSES, courseById, courseStart, cupolaPlan, railAt, mmuFigure, mmuShipFacing, mmuFlyAt, starshipTrack } from './core/courses.js';
import { nextVisit, hear, speakerAt, talkNote, foundHidden, recordFound, hiddenSitesAt, foundNote, HIDDEN, FINAL_NOTE, noteDue, readNote, heardNobody, completeRadio } from './core/radioFriend.js';
import {
  eclipseNow, eclipseNews, eclipseTitle, eclipseDayText, eclipseSpot, canWatch, showFrame, stagedMoon, stagedNote,
} from './core/eclipses.js';
import { t, language } from './core/i18n.js';

// All the code is in (render/world.js marks the steps after this one).
performance.mark('oddity:code');
const $ = (id) => document.getElementById(id);
const MAX_FRAME_GAP_S = 0.5;
// After a jump to a body the view is turned this far (radians) off it.
const VISTA_YAW = 0.3;
const CURIO_TILT = 0.12;
// Turned to face a target (바라보기, 목표 고정, the big map), the view is tipped down by
// this much, 15 degrees, so the target stands over her head: square on, it sat in the
// very middle of the view, behind her ("소라의 머리가 그걸 막게 되어서 움직이기 불편해").
const AIM_OVER = 0.26;
const faceToward = (toward) => rotateLocal(lookAtDirection(toward), 0, AIM_OVER);
// The line of the view, in its own axes, that a faced target lies on (over her head).
// Locked on a turning body she is carried round with its ground from within this many
// radii of its centre (the height of a geostationary satellite is 6.6 of Earth's).
const LOCK_CARRY_RADII = 12;
// Flying near a turning world she turns with its ground: in full within this many radii
// of its centre (Earth: 3,200 km up), not at all from beyond NEAR_CARRY_FROM (6,400 km up).
const NEAR_CARRY_FULL = 1.5;
const NEAR_CARRY_FROM = 2;
// Locked on a craft she rides along with it from within this far of it.
const LOCK_RIDE_KM = 10000;
const AIM_LINE = rotateVector(conjugate(faceToward([0, 0, 1])), [0, 0, 1]);
const HUD_EVERY_N_FRAMES = 6;
// The sprite character shields her eyes within this far of the Sun's surface, and fans
// herself out to this many AU (distances between bodies are a hundredth of the real
// ones, so Mercury's orbit is 570,000 km from the surface).
const BRIGHT_KM = 200000;
const HOT_AU = 0.5;
// Looking round a target ("확대 관찰"): the view never comes closer to a surface than this.
const INSPECT_CLEAR_KM = 3;
// A note from grandmother comes out this many seconds of play after it falls due (the
// landing is seen first), and the next one no sooner than NOTE_GAP_S after it is put away.
const NOTE_AFTER_S = 2;
const NOTE_GAP_S = 20;

// How far off and how wide the view is when looking round a target: a body fills about
// two thirds of the view's height (Saturn stands back for its rings); a craft is drawn
// 30 km wide and a lander 6 km; a crater or a sea is seen from 500 km.
function inspectView(target) {
  // (Those on the ground are drawn smaller: the slab on the Moon, the rabbit, the farm...,
  // core/curios.js.)
  if (target.kind === 'curio' && target.up) return { distanceKm: 35, fovDeg: 30 };
  // (The bridge in the sky: from in front, as wide as it is, core/curios.js.)
  if (target.kind === 'curio' && target.sky) return { distanceKm: BRIDGE_KM * 0.9, fovDeg: 50 };
  if (target.kind === 'craft' || target.kind === 'curio') return { distanceKm: 110, fovDeg: 30 };
  // (The drawn cards of a small place: the islets, the observatory on its mountain.)
  if (target.id === 'dokdo' || target.id === 'bohyunsan') return { distanceKm: 30, fovDeg: 40 };
  // (A landmark with something standing on it, MESSENGER's wreck, is looked at from close.)
  if (target.kind === 'site') return target.landmark && !world?.hasSiteModel(target.id) ? { distanceKm: 500, fovDeg: 50 } : { distanceKm: 28, fovDeg: 28 };
  return { distanceKm: target.radiusKm * (target.id === 'saturn' ? 7 : 4), fovDeg: 44 };
}

// The close view while a day is played again (core/replay.js): the model is drawn 6 km
// wide and starts 14 km up; from 48 km at 34 degrees the view is 29 km high.
const REPLAY_VIEW = { distanceKm: 48, fovDeg: 34 };
// The slab on the Moon's scene from farther than its close look, so its people fit.
const CURIO_GROUND_VIEW_KM = 60;

// For tuning a planet's look: set to e.g. { id: 'jupiter', fromCentreKm: 400000 } to
// start beside it. null starts above Earth, where the first-visit guide begins.
// On the dev server alone it is the world being worked on: Mercury from 2026-10-12 (the
// user, while its four new places were being tried: "개발 중에는 당분간 수성에서 시작"),
// Venus from the 13th ("이제 시작점을 금성으로 가자"), Jupiter from that night ("이제
// 목성으로"), Saturn from the 15th ("시작점을 토성으로"; 600,000 km, its rings reach
// 136,775 km), Jupiter again from the 16th, as the slab and its ship were tried
// ("시작점을 목성으로"), and the Moon later that day, for its slab in Tycho ("시작점을 달로");
// the game as built for players starts where it always did. Take the first half out
// when they say so.
// From the 18th it is Earth, as its observatories were added ("시작점을 지구로").
const START_NEAR = import.meta.env.DEV ? { id: 'earth', fromCentreKm: 20000 } : null;

// Two layouts: 'tour' is the hand-made one (planets spread round the Sun); 'today' puts
// the planets where they really are on the day the game is opened.
// A place a friend sent (core/sharePlace.js): ?p= where they stood and the sky they saw it
// under. This sitting opens there under that sky (their layout, the moment they opened
// the game, their game clock); the player's own layout setting is left as it is.
const shared = decodePlace(new URLSearchParams(location.search).get('p'), BODIES.map((b) => b.id));
// A tour course a friend sent (?c=, core/sharePlace.js): flown as soon as the game is free.
const sharedCourse = decodeCourse(new URLSearchParams(location.search).get('c'), COURSES.map((c) => c.id));
// One layout for everyone, the travel layout: with the shared clock every player then sees
// the worlds in the same places (the user, 2026-10-19: "행성배치는 없애자.. 그래야 모든 사람이
// 동일한 별 위치를 보게 되니"; of the two, "여행 배치"). Today's sky was a choice in the
// settings till then; a link sent from it opens in this one.
const layout = 'tour';
// The game clock is everyone's (core/clock.js): the real time since the anchor, fifty times
// as fast. A shared place runs on from the moment it was sent: its anchor, and the gap
// between its clock and this one kept for the sitting.
const anchorMs = shared?.sky?.layout === 'tour' ? shared.sky.openedAt : skyAnchor(layout, Date.now());
const clockOffset = shared?.sky?.layout === 'tour' ? shared.sky.simTime - clockTime(anchorMs, Date.now()) : 0;
const clockNow = () => clockTime(anchorMs, Date.now()) + clockOffset;
// (A test may set the day: sessionStorage 'oddity.day', as 2027-08-02.)
const openedAt = (() => {
  try {
    const day = sessionStorage.getItem('oddity.day');
    if (day) return new Date(`${day}T12:00:00`);
  } catch {
    // No session storage: today.
  }
  return new Date();
})();
// (The Magpie Bridge is up on Chilseok of that day: core/curios.js.)
setCurioDay(openedAt);
const bodyData = layout === 'today' ? todayData(new Date(anchorMs)) : BODY_DATA;
const bodiesAt = (timeS) => placeBodies(bodyData, timeS);
// Everything that is flown among and drawn: the Solar System, and far off TRAPPIST-1
// with its seven planets (core/exo.js), which have no slot in the journal (it lists
// the ones she has been to at the foot of its bodies, uncounted).
const allAt = (timeS) => withTime([...bodiesAt(timeS), ...exoBodiesAt(timeS)], timeS);
let bodies = allAt(clockNow());
// The trip there: whether she has been, and which planets she has seen from close by.
let exo = loadExo();

function startNear({ id, fromCentreKm }) {
  const body = bodyById(id, bodies);
  const sun = bodyById('sun', bodies);
  // On the sunlit side and a little above the planet's orbit, looking at it, far enough
  // that the whole disc fits in the view. (Planets move about 70 to 180 km/s on the game
  // clock, so it stays put for a long look.)
  const toSun = sun.position.map((n, i) => n - body.position[i]);
  const length = Math.hypot(...toSun);
  const out = [0.9 * toSun[0] / length, 0.9 * toSun[1] / length + 0.35, 0.9 * toSun[2] / length];
  const norm = Math.hypot(...out);
  const position = body.position.map((n, i) => n + (out[i] / norm) * fromCentreKm);
  return createState(position, lookAtDirection(body.position.map((n, i) => n - position[i])));
}

// Above Earth, facing it; a wide screen turns a little toward the Sun so Earth sits on
// the left and the Sun's edge on the right (a tall phone screen has no room for both).
function startAboveEarth() {
  const { position, forward: toEarth } = startAbove(bodies);
  const facing = lookAtDirection(toEarth);
  return createState(position, innerWidth / innerHeight < 1 ? facing : rotateLocal(facing, START_YAW, 0));
}

// The first of the places the game may open at (core/startSpots.js 'dawn'): dawn over
// Earth's night side (the user sent a picture of the place on 2026-10-04: "당분간 시작 위치를 여기로 변경"): 6,794 km up, the dark
// Earth with its city lights filling the left of the view and the Sun coming up over
// its edge at the upper right. The angles are read off that picture: from the middle
// of the view the Sun stands 16.5 degrees to the right and 18.8 up, Earth's centre 23
// to the left and 4.6 up.
const DAWN_HEIGHT_KM = 6794;
function startAtDawn() {
  const earth = bodyById('earth', bodies);
  const sun = bodyById('sun', bodies);
  const toSun = sun.position.map((n, i) => n - earth.position[i]);
  const far = Math.hypot(...toSun);
  const deg = Math.PI / 180;
  const way = (turn, lift) => [Math.cos(lift) * Math.sin(turn), Math.sin(lift), Math.cos(lift) * Math.cos(turn)];
  // The view's own heading and tilt, from where the Sun must stand in it.
  const turn = Math.atan2(toSun[0], toSun[2]) - 16.5 * deg;
  const lift = Math.asin(toSun[1] / far) - 18.8 * deg;
  const toEarth = way(turn - 23 * deg, lift + 4.6 * deg);
  const position = earth.position.map((n, i) => n - toEarth[i] * (earth.radiusKm + DAWN_HEIGHT_KM));
  return createState(position, lookAtDirection(way(turn, lift)));
}

// One of the places written down in core/startSpots.js, by chance (?start=2 in the
// address opens at the second, for looking at one).
function startAtSpot(spot) {
  if (spot.id === 'dawn') return startAtDawn();
  const { position, orientation } = fromSpot(spot, bodyById(spot.body, bodies), bodyById('sun', bodies));
  return createState(position, orientation);
}
const startSpot = pickSpot(Math.random(), new URLSearchParams(location.search).get('start'), NEAR_EARTH_ONLY || !loadGuideDone());

// After a change of language the game carries on where she was (ui/storage.js).
const resume = takeResume();
// (Carried on after a change of language: the worlds as she left them; the clock catches
// up on the first frame and carries her along.)
if (resume?.simTime !== undefined) bodies = allAt(resume.simTime);
let state = resume ? createState(resume.position, resume.orientation) : shared ? startAtSpot(shared.spot) : START_NEAR ? startNear(START_NEAR) : startAtSpot(startSpot);
let paused = false;
// Flight practice (core/practice.js): while it runs, `state` is her flight in the empty
// place and this holds the lesson and the flight she left ({ run, back, first }).
let practice = null;
// Which way a turn of two fingers rolls her, so that the picture goes round with them.
const TWIST_ROLL = 1;
// The flight practice says "not that way": the line turns red and shakes for a moment
// and says what to do instead, with a low tick (once for one drag, not at every move of it).
const WRONG_MS = 2200;
function practiceWrong() {
  const now = performance.now();
  if (now - (practice.wrongAt ?? -Infinity) > 500) sound.cue('brake');
  practice.wrongAt = now;
  practice.wrongText = null;
}
// The target she is coming round to face (facePicked), or null.
let faceTurn = null;
// What the name plate was last written for: "<its id> <the chosen id>".
let platedFor = null;
// The craft or the place she was with a frame ago (an id), or null.
let wasWith = null;
let selectedId = shared && !resume ? shared.spot.body : START_NEAR ? START_NEAR.id : resume?.selectedId && BODIES.some((b) => b.id === resume.selectedId) ? resume.selectedId : resume ? 'earth' : startSpot.target ?? 'earth';
let dragTurn = [0, 0];
// Target lock: the chosen target is held in the middle of the view; the slide buttons
// then take her round it, and forward and back bring her nearer and farther. Dragging
// the view or turning with the arrow keys lets go.
let locked = false;
// Where in her view the locked target is held: a direction in her own frame. It is the
// framing she had when she locked on, if the target was in sight, and whatever she sets
// by dragging the view after that; the lock keeps it there as she goes round the target
// (the user, 2026-10-06: locking threw the view down to put Earth over the heroine's
// head, they dragged it back to where they liked it, and the first slide threw it down
// again). Out of sight when she locks on, the target is brought to AIM_LINE.
let lockAim = null;
// The target lockAim was set for. Another target chosen while locked (a tour): the lock
// goes over to it and frames it anew; a look or a jump lets go of the lock since
// 2026-10-16 (facePicked, teleport). (The user, 2026-10-07:
// "목표물에 고정시켜놓고, 다른 행성을 보려고 하면, 안 먹히고 엉뚱한 방향을 보게 되네":
// the new one was swung to where the old one had been held in her view).
let lockFor = null;
// The tour course under way (core/courses.js): she slides round on the lock by herself.
let course = null;
// While the cupola course is flown the world keeps its own clock, at true pace times
// CUPOLA_PACE: the ground goes by twice as fast as at that height (the user, 2026-11-19:
// "지구 이동 속도를 2배로"), the round taking half its time (core/courses.js).
let cupolaClock = false;
const CUPOLA_PACE = 2;
// How fast that clock goes for the course under way (rail.pace; the cupola's 2).
let clockPace = CUPOLA_PACE;
// How long it has gone on, for one on a rail (the aurora's).
let courseTime = 0;
// The spacewalker's head turned by a drag, eased back after (radians).
const headTurn = { yaw: 0, pitch: 0, at: 0 };
// The target's direction in her own frame as she stands and looks now.
function aimNow() {
  const toward = here(selectedId).position.map((n, i) => n - state.position[i]);
  const length = Math.hypot(...toward) || 1;
  return rotateVector(conjugate(state.orientation), toward.map((n) => n / length));
}
// Locked on with the target farther than this from straight ahead (radians), the view
// swings to bring it in: the upright screen shows 30 degrees above and below the middle.
const LOCK_KEEP_VIEW = 0.5;
// Turned to face a target without locking on (바라보기, the journal's 목적지로): the id of
// it while the view has not been turned since. Forward then goes straight at it, though
// the view is tipped to keep it over her head (along the view she flew 15 degrees under it).
let aimedId = null;
// How fast the view swings onto the target: most of the way in a third of a second.
const LOCK_RATE = 6;
// The fastest the lock swings the view, radians a second: passing close by the target the
// way to it turned half round in a moment and the view whirled.
const LOCK_SWING_MAX = 1;
let progress = loadProgress(BODIES, MISSIONS, STORIES, CRAFT, NOTES, TOURS);
// The radio friend's call sign was got in an earlier sitting: grandmother's note comes
// at once, not after its ten minutes (core/radioFriend.js noteDue).
let radioSignAtStart = progress.radio.callSign;
// Whether the newcomer's "someone is on the air" notice was shown this visit.
let radioHinted = false;
// Small copies of saved photos, shown in the journal (core/album.js).
let album = loadAlbum(MISSIONS);
// Simulated seconds since the start; bodies orbit on this clock (TIME_SCALE x real time).
// The five steps to the Moon and a picture of Earth from it (core/guide.js). They were
// put before every newcomer until 2026-10-10; now they are the second part of the flight
// practice (the user: "이것도 비행연습에 넣어", "비행연습 2단계..라고 붙여서") and begin
// when its first part is done (endPractice). Under way when the game was last shut, they
// go on.
let guide = createGuide(progress, !loadPractice().moon || Boolean(START_NEAR));
// A newcomer: nobody has been welcomed on this device yet (they are offered the flight
// practice once; the guide's old mark in the storage is the mark of having been).
let newcomer = !(loadGuideDone() || Boolean(START_NEAR) || progress.landed.includes('moon'));
let simTime = resume?.simTime ?? clockNow();
// How far the clock went this frame (s of game time): a catch-up after a pause is large.
let stepS = 0;
// The note on entering the asteroid belt shows once per visit to the game.
// Lights and plumes already told about (core/glows.js), with 'belt', 'meteor' and
// 'start' (how to look round). Kept on the device for the day: each is told once a day,
// not at every opening (the user, 2026-10-04: "처음 지구 근처에서 시작할 때에 메시지가 되게
// 반복적으로 많이 뜨네", then "하루에 한 번").
const toldDay = dayOf(new Date());
const glowsTold = new Set(loadTold(toldDay));
const markTold = (id) => {
  glowsTold.add(id);
  saveTold([...glowsTold], toldDay);
};
let beltSeen = glowsTold.has('belt');
// So does the note on the first shooting star over Earth.
let meteorSeen = glowsTold.has('meteor');
// How far the close view of a craft is turned from straight on: to the side and up, in radians.
const CRAFT_VIEW_TURN = [(35 * Math.PI) / 180, (18 * Math.PI) / 180];
// Sights are told this far apart, a flash too (they came 9 s apart beside Earth), and
// none in the first seconds of a sitting.
const SIGHT_GAP_S = 30;
const SIGHT_START_S = 20;
let glowTellWait = SIGHT_START_S;
// What she does at a sight just told of (core/sprite.js seeFor), and until when.
let seeKind = null;
let seeUntil = 0;
// When a shutter last sounded in the close view (she takes a picture too: core/sprite.js 'see-snap').
let snapAt = -Infinity;
const SNAP_S = 1.6;
let feelingTold = null;
// The craft the traveler is docked with, and the glide toward it (core/dock.js startDocking).
let docked = null;
// While docked, the speed shown is the craft's own (the traveler rides with it).
let rideKmS = 0;
// The craft's velocity this frame: what the traveler keeps on letting go.
let rideDrift = [0, 0, 0];
// Own speed when flying free, the craft's when docked: for the readout, the pose and the sound.
// Going down to stand beside a place on a surface (core/visit.js startVisit), and how
// fast the glide is carrying her.
let visit = null;
let visitKmS = 0;
// On the way to the place over Korea, or held there (core/home.js).
let home = null;
const shownSpeed = () => (docked ? rideKmS : visit ? visitKmS : totalSpeed(state));
// Where a body is right now (BODIES is only the starting layout).
// Spacecraft and telescopes: found and selected like bodies, but they are not in the
// journal and only slow the traveler nearby (core/craft.js).
let craft = craftAt(0, bodies);
// A place that opens docked (core/startSpots.js `dock`): held at the craft from the first
// frame, with no glide and no count; she is free to look round and leaves as from any dock.
if (!resume && !START_NEAR && startSpot.dock) {
  const at = craft.find((c) => c.id === startSpot.dock);
  const offset = state.position.map((n, i) => n - at.position[i]);
  docked = { id: at.id, from: offset, to: offset, elapsed: DOCK_SECONDS, facing: state.orientation };
}
// Story places on a surface: named and selected like craft, turning with their body.
let sites = storySitesAt(0, bodies);
// The week of a real eclipse (core/eclipses.js): which one, the place on Earth it is
// seen from (a place for the labels and the jump only, not a story place), the record
// of those watched, and the show while it is watched: { startedAt, id } and this frame of it.
const eclipse = eclipseNow(openedAt);
let eclipsesSeen = loadEclipses();
const eclipseSpotAt = (timeS, at) => eclipseSpot(eclipse, bodyById('earth', at), bodyById('sun', at), spinAngle(SPIN_DAY_S.earth, timeS, EARTH_START_SPIN));
const eventPlace = eclipse
  ? { id: 'eclipseSpot', name: t`${eclipseTitle(eclipse)} 자리`, nameEn: '', kind: 'site', parent: 'earth', radiusKm: 0, landmark: true, ...eclipseSpotAt(0, bodies) }
  : null;
let show = null;
let showNow = null;
// The spot a scene with no story place of its own is played at (core/replay.js: Cassini's
// plunge, where she rests on Saturn): a place for the close view only, with `up` its
// direction from the body's middle and `level` the way the view looks along the ground.
let scenePlace = null;
const here = (id) => bodyById(id, bodies) ?? craft.find((c) => c.id === id) ?? curiosAt(bodies, state.position).find((c) => c.id === id) ?? sites.find((s) => s.id === id) ?? (scenePlace?.id === id ? scenePlace : null) ?? (eventPlace?.id === id ? eventPlace : null);
// The body whose own scene may be played now: the one she rests on if it has one (Saturn,
// Jupiter, the comet), else one she is close beside (the comet: core/replay.js besideRadii).
// By a curio with a scene of its own, it chosen (or the ship, for the slab by Jupiter):
// that scene (core/craftScenes.js monolith, moonSlab).
const curioScene = () => {
  // (Standing beside a curio on the ground is a visit to it: its scene plays there too.)
  if ((visit && visit.id !== curioHead(selectedId)) || docked || !selectedId) return null;
  const head = curioHead(selectedId);
  return replayFor(head) && curiosNear(bodies, state.position).includes(head) ? head : null;
};
const sceneBody = () => (state.restingOn && replayOn(state.restingOn) ? state.restingOn : replayBeside(state.position, bodies));
const named = (id) => bodyById(id) ?? craftById(id) ?? curiosAt(bodies, state.position).find((c) => c.id === id) ?? sites.find((s) => s.id === id) ?? (scenePlace?.id === id ? scenePlace : null) ?? (eventPlace?.id === id ? eventPlace : null);

const toast = createToast($('toast'));
const say = createSay($('heroSay'));
const warp = createWarp($('warp'));
const sound = createSound({ music: resume?.music });
const canvas = $('space');

// Call after every change to the log: saves it and shows the score. Returns true
// when this change filled in the last record, so the caller can celebrate after
// showing what was just achieved.
function progressChanged(before) {
  saveProgress(progress);
  const now = summarize(progress, BODIES, MISSIONS, STORIES);
  const { done, total } = score(now);
  // The button shows a notebook icon and the count; its name says the rest.
  $('journalButton').textContent = `${done}/${total}`;
  $('journalButton').setAttribute('aria-label', t`수첩 ${done}/${total}`);
  $('journalButton').title = t('탐험 수첩 (J)');
  // Eighty, a hundred and twenty, a hundred and sixty slots: Sora counts aloud.
  const counted = before ? milestoneLine(score(summarize(before, BODIES, MISSIONS, STORIES)).done, done) : null;
  if (counted) say.show(counted);
  // The last slot is not listed in the journal until every other slot is filled
  // (ui/journal.js): the moment it comes into the lists, a notice says so.
  if (before && !lastSlotOpen(before, score(summarize(before, BODIES, MISSIONS, STORIES)).done, total) && lastSlotOpen(progress, done, total) && done < total) {
    toast.show(t('수첩에 마지막 칸이 나타났습니다. 임무 갈래의 맨 끝을 보세요.'));
  }
  return Boolean(before) && !isComplete(summarize(before, BODIES, MISSIONS, STORIES)) && isComplete(now);
}

// How many journal slots are filled, out of how many.
const tally = () => score(summarize(progress, BODIES, MISSIONS, STORIES));
// Whether the last slot (the Pale Blue Dot) may be filled yet (core/story.js).
function lastOpen() {
  const { done, total } = tally();
  return lastSlotOpen(progress, done, total);
}

// Today's request (core/daily.js): fixed when the game is opened, from the date and
// from where she has been. `daily` keeps the days one was done.
const today = dayOf(openedAt);
let daily = loadDaily();
// Every place once (core/daily.js errandList): the list as the game is opened, those
// done since staying in it marked done.
const errands = errandList(today, daily);
const request = errands[0] ?? null;
// Stunt flights (core/stunts.js): the best of each, the one under way, and whether a
// jump happened since the last frame (a jump starts a stunt over).
let stuntRecords = loadStunts();
// The picture postcards got and the auroras stood in (core/viewCards.js).
let views = loadViews();
let stunt = null;
let stuntJumped = false;
// A ring plane crossed last frame ({ body, t }), for the stunt through the gap.
let ringHit = null;
// A jump happened this frame: the straight line of the jump is not a flight through rings.
let ringSkip = false;
const requestDone = () => daily.days.includes(today);
// The errands after today's, taken up from the journal once today's is done (the user,
// 2026-10-19: "미션을 완성했을 때에 다음 미션, 이전 미션"). `errand` is the one shown (0,
// today's); one is done once its place is in daily.places (each place asked for once).
let errand = 0;
const errandAt = (n) => errands[n] ?? null;
const errandDone = (n) => Boolean(errandAt(n)) && (daily.places ?? []).includes(errandAt(n).id);

// Until when (performance.now()) the sprite character cheers a completed journal.
let cheerUntil = 0;
// Until when she reads the note she has just put away, and sits beside a probe left alone.
let readUntil = 0;
let sitUntil = 0;
const READ_MS = 2000;
const SIT_MS = 4000;

// The stamp that comes down in the middle of the view when a tour is gone round.
// Notices of the moment are dropped when they could not come up in time (ui/toast.js):
// a count that is running, and things seen in passing.
const MOMENT_S = 3;
const SIGHT_S = 8;

function stampDown(file) {
  const fx = $('stampFx');
  fx.src = `${import.meta.env.BASE_URL}assets/${file}`;
  fx.classList.remove('on');
  // Reading the box restarts the animation when two stamps follow each other.
  fx.getBoundingClientRect();
  fx.classList.add('on');
}
// The Sun's visibility last frame, for the sprite character shivering in a shadow.
let sunShown = 1;

function celebrate() {
  cheerUntil = performance.now() + 6000;
  sound.cue('complete');
  toast.show(t`태양계 탐험을 모두 마쳤습니다. 수첩이 가득 찼습니다!${album.length >= 2 ? t('\n수첩의 사진첩에서 "지나온 길 돌아보기"를 눌러 보세요.') : ''}`);
}

function setPaused(value) {
  paused = value;
  input?.clear();
  $('pauseButton').textContent = paused ? t('비행 계속') : t('일시 정지');
  $('pauseButton').title = paused ? t('비행 계속') : t('일시 정지 (Esc)');
  $('pauseButton').classList.toggle('paused', paused);
}

// Looking behind (R, the bent arrow): only the view turns half round. She flies on the
// way she was going, and is not drawn, being behind the view.
let rear = false;
// "그날로" (core/replay.js): the place whose day is being played again in the close
// view, since when (ms), and the line last shown. null when none is.
let replay = null;
// The feel of speed (core/speedFeel.js): on unless turned off in the settings; the
// view's height now, in degrees.
let feel = loadFeel();
let feelFov = BASE_FOV_DEG;
function setRear(value) {
  rear = value;
  document.body.classList.toggle('rear', rear);
  $('rearButton').setAttribute('aria-pressed', String(rear));
  $('rearButton').title = rear ? t('앞 보기 (R)') : t('뒤 보기 (R)');
  $('reticle').querySelector('span').textContent = rear ? t('뒤 보기') : t('비행 방향');
}

function brake() {
  input.clear();
  if (totalSpeed(state) > 0) sound.cue('brake');
  state = stopNow(state);
  if (!practice) toast.show(t('정지했습니다. 주변을 둘러보세요.'));
}

let input;
let photo;
let pair;
let world;

async function init() {
  try {
    performance.mark('oddity:init');
    world = await createWorld(canvas, bodies, $('heroSheet'));
  } catch (e) {
    console.error(e);
    $('loadError').textContent = t`${e.message} 최신 Chrome이나 Edge에서 하드웨어 가속을 켜고 다시 열어 주세요.`;
    return;
  }
  // Yesterday's real clouds (render/realClouds.js), made after the start so the game waits
  // for nothing; the game's own map stays where they cannot be had.
  setTimeout(() => {
    const assets = `${import.meta.env.BASE_URL}assets/`;
    realCloudMap({ groundUrl: `${assets}earth-day.webp`, ownUrl: `${assets}earth-clouds.webp` })
      .then((map) => { if (map) world.setEarthClouds(map.toDataURL('image/jpeg', 0.9)); })
      .catch(() => {});
  }, 1500);

  input = createInput({
    canvas,
    onDrag(dx, dy) {
      if (photo.active()) photo.rotate(dx, dy);
      else if (!paused) {
        // The lesson of sliding is not done by turning the view: a drag there is refused
        // and said to be wrong (the user, 2026-10-10: "이 화면에서는 방향 전환을 하면,
        // 틀렸다는 표시를 해볼까?"). Turned to face the ring she would have it before her
        // without having slid, and sliding from there took it away again.
        if (practice?.run.step === 'slide') return practiceWrong();
        // In McCandless's helmet a drag turns his head; let go, it comes back to
        // Challenger (rail.feel, core/courses.js).
        if (course && courseTime >= 0 && courseById(course)?.rail?.feel) {
          headTurn.yaw = Math.max(-1.3, Math.min(1.3, headTurn.yaw + dx));
          headTurn.pitch = Math.max(-0.9, Math.min(0.9, headTurn.pitch + dy));
          headTurn.at = performance.now();
          return;
        }
        aimedId = null;
        faceTurn = null;
        if (practice) practice.turning = false;
        state = { ...state, orientation: rotateLocal(state.orientation, ...(rear ? rearTurn(dx, dy) : [dx, dy])) };
        // Locked: the lock holds, and the target is kept where this drag leaves it.
        if (locked && !rear) lockAim = aimNow();
        dragTurn[0] += dx;
        dragTurn[1] += dy;
      }
    },
    // A short touch on a constellation, a galaxy or a cluster: it tells its lines.
    onTap(x, y) {
      if (photo.active() || paused || practice) return;
      // A craft near enough to dock with: a press on the craft itself docks, as its
      // button does (the user, 2026-10-12, with Chandra filling the view: "물체를 클릭해도
      // 도킹하게 해줘").
      // Out of docking reach (a craft is drawn larger than it is, and looks near from
      // 5,000 km), the press does what its name tag does: a jump if she has met it, else
      // it is chosen and the tag's word says why (the user, 2026-10-19, of Hubble beside
      // her: "이 상태에서는 도킹 안 되네. .클릭도 안 되고").
      if (!onGround() && !warp.busy()) {
        const id = world.craftAt(x, y);
        const target = id && !docked ? dockable(state.position, craft.filter((c) => c.id === id)) : null;
        if (target) {
          dock(target);
          return;
        }
        if (id && docked?.id !== id) {
          selectBody(id);
          return;
        }
      }
      hud.touchSky(x, y);
    },
    // Two fingers turned on the view roll her (ui/input.js): the picture goes round with
    // the fingers. As a roll by the keys does, it lets go of a target only faced.
    onTwist(turned) {
      if (paused || photo.active()) return;
      if (practice?.run.step === 'slide') return practiceWrong();
      state = { ...state, orientation: rotateLocal(state.orientation, 0, 0, (rear ? -1 : 1) * TWIST_ROLL * turned) };
      aimedId = null;
      faceTurn = null;
      if (locked && !rear) lockAim = aimNow();
      if (practice) {
        practice.turning = false;
        practice.twisted += Math.abs(turned);
      }
    },
    // Any press on the view puts away what the last touch was telling.
    onPress: () => hud.pressSky(),
    onBrake: brake,
    // (None of these while practising: there is only the flight.)
    onTogglePhoto: () => { if (!practice) photo.toggle(); },
    onGaze: () => { if (!practice) $('gazeButton').click(); },
    onJournal: () => { if (!practice) journal.open(); },
    onMute: () => toggleSound(),
    onMusic: () => toggleMusic(),
    onRear: (on) => { if (!practice && (!on || !photo.active())) setRear(on); },
    // A flight key pressed while paused flies on at once (not in photo mode, which is
    // paused on purpose, nor behind a story card).
    onMove() {
      if (paused && !photo.active() && !$('storyCard').open && !$('noteCard').open) setPaused(false);
    },
    // Esc holds the game and lets it go again. There is no button for it on screen (the
    // user, 2026-10-05: "일시 정지 버튼이 굳이 필요할까?"; #pauseButton stays in the page,
    // hidden, and only keeps the state), so a notice says what happened and how to go on.
    onEscape() {
      if (photo.active()) return photo.toggle();
      setPaused(!paused);
      // (Behind another notice it waits four seconds at most: later it may no longer be true.)
      if (paused) toast.show(t('멈췄습니다. Esc나 비행 키를 누르면 이어집니다.'), 'pause', 4);
    },
    onWheel: (deltaY) => photo.zoom(deltaY),
    isBlocked: () => $('settings').open || $('journal').open || $('noteCard').open || $('bigMap').open || $('practiceOffer').open || $('practiceDone').open || $('practiceWhy').open || $('appOffer').open,
  });
  photo = createPhoto({
    world,
    canvas,
    toast,
    shareInfo: () => placeShare(),
    setPaused,
    isPaused: () => paused,
    clearInput: () => input.clear(),
    // shot: the camera as it was when the button was pressed (photo.js snapshots it).
    onCaptured(shot) {
      // Taken while looking round a target: the view was not where she is, so it goes
      // in the album but is not judged as a mission.
      if (shot.orbit) {
        if (shot.thumb) {
          album = saveAlbum(addPhoto(album, {
            at: new Date().toISOString(), where: t`${here(shot.orbit.id).name} 확대`, missions: [], image: shot.thumb,
          }));
          journal.setAlbum(album);
        }
        return;
      }
      // The last slot is held back until the rest is done and she is far enough out.
      const slots = photoSlots(completedMissions({
        position: state.position,
        orientation: multiply(state.orientation, shot.orientation),
        fovY: shot.fov,
        aspect: shot.aspect,
        heroVisible: shot.heroVisible,
        bodies,
        craft,
      }), {
        open: lastOpen(),
        earthKm: Math.hypot(...here('earth').position.map((n, i) => n - state.position[i])),
        progress,
      });
      const done = slots.missions;
      // Today's request may be a photo of a body: the subject of this one.
      photoSubject = ratePhoto({
        position: state.position,
        orientation: multiply(state.orientation, shot.orientation),
        fovY: shot.fov,
        aspect: shot.aspect,
        heroVisible: shot.heroVisible,
        bodies,
      }).subject;
      if (shot.thumb) {
        const local = nearestLocalBody(state.position, bodies);
        // How it is framed: kept with the photo, for grandmother's stars if it is sent.
        const { stars, subject } = ratePhoto({
          position: state.position,
          orientation: multiply(state.orientation, shot.orientation),
          fovY: shot.fov,
          aspect: shot.aspect,
          heroVisible: shot.heroVisible,
          bodies,
        });
        // A story place she stands at that grandmother has a word about (core/postcard.js).
        const placesNow = completedStories({ position: state.position, restingOn: state.restingOn, bodies, craft, sites });
        const storyPlace = cardPlace(placesNow);
        // Standing at a place on a surface: its name is where the photo was taken.
        const stoodAt = STORIES.find((story) => story.type === 'surface' && placesNow.includes(story.id));
        album = saveAlbum(addPhoto(album, {
          at: new Date().toISOString(),
          // Docked, or far from every body with a craft in reach: the craft is the place.
          // Standing at a story place: that place.
          where: photoPlace(local.label, local.altitude, (docked ? here(docked.id) : local.altitude >= 1e5 ? dockable(state.position, craft) : stoodAt)?.name),
          missions: done,
          image: shot.thumb,
          ...(storyPlace ? { place: storyPlace } : {}),
          rate: { stars, subject },
        }));
        journal.setAlbum(album);
      }
      const mine = album[0];
      const before = progress;
      const result = recordPhotos(progress, done);
      const told = recordStories(result.progress, slots.stories);
      if (slots.held === 'locked') toast.show(t('창백한 푸른 점은 수첩의 마지막 칸입니다. 나머지 칸을 모두 채우면 열립니다.'));
      if (slots.held === 'near') toast.show(t('마지막 칸은 지구에서 6,000만km 넘게 떨어져서 찍어야 채워집니다.'));
      if (!result.newly.length && !told.newly.length) return;
      progress = told.progress;
      const finished = progressChanged(before);
      for (const id of result.newly) {
        const event = { type: 'photo', missionName: MISSIONS.find((mm) => mm.id === id).name };
        toast.show(eventMessage(event));
        sound.cue(cueForEvent(event));
      }
      for (const id of told.newly) {
        const story = STORIES.find((s) => s.id === id);
        toast.show(eventMessage({ type: 'story', name: story.name, text: story.text }));
        say.show(t('저 점이 지구야? 진짜 작다.'));
      }
      if (finished) celebrate();
      // A mission after a famous photograph, met for the first time: the real one is
      // shown beside hers. Not over the last slot's own telling.
      const famous = famousFor(result.newly);
      if (famous && shot.thumb && !told.newly.length && !finished) pair.show(shot.thumb, photoCaption(mine, MISSIONS).title, famous);
    },
  });

  function announce(event, keepS) {
    toast.show(eventMessage(event), null, keepS);
    const cue = cueForEvent(event);
    if (cue) sound.cue(cue);
  }

  // The card beside the view while docked: when it went up and what it does. On a low
  // phone screen it is folded to two lines (style.css) and a press unfolds it.
  $('craftCard').addEventListener('click', () => $('craftCard').classList.toggle('open'));
  function showCraftCard(target) {
    $('craftCard').hidden = !target;
    $('craftCard').classList.remove('open');
    if (!target) return;
    $('craftCardArt').src = `${import.meta.env.BASE_URL}assets/${craftPicture(target.id)}`;
    $('craftCardYear').textContent = t`${target.launched}년 발사`;
    // Its English name after it, in a part the folded card leaves out (style.css).
    $('craftCardName').textContent = target.name;
    if (target.nameEn) {
      const en = document.createElement('span');
      en.className = 'en';
      en.textContent = ` ${target.nameEn}`;
      $('craftCardName').append(en);
    }
    $('craftCardIntro').textContent = target.intro;
  }

  // Opened docked (a start place): the craft's card is up from the first.
  if (docked) showCraftCard(here(docked.id));

  function dock(target) {
    if (visit && !hasArrived(visit)) sound.hush();
    visit = null;
    docked = { ...startDocking(state.position, target, bodies), facing: state.orientation };
    rideDrift = [0, 0, 0];
    // The name plate names the craft she flies with, as it names a place she goes down
    // to: the keys to its day and to let go stand on it (ui/hud.js plateKeys).
    selectedId = target.id;
    hud.showSelection(named(target.id));
    showCraftCard(target);
    input.clear();
    announce({ type: 'docking', name: target.name });
    sound.say('Docking in progress.');
  }

  function undock() {
    const { name } = here(docked.id);
    const latched = isDocked(docked);
    // Let go, the name plate goes back to the world she is by, unless it is a world she
    // chose meanwhile (the user, 2026-10-12, with the craft's name still on the plate:
    // "도킹을 풀면, 다시 별로 돌아와"; and with a place's, chosen while docked: "또.. 도킹
    // 풀었는데").
    if (!bodyById(selectedId, bodies)) selectedId = nearestLocalBody(state.position, bodies).body.id;
    docked = null;
    // Let go at the craft's speed, not at a standstill: the two fly on side by side.
    state = { ...state, drift: rideDrift };
    showCraftCard(null);
    sound.hush();
    announce({ type: latched ? 'undocked' : 'dockAborted', name });
  }

  // Where to stand beside a place on a surface right now.
  const standBeside = (id) => {
    // (The place of a solar eclipse is no story, but it has a latitude and a longitude.)
    // (Nor is a curio on the ground: core/curios.js groundSpot.)
    const story = STORIES.find((s) => s.id === id) ?? (eventPlace?.id === id ? { body: 'earth', latDeg: eclipse.latDeg, lonDeg: eclipse.lonDeg } : null) ?? groundSpot(id);
    return standSpot(story, here(story.body), simTime, innerWidth / innerHeight < 0.75, world.elapsed());
  };

  // A place whose name shows (near its body, this side of the horizon): glide down and
  // stand beside it.
  function goDownTo(place) {
    visit = startVisit(state, place.id, standBeside(place.id));
    visitKmS = 0;
    home = null;
    input.clear();
    announce({ type: 'visiting', name: place.name }, MOMENT_S);
    sound.say('Landing in progress.');
  }

  // What a target already in the journal is, in a sentence or two: a body's fact, a
  // craft's introduction, a place's story. null for somewhere not yet known.
  function aboutKnown(target) {
    if (target.kind === 'craft') return (progress.craft ?? []).includes(target.id) ? craftById(target.id).intro : null;
    if (target.kind === 'site') return progress.stories.includes(target.id) ? STORIES.find((s) => s.id === target.id).text : null;
    return progress.discovered.includes(target.id) ? FACTS[target.id] ?? null : null;
  }

  // A place already visited, chosen from far away: appear there behind a flash. A body
  // is seen from its best side, a craft is docked with, a story place is seen from above.
  // toward: something on the body to arrive on the side of (core/teleport.js bodyVista).
  // free: somewhere not been to may be jumped to as well (the big map, an eclipse's place).
  function teleport(id, anywhere = false, known = false, toward = null, free = false) {
    if (warp.busy()) return;
    // A jump lets go of a lock too (as facePicked), and says so.
    if (locked) unlock('jump');
    sound.cue('warp');
    warp.play(() => {
      const target = here(id);
      const spot = teleportSpot(target, { position: state.position, progress, bodies, parent: target.parent ? here(target.parent) : null, anywhere, known: known || free, ringNormal: world.ringNormal(target.id), toward });
      if (!spot) return;
      if (docked) {
        docked = null;
        showCraftCard(null);
        sound.hush();
      }
      if (visit && !hasArrived(visit)) sound.hush();
      visit = null;
      stuntJumped = true;
      home = null;
      input.clear();
      // (By the slab she looks between it and its ship, both in view: core/teleport.js
      // curioArrival.)
      // (A curio is placed as seen from where she arrives: the slab on the Moon stands
      // half its drawn height up, and from afar it was drawn five times taller. One on
      // the ground is looked at with the ground level under her.)
      const pair = target.kind === 'curio' ? curiosAt(bodies, spot) : null;
      const seen = pair?.find((c) => c.id === target.id) ?? target;
      const aim = target.id === 'monolith' ? pair[0].position.map((n, i) => (n + pair[1].position[i]) / 2) : seen.position;
      const lookWay = aim.map((n, i) => n - spot[i]);
      const facing = seen.up ? orientationFrom(lookWay, seen.up) : lookAtDirection(lookWay);
      // The traveler stands in the middle of the view: on a wide screen turn a little
      // so a body sits beside them, not behind them.
      const aside = target.kind !== 'craft' && target.kind !== 'site' && innerWidth / innerHeight >= 1;
      // The slab is small and stood behind her head: the view dips so it shows over her.
      const tilt = target.kind === 'curio' ? CURIO_TILT : 0;
      state = createState(spot, aside ? rotateLocal(facing, VISTA_YAW, tilt) : rotateLocal(facing, 0, tilt));
      // Saturn: she arrives off the sunlit face of its rings, all of them in view
      // (core/vista.js warpSpot; the user, 2026-10-07, standing there: "지금 저 위치는 왜
      // 토성 워프 위치로 안 넣었어?"). Not on a tour's jump to see a moon's shadow on it
      // (toward): that has its own side.
      // A comet with a tail: off to its side, the tails across the view (the same).
      const next = target.kind === 'comet' ? bodyById(target.id, bodiesAt(simTime + 1)) : null;
      const moved = next ? next.position.map((n, i) => n - target.position[i]) : null;
      const own = toward ? null : warpSpot(target.id, { body: target, sun: here('sun'), ringNormal: world.ringNormal(target.id), moved });
      if (own) state = createState(own.position, own.facing);
      // On arrival, say what this is. A craft about to be docked with shows its card instead.
      const docking = target.kind === 'craft';
      // On a tour, a stop the jump alone does not reach says what is left to do.
      const leg = known ? currentStop(progress) : null;
      const todo = leg ? stopHint(leg.stop) : null;
      const about = todo ? t`할 일: ${todo}` : docking ? null : aboutKnown(target);
      const arrived = eventMessage({ type: 'teleported', name: target.name });
      // A story place: she goes down to stand beside it at once, as a craft is docked
      // with (the user, 2026-10-13: "케네디 클릭하면 워프 -> 여기에서 다시 클릭해서 착륙..
      // 이걸 이해할 수 있을까"; nothing said a second press was wanted). Not on a tour's
      // jump, which says what is left to do; the eclipse's place is no story place.
      const place = known ? null : sites.find((s) => s.id === id);
      if (place) {
        goDownTo(place);
        return;
      }
      // A tour's jump: its notices replace one another (kind 'tour'), so word of the
      // stop reached is not kept waiting behind this one.
      toast.show(about ? `${arrived}\n${about}` : arrived, known ? 'tour' : null);
      if (docking) dock(target);
    });
  }

  // Where the view is while looking round a target (photo.orbit()): on a ball about the
  // target, facing it, and never under the ground. null when not looking round anything.
  function orbitEye() {
    const orbit = photo.orbit();
    if (!orbit) return null;
    const target = here(orbit.id);
    let centre = target.position;
    // A scene drawn small (Philae on its comet, 4 km across: core/replay.js sizeKm) is
    // looked at from close by: the measures below, made for models 6 km wide, are its own.
    const small = replayFor(target.id)?.sizeKm ?? null;
    const clearKm = small ? small * 0.6 : INSPECT_CLEAR_KM;
    if (target.kind === 'site') {
      // The middle of what stands there, not the ground under it.
      const ground = here(target.parent);
      centre = centre.map((n, i) => n + ((n - ground.position[i]) / ground.radiusKm) * (small ? small * 0.5 : 2));
    }
    const ahead = forward(orbit.orientation);
    let position = centre.map((n, i) => n - ahead[i] * orbit.distanceKm);
    const { body, distance } = nearestSurface(position, bodies);
    if (body && body.id !== target.id && distance < clearKm) {
      const up = position.map((n, i) => n - body.position[i]);
      const height = Math.hypot(...up) || 1;
      position = body.position.map((n, i) => n + (up[i] / height) * (body.radiusKm + clearKm));
      return { position, orientation: lookAtDirection(centre.map((n, i) => n - position[i])) };
    }
    return { position, orientation: orbit.orientation };
  }

  // What there is to read about the target being looked at closely: a body found, a
  // craft met, a place been to. Before that, only how to open it.
  const KIND = { star: t('별'), planet: t('행성'), moon: t('위성'), dwarf: t('왜행성'), asteroid: t('소행성'), comet: t('혜성'), interstellar: t('성간 천체'), tno: t('해왕성 바깥 천체') };
  // (A third paragraph, core/photoMore.js, so that the photo page's reading fills a screen.)
  const withMore = (id, text) => (PHOTO_MORE[id] ? `${text}

${PHOTO_MORE[id]}` : text);
  function readingFor(target) {
    const head = { name: target.name, nameEn: target.nameEn };
    if (target.kind === 'craft') {
      if (!(progress.craft ?? []).includes(target.id)) return { ...head, kicker: t('탐사선'), text: t('아직 수첩에 없는 탐사선입니다. 3,000km 안까지 다가가면 읽을거리가 열립니다.') };
      return { ...head, kicker: t`${target.launched}년 발사`, text: withMore(target.id, READINGS[target.id] ?? target.intro), quiz: readingQuiz(target.id) };
    }
    if (target.kind === 'site') {
      const story = STORIES.find((s) => s.id === target.id);
      // A place that is no story (the eclipse's spot, the ground of a day played again):
      // nothing more to read (code review, 2026-10-20: the photo key asks for this too).
      if (!story) return head;
      const kicker = `${story.year ? t`${story.year}년 · ` : ''}${here(target.parent).name}`;
      if (!progress.stories.includes(target.id)) return { ...head, kicker, text: t`아직 수첩에 없는 곳입니다. ${story.hint}.` };
      const told = STORY_DETAILS[target.id]?.detail ?? story.text;
      // (A place that shares its id with a craft, cassini, has its own as "place:cassini".)
      return { ...head, kicker, text: withMore(PHOTO_MORE[`place:${target.id}`] ? `place:${target.id}` : target.id, STORY_MORE[target.id] ? `${told}

${STORY_MORE[target.id]}` : told) };
    }
    // A curio (core/curios.js): no journal slot; where it comes from and its notice (the
    // ship by Jupiter's slab, the slab's).
    if (target.kind === 'curio') return { ...head, ...CURIO_ABOUT[curioHead(target.id)] };
    // Another star and its planets (core/exo.js): a word each, no journal slot.
    if (target.exo) return { ...head, kicker: target.kind === 'exostar' ? t('붉은 왜성 · 지구에서 약 40광년') : t('외계 행성 · 겉모습은 상상해서 그림'), text: exoNote(target.id) };
    const parent = target.parent ? bodyById(target.parent) : null;
    const kicker = `${KIND[target.kind] ?? t('천체')}${parent && target.kind === 'moon' ? t` · ${parent.name}의 위성` : ''}`;
    if (!progress.discovered.includes(target.id)) return { ...head, kicker, text: t('아직 수첩에 없는 천체입니다. 표면에서 5만km 안까지 다가가면 읽을거리가 열립니다.') };
    return { ...head, kicker, facts: bodyFacts(BODY_DATA.find((b) => b.id === target.id), parent?.name), text: withMore(target.id, READINGS[target.id] ?? FACTS[target.id] ?? ''), quiz: readingQuiz(target.id) };
  }
  function readingQuiz(id) {
    const quiz = READINGS[id] ? readingQuizFor(id) : null;
    return quiz && { ...quiz, id: readingKey(id), solved: (progress.quiz ?? []).includes(readingKey(id)) };
  }
  const inspectInfo = createInspectInfo({
    onSolve(id) {
      progress = recordQuiz(progress, id);
      saveProgress(progress);
    },
  });
  let inspectShown = null;
  function showInspectInfo() {
    const id = photo.orbit()?.id ?? null;
    // A day played again: its lines take the sheet's place, each at its moment.
    const scene = replay && id === replay.id ? replayFrame(replay.id, (performance.now() - replay.startedAt) / 1000) : null;
    const key = show && showNow ? `eclipse:${showNow.line}` : scene ? `${id}:then:${scene.line}` : id;
    if (key === inspectShown) return;
    inspectShown = key;
    // An eclipse being watched: its lines, each at its moment, and under each that it is staged.
    if (show && showNow) {
      inspectInfo.show({ name: eclipseTitle(eclipse), nameEn: '', kicker: `${eclipseDayText(eclipse)} · ${eclipse.where}`, text: `${showNow.text}\n\n${stagedNote(eclipse)}` });
      return;
    }
    if (scene) inspectInfo.show({ name: replayFor(id).name, nameEn: '', kicker: t`그날로 · ${replayFor(id).day}`, text: scene.text });
    else inspectInfo.show(id ? readingFor(here(id)) : null);
  }

  // A place being looked round while it is night there: its body is lit for the look.
  let lampTold = null;
  function orbitLamp() {
    const orbit = photo.orbit();
    const target = orbit ? here(orbit.id) : null;
    // A place, or a curio standing on the ground (its scene was black at night on Pluto:
    // the user, 2026-10-17, "너무 어두운데?", "밤이라서 그런가", then of three ways "1").
    if (target?.kind !== 'site' && !(target?.kind === 'curio' && target.up && target.parent)) {
      lampTold = null;
      return null;
    }
    const ground = here(target.parent);
    const direction = inspectLight(
      target.position.map((n, i) => n - ground.position[i]),
      here('sun').position.map((n, i) => n - target.position[i]),
    );
    if (!direction) return null;
    if (lampTold !== target.id) {
      lampTold = target.id;
      toast.show(t('이곳은 지금 밤입니다. 살펴보는 동안만 빛을 비춥니다.'));
    }
    return { id: ground.id, direction };
  }

  // Turn her to look at what is chosen (the "바라보기" key, and a body's name tag).
  function facePicked() {
    // Looking somewhere lets go of a lock (the user, 2026-10-16: "고정된 상태에서 워프,
    // 바라보기 버튼을 누르면, 자동으로 고정 해제"), and says so. Looking at what it goes
    // round (its own name tag pressed) keeps it and brings that to the middle: the tag
    // let it go without a word (2026-10-21).
    const body = here(selectedId);
    if (locked && lockFor === selectedId) {
      lockAim = AIM_LINE;
      toast.now(t`${body.name} 둘레를 맴도는 중입니다.\n가운데로 다시 맞췄습니다.`, 'lock');
      return;
    }
    if (locked) unlock('look');
    // She comes round to it over half a second or so, not at a blow (the user,
    // 2026-10-10, of the flight practice's ring and then of this: "한번에 휙~ 돌리지말고,
    // 스무스하게 방향전환해줘"): the frame makes the turn (faceTurn), and a drag, a jump
    // or another choice ends it.
    faceTurn = selectedId;
    aimedId = selectedId;
    // Somewhere already known: say again what it is.
    const about = aboutKnown(body);
    // (Whether a second press of its tag would jump: as selectBody asks it.)
    const told = hud.faceToast(body, Boolean(teleportSpot(body, { position: state.position, progress, bodies, parent: body.parent ? here(body.parent) : null })));
    toast.show(about ? `${told}\n${about}` : told);
  }
  // How fast she comes round to face a chosen target (faceTurn): a share of the turn
  // left, per second (nine tenths of it in half a second).
  const FACE_TURN_RATE = 4.5;
  // She counts as looking at a thing within this of the way the "바라보기" key turns her.
  const FACING_RAD = 0.05;

  // Choosing a craft from close by docks with it; choosing somewhere already visited
  // from far away jumps there.
  function selectBody(id) {
    selectedId = id;
    hud.showSelection(named(id));
    if (paused || warp.busy()) return;
    const chosen = here(id);
    // A body's name tag first turns her to look at it; pressed again while she looks at
    // it, it jumps there if it is far, and if it is near only ticks twice (the user,
    // 2026-10-06, of Earth's and the Moon's tags: "1) 해당 물체를 바라본다. 2) 바라보고
    // 있는 상태에서 누르면, 멀면 워프하고, 가까우면 틱틱 소리만 낸다"). A craft's or a
    // place's tag acts at once, as before.
    // A curio on the ground, near its world and this side of it: down to stand beside it,
    // as a place's tag does.
    if (chosen.kind === 'curio' && groundSpot(id) && !docked && visit?.id !== id
      && !siteHidden(chosen, here(chosen.parent), state.position) && !siteFar(here(chosen.parent), state.position)) return goDownTo(chosen);
    if (chosen.kind !== 'craft' && chosen.kind !== 'site') {
      const want = forward(faceToward(chosen.position.map((n, i) => n - state.position[i])));
      const now = forward(state.orientation);
      if (want.reduce((sum, n, i) => sum + n * now[i], 0) < Math.cos(FACING_RAD)) {
        facePicked();
        return;
      }
      if (teleportSpot(chosen, { position: state.position, progress, bodies })) teleport(id);
      // (The bridge in the sky is only looked at.)
      else if (chosen.sky) return;
      else {
        sound.cue('click');
        setTimeout(() => sound.cue('click'), 110);
        // Never been there (○ on its tag): the two ticks alone did not say why nothing
        // happened (the user, 2026-10-12, of the Sun behind Hubble: "딸깍딸깍하는 소리만
        // 나오, 워프를 안 하는데.. 막혀서 그런거지?").
        if (!visited(chosen, progress)) toast.show(t('아직 가 보지 않은 곳입니다. 한 번 다녀오면 이름표로 순간 이동할 수 있습니다.'));
        // Been there, and close to it now: the same (the user, 2026-10-13, of Earth's
        // tag on a phone: "너무 가까워서 그런지 클릭 소리만 나고, 가만히 있더라").
        else toast.show(t`이미 ${chosen.name} 가까이에 있습니다. 멀리서 누르면 순간 이동합니다.`);
      }
      return;
    }
    if (teleportSpot(chosen, { position: state.position, progress, bodies, parent: chosen.parent ? here(chosen.parent) : null })) {
      teleport(id);
      return;
    }
    const target = craft.find((c) => c.id === id);
    if (target && !docked && dockable(state.position, [target])) dock(target);
    // Docked with it already: its name tag shows its card again.
    else if (target && docked?.id === id && isDocked(docked)) showCraftCard(target);
    // Met before but out of docking reach, or flying with another: a jump to it, near or
    // far, and she docks there (the user, 2026-10-14, docked with Hubble, of Chandra's tag:
    // "방향만 바뀌고, 도킹을 못 하는데... 도킹되게 해줘": the two are both near Earth, too
    // near for a jump, and she turned only to look).
    else if (target && docked?.id !== id && visited(target, progress)) teleport(id, true);
    // Too far to dock with and never met (no jump): its tag turns her to look at it, as
    // a body's does (the user, 2026-10-12, of Sputnik's arrow: "눌렀는데, 시점 이동 안 한다").
    else if (target && docked?.id !== id) facePicked();
    const place = sites.find((s) => s.id === id) ?? (eventPlace?.id === id && eclipse.kind === 'solar' ? eventPlace : null);
    if (place && !docked && visit?.id !== id
      && !siteHidden(place, here(place.parent), state.position) && !siteFar(here(place.parent), state.position)) goDownTo(place);
    // Standing there already: its name tag opens its story card again (the user,
    // 2026-10-06, at Mauna Kea: "착륙한 후에 다시 천문대를 누르면, 천문대 소개 글로
    // 돌아가게 해줘").
    else if (place && visit?.id === id && hasArrived(visit) && !photo.active() && progress.stories.includes(id) && STORIES.some((s) => s.id === id)) showStory(id);
    // A place she cannot go down to from here (too far, or flying with a craft): the same.
    else if (place && visit?.id !== id) facePicked();
  }

  const onGround = () => Boolean(state.restingOn || visit);

  $('dockTarget').addEventListener('click', () => {
    if (docked) return undock();
    const target = onGround() ? null : dockable(state.position, craft);
    if (target) dock(target);
    return undefined;
  });

  // "그날로": standing at a place that has a scene, its day is played again in the close view.
  // The Moon where the eclipse being watched needs it (core/eclipses.js stagedMoon),
  // seen from where she is.
  function stageMoon(frame) {
    const earth = here('earth');
    const out = state.position.map((n, i) => n - earth.position[i]);
    const far = Math.hypot(...out);
    const at = stagedMoon(eclipse, frame, state.position, out.map((n) => n / far), here('sun'), bodyById('moon', allAt(simTime)), earth);
    bodies = bodies.map((b) => (b.id === 'moon' ? Object.freeze({ ...b, position: Object.freeze(at) }) : b));
  }
  function startShow() {
    show = { startedAt: performance.now(), id: eclipse.kind === 'solar' ? 'sun' : 'moon' };
    showNow = showFrame(eclipse, 0);
    stageMoon(showNow);
    const target = here(show.id);
    const toward = target.position.map((n, i) => n - state.position[i]);
    // From where she stands, looking up at it: the whole Sun with its corona, or the Moon large.
    photo.orbitAround({ id: show.id, facing: lookAtDirection(toward), distanceKm: Math.hypot(...toward), fovDeg: eclipse.kind === 'solar' ? (innerWidth < innerHeight ? 95 : 70) : 14 });
  }
  // The jump to the eclipse's place, and then down to stand there: the ground turns
  // under anyone who only hovers (46 km a second at this clock), and standing she is
  // carried with it, through the night too if the Sun is not up yet.
  let landAtEclipse = false;
  $('eclipseJump').addEventListener('click', () => {
    if (!eclipse || photo.active() || warp.busy()) return;
    teleport(eventPlace.id, true, false, null, true);
    landAtEclipse = true;
  });

  $('replayButton').addEventListener('click', () => {
    if (photo.active()) return;
    // Asked for, a day is played at once: a pause left on (by a card, by the page put
    // away) held it at its first moment (the user, 2026-10-16: "오퍼튜니티 동영상 안 나온다").
    if (paused) setPaused(false);
    if (eclipse && (!visit || visit.id === eventPlace.id)) {
      const watch = canWatch(eclipse, eventPlace, here('sun'), state.position);
      if (watch === 'yes') return startShow();
      if (watch === 'night') return toast.show(t('이곳은 지금 밤입니다. 태양이 뜨면 볼 수 있습니다. 게임의 하루는 28분 48초입니다.'));
    }
    // Docked with a craft that has a day of its own (Webb unfolding): its close view,
    // and the scene in it.
    if (!visit && docked && isDocked(docked) && replayFor(docked.id)) {
      const { id } = docked;
      selectedId = id;
      hud.showSelection(named(id));
      $('inspectTarget').click();
      if (photo.orbit()?.id !== id) return;
      replay = { id, startedAt: performance.now(), down: false };
      return;
    }
    // By a curio: the same, without docking (nothing docks with them).
    if (curioScene()) {
      const id = curioScene();
      selectedId = id;
      hud.showSelection(named(id));
      $('inspectTarget').click();
      if (photo.orbit()?.id !== id) return;
      // One standing on the ground (the slab on the Moon) is seen along the ground from
      // 15 degrees above it, as a scene on a body is: from overhead it lay flat.
      const curio = here(id);
      if (curio.up) {
        const ahead = forward(photo.orbit().orientation);
        const rise = ahead.reduce((sum, n, i) => sum + n * curio.up[i], 0);
        let level = ahead.map((n, i) => n - curio.up[i] * rise);
        if (Math.hypot(...level) < 1e-6) level = [curio.up[1], -curio.up[0], 0];
        const length = Math.hypot(...level);
        const tilt = (15 * Math.PI) / 180;
        const facing = orientationFrom(level.map((n, i) => (n / length) * Math.cos(tilt) - curio.up[i] * Math.sin(tilt)), curio.up);
        photo.orbitAround({ id, facing, ...inspectView(curio), distanceKm: CURIO_GROUND_VIEW_KM });
      }
      replay = { id, startedAt: performance.now(), down: false };
      return;
    }
    const sceneOn = sceneBody();
    // (At a place whose scene is played on its body, as the comet's hit on Jupiter, the
    // same as anywhere on that body.)
    const onBody = sceneOn && (!visit || replayAt(visit.id) === replayOn(sceneOn)) ? replayOn(sceneOn) : null;
    if (onBody) {
      // Where she rests, seen along the ground from 15 degrees above it; what comes in
      // crosses the view from one side.
      const ground = here(sceneOn);
      const out = state.position.map((n, i) => n - ground.position[i]);
      const far = Math.hypot(...out);
      const up = out.map((n) => n / far);
      const ahead = forward(state.orientation);
      const rise = ahead.reduce((sum, n, i) => sum + n * up[i], 0);
      let level = ahead.map((n, i) => n - up[i] * rise);
      if (Math.hypot(...level) < 1e-6) level = [up[1], -up[0], 0];
      const length = Math.hypot(...level);
      level = level.map((n) => n / length);
      const scene = replayFor(onBody);
      scenePlace = {
        id: onBody, name: scene.name, nameEn: '', kind: 'site', parent: ground.id, radiusKm: 0, landmark: false, up, level,
        position: ground.position.map((n, i) => n + up[i] * ground.radiusKm),
      };
      const tilt = (15 * Math.PI) / 180;
      const facing = orientationFrom(level.map((n, i) => n * Math.cos(tilt) - up[i] * Math.sin(tilt)), up);
      photo.orbitAround({ id: onBody, facing, distanceKm: scene.viewKm, fovDeg: REPLAY_VIEW.fovDeg });
      replay = { id: onBody, startedAt: performance.now(), down: false };
      return;
    }
    if (!visit || !hasArrived(visit) || !replayFor(visit.id)) return;
    selectedId = visit.id;
    hud.showSelection(named(visit.id));
    $('inspectTarget').click();
    if (photo.orbit()?.id !== visit.id) return;
    // Seen from farther back than a plain close look, so the way down fits in the view.
    // (A launch is seen from farther still: core/replay.js viewKm.)
    photo.orbitAround({ id: visit.id, facing: photo.orbit().orientation, distanceKm: replayFor(visit.id).viewKm ?? REPLAY_VIEW.distanceKm, fovDeg: REPLAY_VIEW.fovDeg });
    replay = { id: visit.id, startedAt: performance.now(), down: false };
  });
  // The scene from its first moment again, while its close view is still up: during it
  // or after it has ended (the user, 2026-10-06, of the launch: "발사 장면 다시 보기 버튼
  // 넣고").
  $('replayAgain').addEventListener('click', () => {
    const id = photo.orbit()?.id;
    if (!id || !replayFor(id)) return;
    sound.hushScene();
    replay = { id, startedAt: performance.now(), down: false };
  });

  // A scene's frame as the renderer wants it: with the way it comes in from the side as
  // a direction in space. At a scene's own spot (Cassini, Philae) that is to the left of
  // the view, across the ground, square to the way the view looks; at a story place it
  // is along the ground toward the east. What comes in over round ground is lowered by
  // as much as the ground falls away under it (on Philae's comet, 2 km in radius, a
  // tenth of a kilometre at the first touch).
  function replayForWorld(frame) {
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let side = [0, 0, 0];
    let radiusKm = Infinity;
    if (scenePlace) {
      side = cross(scenePlace.up, scenePlace.level);
      radiusKm = here(scenePlace.parent).radiusKm;
    } else if (frame.acrossKm) {
      const site = here(replay.id);
      const ground = site && here(site.parent);
      if (ground) {
        const out = site.position.map((n, i) => n - ground.position[i]);
        const flat = cross([0, 1, 0], out);
        const length = Math.hypot(...flat);
        side = length > 1e-9 ? flat.map((n) => n / length) : [1, 0, 0];
        radiusKm = ground.radiusKm;
      }
    }
    return {
      id: replay.id, flame: frame.flame, after: frame.after, glow: frame.glow, gone: frame.gone, slope: frame.slope,
      liftKm: frame.liftKm - (frame.acrossKm ** 2) / (2 * radiusKm),
      across: side.map((n) => n * frame.acrossKm),
      side,
      turn: frame.turn ?? 0, tilt: frame.tilt ?? 0, bag: frame.bag ?? 0, open: Boolean(frame.open), sizeKm: frame.sizeKm ?? null,
      say: frame.say ?? 0,
      sayBooster: frame.sayBooster ?? 0,
      say2: frame.say2 ?? 0,
      endKm: frame.endKm ?? null,
      launch: frame.launch ?? null,
      stage: frame.stage ?? null,
      unfold: frame.unfold ?? null,
    };
  }

  // The jump to TRAPPIST-1, offered while latched to Kepler, and the way home from there.
  $('exoJump').addEventListener('click', () => {
    if (warp.busy()) return undefined;
    if (inExo(state.position)) return teleport('kepler', true);
    sound.cue('warp');
    warp.play(() => {
      docked = null;
      showCraftCard(null);
      sound.hush();
      visit = null;
      stuntJumped = true;
      input.clear();
      const spot = exoArrival();
      state = createState(spot.position, spot.orientation);
      selectedId = EXO_STAR.id;
      hud.showSelection(here(EXO_STAR.id));
      if (!exo.been) {
        exo = { ...exo, been: true };
        saveExo(exo);
      }
      toast.show(t('트라피스트-1에 왔습니다. 지구에서 약 40광년 떨어진 붉은 왜성과 행성 일곱입니다.\n크기와 궤도는 잰 값이고, 겉모습은 아무도 몰라 상상해서 그렸습니다.'));
      say.show(t('태양이 빨개! 행성이 일곱이나 돼.'));
    });
    return undefined;
  });
  // What is left unnamed while she is at the other star: everything at home but the Sun.
  const homeIds = [...BODIES.filter((b) => b.kind !== 'star').map((b) => b.id), ...craft.map((c) => c.id), ...sites.map((s) => s.id)];

  // The keys on a name plate: 'home' (Korea) and 'aurora' on Earth's, 'vista' on the
  // Moon's, Jupiter's and Saturn's (core/vista.js). From wherever she is, round the
  // world on an arc to the place. Where the place turns with the ground (Korea, the red
  // spot) she is held over it; elsewhere she is let go on getting there.
  const VISTA_TOLD = {
    moon: t('지구가 달 지평선 위에 떠 있는 자리입니다.'),
    jupiter: t('대적점이 내려다보이는 자리입니다. 움직이면 풀려납니다.'),
    saturn: t('토성 뒤에서 고리 너머로 태양이 비치는 자리입니다.'),
    mars: t('마리너 계곡이 내려다보이는 자리입니다. 움직이면 풀려납니다.'),
    io: t('이오 뒤로 목성의 구름이 가득한 자리입니다.'),
    enceladus: t('얼음 분수 곁으로 토성이 보이는 자리입니다.'),
    pluto: t('명왕성의 하트가 내려다보이는 자리입니다. 움직이면 풀려납니다.'),
    uranus: t('천왕성의 고리가 한눈에 들어오는 자리입니다.'),
    neptune: t('대흑점이 내려다보이는 자리입니다. 움직이면 풀려납니다.'),
  };
  // What the flight line says while she is held over one.
  const VISTA_OVER = { jupiter: t('대적점 위'), mars: t('마리너 계곡 위'), pluto: t('명왕성의 하트 위'), neptune: t('해왕성 대흑점 위') };
  // What is said on arrival where the view over a place gave way to another (its place in the night).
  const VISTA_FREE_TOLD = { pluto: t('명왕성의 낮 쪽입니다. 하트는 지금 밤 쪽에 있습니다.'), neptune: t('대흑점은 지금 밤 쪽에 있습니다. 트리톤 지평선 위로 해왕성이 보이는 자리입니다.') };
  function goHome(kind) {
    if (photo.active() || warp.busy() || paused || (docked && !isDocked(docked)) || (visit && !hasArrived(visit))) return;
    const bodyId = kind === 'vista' || kind === 'pole' || (kind === 'aurora' && AURORA_VIEWS[selectedId]) ? selectedId : HOME.body;
    if (kind === 'vista' && !VISTAS.includes(bodyId)) return;
    if (kind === 'pole' && !POLES.includes(bodyId)) return;
    // Setting off lets go of a lock too: held, the view kept turning to the body
    // and she arrived staring into the ground, not at the aurora (the user,
    // 2026-11-24: "오로라가 이상해", pressed while orbiting Earth).
    if (locked) unlock('trip');
    const spot = kind === 'home' ? () => homeSpot(here(bodyId), simTime)
      : kind === 'aurora' ? () => auroraSpot(here(bodyId), here('sun').position, AURORA_VIEWS[bodyId])
      : kind === 'meteors' ? () => meteorSpot(here(bodyId), here('sun'))
      : kind === 'pole' ? () => poleSpot(here(bodyId), here('sun').position)
        : () => vistaSpot(bodyId, { body: here(bodyId), sun: here('sun'), earth: here('earth'), timeS: simTime, elapsedS: world.elapsed(), ringNormal: world.ringNormal(bodyId), of: here });
    if (docked) undock();
    visit = null;
    const first = spot();
    home = {
      ...startHome(state, here(bodyId), first),
      kind, bodyId, spot,
      // (free: a view that is not over a place of the ground this time: Pluto's by night.)
      hold: kind === 'home' || (kind === 'vista' && VISTA_HELD.includes(bodyId) && !first.free),
      told: kind === 'home' ? t('한국이 내려다보이는 자리입니다. 움직이면 풀려납니다.') : kind === 'aurora' ? t('오로라 속입니다. 빛줄기 뒤로 별이 보입니다.') : kind === 'meteors' ? t('지구의 밤 쪽 한가운데입니다. 유성우는 1분에 한 번 내립니다.') : kind === 'pole' ? t('목성 북극 위입니다. 달 모양 단추로 소라를 숨기면 소용돌이가 잘 보입니다.') : first.free ? VISTA_FREE_TOLD[bodyId] : VISTA_TOLD[bodyId],
    };
    input.clear();
  }
  const hud = createHud([...BODIES, ...exoBodiesAt(0), ...craft, ...curiosAt(bodies, state.position), ...sites, ...(eventPlace ? [eventPlace] : [])], {
    skyLabels: skyLabels(),
    onSelect: selectBody,
    onFace: () => facePicked(),
    // (Earth's photo page ends at the photo's words, with nothing to read under them: the
    // user, 2026-10-28, of its caption and credit: "지구 설명은 … 여기로 끝. 아래는 지워".)
    onPhoto: () => photoView.show(photoSlides(named(hud.plateId())), hud.plateId() === 'earth' ? null : readingFor(named(hud.plateId()))),
    // Someone to hear on the radio where she is docked or stays (core/radioFriend.js):
    // the meeting on the note card; what is heard is written down when it closes.
    onRadio() {
      if (noteCard.isOpen()) return;
      const id = speakerAt({ docked, visit });
      const meeting = id ? nextVisit(progress.radio, id) : null;
      if (meeting) noteCard.show(talkNote(id, meeting));
    },
    // A press on the name plate turns her to what it names: the craft she flies with or
    // the place she stands at, after she has looked about, and otherwise what is chosen
    // (the user, 2026-10-12: "망원경 도킹 -> 사용자가 화면 회전을 함 -> 이름을 누르면 ->
    // 시점을 망원경으로 다시 옮겨줌").
    onName: () => {
      const id = hud.plateId();
      if (!id || !named(id) || warp.busy() || photo.active()) return;
      selectedId = id;
      facePicked();
    },
    // The key on Earth's name plate: from wherever she is, round the globe to the place
    // over Korea (core/home.js).
    onHome() {
      goHome('home');
    },
    // The key before it: to the place in the aurora, on the night side.
    onAurora() {
      goHome('aurora');
    },
    // The one key of the Moon, Jupiter and Saturn: to the best view of it.
    onVista() {
      goHome('vista');
    },
    // Jupiter's last key: over its north pole, the ring of cyclones below.
    onPole() {
      goHome('pole');
    },
    poles: POLES,
    vistas: VISTAS,
    auroras: Object.keys(AURORA_VIEWS),
    onInspect() {
      const body = here(selectedId);
      // The view goes close and circles the target; she herself stays where she is, so
      // the flight heading and any coast in progress are as they were when it closes.
      const toward = body.position.map((n, i) => n - state.position[i]);
      let facing = lookAtDirection(toward);
      if (body.kind === 'site' || body.up) {
        // A place on the ground is first seen from the side she is on, 15 degrees above
        // its horizon, with its sky at the top of the view. (So is a curio standing on the
        // ground: from overhead the rabbit was a ring of grey.)
        const ground = here(body.parent);
        const up = body.up ?? body.position.map((n, i) => (n - ground.position[i]) / ground.radiusKm);
        const rise = toward.reduce((sum, n, i) => sum + n * up[i], 0);
        let level = toward.map((n, i) => n - up[i] * rise);
        if (Math.hypot(...level) < 1e-6) level = [up[1], -up[0], 0];
        const length = Math.hypot(...level);
        const tilt = (15 * Math.PI) / 180;
        facing = orientationFrom(level.map((n, i) => (n / length) * Math.cos(tilt) - up[i] * Math.sin(tilt)), up);
      }
      // A craft is first seen from a little to one side and above. Docked, she is on its
      // sunlit side, which is where its dish or its heat shield points: straight on, half
      // the craft were a white disc with nothing of the craft behind it.
      if (body.kind === 'craft') facing = rotateLocal(facing, CRAFT_VIEW_TURN[0], CRAFT_VIEW_TURN[1]);
      photo.orbitAround({ id: body.id, facing, ...inspectView(body) });
    },
  });
  hud.showSelection(named(selectedId));
  // A way to the places in the auroras kept out of sight: pressing the makers' names
  // ("우주한량, 우주토끼"; at first "우주토끼" alone) on the settings' About page shows a row of keys, one for each world that has
  // an aurora (the user, 2026-10-08: "설정 -> about -> 우주토끼 누르면, 오로라 이동 메뉴
  // 띄워주고, 거기에 버튼들 나열해줘"). A key shuts the settings, chooses that world and
  // takes her to the place in its aurora, as the key on its name plate does: once the
  // settings have shut, for the game stands still while they are open.
  $('rabbitKey').addEventListener('click', () => {
    const show = $('auroraKeys').hidden;
    for (const el of document.querySelectorAll('#settings .auroraMenu')) el.hidden = !show;
    $('rabbitKey').setAttribute('aria-expanded', String(show));
  });
  for (const id of AURORA_ROUND) {
    const key = document.createElement('button');
    key.textContent = named(id).name;
    key.addEventListener('click', () => {
      $('settings').addEventListener('close', () => {
        selectedId = id;
        hud.showSelection(named(id));
        goHome('aurora');
      }, { once: true });
      $('settings').close();
    });
    $('auroraKeys').append(key);
  }
  // A ninth key, to the comet with the longest tail now, at the place a jump to it
  // arrives (core/vista.js COMET_VIEW; the user, 2026-10-08: "헤일-밥 위성도 about 코로나
  // 버튼에 추가시켜줘", and of its name, the whole one being too long for a key:
  // "헤일 위성"이라고만 해). It may be jumped to though she has not been there.
  {
    const key = document.createElement('button');
    key.className = 'alone';
    key.textContent = t('헤일 혜성');
    key.addEventListener('click', () => {
      $('settings').addEventListener('close', () => {
        selectedId = 'haleBopp';
        hud.showSelection(named('haleBopp'));
        teleport('haleBopp', true, false, null, true);
      }, { once: true });
      $('settings').close();
    });
    $('auroraKeys').append(key);
  }
  // A tenth, to the place over Earth's night side where the shooting stars are best
  // seen (core/home.js METEOR_VIEW; the user, 2026-10-08: "여기를 about에 \"유성우\"라고
  // 버튼 만들어서 연결해줘"). She goes round the globe to it, as to an aurora.
  {
    const key = document.createElement('button');
    key.className = 'alone';
    key.textContent = t('유성우');
    key.addEventListener('click', () => {
      $('settings').addEventListener('close', () => {
        selectedId = 'earth';
        hud.showSelection(named('earth'));
        goHome('meteors');
      }, { once: true });
      $('settings').close();
    });
    $('auroraKeys').append(key);
  }
  // The one way the lock lets go (core/orbitLock.js has the rules): it always says why,
  // at once, over whatever notice is up, as setting it does (kind 'lock'). A reason that
  // waited behind another notice let it look as if a press had done nothing.
  function unlock(why = 'button') {
    locked = false;
    const told = {
      button: t('맴돌기를 풀었습니다.'),
      jump: t('순간 이동해서 맴돌기를 풀었습니다.'),
      trip: t('다른 자리로 떠나서 맴돌기를 풀었습니다.'),
      look: t('다른 곳을 바라봐서 맴돌기를 풀었습니다.'),
      other: t('고른 것이 바뀌어 맴돌기를 풀었습니다.'),
      away: t('맴돌던 것이 화면 밖인데 앞으로 날아가서\n맴돌기를 풀었습니다.'),
    }[why];
    toast.now(told, 'lock');
    showLockKey();
  }
  // Set, but doing nothing for now (core/orbitLock.js lockWaiting).
  // (The ground under a story place it goes round is that place's world.)
  const lockGround = () => (sites.some((x) => x.id === selectedId) ? here(selectedId).parent : selectedId);
  const lockWaitingNow = () => lockWaiting({ docked: Boolean(docked), visiting: Boolean(visit), home: Boolean(home), rear, photo: photo.active(), restingOnTarget: Boolean(state.restingOn) && state.restingOn === lockGround() });
  // Why the lock cannot be set, in words (core/orbitLock.js lockRefusal).
  const lockRefusedText = (why) => ({
    warp: t('순간 이동 중에는 맴돌 수 없습니다.\n도착한 뒤에 다시 누르세요.'),
    visit: t('이야기 장소에 머무는 동안에는 맴돌 수 없습니다.\n움직이면 풀려납니다.'),
    resting: t('그 위에 내려앉아 있어 맴돌 수 없습니다.\n떠오른 뒤에 다시 누르세요.'),
  }[why]);
  // The key shows whether it goes round now (filled gold, "맴도는 중"), waits ("대기"),
  // or is off: it only had a gold edge, and its word stayed "맴돌기" (the user, 2026-10-21:
  // "맴돌기 안 잘 되는 버그는 여전하네..", "지금도 안 켜짐"). Written only on a change.
  let lockKeyShown = null;
  function showLockKey() {
    const now = lockKeyState(locked, lockWaitingNow());
    if (now === lockKeyShown) return;
    lockKeyShown = now;
    const key = $('lockTarget');
    const word = { off: t('맴돌기'), on: t('맴도는 중'), wait: t('대기') }[now];
    key.setAttribute('aria-pressed', String(now !== 'off'));
    key.dataset.state = now;
    key.dataset.label = word;
    key.textContent = now === 'off' ? word : t('맴돌기 풀기');
  }
  $('lockTarget').addEventListener('click', () => {
    if (locked) return unlock('button');
    // Where the lock would be set and do nothing, it says why instead (the user,
    // 2026-10-19: "맴돌기가 안 먹는건? 안 먹으면, 안 먹는 이유를 화면에 잠시 띄워줘").
    // Only while the flash is still going out: once she has been moved (white at 2.8 s of
    // the 6 s) the new place is fading in and can be gone round (the user, 2026-10-19:
    // "워프 직후에는 맴돌기 버튼이 안 먹네": it waited for the whole 6 s).
    const refused = lockRefusal({ warping: warp.phase()?.phase === 'out', visiting: Boolean(visit), restingOnTarget: Boolean(state.restingOn) && state.restingOn === lockGround() });
    if (refused) return toast.now(lockRefusedText(refused), 'lock');
    // Held at a view (home, a best view, an aurora): the hold gives way to the lock, which
    // the hold kept from working.
    if (home) home = null;
    // Docked, she goes round the craft she held, not the world on the plate: she lets
    // go of it and the lock takes it (the user, 2026-10-18, docked with Hubble: "맴돌기
    // 버튼을 누르면 지구를 맴돌게 되.. 허블을 맴도는거야").
    if (docked) {
      const held = docked.id;
      undock();
      // (The lock carries her along with it: the craft's own drift would add to that.)
      state = { ...state, drift: [0, 0, 0] };
      selectedId = held;
      // (Not handed back to the nearest world on the next frame, as a plain undock is.)
      wasWith = null;
      hud.showSelection(named(held));
    }
    locked = true;
    // Set on this target now, not on the next frame: a choice made in between would
    // otherwise count as its own (lockLetGo 'other').
    lockFor = selectedId;
    // A face turn under way (a tag pressed a moment before) would pull against the lock.
    faceTurn = null;
    const body = here(selectedId);
    // In sight already: the view stays as it is. Else it turns to the target.
    const seen = aimNow();
    if (Math.acos(Math.max(-1, Math.min(1, seen[2]))) <= LOCK_KEEP_VIEW) lockAim = seen;
    else {
      lockAim = AIM_LINE;
      state = { ...state, orientation: faceToward(body.position.map((n, i) => n - state.position[i])) };
    }
    // (Called "목표 고정" till 2026-10-18; the user, asking how it differs from docking,
    // wanted it kept for going round small things and named it "맴돌며 보기".)
    // Three short lines, what to press for what (the user, 2026-10-18: "고정을 누를 때에
    // 나오는 도움말 개선"): it was four long ones, under her bubble on a phone.
    toast.now(t`${body.name} 둘레를 맴돕니다.\n화살표 단추를 누르면 그 둘레를 돕니다.\n맴돌기를 다시 누르면 풀립니다.`, 'lock');
    showLockKey();
    return undefined;
  });

  // The big map: a tap on the small one opens it. A place is picked on the map or by
  // its name, then "이 방향으로" turns her to it and locks the view on it.
  let mapPick = null;
  const mapBodies = () => {
    const away = inExo(state.position);
    return bodies.filter((b) => (away ? b.exo : !b.exo && ['star', 'planet', 'dwarf', 'asteroid', 'comet', 'interstellar', 'tno'].includes(b.kind)));
  };
  // The jump from the map goes only to where she has been, as a name tag's does (the
  // user, 2026-10-12: "큰 지도도 가 본 곳만 가게 되돌려"; from v0.1.60 it went anywhere,
  // which was my reading of "별을 선택해서 텔레포트하는 식으로", not their word). A first
  // visit is flown: "이 방향으로" turns her there. Round the other star all is as it was:
  // its planets are not kept in the journal.
  const mapKnown = (id) => inExo(state.position) || visited(here(id), progress);
  function pickOnMap(id) {
    mapPick = id;
    const body = here(id);
    const known = mapKnown(id);
    const where = `${body.name} · ${distanceText(surfaceDistance(state.position, body))}`;
    $('bigMapInfo').textContent = known ? where : `${where}\n${t('가 보지 않은 곳입니다. "이 방향으로"로 날아가세요.')}`;
    $('bigMapGo').disabled = false;
    $('bigMapJump').disabled = !known;
    for (const chip of $('bigMapList').children) chip.setAttribute('aria-pressed', String(chip.dataset.id === id));
  }
  const bigMap = createMinimap($('bigMapCanvas'), { big: true, onPick: pickOnMap });
  const mapSky = createMapSky($('bigMapSky'), $('bigMapCanvas'));
  function openBigMap() {
    if (photo.active() || $('bigMap').open) return;
    const prior = paused;
    setPaused(true);
    mapPick = null;
    // Named for the family of worlds it shows (the user, 2026-10-19: "태양계 가족으로 하자").
    $('bigMapTitle').textContent = inExo(state.position) ? t('트라피스트-1 가족') : t('태양계 가족');
    $('bigMapInfo').textContent = t('갈 곳을 지도나 이름에서 고르세요.');
    $('bigMapGo').disabled = true;
    $('bigMapJump').disabled = true;
    $('bigMapList').replaceChildren(...mapBodies().map((b) => {
      const chip = document.createElement('button');
      // ✓ where she has been (a jump goes there), ○ where not yet, as on the name tags.
      chip.textContent = inExo(state.position) ? b.name : markedName(b.name, mapKnown(b.id));
      chip.dataset.id = b.id;
      chip.setAttribute('aria-pressed', 'false');
      chip.addEventListener('click', () => pickOnMap(b.id));
      return chip;
    }));
    $('bigMap').showModal();
    mapSky.start();
    $('bigMap').addEventListener('close', () => { mapSky.stop(); setPaused(prior); }, { once: true });
  }
  $('bigMapClose').addEventListener('click', () => $('bigMap').close());
  // (A press outside the sheet closes it too, as for every sheet: ui/backKeys.js. The
  // user, 2026-10-19: "지도에서 고르기,에서 메뉴 이외의 곳을 누르면, 메인으로 돌아가기".)
  $('bigMapGo').addEventListener('click', () => {
    if (!mapPick) return;
    // Where the lock key would refuse (a jump going out, a story place, standing on the
    // world chosen), the map does too, with the same words (the review, 2026-10-22).
    const refused = lockRefusal({ warping: warp.phase()?.phase === 'out', visiting: Boolean(visit), restingOnTarget: state.restingOn === mapPick });
    if (refused) {
      $('bigMap').close();
      toast.now(lockRefusedText(refused), 'lock');
      return;
    }
    const body = here(mapPick);
    selectedId = mapPick;
    hud.showSelection(named(mapPick));
    state = { ...state, orientation: faceToward(body.position.map((n, i) => n - state.position[i])) };
    locked = true;
    // On this one at once: already going round another, the next frame took the new
    // choice for "something else chosen" and let go of it (2026-10-21).
    lockFor = mapPick;
    faceTurn = null;
    lockAim = AIM_LINE;
    $('bigMap').close();
    toast.now(t`${body.name} 쪽을 바라보고 맴돌기를 켰습니다. 전진을 누르면 다가갑니다.`, 'lock');
    showLockKey();
  });
  $('bigMapJump').addEventListener('click', () => {
    const id = mapPick;
    $('bigMap').close();
    if (!id || !mapKnown(id)) return;
    // From any distance, near too ("미니맵을 터치하면, 크게 확대되고, 거기에서 별을 선택해서
    // 텔레포트하는 식으로 바꾸자"): to where she has been (mapKnown).
    selectedId = id;
    hud.showSelection(named(id));
    teleport(id, true, false, null, true);
  });
  const minimap = createMinimap($('minimap'), { onTap: openBigMap });
  const scanner = createScanner($('scanner'), $('scannerButton'));
  // Its switch in its corner (the user, 2026-10-19: "왼쪽 아래에 스캐너 on/off 아이콘
  // 넣자"), remembered on this device.
  const SCANNER_KEY = 'oddity.scanner';
  // It goes down into its switch and comes back out of it with a turn, like the pieces
  // into the 우주멍 moon (the user: "스캐너 on/off도 우주멍 버튼처럼 예쁘게 나타났다가
  // 사라졌다하게 해줘"); the switch turns and sends out a ring.
  const SCANNER_IN_MS = 1100;
  const SCANNER_OUT_MS = 900;
  // Whirls `el` down into the key `from` (inward) or up out of it, as the 우주멍 pieces
  // go (gazeFlight): slow to start, quick at the drain, turning as it goes, with ink
  // tails from its middle and from points `rim` (parts of its box) and rings round the
  // key. onTop: the tails are drawn over an open dialog. spin -1: the other way round
  // (coming out, clockwise). Returns { move, stop }.
  function swirl(el, from, { inward, lasts, ink, rim, onTop = false, spin = 1, pivot = null }) {
    const box = el.getBoundingClientRect();
    const key = from.getBoundingClientRect();
    const [kx, ky] = [key.left + key.width / 2, key.top + key.height / 2];
    // pivot: another key to whirl round, as that key's own page would; the way is then
    // moved over, more as it nears the drain, so it still ends in this key (the two tabs
    // in the middle of the settings, whirled round themselves, spread their tails nearly
    // straight: "휘어지는 궤적의 반지름이 달라. 직선처럼 퍼져감").
    const round = pivot ? pivot.getBoundingClientRect() : key;
    const [mx, my] = [round.left + round.width / 2, round.top + round.height / 2];
    const whirl = (at, reach) => {
      const [dx, dy] = [at[0] - mx, at[1] - my];
      const far = Math.hypot(dx, dy);
      const bearing = Math.atan2(dy, dx);
      return (x) => {
        const fall = x * x * (0.35 + 0.65 * x);
        const radius = far * (1 - fall);
        const turn = spin * GAZE_TURN * (0.35 + 0.65 * (far / reach)) * fall * (0.4 + 0.6 * fall);
        return { fall, turn, size: 1 - 0.93 * fall, px: mx + radius * Math.cos(bearing + turn) + (kx - mx) * fall, py: my + radius * Math.sin(bearing + turn) + (ky - my) * fall };
      };
    };
    // Only the part that shows: a long page in a dialog (Help is 2,140 px) whirled about
    // its own middle, far below the dialog, swung its tails off the screen.
    const frame = el.parentElement?.closest('dialog')?.getBoundingClientRect();
    const seen = frame
      ? { left: Math.max(box.left, frame.left), top: Math.max(box.top, frame.top), right: Math.min(box.right, frame.right), bottom: Math.min(box.bottom, frame.bottom) }
      : box;
    const [sw, sh] = [Math.max(1, seen.right - seen.left), Math.max(1, seen.bottom - seen.top)];
    const middle = [seen.left + sw / 2, seen.top + sh / 2];
    const edge = rim.map(([u, v]) => [seen.left + u * sw, seen.top + v * sh]);
    el.style.transformOrigin = `${middle[0] - box.left}px ${middle[1] - box.top}px`;
    const reach = Math.max(1, ...[middle, ...edge].map(([x, y]) => Math.hypot(x - mx, y - my)));
    const spot = whirl(middle, reach);
    const frames = [];
    const STEPS = 28;
    for (let i = 0; i <= STEPS; i += 1) {
      const { fall, turn, size, px, py } = spot(i / STEPS);
      frames.push({
        translate: `${(px - middle[0]).toFixed(2)}px ${(py - middle[1]).toFixed(2)}px`,
        rotate: `${turn.toFixed(4)}rad`,
        scale: `${size.toFixed(4)} ${(size * (1 - 0.35 * fall)).toFixed(4)}`,
        opacity: fall < 0.55 ? 1 : Math.max(0, 1 - (fall - 0.55) / 0.42),
        filter: `blur(${(2.2 * fall).toFixed(2)}px)`,
      });
    }
    const move = el.animate(inward ? frames : frames.reverse(), { duration: lasts, fill: 'both', easing: 'linear' });
    const when = (passed) => {
      const part = Math.min(1, Math.max(0, passed / lasts));
      return inward ? part : 1 - part;
    };
    const tails = [
      { spot, when, thick: 16, shown: 1, ink },
      ...edge.map((at) => ({ spot: whirl(at, reach), when, thick: 5, shown: 1, ink })),
    ];
    const stop = gazeInk(tails, key, lasts, onTop);
    from.animate([{ rotate: '0deg', scale: '1' }, { rotate: inward ? '50deg' : '-50deg', scale: inward ? '1.12' : '0.92' }, { rotate: '0deg', scale: '1' }], { duration: lasts, easing: 'ease-in-out' });
    return { move, stop };
  }
  let scannerMove = null;
  let scannerInkStop = () => {};
  function swirlScanner(on) {
    scannerMove?.cancel();
    scannerMove = null;
    scannerInkStop();
    scannerInkStop = () => {};
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve(true);
    const canvas = $('scanner');
    canvas.style.transformOrigin = '';
    const { move, stop } = swirl(canvas, $('scannerButton'), {
      inward: !on,
      lasts: on ? SCANNER_OUT_MS : SCANNER_IN_MS,
      ink: '#a8dcff',
      // Round its ellipse.
      rim: [[0.04, 0.62], [0.96, 0.62], [0.5, 0.33], [0.5, 0.9], [0.22, 0.42], [0.78, 0.42], [0.25, 0.84], [0.75, 0.84]],
    });
    scannerMove = move;
    scannerInkStop = stop;
    return move.finished.then(() => move === scannerMove, () => false);
  }
  // The settings, the journal and the big map whirl up out of the key that opens them
  // (the user, 2026-10-19: "옵션이나 탐험수첩 메뉴 같은것을 열 때에도 우주멍 버튼과 같은
  // 효과를 내면서 열어줘") and back down into it when they close, by whatever way ("메뉴
  // 없어지는 것도 똑같이 혜성 효과"): their close() waits for the whirl, and Esc is made
  // to go through it.
  const MENU_OUT_MS = 800;
  const MENU_IN_MS = 800;
  const MENU_RIM = [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]];
  const closeNow = HTMLDialogElement.prototype.close;
  for (const [dialogId, keyId] of [['settings', 'settingsButton'], ['journal', 'journalButton'], ['bigMap', 'minimap']]) {
    const dialog = $(dialogId);
    const key = $(keyId);
    let shown = dialog.open;
    let opening = null;
    let closing = null;
    const canWhirl = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
      && key.getClientRects().length > 0 && getComputedStyle(key).visibility !== 'hidden';
    new MutationObserver(() => {
      const opened = dialog.open && !shown;
      shown = dialog.open;
      if (!opened || !canWhirl()) return;
      const { move } = swirl(dialog, key, { inward: false, lasts: MENU_OUT_MS, ink: '#cfe0ff', rim: MENU_RIM, onTop: true });
      opening = move;
      move.finished.then(() => { if (opening === move) { move.cancel(); opening = null; } }, () => {});
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    dialog.close = (value) => {
      if (closing) return;
      if (!dialog.open) return closeNow.call(dialog, value);
      // The journal is put away as paper is: a short fade and a page's sound, no whirl
      // (the user, 2026-10-23: "돌아갈 때에 회오리 말고, 일반적인 화면 전환 & 종이 소리만").
      // The sound plays under reduced motion too; only the fade is left out there.
      if (dialogId === 'journal') {
        opening?.cancel();
        opening = null;
        sound.cue('page');
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return closeNow.call(dialog, value);
        const fade = dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out' });
        closing = fade;
        const shut = () => {
          closing = null;
          closeNow.call(dialog, value);
          fade.cancel();
        };
        fade.finished.then(shut, shut);
        return;
      }
      if (!canWhirl()) return closeNow.call(dialog, value);
      opening?.cancel();
      opening = null;
      const { move } = swirl(dialog, key, { inward: true, lasts: MENU_IN_MS, ink: '#cfe0ff', rim: MENU_RIM, onTop: true });
      closing = move;
      const done = () => {
        closing = null;
        closeNow.call(dialog, value);
        move.cancel();
      };
      move.finished.then(done, done);
    };
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      dialog.close();
    });
  }
  // Turning the settings' pages, the one asked for comes up out of its tab (the user,
  // 2026-10-19: "설정 화면에서 다른 탭으로 옮겨갈 때에도 혜성 효과"; only that way, not the
  // page shown going down first: "왔다갔다 하니까 정신 없네"). Heard after ui/settings.js
  // has shown it.
  const PAGE_OUT_MS = 900;
  let pageMove = null;
  let wasShown = null;
  $('settingsTabs').addEventListener('click', (e) => {
    const next = e.target.closest('button[data-tab]');
    wasShown = next ? !$('settings').querySelector(`section[data-tab="${next.dataset.tab}"]`)?.hidden : null;
  }, true);
  $('settingsTabs').addEventListener('click', (e) => {
    const next = e.target.closest('button[data-tab]');
    const coming = next && $('settings').querySelector(`section[data-tab="${next.dataset.tab}"]`);
    if (!coming || coming.hidden || wasShown || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pageMove?.cancel();
    // Options and Help come out turning clockwise (the user: "options, help는 시계 방향으로 회전").
    // Whirled round their key as far as the two at the ends, the two in the middle crossed
    // their tails over the row of tabs ("help, changes는 궤적이 안 예뻐"); turned less, they
    // spread as near straight lines.
    const spin = { options: -1, help: -1, news: 1, about: 1 }[next.dataset.tab] ?? 1;
    // The two in the middle whirl as the end ones do, round the end key on their side,
    // and come out of their own (see swirl's `pivot`).
    const end = { help: 'options', news: 'about' }[next.dataset.tab];
    const pivot = end ? $('settingsTabs').querySelector(`button[data-tab="${end}"]`) : null;
    const { move } = swirl(coming, next, { inward: false, lasts: PAGE_OUT_MS, ink: '#cfe0ff', rim: MENU_RIM, onTop: true, spin, pivot });
    pageMove = move;
    move.finished.then(() => { if (pageMove === move) { move.cancel(); pageMove = null; } }, () => {});
  });
  const dustHeard = (going) => sound.cue(going ? 'dustAway' : 'dustBack');
  const scannerDust = createVanish({ heard: dustHeard });
  function showScanner(on, swirl = false) {
    const words = on ? t('스캐너 끄기') : t('스캐너 켜기');
    $('scannerButton').setAttribute('aria-pressed', String(on));
    $('scannerButton').setAttribute('aria-label', words);
    $('scannerButton').title = words;
    if (!swirl || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      scanner.setOn(on);
      return;
    }
    // It breaks into star dust and gathers again, as Sora does in 우주멍 (the user,
    // 2026-10-19: "스캐너 on/off 효과를 소라처럼 별빛으로"; it whirled into its switch before).
    const canvas = $('scanner');
    if (!on) {
      const picture = pictureOf(canvas);
      scanner.setOn(false);
      scannerDust.play('dust', picture, true, () => {});
      return;
    }
    // Coming back: drawn once unseen, and that picture gathers out of the dust.
    scanner.setOn(true);
    canvas.style.visibility = 'hidden';
    // (It may take some frames to be drawn again: the first time after a start it was
    // still blank two frames on, and nothing gathered. Waited for, up to twenty.)
    const drawn = () => {
      const pen = canvas.getContext('2d');
      const row = pen.getImageData(0, Math.floor(canvas.height * 0.62), canvas.width, 1).data;
      for (let i = 3; i < row.length; i += 4) if (row[i] > 0) return true;
      return false;
    };
    let tries = 0;
    const gather = () => {
      if (!scanner.on()) return;
      if (!drawn() && tries++ < 20) {
        requestAnimationFrame(gather);
        return;
      }
      scannerDust.play('dust', pictureOf(canvas), false, () => {
        if (scanner.on()) canvas.style.visibility = '';
      });
    };
    requestAnimationFrame(gather);
  }
  try {
    showScanner(localStorage.getItem(SCANNER_KEY) !== '0');
  } catch {
    showScanner(true);
  }
  let scannerWanted = scanner.on();
  // Gold, as the practice's key is, till it is first pressed; its setting is kept only
  // once it has been (the user, 2026-10-23: "스캐너 버튼은 처음에는 금색, 한 번이라도
  // 누르면, 그 이후는 지금과 같은 색").
  try {
    $('scannerButton').classList.toggle('fresh', localStorage.getItem(SCANNER_KEY) === null);
  } catch {
    // Storage shut: it stays as it always was.
  }
  $('scannerButton').addEventListener('click', () => {
    $('scannerButton').classList.remove('fresh');
    scannerWanted = !scannerWanted;
    showScanner(scannerWanted, true);
    try {
      localStorage.setItem(SCANNER_KEY, scannerWanted ? '1' : '0');
    } catch {
      // Not remembered in this window; still applies now.
    }
  });

  // A word to a probe left alone (core/story.js GREETINGS): once per visit to the game.
  const greeted = new Set();
  function greet(id) {
    if (!GREETINGS[id] || greeted.has(id)) return false;
    greeted.add(id);
    say.show(GREETINGS[id]);
    // Beside one that stands on the ground she sits down a while.
    if (visit && hasArrived(visit) && visit.id === id) sitUntil = performance.now() + SIT_MS;
    return true;
  }
  // The place whose card opened on reaching it: greeted once the card is put away.
  let greetAfterCard = null;
  // The subject of a photo just saved, until the next frame has looked at it.
  let photoSubject = null;
  // Lines said in this visit to the game (core/lines.js): she does not repeat herself.
  const saidLines = new Set();
  function sayFresh(list) {
    const line = freshLine(list, saidLines);
    if (!line) return false;
    saidLines.add(line);
    say.show(line);
    return true;
  }
  // What she was doing last frame, to notice what she has just done (core/lines.js).
  let lastDoing = null;
  // The card that is open came up on standing again beside a place already logged.
  let againAfterCard = false;
  // How long she has been coasting with nothing to do, and how long until she may speak again.
  let idleFor = 0;
  let idleQuiet = 0;
  // Her word about a rest action (core/lines.js REST_SAYS): the drawing last frame, how
  // long until the next may be said, and until when (performance.now()) she keeps at the
  // action while her bubble is up rather than being drawn speaking.
  let restSheetLast = null;
  let restQuiet = 0;
  let restLineUntil = 0;
  // A tour's line held back while a story card is in the way.
  let sayAfterCard = null;
  // What else waits for the card to close (a finished tour's stamp and cheer).
  let afterCard = null;

  // The tour under way (core/tours.js): its next stop is chosen as the target, so its
  // name shows from anywhere; the goal line names it and offers a jump near it.
  function aimAtStop() {
    const now = currentStop(progress);
    if (!now) return;
    selectedId = stopTarget(now.stop);
    hud.showSelection(named(selectedId));
  }
  function tourGoal() {
    const now = currentStop(progress);
    if (!now) return null;
    return {
      count: `${now.step + 1}/${now.tour.stops.length}`,
      // The tour's name leads on a wide screen only: on a phone the line has room for
      // the place alone (style.css).
      lead: `${now.tour.name}: `,
      text: stopName(now.stop),
      targetId: stopTarget(now.stop),
      jump: true,
    };
  }
  // She has come to the place of a name plate's key: a picture postcard the first time,
  // and in an aurora her hands go together; the eighth aurora ends the round with its
  // stamp, and the twelfth card the set with its own (core/viewCards.js).
  function reachedKey(kind, bodyId) {
    if (kind === 'aurora') {
      seeKind = 'aurora';
      seeUntil = performance.now() + SEE_S * 2000;
    }
    const got = arriveAt(views, kind, bodyId);
    if (!got.cards.length && got.views.auroras.length === views.auroras.length) return;
    views = got.views;
    saveViews(views);
    for (const card of got.cards) toast.show(t`그림엽서를 얻었습니다: ${card.name}\n수첩의 "코스" 갈래 맨 아래에 꽂아 두었습니다.`);
    if (got.round) {
      toast.show(t('오로라가 뜨는 여덟 곳에 모두 서 보았습니다. 수첩에 오로라 순례 도장이 찍혔습니다.'));
      stampDown(AURORA_STAMP);
      sound.cue('discovered');
      if (!got.all) say.show(t('오로라 여덟 군데, 다 봤다!'));
    } else if (kind === 'aurora' && !got.cards.length) {
      toast.show(t`오로라 순례 ${views.auroras.length}/${AURORA_ROUND.length}`);
    }
    if (got.all) {
      toast.show(t('그림엽서 열세 장을 모두 모았습니다. 수첩에 그림엽서 도장이 찍혔습니다.'));
      // After the round's stamp, when the round's card was the last one.
      setTimeout(() => stampDown(VIEWS_STAMP), got.round ? 2600 : 0);
      cheerUntil = performance.now() + 6000;
      sound.cue('complete');
      say.show(t('엽서 열세 장, 다 모았다!'));
    }
  }

  // A stunt flight: taken up from the journal, given up from the goal line.
  function beginStunt(id) {
    if (guide.step !== null) {
      toast.show(t('비행 연습을 마치거나 그만둔 뒤에 할 수 있습니다.'));
      return;
    }
    if (currentStop(progress)) {
      toast.show(t('코스를 마치거나 그만둔 뒤에 할 수 있습니다.'));
      return;
    }
    stunt = startStunt(id);
    const { name, todo } = stuntById(id);
    toast.show(t`묘기 "${name}": ${todo}.\n순간 이동을 쓰면 처음부터 다시 잽니다. 화면 위의 "그만두기"로 그만둡니다.`);
  }
  function quitStunt() {
    stunt = null;
    toast.show(t('묘기를 그만두었습니다. 수첩의 코스 갈래에서 다시 할 수 있습니다.'));
  }
  function finishStunt(value) {
    const { id, name, line } = stuntById(stunt.id);
    const result = recordStunt(stuntRecords, id, value);
    stuntRecords = result.records;
    saveStunts(stuntRecords);
    stunt = null;
    const beside = result.best ? t('새 기록입니다.') : t`가장 좋은 기록은 ${valueText(id, stuntRecords[id])}입니다.`;
    toast.show(t`묘기 "${name}": ${valueText(id, value)}. ${beside}\n수첩의 코스 갈래에서 다시 할 수 있습니다.`);
    say.show(line);
    sound.cue('discovered');
  }
  const stuntGoal = () => ({ count: t('묘기'), text: stuntStatus(stunt), quit: true });
  function beginTour(id) {
    stunt = null;
    // A tour takes over from the practice's steps to the Moon.
    if (guide.step !== null) leaveMoonTrip();
    progress = startTour(progress, id);
    saveProgress(progress);
    aimAtStop();
    const now = currentStop(progress);
    toast.show(t`코스 "${now.tour.name}"${objectParticle(now.tour.name)} 시작합니다. 첫 곳은 ${stopName(now.stop)}입니다.\n화면 위의 "근처로"를 누르면 그 가까이로 순간 이동합니다.`, 'tour');
  }
  function endTour() {
    progress = quitTour(progress);
    saveProgress(progress);
    toast.show(t('코스를 그만두었습니다. 수첩의 코스 갈래에서 다시 떠날 수 있습니다.'));
  }

  // The card at a story place; the game waits while it is open.
  let cardPriorPause = false;
  const storyCard = createStoryCard({
    isSolved: (id) => (progress.quiz ?? []).includes(id),
    onSolve(id) {
      progress = recordQuiz(progress, id);
      saveProgress(progress);
    },
    onOpen() {
      cardPriorPause = paused;
      setPaused(true);
      input.clear();
    },
    onClose() {
      setPaused(cardPriorPause);
      previous = null;
      // One line only: a tour's, else a word to a probe left alone, else "here again".
      if (sayAfterCard) say.show(sayAfterCard);
      else if (!(greetAfterCard && greet(greetAfterCard)) && againAfterCard) sayFresh(AGAIN);
      // Beside a probe left alone she sits down a while, whichever line it was.
      if (GREETINGS[greetAfterCard] && visit && hasArrived(visit) && visit.id === greetAfterCard) sitUntil = performance.now() + SIT_MS;
      // A tour finished here: its stamp and the cheer waited for the card to be put away.
      if (afterCard) afterCard();
      afterCard = null;
      sayAfterCard = null;
      greetAfterCard = null;
      againAfterCard = false;
    },
  });
  const showStory = (id) => storyCard.show(STORIES.find((s) => s.id === id));
  // The card for a place just reached opens a moment later, once she has come to rest
  // and the landing has played: { id, in: seconds of play still to wait }.
  let cardDue = null;
  const CARD_AFTER_S = 1.2;

  // Grandmother's notes (core/story.js): the game waits while one is open, and Sora
  // answers the first reading with a line of her own.
  let notePriorPause = false;
  let noteWait = 0;
  // (Not again today once "오늘은 그만 보기" was pressed on it: the request stands in the
  // journal all the same.)
  const DAILY_HIDDEN_KEY = 'oddity.dailyHidden';
  const hiddenToday = (() => { try { return localStorage.getItem(DAILY_HIDDEN_KEY) === today; } catch { return false; } })();
  let dailyDue = Boolean(request) && !requestDone() && !hiddenToday;
  // The day's tip, at the top of the request: the things new to see or do in the list of
  // changes (core/changes.js) of the last 30 days, the newest first, one after the other each
  // time the note comes, round again from the newest at the end (the user, 2026-11-25:
  // "오늘은 그만 보기 버튼 누르기 전까지는 팁도 계속 돌아가면서 보여줘"; each was shown once
  // only, and a day of reloads used them all up).
  const TIP_LAST_KEY = 'oddity.tipLast';
  const tipToday = () => {
    const since = Date.parse(`${today}T00:00:00`) - 30 * 86400000;
    // (Counted from the oldest, so a change keeps its number as new ones come on top.)
    // (Only something new to see or do, `go` on its line: not a fault mended.)
    const tips = CHANGES.map((c, i) => ({ ...c, id: `${c.day}#${CHANGES.length - 1 - i}` }))
      .filter((c) => c.go && Date.parse(`${c.day}T00:00:00`) >= since);
    if (!tips.length) return null;
    let last = null;
    try { last = localStorage.getItem(TIP_LAST_KEY); } catch { last = null; }
    const tip = tips[(tips.findIndex((c) => c.id === last) + 1) % tips.length];
    try { localStorage.setItem(TIP_LAST_KEY, tip.id); } catch { /* the same one again next time */ }
    return tip;
  };
  // Its key: the course flown from the second the tip tells of, or the settings opened.
  const tipGo = (go) => {
    if (go?.course && courseById(go.course)) return () => flyCourse(go.course, go.at);
    if (go?.settings) return () => $('settingsButton').click();
    return null;
  };
  let noteDueId = null;
  // A note read again from the journal: folding it brings the journal back (the user,
  // 2026-10-05; it went back to the flight).
  let noteFromJournal = false;
  const noteCard = createNoteCard({
    onOpen() {
      notePriorPause = paused;
      setPaused(true);
      input.clear();
    },
    onClose(note, first, toEnd) {
      setPaused(notePriorPause);
      previous = null;
      if (noteFromJournal) {
        noteFromJournal = false;
        journal.open();
      }
      // A meeting on the radio heard to its end: written down, once (core/radioFriend.js hear).
      // Grandmother's note at the end of the radio friend's story: read, it does not come again.
      if (note.id === FINAL_NOTE.id) {
        progress = { ...progress, radio: readNote(progress.radio) };
        saveProgress(progress);
      }
      // A hidden place's telling: already written down when it opened.
      if (note.radioFound) return;
      // (Shut before its last page, it is not heard: the key stays to hear it again.)
      if (note.radio) {
        if (!toEnd) return;
        const heard = hear(progress.radio, note.radio);
        if (heard === progress.radio) return;
        const fresh = heard.clues.length > progress.radio.clues.length;
        progress = { ...progress, radio: heard };
        saveProgress(progress);
        if (fresh) toast.now(t('수첩의 무전 쪽에 적었습니다.'), 'radio');
        return;
      }
      if (!first) return;
      noteWait = NOTE_GAP_S;
      // The last line was spoken at the gate.
      if (!note.gate && note.line) say.show(note.line);
      // (A second word after it, in its own bubble: core/story.js `then`.)
      if (note.then) say.show(note.then);
      // One of grandmother's notes (not a reply): she reads it over once more.
      if (note.id && !note.gate) readUntil = performance.now() + READ_MS;
    },
  });

  // Postcards answered since the last visit (core/postcard.js): grandmother's replies
  // are written into the album now and read out on one sheet, after any note.
  let repliesDue = arrivedReplies(album, dayOf(openedAt));
  function openReplies() {
    const earlier = album.flatMap((e) => (e.reply ? [e.reply] : []));
    const texts = [];
    for (const index of repliesDue) texts.push(replyFor(album[index], earlier.length + texts.length, [...earlier, ...texts]));
    album = saveAlbum(album.map((entry, i) => (repliesDue.includes(i) ? { ...entry, reply: texts[repliesDue.indexOf(i)] } : entry)));
    journal.setAlbum(album);
    const best = Math.max(...repliesDue.map((i) => album[i]?.rate?.stars ?? 0));
    const count = repliesDue.length;
    repliesDue = [];
    noteCard.show({
      image: 'mailbox.webp',
      imageAlt: t('아침의 대문 옆 나무 우편함. 우표와 소인이 찍힌 누런 봉투가 반쯤 나와 있다'),
      scene: count > 1 ? t`우편함에 할머니의 답장이 ${count}통 와 있다.` : t('우편함에 할머니의 답장이 와 있다.'),
      title: t('소라에게'),
      text: texts.join('\n\n'),
      button: t('답장을 넣어 둔다'),
      line: best === 3 ? t('할머니가 별 세 개 주셨어!') : t('답장 왔다! 또 보내야지.'),
    });
  }
  // What Sora says when the journal closes after a postcard was sent from it.
  let sayAfterJournal = null;

  // The photo of what the plate names: the game waits behind it, as behind a card.
  let photoPriorPause = false;
  addBackKeys();
  // A friend's place opened in a phone's browser goes to the game's app when it is there.
  offerApp();
  const photoView = createPhotoView({
    onOpen() {
      photoPriorPause = paused;
      setPaused(true);
      input.clear();
    },
    onClose: () => setPaused(photoPriorPause),
  });

  // A tour course: behind a jump's flash to its start, the lock on what it goes round and
  // the slide already going, in 우주멍. Any key ends it (the frame, below).
  // The cupola course (the user, 2026-11-19: "큐폴라 정식으로 올리고"): a window frame drawn
  // by GPT over the view, the clock and the title put away, the station's hum, lightning in
  // the night's clouds and finer Earth maps (render/world.js setEarthFine).
  let cupolaOn = false;
  // When the cat next sets off (course seconds), and its way across.
  let catFrom = Infinity;
  let catWay = null;
  let catTurn = -1;
  const CAT_S = 40;
  // The station's hum only behind a real window frame: under a flat stage (the empty frame,
  // every space fact) its band of noise was a hiss under the voice (the user, 2026-12-14:
  // "우주 상식 들을 때에 화이트 노이즈가 심한데").
  const humIn = (cabin) => Boolean(cabin) && !cabin.endsWith('/none.webp');
  // cabin: the frame picture's path under the site (core/courses.js rail.cabin), or none.
  function cupolaView(cabin) {
    const on = Boolean(cabin);
    if (on === cupolaOn && (!on || document.getElementById('cupolaFrame')?.dataset.cabin === cabin)) return;
    // From one cabin to another in the course (rail.cabins): the picture alone changes.
    if (on && cupolaOn) {
      const shown = document.getElementById('cupolaFrame');
      shown.dataset.cabin = cabin;
      shown.src = `${import.meta.env.BASE_URL}${cabin}`;
      sound.cabinHum(humIn(cabin));
      return;
    }
    cupolaOn = on;
    let frame = document.getElementById('cupolaFrame');
    if (!frame) {
      document.body.insertAdjacentHTML('beforeend', `<img id="cupolaFrame" alt="" src="${import.meta.env.BASE_URL}assets/cupola/frame.webp" style="position:fixed;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%;pointer-events:none;z-index:5" hidden>`);
      frame = document.getElementById('cupolaFrame');
      // A plush cat afloat in the cupola, now and then (the user, 2026-11-19: "가끔씩 물건이
      // 둥둥 떠다니게 해볼까? 고양이 인형은 어때"): before the frame, being nearer.
      document.body.insertAdjacentHTML('beforeend', `<img id="cupolaCat" alt="" src="${import.meta.env.BASE_URL}assets/cupola/cat-0.webp" style="position:fixed;left:0;top:0;width:34vw;pointer-events:none;z-index:7;will-change:transform" hidden>`);
    }
    if (on && frame.dataset.cabin !== cabin) {
      frame.dataset.cabin = cabin;
      frame.src = `${import.meta.env.BASE_URL}${cabin}`;
    }
    frame.hidden = !on;
    document.getElementById('cupolaCat').hidden = true;
    catFrom = on ? courseTime + 15 : Infinity;
    if (!on && cupolaClock) { cupolaClock = false; simTime = clockNow(); }
    sound.cabinHum(on && humIn(cabin));
    world.setStorms(on);
    // (The logo and the clock stay up in a cabin too, as in any 우주멍: the user, 2026-11-19,
    // "우주멍처럼 로고, 시간 넣어줘. 우주정거장도".)
    for (const id of ['gazeClock', 'gazeLogo']) { const e = document.getElementById(id); if (e) e.style.visibility = ''; }
    if (on) world.setEarthFine(`${import.meta.env.BASE_URL}assets/cupola/`, () => cupolaOn).catch((e) => console.warn('fine maps', e));
    else world.setEarthPlain();
    // What belongs to the cabin goes with it (the switches stayed on after the course: the
    // user, 2026-11-19, "이건 왜 계속 남아있어?").
    if (!on) for (const el of document.querySelectorAll('.cabinKey, .cabinWord, #cabinGlow, #cabinCount, #cabinCaption')) el.hidden = true;
  }

  // Floating in the cupola: the view drifts a third of a degree now and then, as
  // a body afloat does, on slow periods that do not repeat together; the frame, near at
  // hand, drifts a few pixels more than the Earth, far off (parallax), so the one reads
  // as near and the other as far. No shaking: the station glides.
  // Apollo goes up from Kennedy's pad 39A (28.6 N, 80.6 W) and comes down in the
  // Pacific at Apollo 11's own spot (13.3 N, 169.15 W), both in daylight: the clock is moved
  // on to the hour of the day when the lower of the two Suns stands highest (the two are 88
  // degrees apart: an afternoon in Florida, a morning on the Pacific).
  // How far from Apollo 11's landing light the landing would be with these bodies, in
  // degrees: the Sun's height at the place (core/courses.js apolloAt: aLand, where the Earth
  // stands 20 degrees up ahead) from 11, and half its turn away from straight behind her.
  const APOLLO_SUN_DEG = 11;
  function apolloLandingMiss(list) {
    const find = (id) => list.find((b) => b.id === id);
    const earth = find('earth'), moon = find('moon'), sun = find('sun');
    const unit = (v) => { const l = Math.hypot(...v); return v.map((n) => n / l); };
    const u = unit(moon.position.map((n, i) => n - earth.position[i]));
    const w = unit([u[2], 0, -u[0]]);
    const aLand = Math.acos(-Math.sin((20 * Math.PI) / 180));
    const out = u.map((n, i) => Math.cos(aLand) * n - Math.sin(aLand) * w[i]);
    const site = moon.position.map((n, i) => n + out[i] * moon.radiusKm);
    const toSun = unit(sun.position.map((n, i) => n - site[i]));
    const toEarth = unit(earth.position.map((n, i) => n - site[i]));
    const level = (v) => { const k = v.reduce((q, n, i) => q + n * out[i], 0); return v.map((n, i) => n - out[i] * k); };
    const sinE = toSun.reduce((q, n, i) => q + n * out[i], 0);
    // (And straight behind: the shadow thrown along the way she looks, toward the Earth.)
    const ls = unit(level(toSun).map((n) => -n)), le = unit(level(toEarth));
    const off = (Math.acos(Math.max(-1, Math.min(1, ls.reduce((q, n, i) => q + n * le[i], 0)))) * 180) / Math.PI;
    return Math.abs((Math.asin(sinE) * 180) / Math.PI - APOLLO_SUN_DEG) + 0.5 * off;
  }
  function apolloPlan(chosen) {
    const pace = chosen.rail.pace ?? 1;
    const padAt = chosen.rail.ascent.liftoff * pace;
    const endAt = (chosen.lapS - 20) * pace;
    const pad = (t) => surfaceDirection(28.61, -80.6, spinOf('earth', t));
    const spot = (t) => surfaceDirection(13.3, -169.15, spinOf('earth', t));
    const toSunNow = (() => { const sp = here('sun').position, e = here('earth').position; const v = sp.map((n, i) => n - e[i]); const l = Math.hypot(...v); return v.map((n) => n / l); })();
    const sunUp = (d) => d[0] * toSunNow[0] + d[1] * toSunNow[1] + d[2] * toSunNow[2];
    // And the light of Apollo 11's landing on 20 July 1969 (the user, 2026-11-20: "1969년 7월
    // 20일로 고정하는 거", "지금 개발해봐"): the game's sky is its own layout, not the
    // calendar, so what is kept is that day's light: the Sun some 11 degrees up behind Eagle
    // where she lands (the Earth ahead), her shadow long before her. Over a month of the
    // game's clock, every half hour, the time whose landing light is nearest that, with the
    // pad and the splash both in daylight (the Sun over 15 degrees up at each).
    const sinUp = Math.sin((15 * Math.PI) / 180);
    let t0 = simTime, best = Infinity, high = -Infinity, tHigh = simTime;
    for (let t = simTime; t < simTime + 30 * 86400; t += 1800) {
      const c = Math.min(sunUp(pad(t + padAt)), sunUp(spot(t + endAt)));
      if (c > high) { high = c; tHigh = t; }
      if (c < sinUp) continue;
      const miss = apolloLandingMiss(bodiesAt(t));
      if (miss < best) { best = miss; t0 = t; }
    }
    // (None in daylight at both ends with that light: the old way, daylight alone.)
    if (best === Infinity) t0 = tHigh;
    simTime = t0;
    bodies = allAt(simTime);
    craft = craftAt(simTime, bodies);
    chosen.rail.pad = pad(simTime + padAt);
    chosen.rail.splash = spot(simTime + endAt);
  }
  // Starship's fifth flight (rail.starship): the stretches on the ground drawn by a little
  // world of their own on a canvas over the game's (rail.stage; render/starshipStage.js,
  // made the first time it is wanted and let go when the course is left), and from the
  // booster's camera the ship on top of it, lighting its engines and going (rail.hotStage).
  let starshipStage = null;
  function starshipStep(chosen, base) {
    const rail = chosen.rail;
    const t = courseTime;
    const onGround = rail.stage.some(([a, b]) => t >= a && t < b);
    let canvas = document.getElementById('starshipStage');
    if (onGround) {
      if (!canvas) {
        document.body.insertAdjacentHTML('beforeend', '<canvas id="starshipStage" aria-hidden="true" style="position:fixed;inset:0;width:100%;height:100%;z-index:6;pointer-events:none;background:#000"></canvas>');
        canvas = document.getElementById('starshipStage');
      }
      if (!starshipStage) {
        starshipStage = createStarshipStage(canvas);
        addEventListener('resize', starshipResize);
      }
      canvas.hidden = false;
      // Shaken a little by the liftoff and the catch, seen from far off (rail.stageShakes;
      // the user, 2026-11-22: "땅이 너무 흔들린다"): two pixels at most, three to five times a
      // second, for a few seconds.
      let g = 0;
      for (const k of rail.stageShakes ?? []) {
        if (t <= k.from || t >= k.to) continue;
        const x = t < k.peak ? (t - k.from) / (k.peak - k.from) : 1 - (t - k.peak) / (k.to - k.peak);
        g = Math.max(g, k.power * x * x * (3 - 2 * x));
      }
      const rumble = (k) => 0.6 * Math.sin(t * 31 + k) + 0.4 * Math.sin(t * 19 + 2 * k);
      canvas.style.transform = g > 0.01 ? `translate(${(g * 2 * rumble(0)).toFixed(2)}px, ${(g * 2 * rumble(1)).toFixed(2)}px) scale(1.01)` : '';
      starshipStage.update(t);
    } else if (canvas) canvas.hidden = true;
    // The ship, seen from the booster: on top of it, then lit and away.
    const hs = rail.hotStage;
    if (!onGround && t < hs.to) {
      const { position, nose, north } = starshipTrack(chosen, here('earth'), t, here('sun'));
      const x = Math.max(0, (t - hs.from) / (hs.to - hs.from));
      const km = hs.nearKm + (hs.farKm - hs.nearKm) * x * x;
      const at = position.map((n, i) => n + nose[i] * km);
      world.setFloatModel('starshipShip', { kind: 'ship', km: at, sizeKm: hs.sizeKm, forward: nose, up: north, pose: { fire: t >= hs.from ? Math.min(1, (t - hs.from) / 0.4) : 0, air: 0, at: t } });
    } else world.setFloatModel('starshipShip', null);
    void base;
  }
  function starshipResize() { starshipStage?.resize(); }
  // The Moon's birth (rail.theia): all of it drawn by a little world of its own on a canvas
  // over the game's (render/theiaStage.js), with a film's title at the start.
  let theiaStage = null;
  function theiaStep(chosen) {
    const now = courseTime;
    const on = chosen.rail.stage.some(([a, b]) => now >= a && now < b);
    let canvas = document.getElementById('theiaStage');
    if (on) {
      if (!canvas) {
        document.body.insertAdjacentHTML('beforeend', '<canvas id="theiaStage" aria-hidden="true" style="position:fixed;inset:0;width:100%;height:100%;z-index:6;pointer-events:none;background:#000"></canvas>');
        canvas = document.getElementById('theiaStage');
      }
      if (!theiaStage) {
        theiaStage = createTheiaStage(canvas);
        addEventListener('resize', theiaResize);
      }
      canvas.hidden = false;
      theiaStage.update(now);
    } else if (canvas) canvas.hidden = true;
    let title = document.getElementById('theiaTitle');
    if (!title) {
      document.body.insertAdjacentHTML('beforeend', '<div id="theiaTitle" aria-hidden="true" style="position:fixed;left:0;right:0;top:22%;z-index:7;pointer-events:none;text-align:center;color:#f6eee6;text-shadow:0 2px 14px rgba(0,0,0,0.75),0 0 2px rgba(0,0,0,0.6)" hidden><div style="font-size:clamp(34px,10vw,54px);font-weight:700;letter-spacing:0.12em"></div><div style="margin-top:8px;font-size:clamp(14px,3.8vw,18px);letter-spacing:0.08em;opacity:0.9"></div></div>');
      title = document.getElementById('theiaTitle');
      title.children[0].textContent = t`달의 탄생`;
      title.children[1].textContent = t`45억 년 전, 테이아 충돌`;
    }
    const ease = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
    const shown = on ? ease((now - 0.5) / 2) * (1 - ease((now - 8) / 2)) : 0;
    title.hidden = shown <= 0.001;
    title.style.opacity = String(shown);
    title.style.transform = `translateY(${(1 - shown) * 8}px)`;
  }
  function theiaResize() { theiaStage?.resize(); }
  function theiaOff() {
    const canvas = document.getElementById('theiaStage');
    if (theiaStage) {
      theiaStage.dispose();
      theiaStage = null;
      removeEventListener('resize', theiaResize);
    }
    canvas?.remove();
    document.getElementById('theiaTitle')?.remove();
  }
  // How the Solar System turns (rail.orbits): drawn by a little world of its own on a canvas
  // over the game's (render/orbitStage.js), names over what they name, a film's title.
  let orbitStage = null;
  let orbitKind = '';
  const ORBIT_WORDS = { sun: t('태양'), earth: t('지구'), moon: t('달'), ghost: t('스스로 돌지 않는다면'), here: t('태양계'), sgr: [t('궁수자리 A*'), t('질량은 태양의 400만 배 · 2만 6천 광년')], mercury: t('수성'), venus: t('금성'), mars: t('화성'), jupiter: t('목성'), saturn: t('토성'), uranus: t('천왕성'), neptune: t('해왕성'), firstDino: t('첫 공룡'), dinoGone: t('공룡이 사라짐'), pluto: t('명왕성'), charon: t('카론'), eris: t('에리스'), dysnomia: t('디스노미아'), patroclus: t('파트로클로스'), menoetius: t('메노이티오스'), ago: yearsAgo, heldIn: t('은하의 모든 별 · 기체 · 암흑물질'), dots: [t('태양을 당기는 힘 = 점 25,000개'), t('블랙홀의 몫 = 점 1개')], noHole: t('블랙홀이 없다면'), same: t('그래도 계속 돈다'), darkMatter: t('암흑물질'), hood: { sun: [t('태양계'), ''], alpha: [t('알파 센타우리'), t('4.4광년 · 태양이 셋')], trappist: [t('트라피스트-1'), t('40광년 · 지구만 한 행성 일곱')], kepler16: [t('케플러-16'), t('245광년 · 태양이 둘인 행성')], kepler452: [t('케플러-452'), t('1,800광년 · 지구의 사촌')] } };
  // How long ago, in millions of years, as the clock over the galaxy writes it.
  function yearsAgo(my) {
    if (my <= 0) return t('오늘');
    const lang = language();
    if (lang === 'en') return `${my} million years ago`;
    // Korean, Japanese and Chinese count in ten thousands (만, 万) and hundred millions (억, 億, 亿).
    const [eok, man, ago, gap] = { ko: ['억', '만', ' 년 전', ' '], ja: ['億', '万', '年前', ''], zh: ['亿', '万', '年前', ''] }[lang] ?? ['억', '만', ' 년 전', ' '];
    const big = Math.floor(my / 100), rest = (my % 100) * 100;
    return (big ? `${big}${eok}` : '') + (big && rest ? gap : '') + (rest ? `${rest}${man}` : '') + ago;
  }
  const SIDES_WORDS = { near: t('앞면'), far: t('뒷면'), seas: t('바다'), highland: t('고지대'), earth: t('지구'), earthSide: t('지구 쪽'), thin: t('얇은 겉껍질'), thick: t('두꺼운 겉껍질'), mantle: t('맨틀'), core: t('핵'), hotEarth: t('갓 생긴 뜨거운 지구'), thorium: t('토륨이 많은 곳'), spa: t('남극-에이킨 분지'), twin: t('작은 둘째 달'), change6: t('창어 6호 (2024)') };
  const SUN_WORDS = { sun: t('태양'), earth: t('지구'), core: t('핵 · 1,500만 도'), radiative: t('복사층'), convective: t('대류층'), photon: t('빛 한 알'), neutrino: t('중성미자'), start: t('17만 년 전'), stone: t('석기 시대'), leave: t('아프리카를 떠남'), farm: t('농사'), bronze: t('청동기'), today: t('오늘'), leaveAgo: t('6만 년 전'), farmAgo: t('1만 2천 년 전'), bronzeAgo: t('5천 년 전'), clock: (s) => t`${Math.floor(s / 60)}분 ${String(Math.floor(s % 60)).padStart(2, '0')}초` };
  const FIGURE_WORDS = { korea: t('한국'), japan: t('일본'), china: t('중국'), vietnam: t('베트남'), india: t('인도'), aztec: t('아즈텍 (멕시코)'), europe: t('유럽'), north: t('북유럽'), maori: t('마오리 (뉴질랜드)'), hawaii: t('하와이'), south: t('남반구에서 본 달'), seas: t('달의 바다') };
  // The names over the full-Moon course's stage (render/lunaticStage.js WORDS), in the language in use.
  const LUNATIC_WORDS = { luna: t('라틴어 루나 = 달'), belief: t('옛 믿음'), really: t('정말일까?'), earth: t('지구'), moon: t('달'), across: t('지름 1만 3천 km'), near: t('가까운 쪽: 세게'), far: t('먼 쪽: 약하게'), body: t('키 2m 남짓'), same: t('머리와 발: 거의 같은 당김'), book: t('책 한 권 (3m 위)'), moonBar: t('달'), bookBar: t('책 한 권'), times: t('달의 30배쯤'), full: t('보름달'), newMoon: t('보이지 않는 달'), samePull: t('당기는 힘은 같음'), er: t('응급실'), crime: t('범죄'), erChart: t('한 응급실 4년 · 약 15만 명'), studies: t('연구 37편'), none: t('뚜렷한 관계 없음'), births: t('출생 약 56만 건 (미국 노스캐롤라이나)'), remembered: t('기억에 남는 날'), forgotten: t('잊히는 날들'), later: t('늦게 잠듦'), earlier: t('일찍 잠듦'), daysBefore: t('보름달 3 → 5일 전'), village: t('전깃불 없는 마을'), city: t('도시'), other: t('같은 결과가 안 나온 연구도 있음'), mad: t('사람을 미치게 함: 근거 없음'), sleep: t('잠을 조금 늦춤: 그럴 수 있음') };
  // The names over the star-distance course's stage (render/parallaxStage.js WORDS).
  const PARALLAX_WORDS = { far: t('얼마나 멀까?'), leftEye: t('왼눈으로'), rightEye: t('오른눈으로'), closer: t('가까이 댈수록 크게 뜀'), gap: t('두 눈의 간격'), jumpBy: t('옮겨 보이는 정도'), sun: t('태양'), earth: t('지구'), now: t('지금'), half: t('반년 뒤'), across: t('약 3억 km'), sky: t('지구에서 본 하늘'), near: t('가까운 별'), farStars: t('먼 별들'), coin: t('200m 밖 동전의 두께'), coinNote: t('알파 센타우리가 옮겨 보이는 정도'), bessel: [t('1838년 · 베셀'), t('백조자리 61번 별')], henderson: [t('1839년 · 헨더슨'), t('알파 센타우리')], alpha: t('알파 센타우리'), dist: t('빛으로 4.37년 · 41조 km'), proxima: t('프록시마 · 4.24광년'), voyager: t('보이저 1호의 빠르기로'), years: parallaxYears, yearly: t('해마다 같은 길을 되풀이'), gaia: t('가이아 · 별 10억 개 넘게'), same: t('실제 밝기가 같은 촛불'), dim: t('멀수록 어둡게 보임'), cepheid: t('세페이드'), lightCurve: t('밝기가 오르내림'), leavitt: t('1912년 · 헨리에타 리빗'), slow: [t('천천히 오르내림'), t('실제로 더 밝음')], fast: [t('빨리 오르내림'), t('실제로 더 어두움')], ruler: t('눈금: 가까운 세페이드의 시차'), hubble: t('허블 · 1925년'), andromeda: t('안드로메다 · 약 250만 광년'), other: t('우리 은하 밖의 다른 은하') };
  // The names over the gold course's stage (render/goldStage.js WORDS).
  const GOLD_WORDS = { where: t('이 금은 어디에서 왔을까?'), ore: t('땅에서 캐지만, 우주에서 만들어진 금'), inStars: t('별 속: 가벼운 원자를 붙여 무겁게'), iron: t('철'), stops: t('철에서 멈춤'), gold: t('금'), far: t('보통의 별로는 닿지 않음'), neutrons: t('훨씬 더 엄청난 곳이 필요'), nucleus: t('원자핵'), neutronStar: t('중성자별 · 도시만 한 크기, 태양보다 무거움'), collide: t('부딪히며 중성자 많은 물질이 튀어나옴'), year: t('2017년 · 1억 3천만 광년'), ngc: t('은하 NGC 4993의 빛 (NASA 스피처)'), waves: t('중력파가 먼저'), light: t('곧 빛이'), matched: t('빛의 색과 변화: 무거운 원자가 생겼다는 예상과 맞음'), spectrum: t('빛의 띠'), cloud: t('태양계가 태어난 구름 · 46억 년 전'), older: t('금은 그보다 훨씬 전에'), rare: t('드문 별의 폭발도 보탰을지 모름'), core: t('금 대부분은 녹은 철과 함께 한가운데로'), surface: t('우리가 캐는 금: 겉에 남은 금, 운석이 실어 온 금?'), olderThanEarth: t('지구보다 오래된 금') };
  // The names over the same-way course's stage (render/sameWayStage.js WORDS).
  const SAME_WAY_WORDS = { above: t('북쪽 위에서 본 태양계'), anti: t('모두 시계 반대 방향'), side: t('옆에서 보면'), plane: t('거의 한 평면'), cloud: t('46억 년 전 · 천천히 도는 구름'), collapse: t('오그라들수록 빨리 돎'), skater: t('팔을 붙이면 더 빨리'), flat: t('옆으로는 덜 줄고, 부딪히며 납작하게'), disc: t('납작한 원반'), sun: t('가운데: 태양'), clump: t('알갱이 → 덩어리 → 행성'), gas: t('목성 · 토성: 가스도 끌어모음'), oneWay: t('한 원반에서, 한 방향으로'), hltau: t('HL 타우리 · 약 450광년'), alma: 'ALMA (ESO/NAOJ/NRAO)', gaps: t('어두운 틈: 행성이 지나간 자리?'), venus: t('금성: 거꾸로 자전'), uranus: t('천왕성: 거꾸로, 누운 채 자전'), orbit: t('공전 방향은 같음'), why: t('까닭: 큰 충돌? 두꺼운 대기? 아직 모름'), mark: t('모두 한 구름에서 태어난 흔적') };
  // The names over the spinning-wheel course's stage (render/spinGravityStage.js WORDS).
  const SPIN_GRAVITY_WORDS = { ask: t('돌리기만 하면 중력이 생길까?'), float: t('떠 있는 까닭: 정거장과 함께 떨어지는 중'), floor: t('바깥 테두리 안쪽 면 = 바닥'), straight: t('몸은 곧장 가려 함'), push: t('바닥이 안쪽으로 밀어 꺾어 줌'), earth: t('지구'), ship: t('도는 바퀴'), holds: t('바닥이 받쳐 줌'), same: t('발바닥에 같은 느낌'), down: t('바깥쪽 = 아래'), up: t('가운데 = 위'), middle: t('한가운데: 바닥으로 끌려가지 않음'), together: t('바닥에 닿아 함께 돌아야 무게'), small: t('지름 100m · 1분에 4바퀴'), ball: t('던진 공이 휘어 보임'), dizzy: t('고개를 돌리면 어지러울 수도'), big: t('지름 450m · 1분에 2바퀴'), gemini: t('1966년 · 제미니 11호와 아제나'), tether: t('약 30m 줄로 이어 함께 돎'), weak: t('아주 약한 인공중력'), torus: t('1975년 · 지름 1.8km, 1만 명이 사는 바퀴'), ames: t('NASA 에임스 · 릭 귀디스 그림'), still: t('오늘의 우주인: 여전히 둥둥'), yes: t('도는 바닥이 받쳐 주면 된다'), slower: t('크게 만들수록 천천히 돌아도 됨') };
  // The names over the Pluto course's stage (render/plutoStage.js WORDS).
  const PLUTO_WORDS = { tombaugh: t('1930 · 클라이드 톰보 (24살)'), ninth: t('명왕성: 아홉 번째 행성'), years: t('1930 → 2006: 76년'), guess: t('처음 추정: 지구만큼 무거울까?'), lighter: t('잴수록 더 가볍다'), earth: t('지구'), moon: t('달'), pluto: t('명왕성'), charon: t('카론'), weight: t('무게: 지구의 약 500분의 1'), neptune: t('해왕성'), inner: t('1979 → 1999: 해왕성보다 안쪽'), belt: t('1992 → 해왕성 너머 얼음 천체들'), eris: t('에리스 (2005)'), heavier: t('에리스가 조금 더 무겁다'), vote: t('2006 · 국제천문연맹'), rule1: t('① 태양을 돈다'), rule2: t('② 스스로 당기는 힘으로 둥글다'), rule3: t('③ 제 길에서 가장 힘센 천체'), icy: t('제 길의 얼음 천체들'), dwarf: t('왜소행성'), ceres: t('세레스'), line: t('작아서가 아니라, 기준이 생겨서'), nh: t('2015 · 뉴호라이즌스호'), heart: t('하트 무늬 (톰보 지역)'), alive: t('얼음이 흐르고 바뀌는 세계'), ashes: t('뉴호라이즌스호 · 톰보의 유골 일부'), past: t('명왕성을 찾은 사람, 명왕성 곁으로') };
  // The names over the moon-illusion course's stage (render/moonIllusionStage.js WORDS).
  const MOON_ILLUSION_WORDS = { ask: t('달이 정말 커진 걸까?'), same: t('사진으로 재면 거의 같은 크기'), smaller: t('지평선의 달, 겉보기 지름은 오히려 약 1.6% 작음'), low: t('지평선의 달'), high: t('머리 위의 달'), nearer: t('머리 위의 달이 약 6,300km 가까움'), under2: t('약 1.6% 차이, 눈으로는 알기 어려움'), earth: t('지구'), you: t('나'), finger: t('새끼손가락 끝 하나로 가려짐'), illusion: t('달 착시'), looks: t('보이는 크기'), real: t('실제 크기'), old: t('2,300년도 더 된 수수께끼'), people: t('아리스토텔레스 · 프톨레마이오스'), dome: t('둥근 지붕?'), bowl: t('우리가 느끼는 하늘: 납작한 그릇'), farther: t('지평선 쪽이 더 멀게 느껴짐'), sameAngle: t('눈에 같은 크기로 비침'), feltFar: t('더 멀다고 느끼면 더 크게'), things: t('견줄 것: 건물, 나무'), empty: t('둘레는 텅 빈 하늘'), rings: t('가운데 원은 둘 다 같은 크기'), tube: t('대롱으로 달만 보면'), less: t('착시가 줄어들기도'), unsolved: t('아직 다투는 중'), sun: t('지평선의 태양'), stars: t('지평선 가까운 별자리'), also: t('같은 착시'), photo: t('같은 배율로 찍어 견주기'), almost: t('크기는 거의 같음') };
  // The names over the sea water course's stage (render/oceanStage.js WORDS).
  const OCEAN_WORDS = { sea70: t('지구 겉면의 70%가 바다'), earthPhoto: t('지구 · NASA 블루 마블'), magma: t('46억 년 전 · 녹은 바위의 지구'), theia: t('테이아와의 충돌'), noSea: t('바다가 있을 수 없음'), where: t('물은 어디에서 왔을까?'), inRocks: t('첫째 생각: 바위 속의 물'), water: t('물'), hydrogen: t('물을 만드는 재료'), steam: t('화산의 김이 비가 되어'), fromSpace: t('둘째 생각: 소행성과 혜성이 날라 옴'), whileGrowing: t('지구가 자라는 동안이나 그 뒤에'), fingerprint: t('물의 "지문"'), light: t('보통 물'), heavy: t('조금 무거운 물'), share: t('무거운 물의 비율'), sea: t('지구 바다'), comet: t('혜성 67P'), cometNote: t('2014년 로제타 · 그 뒤 다시 잰 값은 엇갈림'), bennu: t('소행성 베누의 돌 · 2023년 지구로'), meteorite: t('탄소 품은 소행성의 운석'), close: t('바다와 비슷함'), times3: t('약 3배'), rocks: t('지구가 모은 바위 덩어리'), asteroids: t('소행성 · 혜성'), howMuch: t('얼마씩 보탰는지는 아직 논쟁 중'), zircon: t('44억 년 전의 돌 알갱이'), zirconNote: t('물과 바위가 만난 흔적'), open: t('아직 다 풀리지 않은 물음') };
  // The names over the expanding universe course's stage (render/expansionStage.js WORDS).
  const EXPANSION_WORDS = { growing: t('우주가 커진다면, 무엇 속으로?'), deepfield: t('허블 울트라 딥 필드 · 은하 약 1만 개'), hubble: t('1929년 · 허블'), farther: t('멀수록 더 빨리 멀어짐'), empty: t('빈 곳?'), notThis: t('이렇게 퍼지는 것이 아닙니다'), blowUp: t('풍선을 불면'), dotsStay: t('점은 제자리, 사이의 고무가 늘어남'), fartherFaster: t('멀수록 더 빨리 멀어짐'), anyDot: t('어느 점에서 보아도 같음'), noCentre: t('중심이 없음'), flat: t('2차원 세상: 앞뒤와 좌우만'), noEdge: t('끝도 가장자리도 없음'), back: t('계속 가면 제자리로'), notThere: t('안과 밖: 그 세상에 없는 방향'), skin: t('겉면만이 세상'), galaxy: t('은하'), oneGalaxy: t('점 하나 = 은하 하나'), coin: t('동전은 커지지 않음'), starsStay: t('은하 안의 별들 사이도 그대로'), inGalaxy: t('은하 안의 별들'), gravityHolds: t('중력이 붙잡아 떨어지지 않음'), solarBody: t('태양계도, 우리 몸도 그대로'), milkyWay: t('우리 은하'), andromeda: t('안드로메다 은하'), closer: t('오히려 다가오는 중'), andromedaFar: t('약 250만 광년'), us: t('우리'), seen: t('볼 수 있는 우주'), across: t('지름 약 930억 광년'), unknown: t('그 너머: 아직 아무도 모름'), nothing: t('무엇 속으로도 아니다') };
  // The names over the Moon liftoff course's stage (render/liftoffStage.js WORDS).
  const LIFTOFF_WORDS = { saturn: t('새턴 5호'), saturnSize: t('높이 110m · 약 2,900톤'), eagle: t('이글의 윗부분'), eagleSize: t('높이 약 3.8m · 약 5톤'), zoom: t('크게 본 모습'), why: t('600배 가벼운데 어떻게?'), earth: t('지구'), moon: t('달'), pull: t('당기는 힘'), sixth: t('지구의 6분의 1'), orbitEarth: t('지구 궤도: 초속 약 7.8km'), orbitMoon: t('달 궤도: 초속 약 1.7km'), loss: t('공기와 중력에 잃는 몫'), over9: t('초속 9km 넘게'), payload: t('짐'), fuel: t('연료'), fuelForFuel: t('연료를 들어 올릴 연료'), moonNeeds: t('달에서 떠날 때'), earthNeeds: t('지구에서 떠날 때'), share: t('무게의 약 90%가 연료'), stage1: t('1단'), stage2: t('2단'), stage3: t('3단'), crew: t('세 사람이 탄 곳'), noAir: t('공기가 없음'), smooth: t('공기를 가르는 매끈한 몸'), boxy: t('각진 몸 그대로'), path: t('잠깐 오른 뒤 옆으로'), columbia: t('컬럼비아'), load: t('두 사람 + 월석 약 22kg'), meet: t('달 궤도에서 만남'), brake: t('공기가 브레이크'), homeEngine: t('돌아오는 엔진: 컬럼비아의 기계선'), tons: t('2,900톤'), fiveTons: t('5톤') };
  // The names over the Milky Way course's stage (render/milkyBandStage.js WORDS).
  const MILKY_BAND_WORDS = { ours: t('우리 은하'), manyStars: t('하나하나 보이지 않는 수많은 별의 빛'), all: t('왜 사방에 고르게 보이지 않을까?'), alsoOurs: t('띠 바깥의 별들도 대부분 우리 은하'), across: t('지름 약 10만 광년'), flat: t('별이 많이 모인 납작한 원반'), you: t('우리'), along: t('옆으로: 별이 끝없이'), up: t('위로: 금방 밖'), ring: t('하늘을 한 바퀴 두른 띠'), seen: t('보이는 하늘'), ground: t('땅 아래: 지구 반대편 하늘'), arch: t('지평선에서 지평선으로'), sun: t('태양'), centre: t('은하 중심'), far: t('2만 6천 광년'), toCentre: t('중심 쪽: 별이 빽빽'), toEdge: t('가장자리 쪽: 별이 드묾'), summer: t('여름밤 · 궁수자리 쪽'), winter: t('겨울밤 · 오리온 쪽'), thicker: t('넓고 밝음'), thinner: t('더 희미함'), dust: t('먼지가 별빛을 가림'), edgeOn: t('원반을 따라 바라본 모습'), drawn: t('관측으로 짐작해 그린 모습'), noPhoto: t('밖에서 찍은 사진: 아직 없음') };
  function parallaxYears(n) {
    const lang = language();
    const s = n.toLocaleString({ ko: 'ko-KR', ja: 'ja-JP', zh: 'zh-CN' }[lang] ?? 'en-US');
    return lang === 'en' ? `${s} years` : lang === 'ja' || lang === 'zh' ? `${s}年` : `${s}년`;
  }
  const AURORA_WORDS = { solarWind: t('태양풍'), sun: t('태양'), earth: t('지구'), field: t('자기장'), oval: t('오로라 고리'), km: 'km', oxygen: t('산소'), nitrogen: t('질소'), green: t('초록'), red: t('빨강'), violet: t('보라 · 분홍'), knocked: t('부딪혀 빛을 잃음'), waiting: t('빛을 내기까지 기다리는 중'), korea: t('한국'), north: t('북쪽'), horizon: t('지평선'), seen: t('높은 곳이 먼저 보임'), jupiter: t('목성'), jupiterNote: t('자외선 사진에 색을 입힘'), mars: t('화성'), marsNote: t('하늘 전체가 엷은 초록'), redWait: t('2분 가까이'), greenWait: t('1초 안'), violetWait: t('곧바로'), high: t('높은 곳'), middle: t('가운데'), low: t('낮은 곳'), thin: t('공기가 드묾'), some: t('조금 붐빔'), thick: t('빽빽함') };
  // The names over the spacesuit course's stage (render/spacesuitStage.js WORDS).
  const SPACESUIT_WORDS = { white: t('우주선 밖에서 일할 때: 하얀 우주복'), orange: t('발사와 귀환 때: 주황 우주복'), hot: t('햇빛 쪽: 120°C쯤'), cold: t('그늘: 영하 160°C쯤'), bounce: t('하얀색: 햇빛을 튕겨 낸다'), soak: t('검은색: 햇빛을 머금는다'), seen: t('까만 우주에서 잘 보이는 하얀색'), shepard: t('1971 · 아폴로 14호 선장 앨런 셰퍼드'), stripes: t('아폴로 13호부터: 선장은 빨간 줄'), mate: t('동료'), leak: t('공기가 새도 몸을 지키는 옷'), inner: t('우주선 안: 햇빛 걱정은 덜하다'), found: t('구조할 때 잘 보여야 한다'), sea: t('비상 탈출, 바다에 내린 뒤'), intl: t('국제 오렌지'), shuttle: t('1988 → 2011 · 우주왕복선의 호박 옷'), artemis: t('2026 · 아르테미스 2호 승무원'), soyuz: t('소유스'), spacex: t('스페이스X'), artemisShort: t('아르테미스'), sun: t('햇빛을 이기려고'), rescue: t('바다에서 찾기 쉬우려고') };
  // The names over the Face on Mars course's stage (render/cydoniaStage.js WORDS).
  const CYDONIA_WORDS = { viking: t('1976 · 바이킹 1호 궤도선'), cydonia: t('화성 북쪽 · 시도니아'), face: t('크기 약 2km'), looks: t('사람 얼굴?'), nasa: t('NASA: 그림자가 만든 눈, 코, 입'), alien: t('외계 문명의 조각?'), sun10: t('해 높이 약 10도'), longShadow: t('긴 그림자'), hollow: t('움푹한 곳은 까맣게'), dots: t('사진을 보내다 생긴 검은 점'), pixel: t('한 점 ≈ 50m'), blurry: t('자잘한 생김새는 뭉개짐'), mgs: t('1998 · 마스 글로벌 서베이어'), sharper: t('약 10배 더 선명하게'), otherLight: t('해가 비추는 방향도 달랐다'), rough: t('울퉁불퉁한 비탈'), y2001: t('2001 → 한 점 약 2m'), hirise: t('2007 · 화성 정찰 궤도선'), plain: t('평범한 언덕'), hills: t('꼭대기가 평평한 언덕들'), worn: t('깎이고 무너지며 남은 언덕'), dotsLine: t('점 두 개 + 선 하나'), faceSeen: t('눈과 입처럼 놓이면 얼굴로'), pareidolia: t('파레이돌리아'), socket: t('콘센트'), moon: t('달의 무늬'), maker: t('빛과 그림자 · 흐린 사진 · 우리 눈') };
  // The names over the space station's oxygen course's stage (render/issOxygenStage.js WORDS).
  const ISS_OXYGEN_WORDS = { iss: t('국제우주정거장'), seven: t('보통 약 7명'), noWindow: t('창문을 열 수 없는 곳'), brought: t('지구에서 실어 온 산소'), spare: t('모자랄 때를 위한 몫'), made: t('정거장에서 직접 만든 산소'), mostly: t('대부분은 이쪽'), water: t('물'), oxygen: t('산소'), hydrogen: t('수소'), power: t('전기'), electrolysis: t('물 전기 분해'), panels: t('태양 전지판 → 전기'), us: t('미국 쪽 · 산소 발생 장치'), ru: t('러시아 쪽 · 엘렉트론'), shipped: t('지구에서 실어 오는 물'), heavy: t('무겁고 귀하다'), used: t('쓴 물'), again: t('되살린 물'), breath: t('내쉰 숨'), sweat: t('땀'), damp: t('공기 속 습기를 모으는 장치'), wrs: t('물 회수 장치'), steps: t('증발 → 여러 번 거르기 → 마실 물'), pctOf: t('2023 · 미국 쪽에서 모은 물'), pctMade: t('되살린 물'), drink: t('되살린 물로 건배 (2009)'), toDrink: t('마시는 물'), toO2: t('산소를 만드는 물'), loopSweat: t('땀 · 오줌'), loopWater: t('되찾은 물'), loopO2: t('산소'), loopBreath: t('숨'), co2: t('이산화탄소'), co2Piles: t('닫힌 방에는 쌓인다'), co2Out: t('빼내는 장치'), candle: t('산소 양초'), candleHow: t('불꽃이 아니라 화학 반응으로'), backup: t('고장 날 때를 위한 비상 산소'), moon: t('달'), mars: t('화성'), reuse: t('물과 공기를 되살리는 기술'), last: t('할 수 있는 만큼 되살려 쓴다'), twist: t('땀과 오줌에서 온 산소') };
  // The names over the Mars sunset course's stage (render/marsSunsetStage.js WORDS).
  const MARS_SUNSET_WORDS = { earth: t('지구'), mars: t('화성'), day: t('낮'), sunset: t('노을'), curiosity: t('큐리오시티 · 2015년 4월'), gale: t('게일 크레이터의 해 질 녘'), sunlight: t('햇빛 = 여러 색이 섞인 빛'), air: t('공기'), blueAll: t('파란빛은 사방으로'), blueSky: t('맑은 낮의 파란 하늘'), noonPath: t('한낮: 짧은 길'), duskPath: t('해 질 녘: 긴 길'), redLeft: t('파란빛은 흩어지고 붉은빛이 남는다'), pressure: t('땅의 기압'), earthBar: t('지구 1'), marsBar: t('화성 · 100분의 1도 안 된다'), fineDust: t('밀가루처럼 고운 먼지'), rust: t('녹슨 쇠 빛깔'), pathfinder: t('패스파인더가 본 한낮 (1997)'), orangeSky: t('누런 주황빛 낮 하늘'), spread: t('노란빛 · 붉은빛은 하늘 곳곳으로'), grain: t('먼지 알갱이'), wide: t('노랑 · 빨강: 넓게'), narrow: t('파랑: 가던 쪽에 가깝게'), spirit: t('스피릿 · 2005년'), glow: t('해 둘레의 파란 빛무리'), sunEarth: t('지구에서 본 해'), sunMars: t('화성에서 본 해'), twoThirds: t('지름 3분의 2쯤'), twilight: t('해 진 뒤, 길게는 2시간'), insight: t('인사이트 · 2019년'), howHigh: t('노을로 먼지의 높이를 잰다'), someday: t('언젠가, 화성의 파란 노을') };
  // The names over the Sun colour course's stage (render/sunColorStage.js WORDS).
  const SUN_COLOR_WORDS = { drawn: t('그림 속 태양'), fromSpace: t('우주에서 본 태양'), iss: t('국제우주정거장 · 2009년 11월'), whiteSun: t('하얗게 빛나는 태양'), colors: t('여러 색의 빛'), mixed: t('함께 들어오면 흰빛'), rainbow: t('물방울이 나눈 햇빛의 색'), airTop: t('우주에서 본 지구의 공기'), blueAll: t('파란빛은 사방으로'), noon: t('한낮의 높은 태양: 흰색에 가깝다'), highPath: t('높은 태양: 짧은 길'), lowPath: t('낮은 태양: 긴 길'), yellowRed: t('파란빛이 더 흩어져 노랗거나 붉게'), sunsetSea: t('바다의 해넘이'), paper: t('햇빛 아래 흰 종이'), white: t('대체로 하얗다'), apollo: t('아폴로 12호 · 1969년 11월'), moonSky: t('검은 하늘의 흰 태양'), hubble: t('허블이 찍은 오메가 센타우리'), hot: t('더 뜨거운 별: 푸른빛'), cool: t('덜 뜨거운 별: 붉은빛'), dwarf: t('"황색 왜성"'), notYellow: t('이름일 뿐, 노랗게 보인다는 뜻은 아니다'), visible: t('눈에 보이는 빛으로 찍은 태양 · SDO'), unseen: t('눈에 안 보이는 빛에 입힌 색'), sdo: t('태양 관측 위성 SDO'), fromSun: t('그 빛도 태양에서 왔다') };
  // The names over the shooting-star course's stage (render/meteorStage.js WORDS).
  const METEOR_WORDS = { perseids15: t('페르세우스 유성우 · 2015년 8월'), wish: t('소원을 비는 순간'), howBig: t('이 빛을 낸 알갱이는?'), sand: t('모래알 · 약 1mm'), pebble: t('작은 자갈 · 약 1cm'), finger: t('손가락 끝'), alsoMeteor: t('이만 해도 별똥별이 된다'), garan: t('우주정거장에서 내려다본 별똥별 · 2011년 8월'), notStar: t('별이 아니라 우주의 부스러기'), neowise: t('네오와이즈 혜성 · 2020년 7월'), dustTail: t('먼지 꼬리'), sun: t('태양'), comet: t('혜성'), dustTrail: t('혜성이 남긴 먼지 길'), earthOrbit: t('지구가 도는 길'), shower: t('여기를 지날 때 유성우'), composite: t('페르세우스 유성우 · 여러 장을 겹친 사진'), perseids21: t('페르세우스 유성우 · 2021년 8월'), swiftTuttle: t('스위프트-터틀 혜성이 남긴 먼지'), fast: t('아주 빠르다'), bullet: t('총알 · 초속 약 1km'), meteorSlow: t('별똥별 · 초속 11km'), meteorFast: t('별똥별 · 초속 72km'), times: t('10배 → 70배'), everest: t('에베레스트 · 9km'), plane: t('여객기 · 10km'), glowBand: t('별똥별이 빛나는 곳 · 100km쯤'), iss: t('우주정거장 · 약 400km'), ground: t('땅'), grain: t('알갱이'), hotGas: t('알갱이에서 나온 뜨거운 기체'), air: t('둘레의 공기도 함께 빛난다'), far: t('수백 km 떨어진 곳에서도 보인다'), fireball: t('화구(fireball) · 미국 애리조나 키트피크 천문대'), brighter: t('드물게는 보름달보다 밝다'), kelly: t('우주정거장에서 본 별똥별 · 2015년 8월'), tons: t('날마다 수십 톤'), spherules: t('녹았다 굳은 미세 운석 · 현미경 사진'), tiny: t('0.3mm'), gutter: t('도시 지붕의 빗물받이에서도'), maybe: t('어쩌면 모래알 하나') };
  // The names over the twinkling-star course's stage (render/twinkleStage.js WORDS).
  const TWINKLE_WORDS = { twinkle: t('반짝반짝'), why: t('왜 반짝일까?'), star: t('별'), steady: t('별빛은 대체로 꾸준하다'), brightness: t('밝기'), air: t('지구의 공기'), eye: t('우리 눈'), notStar: t('반짝임은 여기서 생긴다'), warm: t('따뜻한 공기'), cold: t('찬 공기'), mixing: t('쉬지 않고 뒤섞인다'), bent: t('지날 때마다 조금씩 꺾인다'), mirage: t('뜨거운 도로 위의 아지랑이'), same: t('비슷한 일'), ground: t('땅 가까이'), jet: t('하늘 높이 · 10km쯤'), many: t('높이마다 흔들리는 공기'), flicker: t('밝아졌다 어두워졌다'), colors: t('색도 잠깐씩 바뀐다'), point: t('너무 멀어 한 점'), shows: t('조금만 흔들려도 티가 난다'), starPoint: t('별 · 한 점'), planetDisc: t('행성 · 작은 원반'), fill: t('흔들림이 서로를 메운다'), overhead: t('머리 위: 짧은 길'), horizon: t('지평선 쪽: 길고 비스듬한 길'), more: t('더 반짝인다'), highWind: t('하늘 높이 부는 센 바람'), iss: t('우주정거장에서 본 별밤 · 2016년'), noTwinkle: t('공기가 만드는 반짝임이 없다'), hubble: t('허블 우주망원경 · 1990년 4월 우주로'), aboveAir: t('공기 위에서 보려고'), laser: t('칠레의 큰 망원경이 쏜 레이저 · ESO'), fakeStar: t('90km쯤 높이에 가짜 별'), before: t('바로잡기 전'), after: t('바로잡은 뒤'), neptune: t('해왕성 · ESO 망원경'), perSecond: t('1초에 1,000번쯤 재어 거울을 바꾼다'), madeByAir: t('반짝임은 공기가 만든다') };
  // The names over the Moon-probe course's stage (render/moonProbesStage.js WORDS).
  const MOON_PROBES_WORDS = { luna1: t('루나 1호 · 1959년 1월'), missed: t('달을 빗나가 곁을 지나갔다'), luna2: t('루나 2호 · 1959년 9월'), hit: t('다른 천체에 처음 닿은 물건'), luna3: t('루나 3호가 찍은 달 뒷면 · 1959년 10월'), farSide: t('지구에서는 볼 수 없는 쪽'), luna9model: t('루나 9호 · 박물관 모형'), luna9photo: t('달 땅에서 찍은 첫 사진 · 1966년 2월'), softLanding: t('처음으로 무사히 내렸다'), sink: t('먼지에 푹 빠질까?'), firm: t('착륙선을 받칠 만큼 단단했다'), surveyor: t('서베이어 3호와 아폴로 12호 우주인'), scout: t('아폴로가 내릴 땅을 미리 살폈다'), apollo11: t('아폴로 11호 착륙선 · 1969년 7월'), firstStep: t('처음으로 달에 발을 디뎠다'), sixSites: t('1969 → 1972 · 여섯 번 내렸다'), twelve: t('달 위를 걸은 사람 · 열두 명'), lunokhod: t('루노호트 1호 · 박물관의 같은 모델'), firstRover: t('1970년 · 지구에서 조종한 첫 로버'), quiet: t('한동안 뜸했다'), back: t('1990년대 · 일본과 미국이 다시'), lro: t('아폴로 11호 자리 · 달 정찰 궤도선'), traces: t('착륙선 아랫부분과 발자국 길'), change4: t('창어 4호 · 달 뒷면 · 2019년 1월'), firstFar: t('처음으로 뒷면에 내렸다'), earth: t('지구'), relay: t('중계 위성'), noEarth: t('뒷면에서는 지구가 안 보인다'), relayFirst: t('중계 위성을 먼저 띄웠다'), danuri: t('다누리 · 2022년 달 궤도에'), koreaFirst: t('한국의 첫 달 궤도선'), chandrayaan: t('찬드라얀 3호 착륙선 · 2023년 8월'), southPole: t('남극'), site: t('착륙한 곳'), south69: t('남위 69도쯤'), southmost: t('그때까지 가장 남쪽'), sun: t('햇빛'), shadow: t('늘 그늘진 구덩이'), ice: t('얼음이 있을 수 있다'), base: t('앞으로 기지를 세울 후보'), step1: t('1959 · 부딪히다'), step2: t('1966 · 내려앉다'), step3: t('1969 · 사람이 걷다'), step4: t('이제 · 다시 사람을') };
  // The names over the Mars-probe course's stage (render/marsProbesStage.js WORDS).
  const MARS_PROBES_WORDS = { earth: t('지구'), mars: t('화성'), years: t('1960 → 1996'), halfFailed: t('절반 넘게 실패'), mariner4: t('마리너 4호가 찍은 화성 · 1965년 7월'), firstClose: t('처음으로 가까이서 찍었다'), dream: t('꿈꾸던 화성 · 운하와 숲'), real: t('실제로는 구덩이 많은 메마른 땅'), orbit: t('마리너 9호 · 1971년 · 첫 궤도선'), olympus: t('마리너 9호가 찍은 올림푸스 화산'), volcano: t('거대한 화산과 협곡을 찾았다'), mars3: t('마스 3호 · 1971년 12월'), signal: t('신호'), cut: t('약 20초 만에 끊겼다'), vikingFirst: t('바이킹 1호의 첫 사진 · 1976년 7월'), vikingColor: t('바이킹 1호의 첫 컬러 사진'), sixYears: t('6년 넘게 일했다'), pathfinder: t('패스파인더 · 1997년 7월'), bounce: t('에어백에 싸여 통통 튀며 내렸다'), rover: t('소저너'), sojourner: t('소저너와 바위 요기 · 1997년'), microwave: t('전자레인지만 한 첫 로버'), opportunity: t('오퍼튜니티가 찍은 자기 모습 · 2004년'), ninety: t('쌍둥이 로버 · 목표는 90일'), goal: t('목표 90일'), fifteen: t('2004 → 2018 · 15년 가까이'), water: t('옛날 물이 있었던 흔적을 찾았다'), skyCrane: t('큐리오시티의 하늘 크레인 · 상상도'), car: t('2012년 · 자동차만 한 로버'), curiosity: t('큐리오시티 · 샤프 산의 비탈'), climbing: t('지금도 오르며 물의 흔적을 살핀다'), percy: t('퍼서비어런스 · 2021년 2월'), samples: t('흙과 돌을 통에 담아 모은다'), ingenuity: t('작은 헬리콥터 인저뉴어티'), flight: t('다른 행성에서 첫 동력 비행 · 2021년 4월'), zhurong: t('주룽과 착륙선 · 2021년 5월'), second: t('로버를 굴린 두 번째 나라 · 중국'), working: t('지금도 일하는 로버와 궤도선'), nobody: t('사람은 아직 아무도 가지 못했다') };
  // The names over the space-colour course's stage (render/spaceColorStage.js WORDS).
  const SPACE_COLOR_WORDS = { years: t('{}년째'), webbPhoto: t('제임스 웹의 사진 · 2026년 10월'), sameColor: t('눈으로 보아도 이런 색일까?'), eye: t('사람 눈'), webb: t('웹'), visible: t('보이는 빛'), infrared: t('적외선'), unseen: t('사람 눈에 안 보이는 빛'), webbIr: t('웹은 적외선으로 본다'), beyondRed: t('빨강 바깥'), rainbowIr: t('무지개의 빨강 바깥에 있는 빛'), thermometer: t('이마 체온계도 적외선으로 잰다'), noColor: t('찍은 그대로는 눈에 보이는 색이 없다'), painted: t('과학자들이 색을 입힌다'), nearIr: t('덜 먼 적외선'), farIr: t('더 먼 적외선'), key: t('덜 먼 것은 파랗게, 더 먼 것은 빨갛게'), bowOrder: t('무지개 순서 그대로'), notDeco: t('꾸며 낸 장식이 아니다'), carried: t('보이지 않는 빛을 읽기 쉽게 옮긴 것'), hubble: t('허블'), nircam: t('웹 근적외선'), miri: t('웹 중적외선'), samePlace: t('용골자리 성운의 같은 곳 · 2026년 10월'), catHead: t('고양이 머리라 불리는 먼지 기둥'), far: t('지구에서 약 7,500광년'), cat: t('고개를 돌린 고양이 같은 기둥'), sevenLy: t('약 7광년'), pillarLong: t('기둥 길이 약 7광년'), lightSeven: t('빛도 끝에서 끝까지 약 7년'), carina: t('용골자리 성운 · 약 300광년'), milkyWay: t('우리 은하 · 약 10만 광년'), dot: t('용골자리 성운은 그 안의 작은 점'), shrink: t('우리 은하를 지구만 하게 줄이면'), m900: t('약 900m'), pitches: t('기둥은 축구장 아홉 개쯤'), hubbleNear: t('허블 · 사람 눈에 가까운 빛'), brown: t('짙은 갈색 먼지 덩어리'), oxygen: t('산소'), hydrogen: t('수소'), sulfur: t('황'), chosen: t('내는 빛을 골라 색으로 나타냈다'), through: t('적외선은 먼지를 더 잘 지나온다'), inside: t('기둥 속 모양과 가려졌던 별들'), nakedEye: t('맨눈으로 보면'), smudge: t('희미한 얼룩일 뿐'), carriedColor: t('보이지 않는 빛을 옮긴 색'), seeUnseen: t('눈으로 못 보는 우주를 본다') };
  // The names over the galaxy-count course's stage (render/galaxyCountStage.js WORDS).
  const GALAXY_COUNT_WORDS = { n1: t('1'), n1e8: t('1억'), n1e11: t('1,000억'), n2e12: t('2조'), n1Big: t('1개'), n1e8Big: t('1억 개'), n1e11Big: t('1,000억 개'), n2e12Big: t('2조 개'), milky: t('은하수 · 우리 은하를 안에서 본 모습'), whole: t('100년 전: 이것이 우주의 전부?'), onlyOne: t('우리 은하 하나뿐?'), others: t('다른 은하도 있을까?'), debate: t('천문학자들의 다툼'), andromeda: t('안드로메다'), clouds: t('소용돌이 모양의 흐릿한 구름'), ourGalaxy: t('우리 은하'), inside: t('안에?'), outside: t('훨씬 먼 바깥에?'), where: t('이 구름은 어디에 있을까?'), shapley: t('섀플리'), curtis: t('커티스'), saysIn: t('우리 은하 안'), saysOut: t('다른 은하'), year1920: t('1920년 · 공개 토론'), noAnswer: t('결론은 나지 않았다'), hubble: t('에드윈 허블'), plate: t('1923년 허블의 사진판 · "VAR!"'), varStar: t('밝기가 규칙적으로 바뀌는 별'), period: t('바뀌는 주기'), trueBright: t('주기로 진짜 밝기를 안다'), distance: t('그래서 거리를 잴 수 있다'), farOut: t('우리 은하보다 훨씬 멀다'), another: t('바깥에 있는 또 하나의 은하'), oneOfMany: t('우리 은하는 그중 하나'), countless: t('셀 수 없이 많은 은하'), y1934: t('1934년 · 망원경이 닿는 우주'), y1980: t('1980년 무렵 · 망원경이 좋아질수록'), hdf: t('허블 딥 필드 · 1995년 · 열흘 동안'), hdfCount: t('은하 약 3,000개'), y2016: t('2016년 · 너무 흐린 작은 은하까지 셈한 어림'), webb: t('제임스 웹의 첫 딥 필드 · 2022년 7월'), fainter: t('더 멀고 더 흐린 은하들'), patch: t('좁은 하늘 한 점'), spread: t('온 하늘로 넓혀 셈한다'), depends: t('어디까지 세느냐에 따라 다르다'), then: t('100년 전: 하나뿐인가?'), now: t('지금: 적어도 수천억 개') };
  // The names over the sun-siblings course's stage (render/sunSiblingsStage.js WORDS).
  const SUN_SIBLINGS_WORDS = { sun: t('태양'), alone: t('혼자 태어났을까?'), together: t('46억 년 전, 다른 별들과 함께'), orion: t('오리온 성운 · 지금도 별이 태어나는 곳'), groups: t('별은 무리 지어 태어난다'), pleiades: t('플레이아데스 별무리'), stillTogether: t('함께 태어나 아직 모여 있는 별들'), siblings: t('형제 별들'), manySiblings: t('많은 형제 별과 함께 태어났을 것'), allende: t('아옌데 운석 · 1969년 멕시코에 떨어짐'), traces: t('태양계가 갓 태어날 무렵의 흔적'), heavy: t('가까운 무거운 별?'), oneView: t('그런 해석도 있다'), crowded: t('태양 둘레는 다른 별들로 붐볐다?'), centre: t('은하 중심'), apart: t('별무리는 시간이 지나며 풀어진다'), laps: t('태양은 은하를 약 20바퀴'), gaiaSky: t('가이아가 그린 우리 은하의 별들'), where: t('수천억 개 별 사이에서 어떻게 찾을까?'), sunLight: t('태양의 빛'), sibLight: t('형제 후보의 빛'), makeup: t('첫째 단서: 성분'), alike: t('원소 비율이 비슷할 수 있다'), age: t('나이'), age46: t('46억 살쯤'), paths: t('지나온 길'), meet: t('태양 곁에서 만나야 한다'), m67: t('M67 별무리 · 나이와 성분이 비슷'), notHome: t('2012년 연구: 고향일 가능성 낮다'), hercules: t('헤라클레스자리'), vega: t('직녀성'), hd1: t('HD 162826 · 약 110광년'), hd1Year: t('2014년 · 형제 후보로 발표'), binoculars: t('쌍안경으로 보이는 별'), itsPath: t('이 별이 지나온 길'), sunPath: t('태양이 지나온 길'), noFit: t('2020년 연구: 형제의 조건에 맞지 않는다'), cand1: t('HD 162826 · 2014년 · 헤라클레스자리'), cand2: t('HD 186302 · 2018년 · 공작자리'), fails: t('조건에 맞지 않음 · 2020년 연구'), sameStudy: t('같은 연구에서 둘 다'), gaiaCraft: t('가이아 위성 · 2025년 관측을 마침'), none: t('확정된 형제: 아직 없음'), search: t('별 수십억 개의 자료로 계속 찾는다'), bigGone: t('무거운 형제 별은 먼저 죽었다'), smallShine: t('작은 형제 별은 지금도 어딘가에서?') };
  // The names over the telescope-fuel course's stage (render/scopeFuelStage.js WORDS).
  const SCOPE_FUEL_WORDS = { sun: t('태양'), earth: t('지구'), l2: t('L2'), km150: t('약 150만 km'), workHere: t('웹과 로먼이 일하는 곳'), stay: t('머물기 좋은 곳'), drift: t('가만히 두면 조금씩 벗어난다'), burn: t('엔진을 잠깐 켠다'), webbEvery: t('웹 · 약 3주마다'), romanEvery: t('로먼 · 약 4주마다'), noFuel: t('연료가 떨어지면 자리를 못 지킨다'), sunlight: t('햇빛'), push: t('햇빛이 조금씩 밀어 돌린다'), unload: t('쌓인 힘을 덜어 내는 데에도 연료'), tank: t('연료'), yrs10: t('10년 기준'), mission: t('5년 임무 · 10년 목표'), moreFuel: t('연료를 더 실으면?'), rocket: t('로켓'), limit: t('실어 나를 수 있는 무게는 정해져 있다'), far: t('150만 km까지'), mirror: t('거울'), instruments: t('장비'), fuelBox: t('연료'), minus: t('다른 것을 덜어야 한다'), t62: t('웹 · 발사 때 약 6.2톤'), sunshield: t('웹의 차양 · 시험하는 모습'), wearOut: t('장비가 고장 나면 관측을 멈춘다'), webbLaunch: t('2021년 12월 25일 · 아리안 5'), precise: t('매우 정확하게 올려놓았다'), planned: t('예상한 길 고치기'), used: t('실제로 쓴 연료'), lessFuel: t('예상보다 훨씬 적게'), yrs20: t('20년 넘게'), twice: t('목표의 두 배가 넘는다'), romanLaunch: t('2026년 8월 30일 · 팰컨 헤비'), alsoTen: t('로먼도 10년 기준'), massPlan: t('계산한 무게 9.8톤'), massReal: t('실제 무게 약 8.1톤'), extra: t('가벼워진 만큼 연료를 더'), kg200: t('예상 200kg'), kg18: t('실제 약 18kg'), firstFix: t('첫 방향 수정에 쓴 연료'), romanArt: t('로먼 우주망원경 · NASA 그림'), yrs22: t('22년 넘게'), ifParts: t('장비가 버텨 준다면'), refuel: t('로봇이 연료를 넣을 수 있게 설계'), noWay: t('아직 갈 수단은 없다') };
  // The names over the black-hole-time course's stage (render/blackholeTimeStage.js WORDS).
  const BLACKHOLE_TIME_WORDS = { planet: t('블랙홀 곁의 행성'), earth: t('지구'), hour1: t('1시간'), years7: t('7년'), film: t('영화 인터스텔라의 설정'), times60k: t('약 6만 배'), really: t('정말 일어날 수 있을까?'), deep: t('중력이 강한 곳'), shallow: t('중력이 약한 곳'), slow: t('느리게'), fast: t('빠르게'), einstein: t('아인슈타인 · 1921년'), relativity: t('일반 상대성 이론'), gps: t('GPS 위성 · NASA 그림'), us38: t('하루에 약 100만분의 38초 빨리'), fixIt: t('고치지 않으면'), km10: t('하루에 10km 넘게 어긋남'), here: t('실제 위치'), shown: t('GPS가 알려 주는 위치'), horizon: t('사건의 지평선'), noLight: t('빛조차 빠져나오지 못한다'), m87: t('M87 은하 한가운데의 블랙홀 · 2019년'), ly55: t('5,500만 광년'), shadow: t('블랙홀의 그림자'), gargantua: t('가르강튀아'), sun1e8: t('해보다 약 1억 배 무겁다'), sunSize: t('지구 궤도'), smallHole: t('작은 블랙홀'), person: t('사람'), torn: t('찢길 수 있다'), bigHole: t('아주 큰 블랙홀'), stretched: t('길게 늘어나도 버틴다'), noSpin: t('돌지 않는 블랙홀'), closest: t('가장 가까운 궤도'), x14: t('약 1.4배'), thorne: t('킵 손 · 영화의 과학 자문'), fastest: t('거의 최대 속도로 돈다'), nearHorizon: t('지평선에 매우 가까운 궤도'), tensK: t('수만 배'), realSpin: t('가스를 빨아들이는 블랙홀'), almost: t('최대 속도에 조금 못 미친다'), x11: t('약 11배'), harsh: t('세지고 푸르게 바뀐 빛'), danger: t('위험한 방사선이 될 수 있다'), year1: t('그곳의 1년'), years11: t('지구의 11년'), isReal: t('시간이 느려지는 것은 진짜') };
  // The names over the Miller's-planet course's stage (render/holeSightStage.js WORDS).
  const HOLE_SIGHT_WORDS = { drawn: t('그림'), ship: t('우주선'), planet: t('밀러 행성'), hole: t('블랙홀'), shipYears: t('우주선: 23년'), planetHours: t('행성: 3시간 남짓'), hour: t('그곳의 1시간'), sevenYears: t('지구의 7년'), times: t('약 6만 배'), stronger: t('중력이 센 곳일수록 시간이 느리다'), extreme: t('6만 배는 영화가 고른 극단적인 값'), fromShip: t('우주선에서 보면?'), fromPlanet: t('행성에서 보면?'), slower: t('내려갈수록 점점 느려진다'), gone: t('빛줄기 속으로 녹아든다'), oneSec: t('손을 드는 1초 = 17시간'), unseen: t('보인다 해도 사진과 같다'), threeHours: t('행성의 3시간 남짓'), spread: t('우주선에서는 23년에 걸쳐'), back: t('23년쯤 지나 다시 나타난다'), why: t('왜 붉어지고 사라질까?'), wave: t('빛은 물결'), wavelength: t('파장'), redLong: t('빨강: 파장이 조금 길다'), violetShort: t('보라: 파장이 조금 짧다'), radio: t('전파'), infrared: t('적외선'), visible: t('눈에 보이는 빛'), ultraviolet: t('자외선'), xray: t('엑스선'), gamma: t('감마선'), longer: t('파장이 길다'), shorter: t('파장이 짧다'), sameLight: t('모두 같은 빛, 파장만 다르다'), tick: t('출렁임 하나 = 째깍 하나'), stretched: t('파장 6만 배'), toRadio: t('눈에 보이는 빛 → 전파'), dark: t('망원경으로 봐도 캄캄'), normal: t('보통'), sparse: t('6만 배 띄엄띄엄, 하나하나도 약하게'), shadow: t('검은 그림자에 가깝다'), notBlue: t('영화 속 푸른 행성과 다르다'), shipMinute: t('행성의 1분 동안 그 점 너머로는'), months: t('몇 달'), fastForward: t('엄청나게 빨리 감기'), toXray: t('눈에 보이는 빛 → 엑스선'), shorter60k: t('그 한 점에서 파장이 수만 배 넘게 짧게'), fast: t('빨리 틀면: 초음파'), slow: t('느리게 틀면: 너무 낮은 소리'), song: t('노래'), cmb: t('우주 배경 복사'), paper: t('2016년 논문 · arXiv:1601.02897'), cmbCold: t('아주 희미한 빛'), cmbHot: t('한 점으로 몰려 세진 빛'), sunFace: t('행성 표면 900도 가까이 (2016년 논문 계산)'), hard: t('바다는 끓어 없어진다'), notShown: t('영화는 그리지 않았다'), inside: t('블랙홀 속: 빛조차 못 나온다'), noLight: t('아예 보이지 않는다'), outside: t('밀러 행성은 블랙홀 바깥'), escapes: t('빛이 빠져나올 수 있다'), shipSide: t('우주선에서 본 행성'), planetSide: t('행성에서 본 바깥'), darkShadow: t('희미한 빛줄기'), fastRays: t('빨리 감기 + 방사선'), opposite: t('같은 블랙홀 곁, 정반대의 풍경'), spinHole: t('거의 한계까지 도는 블랙홀'), halfLight: t('빛의 절반쯤 되는 빠르기로 돈다'), streakName: t('밀러 행성의 빛'), wound: t('블랙홀 둘레를 여러 바퀴 감고 나온다'), emitted: t('행성에서 나온 빛'), arrived: t('우주선에 닿은 빛'), sameColour: t('거의 제 색'), thrown: t('빠르게 돌며 빛을 앞으로 던진다'), planetSec: t('행성의 1초'), shipHours: t('우주선의 17시간'), dimmer: t('평균하면 수만 배 어둡다'), planetSky: t('행성에서 본 하늘'), halfShadow: t('절반쯤은 블랙홀 그림자'), onePoint: t('한 점에 빛이 몰린다'), plain: t('나머지는 뜻밖에 평범') };
  // The names over the dark-energy course's stage (render/darkEnergyStage.js WORDS).
  const DARK_ENERGY_WORDS = { drawn: t('그림'), deepfield: t('허블 울트라 딥 필드 · 은하 약 1만 개'), deepCredit: t('사진: NASA, ESA, H. Teplitz, M. Rafelski, A. Koekemoer, R. Windhorst, Z. Levay'), growing: t('우주는 커지고 있다'), slower: t('점점 느려질까?'), faster: t('점점 빨라질까?'), ball: t('위로 던진 공'), pull: t('중력이 끌어당긴다'), slows: t('점점 느려진다'), galaxy: t('은하'), pullEach: t('은하들도 서로 끌어당긴다'), expect: t('예상: 우주도 점점 느려진다'), teams: t('1990년대 · 두 연구팀'), team1: t('초신성 우주론 프로젝트'), team2: t('High-Z 초신성 탐색팀'), speed: t('커지는 빠르기'), time: t('시간'), howMuch: t('얼마나 느려질까?'), future: t('알면 우주의 앞날을 안다'), sn: t('허블이 찍은 초신성 1994D (왼쪽 아래의 점)'), snCredit: t('사진: NASA/ESA, Hubble Key Project · High-Z 팀 (CC BY 4.0)'), snRing: t('초신성'), known: t('터질 때의 밝기를 안다'), dimFar: t('어둡게 보일수록 멀다'), us: t('우리'), farSn: t('먼 초신성'), oldLight: t('빛이 오는 데 수십억 년'), past: t('멀리 볼수록 오래전의 우주'), history: t('거리 + 멀어지는 빠르기 → 우주가 커져 온 길'), y1998: t('1998년'), awayFast: t('멀어지는 빠르기 →'), distUp: t('↑ 거리'), ifSlow: t('느려지는 우주라면'), measured: t('실제로 잰 초신성'), dimmer: t('예상보다 어둡다 = 더 멀다'), bigBang: t('빅뱅'), now: t('지금'), expected: t('예상: 계속 느려진다'), actual: t('실제: 다시 빨라진다'), opposite: t('예상과 정반대'), sameAnswer: t('따로 재서 같은 답'), nobel: t('2011년 노벨 물리학상'), laureates: t('솔 펄머터 · 브라이언 슈밋 · 애덤 리스'), what: t('무엇이 우주를 점점 빨리 커지게 할까?'), nobody: t('아직 아무도 모른다'), darkEnergy: t('암흑 에너지'), nameOf: t('정체 모를 원인에 붙인 이름'), shareDark: t('암흑 에너지 약 70%'), shareMatter: t('암흑 물질 약 25%'), shareOrdinary: t('보통 물질 5%쯤'), ordinaryIs: t('별 · 행성 · 우리 몸'), matterIs: t('보이지 않지만 끌어당긴다'), desi: t('DESI · 키트피크 천문대 망원경에 단 장비 (미국)'), desiCredit: t('사진: KPNO/NOIRLab/NSF/AURA/P. Marenfeld (CC BY 4.0)'), changing: t('조금씩 변하고 있을지도?'), notSure: t('아직 확실하지 않다 · 계속 재는 중'), keepPush: t('지금처럼 계속 밀어낸다면?'), seen: t('보이는 먼 은하'), edge: t('빛이 닿을 수 있는 끝'), neverReach: t('새로 떠난 빛이 영영 닿지 못한다'), fade: t('하나씩 밤하늘에서 사라진다'), local: t('우리 은하와 이웃들'), skyMerge: t('수십억 년 뒤 · 다가온 안드로메다 (그림)'), oneGalaxy: t('더 먼 미래 · 합쳐진 은하 하나 (그림)'), mergeCredit: t('그림: NASA, ESA, Z. Levay, R. van der Marel (STScI), T. Hallas, A. Mellinger'), bound: t('중력으로 묶여 남는다'), becomeOne: t('커다란 은하 하나가 될 가능성이 크다'), farFuture: t('수천억 년 뒤의 밤하늘'), ownStars: t('제 은하의 별은 보이지만'), noOther: t('다른 은하는 사실상 보이지 않는다'), onlyOne: t('우주에 은하가 하나뿐인 것처럼'), today: t('지금'), someday: t('수천억 년 뒤'), lucky: t('우리는 아직 볼 수 있는 때에 산다') };
  // The names over the dark-forest course's stage (render/darkForestStage.js WORDS).
  const DARK_FOREST_WORDS = { drawn: t('그림'), novel: t('소설 「삼체」 · 암흑의 숲'), forestIs: t('우주 = 어두운 숲'), hunters: t('문명 = 서로를 경계하는 사냥꾼'), found: t('위치를 들키면 공격받을 수 있다'), hide: t('숨을 죽여라'), dontTell: t('어디 있는지 절대 알리지 마라'), onlyNovel: t('소설 속 이야기 · 정말인지는 아무도 모른다'), arecibo: t('아레시보 전파 망원경 · 푸에르토리코'), areciboCredit: t('사진: Jeff Hitchcock (CC BY 2.0)'), y1974: t('1974년'), shouted: t('인류는 이미 소리쳤다'), dish: t('지름 305m 접시'), beam: t('전파를 한 방향으로 좁게 모았다'), strong: t('일부러 보낸 메시지 가운데 손꼽히게 강했다'), bits: t('0과 1, 1,679개 = 가로 23 × 세로 73칸'), numbers: t('숫자 1 → 10'), elements: t('생명을 이루는 원소'), dna: t('DNA의 재료'), helix: t('DNA 이중 나선'), person: t('사람'), solar: t('태양계'), telescope: t('이 망원경'), sun: t('태양'), earth: t('지구'), raised: t('지구만 한 칸 위로'), here: t('우리는 여기 산다'), m13: t('허블이 찍은 M13의 한가운데'), m13Credit: t('사진: NASA, STScI, WikiSky'), target: t('과녁: 헤라클레스자리의 별 무리 M13'), m13Stars: t('별 수십만 개 · 약 2만 5천 광년'), us: t('지구'), bigEar: t('아주 큰 전파 망원경'), ifAimed: t('때와 방향을 맞춰 듣는다면'), farEnough: t('수만 광년 밖에서도 잡을 만큼 강했다'), once: t('단 한 번 · 3분이 채 안 되게'), passing: t('지나가는 그 순간에'), mustListen: t('마침 지구 쪽을 향해 귀를 대고 있어야'), oneChannel: t('채널도 하나뿐'), tuned: t('마침 그 채널을 맞춰야 들린다'), moves: t('M13도 은하를 돌며 움직인다'), aimed: t('처음 겨냥한 곳'), later: t('2만 5천 년 뒤'), shifted: t('자리가 조금 달라져 있다'), leak: t('TV · 라디오 전파는 사방으로 샌다'), weaker: t('퍼질수록 약해진다'), hardFar: t('멀리서는 아주 큰 망원경으로도 잡기 어렵다'), arecibo2: t('아레시보 망원경'), arecibo2Credit: t('사진: Jon Evans (CC BY 2.0)'), ceremony: t('새로 고친 망원경의 기념 행사'), notReply: t('답장을 받으려던 것이 아니었다'), y2008: t('2008년 · 과자 광고 한 편'), radar: t('노르웨이 스발바르의 레이더'), dipper: t('큰곰자리'), farStar: t('약 46광년 떨어진 별'), shortShout: t('3분도 안 되게 · 한 채널 · 좁은 한 방향'), inForest: t('어두운 숲에서 몇 번 외친 셈'), chance: t('들었을 가능성: 아주 작다'), go: t('가는 데 2만 5천 년'), back: t('돌아오는 데 2만 5천 년'), reply: t('M13에서 답장이 온다면: 약 5만 년 뒤') };
  // The names over the exoplanet-count course's stage (render/exoCountStage.js WORDS).
  const EXO_COUNT_WORDS = { gaiaSky: t('가이아가 그린 우리 은하의 별 지도'), gaiaCredit: t('ESA/Gaia/DPAC (CC BY-SA 3.0 IGO)'), stars18: t('별 약 18억 개'), found: t('확인된 외계 행성'), zero1990: t('1990년까지: 0개'), oneIn: t('별 28만 개에 하나꼴'), sun: t('태양'), planet: t('행성'), star: t('별'), perStar: t('별마다 행성이 하나 넘게?'), why: t('왜 이렇게 조금 찾았을까?'), earth: t('지구'), firstWhy: t('첫째: 행성은 스스로 빛나지 않는다'), tenBillion: t('눈에 보이는 빛으로 약 100억 배'), secondWhy: t('둘째: 너무 붙어 있다'), firefly: t('등대 불빛 옆의 반딧불이'), pluto: t('허블 우주망원경이 찍은 명왕성 (2002 → 2003년)'), plutoCredit: t('사진: NASA, ESA, M. Buie (퍼블릭 도메인)'), onlyThis: t('고작 이 정도'), plutoName: t('명왕성'), nine: t('제9 행성 (가설)?'), nineMaybe: t('있을지도 모르는 행성 (2016년 제안)'), notFound: t('우리 태양계 안인데도 아직 못 찾았다'), farther: t('외계 행성은 이보다 수천 배 넘게 멀다'), pegCredit: t('그림: ESO/M. Kornmesser (CC BY 4.0)'), cg: t('상상화'), news: t('과학 잡지와 뉴스 속 외계 행성'), mostCg: t('대부분 사람이 그린 상상화'), real1: t('2M1207 b'), real2: t('HR 8799 c, d, e'), real3: t('HR 8799 b, c, d, e'), real4: t('베타 픽토리스 b'), real5: t('베타 픽토리스 b, d'), real6: t('51 에리다니 b'), real7: t('HIP 65426 b'), real8: t('HD 95086 b'), real9: t('YSES 1 b, c'), real10: t('엡실론 인디 Ab'), real11: t('PDS 70 b'), real12: t('GQ 루피 b'), real13: t('14 헤르쿨레스 c'), real14: t('TWA 7 b'), real15: t('HIP 99770 b'), real16: t('WISPIT 2 b'), lyUnit: t('광년'), firstShot: t('첫 사진 (2004년)'), realCredit: t('사진: ESO · NASA/ESA/CSA · Gemini'), cover: t('별빛을 가린다'), youngHot: t('갓 태어나 뜨거운 큰 행성'), covered: t('별빛을 가리고 찍는다'), webb: t('2022년 · 웹 우주망원경이 찍은 HIP 65426 b'), webbCredit: t('사진: NASA/ESA/CSA, A Carter (CC BY 4.0)'), webbHow: t('별(★)을 가린 자리 옆의 행성'), lookStar: t('그래서 별을 본다'), wobble: t('행성이 당기면 별이 흔들린다'), first1995: t('1995년 · 태양 같은 별의 첫 행성'), jupiter: t('목성'), speedJ: t('목성 때문에: 초속 약 12m'), speedE: t('지구 때문에: 초속 약 9cm'), toward: t('다가오면 조금 파랗게'), away: t('멀어지면 조금 붉게'), bigFirst: t('크고 별에 붙은 행성이 먼저'), byWobble: t('흔들림으로 찾은 행성: 1,200개쯤'), brightness: t('별빛 밝기'), dims: t('별 앞을 지나면 조금 어두워진다'), time: t('시간'), farAway: t('멀리서 본 태양 앞의 지구'), dip: t('약 1만 2천분의 1'), us: t('우리'), lined: t('일직선일 때만 보인다'), in200: t('지구 같은 궤도: 약 200분의 1'), yearUnit: t('년'), onceYear: t('지구 같은 행성은 1년에 한 번'), years: t('몇 년을 지켜봐야 한다'), kepler: t('2009년 3월 · 케플러 우주망원경 발사'), keplerCredit: t('사진: NASA (퍼블릭 도메인)'), watched: t('별 15만여 개를 4년 동안'), keplerFound: t('케플러로 확인한 행성: 약 2,600개'), byDim: t('별빛이 어두워져서'), byWobbleShort: t('별이 흔들려서'), byOther: t('그 밖의 방법'), byPhoto: t('사진으로 찍어서'), threeFour: t('넷 중 셋은 별빛이 어두워져서'), perYear: t('해마다 확인된 외계 행성'), y2026: t('2026년: 388개'), trappist: t('트라피스트-1 · 약 40광년 (상상화)'), trappistCredit: t('그림: NASA/JPL-Caltech'), seven: t('지구와 크기가 비슷한 행성 일곱'), planets6000: t('확인한 외계 행성: 6,000개 남짓'), hard: t('적은 것이 아니라, 찾기 어려운 것') };
  const orbitKindOf = (course) => (course?.rail?.moonFace ? 'moon' : course?.rail?.moonSides ? 'sides' : course?.rail?.sunlight ? 'sunlight' : course?.rail?.moonFigures ? 'figures' : course?.rail?.auroraColors ? 'auroraColors' : course?.rail?.lunatic ? 'lunatic' : course?.rail?.parallax ? 'parallax' : course?.rail?.milkyBand ? 'milkyBand' : course?.rail?.liftoff ? 'liftoff' : course?.rail?.expansion ? 'expansion' : course?.rail?.ocean ? 'ocean' : course?.rail?.gold ? 'gold' : course?.rail?.sameWay ? 'sameWay' : course?.rail?.spinGravity ? 'spinGravity' : course?.rail?.moonIllusion ? 'moonIllusion' : course?.rail?.pluto ? 'pluto' : course?.rail?.spacesuit ? 'spacesuit' : course?.rail?.cydonia ? 'cydonia' : course?.rail?.issOxygen ? 'issOxygen' : course?.rail?.marsSunset ? 'marsSunset' : course?.rail?.sunColor ? 'sunColor' : course?.rail?.meteorSize ? 'meteorSize' : course?.rail?.twinkle ? 'twinkle' : course?.rail?.moonProbes ? 'moonProbes' : course?.rail?.marsProbes ? 'marsProbes' : course?.rail?.spaceColor ? 'spaceColor' : course?.rail?.galaxyCount ? 'galaxyCount' : course?.rail?.sunSiblings ? 'sunSiblings' : course?.rail?.scopeFuel ? 'scopeFuel' : course?.rail?.blackholeTime ? 'blackholeTime' : course?.rail?.exoCount ? 'exoCount' : course?.rail?.holeSight ? 'holeSight' : course?.rail?.darkEnergy ? 'darkEnergy' : course?.rail?.darkForest ? 'darkForest' : course?.rail?.orbits ? 'orbits' : '');
  function orbitStep(chosen) {
    const now = courseTime;
    const on = chosen.rail.stage.some(([a, b]) => now >= a && now < b);
    let canvas = document.getElementById('orbitStage');
    if (on) {
      if (!canvas) {
        document.body.insertAdjacentHTML('beforeend', '<canvas id="orbitStage" aria-hidden="true" style="position:fixed;inset:0;width:100%;height:100%;z-index:6;pointer-events:none;background:#000"></canvas>');
        canvas = document.getElementById('orbitStage');
      }
      if (!orbitStage) {
        // (The Moon's one face is drawn the same way, by a world of its own.)
        // (And the Moon's two sides.)
        orbitKind = orbitKindOf(chosen);
        orbitStage = chosen.rail.moonFace ? createMoonStage(canvas) : chosen.rail.moonSides ? createMoonSidesStage(canvas) : chosen.rail.sunlight ? createSunlightStage(canvas) : chosen.rail.moonFigures ? createMoonFiguresStage(canvas) : chosen.rail.auroraColors ? createAuroraColorsStage(canvas) : chosen.rail.lunatic ? createLunaticStage(canvas) : chosen.rail.parallax ? createParallaxStage(canvas) : chosen.rail.milkyBand ? createMilkyBandStage(canvas) : chosen.rail.liftoff ? createLiftoffStage(canvas) : chosen.rail.expansion ? createExpansionStage(canvas) : chosen.rail.ocean ? createOceanStage(canvas) : chosen.rail.gold ? createGoldStage(canvas) : chosen.rail.sameWay ? createSameWayStage(canvas) : chosen.rail.spinGravity ? createSpinGravityStage(canvas) : chosen.rail.moonIllusion ? createMoonIllusionStage(canvas) : chosen.rail.pluto ? createPlutoStage(canvas) : chosen.rail.spacesuit ? createSpacesuitStage(canvas) : chosen.rail.cydonia ? createCydoniaStage(canvas) : chosen.rail.issOxygen ? createIssOxygenStage(canvas) : chosen.rail.marsSunset ? createMarsSunsetStage(canvas) : chosen.rail.sunColor ? createSunColorStage(canvas) : chosen.rail.meteorSize ? createMeteorStage(canvas) : chosen.rail.twinkle ? createTwinkleStage(canvas) : chosen.rail.moonProbes ? createMoonProbesStage(canvas) : chosen.rail.marsProbes ? createMarsProbesStage(canvas) : chosen.rail.spaceColor ? createSpaceColorStage(canvas) : chosen.rail.galaxyCount ? createGalaxyCountStage(canvas) : chosen.rail.sunSiblings ? createSunSiblingsStage(canvas) : chosen.rail.scopeFuel ? createScopeFuelStage(canvas) : chosen.rail.blackholeTime ? createBlackholeTimeStage(canvas) : chosen.rail.exoCount ? createExoCountStage(canvas) : chosen.rail.holeSight ? createHoleSightStage(canvas) : chosen.rail.darkEnergy ? createDarkEnergyStage(canvas) : chosen.rail.darkForest ? createDarkForestStage(canvas) : createOrbitStage(canvas);
        addEventListener('resize', orbitResize);
      }
      canvas.hidden = false;
      orbitStage.update(now, chosen.rail.moonSides ? SIDES_WORDS : chosen.rail.sunlight ? SUN_WORDS : chosen.rail.moonFigures ? FIGURE_WORDS : chosen.rail.auroraColors ? AURORA_WORDS : chosen.rail.lunatic ? LUNATIC_WORDS : chosen.rail.parallax ? PARALLAX_WORDS : chosen.rail.milkyBand ? MILKY_BAND_WORDS : chosen.rail.liftoff ? LIFTOFF_WORDS : chosen.rail.expansion ? EXPANSION_WORDS : chosen.rail.ocean ? OCEAN_WORDS : chosen.rail.gold ? GOLD_WORDS : chosen.rail.sameWay ? SAME_WAY_WORDS : chosen.rail.spinGravity ? SPIN_GRAVITY_WORDS : chosen.rail.moonIllusion ? MOON_ILLUSION_WORDS : chosen.rail.pluto ? PLUTO_WORDS : chosen.rail.spacesuit ? SPACESUIT_WORDS : chosen.rail.cydonia ? CYDONIA_WORDS : chosen.rail.issOxygen ? ISS_OXYGEN_WORDS : chosen.rail.marsSunset ? MARS_SUNSET_WORDS : chosen.rail.sunColor ? SUN_COLOR_WORDS : chosen.rail.meteorSize ? METEOR_WORDS : chosen.rail.twinkle ? TWINKLE_WORDS : chosen.rail.moonProbes ? MOON_PROBES_WORDS : chosen.rail.marsProbes ? MARS_PROBES_WORDS : chosen.rail.spaceColor ? SPACE_COLOR_WORDS : chosen.rail.galaxyCount ? GALAXY_COUNT_WORDS : chosen.rail.sunSiblings ? SUN_SIBLINGS_WORDS : chosen.rail.scopeFuel ? SCOPE_FUEL_WORDS : chosen.rail.blackholeTime ? BLACKHOLE_TIME_WORDS : chosen.rail.exoCount ? EXO_COUNT_WORDS : chosen.rail.holeSight ? HOLE_SIGHT_WORDS : chosen.rail.darkEnergy ? DARK_ENERGY_WORDS : chosen.rail.darkForest ? DARK_FOREST_WORDS : ORBIT_WORDS);
    } else if (canvas) canvas.hidden = true;
    let title = document.getElementById('orbitTitle');
    if (!title) {
      document.body.insertAdjacentHTML('beforeend', '<div id="orbitTitle" aria-hidden="true" style="position:fixed;left:0;right:0;top:20%;z-index:7;pointer-events:none;text-align:center;padding:0 6%;word-break:keep-all;color:#f6eee6;text-shadow:0 2px 14px rgba(0,0,0,0.75),0 0 2px rgba(0,0,0,0.6)" hidden><div style="font-size:clamp(28px,8.5vw,48px);font-weight:700;letter-spacing:0.08em"></div><div style="margin-top:8px;font-size:clamp(14px,3.8vw,18px);letter-spacing:0.08em;opacity:0.9"></div></div>');
      title = document.getElementById('orbitTitle');
      title.children[0].textContent = chosen.rail.moonFace ? t`달은 왜 한쪽 얼굴만 보일까` : chosen.rail.moonSides ? t`달의 뒷면은 왜 곰보일까` : chosen.rail.sunlight ? t`햇빛은 몇 살일까` : chosen.rail.moonFigures ? t`달에는 누가 살까` : chosen.rail.auroraColors ? t`오로라는 왜 초록빛일까` : chosen.rail.lunatic ? t`보름달이 뜨면 사람이 이상해질까` : chosen.rail.parallax ? t`별까지의 거리는 어떻게 쟀을까` : chosen.rail.milkyBand ? t`은하수는 왜 띠로 보일까` : chosen.rail.liftoff ? t`달을 떠날 땐 왜 작은 로켓이면 될까` : chosen.rail.expansion ? t`우주는 무엇 속으로 팽창하는 걸까` : chosen.rail.ocean ? t`지구의 바닷물은 처음부터 있었을까` : chosen.rail.gold ? t`내 금반지는 별들의 충돌에서 태어났을까` : chosen.rail.sameWay ? t`행성들은 왜 모두 같은 방향으로 돌까` : chosen.rail.spinGravity ? t`우주선을 돌리기만 하면 인공중력을 만들 수 있을까` : chosen.rail.moonIllusion ? t`지평선의 달은 왜 머리 위의 달보다 커 보일까` : chosen.rail.pluto ? t`명왕성은 왜 행성 자리에서 내려왔을까` : chosen.rail.spacesuit ? t`우주복은 왜 어떤 것은 하얗고 어떤 것은 주황색일까` : chosen.rail.cydonia ? t`화성의 얼굴은 왜 사라졌을까` : chosen.rail.issOxygen ? t`우주정거장의 산소는 어디서 올까` : chosen.rail.marsSunset ? t`화성의 노을은 왜 파랄까` : chosen.rail.sunColor ? t`태양은 무슨 색일까` : chosen.rail.meteorSize ? t`별똥별은 얼마나 클까` : chosen.rail.twinkle ? t`별은 왜 반짝일까` : chosen.rail.moonProbes ? t`달 탐사선의 역사` : chosen.rail.marsProbes ? t`화성 탐사선의 역사` : chosen.rail.spaceColor ? t`우주 사진의 색은 진짜일까` : chosen.rail.galaxyCount ? t`우주에 은하는 몇 개일까` : chosen.rail.sunSiblings ? t`태양의 형제 별들은 어디로 갔을까` : chosen.rail.scopeFuel ? t`웹과 로먼은 어떻게 연료를 두 배로 남겼을까` : chosen.rail.blackholeTime ? t`블랙홀 옆에서는 정말 시간이 느리게 갈까` : chosen.rail.exoCount ? t`외계 행성은 왜 6,000개밖에 못 찾았을까` : chosen.rail.holeSight ? t`인터스텔라의 밀러 행성에 내린 사람들은 어떻게 보일까` : chosen.rail.darkEnergy ? t`우주는 왜 점점 빨리 커질까` : chosen.rail.darkForest ? t`암흑의 숲 이론, 그런데 우리는 이미 우주에 소리쳤다` : t`태양계는 어떻게 도는가`;
      title.children[1].textContent = chosen.rail.moonFace ? t`지구와 달이 서로 붙잡는 힘` : chosen.rail.moonSides ? t`매끈한 바다는 왜 앞면에만 있을까` : chosen.rail.sunlight ? t`태양 속을 헤맨 빛의 긴 여행` : chosen.rail.moonFigures ? t`같은 무늬, 저마다의 이야기` : chosen.rail.auroraColors ? t`하늘 높은 곳 원자들의 빛` : chosen.rail.lunatic ? t`보름달에 얽힌 믿음, 사실일까` : chosen.rail.parallax ? t`두 눈과 손가락으로 재는 우주` : chosen.rail.milkyBand ? t`우리 은하를 안에서 보면` : chosen.rail.liftoff ? t`새턴 5호와 이글의 600배` : chosen.rail.expansion ? t`풍선과 2차원 세상` : chosen.rail.ocean ? t`바다에 섞인 우주의 물` : chosen.rail.gold ? t`지구보다 오래된 금` : chosen.rail.sameWay ? t`한 구름에서 태어난 행성들` : chosen.rail.spinGravity ? t`도는 바닥이 받쳐 주는 힘` : chosen.rail.moonIllusion ? t`실제 크기와 달 착시의 차이` : chosen.rail.pluto ? t`행성을 가르는 기준이 생긴 날` : chosen.rail.spacesuit ? t`햇빛과 바다, 두 가지 위험` : chosen.rail.cydonia ? t`빛과 그림자, 흐린 사진이 만든 얼굴` : chosen.rail.issOxygen ? t`물에서 만드는 숨` : chosen.rail.marsSunset ? t`지구와 거꾸로 물드는 하늘` : chosen.rail.sunColor ? t`노랗게 보이는 까닭` : chosen.rail.meteorSize ? t`소원을 빈 빛의 정체` : chosen.rail.twinkle ? t`별빛을 흔드는 공기` : chosen.rail.moonProbes ? t`부딪히는 것에서 시작한 길` : chosen.rail.marsProbes ? t`90일 계획이 15년이 되기까지` : chosen.rail.spaceColor ? t`눈에 안 보이는 빛을 옮긴 색` : chosen.rail.galaxyCount ? t`하나에서 수천억 개로` : chosen.rail.sunSiblings ? t`함께 태어나 흩어진 별들` : chosen.rail.scopeFuel ? t`아낀 연료가 늘려 준 관측 기간` : chosen.rail.blackholeTime ? t`인터스텔라의 1시간과 7년` : chosen.rail.exoCount ? t`별은 18억 개, 행성은 6,000개` : chosen.rail.holeSight ? t`그리고 그들이 본 하늘` : chosen.rail.darkEnergy ? t`그리고 은하가 사라진 먼 미래의 밤하늘` : chosen.rail.darkForest ? t`그리고 그 소리를 들은 이가 있을까` : t`작은 것부터 큰 것까지`;
    }
    const ease = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
    const shown = on ? ease((now - 0.5) / 2) * (1 - ease((now - 8) / 2)) : 0;
    title.hidden = shown <= 0.001;
    title.style.opacity = String(shown);
    title.style.transform = `translateY(${(1 - shown) * 8}px)`;
  }
  function orbitResize() { orbitStage?.resize(); }
  function orbitOff() {
    if (orbitStage) {
      orbitStage.dispose();
      orbitStage = null;
      removeEventListener('resize', orbitResize);
    }
    document.getElementById('orbitStage')?.remove();
    document.getElementById('orbitTitle')?.remove();
  }
  function starshipOff() {
    world.setFloatModel('starshipShip', null);
    const canvas = document.getElementById('starshipStage');
    if (canvas) canvas.hidden = true;
    if (starshipStage) {
      starshipStage.dispose();
      starshipStage = null;
      removeEventListener('resize', starshipResize);
      canvas?.remove();
    }
  }
  // The walk on Mars (rail.marsWalk): all of it drawn by a little world of its own on a
  // canvas over the game's (render/marsStage.js), as Starship's ground is.
  let marsStage = null;
  function marsStep(chosen) {
    const now = courseTime;
    const on = chosen.rail.stage.some(([a, b]) => now >= a && now < b);
    let canvas = document.getElementById('marsStage');
    if (on) {
      if (!canvas) {
        document.body.insertAdjacentHTML('beforeend', '<canvas id="marsStage" aria-hidden="true" style="position:fixed;inset:0;width:100%;height:100%;z-index:6;pointer-events:none;background:#000"></canvas>');
        canvas = document.getElementById('marsStage');
      }
      if (!marsStage) {
        marsStage = createMarsStage(canvas);
        addEventListener('resize', marsResize);
      }
      canvas.hidden = false;
      marsStage.update(now);
    } else if (canvas) canvas.hidden = true;
    // The title, as a film's, over the landing site's panorama (the user, 2026-11-23:
    // "화면 어딘가에 화성 산책.. 뭐 이런 제목으로 하나 넣어"): up over 2 s, gone by 11 s.
    let title = document.getElementById('marsTitle');
    if (!title) {
      document.body.insertAdjacentHTML('beforeend', '<div id="marsTitle" aria-hidden="true" style="position:fixed;left:0;right:0;top:25%;z-index:7;pointer-events:none;text-align:center;color:#f6eee6;text-shadow:0 2px 14px rgba(0,0,0,0.75),0 0 2px rgba(0,0,0,0.6)" hidden><div style="font-size:clamp(34px,10vw,54px);font-weight:700;letter-spacing:0.12em"></div><div style="margin-top:8px;font-size:clamp(14px,3.8vw,18px);letter-spacing:0.08em;opacity:0.9"></div></div>');
      title = document.getElementById('marsTitle');
      title.children[0].textContent = t`화성 산책`;
      title.children[1].textContent = t`퍼서비어런스의 바퀴 자국을 따라`;
    }
    const ease = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
    const shown = on ? ease((now - 0.5) / 2) * (1 - ease((now - 9) / 2)) : 0;
    title.hidden = shown <= 0.001;
    title.style.opacity = String(shown);
    title.style.transform = `translateY(${(1 - shown) * 8}px)`;
    // Up over the night side: a storm's glow over all of it, as Perseverance saw from under it.
    const from = chosen.rail.orbitFrom;
    const glow = now >= from ? ease((now - from - 36) / 8) : 0;
    world.setNightAir('mars', glow > 0 ? [0.08 * glow, 0.34 * glow, 0.14 * glow] : null);
  }
  function marsResize() { marsStage?.resize(); }
  function marsOff() {
    const canvas = document.getElementById('marsStage');
    if (marsStage) {
      marsStage.dispose();
      marsStage = null;
      removeEventListener('resize', marsResize);
    }
    canvas?.remove();
    document.getElementById('marsTitle')?.remove();
    world.setNightAir('mars', null);
  }
  // The pad at dawn (13 October 2024: the liftoff a few minutes before sunrise, the catch
  // just after): the moment of the game's clock, within the next two days, when the Sun
  // stands 3 degrees over the pad's horizon and rising; the sky held still while it is flown.
  function starshipPlan(chosen) {
    const pad = (t) => surfaceDirection(25.997, -97.157, spinOf('earth', t));
    const toSun = (() => { const sp = here('sun').position, e = here('earth').position; const v = sp.map((n, i) => n - e[i]); const l = Math.hypot(...v); return v.map((n) => n / l); })();
    const sunUp = (d) => d[0] * toSun[0] + d[1] * toSun[1] + d[2] * toSun[2];
    const want = Math.sin((7 * Math.PI) / 180);
    let t0 = simTime, best = Infinity;
    for (let t = simTime; t < simTime + 2 * 86400; t += 60) {
      const now = sunUp(pad(t));
      if (sunUp(pad(t + 600)) <= now) continue;
      const miss = Math.abs(now - want);
      if (miss < best) { best = miss; t0 = t; }
    }
    simTime = t0;
    bodies = allAt(simTime);
    craft = craftAt(simTime, bodies);
    chosen.rail.pad = pad(simTime);
  }
  // The window the course is seen through at `seconds` (rail.cabins: from `at` on), and
  // the change from one to the next behind a short dark (the user, 2026-11-19: Apollo on to
  // the landing and home, "달 착륙까지 이어 붙여. 지구까지 귀환하자"): Columbia, Eagle, Columbia.
  function cabinFor(chosen, seconds) {
    const list = chosen?.rail?.cabins;
    if (!list) return chosen?.rail?.cabin;
    let cabin = list[0].cabin;
    for (const c of list) if (seconds >= c.at) cabin = c.cabin;
    return cabin;
  }
  let cabinFading = null;
  function cabinFade(want) {
    if (cabinFading === want) return;
    // Under a photo the frame is swapped at once: the photo hides the change.
    const photo = document.getElementById('cabinPhoto');
    if (photo && !photo.hidden && Number(photo.style.opacity || 1) > 0.95) {
      if (course && cupolaOn) cupolaView(want);
      return;
    }
    cabinFading = want;
    let veil = document.getElementById('cabinVeil');
    if (!veil) {
      document.body.insertAdjacentHTML('beforeend', '<div id="cabinVeil" style="position:fixed;inset:0;z-index:9;background:#000;opacity:0;pointer-events:none"></div>');
      veil = document.getElementById('cabinVeil');
    }
    veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, fill: 'forwards' }).finished.then(() => {
      if (course && cupolaOn) cupolaView(want);
      cabinFading = null;
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, fill: 'forwards' });
    }, () => { cabinFading = null; });
  }
  // How hot the way down through the air is, 0 to 1 (rail.glow: from, peak, to): the
  // window glows orange, the frame is lit by it and the cabin shakes.
  function glowNow() {
    const g = course ? courseById(course).rail?.glow : null;
    if (!g || courseTime <= g.from || courseTime >= g.to) return 0;
    const ease = (x) => x * x * (3 - 2 * x);
    return courseTime < g.peak ? ease((courseTime - g.from) / (g.peak - g.from)) : 1 - ease((courseTime - g.peak) / (g.to - g.peak));
  }
  function cabinGlow() {
    const g = glowNow();
    let glow = document.getElementById('cabinGlow');
    if (!g) {
      if (glow) glow.hidden = true;
      return;
    }
    if (!glow) {
      document.body.insertAdjacentHTML('beforeend', '<div id="cabinGlow" style="position:fixed;inset:0;z-index:4;pointer-events:none;background:radial-gradient(ellipse at 50% 45%, rgba(255,170,70,.45) 0%, rgba(255,120,30,.7) 50%, rgba(220,60,10,.95) 100%);mix-blend-mode:screen"></div>');
      glow = document.getElementById('cabinGlow');
    }
    glow.hidden = false;
    // (Breathing slowly, not flickering: the user found the shaking re-entry dizzying.)
    glow.style.opacity = (g * (0.92 + 0.08 * Math.sin(courseTime * 4))).toFixed(3);
  }
  // Under weight (rail.still: [from, to], a burn, the ground, the air): nothing floats and the
  // view does not drift, 1 inside, easing over two seconds at the edges (the user,
  // 2026-11-19: "그럼 고양이가 떠다니면 안 되잖아").
  function stillNow() {
    const list = course ? courseById(course).rail?.still : null;
    let most = 0;
    for (const [from, to] of list ?? []) {
      const inside = Math.min(courseTime - from, to - courseTime);
      if (inside > 0) most = Math.max(most, Math.min(1, inside / 2));
    }
    return most;
  }
  // The shaking of a launch or a staging (rail.shakes: from, peak, to, as rail.glow).
  function shakeNow() {
    const list = course ? courseById(course).rail?.shakes : null;
    const ease = (x) => x * x * (3 - 2 * x);
    let most = 0;
    for (const k of list ?? []) {
      if (courseTime <= k.from || courseTime >= k.to) continue;
      // (power: how hard, 1 if not given.)
      most = Math.max(most, (k.power ?? 1) * (courseTime < k.peak ? ease((courseTime - k.from) / (k.peak - k.from)) : 1 - ease((courseTime - k.peak) / (k.to - k.peak))));
    }
    // An engine burning shakes the cabin the while, less than the launch, throbbing a little.
    const b = burnNow();
    if (b) most = Math.max(most, b.on * b.power * 0.6 * (0.85 + 0.15 * Math.sin(courseTime * 9)));
    return most;
  }
  // The big engine burning now, if any (rail.burns: from, to, power 0..1, buzz: the phone
  // buzzes with it) (the user, 2026-11-20: "점화할 때에 진동과 소리"; Eagle's descent without
  // the buzz: "진동은 별로고"). on: 0..1, up over 0.6 s, down over 0.4 s.
  function burnNow() {
    const list = course ? courseById(course).rail?.burns : null;
    const b = list?.find((k) => courseTime > k.from && courseTime < k.to + 0.4);
    if (!b) return null;
    const on = Math.min(1, (courseTime - b.from) / 0.6, Math.max(0, (b.to + 0.4 - courseTime) / 0.4));
    return { ...b, on };
  }
  let buzzAt = 0;
  // Each frame of a course: a burn's sound as it lights (all of it, to its end, at once) and
  // the phone's buzz while it burns, a pulse every 0.4 s (iPhone browsers cannot buzz).
  function burnFelt(chosen, wasTime) {
    for (const b of chosen.rail.burns ?? []) {
      // (Only while some of it is left: a long frame or a jump of the course may pass it all.)
      if (b.from > wasTime && b.from <= courseTime && b.to - courseTime > 0.5) sound.burn((b.to - courseTime) / (chosen.rail.testSpeed ?? 1), b.power);
    }
    const b = burnNow();
    if (!b?.buzz || b.on < 0.5) return;
    const now = performance.now();
    if (now - buzzAt < 400) return;
    buzzAt = now;
    try { navigator.vibrate?.(Math.round(60 + 60 * b.power)); } catch { /* no buzzing here */ }
  }
  // A short dark over everything (rail.fades), behind which the course jumps: to the orbit
  // after the launch, and back to the pad when it goes round again.
  function veilBlink() {
    let veil = document.getElementById('cabinVeil');
    if (!veil) {
      document.body.insertAdjacentHTML('beforeend', '<div id="cabinVeil" style="position:fixed;inset:0;z-index:9;background:#000;opacity:0;pointer-events:none"></div>');
      veil = document.getElementById('cabinVeil');
    }
    veil.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' });
  }
  const floatAt = () => {
    const s = courseTime;
    // The way down through the air shakes the view a third as hard as a launch, and slower
    // (the user, 2026-11-21, of Apollo's re-entry: "화면이 너무 흔들려서 어지러워").
    const g = shakeNow();
    const h = 0.3 * glowNow();
    const rumble = (k) => 0.6 * Math.sin(s * 31 + k) + 0.4 * Math.sin(s * 19 + 2 * k);
    // (McCandless flying himself: the drift eases away too, his own pushes move him.)
    const a = (1 - stillNow()) * (mmuFly.on ? Math.max(0, 1 - (courseTime - mmuFly.onT) / 1.5) : 1);
    return {
      // (The two ships swinging after the capture: the window goes with Eagle, against Columbia.)
      yaw: a * (0.0055 * Math.sin(s * 0.47) + 0.0025 * Math.sin(s * 0.19 + 1.3)) + g * 0.005 * Math.sin(s * 53) + h * 0.005 * rumble(0) - 0.05 * apolloSway,
      pitch: a * (0.0045 * Math.sin(s * 0.37 + 0.6) + 0.002 * Math.sin(s * 0.13 + 2.1)) + g * 0.005 * Math.sin(s * 47 + 1) + h * 0.005 * rumble(1),
      dx: a * 5 * Math.sin(s * 0.29 + 0.4) + g * 4 * Math.sin(s * 61) + h * 2 * rumble(2), dy: a * 4 * Math.sin(s * 0.23 + 1.9) + g * 4 * Math.sin(s * 57 + 2) + h * 2 * rumble(3),
    };
  };
  // Floating in the suit (rail.feel, McCandless's course, in his helmet): the body
  // turning and tipping slowly, the horizon with it; a puff of the thruster now and then,
  // a small push and the hands giving a little; the head where a drag turned it (the user,
  // 2026-11-20: "우주 유영하는 느낌이 안 나", then 1, 2, 3, 4, 6 of the six).
  const PUFF_EVERY = 9;
  const puffAt = (k) => 5 + k * PUFF_EVERY + 2.5 * Math.sin(k * 1.7);
  function lastPuff() {
    let k = Math.floor((courseTime - 5) / PUFF_EVERY) + 1;
    while (k > 0 && puffAt(k) > courseTime) k--;
    return k >= 0 && puffAt(k) <= courseTime ? { k, age: courseTime - puffAt(k) } : null;
  }
  function spacewalkFeel() {
    const rail = course ? courseById(course)?.rail : null;
    if (!rail?.feel || courseTime < 0) return { yaw: 0, pitch: 0, roll: 0 };
    const s = courseTime;
    const p = mmuFly.on ? null : lastPuff();
    const push = p && p.age < 3 ? Math.exp(-p.age * 1.6) * Math.sin(Math.min(p.age * 3, Math.PI / 2)) * (p.k % 2 ? 1 : -1) : 0;
    // Flying himself, the slow turning eases away (the user, 2026-11-20: "내가 한 번이라도 전/후
    // 버튼 누르면, 그때부터는 핸드폰이 혼자서 움직이는건 stop"), and a push trembles the view.
    const calm = mmuFly.on ? Math.max(0, 1 - (courseTime - mmuFly.onT) / 1.5) : 1;
    const j = mmuFly.shake;
    return {
      yaw: calm * (0.03 * Math.sin(s * 0.09 + 2) + 0.012 * push) + headTurn.yaw + j * 0.0025 * (Math.random() - 0.5),
      pitch: calm * (0.022 * Math.sin(s * 0.13) + 0.01 * Math.abs(push)) + headTurn.pitch + j * 0.0025 * (Math.random() - 0.5),
      roll: calm * (0.08 * Math.sin(s * 0.11) + 0.035 * Math.sin(s * 0.27 + 1)),
    };
  }
  let puffShown = -1;
  function spacewalkTick(dt) {
    const rail = course ? courseById(course)?.rail : null;
    const inHelmet = Boolean(rail?.feel && courseTime >= 0 && cupolaOn);
    sound.ambient(`${import.meta.env.BASE_URL}${rail?.air ?? 'assets/tours/helmet-air.mp3'}`, inHelmet, 0.28);
    // The head comes back to Challenger a while after the finger has gone.
    if (performance.now() - headTurn.at > 700) {
      const k = Math.exp(-dt / 1.3);
      headTurn.yaw *= k;
      headTurn.pitch *= k;
    }
    if (!inHelmet) headTurn.yaw = headTurn.pitch = 0;
    // The hands, a layer of their own under the visor's rim (rail.hands), moving with the
    // frame and giving a little at each puff.
    const frame = document.getElementById('cupolaFrame');
    let hands = document.getElementById('spacewalkHands');
    const showHands = inHelmet && rail.hands && frame && !frame.hidden;
    if (showHands && !hands) {
      frame.insertAdjacentHTML('beforebegin', `<img id="spacewalkHands" alt="" src="${import.meta.env.BASE_URL}${rail.hands}" style="position:fixed;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%;pointer-events:none;z-index:5">`);
      hands = document.getElementById('spacewalkHands');
    }
    const p = inHelmet && !mmuFly.on ? lastPuff() : null;
    // The grip: pushing ahead the gloves press forward on the handles (down and a little
    // bigger), pushing back they pull in (up), eased in and out.
    mmuFly.grip += ((mmuFly.thrust || 0) - mmuFly.grip) * Math.min(1, dt * 14);
    if (hands) {
      hands.hidden = !showHands;
      const a = p ? p.age : 9;
      const give = a < 1.2 ? Math.exp(-a * 4) * Math.sin(a * 22) * 5 : 0;
      const g = mmuFly.grip;
      hands.style.transform = `${frame?.style.transform ?? ''} translate(0px, ${(give + g * 7).toFixed(1)}px) scale(${(1 + Math.abs(g) * 0.018).toFixed(4)})`;
    }
    // The puff: a white breath of nitrogen at a lower corner, and its hiss.
    if (p && p.k !== puffShown && p.age < 0.5) {
      puffShown = p.k;
      sound.puff();
      const side = p.k % 2 ? 'left' : 'right';
      document.body.insertAdjacentHTML('beforeend', `<div class="spacewalkPuff" aria-hidden="true" style="position:fixed;${side}:4%;bottom:6%;width:46vmin;height:46vmin;z-index:4;pointer-events:none;border-radius:50%;background:radial-gradient(circle, rgba(255,255,255,.75) 0%, rgba(235,240,255,.35) 35%, rgba(255,255,255,0) 70%)"></div>`);
      const puff = document.body.lastElementChild;
      const out = side === 'left' ? -1 : 1;
      puff.animate([
        { transform: 'translate(0, 0) scale(.2)', opacity: 0.9 },
        { transform: `translate(${out * 18}vmin, 10vmin) scale(1.6)`, opacity: 0 },
      ], { duration: 1100, easing: 'ease-out', fill: 'forwards' }).finished.then(() => puff.remove(), () => puff.remove());
    }
    // The visor: the Sun's light spreading in it when he looks toward it.
    let glare = document.getElementById('visorGlare');
    if (!glare && inHelmet) {
      document.body.insertAdjacentHTML('beforeend', '<div id="visorGlare" aria-hidden="true" style="position:fixed;inset:0;z-index:5;pointer-events:none;mix-blend-mode:screen;opacity:0"></div>');
      glare = document.getElementById('visorGlare');
    }
    if (glare) {
      let o = 0;
      if (inHelmet) {
        const sun = here('sun').position.map((n, i) => n - state.position[i]);
        const d = Math.hypot(...sun);
        const toSun = sun.map((n) => n / d);
        const ahead = forward(state.orientation);
        const across = right(state.orientation);
        const upward = rotateVector(state.orientation, [0, 1, 0]);
        const c = toSun.reduce((acc, n, i) => acc + n * ahead[i], 0);
        o = Math.max(0, (c - 0.55) / 0.45) ** 1.5;
        if (c > 0.05) {
          const vh = innerHeight / (2 * Math.tan(world.fov() / 2));
          const x = innerWidth / 2 + (toSun.reduce((acc, n, i) => acc + n * across[i], 0) / c) * vh;
          const y = innerHeight / 2 - (toSun.reduce((acc, n, i) => acc + n * upward[i], 0) / c) * vh;
          glare.style.background = `radial-gradient(circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(255,236,190,.95) 0%, rgba(255,205,120,.45) 12%, rgba(255,190,90,.12) 34%, rgba(255,190,90,0) 60%), linear-gradient(115deg, rgba(255,220,150,0) 30%, rgba(255,220,150,.10) 45%, rgba(255,220,150,0) 60%)`;
        }
      }
      glare.style.opacity = o.toFixed(3);
      glare.hidden = o <= 0.001;
    }
    if (!course) mmuFlyReset();
    mmuFlyUi(inHelmet, dt);
  }
  // Columbia and Eagle, seen from Eagle's triangular window: coming to dock (rail.dock) and,
  // earlier, letting her go (rail.undock). Placed along the course's own view, before the
  // window turns it into the glass (cupolaFloat).
  // Docking (the user, 2026-11-20: "아폴로 귀환 시에 사령선이 도킹하는걸", "(가)로 해", then
  // "도킹이 저렇게 쉽다구? 다시 해봐"): Collins brings Columbia in side on from 150 km, brakes
  // with her jets and stops at holdKm (the hold), turns her probe to Eagle there; creeps in,
  // drifting off the line and puffed back onto it; at `capture` the probe is caught and the
  // two ships swing, Collins puffing to steady them; at `latch` the probe draws them
  // together and the twelve latches bang shut.
  // Undocking (the user: "'떨어져 나올 때'에, 이 장면도 3D 모델로 만들자"): Columbia filling
  // the glass, a knock at `part`, and she backs away with a puff of her jets, turning side
  // on, and goes up out of the window before Eagle's engine lights.
  let apolloSway = 0;
  const smoothstep01 = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
  const puffOf = (t, list) => Math.max(0, ...list.map((at) => (t < at || t > at + 0.55 ? 0 : Math.min(1, (t - at) / 0.05) * (1 - (t - at) / 0.55))));
  const DOCK_PUFFS = { fwd: [721, 722.8, 739.5], side: [726, 728, 733.5, 736.5, 743, 745.2, 747] };
  const UNDOCK_PUFFS = { fwd: [491.6, 491.9, 493.4], side: [496.5, 499] };
  function dockPose(t, d, overhead) {
    const [h0, h1] = d.hold;
    if (t < h0) {
      const x = (t - d.from) / (h0 - d.from);
      const e = 1 - (1 - x) ** 2;
      const off = 1 - e;
      return { km: d.farKm + (d.holdKm - d.farKm) * e, sx: -0.035 - 0.1 * off, uy: 0.09 + 0.1 * off, a: 1.35, roll: 0.5 * off };
    }
    if (t < h1) {
      // Holding, a little adrift, and turning the probe to the eye.
      const y = t - h0;
      return { km: d.holdKm + 1.2 * Math.sin(y * 0.9), sx: -0.035 + 0.025 * Math.sin(y * 0.7), uy: 0.09 + 0.01 * Math.sin(y * 0.5), a: 1.35 * (1 - smoothstep01((t - h0 - 1) / (h1 - h0 - 1))), roll: 0.05 * Math.sin(y * 0.4) };
    }
    if (!overhead) {
      // Still in the front glass: drifting a little closer, going up out of it (she goes over
      // Eagle's roof, where the docking hatch is).
      const x = Math.min(1, (t - h1) / (d.top - h1));
      return { km: d.holdKm - 4 * x, sx: -0.035 + 0.01 * x, uy: 0.09 + 0.12 * x * x, a: 0, roll: 0 };
    }
    // Seen through the overhead window, which lies a little forward of Eagle's docking hatch
    // (the user, 2026-11-21: "이것만 수정"): she comes down onto the hatch, not onto the eye,
    // her probe along the line square to the roof (axial), off toward the top of the window
    // and a little right by hatchKm (up, right), so that she is seen aslant and, close, goes
    // partly past its edge.
    const [hu, hr] = d.hatchKm ?? [0, 0];
    if (t < d.capture) {
      // Coming straight down, slowest at the end, drifting off the line and puffed back.
      const x = Math.max(0, (t - d.top) / (d.capture - d.top));
      return { axial: true, km: d.nearKm + (d.topKm - d.nearKm) * (1 - x) ** 2, up: hu + 0.6 * Math.sin(x * Math.PI * 2), right: hr + 0.8 * Math.sin(x * Math.PI), a: 0.12 * Math.sin(x * Math.PI * 1.5) * (1 - x), roll: 0.3 * (1 - x) };
    }
    // Caught: the swing, slow and dying away; then drawn in by the probe at the latch.
    const y = t - d.capture;
    const wob = t < d.latch ? 0.26 * Math.exp(-y * 0.32) * Math.sin(y * 2 * Math.PI * 0.3) : 0;
    const pull = smoothstep01((t - d.latch) / (d.pullS ?? 0.25));
    return { axial: true, km: d.nearKm - 1.6 * pull, up: hu, right: hr + 0.3 * wob, a: 0, roll: 0, wob };
  }
  function undockPose(t, d) {
    if (t < d.part) return { km: d.nearKm, sx: -0.015, uy: 0.09, a: 0, roll: 0 };
    const x = (t - d.part) / (d.to - d.part);
    return { km: d.nearKm + (d.farKm - d.nearKm) * x ** 1.5, sx: -0.015 - 0.12 * x, uy: 0.09 + 0.55 * x * x, a: 1.35 * smoothstep01((t - d.part - 2.5) / 8), roll: 0.4 * x };
  }
  function apolloDock(chosen, base) {
    const d = chosen.rail.dock, u = chosen.rail.undock;
    const t = courseTime;
    apolloSway = 0;
    let pose = null, spec = null, puffs = null;
    // (Through Eagle's overhead window once its frame is shown: the change hidden by the dark.)
    const overhead = Boolean(d?.topCabin) && document.getElementById('cupolaFrame')?.dataset.cabin === d.topCabin;
    if (d && t >= d.from && t < d.to) { pose = dockPose(t, d, overhead); spec = d; puffs = DOCK_PUFFS; }
    else if (u && t >= u.from && t < u.to) { pose = undockPose(t, u); spec = u; puffs = UNDOCK_PUFFS; }
    if (!pose) {
      world.setFloatModel('columbia', null);
      return;
    }
    apolloSway = pose.wob ?? 0;
    const { km, sx, uy, a, roll } = pose;
    let look = forward(base.orientation);
    const side = right(base.orientation);
    let upward = rotateVector(base.orientation, [0, 1, 0]);
    // (Looking up through the overhead window, cabins[].tilt: what was up is ahead.)
    if (overhead) [look, upward] = [upward, look.map((n) => -n)];
    // (Left of the line of sight and a little up, in the middle of Eagle's triangular glass:
    // on the line it stood against the frame's diagonal bar.)
    const at = pose.axial
      ? base.position.map((n, i) => n + look[i] * km + side[i] * pose.right + upward[i] * pose.up)
      : base.position.map((n, i) => n + look[i] * km + side[i] * km * sx + upward[i] * km * uy);
    // (Axial: her nose down the line square to Eagle's roof, back toward it, not to the eye.)
    const toEye = pose.axial ? look.map((n) => -n) : base.position.map((n, i) => n - at[i]);
    const len = Math.hypot(...toEye);
    // Side on, it reads as the command and service modules (cone, can, bell, dish); end on
    // all the way it was a grey disc (the user's check, 2026-11-20). wob: the swing after the
    // capture, about her up.
    const w = pose.wob ?? 0;
    const nose = toEye.map((n, i) => (n / len) * Math.cos(a) + side[i] * Math.sin(a) * 0.94 + upward[i] * Math.sin(a) * 0.34 + side[i] * Math.sin(w));
    const nl = Math.hypot(...nose);
    const f = nose.map((n) => n / nl);
    const r = roll + 0.15 * Math.sin(t * 0.3);
    const u0 = upward.map((n, i) => n * Math.cos(r) + side[i] * Math.sin(r));
    const dotUF = u0.reduce((s, n, i) => s + n * f[i], 0);
    const u1 = u0.map((n, i) => n - f[i] * dotUF);
    const ul = Math.hypot(...u1);
    world.setFloatModel('columbia', { kind: 'columbia', km: at, sizeKm: spec.sizeKm, forward: f, up: u1.map((n) => n / ul), pose: { fwd: puffOf(t, puffs.fwd), side: puffOf(t, puffs.side), t } });
  }
  // Each puff of Columbia's jets heard faintly as it starts.
  function apolloDockSounds(chosen, wasTime) {
    if (!chosen.rail.dock && !chosen.rail.undock) return;
    for (const at of [...DOCK_PUFFS.fwd, ...DOCK_PUFFS.side, ...UNDOCK_PUFFS.fwd, ...UNDOCK_PUFFS.side]) {
      if (at > wasTime && at <= courseTime) sound.cue('rcs');
    }
  }
  // Eagle's landing felt from her window (rail.landing; the user, 2026-11-20: "진동은 별로고
  // 나머지는 해봐"): her shadow on the ground where the Sun throws it, from the start of the
  // descent until she lifts off; from `dust` the engine's blast blowing dust out across the
  // ground, gone the moment the engine is cut at `touch` (no air holds it); the contact
  // light on the panel from `contact` (cabinLamp). Both drawn over the window, under the
  // frame (cabinGround), the shadow as its outline on the true ground seen from the eye:
  // as a model on the ground it lay nearer than the view's near plane (some 1.4 km there).
  const LANDER_TALL_KM = 0.007;
  const LANDER_WIDE_KM = 0.0095;
  // The lander's shadow, along (0 at her feet, 1 at the top of her antennas) and across
  // (-0.5 to 0.5): splayed legs, the descent stage, the ascent stage and its antennas.
  const LANDER_OUTLINE = [[0, -0.46], [0.06, -0.46], [0.22, -0.31], [0.52, -0.27], [0.84, -0.21], [0.95, -0.07], [1, -0.02], [0.95, 0.1], [0.84, 0.23], [0.52, 0.27], [0.22, 0.31], [0.06, 0.46], [0, 0.46], [0.12, 0]];
  let landingNow = { dust: 0, shadow: null };
  function apolloLanding(chosen, base) {
    const L = chosen.rail.landing;
    const t = courseTime;
    let shadow = null;
    if (L && t >= 505 && t < 700) {
      const moon = here('moon'), sun = here('sun');
      const fromMoon = base.position.map((n, i) => n - moon.position[i]);
      const r = Math.hypot(...fromMoon);
      const up = fromMoon.map((n) => n / r);
      const h = r - moon.radiusKm;
      const toSun = sun.position.map((n, i) => n - base.position[i]);
      const sl = Math.hypot(...toSun);
      const s = toSun.map((n) => n / sl);
      const sinE = s.reduce((q, n, i) => q + n * up[i], 0);
      // (A Sun under 2 degrees throws no shadow worth the name; one higher than 80 none to see.)
      if (h < 4 && sinE > 0.035 && sinE < 0.98) {
        const away = s.map((n, i) => -(n - up[i] * sinE));
        const al = Math.hypot(...away);
        const along = away.map((n) => n / al);
        const across = [up[1] * along[2] - up[2] * along[1], up[2] * along[0] - up[0] * along[2], up[0] * along[1] - up[1] * along[0]];
        const cotE = Math.sqrt(1 - sinE * sinE) / sinE;
        const long = Math.min(25 * LANDER_WIDE_KM, LANDER_TALL_KM * cotE);
        const feet = moon.position.map((n, i) => n + up[i] * moon.radiusKm + along[i] * h * cotE);
        shadow = LANDER_OUTLINE.map(([x, y]) => feet.map((n, i) => n + along[i] * x * long + across[i] * y * LANDER_WIDE_KM));
      }
    }
    landingNow = { dust: L && t > L.dust && t < L.touch ? smoothstep01((t - L.dust) / (L.touch - 2 - L.dust)) : 0, shadow };
  }
  // Drawn each frame with the view as it stands (cupolaLight, after the window's drift).
  function cabinGround() {
    const { dust, shadow } = course ? landingNow : { dust: 0, shadow: null };
    let canvas = document.getElementById('cabinDust');
    if (!dust && !shadow) {
      if (canvas) canvas.hidden = true;
      return;
    }
    if (!canvas) {
      document.body.insertAdjacentHTML('beforeend', '<canvas id="cabinDust" aria-hidden="true" style="position:fixed;inset:0;width:100%;height:100%;z-index:4;pointer-events:none"></canvas>');
      canvas = document.getElementById('cabinDust');
    }
    canvas.hidden = false;
    const W = Math.round(innerWidth / 2), H = Math.round(innerHeight / 2);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const g = canvas.getContext('2d');
    g.clearRect(0, 0, W, H);
    if (shadow) {
      const f = forward(state.orientation), rt = right(state.orientation), u = rotateVector(state.orientation, [0, 1, 0]);
      const vh = H / (2 * Math.tan(world.fov() / 2));
      const pts = [];
      for (const p of shadow) {
        const d = p.map((n, i) => n - state.position[i]);
        const z = d.reduce((q, n, i) => q + n * f[i], 0);
        if (z <= 0.001) { pts.length = 0; break; }
        pts.push([W / 2 + (d.reduce((q, n, i) => q + n * rt[i], 0) / z) * vh, H / 2 - (d.reduce((q, n, i) => q + n * u[i], 0) / z) * vh]);
      }
      if (pts.length) {
        g.save();
        g.filter = 'blur(1px)';
        g.fillStyle = 'rgba(4,4,6,0.7)';
        g.beginPath();
        pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.fill();
        g.restore();
      }
    }
    if (dust) cabinDustDraw(g, W, H, dust);
  }
  // The dust blown out by Eagle's engine, over the window and under the frame: a low haze and
  // streaks racing out from below the middle, along the ground and away (k 0..1).
  let dustBits = null;
  function cabinDustDraw(g, W, H, k) {
    const haze = g.createLinearGradient(0, H * 0.35, 0, H);
    haze.addColorStop(0, 'rgba(150,140,124,0)');
    haze.addColorStop(1, `rgba(150,140,124,${(0.32 * k).toFixed(3)})`);
    g.fillStyle = haze;
    g.fillRect(0, 0, W, H);
    const now = performance.now() / 1000;
    // Each bit races out from under her along the ground toward the horizon (about 55% down
    // the screen), fast at first, slowing and thinning as it goes away.
    if (!dustBits) dustBits = Array.from({ length: 150 }, (_, i) => ({ to: -0.5 + 2 * ((i * 0.618) % 1), from: 0.35 + 0.3 * ((i * 0.41) % 1), life: 0.45 + ((i * 0.37) % 1) * 0.5, t0: (i * 0.173) % 1 }));
    const hy = H * 0.55;
    const at = (b, x) => {
      const e = 1 - (1 - x) ** 2.2;
      return [W * (b.from + (b.to - b.from) * e), H * 1.02 + (hy - H * 1.02) * e];
    };
    g.lineCap = 'round';
    for (const b of dustBits) {
      const x = (now / b.life + b.t0) % 1;
      const [px, py] = at(b, x);
      const [qx, qy] = at(b, Math.max(0, x - 0.09));
      const alpha = k * 0.42 * (1 - x) * Math.min(1, x * 8);
      g.strokeStyle = `rgba(196,184,164,${alpha.toFixed(3)})`;
      g.lineWidth = 0.6 + 2.2 * (1 - x);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(qx, qy);
      g.stroke();
    }
  }
  // Eagle's altimeter (the user, 2026-11-21: "고도계는 어디에 있어?", "1안으로"): the big round
  // gauge at the lower left of her panel (rail.landing.gauge: its middle and the radius of its
  // face inside the ticks, in the cabin picture's pixels) given a working needle over its
  // painted one, on a scale that opens out low down (0 at seven o'clock, 120 km at five, 300
  // degrees round: 15 m and 50 m some 30 degrees apart), with the height in figures in a
  // small window under the middle and ALT over it. Her eye's height less the cabin's own
  // 8 m, so it reads 0 on the ground.
  const ALT_TOP_M = 120000;
  let altNeedle = null;
  function cabinAltimeter(frame, px, py) {
    const L = course ? courseById(course).rail?.landing : null;
    let dial = document.getElementById('cabinAltimeter');
    const on = L?.gauge && frame && !frame.hidden && frame.naturalWidth && frame.dataset.cabin === 'assets/tours/eagle-cabin.webp';
    if (!on) {
      if (dial) dial.hidden = true;
      altNeedle = null;
      return;
    }
    if (!dial) {
      document.body.insertAdjacentHTML('beforeend', '<canvas id="cabinAltimeter" aria-hidden="true" style="position:fixed;z-index:6;pointer-events:none"></canvas>');
      dial = document.getElementById('cabinAltimeter');
    }
    const nw = frame.naturalWidth, nh = frame.naturalHeight, W = innerWidth, H = innerHeight;
    const s0 = Math.max(W / nw, H / nh), S = s0 * 1.04;
    const ox = (W - nw * s0) * 0.5, oy = (H - nh * s0) * 0.45;
    const [gx, gy, gr] = L.gauge;
    const cx = W / 2 + (ox + gx * s0 - W / 2) * 1.04 + px, cy = H / 2 + (oy + gy * s0 - H / 2) * 1.04 + py;
    const r = gr * S;
    const size = Math.ceil(2 * r + 4);
    const dpr = Math.min(3, devicePixelRatio || 1);
    if (dial.width !== Math.round(size * dpr)) { dial.width = Math.round(size * dpr); dial.height = Math.round(size * dpr); }
    Object.assign(dial.style, { left: `${(cx - size / 2).toFixed(1)}px`, top: `${(cy - size / 2).toFixed(1)}px`, width: `${size}px`, height: `${size}px`, filter: frame.style.filter });
    dial.hidden = false;
    const moon = here('moon');
    const m = Math.max(0, (Math.hypot(...state.position.map((n, i) => n - moon.position[i])) - moon.radiusKm - 0.008) * 1000);
    const want = (300 * Math.log10(1 + Math.min(m, ALT_TOP_M))) / Math.log10(1 + ALT_TOP_M);
    // (A needle has some weight: it follows over a fifth of a second.)
    altNeedle = altNeedle === null ? want : altNeedle + (want - altNeedle) * 0.2;
    const g = dial.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size, size);
    g.translate(size / 2, size / 2);
    // The face over the painted needle, a little lighter at the middle.
    const face = g.createRadialGradient(0, 0, 0, 0, 0, r);
    face.addColorStop(0, '#1d1d1d');
    face.addColorStop(1, '#111');
    g.fillStyle = face;
    g.beginPath();
    g.arc(0, 0, r, 0, 2 * Math.PI);
    g.fill();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#d8c39a';
    g.font = `700 ${(r * 0.2).toFixed(1)}px 'Arial Narrow', Arial, sans-serif`;
    g.fillText('ALT', 0, -r * 0.42);
    // The figures in a little window.
    const text = m >= 1000 ? `${(m / 1000).toFixed(m >= 10000 ? 0 : 1)} km` : `${Math.round(m)} m`;
    g.fillStyle = '#050505';
    g.fillRect(-r * 0.46, r * 0.3, r * 0.92, r * 0.3);
    g.strokeStyle = '#3c3a36';
    g.lineWidth = Math.max(1, r * 0.03);
    g.strokeRect(-r * 0.46, r * 0.3, r * 0.92, r * 0.3);
    g.fillStyle = '#f2e6c8';
    g.font = `700 ${(r * 0.21).toFixed(1)}px ui-monospace, Consolas, monospace`;
    g.fillText(text, 0, r * 0.46);
    // The needle: cream ahead, dark behind, from seven o'clock round.
    g.rotate(((-150 + altNeedle) * Math.PI) / 180);
    g.fillStyle = '#e9dcbc';
    g.beginPath();
    g.moveTo(-r * 0.035, 0);
    g.lineTo(0, -r * 0.93);
    g.lineTo(r * 0.035, 0);
    g.closePath();
    g.fill();
    g.fillStyle = '#2a2a2a';
    g.fillRect(-r * 0.03, 0, r * 0.06, r * 0.3);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.translate(size / 2, size / 2);
    g.fillStyle = '#7d7d78';
    g.beginPath();
    g.arc(0, 0, r * 0.08, 0, 2 * Math.PI);
    g.fill();
  }
  // The contact light on Eagle's panel (rail.landing.lamp: where, in the cabin picture's
  // pixels), dark until a probe under her feet touches the ground at `contact`, then lit blue
  // till she lifts off; placed with the frame as it lies and drifts (cabinKeyPlace).
  function cabinLamp(frame, px, py) {
    const L = course ? courseById(course).rail?.landing : null;
    let lamp = document.getElementById('contactLamp');
    const on = L?.lamp && frame && !frame.hidden && frame.naturalWidth && frame.dataset.cabin === 'assets/tours/eagle-cabin.webp';
    if (!on) {
      // (Its display is flex: the hidden attribute would not hide it.)
      if (lamp) lamp.style.display = 'none';
      return;
    }
    if (!lamp) {
      document.body.insertAdjacentHTML('beforeend', '<div id="contactLamp" aria-hidden="true" style="position:fixed;z-index:6;pointer-events:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;text-align:center;border-radius:4px;border:2px solid #3b3f45;font-family:\'Arial Narrow\',Arial,sans-serif;font-weight:700;letter-spacing:.06em;line-height:1.1;transition:background .08s,color .08s,box-shadow .08s">LUNAR<br>CONTACT</div>');
      lamp = document.getElementById('contactLamp');
    }
    const nw = frame.naturalWidth, nh = frame.naturalHeight, W = innerWidth, H = innerHeight;
    const s0 = Math.max(W / nw, H / nh), S = s0 * 1.04;
    const ox = (W - nw * s0) * 0.5, oy = (H - nh * s0) * 0.45;
    const [x0, y0, x1, y1] = L.lamp;
    const x = W / 2 + (ox + x0 * s0 - W / 2) * 1.04 + px, y = H / 2 + (oy + y0 * s0 - H / 2) * 1.04 + py;
    const lit = courseTime >= L.contact && courseTime < 700;
    Object.assign(lamp.style, {
      left: `${x.toFixed(1)}px`, top: `${y.toFixed(1)}px`, width: `${((x1 - x0) * S).toFixed(1)}px`, height: `${((y1 - y0) * S).toFixed(1)}px`,
      fontSize: `${Math.max(6, 26 * S).toFixed(1)}px`,
      background: lit ? 'radial-gradient(ellipse at 50% 45%, #d8f0ff 0%, #5fb4ff 55%, #2f78c8 100%)' : 'linear-gradient(#24282e, #1a1d22)',
      color: lit ? '#0b2a4a' : '#565c64',
      boxShadow: lit ? '0 0 14px 4px rgba(90,170,255,.7), inset 0 0 6px rgba(255,255,255,.6)' : 'inset 0 1px 3px rgba(0,0,0,.8)',
      filter: lit ? 'none' : frame.style.filter,
      display: 'flex',
    });
  }
  // McCandless flying himself, in his helmet (the user, 2026-11-20: "우주 유영을 자기가
  // 컨트롤 할 수 있게 해보자. 너무 멀어지거나, 연료를 다 쓰면, 챌린저에서 줄을 발사해서
  // 끌어당기는걸로 하고. 그럼 손목 안 쪽에 연료 게이지 보여주고"; 150 m). Until the first
  // push he goes as the course takes him; from then he goes where his jets send him and
  // keeps going (nothing slows him but a push the other way), always looking back at
  // Challenger unless the head is turned by a drag, and a push goes the way he looks.
  // Out past 150 m, or with the nitrogen gone, Challenger shoots a line to him and reels
  // him in to 30 m, his tanks full again.
  const MMU_KM_PER_M = 2.8; // the course's km for one true metre: "about 100 m" stands at 280 km
  const MMU_FAR_M = 150;
  const MMU_NEAR_M = 30;
  const MMU_BURST = 5; // km/s gained with each burst (some 2 m/s)
  const MMU_BURST_FUEL = 0.035; // of full tanks, each burst (28 in all)
  const MMU_TOP = 24; // km/s at most (some 9 m/s)
  const MMU_SHOOT_S = 2; // the line on its way
  const MMU_PULL_S = 10; // and reeling him in
  const mmuFly = { on: false, onT: 0, rel: null, vel: [0, 0, 0], fuel: 1, line: null, keys: 0, puffAt: 0, held: 0, thrust: 0, grip: 0, shake: 0, warned: 1, needle: 1 };
  function mmuFlyReset() {
    Object.assign(mmuFly, { on: false, rel: null, vel: [0, 0, 0], fuel: 1, line: null, keys: 0, held: 0, thrust: 0, shake: 0, warned: 1 });
  }
  function mmuNote(text) {
    let note = document.getElementById('mmuNote');
    if (!note) {
      document.body.insertAdjacentHTML('beforeend', '<div id="mmuNote" role="status" style="position:fixed;left:50%;top:30vh;z-index:9;width:min(78vw,420px);transform:translateX(-50%);pointer-events:none;padding:8px 12px;border-radius:10px;background:rgba(4,8,18,.6);color:#ffe9b0;font:600 14px/1.45 system-ui,sans-serif;text-align:center;text-shadow:0 1px 2px #000;word-break:keep-all"></div>');
      note = document.getElementById('mmuNote');
    }
    note.textContent = text;
    note.hidden = false;
    note.getAnimations().forEach((a) => a.cancel());
    note.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 4500, fill: 'forwards' });
  }
  function mmuFlyStep(chosen, dt, key) {
    if (courseTime < 0) { mmuFlyReset(); return; }
    if (!cupolaOn) return;
    const hub = here('hubble').position;
    const push = mmuFly.line ? 0 : Math.max(-1, Math.min(1, key + mmuFly.keys));
    // One burst for each press (the user, 2026-11-20: "계속 누르고 있으니까, 기관총 소리 난다. 한 번에
    // 한 번씩만 가동"): the jets fire as a key goes down and not again till it is let go.
    const pressed = Math.sign(push);
    const thrust = mmuFly.fuel > 0 && pressed && pressed !== mmuFly.held ? pressed : 0;
    mmuFly.held = pressed;
    if (!mmuFly.on && thrust) {
      mmuFly.on = true;
      mmuFly.onT = courseTime;
      mmuFly.rel = state.position.map((n, i) => n - hub[i]);
      mmuFly.vel = [0, 0, 0];
    }
    if (!mmuFly.on) return;
    if (thrust) {
      // The way he looks, the head's turn in it (cupolaFloat).
      const ahead = forward(state.orientation);
      mmuFly.vel = mmuFly.vel.map((v, i) => v + ahead[i] * thrust * MMU_BURST);
      const speed = Math.hypot(...mmuFly.vel);
      if (speed > MMU_TOP) mmuFly.vel = mmuFly.vel.map((v) => (v * MMU_TOP) / speed);
      mmuFly.fuel = Math.max(0, mmuFly.fuel - MMU_BURST_FUEL);
      headTurn.at = performance.now();
      sound.cue(thrust > 0 ? 'jet' : 'jetBack');
      // (A phone that can, buzzes with the burst; iPhone browsers cannot.)
      try { navigator.vibrate?.(45); } catch { /* no buzzing here */ }
      mmuPuff(thrust > 0 ? 'back' : 'front');
      mmuFly.shake = 1;
    }
    // The gloves press the handle while the key is held; the view shakes with the burst and settles.
    mmuFly.thrust = mmuFly.line ? 0 : pressed;
    mmuFly.shake = Math.max(0, mmuFly.shake - dt * 2.4);
    // Low on nitrogen: three beeps at a quarter, and again at a tenth.
    for (const mark of [0.25, 0.1]) {
      if (mmuFly.fuel < mark && mmuFly.warned > mark) { mmuFly.warned = mark; sound.cue('lowFuel'); }
    }
    if (mmuFly.fuel > 0.3) mmuFly.warned = 1;
    const far = Math.hypot(...mmuFly.rel) / MMU_KM_PER_M;
    if (!mmuFly.line && (far > MMU_FAR_M || mmuFly.fuel <= 0)) {
      mmuFly.line = { t: 0, fromKm: Math.hypot(...mmuFly.rel), latched: false };
      sound.cue('lineShoot');
      mmuNote(far > MMU_FAR_M ? t('너무 멀어졌습니다. 챌린저가 줄을 쏘아 끌어당깁니다.') : t('질소가 다 떨어졌습니다. 챌린저가 줄을 쏘아 끌어당깁니다.'));
      sound.cue('click');
    }
    if (mmuFly.line) {
      const line = mmuFly.line;
      line.t += dt;
      if (line.t <= MMU_SHOOT_S) {
        mmuFly.rel = mmuFly.rel.map((n, i) => n + mmuFly.vel[i] * dt);
        line.fromKm = Math.hypot(...mmuFly.rel);
      } else {
        if (!line.latched) { line.latched = true; sound.cue('lineLatch'); sound.cue('reel'); }
        const x = Math.min(1, (line.t - MMU_SHOOT_S) / MMU_PULL_S);
        const ease = x * x * (3 - 2 * x);
        const km = line.fromKm + (MMU_NEAR_M * MMU_KM_PER_M - line.fromKm) * ease;
        const length = Math.hypot(...mmuFly.rel) || 1;
        mmuFly.rel = mmuFly.rel.map((n) => (n / length) * km);
        mmuFly.vel = [0, 0, 0];
        if (x >= 1) {
          mmuFly.line = null;
          mmuFly.fuel = 1;
          mmuNote(t('질소를 다시 채웠습니다.'));
        }
      }
    } else {
      mmuFly.rel = mmuFly.rel.map((n, i) => n + mmuFly.vel[i] * dt);
      // Not through her: 12 m off he touches her and stops coming nearer.
      const length = Math.hypot(...mmuFly.rel);
      const touchKm = 12 * MMU_KM_PER_M;
      if (length < touchKm) {
        const out = mmuFly.rel.map((n) => n / (length || 1));
        mmuFly.rel = out.map((n) => n * touchKm);
        const inward = Math.min(0, mmuFly.vel.reduce((acc, v, i) => acc + v * out[i], 0));
        mmuFly.vel = mmuFly.vel.map((v, i) => v - out[i] * inward);
      }
    }
    state = { ...state, ...mmuFlyAt(here('earth'), here('hubble'), mmuFly.rel) };
    state = { ...state, orientation: cupolaFloat(state) };
  }
  // A white breath of nitrogen at the foot of the view: from both lower corners for a push
  // ahead (the jets behind him blow back past his sides), from the top for one back.
  function mmuPuff(way) {
    const spots = way === 'back' ? [['left:2%', 'bottom:4%', -1, 1], ['right:2%', 'bottom:4%', 1, 1]] : [['left:30%', 'top:-8%', 0, -1]];
    for (const [x, y, ox, oy] of spots) {
      document.body.insertAdjacentHTML('beforeend', `<div class="spacewalkPuff" aria-hidden="true" style="position:fixed;${x};${y};width:30vmin;height:30vmin;z-index:4;pointer-events:none;border-radius:50%;background:radial-gradient(circle, rgba(255,255,255,.6) 0%, rgba(235,240,255,.28) 35%, rgba(255,255,255,0) 70%)"></div>`);
      const puff = document.body.lastElementChild;
      puff.animate([
        { transform: 'translate(0, 0) scale(.3)', opacity: 0.8 },
        { transform: `translate(${ox * 12}vmin, ${oy * 8}vmin) scale(1.4)`, opacity: 0 },
      ], { duration: 800, easing: 'ease-out', fill: 'forwards' }).finished.then(() => puff.remove(), () => puff.remove());
    }
  }
  // Where a point of space stands on the screen, or null behind.
  function mmuOnScreen(point) {
    const to = point.map((n, i) => n - state.position[i]);
    const ahead = forward(state.orientation);
    const c = to.reduce((acc, n, i) => acc + n * ahead[i], 0);
    if (c <= 0) return null;
    const across = right(state.orientation);
    const upward = rotateVector(state.orientation, [0, 1, 0]);
    const vh = innerHeight / (2 * Math.tan(world.fov() / 2));
    return [innerWidth / 2 + (to.reduce((acc, n, i) => acc + n * across[i], 0) / c) * vh, innerHeight / 2 - (to.reduce((acc, n, i) => acc + n * upward[i], 0) / c) * vh];
  }
  // The jets' two keys, the gauge on the inside of his left wrist (nitrogen and how far
  // Challenger is), and the line from her bay.
  // On the left glove of the hands picture (its pixels, from GPT's check7.json).
  const DIAL = { x: 255, y: 1635, r: 57 };
  const COUNTER = { x: 354.5, y: 1667.5, turn: 15, size: 30 };
  function mmuFlyUi(inHelmet, dt) {
    const show = inHelmet && Boolean(course && courseById(course)?.rail?.mmu);
    let keys = document.getElementById('mmuKeys');
    if (show && !keys) {
      document.body.insertAdjacentHTML('beforeend', `<div id="mmuKeys" style="position:fixed;left:14px;top:calc(57vh - 148px);z-index:9;display:flex;flex-direction:column;gap:12px"><button type="button" data-way="1" aria-label="${t('앞으로')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/><path d="M6 19l6-6 6 6" opacity=".55"/></svg></button><button type="button" data-way="-1" aria-label="${t('뒤로')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6"/><path d="M6 5l6 6 6-6" opacity=".55"/></svg></button></div>`);
      keys = document.getElementById('mmuKeys');
      for (const button of keys.querySelectorAll('button')) {
        Object.assign(button.style, { width: '60px', height: '60px', borderRadius: '50%', border: '1.5px solid rgba(232,196,120,.75)', background: 'rgba(10,14,22,.55)', padding: '0', display: 'grid', placeItems: 'center', touchAction: 'none', userSelect: 'none', webkitUserSelect: 'none', transition: 'transform .08s, background .08s' });
        Object.assign(button.firstElementChild.style, { width: '28px', height: '28px', stroke: '#f0d9a0', strokeWidth: '2.4', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', pointerEvents: 'none' });
        const way = Number(button.dataset.way);
        const down = (e) => { e.preventDefault(); e.stopPropagation(); mmuFly.keys = way; button.style.background = 'rgba(232,196,120,.42)'; button.style.transform = 'scale(.92)'; button.setPointerCapture?.(e.pointerId); };
        const up = (e) => { e.stopPropagation(); if (mmuFly.keys === way) mmuFly.keys = 0; button.style.background = 'rgba(10,14,22,.55)'; button.style.transform = ''; };
        button.addEventListener('pointerdown', down);
        button.addEventListener('pointerup', up);
        button.addEventListener('pointercancel', up);
        button.addEventListener('lostpointercapture', up);
      }
    }
    if (keys) keys.hidden = !show;
    if (!show) mmuFly.keys = 0;
    // The gauge rides with the hands (the same layer and drift). It is drawn on the glove
    // itself (the hands picture, GPT's order 7: a pressure dial strapped on and a counter
    // beside it; the user's pick "나", "좋 더 진짜스럽게", "위치 안 맞는다"); the game
    // turns its needle with the nitrogen left (empty at the lower left, in the red; full
    // at the lower right) and turns the counter's figures to the metres from Challenger.
    const hands = document.getElementById('spacewalkHands');
    let wrist = document.getElementById('mmuWrist');
    if (show && hands && !wrist) {
      hands.insertAdjacentHTML('afterend', `<div id="mmuWrist" aria-hidden="true" style="position:fixed;inset:0;z-index:5;pointer-events:none"><svg style="position:absolute;overflow:visible"><g class="needle"><path d="M${DIAL.x} ${DIAL.y + 9} L${DIAL.x} ${DIAL.y - DIAL.r * 0.78}" stroke="#141414" stroke-width="4.5" stroke-linecap="round"/><path d="M${DIAL.x} ${DIAL.y - DIAL.r * 0.55} L${DIAL.x} ${DIAL.y - DIAL.r * 0.78}" stroke="#b3202a" stroke-width="4.5" stroke-linecap="round"/></g><circle cx="${DIAL.x}" cy="${DIAL.y}" r="6" fill="#1c1c1c"/><circle cx="${DIAL.x - 1.5}" cy="${DIAL.y - 1.5}" r="2" fill="#8c8c8c"/><text class="range" x="${COUNTER.x}" y="${COUNTER.y}" transform="rotate(${COUNTER.turn} ${COUNTER.x} ${COUNTER.y})" text-anchor="middle" dominant-baseline="central" fill="#efe9da" font-family="'Courier New',monospace" font-weight="700" font-size="${COUNTER.size}" letter-spacing="2"></text></svg></div>`);
      wrist = document.getElementById('mmuWrist');
    }
    if (wrist) {
      wrist.hidden = !(show && hands && !hands.hidden);
      if (!wrist.hidden) {
        wrist.style.transform = hands.style.transform;
        const nw = hands.naturalWidth || 1206, nh = hands.naturalHeight || 1971;
        const s0 = Math.max(innerWidth / nw, innerHeight / nh);
        const ox = (innerWidth - nw * s0) * 0.5, oy = (innerHeight - nh * s0) * 0.45;
        const svgEl = wrist.firstElementChild;
        if (svgEl.dataset.size !== `${nw}x${nh}x${s0}`) {
          svgEl.dataset.size = `${nw}x${nh}x${s0}`;
          svgEl.setAttribute('viewBox', `0 0 ${nw} ${nh}`);
          Object.assign(svgEl.style, { left: `${ox.toFixed(1)}px`, top: `${oy.toFixed(1)}px`, width: `${(nw * s0).toFixed(1)}px`, height: `${(nh * s0).toFixed(1)}px` });
        }
        // The needle eases toward the nitrogen left, as a real one would, a little behind.
        mmuFly.needle += (mmuFly.fuel - mmuFly.needle) * Math.min(1, dt * 6);
        const angle = -135 + 270 * mmuFly.needle;
        svgEl.querySelector('.needle').setAttribute('transform', `rotate(${angle.toFixed(1)} ${DIAL.x} ${DIAL.y})`);
        const hub = here('hubble').position;
        const metres = Math.min(999, Math.round(Math.hypot(...state.position.map((n, i) => n - hub[i])) / MMU_KM_PER_M));
        const text = String(metres).padStart(3, '0');
        const range = svgEl.querySelector('.range');
        if (range.textContent !== text) range.textContent = text;
      }
    }
    // The line, drawn as a rope (the user, 2026-11-20: "줄을 좀 리얼하게 그리고"): braided,
    // pale and a little worn, thin at Challenger and thick by him; it whips out in a curve with
    // a hook at its end, then straightens and hums taut while the winch reels him in.
    let svg = document.getElementById('mmuLine');
    const line = show ? mmuFly.line : null;
    if (line && !svg) {
      document.body.insertAdjacentHTML('beforeend', '<svg id="mmuLine" aria-hidden="true" style="position:fixed;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;overflow:visible"><g class="rope" fill="none" stroke-linecap="round"></g><g class="hook" fill="none" stroke="#c9ccd2" stroke-width="2.4" stroke-linecap="round"><path d="M0 0 v9 a5 5 0 1 0 8 -4"/><circle r="2.4" fill="#8d9199" stroke="none"/></g></svg>');
      svg = document.getElementById('mmuLine');
    }
    if (svg) {
      const from = line ? mmuOnScreen(here('hubble').position) : null;
      svg.style.display = from ? '' : 'none';
      if (from) {
        const to = [innerWidth * 0.5, innerHeight * 1.06];
        const out = Math.min(1, line.t / MMU_SHOOT_S);
        const reach = 1 - (1 - out) ** 2;
        const tip = [from[0] + (to[0] - from[0]) * reach, from[1] + (to[1] - from[1]) * reach];
        const dx = tip[0] - from[0], dy = tip[1] - from[1];
        const span = Math.hypot(dx, dy) || 1;
        const nx = -dy / span, ny = dx / span;
        // Slack while it flies (a bow and a travelling wave), all but straight once latched.
        const slack = line.latched ? 0.012 : 0.16 * (1 - out * 0.6);
        const time = performance.now() / 1000;
        const N = 28;
        const pts = [];
        for (let k = 0; k <= N; k++) {
          const s = k / N;
          const bow = Math.sin(s * Math.PI) * slack * span;
          const wave = Math.sin(s * 9 - time * (line.latched ? 30 : 11)) * (line.latched ? 0.6 : 7) * Math.sin(s * Math.PI);
          pts.push([from[0] + dx * s + nx * (bow + wave), from[1] + dy * s + ny * (bow + wave)]);
        }
        const g = svg.querySelector('.rope');
        if (g.childElementCount !== N * 3) {
          g.innerHTML = '';
          for (let k = 0; k < N; k++) g.insertAdjacentHTML('beforeend', '<line stroke="#4d4537"/><line stroke="#d8cfb6"/><line stroke="#8a7d62" stroke-dasharray="2.2 2.6"/>');
        }
        const lines = g.children;
        for (let k = 0; k < N; k++) {
          const [a, c] = [pts[k], pts[k + 1]];
          const w = 1.2 + 6.8 * ((k + 0.5) / N) ** 1.6;
          for (let layer = 0; layer < 3; layer++) {
            const el = lines[k * 3 + layer];
            el.setAttribute('x1', a[0].toFixed(1)); el.setAttribute('y1', a[1].toFixed(1));
            el.setAttribute('x2', c[0].toFixed(1)); el.setAttribute('y2', c[1].toFixed(1));
            // Dark edge, pale body, and the braid's twist across it.
            el.setAttribute('stroke-width', (layer === 0 ? w + 1.6 : layer === 1 ? w : w * 0.55).toFixed(2));
            if (layer === 2) el.setAttribute('stroke-dashoffset', ((line.latched ? -time * 40 : 0) + k * 1.3).toFixed(1));
          }
        }
        // The hook at the free end while it flies, turned along its way.
        const hook = svg.querySelector('.hook');
        hook.style.display = line.latched ? 'none' : '';
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
        hook.setAttribute('transform', `translate(${tip[0].toFixed(1)} ${tip[1].toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${(0.6 + reach * 1.4).toFixed(2)})`);
      }
    }
  }
  function cupolaFloat(st) {
    const f = floatAt();
    // A window off to one side (rail.cabins[].aim: where on the screen, from its middle, as
    // parts of its width and height, what the course looks at should stand): the view
    // turns so that it stands there, in the glass.
    let yaw = f.yaw, pitch = f.pitch;
    const chosen = course ? courseById(course) : null;
    // (The entry of the frame now shown: the aim held till the frame is swapped under the
    // veil; let go at the course's second, the view jumped before the frame did.)
    const shown = document.getElementById('cupolaFrame')?.dataset.cabin;
    const entry = chosen?.rail?.cabins ? [...chosen.rail.cabins].reverse().find((c) => courseTime >= c.at && c.cabin === shown) : null;
    // (cabins[].tilt: the head tipped back that far, Eagle's overhead window looked up through.)
    if (entry?.tilt) pitch += entry.tilt;
    if (entry?.aim) {
      const vh = innerHeight / (2 * Math.tan(world.fov() / 2));
      yaw += Math.atan((-entry.aim[0] * innerWidth) / vh);
      pitch += Math.atan((entry.aim[1] * innerHeight) / vh);
    }
    const feel = spacewalkFeel();
    return rotateLocal(st.orientation, yaw + feel.yaw, pitch + feel.pitch, feel.roll);
  }
  // Toggle switches drawn on a cabin's frame (rail.cabinKeys, in the picture's pixels: the
  // part that takes a press, the lever that flips, its label): the left one the sound
  // effects, the right one the music, up for on (the user, 2026-11-19: "왼쪽 토글에는 Sound,
  // 오른쪽은 Music이라고 써줘", the switches doing what they say). The lever is the frame's
  // own picture, flipped for off.
  // Words painted on a cabin's frame (rail.cabinWords: text, x and y of its middle and its
  // height, in the picture's pixels) (the user, 2026-11-19: "창문 어딘가에 아폴로 11이라고
  // 작게 써줘").
  function cabinWordsPlace(frame, px, py) {
    const words = course ? courseById(course).rail?.cabinWords : null;
    const els = [...document.querySelectorAll('.cabinWord')];
    if (!words || frame.hidden || !frame.naturalWidth) {
      for (const el of els) el.hidden = true;
      return;
    }
    const nw = frame.naturalWidth, nh = frame.naturalHeight, W = innerWidth, H = innerHeight;
    const s0 = Math.max(W / nw, H / nh), S = s0 * 1.04;
    const ox = (W - nw * s0) * 0.5, oy = (H - nh * s0) * 0.45;
    words.forEach((word, i) => {
      let el = els[i];
      if (!el) {
        document.body.insertAdjacentHTML('beforeend', `<div class="cabinWord" aria-hidden="true" style="position:fixed;left:0;top:0;z-index:6;pointer-events:none;white-space:nowrap;font-family:'Arial Narrow',Arial,sans-serif;font-weight:700;letter-spacing:.12em;color:rgba(236,232,220,.78);text-shadow:0 1px 1px rgba(0,0,0,.7);transform:translate(-50%,-50%)"></div>`);
        el = document.body.lastElementChild;
      }
      el.hidden = false;
      if (el.textContent !== word.text) el.textContent = word.text;
      const x = W / 2 + (ox + word.x * s0 - W / 2) * 1.04 + px, y = H / 2 + (oy + word.y * s0 - H / 2) * 1.04 + py;
      Object.assign(el.style, { left: `${x.toFixed(1)}px`, top: `${y.toFixed(1)}px`, fontSize: `${Math.max(7, word.size * S).toFixed(1)}px`, lineHeight: '1', filter: frame.style.filter });
    });
  }
  // The course's words at the foot of the window, on or off by the third switch (the user,
  // 2026-11-19: "자막을 on/off 할 수 있게 해줘"), kept for the next time.
  const CAPTIONS_KEY = 'oddity-cabin-captions';
  let captionsOn = (() => { try { return localStorage.getItem(CAPTIONS_KEY) !== '0'; } catch { return true; } })();
  function toggleCaptions() {
    captionsOn = !captionsOn;
    try { localStorage.setItem(CAPTIONS_KEY, captionsOn ? '1' : '0'); } catch { /* kept for this visit only */ }
    sound.cue('click');
  }
  // The same switch beside the moon while just looking, shown while a course with captions
  // runs (style.css #gazeCaption).
  document.getElementById('gazeCaption')?.addEventListener('click', toggleCaptions);
  function gazeCaptionKey() {
    const key = document.getElementById('gazeCaption');
    if (!key) return;
    const has = Boolean(course && courseById(course)?.rail?.captions);
    key.classList.toggle('has', has);
    key.classList.toggle('off', !captionsOn);
    const label = captionsOn ? t('자막 끄기') : t('자막 켜기');
    if (key.getAttribute('aria-label') !== label) key.setAttribute('aria-label', label);
  }
  const cabinOn = (does) => (does === 'sound' ? !sound.muted() : does === 'caption' ? captionsOn : sound.musicOn());
  function cabinKeyPlace(frame, px, py) {
    // (Each drawn on one cabin's picture: `cabin`, when the course has more than one.)
    const spots = (course ? courseById(course).rail?.cabinKeys : null)?.filter((k) => !k.cabin || k.cabin === frame.dataset.cabin);
    const keys = [...document.querySelectorAll('.cabinKey')];
    for (const key of keys.slice(spots?.length ?? 0)) key.hidden = true;
    if (!spots?.length || frame.hidden || !frame.naturalWidth) {
      for (const key of keys) key.hidden = true;
      return;
    }
    const nw = frame.naturalWidth, nh = frame.naturalHeight, W = innerWidth, H = innerHeight;
    // As the frame lies: covering the screen (object-fit), at 50% 45%, then scaled 1.04 about
    // the middle and moved by the drift.
    const s0 = Math.max(W / nw, H / nh), S = s0 * 1.04;
    const ox = (W - nw * s0) * 0.5, oy = (H - nh * s0) * 0.45;
    const at = (x, y) => [W / 2 + (ox + x * s0 - W / 2) * 1.04 + px, H / 2 + (oy + y * s0 - H / 2) * 1.04 + py];
    const px2 = (n) => `${n.toFixed(1)}px`;
    spots.forEach((spot, i) => {
      let key = keys[i];
      if (!key) {
        document.body.insertAdjacentHTML('beforeend', `<button class="cabinKey" type="button" style="position:fixed;left:0;top:0;z-index:6;margin:0;padding:0;border:0;background:transparent;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent"><span class="lever" style="position:absolute;background-repeat:no-repeat;transition:transform .16s ease-in"></span><span class="word" style="position:absolute;left:-50%;right:-50%;text-align:center;font-family:'Arial Narrow',Arial,sans-serif;font-weight:700;letter-spacing:.06em;color:#f2f0ea;text-shadow:0 1px 1px rgba(0,0,0,.85);white-space:nowrap"></span></button>`);
        key = document.body.lastElementChild;
        key.addEventListener('click', () => {
          // (The key may serve another cabin's switch by now: what it does is read at the press.)
          if (key.dataset.does === 'sound') {
            if (!sound.muted()) sound.cue('click');
            toggleSound();
            if (!sound.muted()) sound.cue('click');
          } else if (key.dataset.does === 'caption') {
            toggleCaptions();
          } else {
            toggleMusic();
            sound.cue('click');
          }
        });
      }
      key.hidden = false;
      key.dataset.does = spot.does;
      const on = cabinOn(spot.does);
      key.setAttribute('aria-label', spot.does === 'sound' ? (on ? t('효과음 끄기') : t('효과음 켜기')) : spot.does === 'caption' ? (on ? t('자막 끄기') : t('자막 켜기')) : (on ? t('배경 음악 끄기') : t('배경 음악 켜기')));
      key.setAttribute('aria-pressed', String(on));
      const [hx, hy] = at(spot.hit[0], spot.hit[1]);
      Object.assign(key.style, { left: px2(hx), top: px2(hy), width: px2((spot.hit[2] - spot.hit[0]) * S), height: px2((spot.hit[3] - spot.hit[1]) * S) });
      const lever = key.querySelector('.lever');
      // Off: the panel drawn again with the lever down (spot.down: the picture and where it
      // lies on the frame, in the frame's pixels) (the user, 2026-11-19: "gpt 한테 내렸을 때의
      // 이미지를 그려달라고 해서, 그걸 붙이자"); without one, the frame's own lever flipped.
      const down = !on && spot.down;
      const src = down ? `${import.meta.env.BASE_URL}${down.src}` : frame.src;
      if (lever.dataset.src !== src) { lever.dataset.src = src; lever.style.backgroundImage = `url("${src}")`; }
      Object.assign(lever.style, {
        left: px2((spot.lever[0] - spot.hit[0]) * S), top: px2((spot.lever[1] - spot.hit[1]) * S),
        width: px2((spot.lever[2] - spot.lever[0]) * S), height: px2((spot.lever[3] - spot.lever[1]) * S),
        backgroundSize: down ? `${px2(down.w * S)} ${px2(down.h * S)}` : `${px2(nw * S)} ${px2(nh * S)}`,
        backgroundPosition: down ? `${px2((down.x - spot.lever[0]) * S)} ${px2((down.y - spot.lever[1]) * S)}` : `${px2(-spot.lever[0] * S)} ${px2(-spot.lever[1] * S)}`,
        transform: on || down ? 'none' : 'scaleY(-1)',
        filter: frame.style.filter,
      });
      // The label, painted on the panel above its switch.
      const word = key.querySelector('.word');
      if (word.textContent !== spot.label) word.textContent = spot.label;
      Object.assign(word.style, { top: px2((spot.labelY - spot.hit[1]) * S), fontSize: px2(Math.max(7, 20 * S)), lineHeight: '1', transform: 'translateY(-100%)', filter: frame.style.filter });
    });
  }
  // A countdown in the cabin to the course's big moment (rail.countdown: `at` course seconds,
  // in 여기어때 잘난체, the user's pick of five on 2026-11-20 ("발사/이륙 폰트를 바꾸자"),
  // public/fonts/jalnan; Japanese and Chinese letters fall back to the bold sans,
  // shown from `from` seconds before, a beep each of the last `beeps`, then the burn's roar)
  // (the user, 2026-11-19, Apollo's first minute and a half going round the Earth: "그냥 지구만
  // 뺑뺑이 도는거야?", "카운트다운해줘").
  // Words now and then at the foot of the window, on what is happening and what happened
  // (rail.captions: from `at` course seconds, each for CAPTION_S, or `s` where a line read
  // aloud runs longer) (the user, 2026-11-19:
  // "중간 중간 설명 있으면 덜 지루할 것 같아").
  const CAPTION_S = 10;
  let captionShown = null;
  // Photographs shown over the window before the course begins (rail.photos: from, to in
  // course seconds, the picture, `pan` its left-right place in % from and to, `zoom` from
  // and to, `y` its up-down place and `origin` where it grows from) (the user, 2026-11-19,
  // Apollo: Kennedy's launch complex from the air, panned, then the Saturn V waiting on its
  // pad, then the countdown: "발사 단지 항공", "발사대의 새턴 5호").
  // (Its credit stands over the row of keys, which lie above the photo: style.css html.gaze #hud.)
  function cabinPhoto(chosen) {
    const list = cupolaOn ? chosen?.rail?.photos : null;
    let box = document.getElementById('cabinPhoto');
    const i = list ? list.findIndex((p) => courseTime >= p.from && courseTime < p.to) : -1;
    if (i < 0) {
      if (box) box.hidden = true;
      return;
    }
    if (!box) {
      document.body.insertAdjacentHTML('beforeend', `<div id="cabinPhoto" aria-hidden="true" style="position:fixed;inset:0;z-index:8;overflow:hidden;background:#000;pointer-events:none"><div class="pic" style="position:absolute;inset:0;background-size:cover;background-repeat:no-repeat;will-change:transform,opacity"></div><span style="position:absolute;right:10px;bottom:calc(66px + env(safe-area-inset-bottom));font:500 10px/1 system-ui,sans-serif;color:rgba(255,255,255,.6);text-shadow:0 1px 2px #000">${t('사진: NASA')}</span></div>`);
      box = document.getElementById('cabinPhoto');
    }
    box.hidden = false;
    const p = list[i];
    // One straight after another goes through the dark between them; the window gives way
    // to one, and one to the window, by the whole box fading.
    const after = list.some((q) => q.from === p.to);
    const before = list.some((q) => q.to === p.from);
    const pic = box.firstElementChild;
    // (Whose photo: NASA's unless rail.photos[].credit names another.)
    const credit = p.credit ? t`사진: ${p.credit}` : t('사진: NASA');
    if (box.lastElementChild.textContent !== credit) box.lastElementChild.textContent = credit;
    if (pic.dataset.src !== p.src) { pic.dataset.src = p.src; pic.style.backgroundImage = `url("${import.meta.env.BASE_URL}${p.src}")`; }
    const x = (courseTime - p.from) / (p.to - p.from);
    const ease = x * x * (3 - 2 * x);
    const [x0, x1] = p.pan ?? [50, 50];
    const [z0, z1] = p.zoom ?? [1, 1];
    pic.style.backgroundPosition = `${(x0 + (x1 - x0) * ease).toFixed(2)}% ${p.y ?? 50}%`;
    pic.style.transformOrigin = p.origin ?? '50% 50%';
    pic.style.transform = `scale(${(z0 + (z1 - z0) * ease).toFixed(4)})`;
    // Each comes up out of the dark, goes into it before the next, and the last gives way
    // to the window.
    const fade = 0.8 * (chosen.rail.testSpeed ?? 1);
    pic.style.opacity = Math.min(1, before ? (courseTime - p.from) / fade : 1, after ? (p.to - courseTime) / fade : 1).toFixed(3);
    // (fadeS: a photo's own, slower way in and out: McCandless's helmet, the user, 2026-11-20,
    // "화면 전환을 부드럽게".)
    const slow = (p.fadeS ?? 1.2) * (chosen.rail.testSpeed ?? 1);
    box.style.opacity = Math.min(1, before ? 1 : (courseTime - p.from) / slow, after ? 1 : (p.to - courseTime) / slow).toFixed(3);
  }
  // The mission's own clock under the date, with where she is: the day of the mission and
  // the hours since liftoff, as the course passes the true moments (rail.met: course
  // second and mission hour; rail.phases: from which course second, the name) (2026-11-19,
  // Apollo, so that eight days are felt in a course of minutes). Off with the captions.
  // (17px, as the clock's date over it: it was 14, the user, 2026-11-25: "글자 너무 작아".)
  function cabinMet(chosen) {
    const met = cupolaOn && captionsOn ? chosen?.rail?.met : null;
    let line = document.getElementById('cabinMet');
    if (!met || courseTime < met[0][0]) {
      if (line) line.hidden = true;
      return;
    }
    if (!line) {
      document.body.insertAdjacentHTML('beforeend', '<div id="cabinMet" aria-hidden="true" style="position:fixed;z-index:20;pointer-events:none;white-space:nowrap;font-family:var(--hand);font-size:17px;letter-spacing:.04em;color:#fff1d0;opacity:.85;text-shadow:0 2px 8px #000c"></div>');
      line = document.getElementById('cabinMet');
    }
    let h = met[met.length - 1][1];
    for (let i = 1; i < met.length; i++) {
      if (courseTime < met[i][0]) {
        const [s0, h0] = met[i - 1], [s1, h1] = met[i];
        h = h0 + ((h1 - h0) * (courseTime - s0)) / (s1 - s0);
        break;
      }
    }
    let phase = '';
    for (const [from, name] of chosen.rail.phases ?? []) if (courseTime >= from) phase = name;
    const mins = Math.floor(h * 60);
    const clock = `${String(Math.floor(mins / 60)).padStart(3, '0')}:${String(mins % 60).padStart(2, '0')}`;
    const text = `${t`임무 ${Math.floor(h / 24) + 1}일째`} · ${phase} · ${clock}`;
    if (line.textContent !== text) line.textContent = text;
    const under = document.getElementById('gazeClock')?.getBoundingClientRect();
    if (under) Object.assign(line.style, { left: `${under.left.toFixed(1)}px`, top: `${(under.bottom + 4).toFixed(1)}px` });
    line.hidden = false;
  }
  function cabinCaption(chosen) {
    const list = chosen?.rail?.captions;
    let box = document.getElementById('cabinCaption');
    const now = list && captionsOn ? [...list].reverse().find((c) => courseTime >= c.at && courseTime < c.at + (c.s ?? CAPTION_S)) : null;
    if (!now) {
      if (box && captionShown) box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' });
      captionShown = null;
      return;
    }
    if (!box) {
      // 16 px in a box up to 84vw (was 14 px, 78vw; the user, 2026-12-02: "자막은 좀 작아").
      // build/playtest/stagesweep.cjs copies this box: keep the two in step.
      document.body.insertAdjacentHTML('beforeend', '<div id="cabinCaption" aria-live="polite" style="position:fixed;left:50%;top:58vh;z-index:8;width:min(84vw,440px);transform:translateX(-50%);pointer-events:none;padding:8px 12px;border-radius:10px;background:rgba(4,8,18,.55);color:#f3efe4;font:500 16px/1.45 system-ui,sans-serif;text-align:center;text-shadow:0 1px 2px #000;word-break:keep-all;opacity:0"></div>');
      box = document.getElementById('cabinCaption');
    }
    // (Lower, under the window, in a cabin that asks it: cabins[].captionY, the user, 2026-11-21:
    // "자막은 창 아래로 내려", of Eagle's overhead window.)
    const shown = document.getElementById('cupolaFrame')?.dataset.cabin;
    const entry = chosen?.rail?.cabins ? [...chosen.rail.cabins].reverse().find((c) => courseTime >= c.at && c.cabin === shown) : null;
    const top = `${entry?.captionY ?? 58}vh`;
    if (box.style.top !== top) box.style.top = top;
    if (captionShown !== now) {
      captionShown = now;
      box.textContent = now.text;
      box.animate([{ opacity: 0, transform: 'translate(-50%, 6px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
    }
  }
  // The captions read aloud where the course has them in the language in use (rail.voice: the
  // languages; files public/assets/voice/<course id>-NN.mp3 in Korean, -NN-en.mp3 and so on in the
  // others, NN the caption's place from 01) (the user, 2026-11-26, the Moon course dubbed in 하린's
  // voice: "넣어. 개발해"). On and off with the sound effects, the voice being one of them (the
  // user: "효과음 = TTS 목소리", "2번으로 하고 개발해": it had a settings switch of its own, off
  // at first). Not tied to the caption switch: the voice may be wanted with the words off.
  let voiceSaid = null;
  let voiceCourse = null;
  function courseVoice(chosen) {
    const lang = language();
    const list = !sound.muted() && chosen?.rail?.voice?.includes(lang) ? chosen.rail.captions : null;
    const url = (i) => `${import.meta.env.BASE_URL}assets/voice/${chosen.id}-${String(i + 1).padStart(2, '0')}${lang === 'ko' ? '' : `-${lang}`}.mp3`;
    if (!list) {
      if (voiceSaid || voiceCourse) sound.stopVoice();
      voiceSaid = null;
      voiceCourse = null;
      return;
    }
    if (voiceCourse !== `${chosen.id}-${lang}`) {
      voiceCourse = `${chosen.id}-${lang}`;
      list.forEach((_, i) => sound.readyVoice(url(i)));
    }
    let i = -1;
    for (let k = list.length - 1; k >= 0; k--) if (courseTime >= list[k].at) { i = k; break; }
    const now = i >= 0 && courseTime < list[i].at + (list[i].s ?? CAPTION_S) ? list[i] : null;
    if (now === voiceSaid) return;
    voiceSaid = now;
    // (Only a line just begun: a course entered or wound partway through a line waits for the
    // next. A line longer than its caption's 10 s is let finish; the next line cuts it.)
    if (now && courseTime - now.at < 1.5) sound.sayVoice(url(i), courseTime - now.at);
  }
  let countShown = null;
  let countSpec = null;
  function cabinCount(chosen) {
    const specs = chosen?.rail?.countdowns ?? (chosen?.rail?.countdown ? [chosen.rail.countdown] : []);
    const spec = specs.find((c) => c.at - courseTime <= c.from && c.at - courseTime > -4);
    if (spec !== countSpec) { countSpec = spec; countShown = null; }
    let box = document.getElementById('cabinCount');
    const left = spec ? spec.at - courseTime : Infinity;
    const on = spec && left <= spec.from && left > -4;
    if (!on) {
      if (box) box.hidden = true;
      countShown = null;
      return;
    }
    if (!box) {
      document.body.insertAdjacentHTML('beforeend', '<div id="cabinCount" aria-live="polite" style="position:fixed;left:0;right:0;top:calc(max(12px, env(safe-area-inset-top)) + 22vh);z-index:8;text-align:center;pointer-events:none;font:700 15px/1.3 Jalnan,Pretendard Variable,Pretendard,system-ui,sans-serif;font-synthesis:none;letter-spacing:.02em;color:#ffd27a;text-shadow:0 0 8px rgba(255,170,60,.75),0 1px 2px #000"><div class="said"></div><div class="num" style="font-size:44px;line-height:1.1"></div></div>');
      box = document.getElementById('cabinCount');
    }
    box.hidden = false;
    const whole = Math.ceil(left);
    const said = box.querySelector('.said'), num = box.querySelector('.num');
    if (left > 0) {
      said.textContent = spec.said;
      num.textContent = whole > 59 ? `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}` : String(whole);
      num.style.fontSize = whole <= spec.beeps ? '56px' : '30px';
    } else {
      said.textContent = '';
      num.textContent = spec.go;
      num.style.fontSize = '44px';
    }
    const mark = left > 0 ? whole : 0;
    if (countShown !== null && mark !== countShown) {
      if (mark > 0 && mark <= spec.beeps) sound.cue('count');
      if (mark === 0) sound.cue(spec.goCue ?? 'burnLong');
      num.animate([{ transform: 'scale(1.25)', opacity: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'ease-out' });
    }
    countShown = mark;
  }
  // The frame lit by what is outside: the day Earth's blue-white light, nearly nothing at night.
  function cupolaLight() {
    const frame = document.getElementById('cupolaFrame');
    if (!frame) return;
    const earth = here('earth');
    const sunNow = here('sun');
    const out = state.position.map((n, i) => n - earth.position[i]);
    const toSun = sunNow.position.map((n, i) => n - earth.position[i]);
    const c = out.reduce((s, n, i) => s + n * toSun[i], 0) / (Math.hypot(...out) * Math.hypot(...toSun));
    const day = Math.min(1, Math.max(0, (c + 0.2) / 0.45));
    const f = floatAt();
    const vh = innerHeight / (2 * Math.tan(world.fov() / 2));
    // The frame turns with the view, and moves a little more besides.
    const jolt = mmuFly.shake * 1.6;
    const px = -f.yaw * vh + f.dx + jolt * (Math.random() - 0.5), py = f.pitch * vh + f.dy + jolt * (Math.random() - 0.5);
    frame.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) scale(1.04)`;
    const cat = document.getElementById('cupolaCat');
    if (cat && stillNow() > 0) {
      cat.hidden = true;
      catWay = null;
      catFrom = Math.max(catFrom, courseTime + 10);
    } else if (cat) {
      if (courseTime >= catFrom && !catWay) {
        const fromLeft = Math.random() < 0.5;
        // Six cats in turn: the plain one and five in space helmets (the user, 2026-11-19:
        // "6개를 모두 뺑뺑이 돌려").
        // What floats is the course's own (rail.floaters), else the six cats.
        const floaters = courseById(course)?.rail?.floaters ?? [0, 1, 2, 3, 4, 5].map((n) => `assets/cupola/cat-${n}.webp`);
        // (Nothing floats in a helmet: rail.floaters empty.)
        if (floaters.length) catTurn = (catTurn + 1) % floaters.length;
        if (floaters.length) cat.src = `${import.meta.env.BASE_URL}${floaters[catTurn]}`;
        if (floaters.length) catWay = { from: catFrom, fromLeft, y0: 0.2 + Math.random() * 0.45, y1: 0.2 + Math.random() * 0.45, spin: (Math.random() < 0.5 ? -1 : 1) * (50 + Math.random() * 80), tip: Math.random() * 360, bump: Math.random() < 0.4 };
      }
      if (catWay) {
        const u = (courseTime - catWay.from) / CAT_S;
        if (u >= 1 || u < 0) {
          catWay = null;
          cat.hidden = true;
          // About once a minute, a pass taking 40 s of it (the user, 2026-11-19: "1분에 한 번 꼴로 나오게 해줘").
          catFrom = courseTime + 14 + Math.random() * 12;
        } else {
          cat.hidden = false;
          const wPx = cat.offsetWidth || innerWidth * 0.34;
          let x = -wPx + u * (innerWidth + wPx);
          if (!catWay.fromLeft) x = innerWidth - wPx - x;
          let y = (catWay.y0 + (catWay.y1 - catWay.y0) * u) * innerHeight + 18 * Math.sin(u * 6.3);
          let scale = 1;
          // Now and then it touches the glass halfway and floats back off it a little.
          if (catWay.bump) { const b = Math.exp(-(((u - 0.5) / 0.06) ** 2)); scale = 1 - 0.07 * b; y += 6 * b; }
          // Nearer than the frame: it moves with the drift twice as much.
          cat.style.transform = `translate(${(x + 2 * px).toFixed(1)}px, ${(y + 2 * py).toFixed(1)}px) rotate(${(catWay.tip + catWay.spin * u).toFixed(1)}deg) scale(${scale.toFixed(3)})`;
          cat.style.filter = `brightness(${(0.18 + 0.82 * day).toFixed(3)}) saturate(${(0.7 + 0.3 * day).toFixed(2)})`;
        }
      }
    }
    frame.style.filter = `brightness(${(0.13 + 0.87 * day).toFixed(3)}) saturate(${(0.6 + 0.4 * day).toFixed(2)}) hue-rotate(${(-8 * day).toFixed(1)}deg)`;
    const hot = glowNow();
    if (hot) frame.style.filter += ` sepia(${(0.7 * hot).toFixed(2)}) saturate(${(1 + 1.5 * hot).toFixed(2)}) hue-rotate(${(-12 * hot).toFixed(1)}deg) brightness(${(1 + 0.8 * hot).toFixed(2)})`;
    cabinGlow();
    cabinKeyPlace(frame, px, py);
    cabinLamp(frame, px, py);
    cabinAltimeter(frame, px, py);
    cabinGround();
    cabinWordsPlace(frame, px, py);
  }

  // (fromS: from that second of a rail's course, for a tip of one of its scenes.)
  function flyCourse(id, fromS = null) {
    const chosen = courseById(id);
    if (!chosen || warp.busy()) return;
    if (locked) unlock('jump');
    sound.cue('warp');
    warp.play(() => {
      if (docked) {
        docked = null;
        showCraftCard(null);
        sound.hush();
      }
      if (visit && !hasArrived(visit)) sound.hush();
      visit = null;
      stuntJumped = true;
      home = null;
      input.clear();
      let body = here(chosen.body);
      // The cupola course keeps its own clock (the user, 2026-11-19, "가": of moving the
      // game's clock for the course): the world turns at its true pace, not fifty times
      // over, and it is moved on to the next hour when it is deep night over Seoul as she
      // passes it (leadS in), so that she sees its lights. Back to the shared clock at the end.
      if (chosen.rail?.cupola) {
        const seoul = (t) => surfaceDirection(37.57, 126.98, spinOf('earth', t));
        const toSun = (() => { const s = here('sun').position, e = body.position; const v = s.map((n, i) => n - e[i]); const l = Math.hypot(...v); return v.map((n) => n / l); })();
        const lead = chosen.rail.leadS;
        // The hour of the day when it is darkest there. (A fixed depth was not always to be
        // had: in November the Sun is never more than 46 degrees under Seoul's horizon.)
        let t0 = simTime;
        let deepest = Infinity;
        for (let t = simTime; t < simTime + 86164; t += 120) {
          const s = seoul(t + lead * CUPOLA_PACE);
          const c = s[0] * toSun[0] + s[1] * toSun[1] + s[2] * toSun[2];
          if (c < deepest) { deepest = c; t0 = t; }
        }
        simTime = t0;
        bodies = allAt(simTime);
        craft = craftAt(simTime, bodies);
        cupolaClock = true;
        clockPace = CUPOLA_PACE;
        body = here(chosen.body);
        chosen.rail.plan = cupolaPlan(chosen, body, here('sun'), (s) => seoul(simTime + s * CUPOLA_PACE));
      }
      if (chosen.rail?.apollo) {
        apolloPlan(chosen);
        body = here(chosen.body);
        // Its sky held still while it is flown (the plan's moment may lie days of the game's
        // clock ahead), and the clock back to now when it is left (cupolaView).
        cupolaClock = true;
        clockPace = 0;
      }
      if (chosen.rail?.starship) {
        starshipPlan(chosen);
        body = here(chosen.body);
        cupolaClock = true;
        clockPace = 0;
      }
      // Other courses with a clock of their own, at rail.pace times the true pace.
      if (chosen.rail?.pace && !chosen.rail.cupola) {
        cupolaClock = true;
        clockPace = chosen.rail.pace * (chosen.rail.testSpeed ?? 1);
      }
      // Apollo 8's round of the Moon near a half moon (the user, 2026-11-24: "반달 무렵으로
      // 옮겨"): the clock moved on to the next time the Sun and the Earth stand
      // rail.sunEarthDeg apart as seen from the Moon, so the far side lies under a low Sun,
      // its craters long in shadow, and the Earth comes up over the line of day and night.
      if (chosen.rail?.lunar) {
        const want = Math.cos((chosen.rail.sunEarthDeg * Math.PI) / 180);
        const apart = (t) => {
          const all = allAt(t);
          const m = all.find((b) => b.id === 'moon').position, e = all.find((b) => b.id === 'earth').position, sn = all.find((b) => b.id === 'sun').position;
          const a = e.map((n, i) => n - m[i]), b = sn.map((n, i) => n - m[i]);
          return a.reduce((sum, n, i) => sum + n * b[i], 0) / (Math.hypot(...a) * Math.hypot(...b));
        };
        let best = simTime;
        let near = Infinity;
        // (A month of the game's clock, an hour at a time.)
        for (let t = simTime; t < simTime + 30 * 86400; t += 3600) {
          const off = Math.abs(apart(t) - want);
          if (off < near) { near = off; best = t; }
          if (off < 0.01) break;
        }
        simTime = best;
        bodies = allAt(simTime);
        craft = craftAt(simTime, bodies);
        body = here(chosen.body);
      }
      // Discovery's course in daylight: the clock moved on to the next time Hubble
      // has the Sun some 30 degrees over its level, morning on the ground under it.
      if (chosen.rail?.shuttle) {
        let best = simTime;
        let near = Infinity;
        // (Hubble goes round once in 95 minutes times the game's fifty.)
        for (let t = simTime; t < simTime + 95 * 60 * 50; t += 1500) {
          const all = allAt(t);
          const hub = craftAt(t, all).find((c) => c.id === 'hubble');
          const e = all.find((b) => b.id === 'earth');
          const sn = all.find((b) => b.id === 'sun');
          if (!hub) continue;
          const out = hub.position.map((n, i) => n - e.position[i]);
          const toS = sn.position.map((n, i) => n - e.position[i]);
          const c = out.reduce((sum, n, i) => sum + n * toS[i], 0) / (Math.hypot(...out) * Math.hypot(...toS));
          if (Math.abs(c - 0.5) < near) { near = Math.abs(c - 0.5); best = t; }
        }
        simTime = best;
        bodies = allAt(simTime);
        craft = craftAt(simTime, bodies);
        body = here(chosen.body);
      }
      const start = courseStart(chosen, body, here('sun'), world.ringNormal(body.id), here('moon'), here('hubble'), here('earth'));
      state = { ...createState(start.position, start.orientation), ...start.slide };
      selectedId = body.id;
      wasWith = null;
      hud.showSelection(named(body.id));
      faceTurn = null;
      if (!chosen.rail) {
        locked = true;
        lockFor = selectedId;
        lockAim = aimNow();
      }
      course = id;
      courseTime = chosen.rail && typeof fromS === 'number' ? fromS : chosen.rail?.startS ?? 0;
      showLockKey();
      // Only the view on the screen, Sora gone too, behind the flash (the user, 2026-11-02:
      // "추천코스에서는 소라도 없앤 우주멍으로해줘"); the moon brings all back and the course goes on.
      if (!gazing) setGaze(true);
      gazeBare = true;
      cupolaView(cabinFor(chosen, courseTime) ?? false);
      gazeWords();
    });
  }

  let journalPriorPause = false;
  // To an open hidden place of the radio friend's story, from the journal's radio page:
  // behind a jump's flash, 80 km south of it and 60 km up, looking at it (on the ground),
  // or just beside what it lies by (Ryugu, Akatsuki, the station).
  function jumpToHidden(id) {
    const place = HIDDEN.find((h) => h.id === id);
    if (!place || warp.busy()) return;
    if (locked) unlock('jump');
    sound.cue('warp');
    warp.play(() => {
      // What a jump lets go of, as teleport does: the craft held, a stay at a story place
      // (which pulled her straight back to it), a held view, the keys held down.
      if (docked) {
        docked = null;
        showCraftCard(null);
        sound.hush();
      }
      if (visit && !hasArrived(visit)) sound.hush();
      visit = null;
      stuntJumped = true;
      home = null;
      input.clear();
      let spot;
      let toward;
      if (place.type === 'surface') {
        const site = hiddenSitesAt(progress.radio, simTime, bodies).find((s) => s.id === id);
        const body = bodyById(place.body, bodies);
        if (!site || !body) return;
        const up = site.position.map((n, i) => (n - body.position[i]) / body.radiusKm);
        const north = [-up[0] * up[1], 1 - up[1] * up[1], -up[2] * up[1]];
        const length = Math.hypot(...north) || 1;
        spot = site.position.map((n, i) => n + up[i] * 60 - (north[i] / length) * 80);
        toward = site.position;
      } else {
        const target = bodyById(place.target, bodies) ?? craft.find((c) => c.id === place.target);
        if (!target) return;
        const reach = (target.radiusKm ?? 0) + place.withinKm * 0.5;
        spot = target.position.map((n, i) => n + (i === 1 ? reach : 0));
        toward = target.position;
      }
      state = createState(spot, lookAtDirection(toward.map((n, i) => n - spot[i])));
    });
  }
  const journal = createJournal({
    // A page turned with each tab.
    onTab: () => sound.cue('page'),
    // Grandmother's errands done, of all (the journal's "기록").
    errands: () => errandTally(daily),
    onRadioJump(id) {
      $('journal').close();
      jumpToHidden(id);
    },
    onSendPhoto(index) {
      album = saveAlbum(sendPostcard(album, index, dayOf(new Date())));
      sayAfterJournal = t('할머니, 이거 보면 깜짝 놀랄걸.');
      return album;
    },
    // A card or a note opened from the journal: the journal's own closing comes after
    // (a dialog's close event is late), so what to go back to is what the journal found.
    onDetail(id) {
      showStory(id);
      cardPriorPause = journalPriorPause;
    },
    notes: NOTES,
    memos: MEMOS,
    exo: () => exo,
    // The next real eclipse first (core/eclipses.js), the next meteor shower, planet
    // pairing or Apophis (core/skyEvents.js), then the shadows of moons.
    sky: () => [
      ...(eclipseNews(openedAt) ? [{ text: eclipseNews(openedAt), planet: null, toward: null }] : []),
      ...(skyEventNews(openedAt) ? [{ text: skyEventNews(openedAt), planet: null, toward: null }] : []),
      ...skyNews(bodiesAt, simTime).map((news) => ({ text: newsLine(news), planet: bodyById(news.planet, bodies),
        toward: shadowSpot(bodyById(news.planet, bodies), bodyById(news.moon, bodies), bodyById('sun', bodies).position),
      })),
    ],
    daily: () => (!errandAt(errand) ? null : {
      text: errandAt(errand).text,
      index: errand,
      hasNext: errand < errands.length - 1,
      done: errandDone(errand),
      canJump: (() => {
        const target = here(requestTarget(errandAt(errand)));
        return Boolean(target) && visited(target, progress);
      })(),
      jump() {
        const id = requestTarget(errandAt(errand));
        selectedId = id;
        hud.showSelection(named(id));
        teleport(id, true);
      },
      step(way) {
        errand = Math.max(0, Math.min(errands.length - 1, errand + way));
      },
      // The errands done, the latest first, each with its day when kept (the seven days'
      // stars stood here till 2026-10-23: "별.. 저게 뭔지 나도 모르겠으니").
      doneList: errandsDone(daily).map(({ id, day }) => ({ name: whereOf(id), day })),
      go() {
        selectedId = requestTarget(errandAt(errand));
        hud.showSelection(named(selectedId));
        const target = here(selectedId);
        state = { ...state, orientation: faceToward(target.position.map((n, i) => n - state.position[i])) };
        aimedId = selectedId;
        toast.show(hud.faceToast(target));
      },
    }),
    onTourStart: beginTour,
    onTourQuit: endTour,
    stunts: {
      all: () => STUNTS.map((s) => ({ ...s, record: recordText(s.id, stuntRecords), on: stunt?.id === s.id, done: stuntRecords[s.id] !== undefined })),
      start: beginStunt,
      quit: quitStunt,
    },
    courses: {
      all: () => COURSES.map((c) => ({ ...c, open: c.body === 'earth' || visited(bodyById(c.body), progress), where: bodyById(c.body).name, on: course === c.id })),
      start: flyCourse,
      share: (id) => courseShare(id),
      quit: () => {
        if (locked) unlock('button');
        course = null;
        cupolaView(false);
        state = { ...state, sideSpeed: 0, riseSpeed: 0 };
        showLockKey();
      },
    },
    views: {
      cards: () => VIEW_CARDS.map((card) => ({ ...card, file: cardFile(card.id), got: views.cards.includes(card.id) })),
      round: () => ({ stood: views.auroras.length, of: AURORA_ROUND.length, done: roundDone(views), stamp: AURORA_STAMP, names: AURORA_ROUND.map((id) => ({ name: bodyById(id, BODIES).name, stood: views.auroras.includes(id) })) }),
    },
    lastSlot: LAST_SLOT,
    lastShut: () => !lastOpen(),
    onNote(id) {
      noteCard.show(noteById(id), false);
      notePriorPause = journalPriorPause;
      noteFromJournal = noteCard.isOpen();
    },
    bodies: BODIES,
    missions: MISSIONS,
    stories: STORIES,
    craft: CRAFT,
    onPair: (entry, famous) => pair.show(entry.image, photoCaption(entry, MISSIONS).title, famous),
    onDeletePhoto(index) {
      album = saveAlbum(removePhoto(album, index));
      return album;
    },
    // The journal's "순간 이동": jump there from anywhere.
    // toward: for sky news, where the shadow is on the planet now, to arrive on its side.
    onJump(id, toward = null) {
      selectedId = id;
      hud.showSelection(named(id));
      teleport(id, true, false, toward);
    },
    onOpen() {
      journalPriorPause = paused;
      setPaused(true);
    },
    onClose() {
      // Closed to show a card or a note: that one ends the wait.
      if (storyCard.isOpen() || noteCard.isOpen()) return;
      setPaused(journalPriorPause);
      if (sayAfterJournal) say.show(sayAfterJournal);
      sayAfterJournal = null;
      // Time spent in the dialog (or a confirm box) is not a frame gap.
      previous = null;
    },
    onGo(id) {
      selectedId = id;
      hud.showSelection(bodyById(id));
      const body = here(id);
      state = { ...state, orientation: faceToward(body.position.map((n, i) => n - state.position[i])) };
      aimedId = id;
      toast.show(hud.faceToast(body));
    },
    onReset() {
      progress = createProgress();
      radioSignAtStart = false;
      progressChanged(null);
      journal.update(progress, state.position, bodies);
      $('journal').close();
      toast.show(t('탐험 기록을 지웠습니다.'));
    },
  });
  journal.setAlbum(album);
  bindTextSize();
  const lookBack = createLookBack({ missions: MISSIONS });
  pair = createPair();
  $('lookBackButton').addEventListener('click', () => lookBack.play(album));
  // Opened before the first frame, the journal still has something to show.
  journal.update(progress, state.position, bodies);

  // For testing the opening: wipe the log, the album, the daily record and the first-visit
  // guide (the settings stay) and start again from the first page. Only the maker sees the
  // buttons: on the dev server, not on the public site or in the store app.
  $('testBar').hidden = !isLocalHost(location.hostname);
  $('testReset').addEventListener('click', () => {
    for (const key of ['oddity.progress.v1', 'oddity.album.v1', 'oddity.daily.v1', 'oddity.guide.v1', 'oddity.stunts.v1', 'oddity.views.v1', 'oddity.told.v1', 'oddity.exo.v1', 'oddity.eclipse.v1', 'oddity.practice.v1']) {
      try { localStorage.removeItem(key); } catch { /* storage shut: nothing to wipe */ }
    }
    location.reload();
  });
  // And its opposite, for testing what comes after: every body found and landed on, every
  // craft met, every story place been to, every photo mission, note and tour done (the
  // user, 2026-10-06: "시험용 버튼 옆에 모든 임무 완료 버튼 만들어줘"). The save as it
  // was is kept under one more key, to be put back by hand if wanted.
  $('testAll').addEventListener('click', () => {
    const ids = (list) => list.map((x) => x.id);
    try {
      localStorage.setItem('oddity.progress.before-all', localStorage.getItem('oddity.progress.v1') ?? '');
    } catch { /* storage shut: nothing to keep */ }
    // (Into the log in hand as well: it is written out again as the page leaves.)
    // (And every imagined place: the user, 2026-10-16: "상상 탭에 있는 것들도 포함해줘".)
    // (And the radio friend's story: the user, 2026-10-28, "무전 미션도 완료한걸로 해줘".)
    progress = { ...progress, discovered: ids(BODIES), landed: ids(BODIES), photos: ids(MISSIONS), stories: ids(STORIES), craft: ids(CRAFT), curios: ids(CURIOS), notes: ids(NOTES), tours: ids(TOURS), tour: null, radio: completeRadio(Date.now()) };
    saveProgress(progress);
    saveGuideDone();
    location.reload();
  });

  // The sound or the music switched off: a finger to her lips (core/sprite.js 'see-hush').
  function hush() {
    seeKind = 'hush';
    seeUntil = performance.now() + SEE_S * 1000;
    say.show(t('쉬잇~'), SEE_S);
  }
  // The two switches are in the settings now, not in the top bar (the user, 2026-10-19:
  // "효과음, 음악 ON/OFF 버튼을 설정 화면으로 넣자"); M and B still work.
  // (At the head of the settings, beside the text size keys: the user, with a ring round
  // where the version stood: "배경음/음악 버튼은 여기에".)
  function showSoundButton() {
    $('soundButton').classList.toggle('off', sound.muted());
    $('soundButton').setAttribute('aria-label', sound.muted() ? t('효과음 켜기') : t('효과음 끄기'));
    $('soundButton').title = sound.muted() ? t('효과음 꺼짐 (M)') : t('효과음 켜짐 (M)');
    // The same switch beside the moon while just looking (style.css #gazeSound).
    $('gazeSound').classList.toggle('off', sound.muted());
    $('gazeSound').setAttribute('aria-label', $('soundButton').getAttribute('aria-label'));
    $('gazeSound').title = $('soundButton').title;
  }
  function toggleSound() {
    sound.unlock();
    sound.setMuted(!sound.muted());
    showSoundButton();
    if (sound.muted()) hush();
  }
  showSoundButton();
  $('soundButton').addEventListener('click', toggleSound);
  $('gazeSound').addEventListener('click', toggleSound);
  // Audio may only start after a user gesture.
  for (const type of ['pointerdown', 'keydown']) {
    document.addEventListener(type, () => sound.unlock(), { capture: true });
  }
  $('capture').addEventListener('click', () => {
    sound.cue('shutter');
    snapAt = performance.now();
  });
  // Music has its own switch, in the top bar (and the same one in the help dialog).
  function showMusicButton() {
    const on = sound.musicOn();
    $('bgmButton').classList.toggle('off', !on);
    $('bgmButton').setAttribute('aria-label', on ? t('배경 음악 끄기') : t('배경 음악 켜기'));
    $('bgmButton').title = on ? t('배경 음악 켜짐 (B)') : t('배경 음악 꺼짐 (B)');
    // The same switch beside the moon while just looking (style.css #gazeMusic).
    $('gazeMusic').classList.toggle('off', !on);
    $('gazeMusic').setAttribute('aria-label', $('bgmButton').getAttribute('aria-label'));
    $('gazeMusic').title = $('bgmButton').title;
  }
  function toggleMusic() {
    sound.unlock();
    sound.setMusic(!sound.musicOn());
    showMusicButton();
    if (!sound.musicOn()) hush();
  }
  showMusicButton();
  $('bgmButton').addEventListener('click', toggleMusic);
  $('gazeMusic').addEventListener('click', toggleMusic);
  // The tune that is playing, beside the button, while the settings are open (the user,
  // 2026-10-19: "설정 -> 옵션에 지금 흐르고 있는 BGM 제목 넣어줘"). A tune just chosen by
  // the button shows at once, before its first bar sounds.
  let tuneAsked = null;
  function showTune() {
    const playing = sound.tuneName();
    if (tuneAsked && playing === tuneAsked) tuneAsked = null;
    const name = tuneAsked ?? playing;
    const words = name ? `♪ ${name}${sound.musicOn() ? '' : t(' (배경 음악이 꺼져 있습니다)')}` : '';
    if ($('tuneNow').textContent !== words) $('tuneNow').textContent = words;
  }
  setInterval(() => { if ($('settings').open) showTune(); }, 1000);
  $('settingsButton').addEventListener('click', () => requestAnimationFrame(showTune));
  $('tuneButton').addEventListener('click', () => {
    sound.unlock();
    // Told beside the button: a notice would be hidden behind the settings.
    tuneAsked = sound.nextTune();
    showTune();
  });

  $('brake').addEventListener('click', brake);
  // The view behind lasts while the button (or R) is held, and the view ahead comes
  // back when it is let go (the user, 2026-10-06: "뒤보기 버튼은 누르고 있으면, 뒤가
  // 보이고, 떼면 다시 앞으로 돌아오게 해줘"). It was a switch pressed once for each.
  $('rearButton').addEventListener('pointerdown', () => { if (!photo.active()) setRear(true); });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) $('rearButton').addEventListener(type, () => setRear(false));
  window.addEventListener('blur', () => setRear(false));
  // Just looking ("우주멍", the reason the game was made; the user, 2026-10-05: "화면 제일
  // 오른쪽 아랫 부분에 버튼을 하나 만들어서, 그걸 누르면 모든 글자 표시, 아이콘이 없어지게"):
  // every word, label and button goes (style.css `html.gaze`) but this one, dimmed, which
  // brings them back. She flies on as she was, and a drag still turns the view.
  // They drain into the moon (the user: "별 아이콘이 물이 빠지는 곳이라고 생각하고, 글자 및
  // 아이콘들이 물에 떠있는 잉크인데, 그것들이 물이 빠짐에 따라서 이동해서 빨려 들어가는
  // 느낌으로"). The button is the drain; every word and button is ink afloat on the water,
  // and as the water goes each is carried round the drain on a spiral, the nearest first,
  // turning with the water, growing small and thin, and is gone down it. Pressed again,
  // they well back up the same way. Three earlier tries were put aside by the user's word
  // (each piece shrinking in place, a bar rolling the screen up like a carpet, a ring of
  // light closing on the button: "효과가 독특하긴 한데.. 좀 예쁘진 않다").
  // Each piece is moved by `translate`, `rotate` and `scale` (which leave its own
  // `transform` alone: the labels are placed by theirs every frame). Those turn and shrink
  // a piece about its own origin, not its middle, so the origin is found first (by
  // halving the piece for a moment) and the path allows for it.
  // Nothing moves for a player who asked the device for less motion.
  // Two things more (the user, 2026-10-05, on my offer: "이거 해봐봐"): each piece drags a
  // tail of ink behind it, the stretch of its own path it passed in the last moments,
  // thinning to a point, so the tail grows long as the piece quickens at the drain; and
  // rings of ripples spread from the moon while the water goes or comes. Both are drawn on
  // one canvas laid under the words (`gazeInk`), which takes itself away when the last
  // ring has faded.
  const calmParts = createCalm({ sound });
  let gazing = false;
  // A second press while just looking takes Sora away too, the scenery alone left; a
  // third brings everything back (the user, 2026-10-09: "한 번 누르면, 지금처럼 / 한 번 더
  // 누르면, 소라도 없앤다. / 한 번 누르면 처음으로 돌아온다").
  let gazeBare = false;
  // She goes and comes softly, not at a blow (the user, 2026-10-09: "소라 없애는 것도
  // 스르륵 없애줘.. 그냥 팍~ 없애지 말고"): how much of her shows, eased over GAZE_FADE_MS
  // by the clock, so it runs on while the game is held.
  let gazeFade = 1;
  let gazeFadeAt = performance.now();
  const GAZE_FADE_MS = 900;
  let gazeMoves = [];
  let gazeInkStop = () => {};
  const GAZE_TAIL_MS = 280; // how far back in time a tail reaches
  const GAZE_RIPPLE_MS = 900; // how long one ring lives
  const GAZE_RIPPLES = [0.12, 0.34, 0.56, 0.78, 1]; // when the rings rise, as parts of the flight
  const GAZE_IN_MS = 1250;
  const GAZE_OUT_MS = 950;
  const GAZE_TURN = 2.4; // radians a far piece goes round the drain on its way in
  const gazePieces = () => {
    // The target panel is a name and bare keys (on a wide screen too since v0.1.186).
    const panel = '#targetPanel > *';
    const all = `#hud header nav button, #hud header .brand, #hud .telemetry, #minimap, #scanner, #scannerButton, #reticle, #markers > *, ${panel}, #hud footer .speedBox, #hud footer .throttle, #hud footer button:not(#gazeButton):not(#gazeMusic):not(#gazeSleep), #hint, #guide, #toast, #heroSay, #skyTold, #testBar button`;
    return [...document.querySelectorAll(all)].filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && Number(getComputedStyle(el).opacity) > 0.02);
  };
  // onTop: over an open dialog, in the top layer as a popover (where there is none,
  // under it as before).
  const gazeInk = (pieces, moon, lasts, onTop = false) => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const canvas = document.createElement('canvas');
    canvas.id = 'gazeInk';
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    if (onTop && canvas.showPopover) {
      canvas.popover = 'manual';
      document.body.append(canvas);
      canvas.showPopover();
    } else {
      $('hud').before(canvas);
    }
    const pen = canvas.getContext('2d');
    pen.scale(ratio, ratio);
    const [mx, my] = [moon.left + moon.width / 2, moon.top + moon.height / 2];
    const SAMPLES = 9;
    const began = performance.now();
    let frame = 0;
    const draw = (now) => {
      const passed = now - began;
      pen.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const piece of pieces) {
        const head = piece.when(passed);
        const tail = piece.when(passed - GAZE_TAIL_MS);
        if (head === tail) continue;
        // The stretch of the path from where it was to where it is, as a blade: a point
        // at the old end, as wide as the shrunken piece at the new.
        const spots = [];
        for (let i = 0; i <= SAMPLES; i += 1) spots.push(piece.spot(tail + (head - tail) * (i / SAMPLES)));
        const left = [];
        const right = [];
        for (let i = 0; i <= SAMPLES; i += 1) {
          const [a, b] = [spots[Math.max(0, i - 1)], spots[Math.min(SAMPLES, i + 1)]];
          const long = Math.hypot(b.px - a.px, b.py - a.py) || 1;
          // (1.7 times as wide as the piece, and never under 5px at its head: the user,
          // 2026-10-06, "글자들에 따라오는 꼬리가 좀 더 굵게 해줘".)
          const half = Math.max(2.5, 0.5 * 1.7 * piece.thick * spots[i].size) * (i / SAMPLES);
          const [nx, ny] = [-(b.py - a.py) / long * half, (b.px - a.px) / long * half];
          left.push([spots[i].px + nx, spots[i].py + ny]);
          right.push([spots[i].px - nx, spots[i].py - ny]);
        }
        const fall = spots[SAMPLES].fall;
        pen.globalAlpha = 0.7 * piece.shown * (fall < 0.9 ? 1 : Math.max(0, (1 - fall) / 0.1));
        pen.fillStyle = piece.ink;
        pen.beginPath();
        pen.moveTo(left[0][0], left[0][1]);
        for (const [x, y] of left) pen.lineTo(x, y);
        for (const [x, y] of right.reverse()) pen.lineTo(x, y);
        pen.fill();
      }
      pen.strokeStyle = '#e2daf6';
      for (const rises of GAZE_RIPPLES) {
        const age = (passed - rises * lasts) / GAZE_RIPPLE_MS;
        if (age <= 0 || age >= 1) continue;
        pen.globalAlpha = 0.42 * (1 - age) * (1 - age);
        pen.lineWidth = 0.5 + 1.4 * (1 - age);
        pen.beginPath();
        pen.arc(mx, my, moon.width * 0.55 + 78 * (1 - (1 - age) * (1 - age)), 0, 2 * Math.PI);
        pen.stroke();
      }
      frame = passed < lasts + GAZE_RIPPLE_MS ? requestAnimationFrame(draw) : (canvas.remove(), 0);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); canvas.remove(); };
  };
  const gazeFlight = (inward) => {
    for (const move of gazeMoves) move.cancel();
    gazeMoves = [];
    gazeInkStop();
    gazeInkStop = () => {};
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve(true);
    const moon = $('gazeButton').getBoundingClientRect();
    const [mx, my] = [moon.left + moon.width / 2, moon.top + moon.height / 2];
    const middle = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const pieces = gazePieces().map((el) => ({ el, at: middle(el), shown: Number(getComputedStyle(el).opacity) }));
    // Where each piece's origin is on the screen: halved about it, its middle moves half way to it.
    for (const piece of pieces) piece.el.style.scale = '0.5';
    for (const piece of pieces) { const half = middle(piece.el); piece.origin = [2 * half[0] - piece.at[0], 2 * half[1] - piece.at[1]]; }
    for (const piece of pieces) piece.el.style.scale = '';
    const reach = Math.max(1, ...pieces.map((piece) => Math.hypot(piece.at[0] - mx, piece.at[1] - my)));
    const lasts = inward ? GAZE_IN_MS : GAZE_OUT_MS;
    const STEPS = 28;
    for (const piece of pieces) {
      const [dx, dy] = [piece.at[0] - mx, piece.at[1] - my];
      const far = Math.hypot(dx, dy);
      const bearing = Math.atan2(dy, dx);
      const [ox, oy] = [piece.at[0] - piece.origin[0], piece.at[1] - piece.origin[1]];
      const frames = [];
      // Where its middle is, how far turned and how small, at the part `x` of its way in.
      piece.spot = (x) => {
        // Slow to start, quick at the drain; it turns faster the nearer it is.
        const fall = x * x * (0.35 + 0.65 * x);
        const radius = far * (1 - fall);
        const turn = GAZE_TURN * (0.35 + 0.65 * (far / reach)) * fall * (0.4 + 0.6 * fall);
        return { fall, turn, size: 1 - 0.93 * fall, px: mx + radius * Math.cos(bearing + turn), py: my + radius * Math.sin(bearing + turn) };
      };
      for (let i = 0; i <= STEPS; i += 1) {
        const { fall, turn, size, px, py } = piece.spot(i / STEPS);
        // Turned and shrunk about its origin its middle would stand here; the rest is the move.
        const [sx, sy] = [piece.origin[0] + size * (ox * Math.cos(turn) - oy * Math.sin(turn)), piece.origin[1] + size * (ox * Math.sin(turn) + oy * Math.cos(turn))];
        frames.push({
          translate: `${(px - sx).toFixed(2)}px ${(py - sy).toFixed(2)}px`,
          rotate: `${turn.toFixed(4)}rad`,
          scale: `${size.toFixed(4)} ${(size * (1 - 0.35 * fall)).toFixed(4)}`,
          opacity: piece.shown * (fall < 0.55 ? 1 : Math.max(0, 1 - (fall - 0.55) / 0.42)),
          filter: `blur(${(2.2 * fall).toFixed(2)}px)`,
        });
      }
      // The nearest go first; the farthest wait for the water to reach them.
      const wait = 0.34 * lasts * (far / reach);
      const delay = inward ? wait : 0.34 * lasts - wait;
      gazeMoves.push(piece.el.animate(inward ? frames : frames.reverse(), {
        duration: lasts - 0.34 * lasts, delay, fill: 'both', easing: 'linear',
      }));
      // The part of its way in it has reached, so many milliseconds after the start.
      piece.when = (passed) => {
        const part = Math.min(1, Math.max(0, (passed - delay) / (lasts - 0.34 * lasts)));
        return inward ? part : 1 - part;
      };
      const box = piece.el.getBoundingClientRect();
      piece.thick = Math.min(16, Math.max(3, 0.5 * Math.min(box.width, box.height)));
      piece.ink = getComputedStyle(piece.el).color;
    }
    gazeInkStop = gazeInk(pieces, moon, lasts);
    const moves = gazeMoves;
    $('gazeButton').animate([{ rotate: '0deg', scale: '1' }, { rotate: inward ? '50deg' : '-50deg', scale: inward ? '1.12' : '0.92' }, { rotate: '0deg', scale: '1' }], { duration: lasts, easing: 'ease-in-out' });
    return Promise.all(moves.map((move) => move.finished)).then(() => moves === gazeMoves, () => false);
  };
  const gazeClear = () => {
    for (const move of gazeMoves) move.cancel();
    gazeMoves = [];
  };
  // What the next press does, said on the button.
  // Over a course's own drawn stage (a 우주 상식, the Mars walk, Starship) she is not on
  // screen, so hiding her too is no step at all: there the moon goes from the bare view
  // straight back to everything (the user, 2026-12-06: "우주 상식은 소라가 나오지않으니까,
  // 모드를 1,2로 둘 필요가 없어"; the second press that changed nothing read as no way out).
  const herHidden = () => Boolean(document.querySelector('#orbitStage:not([hidden]), #marsStage:not([hidden]), #starshipStage:not([hidden]), #theiaStage:not([hidden])'));
  const gazeWords = () => {
    const words = !gazing ? t('우주멍: 글자와 단추 숨기기') : gazeBare || herHidden() ? t('우주멍 끝내기: 모두 다시 보이기') : t('우주멍: 소라도 숨기기');
    $('gazeButton').setAttribute('aria-label', words);
    $('gazeButton').title = words;
  };
  const setGaze = (on) => {
    gazing = on;
    calmParts.setGazing(on);
    gazeBare = false;
    $('gazeButton').setAttribute('aria-pressed', String(on));
    gazeWords();
    if (on) {
      // Put away only once they have gone down (and only if she has not changed her mind).
      gazeFlight(true).then((whole) => {
        if (!whole || !gazing) return;
        document.documentElement.classList.add('gaze');
        calmParts.reveal();
        gazeClear();
      });
    } else {
      document.documentElement.classList.remove('gaze');
      gazeFlight(false).then((whole) => { if (whole && !gazing) gazeClear(); });
    }
  };
  // Sora leaves as star dust (ui/vanish.js), and comes back the same way; while it plays
  // she is not drawn, the picture of her stands in. (A soap bubble took turns with it till
  // the user chose: "별가루로 가자".)
  const vanish = createVanish({ heard: dustHeard });
  const vanishKind = 'dust';
  let herPicture = null;
  let heroHeld = false;
  const stillMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('gazeButton').addEventListener('click', () => {
    if (!gazing) return setGaze(true);
    if (gazeBare || herHidden()) {
      setGaze(false);
      if (herPicture && !stillMotion()) {
        heroHeld = true;
        vanish.play(vanishKind, herPicture, false, () => {
          heroHeld = false;
          gazeFade = 1;
        });
      }
      return undefined;
    }
    gazeBare = true;
    gazeWords();
    if (!stillMotion()) {
      // Her picture as she is now: drawn this moment, then read off her sheet.
      world.render();
      herPicture = cutOut($('heroSheet'));
      if (herPicture) {
        heroHeld = true;
        gazeFade = 0;
        vanish.play(vanishKind, herPicture, true, () => {});
      }
    }
    return undefined;
  });
  $('pauseButton').addEventListener('click', () => setPaused(!paused));
  $('photoButton').addEventListener('click', () => photo.toggle());
  // The settings hold the game while they are open. (The help is their second page: it
  // was a sheet of its own behind a "?" button until 2026-10-05.)
  let settingsPriorPause = false;
  createSettings({
    onOpen() {
      settingsPriorPause = paused;
      setPaused(true);
    },
    onClose: () => setPaused(settingsPriorPause),
    today: () => dayOf(new Date()),
    // The game starts again in the other language, from this very place and moment, the
    // music going on with its tune and no loading picture between.
    onLanguage: () => saveResume({ position: [...state.position], orientation: [...state.orientation], simTime, selectedId, music: sound.musicPlace(), quiet: true }),
    // A link out (About): the same, kept for half an hour.
    onLeave: () => saveResume({ position: [...state.position], orientation: [...state.orientation], simTime, selectedId, tab: 'about', until: Date.now() + 30 * 60 * 1000 }),
    reopen: resume ? resume.tab ?? true : false,
  });
  // On a PC the game is in a phone-shaped frame (src/shell.js) unless the wide view was
  // chosen; a phone has neither, and is not offered the switch.
  const inFrame = window.self !== window.top;
  const wideChosen = loadScreen() === 'wide';
  if (inFrame || wideChosen) {
    $('screenTerm').hidden = false;
    $('screenRow').hidden = false;
    $('screenNow').textContent = inFrame ? t('지금: 휴대전화와 같은 세로 화면.') : t('지금: 창을 가득 채운 넓은 화면.');
    $('screenButton').textContent = inFrame ? t('넓은 화면으로 바꾸기') : t('세로 화면으로 바꾸기');
    $('screenButton').addEventListener('click', () => {
      saveScreen(inFrame ? 'wide' : 'phone');
      window.top.location.reload();
    });
  }
  // The feel of speed: switched at once, no restart. The key says what it is now and is
  // lined in gold while on, as every on/off key (the user, 2026-10-19: "다 해"; it was a
  // line "지금: 켜짐." and a key "끄기").
  const showToggle = (key, on) => {
    key.textContent = on ? t('켜짐') : t('꺼짐');
    key.setAttribute('aria-pressed', String(on));
  };
  $('feelNow').hidden = true;
  $('skyNamesNow').hidden = true;
  const showFeel = () => showToggle($('feelButton'), feel);
  showFeel();
  $('feelButton').addEventListener('click', () => {
    feel = !feel;
    saveFeel(feel);
    showFeel();
  });
  // The names on the sky (constellations, galaxies, nebulae): on or off, remembered on the
  // device (the user, 2026-10-19: "설정 -> 옵션 -> 별자리 이름 on/off 가능하게 해줘").
  const SKY_NAMES_KEY = 'oddity.skyNames';
  let skyNames = true;
  try {
    skyNames = localStorage.getItem(SKY_NAMES_KEY) !== '0';
  } catch {
    // Shown, then.
  }
  const showSkyNames = () => {
    document.documentElement.classList.toggle('noSkyNames', !skyNames);
    showToggle($('skyNamesButton'), skyNames);
  };
  showSkyNames();
  $('skyNamesButton').addEventListener('click', () => {
    skyNames = !skyNames;
    try {
      localStorage.setItem(SKY_NAMES_KEY, skyNames ? '1' : '0');
    } catch {
      // Not remembered in this window; still applies now.
    }
    showSkyNames();
  });
  // Another window in front: the keys held are let go (their keyups never arrive), and
  // the flight goes on.
  window.addEventListener('blur', () => input.clear());
  // The screen put away (another app, another tab): the game waits, and goes on by
  // itself when the screen is back. (Until 2026-10-03 it stayed paused until the play
  // button was pressed.) A pause the player made, or a dialog's, is left as it was.
  let awayPaused = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      awayPaused = !paused;
      if (awayPaused) setPaused(true);
    } else {
      if (awayPaused && paused) setPaused(false);
      awayPaused = false;
    }
  });
  window.addEventListener('resize', () => world.resize());
  if (matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0) document.body.classList.add('touch');

  performance.mark('oddity:ready');
  // After a change of language the plain black of the loading screen fades into the game.
  if (document.documentElement.classList.contains('quietStart')) {
    $('loading').classList.add('gone');
    setTimeout(() => { $('loading').style.display = 'none'; }, 400);
  } else {
    $('loading').style.display = 'none';
  }
  document.body.dataset.ready = 'true';
  if (!glowsTold.has('start') && !resume) {
    markTold('start');
    toast.show(t`${here(selectedId).name} 근처에 도착했습니다. 드래그로 둘러보세요.`);
  }
  // The week of a real eclipse: say so each time the game is opened.
  if (eclipse) toast.show(t`${eclipseNews(openedAt)}\n"${eclipseTitle(eclipse)} 자리로" 단추를 누르면 그곳으로 갑니다.`);
  progressChanged(null);
  const touch = document.body.classList.contains('touch');
  const journalHow = touch ? t('수첩 버튼') : t('J 키나 수첩 버튼');
  const guideView = createGuideView({
    onSkip() {
      // While practising it leaves the practice.
      if (practice) return endPractice(false);
      // The same button ends a stunt or a tour when the practice's second part is not on.
      if (guide.step === null) {
        if (stunt) quitStunt();
        else endTour();
        return;
      }
      leaveMoonTrip();
      guideView.show(null);
      toast.show(t`${journalHow}으로 탐험 목표를 확인하세요.`);
    },
    onJump() {
      const goal = tourGoal();
      if (goal && !paused) teleport(goal.targetId, true, true);
    },
    // The flight practice's lesson before this one, begun again from where she is.
    onBack() {
      goLesson(previousLesson);
    },
    // And the lesson after this one.
    onNext() {
      goLesson(nextLesson);
    },
  });
  // to: core/practice.js previousLesson or nextLesson.
  function goLesson(to) {
    if (!practice || warp.busy()) return;
    practice.run = to(practice.run, poseNow());
    practice.bornAt = performance.now();
    practice.passAt = undefined;
    practice.stageAt = performance.now();
    practice.turning = false;
    practice.wrongAt = undefined;
    practice.tip = practice.run.step === 'roll' ? ROLL_START : 0;
    sound.cue('click');
  }
  // What the goal line points at: the Moon of the practice's second part, or a tour's
  // next stop.
  const moonGoal = () => {
    const goal = guideGoal(guide, touch);
    // (Its count stands in two rows and its key is the short word: beside the map a
    // phone has 254px for the line, and with more the last word of a step was cut off.)
    return { ...goal, count: t`달까지 가기 ${goal.count}`, stacked: true, quit: true };
  };
  const goalNow = () => (guide.step !== null ? moonGoal() : stunt ? stuntGoal() : tourGoal());
  guideView.show(goalNow());
  if (guide.step === null) aimAtStop();

  // Flight practice (core/practice.js; the user, 2026-10-10: "처음으로 게임하는 사람들이
  // 비행이 어렵데, 비행을 도와줄 수 있는 훈련하는 화면을 만들고, 처음 시작할 때에 띄워줘
  // (물론 스킵 버튼도 있어야)"). An empty place far above the Sun with nothing but the
  // stars, one glowing ring to go to and the keys that fly her: eight short lessons. It is
  // flown by the game's own rules of flight (core/game.js step) with no bodies and the
  // ring as a slow point, so what the hand learns there is what the game asks. While it
  // runs the game's own frame does not (the planets, the clock and her journey wait),
  // and at its end she is back where she was. Nothing done there is recorded.
  // A newcomer is offered it once, after grandmother's first note; its button stands at
  // the top between the map and the notebook until the player puts it away (at the end
  // of a practice, or in the settings, where it can also be begun).
  const PRACTICE_AT = [0, 150e6, 0];
  // How fast she comes round to a ring whose name tag was pressed (a share of the turn
  // left, per second: nine tenths of it in half a second).
  const PRACTICE_TURN_RATE = 4.5;
  let practiceKept = loadPractice();
  // Someone who is no newcomer is never offered it.
  if (!newcomer && !practiceKept.asked) practiceKept = savePractice({ ...practiceKept, asked: true });
  // A newcomer who has not been offered it yet.
  const practiceDue = () => !practiceKept.asked && newcomer;
  // The second part (the steps to the Moon) given up, or taken over by a tour.
  function leaveMoonTrip() {
    guide = skipGuide(guide);
    practiceKept = savePractice({ ...practiceKept, moon: false });
  }
  // The whole practice done: its key at the top is put away (the user, 2026-10-10: "이
  // 버튼은 비행연습을 다 끝낸 사람들에게는 안 보이게 하고, 그 이후에는 설정 -> 비행연습
  // 버튼으로 들어갈 수 있게"), and the sheet says so once nothing else is open.
  let practiceDoneDue = false;
  function practiceAllDone() {
    practiceKept = savePractice({ ...practiceKept, moon: false, button: false });
    showPracticeButton();
    practiceDoneDue = true;
  }
  // What she says to herself before the offer, each line up this long (s), and when
  // she began (ms).
  const PRACTICE_TALK = [t('수첩을 채우려면 달까지, 더 멀리까지도 가야 해.'), t('혼자 나는 건 처음인데… 연습부터 해 볼까?')];
  const PRACTICE_LINE_S = 3.2;
  let practiceTalkAt = null;
  const showPracticeButton = () => {
    $('practiceButton').hidden = !practiceKept.button;
    // Its gold rim is put away once the practice has been flown through (the user,
    // 2026-10-16: "비행 연습 한 번하면, 노란색 테두리는 없애줘").
    $('practiceButton').classList.toggle('flown', practiceKept.flown);
    $('practiceShow').checked = practiceKept.button;
  };
  const poseNow = () => ({
    position: state.position, forward: forward(state.orientation), right: right(state.orientation), up: rotateVector(state.orientation, [0, 1, 0]),
  });
  function startPractice(first = false) {
    if (practice || photo.active() || warp.busy() || replay) return;
    if (gazing) setGaze(false);
    if (rear) setRear(false);
    input.clear();
    setPaused(false);
    // There by the game's own jump, flash and sound (the user, 2026-10-15: "연습장소로 갈
    // 때, 워프 효과"): she is moved while the screen is white.
    sound.cue('warp');
    warp.play(() => {
      if (practice || replay) return;
      input.clear();
      const back = state;
      state = createState(PRACTICE_AT, lookAtDirection([0, 0, 1]));
      // (The first lesson's name comes up as the place fades in, two seconds after the white.)
      practice = { run: createPractice(poseNow()), back, first, twisted: 0, tip: 0, bornAt: performance.now(), stageAt: performance.now() + PRACTICE_NAME_WAIT_MS };
      document.body.classList.add('practicing');
      previous = null;
    });
  }
  const PRACTICE_NAME_WAIT_MS = 2000;
  // finished: all six lessons were done (else it was left by its button).
  function endPractice(finished) {
    if (!practice) return;
    state = practice.back;
    practice = null;
    input.clear();
    dragTurn = [0, 0];
    document.body.classList.remove('practicing', 'practiceWrong', 'practicePass');
    practiceView.show(null);
    world.setFov((feelFov * Math.PI) / 180);
    guideView.show(goalNow());
    previous = null;
    if (!finished) return;
    practiceKept = savePractice({ ...practiceKept, flown: true });
    showPracticeButton();
    sound.cue('mission');
    // The second part is on already (the first was flown again meanwhile).
    if (guide.step !== null) return;
    // The second part, for whoever has not stood on the Moon yet; else that is all.
    guide = createGuide(progress, false);
    if (guide.step === null) {
      practiceAllDone();
      return;
    }
    practiceKept = savePractice({ ...practiceKept, moon: true });
    toast.show(t('빈 우주 연습 끝. 이번에는 진짜 우주에서 달까지 가 봅니다.'));
    guideView.show(goalNow());
  }
  const practiceView = createPracticeView({
    // Her ring's name tag turns her to it, as "바라보기" does to a body (square on: in
    // here she then flies straight into it). She comes round to it over half a second
    // or so, not at a blow (the user, 2026-10-10: "한번에 휙~ 돌리지말고, 스무스하게
    // 방향전환해줘"): practiceFrame makes the turn, and a drag takes over from it.
    // In the lesson of the jump, pressed again while she looks at the far ring, it
    // jumps her to it with the game's own flash and sound.
    onTag() {
      if (!practice || paused || warp.busy()) return;
      const run = practice.run;
      if (run.step === 'warp' && !run.jumped && aimedAt(run, poseNow())) {
        sound.cue('warp');
        warp.play(() => {
          if (!practice || practice.run.step !== 'warp') return;
          const to = practice.run.ring.map((n, i) => n - state.position[i]);
          const far = Math.hypot(...to);
          state = createState(practice.run.ring.map((n, i) => n - (to[i] / far) * JUMP_TO_KM), lookAtDirection(to));
          // (A miss after the jump puts her back here, not before it.)
          practice.run = { ...jumped(practice.run), start: { position: [...state.position], forward: forward(state.orientation), up: rotateVector(state.orientation, [0, 1, 0]) } };
          practice.turning = false;
        });
        return;
      }
      practice.turning = true;
    },
    onOffer(yes) {
      if (yes) startPractice(true);
      else toast.show(t`${journalHow}으로 탐험 목표를 확인하세요.`);
    },
    onDone(hide) {
      if (!hide) return;
      practiceKept = savePractice({ ...practiceKept, button: false });
      showPracticeButton();
    },
  });
  $('practiceButton').addEventListener('click', () => startPractice());
  $('courseButton').addEventListener('click', () => { if (!practice) journal.openCourses(); });
  $('factsButton').addEventListener('click', () => { if (!practice) journal.openLessons(); });
  // From the settings: once they have shut (the game is held while they are open).
  $('practiceStart').addEventListener('click', () => {
    $('settings').addEventListener('close', () => startPractice(), { once: true });
    $('settings').close();
  });
  $('practiceShow').addEventListener('change', () => {
    practiceKept = savePractice({ ...practiceKept, button: $('practiceShow').checked });
    showPracticeButton();
  });
  showPracticeButton();
  // How long the line says well done, how long the ring just done takes to go, and how
  // the next comes up: nothing for a moment, then in over RING_IN_MS.
  const PASS_MS = 1200;
  // ...and then the next lesson's name stands in the middle this long (style.css stageIn).
  const STAGE_MS = 2600;
  const RING_GONE_MS = 650;
  const RING_WAIT_MS = 200;
  const RING_IN_MS = 600;
  const ringShown = () => {
    const part = Math.max(0, Math.min(1, (performance.now() - (practice.bornAt ?? -Infinity) - RING_WAIT_MS) / RING_IN_MS));
    return part * part * (3 - 2 * part);
  };
  // One frame of the practice, in place of the game's own.
  const practiceFrame = (elapsed) => {
    // (Held while the sheet on why a lesson is learnt is up.)
    const dt = paused || $('practiceWhy').open || elapsed > MAX_FRAME_GAP_S ? 0 : elapsed;
    const intent = input.intent();
    if (dt > 0) state = step(state, intent, dt, [], [practice.run.ring], TOP_SPEED).state;
    // Turning to the ring whose name tag was pressed: most of what is left of the turn
    // each moment, so it begins briskly and settles; over once she is within a degree.
    if (practice.turning && dt > 0) {
      const toRing = practice.run.ring.map((n, i) => n - state.position[i]);
      state = { ...state, orientation: swingToward(state.orientation, [0, 0, 1], toRing, 1 - Math.exp(-dt * PRACTICE_TURN_RATE)) };
      const ahead = forward(state.orientation);
      const cosine = toRing.reduce((sum, n, i) => sum + n * ahead[i], 0) / Math.hypot(...toRing);
      if (cosine > Math.cos(Math.PI / 180)) practice.turning = false;
    }
    // Tipped over as the rolling lesson begins, over a moment, for her to right herself.
    if (practice.tip > 0 && dt > 0) {
      const part = Math.min(practice.tip, dt * 1.8);
      practice.tip -= part;
      state = { ...state, orientation: rotateLocal(state.orientation, 0, 0, part) };
    }
    // (Sliding: a slide key is held, or she coasts sideways from one let go of. How far
    // she rolled herself this frame: by two fingers, or by the Q and E keys.)
    const pose = { ...poseNow(), speed: totalSpeed(state), sliding: intent.strafe !== 0 || intent.rise !== 0 || (state.sideSpeed ?? 0) > 0.01 || (state.riseSpeed ?? 0) > 0.01, twist: practice.tip > 0 ? 0 : practice.twisted + Math.abs(intent.roll) * ROLL_RATE * dt };
    practice.twisted = 0;
    if (dt > 0) {
      const before = practice.run.step;
      const ringBefore = practice.run.ring;
      practice.run = updatePractice(practice.run, pose);
      // From one lesson to the next, softly (the user, 2026-10-10: "스텝이 끝나고, 다음
      // 스텝으로 넘어갈 떄에 뭔가 이펙트 추가. 부드럽게 전환"): the line says well done in
      // gold for a moment, the ring just done swells and thins away where it stood, and
      // the next comes up out of nothing.
      if ((practice.run.events.includes('step') || practice.run.events.includes('round')) && practice.run.step !== null) {
        practice.passAt = performance.now();
        practice.stageAt = practice.passAt + PASS_MS;
      }
      // The ring lined up by sliding (the first half of that lesson): she is stopped
      // there, and the slide key let go of, or she would coast on sideways out of line
      // (letting go of a key keeps the speed reached) and fly past the ring's side.
      if (practice.run.events.includes('part')) {
        state = stopNow(state);
        input.clear();
      }
      if (practice.run.ring !== ringBefore) {
        practice.burst = { position: ringBefore, at: performance.now() };
        practice.bornAt = performance.now();
      }
      if (practice.run.step === 'roll' && (before !== 'roll' || practice.run.events.includes('round'))) practice.tip = ROLL_START;
      // A miss (core/practice.js backToStart): back where the try began, stopped, with a
      // tumbling sound and the line red for a moment saying why (the user, 2026-10-15:
      // "다른 곳으로 통과하면 or 너무 먼 곳으로 가면, 시작점으로 다시 이동시켜").
      const missed = practice.run.events.includes('missed');
      if (missed || practice.run.events.includes('strayed')) {
        const { position, forward: ahead, up } = practice.run.start;
        state = stopNow(createState(position, orientationFrom(ahead, up)));
        input.clear();
        dragTurn = [0, 0];
        practice.turning = false;
        sound.cue('practiceBack');
        const flash = $('practiceFlash');
        flash.classList.remove('on');
        void flash.offsetWidth;
        flash.classList.add('on');
        practice.wrongAt = performance.now();
        practice.wrongText = missed ? t('고리를 비껴갔어요. 처음 자리에서 다시 해요') : t('고리에서 너무 멀어졌어요. 처음 자리로 돌아갑니다');
      } else if (practice.run.events.length) {
        sound.cue('discovered');
        cheerUntil = performance.now() + 1500;
      }
    }
    // Her engine heard here too, as in free flight: without it the sound stayed as it was
    // when the practice began, a roar on after a stop (the user, 2026-11-25: "중간에
    // 멈췄는데, 굉음이 계속 난다").
    sound.engine(engineSound({
      speed: paused ? 0 : totalSpeed(state),
      maxSpeed: TOP_SPEED,
      thrusting: !paused && input.driving(),
    }), elapsed || 1 / 60);
    const turn = dt > 0
      ? [dragTurn[0] / dt + intent.strafe * 0.6, dragTurn[1] / dt - ((state.riseSpeed ?? 0) > 0.01 ? state.riseSign : 0) * 0.6]
      : [0, 0];
    dragTurn = [0, 0];
    world.setFov((BASE_FOV_DEG * Math.PI) / 180);
    const goal = practiceGoal(practice.run, aimedAt(practice.run, pose), pose.speed > 100);
    const view = world.update({
      clockS: simTime,
      bodies,
      craft,
      sites,
      position: state.position,
      orientation: state.orientation,
      dt,
      speed: totalSpeed(state),
      photoOrientation: null,
      heroVisible: true,
      turn,
      ring: goal ? {
        position: practice.run.ring,
        radiusKm: RING_KM,
        strength: ringShown(),
        burst: practice.burst && performance.now() - practice.burst.at < RING_GONE_MS
          ? { position: practice.burst.position, age: (performance.now() - practice.burst.at) / RING_GONE_MS }
          : null,
      } : null,
      move: {
        drive: state.speed > 0.01 ? state.motionSign : 0,
        strafe: (state.sideSpeed ?? 0) > 0.01 ? state.sideSign : 0,
        cheer: performance.now() < cheerUntil,
        warp: warp.phase(),
      },
    });
    world.render();
    if (!goal) return endPractice(true);
    // (Begun by a newcomer's offer its button skips it; begun by hand it gives it up. It
    // says what it leaves: the bare "그만두기" did not, and the user, 2026-10-10, asked.)
    const wrong = performance.now() - (practice.wrongAt ?? -Infinity) < WRONG_MS && (Boolean(practice.wrongText) || practice.run.step === 'slide');
    const passed = !wrong && performance.now() - (practice.passAt ?? -Infinity) < PASS_MS;
    document.body.classList.toggle('practiceWrong', wrong);
    document.body.classList.toggle('practicePass', passed);
    // (The count stands in two rows, its name over the numbers: beside the keys to the
    // lessons before and after, the line's words were cut off: "이름표를" and no more.
    // The user, 2026-10-18: "무슨 뜻?")
    guideView.show({ ...goal, count: `${t`빈 우주 연습 ${''}`.trim()}\n${goal.count}`, ...(wrong ? { text: practice.wrongText || t('방향은 돌리지 않아요. 화살표 버튼으로 옆으로 움직이세요') } : passed ? { count: '✓', text: t('잘했어요!') } : {}), leave: practice.first ? t('연습 비행 건너뛰기') : t('연습 비행 그만두기') });
    const away = Math.hypot(...practice.run.ring.map((n, i) => n - state.position[i]));
    // The speed box as in the game (the user, 2026-10-10: "화면 아래에 본게임과 같은
    // 속도계 붙여줘"): how fast she goes, and the limit the ring sets as she nears it.
    if (frame++ % HUD_EVERY_N_FRAMES === 0) {
      hud.speed({ speed: totalSpeed(state), motionSign: state.speed > 0.01 ? state.motionSign : 1, limitLabel: limitText(Math.min(TOP_SPEED, speedLimit(away)) / C), C });
    }
    const since = performance.now() - (practice.stageAt ?? -Infinity);
    // A lesson with a why: as it begins, the sheet saying it in place of its name in the
    // middle, and the practice waits for its OK.
    if (goal?.why && since >= 0 && practice.whyFor !== practice.run.step) {
      practice.whyFor = practice.run.step;
      input.clear();
      practiceView.why(goal);
    }
    practiceView.show(goal, tagSpot(practice.run.ring, state.position, view.camera, innerWidth, innerHeight), away, slideSide(practice.run, pose), since >= 0 && since < STAGE_MS && !goal?.why);
  };

  // The first frame uploads shaders and textures; count it as zero time so the
  // long-gap guard below does not pause the game before the player does anything.
  let previous = null;
  let frame = 0;
  world.engine.runRenderLoop(() => {
    const now = performance.now();
    const elapsed = previous === null ? 0 : (now - previous) / 1000;
    previous = now;
    if (practice) return practiceFrame(elapsed);
    // A suspended tab must never fast-forward the journey.
    // (That one long frame counts as no time; the flight goes on from the next.)
    const dt = paused || elapsed > MAX_FRAME_GAP_S ? 0 : elapsed;
    // A day played again waits with the game: its clock ran on while the game stood
    // paused (as it does when the page loses the focus), and Spirit's word came and went
    // unseen (the user, 2026-10-16: "대사는?"). Not for the pause of the close view
    // itself, which every scene is played in: by that every scene stood at its first
    // moment ("또 멈춤"). It waits while the page is away, a frame came late, or a card is up.
    const sceneWaits = document.hidden || elapsed > MAX_FRAME_GAP_S || Boolean(document.querySelector('dialog[open]'));
    if (replay && elapsed > 0 && sceneWaits) replay.startedAt += elapsed * 1000;

    // Advance the orbits, carry the traveler with a nearby body, then fly.
    stepS = 0;
    if (dt > 0) {
      const before = bodies;
      const craftBefore = craft;
      // Up to the shared clock: after the game stood still (a pause, a card, a hidden tab)
      // the sky catches up at once, and she is carried along with the world she is by.
      stepS = cupolaClock ? dt * clockPace : Math.max(0, clockNow() - simTime);
      simTime += stepS;
      const stepDt = stepS / TIME_SCALE;
      bodies = allAt(simTime);
      craft = craftAt(simTime, bodies);
      if (docked) {
        rideKmS = rideSpeed(docked.id, craftBefore, craft, before, bodies, stepDt || dt);
        rideDrift = releaseDrift(docked.id, craftBefore, craft, before, bodies, state.position, stepDt || dt);
      }
      sites = storySitesAt(simTime, bodies, world.elapsed());
      if (eventPlace) Object.assign(eventPlace, eclipseSpotAt(simTime, bodies));
      const stood = state.position;
      state = carryAlong(state, before, bodies);
      // By a curio that goes round on its own she goes along with it instead (core/curios.js
      // carryingCurio): the slab by Jupiter goes round with Io, and ran from her at 160 km
      // a second (the user, 2026-10-16, of the slab: "고정이 안 되네").
      const curioWas = state.restingOn ? null : carryingCurio(before, stood);
      if (curioWas) {
        const curioIs = curiosAt(bodies, stood).find((c) => c.id === curioWas.id);
        state = { ...state, position: stood.map((n, i) => n + curioIs.position[i] - curioWas.position[i]) };
      }
      // Locked on a craft from near by, she rides along with it instead: a craft goes
      // round its planet fast on this clock (Chandra, hundreds of km a second), and
      // left behind she was dragged after it at the end of the lock's range in a path
      // nobody could follow (the user, 2026-10-06: "찬드라에 고정해서 이동하니까, 어떻게
      // 도는지 설명할 수 없게 도는데").
      // The slab and the ship too: they stand on the line from Jupiter to Io and go round
      // with Io (the user, 2026-10-16: "모노리스에 고정이 안 되네").
      if (locked && !docked && !visit) {
        const was = craftBefore.find((c) => c.id === selectedId) ?? curiosAt(before, stood).find((c) => c.id === selectedId);
        const is = was && (craft.find((c) => c.id === selectedId) ?? curiosAt(bodies, stood).find((c) => c.id === selectedId));
        if (is && Math.hypot(...stood.map((n, i) => n - was.position[i])) <= LOCK_RIDE_KM) {
          state = { ...state, position: stood.map((n, i) => n + is.position[i] - was.position[i]) };
        }
      }
    }
    // Photo mode has a view of its own, which starts looking ahead.
    if (rear && photo.active()) setRear(false);
    const intent = input.intent();
    // Coming round to face a chosen target (facePicked): most of what is left of the
    // turn each moment, and exactly there at the end, so that a second press of its
    // name tag finds her looking at it. Given up when she is carried (docked, going
    // down to a place or to a view), when the view is turned by the keys, or when
    // something else is chosen.
    // (Once she is there, latched to a craft, standing at a place or held over a spot, the
    // view is hers again and the turn is made: flying with Hubble, Earth's tag said
    // "지구를 바라봅니다" and nothing turned. The user, 2026-10-12: "화면에는 방향 전환할
    // 것처럼 보이지만, 방향은 움직이지 않고".)
    const heldFast = (docked && !isDocked(docked)) || (visit && !hasArrived(visit)) || (home && !homeArrived(home));
    if (faceTurn !== null && (faceTurn !== selectedId || heldFast || warp.busy() || intent.turnX !== 0 || intent.turnY !== 0 || intent.roll !== 0)) faceTurn = null;
    if (faceTurn !== null && dt > 0) {
      const goal = faceToward(here(faceTurn).position.map((n, i) => n - state.position[i]));
      const next = turnToward(state.orientation, goal, 1 - Math.exp(-dt * FACE_TURN_RATE));
      const near = forward(next).reduce((sum, n, i) => sum + n * forward(goal)[i], 0) > Math.cos(0.004);
      state = { ...state, orientation: near ? goal : next };
      if (near) faceTurn = null;
    }
    // Looking behind, up and down and the roll are the other way round for her body.
    if (rear) {
      intent.turnY = -intent.turnY;
      intent.roll = -intent.roll;
    }
    if (docked) {
      if (!paused && wantsToLeave(intent)) undock();
      else {
        // Count down aloud; on 0 the glide ends and the latch closes.
        const was = docked.elapsed;
        docked = { ...docked, elapsed: was + dt };
        for (const n of countsBetween(was, docked.elapsed)) {
          sound.say(String(n));
          if (n > 0) sound.cue('count');
        }
        if (isDocked(docked) && was < docked.elapsed && !isDocked({ elapsed: was })) {
          announce({ type: 'docked', name: here(docked.id).name });
          greet(docked.id);
        }
        state = dockedState(state, here(docked.id), dockingOffset(docked), bodies);
        // Turn aside on the way in, so the craft ends up beside her, not behind her.
        const facing = dt > 0 ? dockingFacing(docked, docked.facing, state.position, here(docked.id).position, innerWidth >= innerHeight) : null;
        if (facing) state = { ...state, orientation: facing };
      }
    }
    if (visit) {
      if (!paused && wantsToLeave(intent)) {
        // Called off part-way down: the count stops.
        if (!hasArrived(visit)) sound.hush();
        visit = null;
      } else if (dt > 0) {
        const place = here(visit.id);
        const from = state.position;
        // Count down aloud; she touches down as "zero" ends.
        for (const n of landingCounts(visit.elapsed, visit.elapsed + dt)) {
          sound.say(String(n));
          if (n > 0) sound.cue('count');
        }
        const went = visitStep(state, visit, dt, {
          spot: standBeside(visit.id),
          body: here(place.parent),
          spun: spinOf(place.parent, simTime) - spinOf(place.parent, simTime - stepS),
        });
        ({ state, visit } = went);
        visitKmS = hasArrived(visit) ? 0 : Math.hypot(...state.position.map((n, i) => n - from[i])) / dt;
        if (went.arrived) {
          toast.show(eventMessage({ type: 'visited', name: place.name }), null, SIGHT_S);
          sound.cue('landed');
          // Somewhere been before: the card again (a first visit opens it below).
          if (progress.stories.includes(place.id)) cardDue = { id: place.id, in: CARD_AFTER_S, again: true };
        }
      }
    }
    if (home && (docked || visit)) home = null;
    if (home) {
      if (!paused && wantsToLeave(intent)) home = null;
      else if (dt > 0) {
        const went = homeStep(state, home, dt, {
          spot: home.spot(),
          body: here(home.bodyId),
          spun: home.hold ? spinOf(home.bodyId, simTime) - spinOf(home.bodyId, simTime - stepS) : 0,
        });
        ({ state, home } = went);
        if (went.arrived) toast.show(home.told);
        if (went.arrived) reachedKey(home.kind, home.bodyId);
        if (went.arrived && !home.hold) home = null;
      }
    }
    const slowPoints = craft.map((c) => c.position);
    // (How far the locked target is before this step: sliding round it keeps that.)
    if (aimedId !== selectedId) aimedId = null;
    // A tour course ends with any key, the lock let go or the slide stopped; she stops
    // sliding there, so that the keys are hers at once.
    if (course && !warp.busy()) {
      const rail = courseById(course).rail;
      // In McCandless's helmet the keys are his jets, not a way out of the course (mmuFly):
      // forward and back push him, the others are let be.
      const steering = Boolean(rail?.mmu && courseTime >= 0 && cupolaOn);
      const jetKey = steering ? intent.drive : 0;
      if (steering) Object.assign(intent, { drive: 0, strafe: 0, rise: 0, turnX: 0, turnY: 0, roll: 0 });
      const pressed = [intent.drive, intent.strafe, intent.rise, intent.turnX, intent.turnY, intent.roll].some((n) => n);
      if (pressed || (!rail && (!locked || Math.max(state.sideSpeed ?? 0, state.riseSpeed ?? 0) < 0.01))) {
        course = null;
        cupolaView(false);
        state = { ...state, sideSpeed: 0, riseSpeed: 0 };
      } else if (rail && dt > 0) {
        const chosen = courseById(course);
        // rail.testSpeed: the course run that many times faster while the user
        // tries it (2026-11-19: "나와의 테스트 기간 중에는 아폴로 속도를 10배로 해").
        const wasTime = courseTime;
        courseTime += dt * (chosen.rail.testSpeed ?? 1);
        state = { ...state, ...railAt(chosen, here(chosen.body), here('sun'), courseTime, here('moon'), here('hubble'), here('earth')) };
        apolloDock(chosen, state);
        apolloLanding(chosen, state);
        if (chosen.rail.starship) starshipStep(chosen, state);
        if (chosen.rail.theia) theiaStep(chosen);
        if (chosen.rail.marsWalk) marsStep(chosen);
        if (chosen.rail.orbits || chosen.rail.moonFace || chosen.rail.moonSides || chosen.rail.sunlight || chosen.rail.moonFigures || chosen.rail.auroraColors || chosen.rail.lunatic || chosen.rail.parallax || chosen.rail.milkyBand || chosen.rail.liftoff || chosen.rail.expansion || chosen.rail.ocean || chosen.rail.gold || chosen.rail.sameWay || chosen.rail.spinGravity || chosen.rail.moonIllusion || chosen.rail.pluto || chosen.rail.spacesuit || chosen.rail.cydonia || chosen.rail.issOxygen || chosen.rail.marsSunset || chosen.rail.sunColor || chosen.rail.meteorSize || chosen.rail.twinkle || chosen.rail.moonProbes || chosen.rail.marsProbes || chosen.rail.spaceColor || chosen.rail.galaxyCount || chosen.rail.sunSiblings || chosen.rail.scopeFuel || chosen.rail.blackholeTime || chosen.rail.exoCount || chosen.rail.holeSight || chosen.rail.darkEnergy || chosen.rail.darkForest || chosen.rail.darkEnergy) orbitStep(chosen);
        if (chosen.rail.cabin) state = { ...state, orientation: cupolaFloat(state) };
        if (chosen.rail.mmu) mmuFlyStep(chosen, dt, jetKey);
        // Sounds at their moments (rail.sounds: [seconds, cue]).
        for (const [at, name] of chosen.rail.sounds ?? []) if (at > wasTime && at <= courseTime) sound.cue(name);
        burnFelt(chosen, wasTime);
        apolloDockSounds(chosen, wasTime);
        // (Not round again once McCandless flies himself: the user, 2026-11-20, "유저가 수동으로
        // 움직이기 시작하면, 그 시간부터는 시간 제한 없애줘".)
        const flying = Boolean(chosen.rail.mmu && mmuFly.on);
        for (const at of chosen.rail.fades ?? []) if (!flying && at > wasTime && at <= courseTime) veilBlink();
        // Home again, and round once more from the pad (the user, 2026-11-19: "지구로
        // 돌아오면, 다시 반복해"), behind the last blink.
        if (chosen.rail.loops && courseTime >= chosen.lapS && !flying) {
          courseTime += (chosen.rail.startS ?? 0) - chosen.lapS;
          if (chosen.rail.apollo) apolloPlan(chosen);
          if (chosen.rail.starship) starshipPlan(chosen);
        }
        if (chosen.rail.cabins && cupolaOn) {
          const want = cabinFor(chosen, courseTime);
          if (want !== document.getElementById('cupolaFrame')?.dataset.cabin) cabinFade(want);
        }
      }
    }
    cabinPhoto(course ? courseById(course) : null);
    cabinMet(course ? courseById(course) : null);
    cabinCount(course ? courseById(course) : null);
    cabinCaption(course ? courseById(course) : null);
    courseVoice(course ? courseById(course) : null);
    gazeCaptionKey();
    spacewalkTick(dt);
    if (cupolaOn) cupolaLight();
    // Hubble drawn at a set size while Discovery backs away from it, so that it goes small.
    const shuttleRail = course ? courseById(course)?.rail : null;
    world.setCraftSize('hubble', shuttleRail?.shuttle ? (shuttleRail.craftKm ?? 5.6) : null);
    // Hubble as it was on the course's day (render/hubble3d.js), else as it is now.
    world.setCraftLook('hubble', shuttleRail?.craftLook ?? null);
    // Held by the shuttle's arm until the course's second 0, let go then.
    world.setCraftArm('hubble', shuttleRail?.arm ? courseTime : null);
    // Another photo in Hubble's place (McCandless's course: Challenger).
    let shownPhoto = shuttleRail?.shuttle ? (shuttleRail.craftPhoto ?? null) : null;
    for (const [at, photo] of shuttleRail?.craftPhotos ?? []) if (courseTime >= at) shownPhoto = photo;
    world.setCraftPhoto('hubble', shuttleRail?.craftModel ? null : shownPhoto);
    // Or Challenger in 3D (render/challenger3d.js), her bay doors swinging open
    // over rail.doorsS, her arm posed as in his photo of her.
    if (shuttleRail?.craftModel) {
      const facing = mmuShipFacing(courseById(course), here('earth'), here('hubble'), here('sun'));
      const [shutS, openS] = shuttleRail.doorsS ?? [-44, -36];
      const x = Math.max(0, Math.min(1, (courseTime - shutS) / (openS - shutS)));
      world.setCraftModel('hubble', { kind: shuttleRail.craftModel, doors: x * x * (3 - 2 * x), arm: shuttleRail.armPose ?? {}, ...facing });
    } else world.setCraftModel('hubble', null);
    if ((!course || !courseById(course)?.rail?.starship) && starshipStage) starshipOff();
    if ((!course || !courseById(course)?.rail?.theia) && theiaStage) theiaOff();
    if ((!course || !courseById(course)?.rail?.marsWalk) && marsStage) marsOff();
    if (orbitStage && (!course || orbitKind !== orbitKindOf(courseById(course)))) orbitOff();
    if (!course || !courseById(course)?.rail?.dock) {
      world.setFloatModel('columbia', null);
      landingNow = { dust: 0, shadow: null };
      cabinGround();
      if (!course) { cabinLamp(null); cabinAltimeter(null); }
    }
    // McCandless seen from outside, coming out of the bay (core/courses.js mmuFigure).
    const figure = shuttleRail?.mmu ? mmuFigure(courseById(course), here('earth'), here('hubble'), here('sun'), courseTime) : null;
    world.setFloatPhoto('figure', figure ? { photo: shuttleRail.figure, km: figure, sizeKm: shuttleRail.figureKm } : null);
    // Locked and something else chosen, or locked and flying forward with the target
    // turned off the screen: she means to go elsewhere, and the lock lets go (the user,
    // 2026-10-18, having forgotten the lock: "화면이 미친듯이 움직이는데"). Forward and back with the target
    // in view still go straight at it and away, to see it near or far.
    if (locked) {
      const letGo = lockLetGo({ lockFor, selectedId, driving: intent.drive > 0, targetOffScreen: intent.drive > 0 && hud.offScreen(selectedId), waiting: lockWaitingNow() });
      if (letGo) unlock(letGo);
    }
    if (locked && lockFor !== selectedId) {
      const seen = aimNow();
      lockAim = Math.acos(Math.max(-1, Math.min(1, seen[2]))) <= LOCK_KEEP_VIEW ? seen : AIM_LINE;
    }
    lockFor = locked ? selectedId : null;
    const guided = locked || aimedId !== null;
    const lockRange = guided ? Math.hypot(...here(selectedId).position.map((n, i) => n - state.position[i])) : 0;
    const lockFrom = guided ? state.position : null;
    const result = step(state, intent, dt, bodies, slowPoints);
    state = result.state;
    // Target lock: the target is held where it is in her view (lockAim) as she moves, so
    // she goes round it looking at it the same way. Turning the view by hand (a drag,
    // the keys) keeps the lock and sets where the target is held (the user, 2026-10-06:
    // "고정한 상태에서 시야를 돌리면, 고정이 풀려버리는데.. 이것도 해결해줘");
    // only the button lets go. Docked, going down to a place, looking behind or resting
    // on the target itself it waits.
    // (Only faced, not locked: the view is left alone and sliding is a plain slide, but
    // forward and back still go straight to the target and away.)
    if (guided && dt > 0 && !docked && !visit && !home && !rear && !photo.active()) {
      if (intent.turnX !== 0 || intent.turnY !== 0 || intent.roll !== 0) {
        if (locked) lockAim = aimNow();
        aimedId = null;
      } else {
        const aim = here(selectedId);
        const toward = aim.position.map((n, i) => n - state.position[i]);
        if (Math.hypot(...toward) > 1 && state.restingOn !== aim.id) {
          // Only sliding (not going forward or back): she goes round it at the distance
          // she was at. A straight slide drew away: 1,900 km in 2.5 s beside Earth.
          const sliding = state.speed < 0.01 && Math.max(state.sideSpeed ?? 0, state.riseSpeed ?? 0) > 0.01;
          // Near the target the slide is held to half a radian a second round it
          // (core/game.js slideCap): at the speed the limit allowed she whirled.
          if (locked && sliding && lockRange > 1) {
            const slide = Math.hypot(state.sideSpeed ?? 0, state.riseSpeed ?? 0);
            const cap = slideCap(lockRange);
            if (slide > cap) state = { ...state, sideSpeed: ((state.sideSpeed ?? 0) * cap) / slide, riseSpeed: ((state.riseSpeed ?? 0) * cap) / slide };
          }
          let position = locked && sliding && !state.restingOn && lockRange > 1 ? keepRange(state.position, aim.position, lockRange) : state.position;
          // Only going forward or back: straight at the target or straight away from it,
          // though the view is tipped to keep it over her head (along the view she would
          // curl in round it).
          const went = Math.hypot(...state.position.map((n, i) => n - lockFrom[i]));
          if (!sliding && state.speed > 0.01 && went > 0 && !state.restingOn && lockRange > 1) {
            const along = Math.min(went, state.motionSign > 0 ? lockRange : Infinity) * state.motionSign;
            position = lockFrom.map((n, i) => n + ((aim.position[i] - n) / lockRange) * along);
          }
          // The view is swung onto the target from where it is, by the shortest turn
          // (core/orientation.js swingToward): built anew from world-up each frame it
          // span half round whenever she passed over or under the target.
          const way = aim.position.map((n, i) => n - position[i]);
          let share = 1 - Math.exp(-dt * LOCK_RATE);
          if (locked) {
            const from = rotateVector(state.orientation, lockAim ?? AIM_LINE);
            const off = Math.acos(Math.max(-1, Math.min(1, from.reduce((sum, n, i) => sum + n * way[i], 0) / (Math.hypot(...way) || 1))));
            if (off * share > LOCK_SWING_MAX * dt) share = (LOCK_SWING_MAX * dt) / off;
          }
          const orientation = locked ? swingToward(state.orientation, lockAim ?? AIM_LINE, way, share) : state.orientation;
          state = { ...state, position, orientation };
        }
      }
    }
    // Locked on a turning body, or on a place of its ground, from near by: she is carried
    // round with it and stays over the same land (the user, 2026-10-06: "고정을 눌러도,
    // 지구에 고정이 안 되잖아": the ground slid away under her, 12.5 degrees a minute at
    // Earth). Not from farther than LOCK_CARRY_RADII of its centre: from the Moon's
    // distance that would sweep her 84,000 km a minute.
    // (Not on a tour course: its round is kept in its plane.)
    if (locked && !course && dt > 0 && !docked && !visit && !home && !photo.active()) {
      const aim = here(selectedId);
      const ground = sites.some((s) => s.id === aim.id) ? here(aim.parent) : bodyById(aim.id, bodies);
      if (ground && state.restingOn !== ground.id) {
        const far = Math.hypot(...state.position.map((n, i) => n - ground.position[i]));
        const spun = spinOf(ground.id, simTime) - spinOf(ground.id, simTime - stepS);
        if (spun && far <= ground.radiusKm * LOCK_CARRY_RADII) state = { ...state, ...carriedRound(state.position, state.orientation, ground.position, spun) };
      }
    }
    // Come down on the ground by her own flying (not to a place, which holds her to
    // itself), she turns with it too and stays on the same land: she hung still while
    // Earth went on turning under her feet, 0.4 km a second by a launch pad (the user,
    // 2026-10-12: "케네디 발사대에 착륙했는데, 지구는 계속 돌고있네").
    if (state.restingOn && dt > 0 && !docked && !visit && !home && !photo.active()) {
      const ground = bodyById(state.restingOn, bodies);
      const spun = ground ? spinOf(ground.id, simTime) - spinOf(ground.id, simTime - stepS) : 0;
      if (spun) state = { ...state, ...carriedRound(state.position, state.orientation, ground.position, spun) };
    }
    // Flying near a turning world, she turns with its ground as well, so the land under
    // her holds still and a place on it is reached without chasing it (the user,
    // 2026-10-22: "지구 자전 속도가 빨라서 쫒아가기 힘드네", then of three ways "1번으로
    // 해"): Earth's ground went by at 0.4 km a second. It comes in by degrees between
    // NEAR_CARRY_FROM and NEAR_CARRY_FULL radii from the centre, so the view does not
    // start turning at a blow; from farther the world is seen turning, as before.
    // (Not on a tour course, which sets where she is itself: carried after it, the eye slid off
    // Discovery's Hubble by the Earth's turn of that frame, 200 m a frame once the course ran
    // the world at true speed, and Hubble and the arm holding it shook: the user, 2026-11-20,
    // "그래도 떨어".)
    if (!locked && !course && !state.restingOn && !practice && dt > 0 && !docked && !visit && !home && !photo.active() && !warp.busy()) {
      const ground = nearestSurface(state.position, bodies).body;
      const far = Math.hypot(...state.position.map((n, i) => n - ground.position[i])) / ground.radiusKm;
      // Not by a world whose rings lie tilted from its turning: carried round the turning
      // she crossed them, hundreds of km/s by Saturn, through them in a second or two
      // while she hung still (the review, 2026-10-22).
      const rings = world.ringNormal(ground.id);
      const tiltedRings = Boolean(rings) && Math.abs(rings[1]) < 0.999;
      const share = tiltedRings ? 0 : Math.min(1, Math.max(0, (NEAR_CARRY_FROM - far) / (NEAR_CARRY_FROM - NEAR_CARRY_FULL)));
      const spun = share > 0 ? spinOf(ground.id, simTime) - spinOf(ground.id, simTime - stepS) : 0;
      if (spun) state = { ...state, ...carriedRound(state.position, state.orientation, ground.position, spun * share) };
    }
    // The journal is of the Solar System: another star's planets are kept apart (below).
    const logged = updateProgress(progress, EXO_IDS.includes(state.restingOn) ? { ...state, restingOn: null } : state, bodies.filter((b) => !b.exo));
    // A hidden place of the radio friend's story (core/radioFriend.js), open and reached:
    // written down and told on the note card (only when the card is free to show it).
    if (dt > 0 && !noteCard.isOpen() && !warp.busy()) {
      const reached = foundHidden({ radio: progress.radio, position: state.position, restingOn: state.restingOn, bodies, craft, sites: hiddenSitesAt(progress.radio, simTime, bodies) });
      if (reached.length) {
        // One a frame, each with its card (two reached together: the second next frame).
        progress = { ...progress, radio: recordFound(progress.radio, reached.slice(0, 1), Date.now()) };
        saveProgress(progress);
        noteCard.show(foundNote(reached[0]));
      }
    }
    const away = inExo(state.position);
    if (away && dt > 0) {
      const seenNow = recordExo(exo, state.position, bodies);
      if (seenNow.newly.length) {
        exo = seenNow.record;
        saveExo(exo);
        for (const id of seenNow.newly) toast.show(t`${here(id).name}\n${exoNote(id)}\n가까이에서 본 외계 행성 ${exo.seen.length}/${EXO_PLANETS.length}`, null, SIGHT_S);
        sound.cue('discovered');
        if (exo.seen.length === EXO_PLANETS.length) {
          toast.show(t('트라피스트-1의 행성 일곱을 모두 가까이에서 보았습니다.'));
          say.show(t('일곱 개 다 봤다! 할머니가 믿으실까?'));
        }
      }
    }
    let finished = false;
    if (logged.events.length) {
      const before = progress;
      progress = logged.progress;
      finished = progressChanged(before);
    }
    // Craft come within docking range of are remembered, so they can be jumped back to.
    const met = recordCraft(progress, craft.filter((c) => Math.hypot(...c.position.map((n, i) => n - state.position[i])) <= DOCK_RANGE_KM).map((c) => c.id));
    if (met.newly.length) {
      progress = met.progress;
      saveProgress(progress);
    }
    // So are the curios (core/curios.js).
    const seen = recordCurios(progress, curiosNear(bodies, state.position));
    if (seen !== progress) {
      progress = seen;
      saveProgress(progress);
    }
    // The Pale Blue Dot is not logged by going far: it is the last slot, filled by a
    // photograph (photoSlots above).
    const storiesNow = completedStories({
      position: state.position, restingOn: state.restingOn, bodies, craft, sites,
    });
    const told = recordStories(progress, storiesNow.filter((id) => id !== LAST_SLOT));
    const storyEvents = told.newly.map((id) => {
      const story = STORIES.find((s) => s.id === id);
      return { type: 'story', name: story.name, text: story.text };
    });
    if (told.newly.length) {
      const before = progress;
      progress = told.progress;
      finished = progressChanged(before) || finished;
    }
    // A place reached for the first time opens its card, once she has settled.
    // (Not while a course flies her by: the card would stop the course; it waits in the journal.)
    if (told.newly.length && !course) cardDue = { id: told.newly[0], in: CARD_AFTER_S };
    // An errand done (today's, or the one the journal shows): its place is never asked
    // for again, and the first of the day puts a star on the day. (A photo is looked at
    // once, while the game is still stopped in photo mode.)
    for (const n of new Set([0, errand])) {
      const job = errandAt(n);
      if (!job || errandDone(n) || !requestMet(job, { storiesNow, position: state.position, bodies, craft, photoSubject })) continue;
      const firstToday = !requestDone();
      daily = recordPlace(daily, job.id, today);
      if (firstToday) daily = recordDay(daily, today);
      saveDaily(daily);
      if (firstToday) {
        const run = streak(daily, today);
        toast.show(t`할머니의 부탁을 해냈습니다(마친 부탁 ${errandTally(daily).done}곳).`);
        say.show(run > 0 && run % 7 === 0 ? t('일주일 내내 했어! 대단하지?') : t('부탁 끝! 할머니 좋아하시겠다.'));
        // Seven days running: a stamp of seven stars.
        if (run > 0 && run % 7 === 0) stampDown('notebook/stamp-week.webp');
      } else {
        // (Whose request it is said in full, the user, 2026-10-20: "부탁 2를 해냈습니다. ->
        // 할머니의 부탁 2를..".)
        toast.show(t`할머니의 부탁을 해냈습니다(마친 부탁 ${errandTally(daily).done}곳).`);
        say.show(t('하나 더 끝! 다음은 뭐지?'));
      }
      sound.cue('discovered');
    }
    photoSubject = null;
    // A stunt under way (core/stunts.js): its clock, and its end.
    if (stunt) {
      const stepped = stepStunt(stunt, { position: state.position, restingOn: state.restingOn, bodies, jumped: stuntJumped, ring: ringHit, speedKmS: shownSpeed() }, dt);
      stunt = stepped.run;
      if (stepped.done !== null) finishStunt(stepped.done);
    }
    ringSkip = stuntJumped;
    stuntJumped = false;
    // A tour under way: at its next stop, Sora says her line and the tour moves on.
    const leg = guide.step === null ? currentStop(progress) : null;
    // Her line at a tour's stop is not talked over by the line for finding the body.
    let saidAtStop = false;
    if (leg && dt > 0 && stopReached(leg.stop, { storiesNow, position: state.position, bodies, craft })) {
      const moved = advanceTour(progress);
      progress = moved.progress;
      saveProgress(progress);
      if (cardDue) sayAfterCard = leg.stop.line;
      else say.show(leg.stop.line);
      saidAtStop = true;
      if (moved.finished) {
        const all = allToursDone(progress);
        const finish = () => {
          cheerUntil = performance.now() + 6000;
          sound.cue('complete');
          toast.show(t`코스 "${leg.tour.name}"${objectParticle(leg.tour.name)} 다 돌았습니다. 수첩의 코스 갈래에 도장이 찍혔습니다.`, 'tour');
          // Not under the white of a jump: the stamp waits until the flash has cleared.
          const after = warp.busy() ? 3600 : 0;
          setTimeout(() => stampDown(stampFile(leg.tour)), after);
          if (all) setTimeout(() => stampDown(CRANE_FILE), after + 2600);
          if (all) toast.show(t('아홉 길을 모두 돌았습니다. 수첩 사이에서 할머니가 접어 둔 종이학이 나왔습니다.'));
        };
        // A story card is about to cover the view: celebrate once it is put away.
        if (cardDue) afterCard = finish;
        else finish();
      } else {
        aimAtStop();
        toast.show(t`${leg.tour.name} ${leg.step + 1}/${leg.tour.stops.length}: ${stopName(leg.stop)}에 왔습니다. 다음은 ${stopName(currentStop(progress).stop)}입니다.`, 'tour');
      }
    }
    if (cardDue && dt > 0) {
      cardDue.in -= dt;
      if (cardDue.in <= 0) {
        greetAfterCard = cardDue.id;
        againAfterCard = Boolean(cardDue.again);
        showStory(cardDue.id);
        cardDue = null;
      }
    }
    for (const event of [...result.events, ...logged.events, ...storyEvents]) {
      const text = eventMessage(event, BODIES);
      if (text) toast.show(text);
      const cue = cueForEvent(event);
      if (cue) sound.cue(cue);
      // Somewhere new: Sora says her line (the same one the journal keeps).
      if (event.type === 'discovered' && MEMOS[event.bodyId] && !saidAtStop) say.show(MEMOS[event.bodyId].line);
      // A first landing: her line for standing there.
      if (event.type === 'landed' && LANDED[event.bodyId] && !saidAtStop) say.show(LANDED[event.bodyId]);
    }
    // With nothing to do a while (coasting, hovering, standing or riding a craft) she
    // talks to herself: about the world she is near, or the emptiness far from all of
    // them, and when those are said, whatever comes to mind.
    const atEase = dt > 0 && !input.driving() && !visit;
    idleFor = atEase ? idleFor + dt : (dt > 0 ? 0 : idleFor);
    idleQuiet = Math.max(0, idleQuiet - dt);
    if (idleFor >= IDLE_AFTER_S && idleQuiet === 0) {
      const nearby = nearestSurface(state.position, bodies);
      // (First a word about a curio near this world not found yet.)
      const hints = Object.entries(CURIO_HINTS).filter(([id, h]) => h.near === nearby.body.id && !(progress.curios ?? []).includes(id)).map(([, h]) => h.line);
      const topic = nearby.distance <= NEAR_RADII * nearby.body.radiusKm ? [...hints, ...(NEAR[nearby.body.id] ?? [])]
        : (nearby.distance >= DEEP_FROM_KM ? DEEP : null);
      if (!(topic && sayFresh(topic))) sayFresh(IDLE);
      idleFor = 0;
      idleQuiet = IDLE_GAP_S;
    }
    // A word on what she has just done: looked behind, saved a photo, come by a jump,
    // docked, passed the speed of light.
    {
      const speedC = totalSpeed(state) / C;
      const doing = { rear, photos: album.length, docked: Boolean(docked), speedC, position: state.position };
      if (lastDoing && dt > 0) {
        const leap = Math.hypot(...doing.position.map((n, i) => n - lastDoing.position[i]));
        if (doing.rear && !lastDoing.rear) sayFresh(REAR);
        else if (doing.photos > lastDoing.photos) sayFresh(PHOTO);
        else if (doing.docked && !lastDoing.docked) sayFresh(DOCK);
        // Farther in one frame than flying could take her: a jump.
        else if (leap > 1e4 && leap > totalSpeed(state) * dt * 20) sayFresh(JUMP);
        else {
          const fast = fastLine(lastDoing.speedC, speedC);
          if (fast && !saidLines.has(fast)) {
            saidLines.add(fast);
            say.show(fast);
          }
        }
      }
      lastDoing = doing;
    }
    if (finished) celebrate();

    // A note that has fallen due comes out once she is at rest from whatever she was
    // doing: not during a glide or a jump, nor on top of a story card.
    const filled = tally();
    const note = dueNote(progress, filled.done, filled.total);
    if (note?.id !== noteDueId) {
      noteDueId = note?.id ?? null;
      if (note) noteWait = Math.max(noteWait, NOTE_AFTER_S);
    }
    noteWait = Math.max(0, noteWait - dt);
    // (Not under an open note card: a note shown then was marked read and never seen,
    // the card being taken by a hidden place's telling that frame.)
    const calm = dt > 0 && noteWait === 0 && !cardDue && !storyCard.isOpen() && !noteCard.isOpen() && !warp.busy()
      && !(docked && !isDocked(docked)) && !(visit && !hasArrived(visit));
    // Today's request comes on a sheet of its own as the day's play begins, and the
    // game waits until it is put away with its button (as a passing notice it was
    // gone in six seconds). Only the very first note, which opens the story, goes before it.
    const settled = dt > 0 && !noteCard.isOpen() && !cardDue && !storyCard.isOpen() && !warp.busy()
      && !(docked && !isDocked(docked)) && !(visit && !hasArrived(visit));
    // (After a note it waits out the gap between notes, so the first sitting does not
    // open sheet upon sheet.)
    // Nor does it come while one of her notes is due (landing on the Moon for the first
    // time, the request came up 20 s before the note of 1969), nor during the newcomer's
    // steps to the Moon (once she stands there and its note is read, it may).
    if (dailyDue && settled && noteWait === 0 && !note && (guide.step === null || guide.step === 'photo') && (progress.notes ?? []).length > 0) {
      dailyDue = false;
      const tip = tipToday();
      noteCard.show({
        scene: t('수첩 사이에 오늘 날짜가 적힌 쪽지가 끼워져 있다.'),
        title: t('할머니의 부탁'),
        text: t`${request.text}\n\n수첩을 열면 다시 볼 수 있단다.`,
        button: t('확인'),
        tip: tip?.text ?? null,
        onTipGo: tipGo(tip?.go),
        onSkip: () => {
          try { localStorage.setItem(DAILY_HIDDEN_KEY, today); } catch { /* not kept: it comes again next time */ }
        },
      });
    } else if (note && calm) {
      progress = recordNote(progress, note.id);
      saveProgress(progress);
      noteCard.show(note);
    } else if (!note && calm && repliesDue.length) {
      openReplies();
    } else if (!note && calm && noteDue(progress.radio, Date.now(), radioSignAtStart)) {
      // Grandmother's note at the end of the radio friend's story, last of the sheets:
      // shown in the same frame as the day's request it took that one's place.
      noteCard.show(FINAL_NOTE);
    }
    // A newcomer is offered the flight practice once, when grandmother's first note has
    // been read and put away, before the steps to the Moon are taken up.
    // She talks herself into it first (the user, 2026-10-10: "수첩 -> 비행 연습이 너무
    // 갑작스럽다. 중간에 왜 비행연습을 해야하는지 혼잣말로 얘기해"): two lines over her
    // head, then the sheet. Nothing else is put before them until it is answered.
    if (practiceDue() && settled && !note && (progress.notes ?? []).length > 0) {
      if (practiceTalkAt === null) {
        practiceTalkAt = performance.now();
        for (const line of PRACTICE_TALK) say.show(line, PRACTICE_LINE_S + 1, PRACTICE_LINE_S);
      } else if (performance.now() - practiceTalkAt >= (PRACTICE_TALK.length * PRACTICE_LINE_S + 1) * 1000) {
        practiceKept = savePractice({ ...practiceKept, asked: true });
        newcomer = false;
        saveGuideDone();
        practiceView.offer();
      }
    }

    if (guide.step !== null) {
      guide = updateGuide(guide, {
        heading: forward(state.orientation),
        toMoon: here('moon').position.map((n, i) => n - state.position[i]),
        progress,
      });
      if (guide.finished) {
        saveGuideDone();
        practiceAllDone();
        toast.show(t`첫 탐험을 마쳤습니다. ${journalHow}을 열고 코스 갈래에서 "${tourById('firstSteps').name}"을 골라 보세요.`);
      }
    }
    guideView.show(practiceDue() ? null : goalNow());
    if (practiceDoneDue && settled && !noteCard.isOpen() && !photo.active()) {
      practiceDoneDue = false;
      practiceView.done(false);
    }

    const turn = dt > 0
      // Sliding sideways leans the character like a gentle turn; sliding up or down (the
      // slide pad) shows her nose up or down, for as long as she keeps going that way.
      ? [dragTurn[0] / dt + intent.turnX * TURN_RATE + intent.strafe * 0.6,
        dragTurn[1] / dt + intent.turnY * TURN_RATE - (!docked && (state.riseSpeed ?? 0) > 0.01 ? state.riseSign : 0) * 0.6]
      : [0, 0];
    dragTurn = [0, 0];

    const limit = speedLimit(Math.min(
      nearestSurface(state.position, bodies).distance,
      ...slowPoints.map((p) => Math.hypot(...p.map((n, i) => n - state.position[i]))),
    )) * boostLift(state);
    sound.engine(engineSound({
      speed: paused ? 0 : shownSpeed(),
      maxSpeed: limit,
      thrusting: !paused && input.driving(),
      docked: Boolean(docked),
    }), elapsed || 1 / 60);
    sound.music(moodFor({ restingOn: state.restingOn, surfaceKm: nearestSurface(state.position, bodies).distance }));

    // Craft that circle a planet or a moon are drawn and named only from near it.
    const awayCraft = hiddenCraft(state.position, bodies, selectedId, craft);
    // The slab and the ship between Jupiter and Io (core/curios.js), and those of them too far to show.
    const curios = curiosAt(bodies, state.position);
    const awayCurios = hiddenCurios(state.position, bodies, selectedId, progress.curios ?? []);
    // The way she is really going when that is not where she faces: toward the craft
    // while gliding in to dock, or along a drift she is being carried on. In her own
    // frame (x right, y up, z ahead), for the sprite character's choice of drawing.
    let heading = null;
    const gliding = visit && !hasArrived(visit);
    const carried = docked && !isDocked(docked)
      ? here(docked.id).position.map((n, i) => n - state.position[i])
      : gliding ? standBeside(visit.id).position.map((n, i) => n - state.position[i])
      : (!docked && state.speed < 0.01 && (state.sideSpeed ?? 0) < 0.01 && (state.riseSpeed ?? 0) < 0.01 ? velocity(state) : null);
    if (carried && Math.hypot(...carried) > 1) {
      const local = rotateVector(conjugate(state.orientation), carried);
      const length = Math.hypot(...local);
      heading = local.map((n) => n / length);
    }
    // The scene's own button shows while its close view is up.
    $('replayAgain').hidden = !(photo.orbit() && replayFor(photo.orbit().id));
    // A day being played again: over when its time is up or the close view is left.
    let replayNow = null;
    if (replay) {
      const into = (performance.now() - replay.startedAt) / 1000;
      replayNow = photo.orbit()?.id === replay.id ? replayFrame(replay.id, into) : null;
      if (!replayNow || replayNow.done) {
        // Left before its end: its long sounds (a rocket's roar) stop with it.
        if (!replayNow) sound.hushScene();
        // Watched to its end: said so, since the view of a place stays up after it.
        else toast.show(t('그날의 장면이 끝났습니다.'));
        replay = null;
        replayNow = null;
      } else {
        for (const name of replaySounds(replay.id, replay.heard ?? -1, into)) {
          sound.cue(name);
          if (name === 'shutter' || name === 'snap') snapAt = performance.now();
        }
        replay.heard = into;
        if (replayNow.down && !replay.down) {
          replay.down = true;
          if (!replayNow.gone) sound.cue('landed');
        }
      }
    }
    // How much of the scene has gone by: the line under the sheet's title.
    $('replayBar').hidden = !replay;
    if (replay) {
      const part = Math.min(1, (performance.now() - replay.startedAt) / 1000 / replayFor(replay.id).seconds);
      $('replayBar').firstElementChild.style.transform = `scaleX(${part})`;
      $('replayBar').setAttribute('aria-valuenow', String(Math.round(part * 100)));
    }
    if (scenePlace) {
      // It turns with its body. When its scene is over the close view closes too (there
      // is nothing left there to look at), and it is forgotten once the view has left it.
      const ground = here(scenePlace.parent);
      scenePlace.position = ground.position.map((n, i) => n + scenePlace.up[i] * ground.radiusKm);
      if (!replay && photo.orbit()?.id === scenePlace.id) $('exitPhoto').click();
      if (photo.orbit()?.id !== scenePlace.id) scenePlace = null;
    }
    // While a day is played again nothing else is told: the notice and her bubble are
    // hidden (style.css), and the sights wait, so none is spent unseen.
    // An eclipse being watched: the Moon is put where this moment of it needs it. Over
    // when its time is up or the close view is left; the Moon then goes back to its orbit.
    if (show) {
      showNow = photo.orbit()?.id === show.id ? showFrame(eclipse, (performance.now() - show.startedAt) / 1000) : null;
      if (!showNow || showNow.done) {
        const watched = Boolean(showNow?.done);
        if (photo.orbit()?.id === show.id) $('exitPhoto').click();
        show = null;
        showNow = null;
        bodies = allAt(simTime);
        if (watched) {
          const first = !eclipsesSeen.seen.includes(eclipse.id);
          if (first) {
            eclipsesSeen = { seen: [...eclipsesSeen.seen, eclipse.id] };
            saveEclipses(eclipsesSeen);
          }
          toast.show(t`${eclipseDayText(eclipse)}의 ${eclipseTitle(eclipse)}${first ? t('을 보았습니다') : t('을 다시 보았습니다')}. 이번 주 동안 몇 번이든 볼 수 있습니다.`);
          say.show(eclipse.kind === 'lunar' ? t('달이 빨개졌어. 할머니한테 말해야지.') : eclipse.type === 'total' ? t('태양이 사라졌어. 저 하얀 게 코로나구나.') : t('불반지다! 가운데가 까매.'));
        }
      } else stageMoon(showNow);
    }
    document.body.classList.toggle('replaying', Boolean(replay || show));
    if (replay || show) glowTellWait = Math.max(glowTellWait, 1);
    showInspectInfo();
    // The feel of speed: the view widens near the limit of the spot, and the stars draw
    // out from 2c. Photo mode and the close view keep their own view; docked or gliding
    // to a place she is carried, not flying.
    const flying = !docked && !visit;
    if (photo.active()) feelFov = BASE_FOV_DEG;
    else {
      feelFov = easeFovDeg(feelFov, feel && flying ? feelFovDeg(totalSpeed(state) / limit, canvas.height > canvas.width) : BASE_FOV_DEG, dt);
      world.setFov((feelFov * Math.PI) / 180);
    }
    const going = velocity(state);
    const goingKmS = Math.hypot(...going);
    const trail = feel && flying && !paused && goingKmS > 0
      ? { heading: going.map((n) => n / goingKmS), amount: streakAmount(goingKmS / C) }
      : null;
    const fadeNow = performance.now();
    const fadeStep = Math.min(1, (fadeNow - gazeFadeAt) / GAZE_FADE_MS);
    gazeFadeAt = fadeNow;
    gazeFade = gazeBare ? Math.max(0, gazeFade - fadeStep) : Math.min(1, gazeFade + fadeStep);
    // (Leaving or coming back as dust or a bubble: the picture of her stands in.)
    if (heroHeld) gazeFade = 0;
    const view = world.update({
      clockS: simTime,
      trail,
      replay: replayNow && replayForWorld(replayNow),
      bodies,
      craft: [...craft, ...curios],
      // (While the slab's scene plays, its ship is in the scene's own stage.)
      hiddenCraft: [...awayCraft, ...awayCurios, ...(replay?.id === 'monolith' ? ['unknown'] : [])],
      sites: scenePlace || eventPlace ? [...sites, ...(scenePlace ? [scenePlace] : []), ...(eventPlace ? [eventPlace] : [])] : sites,
      // A lunar eclipse being watched: Earth's shadow comes over the Moon from one side.
      eclipsed: show && showNow && eclipse.kind === 'lunar'
        ? { id: 'moon', direction: right(photo.orbit()?.orientation ?? state.orientation), amount: showNow.shade }
        : null,
      jolt: docked ? { id: docked.id, ...latchJolt(docked) } : null,
      position: state.position,
      orientation: state.orientation,
      dt,
      speed: shownSpeed(),
      photoOrientation: photo.orientation() ?? (rear ? REAR_VIEW : null),
      seen: orbitEye(),
      lamp: orbitLamp(),
      heroVisible: photo.heroVisible() && gazeFade > 0.01,
      heroAlpha: gazeFade * gazeFade * (3 - 2 * gazeFade),
      turn,
      // For the sprite character: which way she is thrusting. Docked, she rides ahead.
      move: {
        drive: docked ? 1 : (state.speed > 0.01 ? state.motionSign : 0),
        strafe: docked ? 0 : ((state.sideSpeed ?? 0) > 0.01 ? state.sideSign : 0),
        held: Boolean(docked) && isDocked(docked),
        docking: Boolean(docked) && !isDocked(docked),
        landing: Boolean(gliding),
        heading,
        resting: Boolean(state.restingOn),
        boost: Boolean(state.boost),
        warp: warp.phase(),
        photo: photo.active() && photo.heroVisible(),
        // Where the photo keys' bar begins, from the foot of the view: she stands on it.
        photoFloor: photo.active() ? photoFloor() : 0,
        cheer: performance.now() < cheerUntil,
        // Pointing at a sight just told of, and speaking while her bubble is up.
        see: performance.now() < seeUntil ? seeKind : null,
        snap: performance.now() - snapAt < SNAP_S * 1000 ? (performance.now() - snapAt) / 1000 : null,
        talk: say.showing() && performance.now() >= restLineUntil,
        // The companion earned last (core/pal.js); drawn beside the sprite character only.
        pal: palFor({
          ...tally(), allTours: allToursDone(progress),
          allStunts: STUNTS.every((s) => stuntRecords[s.id] !== undefined),
          allPhotos: progress.photos.length >= MISSIONS.length,
        }),
        read: performance.now() < readUntil,
        // Getting up as soon as she moves off.
        sit: performance.now() < sitUntil && Boolean(visit) && hasArrived(visit),
        // The sitting drawing looks to her right: turned over when the probe is on her left.
        mirror: Boolean(visit) && rotateVector(conjugate(state.orientation), here(visit.id).position.map((n, i) => n - state.position[i]))[0] < 0,
        // Close over the Sun's surface it is too bright to look; out to half an AU in
        // full sunlight it is hot; in a planet's shadow, or out past Uranus, it is cold.
        bright: surfaceDistance(state.position, here('sun')) < BRIGHT_KM,
        hot: sunShown > 0.5 && surfaceDistance(state.position, here('sun')) < HOT_AU * AU_KM / 100,
        // (Not at another star: its seven planets are all close in to it.)
        cold: !away && (sunShown < 0.05 || surfaceDistance(state.position, here('sun')) > 19 * AU_KM / 100),
      },
    });
    sunShown = view.sunVisibility;
    hud.maskHero(view.heroCard);
    say.place(view.heroCard);
    ringHit = view.ringCrossed && !ringSkip ? { body: view.ringCrossed, t: view.ringAt } : null;
    if (ringHit) toast.show(t`${bodyById(view.ringCrossed).name} 고리를 지났습니다. 얼음 알갱이가 흩날립니다.`, null, SIGHT_S);
    glowTellWait = Math.max(0, glowTellWait - elapsed);
    if (view.meteorLit && !meteorSeen && glowTellWait === 0) {
      meteorSeen = true;
      markTold('meteor');
      glowTellWait = SIGHT_GAP_S;
      say.show(SIGHTS.meteor);
      seeKind = seeFor('meteor');
      seeUntil = performance.now() + SEE_S * 1000;
      toast.show(eventMessage({ type: 'meteor' }), null, SIGHT_S);
    }
    // A meteor shower: told the first time one of its meteors lights where she can see it.
    if (view.meteorLit && view.showerOn && !glowsTold.has('shower') && glowTellWait === 0) {
      markTold('shower');
      glowTellWait = SIGHT_GAP_S;
      say.show(SIGHTS.shower);
      seeKind = seeFor('meteor');
      seeUntil = performance.now() + SEE_S * 1000;
      toast.show(eventMessage({ type: 'shower' }), null, SIGHT_S);
    }
    // Say why she shivers or shields her eyes: once each time she comes into the cold
    // or the glare, at the first such drawing.
    const sunKm = surfaceDistance(state.position, here('sun'));
    let feeling = null;
    if (view.heroSheet === 'hurt-bright') feeling = { type: 'tooBright' };
    else if (view.heroSheet === 'hot' || view.heroSheet === 'hot-wipe') feeling = { type: 'hot', au: sunKm * 100 / AU_KM };
    else if (view.heroSheet === 'cold') feeling = sunKm > 19 * AU_KM / 100 ? { type: 'coldFar', au: sunKm * 100 / AU_KM } : { type: 'coldShadow' };
    if (feeling && feelingTold !== feeling.type && !replay) {
      feelingTold = feeling.type;
      toast.show(eventMessage(feeling), null, SIGHT_S);
    }
    if (!docked && shownSpeed() > 1) feelingTold = null;
    // As a rest action begins, now and then a word about it in her bubble.
    restQuiet = Math.max(0, restQuiet - dt);
    // (Where she is picks the line: docked, the heat or cold of the Sun, the world near.)
    const restNear = view.heroSheet !== restSheetLast ? nearestSurface(state.position, bodies) : null;
    const restSaid = restNear && restLine(view.heroSheet, [
      ...(docked ? ['docked'] : []),
      ...(sunKm < HOT_AU * AU_KM / 100 ? ['hot'] : sunKm > 19 * AU_KM / 100 ? ['cold'] : []),
      ...(restNear.distance <= NEAR_RADII * restNear.body.radiusKm ? [restNear.body.id] : []),
    ]);
    restSheetLast = view.heroSheet;
    if (restSaid && restQuiet === 0 && !say.showing() && !replay && !saidLines.has(restSaid)) {
      const act = REST_ACTIONS.find((a) => a.sheet === view.heroSheet);
      saidLines.add(restSaid);
      say.show(restSaid, 4);
      restLineUntil = performance.now() + ((FRAMES * act.times) / SPRITE_FPS.rest) * 1000;
      restQuiet = REST_SAY_GAP_S;
      idleQuiet = Math.max(idleQuiet, 10);
    }
    // Lights and plumes, each told once on this device: a flash that is lit now, or of
    // the standing sights in reach the first not yet told; the next only SIGHT_GAP_S on.
    const sight = glowTellWait > 0 ? null
      : (view.glow && !glowsTold.has(view.glow) ? view.glow : view.glowsNear.find((id) => !glowsTold.has(id)));
    if (sight) {
      markTold(sight);
      glowTellWait = SIGHT_GAP_S;
      // Her own word under the notice that explains it, and a gesture toward it.
      // Earth's weather she explains herself, in two lines after her word; every other
      // sight has the notice.
      const tells = SIGHT_TELLS[sight];
      if (SIGHTS[sight]) say.show(SIGHTS[sight], 5, tells ? 3 : undefined);
      seeKind = seeFor(sight);
      seeUntil = performance.now() + SEE_S * 1000;
      if (tells) for (const line of tells) say.show(line, 6, 4.5);
      else toast.show(eventMessage({ type: 'glow', id: sight }), null, SIGHT_S);
    }
    if (view.inBelt && !beltSeen && !replay) {
      beltSeen = true;
      markTold('belt');
      say.show(SIGHTS.belt);
      toast.show(eventMessage({ type: 'beltEntered' }), null, SIGHT_S);
    }
    world.render();

    if (frame++ % HUD_EVERY_N_FRAMES !== 0) return;
    const selected = here(selectedId);
    const driving = input.driving();
    let flightLabel = t('자유 비행');
    if (paused) flightLabel = t('일시 정지');
    else if (docked && !isDocked(docked)) flightLabel = t`${here(docked.id).name}에 도킹 중`;
    else if (docked) flightLabel = t`${here(docked.id).name}${withParticle(here(docked.id).name)} 함께 비행`;
    else if (visit && !hasArrived(visit)) flightLabel = t`${here(visit.id).name}에 착륙 중`;
    else if (visit) flightLabel = t`${here(visit.id).name} 곁`;
    else if (home && homeArrived(home)) flightLabel = home.kind === 'home' ? t('한국 하늘 위') : VISTA_OVER[home.bodyId];
    else if (home) flightLabel = home.kind === 'home' ? t('한국 하늘로 가는 중') : home.kind === 'aurora' ? t('오로라 자리로 가는 중') : home.kind === 'meteors' ? t('유성우 자리로 가는 중') : t('명당으로 가는 중');
    else if (state.restingOn) flightLabel = t`${bodyById(state.restingOn).name} 표면`;
    else if (shownSpeed() < 0.01) flightLabel = t('정지 비행');
    else if (!driving) flightLabel = t('관성 비행');
    else if (Math.max(state.sideSpeed, state.riseSpeed ?? 0) > state.speed) flightLabel = (state.riseSpeed ?? 0) > state.sideSpeed ? (state.riseSign > 0 ? t('위로 비행') : t('아래로 비행')) : t('옆으로 비행');
    else if (state.motionSign < 0) flightLabel = t('후진 비행');
    journal.update(progress, state.position, bodies);
    // Not while she stands on the ground or is going down to a place: the station
    // passing overhead put a docking button over a launch pad. (Its name tag still docks.)
    const offer = docked || onGround() ? null : dockable(state.position, craft);
    $('dockTarget').hidden = !docked && !offer;
    // Standing at a place that has a scene of its day.
    const thenHere = visit ? (hasArrived(visit) ? replayFor(replayAt(visit.id)) : null) : docked ? (isDocked(docked) ? replayFor(docked.id) : null) : curioScene() ? replayFor(curioScene()) : (sceneBody() ? replayFor(replayOn(sceneBody())) : null);
    // The week of a real eclipse: near its place the same button plays it, and from
    // elsewhere another jumps there.
    if (landAtEclipse && !warp.busy()) {
      landAtEclipse = false;
      // (A lunar eclipse is watched from the middle of the night side, which does not
      // turn with the ground: hovering there is enough.)
      if (eclipse.kind === 'solar' && !visit && !docked && canWatch(eclipse, eventPlace, here('sun'), state.position) !== 'far') goDownTo(eventPlace);
    }
    const watch = eclipse && (!visit || visit.id === eventPlace.id) && !photo.active() ? canWatch(eclipse, eventPlace, here('sun'), state.position) : null;
    const watchable = watch === 'yes' || watch === 'night';
    $('replayButton').hidden = !thenHere && !watchable;
    if (watchable) $('replayButton').textContent = watch === 'yes' ? t`${eclipseTitle(eclipse)} 보기` : t('태양이 뜨면 일식을 볼 수 있습니다');
    else if (thenHere) $('replayButton').textContent = t`그날로 · ${thenHere.day}`;
    $('eclipseJump').hidden = watch !== 'far' || away;
    if (eclipse) $('eclipseJump').textContent = t`${eclipseTitle(eclipse)} 자리로`;
    // Latched to Kepler: the jump to the star it watched. There: the way home.
    $('exoJump').hidden = !away && !(docked?.id === 'kepler' && isDocked(docked));
    $('exoJump').textContent = away ? t('태양계로 돌아가기') : t('케플러가 본 별로');
    if (docked) $('dockTarget').textContent = t('도킹 풀기');
    else if (offer) $('dockTarget').textContent = t`${offer.name}에 도킹`;
    // The name plate names where she is while she is with something: the craft she flies
    // with, the place she stands at (or is on her way to either). What she chooses
    // meanwhile, to look at it, shows by its own tag's gold line and the plate keeps its
    // name (the user, 2026-10-12, with Hubble and "지구" on the plate: "허블에 도킹한
    // 상태잖아. 그런데 왜 별 이름이?"). Otherwise it names what is chosen.
    // Gone from it (let go of the craft, flown off from the place), a world is chosen
    // again: the nearest, unless a world is chosen already. Not on a jump, which goes to
    // what was chosen. (The user, 2026-10-12, away from a place with its name still on
    // the plate: "또 그러는데".)
    const withNow = docked?.id ?? visit?.id ?? null;
    if (wasWith && !withNow && !warp.busy() && !bodyById(selectedId, bodies)) selectedId = nearestLocalBody(state.position, bodies).body.id;
    wasWith = withNow;
    const plateId = docked ? docked.id : visit ? visit.id : selectedId;
    const plated = `${plateId} ${selectedId}`;
    if ((hud.plateId() !== plateId || platedFor !== plated) && named(plateId) && named(selectedId)) {
      hud.showSelection(named(plateId), named(selectedId));
      platedFor = plated;
    }
    // While the plate names the very thing they act on, the two are small keys on it
    // (ui/hud.js plateKeys) and the wide buttons under it are put away.
    const undockKey = Boolean(docked);
    const thenId = visit ? visit.id : docked ? docked.id : curioScene() ? selectedId : sceneBody();
    const thenKey = thenHere && !watchable && thenId === plateId ? t`그날로 · ${thenHere.day}` : null;
    if (undockKey) $('dockTarget').hidden = true;
    if (thenKey) $('replayButton').hidden = true;
    // Someone new to hear on the radio where she is docked or stays.
    // (Only once the docking or the glide down is done: pressed halfway it paused her there.)
    const radioHere = (!docked || isDocked(docked)) && (!visit || hasArrived(visit)) ? speakerAt({ docked, visit }) : null;
    const radioKeyNow = Boolean(radioHere && nextVisit(progress.radio, radioHere));
    hud.plateKeys({ undock: undockKey, then: thenKey, radio: radioKeyNow });
    // A newcomer is told once a visit that someone is on the air (a small key on the name
    // plate was all that showed it).
    if (radioKeyNow && !radioHinted && heardNobody(progress.radio)) {
      radioHinted = true;
      toast.show(t('치익… 무전기에서 누군가의 목소리가 들린다.\n이름표 끝의 무전 단추를 눌러 보자.'));
    }
    hud.update({
      view,
      local: nearestLocalBody(state.position, bodies),
      nearestIds: nearestBodies(state.position, bodies),
      moonIds: nearbyMoons(state.position, bodies),
      selected,
      speed: shownSpeed(),
      // Only forward/back motion can be 'backward'; a pure slide is not.
      motionSign: state.speed > 0.01 ? state.motionSign : 1,
      limitLabel: limitText(limit / C),
      flightLabel,
      throttle: input.throttle(),
      C,
      goalId: goalNow()?.targetId ?? null,
      // A place on the far side of its body, or seen from far away, gets no label.
      knownIds: new Set([...progress.discovered, ...(progress.craft ?? []), ...(progress.curios ?? []), ...[...glowsTold].filter((id) => id.startsWith('curio:')).map((id) => id.slice(6)), ...progress.stories, ...exo.seen, ...(exo.been ? [EXO_STAR.id] : []), ...(eventPlace ? [eventPlace.id] : [])]),
      // A name in the sky that a planet or a moon stands before is not written.
      skyHidden: (direction) => skyBehind(direction, state.position, bodies),
      hiddenIds: [
        // Flying with a craft: its own name (the plate says it) and the Sun's are not
        // written (the user, 2026-10-12: "도킹 중에는 태양도 없애자", "태양 표시만").
        ...(docked && isDocked(docked) ? [docked.id, 'sun'].filter((id) => id !== goalNow()?.targetId) : []),
        // The other star is named only from there, and home is one name from there: the Sun.
        ...(away ? homeIds : EXO_IDS),
        ...sites.filter((s) => siteHidden(s, here(s.parent), state.position) || (s.id !== selectedId && siteFar(here(s.parent), state.position))).map((s) => s.id),
        ...awayCraft,
        ...awayCurios,
        // The ship by the slab is part of it: the one name is the slab's (the user,
        // 2026-10-16: "spaceship unknown은 그냥 모노리스와 하나로 보여지게 하면 안 됨? 대표명
        // 모노리스").
        'unknown',
        // Whatever is behind a planet or a moon cannot be seen and gets no label (the
        // Sun says "가려짐" itself; the chosen target and the guide's goal stay).
        ...[...bodies, ...craft, ...curios]
          .filter((t) => t.kind !== 'star' && t.id !== selectedId && t.id !== goalNow()?.targetId && behindBody(t, state.position, bodies))
          .map((t) => t.id),
        // Far off and beside the Sun: lost in its light (core/markers.js lostInGlare). Home
        // keeps its name from anywhere; so do the chosen target and the guide's goal.
        ...bodies
          .filter((b) => b.kind !== 'star' && b.id !== 'earth' && b.id !== selectedId && b.id !== goalNow()?.targetId && lostInGlare(b, state.position, bodyById('sun', bodies)))
          .map((b) => b.id),
      ],
    });
    // The first guide's last step asks for the Moon and Earth in one picture, and in
    // photo mode no name shows: Earth's alone stays, to say which way to turn (a
    // newcomer, landed looking at the ground, could not find it).
    hud.photoGoal(view, photo.active() && guide.step === 'photo' ? here('earth') : null);
    minimap.draw({ bodies, position: state.position, heading: forward(state.orientation), selectedId, away });
    // The nearest few round her: worlds of this star's family, craft, curios; not the craft
    // she flies with (it is beside her) nor the Sun (always far, and the minimap has it).
    const riding = docked && isDocked(docked) ? docked.id : null;
    scanner.draw({
      position: state.position,
      orientation: state.orientation,
      selectedId,
      things: [
        ...bodies.filter((b) => b.kind !== 'star' && Boolean(b.exo) === away).map((b) => ({ ...b, kind: 'body' })),
        ...(away ? [] : craft.filter((c) => c.id !== riding).map((c) => ({ ...c, kind: 'craft' }))),
        ...(away ? [] : curiosAt(bodies, state.position).map((c) => ({ ...c, kind: 'curio' }))),
      ].map((thing) => ({ ...thing, name: named(thing.id)?.name ?? thing.id })),
    });
    if ($('bigMap').open) bigMap.draw({ bodies, position: state.position, heading: forward(state.orientation), selectedId: mapPick ?? selectedId, away });
    showLockKey();
  });

  function photoFloor() {
    const bar = $('photoTools').getBoundingClientRect();
    return bar.height ? Math.max(0, Math.min(0.5, (window.innerHeight - bar.top + 6) / window.innerHeight)) : 0;
  }

  // As an app, the phone's back key puts away what is open before it leaves the game.
  createBackKey({ isView: () => photo.active(), leaveView: () => $('exitPhoto').click(), watch: [$('photoTools')] });
  // And a ✕ that does the same, as every sheet has: in the reading's sheet when it is up.
  addViewBackKey($('photoTools'), $('exitPhoto'), $('inspectInfo'));

  // "자리 공유", where the flight practice's key stood (the user, 2026-10-19: "게임 상에서 내
  // 위치를 다른 플레이어에게 공유할 수 있는 기능 만들자", "\"자리 공유\" 단추는 지금 비행연습
  // 위치에"): a link that opens the game where she is, looking the same way, under the
  // same sky. A phone's own share sheet sends it (KakaoTalk, messages, SNS); where there is
  // none, it is copied to be pasted. The photo shared from photo mode carries it too.
  function placeShare() {
    if (inExo(state.position)) return null;
    const body = nearestSurface(state.position, bodies.filter((b) => !b.exo)).body;
    // (Always the published game: a link from the dev server went out as localhost.)
    const line = encodePlace({
      spot: toSpot(state, body, bodyById('sun', bodies)),
      sky: { layout, openedAt: anchorMs, simTime },
    });
    const url = `${SHARE_BASE}?p=${line}`;
    return { url, text: t`${named(body.id)?.name ?? body.name} 곁에서 보내는 내 자리야. 열면 같은 하늘, 같은 자리에서 시작해.` };
  }
  // The key opens a small sheet: KakaoTalk (a picture card with a key, through Kakao's own
  // SDK, fetched only now) or the phone's share sheet for every other app.
  let kakaoReady = null;
  function loadKakao() {
    if (!kakaoReady) {
      kakaoReady = new Promise((resolve, reject) => {
        if (window.Kakao) return resolve(window.Kakao);
        const script = document.createElement('script');
        script.src = KAKAO_SDK.src;
        script.integrity = KAKAO_SDK.integrity;
        script.crossOrigin = 'anonymous';
        script.onload = () => (window.Kakao ? resolve(window.Kakao) : reject(new Error('Kakao SDK')));
        script.onerror = () => reject(new Error('Kakao SDK'));
        document.head.append(script);
        return undefined;
      }).then((kakao) => {
        if (!kakao.isInitialized()) kakao.init(KAKAO_JS_KEY);
        return kakao;
      });
      // (Tried again next time: the phone may have been offline.)
      kakaoReady.catch(() => { kakaoReady = null; });
    }
    return kakaoReady;
  }
  let shareNow = null;
  // The view as it is when the key is pressed, Sora on it, for the share: a JPEG at most
  // 1,080 px wide (a phone's picture is some 2,000 px tall otherwise), or null.
  function viewPhoto() {
    return new Promise((resolve) => {
      try {
        world.render();
        const whole = world.picture();
        const k = Math.min(1, 1080 / whole.width);
        const small = document.createElement('canvas');
        small.width = Math.round(whole.width * k);
        small.height = Math.round(whole.height * k);
        small.getContext('2d').drawImage(whole, 0, 0, small.width, small.height);
        small.toBlob((blob) => resolve(blob ? new File([blob], 'space-oddity.jpg', { type: 'image/jpeg' }) : null), 'image/jpeg', 0.88);
      } catch {
        resolve(null);
      }
    });
  }
  // The sheet for what is to be sent: info { url, text, button }; with `photo`, the view as
  // it is goes with it when ticked.
  function openShare(info, photo) {
    shareNow = info;
    $('sharePic').hidden = true;
    $('sharePhotoRow').hidden = true;
    if (photo) {
      viewPhoto().then((file) => {
        if (!file || shareNow !== info) return;
        info.photo = file;
        info.picture = URL.createObjectURL(file);
        $('sharePic').src = info.picture;
        $('sharePic').hidden = false;
        $('sharePhotoRow').hidden = false;
      });
    }
    $('shareTitle').textContent = info.title ?? t('내 자리 공유');
    $('shareWhere').textContent = info.text;
    $('shareKakao').disabled = true;
    $('shareKakao').hidden = false;
    // The game waits while the sheet is open, as it does under the other sheets (the
    // user, 2026-10-19: "다 해"). (The photo of the view above was taken before.)
    const prior = paused;
    setPaused(true);
    $('shareSheet').addEventListener('close', () => setPaused(prior), { once: true });
    $('shareSheet').showModal();
    loadKakao().then(() => { $('shareKakao').disabled = false; }, () => { $('shareKakao').hidden = true; });
  }
  $('shareButton').addEventListener('click', () => {
    const info = placeShare();
    if (!info) return toast.show(t('다른 별 둘레에서는 자리를 나눌 수 없습니다.'));
    openShare(info, true);
    return undefined;
  });
  // A tour course, from its row in the journal: a link that flies it.
  function courseShare(id) {
    const chosen = courseById(id);
    if (!chosen) return;
    openShare({
      url: courseLink(id),
      title: t('추천코스 공유'),
      // The card shows the course's snapshot (journal row), from the published game.
      image: `${SHARE_BASE}assets/courses/${id}.jpg`,
      text: t`추천코스 "${chosen.name}" 링크예요. 열면 바로 이 코스를 날아요.`,
      button: t('이 코스 날아 보기'),
    }, false);
  }
  const withPhoto = () => Boolean(shareNow?.photo) && $('sharePhoto').checked;
  $('shareSheet').addEventListener('close', () => {
    if (shareNow?.picture) URL.revokeObjectURL(shareNow.picture);
  });
  $('shareKakao').addEventListener('click', async () => {
    const { text, url, photo } = shareNow;
    const link = { mobileWebUrl: url, webUrl: url };
    // With the photo, the card shows it: put up on Kakao's server first (a card takes a
    // picture by its address), else the game's own picture.
    let image = { imageUrl: shareNow.image ?? `${SHARE_BASE}og.jpg` };
    if (withPhoto()) {
      $('shareKakao').disabled = true;
      try {
        const up = await window.Kakao.Share.uploadImage({ file: [photo] });
        const { url: imageUrl, width, height } = up.infos.original;
        image = { imageUrl, imageWidth: width, imageHeight: height };
      } catch {
        // The game's own picture, then.
      }
      $('shareKakao').disabled = false;
    }
    try {
      window.Kakao.Share.sendDefault({
        objectType: 'feed',
        content: { title: `Space Oddity — ${t('할머니의 수첩')}`, description: text, ...image, link },
        buttons: [{ title: shareNow.button ?? t('같은 자리에서 보기'), link }],
      });
      $('shareSheet').close();
    } catch {
      toast.show(t('카카오톡을 열지 못했습니다.\n다른 앱으로 보내 주세요.'));
    }
  });
  // Into the clipboard: the clipboard API, and where it is refused (a frame, a webview) the
  // old way, a hidden text box selected and copied. True when either took.
  async function copyText(words) {
    try {
      await navigator.clipboard.writeText(words);
      return true;
    } catch {
      const box = document.createElement('textarea');
      box.value = words;
      box.setAttribute('readonly', '');
      box.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      // (Inside the open sheet, which holds the focus as a modal.)
      ($('shareSheet').open ? $('shareSheet') : document.body).append(box);
      box.select();
      let done = false;
      try {
        done = document.execCommand('copy');
      } catch {
        done = false;
      }
      box.remove();
      return done;
    }
  }
  // The link alone, to paste anywhere.
  $('shareCopy').addEventListener('click', async () => {
    const { url } = shareNow;
    const copied = await copyText(url);
    $('shareSheet').close();
    toast.show(copied ? t('링크를 복사했습니다.') : url);
  });
  $('shareClose').addEventListener('click', () => $('shareSheet').close());
  $('shareOther').addEventListener('click', async () => {
    const info = shareNow;
    const files = withPhoto() ? [info.photo] : null;
    $('shareSheet').close();
    if (navigator.share) {
      // With the photo, for Instagram and the rest: the link goes in the words, as an app
      // given a picture often drops a separate address.
      const data = files && navigator.canShare?.({ files })
        ? { title: 'Space Oddity', text: `${info.text}\n${info.url}`, files }
        : { title: 'Space Oddity', text: info.text, url: info.url };
      try {
        await navigator.share(data);
        return undefined;
      } catch (e) {
        if (e.name === 'AbortError') return undefined;
      }
    }
    // No share sheet (a computer): the photo is saved and the words and link copied, to be
    // put on a post by hand.
    if (files) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(info.photo);
      a.download = info.photo.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      await copyText(`${info.text}\n${info.url}`);
      toast.show(t('사진을 저장하고 링크를 복사했습니다.\nSNS에 올릴 때 함께 붙여 넣으세요.'));
      return undefined;
    }
    if (await copyText(`${info.text}\n${info.url}`)) toast.show(t('자리 링크를 복사했습니다.\n카톡이나 SNS에 붙여 넣으세요.'));
    else toast.show(info.url);
    return undefined;
  });
  // Opened from such a link: said once, and the address put back to the game's own, so
  // that a reload starts as any other day.
  if (shared && !resume) {
    toast.show(t('친구가 보낸 자리입니다.\n그때의 하늘 그대로, 같은 곳에서 같은 쪽을 봅니다.'));
    try {
      history.replaceState(null, '', location.pathname);
    } catch {
      // The address stays; nothing else changes.
    }
  }

  // Opened from a course's link: said once, the address put back, and the course flown as
  // soon as nothing is open over the game (grandmother's first card, a jump under way).
  if (sharedCourse && !shared) {
    try {
      history.replaceState(null, '', location.pathname);
    } catch {
      // The address stays; nothing else changes.
    }
    const sent = courseById(sharedCourse);
    const waitFree = setInterval(() => {
      if (warp.busy() || document.querySelector('dialog[open]')) return;
      clearInterval(waitFree);
      toast.show(t`친구가 보낸 추천코스를 날아갑니다: "${sent.name}"`);
      flyCourse(sharedCourse);
    }, 500);
  }

  // Read-only diagnostics for verification. No travel shortcuts.
  window.oddity = {
    // The flight practice as it stands, or null.
    practice: () => (practice ? { step: practice.run.step, ring: [...practice.run.ring], left: practice.run.left } : null),
    getState: () => ({
      position: [...state.position],
      orientation: [...state.orientation],
      speed: totalSpeed(state),
      motionSign: state.motionSign,
      limitC: speedLimit(nearestSurface(state.position, bodies).distance) / C,
      restingOn: state.restingOn,
      simTime,
      moonFromEarth: Math.hypot(...here('moon').position.map((n, i) => n - here('earth').position[i])),
      moonPosition: [...here('moon').position],
      paused,
      photo: photo.active(),
      throttle: input.throttle(),
      fps: world.engine.getFps(),
    }),
    // For test scripts that must look at something from a chosen place: where the
    // bodies are now, and a way to stand at `position` (km) facing the point `toward`.
    bodies: () => bodies.map((b) => ({ id: b.id, position: [...b.position], radiusKm: b.radiusKm })),
    craft: () => craft.map((c) => ({ id: c.id, position: [...c.position] })),
    curios: () => curiosAt(bodies, state.position).map((c) => ({ id: c.id, position: [...c.position] })),
    sites: () => sites.map((x) => ({ id: x.id, parent: x.parent, position: [...x.position] })),
    // Where she stands now, as a line for core/startSpots.js (a place the game may open at).
    spot: (bodyId = null) => toSpot(state, (bodyId && bodyById(bodyId, bodies)) || nearestSurface(state.position, bodies).body, bodyById('sun', bodies)),
    // (`up`: the way that is to be the top of the view, for ground that is not under north.)
    place(position, toward, up = null) {
      // (Held over Korea she would be brought straight back.)
      home = null;
      const ahead = toward.map((n, i) => n - position[i]);
      state = createState(position, up ? orientationFrom(ahead, up) : lookAtDirection(ahead));
    },
    // One of the sounds by its name (ui/sound.js cues), to be heard while it is being made.
    cue: (name) => sound.cue(name),
    // How many meshes whose names start so are built, and how many of them are drawn now
    // (models are built when first in sight: render/craft.js).
    meshes: (prefix) => {
      const all = world.engine.scenes.flatMap((s) => s.meshes).filter((m) => m.name.startsWith(prefix));
      return { built: all.length, drawn: all.filter((m) => m.isEnabled() && m.isVisible).length };
    },
  };
}

// Installable app: offline cache in production builds only (dev must always be fresh).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((e) => console.warn('offline cache unavailable', e));
}

// Android Chrome offers an install prompt we can show from the help dialog.
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  $('installButton').hidden = false;
});
$('installButton').addEventListener('click', async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  $('installButton').hidden = true;
});

init();
