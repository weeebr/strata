import { shape } from './models-base.js'
import { dark, person } from './models-shapes.js'

const straw = 0xf0cc62, mud = 0xe2c393, pale = 0xf1e2bd, gold = 0xffd45a, wood = 0x8b6a44, hide = 0x3b2c25, stake = 0x3a291c, red = 0xb02a1e, bone = 0xede6d2
const round = (count, far, place) => { for (let i = 0; i < count; i++) { const a = i / count * Math.PI * 2; place(Math.cos(a) * far, Math.sin(a) * far, i) } }

export const modelsSites = {
thatchHut: shape((p) => {
p.paint(mud, 'stone'); p.cone(0, -.03, 0, .098, .092, .11, 10); p.paint(0x2f9c96); p.cone(0, .046, 0, .095, .094, .016, 10)
p.paint(0x7d5a36, 'wood'); p.box(0, -.01, .092, .056, .082, .016); p.paint(0x2a1c10); p.box(0, -.01, .101, .034, .066, .004)
for (const side of [-1, 1]) { p.paint(0x7d5a36, 'wood'); p.box(side * .066, .024, .07, .03, .032, .012); p.paint(0xffc45c, 'glow'); p.box(side * .067, .029, .077, .018, .022, .004) }
p.paint(0xc99a3c, 'roof'); p.cone(0, .072, 0, .152, .142, .012, 11); p.paint(straw, 'roof'); p.cone(0, .084, 0, .146, .07, .06, 11)
p.paint(0xc99a3c, 'roof'); p.cone(0, .136, 0, .092, .086, .01, 11); p.paint(straw, 'roof'); p.cone(0, .146, 0, .088, .012, .07, 11)
p.paint(wood, 'wood'); for (const side of [-1, 1]) p.tube([[side * -.012, .2, 0, .006], [side * .022, .25, 0, .004]], 4)
}),
trodden: shape((p) => { p.paint(0xd9c08c); p.cone(0, -.035, 0, .2, .17, .05, 11) }),
rack: shape((p) => { p.paint(wood, 'wood'); for (const x of [-.09, .09]) p.box(x, -.02, 0, .014, .15, .014); p.box(0, .122, 0, .21, .012, .012); for (const [x, colour] of [[-.052, pale], [0, 0xd9a35e], [.052, pale]]) { p.paint(colour, 'cloth'); p.box(x, .058, 0, .036, .064, .006) } }),
baskets: shape((p) => { for (const [x, z, r] of [[0, 0, .034], [.066, .02, .027], [.028, -.052, .024]]) { p.paint(0xc79a55); p.cone(x, -.01, z, r * .78, r, .05, 9); p.paint(0x9a7034); p.cone(x, .04, z, r * 1.06, r * 1.06, .008, 9); p.paint(0xe9c66a); p.ball(x, .046, z, r * .8, r * .45, r * .8, 7, 4) } }),
totem: shape((p) => { p.paint(wood, 'wood'); p.cone(0, -.02, 0, .026, .02, .28, 8); for (const [y, colour, r] of [[.07, 0x2f9c96, .034], [.14, gold, .03], [.21, pale, .033]]) { p.paint(colour); p.cone(0, y, 0, r, r, .04, 8) } p.paint(0x2f9c96); p.box(0, .226, 0, .15, .018, .012); p.paint(gold, 'glow'); p.ball(0, .285, 0, .03, .03, .03, 8, 5) }),
bunting: shape((p) => { p.paint(wood, 'wood'); for (const x of [-.17, .17]) p.box(x, -.02, 0, .012, .17, .012); p.box(0, .14, 0, .34, .005, .005); p.move('sway', .14); for (const [i, colour] of [0x2f9c96, gold, 0x4f83c4, pale, 0x74a84a].entries()) { p.paint(colour, 'cloth'); const x = -.12 + i * .06; p.vane([x - .022, .14, 0], [x + .022, .14, 0], [x, .085, 0]) } p.move() }),
glint: shape((p) => { p.paint(0xffe58a, 'glow'); for (const [x, y, z, s] of [[0, 0, 0, .05], [.13, -.07, .05, .026], [-.12, -.05, -.06, .022]]) for (const [w, h] of [[s, s * .24], [s * .24, s]]) { p.cone(x, y, z, w * .5, 0, h, 4); p.cone(x, y, z, w * .5, 0, -h, 4) } }),
hideTent: shape((p) => {
p.paint(0x6e4c36, 'leather'); p.cone(0, -.02, 0, .116, .018, .17, 7); p.paint(red, 'cloth'); p.cone(0, .03, 0, .089, .071, .03, 7)
p.paint(0x1a1210); p.cone(0, .062, 0, .07, .064, .012, 7); p.paint(0x100b09); p.box(.076, -.01, 0, .034, .086, .048, .3)
p.paint(bone, 'wood'); for (const [x, z] of [[-.034, -.024], [.034, .022], [0, .036]]) p.tube([[x * .1, .14, z * .1, .007], [x, .23, z, .004]], 4)
}),
stakes: shape((p) => { for (let i = 0; i < 5; i++) { const x = -.096 + i * .048, high = .12 + (i % 3) * .024; p.paint(i % 2 ? stake : 0x4a3524, 'wood'); p.box(x, -.05, (i % 2) * .012, .03, high + .05, .03); p.paint(0x8d6c48, 'wood'); p.cone(x, high, (i % 2) * .012, .02, 0, .075, 5) } p.paint(dark); p.box(0, .06, .026, .26, .016, .012) }),
redBanner: shape((p) => { p.paint(stake, 'wood'); p.box(0, -.02, 0, .016, .36, .016); p.box(.055, .31, 0, .13, .01, .01); p.paint(bone); p.ball(0, .355, 0, .022, .022, .022, 7, 4); p.paint(red, 'cloth'); p.move('flag', .01); for (const [a, b, c] of [[[.01, .31], [.115, .31], [.01, .2]], [[.115, .31], [.1, .17], [.01, .2]], [[.01, .2], [.055, .185], [.02, .12]], [[.06, .2], [.1, .17], [.075, .1]]]) p.vane([...a, 0], [...b, 0], [...c, 0]); p.move() }),
torchPost: shape((p) => { p.paint(stake, 'wood'); p.box(0, -.02, 0, .018, .16, .018); p.paint(dark); p.cone(0, .13, 0, .016, .028, .03, 6) }),
bones: shape((p) => { p.paint(bone); for (const [x, z, turn] of [[0, 0, .5], [.07, .03, 2.1], [-.03, .07, -.8]]) p.at(x, .006, z, turn, 1, () => { p.box(0, 0, 0, .085, .012, .012); for (const end of [-.044, .044]) p.ball(end, .006, 0, .012, .012, .012, 5, 3) }); p.ball(-.055, .022, -.03, .028, .026, .028, 7, 5); p.paint(0x14100d); for (const x of [-.066, -.046]) p.ball(x, .026, -.006, .007, .007, .007, 5, 3) }),
skullPole: shape((p) => { p.paint(stake, 'wood'); p.box(0, -.02, 0, .014, .24, .014); p.paint(bone); p.ball(0, .24, 0, .036, .034, .034, 8, 5); p.box(0, .198, .008, .034, .022, .026); p.paint(0x14100d); for (const x of [-.014, .014]) p.ball(x, .244, .031, .009, .009, .007, 5, 3) }),
warShield: shape((p) => { p.paint(red); p.ball(0, .08, 0, .058, .058, .012, 10, 5); p.paint(0x2a1c14); p.box(0, .072, .012, .104, .016, .006); p.paint(bone); p.ball(0, .08, .014, .018, .018, .01, 6, 4) }),
charred: shape((p) => { p.paint(0x2e2520); p.cone(0, -.035, 0, .21, .17, .047, 9); p.paint(0x1d1714); for (let i = 0; i < 6; i++) p.ball(Math.cos(i * 2.4) * .13, .012, Math.sin(i * 2.4) * .13, .022, .012, .022, 5, 3) }),
hearthStones: shape((p) => { p.paint(0x9d968a, 'stone'); round(8, .065, (x, z) => p.ball(x, .004, z, .02, .016, .02, 5, 3)) }),
villager: person((p) => { p.paint(0xc9523a, 'cloth'); p.cone(0, .058, 0, .03, .016, .05, 7); p.paint(0xc99a3c, 'roof'); p.cone(0, .178, 0, .036, .004, .022, 8) }, { tunic: 0xe8c58c, swing: false, grip: [.014, .19, .046], off: [.006, .082, -.031] }),
villagerSeated: person((p) => { p.paint(0x2f9c96, 'cloth'); p.cone(0, .072, 0, .026, .018, .026, 7) }, { tunic: 0xe4a85c, seated: true, swing: false, grip: [.05, .09, .024], off: [.05, .09, -.024] }),
logFire: shape((p) => { p.paint(0x5a3c26, 'wood'); for (let i = 0; i < 4; i++) p.at(0, .008, 0, i * .79, 1, () => p.box(0, 0, 0, .11, .018, .018)); p.move('sway', -.03); p.paint(0xf5792a, 'glow'); p.cone(0, .02, 0, .044, 0, .11, 6); p.paint(0xf59b3a, 'glow'); p.cone(.024, .02, .014, .024, 0, .072, 5); p.cone(-.024, .02, -.01, .022, 0, .066, 5); p.paint(0xffe08a, 'glow'); p.cone(0, .024, .012, .022, 0, .07, 5); p.move() }),
}
for (const form of Object.values(modelsSites)) form.whole = true
