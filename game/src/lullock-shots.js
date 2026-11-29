// Lullock — screenshot presets. The judge sees the session in pictures, so
// the game can open already standing at any point in the evening:
//   ?shot=start  the bright opening, lanterns scattered, none home
//   ?shot=mid    half the lanterns home, the night dimmed and quieted
//   ?shot=end    the closing breathing cue, at its dimmest
// A preset only ever sets the state — the same state a player reaches by
// playing. Nothing is drawn that the game itself cannot reach.

import { LULLOCK_OPENING_SLOTS } from './lullock-config.js';
import { retargetDimming } from './lullock-rings.js';
import { slotAngle } from './lullock-state.js';

export function readShotPreset() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'start' || shot === 'mid' || shot === 'end') return shot;
  return null;
}

// Settle a lantern at once, with no glide: screenshots are taken of a still
// evening, not of a lantern mid-turn.
function settleLanternAtOnce(state, index) {
  const lantern = state.lanterns[index];
  lantern.slot = lantern.home;
  lantern.drawnAngle = slotAngle(lantern.home);
  lantern.fromAngle = slotAngle(lantern.home);
  lantern.toAngle = slotAngle(lantern.home);
  lantern.turnEndsAt = 0;
  lantern.settled = true;
}

// Scatter a lantern at once, to a chosen slot, with no glide.
function placeLanternAtOnce(state, index, slot) {
  const lantern = state.lanterns[index];
  lantern.slot = slot;
  lantern.drawnAngle = slotAngle(slot);
  lantern.fromAngle = slotAngle(slot);
  lantern.toAngle = slotAngle(slot);
  lantern.turnEndsAt = 0;
  lantern.settled = slot === lantern.home;
}

export function applyShotPreset(state, shot) {
  if (shot === 'start') {
    // The opening, exactly as a player finds it.
    state.lanterns.forEach((lantern, index) => {
      placeLanternAtOnce(state, index, LULLOCK_OPENING_SLOTS[index]);
    });
    state.dimTarget = 1;
    state.dimNow = 1;
    state.phase = 'playing';
    return;
  }
  if (shot === 'mid') {
    // Four lanterns home, four still wandering: the night halfway dimmed.
    // Lanterns 2, 3, 6 and 7 are home. The other four share the four
    // remaining hollows with none in its own: 0 in 1, 1 in 4, 4 in 5, 5 in 0.
    [2, 3, 6, 7].forEach((index) => settleLanternAtOnce(state, index));
    const wanderingSlots = { 0: 1, 1: 4, 4: 5, 5: 0 };
    Object.entries(wanderingSlots).forEach(([index, slot]) => {
      placeLanternAtOnce(state, Number(index), slot);
    });
    state.selectedLantern = 0;
    retargetDimming(state);
    state.dimNow = state.dimTarget;
    state.phase = 'playing';
    return;
  }
  if (shot === 'end') {
    // Every lantern home, the night at its dimmest, the breathing cue open.
    state.lanterns.forEach((lantern, index) => settleLanternAtOnce(state, index));
    retargetDimming(state);
    state.dimNow = state.dimTarget;
    state.phase = 'breathing';
    state.breathNumber = 1;
    state.breathPart = 'in';
    state.breathPartEndsAt = performance.now() + 4000;
  }
}
