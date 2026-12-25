import { $, game, narrow, ownCities } from './page.js'

export const frameTiles = () => {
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
