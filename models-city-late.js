import { lot, pole } from './models-shapes.js'
import { block, door, opening, shade } from './models-parts-house.js'
import { barrel, bush, banner } from './models-city.js'

const white = 0xe8e8e2, concrete = 0xb6b2a6, rock = 0x8f897c, steel = 0x8d979e, dark = 0x3a3d42, glass = 0x5f93ad, slate = 0x66788a, tile = 0xb4603f, gold = 0xe0b44c, brick = 0xbd7a58, cream = 0xeadcbc, grass = 0x7f9e48

const yard = (p, w, d, colour = concrete) => { p.paint(rock, 'stone'); p.box(0, -.08, 0, w, .088, d); p.paint(colour); p.box(0, .008, 0, w - .016, .004, d - .016) }
const glazed = (p, x, z, w, h, d, { wall = white, bands = 1, cap = steel } = {}) => {
p.paint(wall, 'stone'); p.box(x, .01, z, w, h, d)
p.paint(glass); for (let i = 0; i < bands; i++) { const y = .022 + i * (h - .012) / bands, tall = h / bands * .45; for (const k of [-1, 1]) { p.pane(x, y, z + k * (d / 2 + .0012), w * .9, tall, 0, k); p.pane(x + k * (w / 2 + .0012), y, z, d * .8, tall, k, 0) } }
if (p.step > 1) { p.paint(dark); for (let i = 1; i < 6; i++) p.pane(x - w * .45 + i * w * .15, .016, z + d / 2 + .0016, .0022, h - .012, 0, 1) }
p.paint(cap, 'roof'); p.box(x, h + .01, z, w + .01, .01, d + .01)
}
const drum = (p, x, z, r, h, colour = white) => { p.paint(colour, 'stone'); p.cone(x, .008, z, r, r, h, 12); p.paint(shade(colour, .78)); p.cone(x, h * .6, z, r * 1.02, r * 1.02, .006, 12); p.paint(steel, 'roof'); p.cone(x, h + .008, z, r * 1.04, r * .2, r * .34, 12) }
const dish = (p, x, y, z, r) => { p.paint(steel); p.cone(x, y - .03, z, .007, .005, .03, 6); p.paint(white, 'stone'); p.cone(x, y, z, r * .3, r, r * .42, 12); pole(p, [x, y + r * .1, z], [x + r * .3, y + r * .9, z + r * .2], .002, dark); p.paint(0xc8503a, 'glow'); p.ball(x + r * .3, y + r * .9, z + r * .2, .005, .005, .005, 5, 3) }
const car = (p, x, z, turn, colour) => p.at(x, .012, z, turn, 1, () => { p.paint(colour); p.box(0, .004, 0, .03, .01, .016); p.paint(glass); p.box(-.002, .014, 0, .016, .008, .014, .8); p.paint(dark); for (const i of [-1, 1]) p.box(i * .009, 0, 0, .007, .007, .018) })
const plane = (p, x, y, z, turn, s = 1) => p.at(x, y, z, turn, s, () => { p.paint(white); p.tube([[-.045, .016, 0, .003], [-.02, .017, 0, .009], [.03, .017, 0, .009], [.046, .015, 0, .002]], 8); p.paint(steel); p.box(.004, .014, 0, .02, .004, .096); p.box(-.036, .016, 0, .012, .003, .036); p.paint(0xffffff, 'owner'); p.box(-.038, .018, 0, .014, .022, .003) })
const tree = (p, x, z, r = .02) => { p.paint(0x6e5338); p.cone(x, 0, z, .004, .003, r * 1.4, 5); p.paint(0x5f8a3a, 'leaf'); p.ball(x, r * 2, z, r, r * 1.05, r, 7, 5) }
const vault = (p, x, z, w, high, deep, tones) => {
for (let i = 0; i < 7; i++) {
const b = i / 7 * Math.PI, c = (i + 1) / 7 * Math.PI, a = (b + c) / 2, front = z + deep / 2, back = z - deep / 2, at = (t, zz) => [x + Math.cos(t) * w, .012 + Math.sin(t) * high, zz]
p.paint(tones[i % 2], 'roof'); p.face3(at(b, front), at(c, front), at(c, back), [Math.cos(a), Math.sin(a), 0]); p.face3(at(b, front), at(c, back), at(b, back), [Math.cos(a), Math.sin(a), 0])
p.paint(dark); p.face3([x, .012, front - .004], at(b, front - .004), at(c, front - .004), [0, 0, 1]); p.paint(white); p.tube([[...at(b, front), .004], [...at(c, front), .004]], 4)
}
}

const lab = (p) => {
yard(p, .28, .2); glazed(p, -.05, -.02, .14, .1, .1, { bands: 2 }); p.paint(steel); for (let i = 0; i < 3; i++) p.box(-.1 + i * .03, .12, -.02, .018, .012, .022)
p.paint(white, 'stone'); p.cone(.082, .008, .01, .056, .056, .07, 14); p.paint(steel); p.cone(.082, .06, .01, .058, .058, .008, 14); p.paint(white, 'roof'); p.ball(.082, .078, .01, .054, .048, .054, 14, 8); p.paint(glass, 'glow'); p.box(.082, .11, .042, .014, .022, .03)
p.paint(dark); p.box(-.05, .01, .031, .03, .04, .004); bush(p, -.118, .066); bush(p, -.09, .074, .014); car(p, .02, .072, .2, 0xc8503a)
}
const mast = (p) => {
yard(p, .22, .18); glazed(p, -.055, .01, .09, .055, .09, { cap: slate }); dish(p, -.075, .1, -.01, .026)
for (const i of [-1, 1]) for (const k of [-1, 1]) pole(p, [.045 + i * .036, 0, k * .036], [.045 + i * .006, .3, k * .006], .0032, steel)
for (let n = 1; n < 6; n++) { const y = n * .05, r = .036 - n * .005; p.paint(n % 2 ? 0xc8503a : white); for (const k of [-1, 1]) { p.box(.045, y, k * r, r * 2, .005, .004); p.box(.045 + k * r, y, 0, .004, .005, r * 2) } }
pole(p, [.045, .3, 0], [.045, .36, 0], .003, white); p.paint(0xff5a3a, 'glow'); p.ball(.045, .366, 0, .008, .008, .008, 6, 4); car(p, -.02, .068, 0, 0x3f7f9c)
}
const laser = (p) => {
yard(p, .2, .2); p.paint(concrete, 'stone'); p.cone(0, .008, 0, .088, .072, .046, 8); p.paint(steel); p.cone(0, .054, 0, .06, .056, .014, 12)
p.paint(white, 'roof'); p.ball(0, .076, 0, .05, .042, .05, 14, 7); p.paint(dark); p.tube([[0, .092, .02, .016], [0, .156, .09, .012]], 10); p.paint(0xff4a3a, 'glow'); p.ball(0, .159, .093, .011, .011, .011, 8, 5); p.pane(0, .025, .083, .06, .007, 0, 1)
for (const x of [-.082, .082]) { p.paint(steel); p.box(x, .008, -.07, .024, .04, .024); p.paint(0x6fd0ff, 'glow'); p.box(x, .048, -.07, .012, .01, .012) }
banner(p, -.085, .07, .11)
}
const refinery = (p) => {
yard(p, .3, .22, 0x8c8578); drum(p, -.085, -.035, .046, .075); drum(p, -.02, .05, .038, .058)
for (const [x, h, r] of [[.075, .22, .017], [.112, .15, .013]]) { p.paint(steel, 'stone'); p.cone(x, .008, -.035, r * 1.2, r, h, 10); p.paint(dark); for (const y of [.4, .68, .95]) p.cone(x, h * y, -.035, r * 1.35, r * 1.35, .006, 10) }
p.paint(0xff8a2a, 'glow'); p.cone(.075, .23, -.035, .015, 0, .05, 7); p.paint(0xffd24a, 'glow'); p.cone(.075, .23, -.035, .008, 0, .034, 6)
p.paint(0xc9972f); for (const [a, b] of [[[-.085, .02, .012], [.075, .02, .012]], [[.075, .02, .012], [.075, .02, -.035]], [[-.02, .03, .012], [-.02, .03, .05]]]) p.tube([[...a, .0065], [...b, .0065]], 6)
p.at(.085, 0, .066, 0, 1, () => glazed(p, 0, 0, .07, .032, .046, { wall: cream, cap: tile })); barrel(p, -.12, .06); barrel(p, -.1, .078)
}
const foodMarket = (p) => {
yard(p, .28, .2, 0xc8b48c); p.paint(cream, 'stone'); p.box(0, .01, -.04, .22, .06, .07)
p.paint(glass); for (let i = -1; i <= 1; i++) p.pane(i * .07, .018, -.0038, .046, .036, 0, 1)
p.paint(0x4f8c82, 'roof'); for (let i = 0; i < 4; i++) p.tube([[-.0825 + i * .055, .07, -.078, .0275, .026], [-.0825 + i * .055, .07, -.002, .0275, .026]], 10, true, true)
for (let i = 0; i < 10; i++) { p.paint(i % 2 ? white : 0xc0503a); const a = -.11 + i * .022, b = a + .022; p.face3([a, .056, -.004], [b, .056, -.004], [b, .04, .028], [0, 1, .5]); p.face3([a, .056, -.004], [b, .04, .028], [a, .04, .028], [0, 1, .5]) }
for (const [k, x] of [-.078, -.026, .026, .078].entries()) { p.paint(0x9c7443); p.box(x, .012, .05, .036, .018, .026); for (let i = 0; i < 3; i++) { p.paint([0xd8462f, 0xe8a23a, 0x6e8c3e, 0xc77fc0][(i + k) % 4]); p.ball(x - .011 + i * .011, .036, .05, .0075, .007, .0075, 6, 3) } }
car(p, .1, .078, -.3, 0x3f7f9c)
}
const warCollege = (p) => {
yard(p, .28, .21, 0xbcae92); p.at(0, 0, -.045, 0, 1, () => { block(p, { w: .2, d: .074, h: .098, rise: .042, wall: brick, roof: slate }); for (const y of [.024, .062]) for (const x of [-.075, -.048, .048, .075]) opening(p, x, y, .037, .016, .026, 0, 1, { fill: 0xffc45c, glow: true }) })
p.paint(cream, 'stone'); p.box(0, .01, -.002, .056, .11, .02); door(p, 0, .009, .026, .05); p.paint(cream, 'stone'); p.face3([-.036, .12, .009], [.036, .12, .009], [0, .158, .009], [0, 0, 1])
for (const x of [-.022, .022]) p.cone(x, .012, .016, .007, .006, .106, 7); p.paint(gold); p.ball(0, .132, .01, .008, .008, .004, 7, 4)
for (const x of [-.115, .115]) banner(p, x, -.02, .17); p.paint(0x55603a); p.tube([[-.06, .024, .06, .008], [-.09, .034, .066, .006]], 8); p.paint(dark); for (const z of [.052, .072]) p.ball(-.056, .018, z, .01, .01, .004, 7, 4)
for (const x of [.055, .09]) tree(p, x, .062, .018)
}
const dataCentre = (p) => {
yard(p, .28, .2)
for (const z of [-.045, .042]) { p.paint(white, 'stone'); p.box(-.012, .01, z, .2, .058, .056); p.paint(dark); p.box(-.012, .068, z, .208, .008, .064); p.paint(0x55c8e8, 'glow'); for (let i = 0; i < 8; i++) p.pane(-.096 + i * .024, .022, z + .0292, .005, .036, 0, 1); for (let i = 0; i < 4; i++) { p.paint(steel); p.cone(-.078 + i * .044, .076, z, .015, .015, .012, 10); p.paint(dark); p.cone(-.078 + i * .044, .087, z, .011, .011, .002, 10) } }
drum(p, .115, -.04, .02, .07); p.paint(steel); p.box(.115, .01, .04, .03, .03, .05)
}
const airfield = (p) => {
yard(p, .34, .23, grass); p.paint(0x55565a); p.box(0, .012, .055, .33, .003, .07); p.paint(white); for (let i = 0; i < 6; i++) p.box(-.13 + i * .052, .015, .055, .026, .001, .005)
vault(p, -.08, -.056, .058, .056, .075, [0x7d875c, 0x8a9468])
p.paint(cream, 'stone'); p.box(.09, .01, -.06, .03, .11, .03); p.paint(glass, 'glow'); p.box(.09, .12, -.06, .048, .024, .048); p.paint(tile, 'roof'); p.cone(.09, .144, -.06, .042, 0, .026, 4)
plane(p, .04, .012, .055, 0, 1.1); plane(p, -.072, .012, .006, -1.57, .85)
pole(p, [.14, 0, -.02], [.14, .08, -.02], .0028, steel); p.paint(0xff8a3a); p.tube([[.14, .078, -.02, .008], [.17, .07, -.02, .003]], 6)
}
const hangar = (p) => {
yard(p, .32, .22); for (const [x, z] of [[-.075, -.04], [.07, -.055]]) vault(p, x, z, .064, .062, .092, [0xaab2b9, 0xc3cacf])
plane(p, -.075, .012, .045, -1.57, 1.05); plane(p, .07, .012, .06, -1.9, .9); barrel(p, .13, .03); car(p, -.002, .08, .1, 0xe0b04a)
}

export const modelsCityLate = Object.fromEntries(Object.entries({ lab, mast, laser, refinery, foodMarket, warCollege, dataCentre, airfield, hangar }).map(([name, draw]) => [name, lot(draw)]))
