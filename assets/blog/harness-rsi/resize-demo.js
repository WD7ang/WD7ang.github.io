// The talk has one demo per language. Resize only the frame that sent the update.
window.addEventListener('message', ({source, origin, data}) => {
  if (origin !== location.origin || data?.type !== 'trinity-height') return
  if (!Number.isFinite(data.height) || data.height < 200 || data.height > 2000) return
  for (const demo of document.querySelectorAll('figure.wide iframe')) {
    if (demo.contentWindow === source) demo.style.height = data.height + 'px'
  }
})
