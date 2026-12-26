import { fill, game, icon, inTurns, itemName, yieldNames } from './page.js'

const signed = (v) => v > 0 ? `+${v}` : `−${-v}`
const sources = ['Worked land', 'Palace', 'Buildings', 'Trade routes', 'Cards and government', 'City-states', 'Citizens and other']

const unrest = () => game.state.civics?.unrest ? `Unrest: no science, culture or gold for ${inTurns(game.state.civics.unrest)}.` : ''

export const sourceTable = (c) => {
const project = c.item >= game.rules.firstBuilding && !!game.rules.buildings[c.item - game.rules.firstBuilding].convert
const row = (name, values) => values.some(Boolean) ? fill('why-row', { name, cells: values.map((value) => fill('why-cell', { value })).join('') }) : ''
const rows = sources.map((name, s) => row(name, c.from.map((f) => f[s] ? s ? signed(f[s]) : f[s] : '')))
rows.push(row('Bonus', c.from.map((f) => f[7] ? `${signed(f[7])}%` : '')))
if (project) rows.push(row(itemName(c.item), c.from.map((f) => f[8] ? signed(f[8]) : '')))
rows.push(fill('why-total', { cells: c.yield.map((value) => fill('why-cell', { value })).join('') }))
const heads = yieldNames.map((name, i) => fill('why-head', { name, i, icon: icon(name) })).join('')
const homes = [['water', c.homes[0]], ['farms and camps', c.homes[1]], ['buildings', c.homes[2]], ['cards and other gifts', c.housing - c.homes[0] - c.homes[1] - c.homes[2]]].filter(([, n]) => n).map(([name, n]) => `${name} ${n}`).join(', ')
return fill('why-open', { heads, rows: rows.join(''), homes: `Room for ${c.housing}: ${homes}.`, unrest: unrest() ? fill('small', { text: unrest() }) : '' })
}

export const sourceLines = (c, k) => {
const [land, palace, buildings, trade, cards, states, other, percent, project] = c.from[k]
const built = c.built.map((b) => game.rules.buildings[b]).map((b) => [b.name, (b.yield?.[k] ?? 0) - (k === 2 ? b.upkeep ?? 0 : 0)])
const lines = [['Worked land', land], ['Palace', palace], ...built, ['Buildings, other', buildings - built.reduce((all, [, n]) => all + n, 0)], ['Trade routes', trade], ['Cards and government', cards], ['City-states', states], ['Citizens and other', other]]
.filter(([, n]) => n).map(([name, n]) => `${name}: ${name === 'Worked land' ? n : signed(n)}`)
if (percent) lines.push(`Bonus on all of it: ${signed(percent)}%`)
if (project) lines.push(`${itemName(c.item)}: ${signed(project)}`)
if (unrest() && k > 1) lines.push(unrest())
return lines
}
