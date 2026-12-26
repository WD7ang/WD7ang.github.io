const root = document.documentElement
const theme = document.querySelector('.theme')
const demo = document.querySelector('#figure-2 iframe')
const drawer = document.querySelector('.drawer')
const contents = document.querySelector('.contents')
const translation = drawer.querySelector('.translation')
const chapters = [...document.querySelectorAll('.chapters a')]
const progress = document.querySelector('.progress')

// Keep the local figure in sync, including when these files are opened directly.
function syncTheme() {
  const mode = root.dataset.theme || 'light'
  theme.setAttribute('aria-pressed', String(mode === 'dark'))
  demo?.contentWindow?.postMessage({type: 'trinity-theme', theme: mode}, '*')
}
demo?.addEventListener('load', syncTheme)
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('reading-theme', root.dataset.theme) } catch {}
  syncTheme()
})
syncTheme()

// Derive the detailed contents and the language-switch target from the same headings.
const entries = [...document.querySelectorAll('article section, article h3, article figure')].map(target => {
  const link = document.createElement('a')
  const section = target.closest('section')
  const isFigure = target.matches('figure')
  const isSection = target === section
  link.href = '#' + target.id
  link.classList.toggle('sub', !isSection)
  link.textContent = isFigure
    ? target.querySelector('figcaption strong').textContent + ' · ' +
      (target.id === 'figure-1' ? 'Harness RSI' : 'The Trinity')
    : (isSection ? section.querySelector('h2') : target).textContent
  drawer.querySelector('nav').append(link)
  return {target, link, section}
})
let current
function updateReadingPosition() {
  const distance = root.scrollHeight - innerHeight
  progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / (distance || 1))) + ')'
  const visible = entries.filter(e => e.target.getBoundingClientRect().top <= 118)
  const entry = scrollY >= distance - 2 ? entries.at(-1) : visible.at(-1) || entries[0]
  if (entry === current) return
  current = entry
  for (const {link} of entries) link.removeAttribute('aria-current')
  entry.link.setAttribute('aria-current', 'location')
  for (const link of chapters) {
    if (link.hash === '#' + entry.section.id) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
  translation.hash = entry.target.id
}
window.addEventListener('scroll', updateReadingPosition, {passive: true})
new ResizeObserver(updateReadingPosition).observe(document.querySelector('main'))
updateReadingPosition()

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const {top, right, bottom, left} = dialog.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close()
    }
  })
}
function regularClick(event) {
  return !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && event.button === 0
}
contents.addEventListener('click', event => {
  if (!regularClick(event)) return
  event.preventDefault()
  drawer.showModal()
  current.link.scrollIntoView({block: 'nearest'})
})
drawer.addEventListener('click', event => {
  if (event.target.closest('a')) drawer.close()
})
