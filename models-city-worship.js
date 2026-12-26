import { lot, pole, columns } from './models-shapes.js'
import { block, door, opening, roof, shade } from './models-parts-house.js'
import { bush, banner, gem, stairs } from './models-city.js'

const stone = 0xd9ceb4, marble = 0xf0e8d6, rock = 0x968a74, oak = 0x74532f, ink = 0x3b2d22, tile = 0xb4603f, slate = 0x66788a, gold = 0xe0b44c, cream = 0xeadcbc, sand = 0xd8b47c, red = 0xa84a38, teal = 0x4f8c82

const lit = { fill: 0xffc45c, glow: true }
const floor = (p, w, d, colour = stone) => { p.paint(rock, 'stone'); p.box(0, -.08, 0, w, .092, d); p.paint(colour, 'stone'); p.box(0, .012, 0, w - .02, .012, d - .02) }
const spire = (p, x, z, y, r, h, colour = slate) => { p.paint(colour, 'roof'); p.cone(x, y, z, r, 0, h, 8); p.paint(gold); p.ball(x, y + h + .004, z, .006, .006, .006, 5, 3) }
const windowRow = (p, xs, y, z, w, h) => { for (const x of xs) opening(p, x, y, z, w, h, 0, 1, lit) }

const cathedral = (p) => {
floor(p, .24, .2); p.at(0, .012, -.018, Math.PI / 2, 1, () => block(p, { w: .14, d: .082, h: .098, rise: .058, wall: cream, roof: slate }))
for (const x of [-.06, .06]) { p.paint(cream, 'stone'); p.box(x, .012, .056, .042, .176, .042); p.paint(marble, 'stone'); p.box(x, .186, .056, .05, .01, .05); spire(p, x, .056, .196, .032, .085); opening(p, x, .12, .077, .014, .034, 0, 1) }
p.paint(cream, 'stone'); p.box(0, .012, .058, .08, .11, .028); p.face3([-.04, .122, .072], [.04, .122, .072], [0, .166, .072], [0, 0, 1]); p.paint(gold); p.ball(0, .098, .0735, .019, .019, .004, 10, 5); p.paint(0x3f6f9c, 'glow'); p.ball(0, .098, .075, .014, .014, .004, 10, 5)
door(p, 0, .072, .03, .048); stairs(p, .076, .12, .022)
}

const gurdwara = (p) => {
floor(p, .25, .22, marble); p.paint(0x5aa6c0, 'glow'); p.box(0, .024, .08, .16, .003, .036)
p.paint(marble, 'stone'); p.box(0, .024, -.025, .14, .09, .1); for (const x of [-.045, 0, .045]) { p.paint(ink); p.pane(x, .03, .026, .022, .044, 0, 1); p.paint(marble, 'stone'); p.ball(x, .074, .0255, .012, .01, .002, 8, 4) }
p.paint(gold); p.box(0, .114, -.025, .15, .01, .11); p.paint(marble, 'stone'); p.box(0, .124, -.025, .07, .034, .058)
gem(p, 0, .158, -.025, .046, gold); for (const x of [-.064, .064]) for (const z of [-.07, .02]) gem(p, x, .124, z, .018, marble)
pole(p, [.104, 0, .02], [.104, .2, .02], .0045, gold); p.paint(0xffffff, 'owner'); p.face3([.108, .198, .02], [.152, .18, .02], [.108, .158, .02], [0, 0, 1]); p.face3([.108, .198, .02], [.108, .158, .02], [.152, .18, .02], [0, 0, -1])
}

const meetingHouse = (p) => {
floor(p, .24, .2, 0x9c8a66); p.at(0, .012, -.02, 0, 1, () => { block(p, { w: .16, d: .09, h: .078, rise: .056, wall: 0xf1ece0, roof: 0x8a5a44 }); windowRow(p, [-.052, .052], .026, .046, .022, .038); door(p, 0, .045, .032, .054) })
p.paint(0xf1ece0, 'stone'); p.box(0, .14, -.02, .032, .044, .032); p.paint(ink); p.pane(0, .15, -.0035, .014, .024, 0, 1); spire(p, 0, -.02, .184, .026, .05, slate)
p.paint(oak); for (const x of [-.092, -.06, .06, .092]) p.box(x, .012, .088, .006, .028, .006); for (const k of [-1, 1]) p.box(k * .076, .03, .088, .04, .005, .004)
bush(p, -.098, .04, .022); bush(p, .098, .04, .022)
}

const mosque = (p) => {
floor(p, .25, .21, sand); p.paint(cream, 'stone'); p.box(0, .024, -.02, .15, .084, .11)
for (const x of [-.046, 0, .046]) { p.paint(ink); p.pane(x, .03, .036, .022, .038, 0, 1); p.ball(x, .068, .036, .011, .014, .002, 8, 4) }
p.paint(teal); p.box(0, .094, .0362, .152, .01, .002); p.paint(marble, 'stone'); p.box(0, .108, -.02, .162, .012, .122); p.cone(0, .12, -.02, .056, .056, .026, 12); gem(p, 0, .146, -.02, .056, teal)
for (const x of [-.108, .108]) { p.paint(cream, 'stone'); p.cone(x, .012, .03, .016, .013, .2, 10); p.paint(marble, 'stone'); p.cone(x, .158, .03, .022, .022, .008, 10); spire(p, x, .03, .212, .018, .04, teal) }
stairs(p, .076, .08, .024)
}

const pagoda = (p) => {
floor(p, .22, .2, rock)
for (let k = 0; k < 4; k++) { const w = .1 - k * .016, y = .024 + k * .058; p.paint(cream, 'stone'); p.box(0, y, 0, w, .046, w); p.paint(ink); p.pane(0, y + .008, w / 2 + .001, w * .22, .026, 0, 1); p.paint(red); for (const x of [-1, 1]) for (const z of [-1, 1]) p.box(x * w / 2, y, z * w / 2, .007, .046, .007); p.paint(k % 2 ? shade(tile, .9) : tile, 'roof'); p.cone(0, y + .044, 0, w * 1.02, w * .42, .022, 4) }
p.paint(gold); p.cone(0, .254, 0, .011, .004, .06, 6); for (let i = 0; i < 3; i++) p.cone(0, .266 + i * .016, 0, .015 - i * .003, .015 - i * .003, .005, 8)
stairs(p, .072, .06, .022); for (const x of [-.082, .082]) { bush(p, x, .05, .022); p.paint(stone, 'stone'); p.box(x * .7, .024, .072, .012, .022, .012); p.paint(0xffa53b, 'glow'); p.box(x * .7, .046, .072, .012, .012, .012) }
}

const stupa = (p) => {
floor(p, .23, .23, rock); p.paint(stone, 'stone'); p.cone(0, .024, 0, .096, .096, .022, 16); p.cone(0, .046, 0, .08, .08, .022, 16)
p.paint(marble, 'stone'); p.ball(0, .09, 0, .064, .062, .064, 16, 9); p.box(0, .142, 0, .036, .028, .036); p.paint(gold); for (const x of [-.008, .008]) p.pane(x, .152, .0185, .008, .005, 0, 1); p.cone(0, .17, 0, .022, .004, .07, 10); for (let i = 0; i < 4; i++) p.cone(0, .178 + i * .013, 0, .021 - i * .004, .021 - i * .004, .004, 10); p.ball(0, .248, 0, .008, .009, .008, 6, 4)
for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78, x = Math.cos(a) * .12, z = Math.sin(a) * .12; pole(p, [x, 0, z], [x, .09, z], .003, oak); for (let k = 0; k < 4; k++) { const t = (k + .5) / 4; p.paint([0xc0503a, 0x3f7f9c, 0xe0b04a, 0x5c8a4a][k]); p.box(x * (1 - t * .9), .08 - t * .012 + t * t * .075, z * (1 - t * .9), .01, .012, .003) } }
stairs(p, .09, .05, .044)
}

const synagogue = (p) => {
floor(p, .23, .19); p.paint(0xe4cc9c, 'stone'); p.box(0, .024, -.02, .15, .11, .1); p.paint(marble, 'stone'); p.box(0, .134, -.02, .162, .012, .112)
p.paint(0xe4cc9c, 'stone'); p.cone(0, .146, -.02, .042, .042, .022, 12); gem(p, 0, .168, -.02, .044, 0x55708c)
for (const x of [-.066, .066]) { p.paint(0xe4cc9c, 'stone'); p.box(x, .024, .032, .032, .13, .032); gem(p, x, .154, .032, .019, 0x55708c) }
door(p, 0, .03, .036, .066); for (const x of [-.036, .036]) { p.paint(ink); p.pane(x, .058, .0312, .016, .036, 0, 1); p.ball(x, .096, .031, .008, .009, .002, 8, 4) }
p.paint(gold); p.ball(0, .112, .0315, .012, .012, .003, 6, 3); stairs(p, .056, .1, .024); for (const x of [-.098, .098]) bush(p, x, .064, .018)
}

const wat = (p) => {
floor(p, .24, .21, stone); p.at(0, .024, -.01, 0, 1, () => {
p.paint(marble, 'stone'); p.box(0, 0, 0, .13, .064, .09); for (const x of [-.06, -.02, .02, .06]) p.cone(x, 0, .054, .0062, .0052, .064, 7)
door(p, 0, .046, .028, .046)
roof(p, .064, .16, .12, { rise: .05, colour: 0xc86a3c, wall: gold, over: [.008, 1.18], ridge: gold })
roof(p, .098, .11, .09, { rise: .056, colour: 0x3f7a55, wall: gold, over: [.008, 1.14], ridge: gold })
p.paint(gold); for (const x of [-.09, .09]) p.tube([[x * .7, .15, 0, .006], [x, .176, 0, .001]], 5)
})
p.paint(gold); p.cone(.09, .024, .07, .024, .016, .03, 10); p.ball(.09, .064, .07, .018, .02, .018, 8, 5); p.cone(.09, .08, .07, .01, 0, .06, 8)
stairs(p, .066, .07, .022); bush(p, -.095, .074, .018)
}

const fireTemple = (p) => {
floor(p, .23, .2, sand); p.paint(cream, 'stone'); p.box(0, .024, -.024, .14, .092, .09); p.paint(marble, 'stone'); p.box(0, .116, -.024, .156, .014, .104)
for (let i = 0; i < 6; i++) { p.paint(marble, 'stone'); p.cone(-.06 + i * .024, .024, .044, .0065, .0055, .092, 7) }
p.box(0, .116, .034, .156, .014, .034); door(p, 0, .021, .032, .06)
for (const x of [-.05, 0, .05]) { p.paint(cream, 'stone'); p.box(x, .13, -.03, .026, .016, .026) }
p.paint(rock, 'stone'); p.cone(0, .13, -.03, .022, .012, .04, 8); p.cone(0, .17, -.03, .012, .024, .012, 8); p.paint(0xff8a2a, 'glow'); p.cone(0, .182, -.03, .019, 0, .06, 8); p.paint(0xffd24a, 'glow'); p.cone(0, .182, -.03, .01, 0, .042, 7)
stairs(p, .058, .09, .022); for (const x of [-.092, .092]) banner(p, x, .06, .11)
}

export const modelsCityWorship = Object.fromEntries(Object.entries({ cathedral, gurdwara, meetingHouse, mosqueHall: mosque, pagodaTower: pagoda, stupa, synagogue, wat, fireTemple }).map(([name, draw]) => [name, lot(draw)]))
