// One unit is a voxel. The neck anchors the moving upper body.
const { sin, cos, PI } = Math;
const navy = ['#39477b', '#242e58', '#6472a4'];
const plum = ['#803e60', '#542a48', '#af6379'];
const teal = ['#138b87', '#115263', '#57dace'];
const coral = ['#f64c51', '#ac2647', '#ff9180'];
const gold = ['#ffbd24', '#cb7016', '#ffe783'];
const boots = ['#3a3346', '#241f34', '#605a70'];
const ink = ['#303345', '#192133', '#676d84'];

const people = [
  { skin: ['#955337', '#63352c', '#d48858'], hair: ['#382439', '#221c2a', '#604054'],
    shirt: gold, pants: navy, height: 34, draw: wave },
  { skin: ['#d58d57', '#984e38', '#ffbd77'], hair: ['#392834', '#221e2d', '#5e4050'],
    shirt: ['#448ded', '#3645a8', '#83dafa'], pants: plum, height: 33, draw: photograph },
  { skin: ['#f2b58e', '#bc7455', '#ffdab1'], hair: ['#d88827', '#86422b', '#ffce63'],
    shirt: ['#9751e5', '#6231a1', '#c990fa'], pants: navy, height: 29, draw: balloon },
  { skin: ['#ffd1ac', '#da8b6b', '#ffe5be'], hair: ['#b74d2d', '#6e2d27', '#ff9555'],
    shirt: ['#20b56c', '#057267', '#78e997'], pants: plum, height: 32, draw: map },
  { skin: ['#b96b48', '#753c32', '#ed9965'], hair: ['#e4dee1', '#87839c', '#fffce8'],
    shirt: ['#fff0cd', '#c89678', '#fffbe3'], pants: navy, height: 32, draw: watch },
  { skin: ['#e4a269', '#ad5f3e', '#ffd492'], hair: ['#32283e', '#211d2e', '#574456'],
    shirt: ['#ff722e', '#c33b33', '#ffbc44'], pants: teal, height: 32, draw: hike }
];

function rect(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function block(c, colors, x, y, w, h, d) {
  const rise = d * .22;
  c.fillStyle = colors[1];
  c.beginPath();
  c.moveTo(x - d, y - rise);
  c.lineTo(x + .1, y);
  c.lineTo(x + .1, y + h);
  c.lineTo(x - d, y + h - rise);
  c.fill();
  c.fillStyle = colors[2];
  c.beginPath();
  c.moveTo(x - d, y - rise);
  c.lineTo(x + w - d, y - rise);
  c.lineTo(x + w, y + .1);
  c.lineTo(x, y + .1);
  c.fill();
  rect(c, colors[0], x, y, w, h);
}

function bar(c, colors, x, y, ex, ey, width) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(x - ex, ey - y));
  block(c, colors, -.2 * width, -.7, width * .7, Math.hypot(ex - x, ey - y) + 1.4, width * .3);
  c.restore();
}

function arm(c, p, x, y, ex, ey, far = false) {
  // Overlap both segments at the elbow so that bent arms have no gaps.
  bar(c, p.skin, ex + .16 * (ex - x), ey + .16 * (ey - y), x, y, 3.35);
  bar(c, p.shirt, far ? 3.7 : -3.6, 1.7, ex, ey, 4.1);
  block(c, p.skin, x - .85, y - 1.7, 2.65, 3.45, 1);
}

function head(c, p, t, angle) {
  const { hair, skin, draw } = p;
  c.save();
  c.rotate(angle);
  if (draw === map) block(c, hair, -6, -8, 3.5, 10, 2.2);
  block(c, hair, -1.5, -10, 8.9, 9.6, 5);
  rect(c, skin[0], -1.5, -7, 8.9, 7.1);
  rect(c, skin[2], 6.4, -7, 1, 5);
  rect(c, skin[1], -4, -4.6, 2.5, 3.8);
  rect(c, skin[0], -4, -4.6, 2.2, 2.4);
  if (draw === wave) {
    block(c, hair, -1, -12, 7.5, 4.5, 5);
    block(c, hair, -3, -10, 4, 4.8, 4);
    block(c, hair, 4, -10, 4, 4, 2);
    rect(c, gold[0], -3.6, -2.8, 1.45, 1.75);
  } else if (draw === photograph) {
    block(c, coral, -1.8, -11.5, 9.35, 4.3, 5.2);
    block(c, coral, -.3, -8.3, 10, 1.6, 2);
  } else {
    block(c, hair, -1.7, -10.5, 5, 4.55, 4);
    rect(c, hair[0], -1.7, -6.2, 2, 1.6);
    if (draw === balloon) block(c, hair, 5, -9, 2.8, 3.6, 1.5);
    if (draw === hike) block(c, hair, 3.5, -10.7, 3, 4.6, 1.5);
  }
  const blink = t % 3.8 > 3.65;
  for (const x of [-.5, 4.1]) {
    if (!blink) rect(c, '#fff9ed', x, -4.65, 2.45, 1.85);
    rect(c, '#241c30', x + .75, blink ? -3.34 : -4.65, 1.6, blink ? .54 : 1.85);
  }
  rect(c, '#652634', 2, -1.8, 2.4, .9);
  rect(c, '#652634', 4.2, -2.3, .8, .85);
  c.restore();
}

function wave(c, p, t) {
  arm(c, p, 10 + 2.2 * sin(6.1 * t), -5 + .5 * sin(3 * t), 9, 1, true);
  head(c, p, t, -.08 + .06 * sin(t * 3));
  arm(c, p, -5, 10, -5.6, 6);
}

function photograph(c, p, t) {
  const lift = Math.max(-1, Math.min(1, 2 * sin(1.3 * t)));
  const y = -3.9 * lift;
  arm(c, p, 10, y + 1, 8, 4 + .35 * y, true);
  head(c, p, t, .08 - .1 * lift);
  block(c, ink, 4.2, y - 2.65, 8.1, 5.7, 2);
  rect(c, '#e7f5fe', 5, y - 3.65, 3, 1.7);
  block(c, ink, 10, y - 2.2, 4.5, 4.6, 2.5);
  rect(c, '#69ddea', 10.6, y - 1.55, 3.3, 3.3);
  rect(c, '#28608e', 10.6, y - .35, 2.1, 2.1);
  arm(c, p, 3.2, y + 1.7, -.4, 4.5 + .35 * y);
}

function balloon(c, p, t) {
  head(c, p, t, -.25 + .08 * sin(t * 2));
  arm(c, p, 9, 3, 6, 5, true);
  const x = 12 + 2 * sin(1.6 * t);
  const y = -23 + .9 * cos(2.4 * t);
  bar(c, navy, 9, 3, x, y + 10, .68);
  block(c, coral, x - 3, y, 7.8, 8, 3.4);
  rect(c, coral[0], x - 2, y + 7.8, 5, 2);
  rect(c, coral[1], x - 1, y + 10, 2, 1.6);
  rect(c, '#ffdbbb', x + 1.4, y + 1, 2, 2.6);
  arm(c, p, -5.8, 9, -6, 5);
}

function map(c, p, t) {
  const y = .5 + .55 * sin(t * 2);
  arm(c, p, 13, y + 4, 8, 5, true);
  head(c, p, t, .21 + .1 * sin(t * 2.6));
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(2 + 4 * i, y + i % 2);
    c.transform(1, i === 1 ? -.25 : .25, 0, 1, 0, 0);
    rect(c, i === 1 ? '#dec5a6' : '#fff3d2', 0, 0, 4.1, 7);
    rect(c, i === 1 ? '#51a0c2' : '#78bd5f', .5, 1 + i, 3, 3);
    c.restore();
  }
  rect(c, coral[0], 11, y + 1.5, 1.7, 2);
  arm(c, p, 2, y + 6, -3.4, 6.5);
}

function watch(c, p, t) {
  const angle = -.17 + .17 * sin(t * 1.5);
  arm(c, p, 10, -1 + 10 * angle, 8, 3.5 + 5 * angle, true);
  block(c, coral, -2, -.3, 6.6, 2.3, 2.6);
  rect(c, coral[0], 1, 1.6, 2, 4);
  head(c, p, t, angle);
  c.save();
  c.rotate(angle);
  for (const x of [10, 5]) {
    block(c, ink, x, -5.85, 4.3, 4.3, 5);
    rect(c, '#77ecfd', x + .7, -5.15, 2.9, 2.9);
  }
  c.restore();
  arm(c, p, 3, -1 + 4 * angle, -2, 5);
}

function hike(c, p, t) {
  const swing = sin(5 * t);
  arm(c, p, 5 + swing * 4, 9, 5 + swing * 2, 6, true);
  block(c, teal, -8, .3, 5, 10, 3);
  block(c, gold, -8.5, -.5, 4.4, 2.6, 2.4);
  rect(c, teal[1], -2.5, -.3, 1.9, 8);
  rect(c, teal[1], 3, -.3, 1.6, 8);
  head(c, p, t, .04 + .07 * sin(t * 2));
  arm(c, p, -3 - swing * 4.2, 9, -4 - swing * 2.5, 6);
}

export function drawPerson(ctx, variant, time, height) {
  const p = people[variant];
  const unit = height / p.height;
  const t = time + variant * 1.27;
  const walking = p.draw === hike;
  const step = t * 5;
  const breath = walking ? -.55 * cos(2 * step) : .22 * sin(t * 3);
  const neck = (p.draw === balloon ? -17.5 : -20.5) + breath;
  ctx.save();
  ctx.scale(unit, unit);
  ctx.fillStyle = 'rgba(18,35,48,.32)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 1.35, 0, 0, PI * 2);
  ctx.fill();
  for (const side of [1, -1]) {
    const x = side * (walking ? 1.6 - 5.6 * sin(step) : 2.9);
    const y = walking ? -2 * Math.max(0, -side * cos(step)) : (side === 1 ? -.7 : 0);
    bar(ctx, p.pants, side * 2, neck + 10, x, y - 1.5, 4.2);
    block(ctx, boots, x - 1, y - 2.6, 4.4, 2.6, 1.7);
  }
  ctx.translate(0, neck);
  block(ctx, p.shirt, -2.5, -.3, 7.2, 11, 2.6);
  rect(ctx, p.skin[1], -.1, 0, 2.8, 1.2);
  rect(ctx, p.shirt[2], -2.5, 7.4, 7.2, 1.5);
  p.draw(ctx, p, t);
  ctx.restore();
}
