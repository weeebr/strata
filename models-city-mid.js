import { lot, pole, columns, wheel } from './models-shapes.js'
import { block, door, opening, roof, walls, plinth, shade, chimney } from './models-parts-house.js'
import { sack, barrel, bush, banner, stairs, gem } from './models-city.js'

const stone = 0xd9ceb4, marble = 0xf0e8d6, rock = 0x968a74, oak = 0x74532f, ink = 0x3b2d22, tile = 0xb4603f, slate = 0x66788a, straw = 0xb89450, gold = 0xe0b44c, brick = 0xbd7a58, cream = 0xeadcbc, water = 0x5aa6c0

const lit = { fill: 0xffc45c, glow: true }
const row = (p, xs, y, z, w, h, nz = 1, options = lit) => { for (const x of xs) opening(p, x, y, z, w, h, 0, nz, options) }
const smoke = (p, x, y, z) => { p.paint(0xd9d6cf); for (let i = 0; i < 3; i++) p.ball(x + i * .016, y + i * .026, z, .013 + i * .005, .012 + i * .004, .013 + i * .005, 6, 3) }

const workshop = (p) => {
plinth(p, .25, .17, { colour: rock })
p.at(-.045, 0, -.022, 0, 1, () => { block(p, { w: .15, d: .1, h: .086, rise: .056, wall: brick, roof: 0x7a6448 }); row(p, [-.045, .045], .034, .05, .02, .032); p.paint(ink); p.box(0, .01, .05, .038, .058, .004); p.paint(0xff8a2a, 'glow'); p.box(0, .012, .052, .022, .022, .004) })
p.paint(rock, 'stone'); p.box(-.098, .06, -.05, .032, .14, .032); p.paint(ink); p.box(-.098, .2, -.05, .04, .01, .04); smoke(p, -.098, .22, -.05)
p.paint(oak); for (const x of [.048, .116]) for (const z of [-.06, .03]) p.box(x, 0, z, .007, .078, .007)
p.at(.082, 0, -.015, Math.PI / 2, 1, () => roof(p, .078, .11, .088, { rise: .034, colour: 0x8a6c42 }))
p.paint(0x6b6f74); p.box(.07, 0, .02, .026, .02, .018); p.paint(0x50555c); p.box(.07, .02, .02, .036, .011, .02)
wheel(p, .118, .034, .062, .032); wheel(p, -.108, .03, .07, .028)
p.paint(0x9c7443); for (let i = 0; i < 3; i++) p.box(.006 + i * .004, i * .009, .075, .07, .008, .014)
barrel(p, -.05, .06); barrel(p, -.022, .072, .012)
}

const bank = (p) => {
plinth(p, .23, .17, { colour: rock })
stairs(p, .074, .15, .032)
p.paint(stone, 'stone'); p.box(0, .008, 0, .226, .024, .166)
p.paint(cream, 'stone'); p.box(0, .032, -.022, .186, .1, .096); door(p, 0, .027, .034, .07)
row(p, [-.062, .062], .062, .027, .024, .042)
for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) p.paint(marble, 'stone'), p.cone(-.09 + i * .036, .032, .052, .0105, .0085, .1, 8)
for (const x of [-.026, .026]) p.cone(x, .032, .056, .0105, .0085, .1, 8)
p.paint(marble, 'stone'); p.box(0, .132, .008, .214, .022, .132)
p.paint(gold); p.box(0, .139, .0745, .09, .008, .002)
roof(p, .154, .196, .118, { rise: .034, colour: 0x4f8c82, wall: marble, over: [.006, 1.08] })
p.paint(gold); p.ball(0, .2, 0, .015, .015, .015, 8, 5); p.paint(0xd9c397); for (const x of [-.11, .11]) sack(p, x, .095, .015)
}

const watermill = (p) => {
p.paint(water, 'glow'); p.box(.096, -.06, 0, .064, .068, .27); p.paint(0xe6f4f8, 'glow'); for (const z of [-.07, .06]) p.box(.096, .004, z, .034, .006, .014)
p.paint(rock, 'stone'); for (const x of [.06, .132]) p.box(x, -.06, 0, .012, .082, .27)
p.at(-.036, 0, 0, 0, 1, () => { block(p, { w: .146, d: .12, h: .1, rise: .066, wall: 0xe9dfc2, roof: tile }); p.paint(rock, 'stone'); p.box(0, 0, 0, .15, .034, .124); door(p, -.03, .062, .032, .058); row(p, [.035], .046, .06, .024, .03); row(p, [-.03, .03], .042, -.06, .022, .03, -1); chimney(p, -.038, .14, -.02) })
p.move('rotor', .072); p.paint(oak); const rim = (i, r) => [.072 + Math.cos(i / 12 * Math.PI * 2) * r, Math.sin(i / 12 * Math.PI * 2) * r]
for (const x of [.078, .112]) p.tube(Array.from({ length: 13 }, (_, i) => [x, ...rim(i, .08), .0065]), 4)
for (let i = 0; i < 12; i++) { p.paint(0x8a6238); p.tube([[.095, .072, 0, .005], [.095, ...rim(i, .084), .005]], 4); p.paint(0xb08a54); p.tube([[.074, ...rim(i, .088), .007], [.116, ...rim(i, .088), .007]], 4) }
p.paint(ink); p.tube([[.036, .072, 0, .009], [.124, .072, 0, .009]], 6); p.move()
sack(p, -.1, .085); sack(p, -.074, .093, .014); barrel(p, -.01, .085)
}

const lighthouse = (p) => {
p.paint(0x7d776c, 'stone'); p.cone(0, -.09, 0, .096, .08, .1, 10); p.paint(stone, 'stone'); p.cone(0, .01, 0, .062, .056, .016, 8)
const bands = [[.026, .052, .044, marble], [.092, .044, .038, 0xb8503a], [.152, .038, .033, marble]]
for (const [y, low, high, colour] of bands) { p.paint(colour, 'stone'); p.cone(0, y, 0, low, high, .066, 10) }
p.paint(rock, 'stone'); p.cone(0, .218, 0, .048, .048, .012, 10); p.paint(ink); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.box(Math.cos(a) * .028, .23, Math.sin(a) * .028, .006, .04, .006) }
p.paint(0xffd060, 'glow'); p.ball(0, .25, 0, .018, .022, .018, 8, 5); p.paint(tile, 'roof'); p.cone(0, .27, 0, .044, 0, .044, 10); p.paint(gold); p.ball(0, .318, 0, .007, .007, .007, 5, 3)
p.paint(ink); p.pane(0, .02, .0545, .022, .04, 0, 1); p.pane(0, .11, .0425, .012, .022, 0, 1)
p.at(.07, 0, .03, 0, 1, () => { block(p, { w: .062, d: .05, h: .046, rise: .028, wall: cream, roof: tile }); row(p, [0], .016, .025, .016, .02) })
barrel(p, -.07, .05)
}

const stable = (p) => {
plinth(p, .25, .18, { colour: 0x9c8462 })
p.at(0, 0, -.045, 0, 1, () => { block(p, { w: .2, d: .08, h: .072, rise: .05, wall: 0xb08456, roof: straw, kind: 'thatch' }); for (const x of [-.066, 0, .066]) { p.paint(ink); p.pane(x, .008, .0412, .038, .052, 0, 1); p.paint(0x9c6a42); p.pane(x, .008, .0422, .034, .022, 0, 1) } })
p.paint(oak); for (const x of [-.118, -.06, 0, .06, .118]) p.box(x, 0, .082, .007, .034, .007); for (const x of [-.118, .118]) p.box(x, 0, .034, .007, .034, .007)
for (const y of [.014, .028]) { p.box(0, y, .082, .24, .005, .005); for (const x of [-.118, .118]) p.box(x, y, .034, .005, .005, .096) }
for (const [x, z, coat] of [[-.05, .036, 0x8a5a36], [.052, .044, 0xd9ccb0]]) { p.paint(coat); p.ball(x, .037, z, .026, .017, .015, 8, 5); p.tube([[x + .018, .042, z, .009], [x + .033, .066, z, .006]], 5); p.ball(x + .04, .066, z, .012, .008, .007, 6, 3); for (const i of [-1, 1]) for (const k of [-1, 1]) p.box(x + i * .015, 0, z + k * .007, .006, .028, .006); p.paint(ink); p.tube([[x - .025, .042, z, .004], [x - .034, .016, z, .002]], 4) }
p.paint(0xd9b95a); p.cone(.096, 0, .058, .022, .018, .022, 9); p.cone(.096, .022, .058, .018, 0, .018, 9)
}

const school = (p) => {
plinth(p, .28, .18, { colour: rock })
p.at(0, 0, -.032, 0, 1, () => { block(p, { w: .23, d: .072, h: .11, rise: .044, wall: brick, roof: slate }); for (const y of [.022, .07]) row(p, [-.092, -.06, -.032, .032, .06, .092], y, .036, .018, .028) })
p.paint(cream, 'stone'); p.box(0, 0, .012, .044, .128, .028); door(p, 0, .026, .026, .05); p.paint(marble, 'stone'); p.face3([-.028, .128, .028], [.028, .128, .028], [0, .162, .028], [0, 0, 1]); p.paint(ink); p.pane(0, .09, .0265, .018, .018, 0, 1)
p.paint(marble, 'stone'); for (const x of [-.014, .014]) p.box(x, .15, -.032, .005, .036, .005); p.paint(gold); p.ball(0, .168, -.032, .009, .01, .009, 6, 4); p.paint(slate, 'roof'); p.cone(0, .186, -.032, .024, 0, .026, 4)
banner(p, -.11, .07, .14); for (const x of [.08, .116]) bush(p, x, .062, .02); bush(p, -.07, .066, .016)
}

export const modelsCityMid = Object.fromEntries(Object.entries({ workshop, bank, watermill, lighthouse, stable, school }).map(([name, draw]) => [name, lot(draw)]))
