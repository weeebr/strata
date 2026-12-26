import { lake } from './world-tables.js'

const mountains = 8
const left = [-.24, -.28], right = [.26, -.1], front = [-.18, .24]
const three = (a, b, c, size = 1.5) => [[a, ...left, size], [b, ...right, size], [c, ...front, size]]
const slots = (names, spots) => Object.fromEntries(names.flatMap((name, i) => name.split('|').map((one) => [one, spots[i]])))

const harbourSlots = slots(['Lighthouse', 'Shipyard', 'Seaport'], [['lighthouse', -.3, -.26, 1.5], ['shipway', -.24, .2, 1.3], ['dockCrane', .26, -.14, 1.3]])
const parkSlots = slots(['Ferris Wheel', 'Aquarium|Water Park', 'Aquatics Center'], [['ferris', -.24, -.26, 1.5], ['slides', .24, -.22, 1.4], ['pools', -.22, .2, 1.4]])
const ownCourts = { Acropolis: 'acropolis', Bath: 'bath', Lavra: 'lavra', Ikanda: 'ikanda', 'Royal Navy Dockyard': 'dockyard', Cothon: 'cothon', Seowon: 'seowon', Hansa: 'hansa', Suguba: 'suguba', Mbanza: 'mbanza', 'Street Carnival': 'carnival' }

export const districtLooks = {
Campus: { court: 'campusCourt', slots: slots(['Library', 'University|Madrasa', 'Research Lab'], three('campusLibrary', 'campusUniversity', 'campusLab')) },
'Holy Site': { court: 'holyCourt', slots: slots(['Shrine', 'Temple'], three('holyShrine', 'holyTemple', 'holyShrine')) },
'Commercial Hub': { court: 'tradeCourt', slots: slots(['Market', 'Bank', 'Stock Exchange'], three('tradeMarket', 'tradeBank', 'tradeExchange')) },
Harbour: { court: 'harbourWater', wet: true, slots: harbourSlots },
Encampment: { court: 'campCourt', slots: slots(['Barracks|Stable', 'Armory', 'Military Academy'], three('campBarracks', 'campArmory', 'campAcademy')) },
'Industrial Zone': { court: 'worksCourt', slots: slots(['Workshop', 'Factory', 'Power Plant|Nuclear Plant|Fusion Plant'], three('worksShop', 'worksFactory', 'worksPlant')) },
'Theatre Square': { court: 'stageCourt', slots: slots(['Amphitheater', 'Museum of Art|Archaeological Museum', 'Broadcast Centre'], three('stageAmphitheater', 'stageMuseum', 'stageBroadcast')) },
'Entertainment Complex': { court: 'funCourt', slots: slots(['Arena|Tlachtli', 'Zoo', 'Stadium'], three('funArena', 'funZoo', 'funStadium')) },
'Water Park': { court: 'parkWater', wet: true, slots: parkSlots },
Aqueduct: { court: 'aqueduct', slots: {} },
Neighbourhood: { court: 'homeCourt', slots: slots(['Food Market', 'Shopping Mall'], three('tradeMarket', 'homeMall', 'homeMall', 1.3)) },
Aerodrome: { court: 'airCourt', slots: slots(['Hangar', 'Airport'], three('airHangar', 'airPort', 'airHangar')) },
Spaceport: { court: 'spacePad', slots: {} },
'Government Plaza': { court: 'govCourt', slots: slots(["Ancestral Hall|Warlord's Throne", 'War Department|Royal Society'], three('tradeBank', 'campAcademy', 'tradeBank', 1.2)) },
'Diplomatic Quarter': { court: 'envoyCourt', slots: slots(['Consulate', 'Chancery'], three('campusLibrary', 'stageMuseum', 'campusLibrary', 1.2)) },
Dam: { court: 'damWall', slots: {} },
}

const facing = (tile, look, toward) => {
if (look.wet) {
const land = toward((t, n, city) => city) ?? toward((t) => t.terrain > lake && t.terrain !== mountains)
return land ? Math.atan2(-land[0], -land[1]) : 0
}
if (tile.district === 'Aqueduct') {
const end = toward((t, n, city) => city) ?? toward((t) => t.terrain === mountains)
return end ? Math.atan2(-end[1], end[0]) : 0
}
const flow = tile.district === 'Dam' && tile.river >= 0 && toward((t, n, city, d) => d === tile.river)
return flow ? Math.atan2(flow[0], flow[1]) : 0
}

export const district = (tile, x, z, place, tint, high, toward, era) => {
const look = districtLooks[tile.district]
if (!look) return false
const y = look.wet ? .01 : high, turn = facing(tile, look, toward), c = Math.cos(turn), s = Math.sin(turn)
const put = (kind, dx, dz, size, spin, more) => place(kind, x + dx * c + dz * s, z + dz * c - dx * s, size, turn + spin, { y, ...more })
put(ownCourts[tile.own] ?? look.court, 0, 0, 1, 0, { tint })
if (era >= 3 && !look.wet && tile.district !== 'Aqueduct' && tile.district !== 'Dam') put('districtLamps', 0, 0, 1, 0)
for (const name of tile.built ?? []) {
const slot = look.slots[name]
if (!slot) continue
const [kind, dx, dz, size] = slot
if (!tile.pillaged) put(kind, dx, dz, size, 0, { tint })
else put('ruin', dx, dz, size * 1.3, dx * 7, { tint })
}
if (look.wet && !tile.pillaged) for (const [kind, dx, dz, spin] of [['caravel', .2, .3, -.2], ['boat', .46, -.02, .5]]) if (tile.district === 'Harbour') put(kind, dx, dz, .8, spin, { tint })
if (tile.building) for (const [dx, dz] of [[0, -.1], [.2, .24]]) put('scaffold', dx, dz, 1.5, dx * 5)
if (tile.pillaged) for (const [dx, dz] of [[-.12, -.18], [.24, .12]]) {
put('fire', dx, dz, 1.8, 0)
for (let i = 0; i < 4; i++) put('plume', dx, dz, 2.6 - i * .25, 0, { phase: i / 4, y: y + .1 + i * .09 })
}
return true
}
