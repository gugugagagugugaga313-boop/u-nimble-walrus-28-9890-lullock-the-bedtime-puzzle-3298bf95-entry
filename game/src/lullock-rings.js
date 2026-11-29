// Lullock — turning a lantern: one gentle step around the moon, and the
// quiet check of whether it has come home.

import {
  LULLOCK_DIM_FLOOR,
  LULLOCK_DIM_PER_SETTLED_LANTERN,
  LULLOCK_SLOT_COUNT,
  LULLOCK_TURN_DURATION_MS,
} from './lullock-config.js';
import { allLanternsHome, countSettledLanterns, slotAngle } from './lullock-state.js';

// Ease a turn the way a tired hand would: slow to start, slow to land.
export function easeTurn(progress) {
  const t = Math.min(Math.max(progress, 0), 1);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// Turn one lantern one hollow, clockwise (direction 1) or back (direction -1).
// A lantern mid-turn cannot be turned again; the turn simply waits for the
// glide to finish. There is no wrong move, so a turn is never refused.
export function turnLantern(state, index, direction, now) {
  const lantern = state.lanterns[index];
  if (!lantern || now < lantern.turnEndsAt) return false;
  const fromSlot = lantern.slot;
  const toSlot = (fromSlot + direction + LULLOCK_SLOT_COUNT) % LULLOCK_SLOT_COUNT;
  lantern.fromAngle = slotAngle(fromSlot);
  // Keep the glide going the short way round: unwind the target angle so the
  // lantern never spins backwards across the whole circle.
  let target = slotAngle(toSlot);
  while (target - lantern.fromAngle > Math.PI) target -= Math.PI * 2;
  while (target - lantern.fromAngle < -Math.PI) target += Math.PI * 2;
  lantern.toAngle = target;
  lantern.slot = toSlot;
  lantern.turnEndsAt = now + LULLOCK_TURN_DURATION_MS;
  lantern.settled = toSlot === lantern.home;
  state.turnsTaken += 1;
  retargetDimming(state);
  return true;
}

// Move every turning lantern a little closer to where it is going.
export function advanceLanternTurns(state, now) {
  for (const lantern of state.lanterns) {
    if (now >= lantern.turnEndsAt) {
      lantern.drawnAngle = lantern.toAngle;
      continue;
    }
    const startedAt = lantern.turnEndsAt - LULLOCK_TURN_DURATION_MS;
    const progress = (now - startedAt) / LULLOCK_TURN_DURATION_MS;
    lantern.drawnAngle = lantern.fromAngle + (lantern.toAngle - lantern.fromAngle) * easeTurn(progress);
  }
}

// The night's target brightness: one small step darker for each lantern home,
// never below the floor. Called after every turn, so the dimming is earned
// a lantern at a time.
export function retargetDimming(state) {
  const settled = countSettledLanterns(state);
  state.dimTarget = Math.max(
    LULLOCK_DIM_FLOOR,
    1 - settled * LULLOCK_DIM_PER_SETTLED_LANTERN,
  );
}

// Ease the actual brightness toward its target. Called every frame; the
// result is a slow fade, never a flicker.
export function advanceDimming(state) {
  const gap = state.dimTarget - state.dimNow;
  if (Math.abs(gap) < 0.0005) {
    state.dimNow = state.dimTarget;
    return;
  }
  state.dimNow += gap * 0.045;
}

// True when the session has earned its ending: every lantern home, every
// glide finished, and the night at its dimmest.
export function readyForBreathing(state, now) {
  if (!allLanternsHome(state)) return false;
  return state.lanterns.every((lantern) => now >= lantern.turnEndsAt);
}
