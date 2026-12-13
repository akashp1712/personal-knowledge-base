import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { parse } from 'parse5'

// Use Content's resolved paths, including index pages and frontmatter overrides.
function publicPaths() {
  const db = new Database('.data/content/contents.sqlite', { readonly: true })
  try {
    const rows = db.prepare(`
      SELECT path, meta FROM _content_landing
      UNION ALL
      SELECT path, meta FROM _content_docs WHERE stem != '.navigation' AND stem NOT LIKE '%/.navigation'
    `).all()
    return rows.map(({ path, meta }) => {
      const { draft, private: hidden, sitemap } = JSON.parse(meta || '{}')
      if (draft || hidden || /^\/(?:api|_studio|__nuxt_studio)(?:\/|$)/.test(path)) {
        throw new Error(`Non-public record in public Content collection: ${path}`)
      }
      return { path, sitemap }
    })
  } finally {
    db.close()
  }
}

function inspect(html) {
  const ids = new Set()
  const links = new Set()
  function visit(node) {
    for (const { name, value } of node.attrs || []) {
      if (name === 'id') ids.add(value)
      if (node.tagName === 'a' && name === 'href') links.add(value)
      if (node.tagName === 'img' && name === 'src') links.add(value)
    }
    node.childNodes?.forEach(visit)
  }
  visit(parse(html))
  return { ids, links }
}

export function checkDocs(publicDir) {
  const pages = new Map()
  const errors = new Set()
  const file = path => join(publicDir, path)
  const present = path => {
    const stat = statSync(file(path), { throwIfNoEntry: false })
    return stat?.isFile() && stat.size > 0
  }

  const records = publicPaths()
  for (const { path } of records) {
    if (pages.has(path)) errors.add(`Duplicate Content route: ${path}`)
    const html = path === '/' ? 'index.html' : `${path}.html`
    if (!present(html)) errors.add(`Missing ${html}`)
    if (!present(join(path, '_payload.json'))) errors.add(`Missing payload for ${path}`)
    pages.set(path, inspect(present(html) ? readFileSync(file(html), 'utf8') : ''))
  }
  if (!pages.has('/') || pages.size < 2) errors.add('Expected landing and documentation pages')
  for (const collection of ['docs', 'landing']) {
    if (!present(`__nuxt_content/${collection}/sql_dump.txt`)) errors.add(`Missing ${collection} search data`)
  }
  for (const route of ['_studio', '__nuxt_studio']) {
    if (existsSync(file(route)) || existsSync(file(`${route}.html`))) errors.add(`Unexpected static ${route}`)
  }

  const origin = 'https://docs.invalid'
  for (const [path, { links }] of pages) {
    for (const href of links) {
      const url = new URL(href, origin + path)
      if (url.origin !== origin) continue
      const target = decodeURIComponent(url.pathname).replace(/\/$/, '') || '/'
      const page = pages.get(target)
      if (!page && !present(target)) errors.add(`${path} → ${href} (missing target)`)
      if (page && url.hash && !page.ids.has(decodeURIComponent(url.hash.slice(1)))) {
        errors.add(`${path} → ${href} (missing anchor)`)
      }
    }
  }
  if (errors.size) throw new Error([...errors].join('\n'))
  console.log(`Verified ${pages.size} public pages, payloads, search data and internal links.`)
  return records.filter(({ sitemap }) => sitemap !== false).map(({ path }) => path)
}

export function writeSitemap(publicDir, paths) {
  const urls = paths.sort().map(path => {
    const url = new URL(path, 'https://knowledge.akashpanchal.com')
    return `  <url><loc>${url.href.replaceAll('&', '&amp;')}</loc></url>`
  })
  writeFileSync(join(publicDir, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    ''
  ].join('\n'))
}
