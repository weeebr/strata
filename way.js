import { label, place } from './hud.js'
import { $, fill, fine, game, inTurns, labels, selectedUnit, unitName } from './page.js'
import { gap, goalOf, route, stepCost } from './play.js'
import { afloat, openTile } from './sea.js'

export const turnsAlong = (unit, path) => {
const move = afloat(unit.hex) ? game.rules.tuning.seaMove ?? 3 : unit.move ?? game.rules.units[unit.type].move
let turns = unit.moves && !unit.held ? 0 : 1, left = (!unit.held && unit.moves) || move
for (let i = 1; i < path.length; ++i) {
const cost = stepCost(path[i], path[i - 1]), full = afloat(path[i - 1]) ? game.rules.tuning.seaMove ?? 3 : move
if (!left || cost < 99 && cost > left && left < full) {
turns++
left = full
}
left = Math.max(0, left - cost)
}
return turns
}

export const arrival = (turns) => turns ? `arrives in ${inTurns(turns)}` : 'arrives this turn'

export const wayTo = (hex) => {
const unit = selectedUnit()
if (unit?.owner !== 0 || game.drop || game.state.ending || unit.targets?.some(([h]) => h === hex)) return ''
const goal = goalOf(unit, hex)
const path = goal < 0 ? [] : route(unit.hex, goal)
if (path.length < 2) return ''
const shore = afloat(path[0]) !== afloat(path[1])
const mate = swapMate(unit, hex)
if (mate) return `${game.aim >= 0 ? 'Enter' : fine.matches ? 'Right-click' : 'Tap'} to swap places with your ${unitName(mate)}.`
return `${game.dragging ? 'Release to move' : game.aim >= 0 ? 'Enter to move' : fine.matches ? 'Right-click to move' : unit.moves ? 'Tap to move' : 'Tap to send it there'}: ${shore ? (afloat(path[1]) ? 'Boarding ends the turn' : 'Landing ends the turn') : arrival(turnsAlong(unit, path))}.`
}

export const swapMate = (unit, hex) => {
const civil = (u) => game.rules.units[u.type].class === 'civil'
const flies = (u) => game.rules.units[u.type].class === 'air'
if (unit?.owner !== 0 || !unit.moves || game.state.ending || hex === unit.hex || gap(unit.hex, hex) > 1.8 || flies(unit)) return
if (!game.tiles[hex] || !openTile(game.tiles[hex].terrain)) return
return game.state.units.find((u) => u.hex === hex && u.owner === 0 && u.moves > 0 && !flies(u) && civil(u) === civil(unit))
}

export const swapSign = (hex) => {
labels.get('swap')?.el.remove()
labels.delete('swap')
if (hex < 0 || !swapMate(selectedUnit(), hex)) return
label('swap', hex, .5, 'swap', fill('swap'))
place()
}

export const trace = () => {
const unit = selectedUnit(), path = game.route
const at = path.map((h) => game.world.place(h, .15))
const turns = unit?.owner === 0 ? path.map((_, i) => turnsAlong(unit, path.slice(0, i + 1))) : []
$('route').firstElementChild.setAttribute('points', at.filter(([, , depth]) => depth > 0).map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(' '))
$('route').lastElementChild.innerHTML = turns.at(-1) ? at.map(([x, y, depth], i) => depth > 0 && i && (i === path.length - 1 || turns[i + 1] > turns[i]) && turns[i] ? fill('route-turn', { x: Math.round(x), y: Math.round(y), turns: turns[i] }) : '').join('') : ''
}
