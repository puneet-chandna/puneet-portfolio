// A portrait made of text characters standing on a character grid, drawn with raw WebGL2.
// A 3D bust is rendered first, one small pixel block per character. Each character then reads its block, so the
// head really turns while the characters stay on their grid.
// Every character has two homes: a spot in the portrait and a spot on the floor. `rez` moves it between them.

// All of these are in pixels of puneet.webp, which is 1280 px square.
const CROP = { x: 110, y: 60, w: 1060, h: 925 } // the part the plain text version shows
const RELIEF = { x: 90, y: 20, w: 1100, h: 1010 } // the part puneet-relief.webp covers, see scripts/bake-relief.py
const RELIEF_TILES = 8
const NEAR = 0.75, FAR = -0.35
const CENTER = 640
const FLOOR = 985
const HEIGHT = 2
const UNIT = CROP.h / HEIGHT
// Empty rows above the hair and columns beside the shoulders, for when the head tilts and turns.
const PAD_ROWS = 5, PAD_COLS = 5
const FLOOR_Y = -1
const FOCAL = 2.75
const ATLAS_CELL = 64
const MAX_CHARS = 48
export const DEFAULT_CHARS = '.:;=+xoXZ%#@'

const VERTEX = `#version 300 es
layout(location=0) in vec3 aHome;
layout(location=1) in vec3 aFloor;
layout(location=2) in vec4 aData; // floor character, seed, order (0 = rises first), isFloor
layout(location=3) in vec2 aCell;
uniform sampler2D uBust;
uniform vec2 uSize; uniform vec2 uPointer; uniform vec3 uCamera;
uniform vec2 uShift; uniform float uRez, uLift, uTime, uCount, uCell;
out float vTone; out float vGlyph; out float vAlpha; out float vHot;

void main() {
  vec2 bust = textureLod(uBust, aCell, 0.0).rg; // tone and coverage
  float tone = aData.w > 0.5 ? aData.x : bust.r / max(bust.g, 0.01);
  float seed = aData.y, isFloor = aData.w;
  float start = aData.z * 0.62 + seed * 0.1;
  float k = smoothstep(start, start + 0.28, uRez);
  vec3 home = aHome;
  vec3 p = isFloor > 0.5 ? aFloor : vec3(
    mix(aFloor.x, home.x, smoothstep(0.0, 0.7, k)),
    mix(aFloor.y, home.y, k * k),
    mix(aFloor.z, home.z, smoothstep(0.0, 0.7, k)));

  float up = isFloor > 0.5 ? 0.0 : smoothstep(seed * 0.4, 1.0, uLift);
  p.y += up * (1.5 + seed * 2.5);

  vec3 v = p - uCamera;
  const float cp = 0.99875, sp = 0.04998; // the camera looks down a little
  v.yz = mat2(cp, sp, -sp, cp) * v.yz;
  float depth = max(-v.z, 0.05);
  float aspect = uSize.x / uSize.y;
  vec2 ndc = vec2(v.x * ${FOCAL.toFixed(2)} / aspect, v.y * ${FOCAL.toFixed(2)}) / depth;
  ndc += uShift;
  gl_Position = vec4(ndc, 0.0, 1.0);
  if (v.z > -0.3 || (isFloor < 0.5 && bust.g < 0.5)) gl_Position = vec4(9.0, 9.0, 0.0, 1.0);

  float size = isFloor > 0.5 ? 0.05 : uCell * 1.12;
  gl_PointSize = max(size * ${FOCAL.toFixed(2)} * uSize.y * 0.5 / depth, 2.0);

  vec2 d = (ndc - uPointer) * vec2(aspect, 1.0);
  float near = exp(-dot(d, d) * 38.0);
  float moving = k * (1.0 - k) * 4.0;

  if (isFloor > 0.5) {
    vGlyph = -1.0 - tone;
    float fog = exp(-max(depth - 3.2, 0.0) * 0.24) * smoothstep(0.6, 2.2, depth);
    vAlpha = (0.3 + near * 0.7) * fog;
    vTone = 0.62;
  } else {
    // Characters are scrambled while they travel. Once they settle they only swap with close neighbours,
    // so the face shimmers without growing spots.
    float roll = fract(seed * 31.0 + floor(uTime * 12.0) * 0.37);
    float swap = (fract(seed * 17.0 + floor(uTime * 3.0 + seed * 9.0) * 0.61) - 0.5) * (0.06 + near * 0.12);
    float pick = mix(tone + swap, roll, step(0.3, moving));
    vGlyph = floor(clamp(pick, 0.0, 0.999) * uCount);
    vTone = mix(0.55, 0.1 + 1.35 * pow(tone, 1.5), k);
    float fog = exp(-max(depth - 3.2, 0.0) * 0.24);
    vAlpha = mix(0.5 * fog, 1.0, k) * (1.0 - up) * mix(1.0, smoothstep(1.0, 0.6, ndc.y), step(0.001, uLift));
  }
  vHot = near * (1.0 - isFloor);
}`

const FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2DArray;
uniform sampler2DArray uAtlas; uniform vec3 uColor; uniform float uCount;
in float vTone; in float vGlyph; in float vAlpha; in float vHot;
out vec4 color;
void main() {
  float layer = vGlyph < 0.0 ? ${MAX_CHARS.toFixed(1)} - 1.0 - vGlyph : vGlyph;
  float ink = texture(uAtlas, vec3(gl_PointCoord, layer)).r;
  float a = ink * vAlpha;
  if (a < 0.02) discard;
  vec3 c = mix(uColor * vTone, vec3(1.0), smoothstep(1.12, 1.35, vTone) * 0.92 + vHot * 0.12);
  color = vec4(c * a, a);
}`

// The bust: shoulders, the front of the head and the back of the head, all shaped by the depth map.
const BUST_VERTEX = `#version 300 es
layout(location=0) in vec2 aPixel;
uniform highp sampler2D uShape; // head depth, head outline, body depth, body outline
uniform highp sampler2D uForm; // head thickness, slope x, slope y, chin shadow
uniform vec4 uRelief, uGrid; uniform vec2 uTurn; uniform highp int uPart;
out vec2 vShape; out vec2 vPicture; out vec3 vRest; out vec3 vNormal;

mat3 turned(vec2 a) {
  float c = cos(a.x), s = sin(a.x), d = cos(a.y), e = sin(a.y);
  return mat3(c, 0, -s, 0, 1, 0, s, 0, c) * mat3(1, 0, 0, 0, d, -e, 0, e, d);
}
void main() {
  vShape = (aPixel - uRelief.xy) / uRelief.zw;
  vPicture = (aPixel - uGrid.xy) / uGrid.zw;
  vec4 shape = textureLod(uShape, vShape, 0.0);
  vec3 form = textureLod(uForm, vShape, 0.0).rgb;
  vec3 p = vec3((aPixel.x - ${CENTER}.0) / ${UNIT}, (${CROP.y}.0 - aPixel.y) / ${UNIT} + 1.0, 0.0);
  p.z = mix(${FAR}, ${NEAR}, uPart == 0 ? shape.b : shape.r);
  if (uPart == 2) p.z -= form.r * 0.95;
  vec2 slope = form.gb * 2.0 - 1.0;
  vRest = vec3(slope, sqrt(max(0.04, 1.0 - dot(slope, slope))));
  if (uPart == 2) vRest = vec3(0.0, 0.0, 1.0);

  // Undo the perspective of the depth, so that face on the bust matches the picture exactly.
  const vec3 eye = vec3(0.0, 0.2, 3.4);
  p.xy = mix(p.xy, eye.xy, p.z / eye.z);
  // The head turns on the neck. The shoulders only follow a little.
  mat3 turn = turned(uPart == 0 ? vec2(uTurn.x * 0.22, 0.0) : uTurn);
  vec3 pivot = uPart == 0 ? vec3(0.0, -1.0, -0.1) : vec3(0.0, -0.3, -0.12);
  p = turn * (p - pivot) + pivot;
  vNormal = turn * vRest;
  p.xy = eye.xy + (p.xy - eye.xy) * eye.z / (eye.z - p.z);

  vec2 pixel = vec2(p.x * ${UNIT} + ${CENTER}.0, (1.0 - p.y) * ${UNIT} + ${CROP.y}.0);
  // Row 0 of the grid lands in row 0 of the texture.
  gl_Position = vec4((pixel - uGrid.xy) / uGrid.zw * 2.0 - 1.0, -p.z * 0.5, 1.0);
}`

const BUST_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uPicture; uniform highp sampler2D uShape; uniform highp sampler2D uForm; uniform highp int uPart;
in vec2 vShape; in vec2 vPicture; in vec3 vRest; in vec3 vNormal;
out vec4 color;
void main() {
  vec4 shape = texture(uShape, vShape);
  if ((uPart == 0 ? shape.a : shape.g) < 0.5) discard;
  float tone = texture(uPicture, vPicture).r;
  // The neck behind the chin is in shadow. This also covers the outline of the beard, which belongs to the head.
  if (uPart == 0) tone = mix(tone, 0.5, texture(uForm, vShape).a * step(abs(vShape.x - 0.491), 0.127));
  if (uPart == 2) tone = texture(uPicture, vec2(vPicture.x, 0.08 + vPicture.y * 0.16)).r * 0.8; // hair all the way round
  const vec3 lamp = vec3(-0.42, 0.42, 0.8);
  vec3 n = normalize(vNormal);
  float lit = dot(n, lamp), rest = dot(normalize(vRest), lamp);
  float white = smoothstep(0.86, 0.94, tone);
  // Shape the face a little when still, and more as it turns away from the lamp.
  float shade = 1.0 + (rest - 0.8) * 0.3 + (lit - rest) * 0.65;
  float shaded = min(tone * clamp(shade, 0.55, 1.2), 0.82);
  color = vec4(mix(shaded, tone, white), 1.0, 0.0, 1.0);
}`

const FLOOR_GLYPHS = ['+', '-', '·']
const clamp01 = value => Math.min(1, Math.max(0, value))

function random(seed) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

// Lifts the dark suit and hair, holds skin in the middle, and leaves the top for eyes and teeth.
const CURVE = [[0, 0.03], [0.1, 0.2], [0.2, 0.38], [0.35, 0.56], [0.6, 0.64], [0.76, 0.76], [0.84, 0.86], [0.92, 1]]
function toneOf(value) {
  if (value <= 0) return CURVE[0][1]
  for (let i = 1; i < CURVE.length; i++) {
    const [x0, y0] = CURVE[i - 1], [x1, y1] = CURVE[i]
    if (value <= x1) return y0 + ((value - x0) / (x1 - x0)) * (y1 - y0)
  }
  return 1
}

// Averages the avatar down to one tone per cell, keeping thin dark lines such as the glasses.
// `box` is in avatar pixels. Cells outside the avatar get no coverage.
function sampleTones(image, box, cols, rows) {
  const sub = 4
  const canvas = document.createElement('canvas')
  canvas.width = cols * sub
  canvas.height = rows * sub
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.imageSmoothingQuality = 'high'
  const unit = image.naturalWidth / 1280
  context.scale(canvas.width / box.w, canvas.height / box.h)
  context.translate(-box.x, -box.y)
  context.drawImage(image, 0, 0, image.naturalWidth / unit, image.naturalHeight / unit)
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  const luma = new Float32Array(cols * rows), cover = new Float32Array(cols * rows), white = new Uint8Array(cols * rows)
  for (let cell = 0; cell < luma.length; cell++) {
    const row = Math.floor(cell / cols), col = cell % cols
    let sum = 0, low = 1, high = 0, blue = 0, alpha = 0
    for (let i = 0; i < sub * sub; i++) {
      const at = ((row * sub + Math.floor(i / sub)) * canvas.width + col * sub + (i % sub)) * 4
      const a = data[at + 3] / 255
      const value = (data[at] * 0.3 + data[at + 1] * 0.59 + data[at + 2] * 0.11) / 255
      alpha += a
      sum += value * a
      blue += (data[at + 2] / 255) * a
      if (a > 0.5) { low = Math.min(low, value); high = Math.max(high, value) }
    }
    if (!alpha) continue
    const mean = sum / alpha
    // Eyes and teeth are the only neutral whites. They keep their brightest value, the rest leans to its darkest line.
    white[cell] = mean > 0.62 && blue / alpha > mean * 0.92 ? 1 : 0
    luma[cell] = white[cell] ? high : mean * 0.7 + Math.min(low, mean) * 0.3
    cover[cell] = alpha / (sub * sub)
  }

  // Push each cell away from its surroundings, or curls and thin lines vanish at this size.
  // Running totals keep this quick: any box around a cell is four lookups.
  const wide = cols + 1
  const total = new Float64Array(wide * (rows + 1)), seen = new Float64Array(wide * (rows + 1))
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cell = row * cols + col, at = (row + 1) * wide + col + 1, inside = cover[cell] >= 0.45
      total[at] = (inside ? luma[cell] : 0) + total[at - 1] + total[at - wide] - total[at - wide - 1]
      seen[at] = (inside ? 1 : 0) + seen[at - 1] + seen[at - wide] - seen[at - wide - 1]
    }
  }
  const reachY = Math.round(27 / (box.h / rows)), reachX = Math.round(27 / (box.w / cols))
  const tone = new Float32Array(cols * rows).fill(0.25)
  for (let cell = 0; cell < tone.length; cell++) {
    if (!cover[cell]) continue
    const row = Math.floor(cell / cols), col = cell % cols
    const top = Math.max(0, row - reachY) * wide, bottom = Math.min(rows, row + reachY + 1) * wide
    const left = Math.max(0, col - reachX), right = Math.min(cols, col + reachX + 1)
    const sumIn = table => table[bottom + right] - table[bottom + left] - table[top + right] + table[top + left]
    const around = sumIn(total) / Math.max(1, sumIn(seen))
    const dark = clamp01((0.45 - luma[cell]) / 0.25)
    const value = luma[cell] + (luma[cell] - around) * (0.45 + dark * 0.9)
    // Skin next to a beard would otherwise glare white.
    tone[cell] = toneOf(white[cell] ? value : Math.min(value, 0.72 + Math.max(0, value - 0.72) * 0.35, 0.79))
  }
  return { tone, cover }
}

// The portrait as plain text, for browsers without WebGL.
export function portraitText(image, rows = 104, chars = DEFAULT_CHARS) {
  const cols = Math.round((CROP.w / CROP.h) * rows / 0.6)
  const { tone, cover } = sampleTones(image, CROP, cols, rows)
  return Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) => {
    const cell = row * cols + col
    return cover[cell] < 0.45 ? ' ' : chars[Math.min(chars.length - 1, Math.floor(tone[cell] * chars.length))]
  }).join('').trimEnd()).join('\n')
}

// The character grid of the hero, and the piece of the avatar it covers.
function gridOf(rows) {
  const cellH = CROP.h / rows, cellW = cellH * 0.6
  const cols = Math.round(CROP.w / cellW / 2) * 2 + PAD_COLS * 2
  const all = rows + PAD_ROWS
  return { cols, rows: all, cellH, cellW, box: { x: CENTER - (cols / 2) * cellW, y: FLOOR - all * cellH, w: cols * cellW, h: all * cellH } }
}

function buildGeometry({ cols, rows, cellH, cellW, box }) {
  const next = random(7)
  const values = []
  const spacing = 0.5
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const px = box.x + (col + 0.5) * cellW, py = box.y + (row + 0.5) * cellH
      // Nothing ever shows beside the head, so leave those characters out.
      if (py < 640 && Math.abs(px - CENTER) > 340) continue
      const alongX = next() > 0.5
      const spread = (next() + next() + next() - 1.5) * 3.4
      const line = Math.round((next() * 5 - 3.6) / spacing) * spacing
      values.push(
        (px - CENTER) / UNIT, FLOOR_Y + (FLOOR - py) / UNIT, 0,
        alongX ? spread : Math.round(spread / spacing) * spacing, FLOOR_Y, alongX ? line : next() * 5 - 3.6,
        0, next(), clamp01(1 - (row - PAD_ROWS) / (rows - PAD_ROWS)), 0,
        (col + 0.5) / cols, (row + 0.5) / rows)
    }
  }
  const add = (x, z, glyph) => values.push(0, 0, 0, x, FLOOR_Y, z, glyph, next(), 0, 1, 0, 0)
  const step = spacing / 4
  for (let xi = -44; xi <= 44; xi++) {
    for (let zi = -60; zi <= 9; zi++) {
      const onX = xi % 4 === 0, onZ = zi % 4 === 0
      if (onX && onZ) add(xi * step, zi * step, 0)
      else if (onZ) add(xi * step, zi * step, 1)
      else if (onX) add(xi * step, zi * step, 2)
    }
  }
  return new Float32Array(values)
}

// A flat sheet of triangles in avatar pixels. The shader gives it depth.
function sheet(x0, y0, x1, y1, step) {
  const cols = Math.round((x1 - x0) / step), rows = Math.round((y1 - y0) / step)
  const values = []
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = x0 + col * step, y = y0 + row * step
      values.push(x, y, x + step, y, x, y + step, x + step, y, x + step, y + step, x, y + step)
    }
  }
  return values
}

function link(gl, vertex, fragment) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Portrait shader failed:', [gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program).map(shader => gl.getShaderInfoLog(shader))].join(' '))
    return null
  }
  const uniform = {}
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(program, i)
    uniform[name] = gl.getUniformLocation(program, name)
  }
  return { program, uniform }
}

function smoothTexture(gl) {
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value)
  return texture
}

// Draws the turned bust into a small texture, two pixels per character each way.
function createBust(gl, image, reliefImage, grid) {
  const bust = link(gl, BUST_VERTEX, BUST_FRAGMENT)
  if (!bust) return null
  const { program, uniform } = bust
  const width = grid.cols * 2, height = grid.rows * 2

  const picture = smoothTexture(gl)
  const { tone } = sampleTones(image, grid.box, width, height)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, Uint8Array.from(tone, value => value * 255 + 0.5))

  // The depth file is a column of grey tiles. Pack them into the channels of two textures.
  const w = reliefImage.naturalWidth, h = reliefImage.naturalHeight / RELIEF_TILES
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  Object.assign(pen.canvas, { width: w, height: h * RELIEF_TILES })
  pen.drawImage(reliefImage, 0, 0)
  const tiles = pen.getImageData(0, 0, w, h * RELIEF_TILES).data
  const [shape, form] = [0, 4].map(first => {
    const pixels = new Uint8Array(w * h * 4)
    for (let i = 0; i < w * h; i++) for (let c = 0; c < 4 && first + c < RELIEF_TILES; c++) pixels[i * 4 + c] = tiles[((first + c) * w * h + i) * 4]
    const texture = smoothTexture(gl)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    return texture
  })

  const target = smoothTexture(gl)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  const depth = gl.createRenderbuffer()
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height)
  const frame = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)

  const body = sheet(RELIEF.x, 530, RELIEF.x + RELIEF.w, 1030, 10), head = sheet(395, 60, 905, 770, 5)
  const vertices = gl.createVertexArray()
  gl.bindVertexArray(vertices)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(body.concat(head)), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  return {
    target,
    draw(turn) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
      gl.viewport(0, 0, width, height)
      gl.disable(gl.BLEND)
      gl.enable(gl.DEPTH_TEST)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.useProgram(program)
      gl.bindVertexArray(vertices)
      for (const [unit, name, texture] of [[0, 'uPicture', picture], [1, 'uShape', shape], [2, 'uForm', form]]) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.uniform1i(uniform[name], unit)
      }
      gl.uniform4f(uniform.uRelief, RELIEF.x, RELIEF.y, RELIEF.w, RELIEF.h)
      gl.uniform4f(uniform.uGrid, grid.box.x, grid.box.y, grid.box.w, grid.box.h)
      gl.uniform2f(uniform.uTurn, turn[0], turn[1])
      for (const [part, first, count] of [[0, 0, body.length / 2], [1, body.length / 2, head.length / 2], [2, body.length / 2, head.length / 2]]) {
        gl.uniform1i(uniform.uPart, part)
        gl.drawArrays(gl.TRIANGLES, first, count)
      }
      gl.disable(gl.DEPTH_TEST)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    },
  }
}

// Orders the characters by how much ink they use, so any text can shade a picture.
export function rampFrom(text, drawGlyph) {
  const unique = [...new Set([...text])].filter(char => char.trim()).slice(0, MAX_CHARS)
  const chars = unique.length ? unique : [...DEFAULT_CHARS]
  return chars.map(char => ({ char, ink: drawGlyph(char) })).sort((a, b) => a.ink - b.ink)
}

export function createGlyphScene(canvas, image, reliefImage, rows) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' })
  if (!gl) return null

  const grid = gridOf(rows)
  const bust = createBust(gl, image, reliefImage, grid)
  const glyphs = link(gl, VERTEX, FRAGMENT)
  if (!bust || !glyphs) return null
  const { program, uniform } = glyphs

  const geometry = buildGeometry(grid)
  const count = geometry.length / 12
  const vertices = gl.createVertexArray()
  gl.bindVertexArray(vertices)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, geometry, gl.STATIC_DRAW)
  let offset = 0
  for (const [index, size] of [3, 3, 4, 2].entries()) {
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, 48, offset)
    offset += size * 4
  }
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const texture = gl.createTexture()
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  pen.canvas.width = pen.canvas.height = ATLAS_CELL
  const paint = char => {
    pen.fillStyle = '#000'
    pen.fillRect(0, 0, ATLAS_CELL, ATLAS_CELL)
    pen.fillStyle = '#fff'
    pen.font = `600 condensed ${ATLAS_CELL * 0.98}px "Martian Mono Variable", monospace`
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.fillText(char, ATLAS_CELL / 2, ATLAS_CELL / 2, ATLAS_CELL * 0.66)
    const { data } = pen.getImageData(0, 0, ATLAS_CELL, ATLAS_CELL)
    const mask = new Uint8Array(ATLAS_CELL * ATLAS_CELL)
    let ink = 0
    for (let i = 0; i < mask.length; i++) ink += mask[i] = data[i * 4]
    return { mask, ink }
  }

  let charCount = 1
  function setChars(text) {
    const masks = new Map()
    const ramp = rampFrom(text, char => {
      const { mask, ink } = paint(char)
      masks.set(char, mask)
      return ink
    })
    charCount = ramp.length
    const layers = MAX_CHARS + FLOOR_GLYPHS.length
    const pixels = new Uint8Array(ATLAS_CELL * ATLAS_CELL * layers)
    ramp.forEach(({ char }, i) => pixels.set(masks.get(char), i * ATLAS_CELL * ATLAS_CELL))
    FLOOR_GLYPHS.forEach((char, i) => pixels.set(paint(char).mask, (MAX_CHARS + i) * ATLAS_CELL * ATLAS_CELL))
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R8, ATLAS_CELL, ATLAS_CELL, layers, 0, gl.RED, gl.UNSIGNED_BYTE, pixels)
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  }

  function draw({ rez, lift = 0, time, turn, pointer, shift, color }) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.round(canvas.clientWidth * ratio)
    const height = Math.round(canvas.clientHeight * ratio)
    if (!width || !height) return
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
    const aspect = width / height
    bust.draw(turn)
    gl.useProgram(program)
    gl.bindVertexArray(vertices)
    gl.enable(gl.BLEND)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture)
    gl.uniform1i(uniform.uAtlas, 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, bust.target)
    gl.uniform1i(uniform.uBust, 1)
    gl.viewport(0, 0, width, height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(uniform.uSize, width, height)
    gl.uniform2f(uniform.uPointer, pointer[0], pointer[1])
    gl.uniform3f(uniform.uCamera, 0, 0.16, Math.max(3.75, 1.2 * FOCAL / aspect + 0.3))
    gl.uniform1f(uniform.uRez, rez)
    gl.uniform1f(uniform.uLift, lift)
    gl.uniform1f(uniform.uTime, time % 1000)
    gl.uniform2f(uniform.uShift, shift[0], shift[1])
    gl.uniform1f(uniform.uCount, charCount)
    gl.uniform1f(uniform.uCell, grid.cellH / UNIT)
    gl.uniform3fv(uniform.uColor, color)
    gl.drawArrays(gl.POINTS, 0, count)
  }

  return { setChars, draw, destroy: () => gl.getExtension('WEBGL_lose_context')?.loseContext() }
}
