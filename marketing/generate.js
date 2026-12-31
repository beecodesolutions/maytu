import { copyFileSync, cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { es, en } from './copy.js'

const domain = 'https://maytu.app'
const email = 'info@beecode.click'
const screens = ['dashboard', 'reservations', 'stay-detail']
const production = process.argv.includes('--production')
const app = 'https://app.maytu.app'
const cutover = process.argv.includes('--cutover')
const login = cutover ? app + '/' : 'https://www.maytu.app/'
const legacyPaths = [
  '/hoy',
  '/estadias',
  '/reservas',
  '/mas',
  '/configuracion',
  '/configuracion/alojamientos',
  '/configuracion/general',
  '/configuracion/extras',
]
const arrow = '<span aria-hidden="true">→</span>'

function capture(screen, device, alt, c) {
  const path = `/assets/${screen}-${device}.webp`
  const [width, height] = device === 'mobile' ? [390, 844] : [1440, 1000]
  return `<a class="${device}" href="${path}">
    <img loading="lazy" width="${width}" height="${height}" alt="${alt}" src="${path}">
    <span><span class="expand">${c.enlarge} · </span>${c.devices[device]} <span aria-hidden="true">↗</span></span>
  </a>`
}

function landscapes(cover) {
  return [
    ['tayrona', 960, 960],
    ['ventana', 1280, 1267],
    ['salkantay', 960, 687],
  ]
    .map(([name, width, height], i) => {
      const path = `/assets/${name}`
      const image = `<img class="camp" src="${path}-${width}.webp" srcset="${path}-640.webp 640w, ${path}-${width}.webp ${width}w" sizes="(max-width: 820px) 90vw, 45vw" width="${width}" height="${height}" alt="${cover.descriptions[i]}" data-place="${cover.locations[i]}" ${i === 0 ? 'fetchpriority="high"' : ''}>`
      return i === 0 ? image : `<template>${image}</template>`
    })
    .join('')
}

function page(lang, c) {
  const spanish = lang === 'es'
  const canonical = domain + (spanish ? '/' : '/en/')
  const mail =
    'mailto:' +
    email +
    '?subject=' +
    encodeURIComponent(c.subject) +
    '&amp;body=' +
    encodeURIComponent(c.body)
  return `<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c.title}</title>
<meta name="description" content="${c.description}">
${production ? '' : '<meta name="robots" content="noindex,nofollow">'}
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="es" href="${domain}/">
<link rel="alternate" hreflang="en" href="${domain}/en/">
<link rel="alternate" hreflang="x-default" href="${domain}/">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${c.title}">
<meta property="og:description" content="${c.description}">
<meta property="og:image" content="${domain}/assets/tayrona-960.webp">
<meta property="og:image:alt" content="${c.cover.descriptions[0]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg">
<link rel="preload" href="/assets/serif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
</head><body>
<a class="skip" href="#main">${c.skip}</a>
<header class="wrap">
<img class="logo" src="/assets/horizontal-light-outlined.svg" alt="Maytu" width="298" height="96">
<nav>${['functions', 'story', 'contact'].map((id, i) => `<a href="#${id}">${c.nav[i]}</a>`).join('')}</nav>
<a class="language" href="${spanish ? '/en/' : '/'}" lang="${spanish ? 'en' : 'es'}" aria-label="${spanish ? 'EN — English' : 'ES — Español'}"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/></svg>${spanish ? 'EN' : 'ES'}</a>
<a class="login" href="${login}">${c.login} <span aria-hidden="true">↗</span></a>
</header>
<main id="main">
<section class="hero wrap">
<div>
<p class="label">${c.descriptor}</p>
<h1>${c.headline[0]}<br>${c.headline[1]}<br><span>${c.headline[2]}<svg aria-hidden="true" viewBox="0 0 360 14" preserveAspectRatio="none"><path fill="currentColor" d="M0 12Q145 -8 355 7Q366 11 349 11Q165 4 0 14Z"/></svg></span></h1>
<p class="intro">${c.intro}</p>
<div class="actions"><a class="button" href="#contact">${c.demo} ${arrow}</a><a class="more" href="#functions">${c.explore} <span aria-hidden="true">↓</span></a></div>
</div>
<figure class="cover">
<div class="landscape">${landscapes(c.cover)}</div>
<button class="photo-toggle" type="button" hidden data-play="${c.cover.play}" data-pause="${c.cover.pause}"><span>${c.cover.pause}</span></button>
<img class="hero-phone" src="/assets/dashboard-mobile.webp" width="390" height="844" alt="${c.scenes[0][3]}">
<figcaption><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/></svg> <span>${c.cover.locations[0]}</span></figcaption>
</figure>
</section>
<section id="functions"><div class="wrap">
<h2>${c.heading}</h2>
<fieldset><legend class="hidden">${c.choose}</legend>
${c.scenes.map(([name], i) => `<input class="hidden" type="radio" name="scene" id="s${i}" ${i === 0 ? 'checked' : ''}><label for="s${i}">${name}</label>`).join('')}
${c.scenes
  .map(
    ([, title, body, alt], i) => `<div class="scene">
<div><h3>${title}</h3><p>${body}</p><small>${c.example}</small></div>
<div class="captures">
${capture(screens[i], 'desktop', alt, c)}
${capture(screens[i], 'mobile', alt, c)}
</div>
</div>`,
  )
  .join('')}
</fieldset>
</div></section>
<section id="story" class="wrap">
<div class="photos"><img loading="lazy" width="960" height="720" src="/assets/cabin.webp" alt="${c.cabin}"><img loading="lazy" width="640" height="960" src="/assets/coffee.webp" alt="${c.coffee}"></div>
<div><p class="label">${c.region}</p><h2>${c.pricingTitle}</h2>
<p>${c.pricingIntro}</p>
<p>${c.pricingExample}</p>
<p>${c.pricingBenefit}</p></div>
</section>
<section id="origin"><div class="wrap">
<div><p class="label">${c.journey.label}</p>
<h2>${c.journey.title}</h2>
<p>${c.journey.start}</p><p>${c.journey.end}</p>
<strong>${c.journey.author}</strong></div>
<figure><img loading="lazy" src="/assets/journey.webp" width="1280" height="720" alt="${c.journey.alt}">
<figcaption>${c.journey.caption}</figcaption></figure>
</div></section>
<section id="contact"><div class="wrap"><h2>${c.contact}</h2><p>${c.explain}</p>
<a class="button" href="${mail}">${c.email} ${arrow}</a>
<div class="address"><a href="mailto:${email}">${email}</a></div>
</div></section>
</main>
<footer><div class="wrap"><img class="logo" src="/assets/horizontal-dark-outlined.svg" alt="Maytu" width="298" height="96">
<p>${c.product} <a href="https://beecode.click/">BeeCode LLC</a></p><a href="mailto:${email}">${email}</a></div>
<small class="credit"><a href="https://commons.wikimedia.org/wiki/File:117_Tayrona_Park_Colombia_Campsite.JPG">117 Tayrona Park Colombia Campsite</a> · David Shankbone · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · ${spanish ? 'Foto recortada' : 'Cropped photo'}</small>
</footer>
<dialog id="viewer" aria-label="${c.viewer}">
<div class="toolbar">
<button type="button" data-zoom aria-pressed="false">${c.zoom} 2×</button>
<button type="button" data-close autofocus>${c.close} <span aria-hidden="true">×</span></button>
</div>
<div class="frame" tabindex="0" role="group" aria-label="${c.viewer}"><img alt=""></div>
</dialog>
${cutover && spanish ? '<script defer src="/legacy-routes.js"></script>' : ''}
<script defer src="/cover.js"></script>
<script defer src="/viewer.js"></script>
</body></html>`
}

mkdirSync('dist/en', { recursive: true })
cpSync('assets', 'dist/assets', { recursive: true })
for (const family of ['serif', 'sans'])
  copyFileSync(
    `../ui/public/fonts/source-${family}-LICENSE.md`,
    `dist/assets/${family}-LICENSE.md`,
  )
for (const path of [
  'avatar/favicon.svg',
  'logo/horizontal-light-outlined.svg',
  'logo/horizontal-dark-outlined.svg',
])
  copyFileSync('../brand/assets/' + path, 'dist/assets/' + path.split('/')[1])
copyFileSync('style.css', 'dist/style.css')
copyFileSync('cover.js', 'dist/cover.js')
copyFileSync('viewer.js', 'dist/viewer.js')
writeFileSync(
  'dist/404.html',
  '<!doctype html><html lang="es"><meta charset="utf-8"><title>Página no encontrada | Maytu</title><h1>Página no encontrada</h1><p><a href="/">Volver al inicio</a></p></html>\n',
)
if (cutover) {
  writeFileSync(
    'dist/_redirects',
    legacyPaths.map((path) => `${path} ${app}${path} 302`).join('\n') + '\n',
  )
  writeFileSync(
    'dist/legacy-routes.js',
    `const paths = ${JSON.stringify(legacyPaths)}
const [path, query] = location.hash.slice(1).split(/\\?(.*)/s)
const normalized = path.replace(/\\/$/, '')
if (paths.includes(normalized)) {
  const params = new URLSearchParams(location.search)
  for (const [key, value] of new URLSearchParams(query)) {
    if (!params.has(key)) params.set(key, value)
  }
  const url = new URL(normalized, ${JSON.stringify(app)})
  url.search = params.toString()
  location.replace(url)
}
`,
  )
} else {
  for (const path of ['dist/_redirects', 'dist/legacy-routes.js']) {
    rmSync(path, { force: true })
  }
}
writeFileSync('dist/index.html', page('es', es))
writeFileSync('dist/en/index.html', page('en', en))
writeFileSync(
  'dist/robots.txt',
  'User-agent: *\nAllow: /\n' +
    (production ? 'Sitemap: ' + domain + '/sitemap.xml\n' : ''),
)
writeFileSync(
  'dist/sitemap.xml',
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${domain}/</loc></url><url><loc>${domain}/en/</loc></url></urlset>`,
)
