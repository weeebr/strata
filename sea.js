import { game, water } from './page.js'

export const afloat = (hex) => [0, 1, 2].includes(game.tiles[hex]?.terrain)
export const canSea = (terrain) => {
  if (terrain > 2) return terrain !== 8
  const nation = game.rules.nations[game.state.nations[0].type]
  const knows = (name) => game.state.techs.includes(game.rules.techs.findIndex((t) => t.name === name))
  return terrain === 0 ? knows('Astronomy') : nation.seaStart || knows('Sailing')
}
export const openTile = (terrain) => terrain !== 8 && (!water.includes(terrain) || canSea(terrain))
