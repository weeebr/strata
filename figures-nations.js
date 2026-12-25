import { add, lerp } from './kit.js'
import { palette, wrap, cloak, spear, bowlHelmet, roundShield, crest } from './people.js'
import { board, bow, quiver, sword, axe, kettle } from './gear.js'
import { man, sash, mounted, riderCloak, firearm, owned } from './figures.js'

export const hypaspist = (m) => {
  const body = man(m, { feet: [[.17, .24], [-.16, -.2]], hands: [[.3, 1.12, .27], [-.3, 1.3, .12]], elbows: [[1, -.3, -.6], [-1, -.5, -.4]], grips: [[0, 1, .1], [-.1, .5, .85]], tunic: 0x8a3c30, trim: 0xcdbd9c, sleeves: .3, hem: .6, face: { beard: .2 } }), [x, y, z] = body.head
  m.paint(0xe6dcc2, 'cloth').loft([[0, 1.0, .012, .165, .128], [0, 1.22, .02, .172, .132], [0, 1.42, .015, .188, .124], [0, 1.47, .006, .14, .095]], { sides: 24, caps: false })
  for (let i = -3; i <= 3; i++) m.paint(0xd8ccae, 'leather').tube([[i * .045, 1.02, .132 - Math.abs(i) * .012, .022], [i * .06, .83, .16 - Math.abs(i) * .016, .02]], { sides: 6 })
  m.wrist('strike', [], () => sword(m, [-.3, 1.3, .12], [-.1, .5, .85], { long: .56, metal: palette.steel }))
  m.wrist('left', [], () => {
    roundShield(m, [.34, 1.14, .32], { ry: .3, r: .35, face: palette.bronze, field: 0xffffff })
    m.paint(0xe8d9a8, 'metal')
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; m.tube([[.357, 1.14, .395, .022], [.357 + Math.cos(a) * .2 * .955, 1.14 + Math.sin(a) * .2, .395 - Math.cos(a) * .2 * .295, .003]], { sides: 5 }) }
  })
  bowlHelmet(m, body.head, { colour: palette.bronze, peak: .09 })
  crest(m, [[x, y + .14, z + .1], [x, y + .22, z + .02], [x, y + .18, z - .1], [x, y + .05, z - .17]], { high: .1 })
  cloak(m, { left: add(body.shoulders[1], [-.01, -.02, -.09]), right: add(body.shoulders[0], [.01, -.02, -.09]), fall: .5, wide: .22, back: .2, seed: 17 })
  sash(m, body.hips)
}

export const ngao = (m) => {
  const skin = 0x5c3521, body = man(m, { feet: [[.18, .2], [-.18, -.16]], hands: [[.29, 1.05, .3], [-.36, 1.34, .14]], elbows: [[1, -.3, -.5], [-1, -.5, -.4]], grips: [[0, 1, 0], [-.2, .9, .35]], skin, tunic: skin, sleeves: 0, hem: .9, sandals: false, straps: false, face: { beard: .5, hair: 0x120c08 } }), [x, y, z] = body.head
  wrap(m, { hips: body.hips, top: () => body.hips[1] + .1, bottom: (a) => .55 + .025 * Math.sin(a * 13), colour: 0xc9a060, edge: 0x5a3a20, out: 1.2, seed: 5 })
  m.paint(0xffffff, 'owner').tube([[.13, 1.45, .06, .03], [0, 1.24, .17, .034], [-.15, 1.02, .08, .032]], { sides: 8 })
  m.wrist('strike', [], () => sword(m, [-.36, 1.34, .14], [-.2, .9, .35], { long: .6, metal: palette.iron }))
  m.wrist('left', [], () => {
    board(m, [.3, .92, .36], { wide: .5, high: 1.22, round: 1, field: 0x8a5a30, rim: 0x3a2616, boss: 0x3a2616, ry: .18, curve: .1 })
    m.paint(0xffffff, 'owner').tube([[.33, 1.5, .44, .022], [.33, .36, .44, .022]], { sides: 6 })
    for (const [high, wide] of [[1.22, .17], [.92, .21], [.62, .17]]) m.paint(0xe6d6ae, 'cloth').tube([[.33 - wide, high - .07, .42, .016], [.33, high + .07, .47, .016], [.33 + wide, high - .07, .4, .016]], { sides: 5 })
  })
  m.paint(0xd9c48e, 'cloth').loft([[x, y + .05, z - .01, .108, .12], [x, y + .11, z - .012, .1, .11], [x, y + .17, z - .015, .075, .082]], { sides: 18 })
  m.paint(0x6a3a22, 'cloth').loft([[x, y + .085, z - .011, .11, .121], [x, y + .105, z - .012, .108, .118]], { sides: 18, caps: false })
}

export const mandekalu = (m) => mounted(m, {
  coat: 0xcbb99a, mane: 0x4a3a28, hands: [[.16, 1.12, .34], [-.33, 1.22, .2]], spec: { tunic: 0xe4dac0, trim: 0x2f4a6e, trousers: 0x2f4a6e, sleeves: .95, boots: 0x7a3b2a, stout: 1.34, skin: 0x5c3521, face: { skin: 0x5c3521, hair: 0x120c08, beard: .5 }, grips: [[0, 1, 0], [0, .8, .6]] },
  seat: (m, head, shoulders) => {
    const [x, y, z] = head
    m.wrist('strike', [], () => spear(m, [-.34, .72, -.34], [-.32, 2.36, .98], { head: .3, metal: palette.iron }))
    m.paint(0xece6d4, 'cloth').loft([[x, y + .05, z - .006, .116, .128], [x, y + .11, z - .01, .128, .136], [x, y + .17, z - .016, .1, .11], [x, y + .21, z - .02, .03, .034]], { sides: 20 })
    m.paint(0xffffff, 'owner').loft([[x, y + .07, z - .007, .124, .135], [x, y + .1, z - .009, .132, .141]], { sides: 20, caps: false })
    m.paint(0xece6d4, 'cloth').tube([[x - .09, y + .06, z - .05, .03], [x - .1, y - .14, z - .1, .04], [x - .07, y - .32, z - .14, .012]], { sides: 8 })
    roundShield(m, [.37, 1.12, .18], { ry: 1.25, r: .3, face: 0x7a4a26, field: 0xffffff, rim: 0x3a2616 })
    m.paint(0xffffff, 'owner').sheet((u, v) => { const a = lerp(-2.3, 2.3, u), far = lerp(-.8, -.16, v), r = .32; return [Math.sin(a) * r, .55 + Math.cos(a) * r * 1.08 - .04 * Math.sin(v * Math.PI), far] }, 30, 10)
    riderCloak(m, shoulders, 11)
  },
})

export const okihtcitaw = (m) => {
  const coat = 0xa57a46, body = man(m, { feet: [[.16, .2], [-.15, -.16]], hands: [[.3, 1.12, .34], [-.34, 1.28, .08]], elbows: [[1, -.4, -.4], [-1, -.4, -.6]], grips: [[0, 1, .15], [-.2, .9, .3]], tunic: coat, trim: 0x6a4626, trousers: 0x8a6438, boots: 0x6e4a2c, sandals: false, sleeves: .9, hem: .66, skin: 0x9a5f40, face: { skin: 0x9a5f40, hair: 0x14100c, long: .9 } }), [x, y, z] = body.head
  for (let i = 0; i < 22; i++) { const a = i * Math.PI / 11; m.paint(0xc99c62, 'leather').tube([[Math.sin(a) * .17, .68, body.hips[2] + Math.cos(a) * .15, .012], [Math.sin(a) * .185, .56, body.hips[2] + Math.cos(a) * .165, .004]], { sides: 4 }) }
  for (const s of [-1, 1]) m.paint(0x14100c, 'leather').tube([[x + s * .09, y + .02, z, .032], [x + s * .12, y - .16, z + .07, .028], [x + s * .11, y - .34, z + .11, .012]], { sides: 8 })
  m.paint(0xffffff, 'owner').loft([[x, y + .055, z - .004, .11, .122], [x, y + .085, z - .006, .108, .119]], { sides: 18, caps: false })
  for (const [s, high] of [[.05, .34], [-.01, .3]]) {
    m.paint(0xeae4d2, 'cloth').tube([[x + s, y + .09, z - .09, .012], [x + s * 1.8, y + .2, z - .13, .03], [x + s * 2.4, y + high - .05, z - .16, .016]], { sides: 6 })
    m.paint(0x241c16, 'cloth').tube([[x + s * 2.4, y + high - .05, z - .16, .016], [x + s * 2.7, y + high, z - .175, .002]], { sides: 6 })
  }
  m.wrist('strike', [], () => {
    m.paint(palette.wood, 'wood').tube([[-.36, 1.14, .04, .024], [-.41, 1.58, .2, .03]], { sides: 8 })
    axe(m, [-.39, 1.34, .11], [-.41, 1.58, .2])
  })
  m.wrist('left', [], () => bow(m, [.3, 1.12, .34], { dir: [-.1, 0, 1], size: .6 }))
  quiver(m, [.02, 1.0, -.17], [-.2, 1.48, -.17])
  wrap(m, { hips: body.hips, chest: [0, 1.31, 0], top: () => 1.02, bottom: () => .9, colour: 0x7a2f24, out: 1.28, seed: 9 })
  sash(m, body.hips)
}

export const roughRider = (m) => mounted(m, {
  coat: 0x6e4426, mane: 0x1e140c, hands: [[.14, 1.12, .34], [-.3, 1.46, .28]], spec: { tunic: 0x3d5578, trim: 0xb9a26c, sleeves: .7, boots: 0x4a3220, trousers: 0xa89266, grips: [[0, 1, 0], [-.1, .9, .4]], face: { skin: 0xb98262, hair: 0x4a3020, beard: .35 } },
  seat: (m, [x, y, z], shoulders) => {
    m.wrist('strike', [], () => sword(m, [-.3, 1.46, .28], [-.1, .9, .4], { long: .72, curved: .08 }))
    m.paint(0x8a6c42, 'leather').loft([[x, y + .07, z - .005, .185, .195], [x, y + .09, z - .005, .18, .19], [x, y + .1, z - .006, .105, .118], [x, y + .2, z - .012, .085, .096], [x, y + .22, z - .014, .03, .034]], { sides: 22 })
    m.paint(0xffffff, 'owner').loft([[x, y + .105, z - .006, .108, .121], [x, y + .135, z - .008, .103, .115]], { sides: 22, caps: false })
    m.paint(0xffffff, 'owner').tube([[x, y - .1, z + .08, .05], [x + .02, y - .2, z + .13, .032], [x + .01, y - .29, z + .12, .006]], { sides: 7 })
    riderCloak(m, shoulders, 14)
  },
})

export const mountie = (m) => mounted(m, {
  coat: 0x241a16, mane: 0x0e0a08, hands: [[.16, 1.12, .34], [-.33, 1.2, .2]], spec: { tunic: 0xb3231c, trim: 0x171310, sleeves: 1, boots: 0x3a2414, trousers: 0x1c2436, grips: [[0, 1, 0], [0, 1, .1]], face: { skin: 0xb98262, hair: 0x4a3020, beard: 0 } },
  seat: (m, [x, y, z]) => {
    m.wrist('strike', [], () => {
      spear(m, [-.34, .76, .16], [-.32, 2.46, .26], { head: .2, metal: palette.steel, wood: 0x6a4a2a })
      m.paint(0xffffff, 'owner').sheet((u, v) => [-.322 + .012 * Math.sin(u * 8), 2.24 - v * .2 * (1 - u * .8), .25 - u * .42], 10, 6)
    })
    m.paint(0x9a7442, 'leather').loft([[x, y + .07, z - .005, .19, .2], [x, y + .088, z - .005, .185, .195], [x, y + .098, z - .006, .106, .119], [x, y + .17, z - .01, .092, .104], [x, y + .25, z - .012, .012, .016]], { sides: 4 })
    m.paint(0x3a2414, 'leather').loft([[x, y + .103, z - .006, .104, .117], [x, y + .128, z - .008, .1, .113]], { sides: 18, caps: false })
    m.paint(0x3a2414, 'leather').tube([[x + .1, 1.62, .1, .016], [x, 1.4, .2, .018], [x - .12, 1.18, .12, .016]], { sides: 5 })
  },
})

export const highlander = (m) => {
  const body = man(m, { feet: [[.15, .1], [-.16, -.09]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0xb0231c, trim: 0xf1ede0, sleeves: 1, hem: .9, sandals: false, face: { beard: .5, hair: 0x8a3c18 } }), [x, y, z] = body.head, [hx, hy, hz] = body.hips
  firearm(m, .95, palette.iron)
  wrap(m, { hips: body.hips, top: () => hy + .08, bottom: (a) => .55 + .012 * Math.sin(a * 18), colour: 0x23493a, edge: 0x14281f, out: 1.55, seed: 3 })
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; m.paint(i % 2 ? 0xa03028 : 0x1c2e52, 'cloth').tube([[hx + Math.sin(a) * .178, hy + .02, hz + Math.cos(a) * .138, .012], [hx + Math.sin(a) * .325, .58, hz + Math.cos(a) * .24, .013]], { sides: 4 }) }
  for (const s of [1, -1]) m.paint(0xece6d4, 'cloth').tube([[s * .15, .32, s > 0 ? .2 : -.18, .054], [s * .155, .14, s > 0 ? .22 : -.2, .046]], { sides: 9 })
  m.paint(0xe9e2cf, 'cloth').ball([hx, hy - .1, hz + .22], .062, .09, .04, { sides: 9, rings: 6 })
  m.paint(0x15120f, 'cloth').loft([[x, y + .06, z - .005, .122, .13], [x, y + .16, z - .012, .165, .16], [x, y + .27, z - .02, .14, .14], [x, y + .32, z - .025, .05, .05]], { sides: 16 })
  m.paint(0xffffff, 'owner').tube([[x + .11, y + .16, z + .02, .022], [x + .16, y + .32, z - .03, .036], [x + .13, y + .42, z - .1, .006]], { sides: 7 })
  m.paint(0xffffff, 'owner').tube([[.14, 1.46, .06, .03], [0, 1.24, .165, .036], [-.14, 1.06, .09, .03]], { sides: 8 })
}

export const conquistador = (m) => {
  const body = man(m, { feet: [[.17, .2], [-.16, -.18]], hands: [[.32, 1.04, .26], [-.32, 1.28, .16]], elbows: [[1, -.3, -.6], [-1, -.6, -.4]], grips: [[0, 1, .05], [-.15, .7, .7]], tunic: 0x8a2a22, trim: 0xd0a648, trousers: 0x8a2a22, boots: 0x3f2a1a, sleeves: 1, hem: .72, face: { beard: .9, hair: 0x241408 } }), [x, y, z] = body.head
  m.paint(palette.steel, 'metal').loft([[0, 1.0, .012, .17, .132], [0, 1.22, .024, .178, .14], [0, 1.42, .018, .192, .128], [0, 1.49, .006, .14, .095]], { sides: 24, caps: false })
  m.wrist('strike', [], () => sword(m, [-.32, 1.28, .16], [-.15, .7, .7], { long: .74 }))
  m.wrist('left', [], () => board(m, [.37, 1.06, .3], { wide: .5, high: .52, round: 1, field: 0xffffff, rim: palette.steel, boss: palette.steel, ry: .2, curve: .09 }))
  kettle(m, [x, y, z], { colour: palette.iron, wide: .055 })
  m.paint(palette.iron, 'metal').tube(Array.from({ length: 12 }, (_, i) => { const a = lerp(-1.35, 1.35, i / 11); return [x, y + .11 + Math.cos(a) * .085, z + Math.sin(a) * .115, .01] }), { sides: 6 })
  m.paint(0xffffff, 'owner').tube([[x, y + .18, z - .06, .02], [x, y + .28, z - .12, .03], [x, y + .29, z - .22, .006]], { sides: 6 })
  owned(m, body, 19, .5)
}

export const wingedHussar = (m) => mounted(m, {
  coat: 0x8d8880, mane: 0x2a2622, hands: [[.16, 1.12, .34], [-.33, 1.18, .22]], spec: { tunic: 0x9a2a24, trim: 0xd0a648, sleeves: 1, boots: 0xc9a13a, trousers: 0x8a2a24, grips: [[0, 1, 0], [0, .78, .62]] },
  seat: (m, head, shoulders) => {
    m.wrist('strike', [], () => spear(m, [-.34, .66, -.44], [-.32, 2.42, 1.12], { head: .24, metal: palette.steel }))
    bowlHelmet(m, head, { colour: palette.steel, peak: .05 })
    m.paint(palette.steel, 'metal').loft([[0, 1.24, .06, .17, .13], [0, 1.42, .065, .185, .13], [0, 1.5, .05, .12, .09]], { sides: 20, caps: false })
    for (const s of [-1, 1]) {
      const spine = (t) => [s * (.17 + .07 * t), 1.12 + 1.18 * t - .3 * t * t * t, -.22 - .2 * t - .12 * t * t]
      m.paint(palette.wood, 'wood').tube(Array.from({ length: 9 }, (_, i) => [...spine(i / 8), .018]), { sides: 6 })
      for (let i = 1; i < 12; i++) { const [x, y, z] = spine(i / 11); m.paint(i % 4 ? 0xece8dc : 0x3a3028, 'cloth').tube([[x, y, z, .022], [x + s * .025, y + .05, z - .12, .034], [x + s * .03, y + .04, z - .24, .003]], { sides: 5 }) }
    }
    board(m, [.36, 1.12, .2], { wide: .34, high: .46, round: .8, field: 0xffffff, rim: palette.steel, boss: palette.gold, ry: 1.2, curve: .08 })
    riderCloak(m, shoulders, 21)
  },
})

export const huszar = (m) => mounted(m, {
  coat: 0x6a3418, mane: 0x1a100a, hands: [[.14, 1.12, .34], [-.3, 1.46, .28]], spec: { tunic: 0x2f5a3c, trim: 0xd9b24a, sleeves: 1, boots: 0x201610, trousers: 0x9a2a24, grips: [[0, 1, 0], [-.1, .9, .4]], face: { skin: 0xb98262, hair: 0x2a1c10, beard: .5 } },
  seat: (m, [x, y, z], shoulders) => {
    m.wrist('strike', [], () => sword(m, [-.3, 1.46, .28], [-.1, .9, .4], { long: .74, curved: .12 }))
    m.paint(0x241a14, 'leather').loft([[x, y + .06, z - .005, .11, .122], [x, y + .25, z - .01, .128, .138], [x, y + .27, z - .012, .03, .03]], { sides: 20 })
    m.paint(0xffffff, 'owner').tube([[x + .11, y + .22, z, .04], [x + .17, y + .1, z - .06, .034], [x + .16, y - .06, z - .1, .006]], { sides: 7 })
    for (let i = 0; i < 4; i++) m.paint(0xd9b24a, 'metal').tube([[-.1, 1.22 + i * .075, .175, .012], [.1, 1.22 + i * .075, .175, .012]], { sides: 5 })
    m.paint(0x7a2f24, 'cloth').sheet((u, v) => [.17 + .1 * v + .02 * Math.sin(u * 9), 1.48 - v * .5, -.14 + (u - .5) * .3 - .08 * v], 10, 10)
    riderCloak(m, shoulders, 22)
  },
})

export const malonRaider = (m) => mounted(m, {
  coat: 0xc9b187, mane: 0x241a12, hands: [[.16, 1.12, .34], [-.33, 1.24, .2]], spec: { tunic: 0x2a211c, trim: 0xd6cbb0, sleeves: .4, boots: 0x6e4a2c, trousers: 0x4a3626, sandals: false, skin: 0x9a5f40, face: { skin: 0x9a5f40, hair: 0x14100c, long: .7 }, grips: [[0, 1, 0], [0, .8, .6]] },
  seat: (m, [x, y, z]) => {
    m.wrist('strike', [], () => {
      spear(m, [-.34, .6, -.46], [-.32, 2.56, 1.1], { head: .22, wood: 0xa88a58, metal: palette.iron, butt: false })
      for (let i = 0; i < 7; i++) m.paint(i % 2 ? 0x2a211c : 0xeae4d2, 'cloth').tube([[-.322, 2.3, .86, .014], [-.322 + (i - 3) * .03, 2.14 - (i % 3) * .03, .74, .004]], { sides: 4 })
    })
    wrap(m, { hips: [0, .95, 0], chest: [0, 1.31, 0], top: () => 1.47, bottom: (a) => 1.02 + .08 * Math.cos(a * 2), colour: 0x2a211c, edge: 0xd6cbb0, out: 1.4, seed: 12 })
    m.paint(0xffffff, 'owner').loft([[x, y + .05, z - .004, .11, .122], [x, y + .085, z - .006, .108, .119]], { sides: 18, caps: false })
    m.paint(0xffffff, 'owner').tube([[x - .08, y + .06, z - .08, .025], [x - .12, y - .06, z - .2, .016], [x - .14, y - .14, z - .3, .003]], { sides: 6 })
  },
})

export const carolean = (m) => {
  const body = man(m, { feet: [[.15, .26], [-.16, -.22]], hands: [[.3, 1.1, .3], [-.3, 1.26, .26]], elbows: [[1, -.4, -.5], [-1, -.5, -.4]], grips: [[0, 1, .2], [-.1, .35, .93]], tunic: 0x23408a, trim: 0xe0bc3c, trousers: 0xd9b640, boots: 0x241a12, sleeves: 1, hem: .7, sandals: false, face: { beard: 0 } }), [x, y, z] = body.head
  m.wrist('strike', [], () => sword(m, [-.3, 1.26, .26], [-.1, .35, .93], { long: .7 }))
  m.wrist('left', [], () => firearm(m, .8, palette.iron))
  m.paint(0x17130f, 'leather').loft([[x, y + .07, z, .17, .165], [x, y + .095, z, .16, .155], [x, y + .1, z, .1, .11], [x, y + .17, z, .085, .092]], { sides: 3, caps: true, turn: Math.PI / 2 })
  for (const s of [1, -1]) m.paint(0xe0bc3c, 'cloth').tube([[s * .07, 1.42, .14, .016], [s * .06, 1.05, .135, .016]], { sides: 5 })
  owned(m, body, 23, .25)
}
