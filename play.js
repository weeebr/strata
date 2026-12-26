import { askAt, closeChoice, eaten, inTown } from './choice.js'
import { draw, drawMarks, drawPick, drawSide, float } from './hud.js'
import { queue, say } from './link.js'
import { endMoment, goldLeft, pump } from './moments.js'
import { agree, $, atWar, fill, fine, game, idle, inTurns, itemName, minorOf, narrow, nationName, ownCities, ownUnits, paint, selectedCity, selectedUnit, sound, turnsFor, verbs, water, choosable, picking } from './page.js'
import { afloat, canSea, openTile } from './sea.js'
import { swapMate, swapSign, trace } from './way.js'
import { barsCity, buildSites, drawHint, drawHover, drawNews, errand, pending } from './panels.js'
import { minorAt } from './city-states.js'
import { advice } from './sites.js'
import { confirmThen, hasEnded, otherName, pairWait } from './screens.js'
import { civicStep, nextStep, routeStep, striking } from './steps.js'
import { dropAt, warAsk } from './war.js'
import { turnsToLearn } from './tree.js'

export const press = (force, keyed) => {
if (game.sim || game.busy) return
const quick = performance.now() - game.since <= 300
if (force === true && !game.state.ending) return quick ? undefined : say([verbs.end, 0, 0])
if (game.moment?.picks && $('moment').checkVisibility()) return keyed && $('moment').querySelector('.picks button')?.focus()
pump()
const up = game.moment
if (up && performance.now() - up.since < 250) return
if (up) endMoment()
const step = pairWait() ?? nextStep()
if (up && (keyed || step.label === 'End turn')) return
if (!step.sel && game.sel && game.sel.kind !== 'unit') choose(null)
if (quick && ['End turn', 'Sleep until moved', 'Fire'].includes(step.label)) return
if (keyed && step.label === 'Sleep until moved') {
choose(step.sel, step.hex)
return refuse('Space skips this unit, Z puts it to sleep.')
}
if (step.label === 'Unit needs orders' && step.sel.id === selectedUnit()?.id) {
step.run()
if (keyed) $('side').querySelector('button[data-verb]:not([data-why])')?.focus()
const guard = ['civil', 'air'].includes(game.rules.units[step.sel.type].class) ? '' : ', F to fortify'
game.stop = { text: fine.matches ? `Right-click a tile to move, or give an order. Press Space to skip${guard}.` : 'Tap a tile to move, or give an order: Skip turn or Sleep.' }
game.hint = null
game.quiet = 0
drawHint()
for (const button of $('side').querySelectorAll('.orders button')) button.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 450, iterations: 2 })
return
}
if (!narrow.matches && step.label === 'Choose production' && game.sel?.kind === 'city' && game.sel.id === step.sel.id) return $('side').querySelector('[data-act=produce][data-advised=true]:not(:disabled), [data-act=produce]:not(:disabled)')?.focus()
const open = narrow.matches && ['Choose production', 'Send trade route'].includes(step.label) && game.sel?.kind === 'city' && game.sel.id === step.sel.id
step.run()
if (keyed && step.label === 'Choose production') $('side').querySelector('[data-act=produce][data-advised=true]:not(:disabled), [data-act=produce]:not(:disabled)')?.focus()
if (keyed && step.label === 'Send envoy') $('side').querySelector('[data-act=envoy]')?.focus()
if (keyed && step.label === 'Send trade route') $('side').querySelector('[data-act=route]')?.focus()
if (keyed && step.sel?.kind === 'pick') document.querySelector('#decide[open] [data-act=answer], #side [data-act=answer]')?.focus()
if (keyed && step.label === 'Choose dedication') $('moment').querySelector('.picks button')?.focus()
if (!open) return
game.full = true
draw()
}

export const hostile = (u) => u.owner !== 0 && game.rules.units[u.type].class !== 'civil' && atWar(u.owner)

export const threatened = () => {
const foes = game.state.units.filter(hostile)
const close = (hex) => foes.some((f) => gap(f.hex, hex) < 3.6)
const under = [
...ownCities().filter((c) => c.health < game.rules.tuning.cityHealth && close(c.hex)).map((c) => ({ key: `city${c.id}`, label: `${c.name} under attack`, sel: { kind: 'city', id: c.id }, hex: c.hex })),
...ownUnits().filter((u) => u.moves > 0 && u.goal < 0 && (game.rules.units[u.type].class === 'civil' && !ownCities().some((c) => c.hex === u.hex) || u.health < 50) && close(u.hex)).map((u) => ({ key: `unit${u.id}`, label: `${game.rules.units[u.type].name} in danger`, sel: { kind: 'unit', id: u.id, type: u.type, owner: 0 }, hex: u.hex })),
]
for (const key of game.warned) if (!key.includes(':') && ![...ownCities().map((c) => [`city${c.id}`, c.hex]), ...ownUnits().map((u) => [`unit${u.id}`, u.hex])].some(([k, hex]) => k === key && close(hex))) game.warned.delete(key)
return under.filter((d) => !game.warned.has(d.key) && !game.warned.has(`${d.key}:${game.state.turn}`))
}

export const asks = (u) => idle(u) && !useless(u) && !u.exploring && !!(u.reach?.length || u.targets?.length || u.improve?.length || u.found) && !game.passed.has(`next${u.id}:${game.state.turn}`) && (!game.passed.has(`moved${u.id}:${game.state.turn}`) || !!u.targets?.length || !!u.improve?.length)

export const useless = (u) => {
const { name } = game.rules.units[u.type]
return !u.improve?.length && !u.chores?.length && !u.found && name === 'Builder' && errand(u) < 0
}

export const nextIdle = (step = 1) => {
const waiting = ownUnits().filter((u) => idle(u) && !useless(u))
const at = waiting.findIndex((u) => u.id === selectedUnit()?.id)
const next = waiting.at((at < 0 ? Math.min(step, 0) : at + step) % waiting.length)
if (next) choose({ kind: 'unit', id: next.id, type: next.type, owner: 0 }, next.hex)
}

export const note = (text) => {
game.news.push([0, -1, 0, text])
$('saves').close()
drawNews()
}

export const drawMain = () => {
if (game.sim) return
$('main').disabled = false
document.body.classList.toggle('busy', game.busy)
if (game.busy) {
game.slow ||= setTimeout(() => {
$('main').setAttribute('aria-disabled', true)
paint($('main'), 'Working...')
}, 1000)
return
}
clearTimeout(game.slow)
game.slow = 0
$('main').setAttribute('aria-disabled', false)
const wait = pairWait()
const label = (wait ?? nextStep()).label
const left = (c) => turnsFor(c.cost - c.stock, c.rate ?? c.yield[1])
const rush = label === 'End turn' && !game.state.ending && ownCities().filter((c) => c.buy && c.item >= 0 && !(c.item >= game.rules.firstBuilding && game.rules.buildings[c.item - game.rules.firstBuilding].wonder) && left(c) > 2).sort((a, b) => left(b) - left(a))[0]
const next = label === 'End turn' && game.state.turn < game.state.turns && coming().rows[0]
const count = !game.state.ending && !wait && label !== 'End turn' && waitingCount()
$('main').style.setProperty('--waiting', count || 0)
const turned = game.dial?.turn !== game.state.turn
if (turned || count > game.dial.most) game.dial = { turn: game.state.turn, most: count || 0 }
$('main').style.setProperty('--share', game.dial.most ? (count || 0) / game.dial.most : 0)
const counted = count ? fill('main-count', { label, count }) : label
const dry = label === 'End turn' && !game.state.ending ? goldLeft(game.state) : Infinity
const html = wait?.next ? fill('main-next', wait) : hasEnded(1) && !hasEnded(0) ? fill('main-next', { label: counted, next: `${otherName()} has ended the turn` }) : dry <= 5 ? fill('main-next', { label, next: dry ? `Gold runs out in ${inTurns(dry)}` : 'No gold to pay your units' }) : rush ? fill('main-next', { label, next: `${rush.name} can buy ${itemName(rush.item)}: ${rush.price} gold` }) : next ? fill('main-next', { label, next: `${next[2]} in ${inTurns(next[1])}` }) : counted
if (turned || $('main').shown !== html) game.since = performance.now()
$('main').classList.toggle('long', /\S{10}/.test(label))
$('main').classList.toggle('turn-end', label === 'End turn')
paint($('main'), html)
const still = label === 'End turn' && !game.state.ending && !hasEnded(0) ? ownUnits().filter((u) => idle(u) && !useless(u)).length : 0
$('still').hidden = !still
$('still').textContent = `${still} can still move`
}

export const waitingCount = () => (game.state.research < 0 && game.state.studies.length ? 1 : 0)
+ (civicStep() ? 1 : 0) + (routeStep() ? 1 : 0)
+ ownCities().filter((c) => c.item < 0 && c.options.length).length
+ pending().length
+ ownUnits().filter(asks).length
+ striking().length

export const coming = () => {
const s = game.state, cities = ownCities()
const study = s.studies.find(([t]) => t === s.research)
const rows = [
...cities.filter((c) => c.item >= 0 && !game.rules.buildings[c.item - game.rules.firstBuilding]?.convert).map((c) => [itemName(c.item), turnsFor(c.cost - c.stock, c.rate ?? c.yield[1]), cities.length > 1 ? `${c.name}: ${itemName(c.item)}` : itemName(c.item)]),
...study ? [[game.rules.techs[s.research].name, turnsToLearn(study[1], study[2]), game.rules.techs[s.research].name]] : [],
...cities.filter((c) => c.nextTile > 0).map((c) => [`${c.name} takes new land`, c.nextTile, `${c.name} takes new land`]),
...cities.filter((c) => c.surplus > 0).map((c) => [`${c.name} grows`, turnsFor(c.need - c.food, c.surplus), `${c.name} grows`]),
].filter(([, turns]) => turns).sort((a, b) => a[1] - b[1])
const deed = (s.ambitions ?? []).filter((a) => a.holder < 0).sort((a, b) => b.own / b.target - a.own / a.target)[0]
const rival = s.nations.map((n, i) => i).filter((i) => i && s.nations[i].score >= 0 && s.nations[i].alive).sort((a, b) => s.nations[b].score - s.nations[a].score)[0]
const gap = rival ? s.nations[rival].score - s.nations[0].score : 0
return {
rows,
notes: !rival || !s.nations[0].score ? [] : [deed && `Deed, ${deed.points} points: ${deed.text} (so far ${deed.own} of ${deed.target})`, rival && (gap > 0 ? `${nationName(rival)} ${agree(nationName(rival), 'leads', 'lead')} you by ${gap} ${gap === 1 ? 'point' : 'points'}` : gap ? `You lead by ${-gap} ${gap === -1 ? 'point' : 'points'}` : `Level with ${nationName(rival)} on score`)].filter(Boolean),
}
}

export const neighbours = (hex) => game.world.adjacent[hex] ?? []

export const stepCost = (hex, from = -1) => {
const t = game.tiles[hex]
if (from >= 0 && afloat(from) !== afloat(hex)) return 99
if (from >= 0 && game.state.rails?.includes(hex) && game.state.rails.includes(from)) return .25
const paved = game.state.roads?.includes(hex)
const ground = !t || paved ? 1 : afloat(hex) ? t.feature === 6 ? 2 : 1 : 1 + t.hills + (t.feature > 0 && t.feature < 4)
const wades = from >= 0 && t?.river >= 0 && game.tiles[from]?.river < 0 && !(paved && game.state.roads.includes(from) && game.state.techs.some((i) => game.rules.techs[i].era > 0))
return wades ? ground + 2 : ground
}

export const foeAt = (hex) => {
const town = game.state.cities.find((c) => c.hex === hex)
return town && town.owner !== 0 ? town.owner : game.state.units.find((u) => u.hex === hex && u.owner !== 0)?.owner
}

export const goalOf = (unit, hex) => {
const tile = game.tiles[hex], foe = foeAt(hex)
if (!tile || hex === unit.hex) return -1
if (foe === undefined) return openTile(tile.terrain) ? hex : -1
const open = game.rules.units[unit.type].class !== 'civil' && atWar(foe)
return open ? freeNextTo(hex, unit.hex)?.hex ?? -1 : -1
}

export const plot = () => {
const unit = selectedUnit()
game.route = []
if (unit?.owner !== 0 || game.drop || game.state.ending || unit.targets?.some(([h]) => h === game.hover)) return
const aimed = (fine.matches || game.aim >= 0 || game.armed === game.hover) && game.hover >= 0 ? goalOf(unit, game.hover) : -1
const to = aimed >= 0 ? aimed : unit.goal >= 0 ? unit.goal : errand(unit)
if (to >= 0) game.route = route(unit.hex, to)
swapSign(aimed < 0 ? -1 : game.hover)
}


// FIFO within each integer cost preserves the old stable sort's tie order.
// Entry cost depends only on the destination, so first discovery is optimal.
export const frontier = (from) => {
const buckets = [[from]]
let head = 0
return {
cost: 0,
push(hex) {
const cost = this.cost + stepCost(hex)
;(buckets[cost] ??= []).push(hex)
},
pop() {
while (this.cost < buckets.length) {
const row = buckets[this.cost]
if (row && head < row.length) return row[head++]
this.cost++
head = 0
}
},
}
}

export let preview
export const route = (from, to) => {
if (preview?.state !== game.state || preview.from !== from) {
const barred = new Set([...game.state.units, ...game.state.cities].filter((x) => x.owner !== 0).map((x) => x.hex))
preview = { state: game.state, from, barred, back: new Map([[from, from]]), open: frontier(from) }
}
const { back, barred, open } = preview
while (!back.has(to)) {
const at = open.pop()
if (at === undefined) break
for (const hex of neighbours(at)) {
if (back.has(hex) || !openTile(game.tiles[hex]?.terrain)) continue
back.set(hex, at)
if (!barred.has(hex) || hex === to) open.push(hex)
}
}
const path = [to]
while (path.at(-1) !== from) path.push(back.get(path.at(-1)) ?? from)
return path.reverse()
}
export const leave = (escaped) => {
if (closeChoice()) return
if (game.drop) return (game.drop = null), draw()
if (escaped && game.moment) return game.moment.id === 8 && game.moment.picks ? undefined : endMoment()
if (game.allNews) {
game.allNews = false
return drawNews()
}
if (game.armed >= 0) {
game.armed = game.hover = -1
drawHover()
drawMarks()
plot()
return trace()
}
if (game.full) {
game.full = false
return drawSide()
}
if (game.sel) choose(game.back, -1)
}

export const choose = (sel, hex, full = false) => {
closeChoice()
game.queuing = undefined
if (sel?.kind === 'city') localStorage.lens = ''
if (sel?.kind !== 'city' || sel.id !== game.manage) game.manage = -1
if (sel?.kind !== 'city' || sel.id !== game.sel?.id) game.sending = ''
if (sel) sound.play(sel.kind === 'city' ? 'select city' : sel.kind === 'unit' ? `select ${game.rules.units[game.state.units.find((u) => u.id === sel.id)?.type]?.name}` : 'select')
const left = pending().find((p) => p.sel.kind === game.sel?.kind && p.sel.id === game.sel.id)
if (left && !['pick', 'deal'].includes(left.sel.kind) && (sel?.kind !== left.sel.kind || sel.id !== left.sel.id)) game.passed.add(left.key)
clearTimeout(game.glide)
game.due = !sel && ['offer', 'land', 'site', 'spend', 'pick', 'research', 'civics'].includes(game.sel?.kind) ? performance.now() + 250 : 0
game.full = full
game.back = ['offer', 'land', 'site', 'spend', 'pick'].includes(sel?.kind) && (sel.kind !== game.sel?.kind || sel.id !== game.sel.id) ? game.sel : null
game.sel = sel
game.armed = game.aim = -1, game.drop = null
game.error = ''
if (hex >= 0) game.world.focus(hex)
drawPick()
}

const keepCitizen = (hex) => {
if (!game.state.ending && selectedCity()?.swap?.includes(hex)) return say([verbs.swap, game.sel.id, hex]).then(() => {
game.swapped = game.error ? '' : selectedCity()?.name
drawSide()
})
if (!game.state.ending && game.tiles[hex]?.city === game.sel.id && selectedCity()?.hex !== hex) return say([verbs.citizen, game.sel.id, hex])
game.manage = -1
draw()
}

export const select = (hex, key) => {
if (hex < 0) return choose(null, -1)
if (!key && claims(hex)) return claim(hex)
if (key?.[0] === 's' || key?.[0] === 'n') return choose({ kind: 'tile', hex }, -1)
if (!key && game.sel?.kind === 'city' && game.manage === game.sel.id) return keepCitizen(hex)
const pressed = key?.[0] === 'u' && game.state.units.find((u) => u.id === +key.slice(1))
if (pressed) return game.sel?.kind === 'unit' && game.sel.id === pressed.id ? undefined : choose({ kind: 'unit', id: pressed.id, type: pressed.type, owner: pressed.owner }, -1)
if (minorAt(hex)) return game.sel?.kind === 'tile' && game.sel.hex === hex ? leave() : choose({ kind: 'tile', hex }, -1)
if (!key && inTown(hex).length > 1) return askAt(null, hex, null, inTown(hex))
const here = [
...game.state.units.filter((u) => u.hex === hex).map((u) => ({ kind: 'unit', id: u.id, type: u.type, owner: u.owner })),
...game.state.cities.filter((c) => c.hex === hex).map((c) => ({ kind: 'city', id: c.id, owner: c.owner })),
].sort((a, b) => !!a.owner - !!b.owner)
if (game.tiles[hex]?.owner === 0 && game.rules.improvements[game.tiles[hex].improvement]?.name === 'Missile Silo') here.push({ kind: 'tile', hex })
const at = here.findIndex((s) => s.kind === game.sel?.kind && s.id === game.sel.id)
const hit = key && here.findIndex((s) => s.kind[0] === key[0] && s.id === +key.slice(1))
const next = key ? hit !== at && here[hit] : here[at + 1]
if (next) return choose(next, -1)
if (game.sel) return leave()
choose(game.tiles[hex] ? { kind: 'tile', hex } : null, -1)
}

const claims = (hex) => picking.includes(game.sel?.kind) && !game.state.ending && choosable(ownCities().find((c) => c.id === game.sel.id)).includes(hex)

export const claim = async (hex) => {
const { kind, id, item } = game.sel
if (kind !== 'site') return say([kind === 'land' ? verbs.buytile : verbs.border, id, hex])
choose({ kind: 'city', id, owner: 0 }, -1)
await say([verbs.place, hex, item])
}

export const order = (hex, city = selectedCity(), unit = selectedUnit()) => {
if (game.state.ending || hex < 0) return
if (game.drop?.id < 0 || ['patrol', 'paradrop', 'airlift'].includes(game.drop?.verb)) return dropAt(hex)
if (game.busy) {
sound.play('button')
if (city?.strikes?.includes(hex)) queue('city', city.id, hex)
else if (unit?.owner === 0 && hex !== unit.hex) queue('unit', unit.id, hex)
return
}
if (city?.strikes?.includes(hex)) return say([verbs.strike, city.id, hex])
if (!unit && (city || game.sel?.kind === 'tile')) return refuse('Select a unit to move it.')
if (unit?.owner === 0 && hex === unit.hex && unit.goal >= 0) return say(['go', unit.id, hex])
if (unit?.owner !== 0 || hex === unit.hex && !unit.targets?.some(([h]) => h === hex)) return
if (warAsk(hex, unit)) return
if (unit.targets?.some(([h]) => h === hex)) return say([verbs.attack, unit.id, hex])
if (unit.reach?.includes(hex) || swapMate(unit, hex)) return say([verbs.move, unit.id, hex])
const tile = game.tiles[hex], kind = game.rules.units[unit.type]
if (!tile && kind.class !== 'air') return say(['go', unit.id, hex])
if (kind.class === 'air') return refuse('Aircraft strike within their range or move to your city with room.')
const foe = foeAt(hex)
if (foe !== undefined) {
if (kind.class === 'civil') return refuse(`A ${kind.name} cannot attack.`)
if (!atWar(foe)) return refuse(`You are at peace with ${nationName(foe)}.`)
if (kind.range > 1 && unit.moves && gap(unit.hex, hex) < 1.75 * kind.range) return say([verbs.attack, unit.id, hex])
if (gap(unit.hex, hex) < 1.8) return refuse(unit.moves ? 'This unit cannot attack that now.' : 'No moves left this turn.')
const goal = freeNextTo(hex, unit.hex)
return goal ? say(['go', unit.id, goal.hex]) : refuse('No free tile next to it.')
}
if (tile.terrain === 8) return refuse('Units cannot cross mountains.')
if (water.includes(tile.terrain) && !canSea(tile.terrain)) return refuse(tile.terrain === 0 ? 'The open sea needs Astronomy' : 'Your people need Sailing to cross water')
if (gap(unit.hex, hex) < 1.8 && game.state.units.filter((u) => u.hex === hex).some((u) => game.rules.units[u.type].class !== 'air' && kind.class !== 'air' && (game.rules.units[u.type].class === 'civil') === (kind.class === 'civil') && !game.rules.units[u.type].support === !kind.support)) return refuse('Another of your units stands there.')
say(['go', unit.id, hex])
}

export const refuse = (why) => {
sound.play('refuse')
const unit = selectedUnit()
const atUnit = unit?.owner === 0 && !document.querySelector('dialog[open]')
game.error = atUnit ? '' : why
if (atUnit) {
$('labels').querySelector('.refusal')?.parentElement.remove()
float(unit.hex, why, -1, 'refusal')
}
drawNews()
}

export const gap = (a, b) => {
const { X, Z } = game.world
return Math.hypot(X[a] - X[b], Z[a] - Z[b])
}

export const freeNextTo = (hex, from) => neighbours(hex).map(h => game.tiles[h])
.filter((t) => t && !water.includes(t.terrain) && !game.state.units.some((u) => u.hex === t.hex) && !game.state.cities.some((c) => c.hex === t.hex))
.sort((a, b) => gap(a.hex, from) - gap(b.hex, from))[0]

export const tap = (hex, key) => {
if (eaten() && !key) return
if (hex < 0) return choose(null, -1)
const unit = selectedUnit(), city = selectedCity()
const mine = unit?.owner === 0 && !game.state.ending
if (key?.[0] === 's' || key?.[0] === 'n') {
if (!mine) return choose({ kind: 'tile', hex }, -1)
key = null
}
const known = game.tiles[hex]
const target = unit?.targets?.some(([h]) => h === hex), strike = city?.strikes?.includes(hex)
const arm = (words) => {
if (game.armed === hex) {
game.hover = -1
return say(words)
}
game.armed = game.hover = hex
drawHover()
drawMarks()
plot()
trace()
}
if (target || strike) return arm(target ? [verbs.attack, unit.id, hex] : [verbs.strike, city.id, hex])
if (unit?.owner === 0 && !game.state.ending && (!key || key[0] === 'u' && (game.state.nations[foeAt(hex)]?.canWar || minorOf(foeAt(hex))?.declare === '')) && hex !== unit.hex && warAsk(hex, unit)) return
const units = game.state.units.filter((u) => u.hex === hex)
const town = game.state.cities.find((c) => c.hex === hex)
if (mine && key?.[0] === 'u' && unit.reach?.includes(hex) && units.length && units.every((u) => u.owner !== 0)) key = null
const walk = (words) => {
game.going = unit.id
game.armed = -1
say(words).then(() => {
game.hover = -1
drawMarks()
})
game.hover = words[2]
game.route = route(unit.hex, words[2])
drawMarks()
trace()
}
if (mine && unit.goal >= 0 && (key ? key === `u${unit.id}` : hex === unit.hex && town?.owner !== 0)) return say(['go', unit.id, unit.hex])
if (key && !(key[0] === 'c' && minorAt(hex))) {
const id = +key.slice(1), held = game.sel?.kind[0] === key[0] && game.sel.id === id
const u = key[0] === 'u' && game.state.units.find((x) => x.id === id)
if (held) return u ? undefined : leave()
return choose(u ? { kind: 'unit', id, type: u.type, owner: u.owner } : { kind: 'city', id }, -1)
}
if (game.sel?.kind === 'city' && game.manage === game.sel.id) return keepCitizen(hex)
if (minorAt(hex)) return game.sel?.kind === 'tile' && game.sel.hex === hex ? leave() : choose({ kind: 'tile', hex }, -1)
if (claims(hex)) return claim(hex)
const swapped = mine && !key && swapMate(unit, hex)
if (swapped) return askAt(unit, hex, [verbs.move, unit.id, hex], town?.owner === 0 ? inTown(hex) : [{ kind: 'unit', id: swapped.id, type: swapped.type, owner: 0 }])
const layer = (type) => game.rules.units[type].support ? 2 : +(game.rules.units[type].class === 'civil')
const mates = units.filter((u) => u.owner === 0 && u.id !== unit?.id)
const like = mine && mates.find((u) => game.rules.units[u.type].class !== 'air' && game.rules.units[unit.type].class !== 'air' && layer(u.type) === layer(unit.type))
if (mine && !key && known && hex !== unit.hex && (town?.owner === 0 || !like)) {
const home = town?.owner === 0 ? town : null
const mate = home ? null : mates[0]
const taken = home && like
let goal = unit.reach?.includes(hex) && !taken ? hex : -1
if (goal < 0 && !taken && game.rules.units[unit.type].class !== 'air') {
const near = goalOf(unit, hex)
if (near >= 0 && (near === hex || gap(unit.hex, hex) > 1.8)) {
route(unit.hex, near)
if (preview.back.has(near)) goal = near
}
}
const others = home ? inTown(hex) : [mate ? { kind: 'unit', id: mate.id, type: mate.type, owner: 0 } : { kind: 'tile', hex }]
const beside = taken && gap(unit.hex, hex) > 1.8 && freeNextTo(hex, unit.hex)
if (taken) return askAt(unit, hex, beside ? ['go', unit.id, beside.hex] : null, others, `Your ${game.rules.units[like.type].name} already holds ${home.name}.`)
if (goal < 0) return others.length > 1 ? askAt(unit, hex, null, others) : choose(others[0], -1)
const words = unit.reach?.includes(goal) ? [verbs.move, unit.id, goal] : ['go', unit.id, goal]
if (home || mate || !unit.moves) return askAt(unit, hex, words, others)
return walk(words)
}
const here = town?.owner === 0 ? inTown(hex) : units.filter((u) => u.owner === 0).map((u) => ({ kind: 'unit', id: u.id, type: u.type, owner: 0 }))
if (town?.owner === 0 && here.length > 1) return askAt(null, hex, null, here)
if (here.length) {
const next = here[here.findIndex((s) => s.kind === game.sel?.kind && s.id === game.sel.id) + 1]
return next ? choose(next, -1) : leave()
}
if (mine && unit.reach?.includes(hex)) return walk([verbs.move, unit.id, hex])
if (game.sel) return leave()
choose(known ? { kind: 'tile', hex } : null, -1)
}

export const marked = (hex) => {
const unit = selectedUnit()
if (selectedCity()?.strikes?.includes(hex)) return true
if (unit?.owner !== 0 || game.state.units.some((u) => u.hex === hex && !u.owner) || ownCities().some((c) => c.hex === hex)) return false
return !!unit.reach?.includes(hex) || !!unit.targets?.some(([h]) => h === hex) || goldDots(unit).includes(hex)
}

export const goldDots = (unit) => {
if (game.dots?.state === game.state && game.dots.id === unit.id && game.dots.hex === unit.hex) return game.dots.hexes
const { name } = game.rules.units[unit.type]
const hexes = unit.owner === 0 && name === 'Settler' ? advice(unit).map((s) => s.hex)
: unit.owner === 0 && !unit.improve?.length && name === 'Builder' ? buildSites().filter((x) => x.known).map((x) => x.hex) : []
game.dots = { state: game.state, id: unit.id, hex: unit.hex, hexes }
return hexes
}
