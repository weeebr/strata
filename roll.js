import { $, fill, game, inTurns, itemName, ownCities, ownUnits, turnsFor, unitWord } from './page.js'

export const openRoll = () => {
  const work = (c) => c.item < 0 ? 'nothing in production' : game.rules.buildings[c.item - 100]?.convert || c.stock >= c.cost ? itemName(c.item) : `${itemName(c.item)}, ${inTurns(turnsFor(c.cost - c.stock, c.rate ?? c.yield[1]))}`
  const rows = (list) => list.map(([key, name, text]) => fill('turn-go', { mood: '', act: 'visit', hex: key, mark: fill('small', { text: name }), text })).join('')
  const cities = ownCities().map((c) => [`c${c.id}`, c.name, `${c.people === 1 ? '1 citizen' : `${c.people} citizens`}, ${work(c)}`])
  const units = ownUnits().map((u) => [`u${u.id}`, game.rules.units[u.type].name, u.health < 100 ? `${unitWord(u)}, health ${u.health}` : unitWord(u)])
  $('log').querySelector('h1').textContent = 'Cities and units'
  $('log-body').innerHTML = [['Cities', cities], ['Units', units]].filter(([, list]) => list.length).map(([turn, list]) => `<h3>${turn}</h3>${fill('turns', { list: rows(list) })}`).join('')
  $('log').showModal()
}
