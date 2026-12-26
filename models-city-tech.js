import { lot, pole, columns } from './models-shapes.js'
import { opening, shade } from './models-parts-house.js'
import { bush, banner, barrel, gem } from './models-city.js'

const stone = 0xd9ceb4, marble = 0xf0e8d6, rock = 0x8f897c, concrete = 0xbab6aa, white = 0xe8e8e2, steel = 0x8d979e, dark = 0x3a3d42, glass = 0x5f93ad, slate = 0x66788a, tile = 0xb4603f, gold = 0xe0b44c, cream = 0xeadcbc, water = 0x5aa6c0, grass = 0x7f9e48

const floor = (p, w, d, colour = concrete) => { p.paint(rock, 'stone'); p.box(0, -.08, 0, w, .088, d); p.paint(colour); p.box(0, .008, 0, w - .016, .004, d - .016) }
const tree = (p, x, z, r = .022) => { p.paint(0x6e5338); p.cone(x, 0, z, .004, .003, r * 1.4, 5); p.paint(0x5f8a3a, 'leaf'); p.ball(x, r * 2, z, r, r * 1.05, r, 7, 5) }
const ribbon = (p, y, x, z, w, d, colour = glass, tall = .022) => { p.paint(colour); for (const k of [-1, 1]) { p.pane(x, y, z + k * (d / 2 + .0012), w * .9, tall, 0, k); p.pane(x + k * (w / 2 + .0012), y, z, d * .8, tall, k, 0) } }
const hall = (p, x, z, w, h, d, wall = white, cap = steel, bands = 1) => { p.paint(wall, 'stone'); p.box(x, .01, z, w, h, d); for (let i = 0; i < bands; i++) ribbon(p, .024 + i * (h - .012) / bands, x, z, w, d, glass, h / bands * .42); p.paint(cap, 'roof'); p.box(x, h + .01, z, w + .012, .01, d + .012) }
const chimneys = (p, list, colour) => { for (const [x, z, high] of list) { p.paint(colour, 'stone'); p.cone(x, .008, z, .02, .015, high, 9); p.paint(white, 'stone'); p.cone(x, high * .8, z, .0172, .0165, .022, 9); p.paint(0xdedad2); for (let i = 0; i < 3; i++) p.ball(x + i * .018, high + .03 + i * .028, z, .014 + i * .006, .012 + i * .005, .014 + i * .006, 6, 3) } }

const archaeology = (p) => {
floor(p, .3, .23, 0xc2a470)
p.paint(0x9a7a50); p.box(.045, .012, .03, .15, .002, .11); p.paint(marble); for (const [a, b, c, d] of [[-.03, -.025, .12, -.025], [-.03, .085, .12, .085], [-.03, -.025, -.03, .085], [.12, -.025, .12, .085], [.045, -.025, .045, .085], [-.03, .03, .12, .03]]) p.tube([[a, .03, b, .0016], [c, .03, d, .0016]], 3)
p.paint(stone, 'stone'); for (const [x, z, h] of [[.0, .0, .03], [.012, .0, .022], [.08, .058, .04], [.095, .004, .018]]) p.cone(x, .012, z, .013, .011, h, 7); p.paint(0xb8603c); p.ball(.085, .024, .058, .012, .014, .012, 8, 5)
p.paint(cream, 'stone'); p.box(-.07, .012, -.06, .11, .064, .07); p.paint(tile, 'roof'); p.gable(-.07, .076, -.06, .124, .036, .086); p.paint(dark); p.box(-.07, .012, -.0245, .024, .04, .003); for (const x of [-.104, -.036]) opening(p, x, .034, -.025, .018, .024, 0, 1, { fill: 0xffc45c, glow: true })
p.paint(white); for (const x of [-.11, -.056]) for (const z of [.035, .085]) pole(p, [x, 0, z], [x, .05, z], .0022, 0x6e5338); p.paint(0xe8dcc0); p.gable(-.083, .048, .06, .072, .026, .064)
p.paint(0x9c7443); p.box(-.083, .012, .06, .034, .02, .022); tree(p, .12, -.07, .024); barrel(p, -.02, -.07, .012)
}

const flightShed = (p) => {
floor(p, .32, .23); hall(p, -.07, -.045, .13, .06, .09, cream, slate)
p.paint(steel, 'roof'); for (let i = 0; i < 3; i++) p.gable(-.11 + i * .04, .08, -.045, .04, .026, .09)
p.paint(dark); p.pane(-.07, .012, .0012, .08, .044, 0, 1)
for (const [x, z, t] of [[.07, .03, 0], [-.02, .075, -.5]]) p.at(x, .012, z, t, 1, () => { p.paint(0xd9c9a0); p.tube([[-.04, .018, 0, .004], [0, .02, 0, .009], [.034, .02, 0, .007]], 7); p.box(.006, .012, 0, .02, .003, .1); p.box(.006, .04, 0, .02, .003, .1); p.paint(0x6e5338); for (const k of [-1, 1]) p.box(.006, .014, k * .034, .002, .028, .002); p.paint(0xffffff, 'owner'); p.box(-.04, .022, 0, .012, .018, .003); p.paint(dark); p.box(.038, .006, 0, .003, .03, .004) })
p.paint(cream, 'stone'); p.box(.11, .01, -.06, .034, .09, .034); p.paint(glass, 'glow'); p.box(.11, .1, -.06, .044, .02, .044); p.paint(tile, 'roof'); p.cone(.11, .12, -.06, .038, 0, .026, 4); banner(p, .13, .05, .11)
}

const airport = (p) => {
floor(p, .36, .25); p.paint(0x55565a); p.box(0, .012, .066, .34, .003, .07); p.paint(white); for (let i = 0; i < 6; i++) p.box(-.135 + i * .054, .015, .066, .028, .001, .005)
hall(p, -.035, -.06, .2, .046, .06)
p.paint(white, 'roof'); for (let i = 0; i < 4; i++) p.tube([[-.11 + i * .05, .06, -.095, .026, .022], [-.11 + i * .05, .06, -.025, .026, .022]], 10, true, true)
p.paint(concrete, 'stone'); p.cone(.12, .008, -.06, .018, .014, .12, 9); p.paint(glass, 'glow'); p.cone(.12, .126, -.06, .024, .034, .024, 10); p.paint(steel, 'roof'); p.cone(.12, .15, -.06, .036, 0, .022, 10)
for (const [x, z, t, s] of [[-.075, .012, -1.57, 1], [.02, .012, -1.57, 1], [.08, .068, 0, 1.15]]) p.at(x, .016, z, t, s, () => { p.paint(white); p.tube([[-.042, .014, 0, .003], [-.02, .015, 0, .0085], [.03, .015, 0, .0085], [.044, .013, 0, .002]], 8); p.paint(steel); p.box(0, .011, 0, .018, .004, .085); p.box(-.034, .014, 0, .011, .003, .032); p.paint(0xffffff, 'owner'); p.box(-.035, .016, 0, .013, .022, .003) })
}

const mall = (p) => {
floor(p, .3, .23, 0xc8c2b2); hall(p, 0, -.038, .24, .068, .1, cream, 0x8e9ca8)
p.paint(glass, 'glow'); p.gable(0, .088, -.038, .18, .034, .056); p.paint(white); for (let i = 0; i < 5; i++) p.box(-.072 + i * .036, .088, -.038, .004, .02, .056)
for (let i = 0; i < 12; i++) { p.paint(i % 2 ? white : 0xc0503a); const a = -.108 + i * .018, b = a + .018; p.face3([a, .046, .0128], [b, .046, .0128], [b, .032, .04], [0, 1, .5]); p.face3([a, .046, .0128], [b, .032, .04], [a, .032, .04], [0, 1, .5]) }
p.paint(0xffffff, 'owner'); p.box(0, .054, .0135, .07, .018, .003); for (const x of [-.1, -.055, .055, .1]) tree(p, x, .07, .014)
for (const [x, c] of [[-.02, 0x3f7f9c], [.02, 0xe0b04a]]) { p.paint(c); p.box(x, .016, .082, .018, .01, .03); p.paint(glass); p.box(x, .026, .08, .014, .008, .016, .8) }
}

const slides = (p) => {
floor(p, .3, .23, 0xd8c690); p.paint(water, 'glow'); p.cone(.035, .012, .025, .095, .095, .005, 18); p.paint(marble, 'stone'); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; p.box(.035 + Math.cos(a) * .1, .012, .025 + Math.sin(a) * .1, .018, .01, .018) }
p.paint(marble, 'stone'); p.box(-.095, .012, -.055, .044, .14, .044); p.paint(tile, 'roof'); p.cone(-.095, .185, -.055, .042, 0, .036, 8); for (const k of [-1, 1]) p.box(-.095 + k * .018, .15, -.055, .005, .038, .005)
for (const [colour, turn, z] of [[0xc0503a, 1, -.04], [0xe0b04a, -1, -.075]]) { p.paint(colour); p.tube(Array.from({ length: 12 }, (_, i) => { const t = i / 11; return [-.08 + t * .12, .15 * (1 - t) ** 1.2 + .022, z + Math.sin(t * Math.PI * 2) * .03 * turn + t * .06, .0115] }), 7) }
for (const [x, z, c] of [[.07, .05, 0xc0503a], [.02, .06, 0x3f7f9c]]) { p.paint(c); p.cone(x, .018, z, .013, .013, .006, 10) }
for (const x of [-.12, -.08]) { pole(p, [x, 0, .07], [x, .05, .07], .0022, 0x6e5338); p.paint(x < -.1 ? 0xc0503a : 0x3f7f9c, 'roof'); p.cone(x, .046, .07, .024, 0, .016, 8) }
}

const pools = (p) => {
floor(p, .3, .23, 0xc8c2b2); p.paint(marble, 'stone'); p.box(.0, .012, .048, .23, .012, .11); p.paint(water, 'glow'); p.box(0, .022, .048, .21, .004, .092)
p.paint(white); for (let i = 1; i < 6; i++) p.box(0, .026, .002 + i * .0153, .2, .001, .0018); for (let i = 0; i < 6; i++) { p.paint(steel); p.box(-.11, .024, .01 + i * .0153, .012, .012, .009) }
hall(p, 0, -.062, .22, .054, .056, white, 0x4f8c82)
p.paint(glass, 'roof'); for (let i = 0; i < 4; i++) p.tube([[-.081 + i * .054, .068, -.088, .027, .024], [-.081 + i * .054, .068, -.036, .027, .024]], 10, true, true)
pole(p, [.118, 0, .048], [.118, .07, .048], .004, steel); p.paint(marble); p.box(.103, .07, .048, .036, .005, .02); banner(p, -.128, .09, .1)
}

const networkHub = (p) => {
floor(p, .26, .21); hall(p, -.03, .006, .14, .07, .11, white, slate, 2)
p.paint(0x55c8e8, 'glow'); p.box(-.03, .09, .006, .1, .004, .074)
for (const i of [-1, 1]) pole(p, [.08 + i * .022, 0, -.04], [.08, .26, -.04], .0034, steel); pole(p, [.08, 0, -.012], [.08, .26, -.04], .0034, steel)
for (const [y, r] of [[.17, .022], [.215, .017], [.256, .012]]) { p.paint(white); p.cone(.08, y, -.04, r, r, .007, 10) } p.paint(0x6fd0ff, 'glow'); p.ball(.08, .272, -.04, .01, .01, .01, 7, 5)
p.paint(white, 'stone'); p.cone(-.085, .09, -.02, .008, .03, .016, 12); for (const x of [.07, .1]) bush(p, x, .065, .016)
}

const aiInstitute = (p) => {
floor(p, .27, .22, 0xd0ccc0); hall(p, -.075, 0, .07, .066, .14, white, slate, 2); hall(p, .075, 0, .07, .066, .14, white, slate, 2)
p.paint(0x35485c, 'stone'); p.cone(0, .012, -.02, .05, .042, .11, 12); p.paint(0x8ff0ff, 'glow'); for (let i = -1; i <= 1; i++) p.pane(i * .02, .03, -.02 + (i ? .045 : .0495), .006, .08, 0, 1)
p.paint(white, 'roof'); p.cone(0, .122, -.02, .054, .03, .014, 12); p.paint(0x8ff0ff, 'glow'); p.ball(0, .2, -.02, .036, .036, .036, 12, 8)
for (const tilt of [.03, -.03]) { p.paint(0xeef1f3); p.tube(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2; return [Math.cos(a) * .064, .2 + Math.cos(a) * tilt, -.02 + Math.sin(a) * .064, .0042] }), 4) }
p.paint(water, 'glow'); p.box(0, .012, .07, .06, .003, .04); for (const x of [-.05, .05]) tree(p, x, .085, .015)
}

const cellWorks = (p) => {
floor(p, .28, .22); hall(p, -.05, -.03, .15, .06, .1, white, 0x4f8c82)
for (let i = 0; i < 3; i++) { const x = -.095 + i * .046; p.paint(0x9fe0a8, 'glow'); p.cone(x, .08, -.03, .018, .018, .03, 10); p.paint(white, 'roof'); p.ball(x, .11, -.03, .02, .015, .02, 10, 6) }
for (const [x, z] of [[.072, -.05], [.1, .006], [.064, .048]]) { p.paint(steel, 'stone'); p.cone(x, .008, z, .024, .024, .07, 12); p.paint(0x9fe0a8, 'glow'); p.cone(x, .03, z, .0245, .0245, .014, 12); p.paint(white, 'roof'); p.ball(x, .078, z, .024, .016, .024, 10, 5) }
p.paint(0xc9972f); p.tube([[-.03, .03, .03, .006], [-.03, .03, .06, .006]], 6); p.tube([[-.03, .03, .06, .006], [.064, .03, .05, .006]], 6); for (const x of [-.115, -.085]) bush(p, x, .065, .017)
}

const cyberLab = (p) => {
floor(p, .27, .2, 0x8f949a); p.paint(0x3a4452, 'stone'); p.box(-.02, .012, -.012, .17, .072, .11, .86); p.box(-.01, .084, -.02, .1, .05, .074, .82)
p.paint(0x6ee7ff, 'glow'); p.pane(-.02, .028, .0475, .12, .008, 0, 1); p.pane(-.01, .106, .0165, .056, .007, 0, 1); for (const k of [-1, 1]) p.pane(-.02 + k * .0815, .028, -.012, .07, .008, k, 0)
p.paint(dark); p.box(-.02, .012, .05, .028, .03, .004); p.paint(white); p.box(.092, .012, .05, .022, .016, .022); pole(p, [.092, .02, .05], [.104, .09, .04], .0055, white); pole(p, [.104, .09, .04], [.064, .122, .03], .0045, white); p.paint(0xc8493a); p.ball(.104, .09, .04, .009, .009, .009, 6, 4); p.paint(steel); p.box(.058, .11, .03, .012, .012, .012)
pole(p, [-.035, .13, -.03], [-.035, .2, -.03], .0025, steel); p.paint(0xff5a3a, 'glow'); p.ball(-.035, .204, -.03, .006, .006, .006, 6, 4); banner(p, -.11, .06, .1)
}

const forecast = (p) => {
floor(p, .28, .2); hall(p, -.055, -.01, .13, .072, .09, cream, slate, 2)
for (const x of [.062, .11]) for (const z of [-.03, .018]) pole(p, [x, 0, z], [(x + .086) / 2, .17, (z - .006) / 2], .0038, steel)
p.paint(steel); p.box(.086, .17, -.006, .05, .007, .05); p.paint(white, 'stone'); p.ball(.086, .222, -.006, .05, .05, .05, 14, 9)
pole(p, [-.1, .082, -.02], [-.1, .17, -.02], .0028, steel); for (let i = 0; i < 3; i++) { const a = i * 2.1; p.paint(0xc8493a); p.ball(-.1 + Math.cos(a) * .02, .17, -.02 + Math.sin(a) * .02, .007, .007, .007, 5, 3); pole(p, [-.1, .17, -.02], [-.1 + Math.cos(a) * .02, .17, -.02 + Math.sin(a) * .02], .0014, dark) }
p.paint(white); p.ball(-.01, .2, .03, .016, .02, .016, 8, 6); pole(p, [-.01, .012, .05], [-.01, .18, .03], .0009, dark); bush(p, -.11, .062); bush(p, -.085, .07, .013)
}

const nuclear = (p) => {
floor(p, .34, .25)
for (const [x, z, s] of [[-.095, -.035, 1], [.005, -.058, .84]]) { p.paint(0xdedbd2, 'stone'); p.cone(x, .008, z, .062 * s, .038 * s, .12 * s, 16); p.cone(x, .008 + .12 * s, z, .038 * s, .047 * s, .05 * s, 16); p.paint(dark); p.cone(x, .175 * s, z, .042 * s, .042 * s, .003, 16); p.paint(0xf4f5f5); for (let i = 0; i < 3; i++) p.ball(x + i * .022, (.2 + i * .04) * s, z + i * .004, .026 + i * .009, .022 + i * .007, .026 + i * .009, 8, 5) }
p.paint(concrete, 'stone'); p.cone(.1, .008, -.025, .048, .048, .066, 14); p.paint(white, 'roof'); p.ball(.1, .074, -.025, .048, .042, .048, 14, 8); p.paint(0xe0b04a); p.cone(.1, .046, -.025, .0495, .0495, .009, 14)
hall(p, .02, .06, .17, .038, .056, cream, slate); chimneys(p, [[.14, .06, .13]], 0xb8603c); p.paint(0xe8c030); p.box(-.1, .012, .07, .026, .03, .003); p.paint(dark); p.cone(-.1, .022, .0725, .005, .005, .006, 8)
}

export const modelsCityTech = Object.fromEntries(Object.entries({ archaeology, flightShed, airport, mall, slides, pools, networkHub, aiInstitute, cellWorks, cyberLab, forecast, nuclear }).map(([name, draw]) => [name, lot(draw)]))
