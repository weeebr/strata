import { lot, pole, columns } from './models-shapes.js'
import { block, door, opening, roof, walls, plinth, shade } from './models-parts-house.js'

const stone = 0xd9ceb4, marble = 0xf0e8d6, rock = 0x968a74, oak = 0x74532f, ink = 0x3b2d22, tile = 0xb4603f, slate = 0x66788a, straw = 0xb89450, gold = 0xe0b44c, leaf = 0x5b7d38

export const sack = (p, x, z, r = .016, y = 0) => { p.paint(0xd9c397); p.ball(x, y + r * .9, z, r, r * 1.1, r, 6, 4); p.paint(0x9c7a4c); p.cone(x, y + r * 1.75, z, r * .4, r * .15, r * .5, 5) }
export const barrel = (p, x, z, r = .014) => { p.paint(0x8a6238); p.cone(x, 0, z, r, r, r * 2.4, 8); p.paint(ink); for (const y of [.5, 1.8]) p.cone(x, r * y, z, r * 1.04, r * 1.04, r * .22, 8) }
export const bush = (p, x, z, r = .018) => { p.paint(leaf, 'leaf'); p.ball(x, r * .75, z, r, r * .9, r, 7, 4); p.paint(0x74994a, 'leaf'); p.ball(x + r * .35, r * 1.35, z - r * .2, r * .6, r * .55, r * .6, 6, 3) }
export const banner = (p, x, z, tall = .14, y = 0) => { pole(p, [x, y, z], [x, y + tall, z], .0045, oak); p.paint(gold); p.ball(x, y + tall + .004, z, .007, .007, .007, 6, 4); p.paint(0xffffff, 'owner'); p.box(x + .019, y + tall * .5, z, .032, tall * .46, .006) }
export const stairs = (p, z, w, high, count = 3) => { for (let i = 0; i < count; i++) { p.paint(i % 2 ? shade(stone, .93) : stone, 'stone'); p.box(0, -.03, z + (count - i) * .009, w - (count - 1 - i) * .006, .03 + (i + 1) * high / count, .018) } }
export const gem = (p, x, y, z, r, colour) => { p.paint(colour, 'stone'); p.cone(x, y, z, r, r, r * .3, 8); p.paint(colour, 'roof'); p.ball(x, y + r * .4, z, r, r * .92, r, 10, 6); p.paint(gold); p.cone(x, y + r * 1.25, z, r * .14, 0, r * .7, 5) }
const awning = (p, x, z, w, d, y, colour) => {
for (const i of [-1, 1]) for (const k of [-1, 1]) pole(p, [x + i * w * .46, 0, z + k * d * .42], [x + i * w * .46, y + (k < 0 ? .016 : 0), z + k * d * .42], .0028, oak)
const strips = p.step ? 5 : 1
for (let i = 0; i < strips; i++) {
const a = x - w / 2 + i * w / strips, b = a + w / strips, high = [a, y + .022, z - d / 2], far = [b, y + .022, z - d / 2], low = [a, y, z + d / 2], near = [b, y, z + d / 2]
p.paint(i % 2 ? marble : colour); p.face3(high, far, near, [0, 1, .4]); p.face3(high, near, low, [0, 1, .4])
p.paint(i % 2 ? colour : marble); p.face3(low, near, [(a + b) / 2, y - .014, z + d / 2], [0, 0, 1])
}
}
const stall = (p, x, z, turn, colour, goods) => p.at(x, 0, z, turn, 1, () => {
p.paint(oak); p.box(0, 0, .012, .066, .026, .026); p.paint(0xa8804f); p.box(0, .026, .012, .07, .005, .03)
if (p.step) for (let i = 0; i < 4; i++) { p.paint(goods[i % goods.length]); p.ball(-.024 + i * .016, .036, .012 + (i % 2) * .006, .0085, .008, .0085, 6, 3) }
awning(p, 0, 0, .082, .064, .066, colour)
})

const storehouse = (p) => {
p.paint(rock, 'stone'); for (const x of [-.07, 0, .07]) for (const z of [-.04, .04]) { p.cone(x - .012, -.06, z, .011, .009, .085, 6); p.cone(x - .012, .024, z, .019, .017, .008, 7) }
p.paint(oak); p.box(-.012, .032, 0, .19, .012, .122)
walls(p, .166, .128, .096, { wall: 0xc99c5e, x: -.012, kind: 'plain' })
if (p.step) { p.paint(0x9c7443); for (let i = 0; i < 9; i++) for (const k of [-1, 1]) p.box(-.092 + i * .02, .044, k * .0485, .004, .074, .003) }
p.at(-.012, 0, 0, 0, 1, () => roof(p, .128, .172, .1, { rise: .07, colour: straw, wall: 0xc99c5e, kind: 'thatch' }))
p.paint(ink); p.box(-.012, .044, .049, .04, .058, .004)
p.paint(0x9c7443); p.face3([-.034, .044, .052], [.01, .044, .052], [.01, .002, .112], [0, 1, 1]); p.face3([-.034, .044, .052], [.01, .002, .112], [-.034, .002, .112], [0, 1, 1])
p.paint(0xd8c7a2, 'stone'); p.cone(.108, -.03, -.015, .038, .036, .15, 10); p.paint(oak); for (const y of [.035, .085]) p.cone(.108, y, -.015, .039, .039, .007, 10)
p.paint(shade(straw, .66), 'roof'); p.cone(.108, .112, -.015, .052, .05, .009, 10); p.paint(straw, 'roof'); p.cone(.108, .121, -.015, .052, 0, .058, 10); p.paint(gold); p.ball(.108, .182, -.015, .006, .006, .006, 5, 3)
sack(p, .045, .085); sack(p, .073, .072, .015); sack(p, .06, .08, .013, .022); barrel(p, -.102, .072); barrel(p, .108, .048)
}

const hall = (p) => {
plinth(p, .27, .17, { colour: rock, over: .014 })
p.paint(stone, 'stone'); p.box(0, .008, 0, .272, .014, .172)
p.paint(0xeadcbc, 'stone'); p.box(0, .022, -.03, .23, .09, .08)
for (const x of [-.076, .076]) opening(p, x, .042, .01, .022, .044, 0, 1, { fill: 0xffc45c, glow: true })
door(p, 0, .016, .034, .07)
for (let i = 0; i < 8; i++) p.paint(marble, 'stone'), p.cone(-.112 + i * .032, .022, .052, .0095, .008, .092, 8)
p.paint(marble, 'stone'); p.box(0, .114, .008, .256, .022, .122)
p.paint(shade(stone, .9), 'stone'); p.box(0, .136, .008, .264, .008, .13)
p.paint(slate, 'roof'); for (const k of [-1, 1]) { p.face3([-.128, .144, .008 + k * .062], [.128, .144, .008 + k * .062], [.09, .17, .008], [0, 1, k]); p.face3([-.128, .144, .008 + k * .062], [.09, .17, .008], [-.09, .17, .008], [0, 1, k]) }
for (const i of [-1, 1]) p.face3([i * .128, .144, -.054], [i * .128, .144, .07], [i * .09, .17, .008], [i, 1, 0])
p.paint(marble, 'stone'); p.box(0, .136, .07, .074, .046, .012); p.paint(gold); p.box(-.017, .147, .0775, .03, .024, .003); p.box(.017, .147, .0775, .03, .024, .003)
p.paint(ink); p.box(0, .147, .0782, .004, .024, .003); for (let i = 0; i < 3; i++) for (const x of [-.017, .017]) p.box(x, .152 + i * .006, .0792, .02, .0018, .001)
p.paint(gold); for (const x of [-.122, .122]) { p.cone(x, .144, .064, .008, .004, .02, 6); p.ball(x, .17, .064, .007, .007, .007, 6, 4) }
stairs(p, .07, .2, .022)
p.paint(0x8a6238); p.box(.098, 0, .104, .044, .026, .022); for (let i = 0; i < 3; i++) { p.paint(0xf0e4c8); p.tube([[.082 + i * .002, .032 + (i % 2) * .009, .104 - i % 2 * .004, .006], [.114 - i * .002, .032 + (i % 2) * .009, .104, .006]], 6, true, true) }
bush(p, -.112, .1)
}

const market = (p) => p.at(0, 0, 0, 0, 1.24, () => {
p.paint(0xc8b48c, 'stone'); p.cone(0, -.04, 0, .142, .138, .044, 12)
stall(p, -.072, -.05, .3, 0xc0503a, [0xd8462f, 0xe8a23a]); stall(p, .072, -.05, -.3, 0x3f7f9c, [0x6e8c3e, 0xe8c84a])
stall(p, -.088, .045, .75, 0xd8a13a, [0x8c5a3a, 0xd9c397]); stall(p, .088, .045, -.75, 0x5c8a4a, [0xc77fc0, 0xd8462f])
p.paint(stone, 'stone'); p.cone(0, 0, .01, .032, .028, .016, 8); p.cone(0, .016, .01, .011, .009, .08, 6)
p.paint(tile, 'roof'); p.cone(0, .09, .01, .034, 0, .036, 8); p.paint(gold); p.ball(0, .128, .01, .007, .007, .007, 5, 3)
barrel(p, -.022, .092); barrel(p, .004, .104, .012); sack(p, .034, .088); sack(p, .052, .1, .012); banner(p, 0, -.096, .15)
})

const barracks = (p) => {
p.paint(0xbfa57c, 'stone'); p.box(0, -.06, .008, .28, .064, .19)
p.at(-.022, 0, -.046, 0, 1, () => {
block(p, { w: .196, d: .072, h: .074, rise: .046, wall: 0xd9c8a4, roof: 0x9c4636 })
door(p, 0, .036, .032, .052)
for (const x of [-.072, -.042, .042, .072]) opening(p, x, .03, .036, .016, .026, 0, 1)
})
p.paint(rock, 'stone'); p.box(.106, -.02, -.044, .056, .15, .056); p.paint(stone, 'stone'); p.box(.106, .13, -.044, .068, .022, .068)
for (const i of [-1, 1]) for (const k of [-1, 1]) { p.paint(stone, 'stone'); p.box(.106 + i * .027, .152, -.044 + k * .027, .016, .018, .016) }
p.paint(ink); p.pane(.106, .07, -.015, .01, .028, 0, 1); banner(p, .106, -.044, .09, .152)
p.paint(rock, 'stone'); for (const x of [-.135, .135]) p.box(x, 0, .044, .01, .03, .108); for (const x of [-.082, .082]) p.box(x, 0, .1, .11, .03, .01)
for (const x of [-.086, -.04]) { pole(p, [x - .018, 0, .046], [x - .018, .048, .046], .0028, oak); pole(p, [x + .018, 0, .046], [x + .018, .048, .046], .0028, oak); pole(p, [x - .022, .042, .046], [x + .022, .042, .046], .0025, oak); if (p.step) for (let i = -1; i <= 1; i++) { pole(p, [x + i * .012, 0, .062], [x + i * .012, .085, .04], .002, 0x8a6a48); p.paint(0xc9ced2); p.cone(x + i * .012, .082, .041, .0045, 0, .016, 4) } }
for (const x of [.04, .084]) { pole(p, [x, 0, .056], [x, .056, .056], .0038, oak); pole(p, [x - .017, .04, .056], [x + .017, .04, .056], .0028, oak); p.paint(0xc9a56a); p.ball(x, .064, .056, .011, .012, .011, 6, 4); p.paint(0xffffff, 'owner'); p.cone(x, .018, .06, .012, .009, .026, 7) }
}

const obelisk = (p) => {
for (const [w, y, c] of [[.17, -.03, 0x9d9280], [.128, .014, 0xbfb39a], [.09, .038, stone]]) { p.paint(c, 'stone'); p.box(0, y - .02, 0, w, .044, w) }
p.paint(marble, 'stone'); p.box(0, .062, 0, .058, .03, .058); p.box(0, .092, 0, .048, .22, .048, .62)
p.paint(shade(marble, .86), 'stone'); p.box(0, .088, 0, .054, .009, .054)
if (p.step) { p.paint(0xa8843c); for (const y of [.12, .165, .21]) p.pane(0, y, .0243 - (y - .092) * .042, .014, .024, 0, 1) }
p.paint(gold, 'glow'); p.cone(0, .312, 0, .022, 0, .05, 4)
for (const x of [-.074, .074]) { banner(p, x, .062, .13, .012); p.paint(0x8a6a3c); p.cone(x, .012, -.068, .011, .018, .036, 7); p.paint(0xffa53b, 'glow'); p.cone(x, .048, -.068, .012, 0, .028, 6) }
stairs(p, .072, .07, .038); for (const x of [-.1, .1]) { bush(p, x, .012, .019); bush(p, x * .8, .095, .014) }
}

const shrine = (p) => {
p.paint(rock, 'stone'); p.cone(0, -.05, 0, .1, .094, .066, 8); p.paint(stone, 'stone'); p.cone(0, .016, 0, .076, .074, .014, 8)
for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .52; p.paint(marble, 'stone'); p.cone(Math.cos(a) * .058, .03, Math.sin(a) * .058, .0075, .0065, .082, 7) }
p.paint(stone, 'stone'); p.cone(0, .112, 0, .07, .072, .012, 8); gem(p, 0, .124, 0, .062, tile)
p.paint(rock, 'stone'); p.box(0, .03, -.008, .03, .026, .03); p.paint(gold); p.cone(0, .056, -.008, .011, .006, .03, 6); p.ball(0, .093, -.008, .008, .009, .008, 6, 4)
p.paint(0xffa53b, 'glow'); p.ball(0, .044, .03, .008, .012, .008, 5, 3)
stairs(p, .068, .05, .028); for (const x of [-.11, .11]) { bush(p, x, .02, .022); banner(p, x * .78, .07, .11) }
}

const temple = (p) => {
plinth(p, .23, .17, { colour: rock, over: .02 })
p.paint(stone, 'stone'); p.box(0, .008, 0, .236, .014, .176); p.box(0, .022, 0, .216, .012, .156)
p.paint(0xe6d2ac, 'stone'); p.box(0, .034, -.012, .136, .086, .082); door(p, 0, .03, .032, .068)
for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { p.paint(marble, 'stone'); p.cone(-.095 + i * .038, .034, k * .062, .0095, .008, .09, 7) }
for (const x of [-.095, .095]) p.cone(x, .034, 0, .0095, .008, .09, 7)
p.paint(marble, 'stone'); p.box(0, .124, 0, .218, .016, .15)
roof(p, .14, .206, .136, { rise: .052, colour: tile, wall: marble, over: [.008, 1.14] })
p.paint(gold); for (const x of [-.11, .11]) { p.pane(x, .145, 0, .02, .02, Math.sign(x), 0); p.cone(x, .19, 0, .007, 0, .026, 5) }
stairs(p, .08, .12, .034); p.paint(rock, 'stone'); p.box(.092, 0, .112, .028, .028, .026); p.paint(0xffa53b, 'glow'); p.cone(.092, .028, .112, .011, 0, .03, 6); bush(p, -.11, .108, .016)
}

export const modelsCity = Object.fromEntries(Object.entries({ storehouse, hall, market, barracks, obelisk, shrine, temple }).map(([name, draw]) => [name, lot(draw)]))
