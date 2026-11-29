// Lullock — input: mouse, touch and keyboard, all gentle.
// A click turns a lantern one hollow clockwise; a right-click or a
// shift-click turns it back. Nothing here is fast, and nothing can fail.

import { LULLOCK_LANTERN_COUNT } from './lullock-config.js';
import { turnLantern } from './lullock-rings.js';

const MOON_CENTRE_X = 480;
const MOON_CENTRE_Y = 292;
const LANTERN_RING_RADIUS = 218;
const LANTERN_TOUCH_RADIUS = 48;

// Which lantern, if any, sits under this point on the canvas.
export function lanternAtPoint(state, clientX, clientY, canvas) {
  const box = canvas.getBoundingClientRect();
  const x = ((clientX - box.left) / box.width) * canvas.width - MOON_CENTRE_X;
  const y = ((clientY - box.top) / box.height) * canvas.height - MOON_CENTRE_Y;
  let nearest = -1;
  let nearestDistance = LANTERN_TOUCH_RADIUS;
  state.lanterns.forEach((lantern, index) => {
    const lx = Math.cos(lantern.drawnAngle) * LANTERN_RING_RADIUS;
    const ly = Math.sin(lantern.drawnAngle) * LANTERN_RING_RADIUS;
    const distance = Math.hypot(x - lx, y - ly);
    if (distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  });
  return nearest;
}

export function attachLullockInput(state, canvas, hooks) {
  canvas.addEventListener('click', (event) => {
    hooks.onFirstTouch();
    const index = lanternAtPoint(state, event.clientX, event.clientY, canvas);
    if (index < 0) return;
    state.selectedLantern = index;
    const settledBefore = state.lanterns[index].settled;
    if (turnLantern(state, index, event.shiftKey ? -1 : 1, performance.now())) {
      hooks.onLanternTurned(index, state.lanterns[index].settled && !settledBefore);
    }
  });

  // Right-click turns a lantern back instead of opening a menu.
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    hooks.onFirstTouch();
    const index = lanternAtPoint(state, event.clientX, event.clientY, canvas);
    if (index < 0) return;
    state.selectedLantern = index;
    const settledBefore = state.lanterns[index].settled;
    if (turnLantern(state, index, -1, performance.now())) {
      hooks.onLanternTurned(index, state.lanterns[index].settled && !settledBefore);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (state.phase !== 'playing') return;
    const selected = state.selectedLantern;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      hooks.onFirstTouch();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const settledBefore = state.lanterns[selected].settled;
      if (turnLantern(state, selected, direction, performance.now())) {
        hooks.onLanternTurned(selected, state.lanterns[selected].settled && !settledBefore);
      }
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      state.selectedLantern = (selected + step + LULLOCK_LANTERN_COUNT) % LULLOCK_LANTERN_COUNT;
      hooks.onSelectionMoved(state.selectedLantern);
    } else if (event.key === 'r' || event.key === 'R') {
      hooks.onRestRequested();
    }
  });
}
