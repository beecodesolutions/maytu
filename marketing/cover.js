const cover = document.querySelector('.cover')
const stage = cover.querySelector('.landscape')
const controls = cover.querySelector('.rotation')
const toggle = controls.querySelector('[data-toggle]')
const place = cover.querySelector('figcaption span')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const slides = [
  stage.querySelector('img').cloneNode(true),
  ...Array.from(stage.querySelectorAll('template'), (t) =>
    t.content.querySelector('img'),
  ),
]
let current = 0
let playing = !motion.matches
let visible = false
let timer
let revision = 0

function schedule() {
  clearTimeout(timer)
  if (playing && visible && !document.hidden) {
    timer = setTimeout(() => changePhoto(1), 7000)
  }
}

function setPlaying(value) {
  playing = value
  revision++
  toggle.setAttribute(
    'aria-label',
    playing ? toggle.dataset.pause : toggle.dataset.play,
  )
  controls.classList.toggle('paused', !playing)
  place.setAttribute('aria-live', playing ? 'off' : 'polite')
  schedule()
}

async function changePhoto(step) {
  const request = ++revision
  const index = (current + step + slides.length) % slides.length
  const next = document.importNode(slides[index], true)
  try {
    await next.decode()
  } catch {
    if (request === revision) setPlaying(false)
    return
  }
  if (request !== revision) return
  const previous = stage.querySelector('img:last-of-type')
  previous.setAttribute('aria-hidden', 'true')
  stage.append(next)
  current = index
  place.textContent = next.dataset.place
  if (!motion.matches && next.animate) {
    const fade = next.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 650,
      easing: 'ease-in-out',
    })
    fade.onfinish = () => previous.remove()
  } else previous.remove()
  schedule()
}

toggle.addEventListener('click', () => setPlaying(!playing))
for (const button of controls.querySelectorAll('[data-step]')) {
  button.addEventListener('click', () => {
    setPlaying(false)
    changePhoto(Number(button.dataset.step))
  })
}
motion.addEventListener('change', () => setPlaying(false))
document.addEventListener('visibilitychange', schedule)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  schedule()
}).observe(cover)
setPlaying(playing)
controls.hidden = false
