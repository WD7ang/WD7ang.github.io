import { createSky } from './sky.js?v=4';
import { createEarth } from './earth.js?v=4';
import { drawFlight } from './transport.js?v=3';
import { drawTraveler, greeting, canGreet, ACTIVITY_COUNT, ACTIVITY_SECONDS } from './traveler.js?v=4';
import { createReceiver, placeSignal, drawSignal } from './signal.js?v=4';
import { setDialogue } from './dialogue.js';
import { chartCourse, shipPosition } from './journey.js';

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
      compact, expanded,
      earth: point(w * (portrait ? .24 : .125), h - scale * (portrait ? .51 : .435), w * (portrait ? .81 : .425)),
      actor: scale * (portrait ? .29 : .209),
      saturn: point(w * (portrait ? .64 : .63), h * (portrait ? .37 : .46), scale * .122),
      blue: point(w * (portrait ? .25 : .865), h * .2, scale * .095),
      terra: point(w * (portrait ? .27 : .25), h * (portrait ? .48 : .365), scale * .026),
      galaxy: point(w * (portrait ? .71 : .834), h * (portrait ? .595 : .715), w * (portrait ? .2 : .126)),
      unit: Math.min(w * .0056, clamp(scale / 198, 2, 5))
    };
  }
  if (compact) {
    return {
      compact,
      earth: point(w * .16, h - scale * .335, w * .725),
      actor: Math.min(98, scale * .205),
      saturn: point(w * .84, Math.min(h * .345, 275), scale * .064),
      blue: point(w * .14, Math.min(h * .2, 162), scale * .061),
      galaxy: point(w * .81, h - scale * .29, w * .18),
      unit: Math.min(2, w * .00395)
    };
  }
  const margin = (w - 1120) / 2;
  const wide = margin >= 70;
  const inset = clamp(margin / 2, 43, w * .125);
  return {
    compact, wide,
    earth: point(wide ? inset : w * .14, h - scale * .40, w * .414),
    actor: wide ? Math.min(scale * .225, clamp(margin * .56, 50, 186)) : Math.min(119, scale * .17),
    saturn: point(w * .61, h * .5, scale * .126),
    blue: wide
      ? point(w - inset, h * .23, Math.min(scale * .086, Math.max(20, margin * .215)))
      : point(w * .597, Math.min(171, h * .21), scale * .056),
    terra: point(wide ? inset * 1.24 : w * .25, h * .312, scale * .024),
    galaxy: point(wide ? w - inset : w * .835, h * .715, w * .126),
    unit: wide ? clamp((margin - 8) / 72, 1.25, 4) : 2.4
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
  const globeControl = stage.querySelector('.orbit-earth');
  const traveler = stage.querySelector('.orbit-traveler');
  const signal = stage.querySelector('.orbit-signal');
  const guest = signal.querySelector('span');
  const viewer = document.createElement('dialog');
  viewer.className = 'orbit-viewer';
  viewer.setAttribute('aria-label', stage.getAttribute('aria-label'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let sky, earth;
  const pose = 2.58;
  let paused = motion.matches;
  let time = 0, activityTime = pose;
  const receive = createReceiver();
  let visit, placement;
  let nextVisit = paused ? 0 : .65 + Math.random() * 1.15;
  let frame = 0, last = 0;
  let turn = 0, drag = null;
  let width, height, layout;
  const activity = () => Math.floor(activityTime / ACTIVITY_SECONDS) % ACTIVITY_COUNT;

  function positionGuest() {
    placement = placeSignal(width, height, layout, visit, placement);
    const { x, y, w, h } = placement;
    target(guest, x, y, w, h);
  }

  function arrive() {
    if (paused && !canGreet(activityTime)) {
      activityTime = Math.round(activityTime / ACTIVITY_SECONDS) * ACTIVITY_SECONDS + pose;
    }
    const from = greeting(time, visit, placement, layout);
    visit = receive(time, activity(), paused);
    visit.from = from;
    nextVisit = visit.end + 2.5 + Math.random() * 8;
    positionGuest();
  }

  function draw() {
    if (!layout || document.hidden) return;
    sky ??= createSky();
    earth ??= createEarth();
    const { earth: globe, actor } = layout;
    if (visit && time >= visit.end) visit = null;
    if (!visit && time >= nextVisit && canGreet(activityTime)) arrive();
    if (visit) {
      placement.ship = shipPosition(time, visit, placement);
      // The activity can change while the ship approaches or on a manual tap.
      if (visit.activity !== activity()) setDialogue(visit, activity());
    }
    const docked = !!visit && time >= visit.dock && time < visit.leave;
    if (guest.hidden === docked) guest.hidden = !docked;
    sky(ctx, time, width, height, layout);
    ctx.save();
    ctx.translate(globe.x, globe.y);
    const depth = height - globe.y;
    drawFlight(ctx, time, globe.r, depth, actor);
    earth(ctx, time, globe.radius, depth, globe.x, turn);
    ctx.translate(-actor * .15, actor * .085);
    drawTraveler(ctx, activityTime, actor, greeting(time, visit, placement, layout), time);
    ctx.restore();
    if (visit) drawSignal(ctx, time, visit, placement, layout, activityTime);
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (width === rect.width && height === rect.height &&
        !!layout.expanded === viewer.open && layout.dpr === devicePixelRatio) return;
    width = rect.width;
    height = rect.height;
    const pixels = viewer.open ? 3600000 : 2400000;
    const dpi = Math.min(devicePixelRatio, 2, Math.sqrt(pixels / (width * height)));
    canvas.width = Math.round(width * dpi);
    canvas.height = Math.round(height * dpi);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    layout = compose(width, height, viewer.open);
    layout.dpr = devicePixelRatio;
    const { actor, earth, galaxy, unit } = layout;
    // Use the same circular cap for the terrain and the drag target.
    const depth = height - earth.y;
    earth.radius = (earth.r ** 2 + depth ** 2) / (2 * depth);
    globeControl.hidden = !viewer.open;
    if (viewer.open) {
      target(globeControl, width / 2, earth.y + depth / 2, width, depth);
      globeControl.style.clipPath = `circle(${earth.radius}px at ${earth.x}px ${earth.radius}px)`;
    }
    traveler.hidden = signal.hidden = !viewer.open && !layout.wide;
    target(traveler, earth.x, earth.y - actor * .47, actor * 1.59, actor * 1.2);
    target(signal, galaxy.x, galaxy.y, Math.min(64 * unit, 1.9 * (width - galaxy.x)), Math.max(44, 24 * unit));
    if (visit) positionGuest();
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
    const talking = visit && time >= visit.dock - .3 && time < visit.leave + .65;
    if (!talking || !canGreet(activityTime)) activityTime += delta;
    draw();
  }

  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
    label(pause, paused ? 'Play animation / 播放动画' : 'Pause animation / 暂停动画', paused);
    label(expand, viewer.open ? 'Back to homepage / 返回主页' : 'View sky / 单独欣赏星空', viewer.open);
  }

  globeControl.title = globeControl.getAttribute('aria-label');
  globeControl.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    globeControl.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, start: turn, moved: false };
  });
  globeControl.addEventListener('pointermove', event => {
    if (!drag || !globeControl.hasPointerCapture(event.pointerId)) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 4) return;
    drag.moved = true;
    turn = drag.start + 2 * dx / layout.earth.r;
    if (paused) draw();
  });
  globeControl.addEventListener('click', event => {
    if (!event.detail || !drag?.moved) {
      turn += Math.PI / 4;
      draw();
    }
    drag = null;
  });
  globeControl.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    turn += (event.key === 'ArrowLeft' ? -1 : 1) * Math.PI / 12;
    draw();
  });
  traveler.title = traveler.getAttribute('aria-label');
  signal.title = signal.getAttribute('aria-label');
  traveler.addEventListener('click', () => {
    const next = (Math.floor(activityTime / ACTIVITY_SECONDS) + 1) % ACTIVITY_COUNT;
    activityTime = next * ACTIVITY_SECONDS + pose;
    draw();
  });
  signal.addEventListener('click', () => {
    if (paused || !visit) {
      arrive();
    } else if (time >= visit.dock) {
      // A manual switch still lets the current pilot fly out first.
      if (time < visit.leave) {
        visit.leave = time;
        visit.end = time + 1.18;
        placement.course = chartCourse(width, height, layout, visit, placement.hover);
      }
      nextVisit = visit.end;
    }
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
