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

export const installOf = company => `npx companies.sh add ${company.repo}${company.path === '.' ? '' : `/${company.path}`}`
export const packageUrl = company => `https://github.com/${company.repo}/tree/${company.commit}${company.path === '.' ? '' : `/${company.path}`}`
export const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
