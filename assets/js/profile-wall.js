(async function () {
  const wall = document.querySelector('.profile-wall');
  if (!wall || wall.children.length < 4 || !window.ResizeObserver || !window.IntersectionObserver) return;

  const toggle = document.querySelector('.profile-wall-toggle');
  // Wait for intrinsic widths so the moving rows don't jump as each photo arrives.
  const images = Array.from(wall.children);
  wall.classList.add('is-loading');
  await Promise.allSettled(images.map(image => image.decode()));
  const photos = images.filter(image => image.naturalWidth);
  wall.classList.remove('is-loading');
  if (photos.length < 4) return;
  const compact = window.matchMedia('(max-width: 680px)');
  let sets = [];
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-visible', entry.isIntersecting);
    }
  });

  function addRow() {
    const index = wall.childElementCount;
    const set = sets[index % sets.length].slice();
    const cycle = Math.floor(index / sets.length);
    const offset = cycle * Math.floor(set.length * 0.4);
    if (cycle % 2) set.reverse();
    const row = document.createElement('div');
    row.className = 'profile-wall-row';
    row.style.animationDelay = -(index * 2.3) + 's';
    // Two identical runs, including their trailing gaps, make a seamless half-width loop.
    for (let i = 0; i < set.length * 2; i++) {
      row.append(set[(i + offset) % set.length].cloneNode());
    }
    wall.append(row);
    visibility.observe(row);
  }

  function layout() {
    // Shorter loops on phones keep the number of off-screen images down.
    const groupCount = compact.matches ? 4 : 2;
    if (sets.length !== groupCount) {
      const size = photos.length / groupCount;
      sets = Array.from({ length: groupCount }, (_, i) => photos.slice(i * size, (i + 1) * size));
      visibility.disconnect();
      wall.replaceChildren();
      addRow();
    }
    // Grow the wall without restarting the existing rows when the biography opens.
    const height = wall.firstElementChild.getBoundingClientRect().height;
    if (!height) return;
    const count = Math.ceil(wall.clientHeight / height);
    while (wall.childElementCount < count) addRow();
  }
  layout();
  const resize = new ResizeObserver(layout);
  resize.observe(wall);

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const paused = wall.classList.toggle('is-paused');
    const label = paused ? 'Resume photos / 继续照片滚动' : 'Pause photos / 暂停照片滚动';
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
  });
})();
