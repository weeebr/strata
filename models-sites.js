import { shape } from './models-base.js'
import { dark, figure, person } from './models-shapes.js'

const straw = 0xf0cc62, strawDeep = 0xc99a3c, mud = 0xefd9ab, pale = 0xf1e2bd, gold = 0xffd45a, wood = 0x8b6a44, teal = 0x2f9c96, coral = 0xe2664a, blue = 0x4f83c4, leafy = 0x74a84a
const stake = 0x2c1e14, red = 0xb3261a, black = 0x1a1311, bone = 0xede6d2, hide = 0x9a7552, grime = 0x6a4a34, steel = 0xc9ced3
const round = (count, far, place) => { for (let i = 0; i < count; i++) { const a = i / count * Math.PI * 2; place(Math.cos(a) * far, Math.sin(a) * far, i) } }
const rod = (p, from, to, r, colour = wood) => { p.paint(colour, 'wood'); p.tube([[...from, r], [...to, r * .8]], 4, true) }
const skull = (p, x, y, z, s) => { p.paint(bone); p.ball(x, y, z, .03 * s, .028 * s, .028 * s, 7, 5); p.box(x, y - .036 * s, z + .008 * s, .028 * s, .018 * s, .022 * s); if (!p.step) return; p.paint(black); for (const side of [-1, 1]) p.ball(x + side * .012 * s, y + .002 * s, z + .025 * s, .008 * s, .008 * s, .006 * s, 5, 3) }
const ragged = (p, r, h, colours, sides = 9) => {
const rim = (i) => { const a = i / sides * Math.PI * 2, far = r * (i % 2 ? .9 : 1.08); return [Math.cos(a) * far, -.02, Math.sin(a) * far] }
for (let i = 0; i < sides; i++) { const a = (i + .5) / sides * Math.PI * 2; p.paint(colours[i % colours.length], 'leather'); p.face3(rim(i), rim((i + 1) % sides), [0, h, 0], [Math.cos(a), .5, Math.sin(a)]) }
}
const hutRound = (roof, under, band) => shape((p) => {
p.paint(mud, 'stone'); p.cone(0, -.03, 0, .098, .092, .11, 10); p.paint(band); p.cone(0, .04, 0, .0955, .0945, .024, 10)
p.paint(0x7d5a36, 'wood'); p.box(0, -.01, .092, .056, .082, .016); p.paint(0x2a1c10); p.box(0, -.01, .101, .034, .066, .004)
for (const side of [-1, 1]) { p.paint(0xffc45c, 'glow'); p.box(side * .067, .024, .075, .02, .024, .008) }
p.paint(under, 'roof'); p.cone(0, .072, 0, .152, .142, .012, 11); p.paint(roof, 'roof'); p.cone(0, .084, 0, .146, .07, .06, 11)
p.paint(under, 'roof'); p.cone(0, .136, 0, .092, .086, .01, 11); p.paint(roof, 'roof'); p.cone(0, .146, 0, .088, .012, .07, 11)
for (const side of [-1, 1]) rod(p, [side * -.012, .2, 0], [side * .024, .255, 0], .006)
})
const waver = (tunic, hat, raised) => person((p) => { p.paint(tunic, 'cloth'); p.cone(0, .058, 0, .034, .016, .06, 7); p.paint(hat, 'roof'); p.cone(0, .178, 0, .036, .004, .022, 8) }, { tunic, swing: false, grip: [.012, .212, .052], off: raised ? [.012, .212, -.052] : [.006, .082, -.031] })
const raider = (cloth) => shape((p) => {
figure(p, { tunic: cloth, legs: black, hair: black, swing: false, grip: [.026, .11, .034], off: [.018, .1, -.036] })
p.paint(red, 'cloth'); p.cone(0, .078, 0, .02, .019, .018, 6)
rod(p, [.028, 0, .04], [.028, .27, .036], .0045, stake); p.paint(steel); p.cone(.028, .266, .036, .014, 0, .05, 4)
p.paint(black); p.cone(.002, .168, 0, .018, .006, .02, 6); for (const side of [-1, 1]) rod(p, [.002, .176, side * .012], [.006, .212, side * .036], .005, bone)
p.paint(stake); p.ball(.024, .098, -.048, .034, .034, .01, 8, 4); p.paint(bone); p.ball(.028, .098, -.042, .012, .012, .008, 5, 3)
})

export const modelsSites = {
thatchHut: hutRound(straw, strawDeep, teal),
thatchHutRose: hutRound(0xf6dc86, 0xd9ac4e, coral),
longHouse: shape((p) => {
p.paint(mud, 'stone'); p.box(0, -.03, 0, .38, .15, .17); p.paint(blue); p.box(0, .072, 0, .386, .024, .176); p.paint(coral); p.box(0, .02, 0, .386, .012, .176)
for (const [i, colour] of [0xc99a3c, straw, 0xd9ac4e, straw].entries()) { p.paint(colour); p.gable(0, .108 + i * .046, 0, .45 - i * .008, .19 - i * .043, .26 - i * .056) }
p.paint(coral, 'wood'); p.box(0, .29, 0, .47, .02, .022)
p.paint(0x2a1c10); p.box(0, -.01, .086, .062, .098, .004); for (const x of [-.13, -.07, .07, .13]) { p.paint(0xffc45c, 'glow'); p.box(x, .036, .087, .028, .03, .004) }
for (const x of [-.22, .22]) for (const side of [-1, 1]) rod(p, [x, .29, 0], [x, .36, side * .045], .008)
}),
trodden: shape((p) => { p.paint(0xe3cb96); p.cone(0, -.035, 0, .2, .17, .05, 11) }),
rack: shape((p) => { p.paint(wood, 'wood'); for (const x of [-.09, .09]) p.box(x, -.02, 0, .014, .15, .014); p.box(0, .122, 0, .21, .012, .012); for (const [x, colour] of [[-.052, pale], [0, 0xd9a35e], [.052, pale]]) { p.paint(colour, 'cloth'); p.box(x, .058, 0, .036, .064, .006) } }),
baskets: shape((p) => { for (const [x, z, r, fill] of [[0, 0, .038, coral], [.072, .022, .03, 0xe9c66a], [.03, -.056, .028, leafy]]) { p.paint(0xc79a55); p.cone(x, -.01, z, r * .78, r, .05, 9); p.paint(0x9a7034); p.cone(x, .04, z, r * 1.06, r * 1.06, .008, 9); if (p.step) for (let i = 0; i < 5; i++) { p.paint(fill); p.ball(x + Math.cos(i * 1.256) * r * .5, .052, z + Math.sin(i * 1.256) * r * .5, r * .38, r * .38, r * .38, 6, 4) } p.paint(fill); p.ball(x, .058, z, r * .42, r * .4, r * .42, 6, 4) } }),
vegPlot: shape((p) => {
p.paint(0x8a6440); p.box(0, -.03, 0, .27, .048, .2)
for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) { const x = -.11 + i * .044, z = -.072 + row * .048; if (!p.step && (i + row) % 2) continue; if (row === 1) { p.paint(0xf08a2c); p.ball(x, .03, z, .02, .016, .02, 6, 4) } else { p.paint(row === 3 ? 0x9cc75a : 0x5f9440); p.ball(x, .03, z, .019, .022, .019, 5, 3); if (row === 2 && p.step) { p.paint(0xd83a2c); p.ball(x + .008, .046, z + .012, .008, .008, .008, 4, 3) } } }
for (const [x, z, w, d] of [[0, .11, .3, .008], [0, -.11, .3, .008], [-.148, 0, .008, .22], [.148, 0, .008, .22]]) { p.paint(0xb58a55, 'wood'); p.box(x, .03, z, w, .01, d) }
}),
fruitTree: shape((p) => { rod(p, [0, -.02, 0], [0, .16, 0], .022); p.paint(0x69a345); p.ball(0, .24, 0, .12, .1, .12, 8, 5); for (const [x, y, z] of [[-.08, .21, .03], [.08, .23, -.02], [0, .3, .02]]) p.ball(x, y, z, .065, .06, .065, 6, 4); for (const [x, y, z] of [[-.09, .24, .08], [.05, .22, .11], [.11, .26, .04], [-.02, .31, .08], [-.11, .2, .02], [.02, .18, .1]]) { p.paint(0xf59a23); p.ball(x, y, z, .018, .018, .018, 5, 3) } }),
marketStall: shape((p) => {
for (const [x, z] of [[-.11, -.06], [.11, -.06], [-.11, .07], [.11, .07]]) rod(p, [x, -.02, z], [x, z < 0 ? .17 : .13, z], .007)
for (let i = 0; i < 6; i++) { const x = -.13 + i * .052; p.paint(i % 2 ? pale : coral, 'cloth'); p.face3([x, .185, -.085], [x + .052, .185, -.085], [x + .052, .128, .09], [0, 1, .3]); p.face3([x, .185, -.085], [x + .052, .128, .09], [x, .128, .09], [0, 1, .3]) }
p.paint(wood, 'wood'); p.box(0, -.02, .03, .2, .07, .07)
for (const [x, colour] of [[-.07, gold], [-.02, 0xd83a2c], [.03, leafy], [.075, blue]]) { p.paint(colour); p.ball(x, .062, .03, .024, .022, .024, 6, 4) }
}),
gifts: shape((p) => {
p.paint(0x9a5a2c, 'wood'); p.box(0, -.02, 0, .11, .07, .07); p.paint(gold); p.box(0, .03, .002, .114, .012, .074); for (const x of [-.03, 0, .03]) { p.paint(0xffe58a, 'glow'); p.ball(x, .058, .004, .024, .02, .024, 6, 4) }
p.paint(0x9a5a2c, 'wood'); p.box(0, .046, -.048, .11, .07, .016)
for (const [x, z, s, colour, band] of [[-.105, .02, .058, coral, pale], [.11, .03, .05, teal, gold], [-.07, .08, .038, blue, pale]]) { p.paint(colour, 'cloth'); p.box(x, -.01, z, s, s, s); p.paint(band); p.box(x, -.008, z, s * 1.04, s, s * .2); p.box(x, -.008, z, s * .2, s, s * 1.04); p.ball(x, s, z, s * .2, s * .14, s * .2, 5, 3) }
}),
flowers: shape((p) => { if (!p.step) { p.paint(coral); p.ball(0, .012, 0, .03, .016, .03, 4, 2); return } for (const [x, z, colour] of [[0, 0, coral], [.04, .02, 0xffffff], [-.03, .035, gold], [.015, -.04, 0xd96fb4], [-.045, -.015, coral], [.055, -.025, gold]]) { p.paint(leafy); p.ball(x, .006, z, .016, .014, .016, 5, 3); p.paint(colour); p.ball(x, .024, z, .011, .009, .011, 5, 3) } }),
totem: shape((p) => { p.paint(wood, 'wood'); p.cone(0, -.02, 0, .026, .02, .28, 8); for (const [y, colour, r] of [[.07, teal, .034], [.14, gold, .03], [.21, coral, .033]]) { p.paint(colour); p.cone(0, y, 0, r, r, .04, 8) } p.paint(teal); p.box(0, .226, 0, .15, .018, .012); p.paint(gold, 'glow'); p.ball(0, .285, 0, .03, .03, .03, 8, 5) }),
bunting: shape((p) => {
for (const x of [-.19, .19]) rod(p, [x, -.02, 0], [x, .19, 0], .007)
p.paint(wood); p.box(0, .172, 0, .38, .005, .005); p.move('sway', .17)
for (const [i, colour] of [coral, gold, blue, pale, leafy].entries()) { p.paint(colour, 'cloth'); const x = -.14 + i * .07; p.vane([x - .028, .172, 0], [x + .028, .172, 0], [x + .026, .096, 0]); p.vane([x - .028, .172, 0], [x + .026, .096, 0], [x - .026, .096, 0]) }
p.move()
}),
glint: shape((p) => { p.paint(0xffe58a, 'glow'); for (const [x, y, z, s] of [[0, 0, 0, .05], [.13, -.07, .05, .026], [-.12, -.05, -.06, .022]]) for (const [w, h] of [[s, s * .24], [s * .24, s]]) { p.cone(x, y, z, w * .5, 0, h, 4); p.cone(x, y, z, w * .5, 0, -h, 4) } }),
hearthStones: shape((p) => { p.paint(0x9d968a, 'stone'); round(8, .065, (x, z) => p.ball(x, .004, z, .02, .016, .02, 5, 3)) }),
villager: waver(coral, strawDeep, false),
villagerBlue: waver(blue, straw, true),
villagerGreen: waver(leafy, coral, false),
villagerSeated: person((p) => { p.paint(teal, 'cloth'); p.cone(0, .072, 0, .026, .018, .026, 7) }, { tunic: 0xe4a85c, seated: true, swing: false, grip: [.05, .09, .024], off: [.05, .09, -.024] }),
logFire: shape((p) => { p.paint(0x5a3c26, 'wood'); for (let i = 0; i < 4; i++) p.at(0, .008, 0, i * .79, 1, () => p.box(0, 0, 0, .11, .018, .018)); p.move('sway', -.03); p.paint(0xf5792a, 'glow'); p.cone(0, .02, 0, .044, 0, .11, 6); p.paint(0xf59b3a, 'glow'); p.cone(.024, .02, .014, .024, 0, .072, 5); p.cone(-.024, .02, -.01, .022, 0, .066, 5); p.paint(0xffe08a, 'glow'); p.cone(0, .024, .012, .022, 0, .07, 5); p.move() }),
campGround: shape((p) => { p.paint(0x80603f); p.cone(0, -.035, 0, .22, .18, .048, 11) }),
charred: shape((p) => { p.paint(0x33261d); p.cone(0, -.035, 0, .19, .16, .052, 9); if (!p.step) return; p.paint(0x1d1714); for (let i = 0; i < 6; i++) p.ball(Math.cos(i * 2.4) * .13, .016, Math.sin(i * 2.4) * .13, .022, .012, .022, 5, 3) }),
palisade: shape((p) => {
for (let i = 0; i < 5; i++) { const x = -.1 + i * .05, high = .13 + [.02, .065, 0, .045, .03][i], z = (i % 2) * .016; p.paint(i % 2 ? stake : 0x4a3322, 'wood'); p.cone(x, -.05, z, .028, .024, high + .05, 5); p.paint(0xb08a5c, 'wood'); p.cone(x, high, z, .024, 0, .08, 5) }
p.paint(black, 'wood'); p.box(0, .07, .034, .28, .02, .014)
}),
stakes: shape((p) => { for (let i = 0; i < 5; i++) { const x = -.096 + i * .048, high = .12 + (i % 3) * .024; p.paint(i % 2 ? stake : 0x4a3524, 'wood'); p.box(x, -.05, (i % 2) * .012, .03, high + .05, .03); p.paint(0x8d6c48, 'wood'); p.cone(x, high, (i % 2) * .012, .02, 0, .075, 5) } p.paint(dark); p.box(0, .06, .026, .26, .016, .012) }),
chiefTent: shape((p) => {
ragged(p, .17, .27, [black, red, black, grime], 11)
p.paint(0x0c0807); p.face3([-.05, -.01, .166], [.05, -.01, .166], [0, .13, .1], [0, .4, 1])
for (const [x, z] of [[-.04, -.03], [.04, -.02], [0, .03]]) rod(p, [x * .1, .22, z * .1], [x * 1.3, .36, z * 1.3], .008, bone)
skull(p, 0, .165, .11, 1.5)
for (const side of [-1, 1]) rod(p, [side * .03, .185, .11], [side * .1, .23, .12], .009, bone)
}),
hideTent: shape((p) => {
ragged(p, .12, .17, [0xb89468, hide, 0xb89468, 0xcaa877, 0x8a6446], 9)
p.paint(0x0c0807); p.face3([-.035, -.01, .112], [.035, -.01, .112], [0, .085, .068], [0, .4, 1])
for (const [x, z] of [[-.036, -.024], [.036, .022], [0, .038]]) rod(p, [x * .1, .13, z * .1], [x, .23, z], .007, stake)
p.paint(red, 'cloth'); p.cone(0, .112, 0, .047, .03, .022, 8)
}),
watchTower: shape((p) => {
for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rod(p, [x * .09, -.03, z * .09], [x * .06, .29, z * .06], .014, stake)
if (p.step) for (const z of [-.076, .076]) { rod(p, [-.08, .05, z], [.07, .2, z], .007, grime); rod(p, [.08, .05, z], [-.07, .2, z], .007, grime) }
p.paint(grime, 'wood'); p.box(0, .28, 0, .18, .022, .18)
for (const [x, z, w, d] of [[0, .086, .18, .012], [0, -.086, .18, .012], [-.086, 0, .012, .18], [.086, 0, .012, .18]]) { p.paint(stake, 'wood'); p.box(x, .3, z, w, .055, d) }
for (const [x, z] of [[-.08, -.08], [.08, -.08], [-.08, .08], [.08, .08]]) rod(p, [x, .3, z], [x, .47, z], .009, stake)
for (const [i, side] of [[0, [0, 1]], [1, [1, 0]], [2, [0, -1]], [3, [-1, 0]]]) { const [a, b] = side, r = .13; p.paint(i % 2 ? black : red, 'cloth'); p.face3([a * r - b * r, .455, b * r + a * r], [a * r + b * r, .455, b * r - a * r], [0, .58, 0], [a, .6, b]) }
skull(p, 0, .6, 0, 1.3)
p.at(0, .3, .02, -Math.PI / 2, 1, () => figure(p, { tunic: red, legs: black, hair: black, swing: false, grip: [.05, .15, .02] }))
}),
raider: raider(0x4a2a20),
raiderRed: raider(0x8a2418),
redBanner: shape((p) => {
rod(p, [0, -.02, 0], [0, .38, 0], .01, stake); p.paint(stake, 'wood'); p.box(.072, .34, 0, .17, .012, .012)
p.move('flag', .01)
const cloth = (colour, points) => { p.paint(colour, 'cloth'); p.vane(...points.map(([x, y]) => [x, y, 0])) }
cloth(black, [[.01, .34], [.15, .34], [.01, .18]]); cloth(black, [[.15, .34], [.14, .15], [.01, .18]]); cloth(black, [[.01, .18], [.055, .18], [.02, .09]]); cloth(black, [[.06, .17], [.1, .165], [.085, .075]]); cloth(black, [[.1, .165], [.14, .15], [.135, .1]])
p.paint(red, 'cloth'); for (const z of [-.002, .002]) { p.vane([.012, .335, z], [.05, .335, z], [.138, .17, z]); p.vane([.012, .335, z], [.138, .17, z], [.1, .168, z]) }
p.paint(bone); for (const z of [-.006, .006]) p.ball(.078, .262, z, .025, .024, .004, 7, 4)
p.move(); skull(p, 0, .41, 0, 1.1)
}),
weapons: shape((p) => {
for (const x of [-.11, .11]) rod(p, [x, -.02, 0], [x, .12, 0], .01, stake)
rod(p, [-.12, .1, 0], [.12, .1, 0], .008, stake)
for (const [i, x] of [-.08, -.04, 0, .04, .08].entries()) { const top = .24 + (i % 2) * .03; rod(p, [x, -.02, .05], [x, top, -.02], .0055, grime); p.paint(steel); p.cone(x, top - .006, -.02, .018, 0, .056, 4) }
for (const x of [-.06, .06]) { p.paint(red); p.ball(x, .045, .05, .042, .042, .012, 9, 4); p.paint(bone); p.ball(x, .045, .062, .013, .013, .008, 5, 3) }
}),
cage: shape((p) => {
p.paint(stake, 'wood'); p.box(0, -.02, 0, .17, .034, .13); p.box(0, .15, 0, .18, .022, .14)
for (let i = 0; i < 5; i++) for (const z of [-.058, .058]) rod(p, [-.07 + i * .035, 0, z], [-.07 + i * .035, .155, z], .0065, grime)
for (const x of [-.07, .07]) rod(p, [x, 0, 0], [x, .155, 0], .0065, grime)
skull(p, -.02, .05, 0, 1)
}),
torchPost: shape((p) => { rod(p, [0, -.02, 0], [0, .2, 0], .013, stake); p.paint(dark); p.cone(0, .18, 0, .02, .034, .034, 6) }),
bones: shape((p) => { p.paint(bone); for (const [x, z, turn] of [[0, 0, .5], [.07, .03, 2.1], [-.03, .07, -.8]]) p.at(x, .006, z, turn, 1, () => { p.box(0, 0, 0, .085, .012, .012); for (const end of [-.044, .044]) p.ball(end, .006, 0, .012, .012, .012, 5, 3) }); skull(p, -.055, .03, -.03, 1) }),
skullHeap: shape((p) => { for (const [x, y, z] of [[-.05, .03, .02], [0, .03, .035], [.05, .03, .015], [-.022, .03, -.028], [.03, .03, -.03], [-.02, .072, .008], [.028, .07, 0], [.004, .11, .002]]) skull(p, x, y, z, 1.15) }),
skullPole: shape((p) => { rod(p, [0, -.02, 0], [0, .24, 0], .012, stake); skull(p, 0, .25, 0, 1); for (const side of [-1, 1]) rod(p, [side * .026, .276, 0], [side * .07, .32, 0], .008, bone); p.paint(red, 'cloth'); p.move('flag', .01); p.vane([0, .21, 0], [.06, .18, 0], [0, .13, 0]); p.move() }),
}
for (const form of Object.values(modelsSites)) form.whole = true
