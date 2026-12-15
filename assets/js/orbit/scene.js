import { createSky } from './sky.js';
import { createEarth } from './earth.js';
import { drawTraveler, ACTIVITY_COUNT, ACTIVITY_SECONDS } from './traveler.js';
import { drawSignal } from './signal.js';

const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
const point = (x, y, r) => ({ x, y, r });

// The unobstructed view keeps the original panorama. For the page background,
// place the character and the signal in the gutters when there is room.
function compose(w, h, expanded) {
  const compact = w <= 680;
  const portrait = w < h * .86;
  const scale = portrait ? w : Math.min(h, w * .62);
  if (expanded) {
    return {
      compact,
      earth: point(w * (portrait ? .25 : .125), h - scale * .34, w * (portrait ? .68 : .32)),
      actor: scale * (portrait ? .32 : .225),
      saturn: point(w * (portrait ? .64 : .61), h * (portrait ? .4 : .5), scale * .126),
      blue: point(w * (portrait ? .25 : .865), h * .2, scale * .095),
      terra: point(w * (portrait ? .27 : .25), h * (portrait ? .48 : .365), scale * .026),
      galaxy: point(w * (portrait ? .71 : .834), h * (portrait ? .64 : .715), w * (portrait ? .2 : .126)),
      unit: Math.min(w * .0046, clamp(scale / 184, 2, 5))
    };
  }
  if (compact) {
    return {
      compact,
      earth: point(w * .16, h - scale * .21, w * .55),
      actor: Math.min(98, scale * .205),
      saturn: point(w * .84, Math.min(h * .345, 275), scale * .064),
      blue: point(w * .14, Math.min(h * .2, 162), scale * .061),
      galaxy: point(w * .81, h - scale * .2, w * .18),
      unit: Math.min(2, w * .00395)
    };
  }
  const margin = (w - 1120) / 2;
  const wide = margin >= 70;
  const inset = clamp(margin / 2, 43, w * .125);
  return {
    compact, wide,
    earth: point(wide ? inset : w * .14, h - scale * .295, w * .32),
    actor: wide ? Math.min(scale * .225, clamp(margin * .56, 50, 186)) : Math.min(119, scale * .17),
    saturn: point(w * .61, h * .5, scale * .126),
    blue: wide
      ? point(w - inset, h * .23, Math.min(scale * .086, Math.max(20, margin * .215)))
      : point(w * .597, Math.min(171, h * .21), scale * .056),
    terra: point(wide ? inset : w * .25, h * .365, scale * .026),
    galaxy: point(wide ? w - inset : w * .835, h * .715, w * .126),
    unit: wide ? clamp(margin / 75, 1.14, 4) : 2.4
  };
}

function label(button, text, alternate) {
  button.title = text;
  button.setAttribute('aria-label', text);
  button.classList.toggle('alternate', alternate);
}

function target(button, x, y, w, h) {
  Object.assign(button.style, {
    left: (x - w / 2) + 'px', top: (y - h / 2) + 'px',
    width: w + 'px', height: h + 'px'
  });
}

function start(stage) {
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const home = stage.parentNode;
  const controls = stage.querySelector('.orbit-controls');
  const menu = document.querySelector('.home-nav-toggle');
  const pause = stage.querySelector('.orbit-pause');
  const expand = stage.querySelector('.orbit-expand');
  const traveler = stage.querySelector('.orbit-traveler');
  const signal = stage.querySelector('.orbit-signal');
  const viewer = document.createElement('dialog');
  viewer.className = 'orbit-viewer';
  viewer.setAttribute('aria-label', stage.getAttribute('aria-label'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let sky, earth;
  const pose = 2.58;
  let paused = motion.matches;
  let time = 0, activityTime = pose;
  let message = 0, received = paused ? -2 : 2.5;
  let frame = 0, last = 0;
  let width, height, layout;

  function draw() {
    if (!layout || document.hidden) return;
    sky ??= createSky();
    earth ??= createEarth();
    const { earth: globe, actor, galaxy, unit } = layout;
    sky(ctx, time, width, height, layout);
    ctx.save();
    ctx.translate(globe.x, globe.y);
    const depth = height - globe.y;
    // The layout specifies the half-width of the visible cap at the bottom edge.
    const radius = (globe.r ** 2 + depth ** 2) / (2 * depth);
    earth(ctx, time, radius, depth);
    ctx.translate(-actor * .15, actor * .085);
    drawTraveler(ctx, activityTime, actor);
    ctx.restore();
    ctx.save();
    ctx.translate(galaxy.x, galaxy.y);
    drawSignal(ctx, time - received, message, unit);
    ctx.restore();
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    const pixels = viewer.open ? 3600000 : 2400000;
    const dpi = Math.min(devicePixelRatio, 2, Math.sqrt(pixels / (width * height)));
    canvas.width = Math.round(width * dpi);
    canvas.height = Math.round(height * dpi);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    layout = compose(width, height, viewer.open);
    const { actor, earth, galaxy, unit } = layout;
    traveler.hidden = signal.hidden = !viewer.open && !layout.wide;
    target(traveler, earth.x, earth.y - actor * .47, actor * 1.59, actor * 1.2);
    target(signal, galaxy.x, galaxy.y - 10 * unit, 69 * unit, 38 * unit);
    draw();
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (!last) last = now;
    const elapsed = now - last;
    if (elapsed < 1000 / (viewer.open ? 30 : 24) - .5) return;
    last = now;
    const delta = Math.min(.1, elapsed / 1000);
    time += delta;
    activityTime += delta;
    if (time - received > 14 + 3 * Math.sin(message * 7)) {
      message++;
      received = time;
    }
    draw();
  }

  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
    label(pause, paused ? 'Play animation / 播放动画' : 'Pause animation / 暂停动画', paused);
    label(expand, viewer.open ? 'Back to homepage / 返回主页' : 'View sky / 单独欣赏星空', viewer.open);
  }

  traveler.title = traveler.getAttribute('aria-label');
  signal.title = signal.getAttribute('aria-label');
  traveler.addEventListener('click', () => {
    const next = (Math.floor(activityTime / ACTIVITY_SECONDS) + 1) % ACTIVITY_COUNT;
    activityTime = next * ACTIVITY_SECONDS + pose;
    draw();
  });
  signal.addEventListener('click', () => {
    message++;
    received = time - (paused ? 2 : .12);
    draw();
  });
  pause.addEventListener('click', () => {
    paused = !paused;
    update();
  });
  expand.hidden = !viewer.showModal;
  expand.addEventListener('click', () => {
    if (viewer.open) return viewer.close();
    document.body.append(viewer);
    stage.prepend(controls);
    viewer.append(stage);
    viewer.showModal();
    update();
    resize();
    expand.focus({ preventScroll: true });
  });
  viewer.addEventListener('close', () => {
    menu.before(controls);
    home.prepend(stage);
    viewer.remove();
    update();
    resize();
    expand.focus({ preventScroll: true });
  });

  motion.addEventListener('change', () => {
    paused = motion.matches;
    update();
  });
  document.addEventListener('visibilitychange', () => {
    update();
    if (!document.hidden) draw();
  });
  new ResizeObserver(resize).observe(stage);
  update();
  menu.before(controls);
  controls.hidden = false;
}

const stage = document.querySelector('.profile-orbit');
if (stage) start(stage);
