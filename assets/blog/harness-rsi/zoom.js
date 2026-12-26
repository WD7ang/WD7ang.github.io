const viewer = document.querySelector('.viewer')
// Zoom towards the point the reader chose. Keep both axes scrollable on touch screens.
const diagram = document.querySelector('.diagram')
const figure = diagram.querySelector('img')
const canvas = viewer.querySelector('.canvas')
const image = canvas.querySelector('img')
const zoom = viewer.querySelector('.zoom')
function sizeDiagram(large, x = .5, y = .5) {
  const width = figure.naturalWidth || Number(figure.getAttribute('width'))
  const height = figure.naturalHeight || Number(figure.getAttribute('height'))
  const fit = Math.min(canvas.clientWidth, canvas.clientHeight * width / height)
  image.style.width = (large ? Math.max(1430, fit * 2) : fit) + 'px'
  canvas.classList.toggle('large', large)
  zoom.textContent = large ? zoom.dataset.fit : zoom.dataset.zoom
  canvas.scrollLeft = x * image.clientWidth - canvas.clientWidth / 2
  canvas.scrollTop = y * image.clientHeight - canvas.clientHeight / 2
}
diagram.addEventListener('click', event => {
  if (!regularClick(event)) return
  event.preventDefault()
  image.alt = figure.alt
  image.src = diagram.href
  viewer.showModal()
  const rect = diagram.getBoundingClientRect()
  if (innerWidth < 760 && event.target.closest('.magnify')) {
    sizeDiagram(true, 0, 0)
  } else if (innerWidth < 760 && event.detail) {
    sizeDiagram(true, (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height)
  } else sizeDiagram(false)
})
image.addEventListener('click', event => {
  sizeDiagram(!canvas.classList.contains('large'), event.offsetX / image.clientWidth, event.offsetY / image.clientHeight)
})
zoom.addEventListener('click', () => sizeDiagram(!canvas.classList.contains('large')))
window.addEventListener('resize', () => {
  if (viewer.open && !canvas.classList.contains('large')) sizeDiagram(false)
})
