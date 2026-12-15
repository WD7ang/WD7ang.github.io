// Palettes are ordered like the traveler's blocks: front, left, top.
const ink = ['#273044', '#171b2c', '#485168'];
const white = ['#fff9ec', '#b6c4d3', '#ffffff'];
const brown = ['#904420', '#542e29', '#c87530'];
const gold = ['#ffbd49', '#d6822d', '#ffe282'];
const cream = ['#ffe1a4', '#da9755', '#fff1c2'];
const { sin, cos } = Math;

function rect(c, color, x, y, w, h = w) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function block(c, [front, side, top], x, y, w, h, d) {
  c.save();
  c.translate(x, y);
  // Shear the left face, then project depth along that same sloping edge.
  c.transform(1, .23, 0, 1, 0, 0);
  rect(c, side, -d, 0, d + .1, h);
  c.transform(1, -.23, -1, 0, 0, 0);
  rect(c, top, 0, 0, w, d);
  c.restore();
  rect(c, front, x, y, w, h);
}

function pivot(c, x, y, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
}

function legs(c, coat, span, length, width, hoof = ink) {
  for (const x of [-span, span]) {
    block(c, [coat[1], coat[1], coat[0]], x - width, -length, width, length - .7, 1);
    block(c, coat, x + .2, -length, width, length, .8);
    block(c, hoof, x, -1.4, width + .5, 1.4, .8);
  }
}

function tail(c, t, x, y, coat, tuft) {
  pivot(c, x, y, .2 + .2 * sin(t * 3) + .34 * Math.max(0, sin(t * 1.2)) ** 8);
  block(c, coat, -.3, 0, 1, 5, .6);
  block(c, tuft, -.6, 4.5, 1.6, 2.5, .7);
  c.restore();
}

function giraffe(c, t) {
  tail(c, t, -6, -15, gold, brown);
  legs(c, cream, 4, 12, 1.6, brown);
  for (const x of [-4, 4]) rect(c, gold[1], x + .2, -10, 1.6, 2);
  block(c, gold, -4.5, -16, 11, 6, 2.4);
  for (const [x, y] of [[-4, -15], [-1, -13], [2, -15.8], [3.7, -12.8]]) {
    rect(c, brown[0], x, y, 2.3, 2.2);
  }
  pivot(c, 4.6, -14.5, .15 + .06 * sin(t * 1.4));
  block(c, brown, -1.7, -11, 1.5, 11, .8);
  block(c, gold, -.5, -11, 3, 11, 1);
  for (let i = 0; i < 3; i++) rect(c, brown[0], (i % 2) - .5, -9 + i * 3.4, 1.8, 2);
  pivot(c, 1, -10, -.17 + .33 * Math.max(0, sin(t * 1.3)) ** 4);
  for (const x of [-1.5, 1.3]) {
    block(c, brown, x, -5.1, 1.2, 2.7, .5);
    block(c, gold, x * 2, -3.4, 2.3, 1.6, .6);
  }
  block(c, gold, -1.2, -3, 5.3, 5, 1.5);
  rect(c, ink[1], .4, -1.8, 1.5);
  block(c, cream, 2.3, -.1, 4, 2.7, 1);
  rect(c, brown[0], 5, .5, .9);
  c.restore();
  c.restore();
}

function elephant(c, t) {
  const gray = ['#909fbc', '#586986', '#c0cde1'];
  const ear = ['#7886aa', '#526282', '#a9bad5'];
  tail(c, t, -10, -15, gray, ink);
  legs(c, gray, 5.5, 8, 3.4, gray);
  for (const x of [-5.5, 5.5]) rect(c, '#d1d6e0', x + .5, -1.1, 2.7, 1.1);
  block(c, gray, -6, -16.5, 14, 11, 4.5);
  pivot(c, 7, -13, .04 * sin(t * 1.9));
  block(c, gray, 1, -5, 7, 9, 3);
  rect(c, ink[1], 4.6, -.7, 1.6);
  pivot(c, 2.6, -2, .04 + .16 * Math.max(0, sin(t * 2)) ** 4);
  block(c, ear, -6, -3.4, 7, 9.5, 1.6);
  rect(c, '#a49ab1', -4.6, -1.9, 4, 6);
  c.restore();
  pivot(c, 6.9, 2, -.13 + .17 * sin(t * 1.8));
  block(c, gray, -.9, 0, 2.8, 5.6, .9);
  c.translate(.4, 5);
  c.rotate(-.35 - .7 * Math.max(0, cos(t * 1.8)));
  block(c, gray, -.8, -.5, 2.2, 4.1, .8);
  block(c, gray, .6, 1.7, 2.3, 1.9, .6);
  c.restore();
  block(c, white, 3.4, 3, 1.8, 2.8, .7);
  rect(c, white[0], 4, 4.1, 3.5, 1.7);
  c.restore();
}

function zebra(c, t) {
  tail(c, t, -8, -13, ink, ink);
  legs(c, white, 4.2, 8.5, 1.7);
  block(c, white, -5.5, -14, 12, 7.5, 3);
  for (let i = 0; i < 4; i++) {
    rect(c, ink[0], -5.5 + i * 3.3, -14, 1.6, 7.5 - i % 2 * 2);
  }
  pivot(c, 4.4, -11, .32 + 1.84 * Math.max(0, sin(t * .98)) ** 4);
  block(c, ink, -2.7, -7.8, 2.4, 8.4, 1);
  block(c, white, -.5, -7, 4, 9, 1.6);
  for (const y of [-4.5, -1]) rect(c, ink[0], -.5, y, 4, 1.5);
  for (const x of [-.7, 2.6]) block(c, ink, x, -10.7, 1.5, 3, .5);
  block(c, white, .3, -8.3, 5, 5, 1.7);
  rect(c, ink[1], 2, -7, 1.5);
  block(c, ink, 4.1, -6.2, 3.5, 3.6, 1.3);
  c.restore();
}

function panda(c, t) {
  legs(c, ink, 4, 7, 3);
  block(c, ink, -5.5, -13, 13, 8.7, 3.4);
  block(c, white, -4.5, -13.3, 7.5, 9, 3.6);
  block(c, white, -8, -8.7, 2, 2.4, 1.5);
  pivot(c, 6, -10, .06 * sin(1.8 * t) + .22 * Math.max(0, cos(t * 1.1)) ** 6);
  for (const x of [-5, 3.3]) block(c, ink, x, -8, 3.6, 3.7, 1.2);
  block(c, white, -3.2, -5.5, 10, 9, 2.7);
  for (const x of [-2.5, 3.8]) {
    rect(c, ink[0], x, -2.9, 2.6, 3.4);
    rect(c, '#ffffff', x + 1.1, -2.4, .9);
  }
  block(c, white, .5, -.1, 3.7, 3, .9);
  rect(c, ink[1], 1.4, .1, 2, 1.4);
  c.restore();
}

function camel(c, t) {
  const sand = ['#dc914c', '#9d5732', '#ffc476'];
  tail(c, t, -9.5, -13, sand, brown);
  legs(c, sand, 5.3, 10, 1.9, brown);
  block(c, sand, -6.5, -14, 14, 6.2, 3.5);
  for (const x of [-6, 1.6]) {
    block(c, sand, x, -16.8, 5, 3, 1.7);
    block(c, sand, x + 1, -18.7, 3, 2.2, 1.2);
  }
  rect(c, '#bd703c', -6.5, -9.4, 14, 1.6);
  pivot(c, 7, -11, .28 + .09 * sin(1.1 * t));
  block(c, sand, -.5, -8.8, 4, 10.5, 1.5);
  pivot(c, 1, -8.4, -.28 + .14 * sin(2.2 * t));
  block(c, brown, -.9, -3.7, 1.5, 2.4, .7);
  block(c, sand, -.4, -2.4, 5, 4.6, 1.6);
  rect(c, ink[1], 1.5, -1.3, 1.5);
  block(c, cream, 3.6, -.1, 4.1, 2.7, 1);
  rect(c, brown[1], 6.2, .3, 1);
  c.restore();
  c.restore();
}

function penguin(c, t) {
  const orange = ['#ffac35', '#ca5527', '#ffda69'];
  for (const x of [-3, 1.6]) block(c, orange, x, -1.6, 4.5, 1.6, 1.2);
  pivot(c, 0, -1.3, .05 * sin(t * 2.1));
  block(c, ink, -2.5, -11, 7.4, 11, 2.8);
  rect(c, white[0], -1.8, -9.5, 6.4, 9);
  pivot(c, -3.6, -9.4, .31 + .76 * Math.max(0, sin(t * 2.6)) ** 6);
  block(c, ink, -.5, -.5, 2.6, 7.5, 1);
  c.restore();
  pivot(c, 1, -10, -.22 * Math.max(0, sin(t * 1.4)) ** 4);
  block(c, ink, -3.6, -6, 7.6, 7.5, 2.3);
  rect(c, white[0], -2, -3.7, 6, 5);
  rect(c, ink[1], -.5, -3.1, 1.6);
  block(c, orange, 3.2, -1.6, 3.6, 2.2, 1);
  c.restore();
  c.restore();
}

function sheep(c, t) {
  const wool = ['#fff5df', '#c9bfb2', '#fffff6'];
  const face = ['#675052', '#362b3a', '#937466'];
  legs(c, face, 4, 6, 1.8);
  block(c, wool, -5.5, -13, 12.5, 8, 3);
  block(c, wool, -4, -14.7, 9, 2.5, 2.3);
  block(c, wool, -4.5, -7, 10.5, 3.6, 2);
  block(c, wool, -7, -9.5, 2.4, 3.5, 2.9);
  const graze = Math.max(0, cos(t * 1.2)) ** 4;
  pivot(c, 6.2, -9 + graze * 2.3, .06 * sin(t * 3) + 1.03 * graze);
  block(c, face, -.4, -3.4, 6, 7, 2.3);
  block(c, face, -3.4, -3.1, 3.6, 2.4, 1.3);
  block(c, wool, -1, -5.5, 7.1, 3.3, 2.3);
  rect(c, white[0], 1, -1.8, 2);
  rect(c, ink[1], 2, -1.8, 1.3, 2);
  rect(c, '#e9a18b', 3, 1.3, 2.6, 1.6);
  c.restore();
}

function whale(c, t) {
  const blue = ['#4166a4', '#243e74', '#779edd'];
  const splash = '#c5f5ff';
  const bob = .5 * sin(t * 2.2);
  pivot(c, -6, -3, .34 + .14 * cos(t * 2.2));
  block(c, blue, -8, -1.8, 9, 4.3, 1.4);
  block(c, blue, -8.5, -5, 4, 4.5, 1);
  block(c, blue, -11, -7, 4, 3.5, 1);
  block(c, blue, -5.4, -7.5, 3.7, 3.5, 1);
  c.restore();
  block(c, blue, -4, -10.5 + bob, 17, 10.5 - bob, 4);
  block(c, blue, -1.5, -12 + bob, 13, 2.1, 3);
  rect(c, '#acdaf3', 2, -2.8 + bob, 11, 2.8 - bob);
  rect(c, '#254376', 10, -3.5 + bob, 3, .8);
  rect(c, ink[1], 8, -6.4 + bob, 1.9);
  rect(c, white[0], 9, -6.3 + bob, .75);
  pivot(c, .7, -5 + bob, -.28 + .15 * sin(t * 2.2));
  block(c, ['#31518a', blue[1], blue[2]], -4, 0, 5, 3, 1.6);
  c.restore();
  rect(c, splash, -9 + bob, -.8, 22, 1);
  rect(c, '#68d5f0', -5 - bob, .5, 10, .7);
  for (let i = 0; i < 24; i++) {
    const age = t % 5.2 - .037 * i;
    if (age < 0 || age > 1) continue;
    const x = 3 + (i % 2 ? 1 : -1) * age * age * (6 + i % 4);
    const y = -12 + bob - (32 + i % 9) * age * (1 - age);
    rect(c, i % 3 ? '#ffffff' : '#72d9ff', x, y, 1.8 - age);
  }
}

const animals = {
  giraffe: [giraffe, 30, 8], elephant: [elephant, 19, 11], zebra: [zebra, 21, 9],
  panda: [panda, 18.5, 10], camel: [camel, 22, 10], penguin: [penguin, 18, 6],
  sheep: [sheep, 15, 9], whale: [whale, 13, 14],
};

// The origin is between the feet, or at the waterline for the whale.
export function drawAnimal(ctx, species, time, height) {
  const [draw, size, radius] = animals[species];
  ctx.save();
  ctx.scale(height / size, height / size);
  ctx.fillStyle = 'rgba(23,47,62,.26)';
  ctx.beginPath();
  ctx.ellipse(-.6, 0, radius, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  draw(ctx, time);
  ctx.restore();
}
