// Lullock — how dim the night looks, and how quiet it sounds.
// Both follow the same number (state.dimNow): the light and the sound fade
// together, in the same small steps, so neither ever jumps.

import {
  LULLOCK_SOUND_END_GAIN,
  LULLOCK_SOUND_START_GAIN,
} from './lullock-config.js';

// How much of the sky's darkness to paint over the scene. At the bright
// opening this is nothing; at the dimmest it is a soft veil, never a blackout.
export function dimVeilAlpha(dimNow) {
  return (1 - dimNow) * 0.85;
}

// Stars do the opposite of the room: as the light fades, the sky's stars
// come out a little, so the darkening scene stays readable and lovely.
export function starVisibility(dimNow) {
  return 0.25 + (1 - dimNow) * 1.6;
}

// The sound's loudness for this much light: a straight line from a whisper
// at the opening to barely-there at the end. The sound module multiplies its
// own gain by this, so light and sound always agree.
export function quietGainFor(dimNow) {
  const span = LULLOCK_SOUND_START_GAIN - LULLOCK_SOUND_END_GAIN;
  return LULLOCK_SOUND_END_GAIN + span * dimNow;
}

// A settled lantern glows warmer than a wandering one; a wandering lantern
// glows just enough to find. Both glows dim with the night, gently.
export function lanternGlowAlpha(lantern, dimNow) {
  return lantern.settled ? 0.95 * dimNow + 0.05 : 0.55 * dimNow + 0.1;
}
