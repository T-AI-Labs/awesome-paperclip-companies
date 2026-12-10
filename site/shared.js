export const orgOf = agents => {
  const nodes = new Map(agents.map(agent => [agent.slug, { ...agent, reports: [] }]))
  const roots = []

  for (const node of nodes.values()) {
    const boss = nodes.get(node.reportsTo)

    if (boss !== undefined && boss !== node) boss.reports.push(node)
    else roots.push(node)
  }

  return roots
}

const depthOf = node => 1 + Math.max(0, ...node.reports.map(depthOf))
const sizeOf = node => 1 + node.reports.reduce((sum, report) => sum + sizeOf(report), 0)

export const levelsOf = agents => Math.max(0, ...orgOf(agents).map(depthOf))
export const reachedBy = agents => orgOf(agents).reduce((sum, root) => sum + sizeOf(root), 0)
export const reportsBelow = sizeOf

export const initialsOf = name => {
  const found = name.match(/[\p{L}\p{N}'’]+/gu) ?? ['?']
  const meaningful = found.filter(word => !/^(of|the|and|for|a)$/i.test(word))
  const words = meaningful.length > 0 ? meaningful : found
  const letters = words.length > 1 ? words.slice(0, 2).map(word => Array.from(word)[0]) : Array.from(words[0]).slice(0, 2)

  return letters.join('').toLocaleUpperCase('en')
}

export const hueOf = name => Array.from(name).reduce((hue, letter) => (hue * 31 + letter.codePointAt(0)) % 360, 7)

export const installOf = company => `npx companies.sh add ${company.repo}${company.path === '.' ? '' : `/${company.path}`}`
export const packageUrl = company => `https://github.com/${company.repo}/tree/${company.commit}${company.path === '.' ? '' : `/${company.path}`}`
export const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

// The list and the company pages colour a category the same way.
export const CATEGORY_COLORS = { software: 'var(--k-runtime)', security: 'var(--k-mod)', research: 'var(--k-framework)', creative: 'var(--k-tool)', business: 'var(--k-role)' }

const widestOf = node => Math.max(node.reports.length, ...node.reports.map(widestOf))

export const spanOf = agents => Math.max(0, ...orgOf(agents).map(widestOf))

// The org chart's shape comes from reportsTo alone, so it says how a company is drawn, not how well it works.
export const STRUCTURES = [
  { id: 'flat', label: 'Flat', test: levels => levels <= 2, summary: 'One lead with everyone else reporting to it directly, or no lead at all.' },
  { id: 'layered', label: 'Two levels of leads', test: levels => levels === 3, summary: 'A lead over team leads, who lead the rest.' },
  { id: 'deep', label: 'Deep', test: levels => levels >= 4, summary: 'Four or more levels, from the top lead down to the agents who do the work.' },
]

export const structureOf = levels => STRUCTURES.find(structure => structure.test(levels))
