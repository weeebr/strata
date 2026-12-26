import { palette, cloak } from './people.js'
import { man, sash, relaxed } from './figures-base.js'
import { sculpted } from './models-shapes.js'

const gilt = 0xf2c14e, white = 0xf1ead8, saffron = 0xd98a2b, grey = 0xd9d4c8

const robe = (m, cloth, waist = .98, low = .46) => m.paint(cloth, 'cloth').loft([[0, low, -.01, .24, .19], [0, (low + waist) / 2, -.005, .185, .15], [0, waist, 0, .152, .12]], { sides: 30, caps: false, mod: (a) => 1 + .09 * Math.sin(a * 9) })

const staff = (m, x, z, top) => m.paint(palette.wood, 'wood').tube([[x, .03, z, .026], [x, top, z, .022]], { sides: 8 })

const ring = (m, x, y, z, far, thick) => m.paint(gilt, 'metal').tube(Array.from({ length: 17 }, (_, i) => [x, y + Math.cos(i / 16 * Math.PI * 2) * far, z + Math.sin(i / 16 * Math.PI * 2) * far, thick]), { sides: 8 })

const walk = { feet: [[.17, .26], [-.17, -.22]], arms: ['still', 'still'], sleeves: 1, hem: .44, trousers: 0x8a7b62, boots: 0x4a331f, sandals: false }

const preacher = (m) => {
const body = man(m, { ...walk, hands: [[.34, 1.9, .2], [-.3, 1.16, .26]], elbows: [[1, -.6, -.2], [-1, -.6, -.3]], tunic: m.stance === 1 ? 0x84422e : white, trim: saffron })
cloak(m, { left: add(body.shoulders[1], -.08), right: add(body.shoulders[0], -.08), fall: .72, wide: .2, back: .3, seed: 7 })
m.paint(saffron, 'cloth').loft([[0, 1.3, 0, .19, .15], [0, 1.45, -.005, .205, .135], [0, 1.53, -.01, .09, .08]], { sides: 30, caps: false })
m.paint(0x7a2e22, 'leather').box([.35, 2.04, .2], .22, .28, .08, .015)
m.paint(white, 'cloth').box([.35, 2.04, .2], .18, .29, .05, .005)
staff(m, -.32, .28, 2.3)
ring(m, -.32, 2.46, .28, .16, .036)
m.paint(gilt, 'metal').tube([[-.32, 2.28, .28, .03], [-.32, 2.68, .28, .016]], { sides: 6 }).tube([[-.52, 2.46, .28, .022], [-.12, 2.46, .28, .022]], { sides: 6 })
}

const inquisitor = (m) => {
const body = man(m, { ...walk, hands: [[.42, 1.62, .24], [-.22, 1.3, .36]], elbows: [[1, -.6, -.2], [-1, -.6, -.3]], tunic: 0x2a2428, trim: 0x8c2a24, hem: .62, trousers: 0x1c181a })
const [x, y, z] = body.head
cloak(m, { left: add(body.shoulders[1], -.08), right: add(body.shoulders[0], -.08), fall: .98, wide: .26, back: .28, colour: 0x8c2a24, seed: 5 })
m.paint(0x8c2a24, 'cloth').loft([[x, y + .07, z, .33, .33], [x, y + .11, z, .14, .15], [x, y + .23, z, .11, .12], [x, y + .25, z, .02, .02]], { sides: 18 })
m.paint(0xffffff, 'owner').loft([[x, y + .12, z, .145, .155], [x, y + .17, z, .13, .14]], { sides: 18, caps: false })
staff(m, .42, .24, 2.2)
m.paint(0x23262a, 'metal').tube([[.42, 2.18, .24, .05], [.42, 2.34, .24, .1]], { sides: 8 })
m.paint(0xf29a2e, 'cloth').tube([[.42, 2.34, .24, .1], [.42, 2.48, .22, .09], [.4, 2.68, .2, .004]], { sides: 7 })
m.paint(paper, 'cloth').tube([[-.36, 1.34, .42, .055], [-.06, 1.34, .42, .055]], { sides: 8 })
}

const guru = (m) => {
const body = man(m, { ...walk, feet: [[.22, .24], [-.2, -.16]], hands: [[.26, 1.38, .34], [-.44, 1.3, .14]], elbows: [[1, -.6, -.4], [-1, -.6, -.3]], tunic: saffron, trim: 0x8c2a24, hem: .5, trousers: 0x7a3020, sandals: true, face: { beard: .9, hair: 0xe8e4da } })
const [x, y, z] = body.head
m.paint(white, 'cloth').loft([[x + .03, y - .42, z + .14, .012, .02], [x, y - .24, z + .15, .09, .05], [x, y - .08, z + .12, .09, .06]], { sides: 12 })
staff(m, -.44, .14, 2.6)
m.paint(0xffffff, 'owner').loft([[-.44, 2.56, .14, .42, .42], [-.44, 2.66, .14, .3, .3], [-.44, 2.78, .14, .03, .03]], { sides: 12 })
m.paint(gilt, 'metal').loft([[-.44, 2.52, .14, .44, .44], [-.44, 2.57, .14, .43, .43]], { sides: 12, caps: false }).ball([-.44, 2.83, .14], .05, .07, .05)
m.paint(0x7a4f2a, 'wood').ball([.28, 1.38, .38], .11, .09, .11)
}

const add = ([x, y, z], back) => [x - .01, y, z + back]

const bannerman = (m) => {
man(m, { ...walk, hands: [[.26, 1.22, .06], [-.28, .9, .14]], elbows: [[1, -.4, -.5], [-1, -.3, -.6]], tunic: saffron, trim: white })
staff(m, .3, .08, 2.7)
m.paint(palette.wood, 'wood').tube([[.3, 2.62, -.3, .018], [.3, 2.62, .46, .018]], { sides: 8 })
m.paint(0xffffff, 'owner').sheet((u, v) => [.3 + .03 * Math.sin(u * 7 + v * 3), 2.6 - v * (.78 + .1 * Math.abs(u - .5)), -.26 + u * .68], 10, 10)
ring(m, .345, 2.24, .08, .14, .03)
m.paint(gilt, 'metal').tube([[.3, 2.7, .08, .06], [.3, 2.84, .08, .004]], { sides: 10 })
}

const prophet = (m) => {
const body = man(m, { ...relaxed, feet: [[.24, .26], [-.2, -.2]], hands: [[.3, 2.2, -.1], [-.36, 1.36, .3]], elbows: [[.4, -.2, -1], [-1, -.5, -.2]], arms: ['still', 'still'], tunic: white, trim: gilt, hem: .42, sleeves: 1, trousers: 0x6e4a30, boots: 0x3a2614, face: { long: .6 } })
robe(m, white, .96, .52)
sash(m, body.hips)
const [x, y, z] = body.head
cloak(m, { left: add(body.shoulders[1], -.1), right: add(body.shoulders[0], -.1), fall: .74, wide: .26, back: .34, colour: 0x8c2a24, seed: 3 })
m.paint(grey, 'cloth').loft([[x + .09, y - .26, z, .012, .02], [x + .09, y - .13, z, .05, .075], [x + .06, y - .04, z, .06, .09]], { sides: 14 })
staff(m, -.38, .32, 2.5)
m.paint(palette.wood, 'wood').tube([[-.38, 2.5, .32, .024], [-.42, 2.68, .3, .022], [-.34, 2.76, .26, .019], [-.28, 2.66, .26, .015]], { sides: 8 })
m.paint(0x8a8f96, 'stone'); for (const z of [-.19, .03]) m.box([.33, 2.3, z], .07, .26, .19, .05)
}

const listener = (m) => {
const body = man(m, { feet: [[.2, .2], [-.19, -.14]], hands: [[.16, 1.6, .34], [-.16, 1.6, .34]], elbows: [[1, -.8, -.2], [-1, -.8, -.2]], arms: ['still', 'still'], tunic: 0x9a7a55, trim: 0x6e5838, hem: .5, sleeves: 1, trousers: 0x4a3a2a, boots: 0x33241a })
sash(m, body.hips)
}

const paper = 0xf4eedc

const scholar = (m, cloth, hands, beard) => {
const body = man(m, { feet: [[.24, .26], [-.2, -.2]], hands, elbows: [[1, -.6, -.5], [-1, -.6, -.3]], arms: ['still', 'still'], tunic: cloth, trim: gilt, hem: .44, sleeves: 1, trousers: 0x2f2a26, boots: 0x6e4a2c, face: { beard } })
robe(m, cloth, .98, .56)
cloak(m, { left: add(body.shoulders[1], -.08), right: add(body.shoulders[0], -.08), fall: .66, wide: .2, back: .28, seed: 5 })
return body
}

const scientist = (m) => {
const body = scholar(m, 0x3d5f8a, [[.26, 1.1, .1], [-.3, 1.72, .26]], .8)
const [x, y, z] = body.head
for (const far of [.26, .14]) ring(m, -.3, 2.12, .26, far, .026)
m.paint(gilt, 'metal').tube([[-.3, 1.72, .26, .022], [-.3, 2.4, .26, .016]], { sides: 6 }).tube([[-.3, 2.12, .02, .016], [-.3, 2.12, .5, .016]], { sides: 6 })
m.paint(paper, 'cloth').tube([[.3, 1.0, -.2, .06], [.3, 1.14, .32, .06]], { sides: 8 })
m.paint(0x27405e, 'cloth').loft([[x, y + .07, z, .13, .14], [x, y + .16, z - .02, .08, .09], [x, y + .34, z - .08, .012, .012]], { sides: 16 })
}

const writer = (m) => {
const body = scholar(m, 0x8a3f34, [[.2, 1.2, .34], [-.24, 1.34, .34]], .4)
for (const s of [1, -1]) m.paint(paper, 'cloth').sheet((u, v) => [s * u * .36, 1.16 + .09 * u + .34 * v, .36 + v * .14], 6, 4)
m.paint(palette.darkLeather, 'leather').tube([[0, 1.18, .33, .02], [0, 1.32, .55, .02]], { sides: 5 })
m.paint(paper, 'cloth').sheet((u, v) => [-.24 - v * .22 + (u - .5) * .14 * (1 - v), 1.36 + v * .7, .36 - v * .1], 4, 8)
const [x, y, z] = body.head
m.paint(0x3a2620, 'cloth').loft([[x, y + .075, z, .14, .15], [x, y + .12, z, .12, .13], [x, y + .14, z, .03, .03]], { sides: 16 })
}

const artist = (m) => {
const body = scholar(m, 0x5a6e46, [[.24, 1.08, .28], [-.3, 1.4, .34]], .2)
for (const x of [-.82, -.3]) m.paint(palette.wood, 'wood').tube([[x, .03, .46, .028], [-.56, 2.02, .24, .02]], { sides: 6 })
m.paint(palette.wood, 'wood').tube([[-.56, .03, -.06, .024], [-.56, 1.9, .22, .018]], { sides: 6 })
m.paint(paper, 'cloth').sheet((u, v) => [-.9 + u * .68, .92 + v * .78, .46 - v * .14], 6, 6)
for (const [u, v, colour] of [[-.68, 1.16, 0x3f6a3a], [-.48, 1.34, 0x3a6c9a], [-.6, 1.48, 0xd9a02a]]) m.paint(colour, 'cloth').ball([u, v, .46 - (v - .92) * .18 + .03], .12, .1, .016)
m.paint(0xc69a62, 'wood').ball([.28, 1.1, .34], .2, .03, .15)
for (const [dx, dz, colour] of [[-.08, .02, 0xb3261e], [0, -.06, 0x2a4f9a], [.08, .03, 0xe0b030]]) m.paint(colour, 'cloth').ball([.28 + dx, 1.14, .34 + dz], .034, .02, .034)
const [x, y, z] = body.head
m.paint(0xffffff, 'owner').loft([[x, y + .07, z, .12, .13], [x + .03, y + .13, z, .18, .19], [x + .03, y + .17, z, .02, .02]], { sides: 18 })
}

const musician = (m) => {
const body = scholar(m, 0x6a4a7c, [[.3, 1.36, .24], [-.14, 1.12, .34]], .1)
m.paint(0xc8934e, 'wood').loft([[-.34, .9, .34, .02, .02], [-.26, .94, .34, .2, .09], [-.14, 1.06, .34, .22, .1], [-.02, 1.18, .34, .1, .06], [.04, 1.22, .34, .05, .04]], { sides: 18 })
m.paint(0x3a2414, 'leather').ball([-.15, 1.07, .44], .06, .06, .012)
m.paint(0x6e4a2c, 'wood').tube([[.02, 1.2, .36, .036], [.38, 1.54, .24, .03], [.44, 1.54, .12, .024]], { sides: 8 })
const [x, y, z] = body.head
m.paint(0xb23a2e, 'cloth').loft([[x, y + .065, z, .125, .135], [x, y + .14, z, .09, .1], [x, y + .17, z, .02, .02]], { sides: 16 })
m.paint(paper, 'cloth').tube([[x + .08, y + .12, z, .03], [x + .2, y + .3, z - .08, .05], [x + .3, y + .34, z - .2, .006]], { sides: 6 })
}

const engineer = (m) => {
const body = man(m, { ...relaxed, hands: [[.2, 1.12, .38], [-.36, 1.5, .26]], elbows: [[1, -.6, -.5], [-1, -.6, -.3]], arms: ['still', 'still'], tunic: 0x6e3222, trim: gilt, hem: .66, sleeves: 1, trousers: 0x2f2a26, boots: 0x2a1c10, sandals: false, face: { beard: .5 } })
m.paint(0xe8ddc0, 'cloth').sheet((u, v) => [.02 + u * .46, .92 + v * .36, .5 - v * .14], 4, 4)
for (const y of [.92, 1.28]) m.paint(0x3a6c9a, 'cloth').tube([[.01, y, .5 - (y - .92) * .39, .035], [.49, y, .5 - (y - .92) * .39, .035]], { sides: 8 })
m.paint(0x5a3a20, 'matte').tube([[-.4, .08, .3, .035], [-.36, 2.3, .26, .03]], { sides: 6 })
for (const [dx, dz] of [[.24, 0], [0, .24]]) m.paint(0x5a3a20, 'matte').tube([[-.36 - dx, 2.3, .26 - dz, .028], [-.36 + dx, 2.3, .26 + dz, .028]], { sides: 5 })
const [x, y, z] = body.head
m.paint(0xc9a860, 'matte').loft([[x, y + .065, z, .21, .22], [x, y + .085, z, .19, .2], [x, y + .095, z, .11, .115], [x, y + .18, z, .085, .09], [x, y + .2, z, .02, .02]], { sides: 18 })
m.paint(0xffffff, 'owner').tube([[x, y + .1, z, .112, .117], [x, y + .125, z, .106, .11]], { sides: 18, caps: false })
}

const merchant = (m) => {
const body = man(m, { ...relaxed, hands: [[.2, 1.1, .34], [-.46, 1.68, .24]], elbows: [[1, -.6, -.5], [-1, -.5, -.2]], arms: ['still', 'still'], tunic: 0x2f7d6c, trim: gilt, hem: .9, sleeves: 1, stout: 1.5, face: { beard: .7 } })
robe(m, 0x2f7d6c)
const [x, y, z] = body.head
m.paint(white, 'cloth').loft([[x, y + .04, z, .15, .16], [x, y + .12, z, .23, .24], [x, y + .2, z, .17, .18], [x, y + .25, z, .02, .02]], { sides: 16 })
m.paint(0xffffff, 'owner').loft([[x, y + .08, z, .212, .222], [x, y + .13, z, .238, .248]], { sides: 16, caps: false })
m.paint(gilt, 'metal').tube([[-.46, 1.68, .24, .022], [-.46, 2.02, .24, .022]], { sides: 6 }).tube([[-.82, 2.0, .24, .026], [-.1, 2.0, .24, .026]], { sides: 6 })
for (const dx of [-.82, -.1]) { for (const e of [-.14, .14]) m.paint(gilt, 'metal').tube([[dx, 2.0, .24, .009], [dx + e, 1.66, .24, .009]], { sides: 3 }); m.paint(gilt, 'metal').tube([[dx, 1.6, .24, .08], [dx, 1.66, .24, .17]], { sides: 12 }) }
for (const [bx, by, bz, colour] of [[.56, .22, .1, 0xb23a5e], [.62, .22, -.34, 0xd9a02a], [.54, .6, -.12, 0x3f6fb0]]) { m.paint(colour, 'cloth').box([bx, by, bz], .46, .36, .4, .1); m.paint(palette.leather, 'leather').box([bx, by, bz], .48, .37, .06, .01) }
m.paint(gilt, 'metal'); for (const [cx, cz] of [[.28, .46], [.4, .52], [.34, .4]]) m.ball([cx, .06, cz], .07, .05, .07)
}

export const modelsFaith = { inquisitor: sculpted(inquisitor), guru: sculpted(guru), merchant: sculpted(merchant), engineer: sculpted(engineer), preacher: sculpted(preacher), bannerman: sculpted(bannerman), prophet: sculpted(prophet), listener: sculpted(listener), scientist: sculpted(scientist), writer: sculpted(writer), artist: sculpted(artist), musician: sculpted(musician) }
