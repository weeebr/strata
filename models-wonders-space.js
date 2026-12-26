import { shape } from './models-base.js'
import { crag, dark, stone } from './models-shapes.js'

export const modelsWondersSpace = {
rocket: shape((p) => {
p.paint(0x8a8c88, 'stone'); p.cone(0, -.04, 0, .24, .22, .06, 10); p.paint(0x55585a); p.box(0, .02, .13, .07, .004, .16); p.cone(-.02, .02, 0, .1, .09, .028, 10)
p.paint(0xeef1f3); p.cone(-.02, .09, 0, .046, .046, .2, 12); p.cone(-.02, .29, 0, .046, .032, .045, 12); p.cone(-.02, .335, 0, .032, .032, .1, 12); p.cone(-.02, .435, 0, .032, .012, .05, 12)
p.paint(dark); for (const y of [.11, .27, .34]) p.cone(-.02, y, 0, .0475, .0475, .014, 12)
p.paint(0xc9ced4); p.cone(-.02, .485, 0, .014, .012, .035, 8); p.paint(0xc23a26); p.cone(-.02, .52, 0, .005, .004, .045, 5)
for (const a of [.6, 2.17, 3.74, 5.31]) { const c = Math.cos(a), s = Math.sin(a); p.paint(0xeef1f3); p.cone(-.02 + c * .044, .05, s * .044, .014, .016, .06, 7); p.paint(0x55585a); p.cone(-.02 + c * .044, .035, s * .044, .019, .012, .022, 7); p.paint(0xc23a26); p.vane([-.02 + c * .046, .15, s * .046], [-.02 + c * .09, .06, s * .09], [-.02 + c * .046, .07, s * .046]) }
p.paint(0xffb347, 'glow'); p.cone(-.02, .048, 0, .034, .02, .042, 8)
p.paint(0xb5483a); for (const x of [.075, .12]) for (const z of [-.022, .022]) p.box(x, .02, z, .008, .48, .008); for (let i = 1; i < 10; i++) { p.box(.0975, i * .05, -.022, .05, .006, .006); p.box(.0975, i * .05, .022, .05, .006, .006); p.box(.075, i * .05, 0, .006, .006, .044) }
for (const y of [.2, .41]) p.box(.04, y, 0, .07, .01, .014); p.box(.0975, .5, 0, .07, .012, .06); p.paint(0xffd77a, 'glow'); p.ball(.0975, .52, 0, .009, .009, .009, 5, 3)
p.paint(0xeef1f3); p.ball(.17, .05, .09, .045, .045, .045, 10, 6); p.paint(0xd5d8da, 'stone'); p.box(-.16, .02, .07, .09, .05, .07); p.paint(0xffffff, 'owner'); p.box(-.16, .07, .07, .095, .012, .075)
}),
satellite: shape((p) => {
p.lean()
const white = 0xe8ecee, steel = 0x8f969b, red = 0xc8493a, concrete = 0xa7a296
p.paint(concrete, 'stone'); p.cone(0, -.06, 0, .23, .215, .07, 10); p.paint(0x6f6b63, 'stone'); p.box(-.07, .01, 0, .13, .016, .12); p.paint(dark); p.box(-.07, .011, .066, .04, .006, .07)
p.paint(white); p.cone(-.07, .05, 0, .032, .032, .24, 12); p.cone(-.07, .29, 0, .032, .024, .03, 12); p.cone(-.07, .32, 0, .024, .024, .05, 12); p.cone(-.07, .37, 0, .024, 0, .055, 12)
p.paint(red); for (const y of [.2, .318]) p.cone(-.07, y, 0, .0335, .0335, .014, 12); p.paint(0x3a3f45); p.cone(-.07, .026, 0, .026, .018, .026, 8)
for (const x of [-.108, -.032]) { p.paint(white); p.cone(x, .04, 0, .013, .013, .15, 8); p.paint(red); p.cone(x, .19, 0, .013, 0, .032, 8) }
p.paint(red); for (const x of [-.165, -.135]) for (const z of [-.015, .015]) p.box(x, .01, z, .005, .4, .005); for (let i = 1; i < (p.step ? 9 : 4); i++) { const y = i * (p.step ? .045 : .1); p.box(-.15, y, -.015, .035, .004, .004); p.box(-.15, y, .015, .035, .004, .004) } p.box(-.118, .24, 0, .044, .007, .008); p.box(-.118, .34, 0, .044, .007, .008)
p.paint(0xd9dde0, 'stone'); p.box(.09, .01, .06, .09, .05, .07); p.paint(0x5a6268, 'roof'); p.box(.09, .06, .06, .098, .009, .078); p.paint(0x9fd0e8, 'glow'); p.box(.09, .028, .096, .074, .016, .002)
p.paint(steel); p.box(.11, .01, -.08, .016, .075, .016); p.at(.11, .09, -.08, .7, 1, () => { p.paint(white); p.cone(0, 0, 0, .012, .062, .026, 14); p.paint(0x3a3f45); p.box(0, .018, 0, .005, .048, .005) })
for (const z of [-.02, .02]) { p.paint(white); p.ball(.03, .034, -.09 + z, .02, .022, .02, 10, 6); p.paint(steel); p.box(.03, .01, -.09 + z, .012, .012, .012) }
p.paint(0xe1b64c); p.box(.09, .33, -.04, .036, .036, .036); for (const x of [.035, .145]) { p.paint(0x335c9e); p.box(x, .344, -.04, .062, .005, .042); p.paint(0xbfc6cc); p.box(x, .346, -.04, .004, .005, .044) } p.paint(steel); p.box(.09, .366, -.04, .004, .04, .004)
p.paint(0xffffff, 'owner'); p.box(.0, .01, .17, .005, .085, .005); p.box(.026, .07, .17, .046, .028, .003)
}),
marsColony: shape((p) => {
p.lean()
const shell = 0xd6d8d8, rib = 0xf1f3f3, steel = 0x6b7278
p.paint(0xb3603c, 'stone'); p.cone(0, -.05, 0, .25, .22, .06, 13)
for (const [x, z, r] of [[-.02, -.05, .1], [-.14, .08, .056], [.14, .05, .064]]) {
p.paint(shell); p.cone(x, .008, z, r * 1.08, r * 1.04, .026, 12); p.paint(0xbfe2ee); p.ball(x, .034, z, r, r * .82, r, 12, 6)
p.paint(rib); for (let i = 0; i < 4; i++) p.tube(Array.from({ length: 7 }, (_, k) => { const a = k / 6 * Math.PI, c = Math.cos(a) * r * 1.02; return [x + c * Math.cos(i * .785), .034 + Math.sin(a) * r * .84, z + c * Math.sin(i * .785), .0035] }), 3)
p.paint(0x5d9a50, 'leaf'); if (p.step) p.ball(x, .054, z + r * .55, r * .35, r * .25, r * .3, 7, 4); p.paint(0x3a3f45); p.box(x, .008, z + r * 1.06, .022, .024, .008); p.paint(0xffd98a, 'glow'); if (p.step) for (let i = 0; i < 5; i++) { const a = .3 + i * .62; p.box(x + Math.cos(a) * r * 1.07, .016, z + Math.sin(a) * r * 1.07, .007, .009, .007) }
}
p.paint(shell); p.tube([[-.02, .026, -.05, .018], [-.14, .026, .08, .018]], 7); p.tube([[-.02, .026, -.05, .018], [.14, .026, .05, .018]], 7)
for (let i = 0; i < (p.step ? 3 : 0); i++) for (const k of [0, 1]) { const x = -.06 + i * .05, z = .12 + k * .042; p.paint(steel); p.box(x, .01, z, .004, .018, .004); p.paint(0x2f4f86); p.box(x, .028, z, .042, .004, .03); if (p.step) { p.paint(0x9fb4d0); p.box(x, .0325, z, .002, .001, .03) } }
p.paint(rib); p.box(.11, .022, .15, .05, .022, .03); p.paint(0x335c9e); p.box(.105, .044, .15, .03, .004, .032); p.paint(0x2c2a2a); for (const x of [.09, .11, .13]) for (const z of [.132, .168]) p.ball(x, .019, z, .009, .009, .006, 6, 3)
p.paint(rib); p.cone(.04, .01, -.17, .022, .022, .11, 10); p.cone(.04, .12, -.17, .022, 0, .042, 10); p.paint(0xc8493a); p.cone(.04, .09, -.17, .023, .023, .012, 10); p.paint(steel); for (const a of [.3, 2.4, 4.5]) p.tube([[.04 + Math.cos(a) * .018, .04, -.17 + Math.sin(a) * .018, .004], [.04 + Math.cos(a) * .04, .008, -.17 + Math.sin(a) * .04, .004]], 4)
for (const [x, z, h, seed] of [[-.19, -.08, .045, 3], [.2, -.09, .035, 7], [-.18, .15, .02, 11]]) crag(p, x, z, h, h, seed, [0x9c4f34, 0xb3603c, 0x87442e])
p.paint(0x3a3f45); p.box(.17, .008, -.12, .006, .14, .006); p.paint(0xffffff, 'owner'); p.box(.197, .108, -.12, .048, .032, .003)
}),
spaceArray: shape((p) => {
p.paint(0x9a958a, 'stone'); p.box(0, -.06, 0, .36, .07, .26)
for (const [x, z, s] of [[-.09, -.05, 1.25], [.1, -.02, .95], [-.01, .09, .7]]) { p.paint(0xc9ced2); p.box(x, .01, z, .022 * s, .1 * s, .022 * s); p.at(x, .11 * s, z, -.5, s, () => { p.paint(0xeef1f3); p.cone(0, 0, 0, .018, .1, .045, 16); p.paint(0xb9c0c6); p.cone(0, .045, 0, .1, .095, .004, 16); p.paint(0x4a5058); p.tube([[-.07, .045, 0, .003], [0, .12, 0, .003], [.07, .045, 0, .003]], 3); p.paint(0xff5a3c, 'glow'); p.ball(0, .12, 0, .009, .009, .009, 5, 3) }) }
p.paint(0xe6e8e6, 'stone'); p.box(.13, .01, .09, .07, .05, .05); p.paint(0xffd98a, 'glow'); p.pane(.13, .022, .116, .05, .018, 0, 1)
}),
biosphere: shape((p) => {
p.paint(0x8f9a86, 'stone'); p.cone(0, -.05, 0, .24, .23, .07, 16)
p.paint(0x4f8a3d); for (const [x, z, r] of [[-.07, -.04, .065], [.06, -.06, .055], [.02, .07, .07], [-.09, .08, .045], [.11, .05, .045]]) { p.ball(x, .05, z, r, r * 1.15, r, 8, 5) }
p.paint(0x6ca348); p.ball(-.01, .13, -.01, .06, .075, .06, 8, 5); p.paint(0x4fa6c4); p.box(.07, .022, .11, .07, .006, .04)
p.paint(0xf1f4f4); const R = .215; for (let i = 0; i < 6; i++) p.tube(Array.from({ length: 11 }, (_, k) => { const a = k / 10 * Math.PI, c = Math.cos(a) * R; return [c * Math.cos(i * Math.PI / 6), .02 + Math.sin(a) * R, c * Math.sin(i * Math.PI / 6), .0045] }), 3)
for (const h of [.35, .7, .93]) { const r = R * Math.sqrt(1 - h * h); p.tube(Array.from({ length: 17 }, (_, k) => { const a = k / 16 * Math.PI * 2; return [Math.cos(a) * r, .02 + h * R, Math.sin(a) * r, .004] }), 3) }
}),
tomorrow: shape((p) => {
p.paint(0xd6d2c8, 'stone'); p.cone(0, -.06, 0, .2, .18, .08, 14); p.cone(0, .02, 0, .12, .11, .03, 14)
for (let k = 0; k < 3; k++) { p.paint([0xe8ecef, 0xc9d6df, 0xaac2d2][k]); p.tube(Array.from({ length: 13 }, (_, i) => { const u = i / 12, a = u * 4.2 + k * 2.094, r = .085 * (1 - u) ** .8 + .006; return [Math.cos(a) * r, .05 + u * .55, Math.sin(a) * r, .017 * (1 - u * .7)] }), 5) }
p.paint(0x7fe8ff, 'glow'); p.ball(0, .66, 0, .032, .038, .032, 10, 6); for (const [y, r] of [[.24, .1], [.42, .07]]) p.tube(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2; return [Math.cos(a) * r, y + Math.sin(a) * .018, Math.sin(a) * r, .0045] }), 3)
}),
}
