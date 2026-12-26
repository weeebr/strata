import { place } from './hud.js'
import { $, css, game, nationName, paint, selectedUnit, sound, water } from './page.js'
import { barsCity } from './panels.js'
import { pinned } from './pins.js'
import { neighbours } from './play.js'

const governmentColours = ['#c9b79a', '#d9695f', '#e0b34c', '#6aa7d8', '#8fbf6a', '#b98bd0', '#4fbfb0', '#e08a4a', '#9aa4c8', '#d987a8', '#b8c25a', '#7f8c8d']
const lenses = ['', 'settle', 'political', 'government']

export const lensView = () => {
if (game.found) return { colour: game.found, outline: true }
const unit = selectedUnit()
const settler = unit?.owner === 0 && !game.state.ending && game.rules.units[unit.type].name === 'Settler' && game.lensPick !== unit.id
const lens = settler ? 'settle' : localStorage.lens ?? ''
if (!lens) return null
if (game.painted?.state !== game.state || game.painted.lens !== lens) game.painted = { state: game.state, lens, ...views[lens]() }
return game.painted
}

export const drawLens = (view) => {
game.world.lens?.(view?.colour, view?.outline)
$('lens').setAttribute('aria-pressed', localStorage.yields === 'on' || !!localStorage.lens)
$('lens-resources').setAttribute('aria-pressed', pinned())
for (const button of $('lenses').querySelectorAll('[data-act="lens"]')) button.setAttribute('aria-pressed', button.dataset.b === (localStorage.lens ?? ''))
$('lenses').querySelector('[data-act=flat]').setAttribute('aria-pressed', localStorage.flat === 'on')
const legend = $('legend')
if (legend.hidden === !!view?.keys) legend.hidden = !view?.keys
if (view?.keys) paint(legend, `<b>${view.title}</b><ul>${view.keys.map(([colour, name]) => `<li style="--c: ${colour}">${name}</li>`).join('')}</ul>`)
}

export const setLens = (lens) => {
localStorage.lens = lens
game.lensPick = selectedUnit()?.id
sound.play('select')
place()
}

const toggleLens = (lens) => setLens(localStorage.lens === lens ? '' : lens)

export const lensKeys = Object.fromEntries([[4, 'settle'], [5, 'government'], [6, 'political']].map(([key, lens]) => [key, () => toggleLens(lens)]))

export const nextLens = () => setLens(lenses[(lenses.indexOf(localStorage.lens ?? '') + 1) % lenses.length])

const owned = (colourOf) => game.tiles.map((tile) => tile && tile.owner >= 0 ? colourOf(tile.owner) : '')

const holders = () => [...new Set(game.tiles.filter((tile) => tile && tile.owner >= 0).map((tile) => tile.owner))].sort((a, b) => a - b)

const views = {
settle: () => {
const near = (t, fits) => fits(t) || neighbours(t.hex).some((h) => game.tiles[h] && fits(game.tiles[h]))
return {
title: 'Where to settle', outline: true,
keys: [['#4fbf5a', 'Fresh water'], ['#4cc3c9', 'Coast'], ['#e8dfc8', 'No water'], ['#e0503f', 'Too close']],
colour: game.tiles.map((tile) => !tile || water.includes(tile.terrain) ? '' : barsCity(tile.hex) ? '#e0503f' : near(tile, (t) => t.river >= 0 || t.terrain === 2) ? '#4fbf5a' : near(tile, (t) => t.terrain < 3) ? '#4cc3c9' : '#e8dfc8'),
}
},
political: () => ({
title: 'Owners', outline: false,
keys: holders().map((n) => [css(game.colours[n]), n === 0 ? 'You' : nationName(n)]),
colour: owned((n) => css(game.colours[n])),
}),
government: () => {
const rule = (n) => game.state.nations[n]?.government ?? -1
const colour = (g) => g < 0 ? '#6c7076' : governmentColours[g % governmentColours.length]
return {
title: 'Governments', outline: false,
keys: [...new Set(holders().map(rule))].map((g) => [colour(g), g < 0 ? 'None yet' : game.rules.governments[g].name]),
colour: owned((n) => colour(rule(n))),
}
},
}
