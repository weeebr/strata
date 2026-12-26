import { wonderWords } from './wonder-words.js'
import { aboutResource } from './pins.js'
import { drawKept, newsAct, newsOpens } from './kept.js'
import { agree, $, actor, bad, fill, fine, game, goodTarget, icon, idle, inTurns, itemName, leaderOf, narrow, nationName, nationStyle, ownCities, ownUnits, paint, selectedCity, selectedUnit, stat, turnsFor, unitState, unitWord, verbs, water, yieldNames, yields, unitName, townName, unitIcon, choosable } from './page.js'
import { routePanel } from './routes.js'
import { preaching } from './religion.js'
import { builtList, rises } from './district-list.js'
import { drawDeal } from './deal.js'
import { askedHead, askedText } from './emergency.js'
import { openLeader } from './leader.js'
import { queueList } from './queue.js'
import { afloat } from './sea.js'
import { frontier, gap, goldDots, hostile, neighbours, route } from './play.js'
import { advice } from './sites.js'
import { arrival, turnsAlong, wayTo } from './way.js'
import { poison } from './tips.js'
import { sourceTable } from './why.js'
import standIns from './pictures.js'
import { newsMark } from './log.js'
import { spendPanel } from './spend.js'
export const meter = (value, of) => fill('meter', { share: Math.max(0, Math.min(100, value / of * 100)), full: value >= of ? ' full' : '' })
export const factLine = (facts) => fill('facts', { list: facts.map(([name, value]) => fill('fact', { name, value })).join('') })

export const panelHead = (owner, symbol, title, under, extra, shown = title) => fill('owner-head', { nation: nationStyle(owner), icon: icon(symbol), title, shown, extra, under })

export const askPanel = () => {
const { kind, id } = game.sel
if (kind === 'spend') return spendPanel()
const city = kind !== 'pick' && ownCities().find((c) => c.id === id)
const pick = kind === 'pick' && game.state.picks[id]
const study = game.state.studies.find(([t]) => t === game.state.research)
const named = game.state.nations[pick?.nation]?.type >= 0 && nationName(pick.nation)
const title = pick ? { village: 'Village', camp: 'Raider camp', town: 'Taken town', emergency: 'Emergency', border: 'Settling', troops: 'Your army', promise: 'Your promise' }[pick.kind] ?? (named || 'Travellers') : city.name
const notes = { nation: [`You see their capital. No war from them until turn ${game.state.turn + 30}.`, 'You learn no more for now.'] }[pick?.kind]
const text = pick ? askedText(pick) : kind === 'offer' ? `${city.name} can take more land. Choose a tile.` : kind === 'site' ? `${city.name}: choose a tile for the ${itemName(game.sel.item)}.` : `${game.state.tilePrice} gold each. Choose a tile.`
const rows = pick ? pick.options.map((o, k) => {
if (!o.name) return ''
const why = !o.suggested && o.gold < 0 ? game.rules.techs.some((t, i) => game.state.techs.includes(i) && o.name.startsWith(`Learn ${t.name} (`)) ? 'Already known' : barred(-o.gold, ['nation', 'trade'].includes(pick.kind) ? pick.nation : -1) : ''
const note = why || (o.note ?? notes?.[k] ?? '')
return fill(`${pick.kind === 'nation' ? 'meet-' : ''}answer${why ? '-off' : ''}`, { mood: k ? '' : 'act', pick: pick.id ?? id, option: k, name: o.name, suggested: o.suggested ? fill('suggested') : '', note: note ? fill('answer-note', { text: note }) : '' })
})
: choosable(city).filter((hex) => game.tiles[hex]).map((hex) => fill('offered-tile', { act: { offer: 'border', land: 'buytile', site: 'placeat' }[kind], hex, verb: { offer: 'Take', land: 'Buy', site: 'Build on' }[kind], name: tileName(game.tiles[hex]) + (kind === 'site' && Object.values(city.plots ?? {}).some(([district, at]) => district === game.sel.item && at === hex) ? ' (picked now)' : '') + (kind === 'site' ? ((t, lost) => lost.length ? ` \u2014 loses ${lost.join(', ')}` : '')(game.tiles[hex], [['Forest', 'Rainforest', 'Marsh'].find((f) => f === game.rules.features[game.tiles[hex].feature]?.name), game.rules.resources[game.tiles[hex].resource]?.kind === 'bonus' && game.rules.resources[game.tiles[hex].resource].name, game.rules.improvements[game.tiles[hex].improvement]?.name].filter(Boolean)) : ''), yields: kind === 'site' ? yields(city.sites[game.sel.item].find(([h]) => h === hex).slice(1)) : yields(game.tiles[hex].yields) }))
if (pick?.kind === 'nation') {
const type = game.state.nations[pick.nation].type, ruler = leaderOf(pick.nation)
return fill('meet-card', { art: standIns[`figure-${type}`] ?? `figure-${type}`, name: named || 'A distant people', ruler: ruler ? `${ruler.name}, ${ruler.years}` : '', greeting: game.state.nations[pick.nation].habit ? ruler?.lines.met ?? 'Greetings, stranger.' : '', text, rows: rows.join('') })
}
return fill('ask-panel', { head: pick ? askedHead(pick, title) : fill('head', { title }), text, rows: (kind === 'site' ? fill('keep-tile') : '') + rows.join('') })
}

export const tileName = (t) => {
const r = game.rules
return [t.district && `${t.own || t.district}${t.building ? ' (being built)' : ''}`, r.terrains[t.terrain].name + (t.hills ? ' hills' : ''), t.feature && r.features[t.feature].name, t.river >= 0 && 'River', t.resource >= 0 && r.resources[t.resource].name, t.improvement >= 0 && r.improvements[t.improvement].name].filter(Boolean).join(', ')
}

export const pending = () => [
...game.state.table?.offer ? [{ key: `deal${game.state.table.nation}:${game.state.turn}`, label: `Answer ${nationName(game.state.table.nation)}`, sel: { kind: 'deal' }, open: () => {
if (innerWidth > 700 && !$('leader').open) {
openLeader(game.state.table.nation)
$('deal').addEventListener('close', () => $('leader').close(), { once: true })
}
$('deal').showModal()
drawDeal()
} }] : [],
...ownCities().filter((c) => c.offer?.length).map((c) => ({ key: `offer${c.id}:${c.offer}`, label: 'Choose a tile', sel: { kind: 'offer', id: c.id }, hex: c.hex })),
...(game.state.picks ?? []).map((p, id) => ({ key: `pick${p.kind}:${p.nation ?? ''}:${p.hex}:${game.state.turn}`, label: { village: 'Choose a gift', camp: 'Choose a reward', town: 'Decide over the town', emergency: 'Answer the emergency', border: 'Answer about settling', troops: 'Answer about your army', promise: 'Choose a promise' }[p.kind] ?? `Answer ${game.state.nations[p.nation]?.type >= 0 ? nationName(p.nation) : 'the travellers'}`, sel: { kind: 'pick', id, hex: game.tiles[p.hex] ? p.hex : undefined, of: p.kind }, hex: game.tiles[p.hex] || p.kind === 'emergency' ? p.hex : undefined })),
].filter((p) => !game.passed.has(p.key))

export const waitingAsk = () => pending().find((p) => ['nation', 'town'].includes(p.sel.of) || p.sel.kind === 'deal')

export const drawWaits = () => {
const ask = waitingAsk()
for (const button of document.querySelectorAll('.waits')) {
button.hidden = !ask
if (ask) paint(button, ask.label)
}
}

export const barred = (price, nation) => {
const them = game.state.nations[nation]
if (them && !them.alive) return 'They are gone'
if (them?.war) return 'Not while at war'
return price > game.state.gold ? `You need ${price - game.state.gold} more gold` : ''
}

export const unitPanel = (u) => {
const kind = game.rules.units[u.type]
const key = `u${u.id}`, renames = u.owner === 0 && u.level > 0 && !game.state.ending
const head = panelHead(u.owner, unitIcon(kind), kind.name, u.title || u.person >= 0 ? fill('rename-kind', { name: kind.name }) : '', renames && game.renaming !== key ? fill('rename-pencil', { key }) : '', renames && game.renaming === key ? fill('rename-field', { key, name: unitName(u) }) : u.person >= 0 ? game.rules.persons[u.person].name : unitName(u))
const facts = [['Health', u.health + '\u2009/\u2009100']]
if (u.owner === 0) facts.unshift([stat('moves', 'Moves'), `${u.moves}\u2009/\u2009${u.move ?? kind.move}`])
if (kind.strength) facts.push([stat('strength', 'Strength'), kind.strength])
if (kind.ranged) facts.push([stat('ranged', 'Ranged strength'), `${kind.ranged}, range ${kind.range || kind.volley}`])
if (kind.class !== 'civil' && u.level) facts.push(['Level', u.level])
if (u.owner === 0 && ['Builder', 'Military Engineer'].includes(kind.name)) facts.push(['Jobs left', u.charges])
if (u.owner === 0 && u.lent) facts.push(['On loan', u.lent === 1 ? '1 more turn' : `${u.lent} more turns`])
const table = factLine(facts) + meter(u.health, 100)
if (u.owner !== 0) return fill('unit-other', { head, nation: u.owner === game.state.nations.length ? 'Raiders belong to no nation and attack anyone they meet.' : nationName(u.owner), table })
if (game.state.ending) return fill('unit-over', { head, table })
const mine = game.rules.nations[game.state.nations[0].type].name
const better = game.rules.units.find((x) => x.nation === mine && x.replaces === kind.upgrade)?.name ?? kind.upgrade
const orders = preaching(u)
const state = unitState(u)
const blocked = kind.name === 'Settler' && !u.found ? unsettled(u) : ''
if (kind.name === 'Settler' && u.moves && !afloat(u.hex)) orders.push(u.found ? fill('order', { verb: 'found', label: 'Found city' }) : fill('order-off', { verb: 'found', label: 'Found city', why: blocked }))
const site = u.owner === 0 ? errand(u) : -1
if (site >= 0) {
const turns = turnsAlong(u, route(u.hex, site))
orders.push(fill('order-on', { verb: 'goto', sign: 'goto', b: site, label: `Go to a tile to build, ${turns ? inTurns(turns) : 'this turn'}` }))
}
for (const i of u.improve ?? []) orders.push(fill('order-on', { verb: 'improve', sign: `improve-${game.rules.improvements[i].name.toLowerCase().replace(/ /g, '-')}`, b: i, label: `${game.state.burnt?.includes(u.hex) ? 'Repair (free)' : 'Build'} ${game.rules.improvements[i].name.toLowerCase()} ${yields(game.rules.improvements[i].yield)}` }))
for (const [i, why] of u.wants ?? []) orders.push(fill('order-lack', { verb: i < 0 ? 'pave' : 'improve', sign: i < 0 ? 'improve-railroad' : `improve-${game.rules.improvements[i].name.toLowerCase().replace(/ /g, '-')}`, label: i < 0 ? 'Lay a railroad' : `Build ${game.rules.improvements[i].name.toLowerCase()}`, why }))
for (const [hex, kind] of u.pave ?? []) {
const { X, Z } = game.world, side = ['east', 'south-east', 'south-west', 'west', 'north-west', 'north-east'][(Math.round(Math.atan2(Z[hex] - Z[u.hex], X[hex] - X[u.hex]) / Math.PI * 3) + 6) % 6]
orders.push(fill(kind === 3 ? 'order-dig' : 'order-on', { verb: 'pave', turn: Math.round(Math.atan2(Z[hex] - Z[u.hex], X[hex] - X[u.hex]) * 180 / Math.PI), sign: `improve-${['', 'road', 'railroad', 'tunnel'][kind]}`, b: hex, label: ['', 'Build a road', 'Lay a railroad (no job spent)', `Dig a tunnel into the mountain to the ${side}`][kind] }))
}
for (const [done, what, food, production] of u.chores ?? []) {
const verb = Object.keys(verbs).find((key) => verbs[key] === done), name = what === 'Forest' ? 'woods' : what.toLowerCase()
const gain = [food && `+${food} food`, production && `+${production} production`].filter(Boolean).join(', ')
orders.push(fill('order-on', { verb, sign: verb, b: name, label: name === 'fallout' ? 'Clean up fallout' : verb === 'plant' ? 'Plant woods' : `${verb === 'clear' ? 'Clear' : 'Harvest'} ${name} (${gain})` }))
}
const person = game.rules.persons?.[u.person]
if (person) orders.push(fill('order-person', u.seat ? { verb: 'goto', b: u.seat[0], off: 'false', why: '', title: `Go to ${u.seat[1]}`, note: `Use ${person.name} there: ${person.text}` } : { verb: 'use', b: 0, off: String(!!u.noUse), why: u.noUse ?? '', title: `Use ${person.name}`, note: u.noUse || person.text }))
if (u.pillage) orders.push(fill('order-on', { verb: 'pillage', sign: 'pillage', b: 0, label: 'Pillage' }))
if (u.labour) orders.push(fill('order-on', { verb: 'labour', sign: 'labour', b: 0, label: `Work in the city: +${u.labour} production` }))
for (const [verb, what, have] of [['nuke', 'an atomic bomb', 0], ['fusion', 'a thermonuclear device', 1]]) if (u[verb]?.length) orders.push(fill('order-on', { verb: 'aim', sign: verb, b: verb, label: `Drop ${what} (${game.state.devices[have]} ready)` }))
if (u.paradrop?.length && game.drop?.id !== u.id) orders.push(fill('order-on', { verb: 'aim', sign: 'goto', b: 'paradrop', label: 'Paradrop' }))
if (u.airlift?.length && game.drop?.id !== u.id) orders.push(fill('order-on', { verb: 'aim', sign: 'airlift', b: 'airlift', label: 'Airlift' }))
for (const [hex, type] of u.raid ?? []) orders.push(fill('order-on', { verb: 'attack', sign: 'pillage', b: -1 - hex, label: `Raid the ${game.rules.units[type].name}` }))
if (u.patrol?.length && game.drop?.id !== u.id) orders.push(fill('order-on', { verb: 'aim', sign: 'patrol', b: 'patrol', label: u.post >= 0 ? 'Patrol elsewhere' : 'Patrol' }))
const aiming = game.drop?.id === u.id
if (aiming) orders.unshift(fill('order-on', { verb: 'unaim', sign: 'stop', b: 0, label: game.drop.verb === 'patrol' ? 'Cancel the patrol' : game.drop.verb === 'paradrop' ? 'Cancel the jump' : game.drop.verb === 'airlift' ? 'Cancel the flight' : 'Cancel the drop' }))
if (u.upgrade) orders.push(fill('order', { verb: 'upgrade', label: `Upgrade to ${better} (${u.upgrade} gold)` }))
if (!['civil', 'air'].includes(kind.class) && !u.fortified && !afloat(u.hex)) orders.push(fill('order', { verb: 'fortify', label: 'Fortify' }))
if (u.asleep || u.canSleep) orders.push(fill('order-on', { verb: 'sleep', sign: u.asleep ? 'wake' : u.health < 100 ? 'heal' : 'sleep', b: u.asleep ? 1 : 0, label: u.asleep ? 'Wake' : u.health < 100 ? 'Heal' : 'Sleep' }))
else if (u.canAlert && !u.exploring) orders.push(fill('order-on', { verb: 'sleep', sign: 'wake', b: 2, label: 'Alert: sleep until an enemy comes near' }))
else if (u.noSleep && !u.exploring) orders.push(fill('order-off', { verb: 'sleep', label: u.health < 100 ? 'Heal' : 'Sleep', why: u.noSleep }))
if (u.exploring || u.goal >= 0) orders.push(fill('order-on', { verb: 'halt', sign: 'stop', b: u.hex, label: 'Stop' }))
if (!['civil', 'air'].includes(kind.class) && !u.exploring) orders.push(fill(u.noExplore ? 'order-off' : 'order', { verb: 'explore', label: 'Explore', why: u.noExplore }))
if (u.escort >= 0 || u.canLink) orders.push(fill('order', { verb: 'link', label: u.escort >= 0 ? 'Unlink escort' : 'Escort formation' }))
if (idle(u)) orders.push(fill('order', { verb: 'skip', label: 'Skip turn' }))
if (kind.name !== 'Settler' || ownCities().length) orders.push(u.health < 100 && kind.class !== 'civil' ? fill('order-off', { verb: 'disband', label: 'Disband', why: 'A wounded unit cannot be disbanded' }) : fill('disband'))
const way = u.goal >= 0 ? turnsAlong(u, route(u.hex, u.goal)) : 0
const stopped = { enemy: 'It stopped: it saw an enemy.', healed: 'It is healthy again.', blocked: 'It stopped exploring because the way is blocked.', explored: 'It has explored all it can reach.' }[u.woke]
const press = fine.matches ? 'Right-click' : 'Tap'
const word = u.targets?.length ? goodTarget(u) >= 0 ? `${press} a red tile to attack.${kind.name === 'Scout' ? ' A Scout is weak in a fight.' : ''}` : 'An attack from here would go badly.' : kind.name === 'Builder' && !u.improve?.length && u.moves ? idleBuilder(u.hex) : kind.name === 'Settler' && advice(u).some((s) => s.hex === u.hex) ? 'A good place for a city.' : goldDots(u).length ? `${press} a ${kind.name === 'Settler' ? 'recommended tile' : 'tile with a gold dot'}.` : u.moves && u.reach?.length && !narrow.matches && !JSON.parse(localStorage.hints ?? '[]').includes('move') ? fine.matches ? 'Right-click a tile to move.' : 'Tap a tile to move. Hold it to look.' : ''
const tip = narrow.matches && kind.name === 'Settler' && advice(u).find((s) => s.hex === game.advice)
const hint = tip ? `${tip.words}.${tip.hex === u.hex ? '' : ' Tap it again to go there.'}` : u.held ? `${u.held}. ${u.targets?.length ? word : 'It can move again next turn.'}` : u.targets?.length ? `${stopped ? `${stopped} ` : ''}${word}` : stopped && u.noExplore ? u.noExplore : stopped || word
const boat = kind.range || ['civil', 'air'].includes(kind.class) ? 'At sea. Cannot fight, and is weak against fire from land.' : `At sea. It can attack an enemy on the shore beside it at -${game.rules.tuning.seaAttack}, and is weak against fire from land.`
const text = kind.support && state !== 'travel' ? kind.text : {
can: afloat(u.hex) && !u.targets?.length ? boat : hint,
half: afloat(u.hex) && !u.targets?.length ? boat : hint,
done: afloat(u.hex) && !u.targets?.length ? boat : u.moves ? 'Skipped, but it can still be moved.' : '',
rest: u.post >= 0 ? 'It meets enemy aircraft that attack its tile or the tiles next to it, until it gets another order.' : 'Move it or give it an order to wake it.',
asleep: u.health < 100 ? 'It wakes when healthy.' : ['civil', 'air'].includes(game.rules.units[u.type].class) ? 'Wakes for new work or a near enemy.' : 'Wakes when an enemy comes near.',
explore: 'Goes on by itself. Stops when a new enemy comes into sight or it is hurt.',
travel: `${u.held ? `${u.held}. Moves next turn` : u.moves ? 'To the marked tile' : 'Moves next turn'}, ${arrival(way)}. Any other order cancels it.`,
}[state]
const mark = fill('mark-' + state, { place: 'vertical-align:-2px' })
const aimText = game.drop?.verb === 'airlift' ? `Choose a city below, or ${fine.matches ? 'click' : 'tap'} one that is outlined on the map. The flight takes the turn.` : game.drop?.verb === 'paradrop' ? `${fine.matches ? 'Click' : 'Tap'} an outlined tile to jump there.` : game.drop?.verb === 'patrol' ? `${fine.matches ? 'Click' : 'Tap'} an outlined tile to guard it. It meets enemy aircraft on that tile and next to it.` : `${fine.matches ? 'Click' : 'Tap'} an outlined tile to drop it there. The red tiles are the blast.`
const flights = aiming && game.drop.verb === 'airlift' ? fill('flights', { rows: ownCities().filter((c) => u.airlift.includes(c.hex)).map((c) => fill('flight', { b: c.hex, name: c.name })).join('') }) : ''
const note = narrow.matches && !text && !aiming ? '' : fill('unit-state', { state, word: unitWord(u), text: aiming ? aimText : text, mark })
const line = narrow.matches ? factLine([[`${mark} ${facts[0][0]}`, facts[0][1]], ...facts.slice(1)]) + meter(u.health, 100) : table
return fill('unit-panel', { head, table: line, note, found: flights + (blocked && fill('small', { text: u.goal >= 0 || !barsCity(u.hex) ? blocked : !advice(u).length ? `${blocked} No good place in sight. Send a scout.` : advice(u)[0].far ? `${blocked} Nearest good place: ${advice(u)[0].far} tiles away, marked on the map.` : blocked }) + (u.pillage ? fill('small', { text: `Pillage burns this ${game.tiles[u.hex].district ?? game.rules.improvements[game.tiles[u.hex].improvement]?.name.toLowerCase() ?? 'work'}: ${u.pillage}.` }) : '') || ''), orders: orders.join('') })
}

export const buildSites = () => {
const r = game.rules
return game.tiles.flatMap((t) => {
if (t?.owner !== 0 || game.state.cities.some((c) => c.hex === t.hex)) return []
const ground = r.terrains[t.terrain].name
const flat = !t.hills && (!t.feature || t.feature === 5) && (['Grassland', 'Plains'].includes(ground) || ground === 'Desert' && t.river >= 0)
const wet = water.includes(t.terrain)
const wanted = t.resource >= 0 ? wet && r.resources[t.resource].sea || r.resources[t.resource].improvement : wet ? '' : t.hills && !t.feature ? 'Mine' : r.features[t.feature]?.name === 'Forest' ? 'Lumber Mill' : flat && 'Farm'
const broken = t.improvement >= 0 && game.state.burnt?.includes(t.hex)
const which = broken ? t.improvement : r.improvements.findIndex((i) => i.name === wanted)
if (which < 0 || !broken && t.improvement === which) return []
const tech = r.techs.findIndex((x) => x.name === r.improvements[which].tech)
const hex = wet ? neighbours(t.hex).find((h) => game.tiles[h] && !water.includes(game.tiles[h].terrain) && !game.state.cities.some((c) => c.hex === h)) : t.hex
return hex === undefined ? [] : [{ hex, name: r.improvements[which].name, tech: r.techs[tech], known: game.state.techs.includes(tech), resource: t.resource >= 0 }]
})
}

export const idleBuilder = (hex) => {
const sites = buildSites(), ready = sites.filter((x) => x.known)
const here = sites.find((x) => x.hex === hex && !x.known)
if (here) return `A ${here.name} can be built here once you know ${here.tech.name}.${ready.length ? ` Or ${fine.matches ? 'right-click' : 'tap'} a tile with a gold dot.` : ''}`
if (ready.length) return `Nothing to build on this tile. ${fine.matches ? 'Right-click' : 'Tap'} a tile with a gold dot.`
const next = sites.sort((a, b) => a.tech.cost - b.tech.cost)[0]
return next ? `Nothing to build yet: ${next.tech.name} lets you build a ${next.name}.` : 'Nothing left to build in your land. New land brings new work.'
}

export const errand = (u) => {
if (game.rules.units[u.type].name !== 'Builder') return -1
const dots = new Set(goldDots(u))
if (u.goal >= 0 || !dots.size || dots.has(u.hex)) return -1
if (u.site !== undefined) return u.site
for (const o of ownUnits()) if (o.id !== u.id && game.rules.units[o.type].name === 'Builder') dots.delete(o.goal >= 0 ? o.goal : o.hex)
const taken = new Set([...game.state.units, ...game.state.cities].filter((x) => x.owner !== 0).map((x) => x.hex))
taken.add(u.hex)
const foes = [...game.state.units.filter(hostile), ...game.tiles.filter((t) => t?.site > 1)]
const danger = (hex) => foes.some((f) => gap(f.hex, hex) < 3.6)
const open = frontier(u.hex)
for (let at; (at = open.pop()) !== undefined;) {
if (dots.has(at) && !danger(at)) return u.site = at
for (const hex of neighbours(at)) {
if (taken.has(hex)) continue
taken.add(hex)
if (game.tiles[hex] && !water.includes(game.tiles[hex].terrain) && !danger(hex)) open.push(hex)
}
}
return u.site = -1
}

export const barsCity = (hex) => {
const owner = game.tiles[hex]?.owner
if (owner > 0) return `This land belongs to ${nationName(owner)}.`
const town = game.state.cities.find((c) => gap(c.hex, hex) < 1.75 * (game.rules.tuning.cityDistance - .7))
if (!town && game.state.barred?.includes(hex)) return 'Too close to a city you have not seen.'
return town ? `Too close to ${town.name}: a city needs ${game.rules.tuning.cityDistance - 1} tiles between.` : ''
}

export const unsettled = (u) => barsCity(u.hex) || (u.moves ? 'Too close to a city you have not seen.' : 'No moves left this turn. It can found next turn.')

export const growth = (c) => c.held && c.surplus >= 0 ? 'Occupied: it grows again once there is peace with its founders.' : c.surplus > 0 ? `Grows in ${inTurns(turnsFor(c.need - c.food, c.surplus))}${c.housing - c.people <= 1 ? '. Little room: growing slowly.' : ''}` : c.surplus < 0 ? 'Starving' : c.people >= c.housing ? 'No room to grow. A Granary or an Aqueduct makes room.' : 'No spare food. A farm would help.'

export const effect = (item, bare) => {
if (item < game.rules.firstBuilding) {
const u = game.rules.units[item]
if (u.name === 'Settler') return 'Founds a new city. Needs 2 citizens.'
if (u.name === 'Builder') return 'Builds improvements on your tiles.'
const role = { scout: 'Fast explorer', melee: 'Melee', spear: 'Good against mounted', mounted: 'Mounted', ranged: 'Ranged', siege: 'Good against cities', air: u.bomber ? 'Bomber: strikes cities from afar' : 'Fighter: strikes units from afar' }[u.class]
if (!role) return u.text
return `${role}, strength ${u.strength}${u.ranged ? `, ranged ${u.ranged}` : ''}, ${u.move} moves`
}
const b = game.rules.buildings[item - game.rules.firstBuilding]
const parts = []
if (b.district) parts.push(b.good ? `+2 ${yieldNames[b.gives]} ${b.good}, +4 ${b.great}` : 'Room for its buildings')
if (b.victory && game.rules.tuning.moonPoints) parts.push(`+${game.rules.tuning.moonPoints + game.rules.tuning.scorePerWonder} points`)
b.yield?.forEach((v, i) => v && parts.push(`+${v} ${yieldNames[i]}`))
b.percent?.forEach((v, i) => v && parts.push(`+${v}% ${yieldNames[i]}`))
if (b.repairs) parts.push('Production mends the walls or Urban Defences until they are whole')
if (b.calms) parts.push(`war weariness falls by ${b.calms} more each turn`)
b.convert?.forEach((v, i) => v && parts.push(`${v}% of this city's production becomes ${yieldNames[i]}, turn after turn`))
if (b.housing) parts.push(`+${b.housing} housing`)
if (b.defence) parts.push(`+${b.defence} city defence, the city can strike`)
if (b.air) parts.push(`room for ${b.air}${b.after ? ' more' : ''} aircraft`)
if (b.level) parts.push(`new units start at level ${b.level}`)
if (b.waterFood) parts.push(`+${b.waterFood} food on water tiles`)
if (b.builderCharges) parts.push(`builders have ${b.builderCharges} more job${b.builderCharges === 1 ? '' : 's'}`)
if (b.growth) parts.push(`cities grow ${b.growth}% faster`)
if (b.homeDefence) parts.push(`+${b.homeDefence} defence in your land`)
if (b.tiles) parts.push(`${b.tileYield.map((v, i) => v && `+${v} ${yieldNames[i]}`).filter(Boolean).join(' and ')} on every ${b.tiles.replace('|', ' and ')} tile ${b.empire ? 'your cities work' : 'this city works'}`)
if (b.routeBonus) parts.push(`routes from here +${b.routeBonus} gold per bonus resource of this city`)
if (b.promote) parts.push('all your soldiers gain a promotion')
parts.push(...wonderWords(b))
if (b.people) parts.push(`+${b.people} citizen in every city`)
if (b.allHousing) parts.push(`+${b.allHousing} housing in every city`)
if (b.freeCivics) parts.push(`${b.freeCivics} civics at once, chosen by chance`)
if (b.boostCivics) parts.push(`boosts ${b.boostCivics} Atomic civic`)
if (b.envoys) parts.push(`+${b.envoys} envoys`)
if (b.routeIn) parts.push(`+${b.routeIn} science for every trade route ending here`)
if (b.routeLuxury) parts.push(`foreign routes from here +${b.routeLuxury} gold per luxury at the other end`)
if (b.farPercent) parts.push(`${b.farPercent.map((v, i) => v && `+${v}% ${yieldNames[i]}`).filter(Boolean).join(', ')} in cities more than ${b.far} tiles from here`)
if (b.empirePercent) parts.push(`${b.empirePercent.map((v, i) => v && `+${v}% ${yieldNames[i]}`).filter(Boolean).join(', ')} in every city`)
if (b.upkeep) parts.push(`costs ${b.upkeep} gold per turn`)
if (b.device && game.state.income < b.upkeep) parts.push('more than you earn: your treasury would shrink')
if (b.text && !bare) parts.push(b.text[0].toLowerCase() + b.text.slice(1, -1))
return parts.join(', ')
}

export const cityPanel = (c) => {
const signed = (v) => v > 0 ? `+${v}` : `${v}`
const facts = [...(c.owner === 0 ? [] : [['Citizens', c.people]]), [stat('strength', 'Defence'), c.power]]
if (c.owner !== 0 || c.health < game.rules.tuning.cityHealth) facts.push(['Health', `${c.health}\u2009/\u2009${game.rules.tuning.cityHealth}`])
if (c.wallMax) facts.push([c.urban ? 'Urban Defences' : 'Walls', `${c.wall}\u2009/\u2009${c.wallMax}`])
if (c.owner !== 0) return fill('city-other', { head: panelHead(c.owner, 'city', c.name), nation: nationName(c.owner), facts: factLine(facts) + (game.state.nations[c.owner]?.alive && !game.pair && !game.state.ending ? fill('deal-open', { nation: c.owner, label: game.state.nations[c.owner].war ? game.state.nations[c.owner].offered ? 'Accept peace' : 'Offer peace' : 'Make a deal' }) : '') })
const rate = c.rate ?? c.yield[1]
const launch = c.item >= game.rules.firstBuilding && game.rules.buildings[c.item - game.rules.firstBuilding].victory && game.rules.tuning.launchTurns
const wonder = c.item >= game.rules.firstBuilding && (game.rules.buildings[c.item - game.rules.firstBuilding].wonder || !!game.rules.buildings[c.item - game.rules.firstBuilding].district)
const project = c.item >= game.rules.firstBuilding && !!game.rules.buildings[c.item - game.rules.firstBuilding].convert
const why = c.buy ? `Buy now${c.item < game.rules.firstBuilding ? ', moves next turn' : ''}` : c.price > game.state.gold ? `Needs ${c.price - game.state.gold} more gold` : c.buyRefusal || 'Not possible this turn'
const current = c.item < 0 ? fill('now-empty') : project ? fill('now-project', { item: c.item, name: itemName(c.item), note: `${effect(c.item)}. Runs until you choose something else.` }) : fill('now', { item: c.item, name: itemName(c.item), stock: Math.min(c.stock, c.cost), cost: c.cost, time: c.stock < c.cost ? inTurns(turnsFor(c.cost - c.stock, rate)) : c.people < 2 && game.rules.units[c.item]?.name === 'Settler' ? 'waits for a second citizen' : 'waits for room', meter: meter(c.stock, c.cost),
launch: launch ? fill('small', { text: `This work cannot be rushed: at least ${launch} turns.` }) : '', buy: wonder || c.stock >= c.cost ? '' : fill(c.buy ? 'buy' : 'buy-off', { price: c.price, why, coin: icon(yieldNames[2]) }) })
const pulse = fill('growth', { people: c.people, housing: c.housing, growth: growth(c), surplus: signed(c.surplus), food: c.food, need: c.need, share: Math.max(0, Math.min(1, c.food / c.need)), power: c.grid?.[1] ? ` · power ${c.grid[0]} of ${c.grid[1]}` : '' })
const settler = game.rules.units.findIndex((u) => u.name === 'Settler')
const shop = new Map(c.shop?.map(([i, ...deal]) => [i, deal]))
const row = (i, note, off) => {
const button = fill(off ? 'produce-off' : 'produce', { item: i, chosen: String(i === c.item), queued: c.queue.indexOf(i) + 1 || '', advised: String(i === game.state.advice?.works[c.id]?.[0]), name: itemName(i), note, effect: effect(i) })
const [price, refusal] = shop.get(i) ?? []
return rises(c, i, price === undefined ? button : fill(refusal ? 'option-off' : 'option', { row: button, item: i, price, why: refusal || 'Buy now', coin: icon(yieldNames[2]) }))
}
const groups = [['Units', (i) => i < game.rules.firstBuilding], ['Buildings', (i) => i >= game.rules.firstBuilding && !game.rules.buildings[i - game.rules.firstBuilding].wonder && !game.rules.buildings[i - game.rules.firstBuilding].convert], ['Wonders', (i) => i >= game.rules.firstBuilding && game.rules.buildings[i - game.rules.firstBuilding].wonder], ['Projects', (i) => i >= game.rules.firstBuilding && !!game.rules.buildings[i - game.rules.firstBuilding].convert]]
const best = game.state.advice?.works[c.id]?.[0], place = (i) => ((b) => 2 * game.rules.buildings.findIndex((x) => x.name === (b.in ?? (b.district && b.name))) + !!b.in)(game.rules.buildings[i - game.rules.firstBuilding])
const work = ([i, cost, have, speed]) => row(i, game.rules.buildings[i - game.rules.firstBuilding]?.convert ? 'Repeats' : inTurns(turnsFor(cost - have, speed)))
const list = groups.map(([title, fits]) => {
const held = (c.locks ?? []).flatMap(([i, why]) => i >= 0 ? [[i, why]] : game.queuing === c.id ? [[-i, why]] : [])
const rows = [...c.options.filter(([i]) => fits(i) && !held.some(([h]) => h === i)).map((o) => [o[0], work(o)]), ...[...c.wants ?? [], ...held].filter(([i]) => fits(i)).map(([i, why]) => [i, row(i, why, true)])]
.sort(([a], [b]) => title === 'Buildings' ? !!c.plots?.[b] - !!c.plots?.[a] || place(a) - place(b) : (b === best) - (a === best)).map(([, html]) => html)
if (title === 'Units' && c.people < 2) rows.push(row(settler, 'needs 2 citizens', true))
return rows.length ? fill('group', { title, note: title === 'Units' && c.shop?.some(([, , why]) => why.startsWith('Only one')) ? fill('small', { text: 'One soldier bought this turn' }) : '', open: String(!game.folded.has(title)), rows: game.folded.has(title) ? '' : rows.join('') }) : ''
}).join('')
const trade = routePanel(c)
const focus = fill('foot', { buttons: ['Balanced', ...yieldNames].map((name, i) => fill('focus', { i: i - 1, b: i, chosen: String(i === c.focus), name, face: i ? icon(name) : name })).join('') + fill('citizens', { chosen: String(game.manage === c.id) }) })
const numbers = fill('yields-why', { list: yields(c.yield, true), open: String(!!game.why) }) + (game.why ? sourceTable(c) : '')
const land = game.state.ending ? '' : fill(c.buyable.length ? 'land' : 'land-off', { offer: c.offer.length ? fill('offer-button') : '', price: game.state.tilePrice, coin: icon(yieldNames[2]), refusal: c.tileRefusal })
const reach = c.nextTile > 0 ? fill('small', { text: `The border takes new land in ${inTurns(c.nextTile)}.` }) : ''
const seated = game.state.council?.seats.findIndex((x) => x.city === c.id) ?? -1
const about = `${c.creed >= 0 ? fill('small', { text: `Follows ${game.rules.faith.names[game.state.faith.creeds[c.creed].name]}.` }) : ''}${seated < 0 ? '' : fill('small', { text: `${game.rules.governors[seated].name}, ${game.rules.governors[seated].title}: ${game.state.council.seats[seated].left ? `arrives in ${inTurns(game.state.council.seats[seated].left)}` : 'in office'}` })}${land}${reach}${factLine(facts)}${c.strikes.length ? fill('order-line', { text: `City can strike: ${fine.matches ? 'right-click' : 'tap'} a red tile.` }) : ''}`
const built = builtList(c)
const head = panelHead(c.owner, 'city', c.name, narrow.matches ? numbers : '', ownCities().length > 1 ? fill('city-steps') : '', game.state.ending ? c.name : fill(game.renaming === `c${c.id}` ? 'rename-field' : 'rename-name', { key: `c${c.id}`, name: c.name }))
$('side').style.setProperty('--era-pic', `url(bg-era-${Math.min(5, Math.max(0, ...game.state.techs.map((t) => game.rules.techs[t].era)))}.webp)`)
if (!narrow.matches) return fill('city-wide', { head, numbers, pulse: game.state.ending ? '' : pulse, about, current: current + queueList(c), list: trade.sends + list + trade.running, built, focus })
return fill('city-sheet', { grip: fill('grip', { label: game.full ? 'Show less' : 'Show more' }), head, pulse: game.state.ending ? '' : pulse, current: current + queueList(c), list: trade.sends + list + trade.running, about, built, focus })
}

export const naturalAt = (hex) => {
const name = game.state.wonders?.find(([h]) => h === hex)?.[1]
return name && game.rules.naturalWonders.find((w) => w.name === name)
}

export const tileText = (t, headed) => {
const r = game.rules, wonder = naturalAt(t.hex)
const gives = (list) => list.map((n, i) => n && `+${n} ${['food', 'production', 'gold', 'science', 'culture'][i]}`).filter(Boolean).join(', ')
const marvel = wonder ? `. Natural wonder${wonder.own ? `: ${gives(wonder.own)} on it` : ''}${wonder.beside ? `${wonder.own ? ',' : ':'} ${gives(wonder.beside)} beside it` : ''}` : ''
const site = (t.site ? t.site === 1 ? ', Tribal village' : ', Raider camp' : '') + marvel
return (t.resource >= 0 ? fill('small', { text: aboutResource(t) }) : '') + fill('tile', { name: wonder && !headed ? `${wonder.name}, ${tileName(t)}` : tileName(t), site, yields: fill('yields', { list: yields(t.yields) }), owner: t.owner < 0 ? 'Unclaimed' : 'Owned by ' + (t.owner === 0 ? 'you' : nationName(t.owner)), sight: `${t.visible ? '' : ', out of sight'}${game.state.burnt?.includes(t.hex) ? `. Burnt ${game.rules.improvements[t.improvement]?.name.toLowerCase() ?? 'work'}: a Builder can repair it` : ''}${poison(game.state, t.hex) ? `. ${poison(game.state, t.hex)}` : ''}` })
}

export const levelsUp = (u, hex) => {
const town = game.state.cities.some((c) => c.hex === hex && c.owner)
const foe = game.state.units.find((x) => x.hex === hex && x.owner && !['civil', 'air'].includes(game.rules.units[x.type].class))
const [, dealt] = u.targets.find(([h]) => h === hex)
const gain = town ? 4 : Math.floor(dealt * .85) >= foe?.health ? 10 : 5
const { level1 = 15, level2 = 45, level3 = 90 } = game.rules.tuning
return u.level < 3 && u.xp + gain >= [level1, level2, level3][u.level]
}

export const forecast = (hex) => {
const unit = selectedUnit()
const hit = unit?.targets?.find(([h]) => h === hex)
const town = hit && game.state.cities.find((c) => c.hex === hex && c.owner), foe = hit && !town && game.state.units.find((u) => u.hex === hex && u.owner && !['civil', 'air'].includes(game.rules.units[u.type].class))
const left = town ? hit[6] ? town.wall : town.health : foe?.health
if (hit) return fill('fight', { text: hit[5] === 1 ? `A fighter patrol meets you: you deal ${hit[1]} to it, take ${hit[2]}. The target is not reached.` : `${town ? `Attack on ${town.name}` : foe ? `Attack on the ${game.rules.units[foe.type].name}` : 'Attack'}: you deal ${hit[1]}${left ? ` of ${left}` : ''}${hit[6] ? ' to the walls' : ''}, take ${hit[2]}${hit[5] ? ' (a fighter patrol meets you)' : ''}${levelsUp(unit, hex) ? '. A new level heals 25.' : ''}` })
return selectedCity()?.strikes?.includes(hex) ? fill('fight', { text: 'City strike' }) : ''
}

export const drawHover = () => {
const t = game.tiles[game.hover]
const aimed = game.aim >= 0 && game.aim === game.hover
$('hover').hidden = !t || game.armed !== game.hover && !aimed
if (!t) return
const fight = forecast(game.hover)
const keys = aimed ? fill('small', { text: fight ? 'Enter attacks. M picks the next target, Esc stops.' : `${wayTo(game.hover) || 'Arrows choose a tile.'} Esc stops.` }) : ''
const armed = game.armed === game.hover
paint($('hover'), fight + tileText(t) + (armed ? fill('again', { text: 'Tap again to attack.' }) : keys))
}

export const hintIds = ['danger', 'fortify', 'village', 'camp', 'escort', 'resource', 'trade', 'housing', 'wonder', 'district', 'boats', 'move']

export const drawHint = () => {
const el = $('hint'), now = performance.now()
if (game.sim || !game.state || now < game.quiet) return hideHint()
const blocked = !$('choice').hidden || game.state.ending || game.moment || game.waiting.length && !document.querySelector('dialog[open]') || game.busy || game.walking || !$('hover').hidden || document.querySelector('dialog[open], #menu:popover-open')
if (blocked || !game.stop && (localStorage.hintsOff === '1' || game.state.turn === 1 || game.error || $('news').checkVisibility() || $('studied')?.checkVisibility())) return hideHint()
if (!game.hint && !game.stop && hintIds.every((id) => JSON.parse(localStorage.hints ?? '[]').includes(id))) return hideHint()
const unit = selectedUnit(), city = selectedCity(), mine = unit?.owner === 0 ? game.rules.units[unit.type] : null
const list = city?.owner === 0 && !!city.options.length && !!document.querySelector('#side [data-act=produce]')
const nearest = (hexes) => hexes.toSorted((a, b) => gap(a, unit.hex) - gap(b, unit.hex)).find(spotOf)
const inView = (site) => game.tiles.find((t) => t?.visible && site(t.site) && spotOf(t.hex))?.hex
const near = (from, reach) => game.state.units.filter(hostile).some((u) => gap(u.hex, from) < reach)
const rows = {
stop: [game.stop?.text ?? '', () => game.stop && (selectedUnit() ? '#side .orders' : '#main')],
danger: ['A soldier inside the city helps defend it.', () => {
const soldiers = ownUnits().filter((u) => game.rules.units[u.type].class !== 'civil')
const town = ownCities().find((c) => near(c.hex, 8) && !soldiers.some((u) => u.hex === c.hex))
return town && `[data-key="c${town.id}"]`
}],
fortify: ['Fortify: a unit that holds its ground defends better.', () => mine && !['civil', 'air'].includes(mine.class) && unit.moves > 0 && near(unit.hex, 5) && '#side [data-verb=fortify]'],
village: ['Tribal village: the first to walk in gets a gift.', () => inView((site) => site === 1)],
camp: ['Dangerous: raiders come from here. Clear it for gold.', () => inView((site) => site > 1)],
escort: ['Take a soldier along. Alone it can be captured.', () => mine?.name === 'Settler' && !!ownCities().length && `[data-key="u${unit.id}"]`],
resource: ['A Builder on this tile makes its resource yours.', () => {
if (mine?.name !== 'Builder') return
return nearest(buildSites().filter((x) => x.known && x.resource).map((x) => x.hex))
}],
trade: ['A trade route brings food, production or gold every turn.', () => city?.owner === 0 && !!city.targets?.length && game.state.freeRoutes > 0 && '#side [data-act=sends]'],
housing: ['Housing is short, so this city grows slowly. Farms or a Granary make room.', () => city?.owner === 0 && city.housing - city.people <= 1 && '#side .pulse'],
wonder: ['Only one nation can finish each wonder.', () => {
const item = list && city.options.find(([i]) => i >= game.rules.firstBuilding && game.rules.buildings[i - game.rules.firstBuilding].wonder)?.[0]
return item && `#side [data-act=produce][data-b="${item}"]`
}],
district: ['A new district rises with this building, on a tile the game picks.', () => list && `#side [data-act=produce][data-b="${city.options.find(([i]) => city.plots?.[i] && city.plots[i][0] !== i)?.[0]}"]`],
boats: ['Boats cross coast and lake tiles. Put a soldier ashore first, then bring settlers.', () => mine && unit.moves > 0 && !afloat(unit.hex) && !!unit.reach?.some((h) => water.includes(game.tiles[h]?.terrain)) && '#side .facts'],
move: ['Tap a tile to move. Hold it to look.', () => narrow.matches && mine && unit.moves > 0 && !!unit.reach?.length && !unit.targets?.length && '#side .facts'],
}
let hint = game.hint, at = null
if (hint) {
hint.left -= el.matches('[data-over]') ? 0 : Math.min(500, now - hint.last)
at = rows[hint.id][1]()
if (hint.left <= 0 || !spotOf(at) || game.stop && hint.id !== 'stop') {
if (hint.id === 'stop') game.stop = null
hint = game.hint = null
}
}
if (!hint) {
const seen = JSON.parse(localStorage.hints ?? '[]')
const turn = `${game.state.run}:${game.state.turn}`
const id = game.stop ? spotOf(at = rows.stop[1]()) && 'stop' : game.hinted !== turn && hintIds.find((key) => !seen.includes(key) && spotOf(at = rows[key][1]()))
if (id) {
hint = game.hint = { id, left: Math.max(6000, 3000 + 300 * rows[id][0].split(' ').length) }
if (id !== 'stop') {
learn(id)
game.hinted = turn
}
}
}
if (!hint) return hideHint()
hint.last = now
paint(el, fill('hint', { text: fine.matches ? rows[hint.id][0] : rows[hint.id][0].replace('Right-click', 'Tap') }))
el.hidden = false
if (!el.matches(':popover-open')) el.showPopover()
const parts = [$('main'), ...$('main').querySelectorAll('small')].map((e) => e.getBoundingClientRect()).filter((r) => r.width)
const dial = {
left: Math.min(...parts.map((r) => r.left)), top: Math.min(...parts.map((r) => r.top)),
right: Math.max(...parts.map((r) => r.right)), bottom: Math.max(...parts.map((r) => r.bottom)),
}
const spot = spotOf(at), w = el.offsetWidth, h = el.offsetHeight
const panel = typeof at === 'string' && document.querySelector(at).closest('#side')?.getBoundingClientRect(), aside = panel && panel.right + 10 + w <= Math.min(document.documentElement.clientWidth, dial.left) - 8
const above = (panel || spot).top - h - 10 >= 8
let top = aside ? Math.max(8, Math.min(innerHeight - h - 8, (spot.top + spot.bottom - h) / 2)) : above ? (panel || spot).top - h - 10 : spot.bottom + 10
let left = aside ? panel.right + 10 : Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, (spot.left + spot.right - w) / 2))
const onDial = left < dial.right && left + w > dial.left && top < dial.bottom && top + h > dial.top
if (onDial && dial.left - w - 8 >= 8) left = dial.left - w - 8
else if (onDial) top = dial.top - h - 10
const block = $('side').getBoundingClientRect()
if (!panel && block.width && left < block.right && left + w > block.left && top < block.bottom && top + h > block.top) {
if (block.top - h - 10 >= 8) top = block.top - h - 10
else left = block.right + 10
}
const legend = $('legend').getBoundingClientRect()
if (legend.width && left < legend.right && left + w > legend.left && top < legend.bottom && top + h > legend.top) top = legend.top - h - 10 >= 8 ? legend.top - h - 10 : legend.bottom + 10
const corner = $('open-research').getBoundingClientRect()
if (corner.width && left < corner.right && left + w > corner.left && top < corner.bottom && top + h > corner.top) top = corner.bottom + 10
el.dataset.side = aside ? 'right' : above || top < spot.top ? 'above' : 'below'
el.style.left = `${Math.round(left)}px`
el.style.setProperty('--at', `${Math.max(14, Math.min(w - 14, (spot.left + spot.right) / 2 - left))}px`)
el.style.top = `${Math.round(top)}px`
if (narrow.matches) {
const floor = $('feed').getBoundingClientRect().bottom + 8
if (top < floor && floor + h > (panel || block).top && block.width) return hideHint()
el.style.top = `${Math.round(Math.max(top, floor))}px`
}
el.toggleAttribute('data-over', !!game.pointer && game.pointer[0] >= left && game.pointer[0] <= left + w && game.pointer[1] >= top && game.pointer[1] <= top + h)
}

export const hideHint = () => {
$('hint').hidden = true
if ($('hint').matches(':popover-open')) $('hint').hidePopover()
}

export const learn = (...ids) => localStorage.hints = JSON.stringify([...new Set([...JSON.parse(localStorage.hints ?? '[]'), ...ids])])

export const spotOf = (at) => {
if (typeof at === 'string') {
const el = document.querySelector(at), box = el?.getBoundingClientRect()
return box?.width && !el.closest('[hidden]') && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth ? box : null
}
if (typeof at !== 'number') return null
const [x, y, depth] = game.world.place(at, .2)
return depth > 0 && x > 0 && x < innerWidth && y > 0 && y < innerHeight && $('map').contains(document.elementFromPoint(x, y)) ? { left: x - 14, right: x + 14, top: y - 14, bottom: y + 14 } : null
}

const tight = matchMedia('(max-width: 700px), (max-height: 500px)')

export const newsFolded = () => tight.matches && !game.allNews && !game.error && !!game.sel && !$('side').hidden && (game.sel.kind !== 'unit' || performance.now() > game.newsUntil || innerHeight <= 500 && $('legend').checkVisibility())

export const drawNews = () => {
const offers = game.state.ending ? [] : game.state.nations.flatMap((n, i) => (game.sued[i] = n.offered && n.alive ? game.sued[i] ?? game.state.turn : undefined) === game.state.turn ? [[19, -4, 0, `${nationName(i)} ${agree(nationName(i), 'offers', 'offer')} peace.`]] : [])
if (!game.state.ending) game.state.nations.forEach((n, i) => {
if (i && n.study >= 0 && game.state.ways & 1 && !game.state.beyond) offers.unshift([19, -4, 0, `${nationName(i)} ${agree(nationName(i), 'wins', 'win')} by ${game.rules.techs.find((t) => t.victory).name} in ${inTurns(n.study)}: take ${game.state.cities.find((c) => c.hex === n.studyAt)?.name ?? game.rules.nations[n.type].cities[0]} to stop it.`])
})
const sorted = [...game.error ? [[16, -1, 0, game.error]] : [], ...offers, ...game.news.toSorted((a, b) => (b[4] === 'nuke') - (a[4] === 'nuke') || bad(b) - bad(a) || [0, 1, 3, 21, 24, 28, 30].includes(a[0]) - [0, 1, 3, 21, 24, 28, 30].includes(b[0]))].filter((entry) => !game.dropped.has(entry[3]))
const list = sorted.map((entry) => fill(newsOpens(entry) ? 'news-line' : 'news-line-off', { mark: bad(entry) ? 'class="bad"' : [2, 6].includes(entry[0]) && actor(entry[3]) >= 0 ? `class="by" ${nationStyle(actor(entry[3]))}` : '', act: newsAct(entry), hex: entry[1], face: newsMark(entry[0], entry[3]), text: entry[3] }))
const top = sorted[0]?.[3] ?? '', count = list.length
if (top !== game.newsTop) {
game.newsTop = top
game.newsUntil = performance.now() + Math.min(10000, Math.max(6000, 2000 + 300 * top.split(/\s+/).length))
}
const folded = newsFolded()
if (count && game.allNews) list.push(fill('news-all'))
if (count > 1 || count && tight.matches) list.push(fill('news-more', { label: game.allNews ? 'Show one line' : 'Show all news', face: game.allNews ? 'Less' : folded ? icon('news') + count : '+' + (count - 1) }))
$('news').classList.toggle('folded', folded)
$('news').classList.toggle('lone', count === 1)
$('news').hidden = !list.length
$('news').classList.toggle('open', game.allNews)
$('news').classList.toggle('error', !!game.error)
$('news').classList.toggle('urgent', !!sorted.length && (bad(sorted[0]) || !!offers.length))
paint($('news'), list.join(''))
drawKept()
}
