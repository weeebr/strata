import { turnPassed } from './turn.js'
import { studied } from './done-card.js'
import { declared } from './alive.js'
import { createWorld } from './world.js'
import { lapsed } from './emergency.js'
import { draw, drawFirst, drawLabels, float, inSight, place, strike } from './hud.js'
import { drawFrame } from './minimap.js'
import { pointers } from './input.js'
import { endMoment, hear, showEnding, showMoment } from './moments.js'
import { $, bad, fill, floats, game, idle, keep, labels, logged, minorColours, narrow, nationColours, ownCities, ownUnits, paint, raiderColour, selectedCity, selectedUnit, sound, tips, verbs, choosable, picking } from './page.js'
import { hideHint, learn } from './panels.js'
import { drawMain, order, refuse } from './play.js'
import { hasEnded, otherName, pairing } from './screens.js'
import { rewards } from './reward.js'
import { retire } from './kept.js'

export const link = { pending: new Set(), back: [], boot: null }

export const request = async (path, body) => {
const sent = { since: Date.now() }
link.pending.add(sent)
try {
for (let again = false;; again = true) {
const response = await fetch(path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(again ? { ...body, again } : body) }).catch(() => null)
const answer = await response?.json().catch(() => null)
if (response?.ok && answer) return answer
if (answer?.error) throw new Error(answer.error)
const alive = await new Promise((done) => link.back.push(done))
if (body && path !== '/play' && game.state && alive.run !== game.state.run) return await request('/game')
}
} finally {
link.pending.delete(sent)
}
}

export const beat = async () => {
const asks = game.asks
const alive = document.hidden && !link.back.length ? undefined : await fetch('/alive', { signal: AbortSignal.timeout(2500) }).then((r) => r.ok ? r.json() : r.status === 404 ? { run: game.state?.run } : null).catch(() => null)
if (alive !== undefined) {
const late = [...link.pending].some((sent) => Date.now() - sent.since > 3000)
const lost = !!alive && game.pair?.phase === 'lost'
if (alive?.files) {
link.files ??= alive.files
if (alive.stale || alive.files !== link.files) link.update ??= { turn: game.state?.turn, server: alive.stale }
}
const update = !!alive && !!link.update && !link.pending.size && !game.moment && game.sel?.kind !== 'pick' && !document.querySelector('dialog[open], #menu:popover-open') && game.state?.turn !== link.update.turn && !game.news.some((line) => line[3]?.startsWith('The game was updated.'))
$('link').hidden = !!alive && !late && !lost && !update
$('link').classList.toggle('update', update && !late && !lost)
paint($('link'), lost ? fill(game.pair.elsewhere ? 'link-elsewhere' : game.pair.left ? 'link-left' : 'link-lost', { name: otherName() }) : !alive ? 'The game\u2019s server is not answering. Trying again; your game is saved.' : late ? 'The game is still working on it.' : update ? fill(link.update.server ? 'link-server' : 'link-update') : '')
if (alive) {
if (game.rules && alive.pair !== undefined && asks === game.asks) {
$('home-multi').hidden = false
pairing(alive.pair)
}
const restarted = link.boot && link.boot !== alive.boot
link.boot = alive.boot
for (const done of link.back.splice(0)) done(alive)
const elsewhere = alive.rev && game.state && !game.sim && !game.busy && !link.pending.size && (alive.run !== game.state.run || alive.rev !== game.state.rev)
if (restarted || elsewhere) await catchUp()
}
}
setTimeout(beat, link.pending.size || !$('link').hidden || game.following || game.pair ? 1000 : 3000)
}

let clicking
addEventListener('pointerdown', () => {
clicking = new Promise((done) => {
const over = () => { clicking = undefined; done() }
addEventListener('click', over, { capture: true, once: true })
addEventListener('pointercancel', over, { capture: true, once: true })
addEventListener('pointerup', () => setTimeout(over), { capture: true, once: true })
})
}, true)
const seats = (state) => Array.from({ length: 22 }, (_, i) => {
const own = state.cityStates?.find((c) => c.seat === state.nations.length + 1 + i), base = Number.parseInt((minorColours[own?.type] ?? '#8d877a').slice(1), 16)
if (!own) return base
const [to, share] = [[255, .28], [0, .3], [255, .55], [0, .52]][state.cityStates.filter((c) => c.type === own.type && c.seat < own.seat).length % 4]
return [16, 8, 0].reduce((mixed, bit) => mixed | Math.round((base >> bit & 255) * (1 - share) + to * share) << bit, 0)
})

export const receive = (state) => {
const before = game.state
game.state = state
game.sounds?.stop()
const sounds = game.sounds = sound.acts(state.acts, { rules: game.rules, tiles: game.tiles, where: (hex) => { const [x, y, depth] = game.world?.place(hex) ?? [0, 0, 0]; return depth > 0 && x > 0 && x < innerWidth && y > 0 && y < innerHeight ? x / innerWidth * 2 - 1 : null } })
hear(state, before)
game.heard = false
const met = nationColours(state.nations.map((n) => game.rules.nations[n.type]?.name)).map((colour, i) => [colour, i]).filter(([colour, i]) => state.nations[i].type >= 0 && game.colours[i] !== colour)
for (const [colour, i] of met) {
game.colours[i] = colour
sound.play('nation ' + state.nations[i].type)
}
const minors = seats(state).filter((colour, i) => game.colours[state.nations.length + 1 + i] !== colour)
if (minors.length) game.colours.splice(state.nations.length + 1, 22, ...seats(state))
if (met.length || minors.length) game.world.recolour(game.colours)
const changed = state.tiles.map(([hex, terrain, feature, hills, resource, river, height, improvement, owner, city, site, cliff, ...rest]) => {
const out = rest.pop(), visible = rest.pop(), [id, done, burnt, ...inside] = rest, { buildings, nations } = game.rules, held = buildings[id], nation = nations[state.nations[owner]?.type]
return { hex, terrain, feature, hills, resource, river, height, improvement, owner, city, site, cliff, visible, yields: out, ...held && { district: held.name, own: nation?.own === held.name ? nation.ownName : '', built: inside.map((i) => buildings[i].name), building: !done, pillaged: !!burnt } }
})
for (const t of changed) game.tiles[t.hex] = t
if (changed.length || before?.cities.length !== state.cities.length || state.cities.some((c, i) => c.hex !== before.cities[i]?.hex || c.owner !== before.cities[i]?.owner || c.capital !== before.cities[i]?.capital)) game.mapRev = (game.mapRev ?? 0) + 1
game.dots = game.painted = null
const blows = !!game.world.play && !!state.acts?.some((a) => a.k === 'hit')
const onHit = ({ at, from, dealt, taken, by, foe, id, dead }) => {
sounds.hit({ at })
if (by >= 0 && from >= 0 && from !== at) strike(from, at, by)
const mine = by === 0 ? state.units.find((u) => u.id === id)?.hex : undefined
if (dealt && mine !== at) float(at, dealt, from, `${dead === 1 ? 'fallen' : 'damage'}${foe === 0 ? '-own' : ''}`)
if (taken && from >= 0) float(mine ?? from, taken, at, `${dead === 2 ? 'fallen' : 'damage'}${by === 0 ? '-own' : ''}`)
}
game.world.update({ changed, units: state.units, cities: state.cities, roads: state.roads, rails: state.rails, tunnels: state.tunnels, burnt: state.burnt, fallout: state.fallout, nations: state.nations, wonders: state.wonders, cityStates: state.cityStates })
game.motion = game.world.play?.(state.acts, blows ? { onHit } : {})
game.motion?.then(place)
for (const [kind, hex, value] of state.news) if (kind === 14 && !blows) float(hex, value)
const fresh = state.news.filter(([kind, , , text, cue], i) => kind !== 14 && (kind !== 11 && cue !== 'nuke' || state.news.findIndex((o) => o[3] === text) === i)).map(([kind, hex, value, text, cue, nation, other]) => [kind, hex, value, /[.!?\u201d)]$/.test(text) ? text : `${text}.`, cue, nation, other])
if (!game.sim) for (const entry of fresh) entry[3] = entry[3].replace(/^.+ is yours\. Cards and government are free to change this turn\. ?/, '')
const unmet = 'An unknown nation finished ', far = fresh.filter(([, , , text]) => text.startsWith(unmet))
if (far.length > 1) fresh.splice(0, fresh.length, ...fresh.filter((entry) => !far.includes(entry)), [far[0][0], far[0][1], far[0][2], `${unmet}${far.map(([, , , text]) => text.slice(unmet.length).split(/\.| before /)[0]).join(', ')}.`])
const peace = fresh.filter(([, , , text]) => text.startsWith('Peace with '))
if (peace.length > 1) fresh.splice(0, fresh.length, ...fresh.filter((entry) => !peace.slice(1).includes(entry)).map((entry) => entry === peace[0] ? entry.with(3, `Peace with ${peace.map(([, , , text]) => text.slice(11, -1)).join(', ')}.`) : entry))
if (state.turn === 1 && state.ambitions?.length && ![...fresh, ...game.news].some(([kind]) => kind === 17)) fresh.push([17, -2, 0, `Three great deeds in this world, ${state.ambitions[0].points} points each to the first nation: ${state.ambitions.map((a) => `${a.name} (${a.text})`).join(', ')}.`])
fresh.push(...lapsed(state, before))
const span = game.rules.tuning.ageTurns, mine = state.nations[0]
if (span && mine.age !== undefined && before?.run === state.run && Math.floor((state.turn - 1) / span) > Math.floor((before.turn - 1) / span)) fresh.push([17, -1, 0, `A new age: yours is ${['a dark one', 'a normal one', 'golden', 'heroic'][mine.age + 1]}.`])
for (const u of state.units) {
if (u.owner !== 0 || !u.upgrade || game.told.has(u.type) || game.log.some(([, , text]) => text.startsWith(`Your ${game.rules.units[u.type].name} can be upgraded `))) continue
game.told.add(u.type)
const { name, upgrade } = game.rules.units[u.type], mine = game.rules.nations[state.nations[0].type].name
fresh.push([16, u.hex, 0, `Your ${name} can be upgraded to ${game.rules.units.find((x) => x.nation === mine && x.replaces === upgrade)?.name ?? upgrade} for ${u.upgrade} gold.`])
}
const gift = fresh.find(([kind]) => kind === 9), boosts = gift ? fresh.filter(([, , , text]) => /^(Eureka|Inspired): /.test(text)) : []
if (gift) gift[3] = [gift[3], ...boosts.map(([, , , text]) => text.replace(/^.*: .*?\. /, ''))].join(' ')
const needless = /^(An unknown nation (was|is close to being) first with |You have \d+ gold\. It can finish )/
game.news.push(...fresh.filter((entry) => !boosts.includes(entry) && !needless.test(entry[3])).filter(([kind, hex, , text]) => game.sim || text && (state.turn > 1 || hex >= 0 || ![15, 17].includes(kind)) && (before?.run === state.run ? !text.startsWith('Your scholars learned ') : !game.log.some(([, , told]) => told === text))))
const struck = before?.run === state.run && fresh.find(([, hex, , , cue, , other]) => hex >= 0 && other === 0 && (cue === 'hit' || cue === 'nuke'))
if (struck && !(game.sim && game.world.steered())) {
game.world.focus(struck[1])
game.struck = true
}
const lines = fresh.filter(([, , , text]) => text).map((entry) => [state.turn, entry[1], entry[3], bad(entry), entry[0]]).filter(([turn, , text]) => before?.run === state.run || !game.log.some(([t, , s]) => t === turn && s === text))
if (lines.length) {
game.log = [...game.log, ...lines].slice(-400)
if (!game.sim) keep(state.run, game.log)
}
if (game.sel?.kind === 'unit') {
const u = selectedUnit()
if (!u || u.type !== game.sel.type || u.owner !== game.sel.owner) game.sel = null
}
if (game.sel?.kind === 'city' && selectedCity()?.owner !== 0) game.sel = null
if (game.sel?.kind === 'research' && !state.studies.length || game.sel?.kind === 'civics' && !state.civics?.open.length) game.sel = null
if (game.sel?.kind === 'pick' && (!state.picks?.[game.sel.id] || state.picks[game.sel.id].hex !== (game.sel.hex ?? state.picks[game.sel.id].hex) || state.picks[game.sel.id].kind !== game.sel.of)) game.sel = null
if (picking.includes(game.sel?.kind) && !choosable(ownCities().find((c) => c.id === game.sel.id)).length) game.sel = null
const town = before?.run === state.run ? state.picks?.findIndex((p) => ['town', 'nation'].includes(p.kind) && !before.picks?.some((q) => q.kind === p.kind && q.hex === p.hex && q.nation === p.nation)) ?? -1 : -1
if (town >= 0) game.sel = { kind: 'pick', id: town, hex: state.picks[town].hex, of: state.picks[town].kind }
rewards(state, before)
if (before?.run === state.run && state.turn > before.turn) turnPassed()
if (before?.run === state.run) studied(state, before)
game.drop = null
game.armed = game.aim = -1
if (game.motion) game.motion.then(() => game.state === state && showMoment(state, before))
else showMoment(state, before)
}

export const catchUp = async () => {
if (!game.state || game.busy || game.sim) return
const alive = await request('/alive').catch(() => null)
if (alive && alive.run === game.state.run && alive.rev === game.state.rev) return
const state = await request('/game').catch(() => null)
if (!state || game.busy || game.sim || state.run === game.state.run && state.rev === game.state.rev && !state.news.some(([kind]) => kind === 16)) return
game.following = true
if (state.run !== game.state.run) return await adopt(state)
const before = game.state
if (game.hand < 0) for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close()
const free = !game.pair && !pointers.size && performance.now() - game.hand > 5000 && !document.querySelector('dialog[open], #menu:popover-open') && !(game.sel && game.hand >= 0)
if (free) game.sel = null
if (state.turn !== before.turn) game.news = retire()
receive(state)
draw()
if (game.pair && state.turn !== before.turn) sound.play('your turn')
const was = new Map(before.units.map((u) => [u.id, u]))
const [event] = [
...state.cities.filter((c) => before.cities.find((o) => o.id === c.id)?.owner !== c.owner),
...before.units.filter((u) => !state.units.some((o) => o.id === u.id)),
...state.units.filter((u) => was.has(u.id) && was.get(u.id).hex !== u.hex).sort((a, b) => a.owner - b.owner),
...state.units.filter((u) => !was.has(u.id)),
...state.cities.filter((c) => before.cities.some((o) => o.id === c.id && o.people < c.people)),
]
if (free && event && !inSight(event.hex)) game.world.focus(event.hex)
if (state.ending && !game.ended) {
game.ended = true
sound.play(game.state.ending === 2 ? game.state.winner === 0 ? 'space won' : 'space lost' : game.state.winner !== 0 ? 'defeat' : game.state.ending === 1 ? 'domination' : 'victory', game.state.winner)
showEnding()
}
}

export const adopt = async (state) => {
Object.assign(game.rules, await request('/rules'))
const left = [...document.querySelectorAll('dialog[open]')]
await begin(state)
for (const dialog of left) if (dialog.id !== 'intro') dialog.close()
}

export const say = async (words, carried) => {
if (game.sim) return
const [verb, a] = words
if (hasEnded(0)) return refuse(`Your turn has ended. Waiting for ${otherName()}.`)
if ([verbs.move, verbs.attack, verbs.strike, 'go'].includes(verb) && words[2] >= 0) sound.play('button')
if (game.busy) {
if ([verbs.move, verbs.attack, verbs.strike, 'go'].includes(verb)) words[2] >= 0 && queue(verb === verbs.strike ? 'city' : 'unit', a, words[2])
return
}
if (verb === verbs.end) sound.play('end turn')
const held = game.sel, unit = game.state.units.find((u) => u.id === a)
const picked = game.sel?.kind === 'unit' && game.sel.id === a
game.busy = true
game.following = false
game.error = ''
game.hover = game.aim = -1
clearTimeout(game.glide)
if (!carried) endMoment()
drawMain()
try {
let state = await request('/play', { say: words, run: game.state.run, rev: game.state.rev })
const cancelled = verb === 'go' && words[2] === unit?.hex
if (state.run !== game.state.run) {
await adopt(state)
game.busy = false
return drawMain()
}
// A refusal still carries the current board, but must not complete an action.
if (state.refused || cancelled) {
if (state.turn !== game.state.turn) game.news = retire()
if (state.refused && !state.changed && state.rev !== game.state.rev) game.queued.clear()
receive(state)
game.due = 0
game.busy = false
if (state.refused) refuse(state.refused)
draw()
sendQueued()
return !state.refused
}
if (verb === verbs.end) game.news = retire()
if (verb === verbs.war) declared(words[1])
const moved = game.sel !== held
if (verb === verbs.end && !moved && !(game.sel?.kind === 'unit' && game.sel.owner === 0)) game.sel = null
if ([verbs.move, 'go'].includes(verb) && words[2] >= 0 && state.units.find((u) => u.id === a)?.hex !== unit.hex) game.passed.add(`moved${a}:${state.turn}`)
const woke = verb === verbs.sleep && words[2] === 1
if (woke) game.passed.delete(`stay${a}:${state.turn}`)
else if ([verbs.skip, verbs.fortify, verbs.sleep].includes(verb)) game.passed.add(`stay${a}:${state.turn}`)
const lessons = { [verbs.move]: ['move'], go: ['move'], [verbs.fortify]: ['fortify'], [verbs.link]: ['escort'], [verbs.route]: ['trade'], [verbs.improve]: ['resource'] }
game.stop = null
learn(...lessons[verb] ?? [])
if (verb === verbs.upgrade && game.sel?.id === a) game.sel.type = state.units.find((u) => u.id === a)?.type
if ([verbs.buy, verbs.shop].includes(verb)) for (const line of state.news) line[3] = line[3].replace(/ completed /, ' bought ')
receive(state)
if (game.motion) {
drawLabels()
// Keep the previous panel locked until the new selection is drawn.
game.walking = true
hideHint()
try {
await Promise.race([game.motion, new Promise((done) => setTimeout(done, 250))])
await new Promise((done) => setTimeout(done))
await clicking
} finally { game.walking = false }
}
if (verb === 'go' && words[2] >= 0 && unit?.moves > 0 && state.units.find((u) => u.id === a)?.hex === unit.hex) refuse('There is no way there.')
const cue = verb === 23 ? 'government' : verb === 24 ? words[2] < 0 ? 'card out' : game.rules.cards[words[2]]?.dark ? 'dark card' : 'card' : verb === verbs.route ? 'trade route' : verb === verbs.patrol ? 'patrol' : verb === verbs.pillage ? 'pillage' : verb === verbs.pave ? state.rails?.includes(words[2]) ? 'rail' : 'work stone' : verb === 'name' ? words[1] === 'p' ? 'pin' : 'rename' : verb === verbs.table || verb === verbs.term ? '' : verb === verbs.deal ? state.table?.reply === 1 ? 'friendship' : 'refused' : verb === verbs.envoy ? 'envoy' : verb === verbs.end ? 'your turn' : verb === verbs.move || verb === 'go' ? 'march' : verb === verbs.goal && game.rules.techs[a]?.victory ? 'space goal' : [verbs.found, verbs.attack, verbs.strike, verbs.war, verbs.peace].includes(verb) ? '' : { [verbs.clear]: 'work Lumber Mill', [verbs.harvest]: 'work Farm', [verbs.plant]: 'work Plantation', [verbs.fortify]: 'fortify', [verbs.sleep]: 'sleep', [verbs.disband]: 'disband', [verbs.upgrade]: 'upgrade', [verbs.buy]: 'coins', [verbs.buytile]: 'coins', [verbs.produce]: words[2] < game.rules.firstBuilding ? 'muster' : 'built', [verbs.skip]: 'skip', [verbs.focus]: 'assign', [verbs.citizen]: 'assign', [verbs.swap]: 'assign', [verbs.shop]: 'assign', [verbs.labour]: 'assign', [verbs.queue]: 'queue', [verbs.reorder]: 'queue', [verbs.denounce]: 'peace refused', [verbs.delegate]: 'envoy', [verbs.ask]: 'envoy', [verbs.retire]: 'disband', [verbs.levy]: 'army', [verbs.research]: 'study', [verbs.civic]: 'chosen', [verbs.dedicate]: 'chosen', [verbs.airlift]: '', [verbs.paradrop]: '', [verbs.improve]: `work ${game.rules.improvements[words[2]]?.name}` }[verb] ?? 'order'
sound.play(cue)
if (verb === verbs.airlift || verb === verbs.paradrop) sound.move('Fighter', [0], 900)
const founded = verb === verbs.found && state.cities.find((c) => c.hex === unit.hex)
if (founded) {
game.sel = { kind: 'city', id: founded.id }
game.full = false
}
if (verb === verbs.produce) game.full = false
const done = picked && !(verb === 'go' && !unit.moves) && !state.units.some((u) => u.id === a && idle(u))
if (done) sound.play('done')
if (verb === verbs.buytile && !moved) game.sel = { kind: 'city', id: a }
game.at = unit?.hex ?? state.cities.find((c) => c.id === a)?.hex ?? game.at
game.worked = [verbs.move, verbs.attack, verbs.improve, verbs.upgrade, 'go'].includes(verb) ? a : -1
if (!moved && !['name', verbs.focus, verbs.queue, verbs.reorder, verbs.buy, verbs.shop, verbs.buytile, verbs.citizen, verbs.swap].includes(verb) && !(verb === verbs.route && words[2] < 0)) game.due = performance.now() + (game.struck || [verbs.nuke, verbs.fusion].includes(verb) ? 3500 : [verbs.attack, verbs.strike].includes(verb) ? 1100 : 250)
game.struck = false
} catch (error) {
game.error = error.message
game.queued.clear()
}
game.busy = false
draw()
if (game.state.ending && !game.ended) {
game.ended = true
sound.play(game.state.ending === 2 ? game.state.winner === 0 ? 'space won' : 'space lost' : game.state.winner !== 0 ? 'defeat' : game.state.ending === 1 ? 'domination' : 'victory', game.state.winner)
showEnding()
}
sendQueued()
return !game.error
}

export const queue = (kind, id, hex) => game.queued.set(kind + id, { kind, id, hex })

export const sendQueued = () => {
for (const [key, { kind, id, hex }] of game.queued) {
if (game.busy) return
game.queued.delete(key)
const who = (kind === 'unit' ? game.state.units : game.state.cities).find((x) => x.id === id)
if (who) order(hex, kind === 'city' ? who : null, kind === 'unit' ? who : null)
}
}

export const begin = async (state) => {
const canvas = document.createElement('canvas'), colours = [...nationColours(state.nations.map((n) => game.rules.nations[n.type]?.name)), raiderColour, ...seats(state)]
const world = await createWorld(canvas, { radius: state.radius, seed: state.seed, colours, rules: game.rules, onView: () => { if (game.world !== world) return; game.heard = false; drawFrame(); place(); tips.moved() } })
await new Promise((done) => setTimeout(done))
document.body.classList.remove('loading')
game.world?.stop()
$('world').replaceWith(canvas)
canvas.id = 'world'
game.colours = colours
game.queued.clear()
Object.assign(game, { back: null, queuing: undefined, going: -1, worked: -1, routesAsked: 0, draft: undefined, armed: -1, aim: -1, route: [], chart: null })
Object.assign(game, { tiles: [], sel: null, hover: -1, news: [], error: '', ended: !!state.ending, full: false, allNews: false, way: '', log: logged(state.run), passed: new Set(), due: 0, at: -1, near: [], warned: new Set(), told: new Set(), sued: [] })
clearTimeout(game.glide)
for (const { el } of labels.values()) el.remove()
labels.clear()
for (const f of floats) f.el.remove()
floats.clear()
game.world = world
game.mapRev = (game.mapRev ?? 0) + 1
receive(state)
const first = state.units.find((u) => u.owner === 0)
game.world.jump(first?.hex ?? state.cities.find((c) => c.owner === 0)?.hex ?? state.start, narrow.matches ? 13 : 11)
const settler = !ownCities().length && ownUnits().find((u) => u.found && idle(u))
if (settler && !game.sim) game.sel = { kind: 'unit', id: settler.id, type: settler.type, owner: 0 }
else if (!game.sim) game.due = performance.now()
drawFirst()
}
