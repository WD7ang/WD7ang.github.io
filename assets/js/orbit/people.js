// Dance clockwise, facing the center of the meadow.
const lapSeconds = 27;
const { sin, cos, PI } = Math;

// Palette order: front, shaded edge, sunlit edge.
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
  { skin: ['#ffcead', '#cb7665', '#ffe9ce'], coat: blue, hair: copper, style: 'flowers' },
  { skin: ['#955335', '#5e3030', '#d88b59'], coat: gold, hair: dark, style: 'curls' },
  { skin: ['#ffd095', '#cb7453', '#ffe3b8'], coat: red, hair: dark, style: 'buns' },
  { skin: ['#ae603c', '#753a35', '#e89457'], coat: jade, hair: blue, style: 'turban' },
  { skin: ['#e1a06a', '#995037', '#ffc38b'], coat: violet, hair: violet, style: 'scarf' },
  { skin: ['#fbc399', '#c46b53', '#ffe7bd'], coat: blue, hair: flax, style: 'braid' },
  { skin: ['#bc7149', '#884338', '#fba45c'], coat: red, hair: dark, style: 'weave' },
  { skin: ['#804332', '#542732', '#bf7146'], coat: jade, hair: dark, style: 'puff' },
  { skin: ['#f4af79', '#ad5f46', '#ffd295'], coat: cream, hair: dark, style: 'sash' }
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

// Project the face across the head as it turns. The same hair and headwear
// stay visible from both sides, including when the face is out of view.
function head(c, p) {
  const { skin, hair, style, front, turn, beat, blink } = p;
  const yaw = Math.atan2(turn, front);
  const offset = 3.9 * yaw + .16 * yaw ** 3;
  c.save();
  c.rotate(.065 * sin(beat) + .08 * turn);
  block(c, hair, -6, -12, 12, 12);
  block(c, hair, -5, -13, 10, 2);
  if (style === 'flowers' || style === 'scarf') {
    block(c, hair, -6.5, -10, 13, 12);
  }
  if (style === 'braid' && front < .7) {
    c.save();
    c.scale(1, Math.min(1, .7 - front));
    const tail = 5.2 * turn;
    for (let i = 0; i < 4; i++) block(c, flax, tail + i % 2 - 2.5, i * 2 - 1, 4, 3);
    block(c, red, tail - 3.5, -2, 7, 3);
    c.restore();
  }

  const left = Math.max(-6, offset - 5.6);
  const right = Math.min(6, offset + 5.6);
  if (right > left) {
    // Clip the eyes, fringe and smile at the cheek, so the profile changes
    // continuously from two visible eyes to one and then to the back.
    c.save();
    c.beginPath();
    c.rect(left, -10, right - left, 10);
    c.clip();
    block(c, skin, left, -9, Math.max(1, right - left), 9);
    c.translate(offset, 0);
    for (const eye of [-3, 3]) {
      if (!blink) rect(c, '#fff6e3', eye - 1.2, -6.3, 2.4, 2.25);
      rect(c, '#201d33', eye - .9 + .3 * turn, blink ? -5 : -6.3, 1.8, blink ? .8 : 2.3);
      rect(c, '#f4555473', eye - 1.2, -3.6, 2.4, 1.2);
    }
    rect(c, '#62233a', -1.3, -2.9, 2.6, 1.2);
    for (const x of [-2, 1.1]) rect(c, '#62233a', x, -3.5, .9, 1);
    if (style === 'buns' || style === 'weave') {
      rect(c, hair[0], -5, -10, 10, 2);
      rect(c, hair[0], 1, -9, 1.5, 2);
    } else if (style === 'braid' || style === 'flowers') {
      rect(c, hair[0], -5, -9, 4, 2);
      rect(c, hair[0], -2, -9, 3, 1);
    }
    c.restore();
    if (style !== 'scarf') {
      const ear = Math.min(2, right - left);
      if (left > -6) rect(c, skin[0], left - ear / 2, -5, ear, 2.5);
      if (right < 6) rect(c, skin[0], right - ear / 2, -5, ear, 2.5);
    }
  }

  if (style === 'flowers') {
    rect(c, jade[0], -6, -11, 12, 1.6);
    flower(c, -3, -10);
    flower(c, 2, -11);
  } else if (style === 'curls') {
    for (const [x, y] of [[-7, -11], [-5, -14], [0, -14], [3, -12], [-2, -12]]) block(c, dark, x, y, 5, 5);
  } else if (style === 'buns') {
    for (const sign of [-1, 1]) {
      const x = sign * (3 + 3 * Math.abs(front)) - 1.5 * turn;
      block(c, dark, x - 2.5, -15, 5, 5);
      rect(c, red[0], x - 2, -11, 4, 2);
      rect(c, gold[0], x + sign - 1, -10, 1.6, 3);
    }
  } else if (style === 'turban') {
    block(c, blue, -5, -15, 10, 4);
    block(c, blue, -7, -13, 14, 5);
    rect(c, blue[2], -5, -11, 5, 1);
    if (front > 0) rect(c, gold[0], 6 * turn - front, -11, 2 * front, 3);
  } else if (style === 'scarf') {
    block(c, violet, -5, -13, 10, 4);
    rect(c, gold[2], -6, -10, 12, 1);
    for (const x of [left, right]) {
      if (Math.abs(x) < 6) rect(c, gold[2], x - .5, -10, 1, 10);
    }
  } else if (style === 'puff') {
    block(c, hair, -5, -17, 9, 5);
    block(c, hair, -7, -16, 4, 4);
    block(c, hair, 1, -16, 5, 4);
    rect(c, gold[0], -6, -11, 12, 2);
    flower(c, 4, -10);
  } else if (style === 'sash') {
    block(c, dark, -4, -13, 10, 4);
    rect(c, red[0], -6, -10, 12, 1.5);
  }
  c.restore();
}

function dancer(c, p) {
  const { x, y, coat, style, sway, lift, beat, front, turn } = p;
  for (const hand of p.hands) {
    if (hand.depth <= y) arm(c, p, hand);
  }
  c.save();
  c.translate(x, y);
  // Alternate the leading foot. As the path bends, a sideways step becomes
  // a step in depth, and the foot nearer the viewer is painted last.
  for (const sign of turn > 0 ? [1, -1] : [-1, 1]) {
    const up = Math.max(0, sign * cos(beat)) * 1.9;
    const reach = sign * (3.2 + 1.55 * sin(beat));
    const leg = reach * front + up * turn * 1.35 - 1.6;
    const sole = -reach * turn * .48 - up;
    block(c, dark, leg, -7, 3.3, 6 + sole);
    block(c, boots, leg - .65 + .7 * turn, sole - 2.6, 4.6, 2.6);
  }
  c.translate(sway, -lift);
  c.scale(.84 + .16 * Math.abs(front), 1);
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
  c.restore();
  for (const hand of p.hands) {
    if (hand.depth > y) arm(c, p, hand);
  }
  c.save();
  c.translate(x + sway, y - lift - 12.6);
  head(c, p);
  c.restore();
}

// Ease through the broad arcs and round the ends faster. This compensates
// for the shallow projection so heads stay clear of each other at the sides.
function ringAt(slot) {
  const phase = slot * 2 * PI / dancers.length;
  const angle = phase - .27 * sin(2 * phase) + .085 * sin(4 * phase) - .035 * sin(6 * phase);
  const front = cos(angle), turn = -sin(angle);
  return { x: -52 * turn, y: 5.5 - 15.5 * front, front, turn };
}

// Paint each sleeve on its own side of the body, with both partners
// reaching the same point. At the ends one sleeve crosses the chest.
function arm(c, p, hand) {
  const dx = hand.x - p.x - p.sway;
  const x = p.x + p.sway + Math.max(-3, Math.min(3, dx * .6));
  const y = p.y - 11 - p.lift;
  const length = Math.hypot(hand.x - x, hand.y - y);
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(hand.y - y, hand.x - x));
  block(c, p.skin, 0, -1.5, length + .4, 3.1);
  block(c, p.coat, -1, -2, length * .63 + 1, 4.3);
  rect(c, cream[0], length * .63 - 1, -1.9, 1, 3.6);
  block(c, p.skin, length - 2, -1.8, 2.7, 3.6);
  c.restore();
}

function heart(c, beat) {
  c.save();
  c.translate(0, -47 - 1.2 * sin(beat));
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
  // Start with the flower crown and twin buns on the far side.
  const start = (time % lapSeconds) / lapSeconds * dancers.length - 1.5;
  const rhythm = 2 * PI * time / 1.5;
  const group = dancers.map((p, i) => {
    const pose = ringAt(start + i);
    const beat = rhythm + .18 * sin(i * 2);
    const blink = pose.front < .97 && (time + 1.37 * i + .5) % 4.1 < .14;
    const sway = .72 * sin(beat) * pose.front;
    const lift = .72 * cos(beat * 2);
    c.fillStyle = '#33583f59';
    c.beginPath();
    c.ellipse(pose.x, pose.y, 7.2, 1.65, 0, 0, PI * 2);
    c.fill();
    return { ...p, ...pose, beat, blink, sway, lift, hands: [] };
  });
  // Connect neighbors in their permanent circle order before sorting by depth.
  group.forEach((p, i) => {
    const next = group[(i + 1) % group.length];
    const x = ringAt(start + i + .5).x + (p.sway + next.sway) / 2;
    const depth = (p.y + next.y) / 2;
    const hand = { x, depth, y: depth - 12 - 3.1 * cos(rhythm + x * .02) };
    p.hands.push(hand);
    next.hands.push(hand);
  });
  group.sort((a, b) => a.y - b.y);
  for (const p of group) dancer(c, p);
  heart(c, rhythm);
  c.restore();
}
