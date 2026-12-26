import { lerp } from './kit.js'
import { track, khaki, shadow } from './figures-beasts.js'

export const machineGun = (m) => {
for (const [x, z] of [[-.34, .26], [.34, .26], [0, -.5]]) m.paint(0x2c2e30, 'metal').tube([[x, .03, z, .03], [0, .5, 0, .03]], { sides: 7 })
m.paint(0x3a3c40, 'metal').box([0, .5, -.08], .16, .18, .48, .02)
m.tube([[0, .62, .14, .07], [0, .62, .8, .065], [0, .62, .82, .03], [0, .62, 1.02, .028]], { sides: 12 })
m.paint(0x8c6a36, 'metal').box([.14, .48, -.06], .12, .16, .2, .015)
m.paint(0x55503a, 'cloth'); for (const [x, y, z] of [[-.5, .1, .5], [-.2, .1, .66], [.14, .1, .68], [.46, .1, .54], [-.34, .26, .6], [0, .26, .68], [.32, .26, .62]]) m.ball([x, y, z], .22, .1, .14)
m.paint(0xffffff, 'owner').box([0, .29, .82], .34, .09, .02, .005)
}

export const helicopter = (m) => {
const y = 1.9
m.paint(khaki, 'metal').tube([[0, y - .06, .9, .05], [0, y, .6, .28, .26], [0, y + .05, .1, .34, .36], [0, y + .05, -.45, .25, .3], [0, y + .12, -.9, .1, .12], [0, y + .2, -1.9, .06]], { sides: 16 })
m.paint(0x9cc4d8, 'metal').ball([0, y + .1, .56], .22, .18, .26)
m.paint(shadow, 'metal').tube([[0, y + .38, -.05, .09], [0, y + .56, -.05, .045]], { sides: 10 })
for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .5, c = Math.cos(a), sn = Math.sin(a); m.paint(0x23262a, 'metal').tube([[0, y + .57, -.05, .02], [c * .2, y + .57, -.05 + sn * .2, .11, .01], [c * 1.55, y + .55, -.05 + sn * 1.55, .12, .008]], { sides: 6 }) }
m.paint(khaki, 'metal').sheet((u, v) => [0, y + .16 + v * .42, -1.9 + u * .2 - v * .14], 4, 6, { two: .02 })
for (const a of [.3, 1.87]) m.paint(0x23262a, 'metal').tube([[.07, y + .22 - Math.cos(a) * .24, -1.86 - Math.sin(a) * .24, .016], [.07, y + .22 + Math.cos(a) * .24, -1.86 + Math.sin(a) * .24, .016]], { sides: 5 })
for (const x of [-.34, .34]) { m.paint(shadow, 'metal').tube([[x, y - .5, -.55, .03], [x, y - .5, .55, .03], [x, y - .42, .68, .025]], { sides: 7 }); for (const z of [-.3, .3]) m.tube([[x, y - .5, z, .022], [x * .5, y - .2, z, .022]], { sides: 6 }) }
for (const x of [-.5, .5]) m.paint(shadow, 'metal').tube([[x, y - .1, -.25, .08], [x, y - .1, .3, .08], [x, y - .1, .4, .02]], { sides: 10 })
m.paint(0xffffff, 'owner'); for (const x of [-.31, .31]) m.box([x, y - .02, -.2], .03, .14, .42, .01)
}

export const carrier = (m) => {
for (const x of [-.56, .56]) track(m, x, 0, 2.0, .26)
m.paint(khaki, 'metal').box([0, .54, -.14], .94, .4, 1.6, .06)
m.at([0, .6, .78], { rx: .62 }, () => m.box([0, 0, 0], .9, .26, .56, .05))
for (const x of [-.55, .55]) m.paint(shadow, 'metal').box([x, .6, -.02], .16, .1, 1.95, .03)
m.paint(khaki, 'metal').tube([[0, .92, -.02, .4], [0, 1.2, -.02, .3], [0, 1.24, -.02, .2]], { sides: 12 })
m.paint(shadow, 'metal').tube([[0, 1.08, .24, .08], [0, 1.1, 1.28, .048]], { sides: 8 }).tube([[0, 1.1, 1.16, .075], [0, 1.1, 1.32, .075]], { sides: 8 })
m.paint(shadow, 'metal').box([0, .96, -.66], .56, .06, .46, .015)
m.paint(0x8a7a4c, 'cloth').tube([[-.42, .98, -.9, .13], [.42, .98, -.9, .13]], { sides: 10 })
for (const x of [-.28, .28]) m.paint(0x1c1e1a, 'metal').tube([[x, .72, -.94, .07], [x, .72, -1.06, .07]], { sides: 8 })
m.paint(shadow, 'metal').tube([[-.24, 1.2, -.2, .02], [-.3, 2.0, -.34, .008]], { sides: 5 })
m.paint(0xb98262, 'skin').ball([.12, 1.4, -.1], .1, .11, .1)
m.paint(khaki, 'metal').ball([.12, 1.47, -.1], .13, .09, .13)
m.paint(0xffffff, 'owner'); for (const x of [-.64, .64]) m.box([x, .58, -.1], .02, .16, .9, .006)
}

export const howitzer = (m) => {
for (const x of [-.52, .52]) { m.paint(0x1b1c1e, 'leather').tube([[x * .9, .34, 0, .34], [x * 1.12, .34, 0, .34]], { sides: 16 }); m.paint(khaki, 'metal').tube([[x * 1.13, .34, 0, .16], [x * 1.16, .34, 0, .16]], { sides: 10 }) }
m.paint(shadow, 'metal').box([0, .34, 0], .9, .12, .16, .02)
for (const x of [-.14, .14]) m.tube([[x, .34, -.1, .055], [x * 3, .05, -1.35, .05]], { sides: 8 })
m.paint(khaki, 'metal').box([0, .72, .14], .96, .52, .07, .02)
m.paint(0x565a3e, 'metal').tube([[0, .66, -.55, .2], [0, .82, .3, .17], [0, 1.22, 1.75, .12], [0, 1.25, 1.88, .12]], { sides: 12 })
m.paint(0x23262a, 'metal').tube([[0, 1.25, 1.84, .16], [0, 1.3, 2.02, .16]], { sides: 10 })
m.paint(0xffffff, 'owner'); for (const x of [-.3, .3]) m.box([x, .8, .19], .3, .26, .014, .004)
m.paint(0x8c6a36, 'metal'); for (const [x, z] of [[.78, -.75], [.92, -.62], [.82, -.46]]) m.tube([[x, .04, z, .07], [x, .34, z, .07], [x, .42, z, .01]], { sides: 7 })
}

const wheels = (m, spots, r) => { for (const x of [-.5, .5]) for (const z of spots) { m.paint(0x141517, 'leather').tube([[x * .86, r, z, r], [x * 1.16, r, z, r]], { sides: 14 }); m.paint(0x8a8f86, 'metal').tube([[x * 1.16, r, z, r * .4], [x * 1.19, r, z, r * .4]], { sides: 8 }) } }
const cab = (m, colour) => {
m.paint(shadow, 'metal').box([0, .36, -.05], .72, .14, 1.95, .02)
m.paint(colour, 'metal').box([0, .72, .46], .84, .66, .46, .1); m.box([0, .56, .86], .62, .34, .4, .08)
for (const x of [-.45, .45]) for (const z of [-.72, .82]) m.paint(colour, 'metal').sheet((u, v) => { const a = (.1 + .8 * u) * Math.PI; return [x + (v - .5) * .26, .3 + Math.sin(a) * .38, z + Math.cos(a) * .38] }, 10, 2)
m.paint(0x22333f, 'metal').box([0, .9, .695], .7, .2, .02, .006); for (const x of [-.425, .425]) m.box([x, .9, .47], .02, .2, .3, .006)
m.paint(shadow, 'metal'); for (const z of [1.07, -1.06]) m.box([0, .38, z], .86, .09, .08, .02); for (let k = 0; k < 4; k++) m.box([-.15 + k * .1, .56, 1.065], .035, .2, .012, .004)
m.paint(0xf2e6b0, 'metal'); for (const x of [-.24, .24]) m.ball([x, .6, 1.065], .05)
m.paint(0xffffff, 'owner').box([0, 1.07, .46], .72, .05, .36, .006)
wheels(m, [-.72, .82], .3)
}
const covered = (m, cloth) => {
m.paint(shadow, 'metal').box([0, .56, -.46], .88, .2, 1.18, .02)
for (const x of [-.43, .43]) m.paint(0x7a5636, 'wood').box([x, .74, -.46], .04, .16, 1.18, .008)
m.paint(cloth, 'cloth').sheet((u, v) => { const a = u * Math.PI, rib = 1 + .045 * Math.abs(Math.sin(v * Math.PI * 3)); return [Math.cos(a) * .44 * rib, .8 + Math.sin(a) * .46 * rib, -1.03 + v * 1.14] }, 14, 18)
m.paint(shadow, 'metal').sheet((u, v) => { const a = u * Math.PI; return [Math.cos(a) * .42 * v, .8 + Math.sin(a) * .44 * v, -1.0] }, 12, 3)
}

export const supplyTruck = (m) => {
cab(m, khaki); covered(m, 0x8a8463)
m.paint(0xffffff, 'owner').box([0, .72, -.3], .96, .16, .5, .02)
for (const x of [-.18, .18]) m.paint(0x7a5636, 'wood').box([x, .42, -1.12], .28, .26, .26, .02)
}

export const ambulance = (m) => {
cab(m, 0xd8d4c4); covered(m, 0xf2efe4)
for (const x of [-.47, .47]) { m.paint(0xb5322c, 'cloth').box([x, .74, -.3], .02, .12, .38, .004); m.paint(0xb5322c, 'cloth').box([x, .74, -.3], .022, .38, .12, .004) }
m.paint(0xb5322c, 'cloth').box([0, 1.4, -.42], .5, .02, .15, .004); m.paint(0xb5322c, 'cloth').box([0, 1.402, -.42], .15, .022, .5, .004)
m.paint(0xffffff, 'owner').box([0, .5, -1.02], .6, .16, .04, .005)
}

export const aaGun = (m) => {
for (const [x, z] of [[-.55, .4], [.55, .4], [-.55, -.4], [.55, -.4]]) m.paint(shadow, 'metal').tube([[x, .04, z, .06], [0, .34, 0, .08]], { sides: 7 })
m.paint(khaki, 'metal').tube([[0, .3, 0, .26], [0, .6, 0, .2]], { sides: 12 })
m.paint(0x8a7a54, 'cloth'); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; m.ball([Math.cos(a) * .72, .12, Math.sin(a) * .72], .24, .13, .24) }
for (const x of [-.19, .19]) { m.paint(0x23262a, 'metal').tube([[x, .72, -.25, .13], [x, 1.05, .25, .1], [x, 1.95, 1.4, .075]], { sides: 9 }); m.paint(0x2c2e30, 'metal').box([x, .66, -.14], .16, .2, .36, .02) }
m.paint(0xffffff, 'owner').box([0, .52, .3], .5, .26, .04, .005)
}

export const samTruck = (m) => {
cab(m, khaki)
m.paint(shadow, 'metal').tube([[0, .42, -.48, .32], [0, .72, -.48, .26]], { sides: 12 })
m.at([0, .98, -.45], { rx: -.6 }, () => {
for (const x of [-.3, .3]) for (const y of [-.03, .24]) { m.paint(khaki, 'metal').box([x * .8, y, 0], .23, .23, 1.2, .03); m.paint(shadow, 'metal').box([x * .8, y, -.35], .25, .25, .07, .01); m.box([x * .8, y, .35], .25, .25, .07, .01); m.paint(0xd9d6cb, 'metal').tube([[x * .8, y, .58, .075], [x * .8, y, .68, .05], [x * .8, y, .78, .004]], { sides: 9 }) }
m.paint(0xffffff, 'owner'); for (const x of [-.375, .375]) m.box([x, .1, -.05], .02, .16, .42, .006)
})
m.paint(shadow, 'metal').tube([[0, 1.06, .5, .035], [0, 1.3, .5, .03]], { sides: 6 })
m.paint(0x8f958c, 'metal').tube([[0, 1.36, .46, .2], [0, 1.38, .52, .19]], { sides: 16 }); m.paint(shadow, 'metal').tube([[0, 1.38, .52, .02], [0, 1.4, .64, .012]], { sides: 5 })
}

export const balloon = (m) => {
const y = 2.25, hull = [[-.95, .04], [-.75, .26], [-.4, .42], [.05, .5], [.5, .45], [.82, .3], [.98, .07]]
m.paint(0xcfc4a4, 'cloth').tube(hull.map(([z, r]) => [0, y, z, r]), { sides: 18, mod: (a) => 1 + .03 * Math.abs(Math.sin(a * 6)) })
m.paint(0xffffff, 'owner').tube([[0, y, -.12, .496], [0, y, .28, .502]], { sides: 18, caps: false })
for (const [dx, dy] of [[0, -1], [-.87, .5], [.87, .5]]) m.paint(0xb9ad8c, 'cloth').tube([[dx * .14, y + dy * .14, -.62, .12], [dx * .4, y + dy * .4, -.9, .2], [dx * .46, y + dy * .46, -1.04, .06]], { sides: 9 })
for (const [x, z] of [[-.15, -.15], [.15, -.15], [-.15, .15], [.15, .15]]) m.paint(0x3a2a1a, 'leather').tube([[x, 1.3, z, .011], [x * 2.4, 1.8, z * 3.6, .011]], { sides: 4 })
m.paint(0x7a5636, 'wood').box([0, 1.16, 0], .38, .28, .38, .04); m.paint(shadow, 'metal').box([0, 1.31, 0], .42, .035, .42, .008)
m.paint(0x2b231b, 'leather').tube([[0, 1.02, 0, .013], [0, .4, -.55, .013]], { sides: 4 })
m.paint(khaki, 'metal').box([0, .3, -.6], .52, .2, .7, .04); m.paint(0x7a5636, 'wood').tube([[-.18, .46, -.55, .13], [.18, .46, -.55, .13]], { sides: 12 }); wheels(m, [-.86, -.34], .16)
}

export const drone = (m) => {
const y = 1.55, grey = 0xb4bac0
m.paint(grey, 'metal').tube([[0, y, -.72, .04], [0, y, -.4, .085], [0, y, .2, .13], [0, y + .03, .55, .17], [0, y, .76, .1], [0, y - .01, .86, .012]], { sides: 14 })
m.paint(grey, 'metal').sheet((u, v) => { const x = (u - .5) * 2.3, k = Math.abs(x) / 1.15; return [x, y + .02 + k * .07, .2 - v * .24 * (1 - .55 * k) - k * .06] }, 20, 3)
for (const s of [-1, 1]) { m.paint(grey, 'metal').sheet((u, v) => [s * u * .38, y + u * .3, -.55 - u * .12 - v * .17 * (1 - .4 * u)], 6, 3); m.paint(0xffffff, 'owner').box([s * .82, y + .085, .04], .3, .025, .13, .006) }
m.paint(0x22252a, 'metal').ball([0, y - .15, .48], .09, .09, .09); m.sheet((u, v) => [(u - .5) * .44, y + (v - .5) * .05, -.78], 2, 2)
m.paint(khaki, 'metal').box([0, .2, -.75], .46, .36, .34, .04); m.paint(shadow, 'metal').tube([[0, .38, -.75, .014], [0, .86, -.75, .008]], { sides: 5 }); m.paint(0x8f958c, 'metal').ball([0, .88, -.75], .09, .03, .09)
m.paint(0xffffff, 'owner').box([0, .39, -.66], .3, .02, .12, .004)
}

export const rocketTruck = (m) => {
for (const x of [-.46, .46]) for (const z of [-.75, -.25, .72]) m.paint(0x1b1c1e, 'leather').tube([[x * .86, .24, z, .24], [x * 1.1, .24, z, .24]], { sides: 14 })
m.paint(shadow, 'metal').box([0, .36, -.05], .72, .14, 1.95, .02)
m.paint(khaki, 'metal').box([0, .5, .68], .78, .46, .55, .09)
m.paint(0x9cc4d8, 'metal').box([0, .76, .955], .62, .16, .02, .004)
m.at([0, .86, -.42], { rx: -.38 }, () => {
m.paint(khaki, 'metal').box([0, -.14, 0], .76, .38, 1.15, .04)
m.paint(0x0f1012, 'matte'); for (let i = -2; i <= 2; i++) for (const y of [-.02, .13]) m.tube([[i * .13, y, .56, .052], [i * .13, y, .59, .052]], { sides: 8 })
for (let i = -2; i <= 2; i += 2) for (const y of [-.02, .13]) { m.paint(0xe4ddcc, 'metal').tube([[i * .13, y, .58, .048], [i * .13, y, .74, .048]], { sides: 8 }); m.paint(0xc0362c, 'metal').tube([[i * .13, y, .74, .048], [i * .13, y, .88, .004]], { sides: 8 }) }
m.paint(0xffffff, 'owner'); for (const x of [-.39, .39]) m.box([x, -.06, -.1], .02, .2, .5, .006)
})
}

const aloft = (draw) => (m) => m.at([0, 1.2, 0], {}, () => draw(m))
const plane = (m, { y, long, span, sweep, body, skin, engines, props = true }) => {
m.paint(skin, 'metal').tube([[0, y, -long, .04], [0, y, -long * .6, body * .6], [0, y, long * .2, body], [0, y, long * .7, body * .8], [0, y, long, .05]], { sides: 14 })
m.paint(skin, 'metal').sheet((u, v) => { const x = (u - .5) * 2 * span, k = Math.abs(x) / span; return [x, y - .02, lerp(.34, -.18, v) * (1 - .55 * k) - k * sweep] }, 20, 4)
m.paint(skin, 'metal').sheet((u, v) => { const x = (u - .5) * span * .8; return [x, y + .02, -long + lerp(.26, .02, v) * (1 - Math.abs(u - .5)) - Math.abs(x) * .12] }, 10, 3)
m.paint(0xffffff, 'owner').sheet((u, v) => [0, y + v * .42, -long + lerp(.34, .02, u) - v * .2], 6, 6)
m.paint(0x9cc4d8, 'metal').ball([0, y + body * .8, long * .38], body * .6, body * .55, body * 1.4)
for (const s of [1, -1]) m.paint(0xffffff, 'owner').box([s * span * .7, y, -sweep * .7 - .02], .3, .045, .13, .01)
for (const x of engines) {
m.paint(0x3a3e34, 'metal').tube([[x, y - .06, -.02, .08], [x, y - .06, .3, .13], [x, y - .06, .46, .05]], { sides: 10 })
if (!props) continue
m.paint(0x17130f, 'metal').sheet((u, v) => [x + (u - .5) * .56, y - .06 + (v - .5) * .045, .48], 2, 2)
m.paint(0x17130f, 'metal').sheet((u, v) => [x + (u - .5) * .045, y - .06 + (v - .5) * .56, .48], 2, 2)
}
}
export const fighter = aloft((m) => plane(m, { y: 1.7, long: 1.05, span: 1.25, sweep: .18, body: .17, skin: 0x8c959c, engines: [] }))
export const propBomber = aloft((m) => plane(m, { y: 2.0, long: 1.45, span: 2.0, sweep: .22, body: .25, skin: 0x626a4c, engines: [-.85, .85] }))

export const jetFighter = aloft((m) => plane(m, { y: 1.7, long: 1.3, span: 1.05, sweep: .72, body: .16, skin: 0xaab4bd, engines: [-.2, .2], props: false }))
export const jetBomber = aloft((m) => plane(m, { y: 2.1, long: 1.75, span: 2.25, sweep: .95, body: .23, skin: 0xc3c9ce, engines: [-1.15, -.62, .62, 1.15], props: false }))
export const biplane = aloft((m) => {
plane(m, { y: 1.5, long: .85, span: 1.2, sweep: 0, body: .17, skin: 0xb59a68, engines: [] })
m.paint(0xc9b07e, 'cloth').sheet((u, v) => [(u - .5) * 2.6, 1.93, lerp(.46, -.04, v)], 12, 4)
for (const x of [-.8, -.28, .28, .8]) for (const z of [.02, .3]) m.paint(0x4a331f, 'wood').tube([[x, 1.48, z, .022], [x, 1.93, z + .08, .022]], { sides: 5 })
m.paint(0xffffff, 'owner'); for (const s of [1, -1]) m.box([s * .95, 1.945, .2], .34, .03, .26, .01)
m.paint(0x17130f, 'metal').sheet((u, v) => [(u - .5) * .1, 1.5 + (v - .5) * .72, .9], 2, 2)
for (const x of [-.3, .3]) m.paint(0x1b1c1e, 'leather').tube([[x, 1.14, .34, .11], [x * 1.12, 1.14, .34, .11]], { sides: 12 })
for (const s of [1, -1]) m.paint(0x4a331f, 'wood').tube([[s * .1, 1.4, .3, .022], [s * .3, 1.16, .34, .022]], { sides: 5 })
})

export const bomber = aloft((m) => {
const y = 2.1, half = 1.7
m.paint(0x34383f, 'metal').sheet((u, v) => { const x = (u - .5) * 2 * half, k = Math.abs(x) / half, saw = Math.abs(Math.sin(k * Math.PI * 2.5)) * .28; return [x, y + .09 * (1 - k) * Math.sin(v * Math.PI), lerp(.95 - k * 1.25, -.15 - k * .72 - saw * (1 - k * .5), v)] }, 40, 8, { two: .03 })
m.paint(0x2a2e34, 'metal').ball([0, y + .06, .28], .26, .15, .55)
m.paint(0x9cc4d8, 'metal').ball([0, y + .15, .56], .11, .06, .16)
m.paint(0xffffff, 'owner'); for (const x of [-.85, .85]) m.box([x, y + .03, -.12], .28, .04, .1, .01)
})

export const robot = (m) => {
const steel = 0x5f6672
for (const x of [-.55, .55]) {
m.paint(shadow, 'metal').box([x, 0, .06], .5, .22, .72, .06)
m.paint(steel, 'metal').tube([[x, .2, 0, .17], [x * .95, .9, .16, .21], [x * .8, 1.55, -.02, .16], [x * .6, 1.95, 0, .24]], { sides: 12 })
m.paint(shadow, 'metal').ball([x * .95, .9, .17], .19, .19, .19)
m.paint(steel, 'metal').tube([[x * 1.55, 2.95, 0, .24], [x * 1.95, 2.35, .06, .17], [x * 1.95, 1.95, .34, .2]], { sides: 12 })
m.paint(shadow, 'metal').tube([[x * 1.95, 1.95, .3, .13], [x * 1.95, 1.93, 1.05, .09]], { sides: 12 })
m.paint(0xffffff, 'owner').box([x * 1.6, 2.92, 0], .44, .34, .5, .1)
}
m.paint(shadow, 'metal').box([0, 1.82, 0], .8, .34, .48, .08)
m.paint(steel, 'metal').loft([[0, 2.1, 0, .34, .26], [0, 2.55, .04, .62, .4], [0, 3.05, 0, .7, .38], [0, 3.2, -.02, .34, .25]], { sides: 8 })
m.box([0, 3.18, .04], .44, .36, .4, .1)
m.paint(0x66e0ff, 'glow'); m.box([0, 3.35, .25], .3, .07, .02, .005); m.ball([0, 2.68, .42], .12, .12, .06)
m.paint(0xffffff, 'owner').sheet((u, v) => [(u - .5) * .36, 2.42 - v * .34, .42 - v * .03], 4, 4)
for (const x of [-.55, .55]) {
m.paint(steel, 'metal').box([x * 1.75, 3.35, -.04], .42, .34, .6, .08)
m.paint(shadow, 'metal')
for (const i of [-1, 1]) for (const k of [0, 1]) m.tube([[x * 1.75 + i * .09, 3.29 + k * .15, .2, .055], [x * 1.75 + i * .09, 3.29 + k * .15, .34, .055]], { sides: 8 })
m.paint(0xd23b2a); for (const i of [-1, 1]) for (const k of [0, 1]) m.ball([x * 1.75 + i * .09, 3.29 + k * .15, .34], .042, .042, .03)
m.paint(shadow, 'metal').tube([[x * 1.95, 1.93, 1.0, .12], [x * 1.95, 1.93, 1.55, .075]], { sides: 10 })
m.paint(0x66e0ff, 'glow').ball([x * 1.95, 1.93, 1.56], .055, .055, .04)
m.paint(shadow, 'metal').tube([[x * .5, 3.05, -.36, .11], [x * .6, 3.6, -.46, .07]], { sides: 8 })
m.paint(0xffb347, 'glow').ball([x * .6, 3.62, -.46], .05, .05, .05)
}
m.paint(steel, 'metal').box([0, 2.55, -.42], .6, .7, .26, .08)
m.paint(shadow, 'metal').tube([[0, 3.35, -.04, .02], [0, 3.8, -.08, .006]], { sides: 5 })
}

export const mustang = aloft((m) => {
const y = 1.7, silver = 0xc9ced4
plane(m, { y, long: 1.08, span: 1.28, sweep: .1, body: .165, skin: silver, engines: [] })
m.paint(0xffffff, 'owner').tube([[0, y, .94, .085], [0, y, 1.08, .066]], { sides: 14, caps: false })
m.paint(0xd9b13a, 'metal').tube([[0, y, 1.06, .07], [0, y, 1.2, .006]], { sides: 12 })
for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .5, c = Math.cos(a), s = Math.sin(a); m.paint(0x1b1a18, 'metal').sheet((u, v) => [c * v * .42 - s * (u - .5) * .07, y + s * v * .42 + c * (u - .5) * .07, 1.1], 2, 4) }
m.paint(0x6fb0d4, 'metal').ball([0, y + .17, -.02], .09, .085, .24)
m.paint(silver, 'metal').ball([0, y - .15, -.06], .085, .075, .25)
m.paint(0x23262c, 'matte').box([0, y + .155, .42], .09, .02, .46, .004)
})
