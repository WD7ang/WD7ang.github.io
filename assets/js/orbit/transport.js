// Small craft in local coordinates. The origin of each boat is on the waterline.
function polygon(ctx, color, ...xy) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < xy.length; i += 2) ctx.lineTo(xy[i], xy[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

const ink = '#254663';
const red = '#db4433';
const sun = '#ffd060';
const white = '#fffef2';

export function drawBoat(ctx, type, time, size) {
  const s = size / 22;
  ctx.save();
  ctx.scale(s, s);
  // Offset the ripples from the hull so the wave crests trail the stern.
  for (let i = 0; i < 9; i++) {
    const p = (i / 9 + time * .48) % 1;
    const side = i % 2 ? 1 : -1;
    rect(ctx, '#defaffbd', 7 - p * 28, side * (1.1 + p * 3.2), 4.5 * (1 - p), .76);
  }
  ctx.translate(0, Math.sin(time * 2.7) * .48);
  ctx.rotate(Math.sin(time * 2) * .055);
  if (type === 'sail') {
    rect(ctx, ink, -1, -21, .85, 18);
    polygon(ctx, white, -2, -20, -2, -6, -10, -6);
    polygon(ctx, '#d7e9fa', -2, -20, -2, -6, -4, -6);
    polygon(ctx, '#fff9d9', .5, -17.5, 9.5, -6, .5, -6);
    polygon(ctx, '#fc9353', .5, -11, 5.6, -11, 7.2, -9, .5, -9);
    polygon(ctx, red, -1, -21, -7, -20 + .55 * Math.sin(time * 5), -1, -18);
  } else {
    rect(ctx, ink, -7, -11, 3, 3);
    rect(ctx, red, -7, -10.5, 3, 2);
    rect(ctx, white, -8, -8, 13, 5);
    rect(ctx, '#b3d4e2', -8, -8, 2, 5);
    rect(ctx, white, -2, -11, 6, 3);
    rect(ctx, ink, -3, -12, 8, 1.5);
    for (let i = 0; i < 4; i++) rect(ctx, '#306487', -5 + i * 2.5, -7, 1.6, 1.7);
    rect(ctx, '#4ea0c2', .4, -10.5, 3.4, 2);
    for (let j = 0; j < 3; j++) {
      const p = (time * .6 + j / 3) % 1;
      rect(ctx, '#fafdffc9', -6 - 5 * p, -12 - p * 6, 2 - p, 2 - p);
    }
  }
  polygon(ctx, ink, -11, -4.5, 11, -4.5, 7, 0, -9, 0);
  polygon(ctx, type === 'sail' ? red : '#fcac4b', -9, -2, 8.8, -2, 7, 0, -9, 0);
  rect(ctx, white, -11, -5, 22, .9);
  rect(ctx, '#e2f6ffca', -10, -.1, 18, .7);
  ctx.restore();
}

// Sampling the same path ahead of time keeps the pilot clear of visitors.
export function flightAt(time, extent, depth, actor) {
  const phase = (.32 + time / 30) % 1;
  const u = 1.18 - phase * 1.93;
  // Clear the traveler's speech bubble, including on narrow displays.
  const altitude = Math.max(depth * .34, actor * 1.55 + Math.min(62, extent * .085));
  const rise = altitude + depth * .32;
  const y = t => rise * Math.max(t, 0) ** 2 - altitude;
  const size = Math.min(112, Math.max(40, extent * .135));
  return { phase, u, rise, size, y };
}

export function drawFlight(ctx, time, extent, depth, actor) {
  const { phase, u, rise, size, y } = flightAt(time, extent, depth, actor);
  ctx.save();
  ctx.globalAlpha = Math.min(1, phase * 12, (1 - phase) * 12);
  // The trail is sampled from the preceding flight path, not rotated with the plane.
  for (let i = 0; i < 22; i++) {
    const f = i / 22;
    const t = u + (.5 + 1.95 * f) * size / extent;
    const w = size * (.018 + .032 * f);
    const drift = Math.sin(40 * t + time) * f * 3;
    rect(ctx, 'rgba(255,255,255,' + (.83 * (1 - f)) + ')', t * extent, y(t) + drift, size * .075, w);
  }
  ctx.translate(u * extent, y(u));
  ctx.rotate(Math.atan2(2 * rise * Math.max(0, u), extent) + .025 * Math.sin(time * 1.8));
  ctx.scale(size / 36, size / 36);
  // Far wing, tail, windows, sunlit fuselage and near wing, in depth order.
  polygon(ctx, '#c13a2b', -6, -1, 2, -12, 7, -12, 3, -1);
  polygon(ctx, '#f3533f', 9, -2, 13, -9, 17, -9, 16, -1);
  rect(ctx, sun, 13, -8, 4, 1.2);
  polygon(ctx, red, 9, -.8, 18, -.8, 16, 1.8, 10, 2);
  polygon(ctx, '#a73532', -13, 2, 15, -.5, 12, 2, -7, 5, -13, 4);
  polygon(ctx, '#ff5644', -14, -3, -4, -4, 15, -2, 13, 1, -7, 3.6, -14, 2);
  polygon(ctx, white, -14, -.9, 14, -1.3, 12, .4, -14, .7);
  polygon(ctx, ink, -11, -3, -8, -7, -2, -7, 1, -3);
  polygon(ctx, '#8cdcf0', -9.5, -3.5, -7.6, -6, -5.4, -6, -5.4, -3.5);
  rect(ctx, '#68b1d1', -4.3, -6, 2.4, 2.5);
  rect(ctx, sun, -14, -3, 3, 6);
  polygon(ctx, '#b53331', -5, 2, 4, 11, 10, 11, 3, 1);
  polygon(ctx, '#ff6651', -6, 1, 4, 9.5, 10, 9.5, 2, .7);
  polygon(ctx, white, .8, 6.8, 7.6, 6.8, 8.8, 8.2, 2.4, 8.2);
  const blade = 2 + 5 * Math.abs(Math.sin(time * 21));
  rect(ctx, '#28456185', -15.9, -blade, 1, blade * 2);
  rect(ctx, ink, -16.8, -1.2, 2.8, 2.4);
  ctx.restore();
}
