import { lerp } from './kit.js'
import { figure, palette, spear, bowlHelmet } from './people.js'
import { board, mantle } from './gear.js'
import { man, sash } from './figures-base.js'
import { mounted, riderCloak, draught, wheel, beam, aboard, owned } from './figures-people.js'
import { firearm } from './figures-ranks.js'
import { solidWheel } from './figures-arms.js'

export const batteringRam = (m) => {
for (const x of [-.56, .56]) for (const z of [-.75, .55]) solidWheel(m, x, .3, z, .3)
for (const x of [-.46, .46]) {
beam(m, [x, .36, -1.1], [x, .36, .9], .085, 0x5a3e28)
for (const z of [-.95, .78]) beam(m, [x, .36, z], [x * .86, 1.56, z], .085, 0x6b4a2e)
beam(m, [x * .86, 1.54, -1.05], [x * .86, 1.54, .9], .06, 0x6b4a2e)
}
for (const s of [1, -1]) for (let i = 0; i < 5; i++) m.paint(i % 2 ? 0x6e4e32 : 0x96744e, 'leather').sheet((u, v) => [s * lerp(.03, .52, v), lerp(2.16, 1.62, v) - .09 * v * Math.abs(Math.sin(u * Math.PI * 2)), -.86 + (i + u) * .32], 6, 3)
beam(m, [0, 2.17, -1.18], [0, 2.17, 1.06], .075, 0x3c2817)
for (const z of [-.95, .78]) for (const s of [1, -1]) beam(m, [s * .42, 1.54, z], [0, 2.1, z], .055, 0x4a331f)
for (const s of [1, -1]) m.paint(0xffffff, 'owner').sheet((u, v) => [s * lerp(.525, .56, v), lerp(1.64, 1.52, v), lerp(-.86, .74, u)], 10, 2)
beam(m, [0, .95, -1.35], [0, .95, 1.75], .23, 0x9a7242)
for (const z of [-1.2, .2, 1.2]) m.paint(0x3a3430, 'metal').tube([[0, .95, z, .25], [0, .95, z + .1, .25]], { sides: 10, caps: false })
m.paint(0x8c8a86, 'metal').tube([[0, .95, 1.7, .27], [0, .95, 1.86, .36], [0, .95, 2.12, .34], [0, .95, 2.34, .14]], { sides: 12 })
for (const s of [1, -1]) m.paint(0xb08a48, 'metal').tube([[s * .18, 1.18, 1.92, .1], [s * .42, 1.14, 1.9, .085], [s * .46, .9, 2.02, .06], [s * .36, .82, 2.2, .015]], { sides: 8 })
for (const z of [-.6, .5]) m.paint(0xd8c79c, 'cloth').tube([[0, 2.1, z, .03], [0, 1.15, z, .03]], { sides: 5 })
}

export const siegeTower = (m) => {
for (const x of [-.55, .55]) for (const z of [-.45, .45]) solidWheel(m, x, .3, z, .28)
m.paint(0x5a3e28, 'wood').box([0, .34, 0], 1.0, .14, 1.2, .01)
m.paint(0x9a7446, 'wood').box([0, .48, 0], .82, 1.36, .82, .01)
m.paint(0x8a6238, 'wood').box([0, 1.84, 0], .7, .8, .7, .01)
for (const y of [.48, 1.82]) m.paint(0x4a331f, 'wood').box([0, y, 0], .9, .09, .9, .01)
for (const y of [.62, 1.2, 2.08]) m.paint(0x17100c, 'leather').box([0, y, y > 2 ? .355 : .415], .16, .22, .015, .004)
for (const x of [-.3, 0, .3]) for (const z of [-.3, .3]) m.paint(0x8a6238, 'wood').box([x, 2.64, z], .14, .2, .14, .01)
m.paint(0xffffff, 'owner').sheet((u, v) => [lerp(-.2, .2, u), 2.45 - v * .5, .37 + .015 * Math.sin(u * 6)], 6, 8)
beam(m, [.05, 2.6, 0], [.05, 3.2, 0], .025)
m.paint(0x4a331f, 'wood'); for (let y = .7; y < 1.8; y += .22) m.box([0, y, 0], .84, .025, .84, .004)
for (const x of [-.3, -.02]) for (const s of [1, -1]) m.paint(0x8c7458, 'leather').sheet((u, v) => [s * (.425 + .012 * Math.sin(v * 9)), 1.78 - v * .62, x + u * .26], 3, 6)
for (const x of [-.11, .11]) beam(m, [x, .2, -.62], [x, 1.86, -.44], .022)
for (let k = 0; k < 8; k++) beam(m, [-.11, .34 + k * .2, -.605 + k * .0217], [.11, .34 + k * .2, -.605 + k * .0217], .014)
m.paint(0xffffff, 'owner').sheet((u, v) => [.07 + u * .34, 3.18 - v * .2, .02 * Math.sin(u * 6)], 6, 4)
}

export const warCart = (m) => {
draught(m, .3, .72, { coat: 0xc69a66, mane: 0x3a2414, seed: 9 })
draught(m, -.3, .72, { coat: 0x8a5c3a, mane: 0x241408, seed: 12 })
beam(m, [0, .6, -.7], [0, 1.1, 1.1], .045)
beam(m, [-.42, 1.24, 1.0], [.42, 1.24, 1.0], .045, 0x4a331f)
for (const z of [-.72, -1.42]) { beam(m, [-.68, .38, z], [.68, .38, z], .045, 0x4a331f); for (const x of [-.66, .66]) solidWheel(m, x, .38, z, .34) }
m.paint(0x8a5428, 'matte').box([0, .62, -1.08], .98, .14, 1.15)
const front = (u, v) => [lerp(-.5, .5, u), .66 + v * (.6 + .12 * Math.sin(u * Math.PI)), -.5 + .06 * Math.sin(u * Math.PI)]
m.paint(0xd2a860, 'matte').sheet(front, 12, 6)
m.paint(0xffffff, 'owner').sheet((u, v) => front(u, .3 + v * .3).map((c, i) => i === 2 ? c + .012 : c), 12, 3)
for (const x of [-.5, .5]) m.paint(0xa86c34, 'matte').box([x, .86, -1.1], .06, .38, 1.1)
for (const x of [-.3, -.1]) m.paint(palette.wood, 'wood').tube([[x + .5, .7, -1.55, .018], [x + .55, 2.0, -1.75, .014]], { sides: 5 })
for (const [at, hands] of [[[.18, .66, -.92], [[.14, 1.12, .42], [-.1, 1.12, .42]]], [[-.2, .66, -1.3], [[.2, 1.1, .2], [-.3, 1.5, .1]]]]) m.at(at, {}, () => {
figure(m, { ...aboard, hands, tunic: 0x8a3a2a, trim: 0xd2a860, face: { beard: .8, skin: 0xa86c4a, hair: 0x14100c } })
bowlHelmet(m, [0, 1.69, .03], { colour: palette.bronze })
})
spear(m, [-.5, 1.5, -1.9], [-.5, 2.6, -.6], { head: .24 })
}

export const cossack = (m) => mounted(m, {
coat: 0x5a3a22, mane: 0x17100a, hands: [[.16, 1.12, .34], [-.3, 1.46, .28]], spec: { tunic: 0x28376a, trim: 0xc8362c, sleeves: 1, boots: 0x17100c, trousers: 0xb0322a, grips: [[0, 1, 0], [-.1, .9, .4]], face: { beard: .8, long: .3, hair: 0x2a1c10, skin: 0xb27a56 } },
seat: (m, [x, y, z], shoulders) => {
m.paint(palette.steel, 'metal').tube([[-.3, 1.5, .3, .02], [-.33, 1.92, .45, .028, .01], [-.35, 2.24, .4, .004]], { sides: 8 })
m.paint(0x17130f, 'fur').loft([[x, y + .05, z, .128, .14], [x, y + .2, z, .14, .152], [x, y + .235, z, .07, .08]], { sides: 22 })
m.paint(0xc8362c, 'cloth').tube([[x, y + .2, z - .1, .05, .03], [x + .02, y + .08, z - .2, .025, .012]], { sides: 7 })
for (const s of [1, -1]) for (let k = 0; k < 4; k++) m.paint(palette.gold, 'metal').tube([[s * (.05 + k * .032), 1.3, .24 - k * .012, .012], [s * (.05 + k * .032), 1.4, .235 - k * .012, .012]], { sides: 5 })
m.paint(0xffffff, 'owner').loft([[0, 1.04, .07, .29, .2], [0, 1.12, .075, .27, .18]], { sides: 26, caps: false })
riderCloak(m, shoulders, 16)
},
})

export const impi = (m) => {
const body = man(m, { feet: [[.17, .2], [-.18, -.18]], hands: [[.3, 1.08, .24], [-.3, 1.1, .2]], elbows: [[1, -.3, -.6], [-1, -.6, -.5]], grips: [[0, 1, .1], [0, .45, .9]], skin: 0x5a3420, tunic: 0x5a3420, trim: 0xe8e0d0, trousers: 0x5a3420, boots: 0x5a3420, hem: .72, sleeves: 0, sandals: false, face: { beard: .1, hair: 0x0c0806 } }), [x, y, z] = body.head, [hx, hy, hz] = body.hips
m.wrist('strike', [], () => spear(m, [-.3, .82, -.3], [-.3, 1.62, 1.0], { head: .34, butt: false, metal: palette.steel }))
m.wrist('left', [], () => m.at([.36, 1.0, .3], { ry: .2 }, () => {
board(m, [0, 0, 0], { wide: .52, high: 1.22, round: 1, field: 0xece4d2, rim: 0x6a4a30, curve: .1 })
for (const [bx, by] of [[-.11, .24], [.12, .05], [-.07, -.24], [.08, .36], [.1, -.34]]) m.paint(0x2a1c12, 'fur').ball([bx, by, .012], .075, .09, .016)
m.paint(0xffffff, 'owner').tube([[0, -.66, .025, .024], [0, .68, .025, .024]], { sides: 6 })
}))
m.paint(0x7a4e22, 'fur').tube([[x, y + .055, z, .11, .118], [x, y + .095, z, .104, .11]], { sides: 18, caps: false })
for (let k = -2; k <= 2; k++) m.paint(0x17100c, 'fur').tube([[x + k * .045, y + .1, z - .03, .026], [x + k * .09, y + .32 - Math.abs(k) * .035, z - .08, .008]], { sides: 5 })
for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; m.paint(k % 2 ? 0xe8e0d0 : 0x8a6a48, 'fur').tube([[hx + Math.sin(a) * .15, hy + .09, hz + Math.cos(a) * .12, .03], [hx + Math.sin(a) * .2, hy - .2, hz + Math.cos(a) * .17, .014]], { sides: 4 }) }
mantle(m, body.shoulders, { fur: 0xd8d0c0, count: 200 })
}

export const redcoat = (m) => {
const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0xb0231c, trim: 0xf1ede0, trousers: 0xd8d2c2, boots: 0x171310, sleeves: 1, hem: .54, sandals: false, face: { beard: 0 } }), [x, y, z] = body.head
firearm(m, .95, palette.iron)
m.paint(0x17130f, 'leather').loft([[x, y + .065, z, .112, .118], [x, y + .27, z, .122, .128], [x, y + .285, z, .02, .02]], { sides: 18 })
m.paint(palette.gold, 'metal').tube([[x, y + .12, z + .122, .034, .012], [x, y + .17, z + .128, .03, .012]], { sides: 8 })
m.paint(0xf1ede0, 'cloth').tube([[x, y + .28, z + .07, .022], [x, y + .37, z + .07, .032], [x, y + .41, z + .06, .008]], { sides: 7 })
for (const s of [1, -1]) m.paint(0xf4f0e4, 'leather').tube([[s * .13, 1.45, .1, .022, .012], [0, 1.27, .162, .022, .012], [-s * .14, 1.07, .11, .022, .012]], { sides: 5 })
owned(m, body, 25, .18)
}

export const hwacha = (m) => {
for (const x of [-.56, .56]) wheel(m, x, .46, -.1, .42)
beam(m, [-.6, .46, -.1], [.6, .46, -.1], .055, 0x4a331f)
for (const x of [-.3, .3]) beam(m, [x, .62, .5], [x * 1.05, .55, -1.5], .05)
m.at([0, .88, 0], { rx: -.24 }, () => {
m.paint(0x8a5a32, 'wood').box([0, -.25, 0], .9, .5, .72, .02)
for (const x of [-.47, .47]) m.paint(0xffffff, 'owner').box([x, -.17, 0], .05, .34, .56, .01)
for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
const px = -.34 + i * .136, py = -.16 + j * .11
m.paint(0x17100c, 'leather').ball([px, py, .362], .042, .042, .012)
m.paint(0xd8c79c, 'wood').tube([[px, py, .34, .012], [px, py, .66, .012]], { sides: 4 })
m.paint(j % 2 ? 0xc8362c : palette.steel, 'metal').tube([[px, py, .66, .03], [px, py, .76, .002]], { sides: 5 })
}
})
for (const [at, ry] of [[[.34, 0, -1.55], 0], [[-.82, 0, -.55], .7]]) m.at(at, { ry }, () => {
man(m, { feet: [[.24, .28], [-.22, -.24]], hands: [[.16, 1.14, .46], [-.12, 1.04, .42]], elbows: [[1, -.6, -.4], [-1, -.6, -.3]], arms: ['still', 'still'], tunic: 0x8a3a2c, trim: 0x3f6090, trousers: 0xd8ccae, boots: 0x2a1e14, sleeves: 1, hem: .4, sandals: false, skin: 0xb8845c, face: { beard: .5, hair: 0x0e0a08 } })
m.paint(0x17130f, 'leather').loft([[0, 1.72, .03, .2, .2], [0, 1.74, .03, .095, .1], [0, 1.86, .03, .07, .075], [0, 1.87, .03, .01, .01]], { sides: 18 })
})
}

export const rifleman = (m) => {
const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x7c3b32, trim: 0xe6ddc4, trousers: 0xcfc6ae, boots: 0x17130f, sleeves: 1, hem: .34, sandals: false, face: { beard: 0 } }), [x, y, z] = body.head
firearm(m, .9, 0x3a3e42)
m.paint(0x17130f, 'leather').loft([[x, y + .05, z + .02, .17, .175], [x, y + .075, z, .13, .14], [x, y + .34, z - .01, .155, .16], [x, y + .36, z - .01, .02, .02]], { sides: 16 })
m.paint(0xffffff, 'owner').loft([[x, y + .08, z, .137, .147], [x, y + .14, z, .142, .152]], { sides: 16, caps: false }).box([x, y + .42, z + .08], .05, .13, .05, .012)
for (const s of [1, -1]) { m.paint(0xece6d4, 'leather').tube([[s * .13, 1.42, .1, .028], [-s * .12, 1.04, .16, .028]], { sides: 5 }); m.paint(0xffffff, 'owner').box([s * .2, 1.45, 0], .14, .05, .12, .012) }
m.paint(0xffffff, 'owner').tube([[-.17, 1.36, -.24, .065], [.17, 1.36, -.24, .065]], { sides: 9 })
sash(m, body.hips)
}

export const cannon = (m) => {
for (const x of [-.56, .56]) wheel(m, x, .56, .1, .5)
beam(m, [-.62, .56, .1], [.62, .56, .1], .06, 0x4a331f)
for (const x of [-.24, .24]) { beam(m, [x, .72, .5], [x * .8, .56, -.1], .1, 0x6a4a2e); beam(m, [x * .8, .56, -.1], [x * .4, .09, -1.5], .085, 0x6a4a2e) }
beam(m, [-.14, .1, -1.46], [.14, .1, -1.46], .09, 0x4a331f)
m.paint(0x8c6a36, 'metal').tube([[0, .8, -.6, .06], [0, .81, -.52, .19], [0, .85, -.1, .2], [0, .88, .12, .17], [0, 1.0, 1.0, .125], [0, 1.02, 1.14, .165], [0, 1.03, 1.2, .15]], { sides: 14 })
for (const [y, z, r] of [[.83, -.3, .21], [.9, .3, .17], [.96, .75, .14]]) m.paint(0x5e4824, 'metal').tube([[0, y, z, r], [0, y + .012, z + .07, r * .98]], { sides: 14, caps: false })
m.paint(0x14100c, 'leather').tube([[0, 1.03, 1.19, .085], [0, 1.033, 1.215, .085]], { sides: 12 })
m.paint(palette.iron, 'metal').ball([0, .8, -.66], .08, .08, .08)
for (const [x, z] of [[.86, -.7], [1.04, -.66], [.95, -.52]]) m.paint(0x3a3c40, 'metal').ball([x, .1, z], .1, .1, .1)
m.paint(palette.wood, 'wood').tube([[-.82, .03, .6, .035], [-.7, 1.2, -.3, .03]], { sides: 7 })
m.paint(0x8a7450, 'cloth').tube([[-.7, 1.2, -.3, .085], [-.68, 1.38, -.44, .085]], { sides: 9 })
for (const x of [-.34, .34]) m.paint(0xffffff, 'owner').box([x * .9, .84, -.02], .04, .2, .42, .01)
}

export const tank = (m) => {
const steel = 0x6c6e4c, shade = 0x55573c, dark = 0x2e2d28
for (const x of [-.62, .62]) {
const belt = [[-1.12, .12], [-.9, 0], [.9, 0], [1.16, .28], [1.02, .48], [-1.02, .48], [-1.12, .12]]
m.paint(dark, 'leather').tube(belt.map(([z, y]) => [x, y + .05, z, .1]), { sides: 6, caps: false })
for (const z of [-.82, -.41, 0, .41, .82]) { m.paint(steel, 'metal').tube([[x - .09, .25, z, .19], [x + .09, .25, z, .19]], { sides: 10 }); m.paint(dark, 'metal').tube([[x - .11, .25, z, .06], [x + .11, .25, z, .06]], { sides: 8 }) }
m.paint(shade, 'metal').box([x, .57, -.02], .4, .09, 2.3, .03)
}
m.paint(steel, 'metal').box([0, .55, -.05], .9, .34, 2.0, .08)
m.paint(steel, 'metal').loft([[0, .72, -.12, .56, .72], [0, .8, -.12, .58, .74], [0, 1.02, -.16, .44, .56], [0, 1.08, -.16, .3, .4]], { sides: 12 })
m.paint(shade, 'metal').loft([[.16, 1.06, -.34, .17, .17], [.16, 1.2, -.34, .15, .15], [.16, 1.23, -.34, .06, .06]], { sides: 12 })
m.paint(shade, 'metal').tube([[0, .9, .45, .17], [0, .9, .66, .13]], { sides: 10 })
m.tube([[0, .9, .66, .065], [0, .93, 1.82, .058]], { sides: 10 })
m.tube([[0, .93, 1.76, .095], [0, .935, 2.0, .095]], { sides: 10 })
for (const x of [-.3, .3]) m.paint(dark, 'metal').box([x, .76, -.92], .22, .1, .26, .02)
m.paint(dark, 'metal').tube([[-.3, 1.0, -.55, .012], [-.34, 1.9, -.72, .006]], { sides: 4 })
for (const x of [-.5, .5]) m.paint(0xffffff, 'owner').box([x * 1.02, .9, -.16], .03, .18, .5, .01)
m.paint(0xffffff, 'owner').box([0, .735, .84], .5, .02, .2, .005)
}

export const mainTank = (m) => {
const paintwork = 0xa08c64, skirt = 0x857350, dark = 0x2e2d28
for (const x of [-.66, .66]) {
for (const z of [-.86, -.43, 0, .43, .86]) m.paint(dark, 'leather').tube([[x - .11, .19, z, .18], [x + .11, .19, z, .18]], { sides: 10 })
m.paint(dark, 'leather').box([x, .07, 0], .24, .08, 2.1, .03)
m.paint(skirt, 'metal').box([x, .42, -.02], .34, .3, 2.45, .04)
}
m.paint(paintwork, 'metal').box([0, .5, -.02], 1.05, .22, 2.3, .05)
m.paint(paintwork, 'metal').loft([[0, .6, .98, .5, .26], [0, .68, .82, .42, .22]], { sides: 4 })
m.paint(paintwork, 'metal').loft([[0, .62, -.3, .66, .74], [0, .86, -.34, .6, .68], [0, .98, -.42, .36, .46]], { sides: 6 })
m.paint(skirt, 'metal').box([0, .8, -1.02], .8, .2, .34, .04)
m.paint(dark, 'metal').box([.2, 1.02, -.5], .24, .1, .24, .03)
m.paint(skirt, 'metal').box([-.22, 1.05, -.2], .16, .14, .2, .02)
m.paint(skirt, 'metal').tube([[0, .8, .3, .14], [0, .8, .56, .1]], { sides: 8 })
m.tube([[0, .8, .56, .048], [0, .83, 2.12, .042]], { sides: 10 })
m.tube([[0, .815, 1.24, .07], [0, .822, 1.48, .07]], { sides: 10 })
for (const x of [-.34, .34]) m.paint(dark, 'metal').tube([[x, .98, -.78, .01], [x * 1.1, 1.72, -.98, .004]], { sides: 4 })
for (const x of [-.85, .85]) m.paint(0xffffff, 'owner').box([x, .46, -.3], .02, .16, .62, .005)
m.paint(0xffffff, 'owner').box([0, .99, -.42], .34, .02, .3, .005)
}

export const timberCart = (m) => {
draught(m, 0, 1.2, { coat: 0x6e5a48, mane: 0x2a1c10, seed: 3 })
for (const x of [-.34, .34]) beam(m, [x, .62, -.3], [x * .95, 1.14, 1.55], .035)
beam(m, [-.34, 1.2, 1.6], [.34, 1.2, 1.6], .045, 0x4a331f)
for (const x of [-.52, .52]) wheel(m, x, .48, -.7, .43)
m.paint(0x7a5636, 'wood').box([0, .64, -.78], .9, .09, 1.5, .02)
for (const [x, y] of [[-.27, .76], [0, .76], [.27, .76], [-.14, .89], [.14, .89]]) { beam(m, [x, y, -1.75], [x, y, .1], .065, 0xa8814e); m.paint(0xd9b980, 'wood').tube([[x, y, -1.76, .066], [x, y, -1.74, .066]], { sides: 6 }) }
for (const x of [-.42, .42]) beam(m, [x, .68, -.1], [x * .2, 2.0, -.35], .055, 0x5a3d26)
beam(m, [0, 2.0, -.35], [0, 2.18, -1.45], .06, 0x5a3d26)
beam(m, [0, .68, -.9], [0, 2.0, -.35], .045, 0x5a3d26)
m.paint(0x2a2622, 'cloth').tube([[0, 2.18, -1.45, .016], [0, 1.35, -1.55, .016]], { sides: 4 })
m.paint(0x9a9288, 'stone').box([0, 1.2, -1.55], .34, .26, .3, .03)
m.paint(0xffffff, 'owner').sheet((u, v) => [0, 2.46 - v * .32 - .02 * Math.sin(u * 7), -.38 - u * .55], 10, 6)
beam(m, [0, 2.0, -.35], [0, 2.52, -.37], .028)
}

export const barrow = (m) => {
wheel(m, 0, .3, .62, .3)
for (const x of [-.3, .3]) { beam(m, [x * .2, .3, .62], [x, .72, -.55], .05, 0x5a3d26); beam(m, [x, .72, -.55], [x, 0, -.5], .045, 0x4a331f) }
m.paint(0x8a5f3c, 'wood').box([0, .66, .02], .66, .2, .78, .04)
for (const [x, y] of [[-.2, .84], [0, .84], [.2, .84], [-.1, 1.0], [.1, 1.0]]) { m.paint(0x8a6238, 'wood').tube([[x, y, -.46, .1], [x, y, .42, .09]], { sides: 9 }); m.paint(0xd8b577, 'wood').tube([[x, y, -.475, .075], [x, y, -.46, .075]], { sides: 9 }) }
m.paint(0xa9a294, 'stone').box([0, .86, .52], .46, .24, .2, .03)
m.paint(0xffffff, 'owner').box([0, .66, -.4], .7, .09, .08, .02)
}

export const marksman = (m) => {
const body = man(m, { feet: [[.14, .26], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x9a6c3c, trim: 0x4a3018, trousers: 0x46503a, boots: 0x2a1c10, sleeves: 1, hem: .58, face: { beard: .5 } }), [x, y, z] = body.head
firearm(m, 1.15, 0x3a3e42)
m.paint(0x4c3420, 'leather').loft([[x, y + .055, z, .22, .24], [x, y + .085, z, .15, .165], [x, y + .09, z, .11, .12], [x, y + .19, z, .085, .095], [x, y + .2, z, .02, .02]], { sides: 20 })
m.paint(0xffffff, 'owner').loft([[x, y + .09, z, .114, .124], [x, y + .13, z, .1, .11]], { sides: 20, caps: false })
m.paint(palette.leather, 'leather').loft([[0, 1.0, -.19, .13, .085], [0, 1.22, -.22, .15, .1], [0, 1.4, -.18, .11, .075]], { sides: 12 })
owned(m, body, 27, .42)
}
