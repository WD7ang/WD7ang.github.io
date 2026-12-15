import { planetPositions } from './sky.js?v=4';
import { flightAt } from './transport.js?v=3';
import { replyOffset } from './traveler.js?v=4';
import { VISITOR_COUNT } from './visitors.js';
import { setDialogue, drawSpeech } from './dialogue.js';
import { chartCourse, drawShip } from './journey.js';

const accents = ['#c23573', '#217ea9', '#26785d', '#b2462d',
  '#7051ab', '#995d15', '#136c77', '#69429b'];

// Cycle through all eight pilots before repeating any of them.
export function createReceiver() {
  let previous = -1;
  const pool = [];
  let variant = Math.floor(Math.random() * 3);
  return function receive(time, activity, paused) {
    if (!pool.length) {
      for (let i = 0; i < VISITOR_COUNT; i++) pool.push(i);
    }
    const available = pool.filter(id => id !== previous);
    const species = available[Math.floor(Math.random() * available.length)];
    pool.splice(pool.indexOf(species), 1);
    previous = species;
    const inbound = 1.85 + Math.random() * .55;
    const start = time - (paused ? inbound + 2.92 : 0);
    const dock = start + inbound;
    const interval = 1.73 + Math.random() * .12;
    const length = Math.random() < .44 ? 6 : 4;
    const leave = dock + length * interval + .18;
    variant = (variant + 1 + Math.floor(Math.random() * 2)) % 3;
    const visit = {
      start, dock, leave, end: leave + 1.65, species, variant, length, interval,
      echo: Math.random() < .27,
      route: { inbound: Math.random(), outbound: Math.random(), planet: Math.random() < .7 }
    };
    setDialogue(visit, activity);
    return visit;
  };
}

// Reserve the widest reply for every activity so switching activities never
// moves a ship that is already hovering.
function replyBox(layout, gutter) {
  const { earth, actor, wide } = layout;
  const unit = Math.max(1.5, actor / 47);
  const head = earth.x - .13 * actor;
  const w = Math.min(Math.max(78, actor * 1.18), wide ? gutter - 8 : Infinity);
  const x = Math.max(w / 2 + 4, Math.min(head + actor * .2, wide ? gutter - w / 2 - 4 : Infinity));
  return { x, y: earth.y - actor * 1.01, w, unit, tail: head };
}

// Check the entire hover period against moving planets and the airplane.
function obstaclesFor(width, height, layout, visit, reply) {
  const { earth, actor } = layout;
  const obstacles = [
    { x: reply.x, y: reply.y - 9.5 * reply.unit, r: Math.hypot(reply.w / 2, 9.5 * reply.unit) + 3 },
    { x: earth.x, y: earth.y + earth.radius, r: earth.radius + 10 },
    { x: earth.x, y: earth.y - actor * .47, r: actor * .8 },
    { x: width - 54, y: 25, r: 62 }
  ];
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
    const { size, u, y } = flightAt(t, earth.r, height - earth.y, actor);
    obstacles.push({ x: earth.x + earth.r * u, y: earth.y + y(u), r: size * .56 });
  }
  return obstacles;
}

export function placeSignal(width, height, layout, visit, previous) {
  const { wide, expanded, earth, actor } = layout;
  const gutter = (width - 1120) / 2;
  const stacked = wide && gutter < 175;
  const tablet = expanded && width < height * .86 && width > height * .54;
  const horizontal = stacked ? 49 : 86;
  const size = Math.min(height / (layout.compact && !expanded ? 235 : 155),
    wide ? (gutter - 6) / horizontal : Infinity, stacked ? 3.3 : layout.unit * .87,
    tablet ? width * .00325 : Infinity);
  const reply = replyBox(layout, gutter);
  const obstacles = obstaclesFor(width, height, layout, visit, reply);
  const top = expanded ? 12 : 68;
  const edge = wide ? 3 : 10;
  let best, score = -Infinity;
  // Prefer open sky above the traveler, and try smaller footprints if the
  // viewport has very little room between the horizon and the planets.
  for (let i = 0; i < 240; i++) {
    const unit = size * (i < 120 ? 1 : i < 200 ? .84 : .7);
    const w = horizontal * unit, h = (stacked ? 56 : 36) * unit;
    const span = (wide ? gutter : width) - w - 2 * edge;
    let x = edge + w / 2 + Math.random() * Math.max(0, span);
    if (wide && i % 2) x = width - x;
    const above = Math.max(0, earth.y - actor * .72 - top - h);
    const y = top + h / 2 + Math.random() * (i < 64 ? above : height - top - h - edge);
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
  const { x, y, unit } = best;
  const hover = { x: x - (stacked ? 0 : 24 * unit), y: y + (stacked ? 10 * unit : 0), unit };
  const speech = {
    x: x + (stacked ? 0 : 18 * unit), y: y + (stacked ? -7 : 5) * unit,
    w: 46 * unit, unit, tail: hover.x
  };
  const course = chartCourse(width, height, layout, visit, hover);
  return { ...best, hover, speech, course, reply };
}

export function drawSignal(ctx, time, visit, placement, layout, activityTime) {
  const elapsed = time - visit.dock;
  const turn = Math.min(visit.turns.length - 1, Math.floor(elapsed / visit.interval));
  const speaking = time < visit.leave && visit.turns[turn]?.speaker === 'guest';
  drawShip(ctx, time, visit, placement, layout, speaking);
  if (time < visit.dock || time >= visit.leave) return;
  drawSpeech(ctx, time, visit, 'guest', placement.speech, accents[visit.species]);
  const { reply } = placement;
  drawSpeech(ctx, time, visit, 'me', { ...reply, y: reply.y + layout.actor * replyOffset(activityTime) }, '#234c71');
}
