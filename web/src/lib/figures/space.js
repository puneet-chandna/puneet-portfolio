// A slowly turning map of made-up jobs placed by meaning. The real one has 1,536 dimensions, and this one has three.
import { between, ease, plotter } from './draw.js'

const LIMIT = 0.4 // how far from the search a job may be and still be shown
const GROUPS = [
  ['customer jobs', 0.62, 0.35], ['engineering', 0.68, 2.55], ['accounts', 0.66, 3.85], ['warehouse', 0.7, 5.25],
]
const at = (radius, angle, y = 0) => [radius * Math.cos(angle), y, radius * Math.sin(angle)]
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

// The same jobs on every visit.
let seed = 7
const random = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const spread = () => (random() + random() + random()) / 1.5 - 1
export const places = GROUPS.flatMap(([, radius, angle], group) => Array.from({ length: 24 }, () => {
  const [x, , z] = at(radius, angle)
  return { group, spot: [x + spread() * 0.34, spread() * 0.3, z + spread() * 0.34] }
}))

const RELATED = at(0.6, 0.38, 0.02)
const UNRELATED = at(0.86, 1.45, 0.05)
export const found = spot => places.filter(place => distance(place.spot, spot) <= LIMIT)
const nearest = places.toSorted((a, b) => distance(a.spot, UNRELATED) - distance(b.spot, UNRELATED))[0]
export const counts = { related: found(RELATED).length, unrelated: found(UNRELATED).length }

// A globe of dots: six lines from pole to pole and three around.
const globe = (down, around) => [Math.sin(down) * Math.cos(around), Math.cos(down), Math.sin(down) * Math.sin(around)]
const ball = [
  ...Array.from({ length: 12 * 15 }, (_, i) => globe((((i % 15) + 1) / 16) * Math.PI, (Math.floor(i / 15) / 12) * Math.PI * 2)),
  ...[1, 2, 3].flatMap(row => Array.from({ length: 48 }, (_, i) => globe((row / 4) * Math.PI, (i / 48) * Math.PI * 2))),
]
const rings = [0.36, 0.72, 1.08].flatMap(radius => {
  const n = Math.round(radius * 84)
  return Array.from({ length: n }, (_, i) => at(radius, (i / n) * Math.PI * 2, 0.4))
})

export const space = {
  rows: cols => (cols < 56 ? 18 : 24),
  min: 0, max: 4, step: 0.01, value: 1.7,
  play: { from: 0, to: 4, seconds: 20 },
  demo: time => 2 - Math.cos(time * 0.2) * 2,
  label: 'Two searches',
  ends: ['Related', 'Unrelated'],
  alt: 'A turning map of jobs in four groups. A search about customers lands inside one group and finds the jobs around it. A search about baking bread lands far from every group, where the nearest job is still too far away to show.',
  describe(value) {
    if (value < 0.4) return 'Each point is a job. Jobs that mean similar things sit close together.'
    if (value < 2) return `“Talk to customers all day” lands among the customer jobs. ${counts.related} are close enough to show.`
    if (value < 3.1) return '“How to bake bread” lands far from every group. Nothing is close enough to show.'
    return 'One job is still the nearest. Without a limit it would be the top result.'
  },
  create(cols, rows) {
    const wide = cols >= 56
    const size = Math.min(cols * 0.42, (rows - 2) * 1.1)
    const middle = [cols / 2 - 0.5, 2 + (size * 0.64) / 1.9]
    return (put, value) => {
      const plot = plotter(put, cols, rows)
      const turn = 1.3 - value * 0.42
      const tilt = 0.5 + Math.sin(value * 1.3) * 0.08
      const project = ([x, y, z]) => {
        const a = x * Math.cos(turn) - z * Math.sin(turn)
        const b = x * Math.sin(turn) + z * Math.cos(turn)
        const depth = b * Math.cos(tilt) - y * Math.sin(tilt)
        const scale = size * (3.6 / (3.6 - depth))
        return [middle[0] + a * scale, middle[1] + ((y * Math.cos(tilt) + b * Math.sin(tilt)) * scale) / 1.9, depth]
      }
      const near = depth => Math.min(1, Math.max(0, (depth + 1.1) / 2.2)) // 0 far away, 1 in front

      const move = ease(between(value, 2, 2.6))
      const query = RELATED.map((from, i) => from + (UNRELATED[i] - from) * move)
      query[1] -= Math.sin(move * Math.PI) * 0.35
      const reach = LIMIT * (value < 2 ? ease(between(value, 0.45, 1.3)) : 1 - 0.75 * Math.sin(move * Math.PI))

      const points = rings.map(spot => [project(spot), '.', 0, 0.25, 0.75])
      for (const { spot } of places) {
        const shown = distance(spot, query) <= reach
        const [x, y, depth] = project(spot)
        points.push([[x, y, depth], shown || near(depth) > 0.5 ? '•' : '·', shown ? 3 : 2, shown ? 0.75 : 0.25, shown ? 1 : 0.7])
      }
      if (reach > 0.02) {
        for (const p of ball) points.push([project(p.map((v, i) => query[i] + v * reach)), '·', 1, 0.08, value > 3.1 ? 0.55 : 0.9])
      }
      if (value > 3.1) { // a line from the search to the nearest job
        const length = ease(between(value, 3.1, 3.6))
        for (let i = 1; i <= 34; i++) {
          if (i / 34 > length) break
          points.push([project(query.map((from, axis) => from + (nearest.spot[axis] - from) * (i / 34))), '·', 3, 0.7, 1])
        }
      }
      points.sort((a, b) => a[0][2] - b[0][2])
      for (const [[x, y, depth], char, level, far, close] of points) plot(x, y, char, level, far + (close - far) * near(depth))

      GROUPS.forEach(([name, radius, angle]) => {
        const [x, y, depth] = project(at(radius, angle, -0.34))
        plot(x - name.length / 2, y, name, 1, 0.45 + 0.55 * near(depth))
      })
      if (value > 0.3) {
        const [x, y] = project(query)
        plot(x, y, '+', 3)
        const text = value < 2.3 ? 'talk to customers all day' : 'how to bake bread'
        const typed = value < 2.3 ? between(value, 0.3, 0.75) : between(value, 2.3, 2.6)
        put(0, 0, '> ', 3)
        put(2, 0, text.slice(0, Math.ceil(typed * text.length)), 2)
      }
      if (value > 3.55) {
        const [x, y] = project(nearest.spot)
        plot(x, y, '•', 3)
        const label = wide ? 'nearest, but too far' : 'nearest'
        plot(Math.min(cols - label.length - 1, Math.max(0, x - label.length / 2)), Math.max(1, y - 1.1), label, 3)
      }
      const total = `${places.filter(({ spot }) => distance(spot, query) <= reach).length} shown`
      if (value > 0.45) put(cols - total.length, 0, total, 1)
    }
  },
}
