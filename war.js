import { say } from './link.js'
import { game, nationName, verbs } from './page.js'
import { minorAt } from './panels.js'
import { foeAt, order, refuse } from './play.js'
import { confirmThen } from './screens.js'
import { whyNoWar } from './leader.js'

export const warAsk = (hex, unit) => {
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
  else confirmThen(`Declare war on ${nationName(foe)}?`, 'Declare war', async () => {
    await say([verbs.war, foe, 0])
    const now = game.state.units.find((u) => u.id === unit.id)
    if (game.state.nations[foe].war && now) order(hex, null, now)
  }, nationName(foe))
  return true
}
