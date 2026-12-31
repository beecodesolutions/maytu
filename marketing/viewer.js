const viewer = document.querySelector('#viewer')
const photo = viewer.querySelector('img')
const zoom = viewer.querySelector('[data-zoom]')
const frame = viewer.querySelector('.frame')
let trigger

function setZoom(active) {
  zoom.setAttribute('aria-pressed', String(active))
  frame.classList.toggle('zoomed', active)
  frame.scrollTo(0, 0)
}

if (typeof viewer.showModal === 'function') {
  for (const link of document.querySelectorAll('.captures a')) {
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return
      event.preventDefault()
      trigger = link
      photo.alt = link.querySelector('img').alt
      frame.classList.toggle('portrait', link.classList.contains('mobile'))
      photo.src = link.href
      viewer.showModal()
      setZoom(false)
    })
  }
  zoom.addEventListener('click', () =>
    setZoom(!frame.classList.contains('zoomed')),
  )
  viewer
    .querySelector('[data-close]')
    .addEventListener('click', () => viewer.close())
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close()
  })
  viewer.addEventListener('close', () => trigger.focus({ preventScroll: true }))
}
