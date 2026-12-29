import './blog.css'
import { mountFigure } from '../lib/mountFigure'
import * as figures from '../lib/postFigures'

const root = document.documentElement

// Light and dark. The page follows the system until the reader picks the other one, and picking the system's own goes back to following it.
const theme = document.querySelector('.theme')
const system = window.matchMedia('(prefers-color-scheme: light)')
const systemTheme = () => (system.matches ? 'light' : 'dark')
const showTheme = name => {
  root.dataset.theme = name
  theme.querySelector(`[value="${name}"]`).checked = true
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim()
  window.dispatchEvent(new Event('phosphor')) // figures read their colors again
}
theme.addEventListener('change', event => {
  const name = event.target.value
  showTheme(name)
  try {
    if (name === systemTheme()) localStorage.removeItem('blog-theme')
    else localStorage.setItem('blog-theme', name)
  } catch { /* private mode: the choice lasts for this page */ }
})
system.addEventListener('change', () => {
  let saved
  try { saved = localStorage.getItem('blog-theme') } catch { /* nothing was saved */ }
  if (!saved) showTheme(systemTheme())
})
showTheme(root.dataset.theme)
theme.hidden = false

// The bar leaves while reading down and comes back on any scroll up, so the theme is never far away.
const bar = document.querySelector('.topbar')
let lastY = window.scrollY
window.addEventListener('scroll', () => {
  const y = window.scrollY
  if (Math.abs(y - lastY) < 6) return
  bar.classList.toggle('away', y > lastY && y > bar.offsetHeight)
  lastY = y
}, { passive: true })

// Moves a figure's slider from one end to the other. It starts once the figure is in view, and stops for good when the reader takes the slider.
function autoplay(figure, canvas, input, output, update) {
  const { from, to, seconds } = figure.play
  const button = canvas.parentElement.querySelector('button')
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  let timer, last, value = from
  const show = text => { button.textContent = text }
  const pause = () => {
    cancelAnimationFrame(timer)
    timer = undefined
    output.removeAttribute('aria-live')
    show(value === to ? 'Play again' : 'Play')
  }
  const step = now => {
    if (now - last >= 30) {
      value += (to - from) * Math.min((now - last) / 1000, 0.1) / seconds
      last = now
      if (to > from ? value >= to : value <= to) value = to
      input.value = value
      update()
      if (value === to) return pause()
    }
    timer = requestAnimationFrame(step)
  }
  const play = () => {
    if (value === to) value = from
    output.setAttribute('aria-live', 'off') // a screen reader would read every frame
    show('Pause')
    last = performance.now()
    timer = requestAnimationFrame(step)
  }
  const view = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    view.disconnect()
    if (!still.matches) play()
  }, { threshold: 0.6 })
  button.addEventListener('click', () => {
    view.disconnect()
    if (timer) pause()
    else play()
  })
  input.addEventListener('input', () => {
    view.disconnect()
    value = Number(input.value)
    pause()
  })
  button.hidden = false
  if (!still.matches) { // wait at the start, so nothing jumps back when it begins
    input.value = from
    update()
  }
  view.observe(canvas)
}

// Figures: a slider drives them inside a post, and they play by themselves on the list.
for (const canvas of document.querySelectorAll('[data-figure]')) {
  const figure = figures[canvas.dataset.figure]
  const input = canvas.parentElement.querySelector('input')
  if (!input) {
    mountFigure(canvas, (cols, rows) => {
      const draw = figure.create(cols, rows)
      return (put, time) => draw(put, figure.demo(time))
    }, { rows: figure.rows })
    continue
  }
  const { paint } = mountFigure(canvas, figure.create, { at: () => Number(input.value), rows: figure.rows })
  const output = canvas.parentElement.querySelector('output')
  const update = () => {
    output.textContent = figure.describe(Number(input.value))
    paint()
  }
  input.addEventListener('input', update)
  update() // the browser may bring back an older slider position
  autoplay(figure, canvas, input, output, update)
}

// Copy buttons
for (const block of document.querySelectorAll('.code')) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = 'Copy'
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(block.querySelector('pre').innerText)
      button.textContent = 'Copied'
    } catch { button.textContent = 'Select the text to copy it' }
    setTimeout(() => { button.textContent = 'Copy' }, 2000)
  })
  block.querySelector('.code-bar').append(button)
}

// Contents: open beside the text when there is room, folded above it when there isn't.
const contents = document.querySelector('.contents details')
if (contents) {
  const roomy = window.matchMedia('(min-width: 1100px)')
  const fold = () => { contents.open = roomy.matches }
  roomy.addEventListener('change', fold)
  fold()
  const links = new Map([...contents.querySelectorAll('a')].map(link => [link.hash.slice(1), link]))
  const headings = [...links.keys()].map(id => document.getElementById(id))
  const mark = () => {
    const current = headings.findLast(heading => heading.getBoundingClientRect().top < window.innerHeight / 3)
    for (const [id, link] of links) {
      if (id === current?.id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  }
  const watch = new IntersectionObserver(mark, { rootMargin: '0px 0px -66% 0px' })
  headings.forEach(heading => watch.observe(heading))
  contents.addEventListener('click', event => { if (event.target.closest('a') && !roomy.matches) contents.open = false })
}
