import { createSky } from './sky.js';
import { createEarth } from './earth.js';
import { drawTraveler, ACTIVITY_COUNT, ACTIVITY_SECONDS } from './traveler.js';
import { drawSignal } from './signal.js';

const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
const point = (x, y, r) => ({ x, y, r });

// Leave the middle of the banner free for the intro, and use its side margins
// for the planets. In the expanded view the composition can use the whole sky.
function compose(w, h, expanded, profile) {
  const compact = matchMedia('(max-width: 680px)').matches;
  if (expanded) {
    const portrait = w < h * .86;
    const scale = portrait ? w : Math.min(h, w * .62);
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
      earth: point(w * .18, h - 62, w * .38),
      actor: clamp(w * .165, 54, 82),
      saturn: point(w * .825, h * .44, w * .056),
      blue: point(w * .147, h * .24, w * .049),
      galaxy: point(w * .765, h - 35, w * .18),
      unit: clamp(w / 214, 1.55, 2.4)
    };
  }
  const side = profile.left;
  const wide = matchMedia('(min-width: 1420px)').matches;
  const actor = wide ? clamp(side * .46, 76, 132) : clamp(w * .065, 63, 92);
  const depth = wide ? Math.min(160, w * .078) : clamp(w * .075, 70, 106);
  const blue = wide
    ? point(w - side * .55 - 16, h * .245, Math.min(68, side * .173))
    : point(profile.photo - clamp((w - 630) * .25, 50, 146), w < 840 ? 66 : 102,
      clamp((w - 630) * .105, 16, 46));
  return {
    compact,
    earth: point(wide ? Math.min(w * .125, side * .52) : w * .133, h - depth, w * .304),
    actor,
    saturn: point(w * .565, h - (wide ? 116 : 125), clamp(w * .048, 41, 72)),
    blue,
    terra: wide && point(side * .68, h * .324, h * .026),
    galaxy: point(w * .825, h - (wide && side > 310 ? 100 : 58), w * .111),
    unit: clamp(w / 510, 2, 3.6)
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
  const intro = home.querySelector('.profile-overview');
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
  let visible = false, frame = 0, last = 0;
  let width, height, layout;

  function draw() {
    if (!layout || !visible || document.hidden) return;
    // Skip texture generation for visitors who land directly on a paper.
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
    const bounds = intro.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    const dpi = Math.min(devicePixelRatio, 2, Math.sqrt(3600000 / (width * height)));
    canvas.width = Math.round(width * dpi);
    canvas.height = Math.round(height * dpi);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    const profile = {
      left: bounds.left - rect.left,
      right: bounds.right - rect.left,
      photo: intro.querySelector('.profile-photo').getBoundingClientRect().left - rect.left
    };
    layout = compose(width, height, viewer.open, profile);
    const { actor, earth, galaxy, unit, compact } = layout;
    target(traveler, earth.x, earth.y - actor * .47, actor * 1.59, actor * 1.2);
    target(signal, galaxy.x, galaxy.y - 10 * unit, 69 * unit, 38 * unit);
    if (!viewer.open) {
      const x = compact ? width / 2 : (profile.left + profile.right) / 2 - 135;
      const y = compact ? 220 : 225;
      const haze = ctx.createRadialGradient(x, y, 0, x, y, compact ? 150 : 575);
      haze.addColorStop(0, '#f6faffa6');
      haze.addColorStop(.68, '#f6faff55');
      haze.addColorStop(1, '#f6faff00');
      layout.haze = haze;
    }
    draw();
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (!last) last = now;
    const elapsed = now - last;
    if (elapsed < 1000 / 30 - .5) return;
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
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
    label(pause, paused ? 'Play animation / 播放动画' : 'Pause animation / 暂停动画', paused);
    label(expand, viewer.open ? 'Close / 关闭星空' : 'Expand sky / 放大星空', viewer.open);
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
    viewer.append(stage);
    viewer.showModal();
    update();
    resize();
    expand.focus({ preventScroll: true });
  });
  viewer.addEventListener('close', () => {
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
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
    if (visible) draw();
  }).observe(stage);
  new ResizeObserver(resize).observe(stage);
  update();
  stage.querySelector('.orbit-controls').hidden = false;
}

const stage = document.querySelector('.profile-orbit');
if (stage) start(stage);
