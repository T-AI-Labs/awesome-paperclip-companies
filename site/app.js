import { CATEGORY_COLORS, compact, hueOf, initialsOf, installOf, orgOf, packageUrl, reportsBelow, spanOf, STRUCTURES, structureOf } from './shared.js'
import { setupTheme } from './theme.js'

const $ = id => document.getElementById(id)

const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag)

  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue
    if (key === 'class') node.className = value
    else if (key === 'style') node.style.cssText = value
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value)
    else node.setAttribute(key, value === true ? '' : value)
  }

  node.append(...children.flat(Infinity).filter(child => child !== null && child !== undefined && child !== false))

  return node
}

const DAY = 86_400_000
const whole = new Intl.NumberFormat('en')
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const shortDate = date => new Date(date).toLocaleDateString('en', { month: 'short', day: 'numeric' })
const longDate = date => new Date(date).toLocaleDateString('en', { dateStyle: 'medium' })
const daysSince = date => (Date.now() - new Date(date).getTime()) / DAY
const plural = (count, word) => `${whole.format(count)} ${word}${count === 1 ? '' : 's'}`
const companiesText = count => `${whole.format(count)} ${count === 1 ? 'company' : 'companies'}`

const ageOf = date => {
  const days = -Math.round(daysSince(date))

  if (days > -14) return relative.format(days, 'day')
  if (days > -60) return relative.format(Math.round(days / 7), 'week')
  if (days > -365) return relative.format(Math.round(days / 30), 'month')

  return relative.format(Math.round(days / 365), 'year')
}

const PAGE = 50
const DEFAULTS = { category: [], query: '', source: [], size: 'any', structure: 'any', teams: false, keys: false, stars: 'any', updated: 'any', license: [], sort: 'popular', descending: true }
const state = { ...DEFAULTS, view: 'companies', open: null, openKind: 'company' }
let shown = PAGE

const liveFile = () => fetch('data/live.json', { cache: 'no-cache' }).then(response => (response.ok ? response.json() : null)).catch(() => null)
const [catalog, allCategories, firstLive] = await Promise.all([
  fetch('data/companies.json').then(response => response.json()),
  fetch('data/categories.json').then(response => response.json()),
  liveFile(),
])
const { companies, checkedAt, paperclipVersion, fetchedAt } = catalog
const categories = allCategories.filter(category => category.id !== 'all' && companies.some(company => company.category === category.id))
const categoryOf = Object.fromEntries(categories.map(category => [category.id, category]))
const byRepo = new Map()

const plainLabel = id => categoryOf[id]?.label.replace(/^\P{L}+/u, '') ?? id

const SOURCES = [{ id: 'catalog', label: 'Paperclip catalog' }, { id: 'community', label: 'Community' }]
const SIZES = [
  { id: 'small', label: 'Up to 10 agents', test: agents => agents <= 10 },
  { id: 'medium', label: '11 to 50 agents', test: agents => agents > 10 && agents <= 50 },
  { id: 'large', label: 'Over 50 agents', test: agents => agents > 50 },
]
const STAR_STEPS = [10, 100, 1000, 10000]
const UPDATED_STEPS = [{ id: '7', label: 'Past week' }, { id: '30', label: 'Past month' }, { id: '365', label: 'Past year' }]
const hashOf = text => Array.from(text).reduce((hash, letter) => (hash * 31 + letter.codePointAt(0)) >>> 0, 7)

const deriveNumbers = company => {
  const source = company.source

  company.stars = source?.stars ?? -1
  company.forks = source?.forks ?? -1
  company.issues = source?.issues ?? -1
  company.growthRate = source?.growth ? source.growth.gained / source.growth.days : -1
  company.updated = source?.pushedAt ?? company.updatedAt ?? ''
}

for (const company of companies) {
  deriveNumbers(company)
  company.sourceKind = company.community ? 'community' : 'catalog'
  company.needsKeys = company.inputs.some(input => input.required)
  company.span = spanOf(company.agents)
  company.structure = structureOf(company.levels).id
  company.haystack = [
    company.name, company.description, company.repo, company.path, company.source?.repo, plainLabel(company.category),
    ...company.authors, ...company.goals, ...company.agents.flatMap(agent => [agent.name, agent.title]), ...company.teams.map(team => team.name), ...company.skills.map(skill => skill.name),
  ].filter(Boolean).join(' ').toLowerCase()
  if (company.source) byRepo.set(company.source.repo, [...(byRepo.get(company.source.repo) ?? []), company])
}

// Several companies can share one source project and its stars, so Popular takes one company of each project before the second.
for (const group of byRepo.values()) group.sort((a, b) => hashOf(a.id) - hashOf(b.id)).forEach((company, index) => { company.tier = index })
for (const company of companies) company.tier ??= 0

const unique = values => [...new Set(values.filter(Boolean))]

// An agent or skill copied into several companies carries the same key, so it is listed once with every company it is in.
const partsOf = field => {
  const byKey = new Map()

  for (const company of companies) {
    for (const item of company[field]) {
      if (!byKey.has(item.key)) byKey.set(item.key, { id: item.key, name: item.name, title: item.title, description: item.description, places: [] })
      byKey.get(item.key).places.push({ company, item })
    }
  }

  return [...byKey.values()]
}

const agents = partsOf('agents')
const skills = partsOf('skills')
const parts = [...agents, ...skills]

const derivePart = part => {
  part.places.sort((a, b) => b.company.stars - a.company.stars || a.company.name.localeCompare(b.company.name))
  part.home = part.places[0]
  part.companies = unique(part.places.map(place => place.company))
  part.repos = unique(part.companies.map(company => company.repo)).length
  part.stars = part.home.company.stars
  part.growthRate = part.home.company.growthRate
  part.updated = part.companies.map(company => company.updated).filter(Boolean).sort().at(-1) ?? ''
}

const skillAt = new Map()

for (const part of skills) for (const { company, item } of part.places) skillAt.set(`${company.id}/${item.slug}`, part)

const orgRank = new Map()

for (const company of companies) {
  let rank = 0
  const walk = nodes => nodes.forEach(node => {
    orgRank.set(`${company.id}/${node.slug}`, rank++)
    walk(node.reports)
  })

  walk(orgOf(company.agents))
}

for (const part of parts) {
  derivePart(part)
  part.category = unique(part.places.map(place => place.company.category))
  part.sourceKind = unique(part.places.map(place => place.company.sourceKind))
  part.license = unique(part.places.map(place => place.company.license))
  part.haystack = [part.name, part.title, part.description, part.home.item.slug, ...part.companies.map(company => company.name)].filter(Boolean).join(' ').toLowerCase()
}

for (const part of agents) {
  part.skillParts = unique(part.places.flatMap(({ company, item }) => item.skills.map(slug => skillAt.get(`${company.id}/${slug}`))))
  for (const skill of part.skillParts) (skill.agentParts ??= []).push(part)
}

for (const part of skills) part.agentParts = unique(part.agentParts ?? [])

const VIEWS = {
  companies: { label: 'Companies', kind: 'company', items: companies, note: 'Every company in one ranking. Filter by category to compare like with like.' },
  agents: { label: 'Agents', kind: 'agent', items: agents, note: 'Every agent of every company, with its role, its skills and the company it works in.' },
  skills: { label: 'Skills', kind: 'skill', items: skills, note: 'Every skill of every company. A skill copied into several companies is listed once.' },
}
const KINDS = { company: 'companies', agent: 'agents', skill: 'skills' }
const isPart = item => item.places !== undefined
const sourceOf = item => (isPart(item) ? item.home.company.source : item.source)
// Growth needs a snapshot at least 5 days old, so a fresh list has none and Trending stays hidden until it does.
const hasGrowth = companies.some(company => company.source?.growth)
const countText = (count, view = state.view) => `${whole.format(count)} ${count === 1 ? VIEWS[view].kind : view}`
const lookup = (kind, id) => VIEWS[KINDS[kind]]?.items.find(item => item.id === id)

const COMPANY_SORTS = {
  popular: { label: 'Popular', compare: (a, b) => a.tier - b.tier || b.stars - a.stars || b.agents.length - a.agents.length },
  trending: { label: 'Trending', value: company => company.growthRate, descending: true, tiered: true },
  stars: { label: 'Most stars', value: company => company.stars, descending: true },
  agents: { label: 'Most agents', value: company => company.agents.length, descending: true },
  skills: { label: 'Most skills', value: company => company.skills.length, descending: true },
  teams: { label: 'Most teams', value: company => company.teams.length, descending: true },
  levels: { label: 'Deepest org chart', value: company => company.levels, descending: true },
  span: { label: 'Most agents under one lead', value: company => company.span, descending: true },
  updated: { label: 'Recently updated', value: company => company.updated || -1, descending: true },
  name: { label: 'Name', value: company => company.name.toLowerCase(), descending: false },
}

const partSorts = (linked, popularLabel) => ({
  // One author copying a file into each of their own companies is not wider use, so Most used counts repositories first.
  popular: { label: popularLabel, compare: (a, b) => b.repos - a.repos || b.companies.length - a.companies.length || b.stars - a.stars || a.name.localeCompare(b.name) },
  trending: { label: 'Trending', value: part => part.growthRate, descending: true },
  used: { label: 'In most companies', value: part => part.companies.length, descending: true },
  stars: { label: 'Most stars', value: part => part.stars, descending: true },
  linked: { label: linked === 'skillParts' ? 'Most skills' : 'Used by most agents', value: part => part[linked].length, descending: true },
  updated: { label: 'Recently updated', value: part => part.updated || -1, descending: true },
  name: { label: 'Name', value: part => part.name.toLowerCase(), descending: false },
})

const SORTS_BY_VIEW = { companies: COMPANY_SORTS, agents: partSorts('skillParts', 'Popular'), skills: partSorts('agentParts', 'Most used') }
if (!hasGrowth) for (const sorts of Object.values(SORTS_BY_VIEW)) delete sorts.trending
const sortsOf = () => SORTS_BY_VIEW[state.view]

const missing = value => value === -1 || value === ''

const sorter = () => {
  const sort = sortsOf()[state.sort]

  if (sort.compare) return sort.compare

  const direction = state.descending ? -1 : 1

  return (a, b) => {
    const [left, right] = [sort.value(a), sort.value(b)]

    if (sort.tiered && a.tier !== b.tier) return a.tier - b.tier
    if (missing(left) !== missing(right)) return missing(left) ? 1 : -1

    return (left < right ? -1 : left > right ? 1 : 0) * direction || b.stars - a.stars || a.name.localeCompare(b.name)
  }
}

// Several picks in one filter widen the list, picks in different filters narrow it.
const anyOf = (chosen, values) => chosen.length === 0 || [].concat(values ?? []).some(value => chosen.includes(value))
const starStepsOf = company => STAR_STEPS.filter(step => company.stars >= step).map(String)
const updatedStepsOf = company => (company.updated ? UPDATED_STEPS.filter(step => daysSince(company.updated) <= Number(step.id)).map(step => step.id) : [])
const sizeOf = company => SIZES.find(size => size.test(company.agents.length))?.id

const COMPANY_ONLY = ['size', 'structure', 'teams', 'keys']

const matches = (company, filter, skip = []) => {
  const skips = [].concat(skip, isPart(company) ? COMPANY_ONLY : [])

  if (!skips.includes('category') && !anyOf(filter.category, company.category)) return false
  if (!skips.includes('source') && !anyOf(filter.source, company.sourceKind)) return false
  if (!skips.includes('size') && filter.size !== 'any' && sizeOf(company) !== filter.size) return false
  if (!skips.includes('structure') && filter.structure !== 'any' && company.structure !== filter.structure) return false
  if (!skips.includes('teams') && filter.teams && company.teams.length === 0) return false
  if (!skips.includes('keys') && filter.keys && company.needsKeys) return false
  if (!skips.includes('license') && !anyOf(filter.license, company.license || null)) return false
  if (!skips.includes('stars') && filter.stars !== 'any' && company.stars < Number(filter.stars)) return false
  if (!skips.includes('updated') && filter.updated !== 'any' && !updatedStepsOf(company).includes(filter.updated)) return false

  return filter.words.every(word => company.haystack.includes(word))
}

const squash = text => text.toLowerCase().replace(/[^a-z0-9]/g, '')

const relevance = (company, words) => {
  if (squash(company.name) === squash(words.join(''))) return 0

  return words.every(word => `${company.name} ${company.repo ?? company.title ?? ''}`.toLowerCase().includes(word)) ? 1 : 2
}

const filterOf = () => ({ ...state, words: state.query.toLowerCase().split(/\s+/).filter(Boolean) })

const countBy = (skip, key) => {
  const filter = filterOf()
  const counts = new Map()

  for (const company of VIEWS[state.view].items) {
    if (!matches(company, filter, skip)) continue
    for (const value of [].concat(key(company) ?? [])) counts.set(value, (counts.get(value) ?? 0) + 1)
    counts.set('*', (counts.get('*') ?? 0) + 1)
  }

  return counts
}

const colorStyle = company => `--k: hsl(${hueOf(company.name)} 55% 42%)`
const avatar = company => el('span', { class: 'avatar', style: colorStyle(company), 'aria-hidden': 'true' }, initialsOf(company.name))
const categoryPill = id => el('span', { class: 'kind-pill', style: `--k: ${CATEGORY_COLORS[id] ?? 'var(--muted)'}` }, plainLabel(id))
const none = (title = 'No data') => el('span', { class: 'none', title }, '—')
const fromLine = company => (company.source && company.source.repo !== company.repo ? `${company.repo} · from ${company.source.repo}` : `${company.repo}${company.path === '.' ? '' : `/${company.path}`}`)

const growthCell = item => {
  const source = sourceOf(item)
  const growth = source?.growth

  if (!growth) return none(source ? `Growth shows once a snapshot from at least 5 days ago exists. Tracking started for ${source.repo}.` : 'Not on GitHub')

  return el('span', { class: 'growth', title: `${whole.format(growth.gained)} stars since ${longDate(growth.since)}` },
    `${growth.gained >= 0 ? '+' : ''}${compact.format(growth.gained)}`, el('small', {}, `${growth.days} days`))
}

const numberCell = (label, value) => el('td', { class: 'num', 'data-label': label }, value > 0 ? whole.format(value) : none())

const COLUMNS = {
  rank: { label: '#', static: true, cell: (company, index) => el('td', { class: 'rank' }, String(index + 1)) },
  company: {
    label: 'Company',
    sort: 'name',
    cell: company => el('td', { class: 'cell-agent' },
      el('div', { class: 'agent' },
        avatar(company),
        el('div', {},
          el('div', { class: 'agent-head' },
            el('a', { class: 'agent-name', href: `?company=${encodeURIComponent(company.id)}`, 'data-open': company.id }, company.name),
            state.category.length !== 1 ? categoryPill(company.category) : null,
            company.community ? el('span', { class: 'flag soft', title: 'Found on GitHub and import-tested, not reviewed by hand' }, 'Community') : null,
            company.needsKeys ? el('span', { class: 'flag soft', title: `Needs ${company.inputs.filter(input => input.required).map(input => input.key).join(', ')} before its agents can run` }, 'Needs keys') : null),
          el('div', { class: 'agent-from' }, fromLine(company)),
          el('p', { class: 'agent-desc' }, company.description)))),
  },
  stars: {
    label: 'Stars',
    sort: 'stars',
    num: true,
    title: 'GitHub stars of the project a company comes from',
    cell: company => el('td', { class: 'num', 'data-label': 'Stars' }, company.stars >= 0
      ? el('span', { 'data-stars': sourceOf(company).repo, title: `${plural(company.stars, 'star')} on ${sourceOf(company).repo}` }, el('span', {}, compact.format(company.stars)))
      : none('Not on GitHub')),
  },
  part: {
    label: () => (state.view === 'agents' ? 'Agent' : 'Skill'),
    sort: 'name',
    cell: part => el('td', { class: 'cell-agent' },
      el('div', { class: 'agent' },
        avatar(part),
        el('div', {},
          el('div', { class: 'agent-head' },
            el('a', { class: 'agent-name', href: `?view=${state.view}&${VIEWS[state.view].kind}=${part.id}`, 'data-open': part.id }, part.name),
            part.title && part.title !== part.name ? el('span', { class: 'host' }, part.title) : null,
            state.category.length !== 1 && part.category.length === 1 ? categoryPill(part.category[0]) : null),
          el('div', { class: 'agent-from' }, part.companies.length > 1 ? `in ${part.home.company.name} and ${part.companies.length - 1} more` : `in ${part.home.company.name}`),
          part.description ? el('p', { class: 'agent-desc' }, part.description) : null))),
  },
  used: { label: 'Companies', sort: 'used', num: true, title: 'How many companies have this one', cell: part => numberCell('Companies', part.companies.length) },
  partSkills: { label: 'Skills', sort: 'linked', num: true, title: 'Skills this agent is given', cell: part => numberCell('Skills', part.skillParts.length) },
  partAgents: { label: 'Agents', sort: 'linked', num: true, title: 'Agents that are given this skill', cell: part => numberCell('Agents', part.agentParts.length) },
  growth: { label: 'Trending', sort: 'trending', num: true, title: 'Stars the source project gained since our earliest snapshot in the past month', cell: company => el('td', { class: 'num', 'data-label': 'Trending' }, growthCell(company)) },
  agents: { label: 'Agents', sort: 'agents', num: true, cell: company => numberCell('Agents', company.agents.length) },
  skills: { label: 'Skills', sort: 'skills', num: true, cell: company => numberCell('Skills', company.skills.length) },
  teams: { label: 'Teams', sort: 'teams', num: true, cell: company => numberCell('Teams', company.teams.length) },
  levels: {
    label: 'Levels',
    sort: 'levels',
    num: true,
    title: 'Levels in the org chart, and the most agents one lead manages directly',
    cell: company => el('td', { class: 'num', 'data-label': 'Levels' }, el('span', { class: 'stacked', title: `${plural(company.levels, 'level')}; one lead manages up to ${plural(company.span, 'agent')} directly` },
      whole.format(company.levels), el('small', {}, `up to ${whole.format(company.span)} per lead`))),
  },
  updated: { label: 'Updated', sort: 'updated', num: true, title: 'The last push to the project the company comes from', cell: company => el('td', { class: 'num', 'data-label': 'Updated' }, company.updated ? el('span', { title: longDate(company.updated) }, ageOf(company.updated)) : none()) },
}

const COLUMN_ORDERS = {
  companies: ['rank', 'company', 'stars', 'growth', 'agents', 'skills', 'teams', 'levels', 'updated'],
  agents: ['rank', 'part', 'stars', 'growth', 'partSkills', 'updated'],
  skills: ['rank', 'part', 'stars', 'growth', 'used', 'partAgents', 'updated'],
}
const columnsOf = () => COLUMN_ORDERS[state.view].filter(id => hasGrowth || id !== 'growth')

const sortBy = id => {
  const sort = sortsOf()[id]

  state.descending = state.sort === id ? !state.descending : Boolean(sort.descending)
  state.sort = id
  changed()
}

const renderHead = () => {
  $('head').replaceChildren(...columnsOf().map(id => {
    const column = COLUMNS[id]
    const label = typeof column.label === 'function' ? column.label() : column.label
    const classes = [column.num ? 'num' : '', `col-${id === 'part' ? 'company' : id}`].filter(Boolean).join(' ')

    if (column.static) return el('th', { scope: 'col', class: `${classes} static` }, label)

    const active = state.sort === column.sort

    return el('th', { scope: 'col', class: classes, title: column.title, 'aria-sort': active ? (state.descending ? 'descending' : 'ascending') : undefined },
      el('button', { type: 'button', onclick: () => sortBy(column.sort) }, label, el('span', { class: 'arrow', 'aria-hidden': 'true' }, active ? (state.descending ? '↓' : '↑') : '')))
  }))
}

const changed = () => {
  shown = PAGE
  render()
}

const toggle = (key, id) => {
  state[key] = state[key].includes(id) ? state[key].filter(one => one !== id) : [...state[key], id]
  changed()
}

const switchView = view => {
  state.view = view
  if (!(state.sort in sortsOf())) state.sort = DEFAULTS.sort
  state.descending = Boolean(sortsOf()[state.sort].descending ?? true)
  changed()
}

const renderGroups = () => {
  const filter = filterOf()
  const tab = view => el('button', { class: 'group-tab', type: 'button', 'aria-pressed': String(state.view === view), onclick: () => switchView(view) },
    VIEWS[view].label, el('small', {}, whole.format(VIEWS[view].items.filter(item => matches(item, filter)).length)))

  $('groups').replaceChildren(...Object.keys(VIEWS).map(tab))
}

const openFacets = new Set()
const FACET_LIMIT = 6

const facetItem = ({ checked, label, count, onclick, mark, radio, keep }) => el('button', {
  class: 'facet-item',
  type: 'button',
  role: radio ? 'radio' : 'checkbox',
  'aria-checked': String(checked),
  disabled: !checked && !count && !keep,
  onclick,
}, el('span', { class: radio ? 'tick radio' : 'tick', 'aria-hidden': 'true' }), mark ?? null, el('span', { class: 'facet-label' }, label), el('small', {}, whole.format(count ?? 0)))

const facetSection = (id, title, items, { radio = false, hint } = {}) => {
  const visible = items.filter(item => item.keep || item.checked || item.count > 0)

  if (visible.length === 0) return null

  const open = openFacets.has(id) || visible.length <= FACET_LIMIT + 2
  const listed = open ? visible : visible.filter((item, index) => index < FACET_LIMIT || item.checked)

  return el('section', { class: 'facet' },
    el('h3', { id: `facet-${id}` }, title),
    hint ? el('p', { class: 'facet-hint' }, hint) : null,
    el('div', { class: 'facet-items', role: radio ? 'radiogroup' : 'group', 'aria-labelledby': `facet-${id}` }, listed.map(item => facetItem({ ...item, radio }))),
    visible.length > FACET_LIMIT + 2 ? el('button', {
      class: 'facet-more',
      type: 'button',
      'aria-expanded': String(open),
      onclick: () => {
        if (open) openFacets.delete(id)
        else openFacets.add(id)
        renderFacets()
      },
    }, open ? 'See fewer' : `See all ${visible.length}`) : null)
}

const radioSteps = (key, steps, anyLabel, counts) => [
  { label: anyLabel, checked: state[key] === 'any', count: counts.get('*'), keep: true, onclick: () => { state[key] = 'any'; changed() } },
  ...steps.map(step => ({ label: step.label, checked: state[key] === step.id, count: counts.get(step.id), onclick: () => { state[key] = state[key] === step.id ? 'any' : step.id; changed() } })),
]

const renderFacets = () => {
  const categoryCounts = countBy('category', company => company.category)
  const sourceCounts = countBy('source', company => company.sourceKind)
  const forCompanies = (skip, key) => (state.view === 'companies' ? countBy(skip, key) : new Map())
  const sizeCounts = forCompanies('size', sizeOf)
  const structureCounts = forCompanies('structure', company => company.structure)
  const teamCounts = forCompanies('teams', company => (company.teams.length > 0 ? 'yes' : null))
  const keyCounts = forCompanies('keys', company => (company.needsKeys ? null : 'none'))
  const starCounts = countBy('stars', starStepsOf)
  const updatedCounts = countBy('updated', updatedStepsOf)
  const licenseCounts = countBy('license', company => company.license || null)
  const licenses = [...licenseCounts.keys()].filter(license => license !== '*').sort((a, b) => licenseCounts.get(b) - licenseCounts.get(a) || a.localeCompare(b))
  const dot = color => el('span', { class: 'facet-dot', style: `background: ${color}`, 'aria-hidden': 'true' })

  $('facet-list').replaceChildren(...[
    facetSection('category', 'Category', categories.map(category => ({
      label: plainLabel(category.id), mark: dot(CATEGORY_COLORS[category.id] ?? 'var(--muted)'), checked: state.category.includes(category.id), count: categoryCounts.get(category.id), onclick: () => toggle('category', category.id),
    }))),
    facetSection('source', 'Source', SOURCES.map(source => ({
      label: source.label, checked: state.source.includes(source.id), count: sourceCounts.get(source.id), onclick: () => toggle('source', source.id),
    })), { hint: state.view === 'companies' ? 'Community companies are found on GitHub and not reviewed by hand' : 'Where the companies that have it come from' }),
    state.view === 'companies' ? facetSection('size', 'Size', radioSteps('size', SIZES, 'Any size', sizeCounts), { radio: true }) : null,
    state.view === 'companies' ? facetSection('structure', 'Structure', radioSteps('structure', STRUCTURES, 'Any structure', structureCounts), { radio: true, hint: el('a', { href: 'structures/' }, 'What the shapes mean') }) : null,
    state.view === 'companies' ? facetSection('more', 'Must have', [
      { label: 'Teams', checked: state.teams, count: teamCounts.get('yes'), onclick: () => { state.teams = !state.teams; changed() } },
      { label: 'Runs without keys', checked: state.keys, count: keyCounts.get('none'), onclick: () => { state.keys = !state.keys; changed() } },
    ], { hint: 'Keys are tokens such as GH_TOKEN or an API key that a company needs before its agents can run' }) : null,
    facetSection('stars', 'Stars', radioSteps('stars', STAR_STEPS.map(step => ({ id: String(step), label: `${compact.format(step)}+` })), 'Any', starCounts), { radio: true }),
    facetSection('updated', 'Updated', radioSteps('updated', UPDATED_STEPS, 'Any time', updatedCounts), { radio: true }),
    facetSection('license', 'License', licenses.map(license => ({
      label: license, checked: state.license.includes(license), count: licenseCounts.get(license), onclick: () => toggle('license', license),
    }))),
  ].filter(Boolean))
}

const activeFilters = () => [
  ...state.category.map(id => ({ label: plainLabel(id), clear: () => toggle('category', id) })),
  ...state.source.map(id => ({ label: SOURCES.find(source => source.id === id)?.label ?? id, clear: () => toggle('source', id) })),
  ...(state.view !== 'companies' ? [] : [
    state.size !== 'any' ? { label: SIZES.find(size => size.id === state.size).label, clear: () => { state.size = 'any'; changed() } } : null,
    state.structure !== 'any' ? { label: STRUCTURES.find(structure => structure.id === state.structure).label, clear: () => { state.structure = 'any'; changed() } } : null,
    state.teams ? { label: 'With teams', clear: () => { state.teams = false; changed() } } : null,
    state.keys ? { label: 'Runs without keys', clear: () => { state.keys = false; changed() } } : null,
  ]),
  state.stars !== 'any' ? { label: `${compact.format(Number(state.stars))}+ stars`, clear: () => { state.stars = 'any'; changed() } } : null,
  state.updated !== 'any' ? { label: `Updated ${UPDATED_STEPS.find(step => step.id === state.updated).label.toLowerCase()}`, clear: () => { state.updated = 'any'; changed() } } : null,
  ...state.license.map(license => ({ label: license, clear: () => toggle('license', license) })),
].filter(Boolean)

const renderActive = () => {
  const active = activeFilters()

  $('active').replaceChildren(...active.map(filter => el('button', { class: 'chip', type: 'button', onclick: filter.clear, 'aria-label': `Remove filter ${filter.label}` },
    filter.label, el('span', { 'aria-hidden': 'true' }, '×'))),
  ...(active.length > 1 ? [el('button', { class: 'text-button', type: 'button', onclick: reset }, 'Clear all')] : []))
  $('filter-count').textContent = active.length > 0 ? String(active.length) : ''
}

const renderSort = () => {
  $('sort').replaceChildren(...Object.entries(sortsOf()).map(([id, sort]) => el('option', { value: id }, sort.label)))
  $('sort').value = state.sort
}

const isFiltered = () => state.query !== '' || activeFilters().length > 0

const reset = () => {
  Object.assign(state, DEFAULTS, { view: state.view, open: state.open, openKind: state.openKind })
  $('search').value = ''
  changed()
}

const emptyRow = count => el('tr', {}, el('td', { class: 'empty', colspan: String(count) },
  el('h2', {}, `No ${VIEWS[state.view].kind} matches all of this`),
  el('p', {}, 'Try fewer words or clear the filters.'),
  el('button', { class: 'button primary', type: 'button', onclick: reset }, 'Clear filters')))

let list = []
let matched = 0
const flipped = new Set()
let collapsed = localStorage.getItem('collapse-groups') === '1'

// An agent belongs to one company and a skill's stars to its repository, so the list shows one group per company or repository.
const GROUP_KEYS = { agents: part => part.home.company.id, skills: part => sourceOf(part)?.repo ?? part.home.company.repo }
const groupTotals = Object.fromEntries(Object.entries(GROUP_KEYS).map(([view, keyOf]) => [view, VIEWS[view].items.reduce((totals, item) => totals.set(keyOf(item), (totals.get(keyOf(item)) ?? 0) + 1), new Map())]))
const PER_ITEM = new Set(['used', 'partSkills', 'partAgents'])

const groupItems = items => {
  const keyOf = GROUP_KEYS[state.view]

  if (!keyOf) return items

  const byKey = new Map()

  for (const item of items) {
    const key = keyOf(item)

    if (!byKey.has(key)) byKey.set(key, { id: key, lead: item, members: [] })
    byKey.get(key).members.push(item)
  }

  return [...byKey.values()].map(group => {
    if (state.view === 'agents') group.members.sort((a, b) => orgRankOf(a) - orgRankOf(b))

    return group.members.length === 1 ? group.lead : group
  })
}

const orgRankOf = part => orgRank.get(`${part.home.company.id}/${part.home.item.slug}`)

const isExpanded = group => flipped.has(group.id) === collapsed

const groupCell = group => {
  const { lead, members } = group
  const open = isExpanded(group)
  const total = groupTotals[state.view].get(group.id)
  const company = lead.home.company
  const byCompany = state.view === 'agents'
  const title = byCompany ? company.name : group.id
  const inCompanies = unique(members.flatMap(member => member.companies))
  const names = members.slice(0, 4).map(member => member.name).join(', ')

  return el('td', { class: 'cell-agent' },
    el('div', { class: 'agent' },
      avatar(byCompany ? company : { name: title.split('/').at(-1) }),
      el('div', {},
        el('div', { class: 'agent-head' },
          el('span', { class: 'agent-name' }, title),
          state.category.length !== 1 ? categoryPill(company.category) : null),
        el('div', { class: 'agent-from' }, byCompany ? fromLine(company) : `in ${inCompanies[0].name}${inCompanies.length > 1 ? ` and ${inCompanies.length - 1} more` : ''}`),
        el('p', { class: 'agent-desc' }, `${names}${members.length > 4 ? ` and ${members.length - 4} more` : ''}`),
        el('button', { class: 'bundle-toggle', type: 'button', 'aria-expanded': String(open) },
          `${open ? 'Hide' : 'Show'} ${plural(members.length, VIEWS[state.view].kind)}${members.length < total ? ` (${total - members.length} filtered out)` : ''}`))))
}

const itemRow = (item, columns, index) => el('tr', { 'data-id': item.id, class: state.open === item.id ? 'is-open' : undefined }, columns.map(id => COLUMNS[id].cell(item, index)))

const groupRows = (group, columns, index) => {
  const head = el('tr', { 'data-group': group.id, 'data-open': String(isExpanded(group)), class: 'bundle' }, columns.map(id => {
    if (id === 'part') return groupCell(group)
    if (PER_ITEM.has(id)) return el('td', { class: 'num' })

    return COLUMNS[id].cell(group.lead, index)
  }))

  if (!isExpanded(group)) return [head]

  return [head, ...group.members.map(member => {
    const cell = COLUMNS.part.cell(member)

    cell.colSpan = columns.length - 1

    return el('tr', { 'data-id': member.id, class: `member${state.open === member.id ? ' is-open' : ''}` }, el('td', { class: 'rank' }), cell)
  })]
}

const renderRows = () => {
  const columns = columnsOf()
  const rows = list.slice(0, shown).flatMap((item, index) => (item.members ? groupRows(item, columns, index) : [itemRow(item, columns, index)]))

  $('rows').replaceChildren(...(rows.length > 0 ? rows : [emptyRow(columns.length)]))
  $('collapse-pick').hidden = !list.slice(0, shown).some(item => item.members)
  $('collapse').checked = collapsed

  const left = list.length - shown

  $('more').hidden = left <= 0
  $('more').textContent = `Show ${Math.min(PAGE, left)} more of ${whole.format(left)}`
}

const syncUrl = () => {
  const params = new URLSearchParams()

  if (state.view !== 'companies') params.set('view', state.view)
  if (state.category.length > 0) params.set('category', state.category.join(','))
  if (state.query) params.set('q', state.query)
  if (state.source.length > 0) params.set('source', state.source.join(','))
  if (state.size !== DEFAULTS.size) params.set('size', state.size)
  if (state.structure !== DEFAULTS.structure) params.set('structure', state.structure)
  if (state.teams) params.set('teams', 'yes')
  if (state.keys) params.set('keys', 'none')
  if (state.stars !== DEFAULTS.stars) params.set('stars', state.stars)
  if (state.updated !== DEFAULTS.updated) params.set('updated', state.updated)
  if (state.license.length > 0) params.set('license', state.license.join(','))
  const sort = sortsOf()[state.sort]

  if (state.sort !== DEFAULTS.sort || (sort.value && state.descending !== Boolean(sort.descending))) params.set('sort', `${state.descending && sort.value ? '-' : ''}${state.sort}`)
  if (state.open) params.set(state.openKind, state.open)

  const query = params.toString().replaceAll('%2C', ',')

  return `${location.pathname}${query ? `?${query}` : ''}`
}

const render = () => {
  const filter = filterOf()

  const items = VIEWS[state.view].items.filter(company => matches(company, filter)).sort(sorter())

  if (filter.words.length > 0 && (state.sort === 'popular' || state.sort === 'trending')) items.sort((a, b) => relevance(a, filter.words) - relevance(b, filter.words))
  matched = items.length
  list = groupItems(items)
  renderGroups()
  renderFacets()
  renderActive()
  renderSort()
  renderHead()
  renderRows()
  $('kind-note').textContent = state.view === 'companies' && state.category.length === 1 ? `${plainLabel(state.category[0])}: ${categoryOf[state.category[0]].description}.` : VIEWS[state.view].note
  $('facets-done').textContent = `Show ${whole.format(matched)} ${matched === 1 ? 'result' : 'results'}`
  $('count').title = `${whole.format(matched)} of ${countText(VIEWS[state.view].items.length)}${matched > list.length ? ` in ${whole.format(list.length)} ${state.view === 'agents' ? 'companies' : 'repositories'}` : ''}${state.sort !== DEFAULTS.sort ? `, by ${sortsOf()[state.sort].label.toLowerCase()}` : ''}`
  $('count').replaceChildren(el('strong', {}, whole.format(matched)), ` ${countText(matched).split(' ').slice(1).join(' ')}`)

  $('reset').hidden = !isFiltered()
  history.replaceState(history.state, '', syncUrl())
}

const copyButton = text => el('button', {
  class: 'copy',
  type: 'button',
  onclick: async event => {
    const button = event.currentTarget

    try {
      await navigator.clipboard.writeText(text)
      button.textContent = 'Copied'
      button.classList.add('done')
    } catch {
      button.textContent = 'Ctrl+C'
    }

    setTimeout(() => {
      button.textContent = 'Copy'
      button.classList.remove('done')
    }, 1600)
  },
}, 'Copy')

const codeBlock = (label, command) => el('div', {},
  label ? el('p', { class: 'step-label' }, label) : null,
  el('div', { class: 'code' }, el('code', {}, command), copyButton(command)))

const stat = (label, value, sub) => el('div', { class: 'stat' }, el('dt', {}, label), el('dd', {}, value ?? '—', sub ? el('small', {}, ` ${sub}`) : null))

const openItem = (kind, id) => {
  state.openKind = kind
  state.open = id
  history.pushState({ drawer: true }, '', syncUrl())
  showDrawer()
}

const openCompany = id => openItem('company', id)

const ORG_DEPTH = 2
const ORG_WIDTH = 8

const orgTree = (nodes, depth = 0) => el('ul', { class: 'org-mini' }, nodes.slice(0, ORG_WIDTH).map(node => el('li', {},
  el('span', { class: 'org-who' }, el('b', {}, node.name), node.title && node.title !== node.name ? el('small', {}, node.title) : null,
    node.reports.length > 0 && depth + 1 >= ORG_DEPTH ? el('em', {}, `${reportsBelow(node) - 1} below`) : null),
  node.reports.length > 0 && depth + 1 < ORG_DEPTH ? orgTree(node.reports, depth + 1) : null)),
nodes.length > ORG_WIDTH ? el('li', { class: 'org-rest' }, `and ${nodes.length - ORG_WIDTH} more`) : null)

const relatedButton = company => el('button', { type: 'button', onclick: () => openCompany(company.id) },
  avatar(company), el('span', {}, el('b', {}, company.name), el('span', {}, `${plural(company.agents.length, 'agent')}${company.stars >= 0 ? ` · ★ ${compact.format(company.stars)}` : ''}`)))

const renderDrawer = company => {
  const source = company.source
  const growth = source?.growth
  const required = company.inputs.filter(input => input.required)
  const optional = company.inputs.filter(input => !input.required)
  const related = companies.filter(one => one.category === company.category && one !== company).sort((a, b) => b.stars - a.stars).slice(0, 4)
  const links = [
    ['Full page with org chart', `companies/${company.id}/`],
    ['Package', packageUrl(company)],
    source ? [source.repo === company.repo ? 'Repository' : 'Source project', `https://github.com/${source.repo}`] : null,
    company.licenseUrl ? [`License ${company.license}`, company.licenseUrl] : null,
  ].filter(Boolean)

  return [
    el('header', { class: 'd-head' },
      avatar(company),
      el('div', {},
        categoryPill(company.category),
        el('h2', { id: 'drawer-title' }, company.name),
        el('div', { class: 'd-sub' }, fromLine(company))),
      el('button', { class: 'd-close', type: 'button', 'aria-label': 'Close', onclick: closeDrawer },
        el('span', { 'aria-hidden': 'true', style: 'font-size:20px;line-height:1' }, '×'))),
    el('div', { class: 'd-body' },
      el('div', {},
        el('p', { class: 'd-desc' }, company.description),
        el('div', { class: 'd-tags' },
          el('span', { class: 'host', style: 'border-style:dashed' }, company.community ? 'Community, not reviewed by hand' : 'Paperclip catalog'),
          company.authors.length > 0 ? el('span', { class: 'host' }, `by ${company.authors.join(', ')}`) : null)),
      el('section', { class: 'd-section' }, el('h3', {}, 'Import'),
        el('div', { class: 'steps' },
          codeBlock('Start Paperclip, then import the company into it', installOf(company)),
          codeBlock('Or preview it first', `${installOf(company)} --dry-run`)),
        el('p', { class: 'note' }, `Imports as a dry run on Paperclip ${paperclipVersion}, checked ${longDate(checkedAt)}${company.checkWarnings > 0 ? `, with ${plural(company.checkWarnings, 'warning')}` : ''}. Not a security audit.`)),
      company.goals.length > 0 ? el('section', { class: 'd-section' }, el('h3', {}, 'What it is for'), el('ul', { class: 'goals-mini' }, company.goals.map(goal => el('li', {}, goal)))) : null,
      company.inputs.length > 0 ? el('section', { class: 'd-section' }, el('h3', {}, 'What you provide'),
        el('div', { class: 'd-tags' },
          required.map(input => el('span', { class: 'flag', title: 'Required' }, input.key)),
          optional.map(input => el('span', { class: 'host', title: 'Optional' }, input.key)))) : null,
      el('section', { class: 'd-section' }, el('h3', { class: 'd-numbers' }, 'Numbers', source ? liveBadge() : null),
        el('dl', { class: 'stats' },
          stat('Stars', company.stars >= 0 ? el('span', { 'data-stars': source.repo, 'data-format': 'whole' }, el('span', {}, whole.format(company.stars))) : null),
          stat('Growth', growth ? `${growth.gained >= 0 ? '+' : ''}${whole.format(growth.gained)}` : null, growth ? `since ${shortDate(growth.since)}` : null),
          stat('Forks', company.forks >= 0 ? whole.format(company.forks) : null),
          stat('Agents', whole.format(company.agents.length)),
          stat('Skills', whole.format(company.skills.length)),
          stat('Teams', whole.format(company.teams.length)),
          stat('Levels', String(company.levels), 'in the org chart'),
          stat('Per lead', `up to ${whole.format(company.span)}`, 'directly'),
          stat('License', company.license || null),
          stat('Package updated', company.updatedAt ? ageOf(company.updatedAt) : null),
          stat('Source updated', company.updated ? ageOf(company.updated) : null))),
      el('section', { class: 'd-section' }, el('h3', {}, 'Org chart'),
        el('p', { class: 'note' }, `${structureOf(company.levels).label}: ${structureOf(company.levels).summary.toLowerCase()} `, el('a', { href: `structures/#${company.structure}` }, 'What this shape means')),
        orgTree(orgOf(company.agents)),
        el('p', { class: 'note' }, el('a', { href: `companies/${company.id}/` }, 'See the full org chart, teams and skills'))),
      company.skills.length > 0 ? el('section', { class: 'd-section' }, el('h3', {}, 'Skills'),
        pickList('skill', unique(company.skills.map(skill => skillAt.get(`${company.id}/${skill.slug}`))))) : null,
      el('section', { class: 'd-section' }, el('h3', {}, 'Links'), el('div', { class: 'links' }, links.map(([label, href]) => el('a', { href, rel: 'noopener', target: href.startsWith('http') ? '_blank' : undefined }, label, el('span', { 'aria-hidden': 'true' }, href.startsWith('http') ? '↗' : '→'))))),
      related.length > 0 ? el('section', { class: 'd-section' }, el('h3', {}, `More in ${plainLabel(company.category)}`), el('div', { class: 'related' }, related.map(relatedButton))) : null),
  ]
}

const PICK_LIMIT = 12

// Agents and skills point at each other, so each drawer offers the other kind as one-click picks.
function pickList(kind, items) {
  const names = items.map(item => item.name)
  // Two different files can share a name, so a repeated name says which company it is from.
  const pick = item => el('button', { type: 'button', class: 'pick', onclick: () => openItem(kind, item.id) },
    item.name, names.indexOf(item.name) !== names.lastIndexOf(item.name) ? el('small', {}, ` · ${item.home.company.name}`) : null)
  const open = el('div', { class: 'picks' }, items.slice(0, PICK_LIMIT).map(pick))

  if (items.length > PICK_LIMIT) {
    open.append(el('button', { type: 'button', class: 'pick more', onclick: event => event.currentTarget.replaceWith(...items.slice(PICK_LIMIT).map(pick)) }, `and ${items.length - PICK_LIMIT} more`))
  }

  return open
}

const fileUrl = (kind, { company, item }, folder = false) => `https://github.com/${company.repo}/${folder ? 'tree' : 'blob'}/${company.commit}/${company.path === '.' ? '' : `${company.path}/`}${kind}s/${item.slug}${folder ? '' : `/${kind === 'agent' ? 'AGENTS' : 'SKILL'}.md`}`

const renderPartDrawer = (kind, part) => {
  const { company, item } = part.home
  const source = company.source
  const boss = kind === 'agent' && item.reportsTo ? company.agents.find(agent => agent.slug === item.reportsTo) : null
  const leads = kind === 'agent' ? company.agents.filter(agent => agent.reportsTo === item.slug).length : 0
  const linked = kind === 'agent' ? part.skillParts : part.agentParts
  const links = [
    [kind === 'agent' ? 'AGENTS.md' : 'SKILL.md', fileUrl(kind, part.home)],
    ['Folder', fileUrl(kind, part.home, true)],
    [`${company.name}, full page`, `companies/${company.id}/`],
  ]

  return [
    el('header', { class: 'd-head' },
      avatar(part),
      el('div', {},
        el('span', { class: 'kind-pill', style: `--k: ${kind === 'agent' ? 'var(--k-role)' : 'var(--k-tool)'}` }, kind === 'agent' ? 'Agent' : 'Skill'),
        el('h2', { id: 'drawer-title' }, part.name),
        el('div', { class: 'd-sub' }, part.title && part.title !== part.name ? part.title : `${kind}s/${item.slug}`)),
      el('button', { class: 'd-close', type: 'button', 'aria-label': 'Close', onclick: closeDrawer },
        el('span', { 'aria-hidden': 'true', style: 'font-size:20px;line-height:1' }, '×'))),
    el('div', { class: 'd-body' },
      el('div', {},
        el('p', { class: 'd-desc' }, part.description || `${part.name} has no description in its file.`),
        el('div', { class: 'd-tags' },
          el('span', { class: 'host', style: 'border-style:dashed' }, `In ${countText(part.companies.length, 'companies')}`),
          part.companies.length > 1 ? el('span', { class: 'host' }, 'The same file in each') : null)),
      kind === 'agent'
        ? el('section', { class: 'd-section' }, el('h3', {}, 'Add it to your company'),
          el('div', { class: 'steps' },
            codeBlock('Start Paperclip, then add this one agent to a company you have', `${installOf(company)} --target existing --agents ${item.slug}`),
            codeBlock('Or preview it first', `${installOf(company)} --target existing --agents ${item.slug} --dry-run`)),
          el('p', { class: 'note' }, `Uses the --target and --agents options of companies.sh. The import test here covers ${company.name} as a whole, not this agent on its own.`))
        : el('section', { class: 'd-section' }, el('h3', {}, 'Use it'),
          el('p', { class: 'note' }, 'It comes along when you import one of the companies below with ', el('code', {}, '--include company,agents,skills'), '. To use it on its own, copy its folder into the skills folder of your own company package.')),
      kind === 'agent' && (boss || leads > 0) ? el('section', { class: 'd-section' }, el('h3', {}, `In the org chart of ${company.name}`),
        el('dl', { class: 'stats' },
          stat('Reports to', boss ? boss.name : null),
          stat('Leads', leads > 0 ? plural(leads, 'agent') : null, leads > 0 ? 'directly' : null))) : null,
      linked.length > 0 ? el('section', { class: 'd-section' }, el('h3', {}, kind === 'agent' ? 'Skills it is given' : 'Agents given this skill'), pickList(kind === 'agent' ? 'skill' : 'agent', linked)) : null,
      el('section', { class: 'd-section' }, el('h3', { class: 'd-numbers' }, 'Numbers', source ? liveBadge() : null),
        el('dl', { class: 'stats' },
          stat('Companies', whole.format(part.companies.length)),
          stat('Stars', part.stars >= 0 ? el('span', { 'data-stars': source.repo, 'data-format': 'whole' }, el('span', {}, whole.format(part.stars))) : null, part.companies.length > 1 ? 'of the top one' : null),
          stat('Growth', source?.growth ? `${source.growth.gained >= 0 ? '+' : ''}${whole.format(source.growth.gained)}` : null, source?.growth ? `since ${shortDate(source.growth.since)}` : null),
          stat('License', part.license.join(', ') || null),
          stat('Source updated', part.updated ? ageOf(part.updated) : null))),
      el('section', { class: 'd-section' }, el('h3', {}, part.companies.length === 1 ? 'In this company' : 'In these companies'), el('div', { class: 'related' }, part.companies.slice(0, 8).map(relatedButton)),
        part.companies.length > 8 ? el('p', { class: 'facet-hint' }, `and ${part.companies.length - 8} more`) : null),
      el('section', { class: 'd-section' }, el('h3', {}, 'Links'), el('div', { class: 'links' }, links.map(([label, href]) => el('a', { href, rel: 'noopener', target: href.startsWith('http') ? '_blank' : undefined }, label, el('span', { 'aria-hidden': 'true' }, href.startsWith('http') ? '↗' : '→')))))),
  ]
}

const drawerOf = item => (state.openKind === 'company' ? renderDrawer(item) : renderPartDrawer(state.openKind, item))

const TITLE = document.title
let returnFocus = null

const showDrawer = () => {
  const company = lookup(state.openKind, state.open)
  const drawer = $('drawer')

  if (!company) {
    hideDrawer()
    return
  }

  if (drawer.hidden) returnFocus = document.activeElement
  drawer.replaceChildren(...drawerOf(company))
  drawer.scrollTop = 0
  drawer.hidden = false
  $('scrim').hidden = false
  document.body.style.overflow = 'hidden'
  requestAnimationFrame(() => {
    drawer.classList.add('is-in')
    $('scrim').classList.add('is-in')
  })
  drawer.focus({ preventScroll: true })
  document.title = `${company.name} · Awesome Paperclip Companies`

  for (const row of document.querySelectorAll('#rows tr')) row.classList.toggle('is-open', row.dataset.id === company.id)
}

const hideDrawer = () => {
  const drawer = $('drawer')

  drawer.classList.remove('is-in')
  $('scrim').classList.remove('is-in')
  document.body.style.overflow = ''
  document.title = TITLE
  for (const row of document.querySelectorAll('#rows tr.is-open')) row.classList.remove('is-open')
  setTimeout(() => {
    if (!drawer.classList.contains('is-in')) {
      drawer.hidden = true
      $('scrim').hidden = true
    }
  }, 220)
  returnFocus?.focus?.({ preventScroll: true })
  returnFocus = null
}

function closeDrawer() {
  if (history.state?.drawer) {
    history.back()
    return
  }

  state.open = null
  history.replaceState(null, '', syncUrl())
  hideDrawer()
}

const readUrl = () => {
  const params = new URLSearchParams(location.search)
  const sort = params.get('sort') ?? ''
  const id = sort.replace(/^-/, '')
  const listOf = (name, valid) => [...new Set((params.get(name) ?? '').split(',').filter(Boolean).filter(valid))]

  Object.assign(state, DEFAULTS, { view: 'companies', open: null, openKind: 'company' })
  if (params.get('view') in VIEWS) state.view = params.get('view')
  state.category = listOf('category', one => one in categoryOf)
  state.source = listOf('source', one => SOURCES.some(source => source.id === one))
  state.license = listOf('license', one => companies.some(company => company.license === one))
  if (SIZES.some(size => size.id === params.get('size'))) state.size = params.get('size')
  if (STRUCTURES.some(structure => structure.id === params.get('structure'))) state.structure = params.get('structure')
  state.teams = params.get('teams') === 'yes'
  state.keys = params.get('keys') === 'none'
  if (STAR_STEPS.map(String).includes(params.get('stars'))) state.stars = params.get('stars')
  if (UPDATED_STEPS.some(step => step.id === params.get('updated'))) state.updated = params.get('updated')
  state.query = params.get('q') ?? ''

  if (id in sortsOf()) {
    state.sort = id
    state.descending = sortsOf()[id].value ? sort.startsWith('-') : true
  }

  for (const kind of Object.keys(KINDS)) {
    if (lookup(kind, params.get(kind))) Object.assign(state, { open: params.get(kind), openKind: kind })
  }
  $('search').value = state.query
}

const LIVE_EVERY = 5 * 60_000
const LIVE_FRESH = 3 * 3_600_000
const live = { at: null, checked: Date.now() }
const flashes = new Map()
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches

const agoOf = date => {
  const minutes = Math.round((Date.now() - new Date(date).getTime()) / 60_000)

  if (minutes < 1) return 'just now'
  if (minutes < 60) return relative.format(-minutes, 'minute')

  return relative.format(-Math.round(minutes / 60), 'hour')
}

const applyRepo = (name, next) => {
  const group = byRepo.get(name)
  const source = group?.[0].source

  if (!source) return false

  const fresh = Object.fromEntries(Object.entries(next).filter(([key, value]) => value !== undefined && value !== null && source[key] !== value))

  if (Object.keys(fresh).length === 0) return false
  if ('stars' in fresh) flashes.set(name, { from: flashes.get(name)?.from ?? source.stars, to: fresh.stars })

  for (const company of group) {
    // Growth counts from a fixed snapshot, so it moves with the stars.
    if ('stars' in fresh && company.source.growth) company.source.growth = { ...company.source.growth, gained: company.source.growth.gained + fresh.stars - company.source.stars }
    Object.assign(company.source, fresh)
    deriveNumbers(company)
  }

  return true
}

const applyLive = file => {
  if (!file?.at || (live.at && file.at <= live.at)) return []

  live.at = file.at

  return Object.entries(file.repos)
    .filter(([name, [stars, forks, issues, pushedAt]]) => applyRepo(name, { stars, forks, issues, pushedAt }))
    .map(([name]) => name)
}

const tween = (node, from, to, format) => {
  const start = performance.now()
  const step = now => {
    const progress = Math.min(1, (now - start) / 1400)

    node.textContent = format(Math.round(from + (to - from) * (1 - (1 - progress) ** 3)))
    if (progress < 1) requestAnimationFrame(step)
  }

  requestAnimationFrame(step)
}

const showFlashes = () => {
  for (const [name, { from, to }] of flashes) {
    for (const cell of document.querySelectorAll(`[data-stars="${CSS.escape(name)}"]`)) {
      const format = cell.dataset.format === 'whole' ? whole.format : compact.format
      const delta = el('span', { class: `delta ${to >= from ? 'up' : 'down'}`, 'aria-hidden': 'true' }, `${to >= from ? '+' : '−'}${whole.format(Math.abs(to - from))}`)
      const number = cell.firstElementChild ?? cell

      cell.classList.remove('flash')
      void cell.offsetWidth
      cell.classList.add('flash')
      cell.append(delta)
      setTimeout(() => delta.remove(), 4000)
      if (motion) tween(number, from, to, format)
    }
  }

  flashes.clear()
}

const refreshViews = names => {
  if (names.length === 0) return

  for (const part of parts) derivePart(part)
  renderRows()

  const company = lookup(state.openKind, state.open)
  const drawer = $('drawer')

  if (company && !drawer.hidden && names.includes(sourceOf(company)?.repo)) {
    const top = drawer.scrollTop

    drawer.replaceChildren(...drawerOf(company))
    drawer.scrollTop = top
  }

  showFlashes()
}

const renderLive = () => {
  const fresh = live.at && Date.now() - Date.parse(live.at) < LIVE_FRESH
  const tally = `${companiesText(companies.length)}, import-tested ${longDate(checkedAt)} on Paperclip ${paperclipVersion}`

  $('eyebrow').title = fresh ? `Stars from ${agoOf(live.at)}. ${tally}` : `Updated ${longDate(fetchedAt)}. ${tally}`
  $('eyebrow').replaceChildren(
    el('span', { class: fresh ? 'dot is-live' : 'dot', 'aria-hidden': 'true' }),
    ...(fresh ? [el('strong', { class: 'live-word' }, 'Live'), el('span', { class: 'ago' }, ` · ${agoOf(live.at)}`)] : [el('span', { class: 'ago' }, `Tested ${longDate(checkedAt)}`)]))
}

const pollLive = async () => {
  live.checked = Date.now()
  refreshViews(applyLive(await liveFile()))
  renderLive()
}

function liveBadge() {
  return el('span', { class: 'live-badge' }, live.at ? `Snapshot ${agoOf(live.at)}` : `Snapshot from ${longDate(fetchedAt)}`)
}

setupTheme()

applyLive(firstLive)
for (const part of parts) derivePart(part)
flashes.clear()
renderLive()
$('generated').textContent = `Data from ${longDate(fetchedAt)}.`

$('search').addEventListener('input', event => {
  state.query = event.target.value.trim()
  changed()
})

$('sort').addEventListener('change', event => {
  state.sort = event.target.value
  state.descending = Boolean(sortsOf()[state.sort].descending ?? true)
  changed()
})

$('reset').addEventListener('click', reset)

const showFacets = open => {
  $('facets').classList.toggle('is-open', open)
  $('facets-scrim').hidden = !open
  $('facets-open').setAttribute('aria-expanded', String(open))
  requestAnimationFrame(() => $('facets-scrim').classList.toggle('is-in', open))
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) $('facets-close').focus()
  else $('facets-open').focus({ preventScroll: true })
}

$('facets-open').addEventListener('click', () => showFacets(true))
for (const id of ['facets-close', 'facets-done', 'facets-scrim']) $(id).addEventListener('click', () => showFacets(false))

$('more').addEventListener('click', () => {
  shown += PAGE
  renderRows()
})

$('rows').addEventListener('click', event => {
  const head = event.target.closest('tr[data-group]')

  if (head && !event.target.closest('a')) {
    if (flipped.has(head.dataset.group)) flipped.delete(head.dataset.group)
    else flipped.add(head.dataset.group)
    renderRows()
    return
  }

  const link = event.target.closest('a[data-open]')

  if (link && (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1)) return

  const row = event.target.closest('tr[data-id]')

  if (!row || (event.target.closest('a') && !link)) return

  event.preventDefault()
  openItem(VIEWS[state.view].kind, row.dataset.id)
})

$('scrim').addEventListener('click', closeDrawer)

$('collapse').addEventListener('change', event => {
  collapsed = event.target.checked
  localStorage.setItem('collapse-groups', collapsed ? '1' : '0')
  flipped.clear()
  renderRows()
})

addEventListener('popstate', () => {
  readUrl()
  render()
  if (state.open) showDrawer()
  else if (!$('drawer').hidden) hideDrawer()
})

addEventListener('keydown', event => {
  const drawerOpen = !$('drawer').hidden

  if (event.key === 'Escape' && $('facets').classList.contains('is-open')) {
    showFacets(false)
    return
  }

  if (event.key === 'Escape' && drawerOpen) {
    event.preventDefault()
    closeDrawer()
    return
  }

  if (event.key === 'Tab' && drawerOpen) {
    const focusable = [...$('drawer').querySelectorAll('a[href], button:not([disabled])')]
    const [first, last] = [focusable[0], focusable.at(-1)]

    if (event.shiftKey && (document.activeElement === first || document.activeElement === $('drawer'))) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }

    return
  }

  if (event.key === '/' && !drawerOpen && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    event.preventDefault()
    $('search').focus()
    $('search').select()
  }
})

new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting) && shown < list.length && shown < PAGE * 6) {
    shown += PAGE
    renderRows()
  }
}, { rootMargin: '600px' }).observe($('more'))

setInterval(() => {
  if (document.visibilityState === 'visible') pollLive()
}, LIVE_EVERY)
setInterval(renderLive, 30_000)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && Date.now() - live.checked > LIVE_EVERY) pollLive()
})

readUrl()
render()
if (state.open) showDrawer()
