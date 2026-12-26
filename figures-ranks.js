import { add, lerp } from './kit.js'
import { palette, spear, bowlHelmet, corinthian, roundShield } from './people.js'
import { board, mantle, bow, quiver, sword, axe, mail, kettle } from './gear.js'
import { man } from './figures-base.js'
import { owned } from './figures-people.js'

export const swordsman = (m) => {
const body = man(m, { hands: [[.33, 1.02, .25], [-.42, 1.5, .18]], elbows: [[1, -.3, -.6], [-1, -.8, -.1]], grips: [[0, 1, 0], [-.35, .93, .1]], tunic: 0x343a48, trousers: 0x3a2e22, boots: 0x1e150f, sandals: false, sleeves: .5, hem: .58, face: { beard: .7 } })
mail(m, body.shoulders, { drop: .12, colour: 0x3a404a })
m.wrist('strike', [], () => sword(m, [-.42, 1.5, .18], [-.35, .93, .1], { long: .86 }))
m.wrist('left', [], () => board(m, [.37, .98, .31], { wide: .46, high: .72, round: .9, field: 0xffffff, rim: 0xd9d2c0, boss: palette.bronze, ry: .16, curve: .11 }))
bowlHelmet(m, body.head, { colour: palette.iron, peak: .03, guards: false })
const [x, y, z] = body.head
m.paint(0xffffff, 'owner').sheet((u, v) => { const a = lerp(-1.25, 1.9, u), high = .1 + .105 * v * (1 - .5 * u); return [x + .004 * Math.sin(u * 40), y + .04 + Math.cos(a) * high, z + Math.sin(a) * high * 1.15] }, 20, 3)
owned(m, body, 7, .26)
}

export const pikeman = (m) => {
const body = man(m, { feet: [[.14, .3], [-.15, -.24]], hands: [[.1, 1.22, .38], [-.24, 1.04, -.04]], elbows: [[1, -.7, 0], [-1, -.3, -.7]], grips: [[0, .5, 1], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x6a2c22, trim: 0xc9b48a, trousers: 0x2c2720, boots: 0x1e150f, sleeves: 1, sandals: false, face: { beard: .4 } })
m.wrist('strike', [], () => spear(m, [-.4, .3, -1.02], [.39, 2.68, 1.93], { head: .4, butt: false, metal: palette.steel, thick: 1.35 }))
m.paint(0xffffff, 'owner').sheet((u, v) => [.31 - u * .075 + .02 * Math.sin(u * 6), 2.45 - u * .23 - v * .24 * (1 - u * .5), 1.64 - u * .29], 8, 4)
kettle(m, add(body.head, [0, .012, 0]), { colour: 0x8c9096, wide: .1 })
mail(m, body.shoulders, { drop: .1, colour: 0x34383e })
owned(m, body, 12, .24)
}

export const crossbowman = (m) => {
const body = man(m, { feet: [[.14, .26], [-.14, -.22]], hands: [[.05, 1.22, .5], [-.15, 1.24, .12]], elbows: [[1, -.8, 0], [-1, -.5, -.5]], grips: [[.3, .9, 0], [0, .3, 1]], arms: ['still', 'still'], tunic: 0xe0b050, trousers: 0x544636, boots: 0x3f2a1a, sleeves: 1, face: { beard: .6 } })
m.paint(palette.wood, 'wood').tube([[-.16, 1.25, -.08, .07, .09], [-.1, 1.27, .18, .056, .07], [.02, 1.29, .76, .048, .056]], { sides: 8 })
bow(m, [.02, 1.31, .72], { dir: [0, 0, 1], up: [1, 0, -.12], size: .52, recurve: .1, draw: [-.075, 1.31, .36], colour: 0xa06a34, thick: 2.6 })
bowlHelmet(m, body.head, { colour: palette.iron, brim: .03 })
mail(m, body.shoulders, { drop: .16 })
quiver(m, [.06, 1.0, -.18], [-.18, 1.5, -.18])
owned(m, body, 8, .46)
}

export const legionary = (m) => {
const body = man(m, { hands: [[.38, 1.04, .22], [-.33, 1.18, .22]], elbows: [[1, -.4, -.5], [-1, -.5, -.5]], grips: [[0, 0, 1], [0, 1, .15]], tunic: 0x8a3c30, sleeves: .5, face: { beard: 0 } })
for (let i = 0; i < 4; i++) m.paint(0xa8aeb6, 'metal').loft([[0, 1.02 + i * .085, .012 + i * .01, .185 + i * .008, .145], [0, 1.1 + i * .085, .02 + i * .01, .176 + i * .008, .136]], { sides: 24, caps: false })
for (const [k, at] of [[1, body.shoulders[0]], [-1, body.shoulders[1]]]) for (let i = 0; i < 3; i++) m.paint(0xa8aeb6, 'metal').at(add(at, [k * i * .03, .07 - i * .045, 0]), { rz: -k * (.25 + i * .25) }, () => m.box([0, 0, 0], .14, .035, .24, .012))
m.wrist('left', [], () => board(m, [.44, .96, .24], { wide: .56, high: 1.02, round: .06, curve: .16, ry: .5, field: 0xffffff, rim: palette.bronze, boss: palette.bronze }))
m.wrist('strike', [], () => spear(m, [-.35, .2, .24], [-.31, 2.05, .19], { head: .34, metal: palette.iron }))
bowlHelmet(m, body.head, { colour: 0x9aa0a8, brim: .014 })
const [x, y, z] = body.head
m.paint(0xffffff, 'owner').tube([[x, y + .11, z + .09, .02, .04], [x, y + .22, z + .02, .028, .07], [x, y + .17, z - .1, .02, .05], [x, y + .05, z - .15, .006]], { sides: 8 })
owned(m, body, 4, .5)
}

export const axeman = (m) => {
const body = man(m, { feet: [[.24, .28], [-.22, -.22]], hands: [[.02, 1.18, .44], [-.36, 1.36, .16]], elbows: [[1, -.6, -.2], [-1, -.5, -.3]], grips: [[-.6, .7, -.2], [-.6, .7, -.2]], arms: ['strike', 'strike'], tunic: 0x6a5640, trousers: 0x4c4234, boots: 0x3f2a1a, sleeves: 0, width: 1.14, face: { beard: 1.7, long: 1.3, hair: 0x9a6a30, brow: 1.4 } })
m.wrist('strike', [], () => axe(m, [.2, .98, .52], [-.56, 1.92, .2], {}))
mantle(m, body.shoulders, { fur: 0x3e2a1a, count: 420 })
owned(m, body, 9, .7)
}

export const hoplite = (m) => {
const body = man(m, { hands: [[.32, 1.03, .24], [-.31, 1.22, .24]], elbows: [[1, -.3, -.6], [-1, -.7, -.4]], grips: [[0, 1, .1], [0, 1, 0]], tunic: 0xcdbd9c, trim: 0x8a3c30, sleeves: .35, hem: .58, face: { beard: .8 } })
m.paint(palette.bronze, 'metal').loft([[0, 1.04, .012, .17, .132], [0, 1.22, .02, .175, .135], [0, 1.42, .015, .19, .125], [0, 1.47, .006, .14, .095]], { sides: 24, caps: false })
m.wrist('strike', [], () => spear(m, [-.31, .1, .24], [-.31, 2.3, .24], { head: .3 }))
m.wrist('left', [], () => roundShield(m, [.38, 1.02, .28], { ry: .2, r: .44, face: palette.bronze, field: 0xffffff }))
corinthian(m, body.head, { colour: palette.bronze, plume: 0xffffff })
owned(m, body, 6, .5)
}

export const firearm = (m, long, metal) => {
m.paint(0x6a4428, 'wood').tube([[-.2, 1.03, -.08, .07, .11], [-.14, 1.14, .12, .048, .062], [.04, 1.26, .46, .042, .046]], { sides: 8 })
m.paint(metal, 'metal').tube([[-.1, 1.19, .2, .042], [-.1 + .4 * long, 1.19 + .25 * long, .2 + .72 * long, .034]], { sides: 7 })
}
