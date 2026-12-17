import { drawAnimal } from './animals.js';
import { drawCircle } from './people.js?v=3';
import { drawBoat } from './transport.js?v=4';

// View the globe along the equator and store its polar cap perpendicular to the spin axis.
const SIZE = 256;
const HALF = SIZE / 2;
const TAU = 2 * Math.PI;
const clamp = x => Math.min(1, Math.max(0, x));

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function makeNoise(rand) {
  const table = Float32Array.from({ length: SIZE * SIZE }, () => rand() - .5);
  const at = (x, y) => table[(x & 255) + ((y & 255) << 8)];
  return (x, y) => {
    const a = Math.floor(x), b = Math.floor(y);
    let u = x - a, v = y - b;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    return (at(a, b) * (1 - u) + at(a + 1, b) * u) * (1 - v)
      + (at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u) * v;
  };
}

// Pixel colours are written in RGBA byte order.
function rgb(r, g, b) {
  return 0xff000000 | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | (Math.min(255, r) | 0);
}

function shade(color, amount) {
  return rgb((color & 255) * amount, (color >> 8 & 255) * amount, (color >> 16 & 255) * amount);
}

function makeTerrain() {
  const rand = randomSource(25381), noise = makeNoise(rand);
  const n = SIZE * SIZE;
  const heights = new Float32Array(n), tops = new Uint32Array(n);
  const walls = new Uint32Array(n), biomes = new Array(n).fill('water');
  // The visible cap ends at 95 cells. Leave deep water beyond the extra margin.
  tops.fill(rgb(35, 102, 172));
  // Three mountain ranges, with the position and elevation of each summit.
  const peaks = [
    [-22, 48, 5.3], [-12, 51, 6.3], [-4, 58, 4.6], [4, 54, 6.5], [13, 52, 5], [19, 48, 4.4],
    [-74, -18, 5], [-65, -26, 6.2], [-53, -30, 5.4], [-50, -39, 6.4], [-47, -49, 4.8],
    [34, -62, 4.8], [43, -58, 6.4], [52, -61, 5.6], [57, -53, 4.6], [64, -47, 6.3]
  ];
  function island(x, z, radius, stretch = 1) {
    return radius - Math.sqrt(x * x + (z * stretch) ** 2);
  }
  for (let i = 0; i < n; ++i) {
    const x = i % SIZE - HALF, z = Math.floor(i / SIZE) - HALF;
    const d = Math.sqrt(x * x + z * z);
    if (d > 110) continue;
    const hills = noise(x / 13, z / 13) + .6 * noise(x / 5, z / 5);
    const grain = rand() - .5;
    const rough = hills * 6 + noise(x / 2.5, z / 2.5) * 3 + grain;
    // Carve the meadow stream, sandstone canyon and glacial inlet through the land.
    const delta = Math.abs(x + 7 + 4 * Math.sin(z * .34)) - 2.1 + Math.max(0, 58 - z);
    const canyon = Math.abs(x + 51 + 4 * Math.sin(z * .32)) - 1.5 + Math.max(0, 31 - z);
    const fjord = z + 52 + Math.sin(x * .25) * 4 - rough;
    const inlet = Math.abs(fjord) - 2.5 + Math.max(0, -62 - x, x + 26);
    const channel = Math.min(delta, canyon, inlet);
    const desert = Math.max(island(x - 68, z - 18, 22, 1.15), island(x - 56, z - 27, 12),
      island(x + 51, z - 46, 23, .92), island(x + 35, z - 55, 13));
    const ice = Math.max(island(x + 58, z + 44, 30, .8), island(x + 37, z + 63, 9), island(x + 72, z + 8, 12));
    const coast = Math.max(
      island(x + 4, z - 47, 33, .92), island(x - 14, z - 63, 13), island(x + 39, z - 1, 28),
      island(x - 50, z + 46, 31, .81), island(x - 71, z + 38, 13), island(x - 15, z + 45, 9),
      island(x, z + 80, 18, 1.9), island(x + 11, z + 72, 6), island(x + 88, z - 46, 9),
      island(x - 20, z - 87, 8, 1.6), island(x - 34, z - 33, 6, .72), desert, ice
    ) + rough;
    const shore = Math.max(30 - d, Math.min(channel, coast));
    const light = grain * 17 + hills * 21;
    if (shore <= 0) {
      // Two bands of shallows fade from blue through turquoise to surf.
      const depth = shore * (channel === shore ? 3 : 1);
      const shelf = clamp(1 + depth / 10), foam = clamp(1 + depth / 2.4);
      tops[i] = rgb(35 + light + shelf * 15 + foam * 68,
        102 + light + shelf * 81 + foam * 35, 172 + light + shelf * 22 + foam * 20);
      continue;
    }

    // The polar meadow stays level as the rest of the world rotates.
    const wild = clamp((d - 27) / 10);
    let peak = 0;
    if (wild) {
      // An octagonal footprint gives the slopes distinct facets and ridges.
      for (const summit of peaks) {
        const dx = Math.abs(x - summit[0]), dz = Math.abs(z - summit[1]);
        const slope = .39 * Math.max(dx, dz) + .25 * (dx + dz);
        peak = Math.max(peak, summit[2] - slope);
      }
      peak = Math.min(6.5, Math.round((peak + rough * .26) * 2) * .5);
    }
    if (peak >= 2) {
      const snow = peak + hills + grain > 3.9;
      const sun = light + peak * 6;
      biomes[i] = snow ? 'ice' : 'rock';
      heights[i] = peak;
      tops[i] = snow ? rgb(202 + sun, 217 + sun, 232 + sun) : rgb(104 + sun, 117 + sun, 124 + sun);
      walls[i] = snow ? rgb(125 + sun, 158 + sun, 179 + sun) : rgb(69 + sun, 80 + sun, 94 + sun);
    } else if (ice + rough > 0) {
      biomes[i] = 'ice';
      const frost = clamp(shore / 11 + hills * 1.3);
      heights[i] = .5 + .5 * Math.round(frost * 3);
      tops[i] = rgb(149 + light + 66 * frost, 206 + light + 26 * frost, 232 + light + 15 * frost);
      walls[i] = rgb(98 + light, 167 + light, 198 + light);
    } else if (desert + rough > 0 || (shore < 2.3 && wild === 1 && delta > 3.5)) {
      // Wind-carved dunes and red sandstone mesas above a pale beach.
      const dune = Math.sin((x + z * .6 + hills * 2) * .73);
      const mesa = Math.round(clamp((desert + rough * 1.5 - 10) / 5) * 4);
      const sun = light + dune * 12 + 28 * clamp(1 - shore / 5);
      biomes[i] = mesa ? 'rock' : 'sand';
      heights[i] = mesa ? 1 + mesa * .72 : .65 + .24 * Math.round(clamp(shore / 6) * (1.3 + dune));
      tops[i] = mesa ? rgb(205 + sun, 119 + sun, 80 + sun) : rgb(230 + sun, 179 + sun, 104 + sun);
      walls[i] = mesa ? rgb(161 + sun, 83 + sun, 56 + sun) : rgb(185 + sun, 133 + sun, 80 + sun);
    } else {
      const woods = wild * clamp((shore - 2) / 5) * clamp(4 * (hills + .055));
      const tree = rand() < woods * .65 ? .8 + rand() * 1.35 : 0;
      const sun = light - woods * 24 - tree * 3;
      biomes[i] = tree ? 'forest' : 'grass';
      heights[i] = 1 + wild * (.16 * Math.round(hills * 4) + tree);
      tops[i] = tree ? rgb(74 + sun, 153 + sun, 113 + sun * .5)
        : rgb(155 + sun - wild * 31, 190 + sun - wild * 6, 108 + sun * .4);
      walls[i] = tree ? rgb(49 + sun, 115 + sun, 95 + sun * .6)
        : rgb(77 + sun, 129 + sun, 91 + sun * .5);
    }
  }
  // Bake contact shadows and the directional light on rock faces into the map.
  for (let i = SIZE; i < n - SIZE; ++i) {
    const h = heights[i];
    const drop = Math.max(0, heights[i + 1] - h, heights[i - SIZE] - h);
    if (drop) tops[i] = shade(tops[i], 1 - .14 * Math.min(drop, 2.5));
    if (h >= 2 && biomes[i] !== 'forest') {
      const slope = Math.max(-2, Math.min(2, heights[i + 1] - heights[i - 1]));
      tops[i] = shade(tops[i], 1 + .075 * slope);
      walls[i] = shade(walls[i], 1 + .12 * slope);
    }
  }
  return { heights, tops, walls, biomes };
}

function makeClouds() {
  const rand = randomSource(4346);
  const side = SIZE * 2;
  const map = new Uint8Array(side * side);
  // Overlapping stepped puffs, on a grid twice as fine as the land.
  function puff(cx, cz, r) {
    cx = Math.floor(2 * cx + SIZE);
    cz = Math.floor(2 * cz + SIZE);
    for (let dz = -Math.floor(r); dz <= r; dz++) {
      for (let dx = -Math.floor(r); dx <= r; dx++) {
        const h = r * r - dx * dx - dz * dz + rand() - .5;
        if (h <= 0) continue;
        const i = (dz + cz) * side + dx + cx;
        map[i] = Math.max(map[i], 1 + Math.floor(Math.sqrt(h)));
      }
    }
  }
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 165; i++) {
      const t = i / 165, angle = j * TAU / 3 - 7 * t;
      const r = 3 + 21 * t * t + rand() * (1 + t);
      if (rand() < t * .5) continue;
      puff(58 + Math.cos(angle) * r * .87, 55 + Math.sin(angle) * r * .87, (1 - t) * 2 + rand() * 1.3);
    }
  }
  for (let i = 0; i < 32; i++) {
    const angle = i * 2.4, radius = 55 + rand() * 45;
    const x = radius * Math.cos(angle), z = radius * Math.sin(angle);
    if (Math.hypot(x - 58, z - 55) < 24) continue;
    for (let k = -9; k <= 9; k++) {
      const size = 1 - Math.abs(k / 10);
      puff(x + k + rand() * 3, z + k * .32 + rand() * 4, rand() * 4.6 * size + .6);
    }
  }
  return map;
}

function makeView(radius, depth) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1.75, 810 / Math.sqrt(2 * radius * depth));
  const r = radius * scale, h = Math.ceil(depth * scale);
  const cell = Math.sqrt(2 * r * h - h * h) / 95;
  const half = Math.ceil(cell * 102), pad = Math.ceil(6 * cell);
  const w = canvas.width = half * 2;
  canvas.height = h + pad;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(w, canvas.height);
  const pixels = new Uint32Array(image.data.buffer);
  const landEdge = new Int32Array(w), cloudEdge = new Int32Array(w);
  const rows = [];
  for (let y = h + pad; y >= 0; --y) {
    const span = Math.min(half - 1, Math.floor(Math.sqrt(y * (2 * r - y))));
    const z = new Float32Array(span * 2 + 1);
    for (let x = -span; x <= span; x++) z[x + span] = Math.sqrt(y * (2 * r - y) - x * x);
    rows.push({ y, span, z });
  }
  return { scale, canvas, ctx, image, pixels, w, half, pad, cell, landEdge, cloudEdge, rows };
}

function render(view, land, clouds, angle, left) {
  const { pixels, w, half, pad, cell, landEdge, cloudEdge, rows } = view;
  const { heights, tops, walls } = land;
  const s = Math.sin(angle) / cell, c = Math.cos(angle) / cell;
  const bottom = view.canvas.height;
  pixels.fill(0);
  landEdge.fill(bottom);
  cloudEdge.fill(bottom);
  // Each row is a slice of the sphere at a fixed latitude. Walk towards
  // the horizon, keeping the nearest visible block in each pixel column.
  for (const { y, span, z } of rows) {
    for (let x = Math.max(-span, left); x <= span; x++) {
      const col = half + x, distance = z[x + span];
      const u = HALF + x * c - distance * s, v = HALF + x * s + distance * c;
      const index = (u | 0) + (v | 0) * SIZE;
      const cloudIndex = (u * 2 | 0) + (v * 2 | 0) * SIZE * 2;
      const edge = landEdge[col];
      const air = Math.min(1, distance * .072 / cell);
      const top = y + pad + Math.round((1 - heights[index]) * cell * air);
      if (top < edge) {
        let color = tops[index];
        const shadow = clouds[cloudIndex + 3 - 8 * SIZE];
        if (shadow) color = shade(color, .89 - shadow * .025);
        if (u - (u | 0) > .88 || v - (v | 0) > .9) color = shade(color, heights[index] ? 1.15 : 1.035);
        if (!pixels[top * w + col]) pixels[top * w + col] = color;
        for (let k = top + 1; k < edge; k++) {
          if (!pixels[k * w + col]) pixels[k * w + col] = walls[index] || color;
        }
        landEdge[col] = top;
      }
      const cloud = clouds[cloudIndex];
      if (!cloud || air < .3) continue;
      const high = y + pad - Math.round((1.45 + cloud * .42) * cell * air);
      const low = Math.min(cloudEdge[col], y + pad - Math.round(1.3 * cell * air));
      if (high >= low) continue;
      pixels[high * w + col] = rgb(226 + cloud * 6, 235 + cloud * 5, 247 + cloud * 3);
      const side = rgb(194 + cloud * 5, 211 + cloud * 4, 227 + cloud * 3);
      for (let k = high + 1; k < low; k++) pixels[k * w + col] = side;
      cloudEdge[col] = high;
    }
  }
  view.ctx.putImageData(view.image, 0, 0);
}

// A shallow rise brings the far side of the circle above the horizon.
// Fade the near edge into the rotating terrain and keep the flowers on its slope.
function meadow(ctx, unit) {
  ctx.save();
  ctx.scale(unit, unit);
  ctx.beginPath();
  ctx.moveTo(-100, 22);
  ctx.quadraticCurveTo(0, -48, 100, 22);
  ctx.lineTo(100, 39);
  ctx.lineTo(-100, 39);
  ctx.closePath();
  ctx.save();
  ctx.scale(1, .4);
  const grass = ctx.createRadialGradient(0, 6, 0, 0, 6, 90);
  grass.addColorStop(0, '#b4d87e');
  grass.addColorStop(.57, '#a4c777');
  grass.addColorStop(.68, '#a2c77ccc');
  grass.addColorStop(1, '#a6c58000');
  ctx.fillStyle = grass;
  ctx.fill();
  ctx.restore();
  const sun = ctx.createLinearGradient(0, -13, 0, -3);
  sun.addColorStop(0, '#f9ffd496');
  sun.addColorStop(1, '#f9ffd400');
  ctx.fillStyle = sun;
  ctx.fill();
  const rand = randomSource(72);
  for (let i = 0; i < 240; i++) {
    const x = (rand() - .5) * 146, y = (rand() - .5) * 42 + 8;
    if (y < .0035 * x * x - 12 || (x / 74) ** 2 + ((y - 4) / 24) ** 2 >= 1) continue;
    ctx.fillStyle = i % 3 ? '#f3ffaa50' : '#53866047';
    ctx.fillRect(x, y, 1 + rand() * 2, 1.2);
  }
  ctx.restore();
}

function flowers(ctx, radius, extent, circleUnit) {
  const rand = randomSource(135);
  const size = Math.min(2.5, extent / 184);
  for (let i = 0; i < 50; i++) {
    const near = i < 10;
    const x = (i % 2 ? 1 : -1) * (near ? (34 + rand() * 16) * circleUnit
      : Math.max(extent * .157, 61 * circleUnit) + extent * rand() * .16);
    const rim = radius - Math.sqrt(radius * radius - x * x);
    const y = near ? (9 + rand() * 10) * circleUnit : Math.min(rim, .0035 * x * x / circleUnit - 11 * circleUnit);
    ctx.save();
    ctx.translate(x, y + size * 1.6);
    ctx.rotate(Math.asin(x / radius));
    const s = size * (.5 + rand() * .6);
    ctx.scale(s, s);
    ctx.fillStyle = '#7ba15f';
    ctx.fillRect(0, -4, .8, 4);
    ctx.fillRect(-1.3, -2.7, 1.3, 1.3);
    ctx.fillStyle = '#bdd888';
    ctx.fillRect(.8, -2, 1.3, 1.2);
    if (rand() > .5) {
      ctx.fillStyle = '#fffef4';
      ctx.fillRect(-1.2, -5, 3.2, 1.1);
      ctx.fillRect(-.15, -6, 1.1, 3.1);
      ctx.fillStyle = '#fbd25e';
      ctx.fillRect(-.15, -5, 1.1, 1.1);
    }
    ctx.restore();
  }
}

// Locations in the same polar grid as the terrain. The last two fields are
// size in blocks and facing direction.
const sites = [
  // River valley, grasslands and the eastern islands.
  [2, 71, 'elephant', 5.9], [12, 71, 'giraffe', 8.4, -1], [19, 65, 'zebra', 5.4, -1],
  [-17, 66, 'panda', 5.6], [19, 87, 'sheep', 5.4, -1],
  [40, 50, 'sail', 10.3], [34, 79, 'whale', 4.4], [77, 32, 'camel', 7.3, -1],
  // Canyon and west coast.
  [-43, 62, 'camel', 7.7], [-61, 28, 'camel', 6.2, -1],
  [-37, 79, 'ship', 12], [-77, 30, 'whale', 4.5],
  [-60, 1, 'zebra', 5.3], [-59, 12, 'giraffe', 7.9, -1],
  // Ice floes and a strait below the mountains.
  [-69, -6, 'penguin', 5], [-74, -10, 'penguin', 3.5, -1],
  [-70, -46, 'penguin', 5.5], [-62, -43, 'penguin', 4, -1], [-37, -64, 'penguin', 5.7],
  [-18, -61, 'sail', 10.4, -1], [-2, -80, 'sheep', 5.7], [23, -78, 'whale', 4.4],
  // Forest, southern trail and harbour.
  [56, -24, 'elephant', 6.5], [51, -49, 'sheep', 4.6], [56, -41, 'sheep', 3.8, -1],
  [71, -35, 'panda', 6.1], [84, -10, 'ship', 12.7, -1], [56, 14, 'camel', 6, -1]
];

function drawLife(ctx, time, land, angle, globe, cell) {
  const { radius, x: left, circleUnit } = globe;
  const c = Math.cos(angle), s = Math.sin(angle);
  const visible = [];
  for (const [u, v, kind, size, facing = 1] of sites) {
    const boat = kind === 'ship' || kind === 'sail';
    const t = time + Math.abs(u * .77 + v);
    const drift = boat ? 3.7 * Math.sin(t * .2) : kind === 'whale' ? 2 * Math.sin(t * .28) : 0;
    const a = u + .5 + drift, b = v + .5;
    // Invert the same rotation used to sample each pixel of the cap.
    const x = (a * c + b * s) * cell;
    const z = b * c - a * s;
    if (z <= 0 || x < -left - size * cell * 1.5) continue;
    const index = Math.floor(a + HALF) + Math.floor(b + HALF) * SIZE;
    const ground = land.heights[index];
    const vertical = Math.sqrt(radius * radius - x * x - (z * cell) ** 2);
    const y = radius - vertical + (1 - ground) * cell * clamp(z * .072);
    // A figure turns with the local surface normal and recedes at the limb.
    const tilt = Math.atan2(x, vertical);
    // Keep tall sails and animals clear of the front row on shallow globes.
    const clearance = 26 * circleUnit * clamp(2 - Math.abs(x) / (42 * circleUnit));
    const height = Math.min(y - clearance, y * .71, Math.min(cell, 9) * size * (.74 + .26 * clamp(z / 36)));
    if (height <= 0) continue;
    visible.push({ x, y, z, tilt, height, kind, boat, facing, t });
  }
  visible.sort((a, b) => a.z - b.z);
  for (const { x, y, z, tilt, height, kind, boat, facing, t } of visible) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt * .82);
    ctx.scale(facing, 1);
    ctx.globalAlpha = clamp((z - 3) / 11);
    if (boat) drawBoat(ctx, kind, t, height);
    else drawAnimal(ctx, kind, t, height);
    ctx.restore();
  }
}

export function createEarth() {
  const land = makeTerrain(), clouds = makeClouds();
  let view;
  return function drawEarth(ctx, time, globe, depth, turn = 0) {
    const { radius, x: left, r: extent, circleUnit } = globe;
    if (!view || view.radius !== radius || view.depth !== depth) {
      view = Object.assign(makeView(radius, depth), { radius, depth });
    }
    const angle = time * .019 + turn;
    if (view.angle !== angle || view.left !== left) {
      render(view, land, clouds, angle, -Math.ceil(left * view.scale) - 2);
      view.angle = angle;
      view.left = left;
    }
    const { scale, canvas, half, pad } = view;
    const rim = depth / (depth + 14);
    const glow = ctx.createRadialGradient(0, radius, radius - depth, 0, radius, radius + 14);
    glow.addColorStop(0, 'rgba(231,247,255,.02)');
    glow.addColorStop(rim * .79, 'rgba(220,240,255,.19)');
    glow.addColorStop(rim * .98, 'rgba(225,248,255,.47)');
    glow.addColorStop(rim, 'rgba(242,252,255,.78)');
    glow.addColorStop(rim + 2 / (depth + 14), 'rgba(239,252,255,.32)');
    glow.addColorStop(1, 'rgba(240,251,255,0)');
    ctx.drawImage(canvas, -half / scale, -pad / scale, canvas.width / scale, canvas.height / scale);
    ctx.save();
    ctx.fillStyle = glow;
    ctx.fillRect(-radius - 14, -16, 2 * (radius + 14), depth + 16);
    ctx.restore();
    meadow(ctx, circleUnit);
    flowers(ctx, radius, extent, circleUnit);
    drawLife(ctx, time, land, angle, globe, view.cell / scale);
    drawCircle(ctx, time, circleUnit);
  };
}
