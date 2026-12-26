import { drawMarks } from './hud.js'
import { say } from './link.js'
import { agree, atWar, game, minorOf, nationName, verbs, warPick, warQuestion, warReasons } from './page.js'
import { drawNews } from './panels.js'
import { minorAt } from './city-states.js'
import { foeAt, neighbours, order, refuse } from './play.js'
import { confirmThen } from './screens.js'
import { whyNoWar } from './leader.js'
import standIns from './pictures.js'

export const warAsk = (hex, unit) => {
if (game.drop?.id === unit.id) return dropAt(hex)
const kind = game.rules.units[unit.type], minor = minorAt(hex) ?? minorOf(foeAt(hex))
if (kind.class === 'civil') return false
const land = game.state.cities.find((c) => c.id === game.tiles[hex]?.city)?.owner
const foe = foeAt(hex) ?? minor?.seat ?? (land > 0 && game.state.nations[land]?.borders && !game.state.nations[land].open ? land : undefined)
const them = game.state.nations[foe] ?? minorOf(foe)
if (!them || foe === 0 || them.war) return false
if (them === minorOf(foe) ? them.declare : !them.canWar) refuse(`You cannot declare war on ${nationName(foe)}. ${them.declare ?? whyNoWar(foe)}`)
else confirmThen(warQuestion(foe), 'Declare war', async () => {
await say([verbs.war, foe, warPick()])
const now = game.state.units.find((u) => u.id === unit.id)
if (atWar(foe) && now) order(hex, null, now)
}, minorOf(foe) ? undefined : nationName(foe), warReasons(foe))
return true
}

export const dropAt = (hex) => {
const { id, verb, hexes } = game.drop
if (!hexes.includes(hex)) {
refuse({ patrol: 'It cannot patrol there.', paradrop: 'It cannot jump there.', airlift: 'No flight goes there.' }[verb] ?? 'It cannot strike there.')
return true
}
if (['patrol', 'paradrop', 'airlift'].includes(verb)) {
game.drop = null
say([verbs[verb], id, hex])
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

export const dropTip = (hex) => {
if (!game.drop) return
const { verb, hexes } = game.drop
if (!['nuke', 'fusion'].includes(verb) || !hexes.includes(hex)) return null
const blast = blastAt(hex, verb), towns = game.state.cities.filter((c) => blast.has(c.hex)).map((c) => c.name), units = game.state.units.filter((u) => blast.has(u.hex)).length
return [`Drop the ${verb === 'fusion' ? 'thermonuclear device' : 'atomic bomb'} here`, [towns.length && `Hits ${towns.join(', ')}`, units && `Destroys ${units === 1 ? '1 unit' : `${units} units`}`, 'The red tiles are destroyed and poisoned'].filter(Boolean)]
}

export const blastAt = (hex, verb) => {
const blast = new Set([hex, ...neighbours(hex)])
if (verb === 'fusion') for (const h of [...blast]) for (const n of neighbours(h)) blast.add(n)
return blast
}

export const strikeMoments = (state, before) => state.news
.filter(([, hex, , , cue, nation, other]) => cue === 'nuke' && hex >= 0 && (nation === 0 || other === 0))
.map(([, hex, kind, text, , nation]) => {
const blast = blastAt(hex, kind ? 'fusion' : 'nuke'), mine = nation === 0
const towns = before.cities.filter((c) => blast.has(c.hex) && (mine || c.owner === 0)).sort((a, b) => (b.hex === hex) - (a.hex === hex))
const gone = before.units.filter((u) => blast.has(u.hex) && (mine || u.owner === 0) && !state.units.some((o) => o.id === u.id))
const fallen = Object.entries(Object.groupBy(gone, (u) => `${u.owner ? `${nationName(u.owner)} ` : mine ? 'your ' : ''}${game.rules.units[u.type].name}`)).map(([name, all]) => all.length > 1 ? `${name} \u00d7${all.length}` : name)
const hurt = towns.map((c) => {
const now = state.cities.find((o) => o.hex === c.hex)?.people
return `${c.name} ${now < c.people ? `${c.people} \u2192 ${now} citizens, ` : ''}${c.wallMax && !c.urban ? 'walls down' : 'defences down'}`
})
const [town] = towns, place = town?.name ?? text.match(/ near ([^.]+)/)?.[1]
const device = kind ? 'a thermonuclear device' : 'an atomic bomb', who = !mine && nationName(nation)
return {
id: 18, stage: true, stays: true, scene: standIns['scene-atomic-strike'] ?? 'm-siege', owner: nation, symbol: 'capital', hex,
headline: `${kind ? 'Thermonuclear' : 'Atomic'} strike ${town ? 'on' : 'near'} ${place ?? (mine ? 'the enemy' : 'your land')}`,
sentence: mine ? `You dropped ${device}${town?.owner ? ` on a city of ${nationName(town.owner)}` : ''}.` : `${who} ${agree(who, 'has', 'have')} dropped ${device} on your land.`,
numbers: [...hurt, fallen.length && `Lost: ${fallen.join(', ')}`, `Fallout for ${kind ? 20 : 10} turns`].filter(Boolean).join(' \u00b7 '),
time: 10000, go: 'Show it on the map',
}
})
