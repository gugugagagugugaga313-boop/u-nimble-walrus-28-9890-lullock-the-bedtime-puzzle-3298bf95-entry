// Lullock — sound, made, not played back. No audio files, no network:
// two soft oscillators breathe under the game, and a settled lantern rings
// a single quiet chime. The volume follows the dimming, so the night gets
// quieter exactly as it gets darker.

import { quietGainFor } from './lullock-dim.js';

// The pad starts only after the player's first touch: browsers will not let
// a page hum before it has been greeted.
export function createLullockSound() {
  return {
    context: null,
    masterGain: null,
    padGain: null,
    started: false,
    muted: false,
  };
}

export function startLullockSound(sound) {
  if (sound.started) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
  const masterGain = context.createGain();
  masterGain.gain.value = 0;
  masterGain.connect(context.destination);

  // Two low voices, a fifth apart, drifting slowly against each other.
  const padGain = context.createGain();
  padGain.gain.value = 0.6;
  padGain.connect(masterGain);
  const firstVoice = context.createOscillator();
  firstVoice.type = 'sine';
  firstVoice.frequency.value = 174.61;
  const secondVoice = context.createOscillator();
  secondVoice.type = 'triangle';
  secondVoice.frequency.value = 261.63;
  const slowDrift = context.createOscillator();
  slowDrift.type = 'sine';
  slowDrift.frequency.value = 0.07;
  const driftDepth = context.createGain();
  driftDepth.gain.value = 0.15;
  slowDrift.connect(driftDepth);
  driftDepth.connect(padGain.gain);
  firstVoice.connect(padGain);
  secondVoice.connect(padGain);
  firstVoice.start();
  secondVoice.start();
  slowDrift.start();

  sound.context = context;
  sound.masterGain = masterGain;
  sound.padGain = padGain;
  sound.started = true;
  if (context.state === 'suspended') context.resume();
}

// Match the volume to the light, right now, without a click or a step.
export function setLullockSoundLevel(sound, dimNow) {
  if (!sound.started || !sound.masterGain) return;
  const level = sound.muted ? 0 : quietGainFor(dimNow);
  sound.masterGain.gain.setTargetAtTime(level, sound.context.currentTime, 0.8);
}

// One soft chime when a lantern comes home: a high sine that blooms and
// fades over three slow seconds, quieter the darker the night already is.
export function chimeForSettledLantern(sound, dimNow) {
  if (!sound.started || sound.muted) return;
  const context = sound.context;
  const chime = context.createOscillator();
  chime.type = 'sine';
  chime.frequency.value = 523.25;
  const chimeGain = context.createGain();
  const peak = 0.25 * dimNow + 0.05;
  chimeGain.gain.setValueAtTime(0, context.currentTime);
  chimeGain.gain.linearRampToValueAtTime(peak, context.currentTime + 0.4);
  chimeGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 3);
  chime.connect(chimeGain);
  chimeGain.connect(sound.masterGain);
  chime.start();
  chime.stop(context.currentTime + 3.1);
}

export function toggleLullockSound(sound) {
  sound.muted = !sound.muted;
  return sound.muted;
}
