import { drawVisitor } from './visitors.js';

// A half-hull mirrored around the keel. The first complete row sits just
// below the pilot's 20 × 20 portrait, even with the tentacles extended.
const hulls = [
  { // Polished saucer
    engines: [10, 27], lights: [4, 9, 14],
    rows: [
      '....###...........',
      '...#ll##..........',
      '..#lssc#..........',
      '.#llmcc#..........',
      '#wlssmm###########',
      '#ssssllllwwwwwwwww',
      '#dddmmslssssssssss',
      '.##ddddddddddddddd',
      '...##mmmmmmmmmmmmm',
      '.....##ddsssmmccca',
      '.......######dddcc',
      '.............#####'
    ]
  },
  { // Swept wings
    engines: [6, 25], lights: [11, 15],
    rows: [
      '#.................',
      '#c#...............',
      '#ac#..............',
      '#ac#..............',
      '#lc##.............',
      '#lcc##............',
      '#sscc##...........',
      '#msccc##..........',
      '.#mlscc#..........',
      '.#dlsmc#..........',
      '..#dlsm###########',
      '...#dmlwwwwwwwwwww',
      '....#dmsllssscaaaa',
      '....#####dddddcccc',
      '........#mmmmmmddd',
      '.........##dssmccc',
      '...........###dddm',
      '..............####'
    ]
  },
  { // Twin side pods
    engines: [4, 24], lights: [10, 14],
    rows: [
      '..####............',
      '.#lssc#...........',
      '.#sscc#...........',
      '##mmmm#...........',
      '#lsccc##..........',
      '#waaccd#..........',
      '#lscccd#..........',
      '#scccmd#..........',
      '#dmmmm############',
      '.#ssmd#lwwwlllllll',
      '..####mmsssssmmccc',
      '......##dddddmmccc',
      '........#mmmmmmddd',
      '.........#lllssmmm',
      '..........##mmmddd',
      '............######'
    ]
  }
];

const liveries = [
  [0, '#d2447e', '#ffadbc'], [2, '#237bce', '#64f2ff'],
  [1, '#228467', '#a1ff96'], [1, '#d14432', '#ffb640'],
  [0, '#7844bd', '#ee9df9'], [2, '#d07a26', '#ffe162'],
  [0, '#178da0', '#59ffda'], [1, '#60419d', '#d397ff']
];
const paints = {
  '#': '#20304a', d: '#374362', m: '#657da0', s: '#a4bdd9',
  l: '#dfedfa', w: '#ffffff'
};

function surface() {
  const canvas = document.createElement('canvas');
  canvas.width = 36;
  canvas.height = 32;
  return canvas.getContext('2d');
}

function block(ctx, color, x, y, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function paintHull({ rows }, c, a) {
  const ctx = surface();
  const palette = { ...paints, c, a };
  const shade = { ...palette, w: '#d7f4ff', l: '#b9d6f9', s: '#8ba7c9', m: '#52678c' };
  // Stepped glass, translucent at the crown and tinted at the foot.
  for (let y = 0; y <= 21; y++) {
    const x = [10, 8, 7, 6, 5, 5][y] ?? 4;
    const band = y === 1 ? 2 : 1;
    block(ctx, '#345778', x, y, band);
    block(ctx, '#345778', 36 - x - band, y, band);
    const glass = y < 5 ? '#b0f4ffcf' : y < 15 ? '#76d8f5a6' : '#459ec4cf';
    block(ctx, y ? glass : '#345778', x + band, y, 36 - 2 * (x + band));
  }
  block(ctx, '#f7ffff', 11, 1, 8);
  block(ctx, '#f7ffff', 8, 3, 3);
  block(ctx, '#f7ffff', 7, 4, 2);
  block(ctx, '#f7ffff', 6, 5, 2, 2);
  block(ctx, '#f7ffff', 5, 7, 2, 4);
  block(ctx, '#f7ffff', 5, 12, 1, 2);
  block(ctx, '#b4faff', 29, 8, 2, 6);
  block(ctx, '#f7ffff', 30, 9, 1, 3);
  rows.forEach((row, i) => {
    const y = 29 - rows.length + i;
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '.') continue;
      block(ctx, palette[row[x]], x, y);
      block(ctx, shade[row[x]], 35 - x, y);
    }
  });
  return ctx.canvas;
}

const shells = [];
let frame;
export function drawStarship(ctx, time, species, thrust, speaking) {
  const [model, trim, light] = liveries[species];
  const hull = hulls[model];
  shells[species] ??= paintHull(hull, trim, light);
  frame ??= surface();
  frame.clearRect(0, 0, 36, 32);
  frame.drawImage(shells[species], 0, 0);
  frame.save();
  frame.translate(8, 2);
  drawVisitor(frame, time, species);
  frame.restore();

  // A running light becomes a short equalizer as the pilot transmits.
  for (let i = 0; i < hull.lights.length; i++) {
    const x = hull.lights[i];
    const lit = Math.sin(time * (speaking ? 13 : 4) + i * 2) > 0;
    const h = speaking && lit ? 2 : 1;
    for (const u of [x, 34 - x]) block(frame, lit ? '#fffde3' : light, u, 24, 2, h);
  }
  const [offset, y] = hull.engines;
  for (const x of [offset, 36 - offset]) {
    const flicker = Math.sin(time * 16 + x) > 0 ? 1 : 0;
    const h = 1 + Math.round((30 - y) * thrust) + flicker;
    block(frame, '#38baf7c9', x - 2, y, 4, Math.ceil(h * .68));
    block(frame, '#6ff8ff', x - 1, y, 2, h);
    block(frame, '#fffeea', x - 1, y, 2, Math.ceil(h * .42));
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(frame.canvas, -18, -16);
  ctx.restore();
}
