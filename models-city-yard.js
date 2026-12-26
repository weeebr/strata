import { lot, pole, columns } from './models-shapes.js'
import { block, door, opening, roof, plinth, shade } from './models-parts-house.js'
import { sack, barrel, bush, banner, stairs, gem } from './models-city.js'

const stone = 0xd9ceb4, marble = 0xf0e8d6, rock = 0x968a74, oak = 0x74532f, ink = 0x3b2d22, tile = 0xb4603f, slate = 0x66788a, iron = 0x6b7076, gold = 0xe0b44c, brick = 0xbd7a58, cream = 0xeadcbc, water = 0x5aa6c0

const lit = { fill: 0xffc45c, glow: true }
const row = (p, xs, y, z, w, h, nz = 1, options = lit) => { for (const x of xs) opening(p, x, y, z, w, h, 0, nz, options) }
const teeth = (p, x, y, z, w, d, colour) => { p.paint(colour, 'stone'); for (let i = 0; i < 5; i++) for (const k of [-1, 1]) p.box(x - w / 2 + .008 + i * (w - .016) / 4, y, z + k * (d / 2 - .007), .014, .02, .012) }

const ballcourt = (p) => {
p.paint(rock, 'stone'); p.box(0, -.08, 0, .34, .09, .23); p.paint(0x8fa45a); p.box(0, .01, 0, .3, .005, .09); p.paint(0xc08a58); p.box(0, .011, 0, .09, .006, .09)
for (const k of [-1, 1]) {
p.paint(stone, 'stone'); p.box(0, .01, k * .062, .28, .026, .036); p.box(0, .036, k * .078, .27, .024, .026); p.box(0, .06, k * .09, .26, .022, .018)
p.paint(0xa8503c, 'stone'); p.box(0, .082, k * .09, .268, .01, .024)
p.paint(gold); p.tube(Array.from({ length: 11 }, (_, i) => [Math.cos(i / 10 * Math.PI * 2) * .02, .062 + Math.sin(i / 10 * Math.PI * 2) * .02, k * .048, .0045]), 4)
}
for (const x of [-.15, .15]) { p.paint(stone, 'stone'); p.box(x, 0, -.088, .038, .09, .038); p.paint(tile, 'roof'); p.cone(x, .09, -.088, .034, 0, .034, 4); banner(p, x, .088, .12) }
p.paint(0xd8b080); p.ball(.02, .03, .006, .014, .014, .014, 8, 5)
}

const armory = (p) => {
plinth(p, .21, .15, { colour: rock })
p.paint(stone, 'stone'); p.box(0, .01, -.01, .17, .128, .11); teeth(p, 0, .138, -.01, .17, .11, stone)
roof(p, .138, .13, .078, { rise: .044, colour: slate, wall: stone })
for (const x of [-.098, .098]) { p.paint(shade(stone, .92), 'stone'); p.cone(x, 0, .045, .03, .028, .17, 9); p.paint(tile, 'roof'); p.cone(x, .17, .045, .04, 0, .06, 9); p.paint(ink); p.pane(x, .09, .0742, .008, .028, 0, 1) }
door(p, 0, .045, .044, .066); p.paint(0xffffff, 'owner'); p.box(0, .086, .046, .032, .036, .004); p.paint(gold); p.box(0, .098, .049, .01, .012, .002)
for (const x of [-.05, .05]) { pole(p, [x - .014, 0, .095], [x - .014, .045, .095], .0026, oak); pole(p, [x + .014, 0, .095], [x + .014, .045, .095], .0026, oak); pole(p, [x - .018, .04, .095], [x + .018, .04, .095], .0024, oak); if (p.step) for (let i = -1; i <= 1; i++) { pole(p, [x + i * .009, 0, .106], [x + i * .009, .08, .088], .0018, 0x8a6a48); p.paint(0xd4d9de); p.cone(x + i * .009, .078, .089, .0042, 0, .015, 4) } }
barrel(p, .122, -.04)
}

const academy = (p) => {
plinth(p, .27, .2, { colour: rock })
p.paint(0xcbb489); p.box(0, .008, .042, .22, .005, .1)
p.at(0, 0, -.048, 0, 1, () => { block(p, { w: .2, d: .07, h: .092, rise: .046, wall: cream, roof: 0x9c4636 }); row(p, [-.072, -.042, .042, .072], .044, .035, .018, .032); door(p, 0, .035, .03, .056) })
for (const x of [-.113, .113]) { p.paint(stone, 'stone'); p.box(x, 0, -.048, .044, .14, .078); teeth(p, x, .14, -.048, .044, .078, stone); banner(p, x, -.048, .09, .14) }
if (p.step) for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) { const x = -.06 + i * .03, z = .032 + k * .034; p.paint(0x55607a); p.box(x, .012, z, .011, .02, .007); p.paint(0xe2bd96); p.ball(x, .038, z, .0062, .0065, .0062, 5, 3); p.paint(0xc9ced2); p.box(x + .008, .016, z, .0022, .042, .0022) }
p.paint(rock, 'stone'); for (const x of [-.085, .085]) p.box(x, 0, .098, .09, .022, .009)
banner(p, 0, .096, .13); if (p.step) for (const x of [-.122, .122]) { bush(p, x, .03, .022); bush(p, x, .07, .018) }
}

const customsHouse = (p) => {
p.paint(water, 'glow'); p.box(0, -.06, .09, .24, .062, .06); p.paint(rock, 'stone'); p.box(0, -.08, -.015, .27, .1, .15)
p.at(0, .01, -.035, 0, 1, () => {
block(p, { w: .2, d: .08, h: .09, rise: .048, wall: 0xd9a86c, roof: tile })
for (const x of [-.066, -.022, .022, .066]) { p.paint(ink); p.pane(x, .008, .0412, .026, .038, 0, 1); p.paint(marble, 'stone'); p.box(x, .046, .042, .034, .007, .004) }
row(p, [-.066, -.022, .022, .066], .062, .04, .017, .022)
})
p.paint(stone, 'stone'); p.box(0, .01, -.035, .046, .182, .046); p.paint(marble, 'stone'); p.box(0, .192, -.035, .056, .01, .056); p.paint(marble); p.pane(0, .15, -.0114, .024, .024, 0, 1); p.paint(ink); p.pane(0, .158, -.011, .003, .012, 0, 1); p.paint(0x4f8c82, 'roof'); p.cone(0, .202, -.035, .042, 0, .054, 4); p.paint(gold); p.ball(0, .26, -.035, .006, .006, .006, 5, 3)
p.paint(oak); for (const x of [-.07, .07]) for (const z of [.07, .11]) p.box(x, -.05, z, .009, .07, .009); p.paint(0x9c7443); p.box(0, .016, .074, .17, .007, .05)
p.paint(0xa8804f); p.box(-.048, .022, .072, .028, .028, .026); p.box(-.02, .022, .078, .022, .02, .022); barrel(p, .045, .074, .011); sack(p, .07, .07, .012, .022)
banner(p, .122, .02, .15)
}

const exchange = (p) => {
plinth(p, .25, .18, { colour: rock }); stairs(p, .08, .18, .034)
p.paint(stone, 'stone'); p.box(0, .008, 0, .246, .026, .176)
p.paint(cream, 'stone'); p.box(0, .034, -.026, .21, .09, .096)
row(p, [-.07, -.035, 0, .035, .07], .056, .023, .018, .042)
p.paint(marble, 'stone'); for (let i = 0; i < 6; i++) p.cone(-.1 + i * .04, .034, .055, .0095, .008, .092, 8)
p.box(0, .126, .008, .236, .02, .128)
p.face3([-.112, .146, .07], [.112, .146, .07], [0, .19, .07], [0, 0, 1]); p.paint(gold); p.pane(0, .152, .0712, .02, .02, 0, 1)
p.paint(0x8e9ca8, 'roof'); for (const k of [-1, 1]) { p.face3([k * .116, .146, .074], [0, .193, .074], [0, .193, -.02], [k, 1, 0]); p.face3([k * .116, .146, .074], [0, .193, -.02], [k * .116, .146, -.02], [k, 1, 0]) }
p.paint(cream, 'stone'); p.cone(0, .146, -.048, .056, .056, .064, 10); gem(p, 0, .21, -.048, .058, 0x4f8c82)
banner(p, -.125, .08, .12); banner(p, .11, .08, .12)
}

const waterTower = (p) => {
plinth(p, .19, .15, { colour: rock })
p.paint(brick, 'stone'); p.cone(-.03, 0, -.01, .048, .04, .18, 10); p.paint(shade(brick, 1.12), 'stone'); p.cone(-.03, .18, -.01, .062, .062, .072, 12)
p.paint(ink); for (const y of [.05, .11]) p.pane(-.03, y, .0345 - y * .03, .012, .024, 0, 1); for (let i = -1; i <= 1; i++) p.pane(-.03 + i * .03, .2, i ? .043 : .0535, .012, .03, 0, 1)
p.paint(slate, 'roof'); p.cone(-.03, .252, -.01, .072, 0, .058, 12); p.paint(gold); p.ball(-.03, .312, -.01, .007, .007, .007, 5, 3)
p.at(.066, 0, .012, 0, 1, () => { block(p, { w: .07, d: .07, h: .058, rise: .032, wall: cream, roof: tile }); row(p, [0], .02, .035, .02, .024) })
p.paint(iron); p.tube([[-.03, .02, .03, .009], [-.03, .02, .085, .009]], 6); p.tube([[-.03, .02, .085, .009], [.07, .02, .085, .009]], 6); p.paint(water, 'glow'); p.box(.092, 0, .088, .036, .012, .03)
}

export const modelsCityYard = Object.fromEntries(Object.entries({ ballcourt, armory, academy, customsHouse, exchange, waterTower }).map(([name, draw]) => [name, lot(draw)]))
