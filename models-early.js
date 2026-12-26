import { lot, columns, dark, timber } from './models-shapes.js'
import { foot, door, flag, dome, hip, posts } from './models-styles.js'

const own = 0xffffff, gold = 0xd9a93a

const mudHouse = (p, x, z, w, h, d, wall, roof) => {
p.paint(wall); p.box(x, -.02, z, w, h + .02, d)
p.paint(roof); p.box(x, h, z, w * .9, .004, d * .9)
p.paint(wall); for (const k of [-1, 1]) { p.box(x, h, z + k * (d / 2 - .005), w, .012, .01); p.box(x + k * (w / 2 - .005), h, z, .01, .012, d) }
p.paint(timber); if (!p.coarse) for (const k of [-1, 0, 1]) p.box(x + k * w * .28, h * .78, z + d / 2 + .006, .008, .008, .014)
door(p, z + d / 2, h * .66, w * .22, x + w * .14)
p.paint(dark); p.box(x - w * .24, h * .44, z + d / 2, w * .1, h * .2, .005)
}
const roundHut = (p, x, z, r, h, wall, straw) => {
p.paint(wall); p.tube([[x, -.02, z, r], [x, h, z, r * .95]], 9)
p.paint(straw, 'roof'); p.cone(x, h - .008, z, r * 1.45, r * .55, r * .72, 10); p.cone(x, h - .008 + r * .66, z, r * .68, 0, r * .72, 10)
p.paint(timber); p.tube([[x, h + r * 1.3, z, .004], [x, h + r * 1.62, z, .0015]], 4)
p.paint(dark); p.box(x, 0, z + r * .93, r * .48, h * .82, r * .18)
}
const longHut = (p, w, d, wallHigh, rise, wall, straw, lift) => {
if (lift) { p.paint(timber); for (const x of [-w * .4, 0, w * .4]) for (const z of [-d * .36, d * .36]) p.box(x, -.1, z, .01, .1 + lift, .01) }
p.paint(wall); p.box(0, lift - (lift ? 0 : .02), 0, w, wallHigh + (lift ? 0 : .02), d)
p.paint(straw, 'roof'); p.gable(0, lift + wallHigh - .008, 0, w * 1.18, rise, d * 1.38)
p.paint(timber); for (const x of [-w * .59, w * .59]) for (const k of [-1, 1]) p.tube([[x, lift + wallHigh + rise * .8, -k * .006, .0035], [x, lift + wallHigh + rise * 1.28, k * .016, .0025]], 4)
p.paint(dark); p.box(w * .2, lift, d / 2, w * .18, wallHigh * .9, .008)
}
const band = (p, x, z) => { p.paint(own, 'owner'); p.box(x, .022, z, .022, .028, .004) }
const jar = (p, x, z, colour) => { if (p.coarse) return; p.paint(colour); p.ball(x, .012, z, .011, .013, .011, 6, 4); p.cone(x, .02, z, .006, .008, .008, 6) }

const dawn = {
mud: (p, c, v) => {
if (v) { mudHouse(p, -.014, -.006, .088, .062, .082, c.wall, c.cap); mudHouse(p, .048, .02, .046, .036, .05, c.wall, c.cap); p.paint(timber); for (const k of [-1, 1]) p.tube([[.03 + k * .009, 0, .066, .0028], [.03 + k * .009, .075, .036, .0028]], 3) }
else mudHouse(p, 0, 0, .11, .052, .086, c.wall, c.cap)
band(p, v ? -.04 : -.012, v ? .037 : .045); jar(p, -.062, .046, c.wall)
},
round: (p, c, v) => {
roundHut(p, v ? -.018 : 0, 0, v ? .044 : .054, .04, c.wall, c.straw)
if (v) roundHut(p, .056, .028, .028, .028, c.wall, c.straw)
band(p, v ? -.052 : -.038, v ? .034 : .042); jar(p, -.066, .04, c.wall)
},
long: (p, c, v) => { longHut(p, v ? .1 : .122, .07, .034, .07 + v * .008, c.wall, c.straw, 0); band(p, -.03, .036); jar(p, .072, .04, c.wall) },
stilt: (p, c, v) => { longHut(p, v ? .09 : .112, .068, .04, .062 + v * .012, c.wall, c.straw, .028); p.paint(timber); p.box(0, .024, .05, .11, .006, .03); p.paint(own, 'owner'); p.box(-.03, .046, .036, .022, .028, .004) },
}

const hall = (p, c, w, d, h) => {
foot(p, w, d)
p.paint(c.plaster, 'stone'); p.box(0, -.02, 0, w, h + .02, d)
}
const panes = (p, w, d, h) => { p.paint(dark); for (const x of [-w * .3, -w * .08]) p.box(x, h * .42, d / 2, w * .08, h * .26, .005); p.box(w / 2, h * .42, 0, .005, h * .26, d * .14) }
const flat = (p, w, d, h, c) => { p.paint(c.roof); p.box(0, h, 0, w * .9, .004, d * .9); p.paint(c.plaster, 'stone'); for (const k of [-1, 1]) { p.box(0, h, k * (d / 2 - .004), w, .016, .008); p.box(k * (w / 2 - .004), h, 0, .008, .016, d) } }
const classic = {
europe: (p, c, v) => {
hall(p, c, .11, .084, .056); panes(p, .11, .084, .056); door(p, .042, .044, .024, .026)
p.paint(timber); for (const x of [-.055, 0, .055]) p.box(x, 0, .043, .007, .056, .004)
p.paint(v ? c.roof : c.straw, 'roof'); p.gable(0, .052, 0, .132, v ? .048 : .068, .116)
if (v) { p.paint(c.plaster, 'stone'); p.box(-.07, -.02, .006, .036, .056, .06); p.paint(c.straw, 'roof'); p.gable(-.07, .034, .006, .05, .032, .078) }
band(p, -.03, .048)
},
med: (p, c, v) => {
hall(p, c, .11, .08, .07); panes(p, .11, .08, .07); door(p, .04, .048, .024, .022)
if (v) { flat(p, .11, .08, .07, { plaster: c.plaster, roof: 0xd5c6a4 }); p.paint(c.roof, 'roof'); p.gable(-.018, .07, -.008, .078, .034, .064) }
else { p.paint(c.roof, 'roof'); p.gable(0, .07, 0, .128, .034, .102) }
p.paint(0xfaf6ea); columns(p, .1, .014, 0, .048, 4, 0); p.paint(c.roof, 'roof'); p.box(0, .048, .052, .116, .007, .03)
band(p, -.028, .044)
},
mideast: (p, c, v) => {
hall(p, c, .108, .09, .072); flat(p, .108, .09, .072, c); panes(p, .108, .09, .072); door(p, .045, .048, .026, .022)
if (v) dome(p, -.016, .074, -.01, .032, c.cap)
else { p.paint(c.plaster, 'stone'); p.box(.022, .072, -.016, .05, .034, .046); p.paint(c.cap, 'stone'); p.box(.022, .106, -.016, .056, .006, .052) }
p.paint(own, 'owner'); p.box(-.022, .05, .06, .046, .006, .03); p.paint(timber); for (const x of [-.042, -.002]) p.box(x, 0, .072, .005, .05, .005)
},
east: (p, c, v) => {
foot(p, .12, .092); p.paint(c.plaster); p.box(0, 0, 0, .1, .06, .07); posts(p, 0, .064, .1, .07, 0x9c3a2c); door(p, .036, .044, .028, 0)
hip(p, .058, .168, .134, .042 + v * .008, c.roof)
if (v) { p.paint(c.plaster); p.box(.076, -.02, .004, .04, .056, .05); hip(p, .034, .07, .078, .026, c.roof, .012) }
p.paint(own, 'owner'); p.box(-.066, .024, .04, .004, .036, .02)
},
south: (p, c, v) => {
hall(p, c, .112, .09, .062); flat(p, .112, .09, .062, c); panes(p, .112, .09, .062); door(p, .045, .044, .024, .024)
if (v) { p.paint(timber); for (const x of [-.04, .008]) for (const z of [-.03, .012]) p.box(x, .062, z, .006, .036, .006); p.paint(c.straw, 'roof'); p.cone(-.016, .096, -.01, .048, 0, .042, 4) }
else dome(p, -.02, .064, -.008, .028, c.plaster)
band(p, -.022, .048)
},
africa: (p, c, v) => {
if (v) { hall(p, c, .1, .082, .068); flat(p, .1, .082, .068, c); door(p, .041, .046, .024, .014); p.paint(c.cap); for (const x of [-.042, 0, .042]) p.cone(x, .082, .037, .008, 0, .026, 4); roundHut(p, .07, .03, .026, .028, c.wall, c.straw) }
else { roundHut(p, 0, 0, .054, .058, c.plaster, c.straw); p.paint(c.cap); p.tube([[0, .034, 0, .0545], [0, .046, 0, .054]], 9) }
band(p, -.038, v ? .045 : .044)
},
america: (p, c, v) => {
hall(p, c, .114, .09, .058); door(p, .045, .044, .028, .012); p.paint(c.cap); p.box(0, .046, .046, .114, .01, .004)
if (v) { flat(p, .114, .09, .058, c); p.paint(c.plaster, 'stone'); p.box(-.018, .058, -.012, .062, .034, .052); p.paint(c.cap); p.box(-.018, .09, -.012, .066, .008, .056) }
else { p.paint(c.straw, 'roof'); p.cone(0, .056, 0, .09, 0, .072, 4) }
band(p, -.032, .048)
},
}

const crown = {
europe: (p, c) => { p.paint(c.straw, 'roof'); p.gable(0, .09, 0, .26, .09, .17) },
med: (p, c) => { p.paint(c.roof, 'roof'); p.gable(0, .09, 0, .25, .05, .16); p.paint(0xfaf6ea); columns(p, .21, .02, 0, .09, 6, 0) },
mideast: (p, c) => { flat(p, .23, .13, .09, c); dome(p, 0, .1, -.01, .05, c.cap) },
east: (p, c) => { posts(p, 0, .092, .23, .13, 0x9c3a2c); hip(p, .088, .32, .22, .066, c.roof) },
south: (p, c) => { flat(p, .23, .13, .09, c); for (const x of [-.075, .075]) dome(p, x, .094, 0, .03, c.plaster); dome(p, 0, .1, -.01, .048, c.plaster) },
africa: (p, c) => { flat(p, .23, .13, .09, c); p.paint(c.plaster, 'stone'); for (const x of [-.09, 0, .09]) p.cone(x, .09, .04, .022, 0, .07, 6); p.paint(c.cap); p.box(0, .06, .066, .232, .012, .004) },
america: (p, c) => { flat(p, .23, .13, .09, c); p.paint(c.plaster, 'stone'); p.box(0, .09, -.01, .13, .046, .08); p.paint(c.straw, 'roof'); p.cone(0, .136, -.01, .095, 0, .07, 4) },
}

const home = (draw) => lot((p) => draw(p))
const chief = (draw, c) => lot((p) => {
p.raise(1.2); foot(p, .27, .2)
p.at(0, 0, -.03, 0, 1.75, () => draw(p, c, 0))
for (const x of [-.14, .14]) p.at(x, 0, .06, 0, .7, () => draw(p, c, 1))
flag(p, .095, 0, .09, .16)
})
const court = (roof, c) => lot((p) => {
p.raise(1.2); foot(p, .28, .2)
p.paint(c.plaster, 'stone'); p.box(0, -.02, -.01, .23, .11, .13); door(p, .055, .062, .04, 0)
p.paint(dark); for (const x of [-.075, .075]) p.box(x, .036, .055, .022, .032, .005)
p.at(0, 0, -.01, 0, 1, () => roof(p, c))
for (let i = 0; i < 2; i++) { p.paint(0xd9d0ba, 'stone'); p.box(0, -.02 + i * .012, .085 - i * .012, .1, .016, .03) }
for (const x of [-.125, .125]) flag(p, x, -.02, .075, .17)
p.paint(gold); p.box(0, .07, .058, .05, .008, .004)
})

const peoples = {
europe: [['long', 'round'], { wall: 0xa88a62, straw: 0x8c7440, cap: 0x8a6a42 }, { plaster: 0xd9cdb0, roof: 0x9a4f36, straw: 0x8f7a44, cap: 0x8a4a34, wall: 0xa88a62 }],
med: [['mud', 'round'], { wall: 0xd4bc92, straw: 0x9a7e46, cap: 0xb09468 }, { plaster: 0xeee6d2, roof: 0xbd5a34, straw: 0x9a7e46, cap: 0xbd5a34, wall: 0xd4bc92 }],
mideast: [['mud', 'mud'], { wall: 0xc0915c, straw: 0xa8864e, cap: 0x9c7444 }, { plaster: 0xdcb982, roof: 0xa98a5c, straw: 0xa8864e, cap: 0x3f86a0, wall: 0xc0915c }],
east: [['stilt', 'round'], { wall: 0xc4ab7e, straw: 0x83844a, cap: 0x84704a }, { plaster: 0xe9dfc4, roof: 0x5d6a78, straw: 0x8f8450, cap: 0x9c3a2c, wall: 0xc4ab7e }],
south: [['mud', 'round'], { wall: 0xb0764a, straw: 0x9a8246, cap: 0x8c5c38 }, { plaster: 0xd8a070, roof: 0x9c6a44, straw: 0x9a8246, cap: 0x2f8a7c, wall: 0xb0764a }],
africa: [['round', 'round'], { wall: 0xad6c40, straw: 0xa68a46, cap: 0x8a5a34 }, { plaster: 0xc98a54, roof: 0x9a7448, straw: 0x8c7038, cap: 0xf0e2c4, wall: 0xad6c40 }],
america: [['mud', 'long'], { wall: 0xbd8c62, straw: 0x87693a, cap: 0x9a6c46 }, { plaster: 0xcdb894, roof: 0x9c7c54, straw: 0x8a6c38, cap: 0xa8432c, wall: 0xbd8c62 }],
}

export const modelsEarly = Object.fromEntries(Object.entries(peoples).flatMap(([name, [[first, second], old, ripe]]) => [
[`${name}Old0a`, home((p) => dawn[first](p, old, 0))],
[`${name}Old0b`, home((p) => dawn[second](p, old, second === first ? 1 : 0))],
[`${name}Old0Seat`, chief(dawn[first], old)],
[`${name}Old1a`, home((p) => classic[name](p, ripe, 0))],
[`${name}Old1b`, home((p) => classic[name](p, ripe, 1))],
[`${name}Old1Seat`, court(crown[name], ripe)],
]))
