// Helpers shared by the figures.
export const between = (value, from, to) => Math.min(1, Math.max(0, (value - from) / (to - from)))
export const ease = p => p * p * (3 - 2 * p)

// Puts text anywhere, also between cells, and leaves out what falls off the edge.
export const plotter = (put, cols, rows) => (x, y, text, level, strength = 1) => {
  if (strength > 0.02 && x >= 0 && x + text.length <= cols && y >= 0 && y <= rows - 1) put(x, y, text, level, strength)
}
