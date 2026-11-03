import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import yaml from 'js-yaml'

const token = process.env.GITHUB_TOKEN || execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim()

export const api = async path => {
  const response = await fetch(`https://api.github.com/${path}`, { headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' } })

  if (response.status === 404 || response.status === 409) return null
  if (!response.ok) throw new Error(`GitHub ${path}: HTTP ${response.status}`)

  return response.json()
}

const rawUrl = (repo, commit, path) => `https://raw.githubusercontent.com/${repo}/${commit}/${path.split('/').map(encodeURIComponent).join('/')}`

export const raw = async (repo, commit, path) => {
  const response = await fetch(rawUrl(repo, commit, path))

  if (!response.ok) throw new Error(`${repo}/${path}: HTTP ${response.status}`)

  return response.text()
}

export const rawBytes = async (repo, commit, path) => {
  const response = await fetch(rawUrl(repo, commit, path))

  if (!response.ok) throw new Error(`${repo}/${path}: HTTP ${response.status}`)

  return Buffer.from(await response.arrayBuffer())
}

export const each = async (items, work, parallel = 16) => {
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

export const frontmatter = source => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)

  return match ? (yaml.load(match[1]) ?? {}) : {}
}

export const blobsAt = async (repo, commit) => {
  const answer = await api(`repos/${repo}/git/trees/${commit}?recursive=1`)

  if (answer === null || answer.truncated) return null

  return answer.tree.filter(entry => entry.type === 'blob')
}

export const packagesIn = blobs => blobs.map(blob => /^(?:(.+)\/)?COMPANY\.md$/.exec(blob.path)).filter(Boolean).map(match => match[1] ?? '.')

// Licenses that clearly allow showing a package's texts here, given credit and a link to the license.
const OPEN_LICENSES = new Set(['MIT', 'APACHE-2.0', 'BSD-2-CLAUSE', 'BSD-3-CLAUSE', 'ISC', '0BSD', 'UNLICENSE', 'CC0-1.0', 'CC-BY-4.0', 'CC-BY-SA-4.0'])
const LICENSE_FILE = /^(licen[sc]e|copying)(\.[a-z]+)?$/i

export const licenseFileIn = (paths, path) => {
  const prefix = path === '.' ? '' : `${path}/`

  return paths.find(one => one.startsWith(prefix) && LICENSE_FILE.test(one.slice(prefix.length))) ?? paths.find(one => LICENSE_FILE.test(one)) ?? null
}

/// Why a package may not be listed, or null. `stated` is what its COMPANY.md says, `repository` the SPDX id GitHub reads from the LICENSE file of its repository.
export const licenseProblem = ({ stated, repository, proof }) => {
  const named = [stated, repository].filter(Boolean)
  const closed = named.find(one => !OPEN_LICENSES.has(one.toUpperCase()))

  if (named.length === 0) return 'no license'
  if (closed !== undefined) return `license ${closed} is not on the allowed list`
  // The scaffold for company packages fills in "license: MIT", so that line alone does not show the author chose it.
  if (!repository && !proof) return 'a license line but no license file'

  return null
}

const ENGLISH_WORDS = /\b(the|and|of|for|with|that|from|to|an?|in|on|your|by|through|into|company|agents?|team)\b/gi
const OTHER_WORDS = /\b(und|der|die|das|mit|für|von|ein|eine|para|com|uma|um|de|da|do|em|que|el|los|las|y|et|le|la|les|pour|des|une|ao|na|no|sob|por)\b/gi

/// A rough test that keeps out other scripts and descriptions built from another language's small words; a short text with neither counts as English.
export const isEnglish = text => {
  const letters = text.match(/\p{L}/gu) ?? []
  const latin = letters.filter(letter => /\p{Script=Latin}/u.test(letter)).length

  if (letters.length > 0 && latin / letters.length < 0.9) return false

  return (text.match(OTHER_WORDS) ?? []).length <= (text.match(ENGLISH_WORDS) ?? []).length
}

const readJson = path => JSON.parse(readFileSync(path, 'utf8'))

/// Every package this list knows of: the catalog at its newest commit, and what the search found at the commit it was found at.
export const listPackages = async () => {
  const categories = new Set(readJson('data/categories.json').map(category => category.id))
  const packages = []

  for (const { repo, companies: known } of readJson('data/sources.json')) {
    const { sha: commit } = await api(`repos/${repo}/commits/HEAD`)
    const paths = packagesIn(await blobsAt(repo, commit))
    const unknown = paths.filter(path => !categories.has(known[path]))

    // A new package gets its category on purpose; until then the last published list stays online.
    if (unknown.length > 0) throw new Error(`${repo}: no category for ${unknown.join(', ')}: add them to data/sources.json.`)

    packages.push(...paths.map(path => ({ repo, path, commit, category: known[path], community: false })))
  }

  for (const { repo, path, commit, category } of readJson('data/found.json')) {
    if (!categories.has(category)) throw new Error(`${repo}/${path}: unknown category ${category}.`)

    packages.push({ repo, path, commit, category, community: true })
  }

  return packages
}
