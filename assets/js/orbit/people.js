// A circle on the polar meadow. Coordinates run clockwise from the far left.
// Front, shaded edge, sunlit edge.
const { sin, cos, PI } = Math;
const cream = ['#fff5d7', '#b78679', '#ffffff'];
const blue = ['#2873ce', '#293e89', '#6ad7ff'];
const gold = ['#ffb522', '#c2621c', '#fff087'];
const red = ['#e6364d', '#951d46', '#ff8872'];
const jade = ['#04ae9d', '#136073', '#6defcd'];
const violet = ['#9353cd', '#582770', '#dba1ff'];
const dark = ['#392c42', '#241e32', '#60425a'];
const copper = ['#b44827', '#692638', '#f8893d'];
const flax = ['#f4ac3c', '#aa5027', '#ffe679'];
const boots = ['#48334a', '#271e37', '#81545c'];
const dancers = [
  { x: -33, y: -5, skin: ['#ffcead', '#cb7665', '#ffe9ce'], coat: blue, hair: copper, style: 'flowers' },
  { x: -12, y: -9, skin: ['#955335', '#5e3030', '#d88b59'], coat: gold, hair: dark, style: 'curls' },
  { x: 12, y: -9, skin: ['#ffd095', '#cb7453', '#ffe3b8'], coat: red, hair: dark, style: 'buns' },
  { x: 33, y: -5, skin: ['#ae603c', '#753a35', '#e89457'], coat: jade, hair: blue, style: 'turban' },
  { x: 53, y: 6, skin: ['#e1a06a', '#995037', '#ffc38b'], coat: violet, hair: violet, style: 'scarf' },
  { x: 28, y: 16, skin: ['#fbc399', '#c46b53', '#ffe7bd'], coat: blue, hair: flax, style: 'braid' },
  { x: 0, y: 20, skin: ['#bc7149', '#884338', '#fba45c'], coat: red, hair: dark, style: 'weave' },
  { x: -28, y: 16, skin: ['#804332', '#542732', '#bf7146'], coat: jade, hair: dark, style: 'puff' },
  { x: -53, y: 6, skin: ['#f4af79', '#ad5f46', '#ffd295'], coat: cream, hair: dark, style: 'sash' }
];

function rect(c, color, x, y, w, h = w) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function block(c, [face, shade, light], x, y, w, h) {
  rect(c, shade, x, y, w, h);
  rect(c, face, x + 1, y, w - 1, h - 1);
  rect(c, light, x + 1, y, w - 1, 1);
}

function flower(c, x, y) {
  rect(c, cream[0], x - 2, y - 1, 5, 2);
  rect(c, cream[0], x - 1, y - 2, 2, 4);
  rect(c, gold[0], x - .6, y - .8, 1.7);
}

// Local origin at the chin. Friends on the near arc are seen from behind.
function head(c, p, time) {
  const { skin, hair, style, x, y } = p;
  const side = Math.abs(x) > 45;
  const back = y >= 16;
  c.save();
  c.scale(x > 0 ? -1 : 1, 1);
  c.rotate(.065 * sin(time * 3.1 + x) + (x ? .045 : 0));
  block(c, hair, -6, -12, 12, 12);
  if (back) {
    rect(c, skin[0], 5, -5, 2, 3);
    block(c, hair, -5, -13, 9, 2);
    rect(c, hair[1], -5, -2, 3, 3);
    if (style === 'puff') {
      block(c, hair, -5, -17, 9, 5);
      block(c, hair, -7, -16, 4, 4);
      block(c, hair, 1, -16, 5, 4);
      rect(c, gold[0], -6, -11, 12, 2);
      flower(c, 4, -10);
    } else if (style === 'braid') {
      block(c, hair, -5, -4, 10, 5);
      for (let i = 0; i < 4; i++) block(c, flax, i % 2 - 3, i * 2 - 1, 4, 3);
      block(c, red, -4, -2, 7, 3);
    } else {
      rect(c, hair[2], -5, -10, 4, 1);
      rect(c, hair[1], 3, -4, 2, 5);
    }
    c.restore();
    return;
  }

  const left = side ? 0 : -4.7;
  block(c, skin, left, -9, 6.6 - left, 9);
  rect(c, skin[0], left - 1.3, -5, 2.7, 3);
  rect(c, hair[0], left, -9, 2, 2);
  const blink = (time + x * .49 + 30) % 4.1 < .14;
  for (const eye of side ? [3.6] : [-2.6, 3.4]) {
    if (!blink) rect(c, '#fff6e3', eye - .55, -6.3, 2.45, 2.25);
    rect(c, '#201d33', eye, blink ? -5 : -6.3, 1.9, blink ? .8 : 2.3);
    rect(c, '#f4555473', eye - .5, -3.6, 2.3, 1.2);
  }
  const mouth = side ? 4 : .15;
  rect(c, '#62233a', mouth, -2.9, 2.5, 1.2);
  rect(c, '#62233a', mouth + 2, -3.5, .9, 1);
  if (!side) rect(c, '#62233a', mouth - .7, -3.5, 1, 1);
  if (style === 'flowers') {
    block(c, copper, -7, -9, 3, 12);
    rect(c, jade[0], -6, -11, 12, 1.6);
    flower(c, -4, -10);
    flower(c, 2, -11);
  } else if (style === 'curls') {
    for (const [x, y] of [[-7, -11], [-5, -14], [0, -14], [3, -12], [-2, -12]]) block(c, dark, x, y, 5, 5);
  } else if (style === 'buns') {
    for (const sign of [-1, 1]) {
      block(c, dark, sign * 6 - 2.5, -15, 5, 5);
      rect(c, red[0], sign * 6 - 2, -11, 4, 2);
      rect(c, gold[0], sign * 7 - 1, -10, 1.6, 3);
    }
    rect(c, dark[0], -4, -10, 9, 2);
    rect(c, dark[0], 1, -9, 1.4, 2);
  } else if (style === 'turban') {
    block(c, blue, -5, -15, 10, 4);
    block(c, blue, -7, -13, 14, 5);
    rect(c, blue[2], -5, -11, 5, 1);
    rect(c, gold[0], 0, -11, 2, 3);
  } else if (style === 'scarf') {
    block(c, violet, -7, -10, 6, 13);
    block(c, violet, -4, -13, 9, 4);
    rect(c, gold[2], -2, -10, 1, 9);
    rect(c, gold[2], -2, -10, 8, 1);
  } else {
    block(c, dark, -3, -13, 10, 4);
    rect(c, dark[0], 1, -10, 2, 3);
    rect(c, red[0], -6, -9, 6, 1.5);
  }
  c.restore();
}

function dancer(c, p, time) {
  const { x, y, coat, style, sway, lift, step } = p;
  c.save();
  c.translate(x, y);
  for (const sign of [-1, 1]) {
    const up = Math.max(0, sign * step) * 1.6;
    const leg = sign * 2.6 - 1.6 + up * sign * .45;
    block(c, dark, leg, -7 - up, 3.3, 6);
    block(c, boots, leg - .6, -2.6 - up, 4.6, 2.6);
  }
  c.translate(sway, -lift);
  block(c, coat, -4.6, -13, 9.2, 9.7);
  if (['flowers', 'buns', 'scarf', 'braid', 'puff'].includes(style)) block(c, coat, -6, -7, 12, 4);
  if (style === 'weave' || style === 'sash') {
    rect(c, style === 'sash' ? red[0] : gold[0], -5, -10, 10, 2.8);
    for (let i = 0; i < 5; i++) rect(c, cream[0], -5 + i * 2, -10.6 + i % 2 * 2, 2);
    if (style === 'weave') rect(c, '#772743', -4.6, -5.7, 9.2, 1.5);
  } else {
    rect(c, style === 'curls' ? jade[1] : gold[2], -4.7, -6, 9.4, 1.1);
    rect(c, style === 'curls' ? red[0] : cream[0], -2, -13, 4, 2);
    if (style === 'buns' || style === 'turban') {
      for (const y of [-10, -8]) rect(c, gold[2], 0, y, 2.4, 1);
    }
  }
  c.translate(0, -12.6);
  head(c, p, time);
  c.restore();
}

// Each pair shares one hand position, including during the high part of the step.
function link(c, a, b, time) {
  const hx = (a.x + a.sway + b.x + b.sway) / 2;
  const hy = (a.y + b.y) / 2 - 12 - 3.4 * cos(3.1 * time + hx * .02);
  for (const p of [a, b]) {
    const x = p.x + p.sway + 3 * Math.sign(hx - p.x);
    const y = p.y - 11 - p.lift;
    const length = Math.hypot(hx - x, hy - y);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(hy - y, hx - x));
    block(c, p.skin, 0, -1.5, length + .4, 3.1);
    block(c, p.coat, -1, -2, length * .63 + 1, 4.3);
    rect(c, cream[0], length * .63 - 1, -1.9, 1, 3.6);
    block(c, p.skin, length - 2, -1.8, 2.7, 3.6);
    c.restore();
  }
}

function heart(c, time) {
  c.save();
  c.translate(0, -47 - 1.2 * sin(3.1 * time));
  for (const x of [-4, 1]) rect(c, '#ff5964', x, -4, 3, 2);
  rect(c, '#ff3654', -5, -3, 10, 3);
  for (let w = 4; w > 0; w--) {
    rect(c, '#be2150', -w, 4 - w, w * 2, 1.1);
    rect(c, '#fa304c', 1 - w, 4 - w, 2 * w - 1, 1.1);
  }
  rect(c, '#ffefcb', -3.6, -2.8, 1.6);
  c.restore();
}

export function drawCircle(c, time, unit) {
  c.save();
  c.scale(unit, unit);
  const group = dancers.map((p, i) => {
    const beat = 3.1 * time + .23 * sin(i * 2);
    const step = sin(beat);
    c.fillStyle = '#33583f59';
    c.beginPath();
    c.ellipse(p.x, p.y, 7.2, 1.65, 0, 0, PI * 2);
    c.fill();
    return { ...p, step, sway: 1.1 * step, lift: .9 * cos(beat * 2) };
  });
  group.forEach((p, i) => link(c, p, group[(i + 1) % group.length], time));
  for (const p of group) dancer(c, p, time);
  heart(c, time);
  c.restore();
}
