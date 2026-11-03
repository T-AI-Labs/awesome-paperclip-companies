import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

import yaml from 'js-yaml'

import { levelsOf, reachedBy } from '../site/shared.js'

const [outPath = 'results/companies.json'] = process.argv.slice(2)
const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
const sources = readJson('data/sources.json')
const categories = new Set(readJson('data/categories.json').map(category => category.id))
const token = process.env.GITHUB_TOKEN || execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim()

const api = async path => {
  const response = await fetch(`https://api.github.com/${path}`, { headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' } })

  if (response.status === 404) return null
  if (!response.ok) throw new Error(`GitHub ${path}: HTTP ${response.status}`)

  return response.json()
}

const raw = async (repo, commit, path) => {
  const response = await fetch(`https://raw.githubusercontent.com/${repo}/${commit}/${path.split('/').map(encodeURIComponent).join('/')}`)

  if (!response.ok) throw new Error(`${repo}/${path}: HTTP ${response.status}`)

  return response.text()
}

const each = async (items, work, parallel = 16) => {
  const results = new Array(items.length)
  let next = 0

  await Promise.all(Array.from({ length: parallel }, async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await work(items[index])
    }
  }))

  return results
}

const frontmatter = source => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)

  return match ? (yaml.load(match[1]) ?? {}) : {}
}

const text = value => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : null)
const agentSlug = reference => (typeof reference === 'string' ? (/agents\/([^/]+)\/AGENTS\.md$/.exec(reference)?.[1] ?? reference) : null)
const licenseOf = repository => (repository?.license?.spdx_id && repository.license.spdx_id !== 'NOASSERTION' ? repository.license.spdx_id : null)

const repositories = new Map()

const repositoryOf = name => {
  if (!repositories.has(name)) repositories.set(name, api(`repos/${name}`))

  return repositories.get(name)
}

const readCompany = async ({ repo, commit, path, category, blobs }) => {
  const prefix = path === '.' ? '' : `${path}/`
  const inside = pattern => blobs.filter(blob => blob.startsWith(prefix) && pattern.test(blob.slice(prefix.length)))
  const nameIn = (blob, depthFromEnd = 2) => blob.split('/').at(-depthFromEnd)

  const company = frontmatter(await raw(repo, commit, `${prefix}COMPANY.md`))
  const readme = blobs.includes(`${prefix}README.md`) ? await raw(repo, commit, `${prefix}README.md`) : ''
  const config = blobs.includes(`${prefix}.paperclip.yaml`) ? (yaml.load(await raw(repo, commit, `${prefix}.paperclip.yaml`)) ?? {}) : {}

  const agents = await each(inside(/^agents\/[^/]+\/AGENTS\.md$/), async blob => {
    const agent = frontmatter(await raw(repo, commit, blob))
    const slug = nameIn(blob)

    return { slug, name: text(agent.name) ?? slug, title: text(agent.title), reportsTo: agentSlug(agent.reportsTo) }
  })

  const teams = await each(inside(/^teams\/[^/]+\/TEAM\.md$/), async blob => {
    const team = frontmatter(await raw(repo, commit, blob))
    const slug = nameIn(blob)

    return { slug, name: text(team.name) ?? slug, members: Array.isArray(team.includes) ? team.includes.length : 0 }
  })

  const inputs = new Map()

  for (const agent of Object.values(config.agents ?? {})) {
    for (const [key, input] of Object.entries(agent?.inputs?.env ?? {})) inputs.set(key, inputs.get(key) || input?.requirement === 'required')
  }

  // The package's README names the project it was generated from, e.g. "based on [gstack](https://github.com/garrytan/gstack)".
  const sourceName = /based on \[[^\]]*\]\(https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?[/)]/i.exec(readme)?.[1]
  const source = sourceName ? await repositoryOf(sourceName) : null
  const commits = await api(`repos/${repo}/commits?per_page=1${path === '.' ? '' : `&path=${encodeURIComponent(path)}`}`)

  return {
    id: path === '.' ? repo.split('/')[1] : path.split('/').at(-1),
    name: text(company.name) ?? path,
    description: text(company.description) ?? '',
    category,
    repo,
    path,
    commit,
    license: text(company.license),
    authors: (Array.isArray(company.authors) ? company.authors : []).map(author => text(author?.name)).filter(Boolean),
    goals: (Array.isArray(company.goals) ? company.goals : []).map(text).filter(Boolean),
    inputs: [...inputs].map(([key, required]) => ({ key, required })).sort((a, b) => b.required - a.required || a.key.localeCompare(b.key)),
    source: source ? { repo: source.full_name, stars: source.stargazers_count, license: licenseOf(source), pushedAt: source.pushed_at } : null,
    updatedAt: commits?.[0]?.commit?.committer?.date ?? null,
    levels: levelsOf(agents),
    agents,
    teams,
    skills: inside(/^skills\/[^/]+\/SKILL\.md$/).map(blob => nameIn(blob)).sort(),
  }
}

const companies = []

for (const { repo, companies: known } of sources) {
  const head = await api(`repos/${repo}/commits/HEAD`)
  const { tree, truncated } = await api(`repos/${repo}/git/trees/${head.sha}?recursive=1`)

  if (truncated) throw new Error(`${repo}: the tree came back truncated.`)

  const blobs = tree.filter(entry => entry.type === 'blob').map(entry => entry.path)
  const paths = blobs.map(blob => /^(?:(.+)\/)?COMPANY\.md$/.exec(blob)).filter(Boolean).map(match => match[1] ?? '.')
  const unknown = paths.filter(path => !categories.has(known[path]))

  // A new package gets its category on purpose; until then the last published list stays online.
  if (unknown.length > 0) throw new Error(`${repo}: no category for ${unknown.join(', ')}: add them to data/sources.json.`)

  for (const path of paths) {
    try {
      const company = await readCompany({ repo, commit: head.sha, path, category: known[path], blobs })

      if (company.agents.length === 0) console.warn(`${repo}/${path}: no agents, left out`)
      else companies.push(company)

      const lost = company.agents.length - reachedBy(company.agents)

      if (lost > 0) console.warn(`${repo}/${path}: ${lost} agents report in a circle and miss the org chart`)
    } catch (error) {
      if (!(error instanceof yaml.YAMLException)) throw error
      console.warn(`${repo}/${path}: unreadable YAML, left out: ${error.reason}`)
    }
  }
}

const avatarsDir = join(dirname(outPath), 'avatars')

rmSync(avatarsDir, { recursive: true, force: true })
mkdirSync(avatarsDir, { recursive: true })

const avatars = new Map()

const readAvatar = async owner => {
  const response = await fetch(`https://github.com/${owner}.png?size=96`)
  const extension = /^image\/(png|jpeg|gif|webp)/.exec(response.headers.get('content-type') ?? '')?.[1]

  if (!response.ok || extension === undefined) return null

  const file = `${owner}.${extension}`
  writeFileSync(join(avatarsDir, file), Buffer.from(await response.arrayBuffer()))

  return `avatars/${file}`
}

const avatarOf = owner => {
  if (!avatars.has(owner)) avatars.set(owner, readAvatar(owner))

  return avatars.get(owner)
}

// An avatar can show a person, so it appears only with the owner's consent, recorded in this file; everyone else gets initials.
const consented = new Set(JSON.parse(readFileSync('data/avatar-consent.json', 'utf8')).map(one => one.owner.toLowerCase()))

for (const company of companies) {
  const owner = [company.source?.repo, company.repo].filter(Boolean).map(repo => repo.split('/')[0]).find(one => consented.has(one.toLowerCase()))

  company.avatar = owner === undefined ? null : await avatarOf(owner)
}

const ids = companies.map(company => company.id)
const twice = ids.filter((id, index) => ids.indexOf(id) !== index)

if (twice.length > 0) throw new Error(`Two companies share the id ${twice.join(', ')}.`)

mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, `${JSON.stringify({ fetchedAt: new Date().toISOString(), companies }, null, 1)}\n`)
console.log(`${companies.length} companies written to ${outPath}`)
