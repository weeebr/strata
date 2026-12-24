import { bake, batteringRam, siegeTower, eagleWarrior, immortal, samurai, warCart, cossack, impi, redcoat, hwacha, supplyTruck, ambulance, aaGun, samTruck, balloon, drone, howitzer, machineGun, helicopter, carrier, rocketTruck, bomber, robot, manAtArms, skirmisher, infantry, courser, cuirassier, trebuchet, bombard, warrior, archer, spearman, mason, pilgrim, horseman, knight, horseArcher, cavalry, wagon, chariot, catapult, crew, ranger, hound, swordsman, pikeman, crossbowman, legionary, axeman, hoplite, musketman, janissary, gardeImperiale, pitati, llanero, rifleman, cannon, tank, cow, cowPied, mare, grey, stag, hind, ewe } from './figures.js'
const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

const parts = { still: 0, sway: 1, left: 2, right: 3, graze: 4, flag: 5, rotor: 6, wing: 7, smoke: 8, hearth: 9, strike: 10 }
export const stride = 24

const shape = (draw) => {
  let near, far
  const made = () => near ??= build(draw, false)
  return {
    get bytes() { return made().bytes },
    get count() { return made().count },
    get far() { if (far === undefined) { const rough = build(draw, true); far = rough.count < made().count * .7 ? rough : null } return far },
    set far(form) { far = form },
  }
}

const build = (draw, coarse) => {
  const out = []
  let colour = [255, 255, 255, 255], part = 0, pivot = 0, frame = [0, 0, 0, 0, 1], rise = 1
  const place = ([x, y, z]) => { const [ox, oy, oz, turn, size] = frame, c = Math.cos(turn), s = Math.sin(turn); return [ox + (x * c + z * s) * size, oy + y * size * (y > 0 ? rise : 1), oz + (z * c - x * s) * size] }
  const spin = ([x, y, z]) => { const c = Math.cos(frame[3]), s = Math.sin(frame[3]); return [x * c + z * s, y, z * c - x * s] }
  const lever = (p) => part === 1 ? Math.max(0, p[1] - pivot) : part === 2 || part === 3 ? Math.max(0, pivot - p[1]) : part === 4 || part === 5 ? Math.max(0, p[0] - pivot) : part === 7 ? Math.abs(p[2]) : pivot
  const face = (points, hint, normals, tints) => {
    const n = unit(cross(minus(points[1], points[0]), minus(points[2], points[0]))), flip = dot(n, hint) < 0
    const order = flip ? [0, 2, 1] : [0, 1, 2], flat = flip ? n.map((x) => -x) : n
    for (const i of order) { const p = place(points[i]), m = spin(normals ? unit(normals[i]) : flat), lit = tints ? tints[i] : 1; out.push(p[0], p[1], p[2], lever(p), m[0], m[1], m[2], part, Math.min(255, colour[0] * lit), Math.min(255, colour[1] * lit), Math.min(255, colour[2] * lit), colour[3]) }
  }
  const quad = (a, b, c, d, hint) => { face([a, b, c], hint); face([a, c, d], hint) }
  const pen = {
    coarse,
    paint: (hex, kind = 'plain') => { colour = [hex >> 16, hex >> 8 & 255, hex & 255, { plain: 255, owner: 0, ownerRoof: 32, stone: 96, leaf: 128, roof: 160, glow: 208 }[kind]] },
    raise: (factor) => { rise = factor },
    move: (name = 'still', at = 0) => { part = parts[name]; pivot = at },
    at: (x, y, z, turn, size, inner) => { const before = frame, [ox, oy, oz] = place([x, y, z]); frame = [ox, oy, oz, before[3] + turn, before[4] * size]; inner(); frame = before },
    box: (x, y, z, w, h, d, top = 1) => {
      if (coarse && Math.max(w, h, d) * frame[4] < .03) return
      const c = (i, j, k) => [x + i * w / 2 * (j ? top : 1), y + j * h, z + k * d / 2 * (j ? top : 1)]
      quad(c(1, 0, -1), c(1, 0, 1), c(1, 1, 1), c(1, 1, -1), [1, 0, 0]); quad(c(-1, 0, -1), c(-1, 0, 1), c(-1, 1, 1), c(-1, 1, -1), [-1, 0, 0])
      quad(c(-1, 0, 1), c(1, 0, 1), c(1, 1, 1), c(-1, 1, 1), [0, 0, 1]); quad(c(-1, 0, -1), c(1, 0, -1), c(1, 1, -1), c(-1, 1, -1), [0, 0, -1])
      quad(c(-1, 1, -1), c(1, 1, -1), c(1, 1, 1), c(-1, 1, 1), [0, 1, 0])
    },
    pane: (x, y, z, w, h, nx, nz) => {
      if (coarse && Math.max(w, h) * frame[4] < .03) return
      const a = nz * w / 2, b = -nx * w / 2
      quad([x - a, y, z - b], [x + a, y, z + b], [x + a, y + h, z + b], [x - a, y + h, z - b], [nx, 0, nz])
    },
    cone: (x, y, z, low, high, h, sides = 7) => {
      if (coarse) sides = Math.min(sides, 4)
      const rim = (i, r, up) => { const a = i / sides * Math.PI * 2; return [x + Math.cos(a) * r, y + up, z + Math.sin(a) * r] }
      const slope = (i) => { const a = i / sides * Math.PI * 2; return [Math.cos(a), (low - high) / h, Math.sin(a)] }
      for (let i = 0; i < sides; i++) {
        const mid = slope(i + .5)
        face([rim(i, low, 0), rim(i + 1, low, 0), rim(i + 1, high, h)], mid, [slope(i), slope(i + 1), slope(i + 1)])
        if (high > .001) { face([rim(i, low, 0), rim(i + 1, high, h), rim(i, high, h)], mid, [slope(i), slope(i + 1), slope(i)]); face([rim(i, high, h), rim(i + 1, high, h), [x, y + h, z]], [0, 1, 0]) }
      }
    },
    fringe: (y, wide, high, turn) => {
      const sides = coarse ? 4 : high > .115 ? 9 : 8
      const rim = (i) => { const k = i % sides, a = k / sides * Math.PI * 2 + turn * 1.9, tip = coarse || !(k % 2), out = wide * (tip ? 1.04 + .14 * Math.sin(k * 5.3 + turn * 2.1) : .66); return [Math.cos(a) * out, y + (tip ? -high * .06 : high * .2), Math.sin(a) * out] }
      const lean = (i) => { const [x, , z] = rim(i), flat = Math.hypot(x, z) || 1; return unit([x / flat, .75, z / flat]) }
      const lit = (i) => coarse || !(i % sides % 2) ? 1.22 : .84
      for (let i = 0; i < sides; i++) { const mid = unit([lean(i)[0] + lean(i + 1)[0], 2.2, lean(i)[2] + lean(i + 1)[2]]); face([rim(i), rim(i + 1), [0, y + high, 0]], mid, [lean(i), lean(i + 1), mid], [lit(i), lit(i + 1), .74]) }
    },
    clump: (x, y, z, wide, high, seed, normal, tint) => {
      const rand = (k) => Math.abs(Math.sin(seed * 12.99 + k * 78.23)) * 43758.5 % 1, turn = seed * 2.4
      const side = [0, 1, 2].map((k) => { const a = turn + k * Math.PI * 2 / 3 + (rand(k) - .5) * 1.1, r = wide * (.98 + .34 * rand(k + 3)); return [x + Math.cos(a) * r, y + (rand(k + 6) - .5) * high * 1.3, z + Math.sin(a) * r] })
      const leafy = side.map((v, k) => tint(v) * (.92 + .2 * rand(k + 9)))
      for (const [up, k0] of [[1, 12], [-.7, 15]]) {
        const end = [x + (rand(k0) - .5) * wide * .6, y + up * high * (.72 + .3 * rand(k0 + 1)), z + (rand(k0 + 2) - .5) * wide * .6]
        for (let k = 0; k < 3; k++) { const l = (k + 1) % 3, points = [side[k], side[l], end]; face(points, [(side[k][0] + side[l][0]) / 2 - x, end[1] - y, (side[k][2] + side[l][2]) / 2 - z], points.map(normal), [leafy[k], leafy[l], tint(end)]) }
      }
    },
    ball: (x, y, z, rx, ry = rx, rz = rx, sides = 6, rings = 4) => {
      if (coarse) { if (Math.max(rx, ry, rz) * frame[4] < .014) return; sides = 5; rings = 2 }
      const ragged = colour[3] === 128 ? .42 : 0, n = (i, j) => { const a = i / sides * Math.PI * 2 + (j % 2) * .4, b = j / rings * Math.PI - Math.PI / 2, far = j && j < rings ? 1 + ragged * ((Math.abs(Math.sin((i % sides) * 12.99 + j * 78.23 + x * 371 + y * 193 + z * 517)) * 43758.5) % 1 - .5) : 1; return [Math.cos(a) * Math.cos(b) * far, Math.sin(b) * far, Math.sin(a) * Math.cos(b) * far] }
      const p = (v) => [x + v[0] * rx, y + v[1] * ry, z + v[2] * rz], bend = (v) => [v[0] / rx, v[1] / ry, v[2] / rz]
      for (let j = 0; j < rings; j++) for (let i = 0; i < sides; i++) {
        const a = n(i, j), b = n(i + 1, j), c = n(i + 1, j + 1), d = n(i, j + 1), mid = [a[0] + b[0] + c[0] + d[0], a[1] + b[1] + c[1] + d[1], a[2] + b[2] + c[2] + d[2]]
        if (j) face([p(a), p(b), p(c)], mid, [bend(a), bend(b), bend(c)])
        if (j < rings - 1) face([p(a), p(c), p(d)], mid, [bend(a), bend(c), bend(d)])
      }
    },
    gable: (x, y, z, w, h, d) => {
      const c = (i, k) => [x + i * w / 2, y, z + k * d / 2], r = (i) => [x + i * w / 2, y + h, z]
      quad(c(-1, 1), c(1, 1), r(1), r(-1), [0, 1, 1]); quad(c(-1, -1), c(1, -1), r(1), r(-1), [0, 1, -1])
      face([c(1, 1), c(1, -1), r(1)], [1, 0, 0]); face([c(-1, 1), c(-1, -1), r(-1)], [-1, 0, 0])
    },
    tube: (points, sides = 5, end = false, start = false) => {
      if (coarse) sides = Math.min(sides, 4)
      const rings = points.map(([x, y, z, rx, rz = rx], i) => {
        const along = unit(minus(points[Math.min(points.length - 1, i + 1)].slice(0, 3), points[Math.max(0, i - 1)].slice(0, 3)))
        const u = Math.abs(along[2]) > .9 ? [1, 0, 0] : unit(cross(along, [0, 0, 1])), v = cross(u, along)
        return Array.from({ length: sides }, (_, k) => {
          const a = k / sides * Math.PI * 2 + Math.PI / sides, c = Math.cos(a), t = Math.sin(a)
          return { at: [x + u[0] * c * rx + v[0] * t * rz, y + u[1] * c * rx + v[1] * t * rz, z + u[2] * c * rx + v[2] * t * rz], out: unit([u[0] * c / (rx || 1) + v[0] * t / (rz || 1), u[1] * c / (rx || 1) + v[1] * t / (rz || 1), u[2] * c / (rx || 1) + v[2] * t / (rz || 1)]), along }
        })
      })
      for (let i = 1; i < rings.length; i++) for (let k = 0; k < sides; k++) {
        const a = rings[i - 1][k], b = rings[i - 1][(k + 1) % sides], c = rings[i][(k + 1) % sides], d = rings[i][k], mid = [0, 1, 2].map((j) => a.out[j] + b.out[j] + c.out[j] + d.out[j])
        face([a.at, b.at, c.at], mid, [a.out, b.out, c.out]); if (points[i][3] > .0006) face([a.at, c.at, d.at], mid, [a.out, c.out, d.out])
      }
      for (const [on, ring, sign] of [[end, rings[rings.length - 1], 1], [start, rings[0], -1]]) if (on) for (let k = 2; k < sides; k++) face([ring[0].at, ring[k - 1].at, ring[k].at], ring[0].along.map((x) => x * sign))
    },
    puff: () => { const lever = pivot; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) out.push(u, v, 0, lever, 0, 0, 1, 0, colour[0], colour[1], colour[2], colour[3]) },
    face3: (a, b, c, hint, normals, tints) => face([a, b, c], hint, normals, tints),
    vane: (a, b, c) => { const n = unit(cross(minus(b, a), minus(c, a))), up = n[1] < 0 ? -1 : 1, soft = unit([n[0] * up, n[1] * up + .8, n[2] * up]); face([a, b, c], n, [soft, soft, soft]) },
    leafFan: (x, y, z, count, length, drop) => {
      for (let i = 0; i < count; i++) {
        const a = i / count * Math.PI * 2 + .3, c = Math.cos(a), s = Math.sin(a), w = length * .16
        const mid = [x + c * length * .55, y + length * .12, z + s * length * .55], tip = [x + c * length, y - drop, z + s * length]
        const l = [mid[0] - s * w, mid[1], mid[2] + c * w], r = [mid[0] + s * w, mid[1], mid[2] - c * w]
        face([[x, y, z], l, r], [0, 1, 0]); face([l, tip, r], [0, 1, 0])
      }
    },
  }
  draw(pen)
  const count = out.length / 12, bytes = new ArrayBuffer(count * stride), floats = new Float32Array(bytes), signed = new Int8Array(bytes), plain = new Uint8Array(bytes)
  for (let i = 0; i < count; i++) {
    const from = i * 12, at = i * stride
    for (let k = 0; k < 4; k++) floats[at / 4 + k] = out[from + k]
    for (let k = 0; k < 3; k++) signed[at + 16 + k] = Math.round(out[from + 4 + k] * 127)
    signed[at + 19] = out[from + 7]
    for (let k = 0; k < 4; k++) plain[at + 20 + k] = out[from + 8 + k]
  }
  return { bytes, count }
}

const timber = 0x6b4a2f, plaster = 0xe7d9bd, stone = 0xb3a996, dark = 0x3a322b, skin = 0xd6a67f, iron = 0x8d949a, thatch = 0x776038, tile = 0x9e6e55, clay = 0x8c6a55, slate = 0x716c66, umber = 0x74604f

const linen = 0xbfae8c, leather = 0x80603f, hide = 0x9a7a55, wool = 0x6f5c46, wood = 0x7a5836, steel = 0xa7abad, bronze = 0xb08a4c, hairDark = 0x3f2e20, canvas = 0xb3a586

const crag = (p, x, z, wide, high, seed, shade, band) => {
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
const nugget = (p, x, y, z, size, turn, colour, kind = 'plain') => { p.paint(colour, kind); p.at(x, y, z, turn, 1, () => p.box(0, -size / 2, 0, size, size, size, .7)) }

const tree = (trunk, crown, { drop = trunk * .5, bark = 0x6b5540, girth = .02, sides = 5 } = {}) => shape((p) => { p.move('sway', .05); p.paint(bark); p.cone(0, -.02, 0, girth, girth * .55, trunk - drop + .06, sides); p.at(0, -drop, 0, 0, 1, () => crown(p)) })

const crown = (p, shades, lumps, total = 35) => {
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
const pine = (p, shades, tiers) => tiers.forEach(([y, wide, high], i) => { p.paint(shades[Math.min(2, i)], 'leaf'); p.fringe(y, wide, high, i) })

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

const beast = ({ coat, length = .2, girth = .06, legs = .09, neck = .07, head = .035, shade, extra = () => {} }) => shape((p) => {
  quadruped(p, { coat, length, girth, legs, neck, head, shade })
  extra(p, legs + girth * .9, neck)
  p.move()
})

const figure = (p, { tunic = linen, legs = wool, hair = hairDark, grip = [.022, .098, .029], off = [.006, .085, -.031], swing = true, sides = 5, seated = false }) => {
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
const sculpted = (draw, close = 'near', middle = 'mid', distant = 'far') => {
  let near, far
  const made = () => near ??= bake(draw, close)
  return { get bytes() { return made().bytes }, get count() { return made().count }, get mid() { return bake(draw, middle) }, get far() { return far ??= bake(draw, distant) }, sculpted: true, draw }
}
const herded = (draw) => sculpted(draw, 'herd', 'herd', 'herdFar')
const person = (gear, look = {}) => shape((p) => { figure(p, look); gear(p) })
const bow = (p) => { p.paint(0x8a5c32); p.tube([[.036, .086, .014, .0016], [.06, .108, .014, .0032], [.056, .14, .014, .0046], [.06, .172, .014, .0032], [.036, .194, .014, .0016]], 3); p.paint(0xd9d2c0); p.tube([[.036, .087, .014, .0009], [.004, .146, .008, .0009], [.036, .193, .014, .0009]], 3) }
const cape = (p, high = .143, low = .08, colour = 0xffffff) => { p.paint(colour, colour === 0xffffff ? 'owner' : 'plain'); const a = [-.011, high, -.015], b = [-.011, high, .015], c = [-.023, low, .023], d = [-.023, low, -.023]; p.vane(a, b, c); p.vane(a, c, d) }
const pole = (p, from, to, r = .003, colour = wood) => { p.paint(colour); p.tube([[...from, r], [...to, r * .85]], 3, true) }

const wheel = (p, x, y, z, r, spokes = 7) => {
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
const lot = (draw) => shape((p) => { p.raise(1.45); p.at(0, 0, 0, 0, .98, () => draw(p)) })
const courses = (p, y, w, h, d, colour) => { if (p.coarse) return; p.paint(colour, 'roof'); for (const k of [1, -1]) for (const t of [.04, .36, .68]) { const at = (x, u) => [x, y + h * u + .0025, k * d / 2 * (1 - u)]; p.face3(at(-w / 2, t), at(w / 2, t), at(w / 2, t + .09), [0, 1, k]); p.face3(at(-w / 2, t), at(w / 2, t + .09), at(-w / 2, t + .09), [0, 1, k]) } }
const windows = (p, spots, wide, high, shutter = 0x5d4a3a) => { if (p.coarse) return; for (const [x, y, z, nx, nz] of spots) { p.paint(0xf0e6d0); p.pane(x + nx * .002, y - high * .16, z + nz * .002, wide * 1.45, high * 1.32, nx, nz); p.paint(0xffc45c, 'glow'); p.pane(x + nx * .004, y, z + nz * .004, wide, high, nx, nz); p.paint(shutter); for (const side of [-1, 1]) p.pane(x + nx * .0045 + nz * side * wide * .86, y - high * .06, z + nz * .0045 - nx * side * wide * .86, wide * .34, high * 1.12, nx, nz) } }
const house = (wall, roof, w, h, d, more = () => {}) => lot((p) => {
  p.paint(0xa2967f, 'stone'); p.box(0, -.15, 0, w * 1.07, .167, d * 1.07)
  p.paint(wall, 'stone'); p.box(0, .015, 0, w, h - .015, d); p.paint(roof, roof === 0xffffff ? 'ownerRoof' : 'roof'); p.gable(0, h, 0, w * 1.18, h * .72, d * 1.26)
  courses(p, h, w * 1.185, h * .72, d * 1.26, (roof >> 1 & 0x7f7f7f) + (roof >> 2 & 0x3f3f3f))
  p.paint(0x4a3426); p.box(w * .2, 0, d / 2, w * .22, h * .62, .008); p.paint(0xc4b79c, 'stone'); p.box(w * .2, 0, d / 2 + .012, w * .3, .014, .022); p.box(w * .2, h * .62, d / 2 + .003, w * .27, .01, .01)
  windows(p, [[-w * .22, h * .42, d / 2, 0, 1], [w * .12, h * .42, -d / 2, 0, -1], [w / 2, h * .42, 0, 1, 0], [-w / 2, h * .42, 0, -1, 0]], w * .15, h * .25)
  p.paint(0xe8dcc0); p.box(0, h * 1.72 - .004, 0, w * 1.19, .008, .011); p.paint(0x5a4636); for (const z of [d * .63, -d * .63]) p.box(0, h - .008, z, w * 1.19, .008, .007)
  p.paint(0x6e625a, 'stone'); p.box(-w * .28, h, -d * .2, .018, h * .7, .018); p.paint(0x3a322b); p.box(-w * .28, h * 1.7, -d * .2, .022, .008, .022)
  more(p)
})
const thatched = (p, w, h, d, rise, straw, wall) => {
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
const round = (p, r, h, rise, straw, wall) => {
  p.raise(1.7); p.paint(0xa2967f, 'stone'); p.tube([[0, -.15, 0, r * 1.08], [0, .012, 0, r * 1.05]], 8)
  p.paint(wall); p.tube([[0, .01, 0, r], [0, h, 0, r * .96]], 8)
  p.paint(straw, 'roof'); p.cone(0, h - .012, 0, r * 1.34, r * .62, rise * .52, 9)
  p.paint(straw - 0x0c0a06, 'roof'); p.cone(0, h - .012 + rise * .46, 0, r * .72, 0, rise * .6, 9)
  p.paint(0x5a4632); p.tube([[0, h + rise * .96, 0, .006], [0, h + rise * 1.2, 0, .002]], 4)
  p.paint(dark); p.box(0, 0, r * .97, r * .46, h * .82, .007)
  p.paint(0x6a5138); for (const x of [-r * .3, r * .3]) p.box(x, 0, r * 1.02, .007, h, .007)
  p.paint(0xffc45c, 'glow'); p.box(r * .97, h * .42, 0, .006, h * .28, r * .24)
}
const green = (p, x, z, r) => { p.paint(0x6b5540); p.box(x, -.01, z, r * .22, r * 1.3, r * .22); p.move('sway', r); crown(p, [0x52703c, 0x6c854b, 0x6c854b], [[x, r * 1.75, z, r, r * .9]], 5); p.move() }
const square = (p, r) => {
  p.paint(0x9c917d, 'stone'); p.cone(-r * .46, -.01, r * .5, .026, .024, .036, 7)
  for (const [x, z, high] of [[.86, .18, .034], [-.9, .05, .026], [.5, .72, .022]]) { p.paint(0x6b5540); p.box(x * r, 0, z * r, .01, high * 1.6, .01); p.paint(0x5f7a40); p.ball(x * r, high * 2.3, z * r, high * 1.1, high * 1.2, high * 1.1, 8, 5) }
  for (const [x, z, cloth] of [[.52, .42, 0xc9763f], [.7, .6, 0xe0cfa4], [-.72, .52, 0xa9503a]]) { p.paint(0x74532f); p.box(x * r, 0, z * r, .038, .024, .028); for (const side of [-.019, .019]) p.box(x * r + side, 0, z * r, .004, .052, .004); p.paint(cloth, 'roof'); p.gable(x * r, .05, z * r, .052, .016, .042) }
}
const yard = (p, x, z, w, d) => { if (p.coarse) return; p.paint(0x9a8d76, 'stone'); p.box(x, -.02, z + d / 2, w, .045, .012); p.box(x - w / 2, -.02, z, .012, .045, d); p.paint(0x5f7a40); p.ball(x, .016, z, .022, .02, .022, 7, 4) }
const shed = (p, x, z, turn, roof) => p.coarse || p.at(x, 0, z, turn, 1, () => { p.paint(0xbfa57c, 'stone'); p.box(0, -.04, 0, .062, .09, .048); p.paint(roof, 'roof'); p.gable(0, .05, 0, .074, .028, .064) })
const steps = (p) => { for (let i = 0; i < 3; i++) { p.paint(i % 2 ? 0xc9bda2 : 0xded3b9, 'stone'); p.box(0, -.01, .012 - i * .016, .12 - i * .014, .012 + i * .008, .018) } }
const columns = (p, w, d, y, h, nx, nz) => { for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) if (!i || !k || i === nx - 1 || k === nz - 1) p.cone(-w / 2 + i * w / (nx - 1), y, -d / 2 + k * d / (nz - 1), .013, .011, h, 5) }

export const models = {
  oak: tree(.12, (p) => crown(p, [0x46623a, 0x5a7843, 0x738d4d], [[0, .17, 0, .115, .06], [.05, .19, .04, .075, .05], [-.055, .2, -.03, .08, .052], [.01, .235, -.005, .085, .055], [-.01, .285, .01, .052, .042]])),
  elm: tree(.14, (p) => crown(p, [0x51703a, 0x6b8a46, 0x869f56], [[0, .18, 0, .085, .07], [.025, .25, .015, .072, .065], [-.02, .31, -.01, .05, .055]], 21)),
  linden: tree(.1, (p) => crown(p, [0x3f5d38, 0x537344, 0x698a50], [[-.05, .15, .02, .075, .055], [.055, .14, -.025, .07, .05], [0, .185, 0, .09, .06], [.005, .235, .01, .055, .042]], 28)),
  birch: tree(.17, (p) => crown(p, [0x79904a, 0x8fa558, 0xa5b869], [[0, .2, 0, .062, .06], [.02, .265, .008, .05, .06], [-.012, .32, -.006, .034, .045]], 21), { bark: 0xcdc6b4, girth: .013 }),
  fir: tree(.09, (p) => pine(p, [0x25503a, 0x2f6142, 0x3f7550], [[.06, .11, .12], [.14, .086, .11], [.22, .06, .12]]), { sides: 3 }),
  spruce: tree(.08, (p) => pine(p, [0x1f4638, 0x29573f, 0x376b4a], [[.055, .08, .13], [.14, .066, .12], [.22, .05, .11], [.29, .033, .1]]), { sides: 3 }),
  scots: tree(.21, (p) => crown(p, [0x335c3a, 0x457046, 0x5a8450], [[.02, .21, 0, .09, .032], [-.03, .24, .02, .07, .028], [.005, .275, -.008, .055, .028]], 21), { bark: 0x8a5a3c, girth: .016 }),
  snowFir: tree(.09, (p) => pine(p, [0x3f6252, 0x93aaa6, 0xc4d1d4], [[.06, .11, .12], [.15, .084, .11], [.235, .055, .12]]), { sides: 3 }),
  snowSpruce: tree(.08, (p) => pine(p, [0x35574a, 0x54756a, 0xaebfc0], [[.055, .08, .13], [.14, .065, .12], [.23, .045, .13]]), { sides: 3 }),
  jungle: tree(.26, (p) => crown(p, [0x2f5a38, 0x3b6b40, 0x577f43], [[0, .29, 0, .135, .045], [-.075, .25, .055, .075, .035], [.055, .35, .015, .09, .042]], 21)),
  kapok: tree(.18, (p) => crown(p, [0x2a5236, 0x416e44, 0x678a48], [[0, .17, 0, .1, .055], [.04, .235, -.03, .09, .05], [-.03, .3, .025, .07, .042]], 21)),
  palm: shape((p) => {
    p.move('sway', .05); p.paint(0x7a6448); p.tube([[0, -.02, 0, .017], [.008, .13, 0, .011], [.034, .262, 0, .009]], 3)
    const top = [.034, .262, 0], normal = (v) => unit([(v[0] - top[0]) * 5, .8, v[2] * 5])
    for (let i = 0; i < 12; i++) {
      const young = i % 3 === 2, a = i * 2.39996, c = Math.cos(a), s = Math.sin(a), length = young ? .09 : .15 + (i % 4) * .012, wide = length * .2
      const mid = [top[0] + c * length * .55, top[1] + length * (young ? .55 : .22), s * length * .55], tip = [top[0] + c * length, top[1] + length * (young ? .5 : -.38), s * length]
      const left = [mid[0] - s * wide, mid[1] - .006, mid[2] + c * wide], right = [mid[0] + s * wide, mid[1] - .006, mid[2] - c * wide]
      p.paint(young ? 0x739a48 : 0x54793a, 'leaf')
      for (const [points, lit] of [[[top, left, right], [.7, 1.05, 1.05]], [[left, tip, right], [1.05, 1.3, 1.05]]]) p.face3(...points, [0, 1, 0], points.map(normal), lit)
    }
  }),
  cactus: shape((p) => { p.paint(0x647e52); p.tube([[0, -.01, 0, .016], [0, .05, 0, .019], [.002, .12, 0, .017], [.002, .15, 0, .011], [.002, .16, 0, .0005]], 7); p.tube([[.01, .06, 0, .009], [.04, .072, 0, .01], [.043, .1, 0, .01], [.043, .118, 0, .0005]], 5); p.paint(0x6f8a5a); p.tube([[-.01, .078, .002, .008], [-.032, .09, .006, .0085], [-.034, .116, .007, .0005]], 5) }),
  bush: shape((p) => { p.move('sway', 0); crown(p, [0x52703a, 0x66863f, 0x66863f], [[0, .026, 0, .048, .04], [.042, .018, .02, .03, .026]], 5) }),
  reeds: shape((p) => { p.move('sway', 0); for (let i = 0; i < 7; i++) { p.paint(i % 2 ? 0x8b9a4a : 0x6f8a44); const a = i * 2.4, r = .012 * i; p.cone(Math.cos(a) * r, 0, Math.sin(a) * r, .008, .002, .1 + (i % 3) * .025, 3) } }),
  meadow: shape((p) => { p.move('sway', 0); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .019 * Math.sqrt(i), x = Math.cos(a) * r, z = Math.sin(a) * r, c = Math.cos(a * 3), d = Math.sin(a * 3); p.paint([0xbfc374, 0xcfca7e, 0xaab665][i % 3]); p.vane([x - d * .0032, 0, z + c * .0032], [x + d * .0032, 0, z - c * .0032], [x + c * .015, .015 + (i % 3) * .006, z + d * .015]); if (i % 5 === 1) { p.paint([0xe9cf6a, 0xe6e0cc, 0xc98088][i / 5 | 0]); p.cone(x + .012, .01, z, .007, .004, .005, 4) } } }),
  stones: shape((p) => { p.paint(0xa89a80, 'stone'); p.ball(0, .006, 0, .034, .022, .028, 5, 3); p.paint(0x938468, 'stone'); p.ball(.045, .002, .03, .018, .012, .016, 4, 2); p.ball(-.038, 0, .022, .013, .01, .013, 4, 2) }),
  tuft: shape((p) => { p.move('sway', 0); for (let i = 0; i < 13; i++) { const a = i * 2.4, x = Math.cos(a), z = Math.sin(a), r = .004 + (i % 4) * .007, high = .016 + (i % 5) * .004; p.paint([0xc9bd78, 0xb3ae66, 0xd6c98a][i % 3]); p.vane([x * r - z * .0018, 0, z * r + x * .0018], [x * r + z * .0018, 0, z * r - x * .0018], [x * (r + .019), high, z * (r + .019)]) } }),
  grain: shape((p) => { p.move('sway', 0); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = .011 * Math.sqrt(i * 2), x = Math.cos(a) * r, z = Math.sin(a) * r, c = Math.cos(a), s = Math.sin(a), high = .038 + (i % 4) * .005; p.paint(i % 3 ? 0xdcbc62 : 0xc6aa54); p.vane([x - s * .004, 0, z + c * .004], [x + s * .004, 0, z - c * .004], [x + c * .012, high, z + s * .012]); if (i % 2) { p.paint(0xedd27c); p.ball(x + c * .012, high, z + s * .012, .007, .01, .007, 4, 2) } } }),
  flower: shape((p) => { p.move('sway', 0); for (let i = 0; i < 5; i++) { const x = Math.cos(i * 2.5) * .018 * i, z = Math.sin(i * 2.5) * .018 * i; p.paint(0x6f9648); p.cone(x, 0, z, .004, .002, .016, 3); p.paint([0xdcc264, 0xd08a6c, 0xe6e2d4, 0xb08aae, 0xdcc264][i]); p.ball(x, .019, z, .01, .005, .01, 5, 2) } }),
  rock: shape((p) => { p.paint(0x8e877c); p.ball(0, .02, 0, .06, .045, .05, 5, 3); p.paint(0x9d968a); p.ball(.05, .01, .03, .035, .03, .03, 5, 3) }),
  ironRock: shape((p) => { const shade = [0x8a4a32, 0x6f3b2b, 0x9c5a3a]; crag(p, -.01, -.01, .07, .1, 3, shade, 0x4d5663); crag(p, .07, .025, .045, .055, 8, shade, 0x4d5663); for (const [x, y, z, s] of [[-.02, .11, .0, .034], [.012, .096, -.022, .024], [.074, .062, .02, .026], [-.07, .012, .045, .03], [.03, .01, .068, .022]]) nugget(p, x, y, z, s, x * 40, 0x69727f); nugget(p, -.012, .128, .006, .012, .6, 0xd5dde6, 'glow') }),
  goldRock: shape((p) => { const shade = [0x55535a, 0x46444c, 0x66636a]; crag(p, -.01, -.01, .07, .095, 5, shade, 0xf2b41a); crag(p, .07, .02, .045, .05, 11, shade, 0xf2b41a); for (const [x, y, z, s] of [[-.012, .108, .002, .036], [.022, .088, .022, .024], [-.04, .082, -.018, .022], [.072, .058, .018, .026], [-.065, .014, .05, .03], [.028, .012, .07, .024], [-.03, .006, .072, .018]]) nugget(p, x, y, z, s, x * 40, 0xffc422); for (const [x, y, z, s] of [[-.006, .132, .008, .012], [.074, .076, .026, .009], [-.062, .034, .056, .009]]) nugget(p, x, y, z, s, .7, 0xfff2b0, 'glow') }),
  block: shape((p) => { p.paint(0x9e9686); p.box(0, 0, 0, .1, .06, .07); p.paint(0x8c8475); p.box(.06, 0, .06, .07, .045, .06); p.box(-.01, .06, 0, .06, .04, .05) }),
  vine: shape((p) => { for (const [dz, shift] of [[-.045, 0], [.045, .016]]) { for (const x of [-.082, .082]) pole(p, [x + shift, -.02, dz], [x + shift, .062, dz], .0032, 0x6e5338); p.paint(0x8a6c48); p.box(shift, .044, dz, .164, .003, .003); p.move('sway', .02); for (let i = 0; i < 4; i++) { const x = shift - .057 + i * .038; p.paint([0x55702f, 0x6c863a, 0x4a642c][i % 3], 'leaf'); p.ball(x, .038 + (i % 2) * .008, dz, .019, .017, .009, 5, 3); if (i % 2) { p.paint(0x4e344f); p.tube([[x, .03, dz + .011, .0055], [x + .001, .014, dz + .012, .0006]], 4) } } p.move() } }),
  spice: shape((p) => { p.paint(0xcbb27e); p.cone(0, -.01, 0, .14, .135, .018, 10); [[0, -.055, 0x9c4a32], [.062, .042, 0xa8762e], [-.062, .042, 0xb09a48]].forEach(([x, z, c]) => { p.paint(0x6e4a30); p.cone(x, .005, z, .05, .058, .034, 9); p.paint(c); p.cone(x, .039, z, .053, 0, .07, 9) }) }),
  cotton: shape((p) => { p.move('sway', .02); p.paint(0x4a5c2e, 'leaf'); p.ball(0, .035, 0, .045, .038, .045, 6, 3); p.paint(0xfbf8f0); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? .04 : 0; p.ball(Math.cos(a) * r, .085 - r * .5, Math.sin(a) * r, .022, .021, .022, 5, 3) } }),
  ashlar: shape((p) => { p.paint(0x9b9a94, 'stone'); p.ball(-.08, 0, -.06, .09, .06, .075, 6, 3); p.paint(0xaaa598); p.box(.03, -.02, .02, .11, .07, .08); p.paint(0x989387); p.box(.135, -.02, .03, .07, .055, .075); p.paint(0xb4afa2); p.box(.045, .05, .02, .09, .055, .07); p.paint(0x8f8a7f); p.box(-.03, -.02, .12, .07, .05, .06) }),
  sheaf: shape((p) => { p.move('sway', .02); p.paint(0xb49a58); p.tube([[0, -.008, 0, .024], [0, .042, 0, .012], [0, .08, 0, .026]], 7); p.paint(0x7a5c34); p.tube([[0, .038, 0, .014], [0, .048, 0, .014]], 6); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .006 + (i % 4) * .008, x = Math.cos(a), z = Math.sin(a), y = .122 - r * .7; p.paint(i % 3 ? 0xc9ae68 : 0xb89c5a); p.vane([x * r * .6 - z * .004, .076, z * r * .6 + x * .004], [x * r * .6 + z * .004, .076, z * r * .6 - x * .004], [x * r * 1.5, y, z * r * 1.5]); p.tube([[x * r * 1.3, y - .012, z * r * 1.3, .004], [x * r * 1.6, y + .012, z * r * 1.6, .0006]], 3) } }),
  pelts: shape((p) => { p.paint(timber); for (const x of [-.1, .1]) p.box(x, -.01, 0, .012, .15, .012); p.box(0, .135, 0, .22, .01, .01); for (const [x, c] of [[-.064, 0xc8662f], [0, 0x5a3a28], [.064, 0xe4d9c8]]) { p.paint(c); p.box(x, .045, 0, .044, .09, .008, .6); p.box(x, .022, 0, .016, .03, .008) } }),
  splash: shape((p) => { p.paint(0xc4dfe0); for (let i = 0; i < 16; i++) { if (i % 8 > 4) continue; const a = i * .3927; p.at(Math.cos(a) * .085, 0, Math.sin(a) * .085, -a - Math.PI / 2, 1, () => p.box(0, 0, 0, .034, .002, .004)) } p.paint(0x1f4f5c); for (const [x, z] of [[-.02, .014], [.025, -.022]]) { p.ball(x, 0, z, .032, .003, .011, 7, 3); p.vane([x - .026, .002, z], [x - .048, .002, z + .012], [x - .048, .002, z - .012]) } }),
  cow: herded(cow),
  cowPied: herded(cowPied),
  horseGrey: herded(grey),
  doe: herded(hind),
  sheep: herded(ewe),
  horse: herded(mare),
  deer: herded(stag),
  elephant: shape((p) => {
    p.paint(0x7b746b); p.tube([[-.13, .15, 0, .035, .04], [-.1, .162, 0, .076, .068], [-.01, .155, 0, .074, .066], [.07, .172, 0, .08, .064], [.11, .17, 0, .046, .042]], 5, false, true)
    p.paint(0x6c665e)
    for (const [x, z, side] of [[.072, .04, 'left'], [.072, -.04, 'right'], [-.085, .042, 'right'], [-.085, -.042, 'left']]) { p.move(side, .13); p.tube([[x, .14, z, .033], [x + .004, .06, z, .022], [x, 0, z, .025]], 3) }
    p.move(); p.tube([[-.128, .165, 0, .007], [-.152, .115, 0, .004], [-.154, .075, 0, .007]], 3)
    p.move('graze', .1); p.paint(0x7b746b); p.ball(.135, .19, 0, .054, .06, .048, 5, 3)
    p.tube([[.17, .185, 0, .027], [.198, .13, 0, .019], [.198, .075, 0, .013], [.208, .038, 0, .01], [.228, .036, 0, .006]], 4)
    p.paint(0x857d73)
    for (const k of [1, -1]) { const top = [.122, .236, k * .036], back = [.075, .222, k * .098], low = [.092, .138, k * .08], chin = [.13, .13, k * .04]; p.vane(top, back, low); p.vane(top, low, chin) }
    p.paint(0xded5bd); for (const z of [.024, -.024]) p.tube([[.168, .158, z, .0062], [.205, .118, z * 1.3, .0045], [.238, .122, z * 1.4, .0006]], 3)
    p.move()
  }),
  camel: beast({ coat: 0xb58e58, length: .17, girth: .043, legs: .118, neck: .092, head: .025, shade: 0x8d6c42, extra: (p, b) => { p.move(); p.paint(0xa57f4c); p.tube([[-.045, b + .026, 0, .002], [0, b + .062, 0, .03, .022], [.045, b + .03, 0, .002]], 6) } }),
  fox: beast({ coat: 0xb4602e, length: .1, girth: .023, legs: .036, neck: .02, head: .018, shade: 0x3c2c22, extra: (p, b) => { p.move(); p.paint(0xc8b8a0); p.tube([[-.048, b + .004, 0, .007], [-.085, b - .002, 0, .013], [-.115, b - .012, 0, .001]], 5) } }),
  dog: beast({ coat: 0x86705a, length: .1, girth: .023, legs: .042, neck: .026, head: .018, shade: 0x5e4c3c, extra: (p, b) => { p.move(); p.paint(0x86705a); p.tube([[-.048, b + .006, 0, .006], [-.072, b + .028, 0, .0045], [-.07, b + .046, 0, .001]], 4) } }),
  fish: shape((p) => { p.paint(0x9fb9c4); p.ball(0, 0, 0, .05, .02, .014, 6, 4); p.box(-.06, -.015, 0, .025, .03, .005) }),
  whale: shape((p) => { p.paint(0x34495a); p.ball(0, 0, 0, .2, .07, .075, 8, 5); p.paint(0xc9d2d6); p.ball(.03, -.02, 0, .15, .055, .06, 7, 4); p.paint(0x2c3e4d); p.cone(-.21, -.01, 0, .026, .012, .07, 6); for (const s of [-1, 1]) p.vane([-.2, .055, 0], [-.235, .06, 0], [-.265, .1, s * .09]); p.move('smoke', 0); p.paint(0xeaf4f7); for (const [x, y, z, s] of [[.09, .1, 0, .012], [.085, .132, .012, .015], [.095, .138, -.014, .013], [.09, .165, 0, .01]]) p.ball(x, y, z, s, s, s, 5, 3) }),
  bird: shape((p) => { p.paint(0xb9bcbc); p.ball(0, 0, 0, .022, .007, .007, 5, 3); p.move('wing'); p.paint(0xa6a9aa); for (const z of [1, -1]) { p.vane([.01, 0, 0], [-.008, 0, 0], [-.004, .006, z * .03]); p.vane([.01, 0, 0], [-.004, .006, z * .03], [-.024, 0, z * .056]) } }),
  eagle: shape((p) => { p.paint(0x4c3a2a); p.ball(0, 0, 0, .045, .016, .016, 5, 3); p.move('wing'); for (const z of [1, -1]) { p.vane([.022, 0, 0], [-.02, 0, 0], [-.006, .008, z * .06]); p.vane([.022, 0, 0], [-.006, .008, z * .06], [-.03, 0, z * .11]) } }),
  hut: shape((p) => thatched(p, .092, .056, .074, .064, 0x80683e, 0xd8c7a2)),
  villa: lot((p) => { p.raise(2); yard(p, .09, .05, .06, .09); p.paint(0xf0e3c8); p.box(0, -.06, 0, .13, .14, .08); p.box(-.048, -.06, .06, .034, .12, .05); p.paint(0xb8553a, 'roof'); p.gable(0, .08, 0, .15, .05, .104); p.gable(-.048, .06, .062, .05, .03, .06); courses(p, .08, .151, .05, .104, 0x8a3c29); p.paint(0xf6efe0); columns(p, .07, .03, 0, .06, 3, 2); p.box(.025, .06, .05, .09, .008, .045); windows(p, [[.025, .022, .04, 0, 1], [-.03, .026, -.04, 0, -1], [.03, .026, -.04, 0, -1], [.065, .026, 0, 1, 0], [-.065, .026, 0, -1, 0]], .018, .03) }),
  timber: house(0xeadfc6, 0x86503c, .11, .13, .1, (p) => { shed(p, .075, -.07, .4, 0x74402f); p.paint(timber); for (const x of [-.054, 0, .054]) p.box(x, .015, .05, .007, .112, .004); p.box(0, .07, .05, .114, .007, .004); p.paint(0x8d8272, 'stone'); p.box(.034, .17, -.02, .018, .06, .018) }),
  tenement: lot((p) => { p.paint(0xa8796a, 'stone'); p.box(0, -.06, 0, .12, .3, .11); p.paint(slate, 'roof'); p.box(0, .24, 0, .132, .022, .122); p.box(-.02, .262, 0, .05, .026, .06); p.paint(dark); p.box(0, 0, .056, .024, .045, .005); p.paint(0xffd36a, 'glow'); for (const y of [.075, .135, .19]) for (const x of [-.034, 0, .034]) { p.pane(x, y, .058, .018, .028, 0, 1); if ((x * 90 + y * 70 | 0) % 3) p.pane(x, y, -.058, .018, .028, 0, -1) } p.paint(0x6e4a3c); p.box(.035, .262, -.03, .018, .05, .018) }),
  bank: shape((p) => { p.paint(0xd8cfba, 'stone'); p.box(0, -.06, 0, .2, .09, .16); p.box(0, .03, -.02, .15, .11, .1); p.paint(0xf1e9d8); columns(p, .15, .12, .03, .11, 5, 2); p.box(0, .14, 0, .18, .02, .15); p.paint(0x4f8477, 'roof'); p.gable(0, .16, 0, .19, .05, .16); p.paint(0xe1b64c); p.ball(0, .22, 0, .016, .016, .016, 6, 4) }),
  obelisk: shape((p) => { p.raise(1.35); for (const [w, y, c] of [[.16, -.03, 0x9d9280], [.12, .012, 0xb8ac95], [.085, .036, 0xcfc4ab]]) { p.paint(c, 'stone'); p.box(0, y - .02, 0, w, .044, w) } p.paint(0xeee3c8, 'stone'); p.box(0, .058, 0, .052, .24, .052, .6); p.paint(0x9a7a3c); for (const y of [.09, .15, .21]) { p.pane(0, y, .027 - (y - .058) * .044, .016, .022, 0, 1) } p.paint(0xf0c34a, 'glow'); p.cone(0, .298, 0, .024, 0, .05, 4); for (const x of [-.07, .07]) { p.paint(0x6b4a2f); p.box(x, .012, .07, .007, .1, .007); p.paint(0xffffff, 'owner'); p.box(x, .06, .075, .026, .05, .003); p.paint(0x8a6a3c); p.cone(x, .012, -.07, .012, .017, .035, 6); p.paint(0xffa53b, 'glow'); p.cone(x, .045, -.07, .012, 0, .028, 5) } }),
  well: shape((p) => { p.paint(0x9c917d, 'stone'); p.cone(0, -.03, 0, .06, .055, .08, 9); p.paint(0x27445a); p.cone(0, .05, 0, .044, .04, .004, 9); p.paint(timber); p.box(-.05, 0, 0, .01, .14, .01); p.box(.05, 0, 0, .01, .14, .01); p.paint(thatch, 'roof'); p.gable(0, .13, 0, .15, .05, .1) }),
  garden: shape((p) => { p.paint(0x6a4a30); p.box(0, -.02, 0, .085, .027, .065); p.move('sway', .005); for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * .026, z = i < 3 ? -.014 : .014; p.paint(0x5b8c38, 'leaf'); p.ball(x, .014, z, .012, .013, .012, 5, 3); if (i % 2) { p.paint([0xe9805f, 0xf2d15c, 0xc77fc0][i % 3]); p.ball(x, .028, z, .006, .005, .006, 4, 2) } } }),
  lamp: shape((p) => { p.paint(0x2f3236); p.box(0, -.01, 0, .006, .09, .006); p.paint(0xffe09a, 'glow'); p.ball(0, .09, 0, .011, .013, .011, 5, 3); p.paint(0x2f3236); p.cone(0, .1, 0, .014, 0, .012, 5) }),
  pier: shape((p) => { p.paint(0x8a6a48); for (let i = 0; i < 9; i++) p.box(0, .008, -.19 + i * .046, .1, .014, .04); p.paint(timber); for (const z of [-.15, 0, .16]) for (const x of [-.045, .045]) p.box(x, -.09, z, .014, .135, .014); p.paint(0xc9a56c); p.box(.02, .022, .1, .034, .032, .034) }),
  barrels: shape((p) => { for (const [x, z] of [[0, 0], [.045, .015], [.015, .045]]) { p.paint(0x8a5a35); p.cone(x, 0, z, .022, .022, .048, 7); p.paint(iron); p.cone(x, .03, z, .0235, .0235, .007, 7) } p.paint(0xd8c9a4); p.box(-.05, 0, .02, .045, .035, .045) }),
  hay: shape((p) => { p.paint(0xbd9c52, 'roof'); p.cone(0, -.02, 0, .085, .07, .075, 9); p.cone(0, .055, 0, .07, 0, .065, 9) }),
  lily: shape((p) => { p.paint(0x4f8a3d); for (const [x, z, r] of [[0, 0, .035], [.06, .02, .024], [-.02, .055, .02]]) p.cone(x, .006, z, r, r * .9, .004, 7); p.paint(0xf4e9ee); p.ball(.008, .018, 0, .012, .009, .012, 5, 3) }),
  drift: shape((p) => { p.paint(0xdde5ee); p.ball(0, -.02, 0, .15, .06, .07, 8, 4); p.ball(.09, -.02, .04, .08, .04, .045, 6, 3) }),
  cottage: shape((p) => { thatched(p, .12, .074, .09, .068, 0x8a6d3e, 0xeadfc2); p.paint(0x827969, 'stone'); p.box(.034, .09, -.012, .018, .08, .018); p.paint(0x8a7658); p.box(-.078, -.04, -.008, .038, .08, .062); p.paint(0x7a6640, 'roof'); p.box(-.079, .04, -.008, .048, .009, .076) }),
  townhouse: house(plaster, 0xb8553a, .12, .12, .1, (p) => { shed(p, -.09, -.03, Math.PI / 2, 0x9e4a34); yard(p, .09, .01, .05, .07) }),
  brickhouse: house(0xa27360, slate, .13, .16, .11, (p) => { p.paint(0x7d4a38); p.box(.045, .19, .02, .022, .09, .022) }),
  longhouse: shape((p) => thatched(p, .175, .066, .082, .078, 0x846839, 0xeadbb8)),
  roundhouse: shape((p) => round(p, .068, .058, .086, 0x77603c, 0xe0d2b0)),
  wing: lot((p) => { p.raise(1.8); p.paint(0xece0c4, 'stone'); p.box(-.02, -.06, 0, .13, .15, .08); p.box(.045, -.06, .055, .06, .14, .09); p.paint(0xc59a4e, 'roof'); p.gable(-.02, .09, 0, .154, .058, .104); courses(p, .09, .155, .058, .104, 0x927036); p.at(.045, .08, .055, Math.PI / 2, 1, () => p.gable(0, 0, 0, .11, .045, .078)); p.paint(0x4a3426); p.box(-.03, 0, .042, .024, .05, .006); windows(p, [[-.065, .035, .04, 0, 1], [-.05, .035, -.04, 0, -1], [.01, .035, -.04, 0, -1], [.045, .045, .1, 0, 1], [.075, .045, .055, 1, 0], [-.085, .035, 0, -1, 0]], .018, .03) }),
  court: lot((p) => { p.raise(2.1); p.paint(0xe6d3b0, 'stone'); for (const [x, z, w, d] of [[0, -.045, .15, .045], [-.052, .015, .045, .08], [.052, .015, .045, .08]]) p.box(x, -.06, z, w, .13, d); p.paint(0x9e4a34, 'roof'); p.gable(0, .07, -.045, .164, .044, .064); courses(p, .07, .165, .044, .064, 0x743523); for (const x of [-.052, .052]) p.at(x, .07, .018, Math.PI / 2, 1, () => p.gable(0, 0, 0, .09, .034, .058)); windows(p, [[-.075, .02, .015, -1, 0], [.075, .02, .015, 1, 0], [-.03, .02, -.0675, 0, -1], [.03, .02, -.0675, 0, -1]], .016, .028) }),
  narrow: house(0xd9cdb0, 0x5c6a78, .08, .14, .09, (p) => { p.paint(timber); p.box(0, .07, .045, .082, .007, .004); green(p, -.07, -.02, .028) }),
  gabled: house(0xe2cfa6, 0x74402f, .15, .1, .075, (p) => { p.paint(0xc3a983, 'stone'); p.box(.04, .015, .04, .05, .08, .04); p.paint(0x74402f, 'roof'); p.at(.04, .095, .04, Math.PI / 2, 1, () => p.gable(0, 0, 0, .06, .035, .064)); green(p, -.055, .065, .022) }),
  flats: lot((p) => { p.paint(0xc9b9a0, 'stone'); p.box(0, -.06, 0, .17, .21, .1); p.paint(0x7d8288, 'roof'); p.box(0, .15, 0, .18, .016, .11); p.box(.04, .166, 0, .05, .024, .05); p.paint(0xffd36a, 'glow'); for (const y of [.04, .095]) for (const x of [-.055, -.018, .018, .055]) p.pane(x, y, .053, .016, .026, 0, 1) }),
  tower: lot((p) => { p.paint(0x9aa3aa, 'stone'); p.box(0, -.06, 0, .12, .1, .11); p.paint(0x6d93ad); p.box(0, .04, 0, .085, .3, .08); p.paint(0xdde4e8); for (let y = .08; y < .34; y += .045) p.box(0, y, 0, .09, .007, .085); p.paint(0xffd98a, 'glow'); for (const y of [.093, .183, .228, .318]) p.pane(-.014, y, .0408, .04, .022, 0, 1); p.paint(0x7d868e, 'roof'); p.box(0, .34, 0, .06, .024, .055); p.paint(0x3a3f45); p.box(.012, .364, 0, .005, .07, .005); p.paint(0xffffff, 'owner'); p.box(0, .018, .0565, .05, .012, .004) }),
  office: lot((p) => { p.paint(0xc7c2b8, 'stone'); p.box(0, -.06, 0, .15, .17, .11); p.box(-.012, .11, 0, .11, .09, .09); p.box(-.026, .2, 0, .07, .07, .07); p.paint(0x4f6f8a); for (const y of [.02, .066]) p.pane(0, y, .0556, .13, .02, 0, 1); for (const y of [.13, .168]) p.pane(-.012, y, .0456, .095, .018, 0, 1); p.pane(-.026, .222, .0356, .055, .024, 0, 1); p.paint(0xffd98a, 'glow'); p.pane(.03, .066, .056, .035, .02, 0, 1); p.pane(-.035, .168, .046, .03, .018, 0, 1); p.paint(0x666c72, 'roof'); p.box(.052, .11, 0, .03, .018, .05); p.box(-.026, .27, 0, .074, .01, .074) }),
  slab: lot((p) => { p.paint(0xd9d5cc, 'stone'); p.box(0, -.06, 0, .17, .29, .065); p.paint(0x55788f); for (let y = .012; y < .2; y += .044) p.pane(0, y, .033, .15, .024, 0, 1); p.paint(0xffd98a, 'glow'); for (const [x, y] of [[-.04, .056], [.035, .1], [-.02, .188]]) p.pane(x, y, .0334, .038, .024, 0, 1); p.paint(0xb5604a); p.box(.055, -.02, .006, .022, .25, .06); p.paint(0x6b7076, 'roof'); p.box(0, .23, 0, .176, .012, .07); p.box(-.04, .242, 0, .04, .022, .04) }),
  seat0: shape((p) => { p.raise(1.7); p.paint(0xb0a48c, 'stone'); p.box(0, -.15, 0, .3, .166, .2); thatched(p, .23, .1, .12, .13, 0x87693a, 0xeadbb8); p.paint(0x5f472f); for (const x of [-.02, .1]) pole(p, [x, .016, .092], [x, .09, .092], .0055, 0x5f472f); p.paint(0x8f7848, 'roof'); p.box(.04, .09, .08, .15, .01, .05); p.paint(0xffffff, 'owner'); for (const x of [.006, .074]) p.box(x, .036, .064, .024, .05, .004); p.box(0, .226, 0, .09, .008, .014) }),
  seat1: shape((p) => { square(p, .21); steps(p); p.raise(2.2); p.at(0, 0, -.11, 0, 1.3, () => p.at(0, 0, .1, 0, 1, () => { p.paint(stone, 'stone'); p.box(0, -.03, -.09, .19, .055, .11); p.paint(0xcfc3a8); p.box(0, .025, -.11, .15, .07, .06); for (let i = 0; i < 5; i++) p.cone(-.077 + i * .0385, .025, -.066, .009, .008, .07, 3); p.box(0, .095, -.09, .18, .012, .11); p.paint(tile, 'roof'); p.gable(0, .106, -.09, .19, .045, .12); p.paint(0xffffff, 'owner'); p.box(0, .086, -.043, .05, .012, .004) })) }),
  seat2: shape((p) => { square(p, .22); steps(p); p.raise(1.75); p.at(0, 0, -.11, 0, 1.3, () => p.at(0, 0, .1, 0, 1, () => { p.paint(0xcdbf9f, 'stone'); p.box(-.015, 0, -.1, .2, .1, .085); p.paint(umber, 'roof'); p.gable(-.015, .1, -.1, .22, .06, .115); p.paint(0xc2b293, 'stone'); p.box(.105, 0, -.095, .058, .2, .058); p.paint(umber, 'roof'); p.cone(.105, .2, -.095, .047, 0, .05, 4); p.paint(0xfff1c4, 'glow'); p.box(.105, .15, -.065, .022, .022, .003); for (const x of [-.075, -.035, .005, .045]) p.pane(x, .045, -.055, .016, .03, 0, 1); p.paint(dark); p.box(-.015, .005, -.057, .026, .032, .004); p.paint(0xffffff, 'owner'); p.box(.105, .095, -.064, .026, .05, .003) })) }),
  seat3: shape((p) => { square(p, .23); steps(p); p.raise(1.75); p.at(0, 0, -.11, 0, 1.3, () => p.at(0, 0, .1, 0, 1, () => { p.paint(0xc9c2b2, 'stone'); p.box(0, 0, -.1, .25, .11, .085); p.box(0, 0, -.09, .09, .145, .1); p.paint(slate, 'roof'); p.box(-.083, .11, -.1, .09, .016, .095); p.box(.083, .11, -.1, .09, .016, .095); p.gable(0, .145, -.09, .1, .035, .11); p.paint(0xfff1c4, 'glow'); for (const y of [.03, .07]) for (const x of [-.1, -.068, .068, .1]) p.pane(x, y, -.055, .016, .024, 0, 1); p.box(0, .112, -.039, .022, .022, .003); p.paint(0xe6e0d2); for (let i = 0; i < 4; i++) p.cone(-.035 + i * .0233, 0, -.034, .007, .006, .075, 3); p.paint(0xffffff, 'owner'); p.box(0, .083, -.037, .08, .012, .004) })) }),
  seat4: shape((p) => { square(p, .23); steps(p); p.raise(1.5); p.at(0, 0, -.11, 0, 1.3, () => p.at(0, 0, .1, 0, 1, () => { p.paint(0xd6d0c4, 'stone'); p.box(0, -.02, -.1, .27, .09, .09); p.paint(0x4f6f8a); p.pane(0, .02, -.0545, .25, .03, 0, 1); p.paint(0x7a8389, 'roof'); p.box(0, .07, -.1, .28, .012, .1)
    p.paint(0x6d93ad); p.box(0, .082, -.11, .1, .32, .07); p.paint(0xe6ebee); for (let y = .12; y < .4; y += .05) p.box(0, y, -.11, .106, .008, .076); p.paint(0xffd98a, 'glow'); for (const y of [.14, .24, .34]) p.pane(.018, y, -.0745, .046, .024, 0, 1); p.paint(0xeeeae0, 'stone'); p.box(-.055, .082, -.11, .014, .35, .082); p.box(.055, .082, -.11, .014, .35, .082); p.paint(0x3a3f45); p.box(0, .4, -.11, .006, .09, .006); p.paint(0xffffff, 'owner'); p.box(0, .448, -.098, .05, .03, .004) })) }),
  capitol: shape((p) => { square(p, .235); steps(p); p.raise(1.75); p.at(0, 0, -.11, 0, 1.3, () => p.at(0, 0, .1, 0, 1, () => {
    const marble = 0xd8ccb2, trim = 0xefe6d2, copper = 0x5d8c7e
    p.paint(stone, 'stone'); p.box(0, -.04, -.1, .3, .07, .16); p.paint(marble, 'stone'); p.box(0, .03, -.125, .19, .09, .095)
    p.paint(dark); for (const x of [-.06, -.02, .02, .06]) p.pane(x, .05, -.0772, .016, .044, 0, 1)
    p.paint(trim, 'stone'); for (let i = 0; i < 6; i++) p.cone(-.08 + i * .032, .03, -.058, .0075, .0065, .083, 6)
    p.box(0, .113, -.068, .182, .013, .032); p.paint(tile, 'roof'); p.gable(0, .126, -.068, .188, .036, .036)
    p.paint(trim, 'stone'); p.box(0, .12, -.125, .204, .012, .106); p.paint(marble, 'stone'); p.box(0, .132, -.12, .128, .026, .09)
    p.cone(0, .158, -.12, .048, .048, .04, 12); p.paint(dark); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; p.pane(Math.cos(a) * .0486, .164, -.12 + Math.sin(a) * .0486, .01, .024, Math.cos(a), Math.sin(a)) }
    p.paint(trim, 'stone'); if (!p.coarse) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.cone(Math.cos(a) * .058, .158, -.12 + Math.sin(a) * .058, .0038, .0034, .042, 4) }
    p.cone(0, .198, -.12, .066, .066, .01, 12)
    p.paint(copper); for (let k = 0; k < 5; k++) { const a = k * .29, b = a + .29; p.cone(0, .208 + Math.sin(a) * .062, -.12, Math.cos(a) * .056, Math.cos(b) * .056, (Math.sin(b) - Math.sin(a)) * .062, 12) }
    p.paint(trim); p.cone(0, .269, -.12, .014, .013, .022, 8); p.paint(0xe1b64c); p.cone(0, .291, -.12, .017, 0, .018, 8); p.cone(0, .306, -.12, .0032, 0, .032, 4)
    for (const x of [-.13, .13]) { p.paint(0xd0c3a8, 'stone'); p.box(x, .03, -.11, .066, .07, .1); p.paint(trim, 'stone'); p.box(x, .1, -.11, .072, .009, .108); p.paint(umber, 'roof'); p.gable(x, .109, -.11, .07, .03, .1); p.paint(0xffffff, 'owner'); p.box(x, .048, -.058, .022, .048, .003) }
  })) }),
  watch: shape((p) => { p.paint(0xaa9e88, 'stone'); p.box(0, -.06, 0, .085, .2, .075, .9); p.paint(0x8f8471, 'stone'); p.box(0, .14, 0, .088, .014, .08); p.paint(umber, 'roof'); p.cone(0, .154, 0, .064, 0, .04, 4); p.paint(dark); p.box(0, .085, .036, .016, .026, .004); p.paint(0xffffff, 'owner'); p.box(.026, .07, .037, .016, .05, .003) }),
  cart: shape((p) => { p.paint(timber); p.box(0, .025, 0, .07, .03, .045); p.paint(0x8e877c, 'stone'); p.ball(0, .055, 0, .028, .016, .018, 5, 3); wheel(p, .022, .018, .028, .018); wheel(p, .022, .018, -.028, .018) }),
  rails: shape((p) => { p.paint(0x6b5642); for (let i = 0; i < 9; i++) p.box(-.2 + i * .05, -.004, 0, .016, .01, .07); p.paint(0x5a5e63); for (const z of [-.022, .022]) p.box(0, .004, z, .44, .008, .007) }),
  rack: shape((p) => { p.paint(timber); for (const x of [-.05, .05]) p.box(x, -.01, 0, .008, .09, .008); p.box(0, .074, 0, .11, .007, .007); p.paint(0xb98d62); p.box(-.022, .028, 0, .03, .046, .004); p.paint(0x9a6c48); p.box(.022, .036, 0, .028, .038, .004) }),
  plume: shape((p) => { p.paint(0xffffff); for (let i = 0; i < 5; i++) { p.move('still', i / 5); p.puff() } p.move() }),
  shrine: shape((p) => { p.paint(stone, 'stone'); p.cone(0, -.06, 0, .1, .09, .08, 8); p.paint(0x9a5a3a); for (const x of [-.04, .04]) p.box(x, .02, .035, .012, .09, .012); p.box(0, .1, .035, .12, .012, .016); p.paint(umber, 'roof'); p.gable(0, .112, .035, .13, .028, .035); p.paint(0xe7dcc2, 'stone'); p.box(0, .02, -.03, .05, .065, .035); p.paint(0xffc45c, 'glow'); p.cone(0, .085, -.03, .012, 0, .03, 5) }),
  stable: shape((p) => { p.paint(0x8a6a48); p.box(0, -.05, -.03, .2, .13, .08); p.paint(0x87693a, 'roof'); p.gable(0, .08, -.03, .22, .05, .11); p.paint(dark); for (const x of [-.06, 0, .06]) p.pane(x, -.0, .0112, .038, .055, 0, 1); p.paint(timber); for (let i = 0; i < 6; i++) p.box(-.11 + i * .044, -.02, .09, .008, .06, .008); p.box(0, .022, .09, .23, .007, .006); p.paint(0x7a5232); p.ball(.035, .03, .045, .032, .022, .017, 7, 4); p.box(.062, .035, .045, .012, .04, .012); p.ball(.07, .08, .045, .017, .011, .011, 5, 3); for (const x of [.015, .055]) p.box(x, -.02, .045, .008, .04, .02) }),
  armory: shape((p) => { p.paint(0x8f8a80, 'stone'); p.box(0, -.06, 0, .17, .17, .13); for (let i = 0; i < 4; i++) for (const z of [-.06, .06]) p.box(-.066 + i * .044, .11, z, .022, .024, .014); p.paint(dark); p.pane(0, -.0, .0655, .04, .07, 0, 1); p.paint(0xc8ced4); for (const x of [-.055, .055]) { p.box(x, .03, .069, .03, .036, .004); p.box(x, .0, .07, .004, .09, .004) } p.paint(0x6b7278); p.cone(.12, -.02, .05, .022, .016, .035, 6); p.box(.12, .015, .05, .05, .016, .02); p.paint(0xffffff, 'owner'); p.box(0, .066, .068, .032, .026, .003) }),
  academy: shape((p) => { p.paint(0xb9a98a, 'stone'); p.box(0, -.06, -.04, .24, .15, .08); p.paint(slate, 'roof'); p.gable(0, .09, -.04, .25, .045, .095); windows(p, [[-.08, .04, .001, 0, 1], [-.027, .04, .001, 0, 1], [.027, .04, .001, 0, 1], [.08, .04, .001, 0, 1]], .022, .038); p.paint(0xc9b98f); p.box(0, -.052, .06, .22, .04, .09); p.paint(0x4a4a4a); for (let i = 0; i < 8; i++) p.box(-.08 + (i % 4) * .052, -.012, .04 + Math.floor(i / 4) * .045, .012, .034, .012); p.paint(timber); p.box(.11, -.02, .08, .006, .2, .006); p.paint(0xffffff, 'owner'); p.box(.135, .15, .08, .045, .028, .003) }),
  exchange: shape((p) => { p.paint(0xd9d1bd, 'stone'); p.box(0, -.06, 0, .25, .1, .17); p.box(0, .04, -.02, .22, .11, .11); p.paint(0xf1ebdc); columns(p, .18, .13, .04, .1, 6, 2); p.box(0, .14, .02, .22, .018, .11); p.paint(0xe8dfc8, 'roof'); p.gable(0, .158, .02, .22, .045, .11); p.paint(0x4f8477, 'roof'); p.cone(0, .15, -.04, .05, .044, .05, 10); p.ball(0, .2, -.04, .044, .034, .044, 10, 5); p.paint(0xe1b64c); p.box(0, .23, -.04, .006, .04, .006) }),
  lab: shape((p) => { p.paint(0xe6e8e6, 'stone'); p.box(-.04, -.06, 0, .18, .13, .11); p.paint(0x4f7f9a); p.pane(-.04, .0, .056, .16, .032, 0, 1); p.paint(0x7a8389, 'roof'); p.box(-.04, .07, 0, .19, .012, .12); p.paint(0xcfd8dc); p.cone(.09, -.06, .02, .06, .06, .12, 12); p.ball(.09, .06, .02, .06, .05, .06, 12, 5); p.paint(0x3a4650); p.box(.09, .075, .066, .014, .034, .014); p.paint(0xd4d8da); p.box(-.09, .08, -.02, .006, .05, .006); p.at(-.09, .13, -.02, .6, 1, () => p.cone(0, 0, 0, .006, .034, .016, 10)) }),
  hangar: shape((p) => { p.paint(0x8f9498, 'stone'); p.box(0, -.05, .04, .32, .056, .2); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI, x = -.05 + Math.cos(a) * .072, y = Math.sin(a) * .07; p.paint(i % 2 ? 0xb9c0c5 : 0xa7afb6, 'roof'); p.box(x, .004, -.03, .034, y, .11) } p.paint(dark); p.pane(-.05, .006, .0265, .09, .046, 0, 1); p.paint(0xd6dbe0); p.tube([[.07, .03, .1, .012], [.13, .032, .1, .011], [.165, .034, .1, .004]], 6); p.box(.11, .03, .1, .026, .004, .13); p.box(.075, .035, .1, .014, .03, .004); p.paint(0xc8493a); p.box(.12, .1, -.07, .016, .02, .016); p.paint(0xd9d5cc); p.box(.12, -.0, -.07, .022, .1, .022) }),
  refinery: shape((p) => { p.paint(0x8a857c, 'stone'); p.box(0, -.06, 0, .28, .07, .18); p.paint(0xd8d5cc); for (const [x, z] of [[-.08, -.03], [-.01, .045]]) { p.cone(x, .01, z, .045, .045, .08, 10); p.ball(x, .09, z, .045, .018, .045, 10, 4) } p.paint(0x9aa0a5); p.cone(.07, .01, -.035, .018, .016, .24, 7); p.cone(.11, .01, .03, .014, .012, .18, 7); p.tube([[-.08, .075, .02, .005], [.0, .07, -.035, .005], [.07, .1, -.035, .005], [.11, .09, .03, .005]], 4); p.paint(0xffa53b, 'glow'); p.cone(.07, .25, -.035, .014, 0, .05, 6); p.paint(0xc8493a); p.cone(.11, .14, .03, .0145, .0145, .018, 7) }),
  mast: shape((p) => { p.paint(0xbfc3c4, 'stone'); p.box(-.06, -.06, .02, .12, .13, .09); p.paint(0x4f7f9a); p.pane(-.06, .01, .066, .09, .028, 0, 1); p.paint(0xc8493a); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.tube([[.06 + x * .045, -.02, z * .045, .004], [.06 + x * .008, .42, z * .008, .003]], 4); p.paint(0xeeeeea); for (const y of [.09, .19, .29]) p.box(.06, y, 0, .078 * (1 - y * 1.9) + .012, .007, .078 * (1 - y * 1.9) + .012); p.paint(0xd4d8da); p.at(.06, .3, .025, 0, 1, () => p.ball(0, 0, 0, .024, .024, .009, 8, 4)); p.box(.06, .42, 0, .005, .07, .005); p.paint(0xff5a3c, 'glow'); p.ball(.06, .495, 0, .009, .009, .009, 5, 3) }),
  waterTower: shape((p) => { p.paint(0x6b6f73); for (const x of [-.035, .035]) for (const z of [-.035, .035]) p.tube([[x * 1.4, -.04, z * 1.4, .005], [x * .8, .16, z * .8, .005]], 4); p.paint(0xa8604a, 'stone'); p.cone(0, .15, 0, .058, .058, .08, 10); p.paint(slate, 'roof'); p.cone(0, .23, 0, .065, 0, .045, 10); p.paint(0x8a857c, 'stone'); p.box(.1, -.06, .03, .08, .1, .07); p.paint(umber, 'roof'); p.gable(.1, .04, .03, .09, .03, .085) }),
  shipway: shape((p) => { p.paint(0x8a6a48); p.box(0, -.04, -.06, .17, .045, .3); p.paint(0x6e4e32); p.tube([[0, .05, -.19, .008], [0, .035, -.1, .044], [0, .035, .02, .044], [0, .06, .1, .006]], 7); p.paint(timber); for (const z of [-.13, -.07, -.01, .05]) for (const x of [-.062, .062]) p.tube([[x * 1.25, .0, z, .004], [x * .7, .055, z, .004]], 4); p.box(-.08, .0, -.16, .012, .17, .012); p.box(-.04, .165, -.16, .1, .01, .01); p.paint(0xc9a56c); for (let i = 0; i < 3; i++) p.box(.11, -.02 + i * .014, -.1, .05, .012, .13) }),
  dockCrane: shape((p) => { p.paint(0x9a958a, 'stone'); p.box(0, -.08, 0, .2, .09, .24); p.paint(0xc8493a); for (const x of [-.045, .045]) p.box(x, .01, -.05, .012, .16, .012); p.box(0, .17, -.02, .11, .02, .09); p.box(0, .19, .07, .016, .016, .24); p.paint(dark); p.box(0, .09, .16, .004, .1, .004); for (const [x, y, z, c] of [[0, .05, .16, 0x3f7f8c], [-.05, .01, .06, 0xc8553d], [.0, .01, .06, 0xe0b04a], [.05, .01, .06, 0x5f8a4a], [-.02, .045, .06, 0x3f7f8c]]) { p.paint(c); p.box(x, y, z, .044, .034, .07) } }),
  sphinx: shape((p) => {
    const sand = 0xd9b56f, deep = 0xb98f52, blue = 0x2f5f9a, gold = 0xe8b83c
    p.paint(0xc7a266, 'stone'); p.box(0, -.06, 0, .5, .09, .25)
    p.paint(sand, 'stone'); p.tube([[-.17, .085, 0, .05], [-.1, .09, 0, .075], [.03, .085, 0, .062], [.09, .11, 0, .06]], 8, true, true)
    for (const z of [-.06, .06]) { p.box(.14, .03, z, .14, .032, .036); p.ball(-.13, .065, z, .06, .045, .024, 7, 4) }
    p.paint(deep, 'stone'); p.box(.09, .1, 0, .065, .1, .075, .8)
    p.paint(gold); p.box(.095, .165, 0, .062, .095, .125, .55); p.paint(blue); for (const y of [.178, .2, .222]) p.box(.095, y, 0, .066, .007, .108 - (y - .178))
    p.paint(sand); p.box(.122, .19, 0, .04, .056, .056); p.paint(dark); for (const z of [-.014, .014]) p.box(.143, .222, z, .003, .006, .012)
    p.paint(gold); p.box(.14, .165, 0, .012, .028, .016); p.cone(.095, .26, 0, .03, 0, .026, 6)
  }),
  fort: shape((p) => {
    for (const [x, z, w, d] of [[0, -.3, .6, .07], [-.3, 0, .07, .6], [.3, 0, .07, .6], [-.2, .3, .2, .07], [.2, .3, .2, .07]]) { p.paint(0x8a7454, 'stone'); p.box(x, -.06, z, w, .15, d); p.paint(0x6e5338); for (let i = 0; i < 9; i++) p.cone(x + (w > d ? -w / 2 + (i + .5) * w / 9 : 0), .09, z + (d > w ? -d / 2 + (i + .5) * d / 9 : 0), .022, 0, .06, 5) }
    for (const x of [-.3, .3]) for (const z of [-.3, .3]) { p.paint(0x9b9a94, 'stone'); p.cone(x, -.06, z, .1, .08, .2, 8); p.paint(0x6e5338); p.cone(x, .14, z, .1, 0, .08, 8) }
    p.paint(0x5b4630); p.box(0, -.02, 0, .014, .46, .014); p.paint(0xffffff, 'owner'); p.box(.07, .34, 0, .13, .09, .006)
  }),
  borderWall: shape((p) => {
    const brick = 0xa9906f, cap = 0xc4ab86
    p.paint(brick, 'stone'); p.box(0, -.08, 0, .92, .19, .075)
    p.paint(cap, 'stone'); p.box(0, .11, 0, .92, .012, .09); for (let i = 0; i < 12; i++) p.box(-.42 + i * .076, .122, .033, .036, .028, .02)
    p.paint(brick, 'stone'); p.box(0, -.08, 0, .15, .28, .15); p.paint(cap, 'stone'); p.box(0, .2, 0, .17, .014, .17); for (const x of [-.06, 0, .06]) for (const z of [-.07, .07]) p.box(x, .214, z, .032, .028, .022)
    p.paint(dark); p.pane(0, .12, .0765, .03, .042, 0, 1); p.paint(0x8a3b30, 'roof'); p.gable(0, .244, 0, .13, .05, .11)
  }),
  bath: shape((p) => {
    p.paint(0xdfd3ba, 'stone'); p.box(0, -.06, 0, .3, .08, .22); p.paint(0x4fb3c4); p.box(0, .018, .025, .18, .006, .09)
    p.paint(0xf3ecdc); columns(p, .25, .15, .02, .08, 6, 3)
    p.paint(0xdfd3ba, 'stone'); p.box(0, .02, -.085, .26, .1, .05); p.paint(dark); for (const x of [-.08, 0, .08]) p.pane(x, .028, -.0595, .034, .062, 0, 1)
    p.paint(0xbd6a45, 'roof'); p.gable(0, .12, -.085, .28, .045, .07); p.ball(.1, .1, -.085, .05, .048, .05, 9, 5); p.paint(0xffffff, 'owner'); p.box(-.12, .12, -.058, .04, .04, .003)
  }),
  acropolis: shape((p) => {
    crag(p, 0, 0, .24, .12, 41, [0xb9a98c, 0xa8987c, 0xc9bb9e], 0x7f9050)
    p.paint(0xeee6d2, 'stone'); p.box(0, .1, 0, .28, .035, .18); p.box(0, .135, 0, .26, .012, .16)
    p.paint(0xfaf4e4); for (let i = 0; i < 7; i++) for (const z of [-.062, .062]) p.cone(-.108 + i * .036, .145, z, .009, .008, .095, 7); for (const x of [-.108, .108]) for (const z of [-.022, .022]) p.cone(x, .145, z, .009, .008, .095, 7)
    p.paint(0xd8ccb0, 'stone'); p.box(0, .145, 0, .16, .085, .07); p.paint(0xf1ead8, 'stone'); p.box(0, .24, 0, .25, .02, .155); p.paint(0xc27a52, 'roof'); p.gable(0, .26, 0, .255, .05, .16)
    p.paint(0xd4af48); p.box(.0, .31, 0, .02, .035, .012)
  }),
  staveChurch: shape((p) => {
    const tar = 0x4e3424, wood = 0x6e4a2e, roof = 0x33251c
    p.paint(0x8f897c, 'stone'); p.box(0, -.06, 0, .24, .08, .19); p.paint(wood); p.box(0, .02, 0, .2, .07, .15)
    p.paint(roof, 'roof'); p.gable(0, .09, 0, .24, .075, .2); p.paint(tar); p.box(0, .1, 0, .12, .1, .09); p.paint(roof, 'roof'); p.gable(0, .2, 0, .16, .07, .125)
    p.paint(wood); p.box(0, .23, 0, .06, .08, .055); p.paint(roof, 'roof'); p.cone(0, .31, 0, .054, .012, .09, 4); p.paint(tar); p.cone(0, .4, 0, .012, 0, .09, 5)
    p.paint(0xc9a24a); for (const [x, y] of [[-.12, .165], [.12, .165], [-.08, .27], [.08, .27]]) p.tube([[x, y, 0, .006], [x * 1.18, y + .025, 0, .005], [x * 1.22, y + .055, 0, .002]], 4)
    p.paint(dark); p.pane(0, .022, .0755, .03, .048, 0, 1)
  }),
  ordu: shape((p) => {
    p.paint(0xb59a68); p.cone(0, -.05, 0, .24, .22, .056, 12)
    for (const [x, z, r] of [[0, -.04, .095], [-.13, .08, .055], [.13, .075, .06]]) { p.paint(0xeae2cd); p.cone(x, 0, z, r, r, r * .6, 11); p.paint(0xd8ccb0, 'roof'); p.cone(x, r * .6, z, r * 1.06, r * .22, r * .45, 11); p.paint(0xffffff, 'owner'); p.cone(x, r * .5, z, r * 1.02, r * 1.02, r * .13, 11); p.cone(x, r * 1.05, z, r * .22, 0, r * .18, 8); p.paint(0x6e3b28); p.pane(x, .002, z + r + .001, r * .36, r * .45, 0, 1) }
    p.paint(timber); p.box(.02, 0, .13, .007, .24, .007); p.paint(0xc9a24a); p.ball(.02, .25, .13, .014, .014, .014, 6, 3); p.paint(0x2f2622); p.cone(.02, .2, .13, .03, .006, .045, 8)
    p.paint(0x7a5232); p.ball(-.08, .045, .16, .032, .022, .017, 7, 4); p.box(-.055, .05, .16, .012, .038, .012); p.ball(-.047, .09, .16, .017, .011, .011, 5, 3); for (const x of [-.1, -.064]) p.box(x, .0, .16, .008, .035, .02)
  }),
  satellite: shape((p) => {
    p.paint(0x8a857c, 'stone'); p.box(0, -.06, 0, .32, .08, .22)
    p.paint(0xe8ecee); p.cone(-.07, .02, 0, .032, .032, .27, 10); p.cone(-.07, .29, 0, .032, 0, .08, 10); p.paint(0xc8493a); p.cone(-.07, .2, 0, .0335, .0335, .02, 10); for (const x of [-.11, -.03]) p.box(x, .02, 0, .012, .09, .03, .3)
    p.paint(0x6b7278); p.box(-.14, .02, 0, .02, .34, .02); p.box(-.115, .3, 0, .05, .008, .008)
    p.paint(0xd9dde0); p.box(.08, .02, .02, .02, .09, .02); p.at(.08, .13, .02, .7, 1, () => { p.cone(0, 0, 0, .012, .075, .03, 14); p.paint(0x3a3f45); p.box(0, .02, 0, .005, .05, .005) })
    p.paint(0xe1b64c); p.box(.08, .3, -.04, .034, .034, .034); p.paint(0x335c9e); for (const x of [.02, .14]) p.box(x, .312, -.04, .07, .006, .04); p.paint(0xffffff, 'owner'); p.box(.0, .02, .112, .07, .022, .003)
  }),
  marsColony: shape((p) => {
    p.paint(0xb3603c, 'stone'); p.cone(0, -.05, 0, .27, .24, .06, 13)
    for (const [x, z, r] of [[-.02, -.05, .11], [-.14, .09, .06], [.14, .06, .07]]) { p.paint(0xd6d8d8); p.cone(x, .008, z, r * 1.08, r * 1.04, .022, 12); p.paint(0xbfe2ee); p.ball(x, .03, z, r, r * .82, r, 12, 6); p.paint(0xf1f3f3); for (let i = 0; i < 4; i++) p.tube(Array.from({ length: 7 }, (_, k) => { const a = k / 6 * Math.PI, c = Math.cos(a) * r * 1.02; return [x + c * Math.cos(i * .785), .03 + Math.sin(a) * r * .84, z + c * Math.sin(i * .785), .004] }), 3); p.paint(0x5d9a50); p.ball(x, .05, z + r * .55, r * .35, r * .25, r * .3, 7, 4) }
    p.paint(0xe6e8e8); p.tube([[-.02, .03, -.05, .022], [-.14, .03, .09, .022]], 7); p.tube([[-.02, .03, -.05, .022], [.14, .03, .06, .022]], 7); p.paint(0x6b7278); p.box(.06, .0, .17, .05, .03, .032); for (const x of [.04, .08]) p.ball(x, .012, .19, .012, .012, .008, 6, 3)
    p.paint(0x3a3f45); p.box(.17, .0, -.11, .006, .14, .006); p.paint(0xffffff, 'owner'); p.box(.2, .1, -.11, .05, .034, .003)
  }),
  spaceArray: shape((p) => {
    p.paint(0x9a958a, 'stone'); p.box(0, -.06, 0, .36, .07, .26)
    for (const [x, z, s] of [[-.09, -.05, 1.25], [.1, -.02, .95], [-.01, .09, .7]]) { p.paint(0xc9ced2); p.box(x, .01, z, .022 * s, .1 * s, .022 * s); p.at(x, .11 * s, z, -.5, s, () => { p.paint(0xeef1f3); p.cone(0, 0, 0, .018, .1, .045, 16); p.paint(0xb9c0c6); p.cone(0, .045, 0, .1, .095, .004, 16); p.paint(0x4a5058); p.tube([[-.07, .045, 0, .003], [0, .12, 0, .003], [.07, .045, 0, .003]], 3); p.paint(0xff5a3c, 'glow'); p.ball(0, .12, 0, .009, .009, .009, 5, 3) }) }
    p.paint(0xe6e8e6, 'stone'); p.box(.13, .01, .09, .07, .05, .05); p.paint(0xffd98a, 'glow'); p.pane(.13, .022, .116, .05, .018, 0, 1)
  }),
  biosphere: shape((p) => {
    p.paint(0x8f9a86, 'stone'); p.cone(0, -.05, 0, .24, .23, .07, 16)
    p.paint(0x4f8a3d); for (const [x, z, r] of [[-.07, -.04, .065], [.06, -.06, .055], [.02, .07, .07], [-.09, .08, .045], [.11, .05, .045]]) { p.ball(x, .05, z, r, r * 1.15, r, 8, 5) }
    p.paint(0x6ca348); p.ball(-.01, .13, -.01, .06, .075, .06, 8, 5); p.paint(0x4fa6c4); p.box(.07, .022, .11, .07, .006, .04)
    p.paint(0xf1f4f4); const R = .215; for (let i = 0; i < 6; i++) p.tube(Array.from({ length: 11 }, (_, k) => { const a = k / 10 * Math.PI, c = Math.cos(a) * R; return [c * Math.cos(i * Math.PI / 6), .02 + Math.sin(a) * R, c * Math.sin(i * Math.PI / 6), .0045] }), 3)
    for (const h of [.35, .7, .93]) { const r = R * Math.sqrt(1 - h * h); p.tube(Array.from({ length: 17 }, (_, k) => { const a = k / 16 * Math.PI * 2; return [Math.cos(a) * r, .02 + h * R, Math.sin(a) * r, .004] }), 3) }
  }),
  tomorrow: shape((p) => {
    p.paint(0xd6d2c8, 'stone'); p.cone(0, -.06, 0, .2, .18, .08, 14); p.cone(0, .02, 0, .12, .11, .03, 14)
    for (let k = 0; k < 3; k++) { p.paint([0xe8ecef, 0xc9d6df, 0xaac2d2][k]); p.tube(Array.from({ length: 13 }, (_, i) => { const u = i / 12, a = u * 4.2 + k * 2.094, r = .085 * (1 - u) ** .8 + .006; return [Math.cos(a) * r, .05 + u * .55, Math.sin(a) * r, .017 * (1 - u * .7)] }), 5) }
    p.paint(0x7fe8ff, 'glow'); p.ball(0, .66, 0, .032, .038, .032, 10, 6); for (const [y, r] of [[.24, .1], [.42, .07]]) p.tube(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2; return [Math.cos(a) * r, y + Math.sin(a) * .018, Math.sin(a) * r, .0045] }), 3)
  }),
  airfield: shape((p) => { p.paint(0x55585a, 'stone'); p.box(0, -.05, .05, .36, .056, .09); p.paint(0xf1f1ea); for (let i = 0; i < 5; i++) p.box(-.13 + i * .065, .006, .05, .032, .002, .008); p.paint(0xd9d5cc, 'stone'); p.box(.11, -.05, -.07, .03, .17, .03); p.paint(0x4f7f9a); p.box(.11, .12, -.07, .055, .032, .055); p.paint(slate, 'roof'); p.box(.11, .152, -.07, .064, .008, .064); p.paint(0x9aa0a5, 'roof'); p.box(-.08, -.05, -.07, .13, .08, .07); p.paint(dark); p.pane(-.08, -.0, -.0345, .09, .03, 0, 1); p.paint(0xc9ced2); p.tube([[-.09, .03, .05, .013], [-.01, .033, .05, .012], [.03, .035, .05, .004]], 6); p.box(-.04, .032, .05, .028, .004, .13); p.paint(0xffffff, 'owner'); p.box(-.085, .045, .05, .016, .03, .004) }),
  nuclear: shape((p) => { p.paint(0x8a857c, 'stone'); p.box(0, -.06, 0, .3, .07, .2); for (const [x, z, s] of [[-.075, -.02, 1], [.035, -.05, .85]]) { p.paint(0xdedcd4, 'stone'); p.cone(x, .01, z, .066 * s, .04 * s, .11 * s, 14); p.cone(x, .01 + .11 * s, z, .04 * s, .048 * s, .055 * s, 14); p.paint(0xf6f7f8); p.ball(x, .2 * s, z, .036 * s, .026 * s, .036 * s, 8, 4); p.ball(x + .025, .245 * s, z, .03 * s, .022 * s, .03 * s, 7, 4) } p.paint(0xb9534a, 'stone'); p.box(.09, .01, .045, .08, .06, .06); p.paint(0xd6d8d8); p.ball(.09, .07, .045, .038, .034, .03, 10, 5) }),
  fusion: shape((p) => { p.paint(0xb9bcc0, 'stone'); p.cone(0, -.06, 0, .17, .16, .09, 14); const ring = (r, y, t) => p.tube(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r, t] }), 8); p.paint(0xdfe3e6); ring(.105, .08, .032); p.paint(0x7fe8ff, 'glow'); ring(.105, .114, .01); p.paint(0x5a6068); for (let i = 0; i < 6; i++) { const a = i * 1.047; p.box(Math.cos(a) * .105, .02, Math.sin(a) * .105, .03, .1, .03) } p.paint(0xeef1f3); p.cone(0, .03, 0, .045, .035, .12, 10); p.paint(0x7fe8ff, 'glow'); p.ball(0, .17, 0, .028, .028, .028, 8, 5) }),
  dataCentre: shape((p) => { p.paint(0x8a857c, 'stone'); p.box(0, -.06, 0, .3, .068, .2); for (const z of [-.05, .045]) { p.paint(0x3a4048, 'stone'); p.box(0, .0, z, .26, .085, .065); p.paint(0x6ee7ff, 'glow'); for (const y of [.022, .056]) p.pane(0, y, z + .0335, .23, .008, 0, 1); p.paint(0x9aa0a5, 'roof'); for (let i = 0; i < 4; i++) p.box(-.09 + i * .06, .085, z, .034, .018, .034) } }),
  networkHub: shape((p) => { p.paint(0xd9d5cc, 'stone'); p.box(0, -.06, 0, .16, .13, .12); p.paint(0x4f7f9a); p.pane(0, .0, .061, .13, .03, 0, 1); p.paint(0x7a8389); p.box(0, .07, 0, .03, .24, .03); p.paint(0xeef1f3); for (const [y, a] of [[.2, 0], [.25, 2.2], [.3, 4.2]]) p.at(0, y, 0, a, 1, () => p.ball(.03, 0, 0, .012, .032, .032, 8, 4)); p.paint(0x6ee7ff, 'glow'); p.ball(0, .32, 0, .016, .016, .016, 6, 4) }),
  aiInstitute: shape((p) => { p.paint(0xd6d2c8, 'stone'); p.box(0, -.06, 0, .24, .09, .18); p.paint(0x35485c); p.box(0, .03, 0, .15, .12, .11); p.paint(0x8ff0ff, 'glow'); for (const x of [-.045, 0, .045]) p.pane(x, .045, .056, .008, .09, 0, 1); p.ball(0, .2, 0, .042, .042, .042, 10, 6); p.paint(0xeef1f3); p.tube(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2; return [Math.cos(a) * .07, .2 + Math.cos(a) * .025, Math.sin(a) * .07, .005] }), 4) }),
  warCollege: shape((p) => { p.paint(0x9d8f7a, 'stone'); p.box(0, -.06, -.02, .28, .15, .12); for (const x of [-.14, .14]) { p.box(x, -.06, -.02, .07, .21, .14); for (const dx of [-.022, .022]) p.box(x + dx, .15, .045, .02, .022, .014) } p.paint(slate, 'roof'); p.gable(0, .09, -.02, .21, .06, .14); windows(p, [[-.06, .02, .041, 0, 1], [.06, .02, .041, 0, 1]], .024, .042); p.paint(dark); p.pane(0, -.02, .0415, .045, .07, 0, 1); p.paint(0xffffff, 'owner'); p.box(0, .06, .043, .036, .04, .003); p.paint(0x3a3f45); for (const x of [-.07, .07]) { p.tube([[x, .012, .085, .014], [x, .022, .15, .009]], 7); p.ball(x, .006, .085, .02, .016, .012, 7, 4) } }),
  laser: shape((p) => { p.paint(0x8a857c, 'stone'); p.cone(0, -.06, 0, .13, .11, .11, 10); p.paint(0xc9ced2); p.cone(0, .05, 0, .075, .06, .05, 12); p.ball(0, .11, 0, .06, .048, .06, 12, 6); p.paint(0x4a5058); p.tube([[0, .12, .02, .022], [0, .2, .12, .014]], 8); p.paint(0xff4a3a, 'glow'); p.tube([[0, .2, .12, .006], [0, .34, .26, .002]], 4); p.ball(0, .2, .12, .014, .014, .014, 6, 4); p.paint(0xffffff, 'owner'); p.cone(0, .02, 0, .12, .118, .016, 12) }),
  cellWorks: shape((p) => { p.paint(0xe6e8e6, 'stone'); p.box(0, -.06, -.03, .24, .11, .1); p.paint(0x4f7f9a); p.pane(0, -.0, .021, .2, .026, 0, 1); for (const x of [-.075, 0, .075]) { p.paint(0x9ff0a8, 'glow'); p.cone(x, -.01, .065, .026, .026, .09, 10); p.paint(0xeef1f3); p.ball(x, .08, .065, .028, .018, .028, 10, 4) } p.tube([[-.075, .09, .065, .005], [-.04, .12, .0, .005], [.04, .12, .0, .005], [.075, .09, .065, .005]], 4) }),
  cyberLab: shape((p) => { p.paint(0x2f3742, 'stone'); p.box(0, -.06, 0, .22, .13, .14, .84); p.box(.02, .07, 0, .12, .07, .09, .8); p.paint(0x6ee7ff, 'glow'); p.pane(0, .012, .066, .15, .01, 0, 1); p.pane(.02, .098, .042, .07, .008, 0, 1); p.paint(0xd6d8d8); p.box(-.07, .07, .0, .014, .09, .014); p.box(-.04, .15, 0, .07, .012, .012); p.box(-.01, .11, 0, .01, .046, .01); p.paint(0xc8493a); p.ball(-.01, .105, 0, .012, .012, .012, 5, 3) }),
  forecast: shape((p) => { p.paint(0xd9d5cc, 'stone'); p.box(-.05, -.06, 0, .15, .11, .11); p.paint(slate, 'roof'); p.box(-.05, .05, 0, .16, .012, .12); windows(p, [[-.09, .0, .056, 0, 1], [-.05, .0, .056, 0, 1], [-.01, .0, .056, 0, 1]], .022, .032); p.paint(0x8a9096); for (const x of [.075, .115]) for (const z of [-.02, .02]) p.tube([[x, -.03, z, .004], [(x + .095) / 2, .17, z / 2, .004]], 4); p.paint(0xf6f7f8); p.ball(.095, .21, 0, .052, .052, .052, 12, 7); p.paint(0xc8493a); p.box(-.1, .05, 0, .005, .08, .005); p.box(-.078, .112, 0, .04, .018, .003) }),
  zimbabwe: shape((p) => { p.paint(0x9d9180, 'stone'); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; if (i === 4 || i === 5) continue; p.at(Math.cos(a) * .16, 0, Math.sin(a) * .13, -a, 1, () => p.box(0, -.06, 0, .03, .16 + (i % 3) * .008, .055)) } p.cone(-.04, -.05, -.03, .05, .032, .22, 10); p.cone(.06, -.05, .03, .032, .022, .12, 10); p.paint(0x8a6a4a, 'roof'); for (const [x, z] of [[.03, -.05], [-.07, .05]]) p.cone(x, .01, z, .034, .002, .045, 8) }),
  ruhr: shape((p) => { p.paint(0xa0553c, 'stone'); p.box(-.04, -.06, .02, .24, .12, .13); p.paint(0x586069, 'roof'); for (let i = 0; i < 3; i++) p.gable(-.12 + i * .08, .06, .02, .08, .045, .135); for (const [x, h] of [[.11, .32], [.155, .24], [-.15, .27]]) { p.paint(0x8a4632, 'stone'); p.cone(x, -.05, -.08, .024, .017, h, 8); p.paint(0xb9bcc0); p.ball(x + .015, h - .02, -.08, .03, .024, .026, 6, 3); p.ball(x + .045, h + .012, -.08, .038, .028, .032, 6, 3) } p.paint(0xffc25a, 'glow'); for (const x of [-.11, -.04, .03]) p.pane(x, -.01, .0855, .03, .032, 0, 1) }),
  bolshoi: shape((p) => { p.paint(0xe8d2a8, 'stone'); p.box(0, -.06, -.02, .28, .15, .17); p.paint(0xf6f0e2, 'stone'); for (let i = 0; i < 8; i++) p.cone(-.098 + i * .028, -.05, .085, .009, .008, .12, 8); p.box(0, .07, .075, .23, .016, .04); p.paint(0xb5604a, 'roof'); p.gable(0, .086, .075, .23, .05, .04); p.gable(0, .09, -.03, .29, .075, .16); p.paint(0x6b4a2a); p.box(0, .16, .07, .05, .025, .02); for (const x of [-.018, 0, .018]) p.box(x, .185, .075, .01, .02, .016) }),
  broadway: shape((p) => { for (const [x, h, c] of [[-.11, .2, 0x8a4632], [0, .15, 0x6b5a8a], [.11, .24, 0x4f6a7a]]) { p.paint(c, 'stone'); p.box(x, -.06, -.02, .1, h + .06, .11); p.paint(0xffd98a, 'glow'); for (let y = .09; y < h - .02; y += .045) p.pane(x, y, .036, .07, .018, 0, 1) } p.paint(0xf2b233, 'glow'); p.box(0, .045, .065, .32, .032, .05); p.paint(0xd4485a, 'glow'); p.box(-.11, .09, .045, .022, .09, .006); p.box(.11, .09, .045, .022, .12, .006); p.paint(dark); p.pane(0, -.02, .0365, .26, .055, 0, 1) }),
  redentor: shape((p) => { p.paint(0x5f7f46); p.cone(0, -.06, 0, .18, .05, .19, 8); p.paint(0x8f8a7e, 'stone'); p.cone(.05, -.05, .05, .08, .02, .11, 6); p.paint(0xd9d5cc, 'stone'); p.box(0, .12, 0, .05, .04, .05); p.paint(0xf1f1ea, 'stone'); p.cone(0, .16, 0, .024, .015, .13, 8); p.box(0, .258, 0, .19, .018, .018); p.ball(0, .307, 0, .016, .019, .016, 8, 4) }),
  opera: shape((p) => { p.paint(0x6fa8c8, 'glow'); p.box(0, -.05, 0, .38, .052, .3); p.paint(0xc9a98a, 'stone'); p.box(0, -.04, 0, .32, .075, .2); p.paint(0xf6f4ec); for (const [x, z, s] of [[-.09, .02, 1], [-.01, .02, 1.3], [.08, .02, .9], [.1, -.06, .6]]) { const w = .05 * s, h = .12 * s, d = .045 * s, top = [x + .025 * s, .035 + h, z]; for (const k of [1, -1]) { p.vane([x - w, .035, z + d * k], [x + w * .4, .035, z + d * k * .9], top); p.vane([x - w, .035, z + d * k], [x - w * .1, .035 + h * .72, z + d * k * .4], top) } } }),
  buddha: shape((p) => { p.paint(0x9a958a, 'stone'); p.box(0, -.06, 0, .26, .1, .2); p.box(0, -.06, .12, .1, .06, .05); p.paint(0x5f8a7a); p.ball(0, .075, .01, .11, .04, .075, 12, 5); p.cone(0, .07, -.01, .07, .045, .13, 10); p.ball(0, .235, -.005, .04, .048, .04, 12, 6); p.ball(0, .283, -.012, .018, .016, .018, 8, 4); p.ball(0, .11, .05, .045, .02, .025, 8, 4) }),
  gopuram: shape((p) => { const tints = [0xd4556a, 0x3f8fd2, 0xf2b233, 0x5f9a44]; p.paint(0xd9c49a, 'stone'); p.box(0, -.06, 0, .3, .13, .18); for (let i = 0; i < 6; i++) { const w = .24 - i * .028, d = .15 - i * .018, y = .07 + i * .042; p.paint(tints[i % 4]); p.box(0, y, 0, w, .032, d); p.paint(0xe8d8b0, 'stone'); p.box(0, y + .032, 0, w + .014, .01, d + .012) } p.paint(0xd0a648); for (const x of [-.03, 0, .03]) p.cone(x, .322, 0, .01, 0, .045, 6); p.paint(dark); p.pane(0, -.02, .0915, .05, .08, 0, 1) }),
  sankore: shape((p) => { p.paint(0xb9865a, 'stone'); p.box(0, -.06, 0, .3, .12, .22); for (let i = 0; i < 7; i++) p.cone(-.135 + i * .045, .06, .1, .012, .002, .035, 6); for (let i = 0; i < 5; i++) { const w = .13 - i * .02; p.box(-.02, .06 + i * .045, -.01, w, .047, w) } p.cone(-.02, .285, -.01, .016, .002, .04, 6); p.paint(0x6b4a2f); for (let i = 1; i < 4; i++) for (const k of [-1, 1]) { p.box(-.02 + k * (.068 - i * .01), .075 + i * .045, -.01, .032, .006, .006); p.box(-.02, .075 + i * .045, -.01 + k * (.068 - i * .01), .006, .006, .032) } p.paint(dark); p.pane(.09, -.02, .111, .04, .07, 0, 1) }),
  kilwa: shape((p) => { p.paint(0x6fa8c8, 'glow'); p.box(0, -.05, .13, .34, .052, .08); p.paint(0xe2d6bc, 'stone'); p.box(0, -.06, -.02, .3, .12, .19); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) p.ball(-.105 + i * .07, .062, -.08 + k * .06, .03, .036, .028, 9, 4); p.paint(0x6b4a2f); p.box(.12, -.03, .13, .09, .024, .032); p.box(.12, -.01, .13, .006, .09, .006); p.paint(0xf1ebdc); p.vane([.123, .075, .13], [.123, .012, .13], [.175, .016, .13]); p.paint(dark); for (let i = 0; i < 5; i++) p.pane(-.1 + i * .05, -.02, .076, .028, .055, 0, 1) }),
  contratacion: shape((p) => { p.paint(0xd9a066, 'stone'); p.box(0, -.06, 0, .32, .14, .18); p.paint(0xf1ebdc, 'stone'); p.box(0, .08, 0, .34, .016, .2); for (let i = 0; i < 6; i++) p.box(-.125 + i * .05, -.06, .093, .008, .14, .008); p.paint(0xb5583a, 'roof'); p.gable(0, .096, 0, .32, .05, .18); windows(p, [[-.1, .015, .0915, 0, 1], [-.05, .015, .0915, 0, 1], [.05, .015, .0915, 0, 1], [.1, .015, .0915, 0, 1]], .022, .036); p.paint(dark); p.pane(0, -.02, .092, .042, .08, 0, 1); p.paint(0xffffff, 'owner'); p.box(0, .14, 0, .005, .08, .005); p.box(.026, .185, 0, .046, .03, .003) }),
  basil: shape((p) => { p.paint(0xb5503a, 'stone'); p.box(0, -.06, 0, .28, .1, .22); p.cone(0, .04, 0, .06, .045, .14, 8); p.cone(0, .18, 0, .048, .006, .11, 8); p.paint(0xd0a648); p.ball(0, .3, 0, .016, .022, .016, 8, 4); for (const [x, z, h, a] of [[-.095, -.06, .13, 0x3f8a5a], [.095, -.06, .11, 0xd0a648], [-.095, .06, .09, 0x3f6fb0], [.095, .06, .14, 0xc8493a], [0, .09, .07, 0x5f9a44]]) { p.paint(0xc4654a, 'stone'); p.cone(x, .04, z, .032, .03, h, 8); p.paint(a); p.ball(x, .065 + h, z, .042, .042, .042, 9, 5); p.cone(x, .095 + h, z, .022, .001, .036, 8) } }),
  belem: shape((p) => { p.paint(0x6fa8c8, 'glow'); p.cone(0, -.05, 0, .2, .2, .052, 12); p.paint(0xe9e0c6, 'stone'); p.box(0, -.04, .06, .22, .09, .12); p.cone(0, -.04, .12, .085, .085, .09, 6); for (let i = 0; i < 6; i++) p.box(-.095 + i * .038, .05, .115, .018, .022, .016); p.box(0, -.04, -.035, .11, .26, .1); p.box(0, .22, -.035, .13, .016, .12); p.box(0, .236, -.035, .08, .05, .07); for (const x of [-.055, .055]) for (const z of [-.085, .015]) { p.cone(x, .2, z, .016, .016, .05, 8); p.ball(x, .255, z, .017, .018, .017, 7, 4) } windows(p, [[0, .09, .0165, 0, 1], [0, .15, .0165, 0, 1]], .03, .034) }),
  orszaghaz: shape((p) => { p.paint(0xe2d4b0, 'stone'); p.box(0, -.06, 0, .4, .12, .12); p.box(0, -.06, 0, .13, .15, .15); p.paint(0xa8503c, 'roof'); for (const x of [-.133, .133]) p.gable(x, .06, 0, .13, .05, .125); p.paint(0xe2d4b0, 'stone'); p.cone(0, .09, 0, .056, .056, .06, 12); p.paint(0xa8503c, 'roof'); p.ball(0, .155, 0, .056, .07, .056, 12, 6); p.paint(0xe2d4b0, 'stone'); p.cone(0, .22, 0, .012, .001, .08, 6); for (const x of [-.2, -.07, .07, .2]) for (const z of [-.055, .055]) { p.box(x, -.06, z, .018, .18, .018); p.cone(x, .12, z, .014, 0, .045, 4) } windows(p, [[-.16, -.01, .061, 0, 1], [-.11, -.01, .061, 0, 1], [.11, -.01, .061, 0, 1], [.16, -.01, .061, 0, 1]], .022, .04) }),
  liberty: shape((p) => { p.paint(0x6fa8c8, 'glow'); p.cone(0, -.05, 0, .18, .18, .052, 12); p.paint(0xbdb6a4, 'stone'); p.cone(0, -.05, 0, .11, .11, .07, 8); p.box(0, .02, 0, .085, .11, .085); p.paint(0x6fb39c); p.cone(0, .13, 0, .038, .022, .14, 10); p.ball(0, .288, 0, .019, .022, .019, 8, 4); for (let i = 0; i < 5; i++) { const a = -1.1 + i * .55; p.tube([[Math.sin(a) * .018, .3 + Math.cos(a) * .012, 0, .004], [Math.sin(a) * .045, .3 + Math.cos(a) * .04, 0, .001]], 4) } p.tube([[.018, .25, 0, .011], [.055, .3, 0, .008], [.062, .36, 0, .007]], 6); p.box(-.04, .2, .022, .03, .05, .012); p.paint(0xffc23a, 'glow'); p.ball(.063, .385, 0, .016, .026, .016, 7, 4) }),
  amundsen: shape((p) => { p.paint(0xeef4f8); p.cone(0, -.05, 0, .2, .18, .058, 14); p.paint(0x6b7076); for (const x of [-.1, 0, .1]) for (const z of [-.03, .03]) p.box(x, .0, z - .03, .01, .065, .01); p.paint(0x9fb4c4, 'stone'); p.box(0, .065, -.03, .28, .065, .09); p.paint(0xd9e2e8, 'roof'); p.box(0, .13, -.03, .29, .014, .1); p.paint(0xffd98a, 'glow'); for (let i = 0; i < 6; i++) p.pane(-.11 + i * .044, .085, .0155, .024, .022, 0, 1); p.paint(0xf6f7f8); p.ball(.11, .03, .09, .05, .045, .05, 10, 5); p.paint(0xc8493a); p.box(-.11, .0, .09, .005, .13, .005); p.box(-.086, .1, .09, .044, .026, .003) }),
  hermitage: shape((p) => { p.paint(0x6fae9a, 'stone'); p.box(0, -.06, -.02, .36, .15, .11); p.paint(0xf1ebdc, 'stone'); for (let i = 0; i < 10; i++) p.box(-.162 + i * .036, -.06, .04, .008, .15, .008); windows(p, [[-.126, .035, .036, 0, 1], [-.054, .035, .036, 0, 1], [.054, .035, .036, 0, 1], [.126, .035, .036, 0, 1]], .022, .04); p.box(0, .09, -.02, .37, .014, .12); p.paint(0xd0a648); for (let i = 0; i < 9; i++) p.ball(-.16 + i * .04, .115, .04, .006, .012, .006, 5, 3); p.paint(slate, 'roof'); p.gable(0, .104, -.02, .1, .045, .12) }),
  maracana: shape((p) => { p.paint(0x4f9a4a); p.box(0, -.05, 0, .2, .062, .13); p.paint(0xf1f1ea); p.box(0, .012, 0, .004, .002, .128); p.paint(0xe8e4da, 'stone'); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; p.at(Math.cos(a) * .17, 0, Math.sin(a) * .13, -a, 1, () => { p.paint(0xe8e4da, 'stone'); p.box(0, -.05, 0, .03, .12, .046); p.paint(0xf7f7f4, 'roof'); p.box(-.012, .09, 0, .075, .01, .05); p.paint(i % 2 ? 0x2f8a4a : 0xe0ac2b); p.box(.016, -.05, 0, .006, .13, .012) }) } }),
  terracotta: shape((p) => { p.paint(0x8a6a4a, 'stone'); p.box(0, -.06, 0, .34, .072, .26); p.paint(0xb5704a); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const x = -.13 + i * .052, z = -.075 + k * .05; p.box(x, .012, z, .018, .038, .014); p.ball(x, .062, z, .01, .012, .01, 5, 3) } p.paint(0x6b4a2f); for (const x of [-.17, .17]) p.box(x, .012, 0, .012, .03, .27) }),
  alhambra: shape((p) => { p.paint(0xc97a52, 'stone'); p.box(0, -.06, 0, .32, .11, .2); for (const [x, z, h] of [[-.16, -.1, .21], [.16, -.1, .17], [.16, .1, .2], [-.16, .1, .15], [0, -.1, .26]]) { p.paint(0xc97a52, 'stone'); p.box(x, -.06, z, .07, h, .065); for (const d of [-.022, .022]) p.box(x + d, -.06 + h, z, .018, .022, .065) } p.paint(dark); for (let i = 0; i < 6; i++) p.pane(-.1 + i * .04, -.02, .1015, .022, .042, 0, 1); p.paint(0x3f9ec4, 'glow'); p.box(0, .05, .02, .12, .002, .05) }),
  chichen: shape((p) => { p.paint(0xcfc4a8, 'stone'); for (let i = 0; i < 7; i++) { const w = .33 - i * .035; p.box(0, -.06 + i * .036, 0, w, .038, w) } for (let i = 0; i < 9; i++) { p.paint(0xe3dabc, 'stone'); p.box(0, -.06 + i * .028, .18 - i * .0145, .058, .03, .02); p.box(.18 - i * .0145, -.06 + i * .028, 0, .02, .03, .058) } p.paint(0xcfc4a8, 'stone'); p.box(0, .19, 0, .09, .065, .09); p.paint(dark); p.pane(0, .192, .0455, .028, .042, 0, 1); p.paint(0xb3a68c, 'stone'); p.box(0, .255, 0, .1, .014, .1) }),
  montStMichel: shape((p) => { p.paint(0x6fa8c8, 'glow'); p.cone(0, -.05, 0, .2, .2, .052, 14); p.paint(0x8f8a7e, 'stone'); p.cone(0, -.03, 0, .15, .07, .13, 9); p.paint(0xbdb6a4, 'stone'); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; p.box(Math.cos(a) * .11, .01, Math.sin(a) * .11, .035, .055, .035); p.paint(0x586069, 'roof'); p.cone(Math.cos(a) * .11, .065, Math.sin(a) * .11, .028, 0, .032, 4); p.paint(0xbdb6a4, 'stone') } p.box(0, .1, 0, .11, .09, .07); p.paint(0x586069, 'roof'); p.gable(0, .19, 0, .115, .045, .08); p.paint(0xbdb6a4, 'stone'); p.box(.045, .1, 0, .034, .16, .034); p.paint(0x586069, 'roof'); p.cone(.045, .26, 0, .026, 0, .11, 4) }),
  teocalli: shape((p) => { p.paint(0xb89a74, 'stone'); for (let i = 0; i < 4; i++) p.box(0, -.06 + i * .055, -i * .012, .33 - i * .05, .057, .25 - i * .036); p.paint(0xd2b890, 'stone'); for (let i = 0; i < 8; i++) p.box(0, -.06 + i * .027, .14 - i * .014, .1, .029, .02); for (const [x, c] of [[-.045, 0xb5322c], [.045, 0x2f6fb0]]) { p.paint(0xe6dcc4, 'stone'); p.box(x, .16, -.04, .06, .055, .06); p.paint(c, 'roof'); p.gable(x, .215, -.04, .066, .06, .07); p.paint(dark); p.pane(x, .162, -.0095, .022, .036, 0, 1) } }),
  angkor: shape((p) => { p.paint(0x6fa8c8, 'glow'); p.box(0, -.05, 0, .38, .05, .34); p.paint(0x9a9078, 'stone'); p.box(0, -.04, 0, .31, .065, .27); p.box(0, .025, -.01, .21, .045, .18); for (const [x, z, s] of [[0, -.01, 1.7], [-.085, -.07, 1], [.085, -.07, 1], [-.085, .06, 1], [.085, .06, 1]]) for (let i = 0; i < 5; i++) p.cone(x, .07 + i * .026 * s, z, (.032 - i * .005) * s, (.022 - i * .004) * s, .03 * s, 8) }),
  ziggurat: shape((p) => { for (let i = 0; i < 6; i++) { p.paint(i % 2 ? 0xc0925c : 0xcfa46a, 'stone'); const w = .34 - i * .048; p.box(0, -.06 + i * .058, 0, w, .06, w * .85) } p.paint(0x3f6fb0, 'stone'); p.box(0, .288, 0, .07, .06, .056); p.paint(0xd0a648); p.box(0, .348, 0, .078, .012, .064); p.paint(0xb58a54, 'stone'); for (let i = 0; i < 8; i++) p.box(0, -.06 + i * .032, .235 - i * .022, .06, .034, .03); p.paint(dark); p.pane(0, .292, .029, .022, .036, 0, 1) }),
  greatBath: shape((p) => { p.paint(0xb57e5a, 'stone'); p.box(0, -.06, 0, .34, .085, .25); p.paint(0x3f9ec4, 'glow'); p.box(0, .025, 0, .21, .002, .13); p.paint(0x8a5a3c, 'stone'); for (let i = 0; i < 4; i++) p.box(-.13 + i * .008, .025, 0, .008, .012 - i * .003, .1); for (const z of [-.105, .105]) { for (let i = 0; i < 7; i++) p.box(-.15 + i * .05, .025, z, .014, .072, .014); p.paint(0xc99a6e, 'roof'); p.box(0, .097, z, .33, .012, .04); p.paint(0x8a5a3c, 'stone') } p.box(.145, .025, 0, .036, .075, .18) }),
  artemis: shape((p) => { p.paint(0xd9d0bc, 'stone'); for (let i = 0; i < 3; i++) p.box(0, -.06 + i * .02, 0, .36 - i * .02, .024, .24 - i * .02); p.paint(0xf1ebdc, 'stone'); for (let i = 0; i < 8; i++) for (const z of [-.082, .082]) p.cone(-.14 + i * .04, 0, z, .01, .008, .13, 8); for (const x of [-.14, .14]) for (let k = 1; k < 4; k++) p.cone(x, 0, -.082 + k * .041, .01, .008, .13, 8); p.box(0, 0, 0, .2, .12, .09); p.box(0, .13, 0, .33, .022, .2); p.paint(0xb5583a, 'roof'); p.gable(0, .152, 0, .33, .055, .2); p.paint(0xd0a648); p.ball(0, .222, 0, .014, .018, .014, 8, 4) }),
  oracle: shape((p) => { p.paint(0x8f8a7e, 'stone'); p.ball(-.08, -.01, -.08, .11, .09, .08, 8, 4); p.ball(.09, -.02, -.09, .1, .065, .07, 8, 4); p.paint(0xd9d0bc, 'stone'); p.cone(0, -.06, .02, .13, .13, .08, 16); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; p.paint(0xf1ebdc, 'stone'); p.cone(Math.cos(a) * .095, .02, .02 + Math.sin(a) * .095, .012, .01, .11, 8) } p.paint(0xd9d0bc, 'stone'); p.cone(0, .13, .02, .112, .112, .018, 16); p.paint(0x6b7076, 'roof'); p.cone(0, .148, .02, .11, .01, .05, 16); p.paint(0xb0764e, 'stone'); p.cone(0, .02, .02, .016, .024, .034, 8); p.paint(0xffb347, 'glow'); p.ball(0, .068, .02, .014, .022, .014, 6, 3) }),
  apadana: shape((p) => { p.paint(0xbfa57e, 'stone'); p.box(0, -.06, 0, .36, .09, .24); for (let i = 0; i < 5; i++) p.box(0, -.06 + i * .016, .16 - i * .009, .16, .018, .02); p.paint(0xe6dcc4, 'stone'); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) { const x = -.14 + i * .056, z = -.075 + k * .068; p.cone(x, .03, z, .011, .008, .17, 8); p.paint(0x8a6a4a, 'stone'); p.box(x, .2, z, .034, .016, .016); p.paint(0xe6dcc4, 'stone') } p.paint(0x2f6f8a, 'roof'); p.box(0, .216, -.007, .34, .024, .19); p.paint(0xd0a648); p.box(0, .24, -.007, .35, .008, .2) }),
  mausoleum: shape((p) => { p.paint(0xcfc4ac, 'stone'); p.box(0, -.06, 0, .24, .15, .18); p.paint(0xb3a68c, 'stone'); p.box(0, .09, 0, .25, .014, .19); p.paint(0xf1ebdc, 'stone'); p.box(0, .104, 0, .15, .09, .1); for (let i = 0; i < 6; i++) for (const z of [-.07, .07]) p.cone(-.09 + i * .036, .104, z, .008, .007, .09, 8); p.box(0, .194, 0, .23, .016, .17); for (let i = 0; i < 6; i++) { p.paint(i % 2 ? 0xd9d0bc : 0xc9bfa8, 'stone'); p.box(0, .21 + i * .016, 0, .21 - i * .032, .018, .155 - i * .024) } p.paint(0xd0a648); p.box(0, .31, 0, .04, .022, .018); p.ball(.014, .345, 0, .009, .016, .008, 6, 3); p.paint(dark); p.pane(0, -.02, .092, .045, .07, 0, 1) }),
  barkal: shape((p) => { p.paint(0xa8603c, 'stone'); p.cone(-.03, -.06, -.06, .19, .12, .17, 9); p.cone(-.05, .11, -.07, .12, .1, .03, 9); p.paint(0xc28458, 'stone'); p.cone(.12, -.06, -.07, .045, .018, .2, 6); p.paint(0xe3c48c, 'stone'); for (const x of [-.08, .06]) { p.box(x, -.05, .11, .08, .1, .04); p.box(x, .05, .11, .07, .012, .034) } p.paint(dark); p.pane(-.01, -.045, .128, .036, .06, 0, 1); p.paint(0xd9b678, 'stone'); p.box(-.01, .005, .11, .075, .014, .034); p.paint(0xc49a62, 'stone'); for (let i = 0; i < 4; i++) for (const x of [-.055, .035]) p.box(x, -.05, .15 + i * .026, .014, .022, .016) }),
  machu: shape((p) => { p.paint(0x4f7f3a); p.cone(.09, -.06, -.1, .13, .012, .34, 7); p.cone(-.12, -.06, -.11, .09, .01, .21, 7); for (let i = 0; i < 5; i++) { p.paint(0x9a958a, 'stone'); const w = .34 - i * .05; p.box(-.01, -.06 + i * .032, .06 - i * .022, w, .032, .16 - i * .012); p.paint(0x6f9a44); p.box(-.01, -.028 + i * .032, .132 - i * .028, w - .01, .003, .02) } for (const [x, z] of [[-.08, .0], [.0, -.02], [.07, .01]]) { p.paint(0xaaa498, 'stone'); p.box(x, .1, z, .052, .038, .044); p.paint(0xb08a4a, 'roof'); p.gable(x, .138, z, .058, .028, .05); p.paint(dark); p.pane(x, .102, z + .0225, .012, .022, 0, 1) } }),
  odeon: shape((p) => { p.paint(0xd8ccb0, 'stone'); for (let r = 0; r < 4; r++) for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI, far = .07 + r * .03; p.box(Math.cos(a) * far, -.05, Math.sin(a) * far * .9 + .03, .036, .066 + r * .024, .03) } p.paint(0xe9e0cc, 'stone'); p.box(0, -.05, .09, .2, .07, .045); for (const x of [-.08, -.027, .027, .08]) p.cone(x, .02, .09, .01, .009, .07, 8); p.box(0, .09, .09, .2, .014, .04); p.paint(0xffffff, 'owner'); p.pane(0, .03, .068, .09, .045, 0, -1) }),
  stadium: shape((p) => { p.paint(0x4f9a4a); p.box(0, -.05, 0, .19, .062, .1); p.paint(0xf1f1ea); p.box(0, .012, 0, .004, .002, .098); p.paint(0xcfd3d6, 'stone'); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; p.at(Math.cos(a) * .155, 0, Math.sin(a) * .11, -a, 1, () => { p.paint(0xcfd3d6, 'stone'); p.box(0, -.05, 0, .034, .13, .06); p.paint(i % 2 ? 0xffffff : 0xdfe3e6, i % 2 ? 'owner' : 'plain'); p.box(.006, .08, 0, .044, .01, .062) }) } p.paint(0x6b7076); for (const x of [-.15, .15]) for (const z of [-.11, .11]) { p.box(x, -.04, z, .008, .22, .008); p.paint(0xffefb0, 'glow'); p.box(x, .18, z, .032, .022, .012); p.paint(0x6b7076) } }),
  stepTemple: shape((p) => { p.paint(0xc29a66, 'stone'); for (let i = 0; i < 3; i++) p.box(0, -.05 + i * .052, -.02, .25 - i * .065, .054, .2 - i * .052); p.paint(0xd8b47c, 'stone'); p.box(0, .106, -.02, .06, .05, .05); p.paint(0x2f6f9a, 'roof'); p.box(0, .156, -.02, .072, .012, .062); p.paint(dark); p.pane(0, .106, .0055, .022, .034, 0, 1); p.paint(0xe0c28e, 'stone'); for (let i = 0; i < 9; i++) p.box(0, -.05 + i * .0175, .155 - i * .0145, .05, .019, .018); p.paint(0x4f8a3d); for (const x of [-.16, .16]) { p.paint(0x6b4a2f); p.box(x, -.04, .08, .008, .07, .008); p.paint(0x4f8a3d); p.ball(x, .05, .08, .032, .016, .032, 7, 3) } p.paint(0xffffff, 'owner'); p.box(.022, .17, -.02, .004, .05, .004); p.box(.04, .195, -.02, .032, .022, .003) }),
  walledGarden: shape((p) => { p.paint(0x6f9a46); p.box(0, -.05, 0, .32, .058, .28); p.paint(0xd9b98a, 'stone'); for (const z of [-.14, .14]) p.box(0, -.04, z, .34, .095, .018); for (const x of [-.165, .165]) p.box(x, -.04, 0, .018, .095, .28); p.paint(0x6fc4d8, 'glow'); p.box(0, .009, 0, .29, .002, .026); p.box(0, .009, 0, .026, .002, .25); p.cone(0, .009, 0, .04, .04, .008, 10); for (const x of [-.09, .09]) for (const z of [-.072, .072]) { p.paint(0x2f5a34); p.cone(x - .032, .006, z, .016, .001, .09, 7); p.paint(0x4f8a3d); p.ball(x + .028, .045, z, .03, .028, .03, 7, 4); p.paint(0xd4485a); p.ball(x, .018, z + .034, .012, .01, .012, 5, 3) } p.paint(0xe9e0cc, 'stone'); for (const x of [-.022, .022]) for (const z of [-.13, -.092]) p.box(x, .0, z, .006, .08, .006); p.paint(0x2f7a8a, 'roof'); p.ball(0, .085, -.111, .036, .026, .034, 10, 4); p.paint(dark); p.pane(0, -.01, .1495, .036, .06, 0, 1) }),
  maize: shape((p) => { p.move('sway', 0); for (let i = 0; i < 6; i++) { const a = i * 2.39996, r = .016 * Math.sqrt(i) * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .12 + .02 * (i % 3); p.paint(0x7ea23c); p.cone(x, 0, z, .006, .004, h, 5); for (let k = 0; k < 3; k++) { const b = a + k * 2.1, y = .03 + k * .028; p.paint(0x6f9a34); p.vane([x, y, z], [x + Math.cos(b) * .045, y + .03, z + Math.sin(b) * .045], [x, y + .022, z]) } p.paint(0xe8c23c); p.cone(x + .01, h * .55, z, .011, .003, .038, 6); p.paint(0xd9c27a); p.cone(x, h, z, .004, .001, .024, 4) } }),
  rice: shape((p) => { p.paint(0x6c5638); p.box(0, -.014, 0, .2, .018, .16); p.paint(0x5f9ab0, 'glow'); p.box(0, .004, 0, .176, .002, .136); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = -.063 + i * .042, z = -.042 + j * .042; p.paint(j % 2 ? 0x9abc4a : 0xb6c65a); for (let k = 0; k < 3; k++) p.cone(x + (k - 1) * .007, .004, z + (k % 2) * .006, .004, .0006, .038 + (k % 2) * .012, 4) } }),
  citrus: shape((p) => { p.paint(0x6b4a2f); p.cone(0, 0, 0, .012, .009, .05, 6); p.paint(0x2f6a34); p.ball(0, .085, 0, .058, .05, .058, 8, 5); p.paint(0xf29a1e); for (let i = 0; i < 9; i++) { const a = i * 2.39996, y = .065 + (i % 4) * .014, r = .053; p.ball(Math.cos(a) * r, y, Math.sin(a) * r, .012, .012, .012, 6, 4) } }),
  cocoaTree: shape((p) => { p.paint(0x7a5232); p.cone(0, 0, 0, .012, .007, .09, 6); p.paint(0x477a32); p.ball(0, .11, 0, .056, .03, .056, 7, 4); for (let i = 0; i < 5; i++) { const a = i * 2.4; p.paint([0xc25a24, 0xd89a2a, 0x8a3a1e][i % 3]); p.ball(Math.cos(a) * .017, .03 + i * .013, Math.sin(a) * .017, .01, .019, .01, 6, 4) } }),
  coffeeBush: shape((p) => { p.paint(0x2f5a2c); p.ball(0, .035, 0, .045, .042, .045, 7, 4); p.ball(.02, .065, .008, .026, .024, .026, 6, 3); for (let i = 0; i < 12; i++) { const a = i * 2.39996, y = .018 + (i % 5) * .012; p.paint(i % 4 ? 0xb3231c : 0xd9702a); p.ball(Math.cos(a) * .043, y, Math.sin(a) * .043, .0075, .0075, .0075, 5, 3) } }),
  dyeVats: shape((p) => { [[-.055, -.01, 0x6a2a8a], [.05, -.03, 0x1f4fa8], [.01, .055, 0xc0262e]].forEach(([x, z, c]) => { p.paint(0x8a6a4a, 'stone'); p.cone(x, -.005, z, .042, .046, .038, 10); p.paint(c, 'glow'); p.cone(x, .032, z, .037, .037, .003, 10) }); p.paint(0x6b4a2f); p.box(.0, .03, -.09, .006, .09, .006); p.box(.11, .03, -.06, .006, .09, .006); p.paint(0xc8356a); p.vane([.0, .11, -.09], [.11, .11, -.06], [.055, .05, -.075]) }),
  beeSkeps: shape((p) => { p.paint(0x7a5a38); p.box(0, -.005, 0, .17, .016, .07); [[-.052, 0], [.004, .006], [.058, -.004]].forEach(([x, z]) => { p.paint(0xd9ab48); for (let k = 0; k < 4; k++) p.cone(x, .012 + k * .016, z, .028 - k * .005, .024 - k * .005, .016, 9); p.paint(0x2a1c10); p.box(x, .018, z + .027, .012, .01, .004) }); p.paint(0xf2b41a); for (let i = 0; i < 6; i++) p.ball(Math.cos(i * 2.4) * .08, .08 + (i % 3) * .018, Math.sin(i * 2.4) * .045, .005, .004, .004, 4, 2) }),
  incenseTree: shape((p) => { p.paint(0x9a8266); p.tube([[0, 0, 0, .014], [-.012, .05, 0, .011], [.006, .085, 0, .008]], 6); for (const [x, y, z] of [[-.04, .1, .01], [.035, .11, -.012], [.004, .13, .014]]) { p.paint(0x9a8266); p.tube([[0, .065, 0, .005], [x, y, z, .003]], 4); p.paint(0x8a9450); p.ball(x, y + .006, z, .03, .012, .03, 7, 3) } p.paint(0xb08a50, 'stone'); p.cone(.055, -.004, .045, .018, .026, .024, 8); p.paint(0xe9a84a, 'glow'); p.ball(.055, .022, .045, .016, .008, .016, 6, 3); p.paint(0xd8d8d4, 'glow'); for (let k = 0; k < 3; k++) p.ball(.055 + .008 * k, .045 + k * .022, .045, .007 + k * .003, .008, .007 + k * .003, 5, 3) }),
  olive: shape((p) => { p.paint(0x8a755a); p.tube([[0, 0, 0, .022], [.01, .03, .004, .014], [-.006, .06, 0, .011]], 7); for (const [x, y, z, r] of [[-.035, .082, 0, .036], [.032, .09, -.012, .034], [.002, .104, .022, .032]]) { p.paint(0x8d9c6c); p.ball(x, y, z, r, r * .72, r, 7, 4); p.paint(0x2e2a36); for (let i = 0; i < 4; i++) p.ball(x + Math.cos(i * 2.2) * r * .9, y - .008, z + Math.sin(i * 2.2) * r * .9, .006, .007, .006, 4, 3) } }),
  mulberry: shape((p) => { p.paint(0x6b4a2f); p.cone(0, 0, 0, .012, .009, .055, 6); p.paint(0x5f9a3c); p.ball(0, .09, 0, .056, .048, .056, 7, 4); p.paint(0xfaf6e6, 'glow'); for (let i = 0; i < 9; i++) { const a = i * 2.39996, y = .07 + (i % 4) * .013; p.ball(Math.cos(a) * .052, y, Math.sin(a) * .052, .008, .012, .008, 6, 3) } }),
  cane: shape((p) => { p.move('sway', 0); for (let i = 0; i < 9; i++) { const a = i * 2.39996, r = .012 * Math.sqrt(i) * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .13 + .025 * (i % 3); p.paint(i % 2 ? 0xc9b45a : 0x9a9a48); p.cone(x, 0, z, .007, .006, h, 5); p.paint(0xb9924a); for (let k = 1; k < 4; k++) p.cone(x, h * k / 4, z, .0082, .0082, .005, 5); p.paint(0x74a83c); for (const s of [-1, 1]) p.vane([x, h, z], [x + s * .04 * Math.cos(a), h + .018, z + s * .04 * Math.sin(a)], [x, h + .012, z]) } }),
  teaRows: shape((p) => { p.paint(0x8a6238); p.box(0, -.012, 0, .2, .016, .17); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { p.paint((i + j) % 2 ? 0x3f7a3a : 0x589a44); p.ball(-.075 + i * .03, .018, -.05 + j * .05, .019, .019, .017, 6, 3) } }),
  tobaccoPlant: shape((p) => { p.paint(0x7c9a3c); p.cone(0, 0, 0, .006, .004, .09, 5); for (let k = 0; k < 8; k++) { const a = k * 2.39996, y = .008 + k * .009, r = .075 - k * .005; p.paint(k % 3 ? 0x5f9a3a : 0x9aa63c); p.vane([0, y, 0], [Math.cos(a - .35) * r * .7, y + .02, Math.sin(a - .35) * r * .7], [Math.cos(a) * r, y + .012, Math.sin(a) * r]); p.vane([0, y, 0], [Math.cos(a) * r, y + .012, Math.sin(a) * r], [Math.cos(a + .35) * r * .7, y + .02, Math.sin(a + .35) * r * .7]) } p.paint(0xe8a0b4); p.ball(0, .1, 0, .012, .009, .012, 6, 3) }),
  truffles: shape((p) => { p.paint(0x6a4a30, 'stone'); p.ball(0, -.006, 0, .07, .016, .06, 8, 3); [[-.025, .0, .022], [.022, .016, .018], [.005, -.028, .015]].forEach(([x, z, r]) => { p.paint(0x2c1e18, 'stone'); p.ball(x, .012, z, r, r * .8, r, 6, 4) }); p.paint(0xd9c8a8); for (const [x, z] of [[.05, -.02], [-.052, -.03]]) { p.cone(x, 0, z, .006, .005, .028, 5); p.paint(0xa8503c); p.ball(x, .03, z, .018, .009, .018, 7, 3); p.paint(0xd9c8a8) } }),
  copperRock: shape((p) => { const shade = [0x8a5a44, 0x754a38, 0x9c6a4c]; crag(p, -.01, -.01, .066, .09, 6, shade, 0xe07a3a); crag(p, .068, .024, .044, .052, 12, shade, 0x3fae94); p.paint(0xe07a3a); p.ball(-.055, .014, .05, .019, .016, .019, 5, 3); p.paint(0x3fae94); p.ball(-.03, .012, .066, .014, .012, .014, 5, 3) }),
  amberLumps: shape((p) => { p.paint(0x5a4432, 'stone'); p.ball(0, -.004, 0, .075, .022, .062, 7, 3); [[-.028, .006, .026], [.028, -.012, .022], [.012, .036, .017], [.052, .03, .013]].forEach(([x, z, r], i) => { p.paint(i % 2 ? 0xf2a11e : 0xd9761a, 'glow'); p.ball(x, .024, z, r, r * .85, r, 5, 3) }) }),
  diamonds: shape((p) => { p.paint(0x44444e, 'stone'); p.ball(0, -.002, 0, .08, .03, .068, 7, 3); [[-.026, 0, .02, .07], [.022, -.012, .016, .056], [.012, .03, .012, .038], [-.048, .026, .01, .03]].forEach(([x, z, r, h]) => { p.paint(0xcdeef8, 'glow'); p.cone(x, .018, z, r, r * .9, h * .55, 6); p.paint(0xf4fcff, 'glow'); p.cone(x, .018 + h * .55, z, r * .9, 0, h * .45, 6) }) }),
  jade: shape((p) => { p.paint(0x2f8a5a); p.ball(-.01, .03, 0, .058, .046, .05, 6, 4); p.paint(0x4fae74); p.ball(.052, .018, .026, .032, .028, .03, 5, 3); p.paint(0x8ad8a4, 'glow'); p.ball(-.02, .066, .012, .022, .012, .018, 5, 3); p.paint(0x2f8a5a); p.ball(-.062, .01, .032, .022, .018, .022, 5, 3) }),
  marbleBlocks: shape((p) => { p.paint(0xf1efe8); p.box(-.04, 0, 0, .08, .05, .058); p.box(.048, 0, .014, .07, .038, .05); p.box(-.014, .05, -.004, .062, .042, .046); p.paint(0x9a9aa6); p.box(-.04, .02, .03, .066, .004, .002); p.box(-.014, .07, .02, .05, .004, .002); p.box(.048, .016, .04, .05, .003, .002) }),
  gypsum: shape((p) => { p.paint(0xb8a88c, 'stone'); p.ball(0, -.004, 0, .072, .024, .062, 7, 3); for (let i = 0; i < 7; i++) { const a = i * 2.39996, r = .012 * Math.sqrt(i) * 1.6; p.paint(i % 2 ? 0xf6ece0 : 0xe8d8cc); p.tube([[Math.cos(a) * r, .01, Math.sin(a) * r, .012], [Math.cos(a) * r * 2.1, .055 + (i % 3) * .016, Math.sin(a) * r * 2.1, .002]], 4) } }),
  mercuryPool: shape((p) => { const shade = [0x9a2f24, 0x7e241c, 0xb03a2a]; crag(p, -.035, -.02, .05, .066, 9, shade, 0xd4483a); crag(p, .05, -.03, .034, .04, 14, shade, 0xd4483a); p.paint(0xd4dade, 'glow'); p.cone(.012, .002, .045, .044, .042, .006, 10); p.ball(.07, .01, .045, .014, .008, .014, 7, 3) }),
  saltPiles: shape((p) => { p.paint(0xd9d2c4); p.cone(0, -.004, 0, .11, .105, .008, 10); [[-.042, -.012, .042], [.036, -.03, .034], [.02, .044, .03]].forEach(([x, z, r]) => { p.paint(0xfbfaf6); p.cone(x, .004, z, r, 0, r * 1.25, 8) }); p.paint(0x8a6238); p.box(-.04, .004, .058, .006, .06, .006) }),
  niter: shape((p) => { p.paint(0x9a8a6a, 'stone'); p.ball(0, -.004, 0, .085, .022, .07, 8, 3); for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = .017 * Math.sqrt(i); p.paint(i % 3 ? 0xf2f0d8 : 0xd9e4b8); p.ball(Math.cos(a) * r, .018, Math.sin(a) * r, .011, .009, .011, 4, 3) } }),
  coalHeap: shape((p) => { for (let i = 0; i < 14; i++) { const a = i * 2.39996, r = .016 * Math.sqrt(i), y = Math.max(.008, .05 - r * .65); p.paint(i % 3 ? 0x1b1b20 : 0x34343e, 'stone'); p.ball(Math.cos(a) * r, y, Math.sin(a) * r, .022, .019, .022, 4, 3) } }),
  oilSeep: shape((p) => { p.paint(0x0e0c10, 'glow'); p.cone(0, -.004, 0, .075, .07, .01, 11); p.ball(.078, -.002, .03, .026, .006, .02, 7, 3); p.paint(0x2a2430); p.ball(-.012, .01, .008, .018, .01, .018, 6, 3); p.paint(0x6b4a2f); for (const x of [-.04, .0]) p.tube([[x - .016 + (x ? 0 : .032), .0, -.05, .006], [-.02, .12, -.05, .004]], 4); p.box(-.02, .116, -.05, .034, .008, .014) }),
  bauxite: shape((p) => { const shade = [0xa8644a, 0x8f5440, 0xbc7658]; crag(p, -.012, -.008, .064, .075, 4, shade, 0xcfd6dc); crag(p, .062, .03, .042, .048, 15, shade, 0xcfd6dc); p.paint(0xdfe6ec, 'glow'); p.ball(-.05, .014, .052, .02, .014, .016, 4, 3) }),
  uraniumRock: shape((p) => { const shade = [0x4a4c44, 0x3c3e38, 0x5a5c50]; crag(p, -.01, -.01, .065, .082, 2, shade, 0xc8f02a); crag(p, .064, .026, .042, .048, 10, shade, 0xc8f02a); p.paint(0xc8f02a, 'glow'); p.ball(-.05, .016, .048, .018, .016, .018, 5, 3); p.ball(.002, .09, -.01, .012, .016, .012, 5, 3) }),
  crab: shape((p) => { p.paint(0xd9502a); p.ball(0, .006, 0, .03, .014, .022, 7, 4); for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) p.tube([[s * .02, .008, -.012 + k * .01, .0035], [s * .042, .012, -.02 + k * .016, .003], [s * .052, -.002, -.026 + k * .02, .0015]], 4); p.tube([[s * .018, .008, .014, .005], [s * .034, .016, .032, .005]], 4); p.ball(s * .036, .018, .04, .011, .007, .012, 5, 3) } p.paint(0x1a1210); for (const s of [-1, 1]) p.ball(s * .008, .022, .018, .004, .004, .004, 4, 2) }),
  oyster: shape((p) => { p.paint(0x6a6460, 'stone'); p.ball(0, 0, 0, .04, .012, .034, 8, 3); p.paint(0x8a827c, 'stone'); p.ball(0, .02, -.026, .038, .026, .009, 8, 4); p.paint(0xf8f2ee, 'glow'); p.ball(0, .016, .006, .012, .012, .012, 7, 4) }),
  turtle: shape((p) => { p.paint(0x3f6a3a); p.ball(0, .006, 0, .044, .022, .036, 8, 4); p.paint(0x8a9a4a); p.ball(0, .024, 0, .022, .008, .018, 6, 3); p.paint(0x7a9a58); p.ball(.056, .006, 0, .016, .011, .012, 6, 3); for (const x of [-.028, .03]) for (const s of [-1, 1]) p.ball(x, .0, s * .038, .02, .004, .011, 5, 3) }),
  nubianPyramid: shape((p) => { p.paint(0xc49a62, 'stone'); for (const [x, z, s] of [[-.03, -.02, 1], [.11, .07, .66], [-.12, .09, .5]]) { for (let i = 0; i < 6; i++) p.box(x, -.04 + i * .032 * s, z, (.13 - i * .02) * s, .036 * s + .004, (.13 - i * .02) * s); p.paint(0xe3c48c, 'stone'); p.box(x, -.04 + .192 * s, z, .012 * s, .024 * s, .012 * s); p.paint(0x8a6238, 'stone'); p.box(x, -.04, z + .075 * s, .045 * s, .075 * s, .03 * s); p.paint(dark); p.pane(x, -.02, z + .0905 * s, .018 * s, .036 * s, 0, 1); p.paint(0xc49a62, 'stone') } }),
  chateau: shape((p) => { p.paint(0x6f8a46); p.cone(0, -.05, 0, .19, .19, .056, 10); p.paint(0xe9e0cc, 'stone'); p.box(0, -.02, -.02, .2, .12, .09); windows(p, [[-.06, .03, .026, 0, 1], [0, .03, .026, 0, 1], [.06, .03, .026, 0, 1]], .022, .036); p.paint(0x46566a, 'roof'); p.gable(0, .1, -.02, .205, .06, .1); for (const x of [-.115, .115]) { p.paint(0xe9e0cc, 'stone'); p.cone(x, -.02, .015, .034, .034, .16, 10); p.paint(0x46566a, 'roof'); p.cone(x, .14, .015, .042, .002, .085, 10) } p.paint(dark); p.pane(0, -.01, .026, .03, .05, 0, 1); p.paint(0x3f6a34); for (const x of [-.07, -.025, .025, .07]) p.ball(x, .02, .09, .018, .016, .018, 6, 3); p.paint(0xffffff, 'owner'); p.box(0, .16, -.02, .004, .05, .004); p.box(.018, .185, -.02, .032, .022, .003) }),
  hacienda: shape((p) => { p.paint(0x9a7a4a); p.cone(0, -.05, 0, .19, .19, .056, 10); p.paint(0xf1e8d6, 'stone'); p.box(-.02, -.02, -.07, .24, .09, .07); p.box(-.115, -.02, .02, .055, .08, .13); p.paint(0xb5583a, 'roof'); p.gable(-.02, .07, -.07, .25, .04, .09); p.box(-.115, .06, .02, .064, .012, .14); p.paint(0x6b4a2f); for (let i = 0; i < 5; i++) p.box(-.1 + i * .045, .006, -.025, .007, .05, .007); p.paint(dark); p.pane(-.02, .0, -.0345, .03, .05, 0, 1); p.paint(0x8a6238); for (let i = 0; i < 6; i++) p.box(.0 + i * .03, .006, .11, .008, .035, .008); p.box(.075, .028, .11, .16, .007, .006); p.paint(0x4f8a3d); for (const [x, z] of [[.07, .01], [.12, .05], [.13, -.03]]) { p.paint(0x6b4a2f); p.box(x, .0, z, .007, .04, .007); p.paint(0x4f8a3d); p.ball(x, .055, z, .026, .022, .026, 7, 4) } }),
  bazaar: shape((p) => { p.paint(0xd9c49a, 'stone'); p.box(0, -.06, -.01, .3, .11, .17); p.paint(dark); for (let i = 0; i < 5; i++) p.pane(-.11 + i * .055, -.01, .076, .03, .042, 0, 1); p.paint(0x3f8a96, 'roof'); for (const x of [-.085, .0, .085]) { p.ball(x, .05, -.01, .042, .045, .042, 10, 5); p.paint(0xd0a648); p.box(x, .092, -.01, .004, .024, .004); p.paint(0x3f8a96, 'roof') } for (let i = 0; i < 5; i++) { p.paint([0xc8493a, 0xe0a22a, 0x2f7a5a][i % 3]); p.box(-.11 + i * .055, .032, .09, .046, .006, .03) } }),
  fightHall: shape((p) => { p.paint(0xc9b48c, 'stone'); p.cone(0, -.06, 0, .15, .15, .12, 8); p.paint(0xe3d6b8, 'stone'); p.cone(0, .06, 0, .158, .158, .012, 8); p.paint(0xa8503c, 'roof'); p.cone(0, .072, 0, .16, .05, .07, 8); p.paint(dark); for (const x of [-.045, 0, .045]) p.pane(x, -.0, .14, .024, .042, 0, 1); p.paint(0xffffff, 'owner'); p.box(0, .14, 0, .005, .06, .005); p.box(.022, .17, 0, .04, .028, .003) }),
  museum: shape((p) => { p.paint(0xcfc4ac, 'stone'); p.box(0, -.06, 0, .3, .08, .19); p.paint(0xe9e0cc, 'stone'); p.box(0, .02, -.02, .25, .09, .12); for (let i = 0; i < 6; i++) p.cone(-.1 + i * .04, .02, .065, .011, .009, .085, 8); p.box(0, .105, .02, .27, .018, .14); p.paint(slate, 'roof'); p.gable(0, .123, .02, .27, .045, .14); p.paint(dark); p.pane(0, .02, .0415, .04, .065, 0, 1); p.paint(0xb0764e, 'stone'); for (const x of [-.11, .11]) p.box(x, .02, .1, .022, .05, .022) }),
  zoo: shape((p) => { p.paint(0x8fae5a); p.cone(0, -.05, 0, .19, .19, .058, 10); p.paint(0x6b4a2f); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; if (i !== 3) p.box(Math.cos(a) * .17, .0, Math.sin(a) * .17, .01, .05, .01) } p.paint(0x6fa8c8); p.cone(-.06, .008, .05, .05, .05, .004, 10); p.paint(0x9a9488, 'stone'); p.ball(.06, .02, -.05, .055, .045, .05, 8, 4); p.paint(0xd9a84e); p.box(.02, .03, .06, .05, .03, .024); for (const x of [.004, .036]) p.box(x, .008, .06, .008, .024, .02); p.box(.047, .055, .06, .012, .055, .012); p.box(.056, .1, .06, .026, .018, .016); p.paint(0x8d9096); p.ball(-.05, .04, -.05, .038, .03, .028, 8, 4); p.ball(-.013, .05, -.05, .018, .018, .018, 6, 3); p.paint(0x4f8a3d); p.ball(.11, .06, .04, .035, .045, .035, 7, 4) }),
  flightShed: shape((p) => { p.paint(0x6d7072, 'stone'); p.box(0, -.05, 0, .3, .056, .22); p.paint(0xaab2b8, 'roof'); for (let i = 0; i < 6; i++) { const w = .24 * Math.cos(i / 6 * 1.45); p.box(0, .006 + i * .016, -.035, w, .016, .12) } p.paint(dark); p.pane(0, .006, .0255, .15, .055, 0, 1); p.paint(0xe8eaec); p.tube([[0, .03, .02, .006], [0, .032, .06, .012], [0, .03, .1, .007]], 6); p.box(0, .028, .058, .11, .005, .022); p.box(0, .03, .022, .046, .005, .012); p.paint(0xffffff, 'owner'); p.box(0, .1, -.035, .06, .012, .03) }),
  airport: shape((p) => { p.paint(0x55585a, 'stone'); p.box(0, -.05, .08, .38, .056, .08); p.paint(0xf1f1ea); for (let i = 0; i < 5; i++) p.box(-.14 + i * .07, .006, .08, .032, .002, .008); p.paint(0xd9dde0, 'stone'); p.box(-.02, -.05, -.05, .28, .11, .08); p.paint(0x4f7f9a); p.pane(-.02, .01, -.0095, .26, .034, 0, 1); p.paint(0x6b7076, 'roof'); p.box(-.02, .06, -.05, .3, .012, .095); p.paint(0xd9d5cc, 'stone'); p.box(.15, -.05, -.08, .026, .2, .026); p.paint(0x4f7f9a); p.cone(.15, .15, -.08, .024, .034, .034, 8); p.paint(slate, 'roof'); p.cone(.15, .184, -.08, .038, .006, .014, 8); p.paint(0xf1f1ea); p.tube([[-.1, .03, .08, .005], [-.05, .032, .08, .014], [.04, .032, .08, .012], [.08, .034, .08, .004]], 6); p.box(-.015, .03, .08, .03, .004, .12); p.paint(0xc8493a); p.box(-.095, .034, .08, .022, .032, .004) }),
  mall: shape((p) => { p.paint(0xe6ddd0, 'stone'); p.box(0, -.06, -.01, .32, .13, .17); p.paint(0x6fb6cf, 'glow'); p.pane(0, .0, .076, .28, .045, 0, 1); p.paint(0xc8493a); p.box(0, .048, .09, .3, .008, .036); p.paint(0xe6ddd0, 'stone'); p.box(-.09, .07, -.01, .1, .04, .14); p.paint(0x9fd4e6); p.gable(.06, .07, -.01, .13, .05, .11); p.paint(0xf2b233, 'glow'); p.box(-.09, .11, .04, .055, .028, .006); p.paint(dark); p.pane(0, -.02, .0765, .04, .055, 0, 1) }),
  slides: shape((p) => { p.paint(0xd8cda8, 'stone'); p.cone(0, -.05, 0, .19, .19, .056, 10); p.paint(0x4fb4d8, 'glow'); p.cone(.04, .006, .05, .085, .085, .004, 12); p.paint(0xe8e4da, 'stone'); for (const [x, h] of [[-.09, .15], [-.04, .1]]) { p.box(x, .0, -.07, .028, h, .028) } p.paint(0xe05a3a); p.tube([[-.09, .15, -.07, .014], [-.12, .11, .01, .014], [-.05, .06, .06, .014], [.02, .012, .05, .014]], 7); p.paint(0xf2b233); p.tube([[-.04, .1, -.07, .012], [.04, .07, -.07, .012], [.07, .04, -.02, .012], [.06, .012, .03, .012]], 7); p.paint(0xffffff, 'owner'); p.cone(-.09, .175, -.07, .03, .002, .028, 8) }),
  ferris: shape((p) => { const at = (i, r) => { const a = i / 12 * Math.PI * 2; return [Math.cos(a) * r, .165 + Math.sin(a) * r, 0] }; p.paint(0x8a8f94, 'stone'); p.box(0, -.05, 0, .24, .058, .1); for (const z of [-.028, .028]) for (const x of [-.07, .07]) p.tube([[x, .0, z * 1.6, .007], [0, .165, z * .6, .006]], 5); p.paint(0xf1f1ea); for (let i = 0; i < 12; i++) { p.tube([[...at(i, .13), .006], [...at(i + 1, .13), .006]], 4); if (i % 2 === 0) p.tube([[0, .165, 0, .0035], [...at(i, .13), .0035]], 4) } for (let i = 0; i < 12; i++) { const [x, y] = at(i, .134); p.paint([0xd4485a, 0xf2b233, 0x3f8fd2, 0x5f9a44][i % 4]); p.box(x, y - .024, 0, .024, .022, .03) } p.paint(0xffd98a, 'glow'); p.ball(0, .165, 0, .018, .018, .04, 8, 4) }),
  pools: shape((p) => { p.paint(0xdfe3e6, 'stone'); p.box(0, -.05, .03, .32, .062, .17); p.paint(0x3fa9d4, 'glow'); p.box(0, .012, .05, .25, .002, .1); p.paint(0xf1f1ea); for (let i = 1; i < 5; i++) p.box(-.125 + i * .05, .014, .05, .004, .002, .1); p.paint(0xe6ddd0, 'stone'); p.box(0, -.05, -.095, .3, .12, .06); p.paint(0x4f7f9a); p.pane(0, .02, -.0645, .26, .03, 0, 1); p.paint(0x7ab8d0, 'roof'); for (let i = 0; i < 5; i++) p.ball(-.12 + i * .06, .07, -.095, .034, .024 + .012 * Math.sin(i / 4 * Math.PI), .036, 8, 4); p.paint(0xc8493a); p.box(-.14, .012, .05, .012, .06, .012); p.box(-.122, .068, .05, .045, .006, .024) }),
  dam: shape((p) => { p.paint(0x4f9ec4, 'glow'); p.box(0, -.04, -.08, .32, .1, .09); p.paint(0xbdb8ac, 'stone'); p.box(0, -.06, -.02, .34, .15, .04); p.box(0, -.06, .0, .34, .09, .03); for (let i = 0; i < 8; i++) p.box(-.147 + i * .042, .09, -.02, .012, .022, .044); p.paint(0xe9f6fb, 'glow'); for (const x of [-.06, 0, .06]) p.box(x, -.04, .018, .028, .11, .008); p.paint(0x4f9ec4, 'glow'); p.box(0, -.05, .07, .22, .058, .1); p.paint(0xd9d5cc, 'stone'); p.box(.13, -.05, .06, .07, .1, .06); p.paint(slate, 'roof'); p.box(.13, .05, .06, .078, .01, .068); p.paint(0x6b7076); for (const x of [.11, .15]) p.box(x, .06, .06, .005, .06, .005) }),
  floatingFarm: shape((p) => { p.paint(0x9aa0a5, 'stone'); p.cone(0, -.03, 0, .17, .17, .045, 8); for (let k = 0; k < 3; k++) { const r = .13 - k * .035, y = .015 + k * .062; p.paint(0xdfe3e6); p.cone(0, y, 0, r, r, .012, 8); p.paint(k % 2 ? 0x8fbf4a : 0x5f9a44); for (let i = 0; i < 10 - k * 2; i++) { const a = i / (10 - k * 2) * Math.PI * 2 + k; p.ball(Math.cos(a) * r * .72, y + .022, Math.sin(a) * r * .72, .018, .018, .018, 5, 3) } p.paint(0xb9bcc0); p.cone(0, y + .012, 0, .022, .022, .05, 6) } p.paint(0x7fc8e8, 'glow'); p.ball(0, .2, 0, .022, .016, .022, 8, 4) }),
  arcology: shape((p) => { for (let k = 0; k < 5; k++) { const w = .24 - k * .04, y = -.06 + k * .095; p.paint(0xe4e6e4, 'stone'); p.box(0, y, 0, w, .085, w * .8, .86); p.paint(0x4f7f9a); p.pane(0, y + .03, w * .8 / 2 * .93 + .002, w * .7, .028, 0, 1); p.paint(0x5f9a44); p.box(0, y + .085, 0, w * .92, .012, w * .74) } p.paint(0xffd98a, 'glow'); p.ball(0, .43, 0, .018, .018, .018, 6, 4); p.paint(0xffffff, 'owner'); p.box(0, -.01, .11, .05, .018, .004) }),
  temple: shape((p) => { p.paint(stone, 'stone'); p.box(0, -.06, 0, .2, .085, .15); p.paint(0xf1e9d8); columns(p, .16, .11, .025, .09, 4, 3); p.box(0, .025, 0, .09, .09, .06); p.paint(tile, 'roof'); p.gable(0, .115, 0, .2, .05, .15) }),
  storehouse: shape((p) => { p.raise(1.45); p.paint(0x8e8676, 'stone'); for (const x of [-.07, 0, .07]) for (const z of [-.045, .045]) p.box(x, -.06, z, .024, .09, .024); p.paint(0x74532f); p.box(0, .028, 0, .19, .014, .125); p.paint(0xc59b62); p.box(0, .042, -.006, .17, .085, .1); p.paint(0x9c7443); for (const x of [-.084, -.03, .03, .084]) p.box(x, .042, .045, .008, .085, .004); p.paint(0x4a3426); p.box(0, .042, .046, .042, .06, .004); p.paint(0xa88c4a, 'roof'); p.gable(0, .127, -.006, .205, .072, .14); courses(p, .127, .207, .072, .14, 0x7c6632); p.paint(0x8a6a48); p.face3([-.022, .036, .062], [.022, .036, .062], [.022, -.01, .12], [0, 1, 1]); p.face3([-.022, .036, .062], [.022, -.01, .12], [-.022, -.01, .12], [0, 1, 1]); for (const [x, y, z] of [[.115, 0, .035], [.135, 0, .075], [.12, .03, .055], [-.12, 0, .06]]) { p.paint(0xe0c992); p.ball(x, y + .016, z, .022, .022, .02, 7, 4); p.paint(0x7a5a36); p.box(x, y + .036, z, .01, .008, .01) } p.paint(0x9a6c3a); p.cone(-.14, -.02, -.02, .042, .042, .14, 9); p.paint(0xa88c4a, 'roof'); p.cone(-.14, .12, -.02, .056, 0, .056, 9) }),
  hall: shape((p) => { p.raise(1.6); for (let i = 0; i < 3; i++) { p.paint(i % 2 ? 0xc3b79c : 0xd8cdb2, 'stone'); p.box(0, -.04 + i * .014, 0, .27 - i * .016, .016, .2 - i * .016) } p.paint(0xe9dcc0, 'stone'); p.box(0, .004, -.028, .2, .11, .09); p.paint(0x4a3426); p.box(0, .004, .019, .032, .062, .004); windows(p, [[-.062, .045, .017, 0, 1], [.062, .045, .017, 0, 1], [.1, .045, -.028, 1, 0], [-.1, .045, -.028, -1, 0], [-.05, .045, -.073, 0, -1], [.05, .045, -.073, 0, -1]], .022, .038); p.paint(0xf6efe0); for (let i = 0; i < 6; i++) p.cone(-.1 + i * .04, .004, .062, .0095, .008, .11, 7); p.paint(0xd8cdb2, 'stone'); p.box(0, .114, -.002, .24, .018, .17); p.paint(0x5c6a78, 'roof'); p.gable(0, .132, -.002, .25, .066, .18); courses(p, .132, .252, .066, .18, 0x444f5a); p.paint(0xf0c34a); p.ball(0, .205, -.002, .014, .014, .014, 6, 4); p.paint(0xffffff, 'owner'); for (const x of [-.122, .122]) p.box(x, .03, .075, .02, .07, .004) }),
  market: shape((p) => { for (const [x, z, c] of [[-.07, -.05, 0xc8553d], [.07, -.05, 0xe0b04a], [-.07, .06, 0x3f7f8c], [.07, .06, 0xe8ded0]]) { p.paint(timber); p.box(x, 0, z, .07, .03, .05); p.box(x - .035, 0, z, .006, .08, .006); p.box(x + .035, 0, z, .006, .08, .006); p.paint(c); p.gable(x, .075, z, .1, .025, .08) } }),
  lighthouse: shape((p) => { p.paint(0xeae4d8); p.cone(0, -.06, 0, .05, .032, .3, 8); p.paint(0xb8493a); p.cone(0, .09, 0, .0425, .039, .05, 8); p.paint(0xffd873, 'glow'); p.cone(0, .24, 0, .022, .022, .035, 6); p.paint(0x4a4f55); p.cone(0, .275, 0, .035, 0, .04, 8) }),
  windmill: shape((p) => { p.paint(plaster); p.cone(0, -.06, 0, .06, .042, .24, 8); p.paint(timber); p.cone(0, .18, 0, .05, 0, .06, 8); p.move('rotor', .17); p.paint(0xf0e8d6); p.box(.058, .035, 0, .006, .27, .028); p.box(.058, .156, 0, .006, .028, .27) }),
  works: shape((p) => {
    p.paint(0x8e8676, 'stone'); p.box(0, -.12, 0, .26, .14, .16); p.paint(0xa8604a, 'stone'); p.box(0, .02, 0, .24, .1, .14)
    for (const x of [-.08, 0, .08]) { p.paint(0x59636c, 'roof'); p.gable(x, .12, 0, .084, .05, .148); p.paint(0xffc45c, 'glow'); p.pane(x, .128, .0755, .03, .018, 0, 1) }
    windows(p, [[-.085, .065, .07, 0, 1], [-.028, .065, .07, 0, 1], [.028, .065, .07, 0, 1], [.085, .065, .07, 0, 1], [.12, .065, 0, 1, 0]], .022, .04)
    for (const [x, z, high] of [[.085, -.045, .3], [-.075, -.045, .25]]) { p.paint(0x8a4a3a, 'stone'); p.cone(x, .1, z, .024, .017, high, 8); p.paint(0xd8cdb2, 'stone'); p.cone(x, .1 + high * .82, z, .022, .022, .016, 8); p.paint(0x3a322b); p.cone(x, .1 + high, z, .021, .021, .012, 8); p.paint(0xdedad2); for (let i = 0; i < 4; i++) p.ball(x + i * .022, .13 + high + i * .028, z, .018 + i * .006, .016 + i * .005, .018 + i * .006, 5, 3) }
    p.paint(0x74532f); for (const [x, z] of [[.15, .06], [.155, .02], [.13, .1]]) p.box(x, .02 - .03, z, .032, .032, .032); p.paint(0xffffff, 'owner'); p.box(0, .02, .0755, .03, .05, .003)
  }),
  gate: shape((p) => { for (const x of [-.165, .165]) { p.paint(0x857a69, 'stone'); p.box(x, -.12, 0, .17, .145, .056); p.paint(0xa29780, 'stone'); p.box(x, .025, 0, .17, .07, .038); p.paint(0xaca18c, 'stone'); for (let i = 0; i < 3; i++) p.box(x - .055 + i * .055, .095, 0, .03, .03, .05) } for (const x of [-.076, .076]) { p.paint(0xa59982, 'stone'); p.box(x, -.12, 0, .058, .265, .082); p.paint(0xaca18c, 'stone'); p.box(x, .145, 0, .07, .014, .094); for (const [dx, dz] of [[-.023, -.034], [.023, -.034], [-.023, .034], [.023, .034]]) p.box(x + dx, .159, dz, .022, .028, .022); p.paint(dark); p.pane(x, .1, .042, .012, .03, 0, 1) } p.paint(0xa29780, 'stone'); p.box(0, .072, 0, .094, .05, .046); p.paint(0xaca18c, 'stone'); for (const x of [-.026, .026]) p.box(x, .122, 0, .026, .026, .046); p.paint(dark); p.box(0, -.02, 0, .094, .092, .03); p.paint(0x6b4a2f); for (const x of [-.023, .023]) p.box(x, -.02, .012, .042, .086, .012); p.paint(0xffffff, 'owner'); p.box(0, .074, .027, .034, .044, .003) }),
  wall: shape((p) => { p.paint(0x857a69, 'stone'); p.box(0, -.12, 0, .5, .145, .056); p.paint(0xa29780, 'stone'); p.box(0, .025, 0, .5, .058, .038); p.paint(0x8f8471, 'stone'); p.box(0, .083, 0, .5, .012, .056); p.paint(0xaca18c, 'stone'); for (let i = 0; i < 8; i++) for (const z of [-.019, .019]) p.box(-.22 + i * .063, .095, z, .034, .032, .016); p.paint(0x9c907c, 'stone'); for (const x of [-.17, 0, .17]) p.box(x, -.12, 0, .03, .2, .066, .8); if (p.coarse) return; p.paint(0x6c6254); for (const y of [.035, .06]) for (const k of [1, -1]) p.pane(0, y, k * .0195, .5, .003, 0, k) }),
  turret: shape((p) => { p.paint(0x857a69, 'stone'); p.cone(0, -.12, 0, .064, .054, .15, 10); p.paint(0xa99d87, 'stone'); p.cone(0, .03, 0, .052, .048, .11, 10); p.paint(0x8f8471, 'stone'); p.cone(0, .13, 0, .048, .064, .016, 10); p.cone(0, .146, 0, .064, .064, .012, 10); p.paint(0xaca18c, 'stone'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.box(Math.cos(a) * .054, .158, Math.sin(a) * .054, .02, .026, .02) } p.paint(umber, 'roof'); p.cone(0, .165, 0, .042, 0, .062, 10); p.paint(dark); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; p.pane(Math.cos(a) * .0515, .085, Math.sin(a) * .0515, .01, .028, Math.cos(a), Math.sin(a)) } p.paint(0x5b4630); p.box(0, .22, 0, .004, .05, .004); p.paint(0xffffff, 'owner'); p.box(.017, .245, 0, .03, .022, .003) }),
  banner: shape((p) => { pole(p, [0, 0, 0], [0, .272, 0], .0034, 0x5b4630); p.paint(bronze); p.tube([[0, .27, 0, .006], [0, .286, 0, .0008]], 5); p.move('flag', .004); p.paint(0xffffff, 'owner'); const edge = (i) => [.003 + i * .023, .262 - i * .002, .202 + i * .0085]; for (let i = 0; i < 4; i++) { const [x, high, low] = edge(i), [next, top, foot] = edge(i + 1); p.vane([x, low, 0], [next, foot, 0], [next, top, 0]); p.vane([x, low, 0], [next, top, 0], [x, high, 0]) } }),
  fence: shape((p) => { p.paint(0x8a6a48); for (let i = 0; i < 4; i++) p.box(-.18 + i * .12, -.03, 0, .012, .085, .012); p.box(0, .015, 0, .38, .009, .007); p.box(0, .04, 0, .38, .009, .007) }),
  barn: house(0x8f5443, umber, .17, .1, .13),
  barracks: shape((p) => {
    p.raise(1.6)
    p.paint(0x9c917d, 'stone'); p.box(0, -.15, -.03, .29, .165, .12); p.box(0, -.15, .085, .29, .156, .12)
    p.paint(0xbcae92, 'stone'); p.box(0, .015, -.045, .26, .08, .075); p.paint(0x8f4436, 'roof'); p.gable(0, .095, -.045, .285, .058, .105); courses(p, .095, .287, .058, .105, 0x66291f)
    windows(p, [[-.095, .04, -.0075, 0, 1], [-.045, .04, -.0075, 0, 1], [.045, .04, -.0075, 0, 1], [.095, .04, -.0075, 0, 1]], .018, .028)
    p.paint(0x4a3426); p.box(0, .015, -.008, .034, .056, .004)
    for (const x of [-.14, .14]) { p.paint(0x74532f); for (let i = 0; i < 4; i++) p.box(x, .006, .025 + i * .038, .007, .032, .007); p.box(x, .028, .082, .004, .005, .12) }
    for (const x of [-.095, -.055, .055, .095]) p.box(x, .006, .139, .007, .032, .007)
    for (const x of [-.075, .075]) p.box(x, .028, .139, .05, .005, .004)
    p.paint(0x5d4129); for (const x of [.045, .115]) p.box(x, .006, .05, .006, .055, .006); p.box(.08, .056, .05, .08, .006, .006)
    for (let i = 0; i < 4; i++) { pole(p, [.052 + i * .019, .006, .066], [.052 + i * .019, .1, .046], .0028, 0x8a6a45); p.paint(steel); p.cone(.052 + i * .019, .098, .046, .006, 0, .022, 4) }
    p.paint(0x74532f); p.box(-.085, .006, .07, .006, .05, .006); p.paint(0xd9c48a); p.tube([[-.085, .065, .064, .03], [-.085, .065, .08, .03]], 10, true, true); p.paint(0xa9503a); p.tube([[-.085, .065, .08, .017], [-.085, .065, .083, .017]], 10, true, true)
    p.paint(0x5b4630); p.box(-.128, .006, .125, .006, .19, .006); p.paint(0xffffff, 'owner'); p.box(-.104, .14, .125, .042, .05, .003); for (const x of [-.07, .07]) p.box(x, .045, -.0045, .022, .03, .004)
  }),
  aqueduct: shape((p) => {
    p.raise(1.5)
    for (let i = 0; i < 5; i++) { const x = -.18 + i * .09; p.paint(0x978c76, 'stone'); p.box(x, -.12, 0, .03, .24, .05, .85) }
    for (let i = 0; i < 4; i++) { const x = -.135 + i * .09; p.paint(0xc3b79c, 'stone'); for (let k = 0; k < 6; k++) { const a = Math.PI * (k + .5) / 6; p.box(x - Math.cos(a) * .033, .078 + Math.sin(a) * .03, 0, .022, .022, .042) } }
    p.paint(0xb3a78f, 'stone'); p.box(0, .12, 0, .4, .024, .052); p.paint(0xc9bda2, 'stone'); for (const z of [-.023, .023]) p.box(0, .144, z, .4, .018, .009); p.paint(0x5d9ab0); p.box(0, .144, 0, .4, .009, .032)
  }),
  headframe: shape((p) => { p.paint(timber); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p.box(x * .042, -.03, z * .034, .014, .23, .014); p.box(0, .19, 0, .12, .014, .09); p.paint(dark); p.box(-.09, -.03, 0, .1, .07, .09); p.move('rotor', .22); p.paint(iron); p.box(0, .175, 0, .012, .09, .012); p.box(0, .214, 0, .012, .012, .09); p.move() }),
  spoil: shape((p) => { p.paint(0x7b6a58); p.cone(0, -.03, 0, .12, .02, .09, 7); p.paint(0x8f7d69); p.cone(.1, -.03, .05, .08, .015, .06, 7) }),
  tent: shape((p) => { p.paint(0xc7ad85); p.cone(0, -.02, 0, .075, .008, .13, 6); p.paint(dark); p.box(.05, 0, 0, .03, .05, .03, .4); p.paint(timber); p.box(0, .09, 0, .006, .05, .006) }),
  warTent: shape((p) => { p.paint(0x6d3a33); p.cone(0, -.02, 0, .085, .008, .14, 6); p.paint(dark); p.box(.056, 0, 0, .03, .055, .03, .4); p.paint(0xe9dfca); p.box(0, .1, 0, .007, .07, .007); p.ball(0, .175, 0, .015, .015, .015, 5, 3) }),
  fire: shape((p) => { p.paint(timber); p.box(0, 0, 0, .06, .012, .014); p.box(0, .006, 0, .014, .012, .06); p.move('sway', -.03); p.paint(0xf59b3a, 'glow'); p.cone(0, .012, 0, .02, 0, .055, 5); p.paint(0xffd873, 'glow'); p.cone(0, .012, 0, .011, 0, .035, 5) }),
  logs: shape((p) => { for (const [z, y] of [[-.022, 0], [.022, 0], [0, .036]]) { p.paint(0x86603c); p.box(0, y, z, .17, .036, .036); p.paint(0xd2ab77); p.box(.086, y + .004, z, .004, .028, .028) } }),
  crane: shape((p) => { p.paint(timber); p.box(0, -.03, 0, .02, .26, .02); p.box(.07, .21, 0, .18, .014, .014); p.paint(dark); p.box(.14, .1, 0, .004, .11, .004); p.paint(0xcfc8ba); p.box(.14, .065, 0, .045, .035, .035) }),
  boat: shape((p) => {
    p.paint(0x80572f, 'plain'); p.tube([[-.105, .034, 0, .006, .008], [-.072, .008, 0, .02, .03], [0, .002, 0, .024, .038], [.072, .01, 0, .018, .028], [.112, .045, 0, .004, .006]], 8)
    p.paint(timber); for (const z of [-.034, .034]) p.tube([[-.085, .034, z * .6, .004], [0, .028, z, .004], [.085, .036, z * .5, .004]], 4); p.box(0, .02, 0, .008, .18, .008); p.box(0, .175, 0, .006, .006, .09)
    for (let i = 0; i < 4; i++) { const y = .058 + i * .029, bow = Math.sin((i + .5) / 4 * Math.PI) * .022; p.paint(i % 2 ? 0xffffff : 0xf1e8d4, i % 2 ? 'owner' : 'plain'); p.face3([bow, y, -.042], [bow, y, .042], [bow * 1.2, y + .029, .042], [1, 0, 0]); p.face3([bow, y, -.042], [bow * 1.2, y + .029, .042], [bow * 1.2, y + .029, -.042], [1, 0, 0]) }
    p.paint(0xffffff, 'owner'); p.box(.008, .2, 0, .03, .016, .003)
  }),
  caravel: shape((p) => {
    p.paint(0x6e4628); p.tube([[-.17, .045, 0, .012], [-.12, .038, 0, .05], [.02, .034, 0, .058], [.12, .042, 0, .036], [.19, .075, 0, .004]], 8, true, true)
    p.paint(0xb58c58); p.box(-.01, .07, 0, .22, .012, .085); p.paint(0x8a5a32); p.box(-.12, .075, 0, .08, .05, .085); p.box(.11, .075, 0, .05, .026, .06); p.paint(0xffffff, 'owner'); p.box(-.12, .108, .044, .075, .01, .002); p.box(-.12, .108, -.044, .075, .01, .002)
    p.paint(timber); for (const [x, h] of [[.075, .25], [-.015, .32], [-.11, .23]]) p.box(x, .07, 0, .009, h, .009); p.tube([[.14, .085, 0, .005], [.24, .14, 0, .003]], 4)
    for (const [x, y, h, w] of [[.075, .15, .075, .13], [.075, .235, .05, .09], [-.015, .14, .1, .17], [-.015, .255, .065, .12]]) { p.paint(0xf2e9d2); p.box(x + .012, y, 0, .006, h, w, .86); p.paint(timber); p.box(x + .01, y + h, 0, .008, .007, w * .95) }
    p.paint(0xc8493a); p.box(.092, .175, 0, .003, .034, .03); p.paint(0xf2e9d2); p.face3([-.11, .3, 0], [-.11, .15, 0], [-.2, .15, .02], [0, 0, 1]); p.face3([-.11, .3, 0], [-.2, .15, .02], [-.11, .15, 0], [0, 0, -1])
    p.paint(0xffffff, 'owner'); p.box(.008, .36, 0, .05, .026, .003)
  }),
  steamer: shape((p) => {
    p.paint(0x3b3f45); p.tube([[-.19, .045, 0, .014], [-.14, .038, 0, .05], [.08, .036, 0, .052], [.17, .05, 0, .022], [.205, .07, 0, .003]], 8, true, true)
    p.paint(0xa83a2c); p.box(0, -.004, 0, .28, .024, .072); p.paint(0xb9a887); p.box(0, .072, 0, .3, .01, .078)
    p.paint(0xeeeae0); p.box(-.01, .08, 0, .15, .04, .058); p.box(.005, .12, 0, .09, .03, .046); p.paint(0x55788f); p.pane(-.01, .09, .0295, .13, .016, 0, 1); p.pane(-.01, .09, -.0295, .13, .016, 0, -1); p.pane(.0505, .128, 0, .036, .014, 1, 0)
    for (const x of [-.04, .02]) { p.paint(0xffffff, 'owner'); p.cone(x, .15, 0, .018, .017, .07, 9); p.paint(0x2a2c30); p.cone(x, .22, 0, .0175, .017, .018, 9) }
    p.paint(timber); p.box(.13, .08, 0, .006, .16, .006); p.box(-.14, .08, 0, .006, .12, .006); p.paint(0xf6f8f8); p.ball(-.2, .008, 0, .05, .012, .04, 7, 3)
  }),
  galley: shape((p) => {
    const hull = 0x7a4f2a, sheer = (x) => .052 + .9 * x * x * (x > 0 ? 1.1 : 1), half = (x) => .052 * Math.sqrt(Math.max(.04, 1 - (x / .165) ** 2)), cuts = p.coarse ? [-.15, -.07, .02, .1, .16] : [-.155, -.12, -.075, -.025, .03, .08, .12, .155]
    for (let i = 1; i < cuts.length; i++) {
      const a = cuts[i - 1], b = cuts[i]
      for (const k of [1, -1]) {
        const top = (x) => [x, sheer(x), k * half(x)], mid = (x) => [x, sheer(x) - .03, k * half(x) * .92], keel = (x) => [x * .9, -.004, k * half(x) * .4]
        p.paint(hull); p.face3(mid(a), mid(b), top(b), [0, .2, k]); p.face3(mid(a), top(b), top(a), [0, .2, k])
        p.paint(0x5d3b1f); p.face3(keel(a), keel(b), mid(b), [0, -.4, k]); p.face3(keel(a), mid(b), mid(a), [0, -.4, k])
      }
      p.paint(0xb58c58); p.face3([a, sheer(a) - .016, half(a)], [b, sheer(b) - .016, half(b)], [b, sheer(b) - .016, -half(b)], [0, 1, 0]); p.face3([a, sheer(a) - .016, half(a)], [b, sheer(b) - .016, -half(b)], [a, sheer(a) - .016, -half(a)], [0, 1, 0])
    }
    p.paint(hull); p.tube([[.152, .07, 0, .008], [.178, .105, 0, .007], [.182, .135, 0, .005], [.168, .145, 0, .003]], 5); p.tube([[-.15, .07, 0, .008], [-.176, .11, 0, .007], [-.17, .15, 0, .004]], 5)
    p.paint(timber); for (const k of [1, -1]) p.tube([[-.15, sheer(-.15), k * half(-.15), .005], [-.06, sheer(-.06) + .002, k * half(-.06), .005], [.06, sheer(.06) + .002, k * half(.06), .005], [.15, sheer(.15), k * half(.15), .005]], 4)
    p.box(0, .03, 0, .01, .24, .01); p.box(0, .235, 0, .008, .008, .15)
    for (let i = 0; i < 5; i++) { const z = -.07 + i * .028, z2 = z + .028, bow = .03; p.paint(i % 2 ? 0xffffff : 0xefe5cc, i % 2 ? 'owner' : 'plain'); p.face3([.006, .232, z], [.006, .232, z2], [bow, .165, z2 * 1.08], [1, 0, 0]); p.face3([.006, .232, z], [bow, .165, z2 * 1.08], [bow, .165, z * 1.08], [1, 0, 0]); p.face3([bow, .165, z * 1.08], [bow, .165, z2 * 1.08], [.012, .098, z2 * .96], [1, 0, 0]); p.face3([bow, .165, z * 1.08], [.012, .098, z2 * .96], [.012, .098, z * .96], [1, 0, 0]) }
    p.paint(0xffffff, 'owner'); p.box(.018, .258, 0, .036, .018, .003)
    if (!p.coarse) for (const k of [1, -1]) {
      for (let i = 0; i < 5; i++) { const x = -.085 + i * .04; pole(p, [x, sheer(x) - .012, k * half(x) * .9], [x - .025, -.004, k * (half(x) + .06)], .0028, 0xa98a5a); p.paint(i % 2 ? 0xffffff : 0xb8863f, i % 2 ? 'owner' : 'plain'); p.ball(x + .02, sheer(x) - .004, k * (half(x) + .004), .014, .014, .004, 7, 4) }
    }
    for (const [x, z, cloth] of [[-.1, 0, 0x8a3a2a], [-.055, .022, 0x6a6a48], [.06, -.018, 0x4a5a70], [.1, .012, 0x9a7a4a]]) { p.paint(cloth); p.cone(x, .04, z, .014, .009, .036, 6); p.paint(0xb98262); p.ball(x, .089, z, .009, .011, .009, 6, 4) }
    p.paint(timber); pole(p, [-.135, .075, .04], [-.17, -.01, .06], .004, 0x6b4a2f)
  }),
  scorch: shape((p) => {
    for (let i = 0; i < 30; i++) { const a = i * 2.4, r = .06 + .36 * ((i * 7) % 11) / 11; p.paint(i % 3 ? 0x2c231c : 0x7a6647); p.box(Math.cos(a) * r, 0, Math.sin(a) * r, .011, .022 + (i % 5) * .012, .011) }
    p.paint(0x33271e); for (const [x, z, turn] of [[.1, .1, .6], [-.14, -.06, 2.2], [.05, -.18, 1.3], [-.06, .24, -.4]]) p.at(x, .014, z, turn, 1, () => p.box(0, 0, 0, .18, .016, .02))
    p.paint(0xff7a22, 'glow'); for (let i = 0; i < 9; i++) { const a = i * 4.1, r = .05 + (i % 4) * .08; p.box(Math.cos(a) * r, .012, Math.sin(a) * r, .014, .008, .014) }
  }),
  ring: shape((p) => { p.paint(0x9b9688, 'stone'); for (let i = 0; i < 9; i++) p.at(Math.cos(i * .698) * .13, 0, Math.sin(i * .698) * .13, -i * .698, 1, () => p.box(0, -.03, 0, .026, .14, .045)); for (let i = 0; i < 4; i++) p.at(Math.cos(i * 1.396 + .35) * .13, .11, Math.sin(i * 1.396 + .35) * .13, -i * 1.396 - .35, 1, () => p.box(0, 0, 0, .03, .022, .12)) }),
  pyramid: shape((p) => {
    const step = (x, z, half, high, n) => { for (let i = 0; i < n; i++) { const w = half * 2 * (1 - i / n); p.paint(i % 2 ? 0xd9bd7c : 0xc9ab6c, 'stone'); p.box(x, -.05 + i * high / n, z, w, high / n, w, 1 - .7 / (n - i)) } p.paint(0xf0c34a, 'glow'); p.cone(x, -.05 + high, z, half / n, 0, high / n * 1.3, 4) }
    step(-.03, -.03, .18, .25, p.coarse ? 5 : 11); step(.19, .13, .07, .09, 5)
    p.paint(dark); p.pane(-.03, -.03, .151, .03, .045, 0, 1); p.paint(0xc4a05e, 'stone'); p.box(.06, -.05, .19, .05, .035, .09); p.box(.06, -.02, .225, .036, .05, .03); p.paint(0xffffff, 'owner'); p.box(.06, .022, .238, .044, .012, .006)
  }),
  library: shape((p) => {
    const marble = 0xe9e0cc, warm = 0xcdbb96, roof = 0xa6543a, inside = 0x4d4033
    for (const [w, d, y, c] of [[.34, .24, -.06, warm], [.31, .21, .03, marble]]) { p.paint(c, 'stone'); p.box(0, y, 0, w, y < 0 ? .09 : .012, d) }
    p.paint(warm, 'stone'); p.box(0, .042, -.025, .17, .1, .1)
    p.paint(marble, 'stone'); for (let i = 0; i < 6; i++) p.cone(-.0775 + i * .031, .042, .048, .0085, .007, .092, 7)
    p.box(0, .134, .012, .19, .014, .092); p.paint(roof, 'roof'); p.gable(0, .148, .012, .198, .048, .096); p.paint(0xe1b64c); p.ball(0, .2, .058, .008, .01, .008, 6, 4)
    p.paint(inside); p.pane(0, .042, .0255, .034, .064, 0, 1); for (const x of [-.055, .055]) p.pane(x, .06, .0255, .018, .036, 0, 1)
    for (const x of [-.122, .122]) {
      p.paint(marble, 'stone'); p.box(x, .042, -.015, .066, .072, .15); p.box(x, .114, -.015, .074, .009, .158); p.paint(roof, 'roof'); p.gable(x, .123, -.015, .074, .03, .16)
      p.paint(inside); for (const z of [.012, -.045]) p.pane(x + Math.sign(x) * .0335, .058, z, .02, .034, Math.sign(x), 0); p.pane(x, .058, .0605, .02, .038, 0, 1)
    }
    p.paint(marble, 'stone'); p.cone(0, .15, -.07, .062, .062, .05, 12); p.paint(inside); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; p.pane(Math.cos(a) * .0625, .166, -.07 + Math.sin(a) * .0625, .014, .024, Math.cos(a), Math.sin(a)) }
    p.paint(warm, 'stone'); p.cone(0, .2, -.07, .07, .07, .009, 12)
    p.paint(0x3f7f8c); for (let k = 0; k < 4; k++) { const a = k * .36, b = a + .36; p.cone(0, .209 + Math.sin(a) * .062, -.07, Math.cos(a) * .061, Math.cos(b) * .061, (Math.sin(b) - Math.sin(a)) * .062, 12) }
    p.paint(0xe1b64c); p.cone(0, .27, -.07, .012, .006, .018, 8); p.ball(0, .295, -.07, .008, .008, .008, 6, 4)
    for (const x of [-.135, .135]) { p.paint(warm, 'stone'); p.box(x, .042, .085, .018, .03, .018); p.paint(0xffa53b, 'glow'); p.cone(x, .072, .085, .009, 0, .026, 5) }
  }),
  gardens: shape((p) => {
    const rand = (i, n) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v) }
    for (let i = 0; i < 4; i++) {
      const w = .34 - i * .078, d = .26 - i * .058, y = -.06 + i * .078
      p.paint(0xcdb489, 'stone'); p.box(0, y, 0, w, .062, d); p.paint(0xe3cfa4, 'stone'); p.box(0, y + .062, 0, w + .016, .012, d + .016); p.paint(dark); for (let k = 0; k < 6 - i; k++) p.pane(-w / 2 + (k + .5) * w / (6 - i), y + .012, d / 2 + .002, .018, .032, 0, 1)
      for (let k = 0; k < 16 - i * 3; k++) { const side = k % 3, t = rand(k, i) - .5, x = side ? t * w : (k % 2 ? 1 : -1) * w / 2, z = side === 1 ? d / 2 : side === 2 ? -d / 2 : t * d, r = .016 + rand(k, i + 9) * .012
        p.paint([0x4f8a3d, 0x6ca348, 0x3f7236][k % 3]); p.ball(x, y + .074 + r * .5, z, r, r * 1.1, r, 6, 3); if (k % 2) { p.paint(0x5a9040); p.ball(x * 1.04, y + .045, z * 1.05, .009, .03 + rand(k, 3) * .014, .009, 5, 3) } if (!(k % 5)) { p.paint(0xd4556a); p.ball(x, y + .085 + r, z, .008, .008, .008, 4, 2) } }
    }
    p.paint(0x6b4a2f); p.box(0, .25, 0, .012, .06, .012); p.paint(0x4f8a3d); p.ball(0, .33, 0, .045, .05, .045, 7, 4); p.paint(0x5d9ab0); p.box(0, -.05, .14, .03, .3, .006)
  }),
  arena: shape((p) => {
    const count = p.coarse ? 12 : 24, step = Math.PI * 2 / count, wide = .9 * step * .14
    p.paint(0xd8c08a); p.cone(0, -.06, 0, .085, .085, .075, p.coarse ? 8 : 16)
    for (let i = 0; i < count; i++) {
      const a = i * step, broken = i * 24 / count > 12.5 && i * 24 / count < 19.5, high = broken ? (i % 2 ? .085 : .105) : .15
      p.at(Math.cos(a) * .158, 0, Math.sin(a) * .128, -a, 1, () => {
        p.paint(0xcdbb96, 'stone'); p.box(0, -.06, 0, .022, high + .06, wide)
        p.paint(0xe3d6b8, 'stone'); for (const y of [.048, .096, high]) if (y <= high) p.box(.002, y, 0, .03, .007, wide * 1.08)
        p.paint(0x4d3f30); for (const y of [.006, .056]) if (y + .036 < high) { p.pane(.0115, y, 0, wide * .56, .025, 1, 0); p.face3([.0115, y + .025, wide * .28], [.0115, y + .025, -wide * .28], [.0115, y + .037, 0], [1, 0, 0]) }
        if (!broken && i % 2) p.pane(.0115, .114, 0, wide * .3, .018, 1, 0)
        if (!p.coarse && i % 4 === 0 && !broken) { p.paint(timber); p.box(0, high + .007, 0, .005, .034, .005); p.paint(0xffffff, 'owner'); p.box(.012, high + .02, 0, .022, .018, .003) }
      })
      for (const [r, h, c] of [[.128, .058, 0xbfae8a], [.104, .03, 0xaf9d7a]]) p.at(Math.cos(a) * r, 0, Math.sin(a) * r * .8, -a, 1, () => { p.paint(c, 'stone'); p.box(0, -.06, 0, .026, h + .06, wide * r / .15) })
    }
  }),
  rampart: shape((p) => { p.paint(0xa79b85, 'stone'); p.box(0, -.12, 0, .34, .24, .07); for (let i = 0; i < 5; i++) p.box(-.14 + i * .07, .12, 0, .035, .03, .076); for (const x of [-.17, .17]) { p.box(x, -.12, 0, .09, .33, .1); p.paint(0x6f6555); p.gable(x, .21, 0, .11, .04, .12); p.paint(0xa79b85, 'stone') } }),
  college: shape((p) => {
    const gold = 0xd3bb8a, pale = 0xe2cfa2, slate = 0x586069, glass = 0x3d4650, lawn = 0x6f8a46
    const spike = (x, y, z, r, h) => { p.paint(gold, 'stone'); p.cone(x, y, z, r, 0, h, 4) }
    const lights = (x, z, nx, nz, count, step, y, h) => { if (p.coarse) return; p.paint(glass); for (let i = 0; i < count; i++) { const u = (i - (count - 1) / 2) * step, a = x + nz * u, c = z - nx * u; p.pane(a, y, c, .012, h, nx, nz); p.face3([a + nz * .006, y + h, c - nx * .006], [a - nz * .006, y + h, c + nx * .006], [a, y + h + .012, c], [nx, 0, nz]) } }
    p.paint(0xb9a67e, 'stone'); p.box(0, -.08, 0, .34, .1, .3); p.paint(lawn); p.box(0, .02, .015, .17, .004, .13)
    p.paint(pale, 'stone'); p.box(0, .02, -.105, .31, .09, .065); p.paint(slate, 'roof'); p.gable(0, .11, -.105, .315, .05, .078); lights(0, -.072, 0, 1, 9, .032, .042, .034)
    for (const x of [-.13, .13]) {
      p.paint(gold, 'stone'); p.box(x, .02, .02, .058, .072, .19); p.paint(slate, 'roof'); p.at(x, .092, .02, Math.PI / 2, 1, () => p.gable(0, 0, 0, .196, .04, .07))
      lights(x - Math.sign(x) * .0295, .02, -Math.sign(x), 0, 5, .034, .036, .03); lights(x + Math.sign(x) * .0295, .02, Math.sign(x), 0, 5, .034, .036, .03)
      for (const z of [-.075, .115]) spike(x, .092, z, .009, .05)
    }
    p.paint(pale, 'stone'); for (const x of [-.066, .066]) p.box(x, .02, .11, .07, .05, .03); p.paint(slate, 'roof'); for (const x of [-.066, .066]) p.gable(x, .07, .11, .072, .022, .04)
    p.paint(gold, 'stone'); p.box(0, .02, .112, .052, .105, .046); p.paint(glass); p.pane(0, .022, .1356, .022, .034, 0, 1); p.face3([-.011, .056, .1356], [.011, .056, .1356], [0, .072, .1356], [0, 0, 1]); lights(0, .1356, 0, 1, 2, .018, .082, .022)
    for (const x of [-.026, .026]) for (const z of [.09, .134]) spike(x, .125, z, .006, .034)
    p.paint(pale, 'stone'); p.box(-.085, .02, -.105, .062, .24, .062); p.box(-.085, .26, -.105, .07, .012, .07); lights(-.085, -.0735, 0, 1, 2, .024, .19, .044); lights(-.1165, -.105, -1, 0, 2, .024, .19, .044)
    for (const x of [-.115, -.055]) for (const z of [-.135, -.075]) spike(x, .272, z, .008, .058)
    spike(-.085, .272, -.105, .027, .11)
    p.paint(gold, 'stone'); p.cone(.07, .02, -.1, .052, .052, .12, 12); p.paint(pale, 'stone'); p.cone(.07, .14, -.1, .058, .058, .01, 12)
    if (!p.coarse) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.paint(pale, 'stone'); p.cone(.07 + Math.cos(a) * .055, .07, -.1 + Math.sin(a) * .055, .004, .004, .07, 4); p.paint(glass); p.pane(.07 + Math.cos(a + .26) * .0515, .085, -.1 + Math.sin(a + .26) * .0515, .012, .036, Math.cos(a + .26), Math.sin(a + .26)) }
    p.paint(0x6b7d80); for (let k = 0; k < 4; k++) { const a = k * .36, c = a + .36; p.cone(.07, .15 + Math.sin(a) * .05, -.1, Math.cos(a) * .05, Math.cos(c) * .05, (Math.sin(c) - Math.sin(a)) * .05, 12) }
    p.paint(pale, 'stone'); p.cone(.07, .2, -.1, .009, .008, .022, 6); p.paint(0xe1b64c); p.cone(.07, .222, -.1, .009, 0, .022, 6)
    p.paint(0xffffff, 'owner'); p.box(0, .132, .112, .004, .042, .004); p.box(.014, .156, .112, .026, .016, .003)
  }),
  dome: shape((p) => {
    const white = 0xf5f1ea, shade = 0xe3dccd, gold = 0xe1b64c, arch = 0x6a5f55, sides = p.coarse ? 6 : 12
    const onion = (x, y, z, r, high) => { const rings = [[.86, 0], [1.02, .14], [1.06, .3], [.96, .46], [.74, .62], [.44, .76], [.18, .88], [.04, 1]]; for (let i = 1; i < rings.length; i++) p.cone(x, y + rings[i - 1][1] * high, z, r * rings[i - 1][0], r * rings[i][0], (rings[i][1] - rings[i - 1][1]) * high, sides) }
    p.paint(0xc8bca6, 'stone'); p.box(0, -.08, 0, .34, .1, .34); p.paint(shade, 'stone'); p.box(0, .02, 0, .3, .014, .3)
    p.paint(white, 'stone'); p.box(0, .034, 0, .17, .12, .17)
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const at = (u, y, out) => [nx * out + nz * u, y, nz * out - nx * u]
      p.paint(white, 'stone'); p.box(nx * .086, .034, nz * .086, nx ? .008 : .074, .136, nz ? .008 : .074)
      p.paint(arch); p.pane(...at(0, .036, .0912), .044, .074, nx, nz); p.face3(at(-.022, .11, .0912), at(.022, .11, .0912), at(0, .134, .0912), [nx, 0, nz])
      if (!p.coarse) for (const u of [-.061, .061]) for (const y of [.044, .096]) { p.paint(arch); p.pane(...at(u, y, .0852), .026, .034, nx, nz); p.face3(at(u - .013, y + .034, .0852), at(u + .013, y + .034, .0852), at(u, y + .048, .0852), [nx, 0, nz]) }
    }
    p.paint(shade, 'stone'); p.box(0, .154, 0, .18, .012, .18); p.cone(0, .166, 0, .056, .056, .034, sides); p.paint(gold); p.cone(0, .196, 0, .058, .058, .006, sides)
    p.paint(white); onion(0, .202, 0, .058, .105); p.paint(gold); p.cone(0, .306, 0, .007, .004, .018, 5); p.ball(0, .328, 0, .007, .007, .007, 6, 4); p.cone(0, .333, 0, .0022, 0, .024, 4)
    for (const x of [-.057, .057]) for (const z of [-.057, .057]) { p.paint(shade, 'stone'); for (const dx of [-.013, .013]) for (const dz of [-.013, .013]) p.box(x + dx, .166, z + dz, .004, .03, .004); p.box(x, .196, z, .036, .006, .036); p.paint(white); onion(x, .202, z, .017, .03) }
    for (const x of [-.14, .14]) for (const z of [-.14, .14]) { p.paint(white, 'stone'); p.cone(x, .034, z, .014, .0095, .22, 8); p.paint(shade, 'stone'); for (const y of [.108, .18, .254]) p.cone(x, y, z, .0185, .0185, .007, 8); p.paint(white); onion(x, .261, z, .012, .028); p.paint(gold); p.cone(x, .288, z, .0022, 0, .016, 4) }
  }),
  spire: shape((p) => {
    const iron = 0x6e5a48, at = [[.13, -.05], [.078, .09], [.045, .19], [.022, .33], [.009, .47]], corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]]
    for (const [x, z] of corners) { p.paint(0xb3a890, 'stone'); p.box(x * .13, -.07, z * .13, .05, .03, .05); for (let i = 1; i < at.length; i++) pole(p, [x * at[i - 1][0], at[i - 1][1], z * at[i - 1][0]], [x * at[i][0], at[i][1], z * at[i][0]], .016 - i * .0026, iron) }
    for (const [w, y, high] of [[.19, .09, .016], [.115, .19, .012], [.06, .33, .01]]) { p.paint(0x8a735a); p.box(0, y, 0, w, high, w); p.paint(0xb59c60); p.box(0, y + high, 0, w * .9, .004, w * .9) }
    if (!p.coarse) for (let i = 1; i < at.length; i++) corners.forEach(([x, z], k) => { const [u, v] = corners[(k + 1) % 4], [a, low] = at[i - 1], [b, high] = at[i]; pole(p, [x * a, low, z * a], [u * b, high, v * b], .0035, iron); pole(p, [u * a, low, v * a], [x * b, high, z * b], .0035, iron) })
    for (const k of [0, 1]) for (const side of [-1, 1]) for (let i = 0; i < 8; i++) { const spot = (t) => { const u = (t / 8 - .5) * .2, y = -.02 + Math.sin(t / 8 * Math.PI) * .085; return k ? [side * .1, y, u] : [u, y, side * .1] }; pole(p, spot(i), spot(i + 1), .006, iron) }
    pole(p, [0, .47, 0], [0, .56, 0], .004, iron); p.paint(0xffffff, 'owner'); p.box(.016, .53, 0, .03, .022, .003)
  }),
  rocket: shape((p) => { p.paint(0xf0f0ee); p.cone(0, 0, 0, .04, .04, .3, 10); p.cone(0, .3, 0, .04, 0, .09, 10); p.paint(0xc8493a); for (let i = 0; i < 4; i++) p.at(0, 0, 0, i * Math.PI / 2, 1, () => p.box(.055, 0, 0, .04, .09, .008, .6)); p.paint(0x6b7278); p.box(-.11, -.06, 0, .035, .42, .035); p.box(-.07, .24, 0, .06, .012, .012); p.box(0, -.06, 0, .26, .06, .2) }),
  pharos: shape((p) => {
    p.paint(0x6b6258, 'stone'); p.cone(0, -.08, 0, .2, .17, .09, 9); p.paint(0xe9dfc4, 'stone'); p.box(0, -.02, 0, .25, .075, .25); p.paint(dark); for (let i = 0; i < 4; i++) p.pane(-.078 + i * .052, -.002, .127, .018, .034, 0, 1)
    p.paint(0xf1e8cf, 'stone'); p.box(0, .055, 0, .14, .24, .14, .76); p.paint(0xd2c29c, 'stone'); p.box(0, .295, 0, .14, .014, .14); p.cone(0, .309, 0, .048, .042, .13, 8); p.cone(0, .439, 0, .056, .056, .012, 8)
    p.paint(dark); for (const y of [.1, .17, .235]) p.pane(0, y, .072 - (y - .055) * .07, .016, .03, 0, 1)
    p.paint(0xeee4ca, 'stone'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.cone(Math.cos(a) * .032, .451, Math.sin(a) * .032, .0055, .0055, .055, 5) }
    p.paint(0xffb23c, 'glow'); p.cone(0, .451, 0, .022, .006, .048, 7); p.paint(0xb8864a, 'roof'); p.cone(0, .506, 0, .048, 0, .045, 8); p.paint(0xc9a24a); p.box(0, .551, 0, .006, .04, .006)
  }),
  colossus: shape((p) => {
    const bronze = 0xb5853f, deep = 0x8e6430
    for (const x of [-.105, .105]) { p.paint(0xcdbf9f, 'stone'); p.box(x, -.08, 0, .1, .17, .11); p.box(x, .09, 0, .115, .016, .125); p.paint(deep); p.tube([[x, .1, 0, .017], [x * .78, .2, 0, .021], [x * .38, .29, 0, .026]], 6) }
    p.paint(bronze); p.tube([[0, .27, 0, .042], [0, .34, 0, .036], [0, .41, 0, .048]], 8); p.paint(0xd7a95a); p.cone(0, .262, 0, .052, .04, .045, 8)
    p.paint(deep); p.tube([[-.045, .41, 0, .017], [-.085, .35, .01, .014], [-.075, .28, .03, .011]], 5); p.tube([[.045, .415, 0, .018], [.09, .47, 0, .014], [.092, .54, 0, .012]], 5)
    p.paint(bronze); p.ball(0, .462, 0, .027, .03, .027, 8, 5); p.paint(0xf0c46a); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; p.vane([-.006, .487, 0], [.006, .487, 0], [Math.cos(a) * .055, .487 + Math.sin(a) * .05, 0]) }
    p.cone(.092, .54, 0, .02, .026, .018, 7); p.paint(0xffa53b, 'glow'); p.cone(.092, .556, 0, .022, 0, .058, 6)
  }),
  petra: shape((p) => {
    const rose = 0xc9775a, pale = 0xe0a07c, deep = 0xa85c48
    crag(p, -.17, -.09, .14, .34, 5, [0xb4664c, 0xc57a5a, 0x9c5642]); crag(p, .17, -.09, .14, .3, 9, [0xb4664c, 0xc57a5a, 0x9c5642]); crag(p, 0, -.14, .17, .39, 2, [0xa65d46, 0xb86f52, 0x9c5642])
    p.paint(rose, 'stone'); p.box(0, -.05, -.02, .28, .28, .07); p.paint(pale, 'stone'); p.box(0, -.04, .03, .28, .025, .06)
    p.paint(dark); p.pane(0, .012, .016, .045, .07, 0, 1); for (const x of [-.078, .078]) p.pane(x, .012, .016, .022, .045, 0, 1)
    p.paint(pale, 'stone'); for (const x of [-.12, -.072, -.034, .034, .072, .12]) p.cone(x, -.015, .045, .0095, .0085, .125, 7)
    p.box(0, .11, .035, .275, .022, .05); p.paint(rose, 'roof'); p.gable(0, .132, .04, .11, .04, .035)
    p.paint(pale, 'stone'); for (const x of [-.11, -.075, .075, .11]) p.cone(x, .132, .035, .0075, .007, .085, 7); for (const x of [-.092, .092]) { p.box(x, .217, .03, .07, .016, .045); p.paint(rose, 'roof'); p.gable(x, .233, .03, .07, .025, .04); p.paint(pale, 'stone') }
    for (const x of [-.026, .026]) p.cone(x, .15, .032, .0075, .007, .07, 7); p.cone(0, .15, .03, .026, .026, .068, 9); p.paint(deep, 'roof'); p.cone(0, .218, .03, .042, .006, .038, 9); p.paint(0xe9c06a); p.ball(0, .268, .03, .011, .017, .011, 6, 3)
  }),
  sophia: shape((p) => {
    const wall = 0xcf8a6e, trim = 0xe8d3b8, lead = 0x8f9aa6
    p.paint(wall, 'stone'); p.box(0, -.06, 0, .34, .17, .22); p.box(0, .11, 0, .24, .06, .18)
    windows(p, [[-.12, .04, .111, 0, 1], [-.06, .04, .111, 0, 1], [0, .04, .111, 0, 1], [.06, .04, .111, 0, 1], [.12, .04, .111, 0, 1]], .022, .04)
    p.paint(trim, 'stone'); p.cone(0, .17, 0, .1, .096, .045, 14); p.paint(dark); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; p.pane(Math.cos(a) * .098, .18, Math.sin(a) * .098, .012, .024, Math.cos(a), Math.sin(a)) }
    p.paint(lead, 'roof'); p.cone(0, .215, 0, .104, .084, .032, 14); p.cone(0, .247, 0, .084, .046, .03, 14); p.cone(0, .277, 0, .046, 0, .018, 14); p.paint(0xe9c06a); p.box(0, .29, 0, .006, .045, .006)
    for (const x of [-.125, .125]) { p.paint(lead, 'roof'); p.ball(x, .11, 0, .06, .055, .075, 10, 5) }
    for (const x of [-.19, .19]) for (const z of [-.115, .115]) { p.paint(trim, 'stone'); p.cone(x, -.06, z, .019, .014, .38, 8); p.cone(x, .25, z, .021, .021, .012, 8); p.paint(lead, 'roof'); p.cone(x, .32, z, .016, 0, .08, 8) }
  }),
  potala: shape((p) => {
    const white = 0xf1ece0, red = 0x8e3b32, gold = 0xe2b440
    crag(p, -.13, -.02, .2, .12, 3, [0x8a7a66, 0x776857, 0x9a8a74], 0x6f8a45); crag(p, .13, -.02, .2, .11, 8, [0x8a7a66, 0x776857, 0x9a8a74], 0x6f8a45)
    p.paint(white, 'stone'); p.box(0, .02, .075, .34, .09, .08, .96); p.box(-.12, .07, .0, .13, .13, .11, .94); p.box(.12, .07, .0, .13, .12, .11, .94)
    p.paint(red, 'stone'); p.box(0, .08, -.005, .15, .19, .12, .94); p.paint(0x5f2a24, 'roof'); p.box(0, .27, -.005, .148, .018, .12); for (const x of [-.12, .12]) p.box(x, x < 0 ? .2 : .19, 0, .128, .016, .108)
    p.paint(dark); for (const y of [.11, .15, .19, .23]) for (const x of [-.045, -.015, .015, .045]) p.pane(x, y, .0575 - (y - .08) * .01, .012, .022, 0, 1)
    for (const y of [.1, .145]) for (const x of [-.155, -.12, -.085, .085, .12, .155]) p.pane(x, y, .0555, .012, .022, 0, 1)
    for (const x of [-.13, -.09, -.05, .05, .09, .13]) p.pane(x, .05, .116, .012, .024, 0, 1)
    p.paint(gold, 'roof'); for (const [x, y] of [[-.035, .288], [.035, .288], [-.12, .216]]) { p.gable(x, y, -.005, .055, .03, .06); p.box(x, y + .03, -.005, .006, .025, .006) }
    p.paint(0xc9bfa8, 'stone'); for (let i = 0; i < 6; i++) p.box(-.14 + i * .045, -.04 + i * .012, .15 - i * .004, .05, .014, .03)
  }),
  forbidden: shape((p) => {
    const red = 0xa83a2c, gold = 0xe0a52e, marble = 0xe6dfcc
    p.paint(marble, 'stone'); p.box(0, -.05, 0, .38, .07, .28); p.box(0, .02, -.02, .3, .02, .2); p.box(0, -.03, .155, .07, .03, .035)
    const hall = (x, z, w, d, y) => { p.paint(red, 'stone'); p.box(x, y, z, w, .065, d); p.paint(dark); for (let i = 0; i < 3; i++) p.pane(x - w * .28 + i * w * .28, y + .006, z + d / 2 + .002, w * .14, .042, 0, 1); p.paint(gold, 'roof'); p.gable(x, y + .065, z, w * 1.22, .045, d * 1.45) }
    hall(0, -.045, .21, .1, .04); p.paint(red, 'stone'); p.box(0, .13, -.045, .15, .035, .066); p.paint(gold, 'roof'); p.gable(0, .165, -.045, .21, .055, .12); p.paint(0xf2c25a); for (const x of [-.105, .105]) p.box(x, .213, -.045, .012, .026, .012)
    for (const x of [-.14, .14]) hall(x, .06, .065, .085, .02)
    p.paint(red, 'stone'); for (const x of [-.11, .11]) p.box(x, .02, .13, .15, .032, .012); p.paint(gold, 'roof'); for (const x of [-.11, .11]) p.gable(x, .052, .13, .155, .012, .026)
  }),
  bigBen: shape((p) => {
    const stone = 0xcbb183, deep = 0xa8916a, roof = 0x45595c
    p.paint(stone, 'stone'); p.box(.11, -.05, -.02, .17, .15, .1); p.paint(roof, 'roof'); p.gable(.11, .1, -.02, .175, .05, .11); windows(p, [[.06, .03, .031, 0, 1], [.11, .03, .031, 0, 1], [.16, .03, .031, 0, 1]], .018, .044)
    p.paint(stone, 'stone'); p.box(-.04, -.05, 0, .095, .39, .095); p.paint(deep, 'stone'); for (const x of [-.072, -.04, -.008]) p.box(x, -.02, .0485, .007, .33, .004)
    p.box(-.04, .34, 0, .118, .1, .118); p.paint(0xfff4cf, 'glow'); p.pane(-.04, .358, .0605, .064, .064, 0, 1); p.pane(.0205, .358, 0, .064, .064, 1, 0); p.paint(0x2c2a2a); p.box(-.04, .388, .063, .005, .028, .002); p.box(-.03, .386, .063, .022, .005, .002)
    p.paint(deep, 'stone'); p.box(-.04, .44, 0, .1, .045, .1); p.paint(dark); for (const x of [-.066, -.04, -.014]) p.pane(x, .447, .051, .014, .03, 0, 1)
    p.paint(roof, 'roof'); p.cone(-.04, .485, 0, .072, .018, .1, 4); p.paint(0xe2b440); p.cone(-.04, .585, 0, .014, 0, .08, 6); for (const x of [-.09, .01]) for (const z of [-.05, .05]) p.box(x, .44, z, .009, .075, .009)
  }),
  goldenGate: shape((p) => {
    const red = 0xcc4a2c, deep = 0xa93a24
    for (const x of [-.19, .19]) { p.paint(0xb9b2a2, 'stone'); p.box(x, -.08, 0, .075, .09, .09); p.paint(red); for (const z of [-.028, .028]) p.box(x, .01, z, .017, .34, .015); for (const y of [.09, .18, .265, .335]) p.box(x, y, 0, .019, .018, .066) }
    p.paint(deep); p.box(0, .06, 0, .74, .014, .058); p.paint(0x4a4a4c); p.box(0, .074, 0, .74, .004, .044)
    const sag = (u) => Math.abs(u) < .19 ? .1 + .25 * (u / .19) ** 2 : .35 - .28 * (Math.abs(u) - .19) / .18
    for (const z of [-.028, .028]) { p.paint(red); p.tube(Array.from({ length: 25 }, (_, i) => { const u = -.37 + i * .74 / 24; return [u, sag(u), z, .0038] }), 4); for (let i = 1; i < 24; i++) { const u = -.37 + i * .74 / 24; if (sag(u) - .074 > .012) p.box(u, .074, z, .0028, sag(u) - .074, .0028) } }
    p.paint(0xb9b2a2, 'stone'); for (const x of [-.36, .36]) p.box(x, -.04, 0, .045, .1, .075)
  }),
  reef: shape((p) => {
    const at = (i, n) => Math.abs(Math.sin(i * 12.9898 + n * 78.233)) * 43758.5453 % 1
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? .2 + .5 * at(i, 1) : 0, x = Math.cos(a) * d, z = Math.sin(a) * d, r = .11 + .1 * at(i, 2)
      p.paint(i % 3 ? 0x5cc6c0 : 0x86d9cc); p.cone(x, -.03, z, r, r * .86, .042 + i * .0012, 9)
      for (let k = 0; k < 6; k++) { const b = k * 1.1 + i, e = r * (.2 + .65 * at(k, i)), s = .02 + .024 * at(i, k + 3); p.paint([0xe8735f, 0xd9588c, 0xf0a94a, 0x8b63b8, 0xe9d27a][(i + k) % 5]); p.ball(x + Math.cos(b) * e, .018, z + Math.sin(b) * e, s, s * .8, s, 6, 3) } }
    p.paint(0xf1e2b4); p.cone(.34, -.02, -.28, .14, .06, .06, 9); p.paint(0x5f8f46); p.ball(.34, .055, -.28, .05, .045, .05, 7, 4)
    p.paint(0xf4fbf8); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (i % 4) p.box(Math.cos(a) * .74, .002, Math.sin(a) * .74, .1, .012, .026) }
  }),
  galapagos: shape((p) => {
    for (const [x, z, r, h, seed] of [[-.2, -.12, .42, .34, 4], [.36, .26, .26, .2, 9]]) {
      p.paint(0xe6d3a0); p.cone(x, -.04, z, r * 1.2, r, .07, 11)
      crag(p, x, z, r * .9, h, seed, [0x4d453f, 0x5d524a, 0x6d5f52], 0x6f8a45)
      p.paint(0x2c2523); p.cone(x, h * 1.04, z, r * .22, r * .17, .03, 8); p.paint(0xd4602a, 'glow'); p.cone(x, h * 1.04, z, r * .1, r * .1, .034, 6)
    }
    for (const [x, z, s] of [[.22, -.3, 1.3], [-.52, .3, 1], [.02, .46, .85]]) { p.paint(0xe6d3a0); p.cone(x, -.03, z, .11 * s, .08 * s, .05, 8); p.paint(0x6f6a3c); p.ball(x, .045 * s + .012, z, .06 * s, .045 * s, .048 * s, 8, 4); p.paint(0x8d8a5c); p.ball(x + .07 * s, .055 * s + .012, z, .018 * s, .018 * s, .018 * s, 6, 3) }
    p.paint(0x55763a); for (const [x, z] of [[.55, -.05], [-.45, -.45], [-.05, .34], [.6, .42]]) { p.box(x, -.02, z, .014, .11, .014); p.ball(x, .11, z, .045, .035, .045, 6, 3) }
  }),
  dover: shape((p) => {
    const edge = (i) => { const x = -.7 + i * .14; return [x, .24 + .1 * Math.cos(x * 2.4) + (i % 2 ? -.06 : .03)] }, high = (i) => .34 + .06 * Math.sin(i * 1.9) - Math.abs(-.7 + i * .14) * .14
    for (let i = 0; i < 10; i++) { const [x, z] = edge(i), [x2, z2] = edge(i + 1), h = high(i), h2 = high(i + 1), back = -.32
      p.paint(i % 2 ? 0xf6f2e6 : 0xd9d4c2, 'stone'); p.face3([x, -.05, z + .05], [x2, -.05, z2 + .05], [x2, h2, z2], [0, .3, 1]); p.face3([x, -.05, z + .05], [x2, h2, z2], [x, h, z], [0, .3, 1])
      p.paint(i % 3 ? 0x79a049 : 0x6f9844); p.face3([x, h, z], [x2, h2, z2], [x2, h2 * .9, -.06], [0, 1, 0]); p.face3([x, h, z], [x2, h2 * .9, -.06], [x, h * .9, -.06], [0, 1, 0])
      p.paint(0x628a3d); p.face3([x, h * .9, -.06], [x2, h2 * .9, -.06], [x2, -.04, back], [0, 1, -1]); p.face3([x, h * .9, -.06], [x2, -.04, back], [x, -.04, back], [0, 1, -1]) }
    for (const i of [0, 10]) { const [x, z] = edge(i), h = high(i); p.paint(0xe6e1cf, 'stone'); p.face3([x, -.05, z + .05], [x, h, z], [x, h * .9, -.06], [x, 0, 0]); p.face3([x, -.05, z + .05], [x, h * .9, -.06], [x, -.05, -.32], [x, 0, 0]) }
    p.paint(0xeeeadc, 'stone'); for (const [x, z, s] of [[-.3, .5, .05], [.12, .52, .07], [.42, .46, .04]]) p.cone(x, -.02, z, s, s * .3, s * 2.2, 5)
    p.paint(0xf6fbfa); for (let i = 0; i < 10; i++) { const [x, z] = edge(i); p.box(x + .07, .004, z + .12, .09, .012, .026) }
  }),
  crater: shape((p) => {
    p.paint(0x1f4f9c); p.cone(0, -.03, 0, .5, .5, .07, 28); p.paint(0x2f6fbd); p.cone(0, .039, 0, .3, .28, .004, 24)
    p.paint(0x54483d); p.cone(-.17, .03, -.08, .09, .012, .12, 11); p.paint(0x3f5a33); p.cone(-.17, .03, -.08, .1, .07, .03, 11)
  }),
  deadSea: shape((p) => {
    p.paint(0xe9e0c4); p.cone(0, -.03, 0, .8, .74, .05, 15); p.paint(0x59b7b4); p.cone(.04, -.02, .03, .56, .54, .052, 13); p.paint(0x86d0c4); p.cone(-.2, -.02, -.12, .24, .22, .056, 11)
    for (let i = 0; i < 22; i++) { const a = i * 2.39996, d = i % 3 ? .62 + .08 * Math.sin(i) : .34 + .14 * Math.sin(i * 3), s = .014 + .022 * Math.abs(Math.sin(i * 7)); p.paint(i % 2 ? 0xffffff : 0xf0ece0, 'stone'); p.cone(Math.cos(a) * d, .01, Math.sin(a) * d, s * 1.5, s * .5, s * 2.6, 6); p.ball(Math.cos(a) * d + .02, .034, Math.sin(a) * d, s * 1.1, s * .7, s, 5, 3) }
    for (let i = 0; i < 5; i++) crag(p, -.6 + i * .3, -.66 + Math.abs(i - 2) * .07, .14, .17 + .08 * (i % 2), i + 11, [0xb89466, 0xa6825a, 0xc9a878])
  }),
  pantanal: shape((p) => {
    for (const [x, z, r] of [[-.3, -.2, .34], [.28, .06, .4], [-.18, .42, .26], [.34, -.46, .2]]) { p.paint(0x55703c); p.cone(x, -.03, z, r * 1.14, r * 1.06, .045, 11); p.paint(0x3f7f8c); p.cone(x, -.02, z, r, r * .96, .042, 11)
      for (let k = 0; k < 7; k++) { const a = k * 2.4 + x, d = r * (.25 + .6 * Math.abs(Math.sin(k * 3 + z))); p.paint(0x6ca64a); p.cone(x + Math.cos(a) * d, .022, z + Math.sin(a) * d, .03, .03, .006, 7); if (!(k % 3)) { p.paint(0xf2a9c4); p.ball(x + Math.cos(a) * d, .036, z + Math.sin(a) * d, .012, .012, .012, 5, 3) } }
      for (let k = 0; k < 16; k++) { const a = k * .7 + z * 3, d = r * 1.04; p.paint(k % 2 ? 0x7f9a45 : 0x9aad55); p.cone(x + Math.cos(a) * d, 0, z + Math.sin(a) * d, .012, 0, .08 + .05 * Math.abs(Math.sin(k * 5)), 4) } }
    for (const [x, z] of [[.18, .1], [.34, -.02], [-.34, -.14], [.3, .2]]) { p.paint(0x9a8262); p.box(x, .02, z - .006, .006, .06, .006); p.box(x, .02, z + .012, .006, .06, .006); p.paint(0xf6f5ef); p.ball(x, .092, z, .034, .022, .022, 7, 4); p.box(x + .026, .095, z, .008, .05, .008); p.ball(x + .03, .148, z, .013, .012, .012, 5, 3); p.paint(0xe0902c); p.box(x + .05, .144, z, .03, .007, .007) }
    for (const [x, z] of [[-.68, .12], [.02, -.52], [.66, .34], [.12, .66], [-.52, -.54]]) { p.paint(0x6b5540); p.box(x, -.02, z, .022, .14, .022); p.paint(0x477038); p.ball(x, .17, z, .09, .07, .09, 8, 4); p.paint(0x5c8a44); p.ball(x + .03, .21, z + .01, .06, .05, .06, 7, 4) }
  }),
  everest: shape((p) => {
    p.paint(0x5c4a38); p.box(0, -.08, 0, .012, .24, .012)
    for (let i = 0; i < 7; i++) for (const side of [-1, 1]) { p.paint([0x3f6fb8, 0xf4f2ea, 0xc8493a, 0x4c8c4a, 0xeab23a][i % 5]); p.box(side * (.022 + i * .027), .128 - i * .027, 0, .02, .026, .004) }
  }),
  yosemite: shape((p) => {
    for (let i = 0; i < 9; i++) { p.paint(0x4f9ab8); p.box(.05 - .12 * Math.sin((-.6 + i * .15) * 3.2), -.012, -.6 + i * .15, .08, .03, .17) }
    for (let i = 0; i < 22; i++) { const z = -.62 + (i % 11) * .12, x = -.12 * Math.sin(z * 3.2) + (i < 11 ? -.12 : .13) + Math.sin(i * 5) * .03, s = .8 + .4 * Math.abs(Math.sin(i * 3)); p.paint(i % 2 ? 0x2f5236 : 0x3f6440); p.cone(x, -.03, z, .048 * s, 0, .19 * s, 6) }
    p.paint(0xf4fbff); p.box(-.21, .02, .1, .018, .52, .05)
  }),
  tsingy: shape((p) => {
    for (let i = 0; i < 74; i++) { const a = i * 2.39996, d = .74 * Math.sqrt((i + .5) / 74), x = Math.cos(a) * d, z = Math.sin(a) * d, h = (.2 + .34 * Math.abs(Math.sin(i * 4.7))) * (1.15 - d * .7), w = .028 + .026 * Math.abs(Math.sin(i * 2.9))
      if (i % 9 === 4) { p.paint(i % 2 ? 0x4f8040 : 0x66944a); p.ball(x, .08, z, .07, .08, .07, 7, 4); continue }
      p.paint([0x8f877c, 0x756e65, 0xa39a8c][i % 3], 'stone'); p.cone(x, -.04, z, w, w * .55, h * .66, 5); p.cone(x, h * .66 - .04, z, w * .55, 0, h * .46, 5) }
    p.paint(0x55763a); p.cone(0, -.05, 0, .82, .78, .056, 15)
  }),
  piopiotahi: shape((p) => {
    p.paint(0x3a86a8); for (let i = 0; i < 11; i++) { const z = -.75 + i * .15; p.box(-.1 * Math.sin(z * 2.6), -.02, z, .42, .1, .17) }
    p.paint(0xf2eee2); p.box(-.06, .08, .3, .05, .024, .12); p.paint(0xc8493a); p.box(-.06, .104, .29, .03, .024, .05)
  }),
  uluru: shape((p) => {
    const lumps = [[-.34, .01, .17, .17, 7], [-.18, -.02, .22, .23, 8], [.02, .02, .25, .21, 7], [.2, -.01, .22, .235, 9], [.36, .02, .16, .17, 7], [-.06, .1, .13, .13, 6], [.14, .11, .12, .11, 6], [-.4, -.06, .09, .08, 5]]
    lumps.forEach(([x, z, r, h, sides], i) => { p.paint([0xa8462a, 0xb85432, 0x9a3f27][i % 3]); p.cone(x, -.03, z, r, r * .86, h * .72, sides); p.paint([0xb95a36, 0xc4653c, 0xac4d30][i % 3]); p.cone(x, -.03 + h * .72, z, r * .86, r * .6, h * .28, sides) })
    p.paint(0x7c3420); for (let i = 0; i < 11; i++) { const x = -.36 + i * .072, z = .17 + .075 * Math.sin((i + .5) / 11 * Math.PI) + .012 * Math.sin(i * 5); p.tube([[x, -.02, z, .012], [x + .012, .07 + .03 * Math.abs(Math.sin(i * 3)), z - .03, .005]], 4) }
    p.paint(0xc98a52); p.cone(0, -.045, 0, .72, .66, .045, 14)
    for (let i = 0; i < 26; i++) { const a = i * 2.39996, d = .52 + .16 * Math.abs(Math.sin(i * 3)), x = Math.cos(a) * d, z = Math.sin(a) * d * .75, s = .018 + .02 * Math.abs(Math.sin(i * 7)); p.paint(i % 3 ? 0x7d8448 : 0xb29c58); p.ball(x, s * .5, z, s, s * .8, s, 5, 3) }
  }),
  mason: sculpted(mason), pilgrim: sculpted(pilgrim),
  clubman: sculpted(warrior),
  archer: sculpted(archer),
  spearman: sculpted(spearman),
  hoplite: sculpted(hoplite),
  swordsman: sculpted(swordsman),
  legionary: sculpted(legionary),
  axeman: sculpted(axeman),
  pikeman: sculpted(pikeman),
  crossbowman: sculpted(crossbowman),
  musketman: sculpted(musketman),
  rifleman: sculpted(rifleman),
  worker: person((p) => { pole(p, [.046, .1, .022], [-.03, .192, .03], .0036); p.paint(iron); p.tube([[-.008, .208, .03, .0008], [-.03, .193, .03, .0052, .004], [-.046, .168, .03, .0008]], 4); p.paint(0xc4ab72); p.tube([[.003, .171, 0, .03, .028], [.003, .176, 0, .0125, .012], [.003, .188, 0, .0004]], 6); p.paint(0xffffff, 'owner'); p.tube([[.003, .171, 0, .0196, .0186], [.003, .176, 0, .0152, .0146]], 6); cape(p, .142, .11) }, { tunic: 0x96805a, legs: 0x5a4836, grip: [.032, .114, .022] }),
  walker: person((p) => { p.paint(0x7d6142); p.tube([[-.022, .096, 0, .008, .012], [-.027, .124, 0, .015, .018], [-.021, .15, 0, .007, .013]], 4, true, true); pole(p, [.019, 0, .03], [.027, .19, .031], .0024); p.paint(0xffffff, 'owner'); p.tube([[-.024, .157, -.021, .009], [-.024, .157, .021, .009]], 5, true, true) }, { tunic: 0xb29c74, legs: 0x665440 }),
  ranger: sculpted(ranger),
  hound: sculpted(hound),
  crew: sculpted(crew),
  horseman: sculpted(horseman),
  knight: sculpted(knight),
  horseArcher: sculpted(horseArcher),
  cavalry: sculpted(cavalry),
  chariot: sculpted(chariot, 'mid'), eagleWarrior: sculpted(eagleWarrior), immortal: sculpted(immortal), samurai: sculpted(samurai), warCart: sculpted(warCart, 'mid'), batteringRam: sculpted(batteringRam, 'mid'), siegeTower: sculpted(siegeTower, 'mid'), cossack: sculpted(cossack), impi: sculpted(impi), redcoat: sculpted(redcoat), hwacha: sculpted(hwacha, 'mid'),
  catapult: sculpted(catapult),
  cannon: sculpted(cannon),
  tank: sculpted(tank),
  wagon: sculpted(wagon),
  supplyTruck: sculpted(supplyTruck), ambulance: sculpted(ambulance), aaGun: sculpted(aaGun), samTruck: sculpted(samTruck), balloon: sculpted(balloon), drone: sculpted(drone),
  slinger: person((p) => { pole(p, [.05, .11, .024], [.078, .19, .05], .0022, 0x6b5540); p.paint(0x8f8a7f, 'stone'); p.ball(.082, .196, .053, .012, .012, .012, 6, 3); p.paint(0x7a5c34); p.ball(-.012, .09, .038, .02, .022, .014, 6, 3); p.paint(0xffffff, 'owner'); p.tube([[.003, .175, 0, .024], [.003, .182, 0, .024]], 7) }, { tunic: 0xb29c74, legs: 0x665440 }),
  machineGun: sculpted(machineGun), howitzer: sculpted(howitzer), helicopter: sculpted(helicopter), carrier: sculpted(carrier), rocketTruck: sculpted(rocketTruck), bomber: sculpted(bomber), robot: sculpted(robot),
  janissary: sculpted(janissary), gardeImperiale: sculpted(gardeImperiale), pitati: sculpted(pitati), llanero: sculpted(llanero), manAtArms: sculpted(manAtArms), skirmisher: sculpted(skirmisher), infantry: sculpted(infantry), courser: sculpted(courser), cuirassier: sculpted(cuirassier), trebuchet: sculpted(trebuchet), bombard: sculpted(bombard),
  arrow: shape((p) => { p.paint(0x3a2c20); p.box(0, -.006, 0, .15, .012, .012); p.paint(0xeef2f5); p.box(.082, -.011, 0, .032, .022, .022); p.paint(0xfbf6e8); p.box(-.07, -.02, 0, .04, .04, .006); p.box(-.07, -.004, 0, .04, .008, .04) }),
  shot: shape((p) => { p.paint(0x5f574e); p.ball(0, 0, 0, .019, .018, .019, 7, 5); p.paint(0xd9d2c4); p.tube([[-.015, 0, 0, .009], [-.07, 0, 0, .005], [-.14, 0, 0, .0005]], 4) }),
  clash: shape((p) => { p.paint(0xffe6a0, 'glow'); for (let i = 0; i < 9; i++) { const a = i * .7, c = Math.cos(a), s = Math.sin(a), far = i % 2 ? .06 : .11, from = .025; p.vane([c * from - s * .006, .1 + s * from + c * .006, 0], [c * from + s * .006, .1 + s * from - c * .006, 0], [c * far, .1 + s * far, (i % 3 - 1) * .04]) } for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .03 + (i % 5) * .026; p.paint(i % 2 ? 0xcbb894 : 0xb09a76); p.ball(Math.cos(a) * r, .012 + (i % 3) * .014, Math.sin(a) * r, .026, .018, .026, 5, 2) } }),
  blast: shape((p) => { p.paint(0xff8a1e, 'glow'); p.ball(0, .06, 0, .06, .06, .06, 6, 3); p.paint(0xffd860, 'glow'); for (let i = 0; i < 9; i++) { const a = i * .7; p.cone(Math.cos(a) * .05, .05 + (i % 3) * .02, Math.sin(a) * .05, .018, 0, .1 + (i % 2) * .05, 4) } for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .05 + (i % 4) * .026, s = .018 + (i % 3) * .008; p.paint([0x8a8078, 0xa79c8e, 0x6e655e][i % 3]); p.ball(Math.cos(a) * r, .03 + (i % 5) * .034, Math.sin(a) * r, s * 1.15, s, s * 1.15, 5, 2) } }),
  dust: shape((p) => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .016 + (i % 4) * .016; p.paint(i % 2 ? 0x9a8462 : 0x86724f); p.ball(Math.cos(a) * r, .01 + (i % 3) * .01, Math.sin(a) * r, .019, .013, .019, 7, 4) } }),
  muzzle: shape((p) => { p.paint(0xdedad2); for (let i = 0; i < 6; i++) { const a = i * 2.4, r = .012 * i; p.ball(Math.cos(a) * r, .02 + i * .012, Math.sin(a) * r, .04, .036, .04, 4, 2) } }),
  ruin: shape((p) => { p.paint(0x5d554d, 'stone'); p.box(0, -.06, .045, .12, .13, .018); p.box(-.052, -.06, 0, .018, .17, .09); p.paint(0x2b2624); p.box(-.052, .11, .02, .018, .04, .03); p.box(.04, .07, .045, .03, .035, .018); p.paint(0x241c18); p.at(0, 0, 0, .7, 1, () => p.box(.015, .025, -.012, .15, .014, .014)); p.paint(0x6e645a, 'stone'); for (let i = 0; i < 6; i++) p.ball(.02 + Math.cos(i * 2.1) * .045, .005, -.02 + Math.sin(i * 2.1) * .04, .024, .016, .022, 4, 2) }),
  shade: shape((p) => { p.paint(0x000000); p.cone(0, .012, 0, .085, 0, .0004, 12) }),
}

export const squads = {
  Slinger: [['slinger', .085, .11, 1.65], ['slinger', .085, -.11, 1.65], ['slinger', -.17, 0, 1.65]], 'Heavy Chariot': [['chariot', 0, 0, 1.6], ['spearman', -.2, .2, 1.3]], 'Military Engineer': [['mason', .12, .14, 1.6], ['wagon', -.08, -.08, 1.15]],
  Medic: [['ambulance', 0, 0, 1.35]], 'Supply Convoy': [['supplyTruck', .08, .13, 1.15], ['supplyTruck', -.12, -.15, 1.15]], 'Anti-Air Gun': [['aaGun', .04, .08, 1.2], ['infantry', -.16, -.12, 1.5]], 'Mobile SAM': [['samTruck', 0, 0, 1.4]],
  'Observation Balloon': [['balloon', 0, 0, 1.15], ['crew', -.2, .18, 1.45]], Drone: [['drone', .04, 0, 1.2], ['infantry', -.18, .14, 1.45]],
  Settler: [['wagon', -.06, 0, 1.5], ['pilgrim', .18, .24, 1.65], ['pilgrim', -.16, -.24, 1.65]],
  Builder: [['mason', .08, .12, 1.65], ['mason', -.08, -.13, 1.65]],
  Scout: [['ranger', -.02, .04, 1.8], ['hound', .18, -.11, 1.6]],
  Warrior: ['clubman', 3], Archer: ['archer', 3], Spearman: ['spearman', 3], Hoplite: ['hoplite', 3], Swordsman: ['swordsman', 3], Legionary: ['legionary', 3], Berserker: ['axeman', 3],
  'Garde Impériale': ['gardeImperiale', 3], Janissary: ['janissary', 3], 'Pítati Archer': ['pitati', 3], Llanero: ['llanero', 2],
  'Battering Ram': [['batteringRam', .02, 0, 1.15], ['crew', -.17, .15, 1.45], ['crew', -.17, -.15, 1.45]], 'Siege Tower': [['siegeTower', .02, 0, 1.0], ['crew', -.17, .15, 1.45], ['crew', -.17, -.15, 1.45]],
  'War-Cart': [['warCart', .02, .18, 1.3], ['warCart', -.1, -.2, 1.3]], 'Eagle Warrior': ['eagleWarrior', 3], Immortal: ['immortal', 3], Samurai: ['samurai', 3], Cossack: ['cossack', 2], Impi: ['impi', 3], Redcoat: ['redcoat', 3], Hwacha: [['hwacha', .06, .1, 1.3], ['hwacha', -.14, -.16, 1.3]],
  Pikeman: ['pikeman', 3], Crossbowman: ['crossbowman', 3], 'Repeating Crossbow': ['crossbowman', 3], Musketman: ['musketman', 3], Rifleman: ['rifleman', 3],
  Horseman: ['horseman', 2], Knight: ['knight', 2], 'Horse Archer': ['horseArcher', 2], Cavalry: ['cavalry', 2],
  'War Chariot': [['chariot', .02, .18, 1.3], ['chariot', -.1, -.2, 1.3]],
  Catapult: [['catapult', .02, 0, 1.15], ['crew', -.17, .14, 1.45], ['crew', -.17, -.14, 1.45]],
  Cannon: [['cannon', .05, .1, 1.1], ['cannon', .05, -.11, 1.1], ['musketman', -.17, 0, 1.5]],
  Bombard: [['bombard', .05, .1, 1.15], ['bombard', .05, -.11, 1.15], ['musketman', -.17, 0, 1.5]],
  Trebuchet: [['trebuchet', .02, 0, 1.05], ['crew', -.19, .14, 1.45], ['crewReady', -.19, -.14, 1.45]],
  'Man-at-Arms': ['manAtArms', 3], Skirmisher: ['skirmisher', 3], Courser: ['courser', 2], Cuirassier: ['cuirassier', 2], 'Pike and Shot': [['pikeman', .09, .12, 1.65], ['musketman', .09, -.12, 1.65], ['pikemanReady', -.14, 0, 1.65]],
  'Machine Gun': [['machineGun', .08, 0, 1.3], ['infantry', -.1, .14, 1.55], ['infantryReady', -.1, -.14, 1.55]], 'Special Forces': ['infantry', 3], 'Modern Anti-Tank': [['infantry', .09, .11, 1.65], ['infantryReady', .09, -.11, 1.65], ['infantry', -.13, 0, 1.65]],
  Helicopter: [['helicopter', 0, 0, 1.3]], 'Mechanized Infantry': [['carrier', .06, .1, 1.3], ['infantry', -.14, -.12, 1.5]], 'Rocket Artillery': [['rocketTruck', .04, .14, 1.25], ['rocketTruck', -.1, -.16, 1.25]], 'Modern Armour': [['tank', 0, .17, 1.3], ['tank', -.12, -.18, 1.3]], 'Stealth Bomber': [['bomber', 0, 0, 1.25]], 'Giant Death Robot': [['robot', 0, 0, 1.05]],
  'Field Cannon': [['cannon', .05, .1, 1.1], ['cannon', .05, -.11, 1.1], ['musketman', -.17, 0, 1.5]], 'Line Infantry': ['rifleman', 3], Ranger: ['skirmisher', 3], Infantry: ['infantry', 3], Artillery: [['howitzer', .05, .13, 1.2], ['howitzer', .05, -.14, 1.2], ['infantry', -.18, 0, 1.5]], 'Anti-Tank Crew': [['cannon', .08, 0, .85], ['infantry', -.08, .15, 1.6], ['infantryReady', -.08, -.15, 1.6]],
  Tank: [['tank', 0, .17, 1.15], ['tank', -.12, -.18, 1.15]],
}
for (const figure of ['mason', 'pilgrim', 'crew']) { const draw = models[figure].draw; models[`${figure}Ready`] = sculpted((m) => { m.stance = 1; draw(m) }) }
for (const name of ['Settler', 'Builder', 'Catapult']) squads[name][squads[name].length - 1][0] += 'Ready'
for (const [name, plan] of Object.entries(squads)) {
  if (typeof plan[0] !== 'string') continue
  const [figure, count] = plan, mounted = ['horseman', 'knight', 'horseArcher', 'cavalry', 'courser', 'cuirassier', 'llanero', 'cossack'].includes(figure)
  const [gap, deep] = mounted ? [.3, .2] : { spearman: [.19, .14], pikeman: [.19, .14] }[figure] ?? [.22, .17]
  const other = count === 3 && `${figure}Ready`, draw = models[figure].draw
  if (other) models[other] ??= sculpted((m) => { m.stance = 1; draw(m) })
  squads[name] = Array.from({ length: count }, (_, i) => [other && i === 1 ? other : figure, count === 2 ? (i ? -.07 : .07) : i < 2 ? deep / 2 : -deep, count === 2 ? (i ? gap : -gap) * .6 : i < 2 ? (i ? gap : -gap) / 2 : 0, mounted ? 1.4 : 1.65])
}
for (const plan of Object.values(squads)) for (const [figure] of plan) if (!models[figure].sculpted) models[figure].far = null
for (const effect of ['arrow', 'shot', 'clash', 'blast', 'muzzle', 'dust', 'splash', 'vine', 'whale', 'elephant', 'grain', 'barrels', 'spice', 'cotton', 'sheaf', 'ashlar']) models[effect].far = null
