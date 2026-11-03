import { readFileSync } from 'node:fs'

import sharp from 'sharp'

import { miniOrg } from '../site/shared.js'

const WIDTH = 1200
const HEIGHT = 630
const SHAPES = ['gstack', 'trail-of-bits-security', 'donchitos-game-studio']

const [companiesPath] = process.argv.slice(2)
const { companies } = JSON.parse(readFileSync(companiesPath, 'utf8'))

const shapes = SHAPES.map((id, index) => {
  const company = companies.find(one => one.id === id)
  const inner = miniOrg(company.agents, 340, 190).replace('<svg class="mini"', `<svg x="${64 + index * 366}" y="390" color="#2dd4bf"`)

  return `<rect x="${64 + index * 366 - 12}" y="378" width="364" height="214" rx="14" fill="#1a1c1a"/>${inner}`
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
