import { figure, sculpted } from './models-shapes.js'
import { modelsBoats } from './models-boats.js'
import { modelsWild } from './models-wild.js'
import { modelsFaith } from './models-faith.js'
import { modelsWorks } from './models-works.js'
import { modelsDistricts, modelsDistrictsMore } from './models-districts.js'
import { modelsDistrictsOwn } from './models-districts-own.js'
import { modelsDistrictEdges } from './models-district-edges.js'
import { modelsTown } from './models-town.js'
import { modelsSites } from './models-sites.js'
import { modelsWondersAncient } from './models-wonders-ancient.js'
import { modelsWondersSacred } from './models-wonders-sacred.js'
import { modelsWondersCivic } from './models-wonders-civic.js'
import { modelsWondersSpace } from './models-wonders-space.js'
import { modelsCityPort } from './models-city-port.js'
import { modelsStyles } from './models-styles.js'
import { modelsLate } from './models-late.js'
import { planned, modelsStreets } from './models-plans.js'
import { dresses } from './figures-dress.js'
import { modelsWalls } from './models-walls.js'
import { modelsCity } from './models-city.js'
import { modelsCityMid } from './models-city-mid.js'
import { modelsCityYard } from './models-city-yard.js'
import { modelsCityLate } from './models-city-late.js'
import { modelsCityFun } from './models-city-fun.js'
import { modelsCityTech } from './models-city-tech.js'
import { modelsCityWorship } from './models-city-worship.js'

export const models = { ...modelsBoats, ...modelsWild, ...modelsTown, leafShade: modelsTown.shade, ...modelsWondersAncient, ...modelsWondersSacred, ...modelsWondersCivic, ...modelsWondersSpace, ...modelsSites, ...modelsWorks, ...modelsFaith, ...modelsDistricts, ...modelsDistrictsMore, ...modelsDistrictsOwn, ...modelsDistrictEdges, ...modelsStyles, ...planned, ...modelsStreets, ...modelsLate, ...modelsWalls, ...modelsCity, ...modelsCityMid, ...modelsCityYard, ...modelsCityLate, ...modelsCityFun, ...modelsCityTech, ...modelsCityWorship, ...modelsCityPort }

export const squads = {
Slinger: [['slinger', .085, .11, 1.65], ['slinger', .085, -.11, 1.65], ['slinger', -.17, 0, 1.65]], 'Heavy Chariot': [['chariot', .06, -.06, 1.15], ['spearman', -.2, .2, 1.45]], 'Military Engineer': [['mason', .12, .14, 1.6], ['timberCart', -.08, -.08, 1.15]],
Medic: [['ambulance', .12, -.14, 1.15], ['stretcher', -.12, .12, 1.6]], 'Supply Convoy': [['supplyTruck', .08, .13, 1.15], ['supplyTruck', -.12, -.15, 1.15]], 'Anti-Air Gun': [['aaGun', .04, .08, 1.45], ['infantry', -.16, -.12, 1.5]], 'Mobile SAM': [['samTruck', 0, 0, 1.4]],
'Observation Balloon': [['balloon', 0, 0, 1.75], ['crew', -.2, .18, 1.45]], Drone: [['drone', .04, 0, 1.55], ['pilot', -.18, .14, 1.9]],
'Great General': [['general', .02, 0, 1.6]], 'Great Engineer': [['engineer', .02, 0, 2.15]], 'Great Merchant': [['camel', .17, -.17, 1.25], ['merchant', -.04, .08, 2.05]], 'Great Scientist': [['scientist', 0, 0, 2.05]], 'Great Writer': [['writer', 0, 0, 2.05]], 'Great Artist': [['artist', 0, 0, 2.05]], 'Great Musician': [['musician', 0, 0, 2.05]],
Apostle: [['prophet', .05, -.02, 2.0], ['preacher', -.12, .1, 1.85]], Inquisitor: [['inquisitor', 0, 0, 2.05]], Guru: [['guru', -.03, -.04, 2.0], ['listener', .17, .2, 1.6]],
Missionary: [['preacherReady', .07, .12, 1.95], ['bannerman', -.11, -.13, 1.85]], 'Great Prophet': [['prophet', .05, -.02, 2.05], ['listener', .15, .22, 1.6], ['listener', -.14, .17, 1.6]],
Settler: [['wagon', -.06, 0, 1.2], ['pilgrim', .18, .24, 1.85], ['pilgrim', -.16, -.24, 1.85]],
Builder: [['barrow', .16, -.1, 1.7], ['mason', .08, .12, 1.9], ['mason', -.08, -.13, 1.9]],
Scout: [['ranger', -.02, .04, 1.95], ['hound', .18, -.11, 1.6]],
Warrior: ['clubman', 3], Archer: ['archer', 3], Spearman: ['spearman', 3], Hoplite: ['hoplite', 3], Swordsman: ['swordsman', 3], Legionary: ['legionary', 3], Berserker: ['axeman', 3],
'Garde Impériale': ['gardeImperiale', 3], Janissary: ['janissary', 3], 'Pítati Archer': ['pitati', 3], Llanero: ['llanero', 2],
'Battering Ram': [['batteringRam', .02, 0, 1.3], ['crew', -.17, .15, 1.45], ['crew', -.17, -.15, 1.45]], 'Siege Tower': [['siegeTower', .02, 0, 1.3], ['crew', -.17, .15, 1.45], ['crew', -.17, -.15, 1.45]],
'War-Cart': [['warCart', .02, .18, 1.3], ['warCart', -.1, -.2, 1.3]], 'Eagle Warrior': ['eagleWarrior', 3], Immortal: ['immortal', 3], Samurai: ['samurai', 3], Cossack: ['cossack', 2], Impi: ['impi', 3], Redcoat: ['redcoat', 3], Hwacha: [['hwacha', .06, .1, 1.3], ['hwacha', -.14, -.16, 1.3]],
Pikeman: ['pikeman', 3], Crossbowman: ['crossbowman', 3], 'Repeating Crossbow': ['crossbowman', 3], Musketman: ['musketman', 3], Rifleman: ['rifleman', 3],
Fighter: [['fighter', 0, 0, 1.2]], Bomber: [['propBomber', 0, 0, 1.2]], Biplane: [['biplane', 0, 0, 1.2]], 'Jet Fighter': [['jetFighter', 0, 0, 1.15]], 'Jet Bomber': [['jetBomber', 0, 0, 1.1]],
'Saka Horse Archer': ['sakaArcher', 2], Hypaspist: ['hypaspist', 3], 'Ngao Mbeba': ['ngao', 3], Mandekalu: ['mandekalu', 2], Okihtcitaw: ['okihtcitaw', 2], 'Rough Rider': ['roughRider', 2], Mountie: ['mountie', 2], Highlander: ['highlander', 3], Conquistador: ['conquistador', 3], 'Winged Hussar': ['wingedHussar', 2], Huszar: ['huszar', 2], 'Malon Raider': ['malonRaider', 2], Carolean: ['carolean', 3], Digger: ['digger', 3], Khevsureti: ['khevsureti', 3], Toa: ['toa', 3], Domrey: [['domrey', 0, 0, 1.1]], 'Warak\'aq': ['warakaq', 3], Mamluk: ['mamluk', 2], Varu: [['warElephant', 0, 0, 1.1]],
Horseman: ['horseman', 2], Knight: ['knight', 2], 'Horse Archer': ['horseArcher', 2], Cavalry: ['cavalry', 2],
'War Chariot': [['chariot', .02, .18, 1.05], ['chariot', -.1, -.2, 1.05]],
Catapult: [['catapult', .02, 0, 1.35], ['crew', -.17, .14, 1.45], ['crew', -.17, -.14, 1.45]],
Cannon: [['cannon', .05, .1, 1.1], ['cannon', .05, -.11, 1.1], ['musketman', -.17, 0, 1.5]],
Bombard: [['bombard', .05, .1, 1.15], ['bombard', .05, -.11, 1.15], ['musketman', -.17, 0, 1.5]],
Trebuchet: [['trebuchet', .02, 0, 1.25], ['crew', -.19, .14, 1.45], ['crewReady', -.19, -.14, 1.45]],
'Man-at-Arms': ['manAtArms', 3], Skirmisher: ['skirmisher', 3], Courser: ['courser', 2], Cuirassier: ['cuirassier', 2], 'Pike and Shot': [['pikeman', .09, .12, 1.65], ['musketman', .09, -.12, 1.65], ['pikemanReady', -.14, 0, 1.65]],
'Machine Gun': [['machineGun', .08, 0, 1.75], ['infantry', -.1, .14, 1.55], ['infantryReady', -.1, -.14, 1.55]], 'Special Forces': ['commando', 3], 'Modern Anti-Tank': [['launcher', .09, .11, 1.65], ['launcher', -.09, -.11, 1.65]],
Helicopter: [['helicopter', 0, 0, 1.65]], 'Mechanized Infantry': [['carrier', .06, .1, 1.3], ['infantry', -.14, -.12, 1.5]], 'Rocket Artillery': [['rocketTruck', .04, .14, 1.25], ['rocketTruck', -.1, -.16, 1.25]], 'Modern Armour': [['mainTank', 0, .17, 1.25], ['mainTank', -.12, -.18, 1.25]], 'Stealth Bomber': [['bomber', 0, 0, 1.25]], 'Giant Death Robot': [['robot', 0, 0, 1.05]],
'Field Cannon': [['cannon', .05, .1, 1.1], ['cannon', .05, -.11, 1.1], ['musketman', -.17, 0, 1.5]], 'Line Infantry': ['rifleman', 3], Ranger: ['marksman', 3], Infantry: ['infantry', 3], Artillery: [['howitzer', .05, .13, 1.2], ['howitzer', .05, -.14, 1.2], ['infantry', -.18, 0, 1.5]], 'Anti-Tank Crew': [['atGun', .08, 0, 1.25], ['infantry', -.08, .15, 1.6], ['infantryReady', -.08, -.15, 1.6]],
Tank: [['tank', 0, .17, 1.15], ['tank', -.12, -.18, 1.15]],
Hetairoi: ['hetairoi', 2], 'Black Army': ['blackArmy', 2], 'P-51 Mustang': [['mustang', 0, 0, 1.2]],
}
for (const figure of ['mason', 'pilgrim', 'crew', 'preacher']) { const draw = models[figure].draw; models[`${figure}Ready`] = sculpted((m) => { m.stance = 1; draw(m) }) }
for (const name of ['Settler', 'Builder', 'Catapult']) squads[name][squads[name].length - 1][0] += 'Ready'
for (const [name, plan] of Object.entries(squads)) {
if (typeof plan[0] !== 'string') continue
const [figure, count] = plan, mounted = ['horseman', 'knight', 'horseArcher', 'cavalry', 'courser', 'cuirassier', 'llanero', 'cossack', 'sakaArcher', 'mamluk', 'mandekalu', 'roughRider', 'mountie', 'wingedHussar', 'huszar', 'malonRaider', 'hetairoi', 'blackArmy'].includes(figure)
const [gap, deep] = mounted ? [.3, .2] : { spearman: [.19, .14], pikeman: [.19, .14] }[figure] ?? [.22, .17]
const other = (count === 3 || mounted) && `${figure}Ready`, draw = models[figure].draw
const odd = count === 3 && `${figure}Odd`
if (other) models[other] ??= sculpted((m) => { m.stance = 1; draw(m) })
if (odd) models[odd] ??= sculpted((m) => { m.stance = 2; draw(m) })
squads[name] = Array.from({ length: count }, (_, i) => [other && i === 1 ? other : odd && i === 2 ? odd : figure, count === 2 ? (i ? -.07 : .07) : i < 2 ? deep / 2 : -deep, count === 2 ? (i ? gap : -gap) * .6 : i < 2 ? (i ? gap : -gap) / 2 : 0, mounted ? 1.25 : 1.85])
}
for (const plan of Object.values(squads)) for (const [figure] of plan) if (!models[figure].sculpted) models[figure].whole = true
for (const figure of ['clubman', 'slinger', 'archer', 'spearman', 'swordsman', 'mason', 'pilgrim', 'crew'].flatMap((name) => [name, `${name}Ready`, `${name}Odd`]).filter((name) => models[name])) {
const { draw } = models[figure], civil = /^(mason|pilgrim)/.test(figure)
for (const [look, { tunic, ...gear }] of Object.entries(dresses)) models[`${figure}~${look}`] = sculpted((m) => { m.dress = civil ? { ...gear, tunic } : gear; draw(m) })
}
for (const figure of ['horseman', 'horseArcher', 'courser', 'pikeman', 'crossbowman', 'skirmisher', 'knight', 'manAtArms', 'musketman', 'rifleman', 'infantry', 'launcher', 'cavalry', 'cuirassier', 'hetairoi', 'blackArmy'].flatMap((name) => [name, `${name}Ready`, `${name}Odd`]).filter((name) => models[name])) {
const { draw } = models[figure], light = /^(horse|courser|pikeman|crossbowman|skirmisher)/.test(figure)
for (const [look, { tunic, ...gear }] of Object.entries(dresses)) models[`${figure}~${look}`] = sculpted((m) => { m.dress = light ? gear : { skin: gear.skin, hair: gear.hair }; draw(m) })
}
for (const effect of ['arrow', 'shot', 'clash', 'blast', 'muzzle', 'shine', 'dust', 'billow', 'soot', 'fireball', 'splash', 'vine', 'whale', 'elephant', 'grain', 'barrels', 'spice', 'cotton', 'sheaf', 'ashlar', 'spiceBush', 'outcrop', 'stoneBlock']) models[effect].whole = true
