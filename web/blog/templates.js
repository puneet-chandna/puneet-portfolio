export const SITE = 'https://puneetchandna.com'
const EMAIL = 'puneetchandna@zohomail.in'
const LIST = 'Long write-ups of things I built, what broke, and what I measured.'

export const escape = text => String(text).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char])
// Large type should not break inside a word like recall-first.
const titleHtml = title => escape(title).replace(/\w+(-\w+)+/g, '<span>$&</span>')
const longDate = date => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const byline = post => `<p class="byline"><time datetime="${post.date}">${longDate(post.date)}</time><span>${post.minutes} min read</span>${post.draft ? '<strong>Draft</strong>' : ''}</p>`

function page({ title, description, path, image, head = '', body }) {
  const url = SITE + path
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escape(title)} | Puneet Chandna</title>
    <meta name="description" content="${escape(description)}" />
    <meta name="author" content="Puneet Chandna" />
    <link rel="canonical" href="${url}" />
    <link rel="icon" href="/icon.svg" />
    <link rel="apple-touch-icon" href="/puneet.png" />
    <link rel="alternate" type="application/rss+xml" title="Puneet Chandna" href="/blogs/rss.xml" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:image" content="${SITE}${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:site_name" content="Puneet Chandna" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:creator" content="@puneet_chandna_" />
    <meta name="theme-color" content="#0b0a08" />
    ${head}
    <script>
      {
        const root = document.documentElement
        let saved, color
        try { saved = localStorage.getItem('blog-theme'); color = localStorage.getItem('phosphor') } catch {}
        if (['green', 'white'].includes(color)) root.dataset.phosphor = color
        root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
      }
    </script>
  </head>
  <body class="blog">
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <header class="topbar">
      <div class="wrap topbar-row">
        <a class="identity" href="/"><img src="/puneet-192.png" alt="" width="36" height="36" />Puneet Chandna</a>
        <nav class="blog-nav" aria-label="Main navigation">
          <a href="/blogs"${path === '/blogs' ? ' aria-current="page"' : ''}>Blogs</a>
          <fieldset class="theme" hidden>
            <legend class="visually-hidden">Theme</legend>
            <label><input type="radio" name="theme" value="light" /><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.5"/><path d="M10 1.5v2.5M10 16v2.5M1.5 10H4M16 10h2.5M4 4l1.8 1.8M14.2 14.2 16 16M16 4l-1.8 1.8M5.8 14.2 4 16"/></svg><span>Light</span></label>
            <label><input type="radio" name="theme" value="dark" /><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z"/></svg><span>Dark</span></label>
          </fieldset>
        </nav>
      </div>
    </header>
${body}
    <footer class="footer wrap">
      <p>© ${new Date().getFullYear()} Puneet Chandna</p>
      <a href="/blogs/rss.xml">RSS feed</a>
    </footer>
    <script type="module" src="/src/blog/blog.js"></script>
  </body>
</html>
`
}

export function figureBlock(name, figure, caption) {
  const id = `figure-${name}`
  return `<figure class="play">
<canvas data-figure="${name}" role="img" aria-label="${escape(figure.alt)}"></canvas>
<div class="play-head"><label for="${id}">${escape(figure.label)}</label><button type="button" hidden>Play</button></div>
<input id="${id}" type="range" min="${figure.min}" max="${figure.max}" step="${figure.step}" value="${figure.value}" />
<p class="ends" aria-hidden="true"><span>${escape(figure.ends[0])}</span><span>${escape(figure.ends[1])}</span></p>
<output for="${id}">${escape(figure.describe(figure.value))}</output>
${caption ? `<figcaption>${escape(caption)}</figcaption>\n` : ''}</figure>
`
}

const entry = (post, figures) => `<article class="entry">
${post.figure ? `<canvas class="figure" data-figure="${post.figure}" role="img" aria-label="${escape(figures[post.figure].alt)}"></canvas>` : ''}
<div>
<h2><a href="/blogs/${post.slug}">${titleHtml(post.title)}</a></h2>
<p>${escape(post.description)}</p>
${byline(post)}
</div>
</article>`

export const listPage = (posts, figures) => page({
  title: 'Blogs',
  description: LIST,
  path: '/blogs',
  image: '/og-image.webp',
  head: '<meta property="og:type" content="website" />',
  body: `<main id="main-content" class="wrap list" tabindex="-1">
<h1>Blogs</h1>
<p class="lead">${LIST}</p>
${posts.map(post => entry(post, figures)).join('\n')}
</main>`,
})

export function postPage(post, { html, sections }, others) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    image: `${post.url}/card.png`,
    url: post.url,
    author: { '@type': 'Person', name: 'Puneet Chandna', url: SITE },
  }
  return page({
    title: post.title,
    description: post.description,
    path: `/blogs/${post.slug}`,
    image: `/blogs/${post.slug}/card.png`,
    head: `<meta property="og:type" content="article" />
    <meta property="article:published_time" content="${post.date}" />
    <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`,
    body: `<main id="main-content" class="wrap post" tabindex="-1">
<header class="post-head">
<h1>${titleHtml(post.title)}</h1>
<p class="lead">${escape(post.description)}</p>
${byline(post)}
</header>
${sections.length > 2 ? `<nav class="contents" aria-label="Contents"><details><summary>Contents</summary><ol>
${sections.map(({ id, text }) => `<li><a href="#${id}">${text}</a></li>`).join('\n')}
</ol></details></nav>` : ''}
<article class="prose">
${html}</article>
<div class="post-end">
<p>Found a mistake, or want to talk about it? <a href="mailto:${EMAIL}">Email me</a>.${post.devto ? ` This post is also <a href="${post.devto}">on dev.to</a>, where you can leave a comment.` : ''}</p>
${others.length ? `<h2>Other posts</h2><ul>${others.map(other => `<li><a href="/blogs/${other.slug}">${escape(other.title)}</a>${byline(other)}</li>`).join('')}</ul>` : ''}
</div>
</main>`,
  })
}

export const feedPage = posts => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
<title>Puneet Chandna</title>
<link>${SITE}/blogs</link>
<atom:link href="${SITE}/blogs/rss.xml" rel="self" type="application/rss+xml"/>
<description>${LIST}</description>
<language>en</language>
${posts.map(post => `<item>
<title>${escape(post.title)}</title>
<link>${post.url}</link>
<guid>${post.url}</guid>
<pubDate>${new Date(post.date).toUTCString()}</pubDate>
<description>${escape(post.description)}</description>
<content:encoded>${escape(post.html)}</content:encoded>
</item>`).join('\n')}
</channel>
</rss>
`

export const sitemap = posts => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[{ url: `${SITE}/` }, { url: `${SITE}/blogs`, date: posts[0]?.date }, ...posts]
    .map(({ url, date }) => `<url><loc>${url}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`
