import { shape } from './models-base.js'
import { crag, timber, dark, iron, pole, slate, stone, windows } from './models-shapes.js'

export const modelsWondersCivic = {
oxford: shape((p) => {
p.paint(0x9a8a70, 'stone'); p.box(0, -.08, 0, .36, .09, .28); p.paint(0x6f8a46); p.box(0, .01, .075, .22, .004, .09)
p.paint(0xd3bb8a, 'stone'); p.cone(0, .01, -.04, .088, .088, .09, 16); p.paint(0xe2cfa2, 'stone'); p.cone(0, .1, -.04, .07, .07, .07, 16); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; p.cone(Math.cos(a) * .082, .1, -.04 + Math.sin(a) * .082, .006, .006, .066, 5) }
p.paint(0x6f8f9a, 'roof'); p.ball(0, .17, -.04, .072, .07, .072, 16, 6); p.paint(0xe1b64c); p.cone(0, .235, -.04, .014, .01, .032, 8); p.ball(0, .275, -.04, .009, .011, .009, 6, 4)
p.paint(0xffc45c, 'glow'); for (const x of [-.04, 0, .04]) p.pane(x, .035, .049, .014, .034, 0, 1)
for (const x of [-.135, .135]) { p.paint(0xd3bb8a, 'stone'); p.box(x, .01, .0, .06, .09, .2); p.paint(0x586069, 'roof'); p.gable(x, .1, 0, .07, .045, .21); for (const z of [-.11, .11]) { p.paint(0xe2cfa2, 'stone'); p.box(x, .01, z, .036, .17, .036); p.paint(0xd3bb8a, 'stone'); p.cone(x, .18, z, .024, 0, .085, 4) } }
}),
bigBen: shape((p) => {
const stone = 0xcbb183, deep = 0xa8916a, roof = 0x45595c
p.paint(stone, 'stone'); p.box(.11, -.05, -.02, .17, .15, .1); p.paint(roof, 'roof'); p.gable(.11, .1, -.02, .175, .05, .11); windows(p, [[.06, .03, .031, 0, 1], [.11, .03, .031, 0, 1], [.16, .03, .031, 0, 1]], .018, .044)
p.paint(stone, 'stone'); p.box(-.04, -.05, 0, .095, .39, .095); p.paint(deep, 'stone'); for (const x of [-.072, -.04, -.008]) p.box(x, -.02, .0485, .007, .33, .004)
p.box(-.04, .34, 0, .118, .1, .118); p.paint(0xfff4cf, 'glow'); p.pane(-.04, .358, .0605, .064, .064, 0, 1); p.pane(.0205, .358, 0, .064, .064, 1, 0); p.paint(0x2c2a2a); p.box(-.04, .388, .063, .005, .028, .002); p.box(-.03, .386, .063, .022, .005, .002)
p.paint(deep, 'stone'); p.box(-.04, .44, 0, .1, .045, .1); p.paint(dark); for (const x of [-.066, -.04, -.014]) p.pane(x, .447, .051, .014, .03, 0, 1)
p.paint(roof, 'roof'); p.cone(-.04, .485, 0, .072, .018, .1, 4); p.paint(0xe2b440); p.cone(-.04, .585, 0, .014, 0, .08, 6); for (const x of [-.09, .01]) for (const z of [-.05, .05]) p.box(x, .44, z, .009, .075, .009)
}),
bolshoi: shape((p) => {
const wall = 0xd9a98a, white = 0xf0ebdc
p.paint(0xb9b2a2, 'stone'); p.box(0, -.04, 0, .4, .05, .36); p.box(0, -.04, .19, .26, .035, .04)
p.paint(wall, 'stone'); p.box(0, .01, -.03, .34, .15, .26); p.paint(white, 'stone'); p.box(0, .16, -.03, .355, .014, .275)
p.paint(0x8a8f94, 'roof'); p.box(0, .174, -.04, .34, .03, .25, .75)
p.paint(wall, 'stone'); p.box(0, .18, -.07, .26, .065, .16); p.paint(white, 'stone'); p.box(0, .245, -.07, .275, .012, .175)
for (const [y, z, w] of [[.245, .012, .26], [.174, .148, .34]]) { p.paint(white, 'stone'); p.face3([-w / 2, y + .012, z], [w / 2, y + .012, z], [0, y + .012 + w * .2, z], [0, 0, 1]); p.paint(0x8a8f94, 'roof'); for (const k of [-1, 1]) { p.face3([k * w / 2, y + .012, z], [0, y + .012 + w * .2, z], [0, y + .012 + w * .2, z - .12], [k, 1, 0]); p.face3([k * w / 2, y + .012, z], [0, y + .012 + w * .2, z - .12], [k * w / 2, y + .012, z - .12], [k, 1, 0]) } }
p.paint(white, 'stone'); for (let i = 0; i < 8; i++) p.cone(-.129 + i * .037, .01, .127, .0105, .009, .15, 8); p.box(0, .158, .122, .3, .018, .045)
for (let i = 0; i < 5; i++) { p.paint(dark); p.pane(-.11 + i * .055, .015, .101, .026, .065, 0, 1) }
p.paint(dark); for (const x of [-.171, .171]) for (let i = 0; i < 4; i++) for (const y of [.035, .098]) p.pane(x + Math.sign(x) * .001, y, -.12 + i * .06, .022, .038, Math.sign(x), 0)
p.paint(0x6a5530); p.box(0, .25 + .012, .014, .09, .02, .022); for (const x of [-.033, -.011, .011, .033]) { p.ball(x, .3, .025, .007, .014, .012, 5, 3); p.ball(x, .316, .035, .006, .007, .008, 4, 3) } p.cone(0, .282, -.002, .009, .006, .048, 5)
p.paint(0xffffff, 'owner'); for (const x of [-.19, .19]) p.box(x, .01, .17, .012, .1, .004)
}),
broadway: shape((p) => {
p.paint(0x55585a); p.box(0, -.04, 0, .46, .05, .36); p.paint(0xf4efe0); for (let i = 0; i < 6; i++) p.box(-.18 + i * .072, .012, .11, .038, .002, .006)
for (const [x, z, w, h, c, sign] of [[-.15, -.04, .11, .25, 0xa86a55, 0xff6a5a], [-.02, -.08, .12, .37, 0x6a6f8a, 0x6ac8ff], [.12, -.05, .13, .3, 0xc9b48c, 0xffc84a], [.19, .06, .07, .16, 0x8a5f7a, 0xff7ac0]]) {
p.paint(c, 'stone'); p.box(x, .01, z, w, h, .1); p.paint(0x3d3a40); p.box(x, h + .01, z, w * .86, .014, .086)
p.paint(0xffe2a0, 'glow'); for (let y = .11; y < h - .03; y += .042) for (const dx of [-.3, 0, .3]) p.pane(x + dx * w, y, z + .0505, w * .16, .022, 0, 1)
p.paint(sign, 'glow'); p.box(x, .062, z + .058, w * .92, .03, .014); p.box(x - w * .42, .1, z + .058, .014, h * .5, .01)
p.paint(0xf4efe0); p.box(x, .094, z + .058, w * .96, .008, .03); p.paint(dark); p.pane(x, .01, z + .0505, w * .5, .046, 0, 1)
}
p.paint(0xd23a2e, 'glow'); p.box(.06, .02, .13, .016, .15, .016); p.paint(0xf4efe0, 'glow'); p.box(.06, .17, .13, .09, .055, .01); p.paint(0xd23a2e, 'glow'); p.box(.06, .186, .137, .07, .022, .002)
p.paint(0xf0c34a); for (const [x, z] of [[-.13, .1], [.15, .15]]) { p.box(x, .018, z, .055, .022, .03); p.paint(0x2a2a30); p.box(x - .004, .038, z, .03, .018, .026); p.paint(0xf0c34a) }
p.paint(0xffffff, 'owner'); p.box(-.2, .01, .14, .005, .09, .005); p.box(-.178, .07, .14, .038, .028, .004)
}),
hermitage: shape((p) => {
const green = 0x5f9a8c, white = 0xeee9da
p.paint(0xb9b2a2, 'stone'); p.box(0, -.04, .02, .5, .05, .28)
for (const [x, z, w, d, h] of [[0, -.03, .34, .12, .13], [-.19, .02, .1, .2, .13], [.19, .02, .1, .2, .13], [0, -.02, .11, .15, .16]]) {
p.paint(green, 'stone'); p.box(x, .01, z, w, h - .01, d); p.paint(white, 'stone'); p.box(x, h, z, w + .012, .012, d + .012); p.box(x, h * .52, z, w + .006, .008, d + .006)
p.paint(0x8a7460, 'roof'); p.box(x, h + .012, z, w, .032, d, .72)
const n = Math.max(2, Math.round(w / .04)); for (let i = 0; i < n; i++) { const at = x - w / 2 + (i + .5) * w / n; p.paint(dark); p.pane(at, .022, z + d / 2 + .002, .014, .036, 0, 1); p.pane(at, h * .6, z + d / 2 + .002, .014, .034, 0, 1); p.paint(white); p.box(x - w / 2 + i * w / n, .01, z + d / 2 + .002, .007, h - .01, .006) }
}
p.paint(white, 'stone'); p.face3([-.06, .172, .058], [.06, .172, .058], [0, .215, .058], [0, 0, 1])
p.paint(0xd8b04a, 'glow'); for (let i = 0; i < 11; i++) p.ball(-.2 + i * .04, .18 + (Math.abs(i - 5) < 2 ? .035 : -.008), -.03, .006, .012, .006, 4, 3)
p.paint(0xc9bda2, 'stone'); p.cone(0, .01, .13, .022, .02, .012, 8); p.cone(0, .02, .13, .008, .006, .19, 7); p.paint(0xd8b04a, 'glow'); p.ball(0, .22, .13, .011, .016, .011, 5, 3)
p.paint(0xffffff, 'owner'); p.box(0, .2, -.02, .004, .07, .004); p.box(.022, .245, -.02, .04, .026, .004)
}),
orszaghaz: shape((p) => { p.paint(0xe2d4b0, 'stone'); p.box(0, -.06, 0, .4, .12, .12); p.box(0, -.06, 0, .13, .15, .15); p.paint(0xa8503c, 'roof'); for (const x of [-.133, .133]) p.gable(x, .06, 0, .13, .05, .125); p.paint(0xe2d4b0, 'stone'); p.cone(0, .09, 0, .056, .056, .06, 12); p.paint(0xa8503c, 'roof'); p.ball(0, .155, 0, .056, .07, .056, 12, 6); p.paint(0xe2d4b0, 'stone'); p.cone(0, .22, 0, .012, .001, .08, 6); for (const x of [-.2, -.07, .07, .2]) for (const z of [-.055, .055]) { p.box(x, -.06, z, .018, .18, .018); p.cone(x, .12, z, .014, 0, .045, 4) } windows(p, [[-.16, -.01, .061, 0, 1], [-.11, -.01, .061, 0, 1], [.11, -.01, .061, 0, 1], [.16, -.01, .061, 0, 1]], .022, .04) }),
contratacion: shape((p) => {
const wall = 0xd9a35c, trim = 0xf0e8d4
p.paint(0xbfb49c, 'stone'); p.box(0, -.04, .02, .46, .05, .32)
for (const [x, z, w, d] of [[0, -.09, .4, .08], [0, .1, .4, .08], [-.16, .005, .08, .11], [.16, .005, .08, .11]]) { p.paint(wall, 'stone'); p.box(x, .01, z, w, .11, d); p.paint(trim, 'stone'); p.box(x, .12, z, w + .012, .012, d + .012); p.paint(0xb0603f, 'roof'); p.box(x, .132, z, w, .034, d, .6) }
for (let i = 0; i < 9; i++) { const x = -.168 + i * .042; if (i !== 4) { p.paint(trim); p.pane(x, .066, .1405, .022, .04, 0, 1); p.paint(dark); p.pane(x, .07, .141, .014, .032, 0, 1); p.pane(x, .016, .1405, .018, .032, 0, 1) } }
p.paint(trim, 'stone'); p.box(0, .01, .143, .075, .165, .012); p.paint(dark); p.pane(0, .01, .1495, .034, .07, 0, 1); p.paint(0x6b4a2f); p.box(0, .105, .152, .07, .008, .02); p.paint(trim, 'stone'); p.face3([-.04, .175, .15], [.04, .175, .15], [0, .21, .15], [0, 0, 1])
p.paint(0x5a8a3f, 'leaf'); for (const [x, z] of [[-.05, 0], [.05, 0]]) { p.ball(x, .05, z, .022, .03, .022, 6, 4) } p.paint(0x5d94ad); p.cone(0, .012, 0, .024, .024, .004, 8)
p.paint(wall, 'stone'); p.box(.19, .01, -.11, .065, .22, .065); p.paint(trim, 'stone'); p.box(.19, .23, -.11, .076, .012, .076); p.box(.19, .242, -.11, .045, .06, .045); p.paint(0xb0603f, 'roof'); p.cone(.19, .302, -.11, .042, 0, .06, 4); p.paint(0xd8b04a, 'glow'); p.ball(.19, .372, -.11, .01, .014, .01, 5, 3)
p.paint(0xd8b04a); p.ball(-.12, .2, .1, .022, .022, .022, 8, 5); p.paint(timber); p.box(-.12, .15, .1, .005, .03, .005); p.paint(0xffffff, 'owner'); p.box(0, .21, .143, .004, .075, .004); p.box(.024, .258, .143, .044, .028, .004)
}),
opera: shape((p) => {
p.paint(0x5d94ad); p.box(0, -.05, 0, .54, .05, .42); p.paint(0xc99a78, 'stone'); p.box(0, -.04, -.02, .44, .065, .24); p.box(0, -.04, .115, .3, .045, .05); p.paint(0xb5825f, 'stone'); p.box(0, -.04, .15, .22, .028, .035)
const sail = (x, z, long, wide, high, dir) => {
const tail = [x - dir * long * .55, .025, z], peak = [x + dir * long * .5, .025 + high, z], n = p.step ? 6 : 3
for (const side of [-1, 1]) {
const foot = [x + dir * long * .22, .025, z + side * wide / 2]
const crest = (t) => tail.map((v, i) => v + (peak[i] - v) * t + (i === 1 ? Math.sin(t * Math.PI) * high * .3 : 0))
const rim = (t) => foot.map((v, i) => v + (peak[i] - v) * t + (i === 2 ? Math.sin(t * Math.PI) * side * wide * .2 : 0))
for (let i = 0; i < n; i++) { p.paint(i % 2 ? 0xf2efe4 : 0xe4e0d3); const out = [-dir * .3, .6, side]; p.face3(crest(i / n), rim(i / n), rim((i + 1) / n), out); p.face3(crest(i / n), rim((i + 1) / n), crest((i + 1) / n), out) }
p.paint(0x5a6f80); p.face3(foot, peak, [x + dir * long * .22, .025, z], [dir, 0, 0])
}
}
for (const [z, k] of [[-.075, 1.15], [.055, .95]]) { sail(-.01, z, .13 * k, .095, .2 * k, 1); sail(.09, z, .11 * k, .085, .135 * k, 1); sail(-.12, z, .1 * k, .075, .1 * k, -1) }
sail(.19, .05, .065, .05, .065, 1)
p.paint(0xffffff, 'owner'); p.box(-.2, .025, .08, .005, .08, .005); p.box(-.178, .08, .08, .038, .026, .004)
}),
redentor: shape((p) => {
const stone_ = 0xe6e2d4, shade_ = 0xcfcabb
crag(p, 0, 0, .2, .25, 5, [0x5d7a46, 0x6f8c50, 0x4f6e3c]); crag(p, -.15, .07, .1, .1, 9, [0x5d7a46, 0x6f8c50, 0x7d7c72]); crag(p, .14, .06, .09, .085, 2, [0x8d8b80, 0x6f8c50, 0x7d7c72])
p.paint(0xb9b2a2, 'stone'); p.cone(0, .24, 0, .075, .06, .05, 8); p.box(0, .29, 0, .06, .05, .05)
p.paint(stone_, 'stone'); p.cone(0, .34, 0, .034, .022, .15, 8); p.box(0, .455, 0, .052, .04, .034)
for (const s of [-1, 1]) { p.paint(stone_, 'stone'); p.tube([[s * .024, .482, 0, .019], [s * .1, .48, 0, .012], [s * .17, .478, 0, .009]], 6, true, true); p.paint(shade_, 'stone'); p.face3([s * .03, .47, 0], [s * .095, .472, 0], [s * .03, .43, 0], [0, 0, 1]) }
p.paint(stone_, 'stone'); p.cone(0, .495, 0, .012, .012, .012, 6); p.ball(0, .525, .002, .019, .023, .019, 8, 5)
p.paint(dark); p.box(0, .345, .03, .004, .1, .004)
p.paint(0x4f7a34, 'leaf'); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .1 + (i % 3) * .045; p.cone(Math.cos(a) * r, .02 + (.19 - r) * .8, Math.sin(a) * r, .024, 0, .06, 6) }
p.paint(0xffffff, 'owner'); p.box(.19, .0, .14, .005, .09, .005); p.box(.212, .062, .14, .038, .028, .004)
}),
liberty: shape((p) => p.at(0, 0, 0, 0, 1.3, () => { p.paint(0x6fa8c8, 'glow'); p.cone(0, -.05, 0, .18, .18, .052, 12); p.paint(0xbdb6a4, 'stone'); p.cone(0, -.05, 0, .11, .11, .07, 8); p.box(0, .02, 0, .085, .11, .085); p.paint(0x6fb39c); p.cone(0, .13, 0, .038, .022, .14, 10); p.ball(0, .288, 0, .019, .022, .019, 8, 4); for (let i = 0; i < 5; i++) { const a = -1.1 + i * .55; p.tube([[Math.sin(a) * .018, .3 + Math.cos(a) * .012, 0, .004], [Math.sin(a) * .045, .3 + Math.cos(a) * .04, 0, .001]], 4) } p.tube([[.018, .25, 0, .011], [.055, .3, 0, .008], [.062, .36, 0, .007]], 6); p.box(-.04, .2, .022, .03, .05, .012); p.paint(0xffc23a, 'glow'); p.ball(.063, .385, 0, .016, .026, .016, 7, 4) })),
belem: shape((p) => { p.paint(0x6fa8c8, 'glow'); p.cone(0, -.05, 0, .2, .2, .052, 12); p.paint(0xe9e0c6, 'stone'); p.box(0, -.04, .06, .22, .09, .12); p.cone(0, -.04, .12, .085, .085, .09, 6); for (let i = 0; i < 6; i++) p.box(-.095 + i * .038, .05, .115, .018, .022, .016); p.box(0, -.04, -.035, .11, .26, .1); p.box(0, .22, -.035, .13, .016, .12); p.box(0, .236, -.035, .08, .05, .07); for (const x of [-.055, .055]) for (const z of [-.085, .015]) { p.cone(x, .2, z, .016, .016, .05, 8); p.ball(x, .255, z, .017, .018, .017, 7, 4) } windows(p, [[0, .09, .0165, 0, 1], [0, .15, .0165, 0, 1]], .03, .034) }),
maracana: shape((p) => { p.paint(0x4f9a4a); p.box(0, -.05, 0, .2, .062, .13); p.paint(0xf1f1ea); p.box(0, .012, 0, .004, .002, .128); p.paint(0xe8e4da, 'stone'); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; p.at(Math.cos(a) * .17, 0, Math.sin(a) * .13, -a, 1, () => { p.paint(0xe8e4da, 'stone'); p.box(0, -.05, 0, .03, .12, .046); p.paint(0xf7f7f4, 'roof'); p.box(-.012, .09, 0, .075, .01, .05); p.paint(i % 2 ? 0x2f8a4a : 0xe0ac2b); p.box(.016, -.05, 0, .006, .13, .012) }) } }),
goldenGate: shape((p) => {
const red = 0xcc4a2c, deep = 0xa93a24
for (const x of [-.19, .19]) { p.paint(0xb9b2a2, 'stone'); p.box(x, -.08, 0, .075, .09, .09); p.paint(red); for (const z of [-.028, .028]) p.box(x, .01, z, .017, .34, .015); for (const y of [.09, .18, .265, .335]) p.box(x, y, 0, .019, .018, .066) }
p.paint(deep); p.box(0, .06, 0, .74, .014, .058); p.paint(0x4a4a4c); p.box(0, .074, 0, .74, .004, .044)
const sag = (u) => Math.abs(u) < .19 ? .1 + .25 * (u / .19) ** 2 : .35 - .28 * (Math.abs(u) - .19) / .18
for (const z of [-.028, .028]) { p.paint(red); p.tube(Array.from({ length: 25 }, (_, i) => { const u = -.37 + i * .74 / 24; return [u, sag(u), z, .0038] }), 4); for (let i = 1; i < 24; i++) { const u = -.37 + i * .74 / 24; if (sag(u) - .074 > .012) p.box(u, .074, z, .0028, sag(u) - .074, .0028) } }
p.paint(0xb9b2a2, 'stone'); for (const x of [-.36, .36]) p.box(x, -.04, 0, .045, .1, .075)
}),
spire: shape((p) => {
const iron_ = 0x6a5846, deep = 0x584838
p.paint(0x8f9a70, 'leaf'); p.box(0, -.04, 0, .44, .046, .44); p.paint(0xd6c9a8, 'stone'); p.box(0, .004, 0, .09, .004, .44); p.box(0, .004, 0, .44, .004, .09)
const stages = [[0, .185, .03], [.13, .11, .02], [.27, .062, .015], [.42, .032, .011], [.6, .013, .007]]
for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { p.paint(0xc9bda2, 'stone'); p.box(x * .185, .0, z * .185, .07, .024, .07); p.paint(iron_); p.tube(stages.map(([y, far, r]) => [x * far, y + .012, z * far, r]), 4) }
for (const [y, far] of [[.13, .11], [.27, .062]]) { p.paint(deep); p.box(0, y, 0, far * 2 + .045, .02, far * 2 + .045); p.paint(0x9a8468); p.box(0, y + .02, 0, far * 2 + .06, .006, far * 2 + .06) }
p.paint(iron_)
for (const s of [-1, 1]) for (const along of [true, false]) {
const at = (t, y, far) => along ? [t, y, s * far] : [s * far, y, t]
p.tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [...at(-Math.cos(a) * .125, .012 + Math.sin(a) * .1, .15 - Math.sin(a) * .03), .008] }), 3)
if (p.step) for (let k = 1; k < 4; k++) { const [y0, f0] = stages[k], [y1, f1] = stages[k + 1]; p.tube([[...at(-f0, y0 + .02, f0), .0035], [...at(f1, y1, f1), .0035]], 3); p.tube([[...at(f0, y0 + .02, f0), .0035], [...at(-f1, y1, f1), .0035]], 3); p.tube([[...at(-f1, y1, f1), .0035], [...at(f1, y1, f1), .0035]], 3) }
}
p.paint(deep); p.box(0, .6, 0, .05, .024, .05); p.cone(0, .624, 0, .02, .012, .03, 8); p.paint(0xffd77a, 'glow'); p.ball(0, .66, 0, .012, .012, .012, 6, 4); p.paint(deep); p.box(0, .665, 0, .005, .08, .005)
p.paint(0xffffff, 'owner'); p.box(.025, .71, 0, .044, .026, .004)
}),
ruhr: shape((p) => {
const brick = 0x9a5a48, pit = 0x3d3733
p.paint(0x6e6660, 'stone'); p.box(0, -.04, 0, .46, .05, .34)
for (let i = 0; i < 3; i++) { const x = -.13 + i * .085; p.paint(brick, 'stone'); p.box(x, .01, -.04, .08, .085, .15); for (const z of [.035, -.115]) p.face3([x - .04, .095, z], [x + .04, .095, z], [x + .04, .15, z], [0, 0, z + .04]); p.paint(0x5f6468, 'roof'); p.face3([x - .04, .095, .038], [x + .04, .15, .038], [x + .04, .15, -.118], [-.6, 1, 0]); p.face3([x - .04, .095, .038], [x + .04, .15, -.118], [x - .04, .095, -.118], [-.6, 1, 0]); p.paint(0xe8c268, 'glow'); p.pane(x, .03, .036, .04, .038, 0, 1) }
for (const [x, z, h] of [[-.19, -.12, .42], [-.1, -.14, .35], [.02, -.14, .39]]) { p.paint(brick, 'stone'); p.cone(x, .01, z, .03, .019, h, 9); p.paint(0xe6e0d0); p.cone(x, h * .78, z, .0235, .022, .025, 9); p.paint(0xcfd2d2); p.ball(x + .02, h + .04, z, .032, .024, .03, 6, 4); p.ball(x + .06, h + .07, z - .01, .025, .018, .023, 6, 4) }
p.paint(pit); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p.tube([[.15 + x * .058, .01, .05 + z * .05, .007], [.15 + x * .018, .31, .05 + z * .015, .006]], 4)
for (const y of [.1, .2]) { const w = .058 - y * .13; p.box(.15, y, .05 + w * .85, w * 2, .008, .008); p.box(.15, y, .05 - w * .85, w * 2, .008, .008) }
p.box(.15, .31, .05, .06, .012, .05)
for (const z of [.027, .073]) p.tube(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI * 2; return [.15 + Math.cos(a) * .044, .355 + Math.sin(a) * .044, z, .006] }), 3)
for (const a of [0, 1.05, 2.1]) p.tube([[.15 - Math.cos(a) * .044, .355 - Math.sin(a) * .044, .05, .0035], [.15 + Math.cos(a) * .044, .355 + Math.sin(a) * .044, .05, .0035]], 3)
p.tube([[.15, .34, .05, .006], [.01, .09, .05, .006]], 3)
p.paint(0x2e2a28); p.cone(.05, .01, .11, .06, 0, .055, 8); p.cone(-.04, .01, .13, .042, 0, .038, 7); p.paint(0x55585a); for (const z of [.14, .165]) p.box(0, .012, z, .42, .007, .007)
p.paint(0x6a5a48); for (const x of [-.17, -.11]) p.box(x, .022, .152, .05, .03, .045, 1.15)
p.paint(0xffffff, 'owner'); p.box(.2, .01, .13, .005, .09, .005); p.box(.22, .07, .13, .038, .028, .004)
}),
amundsen: shape((p) => {
const snow = 0xeef2f4, body = 0xc9d1d8
p.paint(snow); p.cone(0, -.04, 0, .28, .25, .05, 14); p.ball(-.17, .0, -.12, .09, .035, .07, 8, 4); p.ball(.19, .0, -.13, .07, .03, .06, 8, 4)
p.paint(0x4a5258); for (let i = 0; i < 5; i++) for (const z of [-.085, -.015]) p.cone(-.15 + i * .065, .01, z, .009, .009, .065, 6)
p.paint(body, 'stone'); p.box(-.02, .075, -.05, .34, .075, .11); p.box(-.19, .075, -.05, .05, .075, .1, .6); p.paint(snow); p.box(-.02, .15, -.05, .35, .012, .12)
p.paint(0x3f6f9a); p.box(-.02, .082, -.05, .343, .014, .113); p.paint(0xffd98a, 'glow'); for (let i = 0; i < 9; i++) p.pane(-.16 + i * .035, .11, .0065, .018, .022, 0, 1)
p.paint(body, 'stone'); p.box(.11, .075, .03, .08, .06, .06); p.paint(snow); p.box(.11, .135, .03, .09, .01, .07)
p.paint(0x9aa4ad); p.box(.11, .01, .075, .03, .006, .05); for (let i = 0; i < 4; i++) p.box(.11, .012 + i * .017, .11 - i * .014, .036, .006, .014)
p.paint(snow); p.ball(.14, .01, .14, .062, .06, .062, 10, 6); p.paint(dark); p.pane(.14, .01, .201, .022, .034, 0, 1)
p.paint(0x9aa4ad); p.box(-.12, .16, -.08, .007, .11, .007); p.paint(snow); p.at(-.12, .27, -.08, 0, 1, () => p.cone(0, 0, 0, .008, .038, .022, 9)); p.paint(0x9aa4ad); p.box(.05, .16, -.06, .006, .07, .006); p.paint(0xc23a26, 'glow'); p.ball(.05, .234, -.06, .008, .008, .008, 5, 3)
p.paint(0xc23a26); p.box(-.1, .012, .13, .07, .032, .042); p.box(-.115, .044, .13, .034, .028, .036); p.paint(0x2e3236); for (const z of [.106, .154]) p.box(-.1, .006, z, .08, .016, .012)
for (let i = 0; i < 6; i++) { const a = i * .5 + .25, x = Math.cos(a) * .2, z = .02 + Math.sin(a) * .17; p.paint(0x4a5258); p.box(x, .005, z, .004, .07, .004); p.paint(i % 2 ? 0xd9a33a : 0xffffff, i % 2 ? 'plain' : 'owner'); p.box(x + .014, .052, z, .024, .018, .003) }
}),
}
