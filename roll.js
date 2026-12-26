import { placeFrom } from './emergency.js'
import { openEmpire } from './empire.js'
import { $, fill, game, icon, idle, inTurns, itemName, ownCities, ownUnits, turnsFor, unitName, unitState, unitWord, stat, yieldNames } from './page.js'
import { growth } from './panels.js'
import { gap } from './play.js'
import standIns from './pictures.js'

export const openRoll = () => {
game.empire = 'overview'
openEmpire()
}

export const drawRoll = () => {
const held = $('log-body').scrollTop
$('log-body').innerHTML = table('c', 'Cities', ['City', 'Health', 'Place', 'Building', ...yieldNames.map(icon)], cityRows(), yieldNames) + table('u', 'Units', ['Unit', 'Health', 'Place', 'State', stat('strength', 'Strength'), stat('ranged', 'Ranged strength'), icon('gold')], unitRows(), ['strength', 'ranged', 'upkeep'])
$('log-body').scrollTop = held
}

const art = (item) => {
const file = `${item >= game.rules.firstBuilding ? 'b' : 'unit'}-${(item >= game.rules.firstBuilding ? game.rules.buildings[item - game.rules.firstBuilding].name : itemName(item)).toLowerCase().replaceAll(' ', '-')}`
return `--pic:url(${standIns[file] ?? file}.webp)`
}

const cityRows = () => {
const capital = ownCities().find((c) => c.capital) ?? ownCities()[0]
return ownCities().map((c) => {
const health = Math.round(c.health / game.rules.tuning.cityHealth * 100)
const work = c.item < 0 ? 'Nothing' : game.rules.buildings[c.item - game.rules.firstBuilding]?.convert || c.stock >= c.cost ? itemName(c.item) : `${itemName(c.item)}, ${inTurns(turnsFor(c.cost - c.stock, c.rate ?? c.yield[1]))}`
return {
key: `c${c.id}`, name: c.name, sub: `${c.people === 1 ? '1 citizen' : `${c.people} citizens`}. ${growth(c).split('.')[0]}`, art: '', mark: icon('city'), thumb: c.item < 0 ? '' : fill('roll-thumb', { art: art(c.item) }), health,
place: c === capital ? 'Capital' : placeFrom(c.hex, capital), far: gap(c.hex, capital.hex), state: work, rank: c.item < 0 ? 0 : 1, yields: c.yield,
}
})
}

const unitRows = () => ownUnits().toSorted((a, b) => idle(b) - idle(a)).map((u) => {
const nearest = ownCities().toSorted((a, b) => gap(a.hex, u.hex) - gap(b.hex, u.hex))[0]
const { name: kind, strength, ranged, upkeep } = game.rules.units[u.type]
return {
key: `u${u.id}`, name: unitName(u), sub: [u.title && kind, u.level && `Level ${u.level}`].filter(Boolean).join(', '), art: art(u.type), mark: '', thumb: '', health: u.health,
place: !nearest ? '' : nearest.hex === u.hex ? `In ${nearest.name}` : placeFrom(u.hex, nearest), far: nearest ? gap(u.hex, nearest.hex) : 0,
state: unitState(u) === 'can' ? `${u.moves} ${u.moves === 1 ? 'move' : 'moves'} left` : unitWord(u), rank: idle(u) ? 0 : 1, yields: [strength ?? 0, ranged ?? 0, Math.max(0, (upkeep ?? 0) - game.state.books.less)],
}
})

const table = (kind, title, labels, rows, extras) => {
if (!rows.length) return ''
const [by, way] = game.sorts?.[kind] ?? ['', 1]
const value = { name: (r) => r.name, health: (r) => r.health, place: (r) => r.far, state: (r) => r.rank, ...Object.fromEntries(extras.map((name, i) => [name, (r) => -r.yields[i]])) }[by]
const sorted = value ? rows.toSorted((a, b) => way * (by === 'name' ? value(a).localeCompare(value(b)) : value(a) - value(b))) : rows
const keys = ['name', 'health', 'place', 'state', ...extras]
return fill('roll', {
kind, title,
heads: labels.map((label, i) => fill('roll-head', { key: kind + keys[i], title: keys[i], pressed: String(by === keys[i]), label })).join(''),
rows: sorted.map((r) => fill('roll-row', { ...r, low: r.health < 100 ? ' low' : '', health: `${r.health}%`, extra: r.yields.map((v, i) => fill('empire-number', { i: kind === 'c' ? i : 'x', value: kind === 'c' ? v : v || '\u2013' })).join('') })).join(''),
})
}
