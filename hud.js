import { drawBar } from './bar.js'
import { drawDecide } from './decide.js'
import { drawGreat } from './great.js'
import { drawSpies } from './spy.js'
import { drawEmpire, itemArt } from './empire.js'
import { blastAt } from './war.js'
import { pointers } from './input.js'
import { $, css, fill, fine, floats, game, icon, idle, inTurns, itemName, labels, narrow, nationName, nationStyle, ownCities, ownUnits, paint, selectedCity, selectedUnit, spacing, stat, still, tips, turnsFor, unitState, yields, unitIcon, choosable, picking } from './page.js'
import { askPanel, cityPanel, drawHint, drawHover, drawNews, meter, naturalAt, tileText, unitPanel, drawWaits } from './panels.js'
import { envoySigns, minorAt, minorPanel, stateStyle } from './city-states.js'
import { pinParts, pinRow } from './rename.js'
import { drawMain, gap, goldDots, hostile, leave, plot, route } from './play.js'
import { nextStep } from './steps.js'
import { trace } from './way.js'
import { adviser } from './sites.js'
import { turnsAlong } from './way.js'
import { drawLeader } from './leader.js'
import { drawNations, hasEnded, standings } from './screens.js'
import { drawDeal } from './deal.js'
import standIns from './pictures.js'
import signs from './signs.js'
import { studyPanel } from './study.js'
import { tradePanel } from './routes.js'
import { culture, drawGovernment, drawResearch, turnsToLearn } from './tree.js'
import { drawFrame, drawMinimap } from './minimap.js'
import { drawFlat } from './strategic.js'
import { frameTiles } from './frame.js'
import { drawOverlay } from './overlay.js'
import { drawNaturals, tuckNaturals } from './naturals.js'

export const draw = () => {
if (game.sel) game.warned.add(`${game.sel.kind}${game.sel.id}:${game.state.turn}`)
tips.hide()
document.body.classList.toggle('over', !!game.state.ending)
drawTop()
drawSide()
drawHint()
drawNews()
drawMain()
drawLabels()
drawHover()
drawMarks()
drawMinimap()
if ($('research').open) drawResearch()
if ($('government').open) drawGovernment()
if ($('nations').open) drawNations()
if ($('empire').open) drawEmpire()
if ($('great').open) drawGreat()
if ($('spy').open) drawSpies()
if ($('leader').open) drawLeader()
if ($('deal').open) drawDeal()
drawWaits()
}

export const drawFirst = (steps = [drawTop, drawSide, drawHint, draw]) => requestAnimationFrame(() => setTimeout(() => {
steps[0]()
if (steps.length > 1) drawFirst(steps.slice(1))
}))

export const drawPick = () => {
if (game.sel) game.warned.add(`${game.sel.kind}${game.sel.id}:${game.state.turn}`)
tips.hide()
drawSide()
drawHint()
drawMain()
drawLabels()
drawHover()
drawMarks()
drawFrame()
}

const artOf = (kind, name, file = `${kind}-${name.toLowerCase().replace(/ /g, '-')}`) => `${standIns[file] ?? file}.webp`

const calendar = ({ turn, span, era }) => {
let left = Math.round((turn - 1) * 500 / span) + [0, 75, 135, 200, 260, 320, 370, 420][era ?? 0], year = -4000
for (const [span, step] of [[75, 40], [60, 25], [25, 20], [50, 10], [60, 5], [50, 2], [Infinity, 1]]) {
year += Math.min(left, span) * step
left = Math.max(0, left - span)
}
return year < 0 ? `${-year} BC` : `${year || 1} AD`
}

export const drawTop = () => {
const s = game.state
$('crest').textContent = nationName(0)
const study = s.studies.find(([t]) => t === s.research)
const left = s.turns - s.turn
const c = culture()
const own = s.nations[0].age, deeds = s.nations[0].deeds, { ageTurns, ageDark, ageGolden } = game.rules.tuning
const score = ageTurns && deeds >= 0 ? deeds >= ageGolden ? `${deeds} deeds` : `${deeds}/${deeds < ageDark ? ageDark : ageGolden}` : ''
const age = ageTurns && s.turn > ageTurns && own !== undefined ? fill('age-mark', { age: ['dark', 'normal', 'golden', 'heroic'][own + 1], name: `${['Dark Age', 'Normal Age', 'Golden Age', 'Heroic Age'][own + 1]} ${score}` }) : score && fill('age-count', { name: score, tip: `Deeds toward your next age, counted at turn ${ageTurns}: under ${ageDark} brings a dark age, ${ageGolden} or more a golden age.` })
const studied = c?.open.find(([id]) => id === c.current), learning = c?.current >= 0 ? game.rules.civics[c.current].name : ''
const boost = (e) => e ? e[2] ? 'lit' : 'open' : ''
const year = calendar(s)
const used = ownCities().reduce((all, city) => all + city.routes.length, 0), cap = used + (s.freeRoutes ?? 0)
const tally = (cap ? fill('tally-routes', { icon: icon('route'), used, cap }) : '') + (s.envoys ? fill('tally-envoys', { icon: icon('envoy'), left: s.envoys }) : '')
const civic = learning ? fill('study-civic', { name: learning, turns: studied?.[3] > 0 ? studied[3] : '', art: signs[learning] ?? artOf('c', learning), done: studied ? Math.min(1, studied[2] / studied[1]).toFixed(2) : 0, boost: boost(c.inspirations?.[c.current]) }) : c && !s.ending ? fill('study-civic-none', { name: c.open.length ? 'Choose civic' : 'All civics known' }) : ''
paint($('stats'), fill('stats', { culture: fill(c ? 'culture-button' : 'culture', { icon: icon('culture'), rate: s.culture, civic }), turn: s.beyond || !(s.ways & 4) ? fill('turn-on', { turn: s.turn, year, age }) : left > 10 || s.ending ? fill('turn', { turn: s.turn, turns: s.turns, year, age }) : fill('turns-left', { left: left > 1 ? left + ' turns left' : left ? '1 turn left' : 'Last turn' }), goldIcon: icon('gold'), faith: s.faith && (s.faith.have || s.faith.rate) ? fill('faith-stat', { icon: icon('faith'), have: s.faith.have, rate: s.faith.rate, title: `faith: ${s.faith.have} stored, +${s.faith.rate} a turn` }) : '', tally, dry: s.gold + s.income < 0 ? ' bad-text' : '', goldTitle: s.gold + s.income < 0 ? 'Your treasury runs dry. Once you owe 10 gold, a soldier outside your cities leaves for every 10 gold.' : 'gold: income and upkeep', gold: narrow.matches && s.gold >= 10000 ? `${Math.floor(s.gold / 1000)}k` : s.gold, income: narrow.matches && s.gold >= 10000 ? '' : `${s.income < 0 ? '' : '+'}${s.income}` }))
const { near, mine } = standings()
const wars = [...s.nations.filter((n) => n.alive), ...s.cityStates ?? []].filter((n) => n.war).length
paint($('nations-button'), fill('nations-button', { wars: wars ? fill('wars', { wars }) : '', near: s.ending ? '' : near && fill('near', { mine: mine ? ' mine' : '', near }) }))
paint($('ribbon'), s.nations.map((n, i) => i && n.type >= 0 && n.score >= 0 && n.alive ? fill('ribbon-face', { nation: i, type: n.type, war: n.war ? ' war' : '', title: n.war ? `${nationName(i)}, at war` : nationName(i) }) : '').join(''))
drawBar()
document.body.style.setProperty('--nations', $('nations-button').offsetWidth + 'px')
paint($('open-research'), fill('research-button', { icon: icon('science'), science: s.science, study: study ? fill('study', { name: game.rules.techs[s.research].name, time: s.science ? inTurns(turnsToLearn(study[1], study[2])) : '', turns: s.science ? turnsToLearn(study[1], study[2]) : '', art: artOf('t', game.rules.techs[s.research].name), done: Math.min(1, study[2] / study[1]).toFixed(2), boost: boost(game.state.eurekas?.[s.research]) }) : fill('study-none', { icon: icon('science') }) }))
$('crest').style.visibility = $('crest').getBoundingClientRect().right + 8 > $('nations-button').closest('nav').getBoundingClientRect().left ? 'hidden' : ''
}

export const advance = () => {
if (!game.state || game.busy || game.walking || game.world.fighting?.() || game.allNews || pointers.size || !$('choice').hidden || document.querySelector('dialog[open], [popover=""]:popover-open, input:focus, select:focus')) return
const s = game.state
if (game.sim || s.ending || hasEnded(0)) return
const study = toStudy()
if (!study && (!game.due || performance.now() < game.due || !game.ordered && (game.moment && !game.moment.done || game.waiting.length))) return
game.due = 0
if (study) game.passed.add(`auto:${study.label}:${s.turn}`)
else {
if (localStorage.follow === 'off') return
const unit = selectedUnit()
if (unit?.owner === 0 && unit.id === game.worked && unit.moves > 0 && unit.goal < 0 && !unit.asleep && !unit.rest && !unit.exploring && !game.passed.has(`stay${unit.id}:${s.turn}`) && !game.passed.has(`next${unit.id}:${s.turn}`)) return
if (s.envoys && game.sel?.kind === 'tile' && s.cityStates?.some((c) => c.hex === game.sel.hex && c.mine !== undefined)) return
}
const step = study ?? nextStep()
if (step.label === 'End turn' || step.sel?.kind === 'deal' || step.sel?.kind === 'pick' && game.warned.has(`pick${step.sel.id}:${s.turn}`)) return
const settler = step.label === 'Found city' && !step.sel && ownUnits().find((u) => u.found)
const sel = settler ? { kind: 'unit', id: settler.id, type: settler.type, owner: 0 } : step.sel
if (!sel || !study && ['research', 'civics'].includes(sel.kind)) return
if (sel.kind === 'trade') {
const key = `auto:trade:${s.turn}`
if (game.passed.has(key)) return
game.passed.add(key)
}
if (step.label === 'City can strike') return step.run()
const hex = settler ? settler.hex : step.hex
game.sel = sel
game.full = false
game.glided = performance.now()
draw()
const at = hex >= 0 ? hex : narrow.matches ? game.at : -1
if (at >= 0) game.world.focus(at, undefined, 0, narrow.matches ? ($('side').getBoundingClientRect().top + 56 - innerHeight) / 2 : 0)
}

const toStudy = () => {
const s = game.state, c = culture()
if (!(s.research < 0 && s.studies.length) && !(c?.current < 0 && c.open.length) || game.moment && $('moment').classList.contains('stage') || game.sel?.kind === 'city' && !game.due) return
const step = nextStep()
if (['research', 'civics'].includes(step.sel?.kind) && !game.passed.has(`auto:${step.label}:${s.turn}`)) return step
}

const siloOrders = (t) => {
if (game.rules.improvements[t.improvement]?.name !== 'Missile Silo' || t.owner !== 0 || game.state.ending) return ''
if (game.drop) return fill('small', { text: `${fine.matches ? 'Click' : 'Tap'} an outlined tile to strike it. The red tiles are the blast.` }) + fill('order-on', { verb: 'unaim', sign: 'stop', b: 0, label: 'Cancel the launch' })
const silo = game.state.silos?.find(([h]) => h === t.hex)
const orders = [['nuke', 'an atomic bomb', 0], ['fusion', 'a thermonuclear device', 1]].filter(([, , i]) => silo?.[i + 1].length).map(([verb, what, i]) => fill('order-on', { verb: 'aim', sign: verb, b: verb, label: `Launch ${what} (${game.state.devices[i]} ready)` }))
return orders.join('') || fill('small', { text: game.state.devices.some(Boolean) ? 'No target now: it fires once a turn, at explored land, and only at nations you are at war with.' : 'No nuclear device ready. Cities build them after the Manhattan Project.' })
}

export const inSight = (hex) => {
const [x, y, depth] = game.world.place(hex)
return depth > 0 && Number.isFinite(x + y) && $('map').contains(document.elementFromPoint(x, y))
}

export const drawSide = () => {
const unit = selectedUnit(), city = selectedCity()
const tile = game.sel?.kind === 'tile' && game.tiles[game.sel.hex]
const war = game.sel?.kind === 'pick' && game.state.picks?.[game.sel.id]?.kind === 'nation'
if (war) {
const them = game.state.picks[game.sel.id]
$('war').dataset.kind = them.kind
$('war').style.setProperty('--nation', css(game.colours[them.nation]))
$('war').style.setProperty('--painting', `url(bg-nation-${game.state.nations[them.nation].type}.webp)`)
$('war').style.setProperty('--painting-t', `var(--t-bg-nation-${game.state.nations[them.nation].type}, none)`)
paint($('war'), askPanel())
}
if (war !== $('war').open) war ? $('war').showModal() : $('war').close()
const managing = city?.owner === 0 && game.manage === city.id
const html = drawDecide() || war ? '' : managing ? fill('tile-panel', { head: fill('head', { title: city.name }), tile: `${game.swapped ? `${game.swapped} now works that tile. ` : ''}${fine.matches ? 'Click' : 'Tap'} a tile to keep a citizen there. ${fine.matches ? 'Click' : 'Tap'} it again to free it. ${city.swap?.length ? '"Swap tile" takes one from your other city. ' : ''}` + fill('citizens', { chosen: 'true' }).replace('>Citizens<', '>Done<') }) : ['pick', 'offer', 'land', 'site', 'spend'].includes(game.sel?.kind) ? askPanel() : ['research', 'civics'].includes(game.sel?.kind) ? studyPanel() : game.sel?.kind === 'trade' ? tradePanel() : unit ? unitPanel(unit) : city ? cityPanel(city) : game.sel?.kind === 'tile' && minorAt(game.sel.hex) ? minorPanel(minorAt(game.sel.hex)) : tile ? fill('tile-panel', { head: fill('head', { title: naturalAt(tile.hex)?.name ?? 'Tile' }), tile: tileText(tile, true) + siloOrders(tile) + pinRow(tile.hex) }) : ''
document.body.classList.toggle('selected', !!html)
$('side').hidden = !html
$('side').classList.toggle('city', city?.owner === 0 && !managing)
$('side').classList.toggle('full', game.full && !managing)
$('side').classList.toggle('choice', !managing && ['research', 'civics', 'trade', 'pick', 'offer', 'land', 'site', 'spend'].includes(game.sel?.kind))
const key = game.sel ? game.sel.kind + (game.sel.id ?? game.sel.hex) : ''
const fresh = $('side').key !== key
$('side').dataset.scene = game.sel?.kind === 'pick' ? { village: 'village', camp: 'camp', town: 'siege', nation: 'gift' }[game.state.picks[game.sel.id]?.kind] ?? '' : city?.owner === 0 && city.health < game.rules.tuning.cityHealth * .85 ? 'siege' : ''
$('side').dataset.old = !game.state.techs.some((t) => game.rules.techs[t].era > 0)
paint($('side'), html)
document.body.classList.toggle('side-city', $('side').classList.contains('city'))
document.body.classList.toggle('side-full', $('side').classList.contains('full'))
document.body.classList.toggle('side-row', !!$('side').querySelector('button.row'))
if (game.sel?.of === 'town' && game.towned !== `${key}:${game.state.turn}`) {
const panel = $('side').getBoundingClientRect()
game.world.focus(game.sel.hex, undefined, narrow.matches ? 0 : panel.right / 2, narrow.matches ? (panel.top - innerHeight) / 2 : 0)
}
game.towned = game.sel?.of === 'town' && `${key}:${game.state.turn}`
frameTiles()
const sender = city ?? (game.sel?.kind === 'trade' && game.state.cities.find((c) => c.id === game.sel.id))
if (fresh && narrow.matches && sender && !game.full) game.world.focus(sender.hex, undefined, 0, ($('side').getBoundingClientRect().top + 56 - innerHeight) / 2)
if (!fine.matches && window.CloseWatcher && !!html !== !!game.watcher) {
if (html) {
game.watcher = new CloseWatcher()
game.watcher.onclose = () => {
game.watcher = null
leave(true)
drawSide()
}
} else {
game.watcher.destroy()
game.watcher = null
}
}
if (fresh) {
$('side').key = key
$('side').querySelector('.scroll')?.scrollTo(0, 0)
}
}
export const drawMarks = () => {
const flags = new Map()
const add = (h, f) => h >= 0 && flags.set(h, (flags.get(h) ?? 0) | f)
const unit = selectedUnit(), city = selectedCity()
if (game.drop) {
for (const h of game.drop.hexes) add(h, 65)
const aim = game.drop.hexes.includes(game.hover) ? game.hover : game.drop.at
if (aim !== undefined && !['paradrop', 'airlift'].includes(game.drop.verb)) for (const h of blastAt(aim, game.drop.verb)) add(h, game.drop.verb === 'patrol' ? 4 : 2)
}
if (unit) {
for (const h of game.drop ? [] : unit.reach ?? []) add(h, 1)
for (const h of game.drop ? [] : (unit.targets ?? []).map(([at]) => at)) add(h, 2)
add(unit.hex, 4)
if (unit.post >= 0 && !game.drop) for (const h of blastAt(unit.post, 'patrol')) add(h, 4)
if (unit.goal >= 0) add(unit.goal, 4)
for (const h of goldDots(unit)) add(h, 36)
}
if (city) {
for (const h of city.worked ?? []) add(h, 16)
if (game.manage === city.id) for (const h of city.fixed ?? []) add(h, 128)
for (const h of city.strikes ?? []) add(h, 2)
add(city.hex, 4)
}
if (game.sel?.kind === 'tile' || game.sel?.kind === 'pick') add(game.sel.hex, 4)
if (picking.includes(game.sel?.kind)) {
const town = ownCities().find((c) => c.id === game.sel.id)
for (const h of choosable(town)) add(h, 128)
}
add(game.hover, game.aim < 0 ? 8 : 12)
for (const [key, item] of labels) if (key.startsWith('tile')) item.el.classList.toggle('aimed', key === `tile${game.hover}`)
game.world.mark(flags)
}

export const label = (key, hex, up, cls, html, at) => {
let item = labels.get(key)
if (!item) {
item = { el: document.createElement('div') }
$('labels').append(item.el)
labels.set(key, item)
}
Object.assign(item, { hex, up, dx: 0, order: undefined, stack: undefined, under: false, within: false, live: true }, at)
item.el.dataset.key = key
if (item.el.className !== cls) item.el.className = cls
paint(item.el, html)
}

const cityState = (c, own) => {
const hurt = c.health < game.rules.tuning.cityHealth ? fill('banner-hurt', { shield: stat('strength', 'Defence'), power: c.power }) : ''
if (!own) return { ring: '', grows: '', work: '', hurt }
const grows = c.surplus > 0 ? turnsFor(c.need - c.food, c.surplus) : c.surplus < 0 ? '!' : '\u2013'
const built = game.rules.buildings[c.item - game.rules.firstBuilding]
const turns = c.item < 0 || built?.convert || c.stock >= c.cost ? '' : turnsFor(c.cost - c.stock, c.rate || c.yield[1])
return {
ring: ` class="ring${c.surplus < 0 ? ' starving' : ''}" style="--grow:${Math.round(c.food / c.need * 100)}%"`,
grows: fill('banner-grows', { mood: c.surplus < 0 ? ' starving' : '', title: c.surplus > 0 ? `Grows in ${inTurns(grows)}` : c.surplus < 0 ? 'Starving' : 'Not growing', turns: grows }),
work: c.item < 0 ? '' : fill('banner-work', { art: itemArt(c.item), done: Math.min(100, Math.round(c.stock / c.cost * 100)) || 0, title: itemName(c.item), turns }),
hurt,
}
}

export const drawLabels = () => {
for (const item of labels.values()) item.live = false
const cityHexes = new Set(game.state.cities.map((c) => c.hex))
const units = game.state.units.toSorted((a, b) => !!a.owner - !!b.owner || a.id - b.id)
const foes = game.state.units.filter(hostile)
const behind = (u) => u.escort >= 0 && game.rules.units[u.type].class === 'civil'
const town = fine.matches ? 1 : 1.45
const inside = Map.groupBy(units.filter((u) => cityHexes.has(u.hex) && !behind(u)), (u) => u.hex)
for (const [order, u] of units.entries()) {
const kind = game.rules.units[u.type], row = inside.get(u.hex)
const picked = game.sel?.kind === 'unit' && game.sel.id === u.id
label('u' + u.id, u.hex, row ? town : .85, `badge${row ? ' housed' : ''}${picked ? ' picked' : ''}${u.escort >= 0 ? ' linked' : ''}${behind(u) ? ' behind' : ''}${u.owner === 0 && !idle(u) ? ' spent' : ''}${u.owner === 0 && (kind.class === 'civil' || u.health < 50) && foes.some((f) => gap(f.hex, u.hex) < 3.6) ? ' danger' : ''}${u.owner === 0 && u.upgrade ? ' upgradable' : ''}${u.health < 34 ? ' low' : u.health < 67 ? ' half' : ''}`, fill('badge', { title: `${nationName(u.owner)} ${kind.name}`, mark: u.owner === 0 && !game.state.ending ? fill('mark-' + unitState(u), { place: 'position:absolute;right:-7px;top:-7px' }) : '', nation: nationStyle(u.owner), icon: icon(unitIcon(kind)), meter: meter(u.health, 100) }), behind(u) ? { stack: 'u' + u.escort } : row ? { under: true, dx: (row.indexOf(u) - (row.length - 1) / 2) * spacing } : { order })
}
if (picking.includes(game.sel?.kind)) {
const land = game.sel.kind === 'land', town = ownCities().find((c) => c.id === game.sel.id), bonus = new Map(town?.sites?.[game.sel.item]?.map(([hex, ...values]) => [hex, values]))
for (const hex of choosable(town)) if (game.tiles[hex]) label(`tile${hex}`, hex, .4, 'goal', fill('goal', { text: land ? fill('yield', { i: 2, name: 'gold', icon: icon('gold'), value: game.state.tilePrice }) : game.sel.kind === 'site' ? yields(bonus.get(hex)) || '<svg viewBox="0 0 16 16" width="14" height="14" role="img" aria-label="No bonus" style="vertical-align:middle;fill:none;stroke:currentColor;stroke-width:2"><circle cx="8" cy="8" r="5"/></svg>' : yields(game.tiles[hex].yields) }), { within: true })
}
const managed = game.sel?.kind === 'city' && game.manage === game.sel.id && ownCities().find((c) => c.id === game.sel.id)
if (managed) for (const tile of game.tiles) {
if (tile?.city !== managed.id || tile.hex === managed.hex || !tile.yields.some((v) => v)) continue
const kept = managed.fixed.includes(tile.hex), used = managed.worked.includes(tile.hex)
const mark = `<svg viewBox="0 0 16 16" width="18" height="18" role="img" aria-label="${kept ? 'Kept by you' : used ? 'Worked' : 'Free'}" style="vertical-align:middle;fill:${used ? '#f2c14e' : 'none'};stroke:${used ? '#f2c14e' : 'currentColor'};stroke-width:1.6">${kept ? '<path d="M3.5 7.5h9v6.5h-9zM5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5"/>' : '<circle cx="8" cy="5" r="2.8"/><path d="M2.8 14c.4-3.4 2.4-5 5.2-5s4.8 1.6 5.2 5z"/>'}</svg>`
label(`tile${tile.hex}`, tile.hex, .4, 'goal', fill('goal', { text: mark + yields(tile.yields) }))
}
for (const hex of managed && managed.swap || []) if (game.tiles[hex]) label(`tile${hex}`, hex, .4, 'goal', fill('goal', { text: `Swap tile ${yields(game.tiles[hex].yields)}` }))
for (const s of adviser()) label(`advice${s.hex}`, s.hex, .2, `site${s.best ? ' best' : ''}${game.advice === s.hex ? ' shown' : ''}`, fill('site', { icon: icon('city'), words: s.words }), { under: true })
const walker = game.state.units.find((u) => u.owner === 0 && u.goal >= 0 && (u.id === game.going || game.sel?.kind === 'unit' && u.id === game.sel.id))
if (walker) {
const turns = turnsAlong(walker, route(walker.hex, walker.goal))
label('goal', walker.goal, .4, 'goal', fill('goal', { text: turns ? inTurns(turns) : 'this turn' }))
}
for (const [c, minor] of game.state.cities.map((c) => [c, minorAt(c.hex)])) label('c' + c.id, c.hex, town, `banner${c.health < game.rules.tuning.cityHealth / 3 ? ' low' : c.health < game.rules.tuning.cityHealth * 2 / 3 ? ' half' : ''}`, fill('banner', { nation: minor ? stateStyle(minor.type) : nationStyle(c.owner), people: c.people, ...cityState(c, !minor && c.owner === 0), name: minor ? `${c.name} · ${minor.type}` : c.name, capital: !minor && c.capital ? icon('capital') : '', envoys: minor ? envoySigns(minor) : '', walls: c.wallMax ? fill('meter', { share: c.wall / c.wallMax * 100, full: ' walls' }) : '', meter: c.health < game.rules.tuning.cityHealth ? meter(c.health, game.rules.tuning.cityHealth) : '' }))
for (const c of game.state.cityStates ?? []) if (c.found && !game.state.cities.some((x) => x.hex === c.hex)) label('s' + c.hex, c.hex, 1, 'banner', fill('banner', { nation: stateStyle(c.type), people: c.people, ring: '', grows: '', hurt: '', work: '', name: `${c.name} · ${c.type}`, capital: '', envoys: envoySigns(c), walls: '', meter: '' }))
for (const [hex, text] of game.state.pins ?? []) label(`pin${hex}`, hex, .3, 'pin', fill('pin-mark', pinParts(text)), { under: true })
drawNaturals()
for (const [key, item] of labels) if (!item.live) {
item.el.remove()
labels.delete(key)
}
plot()
place()
}
export const place = () => {
drawFlat()
const width = innerWidth, height = innerHeight
const free = [], rows = new Map()
let sequence = 0
const occupy = (x, y) => {
const r = Math.floor(y / spacing), c = Math.floor(x / spacing)
if (!rows.has(r)) rows.set(r, new Map())
const row = rows.get(r)
if (!row.has(c)) row.set(c, [])
row.get(c).push([x, y, sequence++])
}
const collision = (x, y) => {
const r = Math.floor(y / spacing), c = Math.floor(x / spacing)
let hit
// Match the first placed label, even across cell boundaries.
for (let i = r - 1; i <= r + 1; i++) {
const row = rows.get(i)
if (!row) continue
for (let j = c - 1; j <= c + 1; j++) {
const cell = row.get(j)
if (!cell) continue
for (const point of cell) {
if (hit && point[2] >= hit[2]) break
if (Math.hypot(point[0] - x, point[1] - y) < spacing - .5) { hit = point; break }
}
}
}
return hit
}
const put = (item, x, y) => {
item.at = [x, y]
item.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, ${item.under ? '1px' : '-100%'})`
}
const span = (item, x, y) => {
const [nx, ny] = game.world.place(game.world.adjacent[item.hex][0], item.up)
return Math.hypot(nx - x, ny - y)
}
for (const item of [...labels.values(), ...floats]) {
const [x, y, depth] = game.world.place(item.hex, item.up)
const shown = depth > 0 && (item.within || x > -80 && x < width + 80) && y > -40 && y < height + 60
item.el.style.display = shown ? '' : 'none'
if (!shown) continue
if (item.to !== undefined) {
const [tx, ty] = game.world.place(item.to, item.up), dx = tx - x, dy = ty - y
item.el.style.width = `${Math.round(Math.hypot(dx, dy) * .64)}px`
item.el.style.transform = `translate(${Math.round(x + dx * .18)}px, ${Math.round(y + dy * .18)}px) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`
continue
}
if (item.live) item.el.style.opacity = game.world.fighting?.(item.hex) ? .2 : ''
if (item.stack) continue
if (item.order !== undefined) free.push([item, x, y])
else {
const side = item.within && item.el.offsetWidth / 2 + 8
put(item, item.within ? Math.min(Math.max(x, side), width - side) : x + item.dx, item.within && item.rises ? Math.max(y, Math.max($('status').getBoundingClientRect().bottom, $('legend').checkVisibility() && $('legend').getBoundingClientRect().top < height / 2 ? $('legend').getBoundingClientRect().bottom : 0) + item.el.offsetHeight + 44) : y)
if (item.rises) item.el.style.visibility = !item.within && y - item.el.offsetHeight - 28 < $('status').getBoundingClientRect().bottom ? 'hidden' : ''
if (item.el.matches('.site.shown')) {
const tip = item.el.querySelector('b'), half = tip.offsetWidth / 2 + 8
Object.assign(tip.style, { translate: `${Math.round(Math.max(half - x, Math.min(0, width - half - x)))}px`, visibility: x > 0 && x < width ? '' : 'hidden' })
}
if (item.el.matches('.site')) item.el.classList.toggle('far', span(item, x, y) < 70)
else if (item.under) occupy(x + item.dx, y + 20)
}
}
for (const [item, x, y] of free.sort(([a], [b]) => a.order - b.order)) {
let at = x
const middle = y - 23
for (let hit; hit = collision(at, middle);) at = hit[0] + Math.sqrt(spacing ** 2 - (hit[1] - middle) ** 2)
at = Math.min(at, x + span(item, x, y) / 2)
occupy(at, middle)
put(item, at, y)
}
for (const item of labels.values()) if (item.stack) {
const front = labels.get(item.stack)
if (!front?.at) continue
item.under = front.under
put(item, front.at[0] - 19, front.at[1] - 13)
}
tuckNaturals()
trace()
drawOverlay()
}

export const float = (hex, value, other, kind = 'damage') => {
const el = document.createElement('div')
el.className = 'damage'
el.innerHTML = fill(kind, { value })
$('labels').append(el)
const dx = other >= 0 ? game.world.place(hex)[0] >= game.world.place(other)[0] ? 44 : -44 : 0
const item = { el, hex, up: .9, dx, rises: true, within: kind === 'refusal' }
floats.add(item)
place()
el.firstChild.animate(still.matches ? [{ opacity: 1 }, { opacity: 1 }] : [{ transform: 'translateY(6px) scale(1.7)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .08 }, { transform: 'translateY(-4px)', opacity: 1, offset: .65 }, { transform: 'translateY(-28px)', opacity: 0 }], { duration: kind === 'refusal' ? Math.max(2400, 60 * value.length) : 1800 }).onfinish = () => {
el.remove()
floats.delete(item)
}
}

export const strike = (from, to, owner) => {
const el = document.createElement('div')
el.className = 'strike'
el.style.setProperty('--nation', css(game.colours[owner]))
el.innerHTML = fill('strike')
$('labels').append(el)
const item = { el, hex: from, to, up: .35 }
floats.add(item)
place()
el.firstChild.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 1200 }).onfinish = () => {
el.remove()
floats.delete(item)
}
}
