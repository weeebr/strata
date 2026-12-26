import { hatted } from './figures-dress.js'
import { rgb, add, mul, mix, noise, smooth } from './kit.js'
import { palette, spear } from './people.js'
import { board, bow, quiver, sword, mail, kettle } from './gear.js'
import { scale, man, sash } from './figures-base.js'
import { mounted, riderCloak, beam, owned, wheel } from './figures-people.js'
import { firearm } from './figures-ranks.js'

const beastLegs = (m, { x, front, back, top, high, low, coat, hoof = 0x1d1712, sock }) => {
m.pivot = top * scale
for (const [side, z, fore] of [[1, front, true], [-1, front, true], [1, back, false], [-1, back, false]]) {
m.wrist((side > 0) === fore ? 'left' : 'right', [], () => {
const knee = [side * x, top * .48, z + (fore ? .02 : -.11)]
m.paint(coat, 'leather').tube([[side * x * .82, top + high, z, high * 1.25, high * 1.6], [side * x, top * .76, z + (fore ? 0 : -.04), high, high * 1.12], [...knee, low * 1.12]], { sides: 7 })
m.paint(sock ?? coat, 'leather').tube([[...knee, low * 1.12], [side * x, .11, z + (fore ? 0 : -.05), low * .92]], { sides: 6, caps: false })
m.paint(hoof, 'leather').tube([[side * x, .11, z + (fore ? 0 : -.05), low * 1.02], [side * x, .02, z + (fore ? .025 : -.02), low * 1.3]], { sides: 6 })
})
}
}
export const eyes = (m, x, y, z, r = .024) => { for (const s of [1, -1]) m.paint(0x120c08, 'leather').ball([s * x, y, z], r, r, r, { sides: 5, rings: 3 }) }
const beastHead = (m, neck, inner) => { m.graze = neck; m.wrist('graze', [], inner) }

const ox = (m, { coat, patch, face, seed }) => {
const hide = rgb(coat), other = rgb(patch), tint = (p) => noise(p[0] * 2.3 + seed, p[2] * 2.6 + p[1] * 1.7) > .56 ? other : hide
m.paint(coat, 'leather').tube([[0, 1.08, -.86, .2, .24], [0, 1.06, -.62, .37, .38], [0, .98, -.2, .39, .39], [0, 1.0, .22, .38, .4], [0, 1.08, .55, .34, .42], [0, 1.1, .76, .2, .28]], { sides: 11, colour: tint })
m.paint(0xd99c8e, 'skin').ball([0, .64, -.42], .17, .13, .2)
beastLegs(m, { x: .25, front: .48, back: -.55, top: .72, high: .12, low: .075, coat, sock: patch })
m.paint(coat, 'leather').tube([[0, 1.3, -.92, .05], [0, .95, -1.08, .03], [0, .55, -1.08, .028]], { sides: 5 })
m.paint(0x241a12, 'leather').tube([[0, .57, -1.08, .03], [0, .4, -1.08, .08], [0, .24, -1.07, .012]], { sides: 6 })
beastHead(m, .62, () => {
m.paint(coat, 'leather').tube([[0, 1.12, .62, .25, .34], [0, 1.27, .92, .18, .24], [0, 1.36, 1.06, .16, .19]], { sides: 9, colour: tint })
m.paint(face, 'leather').tube([[0, 1.45, 1.02, .19, .17], [0, 1.33, 1.2, .175, .15], [0, 1.14, 1.34, .13, .12]], { sides: 9 })
m.paint(0xd9a592, 'skin').tube([[0, 1.14, 1.34, .14, .125], [0, 1.04, 1.4, .145, .12]], { sides: 9 })
eyes(m, .165, 1.37, 1.17, .032)
for (const s of [1, -1]) {
m.paint(0xece2c6, 'wood').tube([[s * .1, 1.57, 1.0, .05], [s * .3, 1.63, 1.01, .036], [s * .36, 1.8, 1.07, .014]], { sides: 6 })
m.paint(coat, 'leather').tube([[s * .15, 1.46, .98, .04], [s * .31, 1.43, .97, .075, .03], [s * .42, 1.4, .97, .012]], { sides: 6 })
}
})
}
export const cow = (m) => ox(m, { coat: 0x8a4a2a, patch: 0xe9e0cf, face: 0xe9e0cf, seed: 1.3 })
export const cowPied = (m) => ox(m, { coat: 0x26211f, patch: 0xf1ece0, face: 0x26211f, seed: 4.7 })

const steed = (m, { coat, mane, sock, blaze }) => {
const c = rgb(coat)
m.paint(coat, 'leather').tube([[0, 1.28, -.8, .14, .17], [0, 1.3, -.6, .29, .31], [0, 1.18, -.2, .26, .29], [0, 1.18, .2, .27, .31], [0, 1.24, .5, .25, .35], [0, 1.22, .72, .12, .18]], { sides: 11, colour: (p) => mul(c, .84 + .3 * noise(p[0] * 7 + p[2] * 4, p[1] * 7)) })
beastLegs(m, { x: .18, front: .5, back: -.56, top: .96, high: .135, low: .075, coat, sock })
m.paint(mane, 'hair').tube([[0, 1.45, -.82, .07], [0, 1.2, -1.04, .13, .1], [0, .74, -1.08, .08, .06], [0, .5, -1.04, .012]], { sides: 7 })
beastHead(m, .5, () => {
m.paint(coat, 'leather').tube([[0, 1.28, .46, .23, .33], [0, 1.56, .76, .18, .27], [0, 1.76, .93, .14, .2]], { sides: 9 })
m.paint(mane, 'hair').tube([[0, 1.87, .98, .08], [0, 1.74, .74, .12, .14], [0, 1.54, .52, .11, .14], [0, 1.44, .34, .03]], { sides: 6 })
m.paint(coat, 'leather').tube([[0, 1.82, .9, .15, .17], [0, 1.68, 1.14, .16, .165], [0, 1.48, 1.34, .11, .12], [0, 1.4, 1.42, .115, .115]], { sides: 9, colour: (p, u) => mix(c, mul(c, .4), smooth(.55, .9, u)) })
if (blaze) m.paint(0xeee8da, 'leather').tube([[0, 1.96, 1.04, .04, .025], [0, 1.78, 1.28, .075, .025], [0, 1.56, 1.45, .035, .02]], { sides: 5 })
eyes(m, .15, 1.73, 1.1, .03)
for (const s of [1, -1]) m.paint(coat, 'leather').tube([[s * .08, 1.92, .9, .065, .04], [s * .115, 2.05, .89, .048, .028], [s * .13, 2.17, .91, .006]], { sides: 5 })
})
}
export const mare = (m) => steed(m, { coat: 0x9a5a2c, mane: 0x1c130d, sock: 0x241a14, blaze: true })
export const grey = (m) => steed(m, { coat: 0xd6d0c4, mane: 0x6e675e, sock: 0x8b847a })

const cervid = (m, antlers) => {
const coat = antlers ? 0x9c5f2e : 0xb5743c, c = rgb(coat), cream = rgb(0xf0e4c8)
m.paint(coat, 'leather').tube([[0, 1.12, -.66, .1, .13], [0, 1.12, -.5, .22, .25], [0, 1.03, -.14, .21, .23], [0, 1.06, .18, .22, .25], [0, 1.12, .44, .2, .27], [0, 1.12, .6, .1, .14]], { sides: 11, colour: (p) => p[1] < .9 ? mix(c, cream, .7) : mul(c, .86 + .28 * noise(p[0] * 9, p[2] * 9)) })
m.paint(0xf4ecd8, 'leather').ball([0, 1.16, -.66], .14, .17, .09)
m.paint(coat, 'leather').tube([[0, 1.3, -.68, .05], [0, 1.18, -.8, .045], [0, 1.08, -.8, .012]], { sides: 5 })
beastLegs(m, { x: .14, front: .4, back: -.46, top: .86, high: .085, low: .045, coat, sock: 0x7a4c2a })
beastHead(m, .42, () => {
m.paint(coat, 'leather').tube([[0, 1.16, .42, .15, .23], [0, 1.45, .66, .09, .135], [0, 1.68, .76, .085, .1]], { sides: 9 })
m.paint(coat, 'leather').tube([[0, 1.73, .73, .11, .115], [0, 1.67, .9, .095, .095], [0, 1.58, 1.05, .055, .058]], { sides: 9, colour: (p, u) => mix(c, cream, smooth(.55, .9, u)) })
m.paint(0x1a110c, 'leather').ball([0, 1.58, 1.09], .046, .04, .04, { sides: 6, rings: 4 })
eyes(m, .095, 1.73, .86)
for (const s of [1, -1]) {
m.paint(coat, 'leather').tube([[s * .07, 1.77, .72, .03], [s * .19, 1.86, .68, .072, .025], [s * .27, 1.94, .66, .006]], { sides: 6 })
if (!antlers) continue
m.paint(0xe3cf9e, 'wood')
m.tube([[s * .05, 1.8, .76, .04], [s * .17, 2.07, .66, .034], [s * .32, 2.27, .66, .028], [s * .34, 2.48, .76, .012]], { sides: 5 })
m.tube([[s * .15, 2.02, .68, .028], [s * .2, 2.13, .86, .012]], { sides: 5 })
m.tube([[s * .29, 2.23, .66, .027], [s * .46, 2.37, .6, .012]], { sides: 5 })
}
})
}
export const stag = (m) => cervid(m, true)
export const hind = (m) => cervid(m, false)

export const ewe = (m) => {
const curl = (a, t) => 1 + .1 * Math.sin(a * 5 + t * 29) * Math.sin(t * 17 + a)
m.paint(0xeee6d2, 'cloth').tube([[0, .72, -.5, .2, .22], [0, .74, -.36, .35, .33], [0, .71, 0, .37, .34], [0, .74, .28, .34, .33], [0, .78, .46, .2, .22]], { sides: 12, mod: curl })
for (const [x, y, z, r] of [[.16, .98, -.26, .17], [-.15, .99, -.05, .18], [.12, 1.0, .2, .17], [-.12, .96, -.36, .15], [0, .86, -.52, .14]]) m.paint(0xf6f0de, 'cloth').ball([x, y, z], r, r * .8, r, { sides: 7, rings: 5 })
beastLegs(m, { x: .18, front: .27, back: -.27, top: .46, high: .065, low: .048, coat: 0x2e2620 })
beastHead(m, .34, () => {
m.paint(0x342b24, 'leather').tube([[0, .84, .36, .14, .18], [0, 1.0, .56, .1, .12]], { sides: 7 })
m.paint(0x342b24, 'leather').tube([[0, 1.08, .54, .12, .12], [0, .99, .72, .1, .09], [0, .86, .84, .06, .058]], { sides: 8 })
m.paint(0xf6f0de, 'cloth').ball([0, 1.16, .53], .12, .085, .11, { sides: 7, rings: 5 })
eyes(m, .105, 1.04, .68, .022)
for (const s of [1, -1]) m.paint(0x342b24, 'leather').tube([[s * .09, 1.07, .54, .03], [s * .22, 1.04, .53, .062, .025], [s * .3, .99, .53, .008]], { sides: 6 })
})
}

export const manAtArms = (m) => {
const body = man(m, { hands: [[.05, 1.1, .38], [-.05, 1.24, .36]], elbows: [[1, -.6, -.2], [-1, -.5, -.2]], grips: [[0, 1, .08], [0, 1, .08]], tunic: 0x555d68, trim: 0x2c3038, trousers: 0x3c424c, boots: 0x2a2e34, sleeves: 1, hem: .56, face: { beard: .4 } })
mail(m, body.shoulders, { drop: .24, colour: 0x59616d })
for (const at of body.shoulders) m.paint(0x8b939f, 'metal').ball([at[0], at[1] + .04, at[2]], .12, .085, .11, { sides: 9, rings: 5 })
m.wrist('strike', [], () => {
m.paint(0xf1f3f8, 'metal').tube([[0, 1.36, .39, .095, .024], [0, 2.4, .47, .085, .022], [0, 2.62, .49, .003]], { sides: 8 })
m.paint(palette.gold, 'metal').tube([[-.24, 1.33, .39, .03], [.24, 1.33, .39, .03]], { sides: 8 })
m.paint(palette.darkLeather, 'leather').tube([[0, 1.02, .37, .03], [0, 1.33, .39, .03]], { sides: 8 })
})
kettle(m, add(body.head, [0, .012, 0]), { colour: 0x8b939f })
m.paint(0xffffff, 'owner').tube([[body.head[0], body.head[1] + .15, body.head[2], .025], [body.head[0], body.head[1] + .34, body.head[2] - .08, .075], [body.head[0], body.head[1] + .28, body.head[2] - .26, .012]], { sides: 7 })
m.paint(0xffffff, 'owner').sheet((u, v) => [(u - .5) * (.26 + .1 * v), 1.34 - v * .7, .15 + .02 * Math.sin(u * 8) * v], 10, 12)
owned(m, body, 21, .5)
}

export const skirmisher = (m) => {
const body = man(m, { feet: [[.14, .24], [-.15, -.2]], hands: [[.14, 1.3, .44], [-.18, 1.3, .1]], elbows: [[1, -.4, -.1], [-1, .1, -.7]], grips: [[0, 1, 0], [0, 1, 0]], arms: ['still', 'strike'], tunic: 0x7a6a44, trim: 0x46381f, trousers: 0x5a4a34, boots: 0x6e4a2c, hem: .66, sleeves: .35, face: { beard: .2 } }), [x, y, z] = body.head
bow(m, [.14, 1.3, .44], { dir: [-.15, 0, 1], size: .62, thick: 2.8, colour: 0xa86f38 })
quiver(m, [.02, 1.0, -.17], [-.2, 1.48, -.17])
m.paint(0x5a4a2c, 'leather').loft([[x, y + .06, z - .005, .108, .12], [x, y + .11, z - .015, .09, .1], [x, y + .16, z - .02, .02, .02]], { sides: 18 })
m.paint(0xffffff, 'owner').tube([[x + .07, y + .1, z - .03, .012], [x + .11, y + .22, z - .1, .02], [x + .13, y + .28, z - .2, .003]], { sides: 6 })
sash(m, body.hips)
}

export const infantry = (m) => {
const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x66643f, trim: 0x4a482c, trousers: 0x66643f, boots: 0x2a2018, sleeves: 1, hem: .7 }), [x, y, z] = body.head
firearm(m, .82, 0x2a2e32)
m.paint(0x4a5236, 'metal').loft([[x, y + .045, z, .14, .152], [x, y + .085, z, .128, .14], [x, y + .15, z, .09, .1], [x, y + .175, z, .02, .02]], { sides: 18 })
m.paint(0x5a5238, 'cloth').loft([[0, 1.02, -.18, .14, .09], [0, 1.24, -.22, .16, .11], [0, 1.4, -.17, .12, .08]], { sides: 12 })
for (const at of body.shoulders) m.paint(0xffffff, 'owner').ball([at[0], at[1] + .05, at[2]], .09, .06, .1, { sides: 8, rings: 4 })
m.paint(0xffffff, 'owner').loft([[x, y + .05, z, .146, .158], [x, y + .085, z, .136, .148]], { sides: 18, caps: false })
owned(m, body, 23, .38)
}

export const commando = (m) => {
const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x23282c, trim: 0x14171a, trousers: 0x1b1f22, boots: 0x2a2018, sleeves: 1, hem: .7 }), [x, y, z] = body.head
firearm(m, .66, 0x141619)
m.paint(0x2c4a34, 'cloth').loft([[x, y + .045, z, .14, .152], [x, y + .085, z, .128, .14], [x, y + .15, z, .09, .1], [x, y + .15, z - .05, .02, .02]], { sides: 18 })
for (const dx of [-.045, .045]) m.paint(0x6fe08a, 'glow').ball([x + dx, y + .03, z + .125], .026, .026, .03, { sides: 8, rings: 4 })
m.paint(0x1d2124, 'cloth').loft([[0, .98, -.2, .15, .1], [0, 1.24, -.25, .19, .14], [0, 1.46, -.18, .12, .08]], { sides: 12 })
for (const at of body.shoulders) m.paint(0xffffff, 'owner').ball([at[0], at[1] + .05, at[2]], .09, .06, .1, { sides: 8, rings: 4 })
owned(m, body, 23, .2)
}

export const launcher = (m) => {
const body = man(m, { feet: [[.14, .24], [-.16, -.2]], hands: [[-.14, 1.4, .34], [-.2, 1.34, .04]], elbows: [[1, -.9, -.2], [-1, -.8, -.4]], grips: [[0, 1, .2], [0, 1, .2]], arms: ['still', 'still'], tunic: 0x66643f, trim: 0x4a482c, trousers: 0x66643f, boots: 0x2a2018, sleeves: 1, hem: .7 }), [x, y, z] = body.head
m.paint(0x3f4632, 'metal').tube([[-.17, 1.5, -.62, .085], [-.17, 1.5, -.5, .062], [-.17, 1.5, .44, .062], [-.17, 1.5, .52, .078]], { sides: 12 })
m.paint(0x55603a, 'metal').tube([[-.17, 1.5, .52, .06], [-.17, 1.5, .62, .095], [-.17, 1.5, .86, .002]], { sides: 12 })
m.paint(0x22251c, 'metal').box([-.09, 1.57, .1], .045, .07, .14, .008)
m.paint(0x4a5236, 'metal').loft([[x, y + .045, z, .14, .152], [x, y + .085, z, .128, .14], [x, y + .15, z, .09, .1], [x, y + .175, z, .02, .02]], { sides: 18 })
m.paint(0x5a5238, 'cloth').loft([[0, 1.02, -.18, .14, .09], [0, 1.24, -.22, .16, .11], [0, 1.4, -.17, .12, .08]], { sides: 12 })
owned(m, body, 23, .2)
}

export const courser = (m) => mounted(m, {
coat: 0xd9d6ce, mane: 0x8a867e, hands: [[.14, 1.1, .34], [-.3, 1.3, .22]], spec: { tunic: 0xc89a34, trim: 0x6a4a18, sleeves: .8, trousers: 0x5a4a34, grips: [[0, 1, 0], [-.1, .9, .45]] },
seat: (m, [x, y, z], shoulders) => {
spear(m, [-.31, .9, -.05], [-.31, 2.9, .5], { head: .22, metal: palette.steel })
m.paint(0xffffff, 'owner').sheet((u, v) => [-.31 + .03 * Math.sin(u * 7), 2.66 - u * .16 - v * .46 * (1 - u * .9), .43 - u * .72 - v * .1], 10, 6)
if (!hatted(m, [x, y, z])) m.paint(0x5a4028, 'leather').loft([[x, y + .04, z, .105, .118], [x, y + .12, z, .085, .095], [x, y + .17, z - .03, .02, .02]], { sides: 18 })
m.paint(0xffffff, 'owner').tube([[x, y + .15, z - .02, .016], [x, y + .28, z - .1, .03], [x, y + .26, z - .24, .004]], { sides: 6 })
riderCloak(m, shoulders, 9)
},
})

export const cuirassier = (m) => mounted(m, {
coat: 0x2e241e, mane: 0x0e0a08, hands: [[.14, 1.12, .34], [-.3, 1.5, .26]], spec: { tunic: 0x2e3f66, trim: 0xd0a648, sleeves: 1, boots: 0x1a140e, trousers: 0xd8d0bc, grips: [[0, 1, 0], [-.05, .95, .3]] },
seat: (m, [x, y, z], shoulders) => {
sword(m, [-.3, 1.5, .26], [-.05, .95, .3], { long: .95 })
m.paint(palette.steel, 'metal').loft([[0, 1.02, .085, .17, .13], [0, 1.24, .1, .185, .15], [0, 1.44, .08, .15, .11]], { sides: 22 })
m.paint(palette.steel, 'metal').loft([[x, y + .05, z, .108, .122], [x, y + .13, z, .09, .1], [x, y + .18, z, .02, .02]], { sides: 20 })
m.paint(0xffffff, 'owner').tube([[x, y + .17, z, .02], [x, y + .28, z - .06, .045], [x, y + .2, z - .26, .012]], { sides: 8 })
riderCloak(m, shoulders, 14)
},
})

export const trebuchet = (m) => {
for (const x of [-.55, .55]) { beam(m, [x, .1, -1.3], [x, .1, 1.3], .1, 0x6a4a2e); beam(m, [x, .1, -.8], [x * .55, 2.05, 0], .09); beam(m, [x, .1, .8], [x * .55, 2.05, 0], .09); beam(m, [x * .9, .62, -.6], [x * .9, .62, .6], .055, 0x6a4a2e) }
for (const z of [-1.2, 0, 1.2]) beam(m, [-.62, .14, z], [.62, .14, z], .08, 0x4a331f)
beam(m, [-.4, 2.05, 0], [.4, 2.05, 0], .085, 0x3f2c1a)
beam(m, [0, 2.45, .62], [0, 1.02, -1.62], .1, 0x9a7446)
beam(m, [-.24, 2.45, .62], [.24, 2.45, .62], .045, 0x3f2c1a)
for (const x of [-.22, .22]) m.paint(0x3a3c40, 'metal').tube([[x, 2.45, .62, .018], [x, 1.9, .66, .018]], { sides: 5 })
m.paint(0x6a4a2e, 'wood').box([0, 1.2, .66], .62, .7, .52)
m.paint(palette.iron, 'metal'); for (const y of [1.34, 1.72]) m.box([0, y, .66], .66, .06, .56)
m.paint(0x8a7450, 'cloth').tube([[0, 1.02, -1.62, .014], [0, .5, -1.25, .014], [0, .26, -.6, .014]], { sides: 5 })
m.paint(palette.darkLeather, 'leather').ball([0, .27, -.55], .2, .08, .2)
m.paint(0x928a7c, 'stone').ball([0, .42, -.55], .17, .16, .17)
for (const [x, z] of [[.85, -.9], [.98, -.62], [.82, -.55]]) m.ball([x, .14, z], .15, .14, .15)
m.paint(0xffffff, 'owner').sheet((u, v) => [0, 2.95 - v * .34 - .02 * Math.sin(u * 7), .02 - u * .55], 10, 6)
beam(m, [0, 2.05, 0], [0, 3.0, .02], .028)
}

export const bombard = (m) => {
for (const x of [-.34, .34]) beam(m, [x, .18, -1.5], [x, .52, .5], .1, 0x6a4a2e)
for (const z of [-1.1, -.3]) beam(m, [-.44, .3 + z * .16, z], [.44, .3 + z * .16, z], .085, 0x4a331f)
beam(m, [-.62, .52, .15], [.62, .52, .15], .075, 0x3f2c1a)
for (const x of [-.6, .6]) { wheel(m, x, .52, .15, .46); m.paint(0x8c6a36, 'metal').tube([[x - .09, .52, .15, .12], [x + .09, .52, .15, .12]], { sides: 10 }) }
m.paint(0x4a4c52, 'metal').tube([[0, .72, -.95, .2], [0, .76, -.5, .27], [0, .78, -.4, .21], [0, .92, .85, .32], [0, .94, 1.0, .36], [0, .95, 1.08, .31]], { sides: 16 })
for (const [y, z, r] of [[.8, -.2, .25], [.84, .2, .28], [.88, .6, .31]]) m.paint(0x8c6a36, 'metal').tube([[0, y, z, r], [0, y + .01, z + .09, r * 1.02]], { sides: 16, caps: false })
m.paint(0x100c0a, 'matte').tube([[0, .95, 1.07, .22], [0, .952, 1.1, .22]], { sides: 14 })
beam(m, [-.4, .14, -1.45], [.4, .14, -1.45], .12, 0x4a331f)
m.paint(0x9a9288, 'stone'); for (const [x, y, z] of [[.75, .16, -.5], [.75, .16, -.14], [.72, .16, .22], [.74, .42, -.3]]) m.ball([x, y, z], .17, .16, .17)
for (const x of [-.45, .45]) m.paint(0xffffff, 'owner').box([x, .72, -.7], .03, .2, .6, .01)
beam(m, [0, .72, -.95], [0, 1.8, -1.05], .03)
m.paint(0xffffff, 'owner').sheet((u, v) => [0, 1.8 - v * .3 - .02 * Math.sin(u * 7), -1.05 - u * .5], 10, 6)
}

export const track = (m, x, z, long, r) => {
m.paint(0x24262a, 'metal').tube([[x, r, z - long / 2, .02, .02], [x, r, z - long / 2 + .12, .16, r], [x, r, z + long / 2 - .12, .16, r], [x, r, z + long / 2, .02, .02]], { sides: 10 })
for (let i = 0; i < 5; i++) m.paint(0x54585e, 'metal').tube([[x + Math.sign(x) * .1, r * .9, z - long / 2 + .2 + i * (long - .4) / 4, r * .55], [x + Math.sign(x) * .17, r * .9, z - long / 2 + .2 + i * (long - .4) / 4, r * .5]], { sides: 10 })
}
export const khaki = 0x6a6c48, shadow = 0x3a3e34
