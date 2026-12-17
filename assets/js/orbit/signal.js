import { planetPositions } from './sky.js?v=5';
import { flightAt } from './transport.js?v=4';
import { VISITOR_COUNT } from './visitors.js';
import { messages, drawSpeech } from './dialogue.js?v=2';
import { chartCourse, drawShip } from './journey.js?v=3';

const accents = ['#c23573', '#217ea9', '#26785d', '#b2462d',
  '#7051ab', '#995d15', '#136c77', '#69429b'];

// Cycle through all eight pilots before repeating any of them.
export function createReceiver() {
  let previous = -1;
  const pool = [];
  return function receive(time, paused) {
    if (!pool.length) {
      for (let i = 0; i < VISITOR_COUNT; i++) pool.push(i);
    }
    const available = pool.filter(id => id !== previous);
    const species = available[Math.floor(Math.random() * available.length)];
    pool.splice(pool.indexOf(species), 1);
    previous = species;
    const inbound = 1.85 + Math.random() * .55;
    // Reduced motion starts with a stationary ship and its first line visible.
    const start = time - (paused ? inbound + 1 : 0);
    const dock = start + inbound;
    const lines = messages[species];
    const interval = 2.2;
    const leave = dock + lines.length * interval;
    return {
      start, dock, leave, end: leave + 1.65, species, lines, interval,
      route: { inbound: Math.random(), outbound: Math.random(), planet: Math.random() < .7 }
    };
  };
}

// Check the entire hover period against moving planets and the airplane.
function obstaclesFor(width, height, layout, visit) {
  const { earth, horizonGap } = layout;
  const obstacles = [
    { x: earth.x, y: earth.y + earth.radius, r: earth.radius + 10 },
    { x: width - 54, y: 25, r: 62 }
  ];
  // Leave the skyline above the dancers and the little heart clear.
  const unit = earth.circleUnit;
  for (const x of [-40, 0, 40]) {
    obstacles.push({ x: earth.x + x * unit, y: earth.y - 16 * unit, r: (x ? 26 : 37) * unit });
  }
  for (let i = 0; i < 5; i++) {
    const t = visit.dock + (visit.leave - visit.dock) * i / 4;
    const { saturn, blue, terra, distant } = planetPositions(t, width, height, layout);
    obstacles.push({ ...saturn, r: 1.15 * saturn.r }, { ...blue, r: 1.24 * blue.r });
    if (terra) obstacles.push({ ...terra, r: terra.r + 4 });
    for (const planet of distant) {
      obstacles.push({ ...planet, r: planet.r * (planet.type === 'violet' ? 1.65 : 1.1) });
    }
    for (const side of [-1, 1]) {
      const offset = side * 1.58 * saturn.r;
      obstacles.push({ x: saturn.x + offset * .95, y: saturn.y - offset * .31, r: saturn.r * .59 });
    }
  }
  for (let t = visit.dock; t <= visit.leave + .25; t += .5) {
    const { size, u, y } = flightAt(t, earth.r, height - earth.y, horizonGap);
    obstacles.push({ x: earth.x + earth.r * u, y: earth.y + y(u), r: size * .56 });
  }
  return obstacles;
}

export function placeSignal(width, height, layout, visit, previous) {
  const { wide, expanded, earth } = layout;
  const gutter = (width - 1120) / 2;
  const tablet = expanded && width < height * .86 && width > height * .54;
  const top = expanded ? 12 : Math.min(68, height * .25);
  const edge = wide ? 3 : 10;
  const available = (wide ? gutter : width) - 2 * edge;
  const size = Math.min(height / (layout.compact && !expanded ? 235 : 155),
    available / 40, wide ? layout.unit : layout.unit * .87, tablet ? width * .00325 : Infinity);
  // Reserve the widest bubble above the ship so it stays put between lines.
  const columns = Math.max(38, ...visit.lines.map(line => line.columns + 2));
  const obstacles = obstaclesFor(width, height, layout, visit);
  let best, score = -Infinity;
  // Prefer open sky above the horizon and shrink only if space is tight.
  for (let i = 0; i < 240; i++) {
    const unit = size * (i < 120 ? 1 : i < 200 ? .84 : .7);
    const w = Math.min(available, columns * unit), h = 56 * unit;
    let x = edge + w / 2 + Math.random() * (available - w);
    if (wide && i % 2) x = width - x;
    const bottom = i < 64 ? earth.y : height - edge;
    const y = top + h / 2 + Math.random() * Math.max(0, bottom - top - h);
    let space = Infinity;
    for (const body of obstacles) {
      const dx = Math.max(0, Math.abs(x - body.x) - w / 2);
      const dy = Math.max(0, Math.abs(y - body.y) - h / 2);
      space = Math.min(space, Math.hypot(dx, dy) - body.r);
    }
    if (previous && space >= 0) {
      const distance = Math.hypot(x - previous.x, y - previous.y);
      space = Math.min(space, Math.max(0, distance - Math.min(width, height) * .2));
    }
    if (space > score) {
      best = { x, y, w, h, unit };
      score = space;
    }
    if (space > 7) break;
  }
  const { x, y, w, unit } = best;
  const hover = { x, y: y + 10 * unit, unit };
  const speech = { x, y: y - 7 * unit, w: w - 2 * unit, unit };
  const course = chartCourse(width, height, layout, visit, hover);
  return { x, y, hover, speech, course };
}

export function drawSignal(ctx, time, visit, placement, layout) {
  const speaking = time >= visit.dock && time < visit.leave;
  drawShip(ctx, time, visit, placement, layout, speaking);
  if (!speaking) return;
  const elapsed = time - visit.dock;
  const index = Math.min(visit.lines.length - 1, Math.floor(elapsed / visit.interval));
  drawSpeech(ctx, visit.lines[index], elapsed - index * visit.interval, visit.interval,
    placement.speech, accents[visit.species]);
}
