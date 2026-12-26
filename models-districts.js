import { shape } from './models-base.js'
import { plaster, stone, dark, timber, tile, slate, wood } from './models-shapes.js'

const marble = 0xe9e2d0, glass = 0x5d7f99, science = 0x3f8fd2

export const gable = (p, x, z, w, d, h, wall, roof) => {
p.paint(wall, 'stone'); p.box(x, -.02, z, w, h + .02, d)
p.paint(roof, 'roof'); p.box(x, h, z, w * 1.14, h * .24, d * 1.14, .62); p.box(x, h * 1.23, z, w * .72, h * .24, d * .64, .06)
}
export const windows = (p, x, z, w, h, count, colour = dark) => {
p.paint(colour)
for (let i = 0; i < count; i++) p.box(x - w / 2 + (i + .5) * w / count, h * .28, z, w / count * .42, h * .46, .006)
}
export const banner = (p, x, z, high) => {
p.paint(timber); p.box(x, 0, z, .008, high, .008)
p.paint(0xffffff, 'owner'); p.box(x + .026, high * .6, z, .044, high * .38, .004)
}

export const modelsDistricts = {
campusCourt: shape((p) => {
p.paint(0xb6a98e, 'stone'); p.cone(0, -.06, 0, .72, .72, .064, 6)
p.paint(0xd8ccb0, 'stone'); p.cone(0, .004, 0, .6, .6, .004, 6)
p.paint(0xc3b496, 'stone'); p.box(0, .008, 0, 1.04, .004, .1); p.box(0, .008, 0, .1, .004, .96)
for (const [x, z] of [[-.25, -.22], [.25, -.22], [-.25, .22], [.25, .22]]) {
p.paint(0x6f9a46, 'leaf'); p.box(x, .008, z, .2, .012, .16)
p.paint(0x4f7a34, 'leaf'); p.cone(x, .018, z, .035, 0, .1, 7)
}
p.paint(stone, 'stone'); p.cone(0, .008, 0, .07, .055, .05, 8)
p.paint(0xd8b04a, 'glow'); p.ball(0, .12, 0, .045, .045, .045, 8, 5)
p.paint(science); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.box(Math.cos(a) * .072, .112, Math.sin(a) * .072, .022, .014, .022) }
for (const [x, z] of [[-.56, 0], [.56, 0], [-.28, .48], [.28, .48]]) banner(p, x, z, .17)
}),
campusLibrary: shape((p) => {
p.paint(stone, 'stone'); p.box(0, -.02, 0, .38, .05, .27)
gable(p, 0, -.02, .3, .18, .15, marble, tile)
p.paint(marble, 'stone'); for (let i = 0; i < 5; i++) p.cone(-.13 + i * .065, .03, .105, .013, .011, .115, 8)
p.box(0, .145, .095, .32, .02, .05)
p.paint(marble, 'stone'); p.box(0, .165, .095, .3, .056, .016, .08)
p.paint(dark); p.box(0, .03, .071, .05, .08, .006)
p.paint(0xffffff, 'owner'); for (const x of [-.08, .08]) p.box(x, .05, .122, .03, .085, .004)
}),
campusUniversity: shape((p) => {
gable(p, -.14, 0, .2, .17, .14, plaster, 0x8a4a38); gable(p, .14, 0, .2, .17, .14, plaster, 0x8a4a38)
windows(p, -.14, .087, .18, .14, 3); windows(p, .14, .087, .18, .14, 3)
p.paint(0xc9b48c, 'stone'); p.box(0, -.02, .01, .12, .34, .13)
p.paint(dark); p.box(0, 0, .078, .046, .08, .006)
p.paint(0xf4efe0); p.box(0, .23, .078, .06, .06, .006); p.paint(dark); p.box(0, .258, .083, .006, .028, .004); p.box(.01, .256, .083, .022, .006, .004)
p.paint(0xffffff, 'ownerRoof'); p.box(0, .32, .01, .15, .03, .16); p.cone(0, .35, .01, .095, 0, .14, 4)
p.paint(0xd8b04a, 'glow'); p.ball(0, .5, .01, .014, .014, .014, 6, 4)
}),
campusLab: shape((p) => {
p.paint(0xdfe3e6, 'stone'); p.box(-.07, -.02, 0, .27, .14, .2); p.box(-.14, .12, -.02, .13, .05, .15)
windows(p, -.07, .101, .25, .12, 5, glass)
p.paint(0xffffff, 'owner'); p.box(-.07, .116, .002, .278, .016, .208)
p.paint(0xc9ced4, 'stone'); p.cone(.13, -.02, 0, .11, .11, .15, 14)
p.paint(0xeef1f3); p.ball(.13, .13, 0, .11, .1, .11, 14, 8)
p.paint(dark); p.box(.13, .15, .075, .03, .085, .06)
p.paint(slate); p.tube([[.13, .17, .08, .018], [.13, .25, .15, .022]], 8)
p.paint(0x9aa4ad); p.box(-.17, .17, -.03, .006, .13, .006); p.paint(0xc23a26, 'glow'); p.ball(-.17, .3, -.03, .009, .009, .009, 6, 4)
}),
}

export const court = (p, rim, floor, extra = () => {}) => {
p.paint(rim, 'stone'); p.cone(0, -.06, 0, .72, .72, .064, 6)
p.paint(floor, 'stone'); p.cone(0, .004, 0, .62, .62, .004, 6)
extra()
for (let i = 0; i < 22; i++) { const a = (i + .35) / 22 * Math.PI * 2, far = .64 + (i * 7 % 5) * .022, high = .045 + (i * 3 % 4) * .018; if (i % 7 !== 3) { p.paint(i % 3 ? 0x5f8a3e : 0x46702f, 'leaf'); p.cone(Math.cos(a) * far, -.01, Math.sin(a) * far, high * .62, 0, high * 1.3, 6) } }
for (const [x, z] of [[-.56, 0], [.56, 0], [-.28, .48], [.28, .48]]) banner(p, x, z, .17)
}
const stack = (p, x, z, high, r) => { p.paint(0x9a5a48, 'stone'); p.cone(x, -.02, z, r, r * .7, high, 10); p.paint(dark); p.cone(x, high - .02, z, r * .8, r * .8, .016, 10) }
export const dome = (p, x, y, z, r, colour) => { p.paint(colour); p.ball(x, y, z, r, r * .85, r, 14, 8) }
export const columns = (p, z, from, step, count, y, high) => { p.paint(marble, 'stone'); for (let i = 0; i < count; i++) p.cone(from + i * step, y, z, .012, .01, high, 8) }

export const modelsDistrictsMore = {
holyCourt: shape((p) => court(p, 0xbdb49c, 0xd9d4c0, () => {
p.paint(marble, 'stone'); p.cone(0, .008, 0, .1, .09, .02, 12); p.paint(0xffc860, 'glow'); p.ball(0, .08, 0, .022, .035, .022, 8, 5)
for (const [x, z] of [[-.34, .2], [.34, .2], [-.4, -.18], [.4, -.18], [0, .42]]) { p.paint(timber); p.cone(x, 0, z, .012, .01, .05, 5); p.paint(0x3f6b3a, 'leaf'); p.cone(x, .04, z, .045, 0, .17, 8) }
})),
holyShrine: shape((p) => { p.paint(stone, 'stone'); p.box(0, -.02, 0, .2, .05, .18); for (const x of [-.07, .07]) for (const z of [-.06, .06]) p.cone(x, .03, z, .012, .012, .1, 8); p.paint(0xb0543c, 'roof'); p.cone(0, .13, 0, .17, 0, .1, 4); p.paint(0xd8b04a, 'glow'); p.ball(0, .24, 0, .016, .016, .016, 6, 4) }),
holyTemple: shape((p) => { p.paint(stone, 'stone'); p.box(0, -.02, 0, .34, .06, .3); gable(p, 0, -.05, .22, .18, .2, marble, 0xb0543c); columns(p, .08, -.12, .06, 5, .04, .14); dome(p, 0, .3, -.05, .085, 0xd8b04a); p.paint(0xd8b04a, 'glow'); p.box(0, .37, -.05, .008, .07, .008) }),
tradeCourt: shape((p) => court(p, 0xb8a27c, 0xd6c296, () => {
for (const [x, z, c] of [[-.3, .24, 0xb5483a], [-.1, .34, 0x3f7fb0], [.14, .32, 0xd9a33a], [.34, .2, 0x5a8a4a]]) { p.paint(timber); p.box(x, 0, z, .11, .04, .07); for (const dx of [-.05, .05]) p.box(x + dx, 0, z - .03, .006, .1, .006); p.paint(c); p.box(x, .095, z, .13, .012, .1, .6) }
p.paint(wood); for (const [x, z] of [[.36, -.06], [.42, -.01], [-.42, -.04]]) p.cone(x, .006, z, .028, .028, .05, 8)
})),
tradeMarket: shape((p) => { gable(p, 0, 0, .34, .18, .12, plaster, 0x3f8a6a); windows(p, 0, .092, .32, .12, 5, timber); p.paint(0xd9a33a); p.box(0, .085, .12, .34, .01, .06) }),
tradeBank: shape((p) => { p.paint(stone, 'stone'); p.box(0, -.02, 0, .3, .05, .23); p.paint(marble, 'stone'); p.box(0, .03, -.02, .24, .14, .15); columns(p, .08, -.1, .05, 5, .03, .14); p.box(0, .17, .02, .28, .03, .22); dome(p, 0, .2, -.02, .08, 0xd8b04a) }),
tradeExchange: shape((p) => { p.paint(0xd5d0c2, 'stone'); p.box(0, -.02, 0, .26, .24, .18); p.box(0, .22, 0, .18, .12, .14); windows(p, 0, .091, .24, .2, 6, glass); p.paint(0xd8b04a); p.cone(0, .34, 0, .08, 0, .1, 4); p.paint(0xffffff, 'owner'); p.box(0, .218, 0, .268, .014, .188) }),
campCourt: shape((p) => court(p, 0x8a7458, 0xa89470, () => {
p.paint(wood); for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; if (i % 9 !== 4) p.cone(Math.cos(a) * .6, 0, Math.sin(a) * .6, .02, .006, .11, 5) }
for (const x of [-.14, 0, .14]) { p.paint(timber); p.box(x, 0, .34, .014, .08, .014); p.paint(0xd9cdb0); p.ball(x, .1, .34, .03, .03, .016, 8, 5) }
})),
campBarracks: shape((p) => { gable(p, 0, 0, .34, .15, .11, 0x9a7a55, 0x6a4a38); windows(p, 0, .077, .3, .11, 4, dark); p.paint(0xffffff, 'owner'); p.box(0, .1, .081, .1, .03, .004) }),
campArmory: shape((p) => { p.paint(stone, 'stone'); p.box(0, -.02, 0, .24, .16, .2); for (let i = 0; i < 5; i++) for (const z of [-.095, .095]) p.box(-.1 + i * .05, .14, z, .028, .03, .02); p.paint(dark); p.box(0, 0, .103, .06, .08, .006) }),
campAcademy: shape((p) => { p.paint(0xcabfa4, 'stone'); p.box(0, -.02, 0, .32, .16, .17); windows(p, 0, .087, .3, .14, 6, dark); p.paint(0xffffff, 'ownerRoof'); p.box(0, .14, 0, .34, .04, .19, .7); p.paint(stone, 'stone'); p.box(.17, -.02, -.02, .08, .28, .08); p.paint(0xffffff, 'ownerRoof'); p.cone(.17, .26, -.02, .07, 0, .09, 4) }),
worksCourt: shape((p) => court(p, 0x6e655a, 0x8d8474, () => {
p.paint(0x3a3633); for (const [x, z] of [[-.3, .26], [.1, .34], [.36, .14]]) p.cone(x, 0, z, .08, 0, .07, 7)
p.paint(0x8a6238); for (let i = 0; i < 4; i++) p.tube([[.18, .03 + (i % 2) * .03, .2 + i * .03, .016], [.4, .03 + (i % 2) * .03, .2 + i * .03, .016]], 6)
p.paint(dark); for (const z of [.4, .44]) p.box(0, .008, z, .7, .008, .008)
})),
worksShop: shape((p) => { gable(p, 0, 0, .28, .18, .11, 0x9a7a55, 0x5a5048); stack(p, .1, -.05, .24, .03); p.paint(0xff9a3a, 'glow'); p.box(-.04, 0, .092, .07, .06, .006) }),
worksFactory: shape((p) => { p.paint(0x9a5a48, 'stone'); p.box(0, -.02, 0, .38, .13, .2); for (let i = 0; i < 4; i++) { p.paint(0x5d646a, 'roof'); p.box(-.14 + i * .095, .11, 0, .095, .06, .2, .35) } windows(p, 0, .102, .36, .11, 7, 0xe8c268); stack(p, -.16, -.09, .34, .035); stack(p, -.06, -.11, .3, .03) }),
worksPlant: shape((p) => { p.paint(0xb9bcb8, 'stone'); for (const x of [-.09, .09]) { p.cone(x, -.02, 0, .09, .055, .16, 14); p.cone(x, .14, 0, .055, .07, .09, 14) } p.paint(0xffffff, 'owner'); p.cone(-.09, .1, 0, .067, .062, .02, 14); p.cone(.09, .1, 0, .067, .062, .02, 14) }),
stageCourt: shape((p) => court(p, 0xc4b496, 0xe0d2b4, () => {
p.paint(marble, 'stone'); for (let i = 0; i < 4; i++) p.box(0, .006, .22 + i * .065, .34 + i * .08, .012 + i * .012, .04)
for (const x of [-.4, .4]) { p.cone(x, 0, .1, .026, .022, .07, 8); p.paint(0x6f9a8a); p.ball(x, .12, .1, .022, .045, .022, 8, 5); p.paint(marble, 'stone') }
})),
stageAmphitheater: shape((p) => { p.paint(stone, 'stone'); for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + .9 * i / 8), far = .11 + row * .045; p.box(Math.cos(a) * far, -.02, Math.sin(a) * far + .08, .05, .045 + row * .035, .045) } p.paint(marble, 'stone'); p.box(0, -.02, .1, .2, .04, .07); columns(p, .12, -.08, .053, 4, .02, .09); p.box(0, .11, .12, .2, .02, .03) }),
stageMuseum: shape((p) => { p.paint(stone, 'stone'); p.box(0, -.02, 0, .34, .05, .24); gable(p, 0, -.02, .28, .17, .13, marble, 0x6a8a7a); columns(p, .1, -.12, .048, 6, .03, .12); p.paint(0xffffff, 'owner'); for (const x of [-.06, .06]) p.box(x, .04, .088, .04, .09, .004) }),
stageBroadcast: shape((p) => { p.paint(0xd5d8da, 'stone'); p.box(-.05, -.02, 0, .22, .13, .16); windows(p, -.05, .082, .2, .12, 5, glass); p.paint(0x9aa4ad); p.cone(.13, -.02, 0, .03, .006, .44, 4); p.paint(0xc23a26, 'glow'); for (const y of [.18, .3, .42]) p.ball(.13, y, 0, .012, .012, .012, 6, 4) }),
funCourt: shape((p) => court(p, 0x9a8a62, 0x8fa257, () => {
for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; p.paint(i % 2 ? 0xd9a33a : 0xb5483a); p.cone(Math.cos(a) * .46, 0, Math.sin(a) * .46, .006, .006, .11, 5); p.cone(Math.cos(a) * .46, .1, Math.sin(a) * .46, .02, 0, .035, 6) }
})),
funArena: shape((p) => { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (i !== 4) { p.paint(0xcdb99a, 'stone'); p.box(Math.cos(a) * .16, -.02, Math.sin(a) * .13, .062, .11, .05); p.paint(dark); p.box(Math.cos(a) * .188, 0, Math.sin(a) * .156, .018, .055, .018) } } p.paint(0xd9b878); p.cone(0, 0, 0, .12, .12, .012, 14) }),
funZoo: shape((p) => { p.paint(wood); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; p.box(Math.cos(a) * .13, 0, Math.sin(a) * .11, .012, .06, .012) } p.paint(0xc9a15a); p.ball(-.03, .05, 0, .045, .032, .026, 8, 5); p.ball(.02, .085, 0, .02, .02, .018, 7, 4); for (const x of [-.06, -.01]) p.box(x, 0, 0, .012, .04, .012); p.paint(0x8d949a); p.ball(.07, .055, .03, .04, .04, .036, 8, 5); p.paint(0x6f9a46, 'leaf'); p.ball(-.08, .11, -.07, .04, .04, .04, 7, 4) }),
funStadium: shape((p) => { for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; p.paint(0xdfe1e0, 'stone'); p.box(Math.cos(a) * .2, -.02, Math.sin(a) * .15, .075, .13, .06); p.paint(0xffffff, 'owner'); p.box(Math.cos(a) * .215, .11, Math.sin(a) * .165, .07, .025, .05) } p.paint(0x5a9a46); p.box(0, 0, 0, .24, .012, .16); p.paint(0xf4efe0); p.box(0, .012, 0, .006, .002, .16) }),
aqueduct: shape((p) => { for (let i = 0; i < 9; i++) { const x = -.64 + i * .16; p.paint(0xc4b396, 'stone'); p.box(x, -.06, 0, .05, .25, .09); p.box(x + .08, .14, 0, .11, .05, .09) } p.paint(0xd6c7aa, 'stone'); p.box(0, .19, 0, 1.34, .045, .11); p.paint(0x4f95c0); p.box(0, .236, 0, 1.32, .006, .06) }),
homeCourt: shape((p) => court(p, 0x9a9484, 0xb4ae9c, () => {
p.paint(0x6c6e6c); p.box(0, .008, 0, 1.06, .004, .07); p.box(0, .008, 0, .07, .004, .98)
for (const [x, z, h, wall] of [[-.32, -.22, .14, 0xd9cdb0], [-.14, -.3, .19, 0xb5785a], [.16, -.3, .13, 0xc9d0cc], [.34, -.2, .2, 0xd9cdb0], [-.36, .18, .17, 0xc9d0cc], [-.16, .28, .12, 0xb5785a], [.18, .28, .18, 0xd9cdb0], [.36, .17, .13, 0xb5785a]]) { gable(p, x, z, .13, .11, h, wall, 0x8a5a48); windows(p, x, z + .058, .11, h, 3, dark) }
})),
homeMall: shape((p) => { p.paint(0xe6e2d6, 'stone'); p.box(0, -.02, 0, .3, .1, .17); windows(p, 0, .087, .28, .09, 4, glass); p.paint(0x7ab8c8); p.box(0, .08, 0, .24, .04, .12, .4); p.paint(0xffffff, 'owner'); p.box(0, .066, .095, .3, .018, .02) }),
airCourt: shape((p) => court(p, 0x7d8078, 0x9aa084, () => {
p.paint(0x55585a); p.box(0, .008, .12, 1.08, .004, .16); p.paint(0xf4efe0); for (let i = 0; i < 7; i++) p.box(-.42 + i * .14, .012, .12, .07, .002, .012)
p.paint(0xe6e2d6); p.box(.42, 0, -.22, .05, .22, .05); p.paint(glass); p.box(.42, .22, -.22, .09, .05, .09)
})),
airHangar: shape((p) => { p.paint(0xaeb4ac); for (let i = 0; i < 7; i++) { const a = Math.PI * (i + .5) / 7; p.box(Math.cos(a) * .12, Math.sin(a) * .11 - .02, 0, .062, .03, .22) } p.paint(dark); p.box(0, -.02, -.02, .2, .09, .17) }),
airPort: shape((p) => { p.paint(0xe6e8ea, 'stone'); p.box(0, -.02, 0, .34, .09, .13); windows(p, 0, .067, .32, .08, 8, glass); p.paint(0xffffff, 'owner'); p.box(0, .07, 0, .36, .02, .15) }),
spacePad: shape((p) => court(p, 0x8a8c88, 0xa8a9a0, () => {
p.paint(0x55585a); p.cone(-.1, .008, -.04, .24, .22, .03, 12)
p.paint(0xeef1f3); p.cone(-.1, .04, -.04, .055, .055, .4, 12); p.paint(0xc23a26); p.cone(-.1, .44, -.04, .055, 0, .13, 12); for (const a of [0, 2.1, 4.2]) p.box(-.1 + Math.cos(a) * .065, .04, -.04 + Math.sin(a) * .065, .03, .12, .03, .2)
p.paint(0xb5483a); p.box(.07, .008, -.04, .05, .5, .05); for (let i = 1; i < 5; i++) p.box(.02, i * .1, -.04, .1, .012, .012)
dome(p, .34, .05, .2, .09, 0xeef1f3); p.paint(0xd5d8da, 'stone'); p.box(-.3, 0, .28, .22, .08, .12)
})),
govCourt: shape((p) => court(p, 0xc4b496, 0xe4d8bc, () => {
p.paint(marble, 'stone'); p.box(0, -.02, -.14, .46, .07, .3); gable(p, 0, -.17, .36, .2, .17, marble, 0x5d6a78); columns(p, -.04, -.17, .068, 6, .05, .13); dome(p, 0, .29, -.17, .11, 0x6a9a8a)
for (const x of [-.3, .3]) { p.paint(marble, 'stone'); p.box(x, -.02, -.18, .1, .32, .1); p.paint(0x6a9a8a); p.cone(x, .3, -.18, .075, 0, .11, 4) }
for (const x of [-.16, .16]) { p.paint(timber); p.box(x, 0, .36, .012, .34, .012); p.paint(0xffffff, 'owner'); p.box(x + .06, .24, .36, .11, .09, .005) }
})),
envoyCourt: shape((p) => court(p, 0x8f9aa0, 0xc6ccce, () => {
gable(p, 0, -.16, .34, .18, .15, plaster, 0x3f6a8a); windows(p, 0, -.067, .32, .14, 5, dark)
for (let i = 0; i < 7; i++) { const x = -.39 + i * .13, z = .4 - Math.abs(i - 3) * .045; p.paint(timber); p.box(x, 0, z, .01, .3, .01); p.paint([0xb5483a, 0x3f7fb0, 0xd9a33a, 0x5a8a4a, 0x8a55b5, 0xe8e4d8, 0xd9702f][i]); p.box(x + .05, .2, z, .095, .09, .005) }
})),
districtLamps: shape((p) => {
for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, x = Math.cos(a) * .66, z = Math.sin(a) * .66; p.paint(dark); p.cone(x, -.02, z, .008, .006, .2, 5); p.paint(0xffe6a0, 'glow'); p.ball(x, .2, z, .02, .02, .02, 6, 4) }
p.paint(0x55585a); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = a + Math.PI / 3; p.tube([[Math.cos(a) * .7, .006, Math.sin(a) * .7, .016], [Math.cos(b) * .7, .006, Math.sin(b) * .7, .016]], 4) }
}),
damWall: shape((p) => { for (let i = 0; i < 11; i++) { const x = -.6 + i * .12, z = .14 * Math.cos(x * 2.4) - .1; p.paint(0xbdbab0, 'stone'); p.box(x, -.06, z, .13, .24, .12, .85); p.paint(dark); if (i % 2) p.box(x, .03, z + .062, .04, .07, .008) } p.paint(0x4f95c0); p.box(0, -.02, -.2, 1.0, .12, .3); p.paint(0xd8e8ee); for (const x of [-.24, 0, .24]) p.box(x, -.01, .14, .06, .04, .12) }),
}
