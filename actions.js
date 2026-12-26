import { endActions } from './story.js'
import { decide } from './decide.js'
import { greatActions } from './great.js'
import { spyActions } from './spy.js'
import { answered, replies } from './replies.js'
import { backPedia, followPedia, openPedia, pickKind, pickPedia } from './pedia.js'
import { float, draw, drawMarks, drawSide, place } from './hud.js'
import { leaveSim } from './input.js'
import { catchUp, say } from './link.js'
import { pinicon, rename, unpin } from './rename.js'
import { endMoment, showMoment, soundOn, takeVow, wake } from './moments.js'
import { $, beside, game, inTurns, minorOf, nationName, ownCities, selectedCity, selectedUnit, sound, still, tips, verbs, warPick, warQuestion, warReasons } from './page.js'
import { drawHint, drawNews, waitingAsk } from './panels.js'
import { choose, nextIdle, note, refuse, select, claim } from './play.js'
import { drawLeader, openLeader } from './leader.js'
import { drawRoll, openRoll } from './roll.js'
import { chart, confirmThen, drawNations, drawSim, drawSound, drawSwitches, load, openEnd, openHome, openLog, openNations, openNew, openSaves, pairAsk, partner, pulse, simulate, stopSim } from './screens.js'
import { nextStep } from './steps.js'
import { dealWords, drawDeal } from './deal.js'
import './find.js'
import { setLens } from './lens.js'
import { produce, reorder, toggleQueue } from './queue.js'
import { drawEmpire, openEmpire } from './empire.js'
import { faithAct } from './religion.js'
import { culture, drawGovernment, drawResearch, layCard, openGovernment, openResearch, openStudy } from './tree.js'
import { reward } from './reward.js'

export const actions = {
...endActions,
rename,
pinicon,
unpin,
reload: () => location.reload(),
home: () => {
$('menu').hidePopover()
if (!stopSim()) return openHome()
leaveSim()
},
'home-new': () => {
$('home').close()
openNew()
},
'home-single': () => {
$('home').close()
if (game.own) return confirmThen(`Leave your game with ${partner()} and continue your own?`, 'Continue my game', () => load('/resume', { run: game.own }))
if (game.state.ending) openEnd()
},
'home-result': () => {
$('home').close()
if (game.state.ending) openEnd()
},
simulate: () => {
$('home').close()
game.sim = { timer: 0 }
document.body.classList.add('sim')
simulate({ do: 'start' })
},
watch: ({ b }) => simulate({ do: 'view', seat: +b }),
pace: ({ b }) => {
localStorage.simPace = b
drawSim()
clearTimeout(game.sim.timer)
pulse()
},
allnews: () => {
game.allNews = !game.allNews
drawNews()
},
sound: () => {
const on = soundOn() && localStorage.volume !== '0'
if (!on && localStorage.volume === '0') localStorage.volume = 0.8
localStorage.audio = on ? 'off' : 'on'
sound.volume(+(localStorage.volume ?? 0.8))
if (on) sound.stop()
else wake()
drawSound()
tips.hide()
},
saves: () => {
$('menu').hidePopover()
openSaves()
},
resume: ({ run }) => load('/resume', { run }),
fromturn: (data, button) => {
button.hidden = true
button.nextElementSibling.hidden = false
button.nextElementSibling.querySelector('input').focus()
},
rewind: ({ run }, button) => {
const input = button.previousElementSibling
if (input.reportValidity()) load('/resume', { run, turn: +input.value })
},
grow: () => {
game.full = !game.full
drawSide()
},
yields: () => {
localStorage.yields = localStorage.yields === 'on' ? 'off' : 'on'
sound.play('select')
place()
shutLenses()
},
lens: ({ b }) => {
setLens(localStorage.lens === b ? '' : b)
shutLenses()
},
flat: () => {
localStorage.flat = localStorage.flat === 'on' ? '' : 'on'
shutLenses()
place()
draw()
},
search: () => {
shutLenses()
$('find').showPopover()
},
offer: () => choose({ kind: 'offer', id: selectedCity().id }, -1),
land: () => choose({ kind: 'land', id: selectedCity().id }, -1),
befriend: ({ b }) => actions.deal({ b, lay: 400 }),
deal: async ({ b, lay }) => {
await say([verbs.table, +b, 0])
if (!game.state.table) return
if (lay || game.state.nations[+b].war) await say([verbs.term, lay || 500, 1])
$('nations').close()
if (innerWidth > 700 && !$('leader').open) {
openLeader(+b)
$('deal').addEventListener('close', () => $('leader').close(), { once: true })
}
$('deal').showModal()
drawDeal()
},
term: ({ b, n }) => say([verbs.term, +b, +n]),
dealask: () => say([verbs.deal, 0, 1]),
dealdo: () => {
game.agreed = dealWords()
game.gift = game.state.table.terms.every(([side, kind]) => !side && kind < 4)
say([verbs.deal, 0, 0]).then(() => game.state.table?.reply === 1 && answered(game.state.table.nation, game.gift ? 'thanks' : 'accepted'))
},
...replies,
...greatActions,
...spyActions,
sends: () => {
const key = `${selectedCity().id}:${game.state.turn}`
game.sending = game.sending === key ? '' : key
draw()
},
routesort: ({ b }) => {
game.routeSort = +b
draw()
if ($('empire').open) drawEmpire()
},
measure: ({ b }) => {
game.measure = +b
for (const button of document.querySelectorAll('#end [data-act=measure]')) button.setAttribute('aria-pressed', button.dataset.b === b)
$('end-chart').innerHTML = chart($('end-chart').clientWidth)
},
why: () => {
game.why = !game.why
draw()
},
citystep: ({ b }) => {
const list = ownCities()
const city = list[(list.findIndex((c) => c.id === selectedCity().id) + +b + list.length) % list.length]
choose({ kind: 'city', id: city.id, owner: 0 }, city.hex, game.full)
},
citizens: () => {
game.swapped = ''
game.manage = game.manage === selectedCity().id ? -1 : selectedCity().id
game.full = false
draw()
},
border: ({ b }) => say([verbs.border, game.sel.id, +b]),
buytile: ({ b }) => say([verbs.buytile, game.sel.id, +b]),
placeat: ({ b }) => claim(+b),
answer: (data, button) => decide(data, button),
still: () => nextIdle(),
order: ({ verb, b }) => {
if (verb === 'aim') {
const unit = selectedUnit()
game.drop = unit ? { id: unit.id, verb: b, hexes: unit[b] } : { id: -1 - game.sel.hex, verb: b, hexes: game.state.silos.find(([h]) => h === game.sel.hex)[b === 'nuke' ? 1 : 2] }
return draw()
}
if (verb === 'unaim') {
game.drop = null
return draw()
}
if (!['clear', 'harvest', 'plant'].includes(verb)) return say(['explore', 'goto', 'halt'].includes(verb) ? ['go', selectedUnit().id, verb === 'explore' ? -1 : +b] : [verbs[verb], selectedUnit().id, +(b ?? 0)])
const { id, hex, chores } = selectedUnit(), [, , food, production] = chores.find(([done]) => done === verbs[verb])
const run = async () => {
await say([verbs[verb], id, 0])
if (!game.state.refused && (food || production)) float(hex, [food && `+${food} food`, production && `+${production} production`].filter(Boolean).join(', '), -1, 'gain')
}
if (verb !== 'harvest') return run()
confirmThen(`The ${b} is gone for good.`, `Harvest ${b}`, run)
},
empire: () => {
game.empire = 'gold'
openEmpire()
},
rollsort: ({ b }) => {
game.sorts = { ...game.sorts, [b[0]]: [b.slice(1), game.sorts?.[b[0]]?.[0] === b.slice(1) ? -game.sorts[b[0]][1] : 1] }
;(b[0] === 'e' ? drawEmpire : drawRoll)()
},
empiretab: ({ b }) => {
game.empire = b
drawEmpire()
$('empire-body').scrollTo(0, 0)
},
empireroute: ({ b }) => say([verbs.route, ...b.split(':').map(Number)]),
empirecity: ({ b }) => {
$('empire').close()
const city = game.state.cities.find((c) => c.id === +b)
choose({ kind: 'city', id: city.id, owner: 0 }, city.hex)
},
spend: () => {
$('log').close()
choose({ kind: 'spend' }, -1)
},
spendland: ({ b }) => $('empire').close() ?? choose({ kind: 'land', id: +b }, game.state.cities.find((c) => c.id === +b).hex),
finish: ({ b }) => say([verbs.buy, +b, 0]),
disband: () => {
const id = selectedUnit().id
confirmThen('Disband this unit? It is gone for good.', 'Disband', () => say([verbs.disband, id, 0]))
},
produce: ({ b }, button, event) => produce(+b, event),
keeptile: () => choose({ kind: 'city', id: game.sel.id, owner: 0 }, -1),
othertile: ({ b }) => choose({ kind: 'site', id: selectedCity().id, item: selectedCity().plots[b][0], owner: 0 }, -1),
move: ({ b }) => reorder(+b),
buy: () => say([verbs.buy, selectedCity().id, 0]),
buyrow: ({ b }) => say([verbs.shop, selectedCity().id, +b]),
focus: ({ b }) => say([verbs.focus, selectedCity().id, +b]),
then: () => toggleQueue(),
route: async ({ b }) => {
const chained = game.routesAsked > 0 && game.routesAsked === game.state.freeRoutes
game.sending = ''
await say([verbs.route, selectedCity().id, +b])
if (!chained || game.state.refused) return
game.routesAsked = 0
const next = nextStep()
if (next.label !== 'Send trade route') return
game.due = 0
next.run()
},
repeat: ({ b }) => say([verbs.route, selectedCity().id, +b]),
envoy: ({ b }) => say([verbs.envoy, +b, 0]), faith: faithAct,
governor: ({ b }) => {
const [verb, a, c] = b.split(':')
return verb === 'fold' ? (game.fold ^= 1 << a, drawEmpire()) : say([verbs[verb], +a, +c]).then(() => !game.state.refused && reward($('empire-body').querySelectorAll('.governors > section')[+a]))
},
levy: ({ b }) => say([verbs.levy, +b, 0]),
delegate: async ({ b }, button) => {
answered(+b, 'thanks')
await say([verbs.delegate, +b, 0])
if (button.classList.contains('vow')) endMoment()
},
notnow: () => endMoment(),
news: ({ b }) => {
if (game.sel && !(game.sel.kind === 'unit' && game.sel.owner === 0)) choose(null)
game.world.focus(+b)
},
roll: () => {
$('menu').hidePopover()
openRoll()
},
visit: ({ b }) => {
const list = b[0] === 'c' ? game.state.cities : game.state.units
const one = list.find((x) => x.id === +b.slice(1))
for (const open of document.querySelectorAll('dialog[open]')) open.close()
if (!one) return
choose(b[0] === 'c' ? { kind: 'city', id: one.id } : { kind: 'unit', id: one.id, type: one.type, owner: 0 }, one.hex)
game.world.focus(one.hex)
},
log: () => { $('menu').hidePopover(); openLog() },
place: ({ b }, button) => {
for (const open of document.querySelectorAll('dialog[open]')) open.close()
game.world.focus(+b)
},
research: () => openStudy('research'),
waits: () => {
const ask = waitingAsk()
for (const open of document.querySelectorAll('dialog[open]')) open.close()
if (ask?.open) ask.open()
else if (ask) {
game.warned.add(ask.key)
choose(ask.sel, ask.hex)
}
},
keys: () => {
$('menu').hidePopover()
$('keys').showModal()
},
ages: () => showMoment(game.state, game.state, true),
vow: (d, button) => {
takeVow(button)
$('moment').querySelector('.vow').focus()
},
dedicate: async (d, button) => {
reward(button)
await say([verbs.dedicate, +d.b, 0])
if (game.state.nations[0].vowed) endMoment()
},
gomoment: (d, button) => {
if (!game.moment || game.moment.picks && !button.classList.contains('vow')) return
const { hex, open, id } = game.moment
endMoment()
if (!game.tiles[hex]) return open?.()
game.world.focus(hex)
if (id === 13) select(hex)
},
moments: () => {
localStorage.moments = { full: 'short', short: 'off', off: 'full' }[localStorage.moments ?? 'full']
if (localStorage.moments === 'off') endMoment()
drawSwitches()
},
hints: () => {
localStorage.hintsOff = localStorage.hintsOff === '1' ? '0' : '1'
drawSwitches()
drawHint()
},
follow: () => {
localStorage.follow = localStorage.follow === 'off' ? 'on' : 'off'
drawSwitches()
},
rehint: () => {
localStorage.removeItem('hints')
localStorage.hintsOff = '0'
game.hint = null
$('menu').hidePopover()
drawSwitches()
drawHint()
},
leader: ({ b }) => openLeader(+b),
fold: ({ b }) => {
if (!game.folded.delete(b)) game.folded.add(b)
localStorage.folded = JSON.stringify([...game.folded])
drawSide()
},
denounce: ({ b }) => say([verbs.denounce, +b, 0]),
nations: () => {
game.way = ''
openNations()
},
deeds: () => {
$('log').close()
game.way = 'score'
openNations()
$('nations').querySelector('[aria-expanded=true]').scrollIntoView()
},
way: ({ b }, button) => {
if (beside.matches && !game.way) return
game.way = game.way === b ? '' : b
drawNations()
if (game.way) $('nations').querySelector('[aria-expanded=true]').scrollIntoView()
},
new: () => {
$('menu').hidePopover()
openNew()
},
era: ({ b }) => $('tree').scrollTo({ top: $('tree').querySelector(`.band[data-era="${b}"]`).offsetTop, behavior: still.matches ? 'auto' : 'smooth' }),
studying: () => $('tree').querySelector('[data-state=studied], [data-state=open]')?.scrollIntoView({ block: 'center' }),
dismiss: (data, button) => button.closest('dialog').close(),
together: () => {
$('home').close()
const look = () => {
$('pair-title').textContent = 'Play together'
$('pair').showModal()
return pairAsk({ do: 'look' })
}
if (!['playing', 'lost'].includes(game.pair?.phase)) return look()
confirmThen(`Leave your game with ${partner()} and look for a new one?`, 'Leave game', async () => {
await pairAsk({ do: 'leave' })
await catchUp()
$('home').close()
look()
})
},
meet: ({ verb, b }) => pairAsk({ do: verb, id: b }),
create: () => pairAsk({ do: 'create' }),
copy: async (data, button) => {
await navigator.clipboard?.writeText(game.pair.link).catch(() => {})
button.textContent = 'Copied'
},
unpair: () => {
$('pair').close()
if (!['playing', 'lost'].includes(game.pair?.phase)) pairAsk({ do: 'leave' })
},
alone: async () => {
await pairAsk({ do: 'alone' })
if (game.pair?.me !== 1) return
game.news.push([16, -1, 0, `If ${partner()} plays on too, their game counts, not yours.`])
drawNews()
},
export: async () => {
const response = await fetch('/export')
if (!response.ok) return note('Export failed. Your games are still here.')
const blob = await response.blob()
Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'strata-games.json' }).click()
note('Games exported. This file works only with this build.')
},
import: () => $('import-file').click(),
study: ({ b }) => {
const tech = +b, open = game.state.studies.some(([t]) => t === tech)
if (!open && game.state.techs.includes(tech)) return
if (open) {
$('research').close(); if (game.sel?.kind === 'research') choose(null)
if (tech !== game.state.research) say([verbs.research, tech, 0])
return
}
return say([verbs.goal, tech, 0]).then(drawResearch)
},
tab: ({ b }) => {
if (b === 'government') {
if ($('government').open) return
$('research').close()
return openGovernment(culture().government < 0)
}
if ($('government').open) {
$('government').close()
return openResearch(b)
}
game.branch = b
drawResearch()
actions.studying()
},
civics: () => openStudy('civics'), tree: ({ b }) => openResearch(b),
civic: ({ b }) => {
const c = culture()
if (c.known.includes(+b)) return
if (!c.open.some(([id]) => id === +b)) return say([verbs.civic, +b, 1]).then(drawResearch)
$('research').close(); if (game.sel?.kind === 'civics') choose(null)
if (+b !== c.current) say([verbs.civic, +b, 0])
},
slot: ({ b }) => {
if (!game.draft) return
const c = culture()
if (game.slot === +b && game.draft[+b] >= 0 && (c.free || c.slots[+b][1] < 0)) game.draft[+b] = -1
game.slot = +b
drawGovernment()
},
lay: ({ b }) => layCard(+b, $('government-body').querySelector(`.hand [data-b="${b}"]`)),
seat: async () => {
if (game.busy || !game.draft) return
const want = [...game.draft], had = culture().slots.map((slot) => slot[1])
for (const [i, card] of had.entries()) if (card >= 0 && want[i] !== card && !await say([verbs.card, i, -1])) return
for (const [i, card] of want.entries()) if (card >= 0 && had[i] !== card && !await say([verbs.card, i, card])) return
game.draft = undefined
$('government').close('seated')
},
cardkind: ({ b }) => {
game.cardKind = b
drawGovernment()
},
unlock: () => say([verbs.unlock, 0, 0]),
govern: () => {
game.governing = !game.governing
drawGovernment()
},
take: ({ b }) => {
const c = culture(), turns = c.unrestIfTaken[b]
const back = () => {
game.governing = false
drawGovernment()
}
if (+b === c.government) return back()
const change = () => say([verbs.government, +b, 0]).then(back)
if (turns) return confirmThen(`Going back to ${game.rules.governments[+b].name} means unrest for ${inTurns(turns)}.`, 'Change anyway', change)
change()
},
war: ({ b }, listed = $('nations').open && !minorOf(+b)) => confirmThen(warQuestion(+b), 'Declare war', () => say([verbs.war, +b, warPick()]).then(() => {
if (listed && game.state.nations[+b].war) $('nations').close(), openLeader(+b)
}), minorOf(+b) ? undefined : nationName(+b), warReasons(+b)),
peace: ({ b }) => say([verbs.peace, +b, 0]),
onward: () => {
$('end').close()
say([verbs.onward, 0, 0])
},
again: ({ b }) => {
$('end').close()
const s = game.state
if (b === 'new') return openNew(game.suggest ?? s.nations[0].type)
load('/new', { seed: s.seed, nation: s.nations[0].type, world: s.world, rivals: s.nations.length - 1 })
},
pedia: () => {
$('menu').hidePopover()
openPedia()
},
pedialink: ({ b }) => followPedia(b),
pediaback: () => backPedia(),
pediakind: ({ b }) => pickKind(b),
pediaentry: ({ b }) => b ? pickPedia(b) : pickKind($('pedia').dataset.kind ?? 'Units'),
}

const shutLenses = () => {
for (const id of ['lenses', 'menu']) if ($(id).matches(':popover-open')) $(id).hidePopover()
}
export const unitKey = (key) => {
const button = $('side').querySelector({ b: '[data-verb=found]', f: '[data-verb=fortify]', x: '[data-verb=skip]', z: '[data-verb=sleep]', h: '[data-verb=sleep]', e: '[data-verb=explore]', u: '[data-verb=upgrade]', Delete: '[data-act=disband]' }[key])
if (button?.dataset.why) refuse(button.dataset.why)
else button?.click()
}
