import { shape } from './models-base.js'
import { plaster, stone, dark, timber, wood, steel } from './models-shapes.js'
import { chimney, door, opening, roof, walls } from './models-parts-house.js'

const marble = 0xe9e2d0, cream = 0xdccdab, white = 0xe2e5e6, glass = 0x5d7f99, gold = 0xd8b04a, holyGold = 0xd9a93c, brick = 0x9a5a48, own = 0xbcb6b0, slate = 0x7d7a78, tile = 0xa9745a, straw = 0x9a8250

export const gable = (p, x, z, w, d, h, wall) => {
p.paint(wall, 'stone'); p.box(x, -.02, z, w, h + .02, d)
p.paint(0xbcb6b0, 'ownerRoof'); p.box(x, h, z, w * 1.14, h * .24, d * 1.14, .62); p.box(x, h * 1.23, z, w * .72, h * .24, d * .64, .06)
}
export const windows = (p, x, z, w, h, count, colour = dark) => {
p.paint(colour)
for (let i = 0; i < count; i++) p.box(x - w / 2 + (i + .5) * w / count, h * .28, z, w / count * .42, h * .46, .006)
}
export const arch = (p, x, y, z, w, h, colour = dark) => {
p.paint(colour); p.pane(x, y, z + .001, w, h - w * .4, 0, 1)
if (p.step) p.face3([x - w / 2, y + h - w * .4, z + .001], [x + w / 2, y + h - w * .4, z + .001], [x, y + h, z + .001], [0, 0, 1])
}
export const portico = (p, z, w, y, h, count, deep = .065, rise = .045, roofing = slate) => {
p.paint(marble, 'stone'); for (let i = 0; i < count; i++) p.cone(-w / 2 + .015 + i * (w - .03) / (count - 1), y, z + deep * .35, .0105, .0085, h, 8)
p.box(0, y + h, z, w, .02, deep)
p.at(0, 0, z, Math.PI / 2, 1, () => roof(p, y + h + .02, deep, w, { rise, colour: roofing, tone: roofing === own ? 'ownerRoof' : 'roof', wall: marble, courses: false }))
}
export const folk = (p, spots) => {
if (p.step) for (const [x, z, cloth] of spots) { p.paint(0x4a3b2c); p.box(x, .006, z, .012, .022, .01); p.paint(cloth); p.cone(x, .026, z, .013, .007, .03, 6); p.paint(0xd6a67f); p.ball(x, .064, z, .0095, .0105, .0095, 6, 4) }
}
export const cart = (p, x, z, turn, load) => {
if (p.step) p.at(x, 0, z, turn, 1, () => { p.paint(0x8a6238); p.box(0, .022, 0, .075, .022, .045); p.box(.058, .026, 0, .045, .006, .006); p.paint(load); p.ball(-.01, .048, 0, .028, .018, .019, 7, 4); p.paint(0x4a3424); for (const k of [-.027, .027]) p.cone(-.012, .004, k, .02, .02, .036, 8) })
}
export const banner = (p, x, z, high) => {
p.paint(timber); p.box(x, 0, z, .008, high, .008)
p.paint(0xffffff, 'owner'); p.box(x + .026, high * .6, z, .044, high * .38, .004)
}

const compact = (draw) => shape((p) => (p.lean(), p.at(0, 0, 0, 0, .84, () => draw(p))))

export const modelsDistricts = {
campusCourt: shape((p) => court(p, 0xb6a98e, 0xd8ccb0, () => {
folk(p, [[-.06, .2, 0x4a5f8a], [-.02, .24, 0xe6dcc4], [.1, -.04, 0x8a4f3c], [.36, .05, 0x4a5f8a], [-.4, -.03, 0xe6dcc4], [.04, .42, 0x6f7a4a]]); cart(p, .4, .08, 2.6, 0x8a5a3c); if (p.step) for (const [x, z] of [[-.12, .08], [.14, .12]]) { p.paint(timber); p.box(x, .014, z, .065, .008, .022); for (const dx of [-.026, .026]) p.box(x + dx, .004, z, .006, .012, .018); p.paint(0xb5483a); p.box(x - .012, .022, z, .016, .01, .014); p.paint(0x3f7fb0); p.box(x + .012, .022, z, .012, .014, .014) }
p.paint(0xc3b496, 'stone'); p.box(0, .008, 0, 1.04, .004, .09); p.box(0, .008, 0, .09, .004, .96)
for (const [x, z] of [[-.27, -.2], [.27, -.2], [-.27, .2], [.27, .2]]) {
p.paint(0xc9bda2, 'stone'); p.box(x, .006, z, .25, .012, .19); p.paint(0x6f9a46, 'leaf'); p.box(x, .008, z, .22, .013, .16)
for (const dx of [-.075, .075]) { p.paint(0x4f7a34, 'leaf'); p.cone(x + dx, .018, z + .03, .026, 0, .085, 7) }
}
p.paint(stone, 'stone'); p.cone(0, .008, 0, .1, .09, .022, 12); p.cone(0, .03, 0, .022, .014, .05, 8)
p.paint(gold)
for (const [tilt, turn] of [[0, 0], [Math.PI / 2, 0], [Math.PI / 2, Math.PI / 2], [.5, .8]]) p.tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 2, x = Math.cos(a) * .058, up = Math.sin(a) * .058; return [x * Math.cos(turn) + up * Math.cos(tilt) * Math.sin(turn), .132 + up * Math.sin(tilt), up * Math.cos(tilt) * Math.cos(turn) - x * Math.sin(turn), .0045] }), 3)
p.paint(0xf0c34a, 'glow'); p.ball(0, .132, 0, .018, .018, .018, 8, 5)
})),
campusLibrary: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .4, .04, .27); p.box(0, -.02, .15, .2, .03, .04); p.box(0, -.02, .175, .22, .022, .03)
p.at(0, 0, -.035, 0, 1, () => { walls(p, .2, .165, .16, { wall: marble }); roof(p, .165, .21, .165, { rise: .062, colour: own, tone: 'ownerRoof', wall: marble }) })
for (const x of [-.147, .147]) {
p.at(x, 0, -.02, 0, 1, () => { walls(p, .095, .105, .17, { wall: cream }); p.at(0, 0, 0, Math.PI / 2, 1, () => roof(p, .105, .175, .1, { rise: .038, colour: tile, wall: cream })) })
for (const dx of [-.022, .022]) arch(p, x + dx, .038, .066, .019, .044)
}
portico(p, .062, .2, .02, .115, 5, .065, .045, own)
p.paint(dark); p.box(0, .02, .047, .045, .08, .006)
p.paint(gold, 'glow'); p.ball(0, .216, .097, .01, .012, .01, 6, 4)
}),
campusUniversity: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .42, .04, .2)
for (const x of [-.125, .125]) {
p.at(x, 0, -.01, 0, 1, () => { walls(p, .15, .145, .135, { wall: cream }); roof(p, .145, .15, .14, { rise: .06, colour: tile, wall: cream }) })
for (const dx of [-.044, 0, .044]) { opening(p, x + dx, .045, .0575, .021, .03, 0, 1, { sill: null }); arch(p, x + dx, .092, .0575, .021, .032) }
chimney(p, x, .17, -.04, { h: .05 })
}
p.paint(marble, 'stone'); p.box(0, -.02, .015, .1, .34, .12)
p.paint(stone, 'stone'); p.box(0, .2, .015, .115, .012, .135); p.box(0, .318, .015, .118, .014, .138)
arch(p, 0, .02, .076, .045, .07)
p.paint(gold); p.pane(0, .222, .0758, .062, .062, 0, 1); p.paint(0xf6f1e2); p.pane(0, .227, .0766, .052, .052, 0, 1)
p.paint(dark); p.box(0, .252, .078, .006, .024, .003); p.box(.011, .25, .078, .024, .006, .003)
for (const x of [-.022, .022]) arch(p, x, .292 - .02, .076, .018, .034)
p.paint(slate, 'roof'); p.cone(0, .332, .015, .09, .03, .07, 4); p.cone(0, .4, .015, .03, 0, .11, 4)
p.paint(gold, 'glow'); p.ball(0, .515, .015, .014, .014, .014, 6, 4)
}),
campusLab: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .42, .035, .24)
p.paint(white, 'stone'); p.box(-.085, 0, 0, .23, .125, .18)
p.paint(glass); for (const y of [.03, .075]) p.pane(-.085, y, .0915, .21, .028, 0, 1)
p.paint(white, 'stone'); for (let i = 0; i < 6; i++) p.box(-.19 + i * .042, .03, .092, .006, .075, .004)
p.paint(0x8a8f94, 'stone'); p.box(-.085, .112, 0, .236, .012, .186)
p.paint(0x9aa0a4, 'stone'); p.box(-.085, .12, 0, .21, .008, .16)
p.paint(0xc9ced4, 'stone'); p.box(-.13, .128, -.035, .07, .032, .06); p.cone(.115, 0, 0, .1, .1, .135, 16)
p.paint(slate); p.cone(.115, .135, 0, .107, .107, .014, 16)
p.paint(0xf1f3f5); p.ball(.115, .149, 0, .1, .098, .1, 16, 8)
p.paint(dark); p.tube([[.115, .175, .092, .014], [.115, .228, .062, .014], [.115, .248, .012, .012]], 4)
p.paint(white); p.tube([[.115, .19, .05, .024], [.115, .262, .135, .02]], 8, true, true)
p.paint(0x9aa4ad); p.box(-.045, .128, .01, .01, .04, .01); p.paint(white); p.at(-.045, .175, .022, 0, 1, () => p.cone(0, 0, 0, .012, .05, .026, 10))
p.paint(0xffffff, 'owner'); p.box(-.085, 0, .092, .042, .058, .004)
p.paint(0x9aa4ad); p.box(-.175, .128, -.05, .006, .14, .006); p.paint(0xc23a26, 'glow'); p.ball(-.175, .272, -.05, .009, .009, .009, 6, 4)
}),
}

export const court = (p, rim, floor, extra = () => {}) => {
p.lean()
p.paint(rim, 'stone'); p.cone(0, -.06, 0, .72, .72, .064, 6)
p.paint(floor, 'stone'); p.cone(0, .004, 0, .62, .62, .004, 6)
extra()
for (const [x, z] of [[-.56, 0], [.56, 0], [-.28, .48], [.28, .48]]) banner(p, x, z, .17)
}
const stack = (p, x, z, high, r) => { p.paint(0x9a5a48, 'stone'); p.cone(x, -.02, z, r, r * .7, high, 10); p.paint(dark); p.cone(x, high - .02, z, r * .8, r * .8, .016, 10) }
export const dome = (p, x, y, z, r, colour) => { p.paint(colour); p.ball(x, y, z, r, r * .85, r, 14, 8) }
export const columns = (p, z, from, step, count, y, high) => { p.paint(marble, 'stone'); for (let i = 0; i < count; i++) p.cone(from + i * step, y, z, .012, .01, high, 8) }

export const modelsDistrictsMore = {
holyCourt: shape((p) => court(p, 0xbdb49c, 0xd9d4c0, () => {
folk(p, [[-.09, .1, 0xe6dcc4], [-.08, .26, 0xb5783a], [.1, .3, 0x8a4f3c], [.16, .06, 0xe6dcc4], [-.3, .02, 0xb5783a]])
p.paint(0xb5aa90, 'stone'); p.box(0, .008, .2, .17, .012, .36); p.paint(0x5d94ad); p.box(0, .01, .2, .13, .012, .32)
p.paint(marble, 'stone'); p.cone(0, .008, -.02, .06, .05, .03, 10); p.paint(0xffc860, 'glow'); p.cone(0, .038, -.02, .024, 0, .06, 6)
p.paint(stone, 'stone'); p.box(.27, -.02, .24, .13, .06, .13); p.paint(cream, 'stone'); p.box(.27, .04, .24, .088, .34, .088)
p.paint(stone, 'stone'); for (const y of [.16, .27, .38]) p.box(.27, y, .24, .106, .016, .106)
for (let i = 0; i < 4; i++) p.at(.27, 0, .24, i * Math.PI / 2, 1, () => { arch(p, 0, .3, .0445, .032, .062); p.paint(marble, 'stone'); p.cone(.036, .396, .036, .01, .01, .065, 5) })
p.paint(cream, 'stone'); p.cone(.27, .396, .24, .04, .04, .06, 8); dome(p, .27, .462, .24, .06, holyGold); p.paint(holyGold, 'glow'); p.cone(.27, .508, .24, .012, 0, .085, 6)
for (const [x, z] of [[-.34, .2], [-.24, .3], [.44, .08], [-.44, .08], [.44, -.16], [-.44, -.16], [-.12, .42], [.12, .42]]) { p.paint(timber); p.cone(x, 0, z, .012, .01, .05, 5); p.paint(0x3f6b3a, 'leaf'); p.cone(x, .035, z, .036, .022, .09, 8); p.cone(x, .12, z, .024, 0, .085, 8) }
})),
holyShrine: shape((p) => {
p.paint(stone, 'stone'); p.cone(0, -.02, 0, .14, .135, .044, 8); p.cone(0, .024, 0, .112, .108, .018, 8)
p.paint(marble, 'stone'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; p.cone(Math.cos(a) * .084, .042, Math.sin(a) * .084, .0095, .0078, .1, 7) }
p.cone(0, .142, 0, .105, .105, .022, 8); p.paint(own, 'ownerRoof'); p.cone(0, .164, 0, .118, .08, .022, 8); p.ball(0, .186, 0, .078, .066, .078, 12, 6)
p.paint(holyGold, 'glow'); p.ball(0, .262, 0, .014, .018, .014, 6, 4); p.paint(0xffc860, 'glow'); p.cone(0, .06, 0, .02, 0, .055, 6); p.paint(stone, 'stone'); p.cone(0, .042, 0, .026, .02, .022, 6)
}),
holyTemple: shape((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .4, .045, .3); p.box(0, -.02, .165, .15, .032, .04)
p.at(0, 0, -.03, 0, 1, () => { walls(p, .32, .14, .13, { wall: cream }); roof(p, .14, .325, .135, { rise: .05, colour: slate, wall: cream }) })
for (const x of [-.12, -.078, .078, .12]) arch(p, x, .045, .035, .02, .065)
p.paint(cream, 'stone'); p.box(0, .02, -.03, .13, .175, .19)
p.cone(0, .195, -.03, .082, .082, .055, 12); if (p.step) { p.paint(dark); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .26; p.pane(Math.cos(a) * .0828, .207, -.03 + Math.sin(a) * .0828, .016, .03, Math.cos(a), Math.sin(a)) } }
p.paint(marble, 'stone'); p.cone(0, .25, -.03, .092, .092, .012, 12); dome(p, 0, .262, -.03, .084, holyGold); p.paint(holyGold, 'glow'); p.box(0, .325, -.03, .009, .075, .009); p.box(0, .368, -.03, .036, .009, .009)
for (const x of [-.155, .155]) { p.paint(cream, 'stone'); p.cone(x, .02, -.09, .03, .03, .19, 8); p.paint(slate, 'roof'); p.cone(x, .21, -.09, .042, 0, .085, 8) }
portico(p, .07, .15, .025, .095, 4, .06, .04); arch(p, 0, .025, .042, .045, .08)
}),
tradeCourt: shape((p) => court(p, 0xb8a27c, 0xd6c296, () => {
folk(p, [[-.29, .29, 0x8a4f3c], [-.12, .42, 0xe6dcc4], [.12, .43, 0x4a5f8a], [.3, .28, 0x6f7a4a], [-.02, .08, 0xb5783a], [.05, -.02, 0xe6dcc4], [-.38, .03, 0x4a5f8a]]); cart(p, -.22, .06, .3, 0xcbb78a); cart(p, .34, .03, 3.3, 0xb5483a)
p.paint(0xc4ad7e, 'stone'); p.box(0, .008, .05, .9, .004, .11); p.box(0, .008, .05, .11, .004, .86)
for (const [x, z, c] of [[-.34, .2, 0xb5483a], [-.17, .34, 0x3f7fb0], [.17, .34, 0xd9a33a], [.34, .2, 0x5a8a4a]]) {
p.paint(timber); p.box(x, 0, z, .12, .04, .066); for (const dx of [-.054, .054]) p.box(x + dx, 0, z - .03, .007, .11, .007)
for (let i = 0; i < 5; i++) { p.paint(i % 2 ? 0xefe6d2 : c); p.face3([x - .07 + i * .028, .118, z - .04], [x - .042 + i * .028, .118, z - .04], [x - .042 + i * .028, .082, z + .045], [0, 1, .4]); p.face3([x - .07 + i * .028, .118, z - .04], [x - .042 + i * .028, .082, z + .045], [x - .07 + i * .028, .082, z + .045], [0, 1, .4]) }
p.paint(c); for (const dx of [-.032, 0, .032]) p.ball(x + dx, .05, z + .012, .013, .013, .013, 5, 3)
}
p.paint(stone, 'stone'); p.cone(0, .008, .17, .07, .066, .028, 10); p.paint(0x5d94ad); p.cone(0, .036, .17, .054, .054, .004, 10); p.paint(stone, 'stone'); p.cone(0, .036, .17, .014, .01, .05, 6); p.paint(gold, 'glow'); p.ball(0, .096, .17, .012, .012, .012, 6, 4)
p.paint(wood); for (const [x, z] of [[.4, -.06], [.44, .03], [-.42, -.04]]) p.cone(x, .006, z, .028, .028, .055, 8)
p.paint(0xcbb78a); for (const [x, z] of [[-.43, .04], [-.39, .09], [.08, .43]]) p.ball(x, .022, z, .026, .024, .026, 7, 4)
})),
tradeMarket: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .42, .04, .24)
walls(p, .34, .125, .17, { wall: cream }); roof(p, .125, .35, .18, { rise: .075, colour: tile, wall: cream })
for (const x of [-.128, -.064, 0, .064, .128]) arch(p, x, .02, .086, .044, .082, 0x4a3426)
for (let i = 0; i < 9; i++) { p.paint(i % 2 ? 0xefe6d2 : 0xd9a33a); const x = -.17 + i * .0378; p.face3([x, .122, .09], [x + .0378, .122, .09], [x + .0378, .092, .15], [0, 1, .5]); p.face3([x, .122, .09], [x + .0378, .092, .15], [x, .092, .15], [0, 1, .5]) }
p.paint(cream, 'stone'); p.box(0, .18, 0, .06, .07, .06); arch(p, 0, .19, .031, .028, .048); p.paint(tile, 'roof'); p.cone(0, .25, 0, .056, 0, .07, 4)
}),
tradeBank: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .38, .05, .26); p.box(0, -.02, .15, .24, .036, .045)
p.paint(marble, 'stone'); p.box(0, .02, -.04, .32, .16, .14); p.paint(stone, 'stone'); p.box(0, .175, -.04, .34, .022, .16)
for (const x of [-.128, .128]) { arch(p, x, .07, .031, .03, .072); p.paint(gold, 'glow'); p.ball(x, .208, .02, .013, .015, .013, 6, 4) }
portico(p, .05, .22, .03, .122, 6, .06, .05)
p.paint(marble, 'stone'); p.box(0, .19, -.045, .17, .055, .13); p.paint(stone, 'stone'); p.box(0, .24, -.045, .185, .014, .142); p.paint(marble, 'stone'); p.cone(0, .254, -.045, .066, .066, .034, 12); dome(p, 0, .288, -.045, .07, gold); p.paint(gold, 'glow'); p.cone(0, .34, -.045, .012, 0, .045, 6)
arch(p, 0, .03, .031, .046, .085)
}),
tradeExchange: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .34, .045, .22)
p.paint(0xd5d0c2, 'stone'); p.box(0, .02, 0, .3, .16, .17); p.paint(stone, 'stone'); p.box(0, .175, 0, .318, .018, .188); p.paint(marble, 'stone'); p.box(0, .158, 0, .304, .016, .174)
for (let i = 0; i < 6; i++) arch(p, -.12 + i * .048, .04, .086, .027, .09, glass)
p.paint(0xd5d0c2, 'stone'); p.box(0, .19, 0, .13, .14, .12); p.paint(stone, 'stone'); p.box(0, .325, 0, .148, .016, .138)
p.paint(gold); p.pane(0, .225, .0605, .064, .064, 0, 1); p.paint(0xf6f1e2); p.pane(0, .23, .0613, .052, .052, 0, 1); p.paint(dark); p.box(0, .256, .062, .006, .022, .003); p.box(.01, .254, .062, .022, .006, .003)
p.paint(own, 'ownerRoof'); p.cone(0, .34, 0, .105, 0, .12, 4); p.paint(gold, 'glow'); p.ball(0, .465, 0, .013, .013, .013, 6, 4)
}),
campCourt: shape((p) => court(p, 0x8a7458, 0xa89470, () => {
folk(p, [[-.14, .2, 0x8a3f34], [-.07, .2, 0x8a3f34], [0, .2, 0x8a3f34], [.07, .2, 0x8a3f34], [.3, .08, 0x6f6a5c], [-.36, .18, 0x6f6a5c]]); cart(p, .2, .36, .4, 0x9a8a68)
p.paint(wood); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; if (i % 12 !== 6) { p.cone(Math.cos(a) * .6, 0, Math.sin(a) * .6, .019, .017, .1, 5); p.cone(Math.cos(a) * .6, .1, Math.sin(a) * .6, .017, 0, .03, 5) } }
p.paint(0xbfa77f, 'stone'); p.box(0, .007, .14, .4, .004, .3)
for (const [x, z] of [[.34, .2], [.4, -.02], [-.42, .06]]) { p.paint(0xd9cdb0); p.cone(x, 0, z, .072, 0, .11, 6); p.paint(dark); p.pane(x, 0, z + .058, .024, .046, 0, 1); p.paint(0xffffff, 'owner'); p.cone(x, .1, z, .014, 0, .03, 6) }
for (const x of [-.14, 0, .14]) { p.paint(timber); p.box(x, 0, .3, .013, .075, .013); p.box(x, .05, .3, .07, .011, .011); p.paint(0xd9cdb0); p.ball(x, .095, .3, .022, .022, .022, 7, 4); p.paint(0xb5483a); p.pane(x, .02, .309, .03, .04, 0, 1) }
p.paint(timber); p.box(-.3, 0, .28, .1, .012, .012); for (let i = 0; i < 5; i++) { p.box(-.34 + i * .02, 0, .28, .005, .11, .005); p.paint(steel); p.cone(-.34 + i * .02, .11, .28, .006, 0, .022, 4); p.paint(timber) }
})),
campBarracks: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .42, .04, .2)
walls(p, .39, .11, .16, { wall: 0x9a7a55, kind: 'plain' }); roof(p, .11, .4, .165, { rise: .085, colour: own, tone: 'ownerRoof', wall: 0x9a7a55 })
for (const x of [-.15, -.09, .09, .15]) opening(p, x, .045, .081, .026, .034, 0, 1, { sill: null })
door(p, 0, .082, .055, .08); p.paint(timber); if (p.step) for (const x of [-.19, -.12, -.045, .045, .12, .19]) p.box(x, 0, .082, .008, .11, .006)
p.box(.2, 0, .1, .008, .26, .008); p.paint(0xffffff, 'owner'); p.box(.245, .19, .1, .085, .06, .004)
}),
campArmory: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .3, .17, .22); p.paint(0xc4baa4, 'stone'); p.box(0, .145, 0, .316, .014, .236)
for (let i = 0; i < 6; i++) for (const z of [-.103, .103]) p.box(-.135 + i * .054, .159, z, .028, .03, .022)
for (const x of [-.145, .145]) for (const z of [-.1, .1]) { p.paint(stone, 'stone'); p.cone(x, -.02, z, .05, .046, .25, 8); p.paint(slate, 'roof'); p.cone(x, .23, z, .062, 0, .085, 8) }
arch(p, 0, 0, .11, .075, .1); p.paint(timber); for (const x of [-.02, 0, .02]) p.pane(x, 0, .1125, .004, .075, 0, 1)
for (const x of [-.085, .085]) arch(p, x, .06, .11, .016, .055)
}),
campAcademy: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .42, .04, .22)
p.at(-.04, 0, 0, 0, 1, () => { walls(p, .3, .15, .16, { wall: 0xcabfa4 }); roof(p, .15, .31, .165, { rise: .06, colour: tile, wall: 0xcabfa4 }) })
for (let i = 0; i < 5; i++) { arch(p, -.15 + i * .055, .025, .081, .024, .055); opening(p, -.15 + i * .055, .1, .081, .02, .028, 0, 1, { sill: null }) }
p.paint(stone, 'stone'); p.box(.155, -.02, -.005, .095, .3, .095); p.box(.155, .275, -.005, .112, .016, .112)
for (const x of [.11, .2]) for (const z of [-.05, .04]) p.box(x, .29, z, .022, .028, .022)
arch(p, .155, .19, .043, .028, .05); p.paint(timber); p.box(.155, .29, -.005, .007, .15, .007); p.paint(0xffffff, 'owner'); p.box(.195, .38, -.005, .075, .055, .004)
}),
worksCourt: shape((p) => court(p, 0x6e655a, 0x8d8474, () => {
folk(p, [[-.06, .3, 0x6f5c46], [.12, .18, 0x8a4f3c], [-.3, .12, 0x6f5c46], [.3, .3, 0x4a5f6a]]); cart(p, -.02, .22, 1.2, 0x2e2a28)
p.paint(dark); for (const z of [.36, .41]) p.box(0, .008, z, .72, .008, .008); if (p.step) for (let i = 0; i < 14; i++) p.box(-.33 + i * .05, .006, .385, .012, .006, .08)
p.paint(0x5a4a3a); p.box(-.14, .016, .385, .11, .04, .06, 1.15); p.paint(0x2e2a28); p.cone(-.14, .056, .385, .044, 0, .034, 7); for (const x of [-.175, -.105]) { p.paint(dark); p.ball(x, .016, .42, .016, .016, .006, 8, 4) }
p.paint(0x3a3633); for (const [x, z, r] of [[-.34, .22, .085], [-.25, .29, .055], [.38, .12, .065]]) p.cone(x, 0, z, r, 0, r * .8, 8)
p.paint(0x8a6238); for (const [x, y] of [[0, .022], [0, .055], [.036, .022], [-.036, .022], [.018, .055]]) p.tube([[.2, y, .22 + x, .017], [.4, y, .22 + x, .017]], 6, true, true)
p.paint(timber); p.box(.14, 0, .26, .016, .24, .016); p.box(.2, .23, .26, .15, .014, .014); p.paint(dark); p.box(.265, .15, .26, .004, .08, .004); p.box(.265, .12, .26, .034, .03, .034)
})),
worksShop: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .34, .04, .22)
walls(p, .3, .12, .17, { wall: brick }); roof(p, .12, .31, .175, { rise: .085, colour: own, tone: 'ownerRoof', wall: brick })
stack(p, .11, -.05, .29, .028); arch(p, -.06, 0, .086, .085, .085); p.paint(0xff9a3a, 'glow'); p.pane(-.06, .006, .088, .05, .035, 0, 1)
for (const x of [.045, .1]) opening(p, x, .045, .086, .028, .036, 0, 1, { sill: null })
p.paint(dark); p.box(.1, 0, .13, .04, .022, .022); p.box(.1, .022, .13, .06, .012, .024)
}),
worksFactory: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .44, .04, .23)
p.paint(brick, 'stone'); p.box(0, 0, 0, .4, .12, .19)
for (let i = 0; i < 4; i++) { const x = -.15 + i * .1; p.paint(brick, 'stone'); for (const z of [.095, -.095]) p.face3([x - .05, .12, z], [x + .05, .12, z], [x + .05, .19, z], [0, 0, z]); p.paint(slate, 'roof'); p.face3([x - .05, .12, .098], [x + .05, .19, .098], [x + .05, .19, -.098], [-.6, 1, 0]); p.face3([x - .05, .12, .098], [x + .05, .19, -.098], [x - .05, .12, -.098], [-.6, 1, 0]); p.paint(0xbfd4de); p.pane(x + .0505, .128, 0, .17, .05, 1, 0) }
for (let i = 0; i < 7; i++) arch(p, -.165 + i * .055, .025, .096, .026, .07, 0xe8c268)
stack(p, -.17, -.13, .38, .034); stack(p, -.08, -.14, .32, .028)
}),
worksPlant: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .42, .035, .24)
for (const x of [-.1, .08]) { p.paint(0xc6c8c2, 'stone'); p.cone(x, 0, -.02, .092, .06, .12, 16); p.cone(x, .12, -.02, .06, .056, .06, 16); p.cone(x, .18, -.02, .056, .07, .07, 16); p.paint(0xffffff, 'owner'); p.cone(x, .2, -.02, .062, .067, .022, 16); p.paint(dark); p.cone(x, .25, -.02, .062, .062, .004, 16); p.paint(0xeef0f0); p.ball(x + .012, .29, -.02, .045, .03, .04, 7, 4); p.ball(x + .045, .325, -.03, .032, .022, .03, 7, 4) }
p.paint(0xb9bcb8, 'stone'); p.box(.14, 0, .06, .1, .08, .1); p.paint(glass); p.pane(.14, .03, .111, .08, .028, 0, 1); p.paint(dark); p.tube([[.14, .08, .06, .008], [.06, .09, .06, .008], [.06, .05, .0, .008]], 5)
}),
stageCourt: shape((p) => court(p, 0xc4b496, 0xe0d2b4, () => {
folk(p, [[-.05, .2, 0xb5483a], [.02, .28, 0xe6dcc4], [-.18, .22, 0x4a5f8a], [.19, .2, 0x8a55b5], [.16, .36, 0xe6dcc4], [-.14, .4, 0x8a4f3c]])
p.paint(0xb8495f); p.box(0, .006, .26, .09, .012, .44)
for (const x of [-.11, .11]) for (let i = 0; i < 3; i++) { const z = .14 + i * .14; p.paint(0x4f7a34, 'leaf'); p.cone(x, .008, z, .022, 0, .08, 7) }
for (const x of [-.38, .38]) { p.paint(marble, 'stone'); p.box(x, 0, .12, .056, .06, .056); p.paint(0x6f9a8a); p.cone(x, .06, .12, .022, .008, .07, 7); p.ball(x, .145, .12, .014, .017, .014, 7, 4); p.tube([[x, .115, .12, .006], [x + .032, .15, .12, .004]], 4) }
for (const [x, c] of [[-.25, 0xd9a33a], [.25, 0x3f7fb0]]) { p.paint(timber); p.box(x, 0, .36, .008, .12, .008); p.paint(c); p.box(x + .026, .055, .36, .044, .065, .004) }
})),
stageAmphitheater: compact((p) => {
p.paint(0xd6c9ab, 'stone'); p.cone(0, -.02, .05, .11, .11, .026, 16)
for (let row = 0; row < 4; row++) for (let i = 0; i < 12; i++) { const a = Math.PI * (1.02 + .96 * i / 11), far = .11 + row * .037; p.paint(row % 2 ? stone : 0xcbbfa2, 'stone'); p.at(Math.cos(a) * far, -.02, Math.sin(a) * far + .05, -a, 1, () => p.box(0, 0, 0, .038, .04 + row * .032, far * .29)) }
p.paint(marble, 'stone'); p.box(0, -.02, .13, .24, .045, .07); for (let i = 0; i < 4; i++) p.cone(-.1 + i * .066, .025, .15, .009, .008, .085, 7); p.box(0, .11, .15, .23, .018, .028); p.paint(0xffffff, 'owner'); p.box(0, .128, .15, .08, .022, .006)
}),
stageMuseum: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .42, .05, .26); p.box(0, -.02, .15, .24, .036, .04)
for (const x of [-.14, .14]) { walls(p, .1, .14, .17, { wall: cream, x }); p.paint(slate, 'roof'); p.box(x, .14, 0, .114, .034, .184, .65); arch(p, x, .045, .086, .032, .07) }
p.paint(marble, 'stone'); p.box(0, .03, -.03, .18, .15, .14)
portico(p, .06, .19, .03, .12, 5, .07, .055, own); arch(p, 0, .03, .041, .045, .08)
p.paint(marble, 'stone'); p.cone(0, .18, -.05, .06, .06, .03, 12); dome(p, 0, .212, -.05, .062, 0x6f9a8a)
}),
stageBroadcast: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .4, .035, .22)
p.paint(0xd5d8da, 'stone'); p.box(-.06, 0, 0, .24, .13, .17); p.paint(glass); for (const y of [.03, .08]) p.pane(-.06, y, .0865, .22, .03, 0, 1); p.paint(0x8a8f94, 'stone'); p.box(-.06, .125, 0, .25, .016, .18)
p.paint(white); p.at(-.11, .175, 0, 0, 1, () => p.cone(0, 0, 0, .012, .055, .028, 10))
p.paint(0xc23a26); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.tube([[.135 + x * .05, 0, z * .05, .007], [.135 + x * .008, .42, z * .008, .004]], 4)
p.paint(white); for (const [y, w] of [[.12, .037], [.24, .025], [.34, .016]]) { p.box(.135, y, w, w * 2, .007, .006); p.box(.135, y, -w, w * 2, .007, .006); p.box(.135 + w, y, 0, .006, .007, w * 2); p.box(.135 - w, y, 0, .006, .007, w * 2) }
p.box(.135, .42, 0, .006, .07, .006); p.paint(0xc23a26, 'glow'); p.ball(.135, .495, 0, .012, .012, .012, 6, 4)
}),
funCourt: shape((p) => court(p, 0x9a8a62, 0x8fa257, () => {
folk(p, [[-.04, .18, 0xd9a33a], [.04, .24, 0x3f7fb0], [-.02, .4, 0xb5483a], [.12, .02, 0xe6dcc4], [-.3, .26, 0x6f9a46], [.32, .24, 0x8a55b5]])
p.paint(0xd6c296, 'stone'); p.box(0, .007, .24, .1, .004, .5); p.cone(0, .007, .02, .16, .16, .005, 14)
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.cos(a) * .48, z = Math.sin(a) * .48; p.paint(timber); p.cone(x, 0, z, .006, .006, .11, 5); p.paint(i % 2 ? 0xd9a33a : 0xb5483a); p.cone(x, .1, z, .022, 0, .035, 6); if (p.step) p.vane([x, .13, z], [x + .03, .122, z], [x, .114, z]) }
for (const [x, z, c] of [[-.2, .32, 0xb5483a], [.2, .32, 0x3f7fb0]]) { p.paint(0xe8e0cc); p.cone(x, 0, z, .058, .058, .05, 10); p.paint(c); p.cone(x, .05, z, .07, 0, .065, 10); p.paint(0xd8b04a, 'glow'); p.ball(x, .12, z, .008, .008, .008, 5, 3) }
})),
funArena: compact((p) => {
for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; if (i !== 5) p.at(Math.cos(a) * .175, 0, Math.sin(a) * .14, -a, 1, () => { p.paint(i % 2 ? 0xcdb99a : 0xd8c5a6, 'stone'); p.box(0, -.02, 0, .05, .125, .05); p.box(.004, .1, 0, .062, .012, .058); p.paint(dark); p.pane(.0255, .006, 0, .026, .042, 1, 0); p.pane(.0255, .062, 0, .02, .028, 1, 0) }) }
for (const [r, h, c] of [[.135, .06, 0xbfae8a], [.11, .032, 0xaf9d7a]]) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; if (i !== 4) p.at(Math.cos(a) * r, 0, Math.sin(a) * r * .8, -a, 1, () => { p.paint(c, 'stone'); p.box(0, -.02, 0, .026, h, .056) }) }
p.paint(0xd9b878); p.cone(0, 0, 0, .09, .09, .012, 14); p.paint(0xffffff, 'owner'); for (const x of [-.13, .13]) { p.box(x, .11, -.08, .006, .07, .006); p.box(x + .02, .15, -.08, .034, .028, .004) }
}),
funZoo: compact((p) => {
p.paint(0x8fa257, 'leaf'); p.box(0, -.02, 0, .36, .028, .28); p.paint(0x5d94ad); p.cone(.08, .006, .07, .06, .06, .004, 10)
p.paint(wood); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; if (i !== 6) p.box(Math.cos(a) * .18, 0, Math.sin(a) * .14, .009, .055, .009) }
for (const z of [-.14, .14]) p.box(0, .036, z, .24, .006, .006); for (const x of [-.18, .18]) p.box(x, .036, 0, .006, .006, .18)
p.paint(0x9aa0a4); p.ball(-.07, .07, .03, .048, .036, .033, 9, 6); p.ball(-.018, .083, .03, .025, .025, .023, 8, 5); for (const x of [-.1, -.045]) for (const z of [.012, .048]) p.cone(x, 0, z, .011, .01, .055, 6); p.tube([[.0, .08, .03, .009], [.022, .055, .03, .006], [.022, .03, .03, .004]], 5); for (const k of [-1, 1]) p.ball(-.025, .09, .03 + k * .026, .006, .022, .014, 6, 4)
p.paint(0xd9a84a); for (const x of [.04, .085]) for (const z of [-.065, -.04]) p.cone(x, 0, z, .006, .005, .075, 5); p.ball(.062, .09, -.052, .034, .022, .018, 8, 5); p.tube([[.088, .095, -.052, .01], [.11, .17, -.052, .007]], 5); p.ball(.118, .176, -.052, .016, .01, .009, 6, 4)
p.paint(timber); p.box(-.09, 0, -.08, .012, .09, .012); p.paint(0x5a8a3f, 'leaf'); p.ball(-.09, .12, -.08, .045, .038, .045, 9, 6)
p.paint(0xd8ccb0, 'stone'); for (const x of [-.04, .04]) p.box(x, 0, .165, .018, .09, .018); p.paint(0xffffff, 'owner'); p.box(0, .08, .165, .11, .026, .012)
}),
funStadium: compact((p) => {
for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; p.at(Math.cos(a) * .2, 0, Math.sin(a) * .15, -a, 1, () => { p.paint(i % 2 ? 0xdfe1e0 : 0xc9cecd, 'stone'); p.box(.01, -.02, 0, .034, .12, .05); p.box(-.022, -.02, 0, .032, .075, .046); p.box(-.048, -.02, 0, .026, .045, .042); p.paint(i % 3 ? 0x8a8f94 : 0xffffff, i % 3 ? 'stone' : 'owner'); p.box(.008, .1, 0, .05, .014, .052) }) }
p.paint(0x5a9a46); p.box(0, -.02, 0, .23, .034, .15); p.paint(0xf4efe0); p.box(0, .012, 0, .005, .004, .15); p.cone(0, .012, 0, .03, .03, .003, 10); p.paint(0x5a9a46); p.cone(0, .013, 0, .024, .024, .003, 10)
for (const x of [-.19, .19]) for (const z of [-.15, .15]) { p.paint(0x9aa4ad); p.cone(x, 0, z, .007, .004, .26, 5); p.paint(0xfff1c0, 'glow'); p.box(x, .25, z, .036, .022, .012) }
}),
aqueduct: shape((p) => {
p.lean()
for (let i = 0; i < 10; i++) {
const x = -.63 + i * .14
p.paint(0xc4b396, 'stone'); p.box(x, -.06, 0, .05, .2, .11, .9); p.box(x, .13, 0, .066, .014, .11)
if (i < 9) { const c = x + .07; p.paint(0xb9a88a, 'stone'); for (const z of [-.045, .045]) { p.face3([x + .02, .14, z], [x + .02, .1, z], [c - .02, .14, z], [0, 0, z]); p.face3([x + .12, .14, z], [c + .02, .14, z], [x + .12, .1, z], [0, 0, z]) } p.paint(0xc4b396, 'stone'); p.box(c, .138, 0, .1, .03, .09)
for (const dx of [-.035, .035]) { p.box(c + dx, .168, 0, .024, .062, .08) } p.box(c - .07, .168, 0, .024, .062, .08) }
}
p.paint(0xd6c7aa, 'stone'); p.box(0, .228, 0, 1.34, .022, .11); for (const z of [-.043, .043]) p.box(0, .248, z, 1.34, .024, .022); p.paint(0x4f95c0); p.box(0, .25, 0, 1.32, .006, .062)
p.paint(0xc4b396, 'stone'); p.box(-.66, -.06, 0, .09, .36, .14); p.paint(0xffffff, 'ownerRoof'); p.cone(-.66, .3, 0, .09, 0, .08, 4)
}),
homeCourt: shape((p) => court(p, 0x9a9484, 0xb4ae9c, () => {
folk(p, [[-.06, -.16, 0x4a5f8a], [.05, .2, 0xb5483a], [-.24, .04, 0xe6dcc4], [.26, -.04, 0x6f7a4a]]); cart(p, .03, -.02, 1.6, 0x8a9a58)
p.paint(0x6c6e6c); p.box(0, .008, 0, 1.06, .004, .08); p.box(0, .008, 0, .08, .004, .98); p.paint(0xf4efe0); if (p.step) for (let i = 0; i < 6; i++) p.box(-.4 + i * .16, .012, 0, .05, .002, .006)
for (const [x, z, h, wall] of [[-.32, -.22, .095, 0xd9cdb0], [-.15, -.3, .13, 0xb5785a], [.16, -.3, .09, 0xc9d0cc], [.34, -.2, .135, 0xd9cdb0], [-.36, .18, .12, 0xc9d0cc], [-.17, .28, .085, 0xb5785a], [.18, .28, .125, 0xd9cdb0], [.36, .17, .09, 0xb5785a]]) {
walls(p, .12, h, .1, { wall, x, z }); p.at(x, 0, z, 0, 1, () => roof(p, h, .125, .105, { rise: .05, ...(x === -.15 ? { colour: own, tone: 'ownerRoof' } : { colour: h > .12 ? slate : h > .09 ? tile : straw }), wall, courses: false }))
for (const dx of [-.03, .03]) for (let y = .035; y < h - .02; y += .045) opening(p, x + dx, y, z + .051, .022, .024, 0, 1, { sill: null })
chimney(p, x + .03, h + .02, z - .02, { h: .035 })
}
p.paint(0xb5785a, 'stone'); p.box(-.02, -.02, -.26, .11, .26, .1); p.paint(0x7d7a78, 'stone'); p.box(-.02, .24, -.26, .125, .014, .115); p.paint(wood); p.cone(.005, .254, -.28, .024, .024, .04, 8); p.paint(timber); p.cone(.005, .294, -.28, .03, 0, .022, 8); for (let y = .04; y < .22; y += .05) for (const dx of [-.03, .03]) opening(p, -.02 + dx, y, -.209, .022, .026, 0, 1, { sill: null })
p.paint(0xd9cdb0, 'stone'); p.box(.04, -.02, .29, .055, .24, .055); p.paint(0x9a5a48); p.cone(.04, .22, .29, .05, 0, .12, 4)
for (const [x, z, turn, wall, top] of [[-.46, -.1, 1.57, 0xd9cdb0, tile], [-.44, .06, 1.57, 0xc9d0cc, slate], [.46, -.06, 1.57, 0xb5785a, straw], [.44, .08, 1.57, 0xd9cdb0, tile], [0, -.38, 0, 0xc9d0cc, slate], [0, .4, 0, 0xd9cdb0, straw]]) p.at(x, 0, z, turn, 1, () => { walls(p, .095, .065, .075, { wall }); roof(p, .065, .1, .08, { rise: .038, colour: top, wall, courses: false }); door(p, 0, .038, .026, .044) })
for (const [x, z] of [[-.3, -.06], [.28, .06]]) { p.paint(0x6f9a46, 'leaf'); p.box(x, .006, z, .13, .012, .1); p.paint(0x4f7a34, 'leaf'); for (let i = 0; i < 4; i++) p.cone(x - .045 + i * .03, .018, z, .012, 0, .032, 6); p.paint(timber); for (const k of [-.056, .056]) p.box(x, .006, z + k, .14, .028, .006) }
for (const [x, z, c] of [[-.16, .07, 0xb5483a], [.14, -.08, 0x3f7fb0]]) { p.paint(timber); p.box(x, 0, z, .07, .035, .045); p.paint(c); p.box(x, .075, z, .09, .012, .065, .6); p.paint(timber); for (const dx of [-.032, .032]) p.box(x + dx, 0, z - .018, .006, .08, .006) }
folk(p, [[-.16, .13, 0xe6dcc4], [.14, -.02, 0x8a4f3c], [-.36, -.04, 0x3f7fb0], [.36, .02, 0xd9a33a], [-.03, .3, 0x8a55b5], [.04, -.24, 0x6f7a4a]])
for (const [x, z] of [[-.08, -.12], [.08, .12], [-.08, .12], [.08, -.12], [-.46, -.2], [.46, .2]]) { p.paint(timber); p.cone(x, 0, z, .008, .007, .04, 5); p.paint(0x5f8a45, 'leaf'); p.ball(x, .062, z, .034, .036, .034, 7, 4) }
})),
homeMall: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .38, .035, .24)
p.paint(0xe6e2d6, 'stone'); p.box(0, 0, -.01, .34, .11, .18); p.paint(0x8a8f94, 'stone'); p.box(0, .1, -.01, .35, .016, .19)
p.paint(glass); for (const x of [-.11, .11]) p.pane(x, .016, .0815, .09, .06, 0, 1); p.paint(white); for (let i = 0; i < 8; i++) p.box(-.155 + i * .044, .016, .083, .005, .062, .004)
p.paint(0x7ab8c8); p.gable(0, .116, -.01, .16, .065, .15); p.paint(white); for (const x of [-.04, .04]) p.box(x, .116, .066, .006, .03, .004)
p.paint(0xc9ced4, 'stone'); for (const x of [-.13, .12]) p.box(x, .116, -.05, .05, .024, .04)
arch(p, 0, .0, .083, .055, .082, glass); p.paint(0xd9a33a); p.box(0, .082, .1, .09, .008, .045)
}),
airCourt: shape((p) => court(p, 0x7d8078, 0x9aa084, () => {
p.paint(0x55585a); p.box(0, .008, .26, 1.0, .004, .17); p.box(.2, .008, .08, .09, .004, .22); p.paint(0xf4efe0); for (let i = 0; i < 8; i++) p.box(-.42 + i * .12, .012, .26, .055, .002, .01); for (const x of [-.47, .47]) for (let i = 0; i < 4; i++) p.box(x, .012, .21 + i * .033, .04, .002, .012)
p.paint(0xe6e2d6, 'stone'); p.cone(.42, 0, -.18, .032, .024, .22, 8); p.paint(glass); p.cone(.42, .22, -.18, .042, .058, .05, 8); p.paint(white); p.cone(.42, .27, -.18, .062, 0, .034, 8); p.paint(0xc23a26, 'glow'); p.ball(.42, .312, -.18, .008, .008, .008, 5, 3)
p.at(-.14, 0, .25, 0, 1, () => { p.paint(0xe6e8ea); p.tube([[-.1, .045, 0, .008], [-.07, .048, 0, .022], [.07, .048, 0, .022], [.11, .05, 0, .004]], 8); p.vane([.02, .048, 0], [-.03, .048, .11], [-.045, .048, .11]); p.vane([.02, .048, 0], [-.045, .048, .11], [-.02, .048, 0]); p.vane([.02, .048, 0], [-.03, .048, -.11], [-.045, .048, -.11]); p.vane([.02, .048, 0], [-.045, .048, -.11], [-.02, .048, 0]); p.paint(0xffffff, 'owner'); p.vane([-.07, .06, 0], [-.11, .11, 0], [-.1, .055, 0]) })
})),
airHangar: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .34, .03, .28)
const rim = (i) => { const a = Math.PI * i / 10; return [Math.cos(a) * .15, .01 + Math.sin(a) * .13] }
for (let i = 0; i < 10; i++) { const [x0, y0] = rim(i), [x1, y1] = rim(i + 1), out = [(x0 + x1) / 2, (y0 + y1) / 2, 0]
p.paint(i % 2 ? 0xaeb4ac : 0x9aa199); p.face3([x0, y0, .12], [x1, y1, .12], [x1, y1, -.12], out); p.face3([x0, y0, .12], [x1, y1, -.12], [x0, y0, -.12], out)
p.paint(0x8a9089, 'stone'); p.face3([x0, y0, -.12], [x1, y1, -.12], [0, .01, -.12], [0, 0, -1]); p.paint(dark); p.face3([x0 * .84, y0 * .84, .115], [x1 * .84, y1 * .84, .115], [0, .01, .115], [0, 0, 1])
p.paint(0xffffff, 'owner'); p.face3([x0, y0, .121], [x1, y1, .121], [x1 * .86, y1 * .86, .121], [0, 0, 1]); p.face3([x0, y0, .121], [x1 * .86, y1 * .86, .121], [x0 * .86, y0 * .86, .121], [0, 0, 1])
}
p.paint(0xe6e8ea); p.tube([[0, .045, .11, .016], [0, .042, .18, .004]], 7); p.vane([-.085, .045, .13], [.085, .045, .13], [0, .045, .155])
}),
airPort: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .42, .035, .22)
p.paint(0xe6e8ea, 'stone'); p.box(0, 0, -.02, .36, .09, .12); p.paint(glass); p.pane(0, .015, .0415, .34, .055, 0, 1); p.paint(white); for (let i = 0; i < 10; i++) p.box(-.162 + i * .036, .015, .043, .005, .056, .003)
for (let i = 0; i < 6; i++) { const x0 = -.19 + i * .0633, x1 = x0 + .0633, y = (x) => .095 + .035 * (1 - (x / .19) ** 2); p.paint(0xd5dade, 'stone'); p.face3([x0, y(x0), .07], [x1, y(x1), .07], [x1, y(x1), -.1], [0, 1, 0]); p.face3([x0, y(x0), .07], [x1, y(x1), -.1], [x0, y(x0), -.1], [0, 1, 0]); p.paint(white); p.face3([x0, .09, .045], [x1, .09, .045], [x1, y(x1), .045], [0, 0, 1]); p.face3([x0, .09, .045], [x1, y(x1), .045], [x0, y(x0), .045], [0, 0, 1]) }
p.paint(0xc9ced4); for (const x of [-.09, .09]) { p.box(x, .03, .08, .024, .022, .08); p.box(x, 0, .11, .008, .03, .008) }
}),
spacePad: shape((p) => court(p, 0x8a8c88, 0xa8a9a0, () => {
p.paint(0x55585a); p.cone(-.1, .008, -.04, .24, .22, .03, 12)
p.paint(0xeef1f3); p.cone(-.1, .04, -.04, .055, .055, .4, 12); p.paint(0xc23a26); p.cone(-.1, .44, -.04, .055, 0, .13, 12); for (const a of [0, 2.1, 4.2]) p.box(-.1 + Math.cos(a) * .065, .04, -.04 + Math.sin(a) * .065, .03, .12, .03, .2)
p.paint(0xb5483a); p.box(.07, .008, -.04, .05, .5, .05); for (let i = 1; i < 5; i++) p.box(.02, i * .1, -.04, .1, .012, .012)
dome(p, .34, .05, .2, .09, 0xeef1f3); p.paint(0xd5d8da, 'stone'); p.box(-.3, 0, .28, .22, .08, .12)
})),
govCourt: shape((p) => court(p, 0xc4b496, 0xe4d8bc, () => {
folk(p, [[-.08, .2, 0x8a2f44], [.0, .24, 0xe6dcc4], [.09, .19, 0x4a5f8a], [-.3, .16, 0x8a2f44], [.3, .14, 0xe6dcc4], [.04, .4, 0x6f6a5c]]); cart(p, -.2, .34, .5, 0xcbb78a); if (p.step) for (const x of [-.34, -.2, .2, .34]) { p.paint(0x4f7a34, 'leaf'); p.cone(x, .008, .06, .026, 0, .095, 7) }
p.paint(0xcfc6b0, 'stone'); p.box(0, -.02, -.14, .56, .045, .36); p.box(0, .025, -.16, .5, .025, .3)
p.paint(marble, 'stone'); p.box(0, .05, -.18, .26, .13, .2); if (p.step) columns(p, -.055, -.105, .042, 6, .05, .12); if (p.step) portico(p, -.07, .25, .17, .025, 4, .06, .05)
for (const x of [-.21, .21]) { gable(p, x, -.18, .14, .17, .12, marble); if (p.step) windows(p, x, -.092, .11, .09, 3) }
p.paint(marble, 'stone'); p.cone(0, .18, -.19, .118, .118, .035, 10); p.cone(0, .215, -.19, .09, .09, .09, 10); if (p.step) for (let i = 0; i < 12; i++) p.cone(Math.cos(i * Math.PI / 6) * .105, .215, -.19 + Math.sin(i * Math.PI / 6) * .105, .01, .009, .08, 5)
p.cone(0, .295, -.19, .12, .12, .018, 10); dome(p, 0, .312, -.19, .11, 0x6a9a8a)
p.paint(gold, 'glow'); if (p.step) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.tube(Array.from({ length: 5 }, (_, k) => [Math.cos(a) * .112 * Math.cos(k * .37), .312 + .096 * Math.sin(k * .37), -.19 + Math.sin(a) * .112 * Math.cos(k * .37), .005]), 4) }
p.paint(marble, 'stone'); p.cone(0, .398, -.19, .03, .03, .045, 8); p.paint(gold, 'glow'); p.cone(0, .443, -.19, .034, 0, .04, 8); p.ball(0, .488, -.19, .013, .016, .013, 6, 4)
for (const x of [-.36, .36]) { p.paint(marble, 'stone'); p.box(x, -.02, -.12, .08, .22, .08); p.paint(0x6a9a8a); p.cone(x, .2, -.12, .062, 0, .09, 4) }
for (const x of [-.16, .16]) { p.paint(timber); p.box(x, 0, .36, .012, .34, .012); p.paint(0xffffff, 'owner'); p.box(x + .06, .24, .36, .11, .09, .005) }
})),
envoyCourt: shape((p) => court(p, 0x8f9aa0, 0xc6ccce, () => {
folk(p, [[-.1, .14, 0x2f6a5a], [-.04, .16, 0xe6dcc4], [.12, .1, 0x8a4f3c], [.18, .13, 0x4a5f8a], [-.3, .06, 0xe6dcc4], [.32, .02, 0x8a55b5]]); cart(p, .06, .24, 3.4, 0x8a5a3c)
gable(p, 0, -.16, .34, .18, .15, plaster); windows(p, 0, -.067, .32, .14, 5, dark)
for (let i = 0; i < 7; i++) { const x = -.39 + i * .13, z = .4 - Math.abs(i - 3) * .045; p.paint(timber); p.box(x, 0, z, .01, .3, .01); p.paint([0xb5483a, 0x3f7fb0, 0xd9a33a, 0x5a8a4a, 0x8a55b5, 0xe8e4d8, 0xd9702f][i]); p.box(x + .05, .2, z, .095, .09, .005) }
})),
districtLamps: shape((p) => {
for (const i of [0, 2, 3, 4, 5]) { const a = i * Math.PI / 3 + Math.PI / 6, x = Math.cos(a) * .66, z = Math.sin(a) * .66; p.paint(dark); p.cone(x, -.02, z, .008, .006, .2, 5); p.paint(0xffe6a0, 'glow'); p.ball(x, .2, z, .02, .02, .02, 6, 4) }
}),
damWall: shape((p) => {
p.lean()
const bend = (x) => .14 * Math.cos(x * 2.4) - .1
p.paint(0x4f95c0); p.box(0, -.02, -.2, 1.0, .175, .28)
for (let i = 0; i < 15; i++) { const x = -.56 + i * .08, z = bend(x), turn = Math.atan2(.14 * 2.4 * Math.sin(x * 2.4), 1)
p.at(x, 0, z, turn, 1, () => { p.paint(i % 2 ? 0xc6c3b9 : 0xbdbab0, 'stone'); p.box(0, -.06, 0, .086, .25, .13, .7); p.box(0, .19, 0, .088, .014, .098); p.paint(0x8f8c82, 'stone'); p.box(0, .204, .042, .088, .016, .01); if (i % 2) p.box(0, -.06, .058, .02, .2, .024, .5); if (i > 4 && i < 10 && i % 2) { p.paint(0xd8eef4); p.face3([-.02, .14, .052], [.02, .14, .052], [.032, -.02, .085], [0, .3, 1]); p.face3([-.02, .14, .052], [.032, -.02, .085], [-.032, -.02, .085], [0, .3, 1]) } })
}
p.paint(0xd8eef4); p.box(0, -.04, .19, .34, .046, .09, .7); p.paint(0x4f95c0); p.box(0, -.05, .27, .2, .05, .1)
for (const x of [-.58, .58]) { const z = bend(x); p.paint(0x8c8578, 'stone'); p.cone(x, -.05, z - .03, .13, .05, .22, 7); p.paint(0xd5d2c6, 'stone'); p.box(x * .9, .18, z, .07, .1, .07); p.paint(0xffffff, 'ownerRoof'); p.cone(x * .9, .28, z, .06, 0, .06, 4) }
}),
}
