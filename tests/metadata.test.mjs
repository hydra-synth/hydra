import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const pages = ['index.html', 'dist/index.html']
const sharedUrl = 'https://hydra.ojack.xyz/?sketch_id=60f1c2&code=b3NjKDIwKS5vdXQoKQ=='

function metaContent(html, key) {
  const tags = html.match(/<meta\b[^>]*>/gi) || []
  for (const tag of tags) {
    const name = tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i)
    if (name && name[1].toLowerCase() === key) {
      const content = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i)
      return content ? content[1] : ''
    }
  }
  return undefined
}

// Link previews (for example Mastodon cards) follow og:url when it is
// present, so a hard-coded og:url sends every shared sketch to that page
// and drops the sketch query string.
function previewTarget(html, pageUrl) {
  return metaContent(html, 'og:url') || pageUrl
}

for (const page of pages) {
  test(`${page} preview keeps the shared sketch URL`, () => {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8')
    assert.equal(previewTarget(html, sharedUrl), sharedUrl)
    assert.equal(metaContent(html, 'og:title'), 'HYDRA')
    assert.equal(metaContent(html, 'og:description'), 'live coding networked visuals in the browser')
    assert.equal(metaContent(html, 'og:image'), '/images/hydra-landing.png')
  })
}
