import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { CATEGORY_COLORS, compact, hueOf, initialsOf, installOf, orgOf, packageUrl, reportsBelow, spanOf, STRUCTURES, structureOf } from '../site/shared.js'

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

const GITHUB_ICON = '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.23 1.88.87 2.34.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>'
const THEME_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 2v14a7 7 0 0 0 0-14Z" fill="currentColor" fill-rule="evenodd"/></svg>'

const plainLabel = id => categories.find(one => one.id === id)?.label.replace(/^\P{L}+/u, '') ?? id
const VIEW_TABS = [['Companies', ''], ['Agents', '?view=agents'], ['Skills', '?view=skills']]

// The same top bar as the list, so a company page reads as part of it; its tabs lead back to the list.
const topBar = (root, current) => `<header class="top">
    <div class="top-inner">
      <a class="brand" href="${root}" aria-label="${NAME}, home"><img src="${root}favicon.svg" width="28" height="28" alt=""><span>${NAME}</span></a>
      <p class="eyebrow"></p>
      <nav class="top-links" aria-label="Main">
        <a href="${REPO}" aria-label="GitHub">${GITHUB_ICON}</a>
        <button class="icon-button" id="theme" type="button" aria-label="Switch between light and dark">${THEME_ICON}</button>
      </nav>
    </div>
    <div class="dept">
      <nav class="groups" aria-label="What to list">
        ${VIEW_TABS.map(([label, query]) => `<a class="group-tab" href="${root}${query}"${label === current ? ' aria-current="page"' : ''}>${label}</a>`).join('\n        ')}
      </nav>
    </div>
  </header>`

const avatarHtml = company => `<span class="avatar" style="--k: hsl(${hueOf(company.name)} 55% 42%)" aria-hidden="true">${esc(initialsOf(company.name))}</span>`

// Most companies fit on a screen with every branch open; in a big one the first level is the way in.
const OPEN_UP_TO = 30

const orgChart = company => {
  const agentLabel = agent => `<b><a href="../../?view=agents&amp;agent=${agent.key}">${esc(agent.name)}</a></b>${agent.title && agent.title !== agent.name ? `<span>${esc(agent.title)}</span>` : ''}`

  const item = (agent, depth) => {
    if (agent.reports.length === 0) return `<li><div class="org-node">${agentLabel(agent)}</div></li>`

    const open = depth === 0 || company.agents.length <= OPEN_UP_TO

    return `<li><details${open ? ' open' : ''}><summary class="org-node">${agentLabel(agent)}<small>${reportsBelow(agent) - 1} below</small></summary><ul>${agent.reports.map(report => item(report, depth + 1)).join('')}</ul></details></li>`
  }

  return `<ul class="org">${orgOf(company.agents).map(root => item(root, 0)).join('')}</ul>`
}

const codeHtml = (label, command) => `<div><p class="step-label">${label}</p><div class="code"><code>${esc(command)}</code><button class="copy" type="button" data-copy="${esc(command)}">Copy</button></div></div>`
const statHtml = (label, value, sub) => `<div class="stat"><dt>${label}</dt><dd>${value ?? '—'}${sub ? `<small> ${sub}</small>` : ''}</dd></div>`

const companyPage = company => {
  const title = `${company.name}: ${plural(company.agents.length, 'agent')}, ${plural(company.skills.length, 'skill')}`
  const description = company.description.slice(0, 300)
  const url = `${SITE}companies/${company.id}/`
  const related = companies.filter(one => one.category === company.category && one.id !== company.id).slice(0, 6)
  const source = company.source
  const required = company.inputs.filter(input => input.required)
  const optional = company.inputs.filter(input => !input.required)
  const links = [
    ['Package', packageUrl(company)],
    source ? [source.repo === company.repo ? 'Repository' : 'Source project', `https://github.com/${source.repo}`] : null,
    company.licenseUrl ? [`License ${company.license}`, company.licenseUrl] : null,
  ].filter(Boolean)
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
  <script>try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t } catch {}</script>
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body>
  ${topBar('../../', 'Companies')}
  <main class="page">
    <p class="crumb"><a href="../../">All companies</a> <span aria-hidden="true">/</span> <a href="../../?category=${company.category}">${esc(plainLabel(company.category))}</a></p>
    <header class="page-head">
      ${avatarHtml(company)}
      <div>
        <div class="page-tags"><span class="kind-pill" style="--k: ${CATEGORY_COLORS[company.category] ?? 'var(--muted)'}">${esc(plainLabel(company.category))}</span>${company.community ? '<span class="flag soft" title="Found on GitHub and import-tested, not reviewed by hand">Community</span>' : ''}</div>
        <h1>${esc(company.name)}</h1>
        <p class="page-sub">${esc(company.repo)}${company.path === '.' ? '' : `/${esc(company.path)}`}${company.authors.length > 0 ? ` · by ${esc(company.authors.join(', '))}` : ''}</p>
      </div>
    </header>
    <p class="page-desc">${esc(company.description)}</p>
    <div class="page-grid">
      <div class="card">
        <section class="d-section">
          <h3>Import</h3>
          <div class="steps">
            ${codeHtml('Start Paperclip, then import the company into it', installOf(company))}
            ${codeHtml('Or preview it first', `${installOf(company)} --dry-run`)}
          </div>
          <p class="note">Imports as a dry run on Paperclip ${esc(paperclipVersion)}, checked ${longDate(checkedAt)}${company.checkWarnings > 0 ? `, with ${plural(company.checkWarnings, 'warning')}` : ''}. ${company.community ? 'Found on GitHub, not reviewed by hand. ' : ''}Not a security audit.</p>
        </section>
        <section class="d-section">
          <h3>Numbers</h3>
          <dl class="stats">
            ${statHtml('Agents', company.agents.length)}
            ${statHtml('Skills', company.skills.length)}
            ${statHtml('Teams', company.teams.length)}
            ${statHtml('Levels', company.levels, 'in the org chart')}
            ${statHtml('Per lead', `up to ${spanOf(company.agents)}`, 'directly')}
            ${statHtml('Stars', source ? compact.format(source.stars) : null, source && source.repo !== company.repo ? 'of the source' : null)}
            ${statHtml('Growth', source?.growth ? `${source.growth.gained >= 0 ? '+' : ''}${compact.format(source.growth.gained)}` : null, source?.growth ? `in ${source.growth.days} days` : null)}
            ${statHtml('License', company.license ? esc(company.license) : null)}
            ${statHtml('Package updated', company.updatedAt ? longDate(company.updatedAt) : null)}
            ${statHtml('Source updated', source?.pushedAt ? longDate(source.pushedAt) : null)}
          </dl>
        </section>
        ${company.goals.length === 0 ? '' : `<section class="d-section"><h3>What it is for</h3><ul class="goals-mini">${company.goals.map(goal => `<li>${esc(goal)}</li>`).join('')}</ul></section>`}
        ${company.inputs.length === 0 ? '' : `<section class="d-section"><h3>What you provide</h3><div class="d-tags">${required.map(input => `<span class="flag" title="Required">${esc(input.key)}</span>`).join('')}${optional.map(input => `<span class="host" title="Optional">${esc(input.key)}</span>`).join('')}</div>${required.length > 0 && optional.length > 0 ? '<p class="facet-hint">Highlighted ones are required, the others optional.</p>' : ''}</section>`}
        <section class="d-section"><h3>Links</h3><div class="links">${links.map(([label, href]) => `<a href="${esc(href)}" rel="noopener">${esc(label)} <span aria-hidden="true">↗</span></a>`).join('')}</div></section>
      </div>
      <div class="card">
        <section class="d-section"><h3>Org chart</h3><p class="note">${structureOf(company.levels).label}: ${structureOf(company.levels).summary.toLowerCase()} <a href="../../structures/#${structureOf(company.levels).id}">What this shape means</a></p>${orgChart(company)}</section>
        ${company.teams.length === 0 ? '' : `<section class="d-section"><h3>Teams</h3><ul class="teams">${company.teams.map(team => `<li>${esc(team.name)}${team.members > 0 ? `<small>${plural(team.members, 'member')}</small>` : ''}</li>`).join('')}</ul></section>`}
        ${company.skills.length === 0 ? '' : `<section class="d-section"><h3>Skills</h3><ul class="tags">${company.skills.map(skill => `<li><a href="../../?view=skills&amp;skill=${skill.key}" title="${esc(skill.description)}">${esc(skill.slug)}</a></li>`).join('')}</ul></section>`}
      </div>
    </div>
    ${related.length === 0 ? '' : `<section class="page-related"><h2>More in ${esc(plainLabel(company.category))}</h2><div class="related">${related.map(one => `<a href="../${one.id}/">${avatarHtml(one)}<span><b>${esc(one.name)}</b><span>${plural(one.agents.length, 'agent')}, ${plural(one.skills.length, 'skill')}</span></span><em>${one.source ? `★ ${compact.format(one.source.stars)}` : ''}</em></a>`).join('')}</div></section>`}
  </main>
  <footer class="bottom">
    <nav class="bottom-links" aria-label="More"><a href="../../">All companies</a><a href="../../#how">How it works</a><a href="../../structures/">Org structures</a><a href="${REPO}">GitHub</a><a href="../../privacy/">Privacy policy</a></nav>
    <p>An independent list, not affiliated with Paperclip. This page shows names and texts from the package, which belong to its authors and stay under the license above.</p>
  </footer>
  <script src="../../company.js" type="module"></script>
</body>
</html>
`
}

const median = values => {
  const sorted = values.toSorted((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)

  return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2)
}

const SHAPE_PICTURES = {
  flat: [[50, 12, []], [14, 52, [0]], [32, 52, [0]], [50, 52, [0]], [68, 52, [0]], [86, 52, [0]]],
  layered: [[50, 10, []], [26, 34, [0]], [74, 34, [0]], [14, 58, [1]], [38, 58, [1]], [62, 58, [2]], [86, 58, [2]]],
  deep: [[50, 8, []], [50, 24, [0]], [30, 40, [1]], [70, 40, [1]], [20, 58, [2]], [40, 58, [2]], [70, 58, [3]]],
}

const shapePicture = id => {
  const nodes = SHAPE_PICTURES[id]
  const lines = nodes.flatMap(([x, y, bosses]) => bosses.map(boss => `<line x1="${nodes[boss][0]}" y1="${nodes[boss][1]}" x2="${x}" y2="${y}"/>`))
  const dots = nodes.map(([x, y], index) => `<circle cx="${x}" cy="${y}" r="${index === 0 ? 6 : 4.5}"/>`)

  return `<svg class="shape-picture" viewBox="0 0 100 66" width="100" height="66" aria-hidden="true"><g class="shape-lines">${lines.join('')}</g><g class="shape-dots">${dots.join('')}</g></svg>`
}

// Only what the abstracts of the latest versions say; none of these studies tested Paperclip companies.
const STUDIES = [
  {
    title: 'Towards a Science of Scaling Agent Systems',
    who: 'Kim et al., arXiv 2512.08296, 2025, revised 2026',
    url: 'https://arxiv.org/abs/2512.08296',
    found: 'Compared one agent with four ways of running several (independent, centralized, decentralized, hybrid) in 260 configurations across six benchmarks. Which works best depends on the task: several agents did 80.8% better than one on financial reasoning that splits into parts, and 70% worse on sequential planning. Setups without a central check passed errors on more than those with a coordinator.',
    means: 'A lead that checks the work holds errors back. Work that has to happen step by step gains little from more agents and can lose.',
  },
  {
    title: 'Scaling Large Language Model-based Multi-Agent Collaboration',
    who: 'Qian et al., ICLR 2025',
    url: 'https://arxiv.org/abs/2406.07155',
    found: 'Arranged agents in networks of up to more than a thousand. Irregular networks did better than regular ones, and quality grew along a logistic curve as agents were added, so the gains level off.',
    means: 'Adding agents helps up to a point, then hardly at all.',
  },
  {
    title: 'Why Do Multi-Agent LLM Systems Fail?',
    who: 'Cemri et al., arXiv 2503.13657, 2025',
    url: 'https://arxiv.org/abs/2503.13657',
    found: 'Looked at more than 1,600 annotated runs of 7 popular multi-agent frameworks. Their gains on popular benchmarks are often minimal. The 14 ways they failed fall into three groups: how the system is designed, agents working against each other, and checking the result.',
    means: 'Clear roles and a step that checks the result count for more than the number of agents.',
  },
]

const structuresPage = () => {
  const measured = companies.map(company => ({ company, span: spanOf(company.agents), structure: structureOf(company.levels) }))
  const wide = measured.filter(one => one.span >= 16).length
  const title = 'How the companies are organised'
  const description = `The org charts of ${companies.length} AI companies for Paperclip, sorted into flat, two-level and deep shapes, with what research on agent teams says about each.`
  const url = `${SITE}structures/`

  const shapeCard = structure => {
    const members = measured.filter(one => one.structure === structure)
    const top = members.slice(0, 6)

    return `<section class="card shape" id="${structure.id}">
        <div class="shape-head">${shapePicture(structure.id)}<div><h2>${esc(structure.label)}</h2><p>${esc(structure.summary)}</p></div></div>
        <dl class="stats">
          ${statHtml('Companies', members.length, `of ${companies.length}`)}
          ${statHtml('Agents', members.length ? median(members.map(one => one.company.agents.length)) : null, 'median')}
          ${statHtml('Most per lead', members.length ? median(members.map(one => one.span)) : null, 'median')}
        </dl>
        <section class="d-section"><h3>Most starred</h3><div class="related">${top.map(({ company }) => `<a href="../companies/${company.id}/">${avatarHtml(company)}<span><b>${esc(company.name)}</b><span>${plural(company.agents.length, 'agent')}, ${plural(company.levels, 'level')}</span></span><em>${company.source ? `★ ${compact.format(company.source.stars)}` : ''}</em></a>`).join('')}</div></section>
        <p class="note"><a href="../?structure=${structure.id}">See all ${members.length} in the list, to filter and sort</a></p>
      </section>`
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | ${NAME}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}og.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="color-scheme" content="light dark">
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../style.css">
  <script>try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t } catch {}</script>
</head>
<body>
  ${topBar('../', '')}
  <main class="page">
    <p class="crumb"><a href="../">All companies</a> <span aria-hidden="true">/</span> Structures</p>
    <h1 class="page-title">${title}</h1>
    <p class="page-desc">Every agent in a package names who it reports to. From that, each company gets two numbers: its levels, from the top lead down to the agents who do the work, and the most agents one lead manages directly. In ${wide} companies one lead manages 16 or more. Within each shape, companies are ranked by stars. That shows what people pick, not what works best: no one has measured how well these companies do their work.</p>
    <div class="shapes">
      ${STRUCTURES.map(shapeCard).join('\n      ')}
    </div>
    <section class="card research" id="research">
      <h2>What research says</h2>
      <p class="page-desc">Research on teams of AI agents is young, and its results depend on the task. None of these studies tested Paperclip companies, so read them as trade-offs to weigh, not as a ranking. Each finding is taken from the study's abstract.</p>
      <ol class="studies">
        ${STUDIES.map(study => `<li><h3><a href="${study.url}" rel="noopener">${esc(study.title)}</a></h3><p class="page-sub">${esc(study.who)}</p><p>${esc(study.found)}</p><p class="means"><b>For picking a company:</b> ${esc(study.means)}</p></li>`).join('\n        ')}
      </ol>
    </section>
  </main>
  <footer class="bottom">
    <nav class="bottom-links" aria-label="More"><a href="../">All companies</a><a href="../#how">How it works</a><a href="${REPO}">GitHub</a><a href="../privacy/">Privacy policy</a></nav>
    <p>An independent list, not affiliated with Paperclip.</p>
  </footer>
  <script src="../company.js" type="module"></script>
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

mkdirSync(join(out, 'structures'), { recursive: true })
writeFileSync(join(out, 'structures', 'index.html'), structuresPage())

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
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[SITE, `${SITE}structures/`, `${SITE}privacy/`, ...companies.map(company => `${SITE}companies/${company.id}/`)].map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`,
)
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`)
console.log(`${companies.length} company pages`)
