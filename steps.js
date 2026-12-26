import { draw, drawPick } from './hud.js'
import { say } from './link.js'
import { openEmpire } from './empire.js'
import { governorWaits } from './governors.js'
import { drawGreat } from './great.js'
import { dedicationDue, showMoment } from './moments.js'
import { $, game, idle, ownCities, ownUnits, selectedCity, selectedUnit, verbs } from './page.js'
import { afloat } from './sea.js'
import { errand, pending } from './panels.js'
import { openEnd } from './screens.js'
import { advice } from './sites.js'
import { culture, fits, openGovernment } from './tree.js'
import { threatened, asks, drawMain, choose, order, gap } from './play.js'
import { aimAt } from './aim.js'
import { askFaith, faithDue } from './religion.js'

export const nextStep = () => {
const s = game.state
if (s.ending) return { label: 'Show result', run: openEnd }
const alarm = pending().find((p) => ['town', 'nation'].includes(p.sel.of)) ?? threatened()[0]
if (alarm) return { label: alarm.label, sel: alarm.sel, hex: alarm.hex, run: () => {
game.warned.add(alarm.key)
choose(alarm.sel, alarm.hex)
} }
const settler = !ownCities().length && ownUnits().find((u) => u.found && idle(u))
if (settler) return {
label: 'Found city',
run: () => say([verbs.found, settler.id, 0]),
}
const near = (hex) => game.at >= 0 && game.world ? gap(hex, game.at) : 0
const city = ownCities().filter((c) => c.item < 0 && c.options.length).sort((a, b) => near(a.hex) - near(b.hex))[0]
const making = city && { label: 'Choose production', sel: { kind: 'city', id: city.id }, hex: city.hex, run: () => choose({ kind: 'city', id: city.id }, city.hex) }
if (making && s.turn === 1) return making
if (s.research < 0 && s.studies.length) return { label: 'Choose research', sel: { kind: 'research' }, run: () => choose({ kind: 'research' }, -1) }
const civic = civicStep()
if (civic) return civic
if (dedicationDue()) return { label: 'Choose dedication', run: () => showMoment(s, s, true) }
const due = faithDue()
if (due && !game.passed.has(`faith:${due}`)) return { label: { pantheon: 'Choose pantheon', creed: 'Found religion' }[due], run: () => {
game.passed.add(`faith:${due}`)
askFaith(due)
} }
const titles = s.council && `governor:${s.council.titles + s.council.taken.toString(2).split('1').length - 1}`
if (governorWaits() && !game.passed.has(titles)) return { label: 'Appoint governor', run: () => {
game.passed.add(titles)
game.empire = 'governors'
openEmpire()
drawMain()
} }
const court = s.envoys && !game.passed.has(`envoy:${s.turn}`) && s.cityStates?.filter((c) => c.mine && !c.war && (c.mine < 6 || c.led !== 0)).sort((a, b) => (b.mine < 6 ? b.mine : 0) - (a.mine < 6 ? a.mine : 0))[0]
if (court) return { label: 'Send envoy', sel: { kind: 'tile', hex: court.hex }, hex: court.hex, run: () => {
game.passed.add(`envoy:${s.turn}`)
choose({ kind: 'tile', hex: court.hex }, court.found ? court.hex : -1)
} }
const ripe = s.persons?.find((p) => !p.recruit && !game.passed.has(`great:${p.person}`))
if (ripe) return { label: 'Recruit great person', run: () => {
game.passed.add(`great:${ripe.person}`)
drawGreat()
$('great').showModal()
} }
const ask = pending()[0]
if (ask) return { label: ask.label, sel: ask.sel, hex: ask.hex, run: () => ask.open ? ask.open() : choose(ask.sel, ask.hex) }
if (making) return making
const trader = routeStep()
if (trader) return { label: 'Send trade route', sel: { kind: 'city', id: trader.id }, hex: trader.hex, run: () => {
game.routesAsked = s.freeRoutes
choose({ kind: 'city', id: trader.id }, trader.hex)
game.sending = `${trader.id}:${s.turn}`
drawPick()
} }
const rank = (u) => u.health < 60 ? 0 : game.rules.units[u.type].class === 'scout' ? 1 : 2
const waiting = ownUnits().filter(asks).sort((a, b) => rank(a) - rank(b) || near(a.hex) - near(b.hex))
const unit = waiting.find((u) => u.id === selectedUnit()?.id) ?? waiting[0]
if (unit) {
const sel = { kind: 'unit', id: unit.id, type: unit.type, owner: 0 }
const kind = game.rules.units[unit.type]
if (unit.id !== selectedUnit()?.id) return { label: unit.improve?.length || !['civil', 'scout'].includes(kind.class) ? 'Unit needs orders' : unit.found ? 'Settle or move' : errand(unit) >= 0 && unit.woke !== 'enemy' ? 'Go to build' : `Move ${kind.name}`, sel, hex: unit.hex, run: () => choose(sel, unit.hex) }
if (unit.found && !afloat(unit.hex)) return { label: 'Found city', sel, hex: unit.hex, run: () => say([verbs.found, unit.id, 0]) }
if (kind.name === 'Builder' && unit.improve?.length === 1) return { label: `Build ${game.rules.improvements[unit.improve[0]].name.toLowerCase()}`, sel, hex: unit.hex, run: () => say([verbs.improve, unit.id, unit.improve[0]]) }
const site = errand(unit)
if (site >= 0 && unit.woke !== 'enemy' && !game.passed.has(`sent${unit.id}:${s.turn}:${site}`)) return { label: 'Go to build', sel, hex: unit.hex, run: () => {
game.passed.add(`sent${unit.id}:${s.turn}:${site}`)
say(['go', unit.id, site])
} }
if (!unit.targets?.length && !['civil', 'scout', 'air'].includes(kind.class)) {
if (unit.health < 100 && unit.canSleep) return { label: 'Rest until healed', sel, hex: unit.hex, run: () => say([verbs.sleep, unit.id, 0]) }
if (afloat(unit.hex) && unit.canSleep) return { label: 'Sleep', sel, hex: unit.hex, run: () => say([verbs.sleep, unit.id, 0]) }
}
if (kind.name === 'Settler' && unit.canSleep && !advice(unit).length) return { label: 'Sleep until moved', sel, hex: unit.hex, run: () => say([verbs.sleep, unit.id, 0]) }
const other = waiting[(waiting.indexOf(unit) + 1) % waiting.length]
if (other === unit) return { label: 'Unit needs orders', sel, hex: unit.hex, run: () => choose(sel, unit.hex) }
return { label: 'Next unit', sel, hex: unit.hex, run: () => {
game.passed.add(`next${unit.id}:${s.turn}`)
choose({ kind: 'unit', id: other.id, type: other.type, owner: 0 }, other.hex)
} }
}
const aimed = selectedCity()
if (aimed?.strikes?.includes(game.aim)) return { label: 'Fire', sel: game.sel, hex: aimed.hex, run: () => {
const hex = game.aim
aimAt(-1)
order(hex)
} }
const gun = striking()[0]
if (gun) {
const sel = { kind: 'city', id: gun.id }
return { label: 'City can strike', sel, hex: gun.hex, run: () => {
game.passed.add(`strike${gun.id}:${s.turn}`)
choose(sel, gun.hex)
aimAt(gun.strikes[0])
drawMain()
} }
}
return { label: 'End turn', run: () => say([verbs.end, 0, 0]) }
}

export const striking = () => ownCities().filter((c) => c.strikes.length && !game.passed.has(`strike${c.id}:${game.state.turn}`))

export const routeStep = () => {
const free = game.state.freeRoutes ?? 0
game.routesAsked = Math.min(game.routesAsked ?? 0, free)
return free > game.routesAsked && ownCities().find((c) => c.targets?.length)
}

export const civicStep = () => {
const c = culture()
if (!c) return
if (c.current < 0 && c.open.length) return { label: 'Choose civic', sel: { kind: 'civics' }, run: () => choose({ kind: 'civics' }, -1) }
const seen = game.passed.has(`government:${game.state.turn}`)
if (!seen && c.new.governments.length && c.governments.length > 1) return { label: 'Choose government', run: () => openGovernment(true) }
const fillable = c.slots.some(([kind, card]) => card < 0 && c.cards.some((i) => fits(kind, i) && !c.slots.some((slot) => slot[1] === i)))
const owed = fillable && !$('government').open && !game.passed.has(`cards:${game.state.turn}`)
if (c.slots.length && c.free && owed) return { label: 'Choose cards', run: () => openGovernment() }
}

$('government').addEventListener('close', () => {
if ($('government').returnValue) game.passed.add(`cards:${game.state.turn}`)
for (const i of culture()?.new.cards ?? []) game.passed.add(`seen:${i}`)
draw()
})
