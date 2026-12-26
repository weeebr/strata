import { shape } from './models-base.js'
import { plaster, stone, dark, timber, tile, wood } from './models-shapes.js'
import { gable, windows, banner, court, dome, columns, arch, folk } from './models-districts.js'
import { door, roof, walls } from './models-parts-house.js'

const marble = 0xe9e2d0, water = 0x4f95c0, foam = 0xd8e8ee, gold = 0xd8b04a, straw = 0xc9a55a, mud = 0xb98556

const around = (count, far, place, from = 0, span = Math.PI * 2) => { for (let i = 0; i < count; i++) { const a = from + i / count * span; place(Math.cos(a) * far, Math.sin(a) * far, i, a) } }
const hut = (p, x, z, r, wall) => { p.paint(wall, 'stone'); p.cone(x, -.02, z, r, r, .09, 8); p.paint(0xbcb6b0, 'ownerRoof'); p.cone(x, .07, z, r * 1.35, 0, r * 1.5, 8) }
const jetty = (p, x, z, w, d) => { p.paint(0x8a6a48); p.box(x, -.03, z, w, .05, d); p.paint(0x5a4330); for (const dx of [-w / 2 + .015, w / 2 - .015]) for (const dz of [-d / 2 + .015, d / 2 - .015]) p.cone(x + dx, -.06, z + dz, .012, .012, .12, 5) }
const deck = (p, floor) => {
p.paint(floor, 'stone'); p.box(0, -.08, -.24, .92, .11, .42); p.box(-.24, -.08, .14, .38, .11, .42)
for (const [x, z] of [[-.42, -.42], [.42, -.42], [.42, -.06], [-.4, .32], [-.08, .32]]) banner(p, x, z, .14)
}
const onion = (p, x, z, high) => { p.paint(0xf1ece0, 'stone'); p.cone(x, -.02, z, .05, .045, high, 8); p.paint(gold, 'glow'); p.ball(x, high + .02, z, .058, .05, .058, 10, 6); p.cone(x, high + .055, z, .028, 0, .065, 8) }
const pagoda = (p, x, z, scale) => {
p.paint(0xa8432f); for (const dx of [-.07, .07]) for (const dz of [-.045, .045]) p.cone(x + dx * scale, -.02, z + dz * scale, .011, .011, .11 * scale, 6)
p.paint(0xbcb6b0, 'ownerRoof'); p.box(x, .09 * scale, z, .22 * scale, .03, .16 * scale, .7); p.box(x, .09 * scale + .03, z, .13 * scale, .045 * scale, .09 * scale, .25)
}

export const modelsDistrictsOwn = {
harbourWater: shape((p) => {
p.lean()
deck(p, 0x9a9080); jetty(p, .06, .2, .08, .46); jetty(p, .34, .14, .08, .34)
p.paint(0x6e6a60, 'stone'); around(9, .66, (x, z) => p.cone(x, -.08, z, .06, .04, .11, 6), .25, Math.PI * .75)
p.paint(0x8a6238); for (const [x, z] of [[.04, -.06], [.09, -.05], [.06, -.1], [-.14, .26], [-.3, .08]]) p.box(x, .03, z, .045, .045, .045)
for (const [x, z] of [[-.02, -.36], [.24, -.34]]) p.at(x, .03, z, 0, 1, () => { walls(p, .19, .1, .12, { wall: 0xd9c7a2 }); roof(p, .1, .2, .125, { rise: .06, ...(x < 0 ? { colour: 0xbcb6b0, tone: 'ownerRoof' } : { colour: 0xa9745a }), wall: 0xd9c7a2 }); door(p, -.04, .062, .04, .06); for (const dx of [.02, .065]) arch(p, dx, .03, .061, .022, .045) })
p.paint(0x6b4a2f); for (const z of [-.02, .12, .26, .4]) p.cone(.108, .02, z, .011, .009, .045, 6); p.paint(0xcbb78a); for (const [x, z] of [[-.36, -.1], [-.33, -.14], [-.1, .2]]) p.ball(x, .05, z, .024, .022, .024, 7, 4)
p.paint(timber); p.box(-.34, .03, -.3, .016, .17, .016); p.box(-.29, .19, -.3, .13, .014, .014); p.paint(dark); p.box(-.235, .11, -.3, .004, .08, .004); p.paint(0x8a6238); p.box(-.235, .075, -.3, .04, .036, .04)
for (const [x, z, turn] of [[-.02, .34, .1], [.25, .33, 1.4]]) p.at(x, 0, z, turn, 1, () => { p.paint(0x7a5230); p.box(0, -.03, 0, .055, .055, .12, 1.25); p.paint(timber); p.box(0, .02, 0, .007, .15, .007); p.paint(0xf1ead6); p.face3([0, .165, 0], [0, .055, .002], [0, .055, .062], [1, 0, 0]) })
}),
parkWater: shape((p) => {
p.lean()
deck(p, 0xd9cdb0); jetty(p, .2, .02, .5, .07)
p.paint(0xd9cdb0, 'stone'); p.cone(.26, -.08, -.22, .22, .22, .11, 9); p.cone(.17, -.08, .2, .2, .2, .11, 9)
const lagoon = [[.2, -.22, .12], [.32, -.25, .1], [.12, .2, .1], [.22, .24, .09], [.27, .14, .06]]
for (const [colour, tone, grow, y] of [[0xe8d49a, 'stone', .045, .026], [0xbfe6e8, 'glow', .012, .03], [0x3fa9d4, 'glow', 0, .032]]) if (p.step || grow !== .012) { p.paint(colour, tone); for (const [x, z, r] of lagoon) p.cone(x, y, z, r + grow, r + grow, .006, 9) }
for (const [x, z, c] of [[.22, -.26, 0xe05a3a], [.33, -.19, 0xf2b233], [.1, .2, 0xf2b233], [.21, .25, 0x5f9a44]]) if (p.step) { p.paint(c); p.tube(Array.from({ length: 9 }, (_, i) => [x + Math.cos(i * Math.PI / 4) * .022, .05, z + Math.sin(i * Math.PI / 4) * .022, .007]), 4); p.paint(0xd6a67f); p.ball(x, .059, z, .01, .011, .01, 5, 3) }
p.paint(0xf1ece0, 'stone'); for (const x of [.4, .46]) for (const z of [-.12, -.06]) p.cone(x, .02, z, .008, .008, .2, 5); p.box(.43, .22, -.09, .09, .012, .09); p.paint(0xb5483a); p.cone(.43, .29, -.09, .065, 0, .05, 4); p.paint(timber); for (const x of [.395, .465]) p.box(x, .23, -.09, .006, .065, .006)
p.paint(0xf2b233); p.tube([[.41, .22, -.11, .016], [.34, .19, -.1, .018], [.29, .14, -.15, .018], [.33, .09, -.2, .018], [.27, .045, -.2, .016]], p.step ? 7 : 4)
p.paint(0xe05a3a); p.tube([[.43, .22, -.05, .016], [.44, .17, .04, .018], [.37, .12, .09, .018], [.3, .08, .14, .018], [.25, .045, .17, .016]], p.step ? 7 : 4)
for (let i = 0; i < 5; i++) { const x = -.4 + i * .1, c = i % 2 ? 0x3f7fb0 : 0xb5483a; p.paint(0xefe6d2, 'stone'); p.box(x, .03, -.4, .07, .06, .06); p.paint(c); p.cone(x, .09, -.4, .056, 0, .048, 4); p.paint(dark); p.pane(x, .03, -.369, .024, .042, 0, 1) }
for (const [x, z, c] of [[-.32, .2, 0xd9a33a], [-.22, .32, 0xb5483a], [.4, -.04, 0x3f7fb0], [-.1, -.02, 0x8a55b5]]) { p.paint(timber); p.box(x, .03, z, .006, .07, .006); p.paint(c); p.cone(x, .09, z, .05, 0, .028, 8); p.paint(0xf4efe0); p.box(x + .028, .03, z + .01, .024, .012, .045) }
for (const [x, z] of [[-.43, -.2], [.44, -.38], [-.41, .34], [.33, .3]]) { p.paint(0x8a6a48); p.tube([[x, .02, z, .008], [x + .012, .09, z, .007], [x + .008, .16, z, .005]], 5); p.paint(0x5f8a40, 'leaf'); for (let i = 0; i < 6; i++) { const a = i * 1.047; p.vane([x + .008, .16, z], [x + Math.cos(a) * .058, .145, z + Math.sin(a) * .058], [x + Math.cos(a + .5) * .026, .183, z + Math.sin(a + .5) * .026]) } }
folk(p, [[-.3, -.3, 0xe05a3a], [-.12, -.3, 0x3f7fb0], [.05, -.1, 0xf2b233], [-.36, .08, 0x5f9a44], [.34, .08, 0xe6dcc4]])
}),
cothon: shape((p) => {
deck(p, 0xc9b48c)
p.paint(0xc9b48c, 'stone'); around(20, .29, (x, z, i) => { if (i !== 5) p.box(.2 + x * .9, -.08, .2 + z * .9, .09, .12, .09) })
p.cone(.2, -.08, .2, .085, .085, .12, 12); columns(p, .2, .15, .05, 3, .04, .1); p.paint(0x7a3f8a); p.cone(.2, .14, .2, .09, 0, .08, 8)
}),
dockyard: shape((p) => {
deck(p, 0x7e7a72); jetty(p, .34, .16, .08, .4)
gable(p, .02, -.08, .16, .2, .11, 0x9a5a48); gable(p, .24, -.3, .2, .16, .13, 0x9a5a48)
p.paint(0x6e4e32); p.tube([[.17, .02, -.02, .012], [.17, .04, .1, .055], [.17, .04, .28, .055], [.17, .07, .4, .012]], 7)
for (const z of [.12, .27]) { p.paint(timber); p.cone(.17, .06, z, .008, .006, .34, 5); p.paint(0xf4efe0); p.box(.17, .18, z, .17, .13, .008); p.box(.17, .33, z, .12, .06, .008) }
p.paint(0xffffff, 'owner'); p.box(.2, .4, .27, .06, .035, .004)
}),
acropolis: shape((p) => court(p, 0xa89a80, 0xd9cfb4, () => {
p.paint(marble, 'stone'); around(15, .54, (x, z) => { p.cone(x, 0, z, .022, .018, .2, 8); p.box(x, .2, z, .06, .024, .06) }, Math.PI * 1.02, Math.PI * .96)
p.box(.34, -.02, .26, .24, .05, .18); columns(p, .34, .25, .06, 4, .03, .12); columns(p, .18, .25, .06, 4, .03, .12); p.paint(0xbcb6b0, 'ownerRoof'); p.box(.34, .15, .26, .26, .05, .2, .2)
})),
bath: shape((p) => court(p, 0xbdb49c, 0xd9d4c0, () => {
p.paint(marble, 'stone'); p.box(0, -.02, -.02, .66, .06, .46); p.paint(water, 'glow'); p.box(0, .04, -.02, .54, .004, .34)
for (const z of [-.23, .19]) { columns(p, z, -.3, .1, 7, .04, .14); p.box(0, .18, z, .68, .03, .06) }
p.paint(0xbcb6b0, 'ownerRoof'); p.box(0, .21, -.23, .7, .06, .12, .2)
gable(p, 0, .38, .22, .12, .1, plaster); p.paint(foam); for (const x of [-.14, .12]) p.ball(x, .08, -.04, .035, .02, .035, 7, 4)
})),
lavra: shape((p) => court(p, 0xd8d4c8, 0xc9c4b0, () => {
p.paint(0xf1ece0, 'stone'); around(18, .6, (x, z, i, a) => { if (i % 6 !== 4) p.box(x, -.02, z, .1, .12, .1) }); around(6, .6, (x, z) => { p.paint(0xbcb6b0, 'ownerRoof'); p.cone(x, .1, z, .06, 0, .09, 6) })
onion(p, .34, .24, .22); onion(p, .2, .36, .16); onion(p, .44, .08, .14)
})),
ikanda: shape((p) => court(p, 0x7a6038, 0xb59a68, () => {
p.paint(0x5f4a28); around(34, .62, (x, z, i) => { if (i % 17 !== 8) p.cone(x, -.02, z, .045, 0, .13, 5) })
for (const [x, z, r] of [[.34, .2, .09], [.16, .38, .075], [.42, -.04, .065], [.02, -.02, .06]]) hut(p, x, z, r, 0x9a7a55)
p.paint(0xe8e4d8); for (const [x, z] of [[.22, .08], [-.4, .05]]) p.box(x, .04, z, .05, .11, .012)
})),
seowon: shape((p) => court(p, 0x8a8474, 0xcfc4a4, () => {
p.paint(0x6a5a48, 'stone'); around(20, .6, (x, z) => p.box(x, -.02, z, .07, .08, .07))
pagoda(p, .32, .22, 1.3); pagoda(p, .02, -.02, .9); p.paint(0x6f9a46, 'leaf'); for (const [x, z] of [[.14, .4], [.46, .02], [-.44, .08]]) { p.cone(x, 0, z, .01, .01, .08, 5); p.ball(x, .11, z, .06, .05, .06, 8, 5) }
})),
hansa: shape((p) => court(p, 0x746a5c, 0x9a9080, () => {
for (const [x, z, wall] of [[.3, .26, 0xd9cdb0], [.44, .06, 0xb5684a], [.14, .38, 0xc9a06a]]) { gable(p, x, z, .14, .12, .17, wall); windows(p, x, z + .064, .12, .08, 3, timber); windows(p, x, z + .064, .12, .17, 3, timber) }
p.paint(timber); p.box(.02, 0, .1, .014, .24, .014); p.box(.07, .22, .1, .12, .014, .014); p.paint(wood); for (const [x, z] of [[.12, .1], [.17, .14], [-.4, .08]]) p.cone(x, 0, z, .035, .035, .06, 8)
})),
suguba: shape((p) => court(p, 0x9a6a42, 0xd0a06a, () => {
p.paint(mud, 'stone'); for (const [x, z, h] of [[.36, .22, .26], [.22, .34, .18], [.46, .06, .18]]) { p.cone(x, -.02, z, .065, .032, h, 6); p.cone(x, h - .02, z, .032, 0, .06, 6) }
p.paint(timber); for (const y of [.07, .14]) for (const x of [.3, .42]) p.box(x, y, .22, .05, .008, .008)
for (const [x, z, c] of [[.04, .02, 0x3f5fa0], [.14, .14, 0xc96f2f], [-.4, .06, 0x8a3f6a]]) { p.paint(c); p.box(x, .08, z, .13, .012, .1, .7); p.paint(timber); for (const dx of [-.055, .055]) p.box(x + dx, 0, z, .007, .085, .007) }
})),
mbanza: shape((p) => court(p, 0x7a6a40, 0xb8a060, () => {
for (const [x, z, r] of [[-.32, -.22, .09], [-.1, -.34, .08], [.16, -.3, .095], [.38, -.16, .075], [-.38, .14, .085], [-.18, .32, .09], [.16, .34, .075], [.38, .18, .09]]) hut(p, x, z, r, 0x9a6a42)
p.paint(0x3f6b3a, 'leaf'); p.ball(0, .2, 0, .13, .09, .13, 10, 6); p.paint(timber); p.cone(0, 0, 0, .025, .018, .17, 6)
})),
carnival: shape((p) => court(p, 0x8a8478, 0xd8d0c0, () => {
const hues = [0xd9364a, 0xf2b731, 0x2fa56a, 0x2f7fd0, 0xb04fc0]
around(16, .56, (x, z, i) => { p.paint(timber); p.box(x, 0, z, .008, .2, .008); p.paint(hues[i % 5], 'glow'); p.ball(x, .22, z, .024, .03, .024, 6, 4) })
around(30, .54, (x, z, i) => { p.paint(hues[(i + 2) % 5]); p.box(x, .15, z, .034, .03, .012) })
for (const [x, z, c] of [[.28, .2, 0xd9364a], [.06, .34, 0xf2b731], [.4, -.02, 0x2f7fd0]]) { p.paint(c); p.box(x, 0, z, .15, .06, .08); p.paint(0xf4efe0); p.cone(x, .06, z, .05, 0, .12, 6) }
})),
}
