import { fill, game } from './page.js'
import standIns from './pictures.js'
import { signs } from './tree-signs.js'

export const civicGifts = (civic) => {
const r = game.rules
const mine = r.nations[game.state.nations[0].type].name
const owns = (prefix, list) => list.filter((x) => x.civic === civic.name && (!x.nation || x.nation === mine)).map((x) => [prefix, x])
return {
things: [...owns('gov', r.governments), ...owns('b', r.buildings), ...owns('i', r.improvements), ...owns('unit', r.units), ...owns('card', r.cards)],
words: [
civic.name === r.bordersCivic && 'Closed borders',
civic.name === r.allianceCivic && 'Alliances',
civic.name === 'Rapid Deployment' && 'Airlift between Airports',
['War of Reclaiming', 'War of Liberation', 'War of Retribution', 'Colonial War', 'War of Expansion', 'War of Ideas'][r.casusCivics.indexOf(civic.name)],
civic.name === r.plant.civic && `Plant ${r.plant.feature.toLowerCase()}s`,
civic.envoys && `+${civic.envoys} ${civic.envoys > 1 ? 'envoys' : 'envoy'}`,
(civic.routes || r.nations[game.state.nations[0].type].routeCivic === civic.name) && 'Trade route',
].filter(Boolean),
}
}

export const techGifts = (name) => {
const r = game.rules
const mine = r.nations[game.state.nations[0].type].name
const own = (x) => !x.nation || x.nation === mine
return [
...r.resources.filter((x) => x.revealedBy === name).map((x) => ['r', x]),
...r.units.filter((u) => u.tech === name && own(u) && !r.units.some((o) => o.nation === mine && o.replaces === u.name)).map((u) => ['unit', u]),
...r.buildings.filter((b) => b.tech === name && !b.repairs && own(b)).map((b) => ['b', b]),
...r.improvements.filter((i) => (i.tech === name || i.upgrades?.some((u) => (u.tech ?? u.civic) === name)) && own(i)).map((i) => ['i', i]),
]
}

export const giftPicture = (prefix, x) => {
const file = `${prefix}-${x.name.toLowerCase().replace(/ /g, '-')}`
return `${standIns[file] ?? file.normalize('NFD').replace(/[\u0300-\u036f]/g, '')}.webp`
}

const sign = (kind, name, more = '') => {
const [label, shape, glyph] = signs[kind]
return fill('node-gift', { kind, more, shape, glyph, name, title: `${label}: ${name}` })
}

const mark = (tech) => ([prefix, x]) => {
if (prefix === 'card') return sign('card', x.name, x.kind[0])
if (prefix === 'unit') return sign(game.rules.units.some((u) => u.upgrade === (x.replaces ?? x.name)) ? 'upgrade' : 'unit', x.name)
if (prefix === 'b') return sign(x.district ? 'district' : x.program || game.rules.buildings.some((b) => b.program === x.name) ? 'project' : x.wonder ? 'wonder' : 'building', x.name)
if (prefix === 'i') return x.tech === tech || x.civic === tech ? sign('improvement', x.name) : sign('better', `Better ${x.name}`)
return sign({ gov: 'government', r: 'resource' }[prefix], x.name)
}

export const civicMarks = (civic) => {
const { things, words } = civicGifts(civic)
return things.map(mark(civic.name)).join('') + words.map((text) => sign('ability', text)).join('')
}

export const techMarks = (name) => techGifts(name).map(mark(name)).join('')
+ ({ Sailing: ['Cross coasts and lakes'], Astronomy: ['Cross the open sea'] }[name] ?? []).map((text) => sign('ability', text)).join('')

export const queuePlaces = (list, path, known, current) => {
const have = new Set(known), left = new Set(path), places = new Map()
const ready = (t) => list[t].needs.every((name) => have.has(list.findIndex((x) => x.name === name)))
while (left.size) {
const next = left.has(current) ? current : [...left].filter(ready).sort((a, b) => list[a].cost - list[b].cost || a - b)[0]
if (next === undefined) break
places.set(next, places.size + 1)
have.add(next)
left.delete(next)
}
return places
}
