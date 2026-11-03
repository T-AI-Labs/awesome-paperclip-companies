import { readFileSync } from 'node:fs'

import sharp from 'sharp'

import { levelsOf, orgOf } from '../site/shared.js'

const WIDTH = 1200
const HEIGHT = 630
const SHAPES = ['gstack', 'trail-of-bits-security', 'donchitos-game-studio']

const [companiesPath] = process.argv.slice(2)
const { companies } = JSON.parse(readFileSync(companiesPath, 'utf8'))

const orgShape = (agents, x, y, width, height) => {
  const pad = 3
  const levels = Math.max(levelsOf(agents), 1)
  const placed = []
  let leaves = 0

  const place = (node, depth) => {
    const xs = node.reports.map(report => place(report, depth + 1))
    const at = xs.length > 0 ? (xs[0] + xs.at(-1)) / 2 : leaves++

    placed.push({ at, depth, xs })

    return at
  }

  orgOf(agents).forEach(root => place(root, 0))

  const atX = value => (leaves > 1 ? pad + (value / (leaves - 1)) * (width - 2 * pad) : width / 2)
  const atY = depth => (levels > 1 ? pad + (depth / (levels - 1)) * (height - 2 * pad) : height / 2)
  const lines = placed.flatMap(({ at, depth, xs }) => xs.map(child => `M${atX(at)} ${atY(depth)}L${atX(child)} ${atY(depth + 1)}`)).join('')
  const dots = placed.map(({ at, depth }) => `M${atX(at)} ${atY(depth)}h0`).join('')

  return `<svg x="${x}" y="${y}" width="${width}" height="${height}"><path d="${lines}" fill="none" stroke="#2dd4bf" stroke-opacity="0.4" stroke-width="0.8"/><path d="${dots}" fill="none" stroke="#2dd4bf" stroke-width="5" stroke-linecap="round"/></svg>`
}

const shapes = SHAPES.map((id, index) => {
  const { agents } = companies.find(one => one.id === id)
  const left = 64 + index * 366

  return `<rect x="${left - 12}" y="378" width="364" height="214" rx="14" fill="#1a1c1a"/>${orgShape(agents, left, 390, 340, 190)}`
}).join('')

const image = `<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="#111311"/>
  <g font-family="Segoe UI, system-ui, Arial, sans-serif">
    <text x="64" y="130" fill="#edece6" font-size="66" font-weight="700" letter-spacing="-1.5">Awesome Paperclip</text>
    <text x="64" y="206" fill="#2dd4bf" font-size="66" font-weight="700" letter-spacing="-1.5">Companies</text>
    <text x="64" y="282" fill="#a3a59e" font-size="29">Compare ready-made AI companies before you import one.</text>
    <text x="64" y="326" fill="#a3a59e" font-size="29">Agents, skills, teams, levels and an org chart for each.</text>
  </g>
  ${shapes}
</svg>`

await sharp(Buffer.from(image)).png({ compressionLevel: 9 }).toFile('site/og.png')
console.log('og.png written')
