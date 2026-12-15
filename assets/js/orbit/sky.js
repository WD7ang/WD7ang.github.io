// The sky, rings, planet textures and spherical projections are cached at startup.
const TAU = Math.PI * 2;
const clamp = x => Math.min(1, Math.max(0, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const lattice = Float32Array.from({ length: 65536 }, randomSource(12));
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const u = smooth(x - i), v = smooth(y - j);
  const a = (j & 255) << 8, b = ((j + 1) & 255) << 8;
  const l = i & 255, r = (i + 1) & 255;
  return mix(mix(lattice[a + l], lattice[a + r], u),
    mix(lattice[b + l], lattice[b + r], u), v);
}

function clouds(x, y) {
  return noise(x, y) * .5 + noise(x * 2.16, y * 2.16) * .27 +
    noise(x * 4.6, y * 4.6) * .15 + noise(x * 9, y * 9) * .08;
}

function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d');
}

function backdrop() {
  const w = 624, h = 208;
  const ctx = surface(w, h);
  const image = ctx.createImageData(w, h);
  const pixels = image.data;
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w; x++, p += 4) {
      const u = x / w, v = y / h;
      const mist = clouds(u * 8, v * 2.5) - .5;
      let depth = smooth(clamp(v + .26 * u - .11 + .22 * mist));
      depth *= 1.2 - .2 * depth;
      const dust = clouds(u * 47, (v + u) * 23) - .5;
      const fine = noise(x / 2, y / 2) - .5;
      // A pair of luminous filaments separated by a broken, darker dust lane.
      const d = (v + 1.06 * u - 1.025 + .066 * dust + .026 * fine) * 13;
      const band = (1 / (1 + 8 * d * d) + .52 / (1 + 6 * (d - 1) ** 2)
        + .42 / (1 + d * d)) * smooth(clamp(1 - Math.abs(u - .51) * 2.3));
      const far = (v + 1.22 * u - 1.66 + .1 * dust) * 16;
      const light = (band * 21 + 9 * u / (1 + far * far)) *
        (.9 + dust * 1.45 + fine * .66) + 9 * mist + 5 * dust + 2 * fine;
      pixels[p] = 240 - 101 * depth + light;
      pixels[p + 1] = 243 - 66 * depth + light * .87;
      pixels[p + 2] = 248 - 46 * depth + light * .63;
      pixels[p + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return ctx.canvas;
}

function glint() {
  const ctx = surface(64, 64);
  const halo = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  halo.addColorStop(0, '#fff');
  halo.addColorStop(.11, '#ffffff70');
  halo.addColorStop(.4, '#ffffff1a');
  halo.addColorStop(1, '#ffffff00');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 64, 64);
  ctx.translate(32, 32);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(TAU / 4);
    ctx.lineTo(0, -19);
    ctx.quadraticCurveTo(1, -1, 19, 0);
  }
  ctx.fill();
  return ctx.canvas;
}

function starfield(w, h) {
  const ctx = surface(w, h);
  const rand = randomSource(25);
  ctx.drawImage(backdrop(), 0, 0, w, h);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < w * h / 88; i++) {
    let u = rand(), v = rand();
    if (i % 3 === 0) {
      u = i % 9 ? .22 + u * .59 : .5 + u * .5;
      v = (i % 9 ? 1.045 - 1.06 * u : 1.66 - 1.22 * u)
        + .115 * (rand() + rand() + rand() - 1.5);
    }
    const size = .42 + Math.pow(rand(), 6) * 1.19;
    ctx.globalAlpha = .15 + .67 * rand();
    ctx.fillRect(u * w, v * h, size, size);
  }
  return ctx.canvas;
}

function spiral() {
  const ctx = surface(512, 144);
  const image = ctx.createImageData(512, 144);
  const rand = randomSource(93);
  for (let y = 0, p = 0; y < 144; y++) {
    for (let x = 0; x < 512; x++, p += 4) {
      const u = (x - 256) / 256, v = (y - 72) / 62;
      const r = Math.sqrt(u * u + v * v);
      const dust = clouds(u * 14, v * 11) - .5;
      const phase = 3 * Math.atan2(v, u) + 43 * Math.log(1 + r * 2.3) + dust * 1.5;
      const arm = Math.pow(.5 + .5 * Math.sin(phase), 2);
      const glow = Math.exp(-6 * r) * .66 + smooth(clamp(1.23 - r * 1.26)) *
        (.12 + .24 * arm + dust * .29 + .06 * rand());
      image.data[p] = 255;
      image.data[p + 1] = 251;
      image.data[p + 2] = 250;
      image.data[p + 3] = glow * 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 3100; i++) {
    const r = .31 + .69 * rand(), a = rand() * TAU;
    const size = .42 + rand() ** 6 * 1.99;
    ctx.globalAlpha = (.1 + rand() * .85) * (1 - r * r);
    ctx.fillRect(256 + 254 * Math.cos(a) * r, 72 + 71 * Math.sin(a) * r, size, size);
  }
  return ctx.canvas;
}

// Crossfade the ends of each latitude strip to hide the seam at the date line.
function periodic(sample, lon, frequency, y, offset = 0) {
  const x = lon * frequency + offset;
  const value = sample(x, y);
  if (lon < TAU - 1) return value;
  return mix(value, sample(x - TAU * frequency, y), smooth(lon + 1 - TAU));
}

function atlas(type, size) {
  const texture = new Uint8ClampedArray(size * 512 * 3);
  for (let y = 0, p = 0; y < size; y++) {
    const v = (y + .5) * 2 / size - 1, lat = Math.asin(v);
    for (let x = 0; x < 512; x++) {
      const lon = x * TAU / 512;
      if (type === 'saturn') {
        const eddy = periodic(clouds, lon, 5, 13 * lat);
        const stripe = lat + .15 * eddy + .01 * periodic(noise, lon, 31, 53 * lat);
        const bands = noise(32, stripe * 15) * .61 + noise(33, stripe * 57) * .31 +
          noise(10, stripe * 125) * .08;
        const tint = smooth(clamp(1.75 * bands - .33));
        texture[p++] = 249 + 13 * tint;
        texture[p++] = 209 + 34 * tint;
        texture[p++] = 187 + 54 * tint;
      } else if (type === 'ice') {
        const flow = periodic(clouds, lon, 3, lat * 3.8, lat * 2);
        const detail = periodic(clouds, lon, 7.5, lat * 9.5 + flow * 5, lat * 5 + flow * 3);
        const land = smooth(clamp((flow + detail * .6 - .74) * 10));
        const frost = smooth(clamp((detail + Math.abs(v) * .12 - .51) * 10));
        texture[p++] = mix(153 + land * 52, 234, frost);
        texture[p++] = mix(191 + land * 26, 243, frost);
        texture[p++] = mix(211 - land * 25, 251, frost);
      } else {
        const rock = (periodic(clouds, lon, 6, v * 9) - .5) * 74;
        texture[p++] = 247 + rock;
        texture[p++] = (type === 'terra' ? 209 : 244) + rock;
        texture[p++] = (type === 'terra' ? 184 : 241) + rock;
      }
    }
  }
  return texture;
}

function globe(type, size, period) {
  const ctx = surface(size, size);
  const image = ctx.createImageData(size, size);
  const data = image.data;
  const texture = atlas(type, size);
  const longitude = new Uint16Array(size * size);
  const weight = new Float32Array(size * size), shine = new Float32Array(size * size);
  for (let y = 0, i = 0; y < size; y++) {
    for (let x = 0; x < size; x++, i++) {
      const u = (x + .5) * 2 / size - 1, v = (y + .5) * 2 / size - 1;
      const radius = Math.sqrt(u * u + v * v);
      if (radius > 1) continue;
      const z = Math.sqrt(1 - radius * radius);
      const light = type === 'saturn' ? -.46 * u - .79 * v : -.73 * u - .61 * v;
      const sun = clamp(.42 + .56 * light - .045 * z);
      const edge = clamp(light * 2 + .2) * (1 - z) ** 5;
      longitude[i] = Math.round(Math.atan2(u, z) * 512 / TAU);
      // Cool reflected light below, warm sunlight and a narrow atmospheric rim above.
      const haze = 13 * Math.pow(clamp(v), 3);
      weight[i] = .12 + .88 * sun;
      shine[i] = 111 * edge + 12 * sun ** 5 + haze;
      data[4 * i + 3] = 255 * clamp((1 - radius) * size / 2);
    }
  }
  // Only the surface moves. Lighting and limb stay fixed as the planet spins.
  let previous;
  return time => {
    const offset = Math.floor(time * 512 / period);
    if (previous === offset) return ctx.canvas;
    previous = offset;
    for (let y = 0, i = 0; y < size; y++) {
      for (let x = 0; x < size; x++, i++) {
        const p = i * 4;
        if (!data[p + 3]) continue;
        const q = (y * 512 + ((longitude[i] - offset) & 511)) * 3;
        data[p] = mix(131, texture[q], weight[i]) + shine[i];
        data[p + 1] = mix(161, texture[q + 1], weight[i]) + shine[i];
        data[p + 2] = mix(186, texture[q + 2], weight[i]) + shine[i];
      }
    }
    ctx.putImageData(image, 0, 0);
    return ctx.canvas;
  };
}

function ringBelt() {
  const ctx = surface(660, 72);
  ctx.translate(330, 36);
  ctx.scale(150, 150);
  const rings = [
    [1.29, 1.43, .25], [1.46, 1.53, .36], [1.54, 1.72, .54],
    [1.73, 1.77, .37], [1.81, 1.88, .41], [1.9, 2.04, .29], [2.06, 2.13, .34]
  ];
  function ringHalf(front) {
    ctx.save();
    ctx.scale(1, .102);
    ctx.fillStyle = '#fff8f5';
    for (const [inner, outer, opacity] of rings) {
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      const a = front ? 0 : Math.PI;
      ctx.arc(0, 0, outer, a, a + Math.PI);
      ctx.arc(0, 0, inner, a + Math.PI, a, true);
      ctx.fill();
    }
    ctx.restore();
  }
  ringHalf(false);
  ringHalf(true);
  return ctx.canvas;
}

function meteor(ctx, glimmer, t, w, h) {
  const cycle = Math.floor((t + 6) / 10);
  const progress = ((t + 6) % 10) / 1.45;
  if (progress > 1) return;
  const rand = randomSource(31067 * cycle);
  const length = Math.min(w * .19, h * .55);
  const x = (.44 + rand() * .51) * w, y = (.08 + rand() * .37) * h;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.32 - rand() * .34);
  ctx.translate(-length * progress * 2.2, 0);
  ctx.globalAlpha = .95 * Math.sin(Math.PI * progress);
  const tail = ctx.createLinearGradient(0, 0, length, 0);
  tail.addColorStop(0, 'white');
  tail.addColorStop(1, '#ffffff00');
  ctx.fillStyle = tail;
  const trail = new Path2D();
  trail.moveTo(0, -1.1);
  trail.lineTo(length, 0);
  trail.lineTo(0, 1.1);
  ctx.fill(trail);
  ctx.drawImage(glimmer, -10, -10, 20, 20);
  ctx.globalAlpha *= .16;
  ctx.scale(1, 3);
  ctx.fill(trail);
  ctx.restore();
}

// Tilt the projected orbits. Fitting each entire ellipse inside the viewport
// keeps the motion fluid at its edges, even with the moons at full extension.
export function planetPositions(time, width, height, layout) {
  const { saturn, blue, terra, expanded, wide } = layout;
  const portrait = expanded && width < height * .86;
  const shortPortrait = portrait && width > height * .54;
  const narrow = !expanded && !wide && !layout.compact;
  function orbit(center, ax, ay, phase, padX, padY) {
    const x = Math.max(padX + ax, Math.min(center.x, width - padX - ax));
    const y = Math.max(padY + ay, Math.min(center.y, height - padY - ay));
    return {
      x: x + ax * Math.cos(phase),
      y: y + ay * Math.sin(phase + .76),
      r: center.r * (1 + .065 * Math.sin(phase))
    };
  }
  const spread = wide ? (width - blue.x) * .48 : width * .047;
  // In short portrait views the traveler and easel fill most of the lower
  // left quadrant. Route the little planet down its far edge instead.
  const rings = { ...saturn }, ice = { ...blue };
  if (shortPortrait) {
    rings.x += width * .103;
    rings.r *= .68;
    ice.r *= .82;
    ice.y -= height * .036;
  } else if (expanded && !portrait) rings.x -= width * .04;
  if (narrow) {
    rings.x += width * .098;
    rings.r = Math.min(rings.r, width * .098);
    ice.y -= height * .05;
  }
  let rock;
  if (terra) {
    const path = { ...terra };
    if (shortPortrait) {
      path.x = width * .047;
      path.r *= .73;
    } else {
      path.y = Math.min(path.y, layout.earth.y - layout.actor * 1.12 - height * .042 - terra.r * 1.2);
    }
    rock = orbit(path, shortPortrait ? width * .01 : spread, height * .042,
      4.4 + time * TAU / 27, path.r * 1.08, path.r * 1.08);
  }
  return {
    saturn: orbit(rings, width * (portrait ? .051 : .077), height * (portrait || narrow ? .04 : .061),
      1.96 + time * TAU / 49, rings.r * 2.53, rings.r * 1.78),
    blue: orbit(ice, spread, height * (portrait ? .046 : .056),
      5.73 + time * TAU / 36, ice.r * 2.14, ice.r * 1.49),
    terra: rock
  };
}

// Projected semiaxes and moon radii in planet radii, plane tilt, period and phase.
const saturnMoons = [
  [2.29, .68, .15, -.47, 19.8, -.07],
  [2.18, 1.1, .20, -.26, 17.9, 3.27],
  [1.92, .5, .09, .89, 14.6, 4.02]
];
const iceMoons = [
  [1.84, .97, .19, .36, 16.3, -.2],
  [1.58, .54, .14, -.33, 12.8, 3.6]
];

export function createSky() {
  const stars = starfield(1920, 690);
  const galaxy = spiral(), glimmer = glint();
  const belt = ringBelt(), saturn = globe('saturn', 240, 34), ice = globe('ice', 192, 28);
  const moon = globe('moon', 64, Infinity)(0), terra = globe('terra', 76, 20);
  const rand = randomSource(42);
  const twinkles = Array.from({ length: 116 }, () =>
    [rand(), rand(), 5 + rand() ** 2 * 10, rand() * TAU, .5 + rand() * 1.5]);

  return function drawSky(ctx, time, width, height, layout) {
    const { compact, galaxy: g } = layout;
    const planets = planetPositions(time, width, height, layout);
    ctx.save();
    ctx.imageSmoothingQuality = 'medium';
    // Crop a central portion of the dust band on portrait displays.
    const span = Math.min(stars.width, Math.max(768, stars.height * width / height));
    ctx.drawImage(stars, (stars.width - span) * .54, 0, span, stars.height, 0, 0, width, height);

    function nebula(x, y, r, angle, opacity) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.globalAlpha = opacity;
      ctx.drawImage(galaxy, -r, -.28 * r, 2 * r, .56 * r);
      ctx.restore();
    }
    nebula(g.x, g.y, g.r, -.4, .94);
    const scale = Math.min(height, width * .65);
    nebula(width * .396, height * .287, scale * .067, -.43, .66);
    nebula(width * .49, height * .812, scale * .072, .54, .56);
    if (!compact) nebula(width * .93, height * .859, scale * .083, -.49, .61);
    if (layout.beacon) {
      const { x, y, r, angle, opacity } = layout.beacon;
      nebula(x, y, r, angle, opacity);
    }
    for (const [x, y, size, phase, speed] of twinkles) {
      const d = size * Math.min(1, height / 470);
      ctx.globalAlpha = .54 + .44 * Math.sin(speed * time + phase);
      ctx.drawImage(glimmer, x * width - d / 2, y * height - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
    meteor(ctx, glimmer, time, width, height);

    function ball(image, x, y, r) {
      ctx.drawImage(image, x - r, y - r, 2 * r, 2 * r);
    }
    if (planets.terra) {
      const { x, y, r } = planets.terra;
      ctx.globalAlpha = .65;
      ball(terra(time), x, y, r);
      ctx.globalAlpha = 1;
    }

    function system(planet, ringed) {
      const { x, y, r } = planet;
      const tilt = ringed ? -.32 + .065 * Math.sin(time * .16) : .18;
      ctx.save();
      ctx.translate(x, y);
      function satellites(front) {
        for (const [a, b, size, plane, period, start] of ringed ? saturnMoons : iceMoons) {
          const phase = start + time * TAU / period;
          const depth = Math.sin(phase);
          if ((depth > 0) !== front) continue;
          const dx = a * r * Math.cos(phase), dy = b * r * depth;
          const mx = dx * Math.cos(plane) - dy * Math.sin(plane);
          const my = dx * Math.sin(plane) + dy * Math.cos(plane);
          const radius = size * r * (1 + .16 * depth);
          if (front && Math.hypot(mx, my) < r + radius * 2) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, TAU);
            ctx.clip();
            ctx.fillStyle = '#4759773d';
            ctx.beginPath();
            ctx.arc(mx + radius * .74, my + radius * .58, radius * .86, 0, TAU);
            ctx.fill();
            ctx.restore();
          }
          ball(moon, mx, my, radius);
        }
      }
      satellites(false);
      ctx.save();
      ctx.rotate(tilt);
      // Draw the far half behind the disk, then its equator and the near half.
      if (ringed) ctx.drawImage(belt, 0, 0, 660, 36, -2.2 * r, -.24 * r, 4.4 * r, .24 * r);
      ball(ringed ? saturn(time) : ice(time), 0, 0, r);
      if (ringed) ctx.drawImage(belt, 0, 36, 660, 36, -2.2 * r, 0, 4.4 * r, .24 * r);
      ctx.restore();
      satellites(true);
      ctx.restore();
    }
    system(planets.saturn, true);
    system(planets.blue, false);
    ctx.restore();
  };
}
