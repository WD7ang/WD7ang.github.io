import { planetPositions } from './sky.js?v=5';
import { drawStarship } from './starship.js';

const mix = (a, b, t) => a + (b - a) * t;

function worlds(time, width, height, layout) {
  const { saturn, blue, terra, distant } = planetPositions(time, width, height, layout);
  return [saturn, blue, ...distant, terra].filter(Boolean);
}

// Parameterize both legs from their distant endpoint to the same hover point.
// On departure the ship follows a different arc in the opposite time direction.
export function chartCourse(width, height, layout, visit, hover) {
  function leg(time, seed, planet) {
    const bodies = worlds(time, width, height, layout);
    const candidates = bodies.filter(body =>
      Math.hypot(body.x - hover.x, body.y - hover.y) > body.r + Math.min(width, height) * .29);
    let origin, index;
    if (planet && candidates.length) {
      origin = candidates[Math.floor(seed * candidates.length)];
      index = bodies.indexOf(origin);
    } else {
      // Keep the first frame fully outside the viewport.
      const gap = 26 * hover.unit;
      if (seed < .34) origin = { x: width * (.1 + 2.3 * seed), y: -gap };
      else {
        const x = hover.x < width / 2 ? width + gap : -gap;
        const y = height * (.07 + (seed - .34) * .58);
        // A low approach from the left can cross the heart in landscape view.
        const { earth } = layout;
        const aboveCircle = earth.y - 54 * earth.circleUnit - 20 * hover.unit;
        origin = { x, y: x < 0 ? Math.min(y, aboveCircle) : y };
      }
    }
    const dx = hover.x - origin.x, dy = hover.y - origin.y;
    const curve = Math.min(.21 * height, .24 * Math.hypot(dx, dy));
    const bend = {
      x: (origin.x + hover.x) / 2 + (dy < 0 ? -1 : 1) * curve * .62,
      y: Math.max(20 * hover.unit, Math.min(origin.y, hover.y) - curve)
    };
    function point(u) {
      const t = u + u * u * (1 - u);
      return {
        x: mix(mix(origin.x, bend.x, t), mix(bend.x, hover.x, t), t),
        y: mix(mix(origin.y, bend.y, t), mix(bend.y, hover.y, t), t)
      };
    }
    const initial = index == null ? .44 : Math.min(.21, origin.r / (26 * hover.unit));
    return { point, index, initial };
  }
  const inbound = leg(visit.start, visit.route.inbound, visit.route.planet);
  const outbound = leg(visit.end, visit.route.outbound, !visit.route.planet);
  return { inbound, outbound, width, height };
}

export function shipPosition(time, visit, placement) {
  const { start, dock, leave, end } = visit;
  const { hover, course } = placement;
  const arriving = time < dock;
  const leg = arriving ? course.inbound : course.outbound;
  const progress = arriving ? (time - start) / (dock - start) : (end - time) / (end - leave);
  const u = Math.max(0, Math.min(1, progress));
  const { x, y } = leg.point(u);
  const hoverAmount = u ** 4;
  const unit = hover.unit * mix(leg.initial, 1, u * u * (3 - 2 * u));
  const thrust = 1 - hoverAmount;
  const tilt = .245 * thrust * Math.sign(hover.x - leg.point(0).x) * (arriving ? 1 : -1);
  return { x, y: y + Math.sin(time * 2.7) * unit * .82 * hoverAmount, unit, tilt, thrust, leg, arriving, u };
}

export function drawShip(ctx, time, visit, placement, layout, speaking) {
  const { course } = placement;
  const { x, y, unit, tilt, thrust, leg, arriving, u } = shipPosition(time, visit, placement);
  ctx.save();
  if (u < 1 && leg.index != null) {
    // The pilot emerges from behind the moving planet, not on its surface.
    const body = worlds(time, course.width, course.height, layout)[leg.index];
    ctx.beginPath();
    ctx.rect(0, 0, course.width, course.height);
    ctx.moveTo(body.x + body.r, body.y);
    ctx.arc(body.x, body.y, body.r, 0, Math.PI * 2);
    ctx.clip('evenodd');
  }
  if (thrust > .01) {
    ctx.save();
    for (let i = 1; i <= 21; i++) {
      const f = i / 21, past = u + (arriving ? -1 : 1) * f * .2;
      if (past < 0 || past > 1) break;
      const p = leg.point(past);
      const size = unit * (2.3 - 1.8 * f);
      ctx.globalAlpha = (.91 - .8 * f) * thrust * Math.min(1, u * 12);
      ctx.fillStyle = i % 3 ? '#f7ffff' : '#53dffa';
      ctx.fillRect(p.x - size / 2, p.y + unit * (9 + f * Math.sin(i * 7) * 3), size, size);
    }
    ctx.restore();
  }
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(unit, unit);
  drawStarship(ctx, time, visit.species, thrust, speaking);
  ctx.restore();
}
