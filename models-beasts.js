import { cow, cowPied, mare, grey, stag, hind, ewe } from './figures.js'
import { shape } from './models-base.js'
import { beast, herded } from './models-shapes.js'

export const modelsBeasts = {
splash: shape((p) => { p.paint(0xc4dfe0); for (let i = 0; i < 16; i++) { if (i % 8 > 4) continue; const a = i * .3927; p.at(Math.cos(a) * .085, 0, Math.sin(a) * .085, -a - Math.PI / 2, 1, () => p.box(0, 0, 0, .034, .002, .004)) } p.paint(0x1f4f5c); for (const [x, z] of [[-.02, .014], [.025, -.022]]) { p.ball(x, 0, z, .032, .003, .011, 7, 3); p.vane([x - .026, .002, z], [x - .048, .002, z + .012], [x - .048, .002, z - .012]) } }),
cow: herded(cow),
cowPied: herded(cowPied),
horseGrey: herded(grey),
doe: herded(hind),
sheep: herded(ewe),
horse: herded(mare),
deer: herded(stag),
elephant: shape((p) => {
p.paint(0x7b746b); p.tube([[-.13, .15, 0, .035, .04], [-.1, .162, 0, .076, .068], [-.01, .155, 0, .074, .066], [.07, .172, 0, .08, .064], [.11, .17, 0, .046, .042]], 5, false, true)
p.paint(0x6c665e)
for (const [x, z, side] of [[.072, .04, 'left'], [.072, -.04, 'right'], [-.085, .042, 'right'], [-.085, -.042, 'left']]) { p.move(side, .13); p.tube([[x, .14, z, .033], [x + .004, .06, z, .022], [x, 0, z, .025]], 3) }
p.move(); p.tube([[-.128, .165, 0, .007], [-.152, .115, 0, .004], [-.154, .075, 0, .007]], 3)
p.move('graze', .1); p.paint(0x7b746b); p.ball(.135, .19, 0, .054, .06, .048, 5, 3)
p.tube([[.17, .185, 0, .027], [.198, .13, 0, .019], [.198, .075, 0, .013], [.208, .038, 0, .01], [.228, .036, 0, .006]], 4)
p.paint(0x857d73)
for (const k of [1, -1]) { const top = [.122, .236, k * .036], back = [.075, .222, k * .098], low = [.092, .138, k * .08], chin = [.13, .13, k * .04]; p.vane(top, back, low); p.vane(top, low, chin) }
p.paint(0xded5bd); for (const z of [.024, -.024]) p.tube([[.168, .158, z, .0062], [.205, .118, z * 1.3, .0045], [.238, .122, z * 1.4, .0006]], 3)
p.move()
}),
camel: beast({ coat: 0xb58e58, length: .17, girth: .043, legs: .118, neck: .092, head: .025, shade: 0x8d6c42, extra: (p, b) => { p.move(); p.paint(0xa57f4c); p.tube([[-.045, b + .026, 0, .002], [0, b + .062, 0, .03, .022], [.045, b + .03, 0, .002]], 6) } }),
fox: beast({ coat: 0xb4602e, length: .1, girth: .023, legs: .036, neck: .02, head: .018, shade: 0x3c2c22, extra: (p, b) => { p.move(); p.paint(0xc8b8a0); p.tube([[-.048, b + .004, 0, .007], [-.085, b - .002, 0, .013], [-.115, b - .012, 0, .001]], 5) } }),
dog: beast({ coat: 0x86705a, length: .1, girth: .023, legs: .042, neck: .026, head: .018, shade: 0x5e4c3c, extra: (p, b) => { p.move(); p.paint(0x86705a); p.tube([[-.048, b + .006, 0, .006], [-.072, b + .028, 0, .0045], [-.07, b + .046, 0, .001]], 4) } }),
fish: shape((p) => { p.paint(0x1f4a66); p.ball(0, .002, 0, .056, .019, .016, 7, 4); p.paint(0xe4f0f2, 'glow'); p.ball(.006, -.005, 0, .042, .014, .019, 6, 3); p.paint(0x1f4a66); p.vane([-.048, 0, 0], [-.084, .026, 0], [-.084, -.022, 0]); p.vane([.01, .016, 0], [-.022, .034, 0], [-.026, .014, 0]) }),
leaper: shape((p) => { p.paint(0x2a6a8a); p.tube([[-.06, .02, 0, .006], [-.028, .065, 0, .022, .015], [.018, .08, 0, .026, .017], [.062, .058, 0, .004]], 6); p.paint(0xeef6f6, 'glow'); p.tube([[-.035, .052, 0, .011], [.012, .066, 0, .018, .016], [.045, .052, 0, .004]], 5); p.paint(0x2a6a8a); p.vane([-.056, .022, 0], [-.098, .026, .022], [-.086, -.012, -.018]); p.paint(0xeaf6f8, 'glow'); for (let i = 0; i < 9; i++) { const a = i * .698; p.ball(-.07 + Math.cos(a) * .04, .006, Math.sin(a) * .03, .009, .006, .009, 5, 3) } }),
fluke: shape((p) => { p.paint(0x2c3e4d); p.tube([[0, -.02, 0, .046, .036], [-.012, .07, 0, .024, .02], [-.008, .13, 0, .016, .012]], 7); for (const s of [-1, 1]) { p.vane([-.008, .112, 0], [-.008, .215, s * .175], [-.008, .15, s * .08]); p.vane([-.008, .112, 0], [-.008, .15, s * .08], [-.008, .17, 0]); p.paint(0xdfe8ec); p.vane([.004, .12, 0], [.004, .192, s * .13], [.004, .148, s * .03]); p.paint(0x2c3e4d) } p.paint(0xeaf4f7, 'glow'); for (let i = 0; i < 12; i++) { const a = i * .524; p.ball(Math.cos(a) * .08, .004, Math.sin(a) * .07, .018, .008, .018, 5, 3) } }),
whale: shape((p) => { p.paint(0x34495a); p.ball(0, 0, 0, .2, .07, .075, 8, 5); p.paint(0xc9d2d6); p.ball(.03, -.02, 0, .15, .055, .06, 7, 4); p.paint(0x2c3e4d); p.cone(-.21, -.01, 0, .026, .012, .07, 6); for (const s of [-1, 1]) p.vane([-.2, .055, 0], [-.235, .06, 0], [-.265, .1, s * .09]); p.move('smoke', 0); p.paint(0xf6fcff, 'glow'); for (const [x, y, z, s] of [[.09, .09, 0, .016], [.09, .125, 0, .02], [.075, .165, .03, .028], [.105, .17, -.032, .026], [.09, .19, 0, .024], [.05, .17, .058, .017], [.13, .168, -.06, .017]]) p.ball(x, y, z, s, s, s, 5, 3) }),
bird: shape((p) => { p.paint(0xb9bcbc); p.ball(0, 0, 0, .022, .007, .007, 5, 3); p.move('wing'); p.paint(0xa6a9aa); for (const z of [1, -1]) { p.vane([.01, 0, 0], [-.008, 0, 0], [-.004, .006, z * .03]); p.vane([.01, 0, 0], [-.004, .006, z * .03], [-.024, 0, z * .056]) } }),
eagle: shape((p) => { p.paint(0x4c3a2a); p.ball(0, 0, 0, .045, .016, .016, 5, 3); p.move('wing'); for (const z of [1, -1]) { p.vane([.022, 0, 0], [-.02, 0, 0], [-.006, .008, z * .06]); p.vane([.022, 0, 0], [-.006, .008, z * .06], [-.03, 0, z * .11]) } }),
crab: shape((p) => { p.paint(0xd9502a); p.ball(0, .006, 0, .03, .014, .022, 7, 4); for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) p.tube([[s * .02, .008, -.012 + k * .01, .0035], [s * .042, .012, -.02 + k * .016, .003], [s * .052, -.002, -.026 + k * .02, .0015]], 4); p.tube([[s * .018, .008, .014, .005], [s * .034, .016, .032, .005]], 4); p.ball(s * .036, .018, .04, .011, .007, .012, 5, 3) } p.paint(0x1a1210); for (const s of [-1, 1]) p.ball(s * .008, .022, .018, .004, .004, .004, 4, 2) }),
oyster: shape((p) => { p.paint(0x6a6460, 'stone'); p.ball(0, 0, 0, .04, .012, .034, 8, 3); p.paint(0x8a827c, 'stone'); p.ball(0, .02, -.026, .038, .026, .009, 8, 4); p.paint(0xf8f2ee, 'glow'); p.ball(0, .016, .006, .012, .012, .012, 7, 4) }),
turtle: shape((p) => { p.paint(0x3f6a3a); p.ball(0, .006, 0, .044, .022, .036, 8, 4); p.paint(0x8a9a4a); p.ball(0, .024, 0, .022, .008, .018, 6, 3); p.paint(0x7a9a58); p.ball(.056, .006, 0, .016, .011, .012, 6, 3); for (const x of [-.028, .03]) for (const s of [-1, 1]) p.ball(x, .0, s * .038, .02, .004, .011, 5, 3) }),
}
