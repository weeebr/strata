import { palette, spear } from './people.js'
import { board, mantle, bow, quiver, sword } from './gear.js'
import { man, sash } from './figures-base.js'
import { mounted, riderCloak, owned } from './figures-people.js'
import { firearm } from './figures-ranks.js'
import { eyes } from './figures-beasts.js'

export const musketman = (m) => {
  const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x424b62, trim: 0xc9bda4, trousers: 0xc9bda4, boots: 0x241a12, sleeves: 1, hem: .52, face: { beard: .2 } }), [x, y, z] = body.head
  firearm(m, .95, palette.iron)
  m.paint(0x221a14, 'leather').loft([[x, y + .07, z, .175, .165], [x, y + .095, z, .165, .155], [x, y + .1, z, .1, .11], [x, y + .19, z, .085, .092]], { sides: 3, caps: true, turn: Math.PI / 2 })
  m.paint(0xffffff, 'owner').tube([[x + .09, y + .1, z + .04, .025], [x + .1, y + .24, z - .02, .032], [x + .09, y + .3, z - .1, .006]], { sides: 6 })
  owned(m, body, 15, .42)
}

export const janissary = (m) => {
  const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x9c2f2a, trim: 0xd0a648, trousers: 0x2f4a6e, boots: 0xc9912e, sleeves: 1, hem: .4, face: { beard: .5 } }), [x, y, z] = body.head
  firearm(m, 1.05, palette.iron)
  m.paint(palette.gold, 'metal').tube([[x, y + .055, z, .108], [x, y + .11, z, .1]], { sides: 16, caps: false })
  m.paint(0xf2eee2, 'cloth').tube([[x, y + .1, z, .096, .09], [x, y + .28, z - .01, .084, .07], [x, y + .34, z - .06, .06, .052], [x, y + .3, z - .16, .048, .036], [x, y + .08, z - .2, .056, .022], [x, y - .08, z - .2, .044, .012]], { sides: 14 })
  owned(m, body, 21, .2)
}

export const gardeImperiale = (m) => {
  const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x243466, trim: 0xf1ede0, trousers: 0xf1ede0, boots: 0x171310, sleeves: 1, hem: .52, sandals: false, face: { beard: .3 } }), [x, y, z] = body.head
  firearm(m, .95, palette.iron)
  m.paint(0x15110e, 'fur').loft([[x, y + .065, z, .112, .12], [x, y + .17, z, .145, .15], [x, y + .28, z, .125, .13], [x, y + .34, z, .05, .055]], { sides: 18 })
  m.paint(palette.gold, 'metal').tube([[x, y + .09, z + .128, .032, .012], [x, y + .15, z + .148, .026, .012]], { sides: 8 })
  m.paint(0xc22c24, 'cloth').tube([[x + .12, y + .22, z, .02], [x + .14, y + .34, z, .034], [x + .13, y + .43, z - .02, .008]], { sides: 7 })
  for (const s of [1, -1]) m.paint(0xc22c24, 'cloth').loft([[body.shoulders[s > 0 ? 0 : 1][0], body.shoulders[s > 0 ? 0 : 1][1] + .02, body.shoulders[s > 0 ? 0 : 1][2], .075, .065], [body.shoulders[s > 0 ? 0 : 1][0], body.shoulders[s > 0 ? 0 : 1][1] + .06, body.shoulders[s > 0 ? 0 : 1][2], .055, .05]], { sides: 10 })
  owned(m, body, 23, .18)
}

export const pitati = (m) => {
  const body = man(m, { feet: [[.13, .24], [-.15, -.2]], hands: [[.14, 1.34, .46], [-.2, 1.34, .08]], elbows: [[1, -.4, -.1], [-1, .1, -.7]], grips: [[0, 1, 0], [0, 1, 0]], arms: ['still', 'strike'], skin: 0x5e3822, tunic: 0xf0e6cc, trim: 0xd0a648, trousers: 0x5e3822, boots: 0x74502f, hem: .66, sleeves: .1, face: { beard: 0, hair: 0x120c08 } }), [x, y, z] = body.head
  bow(m, [.14, 1.34, .46], { dir: [-.12, 0, 1], size: .95 })
  quiver(m, [.02, 1.02, -.17], [-.2, 1.52, -.17])
  m.paint(0xffffff, 'owner').tube([[x, y + .048, z, .108, .11], [x, y + .082, z, .1, .104]], { sides: 18, caps: false })
  m.paint(0xf4f0e2, 'cloth').tube([[x - .02, y + .08, z - .08, .016, .006], [x - .04, y + .22, z - .13, .03, .008], [x - .06, y + .31, z - .19, .006, .004]], { sides: 6 })
  m.paint(palette.gold, 'metal').tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [Math.sin(a) * .115, 1.42 - Math.max(0, Math.cos(a)) * .075, Math.cos(a) * .11, .016, .014] }), { sides: 5, caps: false })
  sash(m, body.hips)
}

export const llanero = (m) => mounted(m, {
  coat: 0xb59a74, mane: 0x3a2a18, hands: [[.16, 1.12, .34], [-.33, 1.18, .22]], spec: { tunic: 0xe8ddc4, trim: 0x8a6a42, sleeves: 1, boots: 0x6e4a2c, trousers: 0x6e5a40, grips: [[0, 1, 0], [0, .78, .62]] },
  seat: (m, [x, y, z], shoulders) => {
    m.wrist('strike', [], () => spear(m, [-.34, .7, -.4], [-.32, 2.3, 1.02], { head: .26, wood: 0x8a6a42, metal: palette.steel }))
    m.paint(0xd9b96a, 'cloth').loft([[x, y + .055, z, .22, .22], [x, y + .075, z, .2, .2], [x, y + .085, z, .11, .115], [x, y + .17, z, .085, .09], [x, y + .185, z, .02, .02]], { sides: 22 })
    m.paint(0x6a2f22, 'cloth').tube([[x, y + .088, z, .112, .117], [x, y + .115, z, .104, .109]], { sides: 20, caps: false })
    m.paint(0xffffff, 'owner').loft([[0, 1.08, .07, .3, .2], [0, 1.24, .08, .26, .17], [0, 1.4, .085, .13, .1]], { sides: 26, caps: false })
    riderCloak(m, shoulders, 14)
  },
})

export const eagleWarrior = (m) => {
  const body = man(m, { hands: [[.33, 1.02, .24], [-.3, 1.34, .26]], elbows: [[1, -.3, -.6], [-1, -1, -.1]], grips: [[0, 1, .1], [-.1, .8, -.55]], tunic: 0xd8c9a4, trim: 0x2e8f7a, trousers: 0xa86c4a, boots: 0x74502f, hem: .6, sleeves: .2, face: { beard: 0, hair: 0x120c08 } }), [x, y, z] = body.head
  m.wrist('strike', [], () => {
    m.paint(0x8a5a30, 'wood').tube([[-.29, 1.2, .37, .026], [-.3, 1.42, .2, .03], [-.31, 1.86, -.1, .06, .02], [-.315, 1.94, -.16, .02, .01]], { sides: 8 })
    for (let k = 0; k < 4; k++) for (const s of [1, -1]) m.paint(0x14121a, 'metal').tube([[-.308 + s * .045, 1.56 + k * .085, .11 - k * .058, .02], [-.308 + s * .09, 1.585 + k * .085, .1 - k * .058, .002]], { sides: 4 })
  })
  m.wrist('left', [], () => m.at([.37, .98, .3], { ry: .16 }, () => {
    board(m, [0, 0, 0], { wide: .54, high: .54, round: 1, field: 0xffffff, rim: 0xd0a648, boss: palette.gold, curve: .09 })
    for (let k = -3; k <= 3; k++) m.paint(k % 2 ? 0x2e8f7a : 0xc8452c, 'cloth').tube([[k * .06, -.25, 0, .028, .012], [k * .08, -.45, .01, .006]], { sides: 5 })
  }))
  m.paint(0x7a4e22, 'fur').loft([[x, y + .02, z - .03, .125, .128], [x, y + .1, z - .02, .128, .14], [x, y + .17, z, .09, .105], [x, y + .2, z + .01, .02, .02]], { sides: 18, caps: false })
  m.paint(0xf0c23a, 'metal').tube([[x, y + .13, z + .11, .062, .045], [x, y + .11, z + .2, .038, .03], [x, y + .055, z + .23, .006]], { sides: 8 })
  eyes(m, .07, y + .145, z + .11, .022)
  for (let k = -3; k <= 3; k++) m.paint(k % 2 ? 0xc8452c : 0x2e8f7a, 'cloth').tube([[x + k * .038, y + .17, z - .06, .024, .008], [x + k * .075, y + .34 - Math.abs(k) * .02, z - .14, .01, .004]], { sides: 5 })
  mantle(m, body.shoulders, { fur: 0x8a5c28, count: 300 })
  sash(m, body.hips)
}

export const immortal = (m) => {
  const body = man(m, { hands: [[.3, 1.05, .2], [-.3, 1.16, .26]], elbows: [[1, -.3, -.6], [-1, -.7, -.4]], grips: [[0, 1, 0], [0, 1, 0]], tunic: 0x6a2c5e, trim: 0xe0b44a, trousers: 0x2f5a6e, boots: 0xc9912e, hem: .24, sleeves: 1, face: { beard: .9, long: .5, hair: 0x14100c } }), [x, y, z] = body.head
  m.wrist('strike', [], () => { spear(m, [-.3, .14, .26], [-.3, 2.18, .26], { head: .26, butt: false, metal: palette.steel }); m.paint(palette.gold, 'metal').ball([-.3, .12, .26], .055, .06, .055) })
  m.wrist('left', [], () => board(m, [.36, 1.02, .29], { wide: .46, high: .92, round: .55, field: 0xffffff, rim: 0xe0b44a, boss: palette.bronze, ry: .2, curve: .1 }))
  m.paint(0xe0b44a, 'cloth').loft([[x, y + .045, z - .008, .112, .122], [x, y + .11, z - .012, .108, .116], [x, y + .175, z - .02, .08, .085], [x, y + .185, z - .022, .012, .012]], { sides: 18 })
  m.paint(0xffffff, 'owner').tube([[x, y + .06, z - .006, .116, .127], [x, y + .085, z - .008, .114, .124]], { sides: 18, caps: false })
  bow(m, [.1, 1.22, -.22], { dir: [0, 0, -1], up: [1, .5, 0], size: .55 })
  quiver(m, [.02, 1.02, -.19], [-.2, 1.52, -.19])
  sash(m, body.hips)
}

export const samurai = (m) => {
  const body = man(m, { feet: [[.17, .2], [-.18, -.18]], hands: [[-.05, 1.14, .4], [-.16, 1.08, .34]], elbows: [[1, -.6, -.3], [-1, -.6, -.3]], grips: [[-.2, .9, .4], [-.2, .9, .4]], arms: ['strike', 'strike'], tunic: 0x8c2420, trim: 0xd0a648, trousers: 0x24262e, boots: 0x14100c, hem: .6, sleeves: .7, face: { beard: .15, hair: 0x0e0a08 } }), [x, y, z] = body.head
  m.wrist('strike', [], () => sword(m, [-.14, 1.1, .36], [-.2, .9, .42], { long: .95 }))
  m.paint(0x17151a, 'metal').loft([[x, y + .045, z, .124, .134], [x, y + .115, z, .122, .132], [x, y + .18, z, .075, .08], [x, y + .195, z, .012, .012]], { sides: 18 })
  m.paint(0x8c2420, 'metal').tube([[x, y + .07, z - .02, .132, .142], [x, y - .06, z - .06, .172, .165]], { sides: 18, caps: false })
  for (const s of [1, -1]) m.paint(palette.gold, 'metal').tube([[x + s * .03, y + .12, z + .13, .026, .01], [x + s * .11, y + .2, z + .14, .016, .006], [x + s * .14, y + .31, z + .13, .004]], { sides: 6 })
  for (const s of [0, 1]) { const [sx, sy, sz] = body.shoulders[s]; for (let k = 0; k < 3; k++) m.paint(k % 2 ? 0x17151a : 0x8c2420, 'metal').box([sx + (s ? -1 : 1) * (.04 + k * .022), sy - .03 - k * .07, sz], .09, .06, .2, .02) }
  m.paint(palette.wood, 'wood').tube([[.08, 1.05, -.2, .014], [.08, 2.22, -.24, .014]], { sides: 5 })
  m.paint(0xffffff, 'owner').sheet((u, v) => [.09 + u * .27, 2.2 - v * .62, -.24 + .02 * Math.sin(u * 5)], 6, 10)
  m.paint(0x14100c, 'leather').tube([[.16, .99, .06, .024], [.24, .86, -.4, .02]], { sides: 6 })
  sash(m, body.hips)
}

export const solidWheel = (m, x, y, z, r) => {
  for (const s of [-.045, .045]) m.paint(0x8a6238, 'wood').sheet((u, v) => [x + s, y + Math.sin(u * Math.PI * 2 * Math.sign(s)) * r * v, z + Math.cos(u * Math.PI * 2) * r * v], 20, 2)
  m.paint(palette.darkLeather, 'leather').tube(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [x, y + Math.sin(a) * r, z + Math.cos(a) * r, .055, .055] }), { sides: 6, caps: false })
  m.paint(palette.bronze, 'metal').tube([[x - .08, y, z, .07], [x + .08, y, z, .07]], { sides: 10 })
}
