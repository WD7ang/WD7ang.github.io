// Mirror ten-pixel half portraits, then animate their features on a 20 × 20 grid.
const ink = '#222440', white = '#fffef3', gold = '#ffd464', aqua = '#74fff2';
const wave = phase => Math.round(Math.sin(phase));

function dot(ctx, color, x, y, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function pair(ctx, color, x, y, w = 1, h = 1) {
  dot(ctx, color, x, y, w, h);
  dot(ctx, color, 20 - x - w, y, w, h);
}

function eyes(ctx, t, x, y, iris) {
  if ((t + .92) % 2.64 < .15) {
    pair(ctx, ink, x, y + 2, 3);
    return;
  }
  pair(ctx, ink, x, y, 3, 4);
  pair(ctx, iris, x + 1, y + 3, 2);
  for (const eye of [x, 17 - x]) dot(ctx, white, eye, y);
}

const visitors = [
  { // Coral octopod. The four arms curl and uncurl in opposite directions.
    colors: { p: '#ff80a0', d: '#ca3977', l: '#ffbed0', b: '#fa4e73' },
    rows: [
      '.......###', '.....##lll', '....#llwww', '...#lwllpp',
      '..#lwppppp', '..#lpppppp', '..#ppppppp', '..#ppppppp',
      '..#ppppppp', '..#ppppppp', '..#pppppp#', '..#pbbbpp#',
      '...#ddppp#', '....#dddd#', '.....#####'
    ],
    animate(c, t, { p, d, l }) {
      const curl = wave(t * 5);
      pair(c, ink, 0, 12 + curl, 3, 5 - curl);
      pair(c, ink, 1, 14, 4, 4);
      pair(c, ink, 2, 13, 3, 3);
      pair(c, p, 1, 13 + curl, 1, 3 - curl);
      pair(c, d, 2, 15, 2, 2);
      pair(c, p, 3, 13, 1, 3);
      pair(c, l, 2, 16);
      pair(c, ink, 6, 13, 3, 6 - curl);
      pair(c, p, 7, 13, 1, 5 - curl);
      pair(c, l, 7, 16 - curl);
      eyes(c, t, 4, 7, '#8565cb');
      dot(c, d, 8, 10, 4, 4);
      dot(c, l, 8, 10, 4);
      dot(c, ink, 9, 11, 2, 1 + (Math.sin(t * 14) > 0));
    }
  },
  { // Silicon crystal. A scanning core behind a faceted visor.
    colors: { l: '#92f4ff', m: '#3fc7ec', d: '#2072b5', v: '#52459a' },
    rows: [
      '.........#', '........#w', '...##..#wl', '..#wl#.#lm',
      '..#lm##wlm', '..#lmddwlm', '#.#mmddllm', '#l#ddmmmmm',
      '#lmv######', '.#d##ddddd', '.#d#v#####', '.#v#v#####',
      '..#d#v####', '..#md#vvvv', '...#ld##dd', '....#lmv##',
      '.....#lmvd', '......##mv', '........##'
    ],
    animate(c, t) {
      const x = 9 + Math.round(2.5 * Math.sin(t * 2.8));
      dot(c, aqua, 6, 11, 8);
      dot(c, white, x - 1, 10, 4, 2);
      dot(c, gold, x, 9, 2, 4);
      const y = Math.floor(t * 6) % 9;
      if (y < 6) dot(c, white, 9, 1 + y, 2);
    }
  },
  { // Forest spirit. Pointed ears, a gold circlet and a jade jewel.
    colors: { h: '#71dc9f', d: '#22846c', l: '#c9ffb0', s: '#ffd3a3', b: '#f59282' },
    rows: [
      '.........#', '.......##g', '.....##lh#', '....#llh#g',
      '...#lhh#g#', '...#hhgg#a', '#..#ggdh#g', '#s#dhhhsd#',
      '#ss#hhdsss', '.#b#hdssss', '.#s#dsssss', '..#dhsssss',
      '..#dhsssss', '...#dsssss', '..#ghbbsss', '...#hsssss',
      '...#dh#bss', '..#dh#.###', '...##.....'
    ],
    animate(c, t) {
      eyes(c, t, 5, 10, '#269877');
      dot(c, '#b04e56', 9, 14, 2, 1 + (Math.cos(t * 13) > .35));
      dot(c, Math.sin(t * 4) > .45 ? white : aqua, 9, 4, 2, 2);
      pair(c, gold, 2, 13, 1, 2);
      pair(c, white, 2, 15);
    }
  },
  { // Ember beast. Volcanic horns, tusks and a flicker of hot breath.
    colors: { r: '#ed5341', d: '#a12f38', o: '#ff9b43', b: '#834039' },
    rows: [
      '.#........', '#w#.......', '#w#......#', '#wg#....#o',
      '#ggg####or', '.#goobrorr', '.##ooo#rrd', '..#bb#orrr',
      '.#rd#ddror', '.#dr##dddd', '..#d#wg##d', '.#rr#gggo#',
      '.#drd###rr', '..#d#wrooo', '..#d#wgobo', '...##wg###',
      '....#ddg##', '.....#dddd', '......####'
    ],
    animate(c, t) {
      pair(c, ink, 6, 11);
      pair(c, Math.sin(t * 4) > 0 ? white : gold, 5, 10);
      const heat = Math.floor(t * 6) % 5;
      dot(c, heat < 2 ? '#ff8f32' : '#d44437', 9, 16, 2);
      if (heat < 3) pair(c, gold, 3 - heat, 15 + heat);
    }
  },
  { // Nebula jelly. A constellation pulses above trailing luminous ribbons.
    colors: { d: '#5742a2', m: '#8c68e1', l: '#c299ff', p: '#ff9ce1' },
    rows: [
      '.......###', '.....##lll', '....#lwwlm', '...#lllmmm',
      '..#llmmmmm', '..#lmmmpmm', '.#lmmmmmmd', '.#mmmddddd',
      '.#mdd#####', '#ld#######', '#dp#######', '#dp#######',
      '.#dd######', '..##dddddd', '....######'
    ],
    animate(c, t, { l, p }) {
      const spark = Math.sin(t * 4) > 0;
      dot(c, spark ? white : gold, 9, 2, 2, 5);
      dot(c, spark ? white : gold, 8, 4, 4);
      pair(c, aqua, 5, 9, 2, 2 + wave(t * 3));
      for (const x of [2, 6]) {
        const end = x === 2 ? 17 : 18;
        for (let y = 14; y <= end; y++) {
          const offset = wave(4 * t + y * .85 + x);
          pair(c, ink, x + offset, y, 3);
          pair(c, y === end ? aqua : x === 2 ? l : p, x + offset + 1, y);
        }
      }
    }
  },
  { // Brass automaton. Alternating antenna lights and a speaking equalizer.
    colors: { o: '#ec8d2c', y: '#ffbf35', l: '#fff297', b: '#53647d' },
    rows: [
      '....##....', '...#gg#...', '...#gg#...', '....##....',
      '...#######', '..#lllllll', '..#lyyyooy', '..#ly#####',
      '.##o######', '#b#o######', '#g#o######', '#g#o######',
      '#o#ob#####', '.##yo#####', '..#oyyyyyy', '...#o#####',
      '...#o#####', '....#ooooo', '.....#####'
    ],
    animate(c, t) {
      dot(c, '#ff6856', Math.sin(t * 6) > 0 ? 4 : 14, 1, 2, 2);
      const offset = wave(t * 3);
      for (const x of [6, 12]) dot(c, aqua, x + offset, 9, 2, 3);
      for (let x = 6; x < 15; x += 2) dot(c, gold, x, 15, 1, 1 + (Math.sin(x + t * 13) > 0));
    }
  },
  { // Lantern fish. A glowing lure above a broad toothy grin.
    colors: { t: '#48dbce', d: '#138494', o: '#ff854e', l: '#9effcf' },
    rows: [
      '..........', '..........', '..........', '..........',
      '.......###', '.....##lll', '....#llttt', '#..#lttttt',
      '#g##tttttt', '#og#tttttt', '.#o#tttttt', '#gg#tttttt',
      '#oo#dtlltt', '.##dtt####', '...#d#w#ww', '...#d#####',
      '....#d#w##', '.....#dddd', '......####'
    ],
    animate(c, t) {
      const x = 12 + wave(t * 3);
      dot(c, ink, 8, 1, 2, 4);
      dot(c, ink, 9, 1, x - 8, 2);
      dot(c, ink, x, 0, 5, 5);
      dot(c, Math.sin(t * 6) < 0 ? gold : '#ffff8f', x + 1, 1, 3, 3);
      dot(c, white, x + 1, 1);
      eyes(c, t, 5, 8, gold);
      pair(c, white, 4, 12);
      if (Math.sin(t * 9) > 0) dot(c, '#ff7b86', 9, 16, 2);
    }
  },
  { // Winged moon cat. Gold eyes and a crescent between its ears.
    colors: { d: '#483477', v: '#8052bd', l: '#be91ff', p: '#ffacde' },
    rows: [
      '...#......', '..#l#.....', '..#vl#....', '..#vpl####',
      '..#vppvlll', '..#dpvlvvv', '..#dvvvvdv', '..#vvvvvvv',
      '..#vvvvvvv', '..#dvvvvvv', '..#dvvvvvv', '..#dvvvvvl',
      '.#ddvppllw', '..#dvvlww#', '...#dvww#w', '....#dlwww',
      '.....##llw', '.......###'
    ],
    animate(c, t) {
      eyes(c, t, 5, 8, gold);
      dot(c, gold, 8, 5, 1, 2);
      dot(c, gold, 9, 7, 2);
      dot(c, gold, 11, 6);
      const y = 7 + wave(t * 6);
      pair(c, ink, 0, y, 3, 5);
      pair(c, ink, 1, y + 2, 4, 5);
      pair(c, white, 1, y + 1, 1, 3);
      pair(c, '#e2c1ff', 2, y + 3, 2, 3);
      pair(c, white, 1, y + 5, 2);
    }
  }
];

export const VISITOR_COUNT = visitors.length;

function surface() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 20;
  return canvas.getContext('2d');
}

function paint({ rows, colors }) {
  const c = surface();
  const palette = { '#': ink, w: white, a: aqua, g: gold, ...colors };
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '.') pair(c, palette[row[x]], x, y);
    }
  });
  return c.canvas;
}

// Composite at native resolution first so fractional scales leave no seams.
let frame;
export function drawVisitor(ctx, age, index) {
  const visitor = visitors[index];
  visitor.face ??= paint(visitor);
  frame ??= surface();
  frame.clearRect(0, 0, 20, 20);
  frame.drawImage(visitor.face, 0, 0);
  visitor.animate(frame, age, visitor.colors);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(frame.canvas, 0, 0);
  ctx.restore();
}
