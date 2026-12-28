// Small simulations of what each project does, drawn as text on a character grid.
// Each factory gets the grid size and returns draw(put, time). put(x, y, text, level): 0 faint, 1 dim, 2 ink, 3 accent.

export function random(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
const pdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)

// Black-Scholes gamma, up to a constant, for an option with very little time left.
export const gammaAt = (spot, strike, spread) => pdf(Math.log(spot / strike) / spread) / (spot * spread)

export function gammaExposure(cols, rows) {
  const next = random(11)
  const strikes = Array.from({ length: Math.floor((cols - 2) / 2) }, (_, i) => i)
  const middle = strikes.length / 2
  const price = i => 100 + (i - middle) * (14 / strikes.length)
  const interest = strikes.map(i => {
    const calls = (0.35 + next()) * Math.exp(-(((i - middle * 1.32) / (middle * 0.5)) ** 2))
    const puts = (0.35 + next()) * Math.exp(-(((i - middle * 0.66) / (middle * 0.5)) ** 2))
    return calls - puts
  })
  const exposure = spot => strikes.map(i => interest[i] * gammaAt(spot, price(i), 0.03))
  const net = spot => exposure(spot).reduce((sum, value) => sum + value, 0)
  let flip = middle
  for (let i = 1; i < strikes.length; i++) if (net(price(i - 1)) < 0 && net(price(i)) >= 0) { flip = i; break }
  const axis = Math.floor(rows * 0.52)
  const reach = axis - 3

  return (put, time) => {
    const at = middle + Math.sin(time * 0.31) * middle * 0.42 + Math.sin(time * 0.83 + 1) * middle * 0.12
    const spot = price(at)
    const bars = exposure(spot)
    const peak = Math.max(...bars.map(Math.abs))
    const spotX = 1 + Math.round(at) * 2
    for (let y = 2; y < rows - 1; y++) put(spotX, y, '|', 1)
    put(1, axis, '-'.repeat(strikes.length * 2 - 1), 0)
    bars.forEach((value, i) => {
      const size = Math.round((Math.abs(value) / peak) * reach)
      for (let n = 1; n <= size; n++) put(1 + i * 2, axis - Math.sign(value) * n, value > 0 ? '#' : ':', value > 0 ? 2 : 1)
    })
    const flipX = 1 + flip * 2
    put(flipX, axis, '+', 3)
    const label = 'zero gamma'
    put(clamp(flipX - 4, 0, cols - label.length), rows - 1, label, 3)
    const side = net(spot) >= 0 ? 'spot, dealers damp the move' : 'spot, dealers add to the move'
    put(clamp(spotX - 2, 0, cols - side.length), 0, side, 2)
  }
}

export function placeVms(sizes, capacity, pick) {
  const hosts = []
  return sizes.map(size => {
    const open = hosts.map((used, i) => ({ i, free: capacity - used })).filter(host => host.free >= size)
    let host = open.length ? pick(open) : hosts.push(0) - 1
    const start = hosts[host]
    hosts[host] += size
    return { host, start, size }
  })
}
export const firstFit = open => open[0].i
export const bestFit = open => open.reduce((best, host) => (host.free < best.free ? host : best)).i

export function vmPlacement(cols, rows) {
  const half = Math.floor((cols - 3) / 2)
  const capacity = half - 3
  const hostRows = Math.floor((rows - 3) / 2)
  const letters = 'abcdefghijklmnopqrstuvwxyz'
  const makeRound = seed => {
    const next = random(seed)
    const sizes = []
    let total = 0
    while (sizes.length < letters.length && total < capacity * (hostRows - 1.6)) {
      const size = 2 + Math.floor(next() ** 1.3 * capacity * 0.6)
      sizes.push(size)
      total += size
    }
    const plans = [firstFit, bestFit].map(pick => placeVms(sizes, capacity, pick))
    const used = plans.map(plan => Math.max(...plan.map(vm => vm.host)) + 1)
    return { sizes, plans, used }
  }
  // Keep the rounds where the two algorithms disagree. Those are the ones worth watching.
  const rounds = []
  for (let seed = 1; rounds.length < 4 && seed < 4000; seed++) {
    const round = makeRound(seed)
    if (round.used[0] !== round.used[1] && Math.max(...round.used) <= hostRows) rounds.push(round)
  }
  if (!rounds.length) rounds.push(makeRound(1))
  const pace = 0.42, hold = 4

  return (put, time) => {
    const lengths = rounds.map(round => round.sizes.length * pace + hold)
    let left = time % lengths.reduce((sum, value) => sum + value, 0)
    let r = 0
    while (left > lengths[r]) left -= lengths[r++]
    const { sizes, plans } = rounds[r]
    const shown = Math.min(sizes.length, Math.floor(left / pace) + 1)
    const done = left > sizes.length * pace
    plans.forEach((plan, side) => {
      const x = side * (half + 3)
      const placed = plan.slice(0, shown)
      const used = Math.max(...placed.map(vm => vm.host)) + 1
      put(x, 0, side ? 'best fit' : 'first fit', 2)
      const total = half < 21 ? `${used} used` : `${used} server${used === 1 ? '' : 's'}`
      put(x + half - total.length, 0, total, done ? 3 : 1)
      for (let host = 0; host < hostRows; host++) {
        put(x, 2 + host * 2, '[' + '.'.repeat(capacity) + ']', host < used ? 1 : 0)
      }
      placed.forEach((vm, i) => {
        const latest = i === shown - 1 && !done
        put(x + 1 + vm.start, 2 + vm.host * 2, letters[i].repeat(vm.size), latest ? 3 : 2)
      })
    })
  }
}

export function rateCard(cols, rows) {
  const next = random(5)
  const zones = ['north', 'south', 'east', 'west']
  const fuels = ['petrol', 'diesel', 'cng', 'electric', 'hybrid']
  const width = Math.min(17, Math.floor((cols - 7) / zones.length))
  const top = 5
  const gap = rows >= top + 2 + fuels.length * 3 ? 3 : 2
  const table = fuels.map(() => zones.map(() => (next() < 0.16 ? null : (12 + next() * 24).toFixed(1))))
  const gapAt = table.flatMap((row, y) => row.map((value, x) => (value === null ? [y, x] : null))).filter(Boolean)
  const policies = [[0, 1], [3, 2], gapAt[0] ?? [4, 3], [1, 3], [2, 0]]
  const span = 6

  return (put, time) => {
    const [row, col] = policies[Math.floor(time / span) % policies.length]
    const t = time % span
    const facts = [['fuel', fuels[row], 0.4], ['zone', zones[col], 1.4]]
    facts.forEach(([name, value, start], i) => {
      put(0, i, `policy ${name}`, 1)
      const typed = value.slice(0, Math.max(0, Math.floor((t - start) * 12)))
      put(13, i, typed, 2)
    })
    zones.forEach((zone, x) => put(10 + x * width, top, zone, t > 2 && x === col ? 2 : 1))
    fuels.forEach((fuel, y) => {
      const line = top + 2 + y * gap
      put(0, line, fuel, t > 1 && y === row ? 2 : 1)
      zones.forEach((_, x) => {
        const hit = x === col && y === row && t > 2.8
        const lane = (t > 1 && y === row) || (t > 2 && x === col)
        const text = table[y][x] ?? '--'
        if (hit) put(10 + x * width - 1, line, `[${text}]`, 3)
        else put(10 + x * width, line, text, lane ? 2 : 0)
      })
    })
    if (t > 3.4) {
      const value = table[row][col]
      const cell = `${'ABCD'[col]}${row + 2}`
      const verdict = value ? `rate ${value}%, from cell ${cell}` : `cell ${cell} is empty, cannot determine`
      put(0, 3, verdict.slice(0, cols), 3)
    }
  }
}

export function httpEngine(cols, rows) {
  const callers = [['python', Math.floor(rows * 0.24)], ['rust', Math.floor(rows * 0.76)]]
  const boxX = Math.floor(cols * 0.36)
  const boxW = Math.min(17, Math.max(13, Math.floor(cols * 0.32)))
  const top = 1, bottom = rows - 2
  const middle = Math.floor(rows / 2)
  const lanes = 4
  const laneY = i => Math.round(top + 2 + (i * (bottom - top - 4)) / (lanes - 1))

  return (put, time) => {
    for (const [name, y] of callers) {
      put(0, y, name, 2)
      const from = name.length + 1
      const length = boxX - from - 1
      put(from, y, '-'.repeat(length), 0)
      put(from + Math.floor((time * 9 + (name === 'rust' ? length / 2 : 0)) % length), y, '>', 3)
    }
    const edge = '+' + '-'.repeat(boxW - 2) + '+'
    put(boxX, top, edge, 1)
    put(boxX, bottom, edge, 1)
    for (let y = top + 1; y < bottom; y++) {
      put(boxX, y, '|', 1)
      put(boxX + boxW - 1, y, '|', 1)
    }
    const words = ['one Rust', 'HTTP engine']
    words.forEach((word, i) => put(boxX + Math.max(1, Math.floor((boxW - word.length) / 2)), middle - 1 + i, word.slice(0, boxW - 2), 2))
    const from = boxX + boxW
    const length = cols - from
    for (let i = 0; i < lanes; i++) {
      const y = laneY(i)
      const cycle = (time * (0.32 + i * 0.05) + i * 0.27) % 1
      put(from, y, '-'.repeat(length), 0)
      if (cycle < 0.3) put(from + Math.floor((cycle / 0.3) * (length - 4)), y, 'GET', 2)
      else {
        // The body streams back in chunks.
        const head = (cycle - 0.3) / 0.7
        for (let chunk = 0; chunk < 6; chunk++) {
          const x = Math.floor((1 - head * 1.7 + chunk * 0.14) * length)
          if (x >= 0 && x <= length - 3) put(from + x, y, '==', chunk ? 2 : 3)
        }
      }
    }
  }
}

export function asciiVideo(cols, rows) {
  const ramp = '.,-~:;=!*#$@'
  const cell = 1.9 // character cells are taller than they are wide
  const scale = Math.min(cols, rows * cell) * 0.62

  return (put, time) => {
    const depth = new Float32Array(cols * rows)
    const a = time * 0.7, b = time * 0.35
    const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]
    const out = new Map()
    for (let theta = 0; theta < 6.28; theta += 0.09) {
      const ct = Math.cos(theta), st = Math.sin(theta)
      for (let phi = 0; phi < 6.28; phi += 0.028) {
        const cp = Math.cos(phi), sp = Math.sin(phi)
        const ring = 1.05 + 0.45 * ct
        const x = ring * (cb * cp + sa * sb * sp) - 0.45 * st * ca * sb
        const y = ring * (sb * cp - sa * cb * sp) + 0.45 * st * ca * cb
        const near = 1 / (3.6 + ca * ring * sp + 0.45 * st * sa)
        const sx = Math.round(cols / 2 + scale * near * x * 1.65)
        const sy = Math.round(rows / 2 - (scale * near * y * 1.65) / cell)
        const light = cp * ct * sb - ca * ct * sp - sa * st + cb * (ca * st - ct * sa * sp)
        const at = sx + sy * cols
        if (sx < 0 || sx >= cols || sy < 0 || sy >= rows || near <= depth[at]) continue
        depth[at] = near
        out.set(at, light)
      }
    }
    for (const [at, light] of out) {
      const tone = clamp(light / 1.42, 0, 0.999)
      put(at % cols, Math.floor(at / cols), ramp[Math.floor(tone * ramp.length)], tone > 0.78 ? 3 : tone > 0.35 ? 2 : 1)
    }
  }
}

export function movieMoods(cols, rows) {
  const next = random(23)
  const moods = [['joy', 0.2, 0.28], ['fear', 0.8, 0.26], ['sadness', 0.5, 0.8]]
  const films = Array.from({ length: Math.floor(cols * 1.7) }, () => {
    const first = Math.floor(next() * 3)
    const mixed = next() < 0.24
    const second = (first + 1 + Math.floor(next() * 2)) % 3
    const blend = mixed ? 0.35 + next() * 0.3 : 0
    const angle = next() * 6.28, far = Math.sqrt(next())
    return {
      from: [next(), next()],
      to: [0, 1].map(axis => moods[first][axis + 1] * (1 - blend) + moods[second][axis + 1] * blend
        + (axis ? Math.sin(angle) * 0.15 : Math.cos(angle) * 0.13) * far * (mixed ? 0.5 : 1)),
      char: mixed ? '%' : moods[first][0][0], mixed, delay: next() * 0.4
    }
  })
  return (put, time) => {
    const t = time % 12
    const sorted = t < 9 ? clamp((t - 0.8) / 3, 0, 1) : 1 - clamp((t - 9) / 2, 0, 1)
    for (const film of films) {
      const k = clamp((sorted - film.delay) / 0.6, 0, 1)
      const ease = k * k * (3 - 2 * k)
      const [x, y] = [0, 1].map(axis => film.from[axis] + (film.to[axis] - film.from[axis]) * ease)
      put(Math.round(x * (cols - 1)), Math.round(clamp(y, 0, 1) * (rows - 1)), film.char, k < 0.5 ? 1 : film.mixed ? 3 : 2)
    }
    if (sorted > 0.95) {
      moods.forEach(([name, x, y]) => put(Math.round(x * cols - name.length / 2), Math.round(y * rows), ` ${name} `, 2))
      put(Math.round(cols / 2 - 6), Math.round(rows * 0.46), ' mixed (%) ', 3)
    }
  }
}

export function cropStress(cols, rows) {
  const next = random(31)
  const days = 30, windowDays = 8
  const step = Math.max(1, Math.floor((cols - 2) / days))
  const width = days * step
  const measures = ['photosynthesis', 'transpiration', 'plant length']
  const ramp = ' .:-=+*#'
  const plants = [0, 1].map(stressed => measures.map((_, m) => Array.from({ length: days }, (_, day) =>
    clamp(0.82 - (stressed ? Math.max(0, day - 7 - m * 2) * 0.045 : -day * 0.004) + (next() - 0.5) * 0.16, 0.08, 0.98))))
  const block = Math.floor(rows / 2)
  const bandRows = Math.max(1, Math.floor((block - 3) / measures.length))

  return (put, time) => {
    const start = Math.floor((time * 2.2) % (days - windowDays + 5))
    const at = Math.min(start, days - windowDays)
    plants.forEach((plant, p) => {
      const y0 = p * block
      const reading = plant.reduce((sum, series) => sum + series.slice(at, at + windowDays).reduce((s, v) => s + v, 0), 0) / (measures.length * windowDays)
      const healthy = reading > 0.62
      put(0, y0, p ? 'plant 2' : 'plant 1', 1)
      const verdict = healthy ? 'healthy' : 'stressed'
      put(width - verdict.length, y0, verdict, healthy ? 2 : 3)
      plant.forEach((series, m) => {
        for (let r = 0; r < bandRows; r++) {
          series.forEach((value, day) => {
            const inside = day >= at && day < at + windowDays
            put(day * step, y0 + 1 + m * bandRows + r, ramp[Math.floor(value * ramp.length)].repeat(step), inside ? (healthy ? 2 : 3) : 0)
          })
        }
      })
      const line = y0 + 1 + measures.length * bandRows
      put(at * step, line, ('[' + '-'.repeat(windowDays * step - 2) + ']').replace(/^(.{1,4}).{8}/, '$1 8 days '), 1)
    })
  }
}

export function waterMap(cols, rows) {
  const wave = (x, y) => 0.5 + 0.2 * Math.sin(x * 5.1 + y * 2.2) + 0.17 * Math.cos(y * 6.3 - x * 2.7 + 1) + 0.1 * Math.sin(x * 11 - y * 7) - (y - 0.5) * 0.3
  const height = (col, row) => wave(col / cols, row / rows)
  const shades = ' .:-=+'
  const swale = 0.6 // water running downhill gets caught along this contour
  const drops = Array.from({ length: Math.floor(cols * 0.55) }, (_, i) => {
    const next = random(100 + i)
    let [x, y] = [next() * (cols - 1), next() * (rows - 1)]
    const path = []
    for (let n = 0; n < 60; n++) {
      path.push([Math.round(x), Math.round(y)])
      const gx = height(x + 1, y) - height(x - 1, y), gy = (height(x, y + 1) - height(x, y - 1)) / 1.9
      const size = Math.hypot(gx, gy) || 1
      x = clamp(x - (gx / size) * 0.9, 0, cols - 1)
      y = clamp(y - (gy / size) * 0.5, 0, rows - 1)
    }
    return { path, phase: next() * 60 }
  })
  const pools = new Set(drops.map(drop => drop.path.at(-1).join()))
  return (put, time) => {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const here = height(x, y)
        const crosses = here >= swale && (height(x, y + 1) < swale || height(x + 1, y) < swale || height(x - 1, y) < swale)
        if (crosses) put(x, y, '#', 2)
        else put(x, y, shades[Math.floor(clamp((here - 0.05) / 0.95, 0, 0.999) * shades.length)], here > swale ? 1 : 0)
      }
    }
    for (const spot of pools) {
      const [x, y] = spot.split(',').map(Number)
      put(clamp(x - 1, 0, cols - 3), y, '~~~', 3)
    }
    for (const { path, phase } of drops) {
      const [x, y] = path[Math.floor(time * 7 + phase) % path.length]
      put(x, y, 'o', 3)
    }
  }
}
