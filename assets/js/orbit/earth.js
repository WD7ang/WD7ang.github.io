// The globe is viewed along the equator. Its pole is the point the traveller
// rests on. Store the polar cap in the plane perpendicular to the spin axis.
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
  const walls = new Uint32Array(n);
  for (let i = 0; i < n; ++i) {
    const x = i % SIZE - HALF, z = Math.floor(i / SIZE) - HALF;
    const d = Math.hypot(x, z);
    const hills = noise(x / 13, z / 13) + .6 * noise(x / 5, z / 5);
    const grain = rand() - .5;
    const rough = hills * 7 + noise(x / 2.5, z / 2.5) * 4 + grain * 2;
    // A coastal plain, a mountain range, a curved island chain and islets.
    const shore = Math.max(
      34 - d,
      61 - Math.hypot(x + 36, (z - 12) * .89) + noise(x / 28, z / 28) * 25,
      40 - Math.hypot(x - 58, (z + 53) * .85),
      24 - Math.hypot((x - 4) * .7, (z - 107) * 1.4),
      2.2 - Math.abs(x - 34 + (z - 34) ** 2 / 44) - Math.max(0, Math.abs(z - 42) - 21),
      1.3 - Math.hypot((x - 19) * .35, z - 77),
      .7 - Math.hypot(x - 28, (z - 66) * .7)
    ) + rough;
    if (shore <= 0) {
      const light = 28 * clamp(1 + shore / 7) + 16 * grain + hills * 23;
      tops[i] = rgb(55 + light, 121 + light, 167 + light);
      continue;
    }
    const meadow = clamp((45 - d) / 16);
    const forest = clamp((hills + .11) * 3) * (1 - meadow) * clamp(shore / 7);
    const trees = rand() < forest * .54 ? .6 + rand() * 1.45 : 0;
    const beach = clamp(1 - shore / 4);
    const shade = (29 - 11 * meadow) * grain + 12 * hills + beach * 26 - forest * 33 - trees * 4;
    heights[i] = 1 + (1 - meadow) * (.06 + .2 * Math.round(4 * hills) + trees * .75);
    tops[i] = rgb(133 + shade + 27 * meadow, 173 + shade + 20 * meadow,
      115 + shade * .35 + 8 * meadow + forest * 4);
    walls[i] = rgb(68 + shade * .65, 116 + shade * .8, 92 + shade * .42);
  }
  // Contact shading around cliffs and trees stays attached to each block.
  for (let i = SIZE; i < n - SIZE; ++i) {
    const h = heights[i];
    const drop = Math.max(0, heights[i + 1] - h, heights[i - SIZE] - h);
    if (drop) tops[i] = shade(tops[i], 1 - .15 * drop);
  }
  return { heights, tops, walls };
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
      puff(54 + Math.cos(angle) * r, 55 + Math.sin(angle) * r, (1 - t) * 2 + rand() * 1.3);
    }
  }
  for (let i = 0; i < 32; i++) {
    const angle = i * 2.4, radius = 55 + rand() * 45;
    const x = radius * Math.cos(angle), z = radius * Math.sin(angle);
    if (Math.hypot(x - 54, z - 55) < 26) continue;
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

function render(view, land, clouds, angle) {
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
    for (let x = -span; x <= span; x++) {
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

function flowers(ctx, radius, extent) {
  const rand = randomSource(135);
  const size = Math.min(2.5, extent / 184);
  for (let i = 0; i < 40; i++) {
    const x = (i % 2 ? 1 : -1) * (extent * (.157 + rand() * .18));
    const y = radius - Math.sqrt(radius * radius - x * x);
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

export function createEarth() {
  const land = makeTerrain(), clouds = makeClouds();
  let view;
  return function drawEarth(ctx, time, radius, depth) {
    if (!view || view.radius !== radius || view.depth !== depth) {
      view = Object.assign(makeView(radius, depth), { radius, depth });
    }
    if (view.time !== time) {
      render(view, land, clouds, time * .019);
      view.time = time;
    }
    const { scale, canvas, half, pad } = view;
    const extent = Math.sqrt(depth * (2 * radius - depth));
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
    flowers(ctx, radius, extent);
  };
}
