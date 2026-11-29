// Lullock — the evening itself: boot the board, run the slow loop, wire the
// buttons, and walk the player from the first turn to the last breath.

import {
  LULLOCK_BREATHS_TO_TAKE,
  LULLOCK_BREATH_IN_MS,
  LULLOCK_BREATH_OUT_MS,
  LULLOCK_CANVAS_HEIGHT,
  LULLOCK_CANVAS_WIDTH,
  LULLOCK_OPENING_SLOTS,
} from './lullock-config.js';
import { drawLullockScene } from './lullock-draw.js';
import { attachLullockInput } from './lullock-input.js';
import { advanceDimming, advanceLanternTurns, readyForBreathing, retargetDimming, turnLantern } from './lullock-rings.js';
import { applyShotPreset, readShotPreset } from './lullock-shots.js';
import {
  chimeForSettledLantern,
  createLullockSound,
  setLullockSoundLevel,
  startLullockSound,
  toggleLullockSound,
} from './lullock-sound.js';
import { countSettledLanterns, createLullockState, nightLineFor, slotAngle } from './lullock-state.js';

const canvas = document.getElementById('lullock-canvas');
const ctx = canvas.getContext('2d');
const nightLine = document.getElementById('lullock-night-line');
const hint = document.getElementById('lullock-hint');
const progress = document.getElementById('lullock-progress');
const breathPanel = document.getElementById('lullock-breath');
const breathCircle = document.getElementById('lullock-breath-circle');
const breathWords = document.getElementById('lullock-breath-words');
const breathCount = document.getElementById('lullock-breath-count');
const turnButton = document.getElementById('lullock-turn-lantern');
const turnBackButton = document.getElementById('lullock-turn-back');
const restButton = document.getElementById('lullock-rest-now');
const soundButton = document.getElementById('lullock-sound');

const state = createLullockState();
const sound = createLullockSound();
let lastNightLine = '';
let lastProgress = '';
let lastSoundLevel = -1;
let breathingTimer = null;

// A screenshot preset, if the page was opened with one, stands the evening
// at that point before the first frame is ever painted.
const shot = readShotPreset();
if (shot) applyShotPreset(state, shot);
if (state.phase === 'breathing') openBreathPanel();

function beginBreathing() {
  if (state.phase !== 'playing') return;
  state.phase = 'breathing';
  state.breathNumber = 1;
  state.breathPart = 'in';
  state.breathPartEndsAt = performance.now() + LULLOCK_BREATH_IN_MS;
  openBreathPanel();
}

function openBreathPanel() {
  breathPanel.hidden = false;
  hint.textContent = 'No more turning tonight. Just breathe with the circle.';
  restButton.textContent = 'Begin again, softly';
}

function closeBreathPanel() {
  breathPanel.hidden = true;
  hint.textContent = 'Click a lantern to turn it, gently, one hollow at a time. Each lantern belongs in its own hollow. There is no hurry, and no wrong move.';
  restButton.textContent = 'Rest now';
}

// Start the evening over, the same way it began: same opening, same light.
function beginAgain() {
  if (breathingTimer !== null) {
    clearTimeout(breathingTimer);
    breathingTimer = null;
  }
  state.lanterns.forEach((lantern, index) => {
    lantern.slot = LULLOCK_OPENING_SLOTS[index];
    lantern.drawnAngle = slotAngle(LULLOCK_OPENING_SLOTS[index]);
    lantern.fromAngle = slotAngle(LULLOCK_OPENING_SLOTS[index]);
    lantern.toAngle = slotAngle(LULLOCK_OPENING_SLOTS[index]);
    lantern.turnEndsAt = 0;
    lantern.settled = LULLOCK_OPENING_SLOTS[index] === lantern.home;
  });
  state.selectedLantern = 0;
  state.turnsTaken = 0;
  state.phase = 'playing';
  state.breathNumber = 0;
  retargetDimming(state);
  closeBreathPanel();
}

function advanceBreathing(now) {
  if (state.phase !== 'breathing') return;
  if (now < state.breathPartEndsAt) return;
  if (state.breathPart === 'in') {
    state.breathPart = 'out';
    state.breathPartEndsAt = now + LULLOCK_BREATH_OUT_MS;
    return;
  }
  if (state.breathNumber < LULLOCK_BREATHS_TO_TAKE) {
    state.breathNumber += 1;
    state.breathPart = 'in';
    state.breathPartEndsAt = now + LULLOCK_BREATH_IN_MS;
    return;
  }
  state.phase = 'done';
}

function drawBreathing(now) {
  if (state.phase === 'done') {
    breathCircle.style.transform = 'scale(1)';
    breathWords.textContent = 'Sleep well.';
    breathCount.textContent = 'Lullock will keep the night.';
    return;
  }
  const partLength = state.breathPart === 'in' ? LULLOCK_BREATH_IN_MS : LULLOCK_BREATH_OUT_MS;
  const remaining = Math.max(0, state.breathPartEndsAt - now);
  const progressInPart = 1 - remaining / partLength;
  const eased = progressInPart < 0.5
    ? 2 * progressInPart * progressInPart
    : 1 - Math.pow(-2 * progressInPart + 2, 2) / 2;
  const scale = state.breathPart === 'in' ? 1 + 0.6 * eased : 1.6 - 0.6 * eased;
  breathCircle.style.transform = `scale(${scale.toFixed(3)})`;
  breathWords.textContent = state.breathPart === 'in' ? 'Breathe in…' : 'Breathe out…';
  breathCount.textContent = `Breath ${state.breathNumber} of ${LULLOCK_BREATHS_TO_TAKE} — slow, all the way ${state.breathPart === 'in' ? 'in' : 'out'}.`;
}

function refreshWords() {
  const line = nightLineFor(state);
  if (line !== lastNightLine) {
    nightLine.textContent = line;
    lastNightLine = line;
  }
  const dots = state.lanterns.map((lantern) => (lantern.settled ? '●' : '○')).join(' ');
  if (dots !== lastProgress) {
    progress.textContent = dots;
    progress.setAttribute('aria-label', `${countSettledLanterns(state)} of 8 lanterns home`);
    lastProgress = dots;
  }
}

function refreshSound() {
  if (Math.abs(state.dimNow - lastSoundLevel) < 0.001) return;
  lastSoundLevel = state.dimNow;
  setLullockSoundLevel(sound, state.dimNow);
}

attachLullockInput(state, canvas, {
  onFirstTouch() {
    startLullockSound(sound);
    setLullockSoundLevel(sound, state.dimNow);
  },
  onLanternTurned(index, justSettled) {
    if (justSettled) chimeForSettledLantern(sound, state.dimNow);
    if (readyForBreathing(state, performance.now())) {
      // Let the last glide land and the night finish dimming before the
      // breathing begins: a breath should never interrupt a turn.
      if (breathingTimer === null) {
        breathingTimer = setTimeout(() => {
          breathingTimer = null;
          beginBreathing();
        }, 1400);
      }
    }
  },
  onSelectionMoved() {},
  onRestRequested() {
    if (state.phase === 'playing') beginBreathing();
  },
});

// Turn the glowing lantern one hollow, and listen for the evening's end.
function turnSelectedLantern(direction) {
  const selected = state.selectedLantern;
  const settledBefore = state.lanterns[selected].settled;
  if (!turnLantern(state, selected, direction, performance.now())) return;
  if (state.lanterns[selected].settled && !settledBefore) {
    chimeForSettledLantern(sound, state.dimNow);
  }
  if (readyForBreathing(state, performance.now()) && breathingTimer === null) {
    breathingTimer = setTimeout(() => {
      breathingTimer = null;
      beginBreathing();
    }, 1400);
  }
}

turnButton.addEventListener('click', () => {
  if (state.phase !== 'playing') return;
  startLullockSound(sound);
  turnSelectedLantern(1);
});

turnBackButton.addEventListener('click', () => {
  if (state.phase !== 'playing') return;
  startLullockSound(sound);
  turnSelectedLantern(-1);
});

restButton.addEventListener('click', () => {
  if (state.phase === 'playing') beginBreathing();
  else beginAgain();
});

soundButton.addEventListener('click', () => {
  startLullockSound(sound);
  const muted = toggleLullockSound(sound);
  soundButton.textContent = muted ? 'Sound: off' : 'Sound: on';
  soundButton.setAttribute('aria-pressed', String(!muted));
  setLullockSoundLevel(sound, state.dimNow);
  lastSoundLevel = state.dimNow;
});

// The loop: move the lanterns, ease the light, breathe if it is time, paint.
function lullockFrame(now) {
  advanceLanternTurns(state, now);
  advanceDimming(state);
  advanceBreathing(now);
  if (state.phase === 'breathing' || state.phase === 'done') drawBreathing(now);
  drawLullockScene(ctx, state, now);
  refreshWords();
  refreshSound();
  requestAnimationFrame(lullockFrame);
}

canvas.width = LULLOCK_CANVAS_WIDTH;
canvas.height = LULLOCK_CANVAS_HEIGHT;
retargetDimming(state);
drawLullockScene(ctx, state, performance.now());
refreshWords();
requestAnimationFrame(lullockFrame);
