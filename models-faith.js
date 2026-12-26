import { palette, cloak } from './people.js'
import { man, sash, relaxed } from './figures-base.js'
import { sculpted } from './models-shapes.js'

const gilt = 0xf2c14e, white = 0xf1ead8, saffron = 0xd98a2b, grey = 0xd9d4c8

const robe = (m, cloth, waist = .98) => m.paint(cloth, 'cloth').loft([[0, .04, 0, .33, .3], [0, .45, 0, .26, .22], [0, waist, 0, .152, .12]], { sides: 30, caps: false })

const staff = (m, x, z, top) => m.paint(palette.wood, 'wood').tube([[x, .03, z, .026], [x, top, z, .022]], { sides: 8 })

const ring = (m, x, y, z, far, thick) => m.paint(gilt, 'metal').tube(Array.from({ length: 17 }, (_, i) => [x, y + Math.cos(i / 16 * Math.PI * 2) * far, z + Math.sin(i / 16 * Math.PI * 2) * far, thick]), { sides: 8 })

const preacher = (m) => {
const body = man(m, { ...relaxed, hands: [[.24, 1.14, -.02], [-.02, 1.2, .34]], elbows: [[1, -.6, -.5], [-1, -.6, -.3]], arms: ['still', 'still'], tunic: white, trim: saffron, hem: .34, sleeves: 1 })
robe(m, white)
cloak(m, { left: add(body.shoulders[1], -.08), right: add(body.shoulders[0], -.08), fall: 1.05, wide: .26, back: .24, seed: 7 })
m.paint(saffron, 'cloth').loft([[0, 1.3, 0, .19, .15], [0, 1.45, -.005, .205, .135], [0, 1.53, -.01, .09, .08]], { sides: 30, caps: false })
m.paint(0x7a2e22, 'leather').tube([[.27, 1.13, -.12, .05, .1], [.27, 1.13, .06, .05, .1]], { sides: 4 })
staff(m, -.02, .36, 2.16)
ring(m, -.02, 2.34, .36, .19, .036)
m.paint(gilt, 'metal').tube([[-.02, 2.34, .3, .05], [-.02, 2.34, .42, .05]], { sides: 10 })
for (const [y, z] of [[2.6, .36], [2.34, .62], [2.34, .1]]) m.paint(gilt, 'metal').tube([[-.02, 2.34, .36, .022], [-.02, y, z, .012]], { sides: 6 })
}

const add = ([x, y, z], back) => [x - .01, y, z + back]

const bannerman = (m) => {
man(m, { ...relaxed, hands: [[.26, 1.22, .06], [-.28, .9, .14]], elbows: [[1, -.4, -.5], [-1, -.3, -.6]], arms: ['still', 'left'], tunic: saffron, trim: white, hem: .34, sleeves: 1 })
robe(m, saffron)
staff(m, .3, .08, 2.7)
m.paint(palette.wood, 'wood').tube([[.3, 2.62, -.3, .018], [.3, 2.62, .46, .018]], { sides: 8 })
m.paint(0xffffff, 'owner').sheet((u, v) => [.3 + .03 * Math.sin(u * 7 + v * 3), 2.6 - v * (.78 + .1 * Math.abs(u - .5)), -.26 + u * .68], 10, 10)
ring(m, .345, 2.24, .08, .14, .03)
m.paint(gilt, 'metal').tube([[.3, 2.7, .08, .06], [.3, 2.84, .08, .004]], { sides: 10 })
}

const prophet = (m) => {
m.paint(0x8f887c, 'stone').loft([[0, 0, 0, .52, .48], [0, .2, 0, .42, .4]], { sides: 9 })
const body = man(m, { ...relaxed, feet: [[.14, .1], [-.09, -.03]], hips: [-.045, 1.14, -.01], chest: [-.012, 1.51, 0], hands: [[.04, 2.34, -.42], [.16, 1.4, .36]], elbows: [[.4, -.2, -1], [-1, -.5, -.2]], arms: ['still', 'still'], tunic: white, trim: gilt, hem: .3, sleeves: 1, face: { long: .6 } })
robe(m, white, 1.18)
const [x, y, z] = body.head
cloak(m, { left: add(body.shoulders[1], -.1), right: add(body.shoulders[0], -.1), fall: 1.28, wide: .42, back: .36, seed: 3 })
m.paint(grey, 'cloth').loft([[x + .09, y - .26, z, .012, .02], [x + .09, y - .13, z, .05, .075], [x + .06, y - .04, z, .06, .09]], { sides: 14 })
ring(m, x - .1, y + .06, z, .25, .026)
staff(m, .18, .38, 2.22)
m.paint(palette.wood, 'wood').tube([[.18, 2.22, .38, .024], [.14, 2.38, .34, .022], [.2, 2.44, .26, .019], [.24, 2.34, .24, .015]], { sides: 8 })
}

const listener = (m) => {
const body = man(m, { feet: [[.3, .12], [-.2, -.12]], hips: [-.06, .5, 0], chest: [.03, .86, 0], hands: [[.34, .92, .04], [.34, .92, -.04]], elbows: [[0, -1, .5], [0, -1, -.5]], arms: ['still', 'still'], tunic: 0x9a7a55, trim: 0x6e5838, hem: .2, sleeves: 1 })
robe(m, 0x9a7a55, .52)
sash(m, body.hips)
}

export const modelsFaith = { preacher: sculpted(preacher), bannerman: sculpted(bannerman), prophet: sculpted(prophet), listener: sculpted(listener) }
