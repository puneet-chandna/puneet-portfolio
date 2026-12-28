// The 1200x630 picture shown when a post is shared: its title over a frame of its own figure.
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import { toGrid } from '../src/lib/mountFigure.js'
import { escape } from './templates.js'

const font = fileURLToPath(new URL('./fonts/martian-mono-condensed.ttf', import.meta.url))
const colors = ['#4d463b', '#968c7c', '#f6f1e7', '#ffb000']
const COLS = 78
const CELL = 1072 / COLS

function wrap(text, width) {
  const lines = ['']
  for (const word of text.split(' ')) {
    if (`${lines.at(-1)} ${word}`.trim().length > width) lines.push(word)
    else lines[lines.length - 1] = `${lines.at(-1)} ${word}`.trim()
  }
  return lines
}

export function cardSvg({ title }, figure) {
  const lines = wrap(title, 32)
  const text = (x, y, size, color, content, extra = '') =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${extra}>${escape(content)}</text>`
  let drawing = ''
  if (figure) {
    const top = 118 + lines.length * 66
    const rows = figure.rows
    const height = Math.min(CELL * 2, (630 - top) / (rows - 3)) // the last rows run off the bottom edge
    drawing = toGrid(figure.create(COLS, rows), figure.value)
      .map(([x, y, char, level]) => text((64 + x * CELL).toFixed(1), (top + (y + 0.7) * height).toFixed(1), 19, colors[level], char)).join('')
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="Martian Mono Condensed">
<rect width="1200" height="630" fill="#0b0a08"/>
${text(64, 62, 22, colors[3], 'Puneet Chandna')}
${lines.map((line, i) => text(62, 134 + i * 66, 54, colors[2], line, 'letter-spacing="-2.4"')).join('')}
${drawing}</svg>`
}

export const drawCard = (post, figure) =>
  new Resvg(cardSvg(post, figure), { font: { fontFiles: [font], loadSystemFonts: false, defaultFontFamily: 'Martian Mono Condensed' } }).render().asPng()
