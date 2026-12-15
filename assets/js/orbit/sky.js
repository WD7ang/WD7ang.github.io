// The sky, rings and planets are painted once, in their own coordinate systems.
// Only the orbits, twinkling stars and occasional meteor need work each frame.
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

function globe(type, size) {
  const ctx = surface(size, size);
  const image = ctx.createImageData(size, size);
  const data = image.data;
  const saturn = type === 'saturn', ice = type === 'ice';
  for (let y = 0, p = 0; y < size; y++) {
    for (let x = 0; x < size; x++, p += 4) {
      const u = (x + .5) * 2 / size - 1, v = (y + .5) * 2 / size - 1;
      const radius = Math.sqrt(u * u + v * v);
      if (radius > 1) continue;
      const z = Math.sqrt(1 - radius * radius);
      const light = saturn ? -.46 * u - .79 * v : -.73 * u - .61 * v;
      const sun = clamp(.42 + .56 * light - .045 * z);
      const edge = clamp(light * 2 + .2) * (1 - z) ** 5;
      const longitude = Math.atan2(u, z);
      let red, green, blue;
      if (saturn) {
        const lat = Math.asin(.995 * v - z * .10);
        const eddy = clouds(5 * longitude, 13 * lat);
        const stripe = lat + .15 * eddy + .01 * noise(31 * longitude, 53 * lat);
        const bands = noise(32, stripe * 15) * .61 + noise(33, stripe * 57) * .31 +
          noise(10, stripe * 125) * .08;
        const tint = smooth(clamp(1.75 * bands - .33));
        red = 249 + 13 * tint;
        green = 209 + 34 * tint;
        blue = 187 + 54 * tint;
      } else if (ice) {
        const lat = Math.asin(v);
        const a = longitude * 3 + lat * 2, b = lat * 3.8;
        const flow = clouds(a, b);
        const detail = clouds(a * 2.5 + flow * 3, b * 2.5 + flow * 5);
        const land = smooth(clamp((flow + detail * .6 - .74) * 10));
        const frost = smooth(clamp((detail + Math.abs(v) * .12 - .51) * 10));
        red = mix(153 + land * 52, 234, frost);
        green = mix(191 + land * 26, 243, frost);
        blue = mix(211 - land * 25, 251, frost);
      } else {
        const rock = (clouds(6 * longitude, v * 9) - .5) * 74;
        red = 247 + rock;
        green = (type === 'terra' ? 209 : 244) + rock;
        blue = (type === 'terra' ? 184 : 241) + rock;
      }
      // Cool reflected light below, warm sunlight and a narrow atmospheric rim above.
      const haze = 13 * Math.pow(clamp(v), 3);
      const weight = .12 + .88 * sun;
      const shine = 111 * edge + 12 * sun ** 5 + haze;
      data[p] = mix(131, red, weight) + shine;
      data[p + 1] = mix(161, green, weight) + shine;
      data[p + 2] = mix(186, blue, weight) + shine;
      data[p + 3] = 255 * clamp((1 - radius) * size / 2);
    }
  }
  ctx.putImageData(image, 0, 0);
  return ctx.canvas;
}

function ringedPlanet() {
  const ctx = surface(660, 324);
  ctx.translate(330, 162);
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
  ctx.drawImage(globe('saturn', 300), -1, -1, 2, 2);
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

export function createSky() {
  const stars = starfield(1920, 690);
  const galaxy = spiral(), glimmer = glint();
  const saturn = ringedPlanet(), ice = globe('ice', 216);
  const moon = globe('moon', 72), terra = globe('terra', 84);
  const rand = randomSource(42);
  const twinkles = Array.from({ length: 116 }, () =>
    [rand(), rand(), 5 + rand() ** 2 * 10, rand() * TAU, .5 + rand() * 1.5]);

  return function drawSky(ctx, time, width, height, layout) {
    const { compact, galaxy: g, saturn: s, blue: b } = layout;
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
    for (const [x, y, size, phase, speed] of twinkles) {
      const d = size * Math.min(1, height / 470);
      ctx.globalAlpha = .54 + .44 * Math.sin(speed * time + phase);
      ctx.drawImage(glimmer, x * width - d / 2, y * height - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
    if (layout.haze) {
      ctx.fillStyle = layout.haze;
      ctx.fillRect(0, 0, width, height);
    }
    meteor(ctx, glimmer, time, width, height);

    function ball(image, x, y, r) {
      ctx.drawImage(image, x - r, y - r, 2 * r, 2 * r);
    }
    if (layout.terra) {
      const { x, y, r } = layout.terra;
      ctx.globalAlpha = .65;
      ball(terra, x + .09 * r * Math.sin(time * .2), y + .19 * r * Math.sin(time * .28), r);
      ctx.globalAlpha = 1;
    }

    function system(planet, ringed) {
      const { x, y, r } = planet;
      const tilt = ringed ? -.46 : .34;
      ctx.save();
      const drift = time * (ringed ? .29 : .34);
      ctx.translate(x + .08 * r * Math.sin(drift), y + (ringed ? .16 : -.18) * r * Math.sin(drift));
      ctx.rotate(tilt);
      function satellites(front) {
        for (let i = 0; i < 2; i++) {
          const phase = (ringed ? -.07 : i ? .44 : -.18) + i * Math.PI + time *
            (ringed ? .135 - .034 * i : .16 - .052 * i);
          const depth = Math.sin(phase);
          if ((depth > 0) !== front) continue;
          const distance = ringed ? 2.23 : 1.82;
          const dx = distance * r * Math.cos(phase), dy = depth * r * (ringed ? .96 : 1.05);
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(-tilt);
          ball(moon, 0, 0, (.145 + .06 * i) * r * (1 + .09 * depth));
          ctx.restore();
        }
      }
      satellites(false);
      ctx.save();
      ctx.rotate(-tilt);
      if (ringed) {
        ctx.rotate(-.32);
        ctx.drawImage(saturn, -2.2 * r, -1.08 * r, 4.4 * r, 2.16 * r);
      } else {
        ball(ice, 0, 0, r);
      }
      ctx.restore();
      satellites(true);
      ctx.restore();
    }
    system(s, true);
    system(b, false);
    ctx.restore();
  };
}
