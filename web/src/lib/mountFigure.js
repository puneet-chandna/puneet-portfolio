// Draws a text figure on a canvas and keeps it sized, colored and, when it moves, running only while it is on screen.
// create(cols, rows) returns draw(put, time). Pass `at` to hold the figure at a value the reader controls.
const FRAME = 1000 / 14
const FONT = '500 condensed 100px "Martian Mono Variable", monospace'
const STILL = 5.2 // the moment shown when motion is turned off

export function mountFigure(canvas, create, { at, rows: fixedRows } = {}) {
  const pen = canvas.getContext('2d')
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  let draw, cell, colors, size, timer, visible = false, time = 0, last = 0

  const readColors = () => {
    const style = getComputedStyle(canvas)
    colors = ['--faint', '--dim', '--ink', '--accent'].map(token => style.getPropertyValue(token).trim())
  }
  const measure = () => {
    const width = canvas.clientWidth
    if (!width) return
    const cols = Math.max(38, Math.min(78, Math.floor(width / 8.6)))
    const w = width / cols
    const wanted = typeof fixedRows === 'function' ? fixedRows(cols) : fixedRows
    if (wanted) canvas.style.height = `${Math.round(wanted * w * 1.9)}px`
    const height = canvas.clientHeight
    if (!height) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    pen.font = FONT
    const fontSize = (w / pen.measureText('0').width) * 100
    const rows = wanted ?? Math.floor(height / (w * 1.9))
    cell = { w, h: height / rows }
    size = { width, height, ratio, fontSize }
    draw = create(cols, rows)
    paint()
  }
  const paint = () => {
    if (!draw) return
    pen.setTransform(size.ratio, 0, 0, size.ratio, 0, 0)
    pen.clearRect(0, 0, size.width, size.height)
    pen.font = FONT.replace('100px', `${size.fontSize}px`)
    pen.textBaseline = 'middle'
    for (const [x, y, char, level, strength] of toGrid(draw, at ? at() : still.matches ? STILL : time)) {
      pen.fillStyle = colors[level]
      pen.globalAlpha = strength
      pen.fillText(char, x * cell.w, (y + 0.5) * cell.h)
    }
    pen.globalAlpha = 1
  }
  const tick = now => {
    if (now - last >= FRAME) {
      time += Math.min((now - last) / 1000, 0.1)
      last = now
      paint()
    }
    timer = requestAnimationFrame(tick)
  }
  const run = () => {
    cancelAnimationFrame(timer)
    if (visible && !at && !still.matches) { last = performance.now(); timer = requestAnimationFrame(tick) }
    else paint()
  }
  const recolor = () => { readColors(); paint() }

  readColors()
  const resize = new ResizeObserver(measure)
  const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run() })
  document.fonts.load(FONT).finally(() => { resize.observe(canvas); view.observe(canvas) })
  still.addEventListener('change', run)
  window.addEventListener('phosphor', recolor)
  return {
    paint,
    stop() {
      cancelAnimationFrame(timer)
      resize.disconnect()
      view.disconnect()
      still.removeEventListener('change', run)
      window.removeEventListener('phosphor', recolor)
    },
  }
}

// Later text replaces what is under it, as it would in a terminal. strength fades it, from 1 to 0.
export function toGrid(draw, time) {
  const grid = new Map()
  draw((x, y, text, level, strength = 1) => {
    for (let i = 0; i < text.length; i++) grid.set(`${x + i},${y}`, [x + i, y, text[i], level, strength])
  }, time)
  return [...grid.values()].filter(([, , char]) => char !== ' ')
}
