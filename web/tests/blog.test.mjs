import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { cardSvg } from '../blog/card.js'
import { curl, readFrontMatter, readPosts, renderMarkdown } from '../blog/plugin.js'
import { feedPage, listPage, postPage, sitemap } from '../blog/templates.js'
import * as figures from '../src/lib/postFigures.js'

const playable = Object.entries(figures).filter(([, figure]) => figure?.create)

test('every post renders with unique section links and no leftover markup', async () => {
  const posts = await readPosts({ drafts: true })
  assert.ok(posts.length)
  for (const post of posts) {
    const { html, sections } = await renderMarkdown(post.body)
    const page = postPage(post, { html, sections }, [])
    const ids = [...page.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
    assert.equal(new Set(ids).size, ids.length, `${post.slug} repeats an id`)
    for (const [, target] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(decodeURIComponent(target)), `${post.slug} links to missing #${target}`)
    assert.doesNotMatch(page, /\{\{|undefined|\[object/, post.slug)
    for (const [image] of html.matchAll(/<img[^>]*>|<svg[^>]*>/g)) assert.match(image, /(alt|aria-label)="[^"]{10,}"/, post.slug)
    assert.ok(post.description.length <= 220, `${post.slug}: shorten the description`)
  }
})

test('drafts stay out of everything that gets published', async () => {
  const published = await readPosts()
  const drafts = (await readPosts({ drafts: true })).filter(post => post.draft)
  assert.ok(published.length && published.every(post => !post.draft))
  const output = listPage(published, figures) + sitemap(published) + feedPage(published.map(post => ({ ...post, html: '' })))
  for (const draft of drafts) assert.ok(!output.includes(draft.slug), `${draft.slug} leaked`)
})

test('a post with a missing or wrong field says what to fix', () => {
  const post = (extra = '') => `---\ntitle: A: B\ndescription: C\n${extra}---\nBody`
  assert.equal(readFrontMatter(post('date: 2026-01-02\n'), 'a.md').meta.title, 'A: B')
  assert.throws(() => readFrontMatter(post(), 'a.md'), /a\.md is missing "date"/)
  assert.throws(() => readFrontMatter(post('date: 2 Jan\n'), 'a.md'), /2026-09-15/)
  assert.throws(() => readFrontMatter(post('date: 2026-01-02\nfigure: nope\n'), 'a.md'), /no figure called "nope"/)
  assert.throws(() => readFrontMatter('Body', 'a.md'), /title, description and date/)
})

test('quotes turn curly in text and stay straight in code', async () => {
  assert.equal(curl(`"It's" ('so')`), '“It’s” (‘so’)')
  const { html } = await renderMarkdown('Don\'t use `"x"` or "y".\n\n```js\nconst a = "b"\n```\n')
  assert.match(html, /Don’t use <code>&quot;x&quot;<\/code> or “y”\./)
  assert.match(html, /"b"/)
})

test('the feed carries the words but not the drawings or controls', async () => {
  const [post] = await readPosts()
  const { html } = await renderMarkdown(post.body, { url: post.url, feed: true })
  assert.doesNotMatch(html, /<svg|<canvas|<input|<div/)
  assert.match(html, /see it in the post/)
})

test('playable figures stay inside their grid and describe every value', () => {
  assert.ok(playable.length)
  for (const [name, figure] of playable) {
    for (const cols of [38, 40, 56, 78]) {
      const rows = typeof figure.rows === 'function' ? figure.rows(cols) : figure.rows
      const draw = figure.create(cols, rows)
      assert.ok([figure.play.from, figure.play.to].every(end => end >= figure.min && end <= figure.max) && figure.play.seconds > 0, `${name} needs both ends of its slider to play`)
      const values = Array.from({ length: 400 }, (_, i) => figure.min + (i / 399) * (figure.max - figure.min))
      for (const value of [...values, ...values.map((_, i) => figure.demo(i * 0.7))]) {
        assert.ok(value >= figure.min && value <= figure.max, `${name} plays outside its range`)
        draw((x, y, text, level, strength = 1) => {
          assert.ok([0, 1, 2, 3].includes(level) && strength >= 0 && strength <= 1.0001, `${name} drew "${text}" with level ${level} and strength ${strength}`)
          assert.ok(x >= 0 && x + text.length <= cols && y >= 0 && y <= rows - 1, `${name} drew "${text}" at ${x},${y} on ${cols} columns`)
        }, value)
        assert.doesNotMatch(figure.describe(value), /NaN|undefined/)
      }
    }
  }
})

test('a related search finds jobs, and an unrelated one finds none', () => {
  assert.ok(figures.counts.related >= 8)
  assert.equal(figures.counts.unrelated, 0)
})

test('lowering the cut-off finds every wanted job, and brings extra ones', () => {
  assert.deepEqual(figures.countJobs(0.45), { wanted: 8, found: 5, extra: 0 })
  assert.deepEqual(figures.countJobs(0.27), { wanted: 8, found: 8, extra: 5 })
})

test('jobs near the top of both lists beat jobs in only one', () => {
  assert.deepEqual(figures.fused.map(job => [job.title, job.score.toFixed(4)]), [
    ['Java Developer', '0.0325'], ['Backend Engineer', '0.0323'], ['Java Architect', '0.0313'], ['Java Trainer', '0.0161'], ['Kotlin Engineer', '0.0159'],
  ])
})

test('the theme follows the system unless the reader picks the other one', async () => {
  const page = listPage(await readPosts(), figures)
  assert.match(page, /saved \|\| \(matchMedia\('\(prefers-color-scheme: light\)'\)\.matches \? 'light' : 'dark'\)/)
  assert.equal((page.match(/type="radio" name="theme"/g) || []).length, 2)
})

test('share pictures fit their title', async () => {
  for (const post of await readPosts({ drafts: true })) {
    const svg = cardSvg(post, figures[post.figure])
    const lines = [...svg.matchAll(/font-size="54"[^>]*>([^<]+)</g)].map(match => match[1])
    assert.ok(lines.length <= 3 && lines.every(line => line.length <= 34), `${post.slug}: the title is too long for its picture`)
  }
})

test('light mode text meets AA contrast in all three colors', async () => {
  const styles = await readFile(new URL('../src/blog/blog.css', import.meta.url), 'utf8')
  const light = styles.slice(styles.indexOf(':root[data-theme="light"]'), styles.indexOf('html {'))
  const luminance = hex => hex.match(/../g).map(value => parseInt(value, 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
  const values = token => [...light.matchAll(new RegExp(`--${token}: #([a-f0-9]{6})`, 'gi'))].map(match => match[1])
  assert.equal(values('accent').length, 3)
  for (const background of ['bg', 'stripe'].flatMap(values)) {
    for (const color of ['ink', 'text', 'dim', 'accent'].flatMap(values)) {
      assert.ok((luminance(background) + 0.05) / (luminance(color) + 0.05) >= 4.5, `#${color} on #${background}`)
    }
  }
})
