import { shape } from './models-base.js'
import { crag, dark, stone, windows } from './models-shapes.js'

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
const red = 0xa83a2c, gold = 0xe0a52e, marble = 0xe6dfcc
p.paint(marble, 'stone'); p.box(0, -.05, 0, .38, .07, .28); p.box(0, .02, -.02, .3, .02, .2); p.box(0, -.03, .155, .07, .03, .035)
const hall = (x, z, w, d, y) => { p.paint(red, 'stone'); p.box(x, y, z, w, .065, d); p.paint(dark); for (let i = 0; i < 3; i++) p.pane(x - w * .28 + i * w * .28, y + .006, z + d / 2 + .002, w * .14, .042, 0, 1); p.paint(gold, 'roof'); p.gable(x, y + .065, z, w * 1.22, .045, d * 1.45) }
hall(0, -.045, .21, .1, .04); p.paint(red, 'stone'); p.box(0, .13, -.045, .15, .035, .066); p.paint(gold, 'roof'); p.gable(0, .165, -.045, .21, .055, .12); p.paint(0xf2c25a); for (const x of [-.105, .105]) p.box(x, .213, -.045, .012, .026, .012)
for (const x of [-.14, .14]) hall(x, .06, .065, .085, .02)
p.paint(red, 'stone'); for (const x of [-.11, .11]) p.box(x, .02, .13, .15, .032, .012); p.paint(gold, 'roof'); for (const x of [-.11, .11]) p.gable(x, .052, .13, .155, .012, .026)
}),
angkor: shape((p) => { p.paint(0x6fa8c8, 'glow'); p.box(0, -.05, 0, .38, .05, .34); p.paint(0x9a9078, 'stone'); p.box(0, -.04, 0, .31, .065, .27); p.box(0, .025, -.01, .21, .045, .18); for (const [x, z, s] of [[0, -.01, 1.7], [-.085, -.07, 1], [.085, -.07, 1], [-.085, .06, 1], [.085, .06, 1]]) for (let i = 0; i < 5; i++) p.cone(x, .07 + i * .026 * s, z, (.032 - i * .005) * s, (.022 - i * .004) * s, .03 * s, 8) }),
chichen: shape((p) => { p.paint(0xcfc4a8, 'stone'); for (let i = 0; i < 7; i++) { const w = .33 - i * .035; p.box(0, -.06 + i * .036, 0, w, .038, w) } for (let i = 0; i < 9; i++) { p.paint(0xe3dabc, 'stone'); p.box(0, -.06 + i * .028, .18 - i * .0145, .058, .03, .02); p.box(.18 - i * .0145, -.06 + i * .028, 0, .02, .03, .058) } p.paint(0xcfc4a8, 'stone'); p.box(0, .19, 0, .09, .065, .09); p.paint(dark); p.pane(0, .192, .0455, .028, .042, 0, 1); p.paint(0xb3a68c, 'stone'); p.box(0, .255, 0, .1, .014, .1) }),
teocalli: shape((p) => { p.paint(0xb89a74, 'stone'); for (let i = 0; i < 4; i++) p.box(0, -.06 + i * .055, -i * .012, .33 - i * .05, .057, .25 - i * .036); p.paint(0xd2b890, 'stone'); for (let i = 0; i < 8; i++) p.box(0, -.06 + i * .027, .14 - i * .014, .1, .029, .02); for (const [x, c] of [[-.045, 0xb5322c], [.045, 0x2f6fb0]]) { p.paint(0xe6dcc4, 'stone'); p.box(x, .16, -.04, .06, .055, .06); p.paint(c, 'roof'); p.gable(x, .215, -.04, .066, .06, .07); p.paint(dark); p.pane(x, .162, -.0095, .022, .036, 0, 1) } }),
gopuram: shape((p) => { const tints = [0xd4556a, 0x3f8fd2, 0xf2b233, 0x5f9a44]; p.paint(0xd9c49a, 'stone'); p.box(0, -.06, 0, .3, .13, .18); for (let i = 0; i < 6; i++) { const w = .24 - i * .028, d = .15 - i * .018, y = .07 + i * .042; p.paint(tints[i % 4]); p.box(0, y, 0, w, .032, d); p.paint(0xe8d8b0, 'stone'); p.box(0, y + .032, 0, w + .014, .01, d + .012) } p.paint(0xd0a648); for (const x of [-.03, 0, .03]) p.cone(x, .322, 0, .01, 0, .045, 6); p.paint(dark); p.pane(0, -.02, .0915, .05, .08, 0, 1) }),
sankore: shape((p) => { p.paint(0xb9865a, 'stone'); p.box(0, -.06, 0, .3, .12, .22); for (let i = 0; i < 7; i++) p.cone(-.135 + i * .045, .06, .1, .012, .002, .035, 6); for (let i = 0; i < 5; i++) { const w = .13 - i * .02; p.box(-.02, .06 + i * .045, -.01, w, .047, w) } p.cone(-.02, .285, -.01, .016, .002, .04, 6); p.paint(0x6b4a2f); for (let i = 1; i < 4; i++) for (const k of [-1, 1]) { p.box(-.02 + k * (.068 - i * .01), .075 + i * .045, -.01, .032, .006, .006); p.box(-.02, .075 + i * .045, -.01 + k * (.068 - i * .01), .006, .006, .032) } p.paint(dark); p.pane(.09, -.02, .111, .04, .07, 0, 1) }),
buddha: shape((p) => { p.paint(0x9a958a, 'stone'); p.box(0, -.06, 0, .26, .1, .2); p.box(0, -.06, .12, .1, .06, .05); p.paint(0x5f8a7a); p.ball(0, .075, .01, .11, .04, .075, 12, 5); p.cone(0, .07, -.01, .07, .045, .13, 10); p.ball(0, .235, -.005, .04, .048, .04, 12, 6); p.ball(0, .283, -.012, .018, .016, .018, 8, 4); p.ball(0, .11, .05, .045, .02, .025, 8, 4) }),
montStMichel: shape((p) => { p.paint(0x6fa8c8, 'glow'); p.cone(0, -.05, 0, .2, .2, .052, 14); p.paint(0x8f8a7e, 'stone'); p.cone(0, -.03, 0, .15, .07, .13, 9); p.paint(0xbdb6a4, 'stone'); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; p.box(Math.cos(a) * .11, .01, Math.sin(a) * .11, .035, .055, .035); p.paint(0x586069, 'roof'); p.cone(Math.cos(a) * .11, .065, Math.sin(a) * .11, .028, 0, .032, 4); p.paint(0xbdb6a4, 'stone') } p.box(0, .1, 0, .11, .09, .07); p.paint(0x586069, 'roof'); p.gable(0, .19, 0, .115, .045, .08); p.paint(0xbdb6a4, 'stone'); p.box(.045, .1, 0, .034, .16, .034); p.paint(0x586069, 'roof'); p.cone(.045, .26, 0, .026, 0, .11, 4) }),
basil: shape((p) => { p.paint(0xb5503a, 'stone'); p.box(0, -.06, 0, .28, .1, .22); p.cone(0, .04, 0, .06, .045, .14, 8); p.cone(0, .18, 0, .048, .006, .11, 8); p.paint(0xd0a648); p.ball(0, .3, 0, .016, .022, .016, 8, 4); for (const [x, z, h, a] of [[-.095, -.06, .13, 0x3f8a5a], [.095, -.06, .11, 0xd0a648], [-.095, .06, .09, 0x3f6fb0], [.095, .06, .14, 0xc8493a], [0, .09, .07, 0x5f9a44]]) { p.paint(0xc4654a, 'stone'); p.cone(x, .04, z, .032, .03, h, 8); p.paint(a); p.ball(x, .065 + h, z, .042, .042, .042, 9, 5); p.cone(x, .095 + h, z, .022, .001, .036, 8) } }),
zimbabwe: shape((p) => { p.paint(0x9d9180, 'stone'); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; if (i === 4 || i === 5) continue; p.at(Math.cos(a) * .16, 0, Math.sin(a) * .13, -a, 1, () => p.box(0, -.06, 0, .03, .16 + (i % 3) * .008, .055)) } p.cone(-.04, -.05, -.03, .05, .032, .22, 10); p.cone(.06, -.05, .03, .032, .022, .12, 10); p.paint(0x8a6a4a, 'roof'); for (const [x, z] of [[.03, -.05], [-.07, .05]]) p.cone(x, .01, z, .034, .002, .045, 8) }),
machu: shape((p) => { p.paint(0x4f7f3a); p.cone(.09, -.06, -.1, .13, .012, .34, 7); p.cone(-.12, -.06, -.11, .09, .01, .21, 7); for (let i = 0; i < 5; i++) { p.paint(0x9a958a, 'stone'); const w = .34 - i * .05; p.box(-.01, -.06 + i * .032, .06 - i * .022, w, .032, .16 - i * .012); p.paint(0x6f9a44); p.box(-.01, -.028 + i * .032, .132 - i * .028, w - .01, .003, .02) } for (const [x, z] of [[-.08, .0], [.0, -.02], [.07, .01]]) { p.paint(0xaaa498, 'stone'); p.box(x, .1, z, .052, .038, .044); p.paint(0xb08a4a, 'roof'); p.gable(x, .138, z, .058, .028, .05); p.paint(dark); p.pane(x, .102, z + .0225, .012, .022, 0, 1) } }),
alhambra: shape((p) => { p.paint(0xc97a52, 'stone'); p.box(0, -.06, 0, .32, .11, .2); for (const [x, z, h] of [[-.16, -.1, .21], [.16, -.1, .17], [.16, .1, .2], [-.16, .1, .15], [0, -.1, .26]]) { p.paint(0xc97a52, 'stone'); p.box(x, -.06, z, .07, h, .065); for (const d of [-.022, .022]) p.box(x + d, -.06 + h, z, .018, .022, .065) } p.paint(dark); for (let i = 0; i < 6; i++) p.pane(-.1 + i * .04, -.02, .1015, .022, .042, 0, 1); p.paint(0x3f9ec4, 'glow'); p.box(0, .05, .02, .12, .002, .05) }),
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
kilwa: shape((p) => { p.paint(0x6fa8c8, 'glow'); p.box(0, -.05, .13, .34, .052, .08); p.paint(0xe2d6bc, 'stone'); p.box(0, -.06, -.02, .3, .12, .19); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) p.ball(-.105 + i * .07, .062, -.08 + k * .06, .03, .036, .028, 9, 4); p.paint(0x6b4a2f); p.box(.12, -.03, .13, .09, .024, .032); p.box(.12, -.01, .13, .006, .09, .006); p.paint(0xf1ebdc); p.vane([.123, .075, .13], [.123, .012, .13], [.175, .016, .13]); p.paint(dark); for (let i = 0; i < 5; i++) p.pane(-.1 + i * .05, -.02, .076, .028, .055, 0, 1) }),
}
