import { seeded, shape } from './models-base.js'
import { bronze, crag, dark, stone, timber } from './models-shapes.js'

export const bands = (p, y, w, d, h, count, colour, top = 1, x = 0) => { if (!p.step) return; p.paint(colour, 'stone'); for (let k = 1; k < count; k++) { const wide = 1 - (1 - top) * k / count; p.box(x, y + h * k / count, 0, w * wide + .002, .0026, d * wide + .002) } }
export const pool = (p, rx, rz, seed, shore) => {
const rand = seeded(seed), sides = p.step ? 18 : 8, raw = Array.from({ length: sides }, (_, i) => .72 + .56 * rand(i)), far = raw.map((r, i) => (r * 2 + raw[(i + 1) % sides] + raw[(i + sides - 1) % sides]) / 4)
const at = (i, out, y) => { const a = i / sides * Math.PI * 2, r = far[i % sides] * out; return [Math.cos(a) * rx * r, y, Math.sin(a) * rz * r] }
for (let i = 0; i < sides; i++) {
for (const [from, to, high, low, colour] of [[.8, .97, .008, .007, 0x78a9ad], [.97, 1.04, .007, .01, shore], [1.04, 1.13, .01, -.008, 0x8f9563]].slice(p.step ? 0 : 1, p.step ? 3 : 2)) {
p.paint(colour); p.face3(at(i, from, high), at(i + 1, from, high), at(i + 1, to, low), [0, 1, 0]); p.face3(at(i, from, high), at(i + 1, to, low), at(i, to, low), [0, 1, 0])
}
p.paint(0x5b8c9f); p.face3([0, .008, 0], at(i, p.step ? .8 : .97, .008), at(i + 1, p.step ? .8 : .97, .008), [0, 1, 0])
}
}

export const modelsWondersAncient = {
ring: shape((p) => {
const tones = [0x9b9688, 0xaaa494, 0x8b877c], sarsen = (x, z, turn, w, d, h, k) => p.at(x, 0, z, turn, 1, () => { p.paint(tones[k % 3], 'stone'); p.box(0, -.03, 0, w, h + .03, d, .84) })
const lintel = (x, y, z, turn, long, k) => p.at(x, y, z, turn, 1, () => { p.paint(tones[k % 3], 'stone'); p.box(0, 0, 0, .03, .022, long) })
p.paint(0xc2b694, 'stone'); p.cone(0, -.03, 0, .24, .23, .034, 18); p.paint(0x8a9a58, 'leaf'); p.cone(0, .004, 0, .212, .212, .002, 18); p.paint(0xb9ab86, 'stone'); p.cone(0, .005, 0, .09, .09, .002, 10)
const step = Math.PI * 2 / 16, far = .178
for (let i = 0; i < 16; i++) {
const a = i * step + .12, gone = i === 5 || i === 11 || i === 12
if (gone) sarsen(Math.cos(a) * (far + .03), Math.sin(a) * (far + .03), -a + .5, .05, .03, .022, i)
else sarsen(Math.cos(a) * far, Math.sin(a) * far, -a, .022, .042, .098 + (i % 3) * .005, i)
const b = a + step / 2, next = (i + 1) % 16
if (!gone && ![5, 11, 12].includes(next) && i !== 2 && i !== 8) lintel(Math.cos(b) * far * .985, .1, Math.sin(b) * far * .985, -b, far * step * 1.08, i + 1)
}
for (const [i, a, h] of [[0, -.6, .14], [1, -1.57, .17], [2, -2.54, .14], [3, .35, .12], [4, 2.79, .12]]) {
const x = Math.cos(a) * .088, z = Math.sin(a) * .088, side = .024
for (const k of [-1, 1]) sarsen(x - Math.sin(a) * side * k, z + Math.cos(a) * side * k, -a, .03, .034, h, i + k + 2)
lintel(x, h, z, -a, .096, i)
}
p.paint(0x77806f, 'stone'); p.box(.0, .004, .012, .07, .012, .026)
for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; sarsen(Math.cos(a) * .128, Math.sin(a) * .128, -a, .014, .018, .032 + (i % 2) * .008, i) }
sarsen(.07, .25, .4, .03, .03, .075, 2); p.paint(0xffffff, 'owner'); p.box(-.2, .0, .16, .006, .11, .006); p.box(-.177, .075, .16, .04, .03, .004)
}),
pyramid: shape((p) => {
const step = (x, z, half, high, n) => {
for (let i = 0; i < n; i++) { const w = half * 2 * (1 - i / n); p.paint(i % 2 ? 0xd9bd7c : 0xc9ab6c, 'stone'); p.box(x, i * high / n, z, w, high / n, w, 1 - .7 / (n - i)) }
p.paint(0xf0c34a, 'glow'); p.cone(x, high, z, half / n * 1.2, 0, high / n * 1.6, 4)
}
p.paint(0xd8c493, 'stone'); p.cone(0, -.04, 0, .3, .29, .044, 8)
step(-.05, -.04, .155, .24, !p.step ? 5 : 12); step(.15, -.09, .09, .15, !p.step ? 4 : 8); step(.2, .06, .042, .065, 4)
p.paint(dark); p.pane(-.05, .012, .1005, .026, .04, 0, 1)
p.paint(0xc7a866, 'stone'); p.box(.04, 0, .18, .12, .034, .05); p.box(.1, .03, .18, .042, .052, .046); p.box(-.025, 0, .162, .05, .014, .016); p.box(-.025, 0, .198, .05, .014, .016)
p.paint(0xb99a58, 'stone'); p.box(.102, .075, .18, .04, .034, .034); p.box(.092, .056, .18, .03, .05, .062, .7)
p.paint(0xe3d3a6, 'stone'); p.box(-.17, 0, .12, .07, .045, .05); p.paint(dark); p.pane(-.17, 0, .146, .018, .028, 0, 1)
for (const [x, z] of [[-.23, .08], [-.11, .17]]) { p.paint(timber); p.cone(x, 0, z, .007, .005, .08, 5); p.paint(0x5f7a40, 'leaf'); for (let i = 0; i < 5; i++) { const a = i * 1.257; p.vane([x, .08, z], [x + Math.cos(a) * .045, .07, z + Math.sin(a) * .045], [x + Math.cos(a + .5) * .02, .092, z + Math.sin(a + .5) * .02]) } }
p.paint(0xffffff, 'owner'); p.box(.04, .034, .18, .05, .006, .054)
}),
greatBath: shape((p) => {
const clay = 0xb57f57, pale = 0xd9bb8c
p.paint(pale, 'stone'); p.box(0, -.04, 0, .42, .07, .34)
p.paint(0x8f6244, 'stone'); p.box(0, .03, .01, .22, .004, .2); p.paint(0x4f95ad); p.box(0, .031, .01, .2, .005, .18)
p.paint(pale, 'stone'); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) p.box(0, .036, .01 + k * (.087 - i * .014), .07, .006 - i * .0018, .014)
for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { p.paint(clay, 'stone'); p.box(-.13 + i * .052, .03, .01 + k * .125, .018, .085, .018) }
for (let i = 1; i < 4; i++) for (const k of [-1, 1]) p.box(k * .13, .03, -.115 + i * .0625, .018, .085, .018)
p.paint(0xc99a6c, 'stone'); for (const k of [-1, 1]) p.box(0, .115, .01 + k * .125, .29, .018, .032); for (const k of [-1, 1]) p.box(k * .13, .115, .01, .032, .018, .22)
for (const x of [-.175, .175]) for (let i = 0; i < 3; i++) { p.paint(clay, 'stone'); p.box(x, .03, -.11 + i * .11, .06, .075, .09); p.paint(pale, 'stone'); p.box(x, .105, -.11 + i * .11, .07, .012, .1); p.paint(dark); p.pane(x - Math.sign(x) * .0305, .03, -.11 + i * .11, .022, .045, -Math.sign(x), 0) }
p.paint(clay, 'stone'); for (let i = 0; i < 4; i++) p.box(-.09 + i * .06, .03, -.155, .045, .12, .028)
p.paint(timber); for (let i = 0; i < 3; i++) p.box(-.06 + i * .06, .11, -.155, .016, .014, .05)
p.paint(0xffffff, 'owner'); p.box(0, .15, -.155, .08, .03, .004)
}),
ziggurat: shape((p) => {
p.lean()
const brick = 0xbf8f58, light = 0xd3a96c, joint = 0x9a7044, blue = 0x3f6fb0, gold = 0xd8ae48
p.paint(0xbda277, 'stone'); p.box(0, -.06, .02, .44, .072, .38)
p.paint(joint, 'stone'); for (const z of [-.16, .2]) for (const x of [-.135, .135]) p.box(x, .012, z, .17, .03, .018); for (const x of [-.211, .211]) p.box(x, .012, .02, .018, .03, .36)
if (p.step) for (const x of [-.045, .045]) { p.paint(blue, 'stone'); p.box(x, .012, .2, .022, .06, .024); p.paint(gold); p.box(x, .072, .2, .026, .008, .028) }
let y = .012
for (const [i, [w, h]] of [[.3, .07], [.25, .056], [.205, .046], [.165, .042], [.128, .04], [.094, .038]].entries()) {
const d = w * .86
p.paint(i % 2 ? brick : light, 'stone'); p.box(0, y, 0, w, h, d, .94); if (p.step) { p.paint(joint, 'stone'); p.box(0, y + h, 0, w * .96, .007, d * .96) }
if (p.step) for (let k = 0; k < 6 - i; k++) { const at = -w * .4 + k * w * .8 / Math.max(1, 5 - i); p.paint(i % 2 ? light : 0xc59a62, 'stone'); p.box(at, y, d / 2 - .002, .012, h * .92, .008); p.box(at, y, -d / 2 + .002, .012, h * .92, .008); p.box(w / 2 - .002, y, at * .86, .008, h * .92, .012); p.box(-w / 2 + .002, y, at * .86, .008, h * .92, .012) }
y += h + .007
}
p.paint(blue, 'stone'); p.box(0, y, 0, .074, .058, .058); p.paint(gold); p.box(0, y + .058, 0, .086, .012, .07); for (const x of [-.036, .036]) p.tube([[x, y + .068, 0, .007], [x * 1.35, y + .09, 0, .004], [x * 1.2, y + .11, 0, .001]], 4); p.paint(dark); p.pane(0, y + .004, .0295, .022, .036, 0, 1)
for (let i = 0; i < (p.step ? 9 : 4); i++) { const n = p.step ? 9 : 4; p.paint(i % 2 ? 0xd9b37a : 0xcca268, 'stone'); p.box(0, .012 + i * .126 / n, .245 - i * .12 / n, .052, .128 / n, .03) }
for (const s of [-1, 1]) for (let i = 0; i < (p.step ? 6 : 3); i++) { const n = p.step ? 6 : 3; p.paint(i % 2 ? 0xd9b37a : 0xcca268, 'stone'); p.box(s * (.145 - i * .11 / n), .012, .146, .11 / n + .002, (i + 1) * .075 / n, .03) }
if (p.step) for (const [x, z] of [[-.17, .14], [.17, .15], [-.18, -.11], [.18, -.1]]) { p.paint(timber); p.tube([[x, .012, z, .006], [x + .006, .08, z, .004]], 4); p.paint(0x5f8a3a, 'leaf'); for (let i = 0; i < 5; i++) { const a = i * 1.257; p.tube([[x + .006, .082, z, .006], [x + .006 + Math.cos(a) * .022, .09, z + Math.sin(a) * .022, .005], [x + .006 + Math.cos(a) * .04, .072, z + Math.sin(a) * .04, .001]], 3) } }
}),
artemis: shape((p) => {
const marble = 0xece5d3
for (let i = 0; i < 3; i++) { p.paint(i % 2 ? 0xd2c8b0 : 0xe0d8c4, 'stone'); p.box(0, -.04 + i * .024, 0, .46 - i * .026, .024 + (i ? 0 : .02), .32 - i * .026) }
p.paint(0xcdbb96, 'stone'); p.box(0, .034, -.015, .24, .13, .11)
p.paint(dark); p.pane(0, .034, .0405, .046, .09, 0, 1); p.paint(0xd8b04a, 'glow'); p.cone(0, .034, .045, .016, .004, .055, 6); p.ball(0, .098, .045, .009, .009, .009, 6, 4)
p.paint(marble, 'stone')
const column = (x, z) => { p.cone(x, .032, z, .012, .0095, .135, 8); if (p.step) { p.box(x, .032, z, .029, .008, .029); p.box(x, .163, z, .031, .009, .022) } }
for (let i = 0; i < 8; i++) for (const z of [-.11, .11]) column(-.185 + i * .053, z)
for (const z of [-.055, 0, .055]) for (const x of [-.185, .186]) column(x, z)
for (let i = 1; i < 7; i += 1) if (i !== 3 && i !== 4) column(-.185 + i * .053, .07)
p.box(0, .17, 0, .42, .024, .265); p.paint(0x4f7fa0); p.box(0, .178, 0, .423, .008, .268)
p.paint(marble, 'stone'); p.box(0, .19, 0, .43, .008, .275)
for (const k of [1, -1]) { p.paint(k > 0 ? 0xb8624a : 0xa85a44, 'roof'); p.face3([-.215, .196, k * .14], [.215, .196, k * .14], [.215, .27, 0], [0, 1, k]); p.face3([-.215, .196, k * .14], [.215, .27, 0], [-.215, .27, 0], [0, 1, k]) }
for (const x of [-.215, .215]) { p.paint(marble, 'stone'); p.face3([x, .196, .14], [x, .196, -.14], [x, .27, 0], [x, 0, 0]); p.paint(0xd8b04a, 'glow'); p.ball(x, .28, 0, .013, .015, .013, 6, 4); for (const z of [-.135, .135]) p.cone(x, .196, z, .009, 0, .028, 5) }
p.paint(0xe0c87a); p.box(0, .27, 0, .43, .006, .01)
p.paint(0xffffff, 'owner'); for (const x of [-.2, .2]) p.box(x, .0, .17, .02, .075, .004)
}),
oracle: shape((p) => {
const marble = 0xe9e2d0
crag(p, -.1, -.15, .11, .22, 3, [0x9a8f7d, 0x8c8272, 0xa69a86]); crag(p, .11, -.16, .12, .27, 8, [0x9a8f7d, 0x8c8272, 0xa69a86])
p.paint(0xc9bda2, 'stone'); p.cone(0, -.04, .02, .18, .175, .058, 14); p.cone(0, .018, .02, .15, .147, .018, 14); p.cone(0, .036, .02, .125, .122, .016, 14)
p.paint(marble, 'stone'); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .26; p.cone(Math.cos(a) * .105, .052, .02 + Math.sin(a) * .105, .0115, .009, .12, 8) }
p.paint(0xcdbb96, 'stone'); p.cone(0, .052, .02, .062, .062, .12, 10); p.paint(dark); p.pane(0, .052, .083, .034, .08, 0, 1)
p.paint(marble, 'stone'); p.cone(0, .17, .02, .128, .128, .024, 14); p.paint(0x4f7fa0); p.cone(0, .194, .02, .13, .13, .008, 14)
p.paint(0xb8624a, 'roof'); p.cone(0, .202, .02, .142, .02, .07, 14); p.paint(0xd8b04a, 'glow'); p.ball(0, .284, .02, .016, .02, .016, 6, 4)
p.paint(0x8a6a2c); for (const x of [-.014, .014]) p.tube([[x * 1.7, .0, .2, .004], [x * .6, .06, .2, .004]], 4); p.cone(0, .058, .2, .012, .026, .02, 8)
p.paint(0xe8e6e2); for (const [y, r, x] of [[.095, .014, 0], [.125, .019, .012], [.162, .024, .004]]) p.ball(x, y, .2, r, r * .8, r, 6, 4)
for (const x of [-.2, .2]) { p.paint(timber); p.cone(x, 0, .1, .009, .007, .04, 5); p.paint(0x4f7a3a, 'leaf'); p.cone(x, .03, .1, .03, 0, .13, 7) }
p.paint(0xffffff, 'owner'); p.box(-.13, .0, .17, .016, .07, .004); p.box(.13, .0, .17, .016, .07, .004)
}),
apadana: shape((p) => {
const lime = 0xd9cba8, dim = 0xbfae88, shaft = 0xf2ead4, cedar = 0x8a5a34
p.paint(dim, 'stone'); p.box(0, -.04, -.03, .46, .11, .3); p.paint(lime, 'stone'); p.box(0, .07, -.03, .475, .012, .315); p.paint(0x8e5a44, 'stone'); p.box(0, .082, -.03, .4, .003, .26)
for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { p.paint(i % 2 ? lime : 0xeaddb9, 'stone'); p.box(k * (.2 - i * .03), -.04, .143, .032, .032 + i * .0158, .048) }
p.paint(0x3f6a86); p.box(0, .034, .122, .42, .018, .004); p.paint(0xd8b04a); for (let i = 0; i < 13; i++) p.box(-.18 + i * .03, .037, .1245, .011, .012, .003)
for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) {
const x = -.16 + i * .08, z = -.14 + k * .095, high = .24
p.paint(dim, 'stone'); p.cone(x, .085, z, .022, .017, .018, 8); p.paint(shaft, 'stone'); p.cone(x, .1, z, .0125, .0095, high, 8)
p.paint(dim, 'stone'); p.box(x, .1 + high, z, .024, .022, .022)
p.paint(0x5a4a3a, 'stone'); p.box(x, .122 + high, z, .066, .022, .022); for (const s of [-1, 1]) { p.ball(x + s * .034, .15 + high, z, .012, .013, .012, 6, 4); p.box(x + s * .042, .158 + high, z, .006, .014, .006) }
}
p.paint(cedar); p.box(0, .39, -.14, .42, .018, .03); p.box(0, .39, -.045, .42, .018, .03); for (let i = 0; i < 5; i++) p.box(-.16 + i * .08, .398, -.092, .022, .014, .13)
p.paint(0xa8453a); p.box(0, .408, -.14, .45, .036, .06); p.paint(0x3f6a86); p.box(0, .444, -.14, .456, .014, .066); p.paint(0xd8b04a, 'glow'); for (let i = 0; i < 9; i++) p.box(-.2 + i * .05, .458, -.14, .022, .028, .012)
for (const x of [-.215, .215]) { p.paint(shaft, 'stone'); p.box(x, .082, .085, .036, .056, .07); p.box(x, .138, .11, .03, .036, .032); p.paint(0x3f6a86); p.box(x, .138, .072, .012, .045, .06); p.paint(0xd8b04a); p.box(x, .174, .11, .034, .012, .036) }
p.paint(0xffffff, 'owner'); for (const x of [-.1, .1]) { p.box(x, .085, .1, .004, .085, .004); p.box(x + .017, .145, .1, .032, .024, .004) }
}),
mausoleum: shape((p) => p.at(0, 0, 0, 0, 1.3, () => {
p.lean()
const pale = 0xf1ebdc, warm = 0xd9ceb4, deep = 0xb3a68c
for (const [y, w, d] of [[-.05, .31, .25], [.008, .285, .225], [.022, .26, .2]]) { p.paint(y > .01 ? warm : deep, 'stone'); p.box(0, y, 0, w, y < 0 ? .058 : .015, d) }
p.paint(0xcfc4ac, 'stone'); p.box(0, .036, 0, .22, .082, .16, .96); bands(p, .036, .22, .16, .075, 4, deep, .96)
p.paint(dark); p.pane(0, .066, .0815, .036, .056, 0, 1); p.paint(pale, 'stone'); for (const x of [-.026, .026]) p.box(x, .036, .082, .01, .064, .008); p.box(0, .1, .082, .068, .01, .01)
for (let i = 0; i < 3; i++) { p.paint(i % 2 ? warm : pale, 'stone'); p.box(0, -.01, .128 - i * .016, .09 - i * .008, .022 + i * .012, .018) }
p.paint(deep, 'stone'); p.box(0, .117, 0, .23, .014, .17)
if (p.step) for (let i = 0; i < 9; i++) for (const z of [-.084, .084]) { p.paint(i % 2 ? 0x8f8069 : 0xf4efe2); p.box(-.096 + i * .024, .12, z, .012, .009, .004) }
p.paint(pale, 'stone'); p.box(0, .131, 0, .236, .009, .176); p.paint(0x8a7c66, 'stone'); p.box(0, .14, 0, .14, .092, .08)
p.paint(pale, 'stone'); for (const z of [-.07, .07]) for (let i = 0; i < 7; i += p.step ? 1 : 2) p.cone(-.1 + i * .0333, .14, z, .0085, .007, .092, 7); if (p.step) for (const x of [-.1, .1]) for (const z of [-.023, .023]) p.cone(x, .14, z, .0085, .007, .092, 7)
p.paint(pale, 'stone'); p.box(0, .232, 0, .224, .012, .164); p.paint(warm, 'stone'); p.box(0, .244, 0, .236, .011, .176)
for (let i = 0; i < 7; i++) { p.paint(i % 2 ? 0xe4dbc4 : 0xc6baa0, 'stone'); p.box(0, .255 + i * .0125, 0, .2 - i * .023, .0135, .148 - i * .018) }
p.paint(pale, 'stone'); p.box(0, .34, 0, .052, .016, .036)
p.paint(0xd0a648); p.box(.012, .353, 0, .022, .018, .026); p.tube([[.006, .366, 0, .007], [.006, .39, 0, .005]], 5); p.ball(.006, .397, 0, .006, .007, .006, 5, 3)
for (const z of [-.013, -.0045, .0045, .013]) { p.box(-.016, .361, z, .022, .009, .0065); p.tube([[-.024, .366, z, .004], [-.033, .382, z, .0028]], 4); if (p.step) for (const x of [-.009, -.024]) p.box(x, .352, z, .004, .011, .004) }
for (const x of [-.14, .14]) for (const z of [-.104, .104]) { p.paint(warm, 'stone'); p.box(x, .006, z, .026, .02, .026); p.paint(pale, 'stone'); p.box(x, .026, z, .014, .014, .022); p.ball(x, .044, z + .009, .008, .009, .008, 5, 3) }
})),
barkal: shape((p) => {
const red = [0xb06a48, 0xa25c3e, 0xbf7a54]
crag(p, -.02, -.12, .19, .22, 4, red, 0xc98c60); crag(p, -.13, -.09, .11, .17, 11, red, 0xc98c60); crag(p, .16, -.1, .06, .33, 6, red)
p.paint(0xd8b884, 'stone'); p.box(0, -.04, .11, .4, .046, .18)
for (const x of [-.075, .075]) { p.paint(0xe0c690, 'stone'); p.box(x, .006, .12, .1, .13, .044, .85); p.paint(0xc9a86c, 'stone'); p.box(x, .136, .12, .094, .012, .044); p.paint(0x8a5a3c); p.pane(x, .04, .141, .026, .065, 0, 1) }
p.paint(dark); p.pane(0, .006, .13, .036, .07, 0, 1); p.paint(0xe0c690, 'stone'); p.box(0, .076, .12, .055, .02, .044)
for (let i = 0; i < 3; i++) for (const x of [-.04, .04]) { p.paint(0xe6d3a0, 'stone'); p.cone(x, .006, .155 + i * .03, .0095, .008, .075, 6) }
for (const [x, z, s] of [[-.19, .08, 1], [-.21, .17, .72], [.19, .12, .85]]) { p.paint(0xd4b274, 'stone'); p.cone(x, .006, z, .045 * s, 0, .15 * s, 4); p.paint(0xc9a562, 'stone'); p.box(x, .006, z + .034 * s, .026 * s, .032 * s, .02) }
p.paint(0xffffff, 'owner'); p.box(.14, .006, .19, .005, .08, .005); p.box(.162, .056, .19, .038, .028, .004)
}),
library: shape((p) => {
const marble = 0xe9e0cc, warm = 0xcdbb96, roof = 0xa6543a, inside = 0x4d4033
for (const [w, d, y, c] of [[.34, .24, -.06, warm], [.31, .21, .03, marble]]) { p.paint(c, 'stone'); p.box(0, y, 0, w, y < 0 ? .09 : .012, d) }
p.paint(warm, 'stone'); p.box(0, .042, -.025, .17, .1, .1)
p.paint(marble, 'stone'); for (let i = 0; i < 6; i++) p.cone(-.0775 + i * .031, .042, .048, .0085, .007, .092, 7)
p.box(0, .134, .012, .19, .014, .092); p.paint(roof, 'roof'); p.gable(0, .148, .012, .198, .048, .096); p.paint(0xe1b64c); p.ball(0, .2, .058, .008, .01, .008, 6, 4)
p.paint(inside); p.pane(0, .042, .0255, .034, .064, 0, 1); for (const x of [-.055, .055]) p.pane(x, .06, .0255, .018, .036, 0, 1)
for (const x of [-.122, .122]) {
p.paint(marble, 'stone'); p.box(x, .042, -.015, .066, .072, .15); p.box(x, .114, -.015, .074, .009, .158); p.paint(roof, 'roof'); p.gable(x, .123, -.015, .074, .03, .16)
p.paint(inside); for (const z of [.012, -.045]) p.pane(x + Math.sign(x) * .0335, .058, z, .02, .034, Math.sign(x), 0); p.pane(x, .058, .0605, .02, .038, 0, 1)
}
p.paint(marble, 'stone'); p.cone(0, .15, -.07, .062, .062, .05, 12); p.paint(inside); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; p.pane(Math.cos(a) * .0625, .166, -.07 + Math.sin(a) * .0625, .014, .024, Math.cos(a), Math.sin(a)) }
p.paint(warm, 'stone'); p.cone(0, .2, -.07, .07, .07, .009, 12)
p.paint(0x3f7f8c); for (let k = 0; k < 4; k++) { const a = k * .36, b = a + .36; p.cone(0, .209 + Math.sin(a) * .062, -.07, Math.cos(a) * .061, Math.cos(b) * .061, (Math.sin(b) - Math.sin(a)) * .062, 12) }
p.paint(0xe1b64c); p.cone(0, .27, -.07, .012, .006, .018, 8); p.ball(0, .295, -.07, .008, .008, .008, 6, 4)
for (const x of [-.135, .135]) { p.paint(warm, 'stone'); p.box(x, .042, .085, .018, .03, .018); p.paint(0xffa53b, 'glow'); p.cone(x, .072, .085, .009, 0, .026, 5) }
}),
gardens: shape((p) => {
p.lean()
const rand = (i, n) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v) }
for (let i = 0; i < 4; i++) {
const w = .34 - i * .078, d = .26 - i * .058, y = -.06 + i * .078
p.paint(0xcdb489, 'stone'); p.box(0, y, 0, w, .062, d); p.paint(0xe3cfa4, 'stone'); p.box(0, y + .062, 0, w + .016, .012, d + .016); p.paint(dark); for (let k = 0; k < 6 - i; k++) p.pane(-w / 2 + (k + .5) * w / (6 - i), y + .012, d / 2 + .002, .018, .032, 0, 1)
for (let k = 0; k < 16 - i * 3; k++) { const side = k % 3, t = rand(k, i) - .5, x = side ? t * w : (k % 2 ? 1 : -1) * w / 2, z = side === 1 ? d / 2 : side === 2 ? -d / 2 : t * d, r = .016 + rand(k, i + 9) * .012
p.paint([0x4f8a3d, 0x6ca348, 0x3f7236][k % 3], 'leaf'); p.ball(x, y + .074 + r * .5, z, r, r * 1.1, r, 6, 3); if (k % 2) { p.paint(0x5a9040); p.ball(x * 1.04, y + .045, z * 1.05, .009, .03 + rand(k, 3) * .014, .009, 5, 3) } if (!(k % 5)) { p.paint(0xd4556a); p.ball(x, y + .085 + r, z, .008, .008, .008, 4, 2) } }
}
pool(p, .1, .05, 9, 0xcdb489)
for (let i = 0; i < 4; i++) { const d = .26 - i * .058, y = -.06 + i * .078; p.paint(0x6fb0c4, 'glow'); p.box(0, y, d / 2 + .006, .032 - i * .004, .072, .006); if (p.step) p.paint(0xd9eef2); if (p.step) p.box(0, y + .004, d / 2 + .012, .034 - i * .004, .006, .008) }
if (p.step) for (let i = 0; i < 3; i++) { const w = .34 - i * .078, d = .26 - i * .058, y = -.06 + i * .078; p.paint(0xefe0bc, 'stone'); for (let k = 0; k <= 6 - i; k++) p.cone(-w / 2 + k * w / (6 - i), y, d / 2 + .006, .0065, .0055, .058, 6) }
for (const [x, y, z, h] of [[0, .252, 0, .09], [-.155, -.04, .15, .1], [.158, -.04, .14, .085]].slice(0, p.step ? 3 : 1)) { p.paint(timber); p.tube([[x, y, z, .007], [x + .008, y + h, z, .0045]], 4); p.paint(0x4f8a3d, 'leaf'); for (let i = 0; i < 6; i++) { const a = i * 1.047; p.tube([[x + .008, y + h, z, .007], [x + .008 + Math.cos(a) * .03, y + h + .012, z + Math.sin(a) * .03, .006], [x + .008 + Math.cos(a) * .054, y + h - .012, z + Math.sin(a) * .054, .001]], 3) } }
}),
arena: shape((p) => {
const count = !p.step ? 12 : 24, step = Math.PI * 2 / count, wide = .9 * step * .14
p.paint(0xd8c08a); p.cone(0, -.06, 0, .085, .085, .075, !p.step ? 8 : 16)
for (let i = 0; i < count; i++) {
const a = i * step, broken = i * 24 / count > 12.5 && i * 24 / count < 19.5, high = broken ? (i % 2 ? .085 : .105) : .15
p.at(Math.cos(a) * .158, 0, Math.sin(a) * .128, -a, 1, () => {
p.paint(0xcdbb96, 'stone'); p.box(0, -.06, 0, .022, high + .06, wide)
p.paint(0xe3d6b8, 'stone'); for (const y of [.048, .096, high]) if (y <= high) p.box(.002, y, 0, .03, .007, wide * 1.08)
p.paint(0x4d3f30); for (const y of [.006, .056]) if (y + .036 < high) { p.pane(.0115, y, 0, wide * .56, .025, 1, 0); p.face3([.0115, y + .025, wide * .28], [.0115, y + .025, -wide * .28], [.0115, y + .037, 0], [1, 0, 0]) }
if (!broken && i % 2) p.pane(.0115, .114, 0, wide * .3, .018, 1, 0)
if (p.step && i % 4 === 0 && !broken) { p.paint(timber); p.box(0, high + .007, 0, .005, .034, .005); p.paint(0xffffff, 'owner'); p.box(.012, high + .02, 0, .022, .018, .003) }
})
for (const [r, h, c] of [[.128, .058, 0xbfae8a], [.104, .03, 0xaf9d7a]]) p.at(Math.cos(a) * r, 0, Math.sin(a) * r * .8, -a, 1, () => { p.paint(c, 'stone'); p.box(0, -.06, 0, .026, h + .06, wide * r / .15) })
}
}),
colossus: shape((p) => {
p.lean()
const bronze_ = 0xc79a52, deep = 0xa87e3c
pool(p, .24, .17, 4, 0xb9ab8c)
for (const x of [-.13, .13]) {
p.paint(0xb9ae96, 'stone'); p.box(x, -.04, 0, .15, .062, .2); p.paint(0xd6cdb6, 'stone'); p.box(x, .022, 0, .136, .024, .18); p.box(x, .046, 0, .112, .046, .13, .94); bands(p, .046, .112, .13, .046, 3, 0xa3977d, .94, x); p.paint(0xeae2cc, 'stone'); p.box(x, .092, 0, .134, .015, .152)
for (let i = 0; i < 3; i++) { p.paint(i % 2 ? 0xc9bda2 : 0xe0d8c2, 'stone'); p.box(x, -.02, .124 - i * .013, .06, .024 + i * .011, .014) }
p.paint(0x7d6c52); for (const z of [-.085, .085]) p.cone(x + Math.sign(x) * .056, .022, z, .007, .005, .016, 6)
}
for (const s of [-1, 1]) { p.paint(deep); p.box(s * .12, .107, .008, .042, .014, .065); p.paint(bronze_); p.tube([[s * .12, .115, 0, .019], [s * .09, .2, .005, .023], [s * .065, .21, 0, .02], [s * .03, .29, 0, .033]], 8) }
p.paint(0xe6dcc4); p.cone(0, .26, 0, .06, .042, .05, 10); p.paint(deep); p.cone(0, .305, 0, .045, .042, .012, 10)
p.paint(bronze_); p.tube([[0, .305, 0, .042, .03], [0, .35, 0, .04, .029], [0, .405, 0, .064, .033], [0, .43, 0, .03]], 10)
p.ball(0, .465, .004, .027, .031, .027, 10, 6); p.paint(0xf0c34a, 'glow'); for (let i = 0; i < 7; i++) { const t = -1.3 + i * .433; p.tube([[Math.sin(t) * .025, .48 + Math.cos(t) * .012, 0, .005], [Math.sin(t) * .062, .485 + Math.cos(t) * .045, 0, .0015]], 3) }
p.paint(bronze_); p.tube([[.055, .41, 0, .02], [.105, .46, 0, .015], [.11, .53, .005, .012]], 7); p.tube([[-.055, .41, 0, .02], [-.09, .35, .01, .015], [-.075, .29, .04, .012]], 7)
p.paint(deep); p.cone(.11, .53, .005, .014, .03, .03, 8); p.paint(0xffa53b, 'glow'); p.cone(.11, .56, .005, .026, 0, .06, 8); p.paint(0xffe27a, 'glow'); p.ball(.11, .575, .005, .014, .018, .014, 6, 4)
p.paint(timber); p.tube([[-.075, .29, .04, .005], [-.11, .11, .09, .004]], 4)
p.paint(0x7a5230); p.box(0, -.01, .1, .05, .022, .1, 1.2); p.paint(timber); p.box(0, .012, .1, .005, .1, .005); p.paint(0xf1ead6); p.face3([0, .11, .1], [0, .04, .1], [0, .04, .15], [1, 0, 0])
p.paint(0xffffff, 'owner'); p.box(-.19, .045, .06, .004, .07, .004); p.box(-.172, .09, .06, .032, .024, .004)
}),
pharos: shape((p) => {
p.lean()
const pale = 0xf1e8cf, trim = 0xd2c29c, joint = 0xb8a880
pool(p, .225, .2, 2, 0x9a8c74)
if (p.step) for (const [x, z, r, h, seed] of [[-.14, -.09, .045, .045, 3], [.15, -.05, .038, .032, 8], [-.16, .09, .03, .022, 12], [.11, .14, .026, .018, 5]]) crag(p, x, z, r, h, seed, [0x8c8272, 0x9d9382, 0x766d60])
p.paint(0x8d826e, 'stone'); p.cone(0, -.06, 0, .175, .158, .078, 11)
p.paint(0xe2d7ba, 'stone'); p.box(0, .018, 0, .23, .064, .23, .95); bands(p, .018, .23, .23, .064, 3, joint, .95); p.paint(trim, 'stone'); p.box(0, .082, 0, .235, .012, .235)
p.paint(pale, 'stone'); if (p.step) for (const k of [-1, 1]) { for (let i = -3; i < 4; i++) { p.box(i * .032, .094, k * .11, .018, .013, .012); p.box(k * .11, .094, i * .032, .012, .013, .018) } }
for (const x of [-.103, .103]) for (const z of [-.103, .103]) { p.paint(pale, 'stone'); p.box(x, .094, z, .024, .03, .024); p.paint(0xc99a4e); if (p.step) { p.tube([[x, .124, z, .008], [x, .148, z, .005]], 5); p.ball(x, .155, z, .006, .007, .006, 5, 3) } if (p.step) p.tube([[x, .143, z, .0025], [x + Math.sign(x) * .024, .158, z, .0018]], 4) }
p.paint(dark); for (let i = 0; i < 4; i++) p.pane(-.078 + i * .052, .046, .1135, .016, .028, 0, 1)
p.paint(0x6a5a44); p.pane(0, .114, .0705, .032, .044, 0, 1)
for (let i = 0; i < (p.step ? 5 : 0); i++) { p.paint(i % 2 ? trim : pale, 'stone'); p.box(0, -.02, .19 - i * .017, .062, .03 + i * .014, .019) }
p.paint(pale, 'stone'); p.box(0, .094, 0, .14, .21, .14, .77); bands(p, .094, .14, .14, .21, 8, joint, .77); p.paint(trim, 'stone'); p.box(0, .302, 0, .15, .02, .15); p.box(0, .322, 0, .13, .008, .13)
p.paint(dark); for (const y of [.135, .19, .248]) { const z = .0705 - (y - .094) * .0767; p.pane(0, y, z, .014, .028, 0, 1); p.pane(z, y, 0, .014, .028, 1, 0) }
p.paint(0xe6d8b4, 'stone'); p.cone(0, .33, 0, .05, .042, .11, 8); p.paint(joint, 'stone'); for (const y of [.366, .402]) p.cone(0, y, 0, .0485 - (y - .33) * .07, .0485 - (y - .33) * .07, .004, 8)
p.paint(trim, 'stone'); p.cone(0, .44, 0, .058, .058, .012, 8)
p.paint(pale, 'stone'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.cone(Math.cos(a) * .032, .452, Math.sin(a) * .032, .0055, .0055, .052, 5) }
p.paint(0xffb23c, 'glow'); p.cone(0, .452, 0, .026, .008, .056, 7); p.paint(trim, 'stone'); p.cone(0, .504, 0, .045, .045, .008, 8); p.paint(0xb8864a, 'roof'); p.cone(0, .512, 0, .042, .006, .032, 8)
p.paint(0xc9a24a); p.tube([[0, .542, 0, .008], [0, .576, 0, .006]], 5); p.ball(0, .584, 0, .007, .008, .007, 5, 3); p.tube([[.012, .535, 0, .0018], [.012, .605, 0, .0018]], 4)
}),
petra: shape((p) => {
const rose = 0xc9775a, pale = 0xe0a07c, deep = 0xa85c48
crag(p, -.17, -.09, .14, .34, 5, [0xb4664c, 0xc57a5a, 0x9c5642]); crag(p, .17, -.09, .14, .3, 9, [0xb4664c, 0xc57a5a, 0x9c5642]); crag(p, 0, -.14, .17, .39, 2, [0xa65d46, 0xb86f52, 0x9c5642])
p.paint(rose, 'stone'); p.box(0, -.05, -.02, .28, .28, .07); p.paint(pale, 'stone'); p.box(0, -.04, .03, .28, .025, .06)
p.paint(dark); p.pane(0, .012, .016, .045, .07, 0, 1); for (const x of [-.078, .078]) p.pane(x, .012, .016, .022, .045, 0, 1)
p.paint(pale, 'stone'); for (const x of [-.12, -.072, -.034, .034, .072, .12]) p.cone(x, -.015, .045, .0095, .0085, .125, 7)
p.box(0, .11, .035, .275, .022, .05); p.paint(rose, 'roof'); p.gable(0, .132, .04, .11, .04, .035)
p.paint(pale, 'stone'); for (const x of [-.11, -.075, .075, .11]) p.cone(x, .132, .035, .0075, .007, .085, 7); for (const x of [-.092, .092]) { p.box(x, .217, .03, .07, .016, .045); p.paint(rose, 'roof'); p.gable(x, .233, .03, .07, .025, .04); p.paint(pale, 'stone') }
for (const x of [-.026, .026]) p.cone(x, .15, .032, .0075, .007, .07, 7); p.cone(0, .15, .03, .026, .026, .068, 9); p.paint(deep, 'roof'); p.cone(0, .218, .03, .042, .006, .038, 9); p.paint(0xe9c06a); p.ball(0, .268, .03, .011, .017, .011, 6, 3)
}),
terracotta: shape((p) => {
const clay = 0xb57f57, earth = 0x8f6a48
p.paint(earth, 'stone'); p.box(0, -.04, 0, .46, .048, .34)
p.paint(0xa8855c, 'stone'); for (let i = 0; i < 5; i++) p.box(-.205 + i * .086, .008, .01, .016, .045, .29); for (const z of [-.14, .155]) p.box(0, .008, z, .43, .052, .022)
const soldier = (x, z, tone) => { p.paint(tone); p.box(x, .006, z, .022, .044, .016); p.box(x, .05, z, .031, .014, .018); p.paint(0xc9976c); p.ball(x, .077, z, .0105, .012, .0105, 5, 4); if (p.step) { p.paint(dark); p.box(x, .086, z, .011, .007, .011) } }
for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) soldier(-.162 + i * .086, -.075 + k * .048, k % 2 ? clay : 0xa26f4c)
for (let i = 0; i < 4; i++) for (const side of [-.022, .022]) soldier(-.162 + i * .086 + side, .132, 0xa26f4c)
for (const x of [-.076, .096]) { p.paint(0x8a5a3c); p.box(x, .03, -.112, .048, .024, .032); for (const k of [-.022, .022]) p.box(x + k, .006, -.112, .008, .028, .036); p.paint(clay); for (const k of [-.014, .014]) { p.box(x + k, .02, -.072, .018, .032, .042); p.box(x + k, .045, -.05, .012, .03, .018) } }
p.paint(timber); for (let i = 0; i < 7; i++) p.box(0, .11, -.16 + i * .012, .44, .007, .006); for (const x of [-.21, 0, .21]) p.box(x, .008, -.155, .012, .104, .012)
p.paint(0xffffff, 'owner'); for (const x of [-.215, .215]) { p.box(x, .008, .165, .006, .12, .006); p.paint(0xffffff, 'owner'); p.box(x + .022, .09, .165, .038, .034, .004) }
}),
greatWall: shape((p) => {
const at = (t) => [-.27 + t * .54, Math.sin(t * Math.PI * 2) * .085], ground = (t) => Math.max(0, Math.sin(t * Math.PI * 1.6 + .2)) * .07
for (const t of [.12, .34, .8]) { const [x, z] = at(t); p.paint(0x7f8a55, 'leaf'); p.cone(x, -.03, z - .02, .13, .02, ground(t) + .045, 8) }
for (let i = 0; i < 16; i++) {
const t = (i + .5) / 16, [x, z] = at(t), [x0, z0] = at(t - 1 / 32), [x1, z1] = at(t + 1 / 32), turn = Math.atan2(-(z1 - z0), x1 - x0), long = Math.hypot(x1 - x0, z1 - z0) * 1.16, y = ground(t)
p.at(x, 0, z, turn, 1, () => {
p.paint(i % 2 ? 0xb4a68a : 0xab9d82, 'stone'); p.box(0, -.04, 0, long, y + .13, .046)
p.paint(0x8f8470, 'stone'); p.box(0, y + .09, 0, long, .007, .05); for (const k of [-.022, .022]) for (const dx of [-long / 4, long / 4]) p.box(dx, y + .097, k, long * .26, .022, .01)
})
}
for (const t of [.02, .36, .68, .98]) {
const [x, z] = at(t), y = ground(t)
p.paint(0xbfb296, 'stone'); p.box(x, -.04, z, .082, y + .2, .082, .9); p.box(x, y + .16, z, .092, .014, .092)
p.paint(dark); p.pane(x, y + .1, z + .0405, .018, .034, 0, 1)
p.paint(0x6f6a5c, 'roof'); p.cone(x, y + .174, z, .066, 0, .052, 4)
if (t === .36 || t === .98) { p.paint(timber); p.box(x, y + .21, z, .005, .075, .005); p.paint(0xffffff, 'owner'); p.box(x + .025, y + .255, z, .044, .028, .004) }
}
}),
}
