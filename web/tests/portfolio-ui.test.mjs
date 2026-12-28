import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { test } from 'node:test'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as figures from '../src/lib/figures.js'

const readSource = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8')

test('every project has a working figure, a description of it and a link', async () => {
  const { projects } = await import('../src/data/portfolio.js')

  assert.equal(projects.find(project => project.name === 'Lattora').url, 'https://github.com/puneet-chandna/Lattora')
  assert.equal(projects.find(project => project.name === 'Requests Native').url, 'https://github.com/puneet-chandna/requests-native')
  for (const project of projects) {
    assert.equal(typeof figures[project.figure], 'function', project.name)
    assert.ok(project.figureLabel, project.name)
    assert.match(project.url, /^https:\/\//, project.name)
  }
})

test('figures stay inside their grid at desktop and phone sizes', async () => {
  const { projects } = await import('../src/data/portfolio.js')
  for (const { figure } of projects) {
    for (const [cols, rows] of [[78, 25], [38, 20], [40, 21], [64, 21]]) {
      const draw = figures[figure](cols, rows)
      for (let time = 0; time < 40; time += 0.7) {
        let marks = 0
        draw((x, y, text, level) => {
          marks++
          assert.ok(Number.isInteger(x) && Number.isInteger(y), `${figure} drew off the grid`)
          assert.ok(x >= 0 && x + text.length <= cols && y >= 0 && y < rows, `${figure} drew "${text}" at ${x},${y} on ${cols}x${rows}`)
          assert.ok(level >= 0 && level <= 3)
        }, time)
        assert.ok(marks, `${figure} is blank at ${time}s`)
      }
    }
  }
})

test('the placement figure runs real first fit and best fit', () => {
  const sizes = [6, 7, 3, 4]
  const hosts = pick => figures.placeVms(sizes, 10, pick).map(vm => vm.host)
  assert.deepEqual(hosts(figures.firstFit), [0, 1, 0, 2])
  assert.deepEqual(hosts(figures.bestFit), [0, 1, 1, 0])
})

test('gamma peaks at the money', () => {
  const at = strike => figures.gammaAt(100, strike, 0.03)
  assert.ok(at(100) > at(97) && at(100) > at(103) && at(97) > at(94))
})

test('navbar exposes an accessible mobile menu', async () => {
  const navbar = await readSource('src/components/ui/Navbar.jsx')

  assert.match(navbar, /className="menu-toggle"/)
  assert.match(navbar, /aria-expanded=\{mobileMenuOpen\}/)
  assert.match(navbar, /id="mobile-menu"/)
  assert.match(navbar, /aria-label="Close photo preview"/)
})

test('the terminal command shown is the one that gets copied', async () => {
  const command = await readSource('src/components/ui/CopyCommand.jsx')

  assert.match(command, /<code>ssh puneet\.space<\/code>/)
  assert.match(command, /clipboard\.writeText\('ssh puneet\.space'\)/)
})

test('keyboard focus is visible and reduced motion is respected', async () => {
  const styles = await readSource('src/styles/index.css')

  assert.match(styles, /:focus-visible \{ outline: 2px solid/)
  assert.match(styles, /prefers-reduced-motion: reduce/)
  for (const file of ['Figure', 'GlyphPortrait']) {
    assert.match(await readSource(`src/components/ui/${file}.jsx`), /prefers-reduced-motion: reduce/)
  }
})

test('text and all three screen colors meet AA contrast', async () => {
  const styles = await readSource('src/styles/index.css')
  const luminance = hex => {
    const channels = hex.match(/../g).map(value => {
      const channel = parseInt(value, 16) / 255
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    })
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
  }
  const values = token => [...styles.matchAll(new RegExp(`--${token}: #([a-f0-9]{6})`, 'gi'))].map(match => match[1])
  const [background] = values('bg')
  assert.equal(values('accent').length, 3)
  for (const color of ['ink', 'text', 'dim', 'accent'].flatMap(values)) {
    assert.ok((luminance(color) + 0.05) / (luminance(background) + 0.05) >= 4.5, `#${color}`)
  }
})

test('the page renders its content without WebGL', async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    cacheDir: '/tmp/puneet-portfolio-render-check',
    appType: 'custom'
  })
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.jsx')
    const html = renderToStaticMarkup(createElement(App))
    assert.match(html, /<h1>Puneet Chandna<\/h1>/)
    assert.match(html, /I build AI products, backends, and the occasional thing that runs in a terminal/)
    assert.equal((html.match(/<article/g) || []).length, 8)
    assert.equal((html.match(/<canvas/g) || []).length, (html.match(/role="img"/g) || []).length, 'every canvas needs a text alternative')
    assert.match(html, /<dialog[^>]*aria-label="Photo of Puneet Chandna"/)
    assert.match(html, /autoComplete="email"/i)
    assert.match(html, /role="status"/)
    const about = html.match(/<section[^>]*id="about"[\s\S]*?<\/section>/)[0]
    assert.match(about, /Product Developer at Hyr\.works/)
    assert.doesNotMatch(about, /McDonald/, 'product details belong in Experience')
    assert.match(html, /records, transcribes, and translates interviews/)
    assert.match(html, /part of the transcript behind it/, 'collapsed text stays in the page')
    assert.match(html, /<button[^>]*aria-expanded="false" aria-controls="job-4"[^>]*>Read more<\/button>/)
    assert.match(html, /id="job-4"/)
  } finally {
    await server.close()
  }
})

test('page metadata is consistent and its images exist', async () => {
  const page = await readSource('index.html')
  const schema = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  assert.equal(schema.worksFor['@type'], 'Organization')
  assert.equal(schema.alumniOf.name, 'VIT Chennai')
  const descriptions = [...page.matchAll(/<meta\s+(?:name|property)="(?:description|og:description|twitter:description)"\s+content="([^"]+)"/g)]
  assert.equal(descriptions.length, 3)
  for (const [, description] of descriptions) {
    assert.equal(description, descriptions[0][1])
    assert.match(description, /Software engineer at Hyr\.works/)
    assert.ok(description.length <= 155, 'search results cut longer descriptions')
  }
  for (const file of ['og-image.webp', 'puneet.webp', 'puneet-relief.webp', 'puneet-192.png', 'professional-cloud-architect-certification.png']) {
    await stat(new URL(`../public/${file}`, import.meta.url))
  }
})
