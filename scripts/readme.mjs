import { readFileSync, writeFileSync } from 'node:fs'

import { compact } from '../site/shared.js'

const SITE = 'https://t-ai-labs.github.io/awesome-paperclip-companies/'
const REPO = 'https://github.com/T-AI-Labs/awesome-paperclip-companies'

const [companiesPath] = process.argv.slice(2)
const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
const { fetchedAt, companies } = readJson(companiesPath)
const categories = readJson('data/categories.json').filter(category => category.id !== 'all')

const cell = text => text.replaceAll('|', '\\|')
const number = value => (value ? String(value) : '–')
const stars = company => (company.source ? `[${compact.format(company.source.stars)}](https://github.com/${company.source.repo})` : '–')
const byStars = (a, b) => (b.source?.stars ?? -1) - (a.source?.stars ?? -1)

const row = company =>
  `| [${cell(company.name)}](${SITE}companies/${company.id}/) | ${cell(company.description)} | ${company.agents.length} | ${number(company.skills.length)} | ${number(company.teams.length)} | ${company.levels} | ${stars(company)} | ${(company.source?.pushedAt ?? company.updatedAt)?.slice(0, 10) ?? '–'} |`

const sections = categories
  .map(category => ({ ...category, members: companies.filter(company => company.category === category.id).sort(byStars) }))
  .filter(category => category.members.length > 0)
  .map(category => `### ${category.label}

${category.description[0].toUpperCase()}${category.description.slice(1)}.

| Company | What it is | Agents | Skills | Teams | Levels | Source ★ | Source updated |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
${category.members.map(row).join('\n')}`)
  .join('\n\n')

const readme = `<h1 align="center">Awesome Paperclip Companies</h1>

<p align="center"><b>Compare ready-made AI companies before you import one.</b><br>Agents, skills, teams, levels and an org chart for every company package for <a href="https://github.com/paperclipai/paperclip">Paperclip</a>.</p>

<p align="center"><a href="${SITE}"><b>Browse and sort the list →</b></a></p>

<p align="center"><a href="${REPO}/stargazers"><img src="https://img.shields.io/github/stars/T-AI-Labs/awesome-paperclip-companies?style=social" alt="Star this list on GitHub"></a></p>

## Companies

${companies.length} companies, as of ${fetchedAt.slice(0, 10)}. [The site](${SITE}) sorts and filters them and refreshes every week.

${sections}

## Import a company

Each company's page has its command, for example:

\`\`\`bash
npx companies.sh add paperclipai/companies/gstack
\`\`\`

[PaperclipDesk](https://github.com/T-AI-Labs/PaperclipDesk), a Windows app for Paperclip by the maintainers of this list, can also create a company from the Paperclip catalog on its template page.

## What the columns mean

- **Agents, Skills, Teams:** the files in the package.
- **Levels:** the longest reporting line in the org chart.
- **Source ★:** stars of the project the company was generated from, not of the company. Several companies can share one project.
- **Source updated:** the last push to that project. The package can be older, so its page shows both dates.

We count these companies, we do not run them, so nothing here says how well one works or what it costs to run. It is not a security audit. Agents act with whatever access you give them, so read a package before you import it.

## Suggest a company

[Open an issue](${REPO}/issues/new?title=Suggest%20a%20company%3A%20) with a link to the package. A company should:

- be a package with a \`COMPANY.md\` and at least one agent
- solve a clear problem
- say which license it is under

**Like the list?** [Star this repository](${REPO}/stargazers) so more people find it.

## Develop

The site is plain HTML, CSS and JavaScript in [\`site/\`](site/). \`npm run fetch\` needs a GitHub token in \`GITHUB_TOKEN\` or a signed-in \`gh\`. To add a repository, add it to [\`data/sources.json\`](data/sources.json) with a category for each of its packages.

\`\`\`bash
npm install
npm run fetch
npm run assemble
npm run readme
\`\`\`

## Credits

Company packages belong to their authors and stay in their repositories under the licenses they name; a package built from another project keeps that project's license too. This list is independent and not affiliated with Paperclip. The code in this repository is under the [MIT license](LICENSE).
`

writeFileSync('README.md', readme)
console.log(`${companies.length} companies in the README`)
