import { planetPositions } from './sky.js?v=3';
import { flightAt } from './transport.js?v=3';
import { REPLY_DELAY, replyOffset } from './traveler.js?v=3';
import { drawVisitor, VISITOR_COUNT } from './visitors.js';

// Five columns, seven bits per column. The alphabet doesn't depend on installed fonts.
const runes = [
  [7, 8, 126, 8, 7], [28, 34, 73, 34, 28], [98, 20, 9, 20, 98],
  [12, 18, 125, 18, 12], [63, 68, 17, 68, 63], [15, 80, 55, 16, 15],
  [50, 73, 4, 73, 50], [68, 40, 31, 40, 68], [24, 37, 74, 37, 24],
  [23, 36, 68, 36, 23], [62, 9, 85, 9, 62], [65, 34, 28, 34, 65],
  [3, 68, 63, 68, 3], [31, 32, 77, 32, 31], [6, 15, 30, 15, 6]
];

const accents = ['#c23573', '#217ea9', '#26785d', '#b2462d',
  '#7051ab', '#995d15', '#136c77', '#69429b'];

const letters = {
  E: [127,73,73,73,65], H: [127,8,8,8,127], I: [65,127,65],
  L: [127,64,64,64,64], O: [62,65,65,65,62], Y: [3,4,120,4,3],
  '!': [95], '♥': runes[14]
};
const replies = ['HI!', 'HELLO!', 'HEY!', 'YO!'];

// A fresh permutation for each round, with no repeat at the boundary.
export function createReceiver() {
  let previous = -1;
  let lastWord;
  const pool = [];
  return function receive(start) {
    if (!pool.length) {
      for (let i = 0; i < VISITOR_COUNT; i++) pool.push(i);
    }
    const available = pool.filter(id => id !== previous);
    const species = available[Math.floor(Math.random() * available.length)];
    pool.splice(pool.indexOf(species), 1);
    previous = species;
    const glyphs = Array.from({ length: 6 }, () => Math.floor(Math.random() * 14));
    if (Math.random() < .28) glyphs[5] = 14;
    const heart = glyphs[5] === 14 || Math.random() < .22;
    const choices = replies.filter(word => word !== lastWord && (!heart || word.length < 6));
    lastWord = choices[Math.floor(Math.random() * choices.length)];
    const reply = lastWord + (heart ? '♥' : '');
    return { start, end: start + 4.6 + Math.random() * 1.6, species, glyphs, reply };
  };
}

function replyBox(layout, text, gutter) {
  const { earth, actor, wide } = layout;
  let columns = 7;
  for (const ch of text) columns += letters[ch].length + 1.5;
  const unit = Math.min(Math.max(1.45, actor / 47), wide ? (gutter - 8) / columns : Infinity);
  const head = earth.x - .13 * actor;
  const half = columns * unit / 2;
  const x = Math.max(half + 5, Math.min(head + actor * .2, wide ? gutter - half - 4 : Infinity));
  const y = earth.y - actor * 1.01 - 9.5 * unit;
  return { x, y, r: Math.hypot(half, 9.5 * unit) + 3, unit, columns, tail: columns / 2 + (head - x) / unit };
}

// Choose once per arrival. Test the planets at the beginning, middle and end
// of the message so the bubble doesn't chase them across the screen.
export function placeSignal(width, height, layout, visit, previous) {
  const { wide, expanded, earth, actor } = layout;
  const gutter = (width - 1120) / 2;
  const stacked = wide && gutter < 135;
  const tablet = expanded && width < height * .86 && width > height * .54;
  const unit = Math.min(height / (layout.compact && !expanded ? 218 : 120), stacked ? (gutter - 6) / 49 : layout.unit,
    tablet ? width * .0037 : Infinity);
  const w = (stacked ? 49 : 70) * unit, h = (stacked ? 44 : 26) * unit;
  const reply = replyBox(layout, visit.reply, gutter);
  const obstacles = [
    reply,
    { x: earth.x, y: earth.y + earth.radius, r: earth.radius + 10 },
    { x: earth.x, y: earth.y - actor * .47, r: actor * .8 },
    { x: width - 54, y: 25, r: 62 }
  ];
  for (const t of [visit.start, (visit.start + visit.end) / 2, visit.end]) {
    const { saturn, blue, terra, distant } = planetPositions(t, width, height, layout);
    obstacles.push({ ...saturn, r: 1.15 * saturn.r }, { ...blue, r: 1.24 * blue.r });
    if (terra) obstacles.push({ ...terra, r: terra.r + 4 });
    for (const planet of distant) {
      obstacles.push({ ...planet, r: planet.r * (planet.type === 'violet' ? 1.65 : 1.1) });
    }
    // Each end of the tilted rings extends past the disk.
    for (const side of [-1, 1]) {
      const offset = side * 1.58 * saturn.r;
      obstacles.push({ x: saturn.x + offset * .95, y: saturn.y - offset * .31, r: saturn.r * .59 });
    }
  }
  for (let t = visit.start; t <= visit.end + .25; t += .5) {
    const { size, u, y } = flightAt(t, earth.r, height - earth.y, actor);
    obstacles.push({ x: earth.x + earth.r * u, y: earth.y + y(u), r: size * .56 });
  }
  const top = expanded ? 12 : 68;
  const edge = wide ? 3 : 10;
  const span = (wide ? gutter : width) - w - 2 * edge;
  const above = Math.max(0, earth.y - actor * .72 - top - h);
  let best, score = -Infinity;
  // Look for a free spot above eye level first. Widen the search when the
  // upper sky is crowded or the last conversation was in the same spot.
  for (let i = 0; i < 160; i++) {
    let x = edge + w / 2 + Math.random() * Math.max(0, span);
    if (wide && i % 2) x = width - x;
    const y = top + h / 2 + Math.random() * (i < 54 ? above : height - top - h - edge);
    let space = Infinity;
    for (const body of obstacles) {
      const dx = Math.max(0, Math.abs(x - body.x) - w / 2);
      const dy = Math.max(0, Math.abs(y - body.y) - h / 2);
      space = Math.min(space, Math.hypot(dx, dy) - body.r);
    }
    if (previous && space >= 0) {
      const distance = Math.hypot(x - previous.x, y - previous.y);
      space = Math.min(space, Math.max(0, distance - Math.min(width, height) * .24));
    }
    if (space > score) {
      best = { x, y, w, h, unit, stacked, reply };
      score = space;
    }
    if (space > 8) break;
  }
  best.beacon = {
    x: best.x, y: best.y + h * .4, r: 32 * unit,
    angle: (Math.random() < .5 ? -1 : 1) * (.18 + Math.random() * .32)
  };
  return best;
}

export function drawSignal(ctx, time, visit, placement) {
  const { start, end, species, glyphs } = visit;
  const { x, y, unit, stacked } = placement;
  const age = time - start;
  const enter = Math.min(1, age / .35);
  const fade = Math.min(1, (end - time) / .42);
  const scale = unit * (1 + (enter - 1) ** 2 * (2.6 * enter - 1)) * fade;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = enter * fade;
  ctx.scale(scale, scale);
  ctx.translate(stacked ? -10 : -33.5, (stacked ? .5 : -9) + Math.sin(age * 3) * .65);
  drawVisitor(ctx, age, species);

  // Speech moves above the portrait when the homepage margins are narrow.
  ctx.translate(stacked ? -12.5 : 22, stacked ? -20 : -2);
  bubble(ctx, 45, stacked ? 22 : 5, accents[species]);
  const length = Math.min(glyphs.length, Math.floor(age * 5));
  for (let j = 0; j < length; j++) {
    const glyph = glyphs[j];
    symbol(ctx, runes[glyph], 4 + j * 6.5, glyph === 14 ? '#ef5476' : accents[species]);
  }
  ctx.restore();
}

function bubble(ctx, width, tail, color) {
  const edge = [[2,0],[width-2,0],[width-2,2],[width,2],[width,13],[width-2,13],[width-2,15],
    [tail+2,15],[tail+2,17],[tail,17],[tail,19],[tail-3,19],[tail-3,15],
    [2,15],[2,13],[0,13],[0,2],[2,2]];
  ctx.beginPath();
  for (const [x, y] of edge) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = '#fcfefff5';
  ctx.strokeStyle = color;
  ctx.lineWidth = .85;
  ctx.fill();
  ctx.stroke();
}

function symbol(ctx, glyph, x, color) {
  ctx.fillStyle = color;
  glyph.forEach((column, u) => {
    for (let v = 0; v < 7; v++) {
      if (column & (1 << v)) ctx.fillRect(x + u, 4 + v, 1.06, 1.06);
    }
  });
}

export function drawReply(ctx, time, visit, box, layout, activityTime) {
  const age = time - visit.start - REPLY_DELAY;
  const remaining = visit.end - time - .53;
  if (age <= 0 || remaining <= 0) return;
  const { unit, x, y, columns, tail } = box;
  const enter = Math.min(1, age / .23, remaining / .32);
  const scale = unit * (1 - (1 - enter) ** 2);
  const ink = '#234c71';
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.translate(x, y + layout.actor * replyOffset(activityTime));
  ctx.scale(scale, scale);
  ctx.translate(-columns / 2, -9.5);
  bubble(ctx, columns, Math.max(6, Math.min(columns - 5, tail)), ink);
  let cursor = 4.25;
  for (let i = 0; i < Math.min(visit.reply.length, Math.floor(age * 7)); i++) {
    const ch = visit.reply[i];
    symbol(ctx, letters[ch], cursor, ch === '♥' ? '#ed5279' : ink);
    cursor += letters[ch].length + 1.5;
  }
  ctx.restore();
}
