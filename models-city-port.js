import { shape } from './models-base.js'
import { dark, stone, timber, wood } from './models-shapes.js'

const own = 0xffffff, brick = 0xa8523c, pale = 0xdcd6c6, iron = 0x4a5056

const flag = (p, x, y, z) => { p.paint(timber); p.box(x, y, z, .006, .11, .006); p.paint(own, 'owner'); p.box(x + .025, y + .078, z, .046, .032, .004) }
const ger = (p, x, z, r, felt, trim) => { p.paint(felt); p.cone(x, 0, z, r, r, r * .62, 12); p.paint(trim); p.cone(x, r * .5, z, r * 1.02, r * 1.02, r * .1, 12); p.paint(felt, 'roof'); p.cone(x, r * .62, z, r * 1.05, r * .18, r * .5, 12); p.paint(0xd9a93a); p.cone(x, r * 1.12, z, r * .2, r * .08, r * .13, 8); p.paint(0x7a3a2a); p.pane(x, 0, z + r + .001, r * .42, r * .5, 0, 1) }

export const modelsCityPort = {
powerPlant: shape((p) => {
p.paint(0x6c675e, 'stone'); p.box(0, -.08, 0, .4, .09, .28)
p.paint(brick, 'stone'); p.box(.03, .01, .015, .24, .13, .12); p.paint(0x4c5660, 'roof'); p.gable(.03, .14, .015, .25, .048, .13)
p.paint(0xffd98a, 'glow'); for (let i = 0; i < 6; i++) p.pane(-.065 + i * .038, .04, .0756, .018, .07, 0, 1)
for (const [x, h] of [[-.05, .34], [.04, .37], [.13, .31]]) {
p.paint(pale, 'stone'); p.cone(x, .01, -.075, .03, .02, h, 10); p.paint(0xc23a26); for (const k of [.62, .86]) p.cone(x, .01 + h * k, -.075, .03 - .01 * k + .001, .03 - .01 * (k + .08) + .001, h * .08, 10)
p.paint(dark); p.cone(x, .01 + h, -.075, .021, .021, .008, 10)
}
p.paint(0x25221f, 'stone'); p.cone(-.14, .01, .07, .068, .004, .075, 9); p.cone(-.155, .01, -.01, .046, .003, .05, 8)
p.paint(iron); p.tube([[-.14, .08, .06, .009], [-.085, .15, .035, .009]], 4)
flag(p, .18, .01, .1)
}),
outfall: shape((p) => {
p.paint(0x7f766a, 'stone'); p.box(0, -.08, -.07, .34, .19, .11); p.paint(pale, 'stone'); p.box(0, .11, -.07, .36, .022, .13)
for (const x of [-.08, .08]) { p.paint(pale, 'stone'); p.cone(x, .03, -.02, .06, .06, .008, 12); p.ball(x, .035, -.017, .06, .058, .006, 12, 6); p.box(x, -.02, -.017, .12, .055, .006); p.paint(dark); p.box(x, -.02, -.012, .084, .05, .004); p.ball(x, .03, -.012, .042, .04, .005, 10, 5); p.paint(0x6fc0c8, 'glow'); p.box(x, -.045, .004, .06, .045, .026) }
p.paint(0x4f97a0, 'glow'); p.box(0, -.06, .075, .3, .048, .13); p.paint(0x7f766a, 'stone'); for (const x of [-.165, .165]) p.box(x, -.08, .065, .028, .11, .17); p.box(0, -.08, .15, .358, .1, .022)
p.paint(brick, 'stone'); p.box(-.11, .13, -.07, .09, .08, .08); p.paint(0x4c5660, 'roof'); p.gable(-.11, .21, -.07, .1, .04, .09)
p.paint(brick, 'stone'); p.cone(.11, .13, -.07, .027, .019, .2, 8); p.paint(pale, 'stone'); p.cone(.11, .33, -.07, .025, .025, .018, 8)
flag(p, .165, .02, .15)
}),
quay: shape((p) => {
p.paint(0x8d867a, 'stone'); p.box(-.04, -.09, -.04, .3, .11, .12); p.box(.075, -.09, .11, .07, .1, .2)
p.paint(0xd2b98e, 'stone'); p.box(-.1, .02, -.06, .14, .09, .075); p.paint(0xb5553c, 'roof'); p.gable(-.1, .11, -.06, .15, .055, .09); p.paint(dark); p.pane(-.1, .02, -.0215, .045, .06, 0, 1)
p.paint(timber); p.box(.045, .02, -.05, .016, .19, .016); p.tube([[.045, .2, -.05, .008], [.12, .23, .06, .006]], 5); p.tube([[.12, .23, .06, .0015], [.12, .09, .06, .0015]], 3); p.paint(0xd9c9a0); p.box(.12, .055, .06, .034, .034, .034)
p.paint(0x8a6238); for (const [x, z, y] of [[-.005, -.02, .02], [.035, .0, .02], [.015, -.01, .054]]) p.box(x, y, z, .034, .034, .034)
p.paint(0xb5684a); for (const [x, z] of [[.065, .13], [.09, .15], [.07, .175]]) p.cone(x, .01, z, .014, .014, .038, 7)
for (const [x, z] of [[-.11, .07], [-.01, .13]]) { p.paint(wood); p.tube([[x, -.008, z - .055, .004], [x, -.012, z - .02, .024], [x, -.012, z + .025, .022], [x, -.002, z + .055, .003]], 6); p.paint(timber); p.box(x, 0, z, .005, .13, .005); p.paint(0xf2ead6); p.face3([x, .125, z], [x, .035, z], [x, .035, z + .06], [1, 0, 0]); p.face3([x, .125, z], [x, .035, z + .06], [x, .035, z], [-1, 0, 0]) }
flag(p, -.18, .02, .0)
}),
dockCrane: shape((p) => {
p.paint(0x8f8a80, 'stone'); p.box(-.03, -.09, -.04, .34, .11, .18)
p.paint(0xd2402e); for (const x of [-.11, .07]) { for (const z of [-.11, -.01]) p.box(x, .02, z, .02, .26, .02); p.box(x, .14, -.06, .016, .016, .1) }
p.box(-.02, .28, -.11, .22, .026, .022); p.box(-.02, .28, -.01, .22, .026, .022); p.box(-.02, .3, .04, .03, .024, .26); p.box(-.02, .324, -.09, .012, .09, .012); p.paint(iron); p.tube([[-.02, .41, -.09, .003], [-.02, .32, .165, .003]], 3); p.tube([[-.02, .3, .14, .002], [-.02, .15, .14, .002]], 3)
p.paint(0xf1ead8); p.box(-.02, .3, -.11, .06, .045, .05); p.paint(0x2f6f9a); p.box(-.02, .11, .14, .09, .042, .046)
for (const [x, z, y, c] of [[-.16, -.04, .02, 0x3f8a5a], [-.16, -.04, .062, 0xd8942f], [-.16, .03, .02, 0x2f6f9a], [.135, -.06, .02, 0xd8942f], [.135, -.06, .062, 0xb53b2c], [.135, .01, .02, 0x6a5a9a]]) { p.paint(c); p.box(x, y, z, .075, .04, .046) }
p.paint(0x33414c); p.tube([[-.2, -.015, .14, .012], [-.14, -.015, .14, .04], [.08, -.015, .14, .04], [.16, .0, .14, .006]], 6); p.paint(0xf1ead8); p.box(-.13, .022, .14, .05, .05, .05)
flag(p, .16, .02, -.11)
}),
shipway: shape((p) => {
p.paint(0x8d867a, 'stone'); p.box(0, -.08, -.02, .26, .085, .38); p.paint(0x6a5138); for (let i = 0; i < 8; i++) p.box(0, .005, -.17 + i * .047, .17, .008, .018)
p.paint(wood); p.tube([[0, .06, -.19, .012], [0, .055, -.13, .058], [0, .055, .06, .06], [0, .07, .13, .034], [0, .11, .18, .006]], 8)
p.paint(0x8f2f26); p.tube([[0, .03, -.17, .012], [0, .025, -.11, .04], [0, .025, .06, .042], [0, .05, .14, .012]], 6)
p.paint(0xd9bd8a); p.box(0, .108, -.035, .095, .012, .22)
for (let i = 0; i < 4; i++) { const z = -.14 + i * .07; p.paint(0xe2c48e); for (const s of [-1, 1]) p.tube([[s * .052, .09, z, .006], [s * .06, .17, z, .004]], 4) }
p.paint(timber); for (const x of [-.11, .11]) { for (const z of [-.13, .0, .12]) p.box(x, .0, z, .01, .17, .01); p.box(x, .11, -.005, .022, .01, .27) }
p.box(.11, .17, -.13, .012, .12, .012); p.tube([[.11, .285, -.13, .006], [.0, .3, -.04, .005]], 4); p.tube([[0, .3, -.04, .0015], [0, .18, -.04, .0015]], 3)
flag(p, -.11, .17, -.13)
}),
floatingFarm: shape((p) => {
p.paint(0x4f9ec4, 'glow'); p.cone(0, -.06, 0, .27, .27, .062, 14)
for (const [x, z, r] of [[0, -.055, .12], [-.14, .09, .085], [.14, .09, .085]]) {
p.paint(0xe4e6e4, 'stone'); p.cone(x, -.005, z, r, r, .034, 12); p.paint(0x6fae45, 'leaf'); p.cone(x, .029, z, r * .9, r * .9, .012, 12)
p.paint(0xbfe6ea, 'glow'); p.ball(x, .04, z, r * .52, r * .5, r * .52, 12, 6); p.paint(0xf4f6f6); for (let i = 0; i < 3; i++) p.at(x, .041, z, i * Math.PI / 3, 1, () => p.tube([[-r * .53, 0, 0, .003], [-r * .38, r * .37, 0, .003], [0, r * .52, 0, .003], [r * .38, r * .37, 0, .003], [r * .53, 0, 0, .003]], 3))
if (p.step) { p.paint(0x3f7f34, 'leaf'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.ball(x + Math.cos(a) * r * .72, .052, z + Math.sin(a) * r * .72, r * .11, r * .1, r * .11, 6, 3) } }
}
p.paint(pale, 'stone'); p.box(0, .0, .045, .2, .016, .022); flag(p, 0, .015, .15)
}),
arcology: shape((p) => {
p.paint(0x7a7f84, 'stone'); p.box(0, -.08, 0, .34, .09, .3)
for (let k = 0; k < 6; k++) {
const w = .3 - k * .042, y = .01 + k * .078
p.paint(0xe6e9e8, 'stone'); p.box(0, y, 0, w, .062, w * .84, .9)
p.paint(0x2f8fb0, 'glow'); p.pane(0, y + .014, w * .42 * .95 + .001, w * .76, .028, 0, 1); for (const s of [-1, 1]) p.pane(s * (w * .475 + .001), y + .014, 0, w * .62, .028, s, 0)
p.paint(0x4f9a46, 'leaf'); p.box(0, y + .062, 0, w * .96, .016, w * .8)
}
p.paint(0xe6e9e8, 'stone'); p.cone(0, .48, 0, .035, .004, .13, 6); p.paint(own, 'owner'); p.box(0, .045, .128, .09, .026, .006)
}),
dam: shape((p) => {
p.paint(0x6d8a5a, 'leaf'); for (const x of [-.23, .23]) p.ball(x, -.02, -.02, .09, .14, .13, 9, 5)
p.paint(0x3f8fb8, 'glow'); p.box(0, -.06, -.11, .38, .15, .13)
for (let i = 0; i < 7; i++) { const x = -.15 + i * .05, z = -.035 + (1 - (i - 3) * (i - 3) / 9) * .04; p.paint(0xcfcabd, 'stone'); p.box(x, -.06, z, .056, .2, .034, .9); p.paint(0xe6e1d2, 'stone'); p.box(x, .14, z, .056, .018, .03) }
p.paint(0xeef7f8, 'glow'); for (const x of [-.05, 0, .05]) { p.box(x, -.01, .03, .03, .11, .012) } p.ball(0, -.035, .07, .11, .022, .045, 10, 5)
p.paint(0x3f8fb8, 'glow'); p.box(0, -.07, .13, .3, .036, .12)
p.paint(brick, 'stone'); p.box(-.13, -.04, .09, .08, .085, .06); p.paint(0x4c5660, 'roof'); p.gable(-.13, .045, .09, .09, .032, .07)
p.paint(iron); p.box(.1, .158, .002, .012, .06, .012); p.box(.07, .212, .002, .08, .01, .012)
flag(p, -.15, .158, -.035)
}),
ordu: shape((p) => {
p.paint(0xb59a68); p.cone(0, -.05, 0, .27, .25, .056, 14)
ger(p, 0, -.06, .12, 0xf1ead8, 0x2f4a6e); ger(p, -.15, .09, .065, 0xe2d8c0, 0x9a2a24); ger(p, .15, .085, .07, 0xe2d8c0, 0x9a2a24)
for (const x of [-.05, .05]) { p.paint(timber); p.box(x, 0, .1, .008, .25, .008); p.paint(0xd9a93a); p.ball(x, .262, .1, .016, .016, .016, 6, 3); p.paint(0xf1ead8); p.cone(x, .2, .1, .024, .006, .045, 9) }
p.paint(wood); for (let i = 0; i < 6; i++) p.box(-.075 + i * .03, 0, .19, .007, .04, .007); p.box(0, .03, .19, .16, .006, .006)
flag(p, .2, 0, -.06)
}),
staveChurch: shape((p) => {
const tar = 0x5a3a26, plank = 0x8a5e3a, shingle = 0x8a6a4a
p.paint(0x9a948a, 'stone'); p.box(0, -.07, 0, .3, .09, .24)
p.paint(plank); p.box(0, .02, 0, .24, .07, .17); p.paint(shingle, 'roof'); p.gable(0, .09, 0, .29, .1, .23)
p.paint(plank); p.box(0, .12, 0, .14, .13, .11); p.paint(shingle, 'roof'); p.gable(0, .25, 0, .2, .095, .16)
p.paint(plank); p.box(0, .28, 0, .075, .11, .07); p.paint(shingle, 'roof'); p.cone(0, .39, 0, .072, .02, .1, 4)
p.paint(tar); p.cone(0, .48, 0, .018, 0, .1, 5); p.paint(0xd9a93a); p.box(0, .58, 0, .004, .036, .004); p.box(0, .6, 0, .022, .004, .004)
for (const [y, x] of [[.19, .145], [.345, .1]]) for (const s of [-1, 1]) { p.paint(tar); p.tube([[s * (x - .03), y - .01, 0, .006], [s * x, y + .01, 0, .005], [s * (x + .012), y + .045, 0, .004], [s * (x - .004), y + .055, 0, .002]], 4) }
p.paint(shingle, 'roof'); p.gable(0, .08, .12, .08, .055, .07); p.paint(plank); p.box(0, .02, .11, .066, .062, .05); p.paint(dark); p.pane(0, .02, .136, .03, .052, 0, 1)
flag(p, .15, .0, .11)
}),
bazaar: shape((p) => {
p.paint(stone, 'stone'); p.box(0, -.07, 0, .4, .08, .28); p.paint(0xdcc394, 'stone'); p.box(0, .01, -.03, .36, .1, .17)
p.paint(0x6f98a6, 'roof'); for (const x of [-.12, 0, .12]) for (const z of [-.072, .012]) { p.cone(x, .11, z, .054, .054, .012, 10); p.ball(x, .122, z, .052, .048, .042, 10, 5) }
p.paint(0xd9a93a); for (const x of [-.12, 0, .12]) p.cone(x, .168, -.03, .006, 0, .03, 5)
p.paint(0xe9d6aa, 'stone'); p.box(0, .01, .062, .1, .16, .03); p.paint(0x2f7c8c); p.box(0, .17, .062, .11, .022, .036); p.paint(dark); p.pane(0, .01, .0776, .05, .085, 0, 1); p.ball(0, .095, .0745, .025, .03, .003, 8, 4)
for (const x of [-.135, -.08, .08, .135]) { p.paint(dark); p.pane(x, .015, .0552, .032, .055, 0, 1) }
for (const [x, c] of [[-.14, 0xb53b2c], [-.075, 0x2f7c8c], [.075, 0xd8942f], [.14, 0xb53b2c]]) { p.paint(c); p.box(x, .07, .082, .052, .008, .055); p.paint(wood); p.box(x, .01, .104, .044, .028, .022); p.paint(0xd9a93a); p.box(x, .038, .104, .034, .012, .016) }
flag(p, .19, .0, -.09)
}),
}
