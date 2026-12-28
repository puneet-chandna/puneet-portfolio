import { useEffect, useRef } from 'react'
import * as figures from '../../lib/figures'

const FRAME = 1000 / 14
const FONT = '500 condensed 100px "Martian Mono Variable", monospace'
const STILL = 5.2 // the moment shown when motion is turned off

export default function Figure({ name, label }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const pen = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let draw, cell, colors, size, timer, visible = false, time = 0, last = 0

    const readColors = () => {
      const style = getComputedStyle(canvas)
      colors = ['--faint', '--dim', '--ink', '--accent'].map(token => style.getPropertyValue(token).trim())
    }
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = canvas
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      const cols = Math.max(38, Math.min(78, Math.floor(width / 8.6)))
      pen.font = FONT
      const w = width / cols
      const fontSize = (w / pen.measureText('0').width) * 100
      const rows = Math.floor(height / (w * 1.9))
      cell = { w, h: height / rows }
      size = { width, height, ratio, fontSize }
      draw = figures[name](cols, rows)
      paint()
    }
    const paint = () => {
      if (!draw) return
      pen.setTransform(size.ratio, 0, 0, size.ratio, 0, 0)
      pen.clearRect(0, 0, size.width, size.height)
      pen.font = FONT.replace('100px', `${size.fontSize}px`)
      pen.textBaseline = 'middle'
      // Later text replaces what is under it, as it would in a terminal.
      const grid = new Map()
      draw((x, y, text, level) => {
        for (let i = 0; i < text.length; i++) grid.set(`${x + i},${y}`, [x + i, y, text[i], level])
      }, still.matches ? STILL : time)
      for (const [x, y, char, level] of grid.values()) {
        if (char === ' ') continue
        pen.fillStyle = colors[level]
        pen.fillText(char, x * cell.w, (y + 0.5) * cell.h)
      }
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
      if (visible && !still.matches) { last = performance.now(); timer = requestAnimationFrame(tick) }
      else paint()
    }
    const recolor = () => { readColors(); paint() }

    readColors()
    const resize = new ResizeObserver(measure)
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run() })
    document.fonts.load(FONT).finally(() => { resize.observe(canvas); view.observe(canvas) })
    still.addEventListener('change', run)
    window.addEventListener('phosphor', recolor)
    return () => {
      cancelAnimationFrame(timer)
      resize.disconnect()
      view.disconnect()
      still.removeEventListener('change', run)
      window.removeEventListener('phosphor', recolor)
    }
  }, [name])

  return <canvas ref={ref} className="figure" role="img" aria-label={label} />
}
