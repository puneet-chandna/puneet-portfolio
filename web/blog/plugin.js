// Turns every Markdown file in blog/posts into a page at /blogs/<file name>, plus the list, the feed and the sitemap.
// Posts marked `draft: true` show up in `npm run dev` only.
import { readFile, readdir } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Marked } from 'marked'
import footnotes from 'marked-footnote'
import { codeToHtml, createCssVariablesTheme } from 'shiki'
import * as figures from '../src/lib/postFigures.js'
import { drawCard } from './card.js'
import { SITE, feedPage, figureBlock, listPage, postPage, escape, sitemap } from './templates.js'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const folder = join(here, 'posts')
const theme = createCssVariablesTheme({ name: 'site', variablePrefix: '--code-', fontStyle: true })

export function readFrontMatter(source, file) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n/)
  if (!match) throw new Error(`${file} needs a title, description and date between two --- lines at the top`)
  const meta = Object.fromEntries(match[1].split('\n').filter(Boolean).map(line => {
    const colon = line.indexOf(':')
    return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()]
  }))
  for (const field of ['title', 'description', 'date']) if (!meta[field]) throw new Error(`${file} is missing "${field}"`)
  if (!/^\d{4}-\d\d-\d\d$/.test(meta.date)) throw new Error(`${file}: write the date as 2026-09-15`)
  if (meta.figure && !figures[meta.figure]) throw new Error(`${file}: there is no figure called "${meta.figure}"`)
  return { meta: { ...meta, draft: meta.draft === 'true' }, body: source.slice(match[0].length) }
}

const slugify = text => text.toLowerCase().replace(/<[^>]+>|&[^;]+;/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')

// Straight quotes typed in the Markdown come out curly. Code keeps them straight.
export const curl = text => text
  .replace(/(^|[\s([])(?:"|&quot;)(?=\S)/g, '$1“').replace(/"|&quot;/g, '”')
  .replace(/(^|[\s([“])(?:'|&#39;)(?=\S)/g, '$1‘').replace(/'|&#39;/g, '’')

// Feed readers get the words, code and tables. Drawings and figures become a link to the post.
export async function renderMarkdown(body, { url = '', feed = false } = {}) {
  const sections = []
  const used = new Set()
  const elsewhere = text => `<p><a href="${url}">${escape(text)} (see it in the post)</a></p>\n`
  const marked = new Marked(footnotes({ description: 'Notes', footnoteDivider: false }))
  marked.use({
    async: true,
    extensions: [{
      name: 'figure',
      level: 'block',
      start: source => source.match(/^\{\{figure /m)?.index,
      tokenizer(source) {
        const match = source.match(/^\{\{figure (\w+)(?: \| ([^}]+))?\}\}(?:\n|$)/)
        if (match) return { type: 'figure', raw: match[0], name: match[1], caption: match[2] ?? '' }
      },
      renderer({ name, caption }) {
        if (!figures[name]) throw new Error(`There is no figure called "${name}"`)
        return feed ? elsewhere(figures[name].alt) : figureBlock(name, figures[name], caption)
      },
    }],
    async walkTokens(token) {
      if (token.type === 'text' && !token.tokens) token.text = curl(token.text)
      if (token.type === 'code' && !feed) {
        token.html = await codeToHtml(token.text, { lang: token.lang || 'text', theme })
      }
      if (token.type === 'image' && token.href.endsWith('.svg') && !feed) {
        const drawing = await readFile(join(folder, token.href), 'utf8')
        token.html = drawing.replace('{{alt}}', escape(token.text))
      }
    },
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens)
        let id = slugify(text)
        while (used.has(id)) id += '-2'
        used.add(id)
        if (depth === 2) sections.push({ id, text })
        return feed ? `<h${depth}>${text}</h${depth}>\n` : `<h${depth} id="${id}"><a href="#${id}">${text}</a></h${depth}>\n`
      },
      code({ html, lang }) {
        if (!html) return false
        const name = { js: 'JavaScript', ts: 'TypeScript', sql: 'SQL', py: 'Python', python: 'Python', rust: 'Rust', bash: 'Shell', text: '' }[lang] ?? lang ?? ''
        return `<div class="code"><div class="code-bar"><span>${escape(name)}</span></div>${html}</div>\n`
      },
      table(token) {
        const table = Object.getPrototypeOf(this).table.call(this, token)
        return feed ? table : `<div class="table" tabindex="0" role="region" aria-label="Table">${table}</div>\n`
      },
      image({ html, href, text, title }) {
        if (feed) return href.endsWith('.svg') ? elsewhere(text) : `<img src="${new URL(href, SITE)}" alt="${escape(text)}">`
        const caption = title ? `<figcaption>${escape(title)}</figcaption>` : ''
        const picture = html ? `<div class="drawing">${html}</div>` : `<img src="${href}" alt="${escape(text)}" loading="lazy">`
        return `<figure class="diagram">${picture}${caption}</figure>`
      },
      paragraph({ tokens }) {
        const html = this.parser.parseInline(tokens)
        return tokens.length === 1 && tokens[0].type === 'image' ? `${html}\n` : `<p>${html}</p>\n`
      },
    },
  })
  const html = await marked.parse(body)
  return { html, sections }
}

export async function readPosts({ drafts = false } = {}) {
  const files = (await readdir(folder)).filter(file => file.endsWith('.md'))
  const posts = await Promise.all(files.map(async file => {
    const { meta, body } = readFrontMatter(await readFile(join(folder, file), 'utf8'), file)
    const slug = file.slice(0, -3)
    const words = body.replace(/```[\s\S]*?```/g, '').split(/\s+/).length
    return { ...meta, slug, body, url: `${SITE}/blogs/${slug}`, minutes: Math.max(1, Math.round(words / 240)) }
  }))
  return posts.filter(post => drafts || !post.draft).sort((a, b) => b.date.localeCompare(a.date))
}

async function renderPages(posts) {
  const pages = new Map([['/blogs', listPage(posts, figures)]])
  await Promise.all(posts.map(async post => {
    pages.set(`/blogs/${post.slug}`, postPage(post, await renderMarkdown(post.body), posts.filter(other => other !== post)))
  }))
  return pages
}

async function renderFeed(posts) {
  return feedPage(await Promise.all(posts.map(async post => ({ ...post, ...await renderMarkdown(post.body, { url: post.url, feed: true }) }))))
}

export default function blog() {
  let pages = new Map(), posts = []
  const fileOf = path => join(root, path.slice(1), 'index.html')
  return {
    name: 'blog',
    async config(_, { command }) {
      if (command !== 'build') return
      posts = await readPosts()
      pages = new Map([...await renderPages(posts)].map(([path, html]) => [fileOf(path), html]))
      return { build: { rollupOptions: { input: [join(root, 'index.html'), ...pages.keys()] } } }
    },
    resolveId: id => (pages.has(id) ? id : null),
    load: id => pages.get(id),
    async generateBundle() {
      for (const post of posts) {
        this.emitFile({ type: 'asset', fileName: `blogs/${post.slug}/card.png`, source: drawCard(post, figures[post.figure]) })
      }
      this.emitFile({ type: 'asset', fileName: 'blogs/rss.xml', source: await renderFeed(posts) })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(posts) })
    },
    configureServer(server) {
      server.watcher.add(folder)
      server.watcher.on('all', (_, file) => { if (file.startsWith(folder)) server.ws.send({ type: 'full-reload' }) })
      server.middlewares.use(async (request, response, next) => {
        const path = new URL(request.url, 'http://localhost').pathname.replace(/\/$/, '')
        if (!path.startsWith('/blogs')) return next()
        try {
          const all = await readPosts({ drafts: true })
          const card = all.find(post => path === `/blogs/${post.slug}/card.png`)
          const html = (await renderPages(all)).get(path)
          const send = (type, body) => { response.setHeader('Content-Type', type); response.end(body) }
          if (card) send('image/png', drawCard(card, figures[card.figure]))
          else if (path === '/blogs/rss.xml') send('application/rss+xml', await renderFeed(all))
          else if (html) send('text/html', await server.transformIndexHtml(request.url, html))
          else next()
        } catch (error) { next(error) }
      })
    },
    // Vercel serves /blogs/<post> from its folder. `vite preview` needs to be told.
    configurePreviewServer(server) {
      server.middlewares.use((request, _, next) => {
        if (/^\/blogs(\/[\w-]+)?$/.test(request.url)) request.url += '/'
        next()
      })
    },
  }
}
