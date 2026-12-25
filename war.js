import { drawMarks } from './hud.js'
import { say } from './link.js'
import { game, nationName, verbs, warQuestion, warReasons } from './page.js'
import { drawNews, minorAt } from './panels.js'
import { foeAt, neighbours, order, refuse } from './play.js'
import { confirmThen } from './screens.js'
import { whyNoWar } from './leader.js'

export const warAsk = (hex, unit) => {
  if (game.drop?.id === unit.id) return dropAt(hex)
  const kind = game.rules.units[unit.type], minor = minorAt(hex)
  if (kind.class === 'civil') return false
  if (minor && foeAt(hex) === undefined) {
    refuse(`${minor.name} is a city-state. No war can be declared on it.`)
    return true
  }
  const land = game.state.cities.find((c) => c.id === game.tiles[hex]?.city)?.owner
  const foe = foeAt(hex) ?? (land > 0 && game.state.nations[land].borders && !game.state.nations[land].open ? land : undefined)
  const them = game.state.nations[foe]
  if (!them || foe === 0 || them.war) return false
  if (!them.canWar) refuse(`You cannot declare war on ${nationName(foe)}. ${whyNoWar(foe)}`)
  else confirmThen(warQuestion(foe), 'Declare war', async () => {
    await say([verbs.war, foe, 0])
    const now = game.state.units.find((u) => u.id === unit.id)
    if (game.state.nations[foe].war && now) order(hex, null, now)
  }, nationName(foe), warReasons(foe))
  return true
}

export const dropAt = (hex) => {
  const { id, verb, hexes } = game.drop
  if (!hexes.includes(hex)) {
    refuse('It cannot strike there.')
    return true
  }
  const [what, reach] = verb === 'fusion' ? ['thermonuclear device', 2] : ['atomic bomb', 1]
  const blast = blastAt(hex, verb)
  game.drop.at = hex
  game.error = ''
  drawNews()
  drawMarks()
  const own = [...game.state.units, ...game.state.cities].some((x) => x.owner === 0 && blast.has(x.hex)) || [...blast].some((h) => game.tiles[h]?.owner === 0)
  confirmThen(`Drop the ${what}? Everything within ${reach === 1 ? '1 tile' : '2 tiles'} of this tile is destroyed and the land is poisoned.${own ? ' YOUR OWN land, units or city are in the blast.' : ''}`, 'Drop it', async () => {
    game.drop = null
    await say([verbs[verb], id, hex])
  })
  return true
}

export const blastAt = (hex, verb) => {
  const blast = new Set([hex, ...neighbours(hex)])
  if (verb === 'fusion') for (const h of [...blast]) for (const n of neighbours(h)) blast.add(n)
  return blast
}
