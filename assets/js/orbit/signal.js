// Five columns, seven bits per column. The alphabet doesn't depend on installed fonts.
const runes = [
  [7, 8, 126, 8, 7], [28, 34, 73, 34, 28], [98, 20, 9, 20, 98],
  [12, 18, 125, 18, 12], [63, 68, 17, 68, 63], [15, 80, 55, 16, 15],
  [50, 73, 4, 73, 50], [68, 40, 31, 40, 68], [24, 37, 74, 37, 24],
  [23, 36, 68, 36, 23], [62, 9, 85, 9, 62], [65, 34, 28, 34, 65],
  [3, 68, 63, 68, 3], [31, 32, 77, 32, 31], [6, 15, 30, 15, 6]
];
const palettes = [
  ['#4aa38e', '#86ddb0', '#d6ffbb'],
  ['#8063bb', '#be9bec', '#fddcff'],
  ['#418ac0', '#76d6ee', '#ccfffa']
];

function portrait(ctx, age, variant) {
  const [shade, skin, light] = palettes[variant];
  const ink = '#243951';
  const block = (color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  // Lit top and side of the cube, with two independently blinking antennae.
  for (let i = 0; i < 2; i++) {
    const x = 4 + i * 9;
    block(ink, x, 2, 1, 5);
    block(ink, x - 1, 0, 3, 3);
    block(Math.sin(age * 5 + i) > 0 ? '#fff' : '#ffce64', x, 1, 1, 1);
  }
  block(ink, 2, 5, 15, 14);
  block(ink, 0, 10, 19, 5);
  block(shade, 1, 11, 17, 3);
  block(shade, 3, 6, 13, 12);
  block(light, 3, 6, 13, 2);
  block(skin, 3, 8, 11, 9);
  block(light, 3, 8, 1, 8);
  block(light, 5, 8, 3, 1);
  for (const x of [4, 10]) {
    if ((age + 1.3) % 2.6 < .14) {
      block(ink, x, 12, 3, 1);
    } else {
      block(ink, x, 10, 3, 4);
      block('white', x, 10, 1, 1);
      block('#5381a8', x + 1, 13, 2, 1);
    }
    block('#ffabb0', x, 14, 2, 1);
  }
  block(ink, 8, 14, 2, age < 1.6 && Math.sin(age * 20) > 0 ? 2 : 1);
}

export function drawSignal(ctx, age, id, unit) {
  if (age < 0 || age > 5.5) return;
  const enter = Math.min(1, age / .32);
  const fade = Math.min(1, (5.5 - age) / .4);
  const scale = unit * (1 + (enter - 1) ** 2 * (2.6 * enter - 1)) * fade;
  ctx.save();
  ctx.globalAlpha = enter * fade;
  ctx.scale(scale, scale);
  ctx.translate(-33, -25 + Math.sin(age * 3) * .6);
  portrait(ctx, age, id % palettes.length);

  // A stepped bubble with a little tail. The message types itself out.
  ctx.beginPath();
  const edge = [[23,0],[64,0],[64,2],[66,2],[66,13],[64,13],[64,15],
    [27,15],[27,17],[24,17],[24,19],[21,19],[21,17],[23,17],[23,13],
    [21,13],[21,2],[23,2]];
  for (const [x, y] of edge) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = '#fcfefff5';
  ctx.strokeStyle = '#3e566f';
  ctx.lineWidth = .85;
  ctx.fill();
  ctx.stroke();
  const length = Math.min(6, Math.floor(age * 5));
  for (let j = 0; j < length; j++) {
    const heart = j === 5 && id % 2 === 0;
    const glyph = runes[heart ? 14 : (id * 3 + j * 5 + 3) % 14];
    ctx.fillStyle = heart ? '#ef7485' : '#345273';
    glyph.forEach((column, x) => {
      for (let y = 0; y < 7; y++) {
        if (column & (1 << y)) ctx.fillRect(25 + j * 6.5 + x, 4 + y, 1.06, 1.06);
      }
    });
  }
  ctx.restore();
}
