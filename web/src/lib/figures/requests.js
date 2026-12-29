// Figures for the Requests Native post. See ../postFigures.js for how a figure works.
import { between, ease, plotter } from './draw.js'

// Typical (median) speed against the original in the published 1.1.1 measurements, 16 workloads each. 1.1.2 runs the same code.
export const runners = [['Original Requests', 1], ['Requests Native, from Python', 1.2], ['Requests Native, async Rust', 3.25], ['Requests Native, blocking Rust', 3.5]]
const LAP = 100
const FASTEST = Math.max(...runners.map(([, speed]) => speed))

export const race = {
  rows: runners.length * 3 - 1,
  min: 0, max: LAP, step: 1, value: 60,
  play: { from: 0, to: LAP, seconds: 9 },
  demo: time => Math.min(LAP, (time * 16) % (LAP * 1.25)),
  label: 'Requests finished by the original',
  ends: ['0', String(LAP)],
  alt: 'Four bars racing: original Requests, then Requests Native used from Python, from async Rust and from blocking Rust. All three pull ahead of the original, and the Rust clients by the most.',
  describe(value) {
    const [, python, async, blocking] = runners.map(([, speed]) => Math.round(value * speed))
    return `While the original finishes ${value}, Requests Native finishes ${python} from Python, ${async} from async Rust and ${blocking} from blocking Rust.`
  },
  create: cols => (put, value) => {
    const track = cols - 1
    runners.forEach(([name, speed], i) => {
      const count = String(Math.round(value * speed))
      const head = Math.round((value * speed * track) / (LAP * FASTEST))
      put(0, i * 3, name, i ? 2 : 1)
      put(cols - count.length, i * 3, count, i ? 2 : 1)
      put(0, i * 3 + 1, '.'.repeat(cols), 0)
      put(0, i * 3 + 1, (i ? '#' : ':').repeat(head), i ? 2 : 1)
      put(head, i * 3 + 1, '>', i ? 3 : 1)
    })
  },
}

// Median time of one small blocking request in microseconds, measured on one connection to a local server.
// How a request splits between the two threads is drawn, not measured.
export const perRequest = { before: 34, now: 14 }
const SPAN = 100

export const handoff = {
  rows: 6,
  min: 0, max: SPAN, step: 0.5, value: SPAN,
  play: { from: 0, to: SPAN, seconds: 10 },
  demo: time => Math.min(SPAN, (time * 14) % (SPAN * 1.25)),
  label: 'Time passed',
  ends: ['0 µs', `${SPAN} µs`],
  alt: 'Two timelines. In version 1.0 your thread hands each request to a worker thread and waits. In version 1.1.2 your thread does the work itself and finishes more than twice as many requests.',
  describe(value) {
    const [before, now] = [perRequest.before, perRequest.now].map(time => Math.floor(value / time))
    return `After ${Math.round(value)} microseconds, version 1.0 has finished ${before} and version 1.1.2 has finished ${now}.`
  },
  create(cols) {
    const left = 12
    const track = cols - left
    const timeAt = x => ((x + 0.5) / track) * SPAN
    return (put, value) => {
      const done = time => `${Math.floor(value / time)} done`
      put(0, 0, 'Version 1.0', 2)
      put(cols - 6, 0, done(perRequest.before), 2)
      put(0, 1, 'your thread', 1)
      put(0, 2, 'worker', 1)
      put(0, 4, 'Version 1.1.2', 2)
      put(cols - 6, 4, done(perRequest.now), 2)
      put(0, 5, 'your thread', 1)
      for (let x = 0; x < track; x++) {
        if (timeAt(x) > value) {
          for (const y of [1, 2, 5]) put(left + x, y, '.', 0)
          continue
        }
        const p = (timeAt(x) % perRequest.before) / perRequest.before
        const mine = p < 0.16 || p > 0.86
        put(left + x, 1, mine ? '#' : '.', mine ? 2 : 0)
        const passing = !mine && (p < 0.28 || p > 0.74)
        put(left + x, 2, mine ? '.' : passing ? (p < 0.5 ? '>' : '<') : '#', mine ? 0 : passing ? 3 : 2)
        const ends = Math.floor(timeAt(x) / perRequest.now) !== Math.floor(timeAt(x + 1) / perRequest.now)
        put(left + x, 5, ends ? '|' : '#', ends ? 3 : 2)
      }
    }
  },
}

// Which way each request goes, checked against the published 1.1.2 package.
export const requests = [
  ['session.get(url)', 'Rust', 'A normal request. Nothing was changed, so Rust sends it.'],
  ['hooks={"response": log}', 'Rust', 'A hook runs after the reply arrives, so Rust can still send this one.'],
  ['HTTPAdapter.send = fake', 'Python', 'Someone replaced a function inside the library. It has to run, so this goes through Python.'],
  ['HTTPAdapter.send put back', 'Rust', 'The original function is back, and so is the fast road.'],
  ['mount("https://", Mine())', 'Python', 'This session uses its own adapter, so Python is in charge.'],
  ['class Api(Session)', 'Rust', 'A session of your own that still uses the standard adapter goes to Rust.'],
]

const MIDDLE = 6 // the row the gate and the server sit on
const LIST = 14

export const roads = {
  rows: LIST + requests.length,
  min: 0, max: requests.length, step: 0.01, value: 2.62,
  play: { from: 0, to: requests.length, seconds: 24 },
  demo: time => Math.min(requests.length, (time * 0.25) % (requests.length + 1)),
  label: 'Requests on their way',
  ends: ['First', 'Last'],
  alt: 'Requests pass through a ring that checks them, then travel along one of two twisted cables to the server. Normal ones go through Rust. Ones where the library was changed go through Python.',
  describe: value => requests[Math.min(requests.length - 1, Math.floor(value))][2],
  create(cols, rows) {
    const gate = Math.max(8, Math.round(cols * 0.2))
    const server = cols - 5
    const start = gate + 2.5
    const end = server - 3.5
    // Each road leaves the gate, runs level, and comes back down (or up) to the server.
    const road = (side, u) => [start + (end - start) * u, MIDDLE + side * 4 * ease(between(u, 0, 0.3)) * ease(between(1 - u, 0, 0.3))]
    const circle = (n, draw) => { for (let i = 0; i < n; i++) draw((i / n) * Math.PI * 2, i) }
    const turns = cols < 56 ? 2.5 : 4
    const samples = Math.round((end - start) * 1.5)

    return (put, value) => {
      const plot = plotter(put, cols, rows)
      const turn = Math.min(requests.length - 1, Math.floor(value))
      const p = value - turn
      const [, way] = requests[turn]
      const checking = Math.sin(between(p, 0.14, 0.36) * Math.PI)
      const lit = ease(between(p, 0.26, 0.36)) * (1 - ease(between(p, 0.94, 1)) * 0.6)

      // Two cables of three strands. The near side of each strand is brighter.
      for (const [name, side, flow] of [['Rust', -1, 16], ['Python', 1, 6]]) {
        const on = name === way ? lit : 0
        for (let strand = 0; strand < 3; strand++) {
          for (let i = 0; i <= samples; i++) {
            const u = i / samples
            const [x, y] = road(side, u)
            const angle = u * turns * Math.PI * 2 + (strand * Math.PI * 2) / 3 - value * flow
            const width = 1.15 * Math.sin(Math.min(1, Math.min(u, 1 - u) * 6) * Math.PI / 2)
            const front = (Math.cos(angle) + 1) / 2
            plot(x, y + Math.sin(angle) * width, front > 0.55 ? '•' : '·', on > 0.5 ? 2 : 1, (0.12 + 0.3 * front) + on * (0.1 + 0.45 * front))
          }
        }
        const [x, y] = road(side, 0.5)
        plot(Math.round(x - name.length / 2), y + side * 2, name, on > 0.5 ? 3 : 1)
      }

      // The way in, and the ring that checks each request.
      put(0, MIDDLE - 2, 'your', 1)
      put(0, MIDDLE - 1, 'code', 1)
      for (let x = 0; x < gate - 1.5; x += 1) plot(x + ((value * 9) % 1), MIDDLE, '·', 1, 0.5)
      circle(30, (angle, i) => {
        const spin = (Math.cos(angle * 2 - value * 14) + 1) / 2
        plot(gate + Math.cos(angle) * 1.5, MIDDLE + Math.sin(angle) * 2.3, i % 2 ? '·' : '•', checking > 0.15 ? 3 : 2, 0.25 + 0.4 * spin + 0.35 * checking)
      })

      // The server is a small turning globe. It answers each arrival with a ripple.
      circle(6, around => {
        for (let i = 1; i < 9; i++) {
          const down = (i / 9) * Math.PI
          const side = around + value * 2.2
          const front = (Math.sin(down) * Math.sin(side) + 1) / 2
          plot(server + Math.sin(down) * Math.cos(side) * 3, MIDDLE - Math.cos(down) * 1.7, front > 0.6 ? '•' : '·', 2, 0.12 + 0.6 * front)
        }
      })
      put(cols - 7, MIDDLE + 3, 'server', 1)
      const ripple = p < 0.16 && turn > 0 ? 0.5 + p * 3.2 : between(p, 0.92, 1) * 0.5
      if (ripple > 0) circle(26, angle => plot(server + Math.cos(angle) * (3 + ripple * 5), MIDDLE + Math.sin(angle) * (1.7 + ripple * 2.8), '·', 3, 0.9 * (1 - ripple)))

      // The request and its tail, along the way in and then the road it was given.
      const place = q => {
        if (q < 0) return
        if (q < 0.3) return [gate * (q / 0.3), MIDDLE]
        return q < 0.34 ? [gate + (start - gate) * ((q - 0.3) / 0.04), MIDDLE] : road(way === 'Rust' ? -1 : 1, (q - 0.34) / 0.62)
      }
      for (let i = 26; i >= 0; i--) {
        const spot = place(p - i * 0.0075)
        if (spot && p < 0.96) plot(...spot, '•', 3, (1 - i / 27) ** 1.6)
      }
      const head = p < 0.96 && place(p)
      if (head) circle(8, angle => plot(head[0] + Math.cos(angle + value * 9) * 1.5, head[1] + Math.sin(angle + value * 9) * 0.8, '·', 3, 0.8))

      requests.forEach(([code, name], i) => {
        if (i > turn) return
        const now = i === turn
        const known = !now || p > 0.34
        put(0, LIST + i, code.slice(0, now ? Math.ceil(between(p, 0, 0.12) * code.length) : undefined), now ? 2 : 1)
        if (known) put(cols - name.length, LIST + i, name, now ? 3 : 1)
      })
    }
  },
}

// Real answers from Requests 2.34.2 and Requests Native. The last one is a difference the first beta had. Every row matches in 1.1.2.
export const questions = [
  ['no page', '404', '404', 'Ask for a page that isn’t there.'],
  ['moved', '302, 200', '302, 200', 'Follow a page that has moved.'],
  ['accents', 'café', 'café', 'Read text with an accent in it.'],
  ['no charset', 'ISO-8859-1', 'ISO-8859-1', 'Guess the text encoding when the server doesn’t say.'],
  ['too slow', 'ReadTimeout', 'ReadTimeout', 'Give up on a slow server, with the same error.'],
  ['cut short', 'ProtocolError', 'half a reply', 'The server hangs up halfway. The original raises an error, and my first beta returned half a reply.'],
]

export const answers = {
  rows: questions.length + 3,
  min: 0, max: questions.length + 1, step: 0.02, value: questions.length + 1,
  play: { from: 0, to: questions.length + 1, seconds: 16 },
  demo: time => Math.min(questions.length + 1, (time * 0.55) % (questions.length + 2.5)),
  label: 'Questions asked',
  ends: ['First', 'Fixed'],
  alt: 'The same questions put to the original and to Requests Native, one after another. The answers match except the last, which is fixed and then matches too.',
  describe(value) {
    if (value >= questions.length) return 'The port changes, never the answer key. Now this one raises the same error too.'
    return questions[Math.floor(value)][3]
  },
  create(cols) {
    const a = Math.max(11, Math.floor(cols * 0.24))
    const b = Math.max(25, Math.floor(cols * 0.52))
    const mark = cols >= 56
    return (put, value) => {
      put(a, 0, 'Original', 1)
      put(b, 0, 'Mine', 1)
      let same = 0
      questions.forEach(([name, original, first], i) => {
        const p = value - i
        if (p <= 0) return
        const fixed = p >= 1.45
        const mine = fixed ? original : first
        const differs = mine !== original
        const compared = p >= 0.75
        put(0, i + 1, name, p < 1 ? 2 : 1)
        put(a, i + 1, p >= 0.25 ? original : '...', p >= 0.25 ? 2 : 0)
        if (p >= 0.25) put(b, i + 1, p >= 0.5 ? mine : '...', p < 0.5 ? 0 : differs && compared ? 3 : 2)
        if (!compared) return
        if (!differs) same++
        if (mark) put(cols - 7, i + 1, differs ? 'differs' : '   same', differs ? 3 : 1)
      })
      put(0, questions.length + 2, `${same} of ${questions.length} the same`, same === questions.length ? 3 : 1)
    }
  },
}
