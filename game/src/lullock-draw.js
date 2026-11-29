// Lullock — drawing the night: a soft sky, a moon, eight hollows, eight
// lanterns. Everything is drawn, nothing is an image, so the whole scene
// dims and brightens as one piece of paint.

import {
  LULLOCK_CANVAS_HEIGHT,
  LULLOCK_CANVAS_WIDTH,
} from './lullock-config.js';
import { dimVeilAlpha, lanternGlowAlpha, starVisibility } from './lullock-dim.js';

const MOON_CENTRE_X = LULLOCK_CANVAS_WIDTH / 2;
const MOON_CENTRE_Y = 292;
const MOON_RADIUS = 108;
const LANTERN_RING_RADIUS = 218;
const LANTERN_BODY_RADIUS = 26;

// Seventy sky stars, placed by a fixed recipe, so the sky is the same every
// night and every screenshot.
function skyStarPositions() {
  const stars = [];
  for (let i = 0; i < 70; i += 1) {
    const x = fract(Math.sin(i * 12.9898) * 43758.5453) * LULLOCK_CANVAS_WIDTH;
    const y = fract(Math.sin(i * 78.233) * 12543.1234) * (LULLOCK_CANVAS_HEIGHT - 90);
    const size = 0.6 + fract(Math.sin(i * 3.7) * 91.7) * 1.5;
    stars.push({ x, y, size, phase: i * 0.7 });
  }
  return stars;
}

function fract(value) {
  return value - Math.floor(value);
}

const SKY_STARS = skyStarPositions();

function lanternPosition(angle) {
  return {
    x: MOON_CENTRE_X + Math.cos(angle) * LANTERN_RING_RADIUS,
    y: MOON_CENTRE_Y + Math.sin(angle) * LANTERN_RING_RADIUS,
  };
}

export function drawLullockScene(ctx, state, now) {
  drawNightSky(ctx, now, state.dimNow);
  drawMoon(ctx, state.dimNow);
  drawHomeHollows(ctx, state);
  drawLanternRingPath(ctx, state.dimNow);
  state.lanterns.forEach((lantern, index) => {
    drawLantern(ctx, lantern, index === state.selectedLantern, state.dimNow, now);
  });
  drawDimVeil(ctx, state.dimNow);
}

function drawNightSky(ctx, now, dimNow) {
  const sky = ctx.createLinearGradient(0, 0, 0, LULLOCK_CANVAS_HEIGHT);
  sky.addColorStop(0, '#322e5c');
  sky.addColorStop(0.55, '#232246');
  sky.addColorStop(1, '#16142e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LULLOCK_CANVAS_WIDTH, LULLOCK_CANVAS_HEIGHT);
  const visibility = starVisibility(dimNow);
  for (const star of SKY_STARS) {
    const twinkle = 0.55 + 0.45 * Math.sin(now / 1600 + star.phase);
    ctx.globalAlpha = Math.min(1, visibility * twinkle * 0.7);
    ctx.fillStyle = '#e8e2f4';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, dimNow) {
  const halo = ctx.createRadialGradient(
    MOON_CENTRE_X, MOON_CENTRE_Y, MOON_RADIUS * 0.4,
    MOON_CENTRE_X, MOON_CENTRE_Y, MOON_RADIUS * 2.1,
  );
  halo.addColorStop(0, `rgba(244, 233, 200, ${0.34 * dimNow + 0.08})`);
  halo.addColorStop(1, 'rgba(244, 233, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, LULLOCK_CANVAS_WIDTH, LULLOCK_CANVAS_HEIGHT);
  ctx.fillStyle = '#f4e9c8';
  ctx.beginPath();
  ctx.arc(MOON_CENTRE_X, MOON_CENTRE_Y, MOON_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  // The moon's sleepy face: two closed eyes and a small, unbothered mouth.
  ctx.strokeStyle = 'rgba(120, 100, 70, 0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(MOON_CENTRE_X - 38, MOON_CENTRE_Y - 12, 14, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(MOON_CENTRE_X + 38, MOON_CENTRE_Y - 12, 14, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(MOON_CENTRE_X, MOON_CENTRE_Y + 26, 16, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
}

function drawHomeHollows(ctx, state) {
  state.lanterns.forEach((lantern) => {
    const home = lanternPosition(slotAngleOf(lantern.home));
    ctx.save();
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = lantern.settled ? 'rgba(232, 201, 138, 0.9)' : 'rgba(216, 208, 234, 0.4)';
    ctx.lineWidth = lantern.settled ? 3 : 2;
    ctx.beginPath();
    ctx.arc(home.x, home.y, LANTERN_BODY_RADIUS + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    if (!lantern.settled) {
      ctx.fillStyle = 'rgba(216, 208, 234, 0.5)';
      drawFourPointStar(ctx, home.x, home.y, 7);
    }
  });
}

function slotAngleOf(slot) {
  return -Math.PI / 2 + (slot * Math.PI * 2) / 8;
}

function drawLanternRingPath(ctx, dimNow) {
  ctx.save();
  ctx.strokeStyle = `rgba(185, 178, 214, ${0.35 * dimNow + 0.1})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(MOON_CENTRE_X, MOON_CENTRE_Y, LANTERN_RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawLantern(ctx, lantern, isSelected, dimNow, now) {
  const at = lanternPosition(lantern.drawnAngle);
  const glow = lanternGlowAlpha(lantern, dimNow);
  const pulse = lantern.settled ? 0.85 + 0.15 * Math.sin(now / 900) : 1;

  // Warm halo first, so the lantern looks lit from inside.
  const halo = ctx.createRadialGradient(at.x, at.y, 4, at.x, at.y, LANTERN_BODY_RADIUS + 26);
  const haloColour = lantern.settled ? '232, 201, 138' : '185, 178, 214';
  halo.addColorStop(0, `rgba(${haloColour}, ${0.5 * glow * pulse})`);
  halo.addColorStop(1, `rgba(${haloColour}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(at.x, at.y, LANTERN_BODY_RADIUS + 26, 0, Math.PI * 2);
  ctx.fill();

  // The lantern itself: a round paper lamp with a little cap and a flame star.
  ctx.fillStyle = lantern.settled ? '#f6df9e' : '#cfc8e4';
  ctx.beginPath();
  ctx.arc(at.x, at.y, LANTERN_BODY_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lantern.settled ? '#e8a94e' : '#8f88b0';
  ctx.beginPath();
  ctx.arc(at.x, at.y - LANTERN_BODY_RADIUS - 2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lantern.settled ? '#b96a1e' : '#6d6694';
  drawFourPointStar(ctx, at.x, at.y, lantern.settled ? 13 : 10);

  if (isSelected) {
    ctx.save();
    ctx.strokeStyle = 'rgba(246, 236, 208, 0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(at.x, at.y, LANTERN_BODY_RADIUS + 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawFourPointStar(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
}

// The veil is painted last: one translucent dusk over everything, so the
// whole scene — sky, moon, lanterns — darkens together, in step with the sound.
function drawDimVeil(ctx, dimNow) {
  const alpha = dimVeilAlpha(dimNow);
  if (alpha <= 0) return;
  ctx.fillStyle = `rgba(12, 10, 32, ${alpha})`;
  ctx.fillRect(0, 0, LULLOCK_CANVAS_WIDTH, LULLOCK_CANVAS_HEIGHT);
}
