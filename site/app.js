import { compact, hueOf, initialsOf } from './shared.js'
import { setupTheme } from './theme.js'

const SIZES = {
  all: () => true,
  small: agents => agents <= 10,
  medium: agents => agents > 10 && agents <= 50,
  large: agents => agents > 50,
}

const SOURCES = {
  all: () => true,
  catalog: community => !community,
  community: community => community,
}

const DEFAULTS = { category: 'all', query: '', size: 'all', source: 'all', withTeams: false, sort: 'stars', descending: true }
const state = { ...DEFAULTS }

const $ = id => document.getElementById(id)

const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag)

  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value)
    else if (value !== undefined && value !== false) node.setAttribute(key, value === true ? '' : value)
  }

  node.append(...children.flat().filter(child => child !== null && child !== undefined))

  return node
}

const DAY = 24 * 60 * 60 * 1000
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

const ageOf = date => {
  const days = Math.round((new Date(date).getTime() - Date.now()) / DAY)

  if (days > -14) return relative.format(days, 'day')
  if (days > -60) return relative.format(Math.round(days / 7), 'week')
  if (days > -365) return relative.format(Math.round(days / 30), 'month')

  return relative.format(Math.round(days / 365), 'year')
}

const longDate = date => new Date(date).toLocaleDateString('en', { dateStyle: 'long' })
const shown = value => (value ? String(value) : '–')
const updatedOf = company => company.source?.pushedAt ?? company.updatedAt ?? ''

let companies = []
let categories = []

const labelOf = id => categories.find(category => category.id === id)?.label ?? id

const COLUMNS = [
  {
    id: 'name',
    label: 'Company',
    value: company => company.name.toLowerCase(),
    cell: company => [
      el('span', { class: 'initials', style: `--hue:${hueOf(company.name)}`, 'aria-hidden': 'true' }, initialsOf(company.name)),
      el('div', { class: 'who' },
        el('a', { class: 'open', href: `companies/${company.id}/` }, company.name),
        company.community ? el('span', { class: 'tag', title: 'Found on GitHub and import-tested, not reviewed by hand' }, 'Community') : null,
        el('p', {}, company.description),
      ),
    ],
  },
  { id: 'category', label: 'Category', value: company => labelOf(company.category), cell: company => el('span', { class: 'pill' }, labelOf(company.category)) },
  { id: 'agents', label: 'Agents', number: true, descending: true, value: company => company.agents.length, cell: company => shown(company.agents.length) },
  { id: 'skills', label: 'Skills', number: true, descending: true, value: company => company.skills.length, cell: company => shown(company.skills.length) },
  { id: 'teams', label: 'Teams', number: true, descending: true, value: company => company.teams.length, cell: company => shown(company.teams.length) },
  { id: 'levels', label: 'Levels', number: true, descending: true, title: 'The longest reporting line in the org chart', value: company => company.levels, cell: company => shown(company.levels) },
  {
    id: 'stars',
    label: 'Stars',
    number: true,
    descending: true,
    title: 'GitHub stars of the project a company comes from: the project it was generated from, or the repository holding it',
    value: company => company.source?.stars ?? -1,
    cell: company => (company.source ? el('span', { title: `${company.source.stars.toLocaleString('en')} stars on ${company.source.repo}` }, compact.format(company.source.stars)) : '–'),
  },
  {
    id: 'growth',
    label: 'Growth',
    number: true,
    descending: true,
    title: 'Stars the project gained since our earliest snapshot in the past month',
    value: company => (company.source?.growth ? company.source.growth.gained / company.source.growth.days : -Infinity),
    cell: company => {
      const growth = company.source?.growth

      return growth
        ? el('span', { class: 'growth', title: `${growth.gained.toLocaleString('en')} stars on ${company.source.repo} since ${longDate(growth.since)}` },
          `${growth.gained > 0 ? '+' : ''}${compact.format(growth.gained)}`, el('small', {}, `${growth.days} days`))
        : '–'
    },
  },
  {
    id: 'updated',
    label: 'Source updated',
    number: true,
    descending: true,
    title: 'The last push to the project the company was generated from, or to the package if it has none. The package itself can be older.',
    value: updatedOf,
    cell: company => (updatedOf(company) ? el('span', { title: longDate(updatedOf(company)) }, ageOf(updatedOf(company))) : '–'),
  },
]

const columnOf = id => COLUMNS.find(column => column.id === id)

const matches = (company, { category, query, size, source, withTeams }) => {
  if (category !== 'all' && company.category !== category) return false
  if (!SIZES[size](company.agents.length)) return false
  if (!SOURCES[source](company.community)) return false
  if (withTeams && company.teams.length === 0) return false

  const haystack = [
    company.name,
    company.description,
    company.repo,
    company.source?.repo,
    ...company.authors,
    ...company.goals,
    ...company.agents.flatMap(agent => [agent.name, agent.title]),
    ...company.teams.map(team => team.name),
    ...company.skills,
  ].join(' ').toLowerCase()

  return query.split(/\s+/).filter(Boolean).every(word => haystack.includes(word))
}

const sorted = list => {
  const { value } = columnOf(state.sort)
  const direction = state.descending ? -1 : 1

  return [...list].sort((a, b) => {
    const [left, right] = [value(a), value(b)]

    return (left < right ? -1 : left > right ? 1 : 0) * direction || a.name.localeCompare(b.name)
  })
}

const sortBy = id => {
  const column = columnOf(id)

  state.descending = state.sort === id ? !state.descending : Boolean(column.descending)
  state.sort = id
  render()
}

const renderHead = () => {
  $('head').replaceChildren(...COLUMNS.map(column => {
    const active = state.sort === column.id

    return el('th', { scope: 'col', class: column.number ? 'number' : undefined, 'aria-sort': active ? (state.descending ? 'descending' : 'ascending') : undefined, title: column.title },
      el('button', { type: 'button', onclick: () => sortBy(column.id) }, column.label, el('span', { class: 'arrow', 'aria-hidden': 'true' }, active ? (state.descending ? '↓' : '↑') : '')),
    )
  }))
}

const renderChips = () => {
  const pool = companies.filter(company => matches(company, { ...state, category: 'all' }))

  $('chips').replaceChildren(...categories.map(({ id, label }) =>
    el('button', {
      class: 'chip',
      type: 'button',
      'aria-pressed': String(state.category === id),
      onclick: () => {
        state.category = id
        render()
      },
    }, label, el('small', {}, String(id === 'all' ? pool.length : pool.filter(company => company.category === id).length))),
  ))
}

const row = company => el('tr', {}, COLUMNS.map(column =>
  el('td', { class: [column.number ? 'number' : '', `cell-${column.id}`].join(' ').trim(), 'data-label': column.label }, column.cell(company)),
))

const reset = () => {
  Object.assign(state, DEFAULTS)
  syncControls()
  render()
}

const empty = () => el('tr', {}, el('td', { class: 'empty', colspan: String(COLUMNS.length) },
  el('p', {}, 'No company matches this. Try fewer words or turn a filter off.'),
  el('button', { type: 'button', onclick: reset }, 'Show all companies'),
))

const syncUrl = () => {
  const params = new URLSearchParams()

  if (state.category !== DEFAULTS.category) params.set('category', state.category)
  if (state.query) params.set('q', state.query)
  if (state.size !== DEFAULTS.size) params.set('size', state.size)
  if (state.source !== DEFAULTS.source) params.set('source', state.source)
  if (state.withTeams) params.set('teams', 'yes')
  if (state.sort !== DEFAULTS.sort || state.descending !== DEFAULTS.descending) params.set('sort', `${state.descending ? '-' : ''}${state.sort}`)

  const query = params.toString()
  history.replaceState(null, '', `${location.pathname}${query ? `?${query}` : ''}${location.hash}`)
}

const render = () => {
  const list = sorted(companies.filter(company => matches(company, state)))

  renderHead()
  renderChips()
  $('sort').value = state.sort
  $('count').textContent = `${list.length} of ${companies.length} companies`
  $('rows').replaceChildren(...(list.length > 0 ? list.map(row) : [empty()]))
  syncUrl()
}

const syncControls = () => {
  $('search').value = state.query
  $('size').value = state.size
  $('source').value = state.source
  $('with-teams').checked = state.withTeams
}

const readUrl = () => {
  const params = new URLSearchParams(location.search)
  const sort = params.get('sort') ?? ''
  const id = sort.replace(/^-/, '')

  if (categories.some(category => category.id === params.get('category'))) state.category = params.get('category')
  if (Object.hasOwn(SIZES, params.get('size'))) state.size = params.get('size')
  if (Object.hasOwn(SOURCES, params.get('source'))) state.source = params.get('source')
  state.query = params.get('q') ?? ''
  state.withTeams = params.get('teams') === 'yes'

  if (columnOf(id) !== undefined) {
    state.sort = id
    state.descending = sort.startsWith('-')
  }
}

setupTheme()

const [catalog, allCategories] = await Promise.all([
  fetch('data/companies.json').then(response => response.json()),
  fetch('data/categories.json').then(response => response.json()),
])

companies = catalog.companies
categories = allCategories.filter(category => category.id === 'all' || companies.some(company => company.category === category.id))

$('checked').textContent = `Import-tested ${new Date(catalog.checkedAt).toLocaleDateString('en', { dateStyle: 'medium' })} on Paperclip ${catalog.paperclipVersion}.`
$('sort').append(...COLUMNS.map(column => el('option', { value: column.id }, column.label)))

readUrl()
syncControls()

$('search').addEventListener('input', event => {
  state.query = event.target.value.trim().toLowerCase()
  render()
})
$('size').addEventListener('change', event => {
  state.size = event.target.value
  render()
})
$('source').addEventListener('change', event => {
  state.source = event.target.value
  render()
})
$('with-teams').addEventListener('change', event => {
  state.withTeams = event.target.checked
  render()
})
$('sort').addEventListener('change', event => {
  state.sort = event.target.value
  state.descending = Boolean(columnOf(event.target.value).descending)
  render()
})

addEventListener('keydown', event => {
  if (event.key === '/' && document.activeElement !== $('search')) {
    event.preventDefault()
    $('search').focus()
  }
})

render()
