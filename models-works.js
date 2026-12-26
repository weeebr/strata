import { shape } from './models-base.js'
import { timber, plaster, stone, dark, thatch, tile, wood } from './models-shapes.js'
import { modelsHoldings } from './models-holdings.js'

const flag = (p, x, z, colour) => { p.paint(0xe8e4da); p.box(x, 0, z, .005, .085, .005); p.paint(colour); p.box(x + .02, .062, z, .036, .022, .003) }
const hut = (p, x, z, w, d, h, wall, roof) => { p.paint(wall, 'stone'); p.box(x, -.02, z, w, h + .02, d); p.paint(roof, 'roof'); p.cone(x, h, z, Math.max(w, d) * .78, .002, h * .9, 4); p.paint(dark); p.box(x, 0, z + d / 2, w * .24, h * .6, .004) }


export const modelsWorks = {
...modelsHoldings,
trader: shape((p) => {
p.paint(0x7a5532); p.ball(.038, .036, 0, .026, .017, .015, 8, 5); p.tube([[.054, .042, 0, .009], [.072, .062, 0, .007]], 5); p.ball(.078, .064, 0, .012, .008, .007, 6, 4)
for (const x of [.022, .052]) for (const z of [-.008, .008]) p.box(x, 0, z, .006, .028, .006)
p.paint(0x6b4a2f); p.box(-.022, .026, 0, .058, .012, .042); p.tube([[.006, .032, .012, .0025], [.028, .036, .012, .0025]], 4)
p.paint(0xe9dfc4); p.tube([[-.046, .048, 0, .02], [.002, .048, 0, .02]], 8, true, true)
p.paint(0xffffff, 'owner'); p.tube([[-.03, .048, 0, .0212], [-.014, .048, 0, .0212]], 8)
for (const side of [-1, 1]) { p.paint(0x3a2a1c); p.tube([[-.024, .019, side * .022, .019], [-.024, .019, side * .028, .019]], 9, true, true) }
}),
grainSilo: shape((p) => {
p.paint(0xa2967f, 'stone'); p.box(.02, -.08, 0, .2, .095, .11)
for (const [x, high] of [[-.035, .2], [.05, .17]]) { p.paint(0xc9ced4, 'metal'); p.cone(x, .015, 0, .04, .04, high, 12); p.paint(0x7d8890); for (let k = 1; k < 4; k++) p.cone(x, .015 + k * high / 4, 0, .0415, .0415, .006, 12); p.paint(0x9aa4ad, 'metal'); p.cone(x, .015 + high, 0, .043, .006, .036, 12) }
p.paint(0x6d757c); p.tube([[.1, .015, .02, .006], [.052, .215, .008, .005]], 4)
}),
tractor: shape((p) => {
p.paint(0xc23a26); p.box(.012, .022, 0, .074, .03, .036); p.box(-.022, .05, 0, .03, .012, .04)
p.paint(0x2b2a28); p.box(-.024, .062, 0, .03, .03, .034); p.paint(0xe6e2d6); p.box(-.024, .092, 0, .042, .006, .044); p.paint(0x3a3a38); p.box(.032, .052, .01, .006, .032, .006)
for (const [x, r, z] of [[-.026, .028, .027], [.036, .017, .023]]) for (const side of [-1, 1]) { p.paint(0x1c1a18); p.tube([[x, r, side * z - .007, r], [x, r, side * z + .007, r]], 9, true, true); p.paint(0xe8b93a); p.tube([[x, r, side * z - .0085, r * .42], [x, r, side * z + .0085, r * .42]], 7, true, true) }
}),
airstrip: shape((p) => {
p.paint(0x9a9488, 'stone'); p.box(0, -.03, -.04, .66, .033, .36)
p.paint(0x44474c); p.box(0, .004, .03, .66, .008, .15)
p.paint(0xf2f2ea); for (let i = 0; i < 7; i++) p.box(-.26 + i * .087, .009, .03, .045, .002, .012); for (const x of [-.31, .31]) for (const z of [-.02, .01, .05, .08]) p.box(x, .009, z, .03, .002, .012)
p.paint(0x7d858c, 'stone'); p.box(.17, 0, -.15, .17, .075, .11); p.paint(0x5d656c, 'roof'); p.gable(.17, .075, -.15, .19, .05, .13); p.paint(0x2a2d31); p.box(.17, 0, -.093, .11, .06, .004)
p.paint(0xc9c4b4); p.box(-.22, 0, -.15, .045, .16, .045); p.paint(0x3f5a70); p.box(-.22, .16, -.15, .085, .042, .085); p.paint(0xd8d4c8); p.box(-.22, .202, -.15, .095, .012, .095)
p.paint(0xd9dde0); p.tube([[-.11, .045, -.08, .006], [-.07, .045, -.08, .022], [.04, .045, -.08, .018], [.08, .05, -.08, .006]], 8); p.box(-.015, .042, -.08, .05, .008, .2); p.box(.065, .048, -.08, .025, .006, .08); p.paint(0xffffff, 'owner'); p.box(.07, .05, -.08, .03, .045, .006)
p.paint(0x2a2d31); for (const z of [-.11, -.05]) p.box(-.02, 0, z, .016, .03, .01)
p.paint(0x6c7278); p.box(.3, 0, .15, .006, .09, .006); p.paint(0xe8862a); p.box(.33, .072, .15, .055, .022, .012)
}),
missileSilo: shape((p) => {
p.paint(0x8f8b80, 'stone'); p.cone(0, -.02, 0, .23, .21, .034, 8)
for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = (i + 1) / 16 * Math.PI * 2, at = (t, r) => [Math.cos(t) * r, .0155, Math.sin(t) * r]; p.paint(i % 2 ? 0x2b2b2d : 0xd7a92c); p.face3(at(a, .11), at(b, .11), at(b, .135), [0, 1, 0]); p.face3(at(a, .11), at(b, .135), at(a, .135), [0, 1, 0]) }
p.paint(0x17181a); p.cone(0, .016, 0, .11, .11, .002, 16); p.paint(0x7c838a); p.cone(0, .014, 0, .048, .048, .016, 10); p.cone(0, .03, 0, .048, .006, .045, 10)
for (const s of [1, -1]) { p.paint(0x6d7072, 'stone'); p.face3([s * .115, .016, -.09], [s * .115, .016, .09], [s * .2, .1, .09], [-s, 1, 0]); p.face3([s * .115, .016, -.09], [s * .2, .1, .09], [s * .2, .1, -.09], [-s, 1, 0]); p.face3([s * .125, .012, -.09], [s * .125, .012, .09], [s * .21, .096, .09], [s, -1, 0]); p.face3([s * .125, .012, -.09], [s * .21, .096, .09], [s * .21, .096, -.09], [s, -1, 0]) }
p.paint(0x85806f, 'stone'); p.box(-.04, -.02, -.2, .12, .07, .06); p.paint(0x33363a); p.box(-.04, -.02, -.169, .03, .048, .003); p.paint(0x3a3c40); p.cone(.075, 0, -.19, .004, .003, .15, 4); p.paint(0xffffff, 'owner'); p.box(.093, .12, -.19, .036, .026, .003)
}),
fissure: shape((p) => {
const pool = (x, z, r, y, colour, sides = !p.step ? 9 : 26) => {
const rim = Array.from({ length: sides }, (_, i) => { const t = i / sides * Math.PI * 2, far = r * (1 + .17 * Math.sin(t * 3 + x * 31) + .09 * Math.sin(t * 7 + z * 17) + .05 * Math.sin(i * 12.99)); return [x + Math.cos(t) * far, z + Math.sin(t) * far * .88] })
p.paint(colour); rim.forEach(([ax, az], i) => { const [bx, bz] = rim[(i + 1) % sides]; p.face3([x, y, z], [ax, y, az], [bx, y, bz], [0, 1, 0]); p.face3([ax, y, az], [ax, y - .014, az], [bx, y - .014, bz], [ax - x, .3, az - z]); p.face3([ax, y, az], [bx, y - .014, bz], [bx, y, bz], [ax - x, .3, az - z]) })
}
for (const [x, z, r, y] of [[0, 0, .25, .004], [-.2, .1, .12, .0035], [.19, .1, .13, .0045], [.1, -.16, .12, .005]]) pool(x, z, r, y, 0xd8cba6)
for (const [x, z, size, y] of [[-.07, .03, 1, .009], [.15, .11, .55, .0094]]) for (const [i, [r, colour]] of [[.16, 0xb8622a], [.137, 0xe3a12c], [.11, 0xe9d566], [.09, 0x55c0ad], [.062, 0x1f86ad], [.034, 0x10486e]].entries()) pool(x, z, r * size, y + i * .0009, colour)
for (const [r, y, colour] of [[.07, .022, 0xcabd98], [.048, .04, 0xe4d9b8], [.028, .056, 0xf2ead2], [.012, .058, 0x2b231d]]) pool(.11, -.12, r, y, colour)
p.paint(0xe8f6f8, 'glow'); p.cone(.11, .056, -.12, .011, .005, .11, 7); p.ball(.11, .17, -.12, .022, .018, .022, 7, 4)
for (let i = 0; i < 9; i++) { const a = i * 2.39996, d = .024 + .022 * (i % 3); p.ball(.11 + Math.cos(a) * d, .15 - (i % 3) * .028, -.12 + Math.sin(a) * d, .009, .011, .009, 5, 3) }
for (const [x, z, s] of [[-.2, -.1, 1], [-.12, -.17, .7], [.02, .2, .8]]) { p.paint(0x8a7a62, 'stone'); p.ball(x, .006, z, .03 * s, .022 * s, .026 * s, 7, 4) }
}),
geothermalPlant: shape((p) => {
p.paint(0x8f8674, 'stone'); p.cone(0, -.035, 0, .27, .23, .045, 10)
p.paint(0xff8a2a, 'glow'); for (const [x, z, w, d] of [[-.2, .1, .07, .012], [-.15, .135, .012, .06], [.02, .2, .09, .012]]) p.box(x, .01, z, w, .002, d)
for (const x of [.08, .185]) { p.paint(0xe9e6dc, 'stone'); p.cone(x, 0, -.08, .07, .042, .075, 12); p.cone(x, .075, -.08, .042, .052, .06, 12); p.paint(0xc0392b); p.cone(x, .118, -.08, .0505, .0525, .016, 12); p.paint(dark); p.cone(x, .135, -.08, .044, .044, .002, 12) }
p.paint(0xf1eee4, 'stone'); p.box(-.09, 0, -.06, .17, .08, .12); p.paint(0x2f7f8f, 'roof'); p.gable(-.09, .08, -.06, .19, .05, .14)
p.paint(0x223540); for (const x of [-.14, -.09, -.04]) p.box(x, .028, .001, .03, .036, .003)
p.paint(0xe07a28); p.tube([[-.17, .03, .03, .022], [-.17, .03, .11, .022], [-.03, .03, .11, .022], [-.03, .085, .11, .022], [.07, .085, .11, .022], [.07, .03, .11, .022], [.18, .03, .11, .022], [.18, .03, -.04, .022]], 8)
p.paint(0xd9dde0, 'metal'); for (const x of [-.11, .12]) p.cone(x, .018, .11, .03, .03, .024, 8)
for (const [x, z] of [[.19, .13], [-.19, .03]]) { p.paint(0x6b6f73); p.cone(x, -.01, z, .03, .022, .05, 8); p.paint(0xd9dde0, 'metal'); p.cone(x, .04, z, .012, .012, .05, 6); p.paint(0xc0392b); p.cone(x, .09, z, .024, .024, .006, 10) }
}),
smack: shape((p) => {
p.paint(0xb4452e); p.tube([[-.11, .03, 0, .008, .012], [-.075, .014, 0, .028, .046], [.01, .012, 0, .032, .054], [.08, .022, 0, .022, .036], [.118, .052, 0, .004, .006]], 8, true, true)
p.paint(0xf4efe2); p.box(-.002, .034, 0, .17, .012, .09); p.paint(0x3c6ab0); p.box(-.062, .044, 0, .05, .046, .058); p.paint(0xf4efe2); p.box(-.062, .09, 0, .062, .008, .07)
p.paint(timber); p.box(.022, .03, 0, .009, .19, .009); p.paint(0xf6ecd2); p.face3([.028, .21, 0], [.028, .07, 0], [.112, .07, 0], [0, 0, 1]); p.face3([.028, .21, 0], [.112, .07, 0], [.028, .07, 0], [0, 0, -1])
p.paint(0xdfe9ee, 'glow'); for (let i = 0; i < 7; i++) { const a = i * 2.39996, r = .008 * Math.sqrt(i); p.ball(.062 + Math.cos(a) * r * 2, .052, Math.sin(a) * r * 2, .016, .007, .007, 5, 3) }
p.paint(0xe8a23c); for (const x of [-.05, -.01, .03]) p.ball(x, .03, .056, .012, .012, .009, 6, 3)
p.paint(0xffffff, 'owner'); p.box(.038, .212, 0, .032, .02, .003)
}),
fishHut: shape((p) => {
p.paint(0x5a3d26, 'wood'); for (const x of [-.09, .02]) for (const z of [-.05, .05]) p.box(x, -.06, z, .012, .11, .012)
p.paint(0x9a7450, 'wood'); p.box(.005, .045, 0, .25, .012, .14)
p.paint(0xe9dcc0); p.box(-.045, .057, 0, .11, .07, .095); p.paint(0xb4553a, 'roof'); p.gable(-.045, .127, 0, .135, .055, .12); p.paint(0x3a2618); p.box(-.045, .057, .049, .03, .046, .003)
p.paint(0x5a3d26, 'wood'); for (const x of [.045, .125]) p.box(x, .055, .045, .007, .09, .007); p.box(.085, .14, .045, .09, .006, .006)
p.paint(0xdfe9ee, 'glow'); for (let i = 0; i < 4; i++) p.ball(.055 + i * .02, .115, .045, .007, .022, .004, 5, 3)
p.paint(0x9a6a34); p.cone(.08, .055, -.03, .022, .03, .034, 8); p.paint(0xc9d8e0, 'glow'); p.ball(.08, .09, -.03, .026, .012, .026, 7, 3)
}),
golfCourse: shape((p) => {
p.paint(0x6f9e44); p.cone(0, -.04, 0, .34, .33, .048, 14); p.paint(0x8fc258); p.box(-.02, .008, 0, .42, .003, .08)
for (const [x, z, r] of [[-.19, -.06, .1], [.17, .11, .095], [.05, -.2, .07]]) { p.paint(0xb4e072); p.cone(x, .01, z, r, r - .006, .007, 14); flag(p, x, z, 0xd8382c); p.paint(0xe8e4da); p.box(x, .08, z, .006, .06, .006); p.paint(0xd8382c); p.box(x + .03, .112, z, .056, .032, .004) }
p.paint(0xf0dca6); for (const [x, z, r] of [[-.08, .13, .06], [.04, -.09, .048], [.24, -.01, .04], [-.24, .09, .036]]) p.cone(x, .01, z, r, r * .75, .008, 10)
p.paint(0x4a93c4); p.cone(-.09, .009, -.19, .08, .075, .006, 12)
hut(p, .2, -.17, .12, .08, .07, plaster, tile)
for (const [x, z] of [[-.14, -.04], [.12, .08]]) { p.paint(0xffffff, 'owner'); p.box(x, .03, z, .022, .042, .018); p.paint(0xd6a67f); p.ball(x, .082, z, .011, .011, .011, 6, 4); p.paint(0x2b3a55); p.box(x, .008, z, .016, .024, .014) }
}),
hockeyRink: shape((p) => {
p.paint(0x8a9096, 'stone'); p.box(0, -.05, 0, .56, .056, .46)
p.paint(0xf4fbff); p.box(0, .006, 0, .42, .006, .26)
for (const [x, colour] of [[0, 0xd0342a], [-.09, 0x2f6fc0], [.09, 0x2f6fc0]]) { p.paint(colour); p.box(x, .012, 0, .012, .002, .25) }
p.paint(0xd0342a); p.cone(0, .012, 0, .04, .04, .002, 16); p.paint(0xf4fbff); p.cone(0, .0145, 0, .03, .03, .001, 16)
p.paint(0xf2f2ea); for (const z of [-.135, .135]) p.box(0, .006, z, .44, .036, .01); for (const x of [-.215, .215]) p.box(x, .006, 0, .01, .036, .28)
for (const k of [1, -1]) for (let row = 0; row < 3; row++) { p.paint(row % 2 ? 0x2f4f7f : 0xffffff, row % 2 ? 'plain' : 'owner'); p.box(0, .006, k * (.16 + row * .028), .4, .026 + row * .026, .028) }
p.paint(0xd0342a); for (const x of [-.17, .17]) { for (const z of [-.035, .035]) p.box(x, .012, z, .007, .042, .007); p.box(x, .054, 0, .007, .007, .077) }
for (const x of [-.26, .26]) for (const z of [-.2, .2]) { p.paint(0x55595e); p.box(x, 0, z, .01, .2, .01); p.paint(0xfff1b0); p.box(x, .2, z, .045, .03, .02) }
for (const [x, z, colour] of [[-.07, .045, 0xffffff], [.05, -.05, 0x1f2a44], [.03, .06, 0xffffff], [-.03, -.06, 0x1f2a44], [.14, .01, 0xffffff]]) { p.paint(colour, colour === 0xffffff ? 'owner' : 'plain'); p.box(x, .028, z, .022, .042, .018); p.paint(0x23262c); p.box(x, .012, z, .016, .02, .014); p.paint(0xd6a67f); p.ball(x, .08, z, .011, .011, .011, 6, 4); p.paint(wood); p.box(x + .022, .014, z, .034, .005, .005) }
}),
mission: shape((p) => {
p.paint(0xefe2c4, 'stone'); p.box(-.02, -.04, -.02, .17, .13, .11); p.box(.095, -.04, .0, .065, .23, .065)
p.paint(tile, 'roof'); p.cone(-.02, .09, -.02, .125, .002, .07, 4); p.cone(.095, .19, 0, .052, .002, .065, 4)
p.paint(dark); p.box(.095, .13, .033, .024, .036, .003); p.box(-.02, 0, .036, .034, .055, .003)
p.paint(timber); p.box(.095, .25, 0, .006, .042, .006); p.box(.095, .272, 0, .026, .006, .006)
p.paint(0xefe2c4, 'stone'); for (let i = 0; i < 5; i++) p.box(-.15 + i * .055, -.02, .11, .014, .072, .014); p.box(-.04, .052, .11, .236, .014, .022)
}),
mekewap: shape((p) => {
for (const [x, z, r] of [[-.07, -.04, .075], [.09, .02, .06]]) {
p.paint(0x8a6a45); p.ball(x, -.005, z, r, r * .95, r, 9, 5); p.paint(0x6d4f30); p.cone(x, r * .55, z, r * .86, r * .84, .007, 9); p.paint(dark); p.box(x, 0, z + r * .93, r * .42, r * .55, .008)
}
p.paint(wood); for (const x of [-.06, .04]) p.box(x, 0, .11, .007, .075, .007); p.box(-.01, .068, .11, .12, .006, .006)
p.paint(0x9a4a32); for (let i = 0; i < 4; i++) p.box(-.04 + i * .022, .034, .11, .012, .034, .003)
p.paint(0xff9a3a, 'glow'); p.cone(.1, 0, .11, .016, .001, .03, 6)
}),
pa: shape((p) => {
const ring = (wide, y, high, shade) => { p.paint(shade); p.cone(0, y, 0, wide, wide * .86, high, 14) }
ring(.31, -.03, .06, 0x6f7f45); ring(.235, .03, .046, 0x8a6f4c); ring(.205, .046, .034, 0x74874a); ring(.15, .08, .036, 0x8a6f4c); ring(.125, .096, .026, 0x7f9150)
for (const [r, y, n, high] of [[.235, .076, 30, .056], [.15, .12, 20, .052]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < .26) continue; p.paint(i % 3 ? wood : timber); p.box(Math.cos(a) * r * .9, y - .012, Math.sin(a) * r * .9, .011, high + (i % 2) * .012, .011) }
for (const [x, z, w] of [[-.05, -.035, .085], [.055, 0, .065]]) { p.paint(timber); p.box(x, .11, z, w, .034, .06); p.paint(thatch, 'roof'); p.cone(x, .142, z, w * .82, .002, .058, 4); p.paint(0x9a3a2a); p.box(x, .11, z + .031, w * .3, .03, .004) }
p.paint(0x9a3a2a); for (const x of [-.045, .045]) p.box(x, .06, .222, .02, .085, .02); p.box(0, .132, .222, .125, .022, .022); p.paint(0xe8e0c8); p.ball(0, .162, .222, .016, .02, .012, 6, 3)
}),
kurgan: shape((p) => {
p.paint(0x8d9455); p.cone(0, -.03, 0, .18, .13, .075, 11); p.paint(0x9a9a5c); p.cone(0, .045, 0, .13, .06, .05, 11); p.cone(0, .095, 0, .06, .012, .024, 11)
p.paint(stone, 'stone'); for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9; p.box(Math.cos(a) * .19, -.02, Math.sin(a) * .19, .028, .046 + (i % 3) * .01, .028) }
p.box(0, .11, 0, .022, .07, .016); p.ball(0, .192, 0, .016, .018, .013, 6, 3)
}),
terraceFarm: shape((p) => {
for (let i = 0; i < 4; i++) {
const w = .36 - i * .075, z = -i * .03, y = -.04 + i * .038
p.paint(stone, 'stone'); p.box(0, y, z, w, .044, w * .72); p.paint(i % 2 ? 0x6f9a46 : 0x8caf4e); p.box(0, y + .044, z, w - .012, .005, w * .72 - .012)
p.paint(i % 2 ? 0xc9b257 : 0x4f8a3d); for (let k = 0; k < 6 - i; k++) p.ball(-w / 2 + .03 + k * (w - .06) / Math.max(1, 5 - i), y + .056, z + w * .29, .014, .012, .012, 5, 3)
}
}),
nubianPyramid: shape((p) => {
for (const [x, z, r, high] of [[-.075, -.045, .1, .27], [.095, -.01, .08, .21], [-.01, .1, .062, .16]]) {
p.paint(0xc98f55, 'stone'); p.box(x, -.04, z, r * 1.6, .052, r * 1.6)
p.paint(0xd9a564, 'stone'); p.cone(x, .01, z, r, r * .1, high, 4)
p.paint(0xb4713f, 'stone'); p.cone(x, .01 + high, z, r * .11, .001, .024, 4)
p.paint(0xe6c185, 'stone'); p.box(x, 0, z + r * .78, r * .6, r * .62, r * .42); p.paint(dark); p.box(x, 0, z + r, r * .2, r * .36, .004)
}
}),
stepwell: shape((p) => {
p.paint(0x2f6f9a, 'glow'); p.box(0, -.01, 0, .1, .016, .1)
for (let i = 0; i < 3; i++) {
const half = .07 + i * .036, high = .026 + i * .03
p.paint(i % 2 ? 0xb98a5c : 0xd2a86f, 'stone')
for (const s of [-1, 1]) { p.box(0, -.04, s * half, half * 2 + .038, .04 + high, .037); p.box(s * half, -.04, 0, .037, .04 + high, half * 2) }
}
p.paint(dark); for (let i = 0; i < 6; i++) p.box(0, .03 + i * .012, .085 + i * .012, .04, .006, .012)
p.paint(0xd2a86f, 'stone'); for (const x of [-.14, .14]) { p.box(x, .086, -.14, .022, .066, .022); p.cone(x, .152, -.14, .022, .001, .036, 4) }
}),
openAirMuseum: shape((p) => {
p.paint(0x86a552); p.box(0, -.05, 0, .38, .056, .3); p.paint(0xcdbb93); p.box(0, .006, .02, .34, .002, .05); p.box(.0, .006, .08, .05, .002, .11)
hut(p, -.11, -.07, .09, .07, .06, timber, thatch); hut(p, .04, -.085, .075, .065, .085, plaster, tile); hut(p, .135, .075, .06, .06, .045, wood, thatch); hut(p, -.12, .085, .06, .05, .05, stone, tile)
p.paint(timber); for (let i = 0; i < 9; i++) if (i !== 4) p.box(-.18 + i * .045, 0, .146, .007, .034, .007); p.box(-.11, .022, .146, .14, .005, .005); p.box(.11, .022, .146, .14, .005, .005)
flag(p, .045, .11, 0xffd860)
}),
chemamull: shape((p) => {
p.paint(0x8a7a52); p.cone(0, -.03, 0, .17, .12, .045, 10)
for (const [x, z, h] of [[-.08, -.02, .16], [.015, -.055, .21], [.09, .03, .14], [-.02, .07, .12]]) {
p.paint(wood); p.box(x, .01, z, .034, h * .72, .028); p.box(x, .01 + h * .72, z, .046, h * .24, .036); p.paint(timber); p.box(x, .01 + h * .96, z, .056, .014, .044)
p.paint(dark); for (const s of [-1, 1]) p.box(x + s * .01, .01 + h * .85, z + .019, .008, .008, .003); p.box(x, .01 + h * .76, z + .019, .02, .006, .003); p.box(x, .01 + h * .45, z + .015, .034, .006, .003)
}
}),
outbackStation: shape((p) => {
p.paint(0xb9794a); p.cone(0, -.04, 0, .2, .19, .046, 10); hut(p, -.07, -.05, .12, .08, .05, plaster, 0x9aa6ad)
p.paint(timber); for (const x of [.07, .12]) for (const z of [-.085, -.035]) p.box(x, 0, z, .007, .17, .007)
p.paint(0xd9d4c8); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; p.tube([[.095 - Math.cos(a) * .055, .19 - Math.sin(a) * .055, -.025, .006], [.095 + Math.cos(a) * .055, .19 + Math.sin(a) * .055, -.025, .006]], 3) }
p.paint(0x8d949a); p.cone(.11, 0, .07, .04, .04, .055, 9); p.paint(timber); for (let i = 0; i < 7; i++) p.box(-.15 + i * .033, 0, .115, .007, .038, .007); p.box(-.05, .024, .115, .21, .006, .005)
for (const [x, z] of [[-.08, .065], [-.02, .08]]) { p.paint(0xeee8da); p.ball(x, .026, z, .022, .016, .015, 7, 4); p.paint(dark); p.ball(x + .022, .034, z, .009, .009, .008, 5, 3); p.box(x, 0, z, .022, .016, .012) }
}),
dike: shape((p) => {
const profile = [[-.11, -.06], [-.055, -.004], [-.028, .012], [-.008, .019], [.014, .017], [.038, -.02]]
const rows = profile.map(([z, y], r) => Array.from({ length: 13 }, (_, c) => [(c / 12 - .5) * 1.04, y + .004 * Math.sin(c * 2.3 + r), z + .014 * Math.sin(c * 1.3 + r * .4) + .006 * Math.sin(c * 3.1)]))
p.skin(rows, [0xc4ab78, 0x9a9452, 0x75803a, 0x848a46, 0x6f7636], () => [0, 1, -.3], 'plain')
}),
rampart: shape((p) => { p.paint(0x8f7f66, 'stone'); p.box(0, -.12, 0, .5, .14, .062); p.paint(0xa8967a, 'stone'); p.box(0, .02, 0, .5, .03, .05); p.paint(0x7d6f59, 'stone'); for (let i = 0; i < 7; i++) p.box(-.215 + i * .072, .048, .004 * Math.sin(i * 2.6), .05, .008 + .006 * (i % 3), .042) }),
rampartGate: shape((p) => { for (const x of [-.165, .165]) { p.paint(0x8f7f66, 'stone'); p.box(x, -.12, 0, .17, .14, .062); p.paint(0xa8967a, 'stone'); p.box(x, .02, 0, .17, .03, .05) } for (const x of [-.072, .072]) { p.paint(0x99876c, 'stone'); p.box(x, -.12, 0, .056, .19, .078); p.paint(0x7d6f59, 'stone'); p.box(x, .07, 0, .064, .012, .086) } p.paint(0x6b4a2e); p.box(0, .045, 0, .09, .016, .05) }),
rampartTower: shape((p) => { p.paint(0x8f7f66, 'stone'); p.cone(0, -.12, 0, .07, .056, .2, 9); p.paint(0x7d6f59, 'stone'); p.cone(0, .08, 0, .062, .062, .014, 9) }),
tulipsYellow: shape((p) => { p.paint(0x5a4028); p.box(0, -.04, 0, .74, .046, .2); p.paint(0x4f8a32); p.box(0, .006, 0, .72, .012, .18); p.paint(0xf6c21c, 'glow'); for (const z of [-.056, 0, .056]) for (let i = 0; i < 17; i++) p.ball(-.336 + i * .042, .032, z, .023, .02, .024, 5, 3) }),
tulipsRed: shape((p) => { p.paint(0x5a4028); p.box(0, -.04, 0, .74, .046, .2); p.paint(0x4f8a32); p.box(0, .006, 0, .72, .012, .18); p.paint(0xd8342c, 'glow'); for (const z of [-.056, 0, .056]) for (let i = 0; i < 17; i++) p.ball(-.336 + i * .042, .032, z, .023, .02, .024, 5, 3) }),
tulipsPink: shape((p) => { p.paint(0x5a4028); p.box(0, -.04, 0, .74, .046, .2); p.paint(0x4f8a32); p.box(0, .006, 0, .72, .012, .18); p.paint(0xe66aa8, 'glow'); for (const z of [-.056, 0, .056]) for (let i = 0; i < 17; i++) p.ball(-.336 + i * .042, .032, z, .023, .02, .024, 5, 3) }),
ditch: shape((p) => { p.paint(0x62803c); p.box(0, -.048, 0, .25, .049, .058); p.paint(0x3d86b4); p.box(0, -.045, 0, .252, .048, .044); p.paint(0x9fd0e4); for (const [x, z] of [[-.08, .008], [.02, -.01], [.09, .006]]) p.box(x, -.02, z, .034, .0234, .004); p.paint(0x55792f); for (const [x, z] of [[-.11, .027], [.04, -.028], [.1, .027]]) p.cone(x, 0, z, .009, 0, .03, 4) }),
kampung: shape((p) => {
p.paint(0x3f86a8, 'glow'); p.cone(0, -.03, 0, .2, .2, .034, 12)
for (const [x, z] of [[-.08, -.05], [.08, -.02], [-.01, .08]]) {
p.paint(timber); for (const dx of [-.03, .03]) for (const dz of [-.022, .022]) p.box(x + dx, 0, z + dz, .007, .044, .007)
p.paint(wood); p.box(x, .044, z, .086, .045, .066); p.paint(thatch, 'roof'); p.cone(x, .089, z, .074, .002, .062, 4); p.paint(dark); p.box(x, .046, z + .034, .022, .03, .003)
}
p.paint(timber); p.box(.0, .034, .015, .17, .007, .02); p.tube([[.14, 0, .07, .008], [.155, .13, .08, .005]], 4)
p.paint(0x4f8a3d); for (let i = 0; i < 5; i++) { const a = i * 1.26; p.ball(.155 + Math.cos(a) * .03, .135, .08 + Math.sin(a) * .03, .032, .006, .012, 6, 3) }
}),
salt: shape((p) => {
for (let i = 0; i < 13; i++) { const x = (i / 12 - .5) * .96, z = .05 * Math.sin(i * 2.4), r = .045 + .04 * Math.abs(Math.sin(i * 7)); p.paint(i % 2 ? 0xf4f1e6 : 0xe6dfc8, 'stone'); p.cone(x, -.02, z, r * 1.25, r, .026 + .006 * (i % 3), 7) }
p.paint(0xffffff); for (let i = 0; i < 9; i++) p.cone((i / 8 - .5) * .9, 0, .03 * Math.cos(i * 4), .012, 0, .02 + .014 * (i % 3), 4)
}),
spray: shape((p) => { p.paint(0xeaf6fb, 'glow'); p.ball(0, .006, 0, .036, .02, .036, 6, 3); p.ball(.018, 0, .016, .022, .014, .018, 5, 3); p.ball(-.02, .002, -.014, .024, .014, .022, 5, 3) }),
tsingy: shape((p) => {
const rand = (k) => { const v = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v) }
const steps = !p.step ? 2 : 4
for (let row = -5, k = 1; row <= 5; row++) {
const swing = (rand(row + 40) - .5) * .3, stature = .7 + rand(row * 3 + 80) * .55
for (let along = -1 + rand(row + 70) * .2; along < 1; k++) {
const long = .14 + rand(k) * .18, mx = along + long / 2, mz = row * .172 + mx * swing * .3 + .05 * Math.sin(mx * 6 + row * 2)
along += long * (rand(k + 600) < .16 ? 1.45 : .72)
const out = Math.hypot(mx, mz)
if (out > .98) continue
const turn = swing + (rand(k + 900) - .5) * .6, ax = Math.cos(turn), az = Math.sin(turn), wide = .03 + rand(k + 1200) * .04, high = (.3 + rand(k + 1500) * .34) * stature * (1.5 - out * out * 1.05), broken = rand(k + 2400) < .22
const tiltX = (rand(k + 2700) - .5) * .16, tiltZ = (rand(k + 3000) - .5) * .16
const at = (t, side, y, slim) => [mx + ax * t * long / 2 - az * side * wide * slim + tiltX * y, y, mz + az * t * long / 2 + ax * side * wide * slim + tiltZ * y]
const stations = Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps * 2 - 1, spike = broken ? .66 + rand(k * 5 + i) * .12 : i % 2 ? .78 + rand(k * 11 + i) * .34 : .42 + rand(k * 7 + i) * .36, h = high * spike * (1 - Math.abs(t) * .3), slim = 1 - Math.abs(t) * .45, cap = broken ? slim * .6 : 0
return { left: [at(t, 1, -.1, slim * 1.25), at(t, .9 + rand(k * 13 + i) * .4, h * .46, slim * .8), at(t * .96, cap, h, 1)], right: [at(t, -1, -.1, slim * 1.25), at(t, -.9 - rand(k * 17 + i) * .4, h * .52, slim * .8), at(t * .96, -cap, h * (broken ? .93 : 1), 1)] } })
const shade = [0xb9b6a6, 0xcbc7b5, 0xa6a596, 0xc2bbA2, 0xd6d2c1][k % 5]
for (let i = 0; i < steps; i++) for (const [side, face] of [['left', 1], ['right', -1]]) for (let band = 0; band < 2; band++) {
const a = stations[i][side][band], b = stations[i + 1][side][band], c = stations[i + 1][side][band + 1], d = stations[i][side][band + 1], normal = [-az * face, .28 + band * .2, ax * face]
p.paint(shade, 'karst'); p.face3(a, b, c, normal); p.face3(a, c, d, normal)
}
if (broken) for (let i = 0; i < steps; i++) { p.paint(0xdedac8, 'karst'); p.face3(stations[i].left[2], stations[i + 1].left[2], stations[i + 1].right[2], [0, 1, 0]); p.face3(stations[i].left[2], stations[i + 1].right[2], stations[i].right[2], [0, 1, 0]) }
for (const [end, way] of [[stations[0], -1], [stations[steps], 1]]) for (let band = 0; band < 2; band++) { p.paint(shade, 'karst'); p.face3(end.left[band], end.right[band], end.right[band + 1], [ax * way, .2, az * way]); p.face3(end.left[band], end.right[band + 1], end.left[band + 1], [ax * way, .2, az * way]) }
if (p.step && k % 3 === 0) { p.paint([0x3f6e34, 0x55843c, 0x2f5a30][k / 3 % 3], 'leaf'); p.ball(mx + (rand(k + 1800) - .5) * .1, .05 + rand(k + 2100) * .05, mz + .086, .045, .06, .045, 5, 3) }
}
}
}),
}
