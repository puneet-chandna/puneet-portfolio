import { between, ease } from './figures/draw.js'

// Figures the reader can play with inside a blog post. Each one draws a value picked with a slider:
// create(cols, rows) returns draw(put, value). In a post, play moves the slider once from one end to the other.
// On the blog list, demo(time) keeps it moving. rows may depend on the columns.

// Made-up jobs and scores for the search "work where I talk to customers all day". true: the candidate would want it.
export const jobs = [
  [0.58, 'Store Associate', true],
  [0.55, 'Customer Support Executive', true],
  [0.52, 'Restaurant Crew Member', true],
  [0.49, 'Front Desk Executive', true],
  [0.46, 'Field Sales Officer', true],
  [0.43, 'Marketing Analyst', false],
  [0.41, 'Relationship Manager', true],
  [0.39, 'HR Coordinator', false],
  [0.37, 'Office Administrator', false],
  [0.35, 'Barista', true],
  [0.33, 'Data Entry Operator', false],
  [0.30, 'Content Writer', false],
  [0.27, 'Showroom Host', true],
  [0.24, 'Backend Engineer', false],
  [0.21, 'Warehouse Picker', false],
  [0.18, 'Accountant', false],
]

export function countJobs(value) {
  const shown = jobs.filter(([score]) => score >= value)
  const wanted = jobs.filter(([, , good]) => good).length
  const found = shown.filter(([, , good]) => good).length
  return { wanted, found, extra: shown.length - found }
}

export const cutoff = {
  rows: jobs.length + 1,
  min: 0.16, max: 0.6, step: 0.01, value: 0.45,
  play: { from: 0.6, to: 0.2, seconds: 9 },
  demo: time => 0.36 - Math.cos(time * 0.45) * 0.13,
  label: 'Minimum similarity',
  ends: ['Show more', 'Be strict'],
  alt: 'Sixteen jobs sorted by similarity to a search, with a cut-off line between the jobs shown and the jobs hidden.',
  describe(value) {
    const { wanted, found, extra } = countJobs(value)
    return `At ${value.toFixed(2)}, the candidate sees ${found} of the ${wanted} jobs they would want, plus ${extra} they wouldn’t.`
  },
  create(cols, rows) {
    const top = Math.max(0, Math.floor((rows - jobs.length - 1) / 2))
    const barX = 33
    const barLength = cols - barX - 8
    return (put, value) => {
      const line = jobs.filter(([score]) => score >= value).length
      jobs.forEach(([score, title, good], i) => {
        const shown = i < line
        const y = top + i + (shown ? 0 : 1)
        const level = shown ? (good ? 2 : 1) : (good ? 1 : 0)
        put(0, y, score.toFixed(2), shown ? 1 : 0)
        put(5, y, title, level)
        if (barLength > 6) put(barX, y, (good ? '#' : ':').repeat(Math.round((score / 0.6) * barLength)), shown ? level : 0)
        if (good !== shown) put(cols - 6, y, good ? 'missed' : ' extra', good ? 3 : 1)
      })
      const label = ` cut-off ${value.toFixed(2)} `
      put(0, top + line, '-'.repeat(cols), 3)
      put(4, top + line, label, 3)
    }
  },
}

// Made-up ranks for the search "java backend developer". A job missing from a list has no rank there.
const byWords = ['Java Developer', 'Java Trainer', 'Backend Engineer', 'Java Architect']
const byMeaning = ['Backend Engineer', 'Java Developer', 'Kotlin Engineer', 'Java Architect']
export const fused = [...new Set([...byWords, ...byMeaning])].map(title => {
  const ranks = [byWords, byMeaning].map(list => list.indexOf(title) + 1)
  return { title, ranks, score: ranks.reduce((sum, rank) => sum + (rank ? 1 / (60 + rank) : 0), 0) }
}).sort((a, b) => b.score - a.score)

export const fusion = {
  rows: 12,
  min: 0, max: fused.length, step: 0.02, value: fused.length,
  play: { from: 0, to: fused.length, seconds: 13 },
  demo: time => Math.min(fused.length, (time * 0.45) % (fused.length + 1.5)),
  label: 'Jobs placed in the final list',
  ends: ['Two lists', 'One list'],
  alt: 'Two ranked lists of jobs, one by words and one by meaning, merging into a single list ordered by their combined score.',
  describe(value) {
    if (value <= 0) return 'Two lists for one search. Some jobs are in both, and some in only one.'
    const { title, ranks: [words, meaning], score } = fused[Math.min(fused.length - 1, Math.floor(value))]
    const place = words && meaning ? `number ${words} by words and number ${meaning} by meaning` : words ? `number ${words} by words and missing from the other list` : `number ${meaning} by meaning and missing from the other list`
    return `${title} is ${place}: ${score.toFixed(4)}.`
  },
  create(cols) {
    const right = Math.max(20, Math.floor(cols / 2))
    const sumX = Math.max(19, right - 1)
    return (put, value) => {
      const flying = []
      put(0, 0, 'By words', 1)
      put(right, 0, 'By meaning', 1)
      put(0, 6, 'Together', 1)
      for (const [x, list] of [[0, byWords], [right, byMeaning]]) {
        list.forEach((title, i) => {
          const order = fused.findIndex(job => job.title === title)
          const p = value - order
          put(x, 1 + i, `${i + 1} ${title}`, p >= 1 ? 0 : p > 0 ? 3 : 2)
          const move = ease(between(p, 0.2, 0.65))
          if (move > 0 && move < 1) flying.push([Math.round(x + 2 - x * move), Math.round(1 + i + (6 + order - i) * move), title, 3])
        })
      }
      fused.forEach(({ title, ranks, score }, order) => {
        const p = value - order
        const level = p >= 1 ? 2 : 3
        put(0, 7 + order, String(order + 1), p >= 0.65 ? level : 0)
        if (p < 0.65) return
        put(2, 7 + order, title, level)
        put(sumX, 7 + order, ranks.filter(Boolean).map(rank => `1/${60 + rank}`).join(' + '), 1)
        if (p >= 0.8) put(cols - 5, 7 + order, score.toFixed(4).slice(1), level)
      })
      for (const [x, y, title, level] of flying) {
        if (flying.some(other => other[2] === title && other[1] === y && other[0] < x && x - other[0] <= title.length)) continue // the two copies have met
        // A clear cell on each side keeps a passing title apart from the text under it.
        if (x > 0) put(x - 1, y, ' ', 0)
        put(x, y, title, level)
        if (x + title.length < cols) put(x + title.length, y, ' ', 0)
      }
    }
  },
}

// One search on a slow connection, with made-up times in milliseconds: the quick preview is asked first and arrives last.
const PREVIEW = { asked: 150, back: 1150, jobs: ['Front Desk Lead', 'Help Desk Agent', 'Desk Sales Rep'] }
const FULL = { asked: 500, back: 850, jobs: ['Front Desk Lead', 'Receptionist', 'Guest Relations'] }

export const late = {
  rows: 9,
  min: 0, max: 1500, step: 5, value: 1500,
  play: { from: 0, to: 1500, seconds: 9 },
  demo: time => Math.min(1500, (time * 190) % 1900),
  label: 'Time since the last key press',
  ends: ['0 ms', '1,500 ms'],
  alt: 'A quick preview and the full results are both on their way. The preview arrives last. Without a check it replaces the full results. With one it is dropped.',
  describe(value) {
    if (value < PREVIEW.asked) return 'The candidate stops typing.'
    if (value < FULL.asked) return 'The page asks for a quick preview.'
    if (value < FULL.back) return 'Then it asks for the full results. The preview is still on its way.'
    if (value < PREVIEW.back) return 'The full results arrive first, and both pages show them.'
    return 'The old preview arrives. Without the check, it replaces better results. With it, it’s dropped.'
  },
  create(cols) {
    const track = cols - 9
    const right = Math.max(20, Math.floor(cols / 2))
    const at = time => 9 + Math.round((time / 1500) * (track - 1))
    return (put, value) => {
      for (const [y, name, { asked, back }] of [[0, 'Preview', PREVIEW], [1, 'Full', FULL]]) {
        const started = value >= asked
        const here = value >= back
        put(0, y, name, started ? 2 : 1)
        put(9, y, '.'.repeat(track), 0)
        if (!started) continue
        const head = at(Math.min(value, back))
        put(at(asked), y, '-'.repeat(head - at(asked) + 1), 1)
        put(head, y, here ? '#' : '>', 3)
      }
      put(0, 3, 'Without the check', 1)
      put(right, 3, 'With the check', 1)
      const shown = value >= FULL.back ? FULL.jobs : []
      const overwritten = value >= PREVIEW.back
      for (const [x, jobs, wrong] of [[0, overwritten ? PREVIEW.jobs : shown, overwritten], [right, shown, false]]) {
        for (let i = 0; i < 3; i++) put(x, 4 + i, jobs[i] ?? '.'.repeat(12), jobs[i] ? (wrong && !FULL.jobs.includes(jobs[i]) ? 3 : 2) : 0)
      }
      if (overwritten) {
        put(0, 8, 'old results', 3)
        put(right, 8, 'preview dropped', 1)
      }
    }
  },
}

export * from './figures/space.js'
export * from './figures/requests.js'
