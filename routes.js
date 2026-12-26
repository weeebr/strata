import { fill, game, icon, inTurns, townName, yieldNames, yields } from './page.js'

export const routeGain = (got) => got.map((value, i) => value ? `${value > 0 ? '+' : ''}${value} ${yieldNames[i]}` : '').filter(Boolean).join(', ')

export const routeOffers = (cities) => {
const by = game.routeSort ?? -1, total = (got) => got.reduce((sum, value) => sum + value, 0)
return cities
.flatMap((city) => (city.targets ?? []).map((to, i) => ({ city, to, name: townName(to).replace(/^a /, 'A '), got: city.worth[i], why: city.why[i], post: city.posted.includes(to), again: city.lapsed.includes(to) })))
.sort((a, b) => b.again - a.again || (by < 0 ? 0 : b.got[by] - a.got[by]) || total(b.got) - total(a.got))
}

export const routeSort = () => fill('route-sort', { buttons: ['All', ...yieldNames].map((name, i) => fill('route-by', { b: i - 1, chosen: String(i - 1 === (game.routeSort ?? -1)), name, face: i ? icon(name) : name })).join('') })

export const routePanel = (c) => {
const picking = game.sending === `${c.id}:${game.state.turn}`, lasts = () => inTurns(game.rules.tuning.routeTurns)
return {
sends: game.state.freeRoutes && c.targets?.length ? fill('sends', { open: String(picking), text: `Send a trade route (${game.state.freeRoutes} free)`, rows: picking ? routeSort() + routeOffers([c]).map((o) => fill('route', { target: o.to, name: o.again ? `Repeat: ${o.name}` : o.name, turns: lasts(), gain: yields(o.got), post: o.post ? 'Trading post' : '', why: o.why })).join('') : '' }) : '',
running: (c.routes ?? []).map(([id, turns, ...got]) => fill('running', { target: -1 - id, on: String(!c.halted.includes(id)), text: `Trades with ${townName(id)}: ${got.some(Boolean) ? `${routeGain(got)} a turn` : 'cut off, brings nothing'}${c.posted.includes(id) ? ', through your trading post' : ''}, ${inTurns(turns)} left.` })).join(''),
}
}
