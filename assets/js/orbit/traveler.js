// A small stage in skin-pixel units. The origin is between the traveler's feet.
export const ACTIVITY_SECONDS = 7;

const { sin, cos, PI } = Math;
const wood = ['#ba6d35', '#774128', '#f9be76'];
const leather = ['#75442c', '#422a25', '#a77549'];
const skin = ['#efb18b', '#b87562', '#ffd8ab'];
const coat = ['#343a47', '#1c222f', '#646e79'];
const sleeve = ['#424957', '#242c39', '#606a76'];
const pants = ['#384055', '#222839', '#525b71'];
const boot = ['#2a2831', '#1d1922', '#494652'];
const hair = ['#232530', '#131722', '#4b4951'];

function rect(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function polygon(c, color, ...points) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fill();
}

function oval(c, color, x, y, rx, ry) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
  c.fill();
}

function shadow(c, x, w) {
  oval(c, 'rgba(22,42,54,.19)', x - 1, .15, w, 1.45);
  oval(c, 'rgba(20,31,31,.24)', x, 0, w * .75, .87);
}

// Three visible faces, lit from above right. The left face recedes into the page.
function block(c, x, y, w, h, d, [front, side, top]) {
  const rise = d * .21;
  polygon(c, side, x - d, y - rise, x + .1, y, x + .1, y + h, x - d, y + h - rise);
  polygon(c, top, x - d, y - rise, x + w - d, y - rise, x + w, y + .1, x, y + .1);
  rect(c, front, x, y, w, h);
}

function bar(c, x, y, endX, endY, width, colors) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(x - endX, endY - y));
  block(c, -width * .18, 0, width * .68, Math.hypot(endX - x, endY - y), width * .32, colors);
  c.restore();
}

function head(c, t, x, y, tilt) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(1, 1.1);
  // Weidong's swept-back hair, high forehead and long side locks.
  block(c, -2.3, -7.6, 8.9, 7.6, 3.6, skin);
  rect(c, '#ffc79f', -1.4, -6.5, 8, 5.5);
  rect(c, '#ffd8ad', 4.25, -6.55, 2, 1.6);
  rect(c, '#ffe0b5', 6.15, -5.4, .45, 4.75);
  rect(c, '#ea9c7c', -2.3, -2.7, 1.35, 2.35);
  rect(c, '#e69d7f', -1.25, -2.5, 1.65, .55);
  rect(c, '#f1ab8b', 4.6, -2.55, 1.55, .55);
  block(c, -2.7, -8.2, 9.5, 1.85, 3.8, hair);
  block(c, -.45, -8.95, 6.25, 1.3, 3.35, hair);
  rect(c, '#393844', .4, -8.95, 4.5, .45);
  rect(c, '#141a25', -.45, -6.85, 5.65, .54);
  rect(c, '#3d3a42', 5.8, -8.2, 1, 1.3);
  rect(c, hair[0], 5.95, -6.55, .85, 1.45);
  block(c, -2.7, -7.45, 1.9, 1.6, 3.9, hair);
  rect(c, hair[1], -6.6, -7, 4.45, 4.15);
  rect(c, hair[0], -6.3, -6.7, 1.4, 2.5);
  rect(c, hair[1], -6.27, -4, 1.6, 2.8);
  rect(c, hair[0], -5.96, -2, 1.2, 1.45);
  rect(c, hair[0], -2.72, -6.6, 1.25, 2.65);
  block(c, -4.13, -3.8, 1.35, 1.95, .75, skin);
  rect(c, '#c67c67', -3.95, -3.32, .77, .87);
  rect(c, '#df9273', 1.92, -2.7, 1.1, .55);
  rect(c, '#ffdbaf', 2.42, -3.04, .6, .4);
  rect(c, '#9d5146', 1.28, -1.38, 2.32, .47);
  rect(c, '#b36452', 3.6, -1.62, .46, .45);
  const blink = (t + .49) % 3.2 < .14;
  for (const eye of [-1.05, 3.42]) {
    rect(c, '#4a3432', eye, -4.85, 2.2, .45);
    if (blink) rect(c, '#392930', eye, -3.35, 2.1, .32);
    else {
      const iris = eye + (eye < 0 ? .78 : .46);
      rect(c, '#fff9e9', eye, -3.93, 2.14, 1);
      rect(c, '#2b2227', iris, -4, 1.18, 1.16);
      rect(c, '#805441', iris, -3.17, 1.18, .33);
      rect(c, '#fff7df', iris + .7, -3.96, .35, .34);
    }
  }
  c.restore();
}

// The shoulder and wrist constrain two rigid segments. Bend the elbow toward the ground.
function arm(c, x, y, handX, handY, bend = 1) {
  const dx = handX - x;
  const dy = handY - y;
  const length = Math.max(.1, Math.hypot(dx, dy));
  const elbow = Math.min(2.65, Math.sqrt(Math.max(0, 24 - length * length / 4))) * bend;
  const bx = x + dx * .5 - dy / length * elbow;
  const by = y + dy * .5 + dx / length * elbow;
  bar(c, x - (bx - x) * .25, y - (by - y) * .25, bx, by, 4.15, coat);
  bar(c, bx - (handX - bx) * .16, by - (handY - by) * .16, handX, handY, 3.85, sleeve);
  block(c, handX - .75, handY - 1.26, 2.6, 2.9, 1, skin);
}

function leg(c, x, y, footX, footY, bend = 0) {
  const kneeX = (x + footX) * .5 + bend;
  const kneeY = (y + footY) * .5;
  bar(c, kneeX, kneeY - .7, footX, footY - 1.3, 4.3, pants);
  bar(c, x, y - .4, kneeX, kneeY + .6, 4.35, pants);
  block(c, footX - .78, footY - 2.7, 3.95, 2.65, 1.6, boot);
  rect(c, '#292536', footX - .78, footY - .58, 3.95, .55);
}

function body(c, t, y, tilt, lean = 0) {
  c.save();
  c.translate(0, y);
  c.rotate(lean);
  // Charcoal overcoat, waistcoat and cream collar from the Edinburgh photo.
  block(c, -2.8, -11.3, 7.75, 13.7, 2.3, coat);
  rect(c, '#252735', -.42, -10.7, 3.55, 11.9);
  rect(c, '#191f2d', .9, -6.55, .86, 8.95);
  rect(c, '#515868', -2.85, -11, 2.3, 2.25);
  rect(c, '#555d69', 3.1, -11.15, 2.3, 2.2);
  for (let i = 0; i < 3; i++) {
    rect(c, '#444c5c', -1.85 + i * .55, -9 + i * 1.3, 1.6, 1.4);
    rect(c, '#505866', 2.8 - i * .55, -9 + i * 1.3, 1.56, 1.4);
    rect(c, '#c5996e', .07, -5.2 + i * 3, .6, .62);
  }
  rect(c, '#ebd0ad', -.45, -11.3, 3.56, 1.85);
  rect(c, '#dfbe9b', .76, -10.2, 1.28, 2.95);
  rect(c, '#fff1d5', -.1, -10.45, 1.24, 1.6);
  rect(c, '#fff1d5', 1.71, -10.45, 1.13, 1.6);
  rect(c, '#e8e4d8', 3.92, -10.1, .97, .48);
  head(c, t, 0, -11.05 + .13 * sin(t * 3.3), tilt);
  c.restore();
}

function standing(c, t, tilt, farX, farY, lean = 0) {
  shadow(c, 0, 8);
  leg(c, 2, -12, 2.75, -.8);
  leg(c, -2, -11.8, -3, 0);
  arm(c, 4, -21, farX, farY, -1);
  body(c, t, -11.6, tilt, lean);
}

const treePositions = [16, 21, 14, 19];
const peaks = [2, 3, 4, 5, 4, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2];

function painting(c, t) {
  shadow(c, 20, 10);
  bar(c, 21, -26, 28, -.9, 1.7, wood);
  bar(c, 21, -29, 14, 0, 1.8, wood);
  bar(c, 21, -29, 26, 0, 1.8, wood);
  block(c, 20, -30, 2.1, 18, .8, wood);
  block(c, 12, -27, 17, 13.9, 1, ['#fff5d9', '#be8c5c', '#fffef4']);
  rect(c, '#72c5eb', 13, -26, 15, 12);
  rect(c, '#ffdd8c', 23, -25, 3, 3);
  rect(c, '#fff4d0', 14, -24, 4, 1);
  rect(c, '#fff4d0', 15, -25, 2, 1);
  for (let i = 0; i < peaks.length; i++) {
    const h = peaks[i];
    rect(c, '#507bbb', i + 13, -16 - h, 1.05, h);
    if (h > 4) rect(c, '#fffdf0', i + 13, -16 - h, 1.05, h - 4);
  }
  rect(c, '#4c9962', 13, -18, 15, 4);
  rect(c, '#95c75b', 13, -16, 15, 2);
  // Draw each tree under the moving brush, lifting it between strokes.
  const progress = t / 1.68;
  const tree = Math.min(3, Math.floor(progress));
  const phase = progress - tree;
  const lift = Math.max(0, Math.min(1, (phase - .65) / .35));
  const stroke = Math.min(1, phase / .65);
  const next = treePositions[(tree + 1) % treePositions.length];
  const x = treePositions[tree] + .4 + (next - treePositions[tree]) * lift + sin(4 * PI * stroke);
  const y = -21 + 5 * (stroke - lift) - 2 * sin(lift * PI);
  for (let i = 0; i <= tree; i++) {
    const treeX = treePositions[i];
    const h = i < tree ? 5 : 5 * stroke;
    rect(c, '#175b57', treeX, -21, 1, h);
    if (h > 1) rect(c, '#236b53', treeX - 1, -20, 3, Math.min(3, h - 1));
    if (h > 4.9) rect(c, '#ffdd8c', treeX + .5, -15.8, .8, .8);
  }
  block(c, 11, -13.3, 19, 1.5, 1, wood);
  standing(c, t, .05 * sin(t * 4), 7.6, -12.6, .03 + .014 * (x - 14));
  // A palette in one hand and a long brush in the other.
  oval(c, '#8a4831', 9, -12.6, 4.5, 1.75);
  oval(c, '#ffd392', 9, -13.1, 4.5, 1.65);
  for (const [i, color] of ['#f24a39', '#ffc21e', '#168d68', '#237dd0'].entries()) {
    rect(c, color, 5.8 + i * 1.75, -13.85, 1.45, 1.15);
  }
  const hand = 5.65 + (x - 15.6) * .3;
  const palm = -17.2 + (y + 20) * .53;
  arm(c, -3.9 + .18 * (x - 14), -21.1, hand, palm);
  bar(c, hand - 1.1, palm + .25, x, y, .9, leather);
  bar(c, x + .19 * (hand - x), y + .19 * (palm - y), x, y, 1.3, boot);
  rect(c, '#085e59', x - .4, y - .6, 1.45, 1.3);
}

function hiking(c, t) {
  const stride = t * 6;
  const swing = sin(stride);
  const bounce = -.65 * cos(2 * stride);
  const y = -11.1 + bounce;
  shadow(c, 0, 9);
  const near = Math.max(0, cos(stride));
  const far = Math.max(0, -cos(stride));
  leg(c, 1.7, y, 1.7 - 5 * swing, -.7 - 2.9 * far, far * 2);
  leg(c, -1.7, y, -1.7 + 5 * swing, -2.9 * near, near * 2);
  arm(c, 4, y - 9.4, 5.5 + 4 * swing, y - 1.4, -1);
  // Bound bedroll and leather pack.
  c.save();
  c.translate(-5, y + .27 * sin(stride * 2));
  c.rotate(.12);
  block(c, -3, -11, 5.2, 10, 3, wood);
  block(c, -3, -11, 5.4, 3.4, 3.4, leather);
  block(c, -5.6, -8, 2.2, 5.7, 1.7, wood);
  rect(c, '#ffe082', -5.3, -7, 1.25, 1.5);
  block(c, -4.4, -14, 6.7, 3.3, 2.1, ['#73984e', '#33594c', '#acc36e']);
  rect(c, '#67412d', -2.6, -14, 1.35, 3.35);
  c.restore();
  body(c, t, y, -.22 + .12 * sin(t * 2.1), .12);
  const gripX = 2.5 - 4.2 * swing;
  const gripY = y - 3.7 - 1.7 * Math.max(0, -swing);
  arm(c, -2.8, y - 9.6, gripX, gripY);
  bar(c, gripX + 1.35, gripY - 3.4, gripX - .9 - 2.5 * swing, -.15 - 2.7 * far, 1.05, wood);
  block(c, gripX + 1.1, gripY - 3.5, 1, 2.5, .7, leather);
}

function cooking(c, t) {
  shadow(c, 16, 9);
  const stove = ['#435268', '#263244', '#8494a1'];
  block(c, 11, -5.8, 12.5, 5.6, 3, stove);
  rect(c, '#381d31', 12, -4.7, 10.5, 3.7);
  for (let i = 0; i < 5; i++) {
    const h = 2.5 + .93 * sin(12 * t + i * 2);
    rect(c, '#ff6b28', 12.3 + i * 2, -1 - h, 1.85, h);
    rect(c, '#ffd261', 12.4 + i * 2, -.95 - h * .6, 1.5, h * .6);
  }
  const copper = ['#c85332', '#7c3132', '#ffb16b'];
  block(c, 11, -12.4, 11.7, 6.7, 2.6, copper);
  rect(c, '#f48847', 18, -11, 2, 4.75);
  block(c, 6, -11.5, 3.4, 1.7, 1, boot);
  block(c, 22.6, -11.5, 4.2, 1.7, 1, boot);
  block(c, 10, -13.5, 14, 1.4, 2, stove);
  rect(c, '#ffaa3f', 10.75, -13.63, 11.3, .8);
  for (let i = 0; i < 13; i++) {
    const u = (i / 13 + .63 * t) % 1;
    const x = 13 + i % 3 * 3.4 + u * 2.6 * sin(8 * u + i % 3);
    c.save();
    c.globalAlpha *= .78 * (1 - u * u);
    rect(c, '#fffff5', x, -14 - 11 * u, 1.2 + u, 1.8 + u);
    c.restore();
  }
  standing(c, t, .12 + .06 * sin(t * 4), 6.9, -11.5, .095);
  const stir = t * 4;
  const x = 5.75 + 1.15 * sin(stir);
  const y = -17 + 1.3 * cos(stir);
  arm(c, -3.4, -21, x, y);
  bar(c, x - 2.5, y - 2.7, 15.55 + 3 * sin(stir), -13.25, 1.35, wood);
}

function music(c, t) {
  const beat = t * 9;
  const bob = .52 * sin(beat * .5);
  standing(c, t, -.025 + bob * .26, 11, -16.6 + bob);
  // Guitar body, fretboard and strings share the same rocking transform.
  c.save();
  c.translate(2, -13.4 + bob);
  c.rotate(-.4 + .035 * cos(beat * .5));
  block(c, 3, -1.1, 13, 2.6, .85, leather);
  for (let i = 0; i < 5; i++) rect(c, '#cc996e', 6 + i * 1.85, -1, .27, 2.3);
  block(c, 15.8, -1.65, 4, 3.65, .7, wood);
  for (let i = 0; i < 3; i++) {
    rect(c, '#f7d588', 16 + i * 1.3, -2.2, .8, .8);
    rect(c, '#f7d588', 16 + i * 1.3, 1.8, .8, .8);
  }
  const spruce = ['#f7ad49', '#994329', '#ffdf87'];
  block(c, -4, -4.65, 6.8, 9.6, 1.3, spruce);
  block(c, -5.4, -3.5, 2.8, 7.2, 1.1, spruce);
  block(c, 1.6, -3.5, 4.5, 7.2, .7, spruce);
  rect(c, '#f7ad49', -4, -3, 7, 6);
  rect(c, '#663b2a', -3.4, -1.9, 1, 4);
  oval(c, '#663b2a', 2.7, 0, 1.9, 2.1);
  oval(c, '#311e28', 2.7, 0, 1.5, 1.7);
  for (let j = -1; j <= 1; j++) rect(c, '#ffedb5', -2.6, j * .55, 20, .17);
  block(c, 10 + .7 * cos(beat / 4), -.65, 2.4, 2.9, .7, skin);
  c.restore();
  arm(c, -4.15, -21.6, 1.55 + .5 * cos(beat), -13.62 + 1.55 * sin(beat));
  for (let i = 0; i < 2; i++) {
    const u = (t / 2.1 + i / 2) % 1;
    c.save();
    c.globalAlpha *= Math.min(1, 6 * sin(u * PI));
    c.translate(16 + 7.5 * u + 3.1 * sin(u * 9), -21 - 13 * u);
    c.rotate(.2 * sin(10 * u));
    const color = i ? '#385374' : '#29717c';
    rect(c, color, 0, -3.5, .85, 4);
    rect(c, color, -1.35, -.2, 2.2, 1.45);
    if (i === 1) {
      rect(c, color, .6, -3.5, 3.6, .95);
      rect(c, color, 3.4, -3.5, .85, 4);
      rect(c, color, 2.05, -.2, 2.2, 1.45);
    } else rect(c, color, .6, -3.5, 1.5, 1.25);
    c.restore();
  }
}

function studying(c, t) {
  shadow(c, 4, 15);
  block(c, -5, -8, 9, 8, 4, wood);
  rect(c, '#905031', -3, -7, 1.5, 7);
  rect(c, '#a6592e', .5, -7, 1, 6);
  block(c, -6, -9.6, 11, 2, 4, wood);
  shadow(c, -11, 6.2);
  const colors = ['#8a3140', '#32745c', '#376790'];
  for (let i = 0; i < colors.length; i++) {
    const x = -14 + i % 2;
    const y = -2 - 2 * i;
    block(c, x, y, 8, 2, 1.55, [colors[i], '#483545', '#b78765']);
    rect(c, '#ffeaba', x + 1, y + .42, 7, 1.16);
  }
  for (let i = 0; i < 2; i++) {
    const x = 11.6 - i * 5;
    const y = -.8 + i * .8;
    bar(c, x, y - 8.8, x, y - 2, 4.3, pants);
    block(c, x - .78, y - 2.7, 3.95, 2.65, 1.6, boot);
    bar(c, 1.8 - i * 4, y - 9.5, x + 2, y - 8.5, 4.3, pants);
  }
  arm(c, 4.7, -20, 13.4, -15);
  body(c, t, -10.5, .14 + .07 * sin(t * 3), .08);
  // Turn a page from right to left, tilting around the book's spine.
  c.save();
  c.translate(10, -12.5 + .34 * cos(2 * t));
  const cover = ['#9c3b2e', '#782832', '#e99357'];
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.transform(1, -.28, 0, 1, 0, 0);
    block(c, 0, -5.2, 6.4, 6.1, .6, cover);
    rect(c, '#fff3cd', 0, -5.85, 6, 5.75);
    for (let line = 0; line < 3; line++) rect(c, '#b28863', 1, -4.85 + 1.4 * line, 4 - line % 2, .5);
    c.restore();
  }
  const page = Math.min(1, (t % 2.5) * 1.3) * PI;
  if (page < PI) {
    const edge = 6 * cos(page);
    const lift = -1.7 - 4 * sin(page);
    polygon(c, '#f8dfab', 0, -5.85, edge, lift - 5.85, edge, lift, 0, 0);
  }
  c.restore();
  arm(c, -3.6, -20.2, 4.7, -13.9);
}

function resting(c, t) {
  c.save();
  c.translate(6, 0);
  shadow(c, -8, 18);
  for (let i = 0; i < 2; i++) {
    const rise = 1.5 * (1 + sin(t * 2.7 + i * PI));
    const y = -4 + i * 1.5;
    bar(c, -21, y - rise, -10, y, 4.3, pants);
    block(c, -22, y - rise - 2, 2.8, 4, 1, boot);
  }
  block(c, -12.5, -5.6 - .19 * sin(t * 3), 13, 5.4, 2.2, coat);
  head(c, t, 3.8, -.38 + .18 * sin(t * 3), -.03 - .075 * sin(t * 1.5));
  block(c, -12, -3.2, 2.5, 3.1, 1, skin);
  bar(c, -10, -2, -1.7, -2, 4, sleeve);
  c.restore();
}

const activities = [painting, hiking, cooking, music, studying, resting];
export const ACTIVITY_COUNT = activities.length;

export function drawTraveler(ctx, time, height) {
  // A short shrink and bounce back before the next activity fully settles.
  const transition = .24;
  const index = Math.floor((time + transition) / ACTIVITY_SECONDS) % ACTIVITY_COUNT;
  const phase = (time + transition) % ACTIVITY_SECONDS;
  const lift = Math.max(0, 1 - Math.min(phase, ACTIVITY_SECONDS - phase) / transition);
  const unit = height / 33 * (1 - lift * lift);
  ctx.save();
  ctx.scale(unit, unit);
  if (unit > 0) activities[index](ctx, Math.max(0, phase - transition));
  ctx.restore();
}
