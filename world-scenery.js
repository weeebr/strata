import { district } from './world-districts.js'
import { workModels, townStyles, townGroups } from './works.js'
import { slotFloats, blocks, coast, lake, plains, desert, tundra, snow, mountains, forest, rainforest, marsh, oasis, animals, twins, fruit, ores, pack, white, chimneys } from './world-tables.js'
import { village, raiders } from './world-sites.js'
import { townLanes } from './town-lanes.js'

export const sceneryWorld = (live) => {
const { rules, hexes, tiles, heightOf, chance, X, Z, stream, land, near, courses, wooded, glade, noise, r, radius, blockOf, gl, layGround } = live
const ages = [['Library', 'Market', 'Temple', 'Aqueduct', 'Colosseum', 'Great Library'], ['University', 'Workshop', 'Medieval Walls'], ['Bank', 'Oxford University', 'Taj Mahal', 'Renaissance Walls'], ['Factory', 'Public School', 'Eiffel Tower', 'Zoo', 'Ferris Wheel', 'Water Park'], ['Research Lab', 'Broadcast Centre', 'Aerodrome', 'Refinery', 'Seaport', 'Food Market', 'Power Plant', 'Moon Landing', 'Data Centre', 'Nuclear Plant', 'Network Hub', 'AI Institute', 'Arcology', 'Airfield', 'War College', 'Laser Defence', 'Floating Farm', 'Cell Works', 'Cybernetics Lab', 'Forecasting Office', 'Hangar', 'Airport', 'Shopping Mall', 'Aquatics Center', 'Hydroelectric Dam']]
const period = (city) => { const names = city.built.map((b) => rules.buildings[b].name); return Math.max(live.reached[city.owner] ?? 0, 1 + ages.findLastIndex((group) => group.some((name) => names.includes(name)))) }
const age = (city) => [0, 1, 2, 2, 3, 4][city.period]
const grade = (city) => city.people < 3 ? 0 : city.people < 7 ? 1 : city.people < 13 ? 2 : 3

const scenery = new Array(hexes).fill(null), dirty = new Set()
live.troops = new Map(), live.cityAt = new Map(), live.crowd = new Map(), live.army = [], live.play = null, live.drifting = null, live.markedAt = -9, live.markedKey = '', live.markedHex = 0, live.held = null, live.shakeAt = 0
const flying = new Set(), busy = new Set()
const mounts = new Set(['fighter', 'mustang', 'hetairoi', 'blackArmy', 'propBomber', 'biplane', 'jetFighter', 'jetBomber', 'sakaArcher', 'mamluk', 'mandekalu', 'roughRider', 'mountie', 'wingedHussar', 'huszar', 'malonRaider', 'warElephant', 'domrey', 'batteringRam', 'siegeTower', 'hwacha', 'cossack', 'warCart', 'supplyTruck', 'ambulance', 'aaGun', 'samTruck', 'balloon', 'drone', 'horseman', 'knight', 'cavalry', 'horseArcher', 'wagon', 'chariot', 'catapult', 'cannon', 'tank', 'mainTank', 'galley', 'courser', 'cuirassier', 'llanero', 'trebuchet', 'bombard', 'machineGun', 'howitzer', 'helicopter', 'carrier', 'rocketTruck', 'bomber', 'robot', 'caravel', 'steamer'])
const clutter = new Set(['oak', 'linden', 'elm', 'birch', 'fir', 'spruce', 'scots', 'snowFir', 'snowSpruce', 'jungle', 'kapok', 'palm', 'bush', 'hedge', 'reeds', 'tuft', 'meadow', 'flower', 'stones', 'rock', 'drift', 'cactus', 'grain'])
const sacked = new Set()
live.razed = new Set(), live.kin = [], live.walks = new Map(), live.reached = [], live.minors = new Map()
live.sieged = new Map()
const furnish = (h) => {
const t = tiles[h], out = new Map()
if (!t) return out
const put = (kind, x, z, scale = 1, turn = 0, { tint = white, mode = 0, range = 0, y = heightOf(x, z), phase = chance(h, Math.round(x * 97), Math.round(z * 89)), from = [0, 0, 0, 0] } = {}) => {
if (!out.has(kind)) out.set(kind, [])
out.get(kind).push([x, y, z, turn, scale, phase, mode, range, tint, ...from])
for (const [cx, cy, cz, share] of chimneys[kind] ?? []) if (chance(h, Math.round(z * 131), Math.round(x * 71)) < share) {
const c = Math.cos(turn) * scale, d = Math.sin(turn) * scale
put('plume', x + cx * c + cz * d, z + cz * c - cx * d, kind === 'works' ? 1.7 : kind === 'fire' ? .8 : 1, 0, { y: y + cy * scale })
}
if (mode === 1) { if (!out.has('shade')) out.set('shade', []); out.get('shade').push([x, y, z, turn, scale * 1.1, phase, mode, range, tint, ...from]) }
}
if (t.district && district(t, X[h], Z[h], put, t.owner >= 0 ? pack(live.colours[t.owner]) : white, heightOf(X[h], Z[h]) + .02, (test) => { const d = near[h].findIndex((n, d) => n >= 0 && tiles[n] && test(tiles[n], n, live.cityAt.has(n), d)); return d < 0 ? null : [X[near[h][d]] - X[h], Z[near[h][d]] - Z[h]] }, age({ period: live.reached[t.owner] ?? 0 }))) return out
const roll = (i, k) => chance(h, i, k), spot = (i, k, reach = .8) => { const a = roll(i, k) * Math.PI * 2, d = Math.sqrt(roll(i, k + 1)) * reach; return [X[h] + Math.cos(a) * d, Z[h] + Math.sin(a) * d] }
const roam = (kind, x, z, scale, range) => { const y = heightOf(x, z), e = .1; put(kind, x, z, scale, 0, { mode: 1, range, from: [(heightOf(x + e, z) - y) / e, (heightOf(x, z + e) - y) / e, 0, 0], tint: kind === 'walker' || kind === 'worker' ? ink(t.owner) : white }) }
const ink = (owner) => owner >= 0 ? pack(live.colours[owner]) : white
if (t.visible) for (const [ax, az, bx, bz, k, steps] of live.walks.get(h) ?? []) put('trader', ax, az, 2.2, 0, { y: (heightOf(ax, az) + heightOf(bx, bz)) / 2, mode: 19, range: k, phase: steps, from: [ax, az, bx, bz] })
const foe = live.sieged.get(h)
if (foe && t.visible) {
const away = Math.atan2(Z[h] - foe[1], X[h] - foe[0])
for (const [turn, reach, size] of [[-.75, .66, 1.7], [0, .74, 2.1], [.75, .66, 1.7]]) { const x = X[h] + Math.cos(away + turn) * reach, z = Z[h] + Math.sin(away + turn) * reach; if (stream(h, x, z) > .12) put('warTent', x, z, size, -(away + turn)) }
put('fire', X[h] + Math.cos(away + .4) * .42, Z[h] + Math.sin(away + .4) * .42, 1.6)
}
const resource = t.resource >= 0 ? rules.resources[t.resource].name : '', work = t.improvement >= 0 && !live.razed.has(h) && !live.tainted.has(h) ? rules.improvements[t.improvement].name : ''
if (live.tainted.has(h)) put('fallout', X[h], Z[h], 1.2, roll(0, 71) * 6)
else if (live.razed.has(h) && !live.cityAt.has(h) && t.improvement < 0) {
put('scorch', X[h], Z[h], 2.3, roll(0, 71) * 6)
for (let k = 0; k < 11; k++) { const [x, z] = spot(k, 74, .56); put('ruin', x, z, 1.1 + roll(k, 75) * .7, k * 2.4) }
for (let k = 0; k < 2; k++) { const [x, z] = spot(k, 76, .3); for (let j = 0; j < 5; j++) put('plume', x, z, 2.6 - j * .22, 0, { y: heightOf(x, z) + .1 + j * .09, phase: j / 5 + k * .4 }) }
}
else if (live.razed.has(h) && !live.cityAt.has(h)) {
put('scorch', X[h], Z[h], 1.2, roll(0, 71) * 6)
for (let k = 0; k < 3; k++) { const [x, z] = spot(k, 72, .45); put(k ? 'ruin' : 'fire', x, z, k ? .9 : 1.6, k * 2); for (let j = 0; !k && j < 5; j++) put('plume', x, z, 3 - j * .25, 0, { y: heightOf(x, z) + .2 + j * .09, phase: j / 5 }) }
}
const wet = t.terrain <= lake, city = live.cityAt.get(h)
const heading = Math.floor(roll(0, 50) * 6) * Math.PI / 3, along = (x, z) => [X[h] + Math.cos(heading) * x + Math.sin(heading) * z, Z[h] - Math.sin(heading) * x + Math.cos(heading) * z]
land.furnish(h, { put, heightOf, roll })
const feature = rules.features[t.feature]?.name
const steam = (dx, dz, up, size) => { for (let j = 0; j < 5; j++) put('plume', X[h] + dx, Z[h] + dz, size - j * .12, 0, { y: heightOf(X[h] + dx, Z[h] + dz) + up + j * .05, phase: j / 5, range: 1 }) }
if (wet) {
if (feature === 'Ice') put(`pack${Math.floor(roll(0, 83) * 3)}`, X[h], Z[h], 1, Math.floor(roll(0, 85) * 6) * Math.PI / 3, { y: 0 })
if (resource === 'Whales') { put('whale', X[h], Z[h], 1, 0, { mode: 5, range: .16, y: -.02 }); put('whale', X[h] - .3, Z[h] + .22, .95, roll(0, 24) * 6, { mode: 8, y: -.025 }) }
if (resource === 'Fish' || resource === 'Crabs' || resource === 'Pearls' || resource === 'Turtles') { for (let i = 0; i < 7; i++) { const [x, z] = spot(i, 20, .55); put('fish', x, z, 1.7, 0, { mode: 5, range: .2, y: -.01 }) } for (let i = 0; i < 3; i++) { const [x, z] = spot(i, 23, .5); put('splash', x, z, 1 + i * .25, i, { y: .006 }) } if (resource !== 'Fish') for (let i = 0; i < 4; i++) { const [x, z] = spot(i, 24, .5); put({ Crabs: 'crab', Pearls: 'oyster', Turtles: 'turtle' }[resource], x, z, resource === 'Crabs' ? 1.2 : 1.5, roll(i, 25) * 6, { y: .012, mode: 3, range: .12 }) } }
if (work === 'Offshore Oil Rig') put('oilDeck', X[h], Z[h], 1.7, heading, { y: 0 })
if (work === 'Fishing Boats') for (const [dx, dz, turn, size] of [[-.4, .2, .5, 1], [.36, -.26, -2.2, .85], [.18, .42, 2.6, .75]]) { put('boat', X[h] + dx, Z[h] + dz, size * 1.75, heading + turn, { mode: 8, y: .012, tint: ink(t.owner) }); put('logs', X[h] + dx * .45, Z[h] + dz * .45, .9, turn) }
if (work === 'Offshore Wind Farm') for (const [dx, dz] of [[-.4, .12], [.02, -.34], [.38, .16]]) { put('pile', X[h] + dx, Z[h] + dz, 1, 0, { y: 0 }); put('turbine', X[h] + dx, Z[h] + dz, .95, -1.25, { y: .07, phase: roll(dx > 0 ? 2 : 1, 62) }) }
if (work === 'Fishery') for (const [dx, dz] of [[-.32, .14], [.3, -.2], [.08, .36]]) put('net', X[h] + dx, Z[h] + dz, 1.9, heading, { y: .006 })
if (work === 'Fishing Boats') put('net', X[h] - .06, Z[h] - .02, 2.7, heading, { y: .006 })
else if (t.owner >= 0 && t.terrain === coast && !work && !resource && roll(0, 21) < .34) put('boat', X[h], Z[h], 1.25, 0, { mode: 3, range: .3, y: .01 })
if (roll(0, 22) < .16) for (let i = 0; i < 3; i++) put('bird', X[h] + i * .09, Z[h] + i * .05, .9, 0, { mode: 4, range: .5 + i * .06, y: .55 + i * .05, phase: roll(1, 22) + i * .004 })
return out
}
if (city) {
const burnt = sacked.has(h)
const has = (name) => city.built.some((b) => rules.buildings[b].name === name), tint = ink(city.owner), taken = []
const era = age(city), size = grade(city), reach = .56 + size * .09
const free = (x, z, s) => !taken.some(([tx, tz, o]) => Math.hypot(tx - x, tz - z) < s + o) && stream(h, x, z) > .09 + s && heightOf(x, z) > .02
const spoke = (x, z) => { const dx = x - X[h], dz = z - Z[h], a = Math.atan2(dz, dx); return Math.hypot(dx, dz) * Math.abs(Math.sin(((a + Math.PI / 6 + Math.PI * 4) % (Math.PI / 3)) - Math.PI / 6)) }
const build = (kind, distance, angle, scale, facing = [0, 0]) => { const x = X[h] + Math.cos(angle) * distance, z = Z[h] + Math.sin(angle) * distance; put(kind, x, z, scale, Math.atan2(facing[0] - Math.cos(angle) * distance, facing[1] - Math.sin(angle) * distance), { tint }); taken.push([x, z, scale * .12]) }
const court = city.capital && size >= 2, look = townStyles[live.kin[city.owner]], tier = Math.max(0, Math.min(2, city.period - 2))
const style = city.period === 2 && townGroups[look] === 'europe' && !['north', 'rus'].includes(look) ? 'tudor' : look
const later = look && era > 2 && (townGroups[look] ?? { steppe: 'east', plains: 'europe', isle: 'america' }[look])
const planned = !!look && era < 3, home = city.period === 2 ? style : look
const dwelling = (side) => `${home}Home${city.period}${side}`
put(look && (era < 3 || (era === 3 && size && !court)) ? size ? city.period < 2 ? `${look}Hall${city.period}` : `${style}Seat${tier}` : era < 3 ? dwelling('a') : `${later}3a` : size && era > 3 && later ? `${later}Tall4` : court ? 'capitol' : size ? `seat${era}` : later ? `${later}${era}b` : era > 2 ? 'flats' : 'longhouse', X[h], Z[h], court && !(era > 3 && later) ? [1.35, 1.5][size - 2] : size ? (era > 3 && later ? [1.6, 1.8, 2] : [1.3, 1.45, 1.6])[size - 1] * (planned ? city.period < 2 ? .66 : .55 : 1) : planned ? .8 : city.capital ? 1.65 : 1.45, 0, { tint }); taken.push([X[h], Z[h], court ? .22 : .13 + size * .02])
if (era === 3 && size && !burnt) for (const [turn, far] of [[.55, .56], [2.5, .58]].slice(0, size > 1 ? 2 : 1)) { const x = X[h] + Math.cos(turn) * far, z = Z[h] - Math.sin(turn) * far; if (heightOf(x, z) > .02 && stream(h, x, z) > .17) { put('works', x, z, 1.25, turn, { tint }); taken.push([x, z, .1]) } }
if (!size) { const [wx, wz] = spot(0, 33, .3); put('well', wx + .08, wz - .16, .75) }
const guards = size < 2 || planned ? 0 : city.capital ? 4 : [2, 4][size - 2]
for (let k = 0; k < guards; k++) { const a = [5, 4, 1, 2][k] * Math.PI / 3 + Math.PI / 6, d = .36 + size * .05, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d; if (stream(h, x, z) > .14 && heightOf(x, z) > .02) { put('watch', x, z, .85 + size * .1, 0, { tint }); taken.push([x, z, .07]) } }
const special = [['Monument', 'obelisk'], ['Granary', 'storehouse'], ['Library', 'hall'], ['Market', 'market'], ['Water Mill', 'watermill'], ['Tlachtli', 'ballcourt'], ['Workshop', 'workshop'], ['University', 'college'], ['Factory', 'works'], ['Power Plant', 'powerPlant'], ['Barracks', 'barracks'], ['Aqueduct', 'aqueduct'], ['Bank', 'bank'], ['Public School', 'school'], ['Shrine', 'shrine'], ['Stable', 'stable'], ['Armory', 'armory'], ['Military Academy', 'academy'], ['Customs House', 'customsHouse'], ['Stock Exchange', 'exchange'], ['Pumping Works', 'waterTower'], ['Sewer', 'outfall'], ['Research Lab', 'lab'], ['Aerodrome', 'hangar'], ['Refinery', 'refinery'], ['Food Market', 'foodMarket'], ['Broadcast Centre', 'mast'], ['Airfield', 'airfield'], ['War College', 'warCollege'], ['Data Centre', 'dataCentre'], ['Nuclear Plant', 'nuclear'], ['Network Hub', 'networkHub'], ['Laser Defence', 'laser'], ['Floating Farm', 'floatingFarm'], ['AI Institute', 'aiInstitute'], ['Cell Works', 'cellWorks'], ['Cybernetics Lab', 'cyberLab'], ['Arcology', 'arcology'], ['Forecasting Office', 'forecast'], ['Arena', 'fightHall'], ['Amphitheater', 'odeon'], ['Museum of Art', 'museum'], ['Stadium', 'stadium'], ['Archaeological Museum', 'archaeology'], ['Zoo', 'zoo'], ['Hangar', 'flightShed'], ['Airport', 'airport'], ['Shopping Mall', 'mall'], ['Water Park', 'slides'], ['Ferris Wheel', 'ferris'], ['Aquatics Center', 'pools'], ['Hydroelectric Dam', 'dam']].filter(([name]) => has(name))
if (has('Temple')) special.push(['Temple', 'temple'])
const quarter = look && era >= 3 && size ? `${look}Seat2` : ''
if (quarter) special.unshift(['', quarter])
const own = { Rome: ['Aqueduct', 'bath'], Greece: ['Monument', 'acropolis'], Mongolia: ['Stable', 'ordu'], Norway: ['Temple', 'staveChurch'], Ottomans: ['Bank', 'bazaar'] }[live.kin[city.owner]]
for (const entry of special) if (entry[0] === own?.[0]) entry[1] = own[1]
const sites = [[.44, 1], [.44, 5], [.44, 7], [.44, 11], [.44, 9], [.55, 0], [.55, 6], [.55, 8], [.55, 10], [.55, 2], [.55, 4], [.69, 7], [.69, 11], [.69, 9], [.69, 1], [.69, 5]], site = (kind, i, scale) => build(kind, sites[i % sites.length][0], sites[i % sites.length][1] * Math.PI / 6, scale)
const wonders = city.built.map((b) => rules.buildings[b]).filter((b) => b.wonder).map((b) => ({ Stonehenge: 'ring', 'Great Pyramid': 'pyramid', 'Great Library': 'library', 'Hanging Gardens': 'gardens', Colosseum: 'arena', 'Great Wall': 'rampart', 'Oxford University': 'oxford', 'Taj Mahal': 'dome', 'Eiffel Tower': 'spire', 'Moon Landing': 'rocket', 'Great Lighthouse': 'pharos', Colossus: 'colossus', Petra: 'petra', 'Hagia Sophia': 'sophia', 'Potala Palace': 'potala', 'Forbidden City': 'forbidden', 'Big Ben': 'bigBen', 'Golden Gate Bridge': 'goldenGate', 'Satellite Launch': 'satellite', Biosphere: 'biosphere', 'Mars Colony': 'marsColony', 'Deep Space Array': 'spaceArray', 'Monument to Tomorrow': 'tomorrow', Etemenanki: 'ziggurat', 'Great Bath': 'greatBath', 'Temple of Artemis': 'artemis', Oracle: 'oracle', Apadana: 'apadana', 'Mausoleum at Halicarnassus': 'mausoleum', 'Jebel Barkal': 'barkal', 'Machu Picchu': 'machu', Hermitage: 'hermitage', 'Estadio do Maracana': 'maracana', 'Terracotta Army': 'terracotta', Alhambra: 'alhambra', 'Chichen Itza': 'chichen', 'Mont St Michel': 'montStMichel', 'Huey Teocalli': 'teocalli', 'Angkor Wat': 'angkor', 'Great Zimbabwe': 'zimbabwe', 'Ruhr Valley': 'ruhr', 'Bolshoi Theatre': 'bolshoi', 'Broadway': 'broadway', 'Cristo Redentor': 'redentor', 'Sydney Opera House': 'opera', 'Kotoku-in': 'buddha', 'Meenakshi Temple': 'gopuram', 'University of Sankore': 'sankore', 'Kilwa Kisiwani': 'kilwa', 'Casa de Contratacion': 'contratacion', "St. Basil's Cathedral": 'basil', 'Torre de Belem': 'belem', 'Orszaghaz': 'orszaghaz', 'Statue of Liberty': 'liberty', 'Amundsen-Scott Research Station': 'amundsen' })[b.name]).filter(Boolean)
const tall = ['zimbabwe', 'ruhr', 'bolshoi', 'broadway', 'redentor', 'opera', 'buddha', 'gopuram', 'sankore', 'kilwa', 'contratacion', 'basil', 'belem', 'orszaghaz', 'liberty', 'amundsen', 'angkor', 'chichen', 'montStMichel', 'teocalli', 'hermitage', 'maracana', 'alhambra', 'terracotta', 'ziggurat', 'machu', 'mausoleum', 'apadana', 'barkal', 'artemis', 'oracle', 'greatBath', 'spire', 'tomorrow', 'rocket', 'satellite', 'spaceArray', 'marsColony', 'biosphere', 'bigBen', 'dome', 'potala', 'sophia', 'pharos', 'colossus', 'oxford', 'college', 'library', 'forbidden', 'goldenGate', 'pyramid', 'petra', 'rampart', 'gardens', 'arena', 'ring'], grand = wonders.length > 3
wonders.sort((p, q) => tall.indexOf(p) - tall.indexOf(q))
if (grand) wonders.forEach((kind, i) => build(kind, i < 10 ? .57 : .8, (9 + [0, -1, 1, -2, 2, -3, 3, -4, 4, 5][i % 10] * 1.12) * Math.PI / 6, wonders.length > 7 ? 1.25 : 1.55))
const minor = special.filter(([, kind], i) => special.findIndex((other) => other[1] === kind) === i && !(grand && (kind === 'obelisk' || kind === 'hall')))
if (grand) minor.slice(-11).forEach(([, kind], i) => build(kind, .7, (9 + [.55, -.55, 1.7, -1.7, 2.8, -2.8, 3.9, -3.9, 5, -5, 0][i % 11]) * Math.PI / 6, kind === 'works' ? .85 : .46))
else { const grounds = [[.54, 5], [.54, 1], [.57, 11]].slice(0, wonders.length), open = sites.filter(([d, a]) => !grounds.some(([e, b]) => Math.hypot(d * Math.cos(a * Math.PI / 6) - e * Math.cos(b * Math.PI / 6), d * Math.sin(a * Math.PI / 6) - e * Math.sin(b * Math.PI / 6)) < .24)); wonders.forEach((kind, i) => build(kind, grounds[i][0], grounds[i][1] * Math.PI / 6, 2.3)); minor.slice(wonders.length - 16).forEach(([, kind], i) => build(kind, open[i % open.length][0], open[i % open.length][1] * Math.PI / 6, kind === quarter ? .9 : kind === own?.[1] ? 1.05 : kind === 'works' ? 1.15 : size ? .72 : .55)) }
const water = near[h].map((n, d) => n >= 0 && tiles[n] && tiles[n].terrain <= lake ? d : -1).filter((d) => d >= 0)
if (water.length) {
const piers = water.slice(0, size >= 2 ? 2 : 1)
for (const d of piers) {
const a = d * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), place = (out, side) => [X[h] + c * out - s * side, Z[h] + s * out + c * side]
const [px, pz] = place(.93, .2); put('pier', px, pz, 1.1, Math.atan2(c, s), { y: .012 })
const [bx, bz] = place(1.06, .04); put('boat', bx, bz, .95, -a + 1.2, { y: .008, mode: 8, tint })
if (size >= 2) { const [fx, fz] = place(1.0, .36); put('boat', fx, fz, .8, -a - .4, { y: .008, mode: 8, tint }) }
if (size) { const [kx, kz] = place(.7, .3); if (heightOf(kx, kz) > .02) put('barrels', kx, kz, 1, a) }
}
if (has('Lighthouse')) { const a = water[water.length - 1] * Math.PI / 3 - .3; put('lighthouse', X[h] + Math.cos(a) * .76, Z[h] + Math.sin(a) * .76, 1.1); taken.push([X[h] + Math.cos(a) * .76, Z[h] + Math.sin(a) * .76, .08]) }
for (const [kind, turn, list] of [[has('Seaport') ? 'dockCrane' : 'quay', .36, ['Harbour', 'Seaport']], ['shipway', -.36, ['Slipway', 'Shipyard', 'Admiralty']]]) if (list.some(has)) { const a = water[0] * Math.PI / 3 + turn, x = X[h] + Math.cos(a) * .74, z = Z[h] + Math.sin(a) * .74; put(kind, x, z, 1.15, Math.atan2(Math.cos(a), Math.sin(a)), { y: .01 }); taken.push([x, z, .1]) }
}
const styles = [['hut', 'roundhouse', 'longhouse', 'cottage', 'hut'], ['villa', 'court', 'wing', 'townhouse', 'villa'], ['timber', 'gabled', 'narrow', 'timber', 'wing'], ['tenement', 'flats', 'brickhouse', 'narrow', 'flats'], ['tower', 'slab', 'office', 'flats', 'office']][era]
let towers = later ? Math.round([[0, 0], [0, 2], [2, 5], [4, 9]][size][era - 3] / (grand ? 2 : 1)) : 0
const lots = []
for (let k = 0; k < 6; k++) {
for (const side of [-1, 1]) for (let step = 0; step < 4; step++) { const d = .3 + step * .15, a = k * Math.PI / 3 + side * Math.atan(.13 / d); lots.push([d, a, k * Math.PI / 3]) }
for (const d of [.48, .68, .8]) lots.push([d, k * Math.PI / 3 + Math.PI / 6, null])
}
lots.sort((p, q) => p[0] + roll(Math.round(p[1] * 100), 30) * .1 - q[0] - roll(Math.round(q[1] * 100), 30) * .1)
const share = city.period === 4 ? 2 : 4
const wanted = Math.min(30 - (grand ? wonders.length * 1.6 : 0), 6 + city.people * 1.9)
const street = (x, z) => z > Z[h] && Math.abs(x - X[h]) < .12
let n = 0, i = 0
if (planned) townLanes({ cx: X[h], cz: Z[h], people: city.people, reach: has('Walls') ? Math.min(reach, .62) : Math.max(reach, .7), roll, free, taken, put, tint, kind: burnt ? () => 'ruin' : dwelling })
else for (const [d, a, lane] of lots) {
i++
if (d > (has('Walls') ? Math.min(reach, .62) : reach) || n >= wanted) continue
const far = d + (roll(i, 36) - .5) * .08, x = X[h] + Math.cos(a) * far, z = Z[h] + Math.sin(a) * far
if (d < (Math.sin(a) < .25 ? .28 : .38) || street(x, z) || !free(x, z, .07) || spoke(x, z) < .085) continue
const toward = lane === null ? [-Math.cos(a), -Math.sin(a)] : [Math.cos(lane) * d * Math.cos(a - lane) - Math.cos(a) * d, Math.sin(lane) * d * Math.cos(a - lane) - Math.sin(a) * d]
const high = towers > 0 && d < .58 && Math.sin(a) < .2 && i % 2
if (high) towers--
const kind = high ? `${later}Tall${era}` : later ? `${later}${era}${d > .5 ? 'a' : 'ab'[(i + n) % 2]}` : look ? dwelling('ab'[(i + n) % 2]) : size || era > 1 ? styles[(Math.floor(roll(i, 31) * 2) + n) % styles.length] : ['hut', 'roundhouse', 'hut'][n % 3]
put(burnt && n % 3 ? 'ruin' : !later && era > 2 && d > .4 && i % share ? ['brickhouse', 'townhouse', 'narrow', 'gabled'][(i + n) % 4] : kind, x, z, high ? 1.1 + size * .12 + roll(i, 32) * .2 : (size ? d < .46 ? 1.5 : 1.3 : 1.35) + roll(i, 32) * .25, Math.atan2(toward[0], toward[1]) + (roll(i, 37) - .5) * .5, { tint }); taken.push([x, z, .068]); n++
}
for (let k = 0; k < (planned ? 0 : grand ? 34 : 12); k++) {
const d = .34 + .4 * Math.sqrt(roll(k, 34)), a = roll(k, 35) * Math.PI * 2, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d
if (d > reach + .2 || street(x, z) || !free(x, z, .045) || spoke(x, z) < .08 || (size && !grand && k % 2)) continue
put(size || k % 3 ? 'garden' : 'fence', x, z, size || k % 3 ? 1 : .5, roll(k, 36) * 6); taken.push([x, z, .035])
}
for (let g = 0; g < (planned ? 0 : 3); g++) for (let k = 0; k < 3; k++) {
const a = (g + roll(g, 63) * .5) * 2.1 + 2.3, d = Math.min(.8, reach + .1), x = X[h] + Math.cos(a) * d + Math.cos(k * 2.1) * .06, z = Z[h] + Math.sin(a) * d + Math.sin(k * 2.1) * .06
if (!street(x, z) && free(x, z, .03)) put('oak', x, z, .42 + roll(g * 3 + k, 64) * .14, k * 2)
}
if (grand) for (let k = 0; k < 40; k++) {
const d = [.38, .47, .6, .69][k % 4], a = k * .41 + roll(k, 65) * .3, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d
if (!street(x, z) && !taken.some(([tx, tz, o]) => Math.hypot(tx - x, tz - z) < .022 + o * .8) && heightOf(x, z) > 0) { put(k % 3 ? 'oak' : 'linden', x, z, .3 + roll(k, 66) * .12, k); taken.push([x, z, .022]) }
}
if (era >= 2) for (let k = 0; k < 6; k++) for (const d of era > 2 ? [.3, .52] : [.24]) { const a = k * Math.PI / 3 + .065 / d, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d; if (d < reach && free(x, z, .012)) put('lamp', x, z, 1) }
if (has('Walls')) for (let d = 0; d < 6; d++) { const a = d * Math.PI / 3, c = a + Math.PI / 6; put(has('Medieval Walls') || has('Renaissance Walls') ? d % 2 ? 'wall' : 'gate' : d % 2 ? 'rampart' : 'rampartGate', X[h] + Math.cos(a) * .76, Z[h] + Math.sin(a) * .76, has('Renaissance Walls') ? 1.76 : has('Medieval Walls') ? 1.74 : 1.72, -a + Math.PI / 2, { tint }); put(has('Renaissance Walls') ? 'bastion' : has('Medieval Walls') ? 'turret' : 'rampartTower', X[h] + Math.cos(c) * .87, Z[h] + Math.sin(c) * .87, (city.capital ? 1.15 : 1) * (has('Renaissance Walls') ? 1.2 : has('Medieval Walls') ? 1.1 : 1) * (.86 + roll(d, 67) * .28), has('Renaissance Walls') ? -c + Math.PI / 2 : 0, { tint }) }
if (era < 3 && !burnt && !has('Walls')) for (const [g, turn] of [[0, .52], [1, 3.66], [2, 2.6]].slice(0, size > 0 ? 3 : 2)) {
const cx = X[h] + Math.cos(turn) * .74, cz = Z[h] + Math.sin(turn) * .74, c = -Math.sin(turn), s = Math.cos(turn)
if (stream(h, cx, cz) <= .2 || heightOf(cx, cz) <= .02 || taken.some(([tx, tz, o]) => Math.hypot(tx - cx, tz - cz) < .11 + o)) continue
for (let i = 0; i < 24; i++) { const u = (i % 8 - 3.5) * .036, v = (Math.floor(i / 8) - 1) * .06; if (!planned) put('grain', cx + c * u - s * v, cz + s * u + c * v, 1.05 - g * .12, i, { tint: white }) }
if (planned) for (const v of [-.055, .055]) put('crop', cx - s * v, cz + c * v, 1, Math.atan2(-s, c))
for (const k of [-1, 1]) put('fence', cx - s * .125 * k, cz + c * .125 * k, .8, -Math.atan2(s, c))
}
if (!size) { put('fire', X[h] + .14, Z[h] + .08, .8); put('logs', X[h] - .2, Z[h] - .12, .6, 1) }
if (era < 3 && !burnt) for (const [kind, dx, dz, scale] of [['cart', -.17, .3, 1.2], ['barrels', .19, .27, 1.3], ['market', .28, .44, .62]].slice(0, 2 + Math.min(1, size))) { const x = X[h] + dx, z = Z[h] + dz; if (kind !== 'market' || !has('Market')) if (heightOf(x, z) > .02 && stream(h, x, z) > .14 && !planned) put(kind, x, z, scale, roll(Math.round(dx * 90), 68) * 6, { tint }) }
if (city.health < rules.tuning.cityHealth * .85) for (let k = 0; k < 5; k++) { const [x, z] = spot(k, 37, .48); put('fire', x, z, 2.4, 0, { y: heightOf(x, z) + (k % 2 ? .13 : .02) }); for (let j = 0; k < 3 && j < 5; j++) put('plume', x, z, 2.9 - j * .22, 0, { y: heightOf(x, z) + .26 + j * .1, phase: j / 5 + k * .43 }) }
if (burnt) for (let k = 0; k < 7; k++) { const a = k * 2.4, d = k ? .2 + (k % 3) * .14 : 0, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d; put('fire', x, z, 1.7); for (let j = 0; k < 4 && j < 5; j++) put('plume', x, z, 2.5 - j * .2, 0, { y: heightOf(x, z) + .2 + j * .06, phase: j / 5 + k * .07 }) }
for (const side of city.capital ? [-1, 1] : [-1]) { const x = X[h] + side * (planned ? .16 : .2), z = Z[h] + (planned ? .14 : .2); put('banner', x, z, (city.capital ? 1.3 + size * .2 : .8 + size * .2) * (planned ? .55 : 1), 0, { tint, mode: 2, from: [x, 0, z, -9] }) }
for (const flag of out.get('banner')) flag[10] = flag[1]
for (let k = 0; k < Math.min(7, 2 + city.people / 3); k++) { const a = k * Math.PI / 3 + roll(k, 38), d = .2 + roll(k, 39) * .18; roam(k % 5 === 4 ? 'dog' : 'walker', X[h] + Math.cos(a) * d, Z[h] + Math.sin(a) * d, .55, .12) }
return out
}
const trees = (kinds, count, reach = .92, scale = 1) => { for (let i = 0; i < count; i++) { const a = i * 2.39996 + roll(0, 40) * 6, d = reach * Math.sqrt((i + .4) / count), x = X[h] + Math.cos(a) * d + (roll(i, 41) - .5) * .3, z = Z[h] + Math.sin(a) * d + (roll(i, 42) - .5) * .3; if (stream(h, x, z) > .13 && heightOf(x, z) > .03 && !(resource === 'Spices' && d < .6) && !((resource === 'Furs' || resource === 'Deer') && d < .48)) put(kinds[Math.floor(roll(i, 43) * kinds.length)], x, z, scale * (.7 + roll(i, 44) * .9), roll(i, 45) * 6) } }
for (const { points, spring } of courses[h] ?? []) if (spring) for (let i = 0; i < 5; i++) { const a = i * 1.45 + roll(i, 48); put('rock', points[0][0] + Math.cos(a) * .09, points[0][1] + Math.sin(a) * .09, .55 + roll(i, 49) * .35, a) }
const minor = !city && live.minors.get(h)
if (minor) {
const tint = pack({ Scientific: 0x3f8fd2, Cultural: 0x8a55b5, Trade: 0xe0ac2b, Industrial: 0xd9702a, Militaristic: 0xb5322c }[minor.type] ?? 0xcfc8ba)
for (let d = 0; d < 6; d++) { const a = d * Math.PI / 3, c = a + Math.PI / 6; put(d === 1 ? 'rampartGate' : 'wall', X[h] + Math.cos(a) * .52, Z[h] + Math.sin(a) * .52, 1.18, -a + Math.PI / 2, { tint }); put('rampartTower', X[h] + Math.cos(c) * .6, Z[h] + Math.sin(c) * .6, .8, 0, { tint }) }
put('seat1', X[h], Z[h] - .08, 1.35, 0, { tint })
for (let i = 0; i < 7; i++) { const a = -.5 + i * .68, x = X[h] + Math.cos(a) * .35, z = Z[h] + Math.sin(a) * .35; if (Math.abs(x - X[h]) > .07 || z < Z[h]) put(['cottage', 'gabled', 'villa', 'timber'][i % 4], x, z, 1, -a, { tint }) }
for (const side of [-1, 1]) { const x = X[h] + side * .24, z = Z[h] + .3; put('banner', x, z, 2.8, 0, { tint, mode: 2, from: [x, 0, z, -9] }) }
for (const flag of out.get('banner')) flag[10] = flag[1]
return out
}
for (const [ax, az, bx, bz, rail] of live.tracks) if (rail && (ax === X[h] && az === Z[h] || bx === X[h] && bz === Z[h])) { const dx = bx - ax, dz = bz - az, pieces = Math.ceil(Math.hypot(dx, dz) / .2); for (let i = 0; i < pieces; i++) put('sleeper', ax + dx * (i + .5) / pieces, az + dz * (i + .5) / pieces, 1, -Math.atan2(dz, dx)) }
if (live.tunnels.has(h)) { const sides = near[h].filter((n) => n >= 0 && tiles[n] && tiles[n].terrain > lake && tiles[n].terrain !== mountains).map((n) => Math.atan2(Z[n] - Z[h], X[n] - X[h])); for (const a of sides.some((a) => Math.sin(a) > .5) ? sides : [...sides, Math.PI / 2]) put('portal', X[h] + Math.cos(a) * .85, Z[h] + Math.sin(a) * .85, 1.45, -a + Math.PI / 2) }
if (t.terrain === mountains) { if (roll(0, 46) < .4 && !land.has(h)) put('eagle', X[h], Z[h], 1, 0, { mode: 4, range: .6, y: 1.75 }); return out }
if (t.site) {
put.ground = heightOf
const smoke = (x, z, up, size, white) => { for (let j = 0; j < 5; j++) put('plume', x, z, size - j * size * .09, 0, { y: heightOf(x, z) + up + j * size * .035, phase: j / 5, range: white }) }
if (t.site === 1) village([X[h], Z[h]], put, smoke, roam, spot)
else raiders([X[h], Z[h]], put, smoke)
}
const stands = (kinds, count) => {
const open = [0, 1, 2, 3, 4, 5].filter((d) => !wooded(tiles[near[h][d]]))
const inside = (x, z, spare) => open.every((d) => (x - X[h]) * Math.cos(d * Math.PI / 3) + (z - Z[h]) * Math.sin(d * Math.PI / 3) < .866 - spare)
const clear = (x, z) => stream(h, x, z) > .13 && heightOf(x, z) > .03 && !(resource === 'Spices' && Math.hypot(x - X[h], z - Z[h]) < .6) && !((resource === 'Furs' || resource === 'Deer') && Math.hypot(x - X[h], z - Z[h]) < .48)
for (let g = 0; g < count; g++) {
const a = g * 2.39996 + roll(0, 40) * 6, d = .86 * Math.sqrt((g + .35) / count), cx = X[h] + Math.cos(a) * d + (roll(g, 41) - .5) * .52, cz = Z[h] + Math.sin(a) * d + (roll(g, 42) - .5) * .52
if (glade(cx, cz) < .38) { if (clear(cx, cz) && inside(cx, cz, .1)) put('bush', cx, cz, .5 + roll(g, 47) * .35, g); continue }
const tall = noise(cx * .8 + 17, cz * .8) + (roll(g, 50) - .5) * .3 > .47, kind = kinds[Math.floor(roll(g, 43) * kinds.length)]
for (let i = 0; i < 5; i++) {
const turn = i * 1.571 + roll(g, 46) * 6, far = i ? (.1 + roll(g * 4 + i, 48) * .13) * (tall ? 1 : .8) : 0, x = cx + Math.cos(turn) * far, z = cz + Math.sin(turn) * far
const edge = !inside(x, z, .26)
if (inside(x, z, .07 + roll(g * 4 + i, 49) * .12) && clear(x, z)) put(edge && i % 2 ? 'bush' : ['oak', 'elm', 'linden', 'birch'].includes(kind) ? `${kind}${['', 'Tall', 'Lean'][Math.floor(roll(g * 4 + i, 52) * 3)]}` : kind, x, z, (tall ? i ? 1 : 1.25 : i ? .8 : 1) * (edge ? .72 : 1) * (.82 + roll(g * 4 + i, 44) * .36), roll(g * 4 + i, 45) * 6)
}
}
}
const cool = t.terrain === tundra || t.terrain === snow || Math.abs(r[h]) > radius * .62
if (t.feature === forest) { const woods = t.terrain === snow ? ['snowFir', 'snowSpruce', 'snowFir'] : t.terrain === tundra ? ['snowSpruce', 'spruce', 'fir', 'scots'] : cool ? ['fir', 'spruce', 'scots', 'birch'] : t.terrain === plains ? ['linden', 'oak', 'birch', 'elm'] : [['oak', 'oak', 'linden', 'elm'], ['oak', 'elm', 'birch', 'linden'], ['elm', 'oak', 'fir', 'linden']][Math.floor(noise(X[h] * .22, Z[h] * .22) * 3)]; stands(woods, work ? 5 : 11) }
if (t.feature === rainforest) { stands(['jungle', 'kapok', 'jungle', 'palm'], work ? 5 : 11); if (roll(0, 48) < .5) for (let i = 0; i < 2; i++) put('bird', X[h], Z[h], .8, 0, { mode: 4, range: .45, y: .85, tint: white, phase: roll(2, 48) + i * .01 }) }
if (t.feature === marsh) { trees(['reeds', 'reeds', 'reeds', 'bush', 'lily'], 34, .95, .85); if (roll(0, 49) < .5) put('bird', X[h], Z[h], .9, 0, { mode: 4, range: .4, y: .5 }) }
if (t.feature === oasis) { trees(['palm'], 9, .55, .75); trees(['bush'], 7, .6, .6) }
if (feature === 'Geothermal Fissure' && !work) { put('fissure', X[h], Z[h], 1.6, heading); steam(-.08, .02, .05, 2.3); steam(.12, -.05, .06, 1.6) }
if (work === 'Geothermal Plant') { steam(.135, -.12, .2, 1.7); steam(.255, -.12, .2, 1.5) }
if (t.feature === 5) { trees(['reeds', 'bush', 'lily', 'bush'], work ? 6 : 16, .55, .8) }
if (work === 'Polder') {
for (const n of near[h]) if (n >= 0 && tiles[n]?.terrain <= lake) { const a = Math.atan2(Z[n] - Z[h], X[n] - X[h]); put('dike', X[h] + Math.cos(a) * .83, Z[h] + Math.sin(a) * .83, 1, Math.atan2(-Math.cos(a), -Math.sin(a))) }
for (const off of [-.3, .12]) for (let k = 0; k < 5; k++) { const [x, z] = along((k - 2) * .25, off); put('ditch', x, z, 1, heading) }
for (const [off, colour] of [[-.52, 'Yellow'], [-.19, 'Red'], [-.08, 'White'], [.03, 'Red'], [.23, 'Yellow'], [.34, 'White']]) { const [x, z] = along(off < -.4 ? 0 : .22 * Math.sign(off), off); put(`bloom${colour}`, x, z, 1, heading) }
const [mx, mz] = along(0, -.76); put('windmill', mx, mz, 1.05, heading, { tint: ink(t.owner) })
const [wx, wz] = along(-.1, .4); roam('worker', wx, wz, .7, .2)
}
if (work === 'Farm' && live.reached[t.owner] >= 5) {
const [bx, bz] = [X[h] + .42, Z[h] - .3]; if (stream(h, bx, bz) > .15) { put('barn', bx, bz, 1.1, 0); put('grainSilo', bx - .22, bz - .04, 1.35, 0) }
for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) { const x = X[h] - .44 + i * .085, z = Z[h] + .1 + row * .11; if (stream(h, x, z) > .14) put('grain', x, z, 1.25, row, { tint: white }) }
for (const [dx, dz, turn] of [[.24, .24, 0], [-.3, -.22, 3.14]]) if (stream(h, X[h] + dx, Z[h] + dz) > .14) put('tractor', X[h] + dx, Z[h] + dz, 1.7, turn)
for (let i = 0; i < 3; i++) { const x = X[h] + .12 + i * .14, z = Z[h] + .46; if (stream(h, x, z) > .14) put('hay', x, z, .5, i) }
}
else if (work === 'Farm' || work === 'Plantation') {
if (live.reached[t.owner] >= 2) { const [mx, mz] = along(-.5, -.42); if (stream(h, mx, mz) > .15) put('windmill', mx, mz, .8, heading, { tint: ink(t.owner) }) }
const lay = Math.floor(roll(1, 50) * 3), [home, stack, idle] = [[[.55, .02], [.05, .05], [-.4, -.3]], [[-.5, .2], [.2, -.25], [.3, .35]], [[.1, -.55], [-.25, .15], [.35, .2]]][lay]
const [bx, bz] = along(...home); if (stream(h, bx, bz) > .15) { put(roll(2, 50) < .25 ? 'windmill' : 'gabled', bx, bz, 1.05, heading, { tint: ink(t.owner) }); const [sx, sz] = along(home[0] - .17, home[1] + .14); put('storehouse', sx, sz, .7, heading) }
for (let i = 0; i < 4; i++) { const [x, z] = along(stack[0] + (i % 2) * .15, stack[1] + Math.floor(i / 2) * .14); if (stream(h, x, z) > .12) put('hay', x, z, .42, i) }
for (let i = 0; i < (work === 'Farm' ? 12 : 26); i++) {
const t = (i % 6 - 2.5) * .085 + (roll(i, 51) - .5) * .03, [ax, az] = along(...idle), [x, z] = work === 'Farm' ? [ax + .93 * t + .37 * (i < 6 ? -.04 : .04), az - .37 * t + .93 * (i < 6 ? -.04 : .04)] : along(idle[0] + (i % 6 - 2.5) * .062, idle[1] + (Math.floor(i / 6) - 2) * .066)
if (stream(h, x, z) > .14 && Math.hypot(x - X[h], z - Z[h]) < .7) put(work === 'Farm' ? 'grain' : 'bush', x, z, work === 'Farm' ? 1.15 + roll(i, 51) * .4 : .8, i, { tint: white })
if (work === 'Plantation' && i % 2) put('flower', x + .02, z, 1.3, i)
}
for (const side of [-1, 1]) {
if (roll(side + 1, 52) > .4) continue
const off = side * (.56 + roll(side + 1, 56) * .12)
for (let k = 0; k < 8; k++) { const t = (k - 3.5) * .11 + (roll(k, 57 + side) - .5) * .05, x = X[h] + .93 * t + .37 * off, z = Z[h] - .37 * t + .93 * off; if (stream(h, x, z) <= .13) continue; if (k === 5 && roll(side + 1, 58) < .5) put('linden', x, z, .55, k); else put('hedge', x, z, .9 + roll(k + 8 * side + 8, 59) * .2, .378) }
}
const [wx, wz] = along(-.05, .1); roam('worker', wx, wz, .7, .26)
}
if (work === 'Pasture') {
for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; if (i !== 3) put('fence', X[h] + Math.cos(a) * .7, Z[h] + Math.sin(a) * .7, .96, -a + Math.PI / 2) }
const [bx, bz] = along(-.05, .48); put('barn', bx, bz, 1.5, heading); const [tx, tz] = along(.34, .3); put('hay', tx, tz, .8); const [ux, uz] = along(-.36, -.16); put('logs', ux, uz, 1.1, heading)
if (live.reached[t.owner] >= 4) { const [sx, sz] = along(.4, -.34); put('grainSilo', sx, sz, 1.3, heading); const [kx, kz] = along(-.2, .38); put('tractor', kx, kz, 1.4, heading + 1) }
if (!animals[resource]) for (let i = 0; i < 7; i++) { const [x, z] = spot(i, 53, .45); roam(roll(0, 54) < .5 ? 'sheep' : i % 2 ? 'cowPied' : 'cow', x, z, 1.15, .12) }
}
if (work === 'Mine') {
const [mx, mz] = along(.1, -.1); const early = !(live.reached[t.owner] >= 3); if (!early) put('headframe', mx, mz, 1.8, heading); const [ex, ez] = along(-.22, .02); put('adit', ex, ez, 1.9, (heading % 2) - 1)
for (const [dx, dz, size] of [[-.4, -.22, 1.5], [-.22, -.46, 1.1], [.42, -.3, 1]]) { const [x, z] = along(dx, dz); put('spoil', x, z, ores[resource] ? size * .55 : size, heading + dx) }
const [rx, rz] = along(.16, .14); if (!early) put('rails', rx, rz, 1.1, heading - .6); const [cx, cz] = along(.24, .2); put('cart', cx, cz, 1.2, heading - .6); const [sx, sz] = along(-.36, .3); put('barn', sx, sz, .8, heading); const [lx, lz] = along(.4, .28); put('logs', lx, lz, 1, heading + 1); roam('worker', X[h] + .1, Z[h] + .32, .72, .2)
}
if (work === 'Quarry') { const [qx, qz] = along(0, -.08); put('quarryFace', qx, qz, 1.45, heading); put('crane', X[h] + .22, Z[h] + .14, 1.5, heading); const [cx, cz] = along(-.3, .36); put('cart', cx, cz, 1.2, heading); roam('worker', X[h] - .15, Z[h] + .2, .72, .2); if (live.reached[t.owner] >= 4) { const [kx, kz] = along(.3, -.34); put('headframe', kx, kz, 1.5, heading); put('tractor', X[h] - .34, Z[h] - .3, 1.3, heading) } }
if (work === 'Oil Well') for (const [dx, dz, size] of [[-.22, -.12, 1.15], [.28, .2, .9]]) { const [x, z] = along(dx, dz); put('derrick', x, z, size, heading + dx) }
if (work === 'Wind Farm') for (const [dx, dz] of [[-.4, .08], [.02, -.34], [.38, .14]]) put('turbine', X[h] + dx, Z[h] + dz, 1, -1.25, { phase: roll(dx > 0 ? 2 : 1, 62) })
if (work === 'Solar Farm') for (let i = 0; i < 6; i++) put('solarPanel', X[h] + (i % 2 ? .24 : -.24), Z[h] + (Math.floor(i / 2) - 1) * .26, 1.2, 0)
if (work === 'Fort') put('fort', X[h], Z[h], 1.2, 0, { tint: ink(t.owner) })
if (work === 'Airstrip') put('airstrip', X[h], Z[h], 1.5, heading)
if (work === 'Missile Silo') put('missileSilo', X[h], Z[h], 1.5, heading, { tint: ink(t.owner) })
if (['Nubian Pyramid', 'Château', 'Hacienda'].includes(work)) { put({ 'Nubian Pyramid': 'nubianPyramid', 'Château': 'chateau', Hacienda: 'hacienda' }[work], X[h], Z[h], 1.5, 0, { tint: ink(t.owner) }) }
if (work === 'Sphinx') { put('sphinx', X[h], Z[h], 1.25, -Math.PI / 2 + .35); for (let i = 0; i < 5; i++) { const [x, z] = spot(i, 51, .65); if (Math.hypot(x - X[h], z - Z[h]) > .42) put('rock', x, z, .5, i) } }
if (work === 'Nubian Pyramid') put('nubianPyramid', X[h], Z[h], 1.45, 0)
if (work === 'Château') put('hall', X[h], Z[h], 1, 0)
if (workModels[work]) put(workModels[work][0], X[h], Z[h], workModels[work][1], 0)
if (work === 'Ziggurat') put('stepTemple', X[h], Z[h], 2.2, 0)
if (work === 'Pairidaeza') put('walledGarden', X[h], Z[h], 1.5, 0)
if (work === 'Hacienda') put('storehouse', X[h], Z[h], 1.1, 0)
if (work === 'Border Wall') { const rim = near[h].map((n, d) => n >= 0 && tiles[n] && tiles[n].owner !== t.owner ? d : -1).filter((d) => d >= 0); for (const d of rim.length ? rim : [1]) { const a = d * Math.PI / 3; put('borderWall', X[h] + Math.cos(a) * .8, Z[h] + Math.sin(a) * .8, 1.05, -a + Math.PI / 2, { tint: ink(t.owner) }) } }
if (work === 'Camp') {
for (let i = 0; i < 4; i++) { const a = heading + i * 1.35, x = X[h] + Math.cos(a) * .4, z = Z[h] + Math.sin(a) * .4; if (stream(h, x, z) > .12) live.reached[t.owner] >= 4 ? put('gabled', x, z, i ? .7 : .85, -a + Math.PI, { tint: ink(t.owner) }) : put('tent', x, z, i ? 1.7 : 2.1, -a + Math.PI) }
if (live.reached[t.owner] >= 2) { const [wx, wz] = along(.45, -.35); put('watch', wx, wz, .9, heading, { tint: ink(t.owner) }) }
put('fire', X[h], Z[h], 2.2); const [kx, kz] = along(.05, .6); put('rack', kx, kz, 1.9, heading); const [lx, lz] = along(-.55, -.15); put('rack', lx, lz, 1.9, heading + 1.4); const [gx, gz] = along(.18, -.12); put('logs', gx, gz, 1.1, heading); roam('walker', X[h] + .16, Z[h] + .1, .65, .14)
}
if (work === 'Lumber Mill') { const [x, z] = along(0, 0); put('sawmill', x, z, 1.55, heading); const [wx, wz] = along(0, .35); roam('worker', wx, wz, .68, .15); if (live.reached[t.owner] >= 4) { put('works', X[h] - .34, Z[h] - .26, .55, heading, { tint: ink(t.owner) }); put('tractor', X[h] + .32, Z[h] + .28, 1.3, heading + 2) } }
if (animals[resource]) for (let i = 0; i < (resource === 'Ivory' ? 3 : 5); i++) { const [x, z] = spot(i, 53, .36); roam(i % 2 && twins[animals[resource]] || animals[resource], x, z, .66 + roll(i, 54) * .18, .14 + roll(i, 55) * .12) }
if (resource === 'Wheat') for (let i = 0; i < 9; i++) { const [x, z] = spot(i, 55, .6); if (stream(h, x, z) > .14) put('sheaf', x, z, 1.5, roll(i, 57) * 6) }
if (resource === 'Wheat' && !work) trees(['grain'], 11, .7, 1)
if (fruit[resource]) for (let i = 0; i < 7; i++) { const a = i * 2.39996, d = .62 * Math.sqrt((i + .4) / 7), x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d; if (stream(h, x, z) > .14) put(fruit[resource], x, z, resource === 'Spices' ? (i % 2 ? .6 : .85) : 1.35, resource === 'Grapes' ? heading : roll(i, 57) * 6) }
if (resource === 'Dyes' || resource === 'Honey' || resource === 'Truffles') put({ Dyes: 'dyeVats', Honey: 'beeSkeps', Truffles: 'truffles' }[resource], X[h] + .22, Z[h] + .2, 1.5, roll(0, 58) * 6)
if (resource === 'Stone') for (let i = 0; i < 3; i++) { const a = i * 2.1 + heading, x = X[h] + Math.cos(a) * .36, z = Z[h] + Math.sin(a) * .36; if (stream(h, x, z) > .14) put('ashlar', x, z, 1.05, roll(i, 59) * 6) }
if (ores[resource]) for (let i = 0; i < 5; i++) { const [x, z] = spot(i, 60, .65); if (stream(h, x, z) > .14) put(ores[resource], x, z, 1.35, roll(i, 61) * 6) }
if (resource === 'Furs') for (let i = 0; i < 2; i++) { const a = heading + 1 + i * 2.6, x = X[h] + Math.cos(a) * .42, z = Z[h] + Math.sin(a) * .42; if (stream(h, x, z) > .14) put('pelts', x, z, 1.4, -a) }
if (work || t.site || (t.feature && t.feature !== 5)) return out
if (t.terrain === desert) { for (let i = 0; i < 8; i++) { const [x, z] = spot(i, 62); if (stream(h, x, z) > .15) put(i < 2 ? (roll(i, 63) < .55 ? 'cactus' : 'rock') : i < 5 ? 'stones' : 'tuft', x, z, .9 + roll(i, 64) * .4, roll(i, 65) * 6) } if (roll(0, 66) < .13) for (let i = 0; i < 2; i++) roam('camel', X[h] + i * .2, Z[h], .82, .3) }
else if (t.terrain === snow) trees(['rock', 'snowFir', 'drift', 'stones', 'drift', 'snowSpruce'], 9, .85, .7)
else {
const drift = (kinds, count, salt, reach, scale) => { const [cx, cz] = spot(salt, 71, .68); for (let i = 0; i < count; i++) { const a = i * 2.39996 + salt, d = reach * Math.sqrt((i + .5) / count), x = cx + Math.cos(a) * d * 1.5, z = cz + Math.sin(a) * d * .8; if (stream(h, x, z) > .13 && heightOf(x, z) > .03) put(kinds[i % kinds.length], x, z, scale * (.8 + roll(i + salt * 40, 72) * .5), roll(i, 73 + salt) * 6) } }
drift(t.terrain === tundra ? ['tuft', 'tuft', 'meadow'] : ['meadow', 'tuft', 'meadow'], 10, 1, .24, 1.05)
drift(t.terrain === tundra ? ['stones', 'tuft'] : t.terrain === plains ? ['tuft', 'meadow', 'tuft'] : ['flower', 'meadow', 'flower'], 8, 2, .2, 1.1)
drift(roll(0, 74) < .5 ? ['stones', 'tuft', 'stones'] : ['bush', 'tuft', 'bush'], 5, 3, .14, t.terrain === plains ? 1 : .9)
if (roll(0, 67) < .3) trees(cool ? ['fir', 'spruce'] : t.terrain === plains ? ['birch', 'linden'] : ['oak', 'birch', 'elm'], 4, .75, .68)
if (!resource && roll(0, 68) < .17) { const kind = t.terrain === tundra ? 'deer' : t.terrain === plains ? 'horse' : roll(1, 68) < .5 ? 'deer' : 'sheep'; for (let i = 0; i < 3; i++) { const [x, z] = spot(i, 69, .35); roam(i % 2 && twins[kind] || kind, x, z, .62, .22) } }
if (roll(0, 70) < .08) for (let i = 0; i < 4; i++) put('bird', X[h] + i * .07, Z[h] - i * .06, .75, 0, { mode: 4, range: .7 + i * .05, y: .75, phase: roll(1, 70) + i * .003 })
}
return out
}

// One bit per hex for each scenery kind. Visit in hex order regardless of
// refit order so unchanged instance buffers still compare byte for byte.
const locations = new Map()
const gather = (spend = 10) => {
const begun = performance.now()
for (const kind of [...dirty].sort((a, b) => urgent.has(b) - urgent.has(a))) {
if (!urgent.has(kind) && performance.now() - begun > spend) return
dirty.delete(kind)
const still = [], moving = []
const sort = (list) => { for (const i of list) (i[6] ? moving : still).push(i) }
const words = locations.get(kind)
if (words) for (let w = 0; w < words.length; w++) {
for (let bits = words[w]; bits; bits &= bits - 1) {
const h = w * 32 + 31 - Math.clz32(bits & -bits)
if (kind === 'banner' && flying.has(h)) continue
const list = scenery[h].get(kind), spots = clutter.has(kind) && live.crowd.get(h)
sort(spots ? list.filter((i) => spots.every(([x, z]) => Math.hypot(i[0] - x, (i[2] - z) * (i[2] > z ? .6 : 1)) > .4)) : list)
}
}
sort(live.troops.get(kind) ?? [])
const k = live.kinds[kind], data = new Float32Array((still.length + moving.length) * slotFloats), raw = new Uint32Array(data.buffer)
let n = 0
for (const [group, list] of [still, moving].entries()) {
const home = list.map((i) => blockOf(i[0], i[2])), starts = k.starts[group], next = new Uint32Array(blocks * blocks)
starts.fill(0)
for (const b of home) starts[b + 1]++
starts[0] = n
for (let b = 0; b < blocks * blocks; b++) { next[b] = starts[b]; starts[b + 1] += starts[b] }
list.forEach((i, at) => { const slot = next[home[at]]++; data.set(i, slot * slotFloats); raw[slot * slotFloats + 8] = i[8] })
n += list.length
}
const before = k.raw, same = (start, end) => { for (let i = start; i < end; i++) if (before[i] !== raw[i]) return false; return true }
const split = still.length * slotFloats
const kept = k.still === still.length && same(0, split)
if (kept && k.moving === moving.length && same(split, raw.length)) continue
if (!kept && kind !== 'shade' && kind !== 'plume') live.reshadow = true
k.still = still.length; k.moving = moving.length; k.raw = raw
gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
}
urgent.clear()
}
const loose = new Set(['shade', 'plume', 'bird', 'walker', 'trader', 'worker', 'banner'])
const spotsOf = (list) => list && new Set([...list].flatMap(([kind, items]) => loose.has(kind) ? [] : items.map((i) => `${i[0].toFixed(2)} ${i[2].toFixed(2)}`)))
const raise = (h, { start, old }) => {
if (!old) return
const frames = []
for (const [kind, items] of scenery[h]) if (!loose.has(kind)) for (const item of items) {
if (item[6] || old.has(`${item[0].toFixed(2)} ${item[2].toFixed(2)}`) || Math.hypot(item[0] - X[h], item[2] - Z[h]) > 1) continue
if (frames.length < 3 && item[4] > .3) frames.push([item[0], item[1], item[2], item[3], Math.min(1.3, Math.max(.75, item[4])), 0, 18.15, 0, white, 0, 0, 0, start + 1.5])
item[6] = 18.3; item[7] = 1; item[12] = start + .2
}
if (frames.length) scenery[h].set('scaffold', frames)
}
const refit = (h) => {
const word = h >>> 5, bit = 1 << (h & 31)
for (const kind of scenery[h]?.keys() ?? []) {
dirty.add(kind)
locations.get(kind)[word] &= ~bit
}
const rising = live.raising.get(h)
if (rising && live.clock > rising.start + 2.4) live.raising.delete(h)
else if (rising) rising.old ??= spotsOf(scenery[h])
if (live.cityAt.has(h) && scenery[h]) live.was.set(h, [live.clock, spotsOf(scenery[h])])
scenery[h] = furnish(h)
if (live.raising.has(h)) raise(h, rising)
for (const kind of scenery[h].keys()) {
dirty.add(kind)
if (!locations.has(kind)) locations.set(kind, new Uint32Array(Math.ceil(hexes / 32)))
locations.get(kind)[word] |= bit
}
}
let order = [], reached = 0; live.seenFrom = null; let gathered = 0
const settle = (spend) => {
const begun = performance.now()
if (unlaid.size || bare.size) {
if (!live.seenFrom || Math.hypot(live.camera.x - live.seenFrom[0], live.camera.z - live.seenFrom[1]) > 3) {
live.seenFrom = [live.camera.x, live.camera.z]; reached = 0
order = [...new Set([...unlaid, ...bare])].sort((a, b) => (X[a] - live.camera.x) ** 2 + (Z[a] - live.camera.z) ** 2 - (X[b] - live.camera.x) ** 2 - (Z[b] - live.camera.z) ** 2)
}
while (reached < order.length && performance.now() - begun < spend) {
const h = order[reached++]
if (unlaid.delete(h)) layGround(h)
if (bare.delete(h)) refit(h)
}
live.reshadow = true
}
const left = unlaid.size || bare.size
if (dirty.size && (!left || performance.now() - gathered > 250)) { gather(); gathered = performance.now() }
if (live.reshadow && !left && !dirty.size) { live.reshadow = false; live.sceneChanged = true }
}

const unlaid = new Set(), bare = new Set(), urgent = new Set(), tops = new Float32Array(hexes).fill(NaN), rims = []
live.reshadow = false, live.clock = 0, live.stirred = 0, live.sceneChanged = true, live.last = 0, live.awake = true, live.spots = new Map(), live.stopped = false
Object.assign(live, { sacked, period, age, grade, tops, rims, unlaid, bare, refit, scenery, clutter, dirty, mounts, busy, urgent, gather, flying, settle, raising: new Map(), was: new Map() })
}
