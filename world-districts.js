import { lake, pack } from './world-tables.js'

const mountains = 8
const left = [-.24, -.26], right = [.28, -.12], front = [-.18, .26]
const three = (a, b, c, size = 1.85) => [[a, ...left, size], [b, ...right, size], [c, ...front, size]]
const slots = (names, spots) => Object.fromEntries(names.flatMap((name, i) => name.split('|').map((one) => [one, spots[i]])))

const harbourSlots = slots(['Lighthouse', 'Shipyard', 'Seaport'], [['lighthouse', -.3, -.26, 1.8], ['shipway', -.24, .2, 1.5], ['dockCrane', .26, -.14, 1.5]])
const parkSlots = slots(['Ferris Wheel', 'Aquarium|Water Park', 'Aquatics Center'], [['ferris', -.24, -.26, 1.75], ['slides', .24, -.22, 1.6], ['pools', -.22, .2, 1.6]])
const ownCourts = { Acropolis: 'acropolis', Bath: 'bath', Lavra: 'lavra', Ikanda: 'ikanda', 'Royal Navy Dockyard': 'dockyard', Cothon: 'cothon', Seowon: 'seowon', Hansa: 'hansa', Suguba: 'suguba', Mbanza: 'mbanza', 'Street Carnival': 'carnival' }
const ownEdges = { Seowon: 'edgeHedge', Hansa: 'edgeBrick', Ikanda: 'edgePale', Mbanza: 'edgePale', Suguba: 'edgeKerb', 'Street Carnival': 'edgeKerb', Bath: 'edgeWhite', Lavra: 'edgeWhite' }

export const districtLooks = {
Campus: { colour: 0x2f7fe0, edge: 'edgeWall', court: 'campusCourt', slots: slots(['Library', 'University|Madrasa', 'Research Lab'], three('campusLibrary', 'campusUniversity', 'campusLab')) },
'Holy Site': { colour: 0xf6f3e8, edge: 'edgeWhite', court: 'holyCourt', slots: slots(['Shrine', 'Temple'], three('holyShrine', 'holyTemple', 'holyShrine')) },
'Commercial Hub': { colour: 0xf2b705, edge: 'edgeKerb', court: 'tradeCourt', slots: slots(['Market', 'Bank', 'Stock Exchange'], three('tradeMarket', 'tradeBank', 'tradeExchange')) },
Harbour: { colour: 0x11a3a8, court: 'harbourWater', wet: true, slots: harbourSlots },
Encampment: { colour: 0xd12f22, edge: 'edgePale', court: 'campCourt', slots: slots(['Barracks|Stable', 'Armory', 'Military Academy'], three('campBarracks', 'campArmory', 'campAcademy')) },
'Industrial Zone': { colour: 0xf07a12, edge: 'edgeBrick', court: 'worksCourt', slots: slots(['Workshop', 'Factory', 'Power Plant|Nuclear Plant|Fusion Plant'], three('worksShop', 'worksFactory', 'worksPlant')) },
'Theatre Square': { colour: 0x9a4fc9, edge: 'edgeWhite', court: 'stageCourt', slots: slots(['Amphitheater', 'Museum of Art|Archaeological Museum', 'Broadcast Centre'], three('stageAmphitheater', 'stageMuseum', 'stageBroadcast')) },
'Entertainment Complex': { colour: 0xe0569b, edge: 'edgeHedge', court: 'funCourt', slots: slots(['Arena|Tlachtli', 'Zoo', 'Stadium'], three('funArena', 'funZoo', 'funStadium')) },
'Water Park': { colour: 0x37c8e6, court: 'parkWater', wet: true, slots: parkSlots },
Aqueduct: { colour: 0x8fb8d8, court: 'aqueduct', slots: {} },
Neighbourhood: { colour: 0x6fae45, edge: 'edgeHedge', court: 'homeCourt', slots: slots(['Food Market', 'Shopping Mall'], three('tradeMarket', 'homeMall', 'homeMall', 1.6)) },
Aerodrome: { colour: 0x66788c, edge: 'edgeKerb', court: 'airCourt', slots: slots(['Hangar', 'Airport'], three('airHangar', 'airPort', 'airHangar')) },
Spaceport: { colour: 0xb9a7ff, edge: 'edgeKerb', court: 'spacePad', slots: {} },
'Government Plaza': { colour: 0x8e1f3c, edge: 'edgeWall', court: 'govCourt', slots: slots(["Ancestral Hall|Warlord's Throne", 'War Department|Royal Society'], three('tradeBank', 'campAcademy', 'tradeBank', 1.5)) },
'Diplomatic Quarter': { colour: 0x1f8f6a, edge: 'edgeWhite', court: 'envoyCourt', slots: slots(['Consulate', 'Chancery'], three('campusLibrary', 'stageMuseum', 'campusLibrary', 1.5)) },
Dam: { colour: 0x4d8f9a, court: 'damWall', slots: {} },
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
const colour = pack(look.colour), edge = ownEdges[tile.own] ?? look.edge
put(ownCourts[tile.own] ?? look.court, 0, 0, 1, 0, { tint: colour })
if (edge) put(tile.building ? 'edgeStakes' : edge, 0, 0, 1, -turn)
put('districtBanners', 0, 0, 1, -turn, { tint: colour })
if (edge && !tile.building) put('districtKiosks', 0, 0, 1, -turn, { tint: colour })
if (edge && !tile.building && !tile.pillaged) put('districtGate', 0, 0, 1, -turn, { tint: colour })
if (era >= 3 && !look.wet && tile.district !== 'Aqueduct' && tile.district !== 'Dam') put('districtLamps', 0, 0, 1, 0)
for (const name of tile.built ?? []) {
const slot = look.slots[name]
if (!slot) continue
const [kind, dx, dz, size] = slot
if (!tile.pillaged) put(kind, dx, dz, size, 0, { tint: colour })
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
