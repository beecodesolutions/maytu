import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const read = (path) => readFileSync('dist/' + path, 'utf8')
test('static site keeps preview and cutover separate', () => {
  try {
    execFileSync(process.execPath, ['generate.js', '--production', '--cutover'])
    assert.match(
      read('robots.txt'),
      /Sitemap: https:\/\/maytu\.app\/sitemap.xml/,
    )
    for (const file of ['index.html', 'en/index.html']) {
      assert.doesNotMatch(read(file), /noindex/)
      assert.match(read(file), /href="https:\/\/app\.maytu\.app\/"/)
    }
    assert.match(
      read('_redirects'),
      /^\/reservas https:\/\/app\.maytu\.app\/reservas 302$/m,
    )
    assert.doesNotMatch(read('_redirects'), /\/api|\*/)
    assert.match(read('index.html'), /src="\/legacy-routes\.js"/)
    const legacyScript = read('legacy-routes.js')
    const resolveLegacy = (hash, search) => {
      let target
      runInNewContext(legacyScript, {
        URL,
        URLSearchParams,
        location: {
          hash,
          search,
          replace: (url) => {
            target = url.href
          },
        },
      })
      return target
    }
    assert.equal(
      resolveLegacy('#/reservas?tipo=camping', '?fecha=2026-12-31'),
      'https://app.maytu.app/reservas?fecha=2026-12-31&tipo=camping',
    )
    assert.equal(resolveLegacy('#contact', ''), undefined)
    assert.equal(resolveLegacy('#//example.invalid/reservas', ''), undefined)
  } finally {
    execFileSync(process.execPath, ['generate.js'])
  }
  assert.equal(existsSync('dist/_redirects'), false)
  assert.equal(existsSync('dist/legacy-routes.js'), false)
})
for (const [lang, path, other] of [
  ['es', '/', '/en/'],
  ['en', '/en/', '/'],
]) {
  test(lang + ' preview, navigation and demo', () => {
    const html = read(path.slice(1) + 'index.html')
    assert.ok(html.includes('<html lang="' + lang + '">'))
    assert.equal(html.match(/<h1>/g)?.length, 1)
    assert.match(html, /noindex/)
    assert.doesNotMatch(html, /<form|\/api\//)
    assert.deepEqual(html.match(/<script[^>]*>/g), [
      '<script defer src="/cover.js">',
      '<script defer src="/viewer.js">',
    ])
    assert.equal(html.match(/data-place=/g)?.length, 3)
    assert.ok(html.includes('Tayrona, Colombia'))
    assert.ok(html.includes('La Ventana, M'))
    assert.ok(html.includes('Salkantay, Per'))
    assert.match(html, /David Shankbone.*CC BY-SA 3.0/)
    assert.doesNotMatch(html, /Aconcagua|Ajusco|Minca/)
    for (const [, set] of html.matchAll(/srcset="([^"]+)"/g)) {
      for (const candidate of set.split(','))
        assert.ok(
          existsSync('dist' + candidate.trim().split(' ')[0]),
          candidate,
        )
    }
    assert.ok(html.includes('<dialog id="viewer"'))
    assert.ok(
      html.includes(
        '<div class="address"><a href="mailto:info@beecode.click">info@beecode.click</a>',
      ),
    )
    for (const view of ['dashboard', 'reservations', 'stay-detail']) {
      for (const device of ['desktop', 'mobile']) {
        const path = '/assets/' + view + '-' + device + '.webp'
        assert.ok(html.includes('class="' + device + '" href="' + path + '"'))
        assert.ok(html.includes('src="' + path + '"'))
      }
    }
    assert.ok(
      html.includes('rel="canonical" href="https://maytu.app' + path + '"'),
    )
    assert.ok(
      read('sitemap.xml').includes('<loc>https://maytu.app' + path + '</loc>'),
    )
    for (const [code, url] of [
      ['en', '/en/'],
      ['es', '/'],
      ['x-default', '/'],
    ]) {
      assert.ok(
        html.includes(
          'hreflang="' + code + '" href="https://maytu.app' + url + '"',
        ),
      )
    }
    assert.ok(html.includes('class="language" href="' + other + '"'))
    assert.match(html, /class="login" href="https:\/\/www\.maytu\.app\/"/)
    assert.match(html, /class="button" href="#contact"/)
    assert.match(
      html,
      /class="button" href="mailto:info@beecode\.click\?subject=.+&amp;body=.+"/,
    )
    for (const [, link] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (link.startsWith('#'))
        assert.ok(html.includes('id="' + link.slice(1) + '"'), link)
      if (link.startsWith('/')) assert.ok(existsSync('dist' + link), link)
    }
    for (const [, file] of read('style.css').matchAll(/url\(([^)]+)\)/g))
      assert.ok(existsSync('dist' + file), file)
  })
}
