import { shape } from './models-base.js'
import { crag, dark, stone, timber, windows } from './models-shapes.js'

export const modelsWondersSacred = {
sophia: shape((p) => {
const wall = 0xcf8a6e, trim = 0xe8d3b8, lead = 0x8f9aa6
p.paint(wall, 'stone'); p.box(0, -.06, 0, .34, .17, .22); p.box(0, .11, 0, .24, .06, .18)
windows(p, [[-.12, .04, .111, 0, 1], [-.06, .04, .111, 0, 1], [0, .04, .111, 0, 1], [.06, .04, .111, 0, 1], [.12, .04, .111, 0, 1]], .022, .04)
p.paint(trim, 'stone'); p.cone(0, .17, 0, .1, .096, .045, 14); p.paint(dark); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; p.pane(Math.cos(a) * .098, .18, Math.sin(a) * .098, .012, .024, Math.cos(a), Math.sin(a)) }
p.paint(lead, 'roof'); p.cone(0, .215, 0, .104, .084, .032, 14); p.cone(0, .247, 0, .084, .046, .03, 14); p.cone(0, .277, 0, .046, 0, .018, 14); p.paint(0xe9c06a); p.box(0, .29, 0, .006, .045, .006)
for (const x of [-.125, .125]) { p.paint(lead, 'roof'); p.ball(x, .11, 0, .06, .055, .075, 10, 5) }
for (const x of [-.19, .19]) for (const z of [-.115, .115]) { p.paint(trim, 'stone'); p.cone(x, -.06, z, .019, .014, .38, 8); p.cone(x, .25, z, .021, .021, .012, 8); p.paint(lead, 'roof'); p.cone(x, .32, z, .016, 0, .08, 8) }
}),
potala: shape((p) => {
const white = 0xf1ece0, red = 0x8e3b32, gold = 0xe2b440
crag(p, -.13, -.02, .2, .12, 3, [0x8a7a66, 0x776857, 0x9a8a74], 0x6f8a45); crag(p, .13, -.02, .2, .11, 8, [0x8a7a66, 0x776857, 0x9a8a74], 0x6f8a45)
p.paint(white, 'stone'); p.box(0, .02, .075, .34, .09, .08, .96); p.box(-.12, .07, .0, .13, .13, .11, .94); p.box(.12, .07, .0, .13, .12, .11, .94)
p.paint(red, 'stone'); p.box(0, .08, -.005, .15, .19, .12, .94); p.paint(0x5f2a24, 'roof'); p.box(0, .27, -.005, .148, .018, .12); for (const x of [-.12, .12]) p.box(x, x < 0 ? .2 : .19, 0, .128, .016, .108)
p.paint(dark); for (const y of [.11, .15, .19, .23]) for (const x of [-.045, -.015, .015, .045]) p.pane(x, y, .0575 - (y - .08) * .01, .012, .022, 0, 1)
for (const y of [.1, .145]) for (const x of [-.155, -.12, -.085, .085, .12, .155]) p.pane(x, y, .0555, .012, .022, 0, 1)
for (const x of [-.13, -.09, -.05, .05, .09, .13]) p.pane(x, .05, .116, .012, .024, 0, 1)
p.paint(gold, 'roof'); for (const [x, y] of [[-.035, .288], [.035, .288], [-.12, .216]]) { p.gable(x, y, -.005, .055, .03, .06); p.box(x, y + .03, -.005, .006, .025, .006) }
p.paint(0xc9bfa8, 'stone'); for (let i = 0; i < 6; i++) p.box(-.14 + i * .045, -.04 + i * .012, .15 - i * .004, .05, .014, .03)
}),
forbidden: shape((p) => {
const red = 0xa8432f, gold = 0xd9a83c, white = 0xe6e0d0
p.paint(white, 'stone'); p.box(0, -.04, 0, .5, .05, .4)
for (const [x, z, w, d] of [[0, -.19, .5, .022], [-.24, 0, .022, .4], [.24, 0, .022, .4], [-.16, .19, .18, .022], [.16, .19, .18, .022]]) { p.paint(red, 'stone'); p.box(x, .01, z, w, .045, d); p.paint(gold, 'roof'); p.box(x, .055, z, w + .008, .014, d + .012, .7) }
const hall = (x, y, z, w, d, h, double) => {
p.paint(red); p.box(x, y, z, w * .84, h, d * .8); p.paint(dark); for (let i = 0; i < 5; i++) p.pane(x - w * .3 + i * w * .15, y, z + d * .4 + .001, w * .07, h * .75, 0, 1)
p.paint(gold, 'roof'); p.box(x, y + h, z, w * 1.1, .03, d * 1.16, .72)
if (double) { p.paint(red); p.box(x, y + h + .03, z, w * .7, .028, d * .66); p.paint(gold, 'roof'); p.box(x, y + h + .058, z, w * .92, .02, d * .96, .8) }
const top = y + h + (double ? .078 : .03)
p.paint(gold, 'roof'); p.gable(x, top, z, w * (double ? .72 : .78), .038, d * (double ? .72 : .8)); p.paint(0xf0c34a); p.box(x, top + .036, z, w * (double ? .72 : .78), .008, .012); for (const s of [-1, 1]) p.box(x + s * w * (double ? .36 : .39), top + .034, z, .012, .026, .012)
}
p.paint(white, 'stone'); p.box(0, .01, -.06, .34, .024, .18); p.box(0, .034, -.06, .28, .022, .14); p.box(0, .01, .05, .07, .02, .07)
hall(0, .056, -.06, .24, .11, .065, true); hall(0, .01, .15, .14, .065, .05, false); for (const x of [-.175, .175]) hall(x, .01, .03, .085, .13, .045, false)
p.paint(0x5d94ad); p.box(0, .012, .085, .28, .004, .022); p.paint(white, 'stone'); p.box(0, .012, .085, .05, .014, .034)
p.paint(0xffffff, 'owner'); for (const x of [-.09, .09]) p.box(x, .01, .215, .014, .085, .004)
}),
angkor: shape((p) => {
const sand = 0xb4a184, dim = 0x9a8a72
p.paint(0x5d94ad); p.box(0, -.05, 0, .54, .05, .44); p.paint(0x7f9a52, 'leaf'); p.box(0, -.04, 0, .46, .046, .36); p.paint(sand, 'stone'); p.box(0, -.02, .2, .045, .03, .08)
const lotus = (x, z, y, r, h) => { p.paint(sand, 'stone'); p.box(x, y, z, r * 2.1, h * .2, r * 2.1); for (let i = 0; i < 4; i++) { p.paint(i % 2 ? sand : dim, 'stone'); p.cone(x, y + h * (.2 + i * .17), z, r * [1, .98, .82, .56][i], r * [.98, .82, .56, .24][i], h * .17, 8) } p.paint(sand, 'stone'); p.cone(x, y + h * .88, z, r * .26, 0, h * .2, 6) }
for (const [y, w, d, h] of [[.006, .36, .28, .036], [.042, .27, .2, .04], [.082, .18, .14, .045]]) {
p.paint(dim, 'stone'); p.box(0, y, 0, w, h, d); p.paint(0x7a6a55, 'roof'); p.box(0, y + h, 0, w + .014, .01, d + .014)
p.paint(dark); for (let i = 0; i < Math.round(w / .034); i++) p.pane(-w / 2 + .022 + i * .034, y + .006, d / 2 + .001, .012, h * .55, 0, 1)
}
for (const x of [-.078, .078]) for (const z of [-.06, .06]) lotus(x, z, .137, .028, .13)
lotus(0, 0, .137, .044, .22)
for (const x of [-.165, .165]) for (const z of [-.125, .125]) lotus(x, z, .042, .023, .085)
p.paint(dim, 'stone'); for (let i = 0; i < 6; i++) p.box(0, .006 + i * .022, .15 - i * .016, .036, .022, .024)
p.paint(0x6b5540); for (const x of [-.2, .2]) { p.tube([[x, 0, .15, .006], [x, .1, .15, .004]], 4); p.paint(0x5f8a40, 'leaf'); for (let i = 0; i < 6; i++) { const a = i * 1.047; p.vane([x, .1, .15], [x + Math.cos(a) * .042, .09, .15 + Math.sin(a) * .042], [x + Math.cos(a + .5) * .02, .112, .15 + Math.sin(a + .5) * .02]) } p.paint(0x6b5540) }
p.paint(0xffffff, 'owner'); p.box(.03, .006, .225, .005, .08, .005); p.box(.05, .058, .225, .034, .026, .004)
}),
chichen: shape((p) => {
const lime = 0xd8d0ba, dim = 0xc3b99f
p.paint(0x8aa05a, 'leaf'); p.box(0, -.04, .02, .5, .046, .46)
for (let i = 0; i < 9; i++) { const w = .34 - i * .023; p.paint(i % 2 ? dim : lime, 'stone'); p.box(0, .006 + i * .022, 0, w, .022, w, .94) }
const top = .204
for (const [dx, dz, turn] of [[0, 1, 0], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) p.at(0, 0, 0, turn, 1, () => {
for (let i = 0; i < 9; i++) { p.paint(i % 2 ? 0xeee8d6 : 0xd0c6ac, 'stone'); p.box(0, .006 + i * .022, .172 - i * .0115, .07, .022, .022) }
p.paint(dim, 'stone'); for (const x of [-.041, .041]) p.tube([[x, .016, .19, .007], [x, top + .006, .082, .006]], 4)
p.paint(0x8a8268, 'stone'); for (const x of [-.041, .041]) p.box(x, .006, .2, .022, .026, .034)
})
p.paint(lime, 'stone'); p.box(0, top, 0, .12, .075, .11); p.paint(dark); for (const x of [-.032, 0, .032]) p.pane(x, top, .0555, .018, .045, 0, 1); for (const x of [-.0605, .0605]) p.pane(x, top, 0, .024, .045, Math.sign(x), 0)
p.paint(dim, 'stone'); p.box(0, top + .075, 0, .14, .016, .128); p.box(0, top + .091, 0, .1, .026, .09); for (let i = 0; i < 5; i++) p.box(-.042 + i * .021, top + .117, .04, .01, .018, .008)
p.paint(0x3f6b3a, 'leaf'); for (const [x, z] of [[-.22, -.14], [.22, -.1], [-.21, .2], [.23, .19], [-.12, -.19], [.13, -.2]]) p.ball(x, .03, z, .045, .045, .045, 7, 4)
p.paint(0xffffff, 'owner'); p.box(.16, .006, .22, .005, .085, .005); p.box(.182, .062, .22, .038, .028, .004)
}),
teocalli: shape((p) => {
const stone_ = 0xc9b48e, dim = 0xb29c78
p.paint(0x5d94ad); p.box(0, -.05, 0, .52, .05, .44); p.paint(0xd6c29a, 'stone'); p.box(0, -.04, 0, .42, .048, .34); p.box(0, -.03, .21, .06, .032, .1)
for (let i = 0; i < 5; i++) { p.paint(i % 2 ? dim : stone_, 'stone'); p.box(0, .008 + i * .036, -.02, .34 - i * .036, .036, .26 - i * .028, .94); p.paint(0xa8432f); p.box(0, .008 + i * .036 + .029, -.02, .336 - i * .036, .007, .256 - i * .028) }
for (const x of [-.043, .043]) for (let i = 0; i < 9; i++) { p.paint(i % 2 ? 0xe6d9bb : 0xd3c39c, 'stone'); p.box(x, .008 + i * .02, .135 - i * .0105, .062, .02, .022) }
p.paint(dim, 'stone'); for (const x of [-.082, 0, .082]) p.tube([[x, .02, .15, .006], [x, .19, .058, .005]], 4)
for (const [x, c, band] of [[-.055, 0xb5483a, 0xefe8d8], [.055, 0x3f6fb0, 0xefe8d8]]) {
p.paint(0xe6dcc4, 'stone'); p.box(x, .188, -.04, .082, .05, .075); p.paint(dark); p.pane(x, .188, -.0021, .026, .036, 0, 1)
p.paint(c); p.box(x, .238, -.04, .092, .05, .084, .7); p.paint(band); p.box(x, .25, -.04, .088, .008, .08); p.paint(c); for (let i = 0; i < 4; i++) p.box(x - .024 + i * .016, .288, -.03, .009, .022, .008)
}
p.paint(0xc9c4b4, 'stone'); p.cone(0, .008, .165, .03, .028, .022, 10); p.paint(0xffa53b, 'glow'); for (const x of [-.13, .13]) { p.cone(x, .04, .13, .012, 0, .035, 5) } p.paint(dim, 'stone'); for (const x of [-.13, .13]) p.box(x, .008, .13, .026, .032, .026)
p.paint(0xffffff, 'owner'); p.box(.19, .008, .14, .005, .09, .005); p.box(.212, .07, .14, .038, .028, .004)
}),
gopuram: shape((p) => {
const tones = [0xc96f5a, 0x5d8f9a, 0xd8b04a, 0x6f9a68, 0xb5607a, 0x5a78b0]
p.paint(0xc9b48c, 'stone'); p.box(0, -.04, 0, .46, .052, .34); for (const [x, z, w, d] of [[0, -.155, .44, .022], [-.215, 0, .022, .31], [.215, 0, .022, .31], [-.14, .155, .15, .022], [.14, .155, .15, .022]]) { p.paint(0xdac7a0, 'stone'); p.box(x, .012, z, w, .05, d); p.paint(0xa8432f); p.box(x, .062, z, w + .006, .008, d + .006) }
p.paint(0x5d94ad); p.box(.11, .013, -.06, .11, .004, .11)
const tower = (x, z, size) => p.at(x, 0, z, 0, size, () => {
p.paint(0xb9a78a, 'stone'); p.box(0, .012, 0, .17, .09, .11); p.paint(dark); p.pane(0, .012, .0555, .04, .07, 0, 1)
for (let i = 0; i < 6; i++) { const w = .175 - i * .02, d = .115 - i * .013, y = .102 + i * .044; p.paint(i % 2 ? 0xe6d9bd : 0xdccaa6, 'stone'); p.box(0, y, 0, w * .92, .044, d * .92); p.paint(tones[i]); p.box(0, y, 0, w, .012, d); if (p.step) for (let k = 0; k < 5; k++) { p.paint(tones[(k + i + 2) % 6]); p.box(-w * .38 + k * w * .19, y + .012, d * .47, w * .09, .024, .006) } }
p.paint(0xa8432f); p.tube([[-.038, .385, 0, .026], [.038, .385, 0, .026]], 8, true, true); p.paint(0xd8b04a, 'glow'); for (const k of [-.03, 0, .03]) p.cone(k, .408, 0, .007, 0, .035, 5)
})
tower(0, .09, 1.05); tower(-.11, -.08, .62)
p.paint(0xffffff, 'owner'); for (const x of [-.075, .075]) p.box(x, .012, .185, .012, .085, .004)
}),
sankore: shape((p) => {
const mud = 0xc08e5c, pale = 0xd4a873
p.paint(pale, 'stone'); p.box(0, -.04, .02, .44, .05, .32)
p.paint(mud, 'stone'); p.box(0, .01, -.09, .38, .09, .06); p.box(-.17, .01, .03, .045, .075, .2); p.box(.17, .01, .03, .045, .075, .2); for (const x of [-.11, .11]) p.box(x, .01, .15, .11, .065, .032)
for (let i = 0; i < 9; i++) { p.cone(-.175 + i * .044, .1, -.09, .014, 0, .045, 5) }
p.cone(0, .01, -.04, .095, .04, .3, 4); p.cone(0, .31, -.04, .04, .006, .06, 4); p.paint(0xefe6d2); p.ball(0, .375, -.04, .012, .016, .012, 5, 3)
p.paint(timber); for (const [y, r] of [[.07, .084], [.13, .072], [.19, .058], [.25, .046]]) for (let i = 0; i < 3; i++) { const o = (i - 1) * r * .45; p.box(o, y, -.04 + r * .72, .008, .008, .04); p.box(-r * .72, y, -.04 + o, .04, .008, .008); p.box(r * .72, y, -.04 + o, .04, .008, .008) }
for (const x of [-.17, .17]) { p.paint(mud, 'stone'); p.cone(x, .01, .15, .035, .02, .15, 4); p.cone(x, .16, .15, .02, 0, .045, 4) }
p.paint(dark); p.pane(0, .01, .057, .03, .065, 0, 1); for (const x of [-.11, .11]) p.pane(x, .015, .167, .03, .042, 0, 1)
p.paint(0xffffff, 'owner'); for (const x of [-.04, .04]) p.box(x, .01, .15, .014, .06, .004)
}),
buddha: shape((p) => {
const bronze_ = 0x6f9a8a, deep = 0x5a8274
p.paint(0xc9bda2, 'stone'); p.box(0, -.04, .02, .42, .05, .36); p.paint(0xa89f8a, 'stone'); p.box(0, .01, -.03, .25, .06, .19); p.paint(0x9a927e, 'stone'); p.box(0, .07, -.03, .22, .014, .17); p.box(0, .01, .1, .09, .03, .06)
p.paint(bronze_); p.ball(0, .11, -.01, .115, .034, .075, 12, 6); p.paint(deep); for (const x of [-.07, .07]) p.ball(x, .11, .025, .05, .03, .042, 9, 5)
p.paint(bronze_); p.tube([[0, .11, -.035, .066, .048], [0, .18, -.038, .047, .036], [0, .235, -.035, .062, .038], [0, .258, -.035, .026]], 10)
for (const s of [-1, 1]) p.tube([[s * .058, .23, -.035, .022], [s * .082, .165, -.01, .019], [s * .026, .132, .045, .014]], 6)
p.paint(deep); p.ball(0, .132, .052, .03, .015, .022, 8, 4)
p.paint(bronze_); p.cone(0, .25, -.035, .018, .016, .022, 8); p.ball(0, .3, -.032, .034, .042, .033, 12, 7); for (const x of [-.034, .034]) p.box(x, .276, -.033, .007, .032, .012)
p.paint(deep); p.ball(0, .322, -.038, .035, .029, .033, 12, 6); p.ball(0, .352, -.038, .015, .016, .015, 8, 4)
p.paint(dark); for (const x of [-.012, .012]) p.box(x, .303, 0, .011, .003, .003)
p.paint(0x8a6a48); for (const x of [-.14, .14]) { p.cone(x, .01, .11, .012, .01, .05, 6); p.paint(0x6f7a72); p.cone(x, .06, .11, .02, .012, .03, 6); p.paint(0x8a6a48) }
p.paint(0x6b4a2f); for (const x of [-.18, .18]) { p.box(x, .01, -.1, .012, .08, .012) } p.paint(0xd88aa0, 'leaf'); for (const x of [-.18, .18]) { p.ball(x, .12, -.1, .052, .045, .052, 9, 5); p.ball(x * .88, .1, -.07, .03, .028, .03, 7, 4) }
p.paint(0xffffff, 'owner'); p.box(0, .02, .128, .06, .024, .004)
}),
montStMichel: shape((p) => {
p.paint(0x5d94ad); p.cone(0, -.05, 0, .29, .29, .052, 16); p.paint(0xd8c493); p.cone(0, -.03, 0, .225, .2, .04, 14); p.box(0, -.02, .25, .032, .028, .12)
p.paint(0xb4ab98, 'stone'); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.at(Math.cos(a) * .18, 0, Math.sin(a) * .18, -a, 1, () => p.box(0, .0, 0, .022, .048, .095)) } for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .6; p.cone(Math.cos(a) * .19, .0, Math.sin(a) * .19, .026, .024, .075, 7); p.paint(0x6b7686, 'roof'); p.cone(Math.cos(a) * .19, .075, Math.sin(a) * .19, .032, 0, .04, 7); p.paint(0xb4ab98, 'stone') }
p.paint(0x8a877a, 'stone'); p.cone(0, .0, -.01, .16, .075, .14, 9)
for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .14 - i * .005, x = Math.cos(a) * r, z = Math.sin(a) * r, y = .008 + i * .0075; p.paint(i % 3 ? 0xd9cfb8 : 0xc7b89a, 'stone'); p.box(x, y, z, .042, .038, .032); p.paint(i % 4 ? 0x6b7686 : 0xa8604a, 'roof'); p.gable(x, y + .038, z, .048, .022, .038) }
p.paint(0xc9c0aa, 'stone'); p.box(0, .14, -.01, .14, .03, .1); p.box(-.01, .17, -.01, .11, .075, .062); p.paint(0x6b7686, 'roof'); p.gable(-.01, .245, -.01, .12, .045, .072)
p.paint(dark); for (let i = 0; i < 4; i++) p.pane(-.05 + i * .027, .185, .022, .011, .042, 0, 1)
p.paint(0xc9c0aa, 'stone'); p.box(.052, .17, -.01, .046, .135, .046); p.paint(0x55606e, 'roof'); p.cone(.052, .305, -.01, .034, 0, .15, 4); p.paint(0xd8b04a, 'glow'); p.ball(.052, .462, -.01, .009, .013, .009, 5, 3)
p.paint(0xffffff, 'owner'); p.box(.035, .02, .235, .004, .06, .004); p.box(.05, .058, .235, .026, .022, .004)
}),
basil: shape((p) => {
const brick = 0xa9503f, white = 0xefe8d8
p.paint(white, 'stone'); p.box(0, -.04, 0, .36, .06, .3); p.paint(brick, 'stone'); p.box(0, .02, 0, .3, .075, .24); p.paint(dark); for (let i = 0; i < 6; i++) p.pane(-.125 + i * .05, .022, .1205, .026, .056, 0, 1)
p.paint(white, 'stone'); p.box(0, .095, 0, .315, .012, .255)
const onion = (x, z, high, r, a, b) => {
p.paint(brick, 'stone'); p.cone(x, .1, z, r * .8, r * .72, high, 8); p.paint(white, 'stone'); p.cone(x, .1 + high * .55, z, r * .84, r * .82, .012, 8); p.cone(x, .1 + high, z, r * .92, r * .92, .014, 8)
const y = .114 + high, ring = [[0, .7], [.3, 1.2], [.75, 1.22], [1.2, .9], [1.6, .48], [2, .1]]
for (let i = 0; i < ring.length - 1; i++) for (let k = 0; k < 10; k++) {
const at = (j, n) => { const turn = (n + j * .9) / 10 * Math.PI * 2; return [x + Math.cos(turn) * r * ring[j][1], y + r * ring[j][0], z + Math.sin(turn) * r * ring[j][1]] }
p.paint(k % 2 ? a : b); const out = [Math.cos((k + .5) / 10 * Math.PI * 2), .4, Math.sin((k + .5) / 10 * Math.PI * 2)]
p.face3(at(i, k), at(i, k + 1), at(i + 1, k + 1), out); p.face3(at(i, k), at(i + 1, k + 1), at(i + 1, k), out)
}
p.paint(0xe0b84a, 'glow'); p.box(x, y + r * 2, z, .005, .03, .005); p.box(x, y + r * 2 + .018, z, .018, .005, .005)
}
onion(-.1, .065, .08, .036, 0x3f7f5a, 0xd8c04a); onion(.1, .065, .08, .036, 0x3f6fb0, 0xefe8d8); onion(-.105, -.07, .115, .034, 0xb5483a, 0x3f7f5a); onion(.105, -.07, .115, .034, 0xd8a03a, 0x3f7f5a)
onion(0, .085, .045, .024, 0xb5483a, 0xefe8d8); onion(0, -.1, .06, .024, 0x3f6fb0, 0x3f7f5a)
p.paint(brick, 'stone'); p.cone(0, .1, -.005, .06, .05, .16, 8); p.paint(white, 'stone'); p.cone(0, .26, -.005, .062, .062, .014, 8); p.paint(0x5a8a6a, 'roof'); p.cone(0, .274, -.005, .054, .014, .14, 8); p.paint(0xe0b84a, 'glow'); p.ball(0, .432, -.005, .02, .024, .02, 8, 5); p.box(0, .45, -.005, .005, .045, .005); p.box(0, .475, -.005, .02, .005, .005)
p.paint(0xffffff, 'owner'); p.box(.17, .02, .14, .005, .09, .005); p.box(.192, .082, .14, .038, .028, .004)
}),
zimbabwe: shape((p) => {
p.lean()
const rock = [0x9d9484, 0x8e8576, 0xaaa090], cap = 0x7d7466
p.paint(0x9a9a5c, 'leaf'); p.cone(0, -.03, 0, .215, .205, .034, p.step ? 18 : 9); p.paint(0xb89a72, 'stone'); p.cone(0, .004, 0, .15, .15, .003, p.step ? 14 : 8)
const wall = (rx, rz, from, to, count, high, deep, seed) => {
for (let i = 0; i < count; i++) {
const a = from + (to - from) * (i + .5) / count, long = Math.hypot(Math.sin(a) * rx, Math.cos(a) * rz) * (to - from) / count * 1.12, h = high * (.93 + .14 * ((i * 7 + seed) % 5) / 5)
p.at(Math.cos(a) * rx, 0, Math.sin(a) * rz, -a, 1, () => {
p.paint(rock[(i + seed) % 3], 'stone'); p.box(0, -.04, 0, deep, h + .04, long, .84); p.paint(cap, 'stone'); p.box(0, h, 0, deep * .9, .008, long)
if (p.step) { p.paint(rock[(i + seed + 1) % 3], 'stone'); p.box(0, h * .5, 0, deep * .99, .006, long * .98); if (i % 2) { p.paint(0xbdb29e, 'stone'); p.box(0, h + .008, 0, deep * .5, .012, long * .36) } }
})
}
}
wall(.17, .14, 1.86, 7.5, p.step ? 24 : 12, .115, .032, 0)
wall(.125, .1, 2.6, 4.5, p.step ? 8 : 4, .07, .018, 2)
wall(.085, .075, 5.5, 6.9, p.step ? 6 : 3, .055, .016, 1)
p.paint(rock[0], 'stone'); p.cone(.075, 0, -.05, .044, .032, .19, 10); p.paint(cap, 'stone'); p.cone(.075, .19, -.05, .032, .026, .012, 10); p.paint(rock[2], 'stone'); if (p.step) for (const y of [.05, .1, .148]) p.cone(.075, y, -.05, .042 - y * .062, .0415 - y * .062, .006, 10); p.cone(.115, 0, .0, .022, .016, .075, 8)
for (const [x, z, r] of [[-.05, -.04, .034], [-.02, .05, .028], [.05, .045, .03], [-.09, .02, .024]]) { p.paint(0xa9744c, 'stone'); p.cone(x, 0, z, r, r, .03, 9); p.paint(0xb59a5c, 'roof'); p.cone(x, .03, z, r * 1.32, .002, r * 1.4, 9); p.paint(dark); p.pane(x, .004, z + r + .001, r * .5, .022, 0, 1) }
for (const [x, z, h, seed] of [[-.19, -.08, .06, 4], [.2, -.06, .045, 9], [-.16, .13, .025, 2]]) crag(p, x, z, h * .8, h, seed, [0x8b8475, 0x9c9586, 0x756f62])
if (p.step) for (const [x, z] of [[.19, .09], [-.21, .04], [.02, -.18]]) { p.paint(timber); p.box(x, 0, z, .007, .05, .007); p.paint(0x6e8a3c, 'leaf'); p.ball(x, .066, z, .036, .018, .034, 7, 4) }
}),
machu: shape((p) => {
const rock = [0x8d8b80, 0x7d7c72, 0x9c998c]
crag(p, .06, -.17, .1, .34, 5, [0x5d7a46, 0x6f8c50, 0x7d7c72]); crag(p, -.14, -.15, .1, .2, 9, [0x5d7a46, 0x6f8c50, 0x7d7c72])
for (let i = 0; i < 5; i++) { const w = .42 - i * .04, z = .14 - i * .045, y = -.04 + i * .032; p.paint(0xa39d8c, 'stone'); p.box(0, y - .03, z - .06, w, .062, .15); p.paint(0x7fa04e, 'leaf'); p.box(0, y + .03, z - .004, w - .01, .006, .03) }
for (const [x, z, y, w] of [[-.11, -.04, .12, .08], [.01, -.05, .12, .1], [.12, -.02, .09, .07], [-.05, .045, .065, .07], [.07, .05, .065, .075], [-.14, .09, .03, .06]]) {
p.paint(0xc1bba8, 'stone'); p.box(x, y, z, w, .044, .044)
p.paint(0xc1bba8, 'stone'); for (const side of [-w / 2, w / 2]) p.face3([x + side, y + .044, z - .022], [x + side, y + .044, z + .022], [x + side, y + .075, z], [side, 0, 0])
p.paint(dark); p.pane(x, y, z + .0228, .014, .026, 0, 1)
}
p.paint(rock[1]); for (let i = 0; i < 9; i++) p.box(.17, -.04 + i * .02, .17 - i * .03, .035, .02, .034)
p.paint(0xffffff, 'owner'); p.box(-.18, .02, .17, .005, .09, .005); p.box(-.16, .08, .17, .035, .028, .004)
}),
alhambra: shape((p) => {
const red = 0xc4825a, pale = 0xd9a077, roof = 0xa8583a
crag(p, -.12, -.05, .17, .075, 3, [0x6f8c50, 0x8a7a58, 0x5d7a46]); crag(p, .13, -.02, .16, .065, 7, [0x6f8c50, 0x8a7a58, 0x5d7a46])
p.paint(red, 'stone'); p.box(0, .03, .02, .42, .045, .26)
for (const [x, z, w, h] of [[-.19, .12, .075, .15], [-.06, .14, .06, .11], [.19, .1, .08, .17], [-.19, -.09, .09, .2], [.06, -.11, .065, .13]]) {
p.paint(red, 'stone'); p.box(x, .075, z, w, h - .045, w); p.paint(pale, 'stone'); for (const dx of [-w * .36, 0, w * .36]) for (const dz of [-w * .42, w * .42]) p.box(x + dx, h + .03, z + dz, w * .18, .022, w * .16)
p.paint(dark); p.pane(x, h - .01, z + w / 2 + .001, .014, .028, 0, 1)
}
p.paint(pale, 'stone'); for (let i = 0; i < 14; i++) p.box(-.15 + i * .023, .075, .145, .013, .018, .014)
for (const [x, z, w, d] of [[-.11, -.02, .06, .17], [.11, -.02, .06, .17], [0, -.09, .17, .05]]) { p.paint(pale, 'stone'); p.box(x, .075, z, w, .06, d); p.paint(roof, 'roof'); p.box(x, .135, z, w + .014, .03, d + .014, .55) }
p.paint(0x4aa3b8); p.box(0, .077, .025, .055, .004, .13); p.paint(0x4f7a34, 'leaf'); for (const x of [-.048, .048]) p.box(x, .075, .025, .018, .018, .12)
p.paint(0xf0e6d0, 'stone'); for (let i = 0; i < 5; i++) { p.cone(-.064 + i * .032, .075, -.062, .005, .005, .045, 5) } p.box(0, .118, -.062, .15, .01, .012)
p.paint(0x3f6b3a, 'leaf'); for (const [x, z] of [[.17, -.04], [.19, -.11], [-.15, -.15], [.01, .19]]) p.cone(x, .02, z, .022, 0, .12, 7)
p.paint(0xffffff, 'owner'); p.box(-.19, .23, -.09, .005, .075, .005); p.box(-.168, .28, -.09, .038, .026, .004)
}),
dome: shape((p) => {
const white = 0xf5f1ea, shade = 0xe3dccd, gold = 0xe1b64c, arch = 0x6a5f55, sides = !p.step ? 6 : 12
const onion = (x, y, z, r, high) => { const rings = [[.86, 0], [1.02, .14], [1.06, .3], [.96, .46], [.74, .62], [.44, .76], [.18, .88], [.04, 1]]; for (let i = 1; i < rings.length; i++) p.cone(x, y + rings[i - 1][1] * high, z, r * rings[i - 1][0], r * rings[i][0], (rings[i][1] - rings[i - 1][1]) * high, sides) }
p.paint(0xc8bca6, 'stone'); p.box(0, -.08, 0, .34, .1, .34); p.paint(shade, 'stone'); p.box(0, .02, 0, .3, .014, .3)
p.paint(white, 'stone'); p.box(0, .034, 0, .17, .12, .17)
for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
const at = (u, y, out) => [nx * out + nz * u, y, nz * out - nx * u]
p.paint(white, 'stone'); p.box(nx * .086, .034, nz * .086, nx ? .008 : .074, .136, nz ? .008 : .074)
p.paint(arch); p.pane(...at(0, .036, .0912), .044, .074, nx, nz); p.face3(at(-.022, .11, .0912), at(.022, .11, .0912), at(0, .134, .0912), [nx, 0, nz])
if (p.step) for (const u of [-.061, .061]) for (const y of [.044, .096]) { p.paint(arch); p.pane(...at(u, y, .0852), .026, .034, nx, nz); p.face3(at(u - .013, y + .034, .0852), at(u + .013, y + .034, .0852), at(u, y + .048, .0852), [nx, 0, nz]) }
}
p.paint(shade, 'stone'); p.box(0, .154, 0, .18, .012, .18); p.cone(0, .166, 0, .056, .056, .034, sides); p.paint(gold); p.cone(0, .196, 0, .058, .058, .006, sides)
p.paint(white); onion(0, .202, 0, .058, .105); p.paint(gold); p.cone(0, .306, 0, .007, .004, .018, 5); p.ball(0, .328, 0, .007, .007, .007, 6, 4); p.cone(0, .333, 0, .0022, 0, .024, 4)
for (const x of [-.057, .057]) for (const z of [-.057, .057]) { p.paint(shade, 'stone'); for (const dx of [-.013, .013]) for (const dz of [-.013, .013]) p.box(x + dx, .166, z + dz, .004, .03, .004); p.box(x, .196, z, .036, .006, .036); p.paint(white); onion(x, .202, z, .017, .03) }
for (const x of [-.14, .14]) for (const z of [-.14, .14]) { p.paint(white, 'stone'); p.cone(x, .034, z, .014, .0095, .22, 8); p.paint(shade, 'stone'); for (const y of [.108, .18, .254]) p.cone(x, y, z, .0185, .0185, .007, 8); p.paint(white); onion(x, .261, z, .012, .028); p.paint(gold); p.cone(x, .288, z, .0022, 0, .016, 4) }
}),
kilwa: shape((p) => {
const coral = 0xe2d8c0, dim = 0xc9bc9c
p.paint(0x5d94ad); p.box(0, -.05, .16, .48, .05, .14); p.paint(0xd8c493); p.box(0, -.04, -.04, .46, .055, .3)
p.paint(coral, 'stone'); p.box(-.05, .015, -.06, .28, .095, .2); p.paint(dim, 'stone'); p.box(-.05, .11, -.06, .295, .012, .215)
for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { const x = -.155 + i * .07, z = -.125 + k * .065; p.paint(dim, 'stone'); p.cone(x, .122, z, .03, .03, .014, 9); p.paint(coral, 'stone'); p.ball(x, .136, z, .029, .033, .029, 8, 5) }
p.paint(coral, 'stone'); p.box(-.05, .122, -.125, .075, .05, .075); p.ball(-.05, .172, -.125, .042, .05, .042, 10, 6); p.paint(dim); p.cone(-.05, .215, -.125, .008, 0, .05, 5)
p.paint(dark); for (let i = 0; i < 6; i++) { const x = -.165 + i * .046; p.pane(x, .015, .0408, .022, .05, 0, 1); p.face3([x - .011, .065, .0408], [x + .011, .065, .0408], [x, .088, .0408], [0, 0, 1]) }
p.paint(coral, 'stone'); p.box(.16, .015, -.04, .11, .06, .16); p.paint(dim, 'stone'); for (let i = 0; i < 4; i++) for (const x of [.11, .21]) p.box(x, .075, -.105 + i * .043, .018, .024, .022)
p.paint(0x6b5540); p.tube([[.2, 0, .06, .009], [.215, .09, .06, .007], [.2, .17, .06, .006]], 5); p.paint(0x5f8a40, 'leaf'); for (let i = 0; i < 6; i++) { const a = i * 1.047; p.vane([.2, .17, .06], [.2 + Math.cos(a) * .065, .155, .06 + Math.sin(a) * .065], [.2 + Math.cos(a + .5) * .03, .192, .06 + Math.sin(a + .5) * .03]) }
p.paint(0x6b4a2f); p.box(-.09, -.01, .17, .11, .026, .038, 1.2); p.paint(timber); p.box(-.09, .015, .17, .006, .12, .006); p.paint(0xf1ead6); p.face3([-.15, .06, .17], [-.085, .15, .17], [-.06, .035, .17], [0, 0, 1])
p.paint(0xffffff, 'owner'); p.box(.16, .075, -.04, .005, .08, .005); p.box(.182, .125, -.04, .038, .028, .004)
}),
}
