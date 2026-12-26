import { fill, game, icon, inTurns, minorOf, nationName, nationStyle, ownCities, townName, yieldNames, yields } from './page.js'

export const routeGain = (got) => got.map((value, i) => value ? `${value > 0 ? '+' : ''}${value} ${yieldNames[i]}` : '').filter(Boolean).join(', ')

export const routeOffers = (cities) => {
const by = game.routeSort ?? -1, total = (got) => got.reduce((sum, value) => sum + value, 0)
return cities
.flatMap((city) => (city.targets ?? []).map((to, i) => ({ city, to, got: city.worth[i], theirs: city.hosts[i], why: city.why[i], post: city.posted.includes(to), again: city.lapsed.includes(to) })))
.sort((a, b) => b.again - a.again || (by < 0 ? 0 : b.got[by] - a.got[by]) || total(b.got) - total(a.got))
}

export const routeSort = () => fill('route-sort', { buttons: ['All', ...yieldNames].map((name, i) => fill('route-by', { b: i - 1, chosen: String(i - 1 === (game.routeSort ?? -1)), name, face: i ? icon(name) : name })).join('') })

export const routeSenders = () => ownCities().filter((c) => c.targets?.length)

export const tradePanel = () => {
const free = game.state.freeRoutes ?? 0, senders = free ? routeSenders() : []
const city = senders.find((c) => c.id === game.sel.id) ?? senders[0]
const rows = (city ? routeOffers([city]) : []).map((o) => {
const to = game.state.cities.find((c) => c.id === o.to), name = townName(o.to).replace(/^a /, 'A ')
return fill('route', {
target: o.to, advised: String(o.to === city.best), nation: to ? nationStyle(to.owner) : '',
name: o.again ? `Repeat: ${name}` : name, owner: !to ? '' : to.owner === 0 ? 'yours' : minorOf(to.owner) ? 'city-state' : nationName(to.owner), turns: inTurns(game.rules.tuning.routeTurns),
gain: yields(o.got), theirs: o.theirs.some(Boolean) ? fill('route-theirs', { gain: yields(o.theirs) }) : '', post: o.post ? 'Trading post' : '', why: o.why,
})
}).join('')
return fill('trade-panel', {
free: free ? `${free} free` : '', from: !city ? '' : senders.length > 1 ? fill('trade-cities', { buttons: senders.map((c) => fill('trade-city', { city: c.id, name: c.name, chosen: String(c === city) })).join('') }) : fill('trade-from', { name: city.name }),
sort: rows && routeSort(), rows: rows || fill('small', { text: 'No trade route is free right now.' }),
})
}

export const routeLines = (c) => ({
send: game.state.freeRoutes && c.targets?.length ? fill('sends', { city: c.id, text: `Send a trade route (${game.state.freeRoutes} free)` }) : '',
running: (c.routes ?? []).map(([id, turns, ...got]) => fill('running', { target: -1 - id, on: String(!c.halted.includes(id)), text: `Trades with ${townName(id)}: ${got.some(Boolean) ? `${routeGain(got)} a turn` : 'cut off, brings nothing'}${c.posted.includes(id) ? ', through your trading post' : ''}, ${inTurns(turns)} left.` })).join(''),
})
