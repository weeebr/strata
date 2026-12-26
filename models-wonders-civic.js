import { shape } from './models-base.js'
import { crag, timber, dark, iron, pole, slate, stone, windows } from './models-shapes.js'
import { bands, pool } from './models-wonders-ancient.js'

export const modelsWondersCivic = {
oxford: shape((p) => {
p.paint(0x9a8a70, 'stone'); p.box(0, -.08, 0, .36, .09, .28); p.paint(0x6f8a46); p.box(0, .01, .075, .22, .004, .09)
p.paint(0xd3bb8a, 'stone'); p.cone(0, .01, -.04, .088, .088, .09, 16); p.paint(0xe2cfa2, 'stone'); p.cone(0, .1, -.04, .07, .07, .07, 16); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; p.cone(Math.cos(a) * .082, .1, -.04 + Math.sin(a) * .082, .006, .006, .066, 5) }
p.paint(0x6f8f9a, 'roof'); p.ball(0, .17, -.04, .072, .07, .072, 16, 6); p.paint(0xe1b64c); p.cone(0, .235, -.04, .014, .01, .032, 8); p.ball(0, .275, -.04, .009, .011, .009, 6, 4)
p.paint(0xffc45c, 'glow'); for (const x of [-.04, 0, .04]) p.pane(x, .035, .049, .014, .034, 0, 1)
for (const x of [-.135, .135]) { p.paint(0xd3bb8a, 'stone'); p.box(x, .01, .0, .06, .09, .2); p.paint(0x586069, 'roof'); p.gable(x, .1, 0, .07, .045, .21); for (const z of [-.11, .11]) { p.paint(0xe2cfa2, 'stone'); p.box(x, .01, z, .036, .17, .036); p.paint(0xd3bb8a, 'stone'); p.cone(x, .18, z, .024, 0, .085, 4) } }
}),
bigBen: shape((p) => {
p.lean()
const gold_ = 0xcbb183, deep = 0xa8916a, roof = 0x45595c
p.paint(0x9d9a90, 'stone'); p.box(.04, -.05, .0, .32, .058, .17)
p.paint(gold_, 'stone'); p.box(.1, .008, -.02, .18, .09, .09); p.paint(roof, 'roof'); p.gable(.1, .098, -.02, .185, .05, .1); windows(p, [[.045, .03, .026, 0, 1], [.085, .03, .026, 0, 1], [.125, .03, .026, 0, 1], [.165, .03, .026, 0, 1]], .016, .042)
if (p.step) for (let i = 0; i < 6; i++) { const x = .02 + i * .032; p.paint(deep, 'stone'); p.box(x, .008, .027, .008, .105, .006); p.paint(gold_, 'stone'); p.cone(x, .113, .027, .006, 0, .026, 4) }
p.paint(gold_, 'stone'); p.box(.188, .008, -.02, .04, .15, .06); p.paint(roof, 'roof'); p.cone(.188, .158, -.02, .034, .002, .06, 4)
p.paint(gold_, 'stone'); p.box(-.045, .008, 0, .09, .33, .09); p.paint(deep, 'stone'); for (const k of [-.03, 0, .03]) { p.box(-.045 + k, .03, .046, .007, .29, .004); p.box(.001, .03, k, .004, .29, .007) } for (const y of [.11, .2, .29]) p.box(-.045, y, 0, .098, .007, .098)
p.paint(gold_, 'stone'); p.box(-.045, .338, 0, .114, .1, .114); p.paint(0xfff4cf, 'glow'); p.pane(-.045, .356, .0585, .064, .064, 0, 1); p.pane(.0135, .356, 0, .064, .064, 1, 0)
p.paint(0x2c2a2a); p.box(-.045, .384, .061, .01, .034, .002); p.box(-.033, .382, .061, .03, .01, .002); p.box(.016, .384, 0, .002, .034, .01); p.box(.016, .382, -.012, .002, .01, .03)
p.paint(0xc9a24a); for (const y of [.346, .422]) p.box(-.045, y, 0, .12, .007, .12)
p.paint(deep, 'stone'); p.box(-.045, .438, 0, .096, .046, .096); p.paint(dark); for (const x of [-.07, -.045, -.02]) p.pane(x, .445, .0485, .013, .03, 0, 1)
p.paint(roof, 'roof'); p.cone(-.045, .484, 0, .07, .028, .06, 4); p.paint(gold_, 'stone'); p.box(-.045, .544, 0, .034, .026, .034); p.paint(roof, 'roof'); p.cone(-.045, .57, 0, .028, .002, .085, 4); p.paint(0xe2b440); p.box(-.045, .652, 0, .004, .032, .004)
for (const x of [-.095, .005]) for (const z of [-.05, .05]) { p.paint(deep, 'stone'); p.box(x, .43, z, .01, .072, .01); p.paint(0xe2b440); p.cone(x, .502, z, .008, 0, .026, 4) }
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
liberty: shape((p) => p.at(0, 0, 0, 0, 1.3, () => {
p.lean()
const copper = 0x74b49d, fold = 0x5b9c88, granite = 0xcbc2ac, joint = 0x9f957f
pool(p, .18, .17, 6, 0xb5a888)
p.paint(0x7f9152, 'leaf'); p.cone(0, -.02, 0, .128, .118, .042, 12)
p.paint(0xa89c84, 'stone'); for (const turn of [0, Math.PI / 4]) p.at(0, 0, 0, turn, 1, () => p.box(0, .016, 0, .146, .03, .146))
p.paint(0xc6bda6, 'stone'); p.box(0, .046, 0, .112, .018, .112)
p.paint(granite, 'stone'); p.box(0, .064, 0, .082, .09, .082, .84); bands(p, .064, .082, .082, .09, 6, joint, .84)
p.paint(dark); p.pane(0, .084, .0408, .016, .03, 0, 1)
p.paint(0xded6c1, 'stone'); p.box(0, .154, 0, .09, .01, .09); p.paint(0x8c826e, 'stone'); p.box(0, .164, 0, .052, .028, .052)
p.paint(0xded6c1, 'stone'); if (p.step) for (const k of [-.03, -.01, .01, .03]) { p.cone(k, .164, .03, .004, .004, .028, 5); p.cone(.03, .164, k, .004, .004, .028, 5) }
p.box(0, .192, 0, .08, .01, .08); p.paint(granite, 'stone'); p.box(0, .202, 0, .056, .014, .056)
p.paint(copper); p.tube([[0, .216, 0, .033, .028], [0, .25, 0, .024, .021], [0, .295, 0, .022, .018], [0, .325, 0, .026, .016], [0, .338, 0, .01, .009]], 9)
p.paint(fold); if (p.step) for (const [x, z, lean] of [[-.018, .019, .012], [-.003, .023, .008], [.013, .02, .002]]) p.tube([[x, .218, z, .0045], [x + lean, .288, z * .7, .003]], 4)
p.tube([[-.02, .322, .004, .007], [.016, .262, .023, .006], [.02, .22, .026, .005]], 5)
p.paint(copper); p.ball(0, .355, 0, .015, .018, .015, 8, 5)
for (let i = 0; i < 7; i++) { const a = -1.35 + i * .45; p.tube([[Math.sin(a) * .012, .366 + Math.cos(a) * .008, 0, .0032], [Math.sin(a) * .038, .366 + Math.cos(a) * .034, 0, .0008]], 4) }
p.tube([[.017, .322, 0, .0095], [.042, .352, 0, .0065], [.047, .41, 0, .0052]], 6)
p.paint(fold); p.cone(.047, .408, 0, .006, .012, .012, 7); p.paint(0xffc23a, 'glow'); p.tube([[.047, .42, 0, .008], [.049, .436, 0, .009], [.047, .456, 0, .001]], 6)
p.paint(copper); p.tube([[-.02, .32, 0, .009], [-.034, .29, .008, .007], [-.024, .283, .022, .005]], 5); p.paint(fold); p.at(-.03, .285, .022, -.35, 1, () => p.box(0, 0, 0, .024, .036, .007))
if (p.step) for (const [x, z, r] of [[-.095, .045, .018], [-.078, -.07, .022], [.09, -.055, .019], [.1, .03, .015], [-.045, -.098, .016]]) { p.paint(0x5f7a3c, 'leaf'); p.ball(x, .03, z, r, r * 1.25, r, 6, 4) }
})),
belem: shape((p) => {
p.lean()
const pale = 0xe9e0c6, shade = 0xcfc3a4, joint = 0xb4a888, cross = 0xa8483a
pool(p, .2, .2, 8, 0xc9b88e)
p.paint(shade, 'stone'); p.box(0, -.04, .05, .2, .082, .13); p.cone(0, -.04, .11, .1, .096, .082, 8); p.paint(pale, 'stone'); p.box(0, .042, .05, .212, .012, .142); p.cone(0, .042, .11, .106, .106, .012, 8)
if (p.step) for (let i = 0; i < 9; i++) { const a = -.2 + i * .43; p.paint(pale, 'stone'); p.box(Math.cos(a) * .096, .054, .11 + Math.sin(a) * .096, .017, .024, .017); p.paint(cross); p.box(Math.cos(a) * .106, .026, .11 + Math.sin(a) * .106, .009, .014, .006) }
for (const x of [-.1, .1]) for (const z of [.0, .11]) { p.paint(pale, 'stone'); p.cone(x, .03, z, .018, .018, .05, 8); p.paint(shade, 'roof'); p.ball(x, .082, z, .019, .02, .019, 7, 4); p.paint(0xc9a24a); p.box(x, .1, z, .004, .016, .004) }
p.paint(pale, 'stone'); p.box(0, .042, -.045, .11, .2, .1); bands(p, .042, .11, .1, .2, 4, joint)
p.paint(shade, 'stone'); p.box(0, .134, .012, .1, .009, .024); p.paint(pale, 'stone'); if (p.step) for (let i = 0; i < 5; i++) p.box(-.04 + i * .02, .143, .022, .007, .022, .006); p.box(0, .165, .022, .096, .007, .008)
windows(p, [[0, .182, .0065, 0, 1], [0, .082, .0065, 0, 1]], .03, .032); p.paint(dark); for (const x of [-.03, .03]) p.pane(x, .102, .0065, .012, .024, 0, 1)
p.paint(shade, 'stone'); p.box(0, .242, -.045, .128, .016, .118); p.paint(pale, 'stone'); if (p.step) for (let i = 0; i < 5; i++) for (const z of [-.101, .011]) p.box(-.052 + i * .026, .258, z, .013, .018, .01)
p.box(0, .258, -.045, .074, .058, .068); p.paint(shade, 'stone'); p.box(0, .316, -.045, .086, .01, .08); p.paint(dark); p.pane(0, .27, -.0105, .018, .03, 0, 1)
p.paint(0xb8864a, 'roof'); p.cone(0, .326, -.045, .034, .004, .036, 4)
for (const x of [-.058, .058]) for (const z of [-.095, .005]) { p.paint(pale, 'stone'); p.cone(x, .23, z, .013, .013, .048, 8); p.paint(shade, 'roof'); p.ball(x, .282, z, .015, .016, .015, 7, 4) }
p.paint(0xffffff, 'owner'); p.box(0, .36, -.045, .004, .045, .004); p.box(.018, .385, -.045, .032, .02, .003)
}),
maracana: shape((p) => {
p.lean()
const white = 0xe8e4da, count = p.step ? 24 : 12
p.paint(0xb9b3a4, 'stone'); p.cone(0, -.05, 0, .23, .22, .056, 20)
p.paint(0x4f9a4a); p.box(0, -.05, 0, .19, .064, .12); p.paint(0x5aa852); if (p.step) for (let i = -3; i < 4; i += 2) p.box(i * .025, .0145, 0, .024, .001, .12)
p.paint(0xf1f1ea); p.box(0, .015, 0, .003, .001, .118); for (const z of [-.056, .056]) p.box(0, .015, z, .176, .001, .003); for (const x of [-.088, .088]) p.box(x, .015, 0, .003, .001, .112)
if (p.step) for (const x of [-.089, .089]) { for (const z of [-.016, .016]) p.box(x, .015, z, .003, .022, .003); p.box(x, .036, 0, .003, .003, .035) }
for (let i = 0; i < count; i++) {
const a = i / count * Math.PI * 2, wide = .92 / count
p.at(Math.cos(a) * .17, 0, Math.sin(a) * .132, -a, 1, () => {
p.paint(white, 'stone'); p.box(.006, -.05, 0, .022, .132, wide)
p.paint(i % 2 ? 0x3f7f9c : 0xd4a63c); p.box(-.022, -.02, 0, .034, .056, wide * .86); p.paint(i % 2 ? 0xd4a63c : 0x3f7f9c); p.box(-.012, .036, 0, .016, .03, wide * .9)
p.paint(0xf7f7f4, 'roof'); p.box(-.014, .098, 0, .072, .008, wide * 1.08)
if (p.step) { p.paint(white, 'stone'); p.box(.026, -.05, 0, .008, .15, .008); p.paint(0x54493c); p.pane(.0175, .006, wide * .24, .012, .034, 1, 0) }
})
}
for (const x of [-.19, .19]) for (const z of [-.14, .14]) { p.paint(0x8f959a); p.tube([[x, .0, z, .006], [x * .93, .2, z * .93, .004]], 5); p.paint(0xfff1c4, 'glow'); p.box(x * .93, .2, z * .93, .032, .02, .012) }
for (const x of [-.02, .025]) { p.paint(0xffffff, 'owner'); p.box(x, .015, .02 * (x > 0 ? 1 : -1), .006, .018, .006) }
}),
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
