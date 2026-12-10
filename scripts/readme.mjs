import { readFileSync, writeFileSync } from 'node:fs'

import { compact, installOf, spanOf, STRUCTURES, structureOf } from '../site/shared.js'

const SITE = 'https://t-ai-labs.github.io/awesome-paperclip-companies/'
const REPO = 'https://github.com/T-AI-Labs/awesome-paperclip-companies'
const VISIBLE_PER_CATEGORY = 5
const SUMMARY_LENGTH = 90

const [companiesPath] = process.argv.slice(2)
const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
const { checkedAt, paperclipVersion, companies } = readJson(companiesPath)
const categories = readJson('data/categories.json').filter(category => category.id !== 'all')

const starsOf = company => company.source?.stars ?? -1
const byStars = (a, b) => starsOf(b) - starsOf(a) || a.name.localeCompare(b.name)
const pageOf = company => `${SITE}companies/${company.id}/`
const cell = text => text.replaceAll('|', '\\|').replaceAll('<', '&lt;')
const stars = company => (starsOf(company) > 0 ? compact.format(starsOf(company)) : '–')
const number = value => (value ? String(value) : '–')

const summary = text => {
  if (text.length <= SUMMARY_LENGTH) return text

  const cut = text.slice(0, SUMMARY_LENGTH)

  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s.,;:—-]+$/, '')}…`
}

const HEADER = `| Company | What it does | Agents | Skills | Teams | Stars |
| :--- | :--- | ---: | ---: | ---: | ---: |`

const row = company =>
  `| [**${cell(company.name)}**](${pageOf(company)}) | ${cell(summary(company.description))} | ${company.agents.length} | ${number(company.skills.length)} | ${number(company.teams.length)} | ${stars(company)} |`

const sections = categories
  .map(category => ({ ...category, members: companies.filter(company => company.category === category.id).sort(byStars) }))
  .filter(category => category.members.length > 0)

const JOBS = {
  software: 'Ship software',
  security: 'Audit security',
  research: 'Run research',
  creative: 'Make games or media',
  business: 'Run a business',
}

const picks = sections
  .map(section => ({ section, company: section.members.find(company => !company.community) ?? section.members[0] }))
  .map(({ section, company }) => `**${JOBS[section.id]}** with [${cell(company.name)}](${pageOf(company)}): ${company.agents.length} agents${company.skills.length > 0 ? `, ${company.skills.length} skills` : ''}

\`\`\`bash
${installOf(company)}
\`\`\``)
  .join('\n\n')

const jump = sections
  .map(section => `<a href="#${section.id}">${section.label.split(' ')[0]} ${section.label.split(' ').slice(1).join(' ')} <sup>${section.members.length}</sup></a>`)
  .join(' &nbsp;·&nbsp; ')

const lists = sections.map(section => {
  const shown = section.members.slice(0, VISIBLE_PER_CATEGORY)
  const rest = section.members.slice(VISIBLE_PER_CATEGORY)

  return `<a id="${section.id}"></a>

### ${section.label}

${section.description[0].toUpperCase()}${section.description.slice(1)}.

${HEADER}
${shown.map(row).join('\n')}
${rest.length === 0 ? '' : `
<details>
<summary><b>Show ${rest.length} more</b></summary>

${HEADER}
${rest.map(row).join('\n')}

</details>

<sub><a href="${SITE}?category=${section.id}">Filter and sort ${section.label.split(' ').slice(1).join(' ')} on the site →</a></sub>
`}`
}).join('\n')

const count = companies.length
const needsKeys = companies.filter(company => company.inputs.some(input => input.required)).length

const shapes = STRUCTURES.map(structure => {
  const members = companies.filter(company => structureOf(company.levels) === structure).sort(byStars)

  return `| **${structure.label}** | ${structure.summary} | ${members.length} | ${members.slice(0, 3).map(company => `[${cell(company.name)}](${pageOf(company)})`).join(', ')} |`
}).join('\n')
const wide = companies.filter(company => spanOf(company.agents) >= 16).length
const community = companies.filter(company => company.community).length

const readme = `<div align="center">

<a href="${SITE}"><img src="site/favicon.svg" width="72" height="72" alt=""></a>

# Awesome Paperclip Companies

**Start an AI company with one command.**<br>
${count} ready-made companies for [Paperclip](https://github.com/paperclipai/paperclip), compared side by side and import-tested every night.

[![Companies](https://img.shields.io/badge/companies-${count}-0f766e)](${SITE})
[![Import-tested nightly](https://img.shields.io/badge/import--tested-nightly-0f766e)](#how-every-company-is-tested)
[![License: MIT](https://img.shields.io/badge/license-MIT-555)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/T-AI-Labs/awesome-paperclip-companies?style=flat&color=0f766e)](${REPO}/stargazers)

### [Browse all ${count} companies →](${SITE})

<a href="#quick-start">Quick start</a> &nbsp;·&nbsp; <a href="#start-here">Start here</a> &nbsp;·&nbsp; <a href="#all-companies">All companies</a> &nbsp;·&nbsp; <a href="#org-structures">Org structures</a> &nbsp;·&nbsp; <a href="#faq">FAQ</a> &nbsp;·&nbsp; <a href="${REPO}/issues/new?template=suggest-company.yml">Suggest a company</a>

<br>

<a href="${SITE}">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/site-dark.png">
    <img src=".github/assets/site-light.png" alt="The list of companies with search, filters and sortable columns for agents, skills, teams and levels" width="860">
  </picture>
</a>

</div>

## Quick start

**1. Start Paperclip** on your machine. It runs locally, with its own database, and needs Node.js 24.11 or newer.

\`\`\`bash
npx paperclipai onboard --yes
\`\`\`

**2. Import a company** in a second terminal. The first run takes a few minutes while \`npx\` downloads the importer. Add \`--dry-run\` to preview a company first.

\`\`\`bash
npx companies.sh add paperclipai/companies/gstack
\`\`\`

That's it: open Paperclip at <http://localhost:3100> and your new company is there, with its agents and org chart.

### What is \`companies.sh\`?

The command-line importer from the Paperclip organization ([source](https://github.com/paperclipai/companies-tool)). You give it a company package on GitHub, and it brings the company and its agents into your Paperclip. You don't install anything: \`npx\` fetches it when you run it.

| Add this | To |
| :--- | :--- |
| \`--dry-run\` | preview the import without changing anything |
| \`--target new\` or \`--target existing\` | create a new company or add to one you have |
| \`--agents ceo,cto\` | take only some of the agents |
| \`--include company,agents,skills\` | choose what comes along; the default is the company and its agents |
| \`--connection custom-url --api-base <url>\` | import into a Paperclip that runs somewhere else |

> [!TIP]
> Prefer no terminal? [PaperclipDesk](https://github.com/T-AI-Labs/PaperclipDesk) is a Windows app by the maintainers of this list. It starts Paperclip for you and creates companies from the Paperclip catalog in a few clicks.

## Start here

Not sure which one? These are the most-starred companies of the Paperclip catalog for each job.

${picks}

## All companies

<p>${jump}</p>

Sorted by stars. Each name opens a page with the full org chart, goals, teams, skills and the import command.

${lists}

## Org structures

Every agent names who it reports to, so each company has an org chart of its own shape: how many levels it has from the top lead down, and how many agents one lead manages directly. In ${wide} companies one lead manages 16 or more. Within a shape the companies go by stars, which shows what people pick, not what works best.

| Shape | What it means | Companies | Most starred |
| :--- | :--- | ---: | :--- |
${shapes}

Research on teams of AI agents finds that the best setup depends on the task. A lead that checks the work holds errors back, work that has to happen step by step gains little from more agents, adding agents helps only up to a point, and the gains of multi-agent setups on popular benchmarks are often small ([Kim et al.](https://arxiv.org/abs/2512.08296), [Qian et al.](https://arxiv.org/abs/2406.07155), [Cemri et al.](https://arxiv.org/abs/2503.13657)). None of these studies tested Paperclip companies. The [structures page](${SITE}structures/) sums them up and lets you filter the list by shape.

## How every company is tested

1. **Found.** Every night a GitHub search finds every \`COMPANY.md\` of the Agent Companies format. Only packages with an English description, a permissive or attribution license and a real license file stay; copies of the catalog, forks and tests do not. New finds are added on their own.
2. **Tested.** Every night, CI imports each package as a dry run into a throwaway Paperclip. Last run: ${checkedAt.slice(0, 10)} on Paperclip ${paperclipVersion}.
3. **Dropped.** A package that fails after one retry leaves the list until it passes again.

Of the ${count} companies, ${count - community} come from the Paperclip catalog and ${community} from the community.

> [!IMPORTANT]
> A dry run shows that Paperclip accepts a package, not that its agents do good work. It is not a security audit, and community packages are not reviewed by hand. Agents act with whatever access you give them, so read a package before you import it.

## FAQ

<details>
<summary><b>What is a company here?</b></summary>
<br>
A folder of Markdown files in the open <a href="https://companies.io">Agent Companies</a> format: a <code>COMPANY.md</code>, its agents with their reporting lines, and often skills and teams. Paperclip imports it and runs the agents.
</details>

<details>
<summary><b>What do the columns mean?</b></summary>
<br>
<b>Agents, Skills, Teams</b> are the files in the package. <b>Stars</b> are the GitHub stars of the project a company comes from: for the Paperclip catalog the project it was generated from, for the community the repository holding it. Several companies can share one project. The <a href="${SITE}">site</a> also shows levels, the most agents under one lead and update dates, sorts by every column, and lists every agent and every skill on their own.
</details>

<details>
<summary><b>What does “Needs keys” mean?</b></summary>
<br>
Some agents expect a token in their environment before they can work, such as <code>GH_TOKEN</code> or an API key. A package marks each one required or optional. <b>Needs keys</b> means at least one is required, which is true for ${needsKeys} of the ${count} companies; the filter <b>Runs without keys</b> shows the others. Optional keys can still unlock more. Each company page lists them under <i>What you provide</i>.
</details>

<details>
<summary><b>What does running a company cost?</b></summary>
<br>
This list doesn't measure that. Agents use the AI provider you connect, so costs depend on your provider, the models and how much work you give them. Importing itself costs nothing.
</details>

<details>
<summary><b>Why is a company I know missing?</b></summary>
<br>
It may have no English description, no license file, a license that restricts use (non-commercial, copyleft, source-available), be a copy of a catalog company, have fewer than two agents, or have failed the import test. <a href="${REPO}/issues/new?template=suggest-company.yml">Suggest it</a> and we'll take a look.
</details>

## Contributing

Know a good company? [Suggest it](${REPO}/issues/new?template=suggest-company.yml). It needs a \`COMPANY.md\` with an English description, at least two agents, a permissive or attribution license with a license file, and it has to pass the import test.

<details>
<summary><b>Run this list locally</b></summary>

The site is plain HTML, CSS and JavaScript in [\`site/\`](site/). The scripts need a GitHub token in \`GITHUB_TOKEN\` or a signed-in \`gh\`, and \`npm run check\` needs a running Paperclip.

\`\`\`bash
npm install
npm run discover
npm run check
npm run fetch
npm run assemble
npm run readme
\`\`\`

\`discover\` adds new finds to [\`data/found.json\`](data/found.json), pinned to their commit, where a category can be corrected by hand.

</details>

---

<div align="center">

**Find this useful?** [Star the repo ⭐](${REPO}/stargazers) so others find it too.

<sub>Independent list, not affiliated with Paperclip. Names and descriptions come from the packages, which belong to their authors and stay under their licenses, linked on each company's page. Code in this repository is <a href="LICENSE">MIT</a>. <a href="${SITE}privacy/">Privacy policy</a></sub>

</div>
`

writeFileSync('README.md', readme)
console.log(`${count} companies in the README`)
