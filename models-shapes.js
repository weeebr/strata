import { bake } from './figures.js'
import { unit, shape } from './models-base.js'

export const timber = 0x6b4a2f, plaster = 0xe7d9bd, stone = 0xb3a996, dark = 0x3a322b, skin = 0xd6a67f, iron = 0x8d949a, thatch = 0x776038, tile = 0x9e6e55, clay = 0x8c6a55, slate = 0x716c66, umber = 0x74604f

export const linen = 0xbfae8c, leather = 0x80603f, hide = 0x9a7a55, wool = 0x6f5c46, wood = 0x7a5836, steel = 0xa7abad, bronze = 0xb08a4c, hairDark = 0x3f2e20, canvas = 0xb3a586

export const crag = (p, x, z, wide, high, seed, shade, band) => {
  const rand = (k) => Math.abs(Math.sin(seed * 12.99 + k * 78.23)) * 43758.5 % 1, sides = p.coarse ? 4 : 6
  const ring = (up, out, k) => Array.from({ length: sides }, (_, i) => { const a = i / sides * Math.PI * 2 + seed + (rand(i + k) - .5) * .5, r = wide * out * (.75 + .5 * rand(i + k + 7)); return [x + Math.cos(a) * r, up * high * (.82 + .36 * rand(i + k + 14)), z + Math.sin(a) * r] })
  const rows = [ring(-.2, 1.05, 1), ring(.34, .98, 20), ring(.52, .86, 40), ring(.86, .5, 60)], top = [x + wide * (rand(90) - .5) * .5, high * 1.12, z + wide * (rand(91) - .5) * .5]
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides, out = [rows[1][i][0] + rows[1][j][0] - 2 * x, high * .5, rows[1][i][2] + rows[1][j][2] - 2 * z]
    for (let r = 1; r < rows.length; r++) {
      if (band && (i + r) % 4 === 2) p.paint(band); else p.paint(shade[(i + r) % shade.length])
      p.face3(rows[r - 1][i], rows[r - 1][j], rows[r][j], out); p.face3(rows[r - 1][i], rows[r][j], rows[r][i], out)
    }
    p.paint(shade[i % shade.length]); p.face3(rows[3][i], rows[3][j], top, [out[0], 1, out[2]])
  }
}
export const nugget = (p, x, y, z, size, turn, colour, kind = 'plain') => { p.paint(colour, kind); p.at(x, y, z, turn, 1, () => p.box(0, -size / 2, 0, size, size, size, .7)) }

export const tree = (trunk, crown, { drop = trunk * .5, bark = 0x6b5540, girth = .02, sides = 5 } = {}) => shape((p) => { p.move('sway', .05); p.paint(bark); p.cone(0, -.02, 0, girth, girth * .55, trunk - drop + .06, sides); p.at(0, -drop, 0, 0, 1, () => crown(p)) })

export const crown = (p, shades, lumps, total = 35) => {
  const weight = lumps.reduce((sum, [, , , wide]) => sum + wide * wide, 0)
  const centre = [0, 1, 2].map((k) => lumps.reduce((sum, lump) => sum + lump[k] * lump[3] * lump[3], 0) / weight)
  const reach = Math.max(...lumps.map(([x, , z, wide]) => Math.hypot(x - centre[0], z - centre[2]) + wide))
  const low = Math.min(...lumps.map(([, y, , , high]) => y - high)), top = Math.max(...lumps.map(([, y, , , high]) => y + high))
  lumps.forEach(([x, y, z, wide, high], i) => {
    const count = p.coarse ? 1 : Math.max(2, Math.round(total * wide * wide / weight)), spread = p.coarse ? 0 : .68, size = p.coarse ? 1.15 : count > 5 ? .55 : .7
    p.paint(shades[Math.min(2, Math.floor(i * 3 / lumps.length))], 'leaf')
    for (let k = 0; k < count; k++) {
      const up = 1 - 2 * (k + .5) / count, ring = Math.sqrt(1 - up * up), a = k * 2.39996 + i * 1.7
      p.clump(x + Math.cos(a) * ring * wide * spread, y + up * high * spread, z + Math.sin(a) * ring * wide * spread, wide * size, high * size * 1.1, i * 7 + k + 1,
        (v) => unit([(v[0] - centre[0]) / reach + (v[0] - x) / wide * .25, (v[1] - centre[1]) / (top - low) * 1.8 + (v[1] - y) / high * .25 + .3, (v[2] - centre[2]) / reach + (v[2] - z) / wide * .25]),
        (v) => .66 + .46 * Math.min(1, Math.max(0, (v[1] - low) / (top - low))))
    }
  })
}
export const pine = (p, shades, tiers) => tiers.forEach(([y, wide, high], i) => { p.paint(shades[Math.min(2, i)], 'leaf'); p.fringe(y, wide, high, i) })

const quadruped = (p, { coat, length, girth, legs, neck, head, shade = coat }) => {
  const back = legs + girth * .9, half = length / 2
  p.paint(coat); p.tube([[-half, back + girth * .1, 0, girth * .3], [-half * .7, back + girth * .08, 0, girth * .95, girth * .85], [0, back - girth * .08, 0, girth * .86, girth * .8], [half * .62, back, 0, girth, girth * .8], [half, back + girth * .3, 0, girth * .42]], 5, false, true)
  p.paint(shade)
  for (const [x, z, side] of [[1, 1, 'left'], [1, -1, 'right'], [-1, 1, 'right'], [-1, -1, 'left']]) {
    p.move(side, back - girth * .3)
    p.tube([[x * half * .68, back - girth * .3, z * girth * .48, girth * .36, girth * .3], [x * half * .68 - .006, legs * .5, z * girth * .5, girth * .18], [x * half * .68, 0, z * girth * .5, girth * .2]], 3)
  }
  p.move('graze', half * .7)
  const top = back + neck, muzzle = half + head * 2.5
  p.paint(coat); p.tube([[half * .66, back + girth * .1, 0, girth * .66, girth * .5], [half + head * .5, top, 0, head * .72, head * .55]], 4)
  p.tube([[half + head * .1, top + head * .25, 0, head * .7, head * .62], [half + head * 1.25, top, 0, head * .7, head * .55], [muzzle, top - head * .75, 0, head * .36]], 4, true, true)
  for (const z of [1, -1]) p.vane([half + head * .2, top + head * .8, z * head * .25], [half + head * .6, top + head * .7, z * head * .5], [half, top + head * 1.45, z * head * .7])
}

export const beast = ({ coat, length = .2, girth = .06, legs = .09, neck = .07, head = .035, shade, extra = () => {} }) => shape((p) => {
  quadruped(p, { coat, length, girth, legs, neck, head, shade })
  extra(p, legs + girth * .9, neck)
  p.move()
})

export const figure = (p, { tunic = linen, legs = wool, hair = hairDark, grip = [.022, .098, .029], off = [.006, .085, -.031], swing = true, sides = 5, seated = false }) => {
  for (const [z, side, knee, foot] of [[1, 'left', .011, .019], [-1, 'right', -.006, -.017]]) {
    p.move(side, .084); p.paint(legs)
    if (seated) p.tube([[0, .082, z * .014, .0115], [.028, .07, z * .046, .0085], [.022, .028, z * .048, .0058], [.036, .024, z * .048, .005]], 4, true)
    else { p.tube([[0, .084, z * .01, .0115], [knee, .047, z * .0145, .0078], [foot, .013, z * .018, .0055]], 4); p.paint(0x3b2d20); p.tube([[foot - .001, .017, z * .018, .0065], [foot + .017, .003, z * .02, .0048]], 4, true) }
  }
  p.move(); p.paint(tunic)
  p.tube([[0, .068, 0, .0152, .0208], [0, .096, 0, .0102, .0146], [.004, .127, 0, .0148, .0228], [.004, .142, 0, .0112, .0262], [.004, .151, 0, .0048, .0068]], sides)
  p.paint(0xffffff, 'owner'); p.tube([[0, .088, 0, .0128, .0178], [.001, .102, 0, .012, .0168]], sides)
  for (const [z, move, hand] of [[1, 'still', grip], [-1, swing ? 'left' : 'still', off]]) {
    p.move(move, .139)
    const elbow = [(hand[0] - .004) * .5, (.139 + hand[1]) * .5 - .006, z * .032]
    p.paint(tunic); p.tube([[.002, .14, z * .024, .009], [...elbow, .0066]], 4)
    p.paint(skin); p.tube([[...elbow, .0058], [hand[0] - .004, hand[1] + .001, hand[2], .0038], [hand[0] + .002, hand[1], hand[2], .0058, .0046], [hand[0] + .0085, hand[1] - .002, hand[2], .0004]], 3)
  }
  p.move(); p.paint(skin); p.ball(.0045, .1635, 0, .0115, .0136, .0108, 6, 3)
  p.paint(hair); p.tube([[-.001, .158, 0, .0096, .012], [.0025, .17, 0, .0148, .0145], [.003, .1795, 0, .0004]], 4)
}
export const sculpted = (draw, close = 'near', middle = 'mid', distant = 'far') => {
  let near, far
  const made = () => near ??= bake(draw, close)
  return { get bytes() { return made().bytes }, get count() { return made().count }, get mid() { return bake(draw, middle) }, get far() { return far ??= bake(draw, distant) }, sculpted: true, draw }
}
export const herded = (draw) => sculpted(draw, 'herd', 'herd', 'herdFar')
export const person = (gear, look = {}) => shape((p) => { figure(p, look); gear(p) })
export const bow = (p) => { p.paint(0x8a5c32); p.tube([[.036, .086, .014, .0016], [.06, .108, .014, .0032], [.056, .14, .014, .0046], [.06, .172, .014, .0032], [.036, .194, .014, .0016]], 3); p.paint(0xd9d2c0); p.tube([[.036, .087, .014, .0009], [.004, .146, .008, .0009], [.036, .193, .014, .0009]], 3) }
export const cape = (p, high = .143, low = .08, colour = 0xffffff) => { p.paint(colour, colour === 0xffffff ? 'owner' : 'plain'); const a = [-.011, high, -.015], b = [-.011, high, .015], c = [-.023, low, .023], d = [-.023, low, -.023]; p.vane(a, b, c); p.vane(a, c, d) }
export const pole = (p, from, to, r = .003, colour = wood) => { p.paint(colour); p.tube([[...from, r], [...to, r * .85]], 3, true) }

export const wheel = (p, x, y, z, r, spokes = 7) => {
  p.paint(0x5d4129)
  p.at(x, y, z, 0, 1, () => {
    const t = r * .11, at = (i, far, side) => { const a = i / spokes * Math.PI * 2 + .2; return [Math.cos(a) * far, Math.sin(a) * far, side * t] }
    for (let i = 0; i < spokes; i++) {
      p.vane(at(i, r, 1), at(i + 1, r, 1), at(i + 1, r * .76, 1)); p.vane(at(i, r, 1), at(i + 1, r * .76, 1), at(i, r * .76, 1))
      p.vane(at(i, r, 1), at(i + 1, r, 1), at(i + 1, r, -1)); p.vane(at(i, r, 1), at(i + 1, r, -1), at(i, r, -1))
    }
    for (const i of [0, spokes / 4]) { const a = at(i, r * .8, 0), b = at(i + spokes / 2, r * .8, 0), w = at(i + spokes / 4, r * .07, 0); p.vane([a[0] - w[0], a[1] - w[1], 0], [a[0] + w[0], a[1] + w[1], 0], [b[0] + w[0], b[1] + w[1], 0]); p.vane([a[0] - w[0], a[1] - w[1], 0], [b[0] + w[0], b[1] + w[1], 0], [b[0] - w[0], b[1] - w[1], 0]) }
    p.tube([[0, 0, -t * 2, r * .17], [0, 0, t * 2, r * .17]], 4, true, true)
  })
}
export const lot = (draw) => shape((p) => { p.raise(1.45); p.at(0, 0, 0, 0, .98, () => draw(p)) })
export const courses = (p, y, w, h, d, colour) => { if (p.coarse) return; p.paint(colour, 'roof'); for (const k of [1, -1]) for (const t of [.04, .36, .68]) { const at = (x, u) => [x, y + h * u + .0025, k * d / 2 * (1 - u)]; p.face3(at(-w / 2, t), at(w / 2, t), at(w / 2, t + .09), [0, 1, k]); p.face3(at(-w / 2, t), at(w / 2, t + .09), at(-w / 2, t + .09), [0, 1, k]) } }
export const windows = (p, spots, wide, high, shutter = 0x5d4a3a) => { if (p.coarse) return; for (const [x, y, z, nx, nz] of spots) { p.paint(0xf0e6d0); p.pane(x + nx * .002, y - high * .16, z + nz * .002, wide * 1.45, high * 1.32, nx, nz); p.paint(0xffc45c, 'glow'); p.pane(x + nx * .004, y, z + nz * .004, wide, high, nx, nz); p.paint(shutter); for (const side of [-1, 1]) p.pane(x + nx * .0045 + nz * side * wide * .86, y - high * .06, z + nz * .0045 - nx * side * wide * .86, wide * .34, high * 1.12, nx, nz) } }
export const house = (wall, roof, w, h, d, more = () => {}) => lot((p) => {
  p.paint(0xa2967f, 'stone'); p.box(0, -.15, 0, w * 1.07, .167, d * 1.07)
  p.paint(wall, 'stone'); p.box(0, .015, 0, w, h - .015, d); p.paint(roof, roof === 0xffffff ? 'ownerRoof' : 'roof'); p.gable(0, h, 0, w * 1.18, h * .72, d * 1.26)
  courses(p, h, w * 1.185, h * .72, d * 1.26, (roof >> 1 & 0x7f7f7f) + (roof >> 2 & 0x3f3f3f))
  p.paint(0x4a3426); p.box(w * .2, 0, d / 2, w * .22, h * .62, .008); p.paint(0xc4b79c, 'stone'); p.box(w * .2, 0, d / 2 + .012, w * .3, .014, .022); p.box(w * .2, h * .62, d / 2 + .003, w * .27, .01, .01)
  windows(p, [[-w * .22, h * .42, d / 2, 0, 1], [w * .12, h * .42, -d / 2, 0, -1], [w / 2, h * .42, 0, 1, 0], [-w / 2, h * .42, 0, -1, 0]], w * .15, h * .25)
  p.paint(0xe8dcc0); p.box(0, h * 1.72 - .004, 0, w * 1.19, .008, .011); p.paint(0x5a4636); for (const z of [d * .63, -d * .63]) p.box(0, h - .008, z, w * 1.19, .008, .007)
  p.paint(0x6e625a, 'stone'); p.box(-w * .28, h, -d * .2, .018, h * .7, .018); p.paint(0x3a322b); p.box(-w * .28, h * 1.7, -d * .2, .022, .008, .022)
  more(p)
})
export const thatched = (p, w, h, d, rise, straw, wall) => {
  p.raise(1.7); p.paint(0xa2967f, 'stone'); p.box(0, -.15, 0, w * 1.07, .165, d * 1.07)
  p.paint(wall); p.box(0, .015, 0, w, h - .015, d)
  p.face3([w / 2, h, d / 2], [w / 2, h, -d / 2], [w / 2, h + rise * .92, 0], [1, 0, 0]); p.face3([-w / 2, h, d / 2], [-w / 2, h, -d / 2], [-w / 2, h + rise * .92, 0], [-1, 0, 0])
  const eave = d * .66, long = w * .56, low = h - .012, ridge = h + rise
  p.paint(straw, 'roof')
  for (const k of [1, -1]) { p.face3([-long, low, k * eave], [long, low, k * eave], [long * .94, ridge, 0], [0, 1, k]); p.face3([-long, low, k * eave], [long * .94, ridge, 0], [-long * .94, ridge, 0], [0, 1, k]) }
  courses(p, low, long * 1.94, ridge - low, eave * 2, straw - 0x141008)
  p.paint(0x5a4632); p.box(0, ridge - .004, 0, long * 1.94, .008, .011)
  for (const x of [-long * .95, long * .95]) for (const k of [1, -1]) p.vane([x, ridge - .006, k * .006], [x, ridge - .004, -k * .002], [x, ridge + .024, -k * .016])
  p.paint(0xe8dcc0); p.box(w * .18, 0, d / 2, w * .21, h * .86, .004); p.paint(0x4a3426); p.box(w * .18, 0, d / 2 + .001, w * .15, h * .76, .006); p.paint(0xc4b79c, 'stone'); p.box(w * .18, 0, d / 2 + .013, w * .24, .012, .022)
  p.paint(0x6a5138); for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) p.box(x, 0, z, .007, h, .007)
  windows(p, [[-w * .22, h * .46, d / 2, 0, 1], [w * .18, h * .46, -d / 2, 0, -1], [w / 2, h * .46, d * .14, 1, 0]], w * .12, h * .27, 0x6a5138)
}
export const round = (p, r, h, rise, straw, wall) => {
  p.raise(1.7); p.paint(0xa2967f, 'stone'); p.tube([[0, -.15, 0, r * 1.08], [0, .012, 0, r * 1.05]], 8)
  p.paint(wall); p.tube([[0, .01, 0, r], [0, h, 0, r * .96]], 8)
  p.paint(straw, 'roof'); p.cone(0, h - .012, 0, r * 1.34, r * .62, rise * .52, 9)
  p.paint(straw - 0x0c0a06, 'roof'); p.cone(0, h - .012 + rise * .46, 0, r * .72, 0, rise * .6, 9)
  p.paint(0x5a4632); p.tube([[0, h + rise * .96, 0, .006], [0, h + rise * 1.2, 0, .002]], 4)
  p.paint(dark); p.box(0, 0, r * .97, r * .46, h * .82, .007)
  p.paint(0x6a5138); for (const x of [-r * .3, r * .3]) p.box(x, 0, r * 1.02, .007, h, .007)
  p.paint(0xffc45c, 'glow'); p.box(r * .97, h * .42, 0, .006, h * .28, r * .24)
}
export const green = (p, x, z, r) => { p.paint(0x6b5540); p.box(x, -.01, z, r * .22, r * 1.3, r * .22); p.move('sway', r); crown(p, [0x52703c, 0x6c854b, 0x6c854b], [[x, r * 1.75, z, r, r * .9]], 5); p.move() }
export const square = (p, r) => {
  p.paint(0x9c917d, 'stone'); p.cone(-r * .46, -.01, r * .5, .026, .024, .036, 7)
  for (const [x, z, high] of [[.86, .18, .034], [-.9, .05, .026], [.5, .72, .022]]) { p.paint(0x6b5540); p.box(x * r, 0, z * r, .01, high * 1.6, .01); p.paint(0x5f7a40); p.ball(x * r, high * 2.3, z * r, high * 1.1, high * 1.2, high * 1.1, 8, 5) }
  for (const [x, z, cloth] of [[.52, .42, 0xc9763f], [.7, .6, 0xe0cfa4], [-.72, .52, 0xa9503a]]) { p.paint(0x74532f); p.box(x * r, 0, z * r, .038, .024, .028); for (const side of [-.019, .019]) p.box(x * r + side, 0, z * r, .004, .052, .004); p.paint(cloth, 'roof'); p.gable(x * r, .05, z * r, .052, .016, .042) }
}
export const yard = (p, x, z, w, d) => { if (p.coarse) return; p.paint(0x9a8d76, 'stone'); p.box(x, -.02, z + d / 2, w, .045, .012); p.box(x - w / 2, -.02, z, .012, .045, d); p.paint(0x5f7a40); p.ball(x, .016, z, .022, .02, .022, 7, 4) }
export const shed = (p, x, z, turn, roof) => p.coarse || p.at(x, 0, z, turn, 1, () => { p.paint(0xbfa57c, 'stone'); p.box(0, -.04, 0, .062, .09, .048); p.paint(roof, 'roof'); p.gable(0, .05, 0, .074, .028, .064) })
export const steps = (p) => { for (let i = 0; i < 3; i++) { p.paint(i % 2 ? 0xc9bda2 : 0xded3b9, 'stone'); p.box(0, -.01, .012 - i * .016, .12 - i * .014, .012 + i * .008, .018) } }
export const columns = (p, w, d, y, h, nx, nz) => { for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) if (!i || !k || i === nx - 1 || k === nz - 1) p.cone(-w / 2 + i * w / (nx - 1), y, -d / 2 + k * d / (nz - 1), .013, .011, h, 5) }
