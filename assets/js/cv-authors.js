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
sizeCvAuthorLists();
document.fonts.ready.then(sizeCvAuthorLists);
