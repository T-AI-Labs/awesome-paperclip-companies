import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { compact, hueOf, initialsOf, installOf, orgOf, packageUrl, reportsBelow } from '../site/shared.js'

const SITE = 'https://t-ai-labs.github.io/awesome-paperclip-companies/'
const NAME = 'Awesome Paperclip Companies'
const REPO = 'https://github.com/T-AI-Labs/awesome-paperclip-companies'

const [companiesPath, out = 'public'] = process.argv.slice(2)
const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
const { companies: unsorted, checkedAt, paperclipVersion } = readJson(companiesPath)
const companies = unsorted.toSorted((a, b) => (b.source?.stars ?? -1) - (a.source?.stars ?? -1))
const categories = readJson('data/categories.json')

const esc = text =>
  String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const longDate = date => new Date(date).toLocaleDateString('en', { dateStyle: 'medium' })
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

const CHECK = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

// Most companies fit on a screen with every branch open; in a big one the first level is the way in.
const OPEN_UP_TO = 30

const orgChart = company => {
  const agentLabel = agent => `<b>${esc(agent.name)}</b>${agent.title && agent.title !== agent.name ? `<span>${esc(agent.title)}</span>` : ''}`

  const item = (agent, depth) => {
    if (agent.reports.length === 0) return `<li><div class="agent">${agentLabel(agent)}</div></li>`

    const open = depth === 0 || company.agents.length <= OPEN_UP_TO

    return `<li><details${open ? ' open' : ''}><summary class="agent">${agentLabel(agent)}<small>${reportsBelow(agent) - 1} below</small></summary><ul>${agent.reports.map(report => item(report, depth + 1)).join('')}</ul></details></li>`
  }

  return `<ul class="org">${orgOf(company.agents).map(root => item(root, 0)).join('')}</ul>`
}

const licenseLines = company => [
  company.licenseUrl ? `<a href="${esc(company.licenseUrl)}" rel="noopener">${esc(company.license)}</a>` : esc(company.license),
  company.source && company.source.repo !== company.repo && company.source.license ? `source project under ${esc(company.source.license)}` : null,
].filter(Boolean).join(', ')

const companyPage = company => {
  const title = `${company.name}: ${plural(company.agents.length, 'agent')}, ${plural(company.skills.length, 'skill')}`
  const description = company.description.slice(0, 300)
  const url = `${SITE}companies/${company.id}/`
  const category = categories.find(one => one.id === company.category).label
  const related = companies.filter(one => one.category === company.category && one.id !== company.id).slice(0, 3)
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: company.name,
    description: company.description,
    codeRepository: packageUrl(company),
    ...(company.license ? { license: company.license } : {}),
    ...(company.updatedAt ? { dateModified: company.updatedAt } : {}),
    url,
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} | ${NAME}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}og.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="color-scheme" content="light dark">
  <link rel="icon" href="../../favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../../style.css">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body>
  <header class="top">
    <a class="brand" href="../../">
      <img src="../../favicon.svg" width="26" height="26" alt="">
      <span>${NAME}</span>
    </a>
    <nav class="top-links" aria-label="Main">
      <a href="../../#how">How it's built</a>
      <a href="${REPO}">GitHub</a>
      <button class="theme" id="theme" type="button" aria-label="Switch color theme">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 2v14a7 7 0 0 0 0-14Z" fill="currentColor" fill-rule="evenodd"/></svg>
      </button>
    </nav>
  </header>
  <main class="company-page">
    <p class="crumb"><a href="../../">All companies</a> / <a href="../../?category=${company.category}">${esc(category)}</a></p>
    <div class="company-layout">
      <div class="panel">
        <div>
          <div class="title"><span class="initials" style="--hue:${hueOf(company.name)}" aria-hidden="true">${esc(initialsOf(company.name))}</span><h1>${esc(company.name)}</h1></div>
          <p class="lead">${esc(company.description)}</p>
          <div class="byline">
            ${company.authors.length > 0 ? `<span>by ${esc(company.authors.join(', '))}</span>` : ''}
            ${company.updatedAt ? `<span>Package updated ${longDate(company.updatedAt)}</span>` : ''}
            ${company.source?.pushedAt ? `<span>Source project updated ${longDate(company.source.pushedAt)}</span>` : ''}
          </div>
        </div>
        <dl class="tiles">
          <div><dt>Agents</dt><dd>${company.agents.length}</dd></div>
          <div><dt>Skills</dt><dd>${company.skills.length}</dd></div>
          <div><dt>Teams</dt><dd>${company.teams.length}</dd></div>
          <div><dt>Levels</dt><dd>${company.levels}</dd></div>
        </dl>
        ${company.goals.length === 0 ? '' : `<section>
          <h2>What it is for</h2>
          <ul class="goals">${company.goals.map(goal => `<li>${CHECK}<span>${esc(goal)}</span></li>`).join('')}</ul>
        </section>`}
        ${company.inputs.length === 0 ? '' : `<section>
          <h2>What you need to provide</h2>
          <ul class="tags">${company.inputs.map(input => `<li${input.required ? ' class="needed"' : ''}>${esc(input.key)}</li>`).join('')}</ul>
          ${company.inputs.some(input => input.required) && company.inputs.some(input => !input.required) ? '<p class="note">Highlighted ones are required, the others optional.</p>' : ''}
        </section>`}
        <section>
          <h2>Import test</h2>
          <p class="plain">${CHECK} Imports as a dry run on Paperclip ${esc(paperclipVersion)}, checked ${longDate(checkedAt)}${company.checkWarnings > 0 ? `, with ${plural(company.checkWarnings, 'warning')}` : ''}. <span class="quiet">${company.community ? 'Found on GitHub, not reviewed by hand. ' : ''}Not a security audit.</span></p>
        </section>
        <section>
          <div class="section-head"><h2>Import</h2><button class="copy" type="button" data-copy="${esc(installOf(company))}">Copy</button></div>
          <pre class="install">${esc(installOf(company))}</pre>
        </section>
        <div class="links">
          <a href="${packageUrl(company)}" rel="noopener">Package</a>
          ${company.source ? `<a href="https://github.com/${company.source.repo}" rel="noopener">${company.source.repo === company.repo ? 'Repository' : 'Source project'} (★ ${compact.format(company.source.stars)})</a>` : ''}
          ${licenseLines(company) ? `<span>License: ${licenseLines(company)}</span>` : ''}
        </div>
      </div>
      <div class="chart">
        <section>
          <h2>Org chart</h2>
          ${orgChart(company)}
        </section>
        ${company.teams.length === 0 ? '' : `<section>
          <h2>Teams</h2>
          <ul class="teams">${company.teams.map(team => `<li>${esc(team.name)}${team.members > 0 ? `<small>${plural(team.members, 'member')}</small>` : ''}</li>`).join('')}</ul>
        </section>`}
        ${company.skills.length === 0 ? '' : `<section>
          <h2>Skills</h2>
          <ul class="tags">${company.skills.map(skill => `<li>${esc(skill)}</li>`).join('')}</ul>
        </section>`}
      </div>
    </div>
    ${related.length === 0 ? '' : `<section class="related"><h2>More in ${esc(category)}</h2><ul>${related.map(one => `<li><a href="../${one.id}/"><strong>${esc(one.name)}</strong><span>${plural(one.agents.length, 'agent')}, ${plural(one.skills.length, 'skill')}</span></a></li>`).join('')}</ul></section>`}
  </main>
  <footer class="bottom"><p>An independent list, not affiliated with Paperclip. This page shows names and texts from the package, which belong to its authors and stay under the license above. <a href="../../privacy/">Privacy policy</a></p></footer>
  <script src="../../company.js" type="module"></script>
</body>
</html>
`
}

rmSync(out, { recursive: true, force: true })
mkdirSync(join(out, 'data'), { recursive: true })
cpSync('site', out, { recursive: true })
cpSync(companiesPath, join(out, 'data/companies.json'))
cpSync('data/categories.json', join(out, 'data/categories.json'))

for (const company of companies) {
  const dir = join(out, 'companies', company.id)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), companyPage(company))
}

const index = join(out, 'index.html')
writeFileSync(
  index,
  readFileSync(index, 'utf8').replace(
    '<!--all-companies-->',
    companies.map(company => `<li><a href="companies/${company.id}/">${esc(company.name)}</a></li>`).join(''),
  ),
)

writeFileSync(
  join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[SITE, `${SITE}privacy/`, ...companies.map(company => `${SITE}companies/${company.id}/`)].map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`,
)
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`)
console.log(`${companies.length} company pages`)
