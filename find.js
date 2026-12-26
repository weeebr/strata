import { place } from './hud.js'
import { $, game, nationName, sound, unitName } from './page.js'
import { tileName } from './panels.js'
import { gap } from './play.js'

const box = $('find'), field = $('find-text')
let hits = [], at = -1

const names = () => {
const text = new Map()
const add = (hex, name) => game.tiles[hex] && text.set(hex, `${text.get(hex) ?? tileName(game.tiles[hex])}, ${name}`)
for (const tile of game.tiles) if (tile) add(tile.hex, tile.site ? tile.site === 1 ? 'Tribal village' : 'Raider camp' : '')
for (const [hex, name] of game.state.wonders ?? []) add(hex, name)
for (const city of game.state.cities) add(city.hex, `City, ${city.name}, ${city.owner ? nationName(city.owner) : 'Yours'}`)
for (const unit of game.state.units) add(unit.hex, `${unitName(unit)}, ${unit.owner ? nationName(unit.owner) : 'Yours'}`)
for (const state of game.state.cityStates ?? []) if (state.found) add(state.hex, `City-state, ${state.name}`)
return text
}

const paintHits = () => {
game.found = hits.length ? game.tiles.map(() => '') : null
for (const hex of hits) game.found[hex] = hex === hits[at] ? '#ffffff' : '#ffd24a'
game.painted = null
const asked = field.value.trim().length > 1
$('find-count').textContent = !asked ? '' : !hits.length ? 'Nothing seen' : at < 0 ? `${hits.length} found` : `${at + 1} / ${hits.length}`
place()
}

const search = () => {
const want = field.value.trim().toLowerCase()
const home = game.state.cities.find((c) => !c.owner && c.capital)?.hex ?? game.state.units.find((u) => !u.owner)?.hex
hits = want.length < 2 ? [] : [...names()].filter(([, text]) => text.toLowerCase().includes(want)).map(([hex]) => hex).sort((a, b) => home === undefined ? a - b : gap(home, a) - gap(home, b))
at = -1
paintHits()
}

const step = (by) => {
if (!hits.length) return
at = (at < 0 && by < 0 ? hits.length - 1 : at + by + hits.length) % hits.length
game.world.focus(hits[at])
sound.play('select')
paintHits()
}

field.addEventListener('input', search)
field.addEventListener('keydown', (e) => {
if (e.key !== 'Enter') return
e.preventDefault()
step(e.shiftKey ? -1 : 1)
})
$('find-back').addEventListener('click', () => step(-1))
$('find-next').addEventListener('click', () => step(1))
box.addEventListener('toggle', (e) => {
if (e.newState === 'open') {
field.focus()
field.select()
return search()
}
hits = []
paintHits()
})
addEventListener('keydown', (e) => {
if (e.key !== '/' || e.ctrlKey || e.metaKey || !game.world || game.sim || e.target.closest('input, select') || document.querySelector('dialog[open]')) return
e.preventDefault()
box.showPopover()
})
