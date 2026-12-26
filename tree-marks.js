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
...r.buildings.filter((b) => b.tech === name && !b.repairs && !b.faithOnly && !b.faithOnly && own(b)).map((b) => ['b', b]),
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

export const cardHeight = (i, civic, width, phone) => {
const rule = game.rules[civic ? 'civics' : 'techs'][i], art = phone ? 28 : 40
const marks = civic ? civicMarks(rule) : techMarks(rule.name)
const pen = document.createElement('canvas').getContext('2d'), style = getComputedStyle(document.body)
const lines = (text, font, room) => {
pen.font = font
let count = 1, line = ''
for (const word of text.split(' ')) {
const next = line ? `${line} ${word}` : word
if (line && pen.measureText(next).width > room) [count, line] = [count + 1, word]
else line = next
}
return count
}
const px = (name) => parseFloat(style.getPropertyValue(name)), serif = style.getPropertyValue('--serif')
const note = `${px('--f-s')}px ${style.fontFamily}`, room = width - 20 - art - (phone ? 6 : 8) - 18
const over = (token) => {
pen.font = `${px(token)}px ${serif}`
return rule.name.split(' ').some((word) => pen.measureText(word).width > room)
}
const step = phone ? ['--f-m', '--f-s'] : ['--f-l', '--f-m']
const small = over(step[0]) || lines(rule.name, `${px(step[0])}px ${serif}`, room) > 1, tiny = over(step[1])
const name = small ? lines(rule.name, `${px(phone ? '--f-s' : '--f-m')}px ${serif}`, room) * (phone ? 16 : 18) : phone ? 18 : 20
const need = (civic ? game.state.civics?.inspirations : game.state.eurekas)?.[i]?.[1] ?? 0
const deed = civic ? rule.deed : rule.eureka?.deed
const boost = deed ? 15 + 15 * lines(need < 2 ? deed : `${deed} (${need}\u00a0of\u00a0${need})`, note, width - 40) : 8
const gifts = [...marks.matchAll(/<span>([^<]*)/g)].map(([, gift]) => Math.max(20, 15 * lines(gift, note, width - 42)))
return { small: tiny ? ' small tiny' : small ? ' small' : '', head: 9 + Math.max(art, name + 17) + boost, list: 20 + gifts.reduce((sum, high) => sum + high, 0) }
}
