function addIntermediateAuthorLists(row) {
  const full = row.firstElementChild;
  const shortest = row.lastElementChild;
  if (full === shortest) return;

  const names = full.innerHTML.trim().split(/,\s*/);
  const middle = (names.length - 1) / 2;
  const removable = [];
  names.forEach((name, index) => {
    if (index === 0 || index === names.length - 1 || name.includes('<strong>')) return;
    const priority = name.includes('†') ? 2 : Number(name.includes('<sup>'));
    removable.push({ index, priority });
  });
  // Preserve credited authors longer. Within each priority, open a single gap
  // from the middle out so the first and last names keep their context.
  removable.sort((a, b) => a.priority - b.priority ||
    Math.abs(a.index - middle) - Math.abs(b.index - middle));

  const omitted = new Set();
  const variants = document.createDocumentFragment();
  for (const { index } of removable.slice(0, -1)) {
    omitted.add(index);
    const parts = [];
    names.forEach((name, i) => {
      if (!omitted.has(i)) parts.push(name);
      else if (!omitted.has(i - 1)) parts.push('…');
    });
    const list = document.createElement('span');
    list.className = 'cv-author-list';
    list.innerHTML = parts.join(', ');
    variants.append(list);
  }
  row.insertBefore(variants, shortest);
}

// Measure each byline in em so the same container rules fit screen and printed pages.
function sizeCvAuthorLists() {
  const rows = document.querySelectorAll('.cv-paper-authors');
  const rules = [];
  document.body.classList.add('cv-measure-authors');
  for (const row of rows) {
    const fontSize = parseFloat(getComputedStyle(row).fontSize);
    const lists = row.querySelectorAll('.cv-author-list');
    for (let index = 0; index < lists.length - 1; index++) {
      const width = lists[index].getBoundingClientRect().width / fontSize;
      const selector = '#' + CSS.escape(row.id) + ' > :nth-child(' + (index + 1) + ')';
      rules.push(`@container (min-width: ${(width + 0.25).toFixed(3)}em) {
        ${selector} { display: inline; }
        ${selector} ~ span { display: none; }
      }`);
    }
  }
  authorStyles.textContent = rules.join('\n');
  document.body.classList.remove('cv-measure-authors');
}

const authorStyles = document.createElement('style');
document.head.append(authorStyles);
document.querySelectorAll('.cv-paper-authors').forEach(addIntermediateAuthorLists);
sizeCvAuthorLists();
document.fonts.ready.then(sizeCvAuthorLists);
