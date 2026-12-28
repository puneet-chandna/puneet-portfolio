// Figures the reader can play with inside a blog post. Each one draws a value picked with a slider:
// create(cols, rows) returns draw(put, value). On the blog list, demo(time) plays the slider by itself.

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
