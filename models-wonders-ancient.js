import { shape } from './models-base.js'
import { bronze, crag, dark, stone, timber } from './models-shapes.js'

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
greatBath: shape((p) => { p.paint(0xb57e5a, 'stone'); p.box(0, -.06, 0, .34, .085, .25); p.paint(0x3f9ec4, 'glow'); p.box(0, .025, 0, .21, .002, .13); p.paint(0x8a5a3c, 'stone'); for (let i = 0; i < 4; i++) p.box(-.13 + i * .008, .025, 0, .008, .012 - i * .003, .1); for (const z of [-.105, .105]) { for (let i = 0; i < 7; i++) p.box(-.15 + i * .05, .025, z, .014, .072, .014); p.paint(0xc99a6e, 'roof'); p.box(0, .097, z, .33, .012, .04); p.paint(0x8a5a3c, 'stone') } p.box(.145, .025, 0, .036, .075, .18) }),
ziggurat: shape((p) => { for (let i = 0; i < 6; i++) { p.paint(i % 2 ? 0xc0925c : 0xcfa46a, 'stone'); const w = .34 - i * .048; p.box(0, -.06 + i * .058, 0, w, .06, w * .85) } p.paint(0x3f6fb0, 'stone'); p.box(0, .288, 0, .07, .06, .056); p.paint(0xd0a648); p.box(0, .348, 0, .078, .012, .064); p.paint(0xb58a54, 'stone'); for (let i = 0; i < 8; i++) p.box(0, -.06 + i * .032, .235 - i * .022, .06, .034, .03); p.paint(dark); p.pane(0, .292, .029, .022, .036, 0, 1) }),
artemis: shape((p) => { p.paint(0xd9d0bc, 'stone'); for (let i = 0; i < 3; i++) p.box(0, -.06 + i * .02, 0, .36 - i * .02, .024, .24 - i * .02); p.paint(0xf1ebdc, 'stone'); for (let i = 0; i < 8; i++) for (const z of [-.082, .082]) p.cone(-.14 + i * .04, 0, z, .01, .008, .13, 8); for (const x of [-.14, .14]) for (let k = 1; k < 4; k++) p.cone(x, 0, -.082 + k * .041, .01, .008, .13, 8); p.box(0, 0, 0, .2, .12, .09); p.box(0, .13, 0, .33, .022, .2); p.paint(0xb5583a, 'roof'); p.gable(0, .152, 0, .33, .055, .2); p.paint(0xd0a648); p.ball(0, .222, 0, .014, .018, .014, 8, 4) }),
oracle: shape((p) => { p.paint(0x8f8a7e, 'stone'); p.ball(-.08, -.01, -.08, .11, .09, .08, 8, 4); p.ball(.09, -.02, -.09, .1, .065, .07, 8, 4); p.paint(0xd9d0bc, 'stone'); p.cone(0, -.06, .02, .13, .13, .08, 16); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; p.paint(0xf1ebdc, 'stone'); p.cone(Math.cos(a) * .095, .02, .02 + Math.sin(a) * .095, .012, .01, .11, 8) } p.paint(0xd9d0bc, 'stone'); p.cone(0, .13, .02, .112, .112, .018, 16); p.paint(0x6b7076, 'roof'); p.cone(0, .148, .02, .11, .01, .05, 16); p.paint(0xb0764e, 'stone'); p.cone(0, .02, .02, .016, .024, .034, 8); p.paint(0xffb347, 'glow'); p.ball(0, .068, .02, .014, .022, .014, 6, 3) }),
apadana: shape((p) => { p.paint(0xbfa57e, 'stone'); p.box(0, -.06, 0, .36, .09, .24); for (let i = 0; i < 5; i++) p.box(0, -.06 + i * .016, .16 - i * .009, .16, .018, .02); p.paint(0xe6dcc4, 'stone'); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) { const x = -.14 + i * .056, z = -.075 + k * .068; p.cone(x, .03, z, .011, .008, .17, 8); p.paint(0x8a6a4a, 'stone'); p.box(x, .2, z, .034, .016, .016); p.paint(0xe6dcc4, 'stone') } p.paint(0x2f6f8a, 'roof'); p.box(0, .216, -.007, .34, .024, .19); p.paint(0xd0a648); p.box(0, .24, -.007, .35, .008, .2) }),
mausoleum: shape((p) => { p.paint(0xcfc4ac, 'stone'); p.box(0, -.06, 0, .24, .15, .18); p.paint(0xb3a68c, 'stone'); p.box(0, .09, 0, .25, .014, .19); p.paint(0xf1ebdc, 'stone'); p.box(0, .104, 0, .15, .09, .1); for (let i = 0; i < 6; i++) for (const z of [-.07, .07]) p.cone(-.09 + i * .036, .104, z, .008, .007, .09, 8); p.box(0, .194, 0, .23, .016, .17); for (let i = 0; i < 6; i++) { p.paint(i % 2 ? 0xd9d0bc : 0xc9bfa8, 'stone'); p.box(0, .21 + i * .016, 0, .21 - i * .032, .018, .155 - i * .024) } p.paint(0xd0a648); p.box(0, .31, 0, .04, .022, .018); p.ball(.014, .345, 0, .009, .016, .008, 6, 3); p.paint(dark); p.pane(0, -.02, .092, .045, .07, 0, 1) }),
barkal: shape((p) => { p.paint(0xa8603c, 'stone'); p.cone(-.03, -.06, -.06, .19, .12, .17, 9); p.cone(-.05, .11, -.07, .12, .1, .03, 9); p.paint(0xc28458, 'stone'); p.cone(.12, -.06, -.07, .045, .018, .2, 6); p.paint(0xe3c48c, 'stone'); for (const x of [-.08, .06]) { p.box(x, -.05, .11, .08, .1, .04); p.box(x, .05, .11, .07, .012, .034) } p.paint(dark); p.pane(-.01, -.045, .128, .036, .06, 0, 1); p.paint(0xd9b678, 'stone'); p.box(-.01, .005, .11, .075, .014, .034); p.paint(0xc49a62, 'stone'); for (let i = 0; i < 4; i++) for (const x of [-.055, .035]) p.box(x, -.05, .15 + i * .026, .014, .022, .016) }),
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
const rand = (i, n) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v) }
for (let i = 0; i < 4; i++) {
const w = .34 - i * .078, d = .26 - i * .058, y = -.06 + i * .078
p.paint(0xcdb489, 'stone'); p.box(0, y, 0, w, .062, d); p.paint(0xe3cfa4, 'stone'); p.box(0, y + .062, 0, w + .016, .012, d + .016); p.paint(dark); for (let k = 0; k < 6 - i; k++) p.pane(-w / 2 + (k + .5) * w / (6 - i), y + .012, d / 2 + .002, .018, .032, 0, 1)
for (let k = 0; k < 16 - i * 3; k++) { const side = k % 3, t = rand(k, i) - .5, x = side ? t * w : (k % 2 ? 1 : -1) * w / 2, z = side === 1 ? d / 2 : side === 2 ? -d / 2 : t * d, r = .016 + rand(k, i + 9) * .012
p.paint([0x4f8a3d, 0x6ca348, 0x3f7236][k % 3]); p.ball(x, y + .074 + r * .5, z, r, r * 1.1, r, 6, 3); if (k % 2) { p.paint(0x5a9040); p.ball(x * 1.04, y + .045, z * 1.05, .009, .03 + rand(k, 3) * .014, .009, 5, 3) } if (!(k % 5)) { p.paint(0xd4556a); p.ball(x, y + .085 + r, z, .008, .008, .008, 4, 2) } }
}
p.paint(0x6b4a2f); p.box(0, .25, 0, .012, .06, .012); p.paint(0x4f8a3d); p.ball(0, .33, 0, .045, .05, .045, 7, 4); p.paint(0x5d9ab0); p.box(0, -.05, .14, .03, .3, .006)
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
const bronze = 0xb5853f, deep = 0x8e6430
for (const x of [-.105, .105]) { p.paint(0xcdbf9f, 'stone'); p.box(x, -.08, 0, .1, .17, .11); p.box(x, .09, 0, .115, .016, .125); p.paint(deep); p.tube([[x, .1, 0, .017], [x * .78, .2, 0, .021], [x * .38, .29, 0, .026]], 6) }
p.paint(bronze); p.tube([[0, .27, 0, .042], [0, .34, 0, .036], [0, .41, 0, .048]], 8); p.paint(0xd7a95a); p.cone(0, .262, 0, .052, .04, .045, 8)
p.paint(deep); p.tube([[-.045, .41, 0, .017], [-.085, .35, .01, .014], [-.075, .28, .03, .011]], 5); p.tube([[.045, .415, 0, .018], [.09, .47, 0, .014], [.092, .54, 0, .012]], 5)
p.paint(bronze); p.ball(0, .462, 0, .027, .03, .027, 8, 5); p.paint(0xf0c46a); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; p.vane([-.006, .487, 0], [.006, .487, 0], [Math.cos(a) * .055, .487 + Math.sin(a) * .05, 0]) }
p.cone(.092, .54, 0, .02, .026, .018, 7); p.paint(0xffa53b, 'glow'); p.cone(.092, .556, 0, .022, 0, .058, 6)
}),
pharos: shape((p) => {
p.paint(0x6b6258, 'stone'); p.cone(0, -.08, 0, .2, .17, .09, 9); p.paint(0xe9dfc4, 'stone'); p.box(0, -.02, 0, .25, .075, .25); p.paint(dark); for (let i = 0; i < 4; i++) p.pane(-.078 + i * .052, -.002, .127, .018, .034, 0, 1)
p.paint(0xf1e8cf, 'stone'); p.box(0, .055, 0, .14, .24, .14, .76); p.paint(0xd2c29c, 'stone'); p.box(0, .295, 0, .14, .014, .14); p.cone(0, .309, 0, .048, .042, .13, 8); p.cone(0, .439, 0, .056, .056, .012, 8)
p.paint(dark); for (const y of [.1, .17, .235]) p.pane(0, y, .072 - (y - .055) * .07, .016, .03, 0, 1)
p.paint(0xeee4ca, 'stone'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.cone(Math.cos(a) * .032, .451, Math.sin(a) * .032, .0055, .0055, .055, 5) }
p.paint(0xffb23c, 'glow'); p.cone(0, .451, 0, .022, .006, .048, 7); p.paint(0xb8864a, 'roof'); p.cone(0, .506, 0, .048, 0, .045, 8); p.paint(0xc9a24a); p.box(0, .551, 0, .006, .04, .006)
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
terracotta: shape((p) => { p.paint(0x8a6a4a, 'stone'); p.box(0, -.06, 0, .34, .072, .26); p.paint(0xb5704a); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const x = -.13 + i * .052, z = -.075 + k * .05; p.box(x, .012, z, .018, .038, .014); p.ball(x, .062, z, .01, .012, .01, 5, 3) } p.paint(0x6b4a2f); for (const x of [-.17, .17]) p.box(x, .012, 0, .012, .03, .27) }),
greatWall: shape((p) => { p.paint(0xa79b85, 'stone'); p.box(0, -.12, 0, .34, .24, .07); for (let i = 0; i < 5; i++) p.box(-.14 + i * .07, .12, 0, .035, .03, .076); for (const x of [-.17, .17]) { p.box(x, -.12, 0, .09, .33, .1); p.paint(0x6f6555); p.gable(x, .21, 0, .11, .04, .12); p.paint(0xa79b85, 'stone') } }),
}
