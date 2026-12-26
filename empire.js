import { connected, neededFor } from './pins.js'
import { $, fill, game, icon, inTurns, itemName, leaderOf, nationName, nationStyle, ownCities, ownUnits, paint, townName, turnsFor, yieldNames, yields } from './page.js'
import { governorSheet } from './governors.js'
import { religionSheet } from './religion.js'
import { routeOffers, routeSort } from './routes.js'
import { spendRows } from './spend.js'
import standIns from './pictures.js'
import { drawRoll } from './roll.js'
import { drawLog } from './log.js'

export const openEmpire = () => {
drawEmpire()
$('empire').showModal()
}

export const drawEmpire = () => {
const tab = game.empire ?? 'gold'
$('empire-tabs').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.b === tab)))
const listed = tab === 'overview' || tab === 'news'
$('empire-body').hidden = listed
$('log').hidden = !listed
if (tab === 'overview') return drawRoll()
if (tab === 'news') return drawLog()
paint($('empire-body'), { cities, gold, resources, relations, governors: governorSheet, religion: religionSheet }[tab]())
}

const slug = (name) => name.toLowerCase().replaceAll(' ', '-')

export const itemArt = (item) => {
const file = `${item >= game.rules.firstBuilding ? 'b' : 'unit'}-${slug(item >= game.rules.firstBuilding ? game.rules.buildings[item - game.rules.firstBuilding].name : itemName(item))}`
return `--pic:url(${standIns[file] ?? file}.webp)`
}

const signed = (v) => v > 0 ? `+${v}` : `${v}`

const cities = () => {
const [by, way] = game.sorts?.e ?? ['', 1]
const value = { name: (c) => c.name, people: (c) => -c.people, housing: (c) => c.housing - c.people, border: (c) => c.nextTile < 0 ? Infinity : c.nextTile, work: (c) => c.item < 0 ? -1 : (c.cost - c.stock) / (c.rate || c.yield[1] || 1), ...Object.fromEntries(yieldNames.map((name, i) => [name, (c) => -c.yield[i]])) }[by]
const list = value ? ownCities().toSorted((a, b) => way * (by === 'name' ? a.name.localeCompare(b.name) : value(a) - value(b))) : ownCities()
const head = (key, title, label, mood = '') => fill('empire-head', { key, title, label, mood, pressed: String(by === key) })
const sum = (of) => list.reduce((all, c) => all + of(c), 0)
const numbers = (values) => values.map((value, i) => fill('empire-number', { i, value })).join('')
const rows = list.map((c) => {
const rate = c.rate || c.yield[1]
const grows = c.surplus > 0 ? `Grows in ${inTurns(turnsFor(c.need - c.food, c.surplus))}` : c.surplus < 0 ? 'Starving' : 'Not growing'
const work = c.item < 0 ? 'Nothing' : game.rules.buildings[c.item - game.rules.firstBuilding]?.convert ? 'runs' : c.stock < c.cost ? inTurns(turnsFor(c.cost - c.stock, rate)) : 'waits'
const border = c.nextTile < 0 ? 'No free land' : c.nextTile ? inTurns(c.nextTile) : 'Choose a tile'
const free = c.housing - c.people
return fill('empire-city', { id: c.id, name: c.name, capital: c.capital ? icon('capital') : '', people: c.people, housing: c.housing, free: free > 0 ? `${free} free` : 'full', border, grows, numbers: numbers(c.yield), art: c.item < 0 ? '' : itemArt(c.item), item: c.item < 0 ? 'Nothing' : itemName(c.item), work: c.item < 0 ? 'Choose something' : work })
}).join('')
const heads = yieldNames.map((name, i) => head(name, name.toLowerCase(), icon(name), `y${i}`)).join('')
return fill('empire-cities', { heads, rows, name: head('name', 'name', 'City'), housing: head('housing', 'free housing', 'Housing'), border: head('border', 'next border tile', 'Border'), work: head('work', 'what finishes first', 'Building'), total: sum((c) => c.people), people: head('people', 'citizens', 'Citizens'), totals: numbers(yieldNames.map((_, i) => sum((c) => c.yield[i]))) })
}

const gold = () => {
const s = game.state, list = ownCities(), books = s.books
const line = ([label, note, amount, art]) => fill('empire-line', { art: art ?? '', label, note, amount: signed(amount) })
const column = (title, rows) => fill('empire-column', { title, total: signed(rows.reduce((all, row) => all + row[2], 0)), rows: rows.map(line).join('') || fill('empire-none', { text: 'Nothing' }) })
const units = new Map()
for (const u of ownUnits()) {
const cost = Math.max(0, (game.rules.units[u.type].upkeep ?? 0) - books.less)
if (cost) units.set(u.type, [(units.get(u.type)?.[0] ?? 0) + 1, cost])
}
const deals = (side) => (s.pacts ?? []).filter((p) => p[0] === side && p[2] === 1).map((p) => [`Deal with ${nationName(p[1])}`, `${inTurns(p[5])} left`, side ? p[4] : -p[4], '--pic:url(m-gift.webp)'])
const income = [
...list.map((c) => [c.name, c.upkeep ? 'before building upkeep' : 'the city', c.yield[2] + c.upkeep, '--pic:url(m-first-city.webp)']),
...list.filter((c) => c.item < 0 && c.yield[1] >= 3).map((c) => [c.name, 'no work chosen: production sold', Math.floor(c.yield[1] / 3), '--pic:url(m-camp.webp)']),
...(books.goods ? [['Goods', 'from your resources', books.goods, '--pic:url(m-village.webp)']] : []),
...deals(1),
]
const costs = [
...[...units].map(([type, [count, cost]]) => [`${game.rules.units[type].name}${count > 1 ? ` \u00d7${count}` : ''}`, `${cost} gold each a turn`, -count * cost, itemArt(type)]),
...list.filter((c) => c.upkeep).map((c) => [`Buildings of ${c.name}`, c.built.filter((b) => game.rules.buildings[b].upkeep).map((b) => itemName(game.rules.firstBuilding + b)).join(', '), -c.upkeep, `--pic:url(b-${slug(game.rules.buildings[c.built.find((b) => game.rules.buildings[b].upkeep)].name)}.webp)`]),
...deals(0),
]
return fill('empire-gold', { coin: icon('gold'), gold: s.gold, net: `${signed(s.income)} a turn`, trade: routes(), sides: column('Comes in', income) + column('Goes out', costs), spend: spendRows() || fill('empire-none', { text: 'Choose something for a city to build. Gold can then finish it at once.' }) })
}

const routes = () => {
const list = ownCities()
const own = list.flatMap((c) => c.routes.map(([to, turns, ...got]) => [`${c.name} \u2192 ${townName(to)}`, `${got.some(Boolean) ? '' : 'Cut off, brings nothing. '}${c.posted.includes(to) ? 'Through your trading post. ' : ''}${inTurns(turns)} left`, got]))
const guests = list.map((c) => [c.name, 'traders from abroad', c.from[2][3] - c.routes.reduce((all, r) => all + r[4], 0)]).filter(([, , n]) => n).map(([name, note, n]) => [name, note, [0, 0, n, 0, 0]])
const rows = [...own, ...guests].map(([label, note, got]) => fill('empire-line', { art: '--pic:url(m-caravan.webp)', label, note, amount: yields(got, true) })).join('')
const free = game.state.freeRoutes
const offers = free ? routeOffers(list) : []
const open = offers.length ? routeSort() + offers.map((o) => fill('empire-send', { city: o.city.id, target: o.to, label: `${o.again ? 'Repeat: ' : ''}${o.city.name} \u2192 ${o.name}`, note: `${yields(o.got)} ${o.post ? 'Trading post · ' : ''}${o.why && `${o.why} · `}${inTurns(game.rules.tuning.routeTurns)}` })).join('') : ''
return fill('empire-routes', { note: free ? `${free} free` : '', rows: (rows || fill('empire-none', { text: 'No trade routes yet.' })) + (open && fill('empire-open', { rows: open })) })
}

const relations = () => {
const s = game.state
const met = s.nations.map((n, i) => [n, i]).filter(([n, i]) => i && n.type >= 0 && n.score >= 0 && n.alive)
const most = (key) => Math.max(1, s.nations[0][key], ...met.map(([n]) => n[key]))
const rows = met.map(([n, i]) => {
const deals = (s.pacts ?? []).filter((p) => p[1] === i && p[2]).length
const agreed = [n.holds >= 100 ? 'Angry with you' : n.holds ? 'Wary of you' : 'Calm', n.ally ? `${['Research', 'Cultural', 'Economic', 'Military'][n.ally[0]]} Alliance, level ${n.ally[1]}, for ${inTurns(n.ally[2])}` : n.friend && `Friends for ${inTurns(n.friend)}`, n.truce && `Will not attack for ${inTurns(n.truce)}`, n.open ? `Borders open for ${inTurns(n.open)}` : n.borders && 'Borders closed to you', deals && `${deals} ${deals > 1 ? 'deals' : 'deal'} running`, n.offered && 'Offers peace'].filter(Boolean).join('. ')
const gauges = [['Points', 'score'], ['Strength', 'might']].map(([label, key]) => fill('empire-gauge', { label, value: n[key], share: n[key] / most(key) * 100, you: s.nations[0][key] / most(key) * 100 })).join('')
return fill('empire-relation', { nation: i, colour: nationStyle(i), art: standIns[`figure-${n.type}`] ?? `figure-${n.type}`, name: nationName(i), ruler: leaderOf(i)?.name ?? '', status: n.war ? 'At war' : n.ally ? 'Allied' : n.friend ? 'Friends' : 'At peace', war: n.war ? ' war' : '', agreed, gauges })
}).join('')
return rows ? fill('empire-relations', { rows, score: s.nations[0].score, might: s.nations[0].might }) : fill('empire-none', { text: 'You have met nobody yet.' })
}

const resources = () => {
const s = game.state, have = new Set(s.books.have)
const owned = new Map(), unmet = new Map(), seen = new Set()
for (const t of game.tiles) if (t?.resource >= 0) {
seen.add(t.resource)
if (t.owner !== 0) continue
const [all, worked] = owned.get(t.resource) ?? [0, 0]
const used = connected(t)
owned.set(t.resource, [all + 1, worked + used])
if (!used) unmet.set(t.resource, neededFor(t))
}
const traded = (s.pacts ?? []).filter((p) => p[2] === 2)
const tile = (r) => {
const res = game.rules.resources[r], [all, worked] = owned.get(r) ?? [0, 0]
const deals = traded.filter((p) => p[3] === r).map((p) => `${p[0] ? 'From' : 'To'} ${nationName(p[1])}, ${inTurns(p[5])}`)
const need = game.rules.units.filter((u) => u.resource === res.name).map((u) => u.name)
const status = [all ? `${worked} of ${all} ${all > 1 ? 'tiles' : 'tile'} worked` : have.has(r) || deals.length ? '' : 'Not in your land', !have.has(r) && all ? `Needs ${(unmet.get(r) ?? res.improvement).endsWith('s') ? '' : 'a '}${unmet.get(r) ?? res.improvement}` : '', ...deals].filter(Boolean).join('. ')
const spare = res.kind !== 'bonus' && worked > 1 ? `${worked - 1} to spare for a deal` : ''
return fill('empire-resource', { art: `--pic:url(r-${slug(res.name)}.webp)`, name: res.name, status: [status, spare].filter(Boolean).join('. '), use: need.length ? `For ${need.slice(0, 3).join(', ')}` : '', off: have.has(r) ? '' : ' off' })
}
const all = [...new Set([...have, ...seen, ...traded.map((p) => p[3])])].sort((a, b) => a - b)
const groups = [['luxury', 'Luxuries', `Each different one: +${game.rules.tuning.luxuryPercent}% to every yield but food in every city, ${game.rules.tuning.luxuryCap}% at most, and twice that to growth`], ['strategic', 'Strategic', 'Needed for some units'], ['bonus', 'Bonus', 'Better tiles']]
.map(([kind, title, note]) => fill('empire-group', { title, note, tiles: all.filter((r) => game.rules.resources[r].kind === kind).map(tile).join('') || fill('empire-none', { text: 'None found yet.' }) }))
const world = s.condition ? fill('empire-none', { text: `This world: ${s.condition.name}. ${s.condition.text}` }) : ''
return world + groups.join('')
}
