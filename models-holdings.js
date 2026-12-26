import { shape } from './models-base.js'
import { timber, stone, dark, wood, thatch, plaster, crag, wheel } from './models-shapes.js'

const soil = 0x8b6c46, gold = 0xbd9c52, straw = 0xd0b469, leaf = 0x6e8c3e, sprout = 0x85a04a

const patch = (p, long, deep, colour) => {
const x = long / 2, z = deep / 2
p.paint(colour)
p.face3([-x, .005, -z], [x, .005, -z], [x, .005, z], [0, 1, 0]); p.face3([-x, .005, -z], [x, .005, z], [-x, .005, z], [0, 1, 0])
for (const k of [1, -1]) { p.face3([-x, .005, k * z], [x, .005, k * z], [x, -.03, k * z], [0, 0, k]); p.face3([-x, .005, k * z], [x, -.03, k * z], [-x, -.03, k * z], [0, 0, k]) }
}

const ridge = (p, x0, x1, z, half, high, colour, shade) => {
for (const [k, tone] of [[1, colour], [-1, shade]]) {
p.paint(tone)
p.face3([x0, .004, z + k * half], [x1, .004, z + k * half], [x1, high, z], [0, 1, k]); p.face3([x0, .004, z + k * half], [x1, high, z], [x0, high, z], [0, 1, k])
}
p.paint(shade)
for (const [x, way] of [[x0, -1], [x1, 1]]) p.face3([x, .004, z - half], [x, .004, z + half], [x, high, z], [way, 0, 0])
}

const rows = (count, deep, draw) => { for (let k = 0; k < count; k++) draw(-deep / 2 + (k + .5) * deep / count, k) }

const wiggle = (k) => Math.abs(Math.sin(k * 78.233)) * 43758.5453 % 1

const sun = (hex) => [16, 8, 0].reduce((all, at) => all | Math.min(255, Math.round((hex >> at & 255) * 1.3)) << at, 0)

const earthed = (hex) => [16, 8, 0].reduce((all, at) => all | Math.round((hex >> at & 255) * .62 + (0xb3a86e >> at & 255) * .38) << at, 0)

const field = (draw) => shape((p) => draw({ ...p, step: p.step, paint: (colour, kind) => p.paint(sun(earthed(colour)), kind) }, .34, .2))

const animal = (p, x, z, turn, draw) => p.at(x, 0, z, turn, 1, draw)

const hen = (p, body) => {
p.paint(body); p.ball(0, .014, 0, .012, .009, .008, 6, 3); p.ball(.012, .025, 0, .005, .005, .005, 5, 3)
p.paint(0xc0462c); p.box(.012, .029, 0, .005, .004, .002); p.paint(0x6b4a2f); p.vane([-.008, .016, 0], [-.022, .03, 0], [-.012, .012, 0]); p.box(0, 0, 0, .003, .007, .006)
}

export const modelsHoldings = {
fieldWheat: field((p, long, deep) => {
patch(p, long, deep, 0xc9a95c)
rows(7, deep, (z, k) => {
ridge(p, -long / 2 + .004, long / 2 - .004, z, deep / 13.6, .034, 0xf0cf74, 0xc9a44e)
if (p.step > 1) for (let i = 0; i < 20; i++) { const x = -long / 2 + .012 + i * .0167 + wiggle(i + k * 17) * .007; p.paint(wiggle(i * 3 + k) > .5 ? 0xfbe39a : 0xe8c466); p.cone(x, .024, z + (wiggle(i + k) - .5) * .009, .0062, .001, .024 + wiggle(i * 7 + k) * .012, 3) }
})
}),
fieldGreen: field((p, long, deep) => {
patch(p, long, deep, 0xab9566)
rows(6, deep, (z, k) => {
ridge(p, -long / 2 + .006, long / 2 - .006, z, deep / 17, .01, 0xb59e6e, 0x947c52)
for (let i = 0; p.step && i < 17; i++) { const x = -long / 2 + .016 + i * .0193, high = .017 + wiggle(i + k * 14) * .009; p.paint(wiggle(i + k) > .5 ? 0x93ab58 : 0x7d9a4a, 'leaf'); p.cone(x, .006, z, .0108, .001, high, 4) }
})
}),
fieldEarth: field((p, long, deep) => {
patch(p, long, deep, 0x9a7b54)
rows(8, deep, (z) => ridge(p, -long / 2 + .004, long / 2 - .004, z, deep / 17, .016, 0xbc9b6e, 0x8a6b47))
}),
fieldCabbage: field((p, long, deep) => {
patch(p, long, deep, 0xab9168)
rows(5, deep, (z, k) => {
ridge(p, -long / 2 + .006, long / 2 - .006, z, deep / 13, .008, 0xb89d72, 0x927a54)
for (let i = 0; i < 12; i++) { const x = -long / 2 + .02 + i * .027 + (k % 2) * .006, r = .011 + wiggle(i + k * 11) * .003; p.paint(wiggle(i * 5 + k) > .4 ? 0x94b06c : 0x749a58); p.ball(x, .012, z, r, r * .85, r, 5, 3); if (p.step > 1) { p.paint(0x5f8448, 'leaf'); p.cone(x, .006, z, r * 1.45, r * .9, .005, 5) } }
})
}),
fieldStubble: field((p, long, deep) => {
patch(p, long, deep, 0xc4ad70)
rows(7, deep, (z) => ridge(p, -long / 2 + .006, long / 2 - .006, z, deep / 24, .006, 0xdcc68a, 0xa89056))
for (let i = 0; i < 8; i++) {
const x = -long / 2 + .045 + (i % 4) * .083 + wiggle(i) * .016, z = (i < 4 ? -.047 : .047) + wiggle(i + 9) * .02
p.paint(0xc7a55a); p.cone(x, .004, z, .022, .006, .038, 6); p.paint(0x8f7a46); p.cone(x, .029, z, .0098, .0098, .004, 6); p.paint(0xe0c77c); p.cone(x, .038, z, .006, .018, .019, 6)
}
}),
fieldShrubs: field((p, long, deep) => {
patch(p, long, deep, 0xab9168)
rows(3, deep, (z, k) => {
ridge(p, -long / 2 + .006, long / 2 - .006, z, deep / 9, .009, 0xb89d72, 0x927a54)
for (let i = 0; i < 8; i++) { const x = -long / 2 + .026 + i * .041 + wiggle(i + k * 8) * .006, r = .017 + wiggle(i * 3 + k) * .005; p.paint(wiggle(i + k) > .5 ? 0x759350 : 0x64854a, 'leaf'); p.ball(x, .021, z, r, r * .9, r, 6, 4); if (p.step > 1) { p.paint(0xc98a4c); p.ball(x + r * .5, .029, z + r * .6, .0042, .0042, .0042, 4, 3); p.ball(x - r * .6, .022, z + r * .7, .0042, .0042, .0042, 4, 3) } }
})
}),
oilTank: shape((p) => {
p.paint(0x8f8b80, 'stone'); p.cone(0, -.03, 0, .068, .068, .038, 12)
p.paint(0xb9bcb8, 'metal'); p.cone(0, .008, 0, .056, .056, .07, 12); p.paint(0x8a9096); for (const y of [.028, .05]) p.cone(0, y, 0, .0575, .0575, .005, 12); p.paint(0xa7adb2, 'metal'); p.cone(0, .078, 0, .058, .006, .018, 12)
p.paint(dark); p.box(0, .008, .057, .008, .078, .004)
}),
pipes: shape((p) => {
p.paint(0x5d656c); p.tube([[-.13, .022, 0, .008], [.13, .022, 0, .008]], 6, true, true); for (const x of [-.09, 0, .09]) p.box(x, -.01, 0, .014, .032, .022)
p.paint(0xa8503c); p.tube([[.045, .022, 0, .004], [.045, .048, 0, .004]], 4); p.box(.045, .048, 0, .024, .004, .024)
}),
pumpJack: shape((p) => {
p.paint(0x4c5258); p.box(0, -.02, 0, .15, .032, .056); for (const x of [-.012, .026]) p.tube([[x, .012, 0, .007], [.007, .088, 0, .005]], 4)
p.paint(0xc0703a); p.tube([[-.072, .082, 0, .009], [.07, .104, 0, .009]], 5, true, true); p.box(.074, .08, 0, .022, .042, .022)
p.paint(dark); p.box(.076, .012, 0, .004, .07, .004); p.tube([[-.055, .042, -.02, .022], [-.055, .042, .02, .022]], 8, true, true); p.box(-.062, .042, 0, .006, .042, .006)
}),
butts: shape((p) => {
p.paint(timber); for (const x of [-.02, .02]) p.tube([[x, -.01, .012, .004], [0, .07, -.012, .004]], 4)
p.paint(0xc9a85c); p.tube([[0, .048, -.002, .03], [0, .048, .014, .03]], 10, true, true); p.paint(0xe8dcc0); p.tube([[0, .048, .014, .019], [0, .048, .016, .019]], 10, false, true); p.paint(0xa9503a); p.tube([[0, .048, .016, .008], [0, .048, .018, .008]], 8, false, true)
}),
railing: shape((p) => {
p.paint(0x8a6a48); for (let i = 0; i < 4; i++) p.box(-.075 + i * .05, -.02, 0, .009, .062, .009)
p.paint(0x9c7c56); p.box(0, .016, 0, .165, .008, .005); p.box(0, .032, 0, .165, .008, .005)
}),
poultry: shape((p) => {
for (const [x, z, turn, body] of [[0, 0, .4, 0xe8dcc0], [.038, .024, 2.6, 0x9a6b42], [-.02, .038, 4.4, 0xd8c7a2], [.026, -.03, 1.3, 0x6f5c46]]) animal(p, x, z, turn, () => hen(p, body))
}),
scarecrow: shape((p) => {
p.paint(timber); p.box(0, -.01, 0, .007, .085, .007); p.box(0, .048, 0, .056, .006, .006)
p.paint(0x8c5a44); p.cone(0, .03, 0, .02, .009, .03, 6); p.box(0, .044, 0, .044, .012, .009); p.paint(0xd8c7a2); p.ball(0, .075, 0, .01, .011, .01, 6, 4); p.paint(thatch); p.cone(0, .08, 0, .022, .002, .018, 7)
}),
woodpile: shape((p) => {
for (const [z, y] of [[-.022, .012], [0, .012], [.022, .012], [-.011, .031], [.011, .031], [0, .05]]) { p.paint(0x6f4a2a, 'wood'); p.tube([[-.045, y, z, .011], [.045, y, z, .011]], 6); p.paint(0xd2ab77); p.tube([[.045, y, z, .0105], [.049, y, z, .0105]], 6, false, true); p.tube([[-.049, y, z, .0105], [-.045, y, z, .0105]], 6, true) }
p.paint(timber); for (const x of [-.036, .036]) for (const z of [-.036, .036]) p.box(x, -.01, z, .006, .05, .006)
}),
ladder: shape((p) => {
p.paint(0x8a6a48); for (const z of [-.014, .014]) p.tube([[-.03, 0, z, .0035], [.012, .1, z, .0035]], 4)
for (let i = 1; i < 6; i++) p.box(-.03 + i * .007, i * .0165, 0, .006, .004, .03)
}),
trough: shape((p) => {
p.paint(wood, 'wood'); p.box(0, .008, 0, .1, .022, .036); for (const x of [-.038, .038]) p.box(x, -.01, 0, .009, .02, .04)
p.paint(0x6f93a6); p.box(0, .029, 0, .088, .003, .024)
}),
shelter: shape((p) => {
p.paint(timber); for (const x of [-.075, .075]) { p.box(x, -.02, -.045, .011, .098, .011); p.box(x, -.02, .045, .011, .072, .011) }
p.paint(0x9c845a); p.box(0, -.01, -.048, .15, .055, .007)
p.paint(0x8a7140, 'roof'); for (const [a, b] of [[[-.092, .083, -.062], [.092, .083, -.062]], [[.092, .048, .066], [-.092, .048, .066]]]) p.face3(a, b, [-b[0], .048, .066], [0, 1, .3])
p.face3([-.092, .083, -.062], [-.092, .048, .066], [.092, .048, .066], [0, 1, .3])
p.paint(gold); p.ball(.03, .006, -.022, .032, .018, .022, 6, 3)
}),
logStack: shape((p) => {
for (const [z, y, long] of [[-.048, .018, .2], [-.012, .018, .22], [.024, .018, .19], [.058, .018, .21], [-.03, .048, .2], [.006, .048, .18], [.042, .048, .21], [-.012, .078, .19], [.024, .078, .17]]) {
p.paint(0x6f4a2a, 'wood'); p.tube([[-long / 2, y, z, .018], [long / 2, y, z, .018]], 7)
p.paint(0xe2bd86); p.tube([[long / 2, y, z, .017], [long / 2 + .005, y, z, .017]], 7, false, true); p.tube([[-long / 2 - .005, y, z, .017], [-long / 2, y, z, .017]], 7, true)
p.paint(0xb98d5a); p.tube([[long / 2 + .005, y, z, .006], [long / 2 + .007, y, z, .006]], 6, false, true)
}
p.paint(timber); for (const x of [-.066, .066]) for (const z of [-.072, .082]) p.box(x, -.01, z, .01, .072, .01)
}),
planks: shape((p) => {
for (let level = 0; level < 5; level++) { p.paint(level % 2 ? 0xd2ab77 : 0xe2c48f, 'wood'); for (let i = 0; i < 4; i++) p.box((level % 2) * .006, level * .012, -.03 + i * .02, .13, .007, .016); p.paint(timber); for (const x of [-.045, .045]) p.box(x, level * .012 + .007, 0, .007, .005, .082) }
}),
stumps: shape((p) => {
for (const [x, z, r] of [[0, 0, .022], [.072, .045, .016], [-.05, .068, .019], [.038, -.07, .015]]) { p.paint(0x6f4a2a, 'wood'); p.cone(x, -.012, z, r * 1.35, r, .04, 8); p.paint(0xe2bd86); p.cone(x, .028, z, r, r * .95, .003, 8); p.paint(0xb98d5a); p.cone(x, .03, z, r * .45, r * .4, .002, 6) }
p.paint(0xd2ab77); for (const [x, z, a] of [[.03, .022, .7], [-.025, -.03, 2], [.05, -.02, 4]]) p.at(x, 0, z, a, 1, () => p.box(0, 0, 0, .02, .005, .008))
}),
sawFrame: shape((p) => {
p.paint(timber); for (const x of [-.055, .055]) for (const z of [-.028, .028]) p.tube([[x, -.02, z * 1.5, .007], [x, .086, z * .6, .006]], 4)
p.paint(wood); p.box(0, .083, 0, .14, .012, .042)
p.paint(0x8c6238, 'wood'); p.tube([[-.11, .105, 0, .02], [.11, .105, 0, .02]], 8); p.paint(0xe2bd86); p.tube([[.11, .105, 0, .019], [.116, .105, 0, .019]], 8, false, true)
p.paint(0xcfd6dc, 'metal'); p.box(.02, .045, 0, .004, .12, .016); p.paint(dark); p.box(.02, .165, 0, .006, .007, .044); p.box(.02, .038, 0, .006, .007, .044)
p.paint(0xe2c48f); p.cone(.015, -.004, 0, .034, .004, .022, 7)
}),
sawShed: shape((p) => {
p.paint(timber); for (const x of [-.1, .1]) for (const z of [-.062, .062]) p.box(x, -.02, z, .016, .132, .016)
p.paint(0x9c7c56, 'wood'); p.box(0, -.005, -.066, .2, .07, .008)
p.paint(0xa8604a, 'roof'); p.gable(0, .11, 0, .25, .078, .18); p.paint(0xe8dcc0); p.box(0, .184, 0, .255, .008, .012)
p.paint(0x6e4a2c, 'wood'); p.box(.01, .02, .02, .17, .022, .05); p.paint(0xd2ab77, 'wood'); p.tube([[-.075, .06, .02, .02], [.03, .06, .02, .02]], 8, true, true)
p.paint(0xdde3e8, 'metal'); p.tube([[.055, .06, .045, .044], [.055, .06, .052, .044]], 14, true, true); p.paint(dark); p.tube([[.055, .06, .042, .009], [.055, .06, .056, .009]], 6, true, true)
wheel(p, -.135, .062, .02, .082, 9); wheel(p, -.135, .062, .05, .082, 9); p.paint(wood, 'wood'); p.box(-.135, .055, .035, .016, .016, .05); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .2; p.box(-.135 + Math.cos(a) * .078, .056 + Math.sin(a) * .078, .035, .016, .012, .038) }
p.paint(0x6f93a6); p.box(-.14, -.012, .035, .11, .018, .075)
}),
oreHeap: shape((p) => {
p.paint(0x77695a, 'stone'); p.cone(0, -.02, 0, .07, .018, .058, 8)
p.paint(0x5f554a); for (const [x, y, z, r] of [[-.045, .012, .03, .019], [.02, .026, .034, .016], [.052, .004, -.012, .02], [-.012, .045, -.006, .014], [.012, .008, .062, .013]]) p.ball(x, y, z, r, r * .75, r, 5, 3)
p.paint(0xc58a4a); for (const [x, y, z] of [[-.018, .042, .028], [.038, .024, .012], [-.04, .026, .004]]) p.ball(x, y, z, .009, .007, .009, 4, 3)
}),
pitProp: shape((p) => {
p.paint(0x8a6a48); for (const x of [-.052, .052]) for (const z of [-.03, .03]) p.tube([[x * 1.35, -.02, z * 1.3, .008], [x * .5, .16, z * .5, .006]], 4)
p.paint(timber); p.box(0, .07, .022, .1, .008, .008); p.box(0, .155, 0, .072, .012, .05)
p.paint(0x6b4c31); p.tube([[0, .185, -.012, .026], [0, .185, .012, .026]], 10, true, true); p.paint(0xb3a996); p.tube([[0, .185, -.014, .008], [0, .185, .014, .008]], 6, true, true)
p.paint(dark); p.box(.027, .07, 0, .003, .115, .003); p.paint(wood, 'wood'); p.cone(.027, .048, 0, .013, .017, .024, 8)
}),
adit2: shape((p) => {
p.paint(0x8a7a64, 'stone'); p.ball(0, .012, -.07, .13, .1, .08, 9, 5); p.ball(.09, .004, -.045, .075, .062, .06, 7, 4); p.ball(-.092, .002, -.04, .07, .054, .055, 7, 4)
p.paint(0x5f7a40); p.ball(-.015, .092, -.085, .07, .03, .045, 7, 4)
p.paint(0x14100d); p.box(0, -.01, -.002, .074, .08, .03)
p.paint(0xc79a62, 'wood'); for (const x of [-.044, .044]) p.box(x, -.02, .02, .017, .1, .018); p.box(0, .078, .02, .124, .019, .022)
p.paint(0x9a7648, 'wood'); p.box(0, .1, .018, .1, .007, .034)
p.paint(0xffc45c, 'glow'); p.box(.062, .054, .028, .009, .012, .007)
}),
quarrySteps: shape((p) => {
p.paint(0xc4b492, 'stone'); p.cone(0, -.03, .02, .27, .26, .034, 14)
for (const [tier, deep, high] of [[0, -.06, .048], [1, -.115, .096], [2, -.17, .144]]) {
for (let i = 0; i < 7 - tier; i++) {
const x = -(6 - tier) * .036 + i * .072, lift = high + (wiggle(i + tier * 7) - .5) * .018, back = deep - Math.abs(x) * -.12 * 0 + (wiggle(i * 3 + tier) - .5) * .016
p.paint([0xd9ccb0, 0xc9ba9b, 0xb8a98c][(i + tier) % 3], 'stone'); p.box(x, -.03, back, .07, lift + .03, .062)
p.paint(0xe9ddc0); p.box(x, lift - .002, back, .071, .005, .063)
}
}
for (const [x, z, wide, high, seed] of [[-.2, -.22, .085, .15, 4], [-.07, -.25, .1, .18, 9], [.09, -.25, .095, .17, 2], [.21, -.21, .08, .13, 7], [-.27, -.1, .06, .085, 5], [.27, -.1, .06, .095, 11]]) crag(p, x, z, wide, high, seed, [0x9c8c6e, 0x8a7a5e, 0xac9b7a])
p.paint(0x6c854b); for (const [x, z, y] of [[-.2, -.24, .17], [.06, -.27, .2], [.21, -.22, .15]]) p.ball(x, y, z, .034, .017, .028, 6, 3)
}),
blockStack: shape((p) => {
for (const [x, y, z, turn] of [[-.045, 0, 0, .1], [.01, 0, .006, -.08], [.062, 0, -.004, .04], [-.02, .038, 0, -.05], [.036, .038, .004, .12], [.008, .076, 0, .3], [.02, 0, .062, .6]]) p.at(x, y, z, turn, 1, () => { p.paint(0xd9ccb0, 'stone'); p.box(0, 0, 0, .05, .036, .042); p.paint(0xeadfc4); p.box(0, .036, 0, .048, .003, .04) })
}),
treadCrane: shape((p) => {
p.paint(stone); p.box(0, -.03, 0, .09, .05, .09)
p.paint(timber); p.tube([[0, .02, 0, .011], [0, .25, 0, .008]], 5); p.tube([[-.05, .02, 0, .007], [0, .17, 0, .006]], 4); p.tube([[0, .2, 0, .007], [.15, .29, 0, .005]], 4); p.tube([[0, .25, 0, .003], [.15, .29, 0, .003]], 3)
p.paint(wood, 'wood'); p.tube([[-.012, .075, -.02, .05], [-.012, .075, .02, .05]], 10); p.paint(timber); for (const z of [-.021, .021]) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; p.tube([[-.012 - Math.cos(a) * .048, .075 - Math.sin(a) * .048, z, .0035], [-.012 + Math.cos(a) * .048, .075 + Math.sin(a) * .048, z, .0035]], 3) }
p.paint(dark); p.box(.148, .11, 0, .003, .18, .003)
p.paint(0xd9ccb0, 'stone'); p.box(.148, .075, 0, .046, .036, .036)
}),
sledge: shape((p) => {
p.paint(timber); for (const z of [-.024, .024]) { p.box(0, 0, z, .11, .008, .009); p.tube([[.055, .004, z, .0045], [.072, .02, z, .0035]], 4) }
p.paint(0x8a6a48); for (const x of [-.03, 0, .03]) p.box(x, .008, 0, .014, .006, .06)
p.paint(0xd9ccb0, 'stone'); p.box(-.008, .014, 0, .062, .034, .044)
p.paint(0xd9c9a0); p.tube([[.055, .012, .022, .002], [.13, .004, 0, .002], [.055, .012, -.022, .002]], 3)
}),
stall: shape((p) => {
p.paint(plaster, 'stone'); p.box(0, -.04, 0, .09, .092, .07); p.paint(0x9a5c40, 'roof'); p.gable(0, .052, 0, .108, .042, .09); p.paint(dark); p.box(.018, 0, .036, .022, .036, .003); p.paint(0xffc45c, 'glow'); p.pane(-.022, .03, .036, .016, .016, 0, 1)
}),
}
