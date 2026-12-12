(async function () {
  const wall = document.querySelector('.profile-wall');
  const rowCount = 3;
  if (!wall || wall.children.length < rowCount || !window.IntersectionObserver) return;

  const toggle = document.querySelector('.profile-wall-toggle');
  // Wait for intrinsic widths so the moving rows don't jump as each photo arrives.
  const images = Array.from(wall.children);
  await Promise.allSettled(images.map(image => image.decode()));
  const photos = images.filter(image => image.naturalWidth);
  if (photos.length < rowCount) return;
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-visible', entry.isIntersecting);
    }
  });

  wall.replaceChildren();
  for (let index = 0; index < rowCount; index++) {
    const set = photos.filter((_, i) => i % rowCount === index);
    const row = document.createElement('div');
    row.className = 'profile-wall-row';
    row.style.animationDelay = -(index * 2.3) + 's';
    // Scroll by one copy and keep two more to cover wide screens.
    row.append(...set);
    for (let copy = 1; copy < 3; copy++) {
      row.append(...set.map(photo => photo.cloneNode()));
    }
    wall.append(row);
    visibility.observe(row);
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const paused = wall.classList.toggle('is-paused');
    const label = paused ? 'Resume photos / 继续照片滚动' : 'Pause photos / 暂停照片滚动';
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
  });
})();
