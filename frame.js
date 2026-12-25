import { $, game, narrow, ownCities } from './page.js'
import { gap } from './play.js'
import { adviser } from './sites.js'

export const frameTiles = () => {
frameSites()
const sel = game.sel, managing = sel?.kind === 'city' && game.manage === sel.id
const city = (managing || ['offer', 'land'].includes(sel?.kind)) && ownCities().find((c) => c.id === sel.id)
if (!city) {
if (game.framed && (!sel || sel.kind === 'city' && sel.id === game.framed.id)) game.world.restore(game.framed.view)
game.framed = null
return
}
const key = `${sel.kind}:${city.id}`
if (game.framed?.key === key) return
const hexes = managing
? [...game.tiles.filter((tile) => tile?.city === city.id).map((tile) => tile.hex), ...city.swap ?? []]
: city[sel.kind === 'offer' ? 'offer' : 'buyable']
const panel = $('side').getBoundingClientRect()
const width = narrow.matches ? innerWidth : innerWidth - panel.right, height = narrow.matches ? panel.top - 60 : innerHeight - 120
const view = game.world.frame(city.hex, hexes, width, height, narrow.matches ? 0 : panel.right / 2, narrow.matches ? (panel.top - innerHeight) / 2 + 30 : 0, narrow.matches)
game.framed = { key, id: city.id, view: game.framed?.view ?? view }
}

const frameSites = () => {
const sites = narrow.matches ? [] : adviser()
if (!sites.length) {
if (game.sited) game.world.restore({ away: game.sited.view.away, tilt: game.sited.view.tilt })
game.sited = null
return
}
const unit = game.sel.id, at = game.state.units.find((u) => u.id === unit).hex
if (game.sited?.unit === unit || sites.some((s) => gap(s.hex, at) <= 3)) return
const view = game.world.frame(at, sites.map((s) => s.hex), innerWidth, innerHeight - 160, 0, 0)
game.sited = { unit, view }
}
