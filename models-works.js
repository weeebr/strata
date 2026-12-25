import { shape } from './models-base.js'
import { timber, plaster, stone, dark, thatch, tile, wood, crag } from './models-shapes.js'

const flag = (p, x, z, colour) => { p.paint(0xe8e4da); p.box(x, 0, z, .005, .085, .005); p.paint(colour); p.box(x + .02, .062, z, .036, .022, .003) }
const hut = (p, x, z, w, d, h, wall, roof) => { p.paint(wall, 'stone'); p.box(x, -.02, z, w, h + .02, d); p.paint(roof, 'roof'); p.cone(x, h, z, Math.max(w, d) * .78, .002, h * .9, 4); p.paint(dark); p.box(x, 0, z + d / 2, w * .24, h * .6, .004) }

const talus = (p, wide, deep, high, back, seed) => {
const rand = (k) => Math.abs(Math.sin(seed * 12.99 + k * 78.23)) * 43758.5 % 1, sides = p.coarse ? 12 : 22
const rows = [[1.1, -.08], [.86, high * .2], [.66, high * .55], [.46, high], [0, high * 1.15]].map(([out, y], j) => Array.from({ length: sides }, (_, i) => { const a = i / sides * Math.PI * 2, far = out * (.84 + .32 * rand(i * 7 + j)); return [Math.cos(a) * wide * far, y * (j && j < 4 ? .7 + .6 * rand(i * 11 + j * 3) : 1), back + Math.sin(a) * deep * far] }))
for (let j = 0; j < 4; j++) for (let i = 0; i < sides; i++) {
const n = (i + 1) % sides, a = rows[j][i], b = rows[j][n], c = rows[j + 1][n], d = rows[j + 1][i], out = [a[0] + b[0], .9, a[2] + b[2] - 2 * back]
p.paint([0x827b73, 0x777069, 0x8c857c][(i + j) % 3]); p.face3(a, b, c, out)
p.paint(j > 1 && rand(i * 5 + j) > .72 ? 0xe6edf3 : [0x7b746c, 0x87807a][(i + j) % 2]); p.face3(a, c, d, out)
}
}

export const modelsWorks = {
quarryFace: shape((p) => {
p.paint(0xa89c86); p.cone(0, -.02, 0, .34, .33, .024, 10)
for (let i = 0; i < 7; i++) { const a = Math.PI * (1.04 + .92 * i / 6); crag(p, Math.cos(a) * .3, Math.sin(a) * .3, .085, .15 + .05 * (i % 2), 20 + i, [0x8d8473, 0x7b7262, 0x9c937f], 0xb3aa94) }
for (const [x, z, w, h] of [[-.17, -.1, .12, .075], [-.05, -.15, .13, .11], [.09, -.14, .12, .085], [.19, -.06, .1, .055]]) { p.paint(0xa79f8c); p.box(x, -.01, z, w, h, .09); p.paint(0xc4bca8); p.box(x, h - .01, z, w, .008, .09) }
for (const [x, y, z, w] of [[-.1, 0, .05, .085], [0, 0, .1, .075], [-.05, .05, .075, .07], [.16, 0, .07, .07]]) { p.paint(0xc9c2af); p.box(x, y, z, w, .05, w * .7) }
}),
sawmill: shape((p) => {
p.paint(0xb99a68, 'stone'); p.cone(0, -.02, 0, .3, .29, .023, 9)
for (const x of [-.14, .08]) for (const z of [-.19, -.04]) { p.paint(0x5a3d26, 'wood'); p.box(x, 0, z, .022, .13, .022) }
p.paint(0x8f5443, 'roof'); p.gable(-.03, .13, -.115, .3, .085, .22)
p.paint(0x6e4a2c, 'wood'); p.box(-.03, .025, -.115, .24, .022, .055); p.paint(0xd2ab77, 'wood'); p.box(-.07, .05, -.115, .16, .04, .045)
p.paint(0xcfd6dc); p.box(.035, .03, -.115, .006, .085, .06)
for (const [z, y] of [[.07, .028], [.125, .028], [.18, .028], [.097, .075], [.152, .075], [.125, .122]]) { p.paint(0x8c6238, 'wood'); p.tube([[-.17, y, z, .025], [.08, y, z, .025]], 7); p.paint(0xe2bd86, 'wood'); p.tube([[.08, y, z, .024], [.087, y, z, .024]], 7, true); p.tube([[-.177, y, z, .024], [-.17, y, z, .024]], 7, false, true) }
for (const [x, z] of [[.2, -.11], [.23, .05], [.16, .19], [-.24, -.05]]) { p.paint(0x6f4a2a, 'wood'); p.cone(x, -.004, z, .033, .028, .036, 8); p.paint(0xe2bd86, 'wood'); p.cone(x, .032, z, .027, .026, .003, 8) }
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
const pool = (x, z, r, y, colour, sides = p.coarse ? 9 : 26) => {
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
p.paint(0xb9ae93, 'stone'); p.cone(0, -.035, 0, .25, .21, .045, 10)
p.paint(0xe4e0d5, 'stone'); p.box(-.07, 0, -.06, .15, .085, .1); p.paint(0x4d6f86, 'roof'); p.box(-.07, .085, -.06, .165, .018, .115); p.box(-.07, .103, -.06, .11, .014, .07)
p.paint(dark); for (const x of [-.115, -.07, -.025]) p.box(x, .035, -.009, .026, .032, .003)
for (const x of [.09, .17]) { p.paint(0xcfcabd, 'stone'); p.cone(x, 0, -.08, .042, .028, .085, 10); p.cone(x, .085, -.08, .028, .033, .035, 10); p.paint(dark); p.cone(x, .12, -.08, .027, .027, .002, 10) }
p.paint(0xc2c8cc)
for (const z of [.06, .1]) { p.box(.02, .028, z, .3, .02, .02); p.box(-.13, .028, z - .06, .02, .02, .12) }
for (const x of [-.04, .06, .15]) { p.paint(0x6b6f73); p.box(x, 0, .08, .012, .03, .06) }
p.paint(0xc2c8cc); p.box(.17, .028, .02, .02, .02, .14); p.paint(0xc0392b); p.cone(.17, .048, .08, .016, .016, .008, 8)
for (const [x, z] of [[.13, .14], [-.02, .15]]) { p.paint(0x9b8f76, 'stone'); p.cone(x, -.01, z, .036, .018, .04, 7); p.paint(0xc2c8cc); p.cone(x, .02, z, .009, .009, .03, 6) }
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
polder: shape((p) => {
p.paint(0x2f6f9a, 'glow'); p.box(0, -.04, 0, .38, .044, .3)
for (let i = 0; i < 4; i++) { p.paint([0x8caf4e, 0xc9b257, 0x6f9a46, 0xd4695a][i]); p.box(-.135 + i * .09, -.03, .02, .072, .044, .22) }
p.paint(0x7a6a4a); for (const z of [-.14, .14]) p.box(0, -.03, z, .38, .056, .024)
p.paint(plaster, 'stone'); p.cone(.07, .02, -.13, .034, .022, .09, 8); p.paint(thatch, 'roof'); p.cone(.07, .11, -.13, .028, .001, .034, 8)
p.paint(timber); for (const s of [-1, 1]) p.tube([[.01, .105 - s * .06, -.095, .006], [.13, .105 + s * .06, -.095, .006]], 3)
}),
kampung: shape((p) => {
p.paint(0x3f86a8, 'glow'); p.cone(0, -.03, 0, .2, .2, .034, 12)
for (const [x, z] of [[-.08, -.05], [.08, -.02], [-.01, .08]]) {
p.paint(timber); for (const dx of [-.03, .03]) for (const dz of [-.022, .022]) p.box(x + dx, 0, z + dz, .007, .044, .007)
p.paint(wood); p.box(x, .044, z, .086, .045, .066); p.paint(thatch, 'roof'); p.cone(x, .089, z, .074, .002, .062, 4); p.paint(dark); p.box(x, .046, z + .034, .022, .03, .003)
}
p.paint(timber); p.box(.0, .034, .015, .17, .007, .02); p.tube([[.14, 0, .07, .008], [.155, .13, .08, .005]], 4)
p.paint(0x4f8a3d); for (let i = 0; i < 5; i++) { const a = i * 1.26; p.ball(.155 + Math.cos(a) * .03, .135, .08 + Math.sin(a) * .03, .032, .006, .012, 6, 3) }
}),
cliff: shape((p) => {
const at = (i, n) => Math.abs(Math.sin(i * 12.9898 + n * 78.233)) * 43758.5453 % 1, last = 10
const column = Array.from({ length: last + 1 }, (_, i) => {
const joint = i === 0 || i === last, x = (i / last - .5) * 1.06, z = 0, h = joint ? .62 : .58 + .09 * at(i, 3)
return { foot: [x, -.06, z + .15], waist: [x, h * .45, z + .08], lip: [x, h, z], turf: [x, .62, z - .09], back: [x, .54, z - .24] }
})
const band = (from, to, i, hint) => { const a = column[i], b = column[i + 1]; p.face3(a[from], b[from], b[to], hint); p.face3(a[from], b[to], a[to], hint) }
for (let i = 0; i < last; i++) {
p.paint([0xffffff, 0xf3f3ef, 0xffffff][i % 3]); band('foot', 'waist', i, [0, .3, 1])
p.paint([0xf7f7f3, 0xffffff, 0xecece6][i % 3]); band('waist', 'lip', i, [0, .3, 1])
p.paint([0x93a556, 0x87994c, 0x9dab5e][i % 3]); band('lip', 'turf', i, [0, 1, .2])
p.paint(0x8d9c55); band('turf', 'back', i, [0, 1, -.3])
}
for (let i = 1; i < last; i += 3) { const [x, y, z] = column[i].lip; p.paint(0xb9b29c); p.tube([[x, -.02, column[i].foot[2] + .004, .009], [x + .006, y * .92, z + .012, .003]], 4) }
p.paint(0xeeeadc); for (let i = 1; i < last; i += 2) { const [x, , z] = column[i].foot; p.ball(x + .02, 0, z + .03, .026, .018, .022, 5, 3) }
}),
salt: shape((p) => {
for (let i = 0; i < 13; i++) { const x = (i / 12 - .5) * .96, z = .05 * Math.sin(i * 2.4), r = .045 + .04 * Math.abs(Math.sin(i * 7)); p.paint(i % 2 ? 0xf4f1e6 : 0xe6dfc8, 'stone'); p.cone(x, -.02, z, r * 1.25, r, .026 + .006 * (i % 3), 7) }
p.paint(0xffffff); for (let i = 0; i < 9; i++) p.cone((i / 8 - .5) * .9, 0, .03 * Math.cos(i * 4), .012, 0, .02 + .014 * (i % 3), 4)
}),
matterhorn: shape((p) => {
const jolt = (k) => Math.abs(Math.sin(k * 78.23) * 43758.5 % 1) - .5
talus(p, .86, .84, .34, 0, 4)
const spine = [[0, -.08, 0, .86], [.01, .24, 0, .62], [.02, .55, 0, .43], [.04, .86, -.01, .3], [.08, 1.18, -.01, .2], [.13, 1.44, -.02, .14], [.23, 1.76, -.03, 0]]
const sides = p.coarse ? 12 : 16, levels = p.coarse ? 6 : 13
const rows = Array.from({ length: levels + 1 }, (_, k) => { const t = k / levels * 6, low = Math.min(5, Math.floor(t)), [x, y, z, r] = spine[low].map((v, n) => v + (spine[low + 1][n] - v) * (t - low)); return Array.from({ length: sides }, (_, i) => { const a = i / sides * Math.PI * 2 + .25 + jolt(i * 5) * .2, out = r * ([1.14, .76, .66, .82][i % 4] + jolt(k * 17 + i) * .34); return [x + Math.cos(a) * out, y + (k && r ? jolt(k * 31 + i) * .11 : 0), z + Math.sin(a) * out] }) })
for (let k = 0; k < levels; k++) for (let i = 0; i < sides; i++) {
const n = (i + 1) % sides, a = rows[k][i], b = rows[k][n], c = rows[k + 1][n], d = rows[k + 1][i], out = [a[0] + b[0], .5, a[2] + b[2]], high = k / levels
for (const [half, face] of [[0, [a, b, c]], [1, [a, c, d]]]) {
const lies = high > .12 && jolt(k * 53 + i * 11 + half * 7) * .4 + (i % 4 === 1 || i % 4 === 2 ? .34 : -.12) + high * .3 > .3
p.paint(lies ? [0xf4f7fa, 0xe6edf3][(k >> 2) % 2] : [0x857a6e, 0x776e65, 0x8d8377, 0x7e746a][(i % 4 + (k >> 1) + half) % 4]); p.face3(...face, out)
}
}
}),
torres: shape((p) => {
const jolt = (k) => Math.abs(Math.sin(k * 78.23) * 43758.5 % 1) - .5
talus(p, .86, .56, .4, -.08, 2)
for (const [x, z, h, r, lean, seed] of [[-.27, .0, .8, .17, -.04, 1], [0, -.09, 1.1, .2, .02, 5], [.28, .02, .92, .16, .06, 9], [.45, -.06, .58, .11, .03, 13], [-.45, -.08, .5, .12, -.02, 17]]) {
const rows = [[.08, 1.5], [.28, 1.12], [h * .5, .98], [h * .66, .9], [h * .78, .74], [h * .9, .6], [h, .26]].map(([y, k], j) => Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2 + seed, out = r * k * (1 + jolt(seed * 13 + i) * .55 + jolt(j * 29 + i + seed) * .42 - (i % 3 === 1 ? .28 : 0)); return [x + lean * y + Math.cos(a) * out, y + (j ? jolt(seed * 7 + i * 3 + j) * (j > 4 ? .2 : .11) : 0), z + Math.sin(a) * out * .8] }))
for (let j = 0; j < 6; j++) for (let i = 0; i < 11; i++) {
const n = (i + 1) % 11, a = rows[j][i], b = rows[j][n], c = rows[j + 1][n], d = rows[j + 1][i], out = [a[0] + b[0] - 2 * x, .2, a[2] + b[2] - 2 * z]
const crack = i % 3 === 0 || i % 3 === 1, snow = crack && jolt(seed * 3 + i * 5 + j * 11) > (j < 2 ? -.05 : .28)
p.paint(snow ? 0xe9eff4 : crack ? [0x776a61, 0x6a5f58][(i + j) % 2] : [0xb59a83, 0xa58c78, 0xc2a993, 0x9b8676][(i * 2 + j + (jolt(i + j * 7) > 0)) % 4]); p.face3(a, b, c, out); p.face3(a, c, d, out)
}
for (let i = 0; i < 11; i++) { p.paint(jolt(seed + i * 9) > .15 ? 0xe9eff4 : 0x6a5f58); p.face3(rows[6][i], rows[6][(i + 1) % 11], [x + lean * h, h + .02 + jolt(seed * 5) * .08, z], [0, 1, 0]) }
}
}),
halfDome: shape((p) => {
const jolt = (k) => Math.abs(Math.sin(k * 78.23) * 43758.5 % 1) - .5
const at = (i, j) => { const a = Math.PI / 2 + i / 10 * Math.PI, b = j / 7 * Math.PI / 2, out = 1 + (i && i < 10 ? jolt(i * 11 + j) * .22 + (j % 2 ? .05 : -.02) : 0); return [.16 + Math.cos(a) * .6 * Math.cos(b) ** .55 * out, -.08 + Math.sin(b) ** .8 * 1.2, Math.sin(a) * .38 * Math.cos(b) ** .55 * out] }
for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) {
const out = [at(i + .5, j)[0], .3, at(i + .5, j)[2]]
p.paint(jolt(i * 3 + 40) > .18 ? [0x8f8a81, 0x7d786f][j % 2] : j > 4 ? [0xece9e2, 0xdfdbd2][i % 2] : [0xc9c5bd, 0xb5b0a7, 0xd5d1c9][(i + j * 2) % 3]); p.face3(at(i, j), at(i + 1, j), at(i + 1, j + 1), out); p.paint(jolt(i * 7 + j * 19) > .3 ? 0x928d84 : [0xd5d1c9, 0xc3bfb6][(i + j) % 2]); p.face3(at(i, j), at(i + 1, j + 1), at(i, j + 1), out)
}
for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) {
const cut = (u, v) => [.16 + (u && u < 6 ? jolt(u * 5 + v) * .1 + jolt(u * 29) * .16 : 0), at(0, v)[1], at(0, v)[2] * (1 - u / 3)]
p.paint([0xd8d4cb, 0xbdb8ae, 0xd2cec5, 0xc6c1b7, 0xb3aea4, 0xdcd7cd][(i + (jolt(i * 13 + j * 5) > .2 ? 1 : 0)) % 6]); p.face3(cut(i, j), cut(i + 1, j), cut(i + 1, j + 1), [1, 0, 0]); p.face3(cut(i, j), cut(i + 1, j + 1), cut(i, j + 1), [1, 0, 0])
}
for (const [x, z, w, h, seed] of [[-.34, .05, .2, .2, 31], [.3, .07, .18, .16, 37], [.04, .1, .12, .09, 41], [-.46, -.14, .22, .34, 61], [.42, -.18, .2, .3, 67], [-.1, .14, .09, .06, 71]]) crag(p, x, z, w, h, seed, [0xaaa49a, 0x99938a, 0xb8b2a8])
}),
capitan: shape((p) => {
const jolt = (k) => Math.abs(Math.sin(k * 78.23) * 43758.5 % 1) - .5
const xs = [-.38, -.29, -.19, -.08, .02, .1, .18, .28, .38], front = [-.06, .06, .15, .08, .14, .06, .17, .09, -.04], high = [.42, .72, 1.02, .9, 1.16, .96, 1.08, .74, .4]
const lean = (i, t) => front[i] - t * t * .12
const at = (i, j) => { const t = j / 6; return [xs[i] * (1 - t * t * .14) + jolt(i * 9 + j) * .06, -.08 + t * (high[i] + .08), lean(i, t) + (j && j < 6 ? jolt(i * 13 + j) * .09 : 0)] }
const rear = (i, up) => [xs[i] * (up ? .8 : 1), up ? high[i] * .8 + jolt(i * 17) * .1 : -.08, up ? -.2 : -.28]
const rock = [0xdcd6ca, 0xc2bbae, 0xd1cabd, 0xaba499, 0xe6e1d6]
for (let i = 0; i < 8; i++) {
for (let j = 0; j < 6; j++) { const out = [(xs[i] + xs[i + 1]) / 2, 0, 1]; p.paint(rock[(i * 3 + (j >> 1)) % 5]); p.face3(at(i, j), at(i + 1, j), at(i + 1, j + 1), out); p.paint(rock[(i * 3 + (j >> 1) + 1) % 5]); p.face3(at(i, j), at(i + 1, j + 1), at(i, j + 1), out) }
p.paint(rock[(i + 2) % 5]); p.face3(at(i, 6), at(i + 1, 6), rear(i + 1, 1), [0, 1, .2]); p.face3(at(i, 6), rear(i + 1, 1), rear(i, 1), [0, 1, -.2])
p.paint(rock[(i + 3) % 5]); p.face3(rear(i, 0), rear(i + 1, 0), rear(i + 1, 1), [0, 0, -1]); p.face3(rear(i, 0), rear(i + 1, 1), rear(i, 1), [0, 0, -1])
}
for (const [i, side] of [[0, -1], [8, 1]]) { p.paint(rock[1]); for (let j = 0; j < 6; j++) p.face3(at(i, j), at(i, j + 1), rear(i, 0), [side, 0, 0]); p.face3(at(i, 6), rear(i, 1), rear(i, 0), [side, .3, 0]) }
for (const [x, y, z] of [[-.2, .9, -.08], [.03, 1.04, -.06], [.19, .95, -.09], [-.3, .24, .08], [.27, .34, .1]]) { p.paint(0x2f5a36); p.cone(x, y, z, .04, 0, .13, 5) }
p.paint(0xf2fbff, 'glow'); for (let k = 0; k < 15; k++) { const y = .9 - k * .066; p.ball(-.04 + jolt(k) * .03, y, lean(3, (y + .08) / .98) + .045 + k * .004, .018 + k * .0017, .058, .016, 5, 3) }
for (const [x, z, w, h, seed] of [[-.34, .1, .1, .34, 43], [.33, .1, .11, .26, 47], [-.17, .19, .075, .16, 51], [.14, .2, .09, .13, 53], [-.02, .2, .06, .06, 57]]) crag(p, x, z, w, h, seed, [0xaaa49a, 0x99938a, 0xb8b2a8])
}),
spray: shape((p) => { p.paint(0xeaf6fb, 'glow'); p.ball(0, .006, 0, .036, .02, .036, 6, 3); p.ball(.018, 0, .016, .022, .014, .018, 5, 3); p.ball(-.02, .002, -.014, .024, .014, .022, 5, 3) }),
tsingy: shape((p) => {
const rand = (k) => { const v = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v) }
const steps = p.coarse ? 2 : 4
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
if (!p.coarse && k % 3 === 0) { p.paint([0x3f6e34, 0x55843c, 0x2f5a30][k / 3 % 3], 'leaf'); p.ball(mx + (rand(k + 1800) - .5) * .1, .05 + rand(k + 2100) * .05, mz + .086, .045, .06, .045, 5, 3) }
}
}
}),
}
