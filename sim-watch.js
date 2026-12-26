import { draw } from './hud.js'
import { adopt, receive, request } from './link.js'
import { $, css, fill, fixedColours, game, narrow, paint } from './page.js'
import { drawNews } from './panels.js'
import { gap } from './play.js'
import { openEnd } from './screens.js'

export const simulate = async (body) => {
const sim = game.sim
if (!sim) return
if (sim.busy) {
if (body.do === 'view') sim.pending = body
return
}
sim.busy = true
clearTimeout(sim.timer)
try {
const state = await request('/sim', body)
if (game.sim !== sim) return
if (body.do === 'step') {
const before = game.state
game.news = []
receive(state)
draw()
follow(before)
} else {
const away = body.do === 'view' ? game.world.away() : narrow.matches ? 13 : 11
await adopt(state)
const home = game.state.cities.find((c) => c.owner === 0) ?? game.state.units.find((u) => u.owner === 0)
if (home) game.world.jump(home.hex, away)
}
if (game.sim !== sim) return
drawSim()
if (state.ending) {
openEnd()
sim.timer = setTimeout(pulse, 8000)
} else sim.timer = setTimeout(pulse, localStorage.simPace === 'slow' ? 2500 : 600)
} catch (error) {
if (game.sim !== sim) return
game.error = error.message
drawNews()
sim.timer = setTimeout(() => simulate({ do: 'start' }), 5000)
} finally {
sim.busy = false
if (game.sim === sim && sim.pending) {
const pending = sim.pending
sim.pending = null
simulate(pending)
}
}
}

export const pulse = () => {
if (!game.sim || game.sim.paused) return
clearTimeout(game.sim.timer)
if (game.state.ending) simulate({ do: 'start' })
else if (document.hidden || document.querySelector('dialog[open], #menu:popover-open')) game.sim.timer = setTimeout(pulse, 500)
else simulate({ do: 'step' })
}

export const pauseSim = () => {
const sim = game.sim
sim.paused = !sim.paused
clearTimeout(sim.timer)
drawSim()
if (sim.paused) return
game.world.release()
pulse()
}

export const drawSim = () => {
const { view, nations } = game.state.watch, paused = !!game.sim?.paused
paint($('sim-nations'), nations.map(([type, alive], i) => fill(alive ? 'sim-nation' : 'sim-gone', { i, on: i === view, nation: fill('nation', { colour: css(game.colours[i] ?? fixedColours[game.rules.nations[type].name]) }), name: game.rules.nations[type].name })).join(''))
for (const button of $('sim-pace').children) button.setAttribute('aria-pressed', button.dataset.b === (localStorage.simPace ?? 'fast'))
const hold = $('sim-hold')
hold.setAttribute('aria-pressed', !!paused)
hold.setAttribute('aria-label', paused ? 'Play' : 'Pause')
hold.title = paused ? 'Play. Key: Space' : 'Pause. Key: Space'
hold.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause')
$('simbar').hidden = false
}

export const stopSim = () => {
if (!game.sim) return false
clearTimeout(game.sim.timer)
game.sim = null
$('simbar').hidden = true
document.body.classList.remove('sim')
return true
}

const follow = (before) => {
if (game.world.steered()) return
const hex = happened(before, game.state)
if (hex === undefined) return
const spare = localStorage.simPace === 'slow' ? .2 : 0, [x, y] = game.world.place(hex)
if (x > innerWidth * spare && x < innerWidth * (1 - spare) && y > innerHeight * spare && y < innerHeight * (1 - spare) - $('simbar').offsetHeight) return
game.world.focus(hex)
}

const happened = (before, state) => {
const held = (cities, hex) => cities.some((c) => c.owner === 0 && c.hex === hex)
const town = state.cities.find((c) => c.owner === 0 && !held(before.cities, c.hex)) ?? before.cities.find((c) => c.owner === 0 && !held(state.cities, c.hex))
if (town) return town.hex
const fight = state.acts?.find((a) => a.k === 'hit' && (a.by === 0 || a.foe === 0))
if (fight) return fight.at
const wonder = state.cities.find((c) => c.owner === 0 && c.built?.some((b) => game.rules.buildings[b].wonder && before.cities.find((o) => o.hex === c.hex)?.built?.includes(b) === false))
if (wonder) return wonder.hex
return state.units.filter((u) => u.owner === 0).map((u) => [u.hex, before.units.find((o) => o.owner === 0 && o.id === u.id)?.hex, game.rules.units[u.type].name === 'Settler'])
.filter(([hex, was]) => was !== undefined && was !== hex)
.map(([hex, was, settler]) => [settler ? Infinity : gap(was, hex), hex])
.sort(([a], [b]) => b - a)[0]?.[1]
}
