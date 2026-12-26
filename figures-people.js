import { rgb, add, mul, noise, lerp } from './kit.js'
import { figure, palette, cloak, spear, bowlHelmet, crest } from './people.js'
import { board, bow, quiver, horse, rider } from './gear.js'
import { scale, relaxed, man, sash } from './figures-base.js'
import { hind, ox } from './figures-beasts.js'
import { hatted } from './figures-dress.js'

export const warrior = (m) => {
const body = man(m, { hands: [[.33, 1.0, .22], [-.28, 1.36, .27]], elbows: [[1, -.3, -.6], [-1, -1, -.1]], tunic: 0x662a1c, trim: 0xc8a878, boots: 0x6a4a2c, hem: .6, sandals: false, sleeves: 0, grips: [[0, 1, .15], [-.1, .73, -.68]], face: { beard: .8, long: .6, hair: 0x80502a },
crown: ([x, y, z]) => {
m.paint(0xffffff, 'owner').loft([[x, y + .048, z - .012, .102, .116], [x, y + .082, z - .014, .1, .112]], { sides: 18, caps: false })
hatted(m, [x, y, z])
} }), { hips } = body
m.wrist('strike', [], () => m.at([-.28, 1.36, .27], { s: .74 }, () => m.at([.28, -1.36, -.27], {}, () => {
m.paint(0x8c6038, 'wood').tube([[-.265, 1.2, .38, .047], [-.28, 1.36, .27, .047], [-.33, 1.62, .12, .065], [-.4, 1.86, .02, .1], [-.48, 2.1, -.05, .132], [-.52, 2.24, -.08, .076]], { sides: 12, mod: (a, t) => 1 + .14 * noise(a * 3, t * 9) })
for (let k = 0; k < 6; k++) { const a = k * 2.1, y = 2.02 + (k % 2) * .09, x = -.45 - (y - 2.02) * .3; m.paint(palette.bronze, 'metal').tube([[x + Math.cos(a) * .12, y, -.06 + Math.sin(a) * .12, .042], [x + Math.cos(a) * .235, y + .02, -.06 + Math.sin(a) * .235, .005]], { sides: 5 }) }
m.paint(palette.darkLeather, 'leather').tube([[-.4, 1.86, .03, .14], [-.42, 1.92, .012, .155]], { sides: 12, caps: false })
for (const t of [0, 1]) m.paint(palette.darkLeather, 'leather').tube([[-.287 - t * .013, 1.43 + t * .11, .2 - t * .1, .031 + t * .004], [-.291 - t * .013, 1.47 + t * .11, .165 - t * .1, .031 + t * .004]], { sides: 10, caps: false })
})))
m.wrist('left', [], () => board(m, [.37, .98, .29], { wide: .54, high: .54, round: 1, field: 0xffffff, rim: 0xc8ae7c, boss: palette.bronze, ry: .16, curve: .11 }))
const [sx, sy, sz] = body.shoulders[1]
m.paint(0xa88a62, 'matte').loft([[sx + .03, sy - .03, sz, .12, .14], [sx + .035, sy + .07, sz, .155, .165], [sx + .02, sy + .13, sz, .06, .07]], { sides: 14, mod: (a, t) => 1 + .24 * noise(a * 6, t * 9) })
m.sheet((u, v) => [sx + .15 - u * .3, sy + .06 - v * (.46 + .08 * Math.sin(u * 13)), sz - .1 - .07 * Math.sin(v * 2.4)], 7, 6)
m.paint(0x8a6c48, 'matte'); for (const [dx, dy] of [[.06, -.14], [-.06, -.26], [.03, -.34]]) m.ball([sx + dx, sy + dy, sz - .165], .032, .045, .014, { sides: 7, rings: 5 })
m.paint(0xece2c8, 'wood'); for (const k of [-1, 0, 1]) m.tube([[sx - .17 + k * .045, sy - .04 - Math.abs(k) * -.01, sz + .15, .016], [sx - .17 + k * .05, sy - .11, sz + .17, .003]], { sides: 5 })
m.wrist('left', [], () => m.at([.37, .96, .29], { ry: .16 }, () => {
for (const [x, y] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) m.paint(0x3f2a1a, 'leather').tube([[x * .05, y * .06, .004, .018, .011], [x * .18, y * .29, -.04 - x * x * .06, .016, .01]], { sides: 5, caps: false })
}))
sash(m, hips)
}

export const slinger = (m) => {
const body = man(m, { feet: [[.17, .22], [-.17, -.18]], hands: [[.27, 1.12, .28], [-.36, 1.62, -.02]], elbows: [[1, -.6, -.3], [-1, -.2, -.5]], grips: [[0, 1, .2], [0, .9, -.4]], tunic: 0xc09a62, trim: 0x5a3a20, boots: 0x6e4a2c, hem: .62, sleeves: .2, face: { beard: .3, hair: 0x5a3418 },
crown: ([x, y, z]) => {
if (hatted(m, [x, y, z])) return
m.paint(0xffffff, 'owner').loft([[x, y + .048, z - .012, .102, .116], [x, y + .082, z - .014, .1, .112]], { sides: 16, caps: false })
} })
m.wrist('strike', [], () => {
for (const s of [1, -1]) m.paint(0xd8c79c, 'cloth').tube([[-.36, 1.66, -.02, .024], [-.46 + s * .04, 2.02 + s * .03, -.14, .024], [-.5 + s * .02, 2.08, -.44, .024]], { sides: 6 })
m.paint(0x6e4a2c, 'leather').ball([-.5, 2.06, -.47], .11, .062, .12, { sides: 10, rings: 6 })
m.paint(0xb4ada0, 'stone').ball([-.5, 2.11, -.47], .085, .078, .09, { sides: 9, rings: 6 })
})
m.wrist('left', [], () => m.paint(0x9a948a, 'wood').ball([.27, 1.15, .32], .06, .055, .06, { sides: 10, rings: 6 }))
m.paint(0x8a5a30, 'matte').loft([[.2, .76, .04, .08, .065], [.2, .89, .04, .14, .11], [.19, 1.02, .03, .065, .055]], { sides: 12 })
m.paint(0xb4ada0, 'stone'); for (const [dx, dz] of [[-.03, .04], [.05, .03], [.01, -.01]]) m.ball([.2 + dx, 1.03, .03 + dz], .042, .038, .042, { sides: 7, rings: 5 })
m.paint(palette.darkLeather, 'leather').tube([[.19, .99, .06, .016], [-.02, 1.28, .16, .016], [-.15, 1.44, .06, .016]], { sides: 6 })
cloak(m, { left: add(body.shoulders[1], [-.02, -.01, -.1]), right: add(body.shoulders[0], [.02, -.01, -.1]), fall: .5, wide: .2, back: .16, wind: -.1, seed: 4, colour: 0x6a4428 })
sash(m, body.hips)
}

export const warakaq = (m) => {
const body = man(m, { feet: [[.17, .22], [-.17, -.18]], hands: [[.27, 1.12, .28], [-.36, 1.62, -.02]], elbows: [[1, -.6, -.3], [-1, -.2, -.5]], grips: [[0, 1, .2], [0, .9, -.4]], tunic: 0x8e3b2c, trim: 0xd7a53c, boots: 0x6e4a2c, hem: .64, sleeves: .25, face: { hair: 0x17100c } })
m.wrist('strike', [], () => {
for (const s of [1, -1]) m.paint(0xd8c79c, 'cloth').tube([[-.36, 1.64, -.02, .016], [-.37 + s * .05, 1.88, -.2, .015], [-.38 + s * .035, 2.02, -.38, .015]], { sides: 6 })
m.paint(0x9a948a, 'wood').ball([-.38, 2.06, -.39], .07, .062, .074, { sides: 10, rings: 6 })
})
m.wrist('left', [], () => board(m, [.37, 1.02, .3], { wide: .34, high: .42, round: .15, field: 0xffffff, rim: 0xd7a53c, ry: .2, curve: .05 }))
const [x, y, z] = body.head
m.paint(0xd7a53c, 'leather').loft([[x, y + .04, z, .104, .112], [x, y + .09, z, .1, .108]], { sides: 22, caps: false })
for (let i = -2; i <= 2; i++) m.paint(i % 2 ? 0xffffff : 0x2f7a62, i % 2 ? 'owner' : 'cloth').tube([[x + i * .04, y + .09, z + .08, .022, .01], [x + i * .075, y + .24 - Math.abs(i) * .025, z + .07, .026, .008], [x + i * .09, y + .29 - Math.abs(i) * .035, z + .06, .004]], { sides: 6 })
sash(m, body.hips)
}

export const spearman = (m) => {
const body = man(m, { hands: [[.32, 1.03, .2], [-.3, 1.18, .24]], elbows: [[1, -.3, -.6], [-1, -.7, -.4]], grips: [[0, 1, .1], [0, 1, 0]], tunic: 0x7a2a1e, trim: 0xd8b878, boots: 0x6a4a2c, hem: .6, sleeves: .45, face: { beard: m.stance ? .7 : .4, hair: 0x4a2c18 },
crown: (head) => {
const [x, y, z] = head
bowlHelmet(m, head, { colour: palette.bronze })
crest(m, [[x, y + .12, z + .075], [x, y + .158, z], [x, y + .12, z - .09], [x, y + .03, z - .135]], { high: .09, count: 260 })
} })
m.wrist('strike', [], () => spear(m, [-.3, .08, .24], [-.3, 2.46, .24], { head: .56, thick: 1.7, wood: 0x9a7446, metal: palette.steel }))
m.wrist('left', [], () => m.at([.36, 1.02, .28], { ry: .2 }, () => {
board(m, [0, 0, 0], { wide: .42, high: .82, round: .25, field: 0xffffff, rim: 0xd9c79c, curve: .12 })
m.paint(0xd8c79c, 'leather').tube([[0, -.36, .01, .03, .014], [0, -.1, .02, .03, .014], [0, .1, .02, .03, .014], [0, .36, .01, .03, .014]], { sides: 5 })
}))
sash(m, body.hips)
}

export const archer = (m) => {
const body = man(m, { feet: [[.13, .24], [-.15, -.2]], hands: [[.14, 1.34, .46], [-.2, 1.34, .08]], elbows: [[1, -.4, -.1], [-1, .1, -.7]], grips: [[0, 1, 0], [0, 1, 0]], arms: ['still', 'strike'], tunic: 0x55672e, trim: 0x2f3a1c, trousers: 0x6e5a40, boots: 0x74502f, hem: .66, sleeves: .5, face: { beard: .2 } })
bow(m, [.14, 1.34, .46], { dir: [-.15, 0, 1], size: .78, thick: 2, recurve: .16, draw: [-.17, 1.38, .1], colour: 0x8a552a })
quiver(m, [.04, .96, -.19], [-.27, 1.68, -.19])
const [x, y, z] = body.head
if (!hatted(m, body.head)) {
m.paint(0x6e4a2c, 'leather').loft([[x, y + .06, z - .03, .098, .112], [x, y + .11, z - .04, .07, .08], [x, y + .135, z - .05, .02, .024]], { sides: 20, caps: false })
m.paint(0xffffff, 'owner').tube([[x + .07, y + .1, z - .05, .02], [x + .11, y + .24, z - .14, .004]], { sides: 6 })
}
cloak(m, { left: add(body.shoulders[1], [-.02, -.01, -.11]), right: add(body.shoulders[0], [.02, -.01, -.11]), fall: .42, wide: .2, back: .12, wind: -.08, seed: 8 })
sash(m, body.hips)
}

export const mason = (m) => {
const body = man(m, { ...relaxed, hands: [[.27, .92, .12], [-.28, 1.3, .26]], elbows: [[1, -.3, -.6], [-1, -1, -.1]], arms: ['left', 'strike'], grips: [[0, 1, 0], [-.1, .8, -.6]], tunic: 0xb45a22, trim: 0x4a2c18, hem: .66, sleeves: .25, boots: 0x6a4a2c, face: { beard: m.stance === 1 ? 0 : .6, hair: 0x6a4020 },
crown: ([x, y, z]) => {
if (hatted(m, [x, y, z])) return
if (m.stance === 1) {
m.paint(0xffffff, 'owner').loft([[x, y + .048, z - .012, .102, .116], [x, y + .085, z - .014, .1, .112]], { sides: 16, caps: false })
return
}
m.paint(0xd8b060, 'matte').loft([[x, y + .058, z - .008, .17, .176], [x, y + .072, z - .008, .16, .166], [x, y + .084, z - .01, .108, .118], [x, y + .15, z - .016, .086, .094], [x, y + .175, z - .02, .02, .02]], { sides: 16 })
m.paint(0xffffff, 'owner').loft([[x, y + .086, z - .01, .114, .124], [x, y + .116, z - .012, .1, .11]], { sides: 16, caps: false })
} })
m.wrist('strike', [], () => {
m.paint(palette.wood, 'wood').tube([[-.27, 1.18, .36, .024], [-.31, 1.66, -.06, .024], [-.33, 1.84, -.22, .024]], { sides: 8 })
m.paint(0x9a7446, 'wood').tube([[-.33, 1.94, -.12, .055], [-.33, 1.84, -.22, .062], [-.33, 1.74, -.32, .055]], { sides: 10 })
for (const s of [1, -1]) m.paint(0x55504a, 'metal').tube([[-.33, 1.84 + s * .065, -.22 + s * .065, .064], [-.33, 1.84 + s * .09, -.22 + s * .09, .064]], { sides: 10, caps: false })
})
sash(m, body.hips)
m.paint(0x8a5a30, 'matte').sheet((u, v) => [(u - .5) * (.22 + .08 * v), 1.32 - v * .68, .15 + .02 * v + .012 * Math.sin(u * 7) * v], 6, 8)
}

export const pilgrim = (m) => {
const woman = m.stance === 1
const body = man(m, { ...relaxed, chest: [-.012, 1.3, .04], hands: [[.24, .96, .02], [-.3, 1.2, .3]], elbows: [[1, -.3, -.6], [-1, -.6, -.4]], arms: ['left', 'still'], tunic: woman ? 0x8a3626 : 0x4c5a2e, trim: 0xd8b878, hem: woman ? .24 : .5, sleeves: 1, boots: 0x6a4a2c,
face: woman ? { beard: 0, female: true, long: 1, hair: 0x8a4a22 } : { beard: .7, long: .3 },
crown: ([x, y, z]) => {
if (hatted(m, [x, y, z])) return
if (woman) {
m.paint(0xd8a040, 'matte').loft([[x, y + .04, z - .012, .106, .12], [x, y + .11, z - .022, .09, .104], [x, y + .14, z - .03, .03, .04]], { sides: 14 })
m.tube([[x, y + .05, z - .11, .05, .03], [x, y - .06, z - .15, .045, .02], [x, y - .16, z - .14, .008]], { sides: 7 })
} else {
m.paint(0xd8b060, 'matte').loft([[x, y + .058, z - .008, .185, .19], [x, y + .07, z - .008, .175, .18], [x, y + .08, z - .01, .105, .115], [x, y + .15, z - .016, .08, .088], [x, y + .17, z - .02, .02, .02]], { sides: 16 })
m.paint(0x6a3a22, 'matte').loft([[x, y + .082, z - .01, .108, .118], [x, y + .106, z - .012, .098, .108]], { sides: 16, caps: false })
}
} })
m.paint(palette.wood, 'wood').tube([[-.3, .03, .34, .024], [-.3, 1.66, .27, .03]], { sides: 8 })
m.paint(0x8a5a30, 'matte').ball([-.3, 1.72, .265], .06, .065, .06, { sides: 9, rings: 6 })
m.paint(0x74482a, 'matte').loft([[0, .98, -.22, .12, .09], [0, 1.2, -.28, .19, .15], [0, 1.4, -.23, .12, .1]], { sides: 12 })
m.paint(0xa8442c, 'matte').tube([[-.26, 1.5, -.2, .08], [.26, 1.5, -.2, .08]], { sides: 10 })
for (const x of [-.14, .14]) m.paint(0x3f2a1a, 'matte').tube([[x, 1.5, -.2, .086], [x + .03, 1.5, -.2, .086]], { sides: 10, caps: false })
m.paint(0x6a5030, 'matte').ball([.2, .92, -.16], .09, .1, .08, { sides: 9, rings: 6 })
cloak(m, { left: add(body.shoulders[1], [-.01, 0, -.08]), right: add(body.shoulders[0], [.01, 0, -.08]), fall: .5, wide: .22, back: .28, seed: 11, colour: woman ? 0x5a4a30 : 0x8a5a34 })
sash(m, body.hips)
}

const trot = [[[.05, .55], [.05, 0]], [[.1, .6], [.06, .12]], [[-.1, .56], [-.12, .04]], [[.04, .56], [.08, 0]]]
export const mounted = (m, { coat, mane, hands, spec, seat, crown }) => {
m.pivot = 1.12 * scale
m.wrist('still', horseLegs(m), () => horse(m, m.stance ? { coat: 0x4a3020, mane: 0x17100c, legs: trot, head: .12, neck: -.06 } : { coat, mane, legs: trot }))
const dress = m.dress
m.at([0, -.35, 0], { s: 1.22 }, () => {
rider(m, { hands, stout: 1.2, bold: !!crown, weave: crown ? 'matte' : 'cloth', skin: 0xa86c4a, face: { hair: 0x5a3a20, skin: 0xa86c4a, beard: .3 }, ...spec, ...dress && { skin: dress.skin, face: { hair: dress.hair, skin: dress.skin, beard: .3 } }, ...dress?.tunic && { tunic: dress.tunic, trim: dress.trim } })
if (crown) m.at([0, 2.32, .082], { s: 1.34 }, () => m.at([0, -1.7, -.082], {}, () => crown([0, 1.7, .082])))
m.at([0, .62, 0], {}, () => seat(m, [0, 1.67, .082], [[.175, 1.46, .05], [-.175, 1.46, .05]]))
})
}
export const riderCloak = (m, shoulders, seed) => cloak(m, { left: add(shoulders[1], [-.01, -.02, -.09]), right: add(shoulders[0], [.01, -.02, -.09]), fall: .5, wide: .28, back: .34, wind: -.1, seed })

export const horseman = (m) => mounted(m, {
coat: 0x7a421e, mane: 0x1c120a, hands: [[.16, 1.12, .34], [-.33, 1.18, .22]], spec: { tunic: 0x8a3420, trim: 0xd8b878, trousers: 0x3a2e22, sleeves: .4, grips: [[0, 1, 0], [0, .78, .62]] },
crown: (head) => {
const [x, y, z] = head
if (hatted(m, head)) return
bowlHelmet(m, head, { colour: palette.bronze })
crest(m, [[x, y + .12, z + .075], [x, y + .158, z], [x, y + .12, z - .09], [x, y + .03, z - .135]], { high: .09, count: 260 })
},
seat: (m, head, shoulders) => {
m.wrist('strike', [], () => spear(m, [-.34, .76, -.3], [-.32, 2.2, .86], { head: .34 }))
board(m, [.36, 1.14, .2], { wide: .6, high: .66, round: 1, field: 0xffffff, rim: 0xc8ae7c, boss: palette.bronze, ry: 1.2, curve: .1 })
riderCloak(m, shoulders, 4)
},
})

export const general = (m) => mounted(m, {
coat: 0xe8e2d4, mane: 0xb9ae98, hands: [[.16, 1.12, .34], [-.34, 1.55, .16]], spec: { tunic: 0x6d2f2a, trim: 0xf2c14e, sleeves: 1, boots: 0x17130f, grips: [[0, 1, 0], [0, 1, .15]] },
seat: (m, head, shoulders) => {
beam(m, [-.34, .9, .12], [-.34, 2.9, .2], .032, 0x4a331f)
m.paint(0xf2c14e, 'metal').ball([-.34, 2.96, .2], .09, .1, .09)
m.paint(0xffffff, 'owner').sheet((u, v) => [-.34 - u * .82, 2.84 - v * .56 - u * .08 * v, .2 - .1 * Math.sin(u * 3)], 6, 4, { two: .015 })
const [x, y, z] = head
m.paint(0x17130f, 'leather').loft([[x, y + .05, z, .15, .16], [x, y + .17, z, .1, .12], [x, y + .2, z, .02, .02]], { sides: 14 })
m.paint(0xffffff, 'owner').tube([[x, y + .16, z + .12, .05], [x, y + .34, z, .09], [x, y + .3, z - .22, .03]], { sides: 7 })
riderCloak(m, shoulders, 9)
},
})

export const knight = (m) => mounted(m, {
coat: 0x3c302a, mane: 0x14100c, hands: [[.16, 1.12, .34], [-.33, 1.18, .22]], spec: { tunic: 0xe4dac0, trim: 0x8a2f26, sleeves: 1, boots: 0x4a4e56, trousers: 0x5a5e66, grips: [[0, 1, 0], [0, .78, .62]] },
seat: (m, head, shoulders) => {
m.wrist('strike', [], () => spear(m, [-.34, .7, -.36], [-.32, 2.34, 1.0], { head: .36, wood: 0xcfc4a8, metal: palette.steel }))
bowlHelmet(m, head, { colour: palette.steel, peak: .07 })
m.paint(0xffffff, 'owner').tube([[head[0], head[1] + .2, head[2], .03], [head[0], head[1] + .3, head[2] - .05, .06], [head[0], head[1] + .24, head[2] - .24, .012]], { sides: 8 })
board(m, [.38, 1.16, .2], { wide: .52, high: .78, round: .6, field: 0xffffff, rim: palette.steel, boss: palette.steel, ry: 1.2, curve: .1 })
const drape = (u, v) => { const a = lerp(-2.05, 2.05, u), r = .34 + .012 * Math.sin(v * 19) * Math.abs(a); return [Math.sin(a) * r, .55 + Math.cos(a) * r * 1.08 - Math.max(0, Math.abs(a) - 1.3) * .12, lerp(-.66, .42, v)] }
m.paint(0xd6c496, 'cloth').sheet(drape, 30, 14)
for (const u of [.01, .99]) m.paint(0x8a2f26, 'cloth').tube(Array.from({ length: 9 }, (_, i) => [...drape(u, i / 8), .045]), { sides: 5, caps: false })
for (const v of [.02, .98]) m.paint(0x8a2f26, 'cloth').tube(Array.from({ length: 13 }, (_, i) => [...drape(i / 12, v), .035]), { sides: 5, caps: false })
},
})

export const horseArcher = (m) => mounted(m, {
coat: 0xb08250, mane: 0x3a2814, hands: [[.14, 1.36, .48], [-.18, 1.36, .1]], spec: { tunic: 0x2e5a52, trim: 0x5a4a28, sleeves: .6 },
seat: (m, [x, y, z]) => {
bow(m, [.14, 1.36, .48], { dir: [-.15, 0, 1], size: .62 })
quiver(m, [.12, 1.02, -.18], [-.16, 1.56, -.2])
if (!hatted(m, [x, y, z])) m.paint(0x8a3f2a, 'cloth').loft([[x, y + .04, z - .01, .11, .125], [x, y + .12, z - .02, .07, .08], [x, y + .24, z - .05, .012, .014]], { sides: 20, caps: false })
},
})

export const sakaArcher = (m) => mounted(m, {
coat: 0xc9bfae, mane: 0x4a4038, hands: [[.14, 1.36, .48], [-.18, 1.36, .1]], spec: { tunic: 0x7a3328, trim: 0xd0a648, sleeves: 1, boots: 0x5a3a22, trousers: 0x3f5a6e },
seat: (m, [x, y, z], shoulders) => {
bow(m, [.14, 1.36, .48], { dir: [-.15, 0, 1], size: .62 })
quiver(m, [.24, .86, -.14], [.26, 1.3, -.36])
m.paint(0xb98a4a, 'leather').loft([[x, y + .04, z - .01, .114, .128], [x, y + .16, z - .02, .072, .082], [x, y + .34, z - .09, .026, .03], [x, y + .4, z - .16, .006, .008]], { sides: 20 })
m.paint(0xffffff, 'owner').loft([[x, y + .05, z - .01, .12, .134], [x, y + .09, z - .012, .108, .122]], { sides: 20, caps: false })
riderCloak(m, shoulders, 3)
},
})

export const mamluk = (m) => mounted(m, {
coat: 0x2a2320, mane: 0x0e0b09, hands: [[.14, 1.12, .34], [-.34, 1.5, .26]], spec: { tunic: 0x2f6a5a, trim: 0xd0a648, sleeves: 1, boots: 0x7a2e22, trousers: 0xc9bda4, grips: [[0, 1, 0], [-.1, .9, .4]], face: { beard: .9, hair: 0x17100c } },
seat: (m, [x, y, z], shoulders) => {
m.wrist('strike', [], () => {
m.paint(palette.steel, 'metal').tube([[-.34, 1.54, .28, .02, .012], [-.36, 1.84, .34, .034, .012], [-.37, 2.1, .5, .04, .01], [-.38, 2.24, .72, .004]], { sides: 8 })
m.paint(palette.gold, 'metal').tube([[-.41, 1.53, .28, .022], [-.27, 1.53, .28, .022]], { sides: 8 })
})
board(m, [.37, 1.14, .24], { wide: .52, high: .52, round: 1, field: 0xffffff, rim: palette.steel, boss: palette.gold, ry: 1.15, curve: .12 })
m.paint(0xf2ecdc, 'cloth').loft([[x, y + .04, z, .116, .128], [x, y + .1, z, .142, .152], [x, y + .17, z, .11, .12], [x, y + .2, z, .05, .056]], { sides: 22 })
m.paint(palette.steel, 'metal').tube([[x, y + .19, z, .04], [x, y + .32, z, .004]], { sides: 8 })
riderCloak(m, shoulders, 14)
},
})

export const warElephant = (m, load) => {
const hide = 0x7d766e, dim = 0x6b655e
m.pivot = 1.3 * scale
const limbs = [[.34, .55, 'left'], [-.34, .55, 'right'], [.36, -.62, 'right'], [-.36, -.62, 'left']]
for (const [x, z, side] of limbs) m.wrist(side, [[side, [[x, 1.3, z], [x, .7, z + .03], [x, .06, z]].map((p) => m.point(p))]], () => {
m.paint(dim, 'leather').tube([[x, 1.36, z, .24], [x, .72, z + .03, .17], [x, .12, z, .16], [x, 0, z, .19]], { sides: 12 })
for (const t of [-.09, 0, .09]) m.paint(0xded3bc, 'wood').ball([x + t, .05, z + .17], .035, .045, .03, { sides: 6, rings: 4 })
})
m.paint(hide, 'leather').tube([[0, 1.5, -1.02, .12, .14], [0, 1.6, -.82, .45, .48], [0, 1.54, -.15, .52, .52], [0, 1.66, .5, .54, .56], [0, 1.66, .82, .34, .36]], { sides: 18 })
m.paint(dim, 'leather').tube([[0, 1.55, -1.02, .05], [0, 1.05, -1.18, .03], [0, .72, -1.16, .055]], { sides: 8 })
m.paint(hide, 'leather').tube([[0, 1.78, .7, .3, .3], [0, 1.96, 1.0, .34, .36], [0, 1.82, 1.24, .24, .26]], { sides: 16 })
m.paint(hide, 'leather').tube([[0, 1.78, 1.22, .18], [0, 1.3, 1.46, .13], [0, .8, 1.46, .09], [0, .46, 1.58, .07], [0, .5, 1.76, .05]], { sides: 12 })
for (const s of [1, -1]) {
m.paint(dim, 'leather').sheet((u, v) => [s * (.26 + .46 * Math.sin(u * Math.PI * .5)), 2.22 - v * .82 - .1 * u * u, .92 - .34 * u + .06 * v], 8, 10)
m.paint(0xf1e8d0, 'wood').tube([[s * .17, 1.6, 1.2, .07], [s * .24, 1.12, 1.5, .052], [s * .26, 1.02, 1.86, .032], [s * .22, 1.18, 2.08, .004]], { sides: 10 })
m.paint(0x14100c, 'leather').ball([s * .25, 1.98, 1.22], .035, .035, .035, { sides: 6, rings: 4 })
m.paint(0xffffff, 'owner').sheet((u, v) => [s * lerp(.12, .585, Math.sin(v * Math.PI * .5)), lerp(2.2, 1.18, v * v), lerp(-.62, .42, u)], 8, 8)
}
m.paint(palette.gold, 'metal').tube([[-.24, 2.14, 1.16, .03], [0, 2.26, 1.2, .045], [.24, 2.14, 1.16, .03]], { sides: 8 })
m.paint(palette.wood, 'wood').box([0, 2.08, -.16], .74, .34, .84, .02)
m.paint(0xffffff, 'owner').box([0, 2.34, -.16], .78, .09, .88, .02)
for (const x of [-.34, .34]) for (const z of [-.54, .22]) m.paint(palette.gold, 'metal').tube([[x, 2.4, z, .03], [x, 2.6, z, .04]], { sides: 6 })
if (load) return load(m)
m.at([0, 1.08, -.2], {}, () => {
rider(m, { hands: [[.2, 1.2, .34], [-.33, 1.46, .2]], stout: 1.2, skin: 0x9a6038, tunic: 0xd9c08a, trim: 0x8a3f2a, sleeves: .4, grips: [[0, 1, 0], [0, .8, .6]], face: { hair: 0x17100c, skin: 0x9a6038, beard: .5 } })
m.wrist('strike', [], () => spear(m, [-.34, .9, -.24], [-.32, 2.5, .9], { head: .34 }))
m.paint(0xffffff, 'owner').loft([[0, 1.72, .08, .12, .13], [0, 1.82, .08, .13, .14], [0, 1.9, .08, .05, .06]], { sides: 18 })
})
}

export const cavalry = (m) => mounted(m, {
coat: 0x4a2f20, mane: 0x14100c, hands: [[.14, 1.12, .34], [-.3, 1.42, .3]], spec: { tunic: 0x35476e, trim: 0xd0a648, sleeves: 1, boots: 0x241a12, trousers: 0xc9bda4, grips: [[0, 1, 0], [-.1, .9, .4]] },
seat: (m, [x, y, z], shoulders) => {
m.paint(0xf4f6fa, 'metal').tube([[-.3, 1.46, .32, .03], [-.34, 2.05, .42, .085, .022], [-.4, 2.5, .3, .08, .02], [-.44, 2.72, .1, .004]], { sides: 8 })
m.paint(0x2b3658, 'cloth').sheet((u, v) => { const a = lerp(-1.9, 1.9, u), r = .31; return [Math.sin(a) * r, .55 + Math.cos(a) * r * 1.08, lerp(-.56, -.2, v)] }, 22, 6)
m.paint(palette.gold, 'metal').tube([[-.36, 1.45, .32, .018], [-.24, 1.45, .32, .018]], { sides: 8 })
m.paint(0x1c1a18, 'leather').loft([[x, y + .05, z, .11, .125], [x, y + .25, z, .095, .11]], { sides: 22 })
m.paint(0xffffff, 'owner').tube([[x, y + .24, z + .06, .025], [x, y + .36, z + .05, .04], [x, y + .42, z + .02, .008]], { sides: 8 })
cloak(m, { left: add(shoulders[1], [-.01, -.02, -.09]), right: add(shoulders[0], [.01, -.02, -.09]), fall: .34, wide: .16, back: .2, wind: -.1, seed: 12 })
},
})

const horseLegs = (m) => [[.15, 1.12, .5], [-.15, 1.12, .5], [.17, 1.18, -.6], [-.17, 1.18, -.6]].map(([x, y, z], i) => { const [[kz, ky], [fz, fy]] = trot[i]; return [i === 0 || i === 3 ? 'left' : 'right', [[x, y - .2, z], [x * .92, ky, z + kz], [x * .9, fy + .05, z + fz + .04]].map((p) => m.point(p))] })
export const draught = (m, x, z, options) => m.at([x, 0, z], {}, () => { m.pivot = 1.12 * scale; m.wrist('still', horseLegs(m), () => horse(m, { legs: trot, saddle: null, ...options })) })
export const wheel = (m, x, y, z, r) => {
const rim = (at, k) => Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2; return [x, y + Math.sin(a) * at, z + Math.cos(a) * at, k, k] })
m.paint(0x4a331f, 'wood').tube(rim(r, .05), { sides: 6, caps: false })
m.paint(palette.iron, 'metal').tube(rim(r + .045, .018), { sides: 4, caps: false })
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; m.paint(palette.wood, 'wood').tube([[x, y, z, .03], [x, y + Math.sin(a) * r, z + Math.cos(a) * r, .026]], { sides: 5 }) }
m.paint(palette.bronze, 'metal').tube([[x - .08, y, z, .075], [x + .08, y, z, .075]], { sides: 10 })
}
export const beam = (m, from, to, r, colour = 0x7a5636) => m.paint(colour, 'wood').tube([[...from, r], [...to, r]], { sides: 6 })

export const wagon = (m) => {
m.at([0, 0, 1.15], { s: 1.04 }, () => ox(m, { coat: 0xb8743c, patch: 0xcf9860, face: 0xc08048, seed: 2.1, hitched: true }))
for (const x of [-.4, .4]) beam(m, [x, .78, -.2], [x * 1.05, 1.34, 1.72], .04)
beam(m, [-.5, 1.46, 1.75], [.5, 1.46, 1.75], .07, 0x5a3a20)
for (const x of [-.36, .36]) beam(m, [x, 1.46, 1.75], [x * .8, 1.02, 1.75], .03, 0x5a3a20)
for (const z of [-.3, -1.3]) { beam(m, [-.6, .45, z], [.6, .45, z], .04, 0x4a331f); for (const x of [-.62, .62]) wheel(m, x, .45, z, .4) }
m.paint(0x7a5636, 'wood').box([0, .66, -.75], .96, .12, 1.75)
for (const x of [-.49, .49]) for (const y of [.8, .93]) beam(m, [x, y, -1.62], [x, y, .12], .055, y > .9 ? 0x8a6540 : 0x6a4a2e)
for (const z of [-1.62, .12]) beam(m, [-.49, .84, z], [.49, .84, z], .07)
const hoop = (u, v) => { const a = lerp(-1.62, 1.62, u), swell = 1 + .055 * Math.cos(v * Math.PI * 8); return [Math.sin(a) * .5 * swell, .96 + Math.cos(a) * .66 * swell, lerp(-1.52, -.02, v)] }
m.paint(0xb48c58, 'matte').sheet(hoop, 18, 16)
for (const u of [.02, .98]) m.paint(0xffffff, 'owner').tube(Array.from({ length: 9 }, (_, i) => { const [x, y, z] = hoop(u, i / 8); return [x * 1.03, y, z, .055] }), { sides: 6 })
for (let k = 0; k < 5; k++) m.paint(0x6a4a2e, 'wood').tube(Array.from({ length: 9 }, (_, i) => { const [x, y, z] = hoop(i / 8, k / 4); return [x * 1.015, y + .004, z, .022] }), { sides: 4, caps: false })
m.paint(palette.leather, 'leather').loft([[.2, .72, -1.82, .17, .14], [.2, .94, -1.82, .19, .16], [.2, 1.08, -1.82, .07, .07]], { sides: 12 })
m.paint(0x8a5a34, 'wood').loft([[-.24, .7, -1.82, .15, .15], [-.24, .88, -1.82, .19, .19], [-.24, 1.06, -1.82, .15, .15]], { sides: 12 })
}

export const aboard = { sandals: false, boots: 0x6e4a2c, skin: 0xa86c4a, stout: 1.3, hem: .6 }

export const chariot = (m) => {
draught(m, .34, .78, { coat: 0x9a6a3c, mane: 0x2a1c10, seed: 3 })
draught(m, -.34, .78, { coat: 0x6a4428, mane: 0x140e0a, seed: 5 })
beam(m, [0, .56, -.7], [0, 1.16, 1.15], .04)
beam(m, [-.44, 1.3, 1.06], [.44, 1.3, 1.06], .042, 0x4a331f)
beam(m, [-.75, .5, -1.1], [.75, .5, -1.1], .045, 0x4a331f)
for (const x of [-.72, .72]) wheel(m, x, .5, -1.1, .45)
m.paint(0x6a4a2e, 'wood').box([0, .6, -1.08], 1.04, .1, .92)
const front = (u, v) => { const a = lerp(-2, 2, u); return [Math.sin(a) * .56, .62 + v * (.42 + .2 * Math.cos(a * .8)), -1.08 + Math.cos(a) * .52] }
m.paint(0xffffff, 'owner').sheet(front, 26, 6)
for (const v of [0, 1]) m.paint(palette.bronze, 'metal').tube(Array.from({ length: 21 }, (_, i) => [...front(i / 20, v), .036]), { sides: 6 })
m.paint(palette.gold, 'metal').tube([[0, .84, -.56, .14, .14], [0, .84, -.5, .02, .02]], { sides: 14 })
m.at([.22, .62, -.92], {}, () => {
figure(m, { ...aboard, hands: [[.14, 1.12, .42], [-.1, 1.12, .42]], tunic: 0xcbb48c, trim: 0x5a4028, face: { beard: .5, skin: 0xa86c4a, hair: 0x5a3a20 } })
bowlHelmet(m, [0, 1.69, .03], { colour: palette.bronze })
})
m.at([-.26, .62, -1.22], {}, () => {
figure(m, { ...aboard, hands: [[.14, 1.36, .46], [-.2, 1.34, .08]], grips: [[0, 1, 0], [0, 1, 0]], tunic: 0x76804a, trim: 0x3e4424, face: { beard: .2, skin: 0xa86c4a, hair: 0x2a1c10 } })
bow(m, [.14, 1.36, .46], { dir: [-.15, 0, 1], size: .62 })
quiver(m, [.02, 1.02, -.17], [-.2, 1.52, -.17])
bowlHelmet(m, [0, 1.69, .03], { colour: palette.bronze })
})
for (const x of [-.34, .34]) m.paint(palette.darkLeather, 'leather').tube([[x * .4 + .22 * .5, 1.72, -.5, .012], [x, 1.56, .5, .012], [x, 1.6, 1.3, .012]], { sides: 4 })
}

export const catapult = (m) => {
for (const x of [-.44, .44]) beam(m, [x, .5, -1.2], [x, .5, 1.15], .09, 0x6a4a2e)
for (const z of [-1.1, .3, 1.05]) beam(m, [-.5, .52, z], [.5, .52, z], .075)
for (const z of [-.82, .8]) { beam(m, [-.68, .38, z], [.68, .38, z], .055, 0x4a331f); for (const x of [-.66, .66]) wheel(m, x, .38, z, .33) }
for (const x of [-.42, .42]) { beam(m, [x, .52, .36], [x * .82, 1.6, .3], .075); beam(m, [x, .52, 1.08], [x * .82, 1.42, .36], .055) }
beam(m, [-.46, 1.56, .3], [.46, 1.56, .3], .085, 0x4a331f)
m.paint(0xc8ae7c, 'cloth').tube([[-.4, .66, -.02, .13], [.4, .66, -.02, .13]], { sides: 12 })
for (const x of [-.2, -.07, .07, .2]) m.paint(0x8a7450, 'cloth').tube([[x - .03, .66, -.02, .145], [x + .03, .66, -.02, .145]], { sides: 12, caps: false })
m.hinge = .68 * scale
m.wrist('strike', [], () => {
beam(m, [0, .68, .02], [0, 1.68, -1.2], .075, 0x9a7446)
m.paint(palette.darkLeather, 'leather').loft([[0, 1.66, -1.24, .1, .1], [0, 1.72, -1.27, .24, .24], [0, 1.82, -1.3, .26, .26]], { sides: 14, caps: false })
m.paint(0x928a7c, 'stone').ball([0, 1.86, -1.29], .21, .19, .21)
})
for (const [x, z] of [[.2, -.86], [-.18, -.92], [.02, -.62]]) m.paint(0x928a7c, 'stone').ball([x, .72, z], .17, .15, .17)
m.paint(palette.darkLeather, 'leather').tube([[0, 1.35, -.82, .018], [0, .58, -1.1, .018]], { sides: 4 })
for (const x of [-.5, .5]) m.paint(0xffffff, 'owner').sheet((u, v) => [x, 1.5 - v * .52 - .1 * v * Math.abs(u - .5) * 2, .36 + (u - .5) * .42 + v * .02], 8, 10)
}

export const crew = (m) => {
const body = man(m, { hips: [0, .94, -.04], chest: [0, 1.3, .03], hands: [[.2, 1.12, .42], [-.3, .9, .14]], elbows: [[1, -.6, -.2], [-1, -.2, -.6]], arms: ['left', 'strike'], stout: 1.08, width: 1, tunic: 0x6a3a22, trim: 0xffffff, trousers: 0x8a8272, boots: 0x3f3022, hem: .72, sleeves: .25 }), [x, y, z] = body.head
m.paint(palette.wood, 'wood').tube([[.2, .62, .5, .028], [.2, 1.5, .34, .028]], { sides: 8 })
m.paint(0x4a4742, 'metal').tube([[.2, 1.5, .24, .075], [.2, 1.5, .47, .075]], { sides: 10 })
if (!hatted(m, body.head)) m.paint(0xffffff, 'owner').loft([[x, y + .05, z - .006, .108, .118], [x, y + .11, z - .012, .084, .092], [x, y + .14, z - .016, .03, .034]], { sides: 20 })
sash(m, body.hips)
}

export const ranger = (m) => {
const body = man(m, { hands: [[.3, 1.1, .24], [-.27, .94, .08]], elbows: [[1, -.5, -.5], [-1, -.3, -.6]], arms: ['still', 'left'], tunic: 0x6a4a1c, trim: 0xc8a060, trousers: 0x4a3a28, boots: 0x6a4a2c, hem: .6, sleeves: .8, face: { beard: .45, hair: 0x8a5424 },
crown: ([x, y, z]) => {
m.paint(0x3e5a2c, 'matte').sheet((u, v) => { const a = lerp(.75, 6.283 - .75, u), k = Math.cos(v * Math.PI / 2); return [x + Math.sin(a) * (.122 + .012 * (1 - v)) * k, y - .085 * (1 - v) * (1 - v) + .15 * Math.sin(v * Math.PI / 2), z - .014 + Math.cos(a) * .135 * k - .05 * v * v] }, 18, 9)
m.tube([[x, y + .13, z - .07, .07], [x, y + .1, z - .16, .045], [x, y, z - .2, .006]], { sides: 8 })
m.tube([[x - .092, y + .02, z + .08, .012], [x - .07, y + .105, z + .085, .016], [x, y + .132, z + .09, .018], [x + .07, y + .105, z + .085, .016], [x + .092, y + .02, z + .08, .012]], { sides: 6 })
} })
m.paint(palette.wood, 'wood').tube([[.31, .04, .3, .03], [.29, 2.02, .22, .036]], { sides: 8 })
m.paint(palette.darkLeather, 'leather').tube([[.292, 1.9, .226, .048], [.291, 1.98, .223, .048]], { sides: 8 })
m.paint(palette.steel, 'metal').tube([[.29, 2.0, .22, .03], [.289, 2.08, .217, .085, .028], [.287, 2.3, .208, .004]], { sides: 8 })
m.paint(0xffffff, 'owner').sheet((u, v) => [.3 + u * .26 * (1 - v * .3), 1.94 - v * .16 - u * .07, .22 + .03 * Math.sin(u * 7)], 6, 4)
cloak(m, { left: add(body.shoulders[1], [-.02, -.01, -.1]), right: add(body.shoulders[0], [.02, -.01, -.1]), fall: .62, wide: .27, back: .24, wind: -.12, seed: 13, colour: 0x3e5a2c })
quiver(m, [.02, 1.02, -.24], [-.22, 1.56, -.24])
m.paint(0x9a6a3a, 'matte').ball([.2, .93, .08], .075, .095, .07, { sides: 9, rings: 6 })
m.paint(0x8a5a34, 'matte').tube([[-.2, 1.44, .1, .02], [.04, 1.2, .16, .02], [.19, .99, .1, .02]], { sides: 6 })
sash(m, body.hips)
}

export const hound = (m) => {
const coat = rgb(0xa86430), pale = rgb(0xe4cc9c), dark = rgb(0x4a2c18)
const skin = (colour) => m.tint(colour ?? coat, 'matte')
skin().tube([[0, .68, -.52, .12, .13], [0, .68, -.36, .2, .21], [0, .62, -.08, .16, .17], [0, .66, .2, .22, .27], [0, .72, .38, .15, .18]], { sides: 14, colour: (p) => p[1] < .56 ? pale : coat })
skin().tube([[0, .74, .28, .15, .17], [0, .96, .48, .11, .13], [0, 1.08, .56, .1, .11]], { sides: 11 })
skin().ball([0, 1.13, .6], .155, .145, .15, { sides: 12, rings: 9 })
skin(pale).tube([[0, 1.09, .68, .09, .085], [0, 1.06, .82, .072, .066], [0, 1.05, .9, .05, .044]], { sides: 11 })
skin(dark).ball([0, 1.085, .925], .05, .042, .04, { sides: 8, rings: 6 })
m.paint(0xc85a50, 'matte').tube([[0, .995, .8, .032, .012], [0, .94, .88, .034, .01], [0, .9, .89, .01]], { sides: 6 })
for (const s of [-1, 1]) {
skin(dark).ball([s * .08, 1.17, .725], .028, .03, .024, { sides: 7, rings: 5 })
skin(mul(coat, .45)).tube([[s * .11, 1.23, .58, .055, .03], [s * .2, 1.19, .57, .08, .032], [s * .235, 1.04, .6, .06, .022], [s * .23, .97, .62, .012]], { sides: 8 })
}
skin().tube([[0, .76, -.54, .075], [0, .98, -.72, .065], [0, 1.18, -.68, .05]], { sides: 8 })
skin(pale).tube([[0, 1.18, -.68, .05], [0, 1.26, -.58, .035], [0, 1.24, -.5, .008]], { sides: 8 })
m.paint(0xffffff, 'owner').tube([[0, .86, .4, .135, .16], [0, .93, .45, .124, .148]], { sides: 12, caps: false })
m.pivot = .6 * scale
for (const [x, z, part] of [[.12, .27, 'left'], [-.12, .27, 'right'], [.12, -.38, 'right'], [-.12, -.38, 'left']]) m.wrist(part, [], () => {
const hind = z < 0
skin().tube([[x, .66, z, .09, .13], [x * 1.05, .34, z + (hind ? -.12 : .01), .056, .064], [x * 1.05, .11, z + (hind ? -.03 : 0), .044, .046]], { sides: 9 })
skin(pale).tube([[x * 1.05, .12, z + (hind ? -.03 : 0), .048], [x * 1.05, .035, z + (hind ? .01 : .05), .065, .05]], { sides: 8 })
})
}

export const owned = (m, body, seed, fall = .55) => { cloak(m, { left: add(body.shoulders[1], [-.01, -.02, -.09]), right: add(body.shoulders[0], [.01, -.02, -.09]), fall, wide: .25, back: .18, seed }); sash(m, body.hips) }
