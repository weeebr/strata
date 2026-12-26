import { shape } from './models-base.js'
import { dark, stone } from './models-shapes.js'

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
p.paint(0x8a857c, 'stone'); p.box(0, -.06, 0, .32, .08, .22)
p.paint(0xe8ecee); p.cone(-.07, .02, 0, .032, .032, .27, 10); p.cone(-.07, .29, 0, .032, 0, .08, 10); p.paint(0xc8493a); p.cone(-.07, .2, 0, .0335, .0335, .02, 10); for (const x of [-.11, -.03]) p.box(x, .02, 0, .012, .09, .03, .3)
p.paint(0x6b7278); p.box(-.14, .02, 0, .02, .34, .02); p.box(-.115, .3, 0, .05, .008, .008)
p.paint(0xd9dde0); p.box(.08, .02, .02, .02, .09, .02); p.at(.08, .13, .02, .7, 1, () => { p.cone(0, 0, 0, .012, .075, .03, 14); p.paint(0x3a3f45); p.box(0, .02, 0, .005, .05, .005) })
p.paint(0xe1b64c); p.box(.08, .3, -.04, .034, .034, .034); p.paint(0x335c9e); for (const x of [.02, .14]) p.box(x, .312, -.04, .07, .006, .04); p.paint(0xffffff, 'owner'); p.box(.0, .02, .112, .07, .022, .003)
}),
marsColony: shape((p) => {
p.paint(0xb3603c, 'stone'); p.cone(0, -.05, 0, .27, .24, .06, 13)
for (const [x, z, r] of [[-.02, -.05, .11], [-.14, .09, .06], [.14, .06, .07]]) { p.paint(0xd6d8d8); p.cone(x, .008, z, r * 1.08, r * 1.04, .022, 12); p.paint(0xbfe2ee); p.ball(x, .03, z, r, r * .82, r, 12, 6); p.paint(0xf1f3f3); for (let i = 0; i < 4; i++) p.tube(Array.from({ length: 7 }, (_, k) => { const a = k / 6 * Math.PI, c = Math.cos(a) * r * 1.02; return [x + c * Math.cos(i * .785), .03 + Math.sin(a) * r * .84, z + c * Math.sin(i * .785), .004] }), 3); p.paint(0x5d9a50); p.ball(x, .05, z + r * .55, r * .35, r * .25, r * .3, 7, 4) }
p.paint(0xe6e8e8); p.tube([[-.02, .03, -.05, .022], [-.14, .03, .09, .022]], 7); p.tube([[-.02, .03, -.05, .022], [.14, .03, .06, .022]], 7); p.paint(0x6b7278); p.box(.06, .0, .17, .05, .03, .032); for (const x of [.04, .08]) p.ball(x, .012, .19, .012, .012, .008, 6, 3)
p.paint(0x3a3f45); p.box(.17, .0, -.11, .006, .14, .006); p.paint(0xffffff, 'owner'); p.box(.2, .1, -.11, .05, .034, .003)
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
