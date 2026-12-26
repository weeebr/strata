import { shape } from './models-base.js'
import { plaster, stone, dark, timber, wood } from './models-shapes.js'
import { chimney, opening, roof, walls } from './models-parts-house.js'

const marble = 0xe9e2d0, cream = 0xdccdab, white = 0xe2e5e6, glass = 0x5d7f99, gold = 0xd8b04a, holyGold = 0xd9a93c, slate = 0xbcb6b0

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
export const portico = (p, z, w, y, h, count, deep = .065, rise = .045) => {
p.paint(marble, 'stone'); for (let i = 0; i < count; i++) p.cone(-w / 2 + .015 + i * (w - .03) / (count - 1), y, z + deep * .35, .0105, .0085, h, 8)
p.box(0, y + h, z, w, .02, deep)
p.at(0, 0, z, Math.PI / 2, 1, () => roof(p, y + h + .02, deep, w, { rise, colour: slate, tone: 'ownerRoof', wall: marble, courses: false }))
}
export const banner = (p, x, z, high) => {
p.paint(timber); p.box(x, 0, z, .008, high, .008)
p.paint(0xffffff, 'owner'); p.box(x + .026, high * .6, z, .044, high * .38, .004)
}

const compact = (draw) => shape((p) => p.at(0, 0, 0, 0, .84, () => draw(p)))

export const modelsDistricts = {
campusCourt: shape((p) => court(p, 0xb6a98e, 0xd8ccb0, () => {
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
p.at(0, 0, -.035, 0, 1, () => { walls(p, .2, .165, .16, { wall: marble }); roof(p, .165, .21, .165, { rise: .062, colour: slate, tone: 'ownerRoof', wall: marble }) })
for (const x of [-.147, .147]) {
p.at(x, 0, -.02, 0, 1, () => { walls(p, .095, .105, .17, { wall: cream }); p.at(0, 0, 0, Math.PI / 2, 1, () => roof(p, .105, .175, .1, { rise: .038, colour: slate, tone: 'ownerRoof', wall: cream })) })
for (const dx of [-.022, .022]) arch(p, x + dx, .038, .066, .019, .044)
}
portico(p, .062, .2, .02, .115, 5)
p.paint(dark); p.box(0, .02, .047, .045, .08, .006)
p.paint(gold, 'glow'); p.ball(0, .216, .097, .01, .012, .01, 6, 4)
}),
campusUniversity: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .42, .04, .2)
for (const x of [-.125, .125]) {
p.at(x, 0, -.01, 0, 1, () => { walls(p, .15, .145, .135, { wall: cream }); roof(p, .145, .15, .14, { rise: .06, colour: slate, tone: 'ownerRoof', wall: cream }) })
for (const dx of [-.044, 0, .044]) { opening(p, x + dx, .045, .0575, .021, .03, 0, 1, { sill: null }); arch(p, x + dx, .092, .0575, .021, .032) }
chimney(p, x, .17, -.04, { h: .05 })
}
p.paint(marble, 'stone'); p.box(0, -.02, .015, .1, .34, .12)
p.paint(stone, 'stone'); p.box(0, .2, .015, .115, .012, .135); p.box(0, .318, .015, .118, .014, .138)
arch(p, 0, .02, .076, .045, .07)
p.paint(gold); p.pane(0, .222, .0758, .062, .062, 0, 1); p.paint(0xf6f1e2); p.pane(0, .227, .0766, .052, .052, 0, 1)
p.paint(dark); p.box(0, .252, .078, .006, .024, .003); p.box(.011, .25, .078, .024, .006, .003)
for (const x of [-.022, .022]) arch(p, x, .292 - .02, .076, .018, .034)
p.paint(slate, 'ownerRoof'); p.cone(0, .332, .015, .09, .03, .07, 4); p.cone(0, .4, .015, .03, 0, .11, 4)
p.paint(gold, 'glow'); p.ball(0, .515, .015, .014, .014, .014, 6, 4)
}),
campusLab: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .42, .035, .24)
p.paint(white, 'stone'); p.box(-.085, 0, 0, .23, .125, .18)
p.paint(glass); for (const y of [.03, .075]) p.pane(-.085, y, .0915, .21, .028, 0, 1)
p.paint(white, 'stone'); for (let i = 0; i < 6; i++) p.box(-.19 + i * .042, .03, .092, .006, .075, .004)
p.paint(0xffffff, 'owner'); p.box(-.085, .112, 0, .236, .012, .186)
p.paint(0x9aa0a4, 'stone'); p.box(-.085, .12, 0, .21, .008, .16)
p.paint(0xc9ced4, 'stone'); p.box(-.13, .128, -.035, .07, .032, .06); p.cone(.115, 0, 0, .1, .1, .135, 16)
p.paint(slate); p.cone(.115, .135, 0, .107, .107, .014, 16)
p.paint(0xf1f3f5); p.ball(.115, .149, 0, .1, .098, .1, 16, 8)
p.paint(dark); p.tube([[.115, .175, .092, .014], [.115, .228, .062, .014], [.115, .248, .012, .012]], 4)
p.paint(white); p.tube([[.115, .19, .05, .024], [.115, .262, .135, .02]], 8, true, true)
p.paint(0x9aa4ad); p.box(-.045, .128, .01, .01, .04, .01); p.paint(white); p.at(-.045, .175, .022, 0, 1, () => p.cone(0, 0, 0, .012, .05, .026, 10))
p.paint(dark); p.box(-.085, 0, .092, .034, .05, .004)
p.paint(0x9aa4ad); p.box(-.175, .128, -.05, .006, .14, .006); p.paint(0xc23a26, 'glow'); p.ball(-.175, .272, -.05, .009, .009, .009, 6, 4)
}),
}

export const court = (p, rim, floor, extra = () => {}) => {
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
p.cone(0, .142, 0, .105, .105, .022, 8); p.paint(slate, 'ownerRoof'); p.cone(0, .164, 0, .118, .08, .022, 8); p.ball(0, .186, 0, .078, .066, .078, 12, 6)
p.paint(holyGold, 'glow'); p.ball(0, .262, 0, .014, .018, .014, 6, 4); p.paint(0xffc860, 'glow'); p.cone(0, .06, 0, .02, 0, .055, 6); p.paint(stone, 'stone'); p.cone(0, .042, 0, .026, .02, .022, 6)
}),
holyTemple: shape((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .4, .045, .3); p.box(0, -.02, .165, .15, .032, .04)
p.at(0, 0, -.03, 0, 1, () => { walls(p, .32, .14, .13, { wall: cream }); roof(p, .14, .325, .135, { rise: .05, colour: slate, tone: 'ownerRoof', wall: cream }) })
for (const x of [-.12, -.078, .078, .12]) arch(p, x, .045, .035, .02, .065)
p.paint(cream, 'stone'); p.box(0, .02, -.03, .13, .175, .19)
p.cone(0, .195, -.03, .082, .082, .055, 12); if (p.step) { p.paint(dark); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .26; p.pane(Math.cos(a) * .0828, .207, -.03 + Math.sin(a) * .0828, .016, .03, Math.cos(a), Math.sin(a)) } }
p.paint(marble, 'stone'); p.cone(0, .25, -.03, .092, .092, .012, 12); dome(p, 0, .262, -.03, .084, holyGold); p.paint(holyGold, 'glow'); p.box(0, .325, -.03, .009, .075, .009); p.box(0, .368, -.03, .036, .009, .009)
for (const x of [-.155, .155]) { p.paint(cream, 'stone'); p.cone(x, .02, -.09, .03, .03, .19, 8); p.paint(slate, 'ownerRoof'); p.cone(x, .21, -.09, .042, 0, .085, 8) }
portico(p, .07, .15, .025, .095, 4, .06, .04); arch(p, 0, .025, .042, .045, .08)
}),
tradeCourt: shape((p) => court(p, 0xb8a27c, 0xd6c296, () => {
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
walls(p, .34, .125, .17, { wall: cream }); roof(p, .125, .35, .18, { rise: .075, colour: slate, tone: 'ownerRoof', wall: cream })
for (const x of [-.128, -.064, 0, .064, .128]) arch(p, x, .02, .086, .044, .082, 0x4a3426)
for (let i = 0; i < 9; i++) { p.paint(i % 2 ? 0xefe6d2 : 0xd9a33a); const x = -.17 + i * .0378; p.face3([x, .122, .09], [x + .0378, .122, .09], [x + .0378, .092, .15], [0, 1, .5]); p.face3([x, .122, .09], [x + .0378, .092, .15], [x, .092, .15], [0, 1, .5]) }
p.paint(cream, 'stone'); p.box(0, .18, 0, .06, .07, .06); arch(p, 0, .19, .031, .028, .048); p.paint(slate, 'ownerRoof'); p.cone(0, .25, 0, .056, 0, .07, 4)
}),
tradeBank: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .38, .05, .26); p.box(0, -.02, .15, .24, .036, .045)
p.paint(marble, 'stone'); p.box(0, .02, -.04, .32, .16, .14); p.paint(stone, 'stone'); p.box(0, .175, -.04, .34, .022, .16)
for (const x of [-.128, .128]) { arch(p, x, .07, .031, .03, .072); p.paint(gold, 'glow'); p.ball(x, .208, .02, .013, .015, .013, 6, 4) }
portico(p, .05, .22, .03, .122, 6, .06, .05)
p.paint(marble, 'stone'); p.cone(0, .196, -.05, .074, .074, .045, 12); dome(p, 0, .24, -.05, .076, gold); p.paint(gold, 'glow'); p.cone(0, .296, -.05, .012, 0, .05, 6)
arch(p, 0, .03, .031, .046, .085)
}),
tradeExchange: compact((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .34, .045, .22)
p.paint(0xd5d0c2, 'stone'); p.box(0, .02, 0, .3, .16, .17); p.paint(stone, 'stone'); p.box(0, .175, 0, .318, .018, .188); p.paint(0xffffff, 'owner'); p.box(0, .158, 0, .304, .016, .174)
for (let i = 0; i < 6; i++) arch(p, -.12 + i * .048, .04, .086, .027, .09, glass)
p.paint(0xd5d0c2, 'stone'); p.box(0, .19, 0, .13, .14, .12); p.paint(stone, 'stone'); p.box(0, .325, 0, .148, .016, .138)
p.paint(gold); p.pane(0, .225, .0605, .064, .064, 0, 1); p.paint(0xf6f1e2); p.pane(0, .23, .0613, .052, .052, 0, 1); p.paint(dark); p.box(0, .256, .062, .006, .022, .003); p.box(.01, .254, .062, .022, .006, .003)
p.paint(slate, 'ownerRoof'); p.cone(0, .34, 0, .105, 0, .12, 4); p.paint(gold, 'glow'); p.ball(0, .465, 0, .013, .013, .013, 6, 4)
}),
campCourt: shape((p) => court(p, 0x8a7458, 0xa89470, () => {
p.paint(wood); for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; if (i % 9 !== 4) p.cone(Math.cos(a) * .6, 0, Math.sin(a) * .6, .02, .006, .11, 5) }
for (const x of [-.14, 0, .14]) { p.paint(timber); p.box(x, 0, .34, .014, .08, .014); p.paint(0xd9cdb0); p.ball(x, .1, .34, .03, .03, .016, 8, 5) }
})),
campBarracks: shape((p) => { gable(p, 0, 0, .34, .15, .11, 0x9a7a55); windows(p, 0, .077, .3, .11, 4, dark); p.paint(0xffffff, 'owner'); p.box(0, .1, .081, .1, .03, .004) }),
campArmory: shape((p) => { p.paint(stone, 'stone'); p.box(0, -.02, 0, .24, .16, .2); for (let i = 0; i < 5; i++) for (const z of [-.095, .095]) p.box(-.1 + i * .05, .14, z, .028, .03, .02); p.paint(dark); p.box(0, 0, .103, .06, .08, .006) }),
campAcademy: shape((p) => { p.paint(0xcabfa4, 'stone'); p.box(0, -.02, 0, .32, .16, .17); windows(p, 0, .087, .3, .14, 6, dark); p.paint(0xffffff, 'ownerRoof'); p.box(0, .14, 0, .34, .04, .19, .7); p.paint(stone, 'stone'); p.box(.17, -.02, -.02, .08, .28, .08); p.paint(0xffffff, 'ownerRoof'); p.cone(.17, .26, -.02, .07, 0, .09, 4) }),
worksCourt: shape((p) => court(p, 0x6e655a, 0x8d8474, () => {
p.paint(0x3a3633); for (const [x, z] of [[-.3, .26], [.1, .34], [.36, .14]]) p.cone(x, 0, z, .08, 0, .07, 7)
p.paint(0x8a6238); for (let i = 0; i < 4; i++) p.tube([[.18, .03 + (i % 2) * .03, .2 + i * .03, .016], [.4, .03 + (i % 2) * .03, .2 + i * .03, .016]], 6)
p.paint(dark); for (const z of [.4, .44]) p.box(0, .008, z, .7, .008, .008)
})),
worksShop: shape((p) => { gable(p, 0, 0, .28, .18, .11, 0x9a7a55); stack(p, .1, -.05, .24, .03); p.paint(0xff9a3a, 'glow'); p.box(-.04, 0, .092, .07, .06, .006) }),
worksFactory: shape((p) => { p.paint(0x9a5a48, 'stone'); p.box(0, -.02, 0, .38, .13, .2); for (let i = 0; i < 4; i++) { p.paint(0xbcb6b0, 'ownerRoof'); p.box(-.14 + i * .095, .11, 0, .095, .06, .2, .35) } windows(p, 0, .102, .36, .11, 7, 0xe8c268); stack(p, -.16, -.09, .34, .035); stack(p, -.06, -.11, .3, .03) }),
worksPlant: shape((p) => { p.paint(0xb9bcb8, 'stone'); for (const x of [-.09, .09]) { p.cone(x, -.02, 0, .09, .055, .16, 14); p.cone(x, .14, 0, .055, .07, .09, 14) } p.paint(0xffffff, 'owner'); p.cone(-.09, .1, 0, .067, .062, .02, 14); p.cone(.09, .1, 0, .067, .062, .02, 14) }),
stageCourt: shape((p) => court(p, 0xc4b496, 0xe0d2b4, () => {
p.paint(marble, 'stone'); for (let i = 0; i < 4; i++) p.box(0, .006, .22 + i * .065, .34 + i * .08, .012 + i * .012, .04)
for (const x of [-.4, .4]) { p.cone(x, 0, .1, .026, .022, .07, 8); p.paint(0x6f9a8a); p.ball(x, .12, .1, .022, .045, .022, 8, 5); p.paint(marble, 'stone') }
})),
stageAmphitheater: shape((p) => { p.paint(stone, 'stone'); for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + .9 * i / 8), far = .11 + row * .045; p.box(Math.cos(a) * far, -.02, Math.sin(a) * far + .08, .05, .045 + row * .035, .045) } p.paint(marble, 'stone'); p.box(0, -.02, .1, .2, .04, .07); columns(p, .12, -.08, .053, 4, .02, .09); p.box(0, .11, .12, .2, .02, .03) }),
stageMuseum: shape((p) => { p.paint(stone, 'stone'); p.box(0, -.02, 0, .34, .05, .24); gable(p, 0, -.02, .28, .17, .13, marble); columns(p, .1, -.12, .048, 6, .03, .12); p.paint(0xffffff, 'owner'); for (const x of [-.06, .06]) p.box(x, .04, .088, .04, .09, .004) }),
stageBroadcast: shape((p) => { p.paint(0xd5d8da, 'stone'); p.box(-.05, -.02, 0, .22, .13, .16); windows(p, -.05, .082, .2, .12, 5, glass); p.paint(0x9aa4ad); p.cone(.13, -.02, 0, .03, .006, .44, 4); p.paint(0xc23a26, 'glow'); for (const y of [.18, .3, .42]) p.ball(.13, y, 0, .012, .012, .012, 6, 4) }),
funCourt: shape((p) => court(p, 0x9a8a62, 0x8fa257, () => {
for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; p.paint(i % 2 ? 0xd9a33a : 0xb5483a); p.cone(Math.cos(a) * .46, 0, Math.sin(a) * .46, .006, .006, .11, 5); p.cone(Math.cos(a) * .46, .1, Math.sin(a) * .46, .02, 0, .035, 6) }
})),
funArena: shape((p) => { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (i !== 4) { p.paint(0xcdb99a, 'stone'); p.box(Math.cos(a) * .16, -.02, Math.sin(a) * .13, .062, .11, .05); p.paint(dark); p.box(Math.cos(a) * .188, 0, Math.sin(a) * .156, .018, .055, .018) } } p.paint(0xd9b878); p.cone(0, 0, 0, .12, .12, .012, 14) }),
funZoo: shape((p) => { p.paint(wood); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; p.box(Math.cos(a) * .13, 0, Math.sin(a) * .11, .012, .06, .012) } p.paint(0xc9a15a); p.ball(-.03, .05, 0, .045, .032, .026, 8, 5); p.ball(.02, .085, 0, .02, .02, .018, 7, 4); for (const x of [-.06, -.01]) p.box(x, 0, 0, .012, .04, .012); p.paint(0x8d949a); p.ball(.07, .055, .03, .04, .04, .036, 8, 5); p.paint(0x6f9a46, 'leaf'); p.ball(-.08, .11, -.07, .04, .04, .04, 7, 4) }),
funStadium: shape((p) => { for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; p.paint(0xdfe1e0, 'stone'); p.box(Math.cos(a) * .2, -.02, Math.sin(a) * .15, .075, .13, .06); p.paint(0xffffff, 'owner'); p.box(Math.cos(a) * .215, .11, Math.sin(a) * .165, .07, .025, .05) } p.paint(0x5a9a46); p.box(0, 0, 0, .24, .012, .16); p.paint(0xf4efe0); p.box(0, .012, 0, .006, .002, .16) }),
aqueduct: shape((p) => { for (let i = 0; i < 9; i++) { const x = -.64 + i * .16; p.paint(0xc4b396, 'stone'); p.box(x, -.06, 0, .05, .25, .09); p.box(x + .08, .14, 0, .11, .05, .09) } p.paint(0xd6c7aa, 'stone'); p.box(0, .19, 0, 1.34, .045, .11); p.paint(0x4f95c0); p.box(0, .236, 0, 1.32, .006, .06) }),
homeCourt: shape((p) => court(p, 0x9a9484, 0xb4ae9c, () => {
p.paint(0x6c6e6c); p.box(0, .008, 0, 1.06, .004, .07); p.box(0, .008, 0, .07, .004, .98)
for (const [x, z, h, wall] of [[-.32, -.22, .14, 0xd9cdb0], [-.14, -.3, .19, 0xb5785a], [.16, -.3, .13, 0xc9d0cc], [.34, -.2, .2, 0xd9cdb0], [-.36, .18, .17, 0xc9d0cc], [-.16, .28, .12, 0xb5785a], [.18, .28, .18, 0xd9cdb0], [.36, .17, .13, 0xb5785a]]) { gable(p, x, z, .13, .11, h, wall); windows(p, x, z + .058, .11, h, 3, dark) }
})),
homeMall: shape((p) => { p.paint(0xe6e2d6, 'stone'); p.box(0, -.02, 0, .3, .1, .17); windows(p, 0, .087, .28, .09, 4, glass); p.paint(0x7ab8c8); p.box(0, .08, 0, .24, .04, .12, .4); p.paint(0xffffff, 'owner'); p.box(0, .066, .095, .3, .018, .02) }),
airCourt: shape((p) => court(p, 0x7d8078, 0x9aa084, () => {
p.paint(0x55585a); p.box(0, .008, .12, 1.08, .004, .16); p.paint(0xf4efe0); for (let i = 0; i < 7; i++) p.box(-.42 + i * .14, .012, .12, .07, .002, .012)
p.paint(0xe6e2d6); p.box(.42, 0, -.22, .05, .22, .05); p.paint(glass); p.box(.42, .22, -.22, .09, .05, .09)
})),
airHangar: shape((p) => { p.paint(0xaeb4ac); for (let i = 0; i < 7; i++) { const a = Math.PI * (i + .5) / 7; p.box(Math.cos(a) * .12, Math.sin(a) * .11 - .02, 0, .062, .03, .22) } p.paint(dark); p.box(0, -.02, -.02, .2, .09, .17) }),
airPort: shape((p) => { p.paint(0xe6e8ea, 'stone'); p.box(0, -.02, 0, .34, .09, .13); windows(p, 0, .067, .32, .08, 8, glass); p.paint(0xffffff, 'owner'); p.box(0, .07, 0, .36, .02, .15) }),
spacePad: shape((p) => court(p, 0x8a8c88, 0xa8a9a0, () => {
p.paint(0x55585a); p.cone(-.1, .008, -.04, .24, .22, .03, 12)
p.paint(0xeef1f3); p.cone(-.1, .04, -.04, .055, .055, .4, 12); p.paint(0xc23a26); p.cone(-.1, .44, -.04, .055, 0, .13, 12); for (const a of [0, 2.1, 4.2]) p.box(-.1 + Math.cos(a) * .065, .04, -.04 + Math.sin(a) * .065, .03, .12, .03, .2)
p.paint(0xb5483a); p.box(.07, .008, -.04, .05, .5, .05); for (let i = 1; i < 5; i++) p.box(.02, i * .1, -.04, .1, .012, .012)
dome(p, .34, .05, .2, .09, 0xeef1f3); p.paint(0xd5d8da, 'stone'); p.box(-.3, 0, .28, .22, .08, .12)
})),
govCourt: shape((p) => court(p, 0xc4b496, 0xe4d8bc, () => {
p.paint(marble, 'stone'); p.box(0, -.02, -.14, .46, .07, .3); gable(p, 0, -.17, .36, .2, .17, marble); columns(p, -.04, -.17, .068, 6, .05, .13); dome(p, 0, .29, -.17, .11, 0x6a9a8a)
for (const x of [-.3, .3]) { p.paint(marble, 'stone'); p.box(x, -.02, -.18, .1, .32, .1); p.paint(0x6a9a8a); p.cone(x, .3, -.18, .075, 0, .11, 4) }
for (const x of [-.16, .16]) { p.paint(timber); p.box(x, 0, .36, .012, .34, .012); p.paint(0xffffff, 'owner'); p.box(x + .06, .24, .36, .11, .09, .005) }
})),
envoyCourt: shape((p) => court(p, 0x8f9aa0, 0xc6ccce, () => {
gable(p, 0, -.16, .34, .18, .15, plaster); windows(p, 0, -.067, .32, .14, 5, dark)
for (let i = 0; i < 7; i++) { const x = -.39 + i * .13, z = .4 - Math.abs(i - 3) * .045; p.paint(timber); p.box(x, 0, z, .01, .3, .01); p.paint([0xb5483a, 0x3f7fb0, 0xd9a33a, 0x5a8a4a, 0x8a55b5, 0xe8e4d8, 0xd9702f][i]); p.box(x + .05, .2, z, .095, .09, .005) }
})),
districtLamps: shape((p) => {
for (const i of [0, 2, 3, 4, 5]) { const a = i * Math.PI / 3 + Math.PI / 6, x = Math.cos(a) * .66, z = Math.sin(a) * .66; p.paint(dark); p.cone(x, -.02, z, .008, .006, .2, 5); p.paint(0xffe6a0, 'glow'); p.ball(x, .2, z, .02, .02, .02, 6, 4) }
}),
damWall: shape((p) => { for (let i = 0; i < 11; i++) { const x = -.6 + i * .12, z = .14 * Math.cos(x * 2.4) - .1; p.paint(0xbdbab0, 'stone'); p.box(x, -.06, z, .13, .24, .12, .85); p.paint(dark); if (i % 2) p.box(x, .03, z + .062, .04, .07, .008) } p.paint(0x4f95c0); p.box(0, -.02, -.2, 1.0, .12, .3); p.paint(0xd8e8ee); for (const x of [-.24, 0, .24]) p.box(x, -.01, .14, .06, .04, .12) }),
}
