import { say } from './link.js'
import standIns from './pictures.js'
import { $, fill, game, inTurns, paint, stat, unitName } from './page.js'
import { choose, route } from './play.js'
import { swapMate, turnsAlong } from './way.js'

let eat = false

export const eaten = () => eat

export const closeChoice = () => {
if ($('choice').hidden) return false
$('choice').hidden = true
return true
}

export const inTown = (hex) => {
const town = game.state.cities.find((c) => c.hex === hex && c.owner === 0)
return town ? [...game.state.units.filter((u) => u.hex === hex && !u.owner).map((u) => ({ kind: 'unit', id: u.id, type: u.type, owner: 0 })), { kind: 'city', id: town.id }] : []
}

export const askAt = (unit, hex, words, others, why = '') => {
const card = $('choice'), path = words ? route(unit.hex, words[2]) : []
const turns = words && (words[0] === 'go' || !unit.moves) ? turnsAlong(unit, path) : 0
const { kind } = others.at(-1)
const walk = words && swapMate(unit, hex) ? 'Swap places' : why ? 'Move next to it' : { city: 'Move in', unit: 'Move here', tile: 'Go there' }[kind]
const stacked = others.map((o) => o.kind === 'unit' && game.state.units.find((u) => u.id === o.id))
const looks = others.map((o, i) => {
const u = stacked[i], same = u ? stacked.filter((other) => other && unitName(other) === unitName(u)) : []
const which = same.length > 1 ? ` ${same.indexOf(u) + 1}` : ''
const art = u && `unit-${game.rules.units[u.type].name.toLowerCase().replaceAll(' ', '-')}`
const note = { city: () => game.state.cities.find((c) => c.id === o.id).name, unit: () => `${stat('moves', 'Moves')} ${u.moves} / ${u.move ?? game.rules.units[u.type].move}${u.health < 100 ? ` \u00b7 health ${u.health}` : ''}`, tile: () => '' }[o.kind]()
return fill('choice-look', { i, art: u ? standIns[art] ?? art : { city: 'm-first-city', tile: 'm-village' }[o.kind], note, label: { city: 'Open city', unit: u && `Select ${unitName(u)}${which}`, tile: 'Tile info' }[o.kind] })
}).join('')
paint(card, fill('choice', { why, walk: turns ? `${walk}, ${inTurns(turns)}` : walk, off: words ? '' : ' hidden', looks }))
card.hidden = false
card.onclick = (e) => {
const picked = e.target.closest('button')?.dataset.go
if (!picked) return
closeChoice()
if (picked === 'walk') return say(words)
choose(others[picked], -1)
}
const area = $('map').getBoundingClientRect(), [x, y] = game.world.place(hex)
const wide = card.offsetWidth, tall = card.offsetHeight
const box = (id) => $(id).checkVisibility() ? $(id).getBoundingClientRect() : null
const top = Math.max(...['status', 'feed'].map((id) => box(id)?.bottom ?? 0), 0) + 8
const sheet = box('side'), button = box('main')
const floor = sheet && sheet.width > innerWidth * .6 ? sheet.top - 8 : innerHeight - 8
const tx = area.left + x, ty = area.top + y, up = ty - tall - ({ city: 76, unit: 56 }[kind] ?? 28)
const taken = [button, sheet, document.querySelector('.badge.picked span')?.getBoundingClientRect(), { left: tx - 20, right: tx + 20, top: ty - 20, bottom: ty + 20 }, ...[...document.querySelectorAll('.banner > *')].map((e) => e.getBoundingClientRect())].filter(Boolean)
const places = [[tx - wide / 2, up], [tx - wide / 2, ty + 28], [tx - wide - 36, ty - tall / 2], [tx + 36, ty - tall / 2], ...taken.flatMap((t) => [[tx - wide / 2, t.top - tall - 8], [tx - wide / 2, t.bottom + 8], [t.left - wide - 8, ty - tall / 2], [t.right + 8, ty - tall / 2]])]
.map(([l, t]) => [Math.max(8, Math.min(l, innerWidth - wide - 8)), Math.max(top, Math.min(t, floor - tall))])
const [left, above] = places.find(([l, t]) => taken.every((r) => l + wide <= r.left || l >= r.right || t + tall <= r.top || t >= r.bottom)) ?? places[0]
card.style.left = `${left}px`
card.style.top = `${above}px`
}

addEventListener('pointerdown', (e) => {
eat = false
if ($('choice').hidden || $('choice').contains(e.target)) return
eat = !!e.target.closest('#map')
closeChoice()
}, true)
