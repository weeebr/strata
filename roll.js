import { $, fill, game, idle, inTurns, itemName, ownCities, ownUnits, turnsFor, unitState, unitWord, yields } from './page.js'
import { growth } from './panels.js'

export const openRoll = () => {
  const work = (c) => c.item < 0 ? 'nothing in production' : game.rules.buildings[c.item - 100]?.convert || c.stock >= c.cost ? itemName(c.item) : `${itemName(c.item)}, ${inTurns(turnsFor(c.cost - c.stock, c.rate ?? c.yield[1]))}`
  const rows = (list) => list.map(([key, name, text]) => fill('turn-go', { mood: '', act: 'visit', hex: key, mark: fill('small', { text: name }), text })).join('')
  const cities = ownCities().map((c) => [`c${c.id}`, c.name, `${c.people === 1 ? '1 citizen' : `${c.people} citizens`}, ${work(c)}<small>${growth(c)}</small>${fill('yields', { list: yields(c.yield, true) })}`])
  const civil = (u) => game.rules.units[u.type].class === 'civil'
  const units = ownUnits().toSorted((a, b) => idle(b) - idle(a) || civil(a) - civil(b)).map((u) => [`u${u.id}`, game.rules.units[u.type].name, [unitWord(u), unitState(u) === 'can' && `${u.moves} ${u.moves === 1 ? 'move' : 'moves'}`, u.health < 100 && `health ${u.health}`].filter(Boolean).join(', ')])
  $('log').querySelector('h1').textContent = 'Cities and units'
  $('log-body').innerHTML = [['Cities', cities], ['Units', units]].filter(([, list]) => list.length).map(([turn, list]) => `<h3>${turn}</h3>${fill('turns', { list: rows(list) })}`).join('')
  $('log').showModal()
}
