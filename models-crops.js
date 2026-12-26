import { shape } from './models-base.js'
import { pole, crown } from './models-shapes.js'

export const modelsCrops = {
vine: shape((p) => {
pole(p, [-.03, -.02, 0], [-.03, .072, 0], .0034, 0x6e5338); pole(p, [0, -.01, 0], [.006, .034, .004], .006, 0x5a422c)
for (const [x, y, z] of [[-.05, .044, -.006], [.056, .048, .008]]) pole(p, [.006, .032, .004], [x, y, z], .0036, 0x5a422c)
p.move('sway', .02)
crown(p, [0x58782e, 0x719038, 0x8ca446], [[-.044, .052, -.008, .032, .022], [.008, .062, .006, .038, .027], [.054, .05, .008, .028, .021]], 16)
for (const [x, y, z] of [[-.048, .044, .03], [-.008, .05, .046], [.036, .04, .038], [.07, .042, .026], [.01, .044, -.04], [-.04, .048, -.034]].slice(0, p.step ? 5 : 3)) { p.paint(x > 0 ? 0x8a34b8 : 0x6a2496); if (!p.step) p.tube([[x, y - .05, z, .002], [x, y - .016, z, .022], [x, y + .004, z, .01]], 4); else for (const [dx, dy] of [[-.014, -.002], [.014, -.002], [0, -.004], [-.008, -.022], [.008, -.022], [0, -.04]]) p.ball(x + dx, y + dy, z + (dx ? 0 : .007), .012, .012, .012, 5, 2) }
p.move()
}),
spice: shape((p) => {
for (const [x, z, r, heap] of [[-.056, 0, .044, 0xc4180c], [.05, -.008, .042, 0xffb30f], [.004, .058, .036, 0xd8420e]]) {
p.paint(0xd0b27a, 'cloth'); p.tube([[x, -.006, z, r * .86], [x, .024, z, r * 1.16], [x, .048, z, r * .94]], 8)
p.paint(0xf0dcae, 'cloth'); p.tube([[x, .044, z, r * 1.02], [x, .062, z, r * 1.2]], 8)
p.paint(heap); p.ball(x, .056, z, r * .96, r * .72, r * .96, 9, 4); for (let i = 0; p.step && i < 5; i++) { const a = i * 2.4; p.ball(x + Math.cos(a) * r * .5, .056 + r * .55, z + Math.sin(a) * r * .5, r * .16, r * .14, r * .16, 4, 3) }
}
if (!p.step) return
p.paint(0xc4180c); for (const [x, z] of [[-.052, .056], [-.034, .074], [-.078, .046]]) p.tube([[x - .012, .006, z, .002], [x, .008, z + .004, .007], [x + .012, .006, z, .001]], 4)
}),
cotton: shape((p) => {
p.move('sway', .02)
for (const [x, y, z] of [[-.04, .062, -.012], [.038, .07, -.02], [.014, .055, .042], [-.012, .09, .006]]) pole(p, [0, -.01, 0], [x, y, z], .003, 0x6a4a34)
crown(p, [0x5a7434, 0x6e863e, 0x829a48], [[-.018, .034, 0, .034, .026], [.022, .04, .008, .032, .028]], 6)
for (const [i, [x, y, z]] of [[-.04, .064, -.012], [.038, .072, -.02], [.014, .058, .042], [-.012, .092, .006], [-.034, .04, .03], [.046, .044, .018], [.006, .072, .022]].entries()) { p.paint(i % 3 ? 0xf3efe4 : 0xfdfbf6); p.ball(x, y + .004, z, .019, .017, .019, 5, 3) }
p.move()
}),
spiceBush: shape((p) => {
pole(p, [0, -.01, 0], [0, .045, 0], .005, 0x6a4a34)
p.move('sway', .02)
crown(p, [0x58782e, 0x719038, 0x8aa846], [[0, .058, 0, .048, .04], [-.028, .04, .022, .028, .024]], 16)
for (let i = 0; i < (p.step ? 10 : 4); i++) { const a = i * 2.4, r = .042 + (i % 3) * .01, x = Math.cos(a) * r, z = Math.sin(a) * r, y = .038 + (i % 5) * .013; p.paint(i % 3 ? 0xc41a0c : 0x9c100a); p.tube([[x, y + .012, z, .004], [x * 1.08, y - .002, z * 1.08, .0075], [x * 1.18, y - .024, z * 1.18, .001]], 4) }
p.paint(0xffc22c); for (let i = 0; i < (p.step ? 7 : 2); i++) { const a = i * 2.4 + 1, r = .008 + (i % 3) * .014; p.ball(Math.cos(a) * r, .098 - r * .45, Math.sin(a) * r, .008, .007, .008, 5, 3) }
p.move()
}),
maize: shape((p) => { p.move('sway', 0); for (let i = 0; i < 6; i++) { const a = i * 2.39996, r = .016 * Math.sqrt(i) * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .12 + .02 * (i % 3); p.paint(0x7ea23c); p.cone(x, 0, z, .006, .004, h, 5); for (let k = 0; k < 3; k++) { const b = a + k * 2.1, y = .03 + k * .028; p.paint(0x6f9a34); p.vane([x, y - .004, z], [x + Math.cos(b) * .056, y + .024, z + Math.sin(b) * .056], [x, y + .034, z]) } p.paint(0xe8c23c); p.cone(x + .01, h * .55, z, .011, .003, .038, 6); p.paint(0xd9c27a); p.cone(x, h, z, .004, .001, .024, 4) } }),
rice: shape((p) => {
for (const [x, z, rx, rz] of [[-.035, -.012, .078, .056], [.042, .018, .066, .05], [-.004, .042, .05, .034]]) { p.paint(0x8c8154); p.ball(x, -.002, z, rx + .008, .008, rz + .008, 6, 3); p.paint(0x8fd0dc); p.ball(x, .001, z, rx, .008, rz, 6, 3) }
p.move('sway', 0)
for (let i = 0; i < (p.step ? 15 : 8); i++) {
const a = i * 2.39996, r = Math.sqrt((i + .5) / (p.step ? 15 : 8)), x = Math.cos(a) * r * .096, z = Math.sin(a) * r * .062 + .008, h = .036 + (i % 4) * .008
p.paint([0xb0d850, 0xd0dc60, 0x98c844][i % 3]); for (let k = 0; k < 3; k++) p.cone(x + (k - 1) * .008, .006, z + (k % 2) * .007, .0055, .0006, h - (k % 2) * .012, 4)
if (i % 3 === 1) { p.paint(0xf6d45a); p.ball(x, .008 + h, z, .009, .016, .009, 4, 3) }
}
p.move()
}),
citrus: shape((p) => { p.paint(0x6b4a2f); p.tube([[0, 0, 0, .011], [.004, .05, 0, .008]], 6); crown(p, [0x2c5a30, 0x3c7036, 0x55863c], [[0, .082, 0, .042, .03], [-.028, .072, .016, .028, .022], [.027, .078, -.014, .03, .024], [.008, .106, .008, .026, .022]]); for (let i = 0; i < 17; i++) { const a = i * 2.39996, y = .06 + (i % 6) * .01, r = .046 + (i % 3) * .006 - (i % 6) * .003; p.paint(i % 4 ? 0xff8a0a : 0xffc21a); p.ball(Math.cos(a) * r, y, Math.sin(a) * r, .0092, .0092, .0092, 6, 4) } }),
cocoaTree: shape((p) => { p.paint(0x7a5232); p.cone(0, 0, 0, .012, .007, .09, 6); p.paint(0x477a32); p.ball(0, .11, 0, .056, .03, .056, 7, 4); for (let i = 0; i < 5; i++) { const a = i * 2.4; p.paint([0xc25a24, 0xd89a2a, 0x8a3a1e][i % 3]); p.ball(Math.cos(a) * .017, .03 + i * .013, Math.sin(a) * .017, .01, .019, .01, 6, 4) } }),
coffeeBush: shape((p) => { p.paint(0x2f5a2c); p.ball(0, .035, 0, .045, .042, .045, 7, 4); p.ball(.02, .065, .008, .026, .024, .026, 6, 3); for (let i = 0; i < 12; i++) { const a = i * 2.39996, y = .018 + (i % 5) * .012; p.paint(i % 4 ? 0xb3231c : 0xd9702a); p.ball(Math.cos(a) * .043, y, Math.sin(a) * .043, .0075, .0075, .0075, 5, 3) } }),
incenseTree: shape((p) => { p.paint(0x9a8266); p.tube([[0, 0, 0, .014], [-.012, .05, 0, .011], [.006, .085, 0, .008]], 6); for (const [x, y, z] of [[-.04, .1, .01], [.035, .11, -.012], [.004, .13, .014]]) { p.paint(0x9a8266); p.tube([[0, .065, 0, .005], [x, y, z, .003]], 4); p.paint(0x8a9450); p.ball(x, y + .006, z, .03, .012, .03, 7, 3) } p.paint(0xb08a50, 'stone'); p.cone(.055, -.004, .045, .018, .026, .024, 8); p.paint(0xe9a84a, 'glow'); p.ball(.055, .022, .045, .016, .008, .016, 6, 3); p.paint(0xd8d8d4, 'glow'); for (let k = 0; k < 3; k++) p.ball(.055 + .008 * k, .045 + k * .022, .045, .007 + k * .003, .008, .007 + k * .003, 5, 3) }),
olive: shape((p) => { p.paint(0x8a755a); p.tube([[0, 0, 0, .022], [.01, .03, .004, .014], [-.006, .06, 0, .011]], 7); for (const [x, y, z, r] of [[-.035, .082, 0, .036], [.032, .09, -.012, .034], [.002, .104, .022, .032]]) { p.paint(0x8d9c6c); p.ball(x, y, z, r, r * .72, r, 7, 4); p.paint(0x2e2a36); for (let i = 0; i < 4; i++) p.ball(x + Math.cos(i * 2.2) * r * .9, y - .008, z + Math.sin(i * 2.2) * r * .9, .006, .007, .006, 4, 3) } }),
mulberry: shape((p) => { p.paint(0x6b4a2f); p.cone(0, 0, 0, .012, .009, .055, 6); p.paint(0x5f9a3c); p.ball(0, .09, 0, .056, .048, .056, 7, 4); p.paint(0xfaf6e6, 'glow'); for (let i = 0; i < 9; i++) { const a = i * 2.39996, y = .07 + (i % 4) * .013; p.ball(Math.cos(a) * .052, y, Math.sin(a) * .052, .008, .012, .008, 6, 3) } }),
cane: shape((p) => { p.move('sway', 0); for (let i = 0; i < 9; i++) { const a = i * 2.39996, r = .012 * Math.sqrt(i) * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .13 + .025 * (i % 3); p.paint(i % 2 ? 0xc9b45a : 0x9a9a48); p.cone(x, 0, z, .007, .006, h, 5); p.paint(0xb9924a); for (let k = 1; k < 4; k++) p.cone(x, h * k / 4, z, .0082, .0082, .005, 5); p.paint(0x74a83c); for (const s of [-1, 1]) p.vane([x, h, z], [x + s * .04 * Math.cos(a), h + .018, z + s * .04 * Math.sin(a)], [x, h + .012, z]) } }),
teaRows: shape((p) => { p.paint(0x8a6238); p.box(0, -.012, 0, .2, .016, .17); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { p.paint((i + j) % 2 ? 0x3f7a3a : 0x589a44); p.ball(-.075 + i * .03, .018, -.05 + j * .05, .019, .019, .017, 6, 3) } }),
tobaccoPlant: shape((p) => { p.paint(0x7c9a3c); p.cone(0, 0, 0, .006, .004, .09, 5); for (let k = 0; k < 8; k++) { const a = k * 2.39996, y = .008 + k * .009, r = .075 - k * .005; p.paint(k % 3 ? 0x5f9a3a : 0x9aa63c); p.vane([0, y, 0], [Math.cos(a - .35) * r * .7, y + .02, Math.sin(a - .35) * r * .7], [Math.cos(a) * r, y + .012, Math.sin(a) * r]); p.vane([0, y, 0], [Math.cos(a) * r, y + .012, Math.sin(a) * r], [Math.cos(a + .35) * r * .7, y + .02, Math.sin(a + .35) * r * .7]) } p.paint(0xe8a0b4); p.ball(0, .1, 0, .012, .009, .012, 6, 3) }),
bananaPlant: shape((p) => { p.paint(0x8a9a48); p.cone(0, -.01, 0, .016, .011, .11, 7); p.move('sway', 0); for (let i = 0; i < 7; i++) { const a = i * .898, c = Math.cos(a), s = Math.sin(a), y = .11 + (i % 2) * .022; p.paint(i % 2 ? 0x86c23a : 0x55982e); p.vane([0, y, 0], [c * .058 - s * .022, y + .055, s * .058 + c * .022], [c * .125, y - .05, s * .125]); p.vane([0, y, 0], [c * .125, y - .05, s * .125], [c * .058 + s * .022, y + .055, s * .058 - c * .022]) } p.paint(0xffd21e, 'glow'); for (let i = 0; i < 14; i++) { const a = i * 2.39996, y = .098 - i * .0045; p.ball(.042 + Math.cos(a) * .022, y, .042 + Math.sin(a) * .022, .017, .025, .017, 5, 3) } p.paint(0x8a3a6a); p.ball(.028, .035, .028, .01, .016, .01, 5, 3) }),
cornBasket: shape((p) => { p.paint(0x9a6a34); p.cone(0, -.005, 0, .048, .066, .046, 10); p.paint(0xffc61a, 'glow'); for (let i = 0; i < 12; i++) { const a = i * 2.39996, r = .012 * Math.sqrt(i) * 1.3; p.ball(Math.cos(a) * r, .044 + .026 * (1 - i / 12), Math.sin(a) * r, .011, .024, .011, 6, 3) } p.paint(0x8ab23c); for (let i = 0; i < 4; i++) { const a = i * 1.57; p.vane([Math.cos(a) * .03, .05, Math.sin(a) * .03], [Math.cos(a + .5) * .07, .06, Math.sin(a + .5) * .07], [Math.cos(a) * .082, .036, Math.sin(a) * .082]) } }),
sugarPile: shape((p) => { for (let i = 0; i < 9; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, k = i - [0, 4, 7][row], z = -.042 + k * .026 + row * .013, y = .012 + row * .022; p.paint(i % 2 ? 0xb8d05a : 0x93b040); p.tube([[-.095, y, z, .012], [.035, y, z, .012]], 6); p.paint(0xe9dfa4); p.tube([[.035, y, z, .0125], [.045, y, z, .0125]], 6) } for (const [x, z, h] of [[.078, -.02, .09], [.085, .045, .07], [.122, .01, .058]]) { p.paint(0x3c6ab0); p.cone(x, -.005, z, .026, .025, .022, 9); p.paint(0xfdfbf4, 'glow'); p.cone(x, .017, z, .023, .004, h, 9) } }),
coffeeSacks: shape((p) => { for (const [x, z, h] of [[-.045, -.008, .062], [.035, -.03, .05]]) { p.paint(0xc9a86a); p.cone(x, -.005, z, .038, .032, h, 9); p.paint(0x5a2e1a); p.ball(x, h - .004, z, .029, .014, .029, 8, 3) } p.paint(0xd8251c, 'glow'); for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = .0085 * Math.sqrt(i) * 1.4; p.ball(.03 + Math.cos(a) * r, .006 + .014 * (1 - i / 16), .048 + Math.sin(a) * r, .01, .01, .01, 5, 3) } }),
leafRack: shape((p) => { p.paint(0x6b4a2f); for (const x of [-.1, 0, .1]) p.box(x, -.01, 0, .012, .135, .012); p.box(0, .122, 0, .23, .012, .014); for (let i = 0; i < 9; i++) { const x = -.088 + i * .022, low = .03 + (i % 3) * .009; p.paint([0xb8742a, 0x8a4e1c, 0xd09a3a][i % 3]); p.vane([x, .122, .004], [x - .017, .075, .01], [x, low, .006]); p.vane([x, .122, .004], [x, low, .006], [x + .017, .075, .01]) } }),
dyeCloths: shape((p) => { p.paint(0x6b4a2f); for (const x of [-.12, .12]) p.box(x, -.01, 0, .011, .17, .011); p.box(0, .157, 0, .25, .008, .008); [0xd0202c, 0x8a2aa8, 0x1f5fd0, 0xf0a818].forEach((c, i) => { const x = -.084 + i * .056, low = .055 + (i % 2) * .018; p.paint(c, 'glow'); p.vane([x - .023, .157, 0], [x - .023, low, .012], [x + .023, low, .012]); p.vane([x - .023, .157, 0], [x + .023, low, .012], [x + .023, .157, 0]) }) }),
}
