import { lot, pole, columns } from './models-shapes.js'
import { opening, roof, shade } from './models-parts-house.js'
import { bush, banner, barrel, gem, stairs } from './models-city.js'

const stone = 0xd9ceb4, marble = 0xf0e8d6, rock = 0x968a74, ink = 0x3b2d22, tile = 0xb4603f, slate = 0x66788a, gold = 0xe0b44c, cream = 0xeadcbc, water = 0x5aa6c0, grass = 0x7f9e48, white = 0xeeeee8, dark = 0x3a3d42

const lit = { fill: 0xffc45c, glow: true }
const floor = (p, w, d, colour = stone) => { p.paint(rock, 'stone'); p.box(0, -.08, 0, w, .088, d); p.paint(colour); p.box(0, .008, 0, w - .016, .004, d - .016) }
const tree = (p, x, z, r = .022) => { p.paint(0x6e5338); p.cone(x, 0, z, .004, .003, r * 1.4, 5); p.paint(0x5f8a3a, 'leaf'); p.ball(x, r * 2, z, r, r * 1.05, r, 7, 5) }
const round = (p, x, z, r, y, h, n, colour, rz = r) => { p.paint(colour, 'stone'); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, at = (t, up) => [x + Math.cos(t) * r, up, z + Math.sin(t) * rz], out = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)]; p.face3(at(a, y), at(b, y), at(b, y + h), out); p.face3(at(a, y), at(b, y + h), at(a, y + h), out) } }

const museum = (p) => {
floor(p, .28, .21, 0xbfb298)
p.paint(cream, 'stone'); p.box(0, .012, -.035, .24, .096, .086); for (const x of [-.096, -.066, .066, .096]) opening(p, x, .036, .008, .016, .048, 0, 1, lit)
p.paint(marble, 'stone'); p.box(0, .012, .006, .1, .1, .03); for (let i = 0; i < 4; i++) p.cone(-.042 + i * .028, .012, .034, .0085, .0072, .094, 8)
p.box(0, .106, .012, .112, .014, .058); p.face3([-.056, .12, .041], [.056, .12, .041], [0, .154, .041], [0, 0, 1]); p.paint(slate, 'roof'); for (const k of [-1, 1]) { p.face3([k * .06, .12, .044], [0, .156, .044], [0, .156, -.03], [k, 1, 0]); p.face3([k * .06, .12, .044], [0, .156, -.03], [k * .06, .12, -.03], [k, 1, 0]) }
p.paint(marble, 'stone'); p.box(0, .108, -.035, .252, .012, .096); p.paint(slate, 'roof'); p.box(0, .12, -.035, .236, .012, .078); gem(p, 0, .13, -.04, .04, 0x4f8c82)
for (const x of [-.104, .104]) { p.paint(stone, 'stone'); p.box(x, .012, .058, .024, .022, .024); p.paint(0x7a6a50); p.cone(x, .034, .058, .006, .004, .03, 6); p.ball(x, .07, .058, .0065, .007, .0065, 6, 4) }
p.paint(0xffffff, 'owner'); for (const x of [-.042, .042]) p.box(x, .052, .046, .018, .048, .003)
stairs(p, .048, .1, .018); for (const x of [-.12, .12]) tree(p, x, .084, .017)
}

const odeon = (p) => {
floor(p, .27, .2, 0xc8b48c)
for (let r = 0; r < 5; r++) { const far = .048 + r * .021; p.paint(r % 2 ? stone : marble, 'stone'); for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; p.at(Math.cos(a) * far, 0, Math.sin(a) * far * .86 + .022, -a, 1, () => p.box(0, .006, 0, .02, .012 + r * .017, far * .275)) } }
p.paint(tile); p.cone(0, .012, .022, .03, .03, .003, 14)
p.paint(cream, 'stone'); p.box(0, .012, .082, .17, .05, .022); p.paint(marble, 'stone'); for (const x of [-.072, -.036, 0, .036, .072]) p.cone(x, .062, .082, .007, .006, .052, 7); p.box(0, .114, .082, .17, .012, .024)
p.paint(tile, 'roof'); p.gable(0, .126, .082, .178, .022, .036); p.paint(0xffffff, 'owner'); p.box(0, .03, .0945, .06, .03, .002)
for (const x of [-.112, .112]) { tree(p, x, .06, .02); banner(p, x, .088, .09) }
}

const stadium = (p) => {
floor(p, .34, .26, 0xc8c2b2); p.paint(0x5f9a44); p.box(0, .012, 0, .17, .004, .104); p.paint(white); p.box(0, .016, 0, .003, .001, .1); p.cone(0, .016, 0, .022, .022, .001, 14)
for (let k = 0; k < 3; k++) round(p, 0, 0, .108 + k * .019, .008, .034 + k * .026, 20, k % 2 ? 0xd9d5cc : 0xc3bfb4, .074 + k * .017)
for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * Math.PI * 2; p.paint(i % 2 ? 0xffffff : 0xdfe3e6, i % 2 ? 'owner' : 'plain'); p.at(Math.cos(a) * .152, 0, Math.sin(a) * .112, -a, 1, () => p.box(0, .094, 0, .026, .009, .05)) }
for (const x of [-.15, .15]) for (const z of [-.105, .105]) { pole(p, [x, 0, z], [x, .18, z], .004, 0x6b7076); p.paint(dark); p.box(x, .178, z, .03, .018, .008); p.paint(0xfff1b8, 'glow'); p.pane(x, .182, z - Math.sign(z) * .0042, .026, .011, 0, -Math.sign(z)) }
}

const fightHall = (p) => {
floor(p, .25, .23, 0xbfa57c)
p.paint(0xc9a06c, 'stone'); p.cone(0, .012, 0, .098, .098, .072, 12); p.paint(marble, 'stone'); p.cone(0, .084, 0, .106, .106, .01, 12)
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.paint(ink); p.pane(Math.cos(a) * .0985, .024, Math.sin(a) * .0985, .02, .04, Math.cos(a), Math.sin(a)); p.paint(marble, 'stone'); p.cone(Math.cos(a + .262) * .101, .012, Math.sin(a + .262) * .101, .006, .005, .072, 6) }
p.paint(tile, 'roof'); p.cone(0, .094, 0, .118, .064, .034, 12); p.paint(cream, 'stone'); p.cone(0, .128, 0, .058, .058, .03, 12); p.paint(shade(tile, .9), 'roof'); p.cone(0, .158, 0, .074, 0, .044, 12); p.paint(gold); p.ball(0, .207, 0, .01, .01, .01, 6, 4)
for (const x of [-.11, .11]) banner(p, x, .092, .12)
}

const archway = (p, x, z, w, h, colour) => { p.paint(colour, 'stone'); for (const k of [-1, 1]) p.box(x + k * w / 2, .012, z, .016, h, .022); p.box(x, h, z, w + .028, .022, .026); p.paint(0xffffff, 'owner'); p.box(x, h + .024, z, w * .6, .014, .006) }

const zoo = (p) => {
floor(p, .34, .27, 0x8fae5a)
p.paint(0xd2bd8a); p.box(0, .012, .05, .03, .002, .15); p.box(0, .012, -.012, .26, .002, .024)
p.paint(water, 'glow'); p.cone(-.085, .012, .06, .048, .048, .004, 14); p.paint(rock, 'stone'); p.ball(.085, .02, -.072, .05, .045, .04, 8, 4); p.ball(.118, .016, -.052, .026, .028, .026, 6, 3)
p.paint(0x8a6a48); for (let i = 0; i <= 12; i++) { const x = -.15 + i * .025; for (const z of [-.118, .02]) p.box(x, .012, z, .005, .03, .005) } for (const z of [-.118, .02]) p.box(0, .032, z, .3, .004, .004)
p.paint(0xd9a84e); p.ball(.05, .048, -.045, .028, .018, .016, 8, 5); p.tube([[.07, .055, -.045, .008], [.084, .1, -.045, .006]], 5); p.ball(.09, .104, -.045, .012, .009, .008, 6, 4); for (const i of [-1, 1]) for (const k of [-1, 1]) p.box(.05 + i * .016, .012, -.045 + k * .008, .005, .034, .005)
p.paint(0x8d9096); p.ball(-.072, .046, -.055, .036, .028, .026, 9, 6); p.ball(-.034, .054, -.055, .017, .017, .016, 8, 5); p.tube([[-.022, .05, -.055, .006], [-.014, .022, -.055, .0035]], 5); for (const i of [-1, 1]) for (const k of [-1, 1]) p.box(-.072 + i * .018, .012, -.055 + k * .012, .011, .028, .011)
p.paint(0xd76a84); for (const [x, z] of [[-.1, .05], [-.072, .072]]) { p.ball(x, .042, z, .012, .008, .007, 6, 4); pole(p, [x, .012, z], [x, .038, z], .0012, 0xd76a84); pole(p, [x + .008, .044, z], [x + .014, .062, z], .002, 0xd76a84) }
archway(p, 0, .12, .05, .07, cream); tree(p, -.14, -.02); tree(p, .14, .04, .026); tree(p, .09, .09, .018); tree(p, .0, -.1, .02)
}

const ferris = (p) => {
floor(p, .28, .17, 0xbfb298)
for (const z of [-.03, .03]) for (const x of [-.075, .075]) pole(p, [x, 0, z * 1.6], [0, .18, z * .6], .0065, 0x8a8f94)
const at = (i, r, z) => { const a = i / 16 * Math.PI * 2; return [Math.cos(a) * r, .18 + Math.sin(a) * r, z] }
for (const z of [-.012, .012]) for (let i = 0; i < 16; i++) { p.paint(white); p.tube([[...at(i, .14, z), .0042], [...at(i + 1, .14, z), .0042]], 4); if (i % 2 === 0) p.tube([[0, .18, z, .0024], [...at(i, .14, z), .0024]], 3) }
for (let i = 0; i < 8; i++) { const [x, y] = at(i * 2, .14, 0); p.paint([0xc0503a, 0x3f7f9c, 0xe0b04a, 0x5c8a4a][i % 4]); p.box(x, y - .032, 0, .028, .024, .026); p.paint(marble, 'roof'); p.cone(x, y - .008, 0, .02, 0, .012, 6) }
p.paint(gold); p.ball(0, .18, 0, .016, .016, .02, 8, 5)
p.at(-.108, 0, .05, 0, 1, () => { p.paint(cream, 'stone'); p.box(0, .012, 0, .036, .032, .03); p.paint(0xc0503a, 'roof'); p.cone(0, .044, 0, .032, 0, .024, 8) }); tree(p, .112, .052, .018)
}

export const modelsCityFun = Object.fromEntries(Object.entries({ museum, odeon, stadium, fightHall, zoo, ferris }).map(([name, draw]) => [name, lot(draw)]))
