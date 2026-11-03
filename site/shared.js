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

/// A company's org as a tiny tree. It holds only coordinates, so its markup is safe to insert.
export const miniOrg = (agents, width = 64, height = 36) => {
  const pad = 3
  const roots = orgOf(agents)
  const levels = Math.max(levelsOf(agents), 1)
  const placed = []
  let leaves = 0

  const place = (node, depth) => {
    const xs = node.reports.map(report => place(report, depth + 1))
    const x = xs.length > 0 ? (xs[0] + xs.at(-1)) / 2 : leaves++

    placed.push({ node, x, depth, xs })

    return x
  }

  roots.forEach(root => place(root, 0))

  const round = value => Math.round(value * 10) / 10
  const atX = x => round(leaves > 1 ? pad + (x / (leaves - 1)) * (width - 2 * pad) : width / 2)
  const atY = depth => round(levels > 1 ? pad + (depth / (levels - 1)) * (height - 2 * pad) : height / 2)
  const lines = placed.flatMap(({ x, depth, xs }) => xs.map(child => `M${atX(x)} ${atY(depth)}L${atX(child)} ${atY(depth + 1)}`)).join('')
  const dots = placed.map(({ x, depth }) => `M${atX(x)} ${atY(depth)}h0`).join('')
  const dot = round(Math.min(5, Math.max(1.4, ((width - 2 * pad) / Math.max(leaves, 1)) * 0.7)))

  return `<svg class="mini" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true"><path d="${lines}" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="0.8"/><path d="${dots}" fill="none" stroke="currentColor" stroke-width="${dot}" stroke-linecap="round"/></svg>`
}

export const installOf = company => `npx companies.sh add ${company.repo}${company.path === '.' ? '' : `/${company.path}`}`
export const packageUrl = company => `https://github.com/${company.repo}/tree/${company.commit}${company.path === '.' ? '' : `/${company.path}`}`
export const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
