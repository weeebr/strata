import { palette } from './people.js'
import { noise } from './kit.js'

export const dresses = {
  nile: { skin: 0x8a5636, hair: 0x15100c, tunic: 0xe4dac0, trim: 0xd0a648, hat: 'headcloth', cloth: 0xe8ddc0 },
  sand: { skin: 0xa06a44, hair: 0x1d140e, tunic: 0xc7a873, trim: 0x2f5a68, hat: 'turban', cloth: 0xd9d0ba },
  marble: { skin: 0xb0764f, hair: 0x3a2616, tunic: 0xe0d8c6, trim: 0x8a3a30 },
  east: { skin: 0xc08a60, hair: 0x14100e, tunic: 0x45606c, trim: 0x23323a, hat: 'cone', cloth: 0xc9ac68 },
  lotus: { skin: 0x84522f, hair: 0x120d0a, tunic: 0xd9943c, trim: 0x8a3b24, hat: 'turban', cloth: 0xe3d9c2 },
  sun: { skin: 0x925a38, hair: 0x120d0a, tunic: 0xd8cca8, trim: 0x9a3f2c, hat: 'feathers', cloth: 0x2f7d5c },
  earth: { skin: 0x5c3a28, hair: 0x0e0a08, tunic: 0xc09a62, trim: 0x3c2a1a, hat: 'feathers', cloth: 0xd8d0bc },
  sahel: { skin: 0x4a2d20, hair: 0x0e0a08, tunic: 0x3a4a7c, trim: 0xc9a24a, hat: 'turban', cloth: 0x2c3866 },
  steppe: { skin: 0xa8734e, hair: 0x1a120c, tunic: 0x7d4a2e, trim: 0xc08a3c, hat: 'fur', cloth: 0x4a3626 },
  plains: { skin: 0x95603c, hair: 0x120d0a, tunic: 0xb89260, trim: 0x6a3226, hat: 'feathers', cloth: 0xe2ddd0 },
  north: { skin: 0xc89470, hair: 0xa8803e, tunic: 0x5c6a4a, trim: 0x33291c, hat: 'fur', cloth: 0x8a7458 },
  rus: { skin: 0xc28c68, hair: 0x6a4524, tunic: 0x9a9284, trim: 0x8a2f26, hat: 'fur', cloth: 0x33261c },
  isle: { skin: 0x8c5a38, hair: 0x140e0a, tunic: 0x6e5134, trim: 0x20160f, hat: 'feathers', cloth: 0x2a211a },
}

export const hatted = (m, [x, y, z]) => {
  const { hat, cloth, trim } = m.dress ?? {}
  if (!hat) return false
  if (hat === 'headcloth') {
    m.paint(cloth, 'cloth').loft([[x, y + .035, z - .012, .108, .116], [x, y + .1, z - .016, .096, .102], [x, y + .135, z - .02, .048, .056]], { sides: 22 })
    for (const s of [1, -1]) m.paint(cloth, 'cloth').tube([[x + s * .095, y + .045, z, .026, .05], [x + s * .12, y - .07, z - .005, .032, .058], [x + s * .11, y - .16, z + .025, .022, .034]], { sides: 8 })
    m.paint(trim, 'metal').loft([[x, y + .04, z - .006, .112, .12], [x, y + .066, z - .008, .108, .116]], { sides: 22, caps: false })
  } else if (hat === 'turban') {
    m.paint(cloth, 'cloth').loft([[x, y + .035, z - .008, .106, .118], [x, y + .085, z - .012, .134, .142], [x, y + .14, z - .016, .104, .11], [x, y + .17, z - .018, .04, .044]], { sides: 24, mod: (a, t) => 1 + .07 * Math.sin(a * 5 + t * 14) })
    m.paint(trim, 'cloth').tube([[x + .06, y + .15, z - .03, .03], [x + .1, y + .02, z - .11, .024], [x + .09, y - .12, z - .12, .014]], { sides: 8 })
  } else if (hat === 'cone') {
    m.paint(cloth, 'wood').loft([[x, y + .055, z, .235, .245], [x, y + .1, z, .15, .156], [x, y + .185, z, .022, .022]], { sides: 26 })
  } else if (hat === 'fur') {
    m.paint(cloth, 'cloth').loft([[x, y + .03, z - .006, .112, .124], [x, y + .085, z - .008, .14, .152], [x, y + .13, z - .012, .092, .1]], { sides: 24, mod: (a, t) => 1 + .2 * noise(a * 5, t * 17) })
    m.paint(trim, 'leather').ball([x, y + .145, z - .014], .066, .05, .07, { sides: 14, rings: 8 })
  } else {
    m.paint(trim, 'leather').loft([[x, y + .045, z - .004, .103, .112], [x, y + .078, z - .006, .1, .108]], { sides: 22, caps: false })
    for (const a of [-.9, -.45, 0, .45, .9]) m.paint(cloth, 'cloth').tube([[x + Math.sin(a) * .09, y + .075, z - Math.cos(a) * .06, .016, .008], [x + Math.sin(a) * .15, y + .19 - a * a * .03, z - Math.cos(a) * .09, .028, .009], [x + Math.sin(a) * .185, y + .27 - a * a * .06, z - Math.cos(a) * .11, .005, .004]], { sides: 7 })
    m.paint(palette.gold, 'metal').ball([x, y + .066, z + .108], .02, .02, .012, { sides: 10, rings: 6 })
  }
  return true
}
