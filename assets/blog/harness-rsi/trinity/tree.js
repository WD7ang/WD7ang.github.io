// One position unit is a single visit. Each round visits the eleven nodes in breadth-first order.
const order = ['c','d','a','b','e','cd','ca','da','db','ef','cda'];
const positions = {
  c:[149,370], d:[459,370], a:[630,370], b:[777,370], e:[924,370],
  cd:[76,231], ca:[222,231], da:[386,231], db:[532,231], ef:[924,231],
  cda:[76,101],
};
const rounds = 4;
const end = order.length * rounds;
const $ = selector => document.querySelector(selector);
const timeline = $('#timeline');
const toggle = $('#toggle');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const refs = {};
const moduleId = number => 'M' + String(number).padStart(2, '0');
const color = key => 'var(--' + key.at(-1) + ')';
const badges = key => '<span class="path">' + [...key].map(c =>
  '<i style="--color:' + color(c) + '">' + c + '</i>').join('') + '</span>';
const preview = (key, round) => 'levels/' + [...key].join('-') + '-it' + round + '.webp';

const benchmarks = Object.values(nodes).flatMap(n => n.benchmarks);
function means(split) {
  const rows = benchmarks.filter(row => row[1] === split);
  return Array.from({length: rounds + 1}, (_,i) =>
    (rows.reduce((sum,row) => sum + row[2][i], 0) / rows.length).toFixed(2));
}
const train = means(0);
const unseen = means(1);

let position = reduced.matches ? end : 0;
let playing = !reduced.matches;
let visible = false;
let hovered = '';
let selected = '';
let previousFrame = '';
let lastTime;
let frame;

function addButton(parent, key, className) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', nodes[key].name);
  button.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') { hovered = key; draw(); }
  });
  button.addEventListener('pointerleave', () => { hovered = ''; draw(); });
  button.addEventListener('click', () => {
    selected = selected === key ? '' : key;
    playing = false;
    updateClock();
  });
  parent.append(button);
  return button;
}

// Stack slots are stable as inherited modules and revisions appear.
function buildNode(key) {
  const [x,y] = positions[key];
  const parent = key.slice(0,-1);
  const [parentX, parentY] = positions[parent] || [505,439];
  const slots = [...key].flatMap((_,i) => {
    const owner = key.slice(0,i + 1);
    return nodes[owner].modules.map(id => ({ id, owner }));
  });
  const rows = Math.ceil(slots.length / 3);
  const startY = parent ? parentY - 48 : parentY - 4;
  const endY = y + 42;
  const midY = (startY + endY) / 2;
  const link = document.createElementNS('http://www.w3.org/2000/svg','path');
  link.setAttribute('d', 'M' + parentX + ' ' + startY + ' C' + parentX + ' ' + midY + ' ' + x + ' ' + midY + ' ' + x + ' ' + endY);
  $('#links').append(link);

  const node = addButton($('#tree'), key, 'node');
  node.style.left = x / 10 + '%';
  node.style.top = y / 4.6 + '%';
  node.innerHTML = '<span class="label">' + badges(key) + '<span class="name">' + nodes[key].name + '</span></span>';
  const status = document.createElement('span');
  status.className = 'status';
  status.style.bottom = (rows * 365 + 148) + '%';
  node.append(status);
  slots.forEach((slot,i) => {
    const row = Math.floor(i/3);
    const count = Math.min(3, slots.length - row*3);
    const brick = document.createElement('span');
    brick.className = 'brick' + (key === slot.owner ? '' : ' inherited');
    brick.style.bottom = (110 + row * 370) + '%';
    brick.style.left = (35 + (i%3 - (count-1)/2) * 32) + '%';
    brick.style.setProperty('--color', color(slot.owner));
    brick.title = moduleId(slot.id) + ' · ' + moduleNames[slot.id];
    slot.element = brick;
    node.append(brick);
  });
  refs[key] = { node, link, slots, status };
}

order.forEach(buildNode);
Object.keys(positions).sort((a,b) => positions[a][0] - positions[b][0]).forEach(key => {
  const thumb = addButton($('#levels'), key, 'thumb');
  const img = new Image();
  img.alt = '';
  img.src = preview(key, 1);
  thumb.append(img);
  thumb.insertAdjacentHTML('beforeend', badges(key));
  Object.assign(refs[key], {thumb, img});
});

function renderDetail(key, round, visiting, level) {
  const { name, events, benchmarks } = nodes[key];
  const turn = key === visiting ? round : Math.max(1,level);
  const id = events[turn - 1];
  const kind = events.indexOf(id) < turn-1 ? 'revised' : 'new module';
  const label = hovered || selected ? 'Selected node' : visiting ? 'Iteration ' + round + ' · visiting' : 'Node';
  const bars = benchmarks.map(([title,test,scores]) => {
    const v = scores[level];
    const barColor = ['#b9bdc8','var(--accent)','#db7633','#16858d','var(--c)'][level];
    return '<div class="bench"><span>' + title + (test ? ' <em>unseen</em>' : '') + '</span>' +
      '<i title="H₀ ' + scores[0] + ' → ' + v + '"><i style="--bar:' + barColor + ';--width:' + v + '%"></i></i>' +
      '<b>' + v + '</b></div>';
  }).join('');
  $('#detail').innerHTML = '<small>' + label + '</small><h2>' + badges(key) + name + '</h2>' +
    '<div class="event' + (level < turn ? ' pending' : '') + '"><b>it ' + turn + '</b>' +
    '<span class="tag" style="--color:' + color(key) + '">' + moduleId(id) + '</span>' +
    '<span><b>' + kind + '</b> · ' + moduleNames[id] + '</span></div>' +
    (bars ? '<div class="scores">Benchmarks here · H₀ → now</div>' + bars :
      '<div class="scores">Video-Index and Video-MME-v2 are evaluated at the child node e → f.</div>');
}

function draw() {
  timeline.value = position;
  timeline.style.setProperty('--position', position / end * 100 + '%');
  const count = Math.floor(position);
  const visiting = count < end ? order[count % order.length] : '';
  const fraction = position - count;
  const round = Math.min(rounds, Math.floor(count / order.length) + 1);
  const phase = fraction < .22 ? 'level' : fraction < .45 ? 'fail' : fraction < .69 ? 'evolve' : 'ok';
  const updated = count + Number(fraction >= .62);
  const focus = hovered || selected || visiting || 'cda';
  const state = [count, phase, updated, selected, hovered].join('-');
  if (state === previousFrame) return;
  previousFrame = state;
  const completed = Math.floor(updated / order.length);
  const visits = key => Math.ceil((updated - order.indexOf(key)) / order.length);
  timeline.setAttribute('aria-valuetext', 'Iteration ' + round + ', ' + updated + ' of ' + end + ' updates');
  $('#round').textContent = round;
  $('#train').textContent = train[completed];
  $('#unseen').textContent = unseen[completed];
  document.querySelectorAll('nav button').forEach((button, i) => {
    button.setAttribute('aria-pressed', round === i + 1);
    button.classList.toggle('past', i + 1 < round);
  });
  for (const key of order) {
    const {node, thumb, img, link, slots, status} = refs[key];
    const current = visiting === key;
    for (const el of [node,thumb]) {
      el.classList.toggle('selected', focus === key);
      el.setAttribute('aria-pressed', selected === key);
    }
    if (img.getAttribute('src') !== preview(key, round)) img.src = preview(key, round);
    link.classList.toggle('lit', focus.startsWith(key));
    status.hidden = !current;
    if (current) {
      status.dataset.phase = phase;
      status.textContent = {level:'level ' + round, fail:'× fail', evolve:'evolve', ok:'✓ pass'}[phase];
    }
    for (const { id, owner, element } of slots) {
      const history = nodes[owner].events.slice(0, visits(owner));
      const revision = history.filter(m => m === id).length;
      const active = revision > 0 || (id === 29 && count === end);
      element.hidden = !(active && (visits(key) > 0 || current));
      if (element.hidden) continue;
      const value = moduleId(id) + (revision > 1 ? '<sup>v' + revision + '</sup>' : '');
      if (element.innerHTML !== value) element.innerHTML = value;
      element.classList.toggle('fresh', current && owner === key && updated > count && history.at(-1) === id);
    }
  }
  renderDetail(focus,round,visiting,visits(focus));
}

// Only advance the clock while the diagram is in view. Manual pauses survive scrolling.
function tick(now) {
  if (lastTime != null) position = Math.min(end, position + Math.min(100, now - lastTime) / 1190);
  lastTime = now;
  if (position === end) {
    playing = false;
    updateClock();
  } else {
    draw();
    frame = requestAnimationFrame(tick);
  }
}
function updateClock() {
  cancelAnimationFrame(frame);
  lastTime = null;
  toggle.dataset.mode = position === end ? 'Replay' : playing ? 'Pause' : 'Play';
  toggle.querySelector('span').textContent = toggle.dataset.mode;
  $('#step').disabled = position === end;
  draw();
  if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
}
function seek(value) {
  selected = hovered = '';
  playing = false;
  position = Math.min(end, value);
  updateClock();
}
toggle.addEventListener('click', () => {
  if (position === end) position = 0;
  selected = hovered = '';
  playing = !playing;
  updateClock();
});
$('#step').addEventListener('click', () => {
  const next = Math.floor(position + .38);
  seek(next === end - 1 ? end : next + .94);
});
document.querySelectorAll('nav button').forEach((button, i) => {
  button.addEventListener('click', () => seek(i === rounds-1 ? end : (i + 1) * order.length - .01));
});
timeline.addEventListener('input', () => seek(timeline.valueAsNumber));
reduced.addEventListener('change', () => { if (reduced.matches) seek(end); });
document.addEventListener('visibilitychange',updateClock);
const player = $('#player');
if (parent === window) {
  document.documentElement.classList.add('standalone');
} else {
  new ResizeObserver(() => {
    parent.postMessage({type:'trinity-height', height:Math.ceil(player.getBoundingClientRect().height)}, '*');
  }).observe(player);
  window.addEventListener('message', event => {
    if (event.source === parent && event.data?.type === 'trinity-theme') {
      document.documentElement.classList.toggle('dark', event.data.theme === 'dark');
    }
  });
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting && entry.intersectionRatio >= .15;
  updateClock();
}, {threshold:[0,.15]}).observe(player);
updateClock();
