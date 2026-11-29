// Lullock — the session's state: where every lantern sits, how dark the
// night has grown, and which part of the evening we are in.
// One session, one puzzle, no score and no timer: progress is only how many
// lanterns are home, and the night deepens with them.

import {
  LULLOCK_LANTERN_COUNT,
  LULLOCK_OPENING_SLOTS,
} from './lullock-config.js';

// A lantern knows its home hollow, the hollow it sits in now, and the angle
// it is drawn at, so a turn can glide instead of jumping.
export function createLantern(home, openingSlot) {
  return {
    home,
    slot: openingSlot,
    drawnAngle: slotAngle(openingSlot),
    fromAngle: slotAngle(openingSlot),
    toAngle: slotAngle(openingSlot),
    turnEndsAt: 0,
    settled: openingSlot === home,
  };
}

// Slot 0 is straight up; slots run clockwise, one every 45 degrees.
export function slotAngle(slot) {
  return -Math.PI / 2 + (slot * Math.PI * 2) / 8;
}

export function createLullockState() {
  return {
    lanterns: LULLOCK_OPENING_SLOTS.map((slot, home) => createLantern(home, slot)),
    selectedLantern: 0,
    turnsTaken: 0,
    // Phase is "playing", "breathing" or "done". Nothing else exists.
    phase: 'playing',
    breathNumber: 0,
    breathPart: 'in',
    breathPartEndsAt: 0,
    // Dimming is a number that eases toward its target; the target is set by
    // how many lanterns are home. Never a jump.
    dimTarget: 1,
    dimNow: 1,
    soundOn: true,
    startedAt: Date.now(),
  };
}

export function countSettledLanterns(state) {
  return state.lanterns.filter((lantern) => lantern.settled).length;
}

export function allLanternsHome(state) {
  return countSettledLanterns(state) === LULLOCK_LANTERN_COUNT;
}

// The night-line under the moon, in plain words, so the player always knows
// where the evening stands without any number that looks like a score.
export function nightLineFor(state) {
  const settled = countSettledLanterns(state);
  if (state.phase === 'breathing') return 'Every lantern is home. Now, breathe.';
  if (state.phase === 'done') return 'Sleep well. Lullock will keep the night.';
  if (settled === 0) return 'The night is just beginning.';
  if (settled < 4) return 'A few lanterns are home. The night deepens, softly.';
  if (settled < 8) return 'Most lanterns are home. The room grows dim and quiet.';
  return 'Every lantern is home.';
}
