import { fill, game, icon, townName, yieldNames } from './page.js'

export const routeGain = (got) => got.map((value, i) => value ? `${value > 0 ? '+' : ''}${value} ${yieldNames[i]}` : '').filter(Boolean).join(', ')

export const routeOffers = (cities) => {
  const by = game.routeSort ?? -1, total = (got) => got.reduce((sum, value) => sum + value, 0)
  return cities
    .flatMap((city) => (city.targets ?? []).map((to, i) => ({ city, to, name: townName(to).replace(/^a /, 'A '), got: city.worth[i], again: city.lapsed.includes(to) })))
    .sort((a, b) => b.again - a.again || (by < 0 ? 0 : b.got[by] - a.got[by]) || total(b.got) - total(a.got))
}

export const routeSort = () => fill('route-sort', { buttons: ['All', ...yieldNames].map((name, i) => fill('route-by', { b: i - 1, chosen: String(i - 1 === (game.routeSort ?? -1)), name, face: i ? icon(name) : name })).join('') })
