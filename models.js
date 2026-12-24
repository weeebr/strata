const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

const parts = { still: 0, sway: 1, left: 2, right: 3, graze: 4, flag: 5, rotor: 6, wing: 7, smoke: 8, hearth: 9 }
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

const timber = 0x6b4a2f, plaster = 0xe7d9bd, stone = 0xb3a996, dark = 0x3a322b, skin = 0xd6a67f, iron = 0x8d949a, thatch = 0xb8954f, tile = 0x9e6e55, clay = 0x8c6a55, slate = 0x716c66, umber = 0x74604f

const linen = 0xbfae8c, leather = 0x80603f, hide = 0x9a7a55, wool = 0x6f5c46, wood = 0x7a5836, steel = 0xa7abad, bronze = 0xb08a4c, hairDark = 0x3f2e20, canvas = 0xb3a586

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
const person = (gear, look = {}) => shape((p) => { figure(p, look); gear(p) })
const helmet = (p, colour = iron) => { p.paint(colour); p.tube([[0, .166, 0, .0158, .0148], [0, .177, 0, .012, .0115], [0, .186, 0, .0004]], 6) }
const spear = (p, from, to) => { const d = unit(minus(to, from)), tip = (k) => [to[0] + d[0] * k, to[1] + d[1] * k, to[2] + d[2] * k]; p.paint(wood); p.tube([[...from, .0038], [...to, .0032]], 4); p.paint(steel); p.tube([[...tip(-.004), .0042], [...tip(.014), .0026, .0068], [...tip(.046), .0003]], 4) }
const sword = (p) => { p.paint(steel); p.tube([[.035, .157, .03, .0026, .0072], [.022, .222, .03, .0022, .0064], [.015, .242, .03, .0003]], 4); p.paint(wood); p.tube([[.039, .136, .03, .0032], [.035, .157, .03, .0032]], 4, false, true); p.paint(bronze); p.tube([[.035, .156, .016, .0028], [.035, .156, .044, .0028]], 4, true, true) }
const disc = (p, x, y, z, r, face) => { const [fx, fz] = [Math.cos(face), Math.sin(face)], boss = [x + fx * .007, y, z + fz * .007, r * .66]; p.paint(hide); p.tube([[x, y, z, r], boss], 7); p.paint(0xffffff, 'owner'); p.tube([boss, [x + fx * .011, y, z + fz * .011, .0004]], 7); p.paint(leather); p.tube([[x - fx * .002, y, z - fz * .002, r * 1.15], [x, y, z, r]], 7, false, true) }
const roundShield = (p, r = .034) => disc(p, .012, .097, -.037, r, -1.05)
const slab = (p, x, y, z, high, wide, colour = 0xffffff) => { p.paint(colour, colour === 0xffffff ? 'owner' : 'plain'); p.tube([[x, y, z, .004, wide * .42], [x + .003, y + high * .15, z, .006, wide * .55], [x + .003, y + high * .85, z, .006, wide * .55], [x, y + high, z, .004, wide * .42]], 5, true, true) }
const bow = (p) => { p.paint(0x8a5c32); p.tube([[.036, .086, .014, .0016], [.06, .108, .014, .0032], [.056, .14, .014, .0046], [.06, .172, .014, .0032], [.036, .194, .014, .0016]], 3); p.paint(0xd9d2c0); p.tube([[.036, .087, .014, .0009], [.004, .146, .008, .0009], [.036, .193, .014, .0009]], 3) }
const quiver = (p) => { p.paint(leather); p.tube([[-.022, .083, .012, .0062], [-.019, .148, -.012, .0085]], 4, true); p.paint(0xd8d0bc); for (const [dz, dx] of [[-.016, 0], [-.01, -.005]]) p.vane([-.019 + dx, .146, dz], [-.02 + dx, .168, dz - .009], [-.019 + dx, .166, dz + .002]) }
const cape = (p, high = .143, low = .08, colour = 0xffffff) => { p.paint(colour, colour === 0xffffff ? 'owner' : 'plain'); const a = [-.011, high, -.015], b = [-.011, high, .015], c = [-.023, low, .023], d = [-.023, low, -.023]; p.vane(a, b, c); p.vane(a, c, d) }
const pole = (p, from, to, r = .003, colour = wood) => { p.paint(colour); p.tube([[...from, r], [...to, r * .85]], 3, true) }
const crossbow = (p) => { pole(p, [.002, .114, .022], [.078, .124, .022], .0058); p.paint(iron); p.tube([[.05, .122, -.028, .0018], [.067, .123, -.004, .0034], [.074, .124, .022, .004], [.067, .123, .048, .0034], [.05, .122, .072, .0018]], 4); p.paint(0xd9d2c0); p.tube([[.05, .122, -.028, .0009], [.034, .123, .022, .0009], [.05, .122, .072, .0009]], 3) }
const musket = (p) => { p.paint(wood); p.tube([[.018, .07, .036, .008, .0042], [.024, .096, .026, .005, .004], [.03, .14, .004, .0036]], 4, false, true); p.paint(0x5b6066); p.tube([[.03, .128, .01, .0032], [.032, .23, -.038, .0026]], 4, true) }

const rider = (gear, coat = 0x74492a, look = {}) => shape((p) => {
  quadruped(p, { coat, length: .2, girth: .046, legs: .096, neck: .084, head: .03, shade: 0x4c3222 })
  p.paint(0x33261c); p.tube([[.067, .158, 0, .012, .006], [.105, .212, 0, .013, .006], [.118, .235, 0, .006, .004]], 4)
  p.tube([[-.096, .15, 0, .009], [-.124, .128, 0, .014, .01], [-.128, .07, 0, .003]], 4)
  p.move(); p.paint(0xffffff, 'owner'); p.tube([[-.022, .138, 0, .043, .043], [.012, .137, 0, .042, .042]], 5)
  p.at(0, .096, 0, 0, 1, () => { figure(p, { tunic: leather, sides: 4, seated: true, ...look }); gear(p) })
})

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
const lot = (draw) => shape((p) => p.at(0, 0, 0, 0, .84, () => draw(p)))
const house = (wall, roof, w, h, d, more = () => {}) => lot((p) => {
  p.raise(1.18); p.paint(0xa2967f, 'stone'); p.box(0, -.15, 0, w * 1.07, .167, d * 1.07)
  p.paint(wall, 'stone'); p.box(0, .015, 0, w, h - .015, d); p.paint(roof, roof === 0xffffff ? 'ownerRoof' : 'roof'); p.gable(0, h, 0, w * 1.18, h * .72, d * 1.26)
  p.paint(dark); p.box(w * .2, 0, d / 2, w * .18, h * .55, .008)
  p.paint(0xffc45c, 'glow'); p.pane(-w * .22, h * .42, d / 2 + .004, w * .15, h * .24, 0, 1); p.pane(w * .12, h * .42, -d / 2 - .004, w * .15, h * .24, 0, -1); p.pane(w / 2 + .004, h * .42, 0, d * .18, h * .24, 1, 0); p.pane(-w / 2 - .004, h * .42, 0, d * .18, h * .24, -1, 0)
  p.paint(0x4d4038); p.box(0, h * 1.72 - .004, 0, w * 1.19, .007, .009); for (const z of [d * .63, -d * .63]) p.box(0, h - .006, z, w * 1.19, .006, .006)
  p.paint(0x6e625a, 'stone'); p.box(-w * .28, h, -d * .2, .012, h * .62, .012)
  more(p)
})
const thatched = (p, w, h, d, rise, straw, wall) => {
  p.raise(1.3); p.paint(0xa2967f, 'stone'); p.box(0, -.15, 0, w * 1.07, .165, d * 1.07)
  p.paint(wall); p.box(0, .015, 0, w, h - .015, d)
  p.face3([w / 2, h, d / 2], [w / 2, h, -d / 2], [w / 2, h + rise * .92, 0], [1, 0, 0]); p.face3([-w / 2, h, d / 2], [-w / 2, h, -d / 2], [-w / 2, h + rise * .92, 0], [-1, 0, 0])
  const eave = d * .66, long = w * .56, low = h - .012, ridge = h + rise
  p.paint(straw, 'roof')
  for (const k of [1, -1]) { p.face3([-long, low, k * eave], [long, low, k * eave], [long * .94, ridge, 0], [0, 1, k]); p.face3([-long, low, k * eave], [long * .94, ridge, 0], [-long * .94, ridge, 0], [0, 1, k]) }
  p.paint(0x5a4632); p.box(0, ridge - .004, 0, long * 1.94, .008, .011)
  for (const x of [-long * .95, long * .95]) for (const k of [1, -1]) p.vane([x, ridge - .006, k * .006], [x, ridge - .004, -k * .002], [x, ridge + .024, -k * .016])
  p.paint(dark); p.box(w * .18, 0, d / 2, w * .15, h * .76, .006)
  p.paint(0x6a5138); for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) p.box(x, 0, z, .007, h, .007)
  p.paint(0xffc45c, 'glow'); p.pane(-w * .22, h * .46, d / 2 + .003, w * .12, h * .26, 0, 1); p.pane(w * .18, h * .46, -d / 2 - .003, w * .12, h * .26, 0, -1); p.pane(w / 2 + .003, h * .46, d * .14, d * .2, h * .26, 1, 0)
}
const round = (p, r, h, rise, straw, wall) => {
  p.raise(1.3); p.paint(0xa2967f, 'stone'); p.tube([[0, -.15, 0, r * 1.08], [0, .012, 0, r * 1.05]], 8)
  p.paint(wall); p.tube([[0, .01, 0, r], [0, h, 0, r * .96]], 8)
  p.paint(straw, 'roof'); p.cone(0, h - .012, 0, r * 1.34, r * .62, rise * .52, 9)
  p.paint(straw - 0x0c0a06, 'roof'); p.cone(0, h - .012 + rise * .46, 0, r * .72, 0, rise * .6, 9)
  p.paint(0x5a4632); p.tube([[0, h + rise * .96, 0, .006], [0, h + rise * 1.2, 0, .002]], 4)
  p.paint(dark); p.box(0, 0, r * .97, r * .46, h * .82, .007)
  p.paint(0x6a5138); for (const x of [-r * .3, r * .3]) p.box(x, 0, r * 1.02, .007, h, .007)
  p.paint(0xffc45c, 'glow'); p.box(r * .97, h * .42, 0, .006, h * .28, r * .24)
}
const green = (p, x, z, r) => { p.paint(0x6b5540); p.box(x, -.01, z, r * .22, r * 1.3, r * .22); p.move('sway', r); crown(p, [0x52703c, 0x6c854b, 0x6c854b], [[x, r * 1.75, z, r, r * .9]], 5); p.move() }
const square = (p, r) => { p.paint(0xb4a78e, 'stone'); p.cone(0, -.1, 0, r * 1.04, r, .107, 9); p.paint(0x8e8676, 'stone'); p.cone(-r * .4, .007, r * .46, .024, .022, .016, 6); for (const [x, z, high] of [[.8, .24, .03], [-.82, .12, .027]]) { p.paint(0x6b5540); p.box(x * r, 0, z * r, .007, high * 1.2, .007); p.move('sway', high); crown(p, [0x5f7845, 0x5f7845, 0x5f7845], [[x * r, high * 1.7, z * r, high, high * .9]], 3); p.move() } }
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
  ironRock: shape((p) => { p.paint(0x77706c); p.ball(0, .012, 0, .085, .05, .07, 6, 3); p.paint(0x8a827c); p.cone(-.01, .02, -.01, .055, .01, .11, 5); p.cone(.055, -.01, .025, .042, .008, .07, 4); p.paint(0xc4592c); p.ball(.02, .075, .022, .03, .032, .03, 5, 3); p.ball(-.05, .035, .045, .032, .022, .026, 4, 2); p.ball(.06, .04, .055, .026, .02, .022, 4, 2); p.ball(-.02, .11, .0, .016, .02, .016, 4, 2) }),
  goldRock: shape((p) => { p.paint(0x6f665a, 'stone'); p.ball(-.01, .02, -.01, .08, .06, .068, 6, 4); p.paint(0x7d7466, 'stone'); p.ball(.062, .008, .02, .045, .034, .04, 5, 3); p.paint(0xf2bb1c); for (const [x, y, z, s] of [[.012, .075, .022, .026], [-.04, .052, .042, .022], [.05, .034, .05, .02], [-.012, .032, .064, .016], [.075, .006, .056, .017], [-.072, .008, .052, .015]]) p.ball(x, y, z, s, s * .75, s, 5, 3); p.paint(0xffe68a, 'glow'); p.ball(.02, .092, .03, .008, .008, .008, 4, 2); p.ball(-.034, .066, .056, .006, .006, .006, 4, 2) }),
  block: shape((p) => { p.paint(0x9e9686); p.box(0, 0, 0, .1, .06, .07); p.paint(0x8c8475); p.box(.06, 0, .06, .07, .045, .06); p.box(-.01, .06, 0, .06, .04, .05) }),
  vine: shape((p) => { for (const [dz, shift] of [[-.045, 0], [.045, .016]]) { for (const x of [-.082, .082]) pole(p, [x + shift, -.02, dz], [x + shift, .062, dz], .0032, 0x6e5338); p.paint(0x8a6c48); p.box(shift, .044, dz, .164, .003, .003); p.move('sway', .02); for (let i = 0; i < 4; i++) { const x = shift - .057 + i * .038; p.paint([0x55702f, 0x6c863a, 0x4a642c][i % 3], 'leaf'); p.ball(x, .038 + (i % 2) * .008, dz, .019, .017, .009, 5, 3); if (i % 2) { p.paint(0x4e344f); p.tube([[x, .03, dz + .011, .0055], [x + .001, .014, dz + .012, .0006]], 4) } } p.move() } }),
  spice: shape((p) => { p.paint(0xcbb27e); p.cone(0, -.01, 0, .14, .135, .018, 10); [[0, -.055, 0x9c4a32], [.062, .042, 0xa8762e], [-.062, .042, 0xb09a48]].forEach(([x, z, c]) => { p.paint(0x6e4a30); p.cone(x, .005, z, .05, .058, .034, 9); p.paint(c); p.cone(x, .039, z, .053, 0, .07, 9) }) }),
  cotton: shape((p) => { p.move('sway', .02); p.paint(0x4a5c2e, 'leaf'); p.ball(0, .035, 0, .045, .038, .045, 6, 3); p.paint(0xfbf8f0); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? .04 : 0; p.ball(Math.cos(a) * r, .085 - r * .5, Math.sin(a) * r, .022, .021, .022, 5, 3) } }),
  ashlar: shape((p) => { p.paint(0x9b9a94, 'stone'); p.ball(-.08, 0, -.06, .09, .06, .075, 6, 3); p.paint(0xaaa598); p.box(.03, -.02, .02, .11, .07, .08); p.paint(0x989387); p.box(.135, -.02, .03, .07, .055, .075); p.paint(0xb4afa2); p.box(.045, .05, .02, .09, .055, .07); p.paint(0x8f8a7f); p.box(-.03, -.02, .12, .07, .05, .06) }),
  sheaf: shape((p) => { p.move('sway', .02); p.paint(0xb49a58); p.tube([[0, -.008, 0, .024], [0, .042, 0, .012], [0, .08, 0, .026]], 7); p.paint(0x7a5c34); p.tube([[0, .038, 0, .014], [0, .048, 0, .014]], 6); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .006 + (i % 4) * .008, x = Math.cos(a), z = Math.sin(a), y = .122 - r * .7; p.paint(i % 3 ? 0xc9ae68 : 0xb89c5a); p.vane([x * r * .6 - z * .004, .076, z * r * .6 + x * .004], [x * r * .6 + z * .004, .076, z * r * .6 - x * .004], [x * r * 1.5, y, z * r * 1.5]); p.tube([[x * r * 1.3, y - .012, z * r * 1.3, .004], [x * r * 1.6, y + .012, z * r * 1.6, .0006]], 3) } }),
  pelts: shape((p) => { p.paint(timber); for (const x of [-.1, .1]) p.box(x, -.01, 0, .012, .15, .012); p.box(0, .135, 0, .22, .01, .01); for (const [x, c] of [[-.064, 0xc8662f], [0, 0x5a3a28], [.064, 0xe4d9c8]]) { p.paint(c); p.box(x, .045, 0, .044, .09, .008, .6); p.box(x, .022, 0, .016, .03, .008) } }),
  splash: shape((p) => { p.paint(0xc4dfe0); for (let i = 0; i < 16; i++) { if (i % 8 > 4) continue; const a = i * .3927; p.at(Math.cos(a) * .085, 0, Math.sin(a) * .085, -a - Math.PI / 2, 1, () => p.box(0, 0, 0, .034, .002, .004)) } p.paint(0x1f4f5c); for (const [x, z] of [[-.02, .014], [.025, -.022]]) { p.ball(x, 0, z, .032, .003, .011, 7, 3); p.vane([x - .026, .002, z], [x - .048, .002, z + .012], [x - .048, .002, z - .012]) } }),
  cow: beast({ coat: 0x6b4430, length: .2, girth: .056, legs: .062, neck: .03, head: .03, shade: 0x4a3124, extra: (p, b, n) => { p.paint(0xd9d0bd); p.tube([[-.055, b + .004, 0, .048, .05], [-.01, b - .002, 0, .0505, .0465]], 6); for (const z of [1, -1]) p.tube([[.12, b + n + .026, z * .016, .0045], [.128, b + n + .03, z * .036, .0028], [.14, b + n + .044, z * .038, .0005]], 4) } }),
  sheep: beast({ coat: 0xd9d1be, length: .13, girth: .05, legs: .042, neck: .026, head: .022, shade: 0x4c4238 }),
  horse: beast({ coat: 0x74492a, length: .19, girth: .045, legs: .096, neck: .082, head: .029, shade: 0x4c3222, extra: (p, b, n) => { p.paint(0x33261c); p.tube([[.064, b + .02, 0, .012, .006], [.1, b + n + .014, 0, .012, .006]], 4); p.move(); p.tube([[-.092, b + .012, 0, .009], [-.12, b - .012, 0, .014, .01], [-.122, b - .07, 0, .003]], 4) } }),
  deer: beast({ coat: 0x9c6c3e, length: .15, girth: .036, legs: .082, neck: .05, head: .023, shade: 0x6c4a2e, extra: (p, b, n) => { p.paint(0xb29a74); for (const z of [1, -1]) { p.tube([[.085, b + n + .016, z * .01, .0032], [.076, b + n + .048, z * .03, .0022], [.094, b + n + .066, z * .036, .0005]], 3); p.tube([[.079, b + n + .048, z * .028, .002], [.056, b + n + .07, z * .03, .0005]], 3) } } }),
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
  hut: shape((p) => thatched(p, .092, .056, .074, .064, 0xc2a45e, 0xd8c7a2)),
  villa: lot((p) => { p.paint(0xf0e3c8); p.box(0, -.06, 0, .13, .14, .08); p.box(-.048, -.06, .06, .034, .12, .05); p.paint(tile, 'roof'); p.gable(0, .08, 0, .146, .042, .1); p.gable(-.048, .06, .062, .048, .026, .058); p.paint(0xf6efe0); columns(p, .07, .03, 0, .06, 3, 2); p.box(.025, .06, .05, .09, .008, .045); p.paint(0xffc45c, 'glow'); p.box(.025, .025, .041, .022, .03, .004); p.box(0, .03, -.041, .03, .026, .004) }),
  timber: house(0xeadfc6, umber, .11, .13, .1, (p) => { p.paint(timber); for (const x of [-.054, 0, .054]) p.box(x, .015, .05, .007, .112, .004); p.box(0, .07, .05, .114, .007, .004); p.paint(0x8d8272, 'stone'); p.box(.034, .17, -.02, .018, .06, .018) }),
  tenement: lot((p) => { p.paint(0xa8796a, 'stone'); p.box(0, -.06, 0, .12, .3, .11); p.paint(slate, 'roof'); p.box(0, .24, 0, .132, .022, .122); p.box(-.02, .262, 0, .05, .026, .06); p.paint(dark); p.box(0, 0, .056, .024, .045, .005); p.paint(0xffd36a, 'glow'); for (const y of [.075, .135, .19]) for (const x of [-.034, 0, .034]) { p.pane(x, y, .058, .018, .028, 0, 1); if ((x * 90 + y * 70 | 0) % 3) p.pane(x, y, -.058, .018, .028, 0, -1) } p.paint(0x6e4a3c); p.box(.035, .262, -.03, .018, .05, .018) }),
  bank: shape((p) => { p.paint(0xd8cfba, 'stone'); p.box(0, -.06, 0, .2, .09, .16); p.box(0, .03, -.02, .15, .11, .1); p.paint(0xf1e9d8); columns(p, .15, .12, .03, .11, 5, 2); p.box(0, .14, 0, .18, .02, .15); p.paint(0x4f8477, 'roof'); p.gable(0, .16, 0, .19, .05, .16); p.paint(0xe1b64c); p.ball(0, .22, 0, .016, .016, .016, 6, 4) }),
  obelisk: shape((p) => { p.paint(0xbdb19a, 'stone'); p.box(0, -.05, 0, .09, .08, .09); p.box(0, .03, 0, .05, .02, .05); p.paint(0xe6dcc4, 'stone'); p.box(0, .05, 0, .032, .2, .032, .6); p.paint(0xe9bd45); p.cone(0, .25, 0, .016, 0, .035, 4) }),
  well: shape((p) => { p.paint(0x9c917d, 'stone'); p.cone(0, -.03, 0, .06, .055, .08, 9); p.paint(0x27445a); p.cone(0, .05, 0, .044, .04, .004, 9); p.paint(timber); p.box(-.05, 0, 0, .01, .14, .01); p.box(.05, 0, 0, .01, .14, .01); p.paint(thatch, 'roof'); p.gable(0, .13, 0, .15, .05, .1) }),
  garden: shape((p) => { p.paint(0x6a4a30); p.box(0, -.02, 0, .085, .027, .065); p.move('sway', .005); for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * .026, z = i < 3 ? -.014 : .014; p.paint(0x5b8c38, 'leaf'); p.ball(x, .014, z, .012, .013, .012, 5, 3); if (i % 2) { p.paint([0xe9805f, 0xf2d15c, 0xc77fc0][i % 3]); p.ball(x, .028, z, .006, .005, .006, 4, 2) } } }),
  lamp: shape((p) => { p.paint(0x2f3236); p.box(0, -.01, 0, .006, .09, .006); p.paint(0xffe09a, 'glow'); p.ball(0, .09, 0, .011, .013, .011, 5, 3); p.paint(0x2f3236); p.cone(0, .1, 0, .014, 0, .012, 5) }),
  pier: shape((p) => { p.paint(0x8a6a48); for (let i = 0; i < 9; i++) p.box(0, .008, -.19 + i * .046, .1, .014, .04); p.paint(timber); for (const z of [-.15, 0, .16]) for (const x of [-.045, .045]) p.box(x, -.09, z, .014, .135, .014); p.paint(0xc9a56c); p.box(.02, .022, .1, .034, .032, .034) }),
  barrels: shape((p) => { for (const [x, z] of [[0, 0], [.045, .015], [.015, .045]]) { p.paint(0x8a5a35); p.cone(x, 0, z, .022, .022, .048, 7); p.paint(iron); p.cone(x, .03, z, .0235, .0235, .007, 7) } p.paint(0xd8c9a4); p.box(-.05, 0, .02, .045, .035, .045) }),
  hay: shape((p) => { p.paint(0xd2ad55, 'roof'); p.cone(0, -.02, 0, .085, .07, .075, 9); p.cone(0, .055, 0, .07, 0, .065, 9) }),
  lily: shape((p) => { p.paint(0x4f8a3d); for (const [x, z, r] of [[0, 0, .035], [.06, .02, .024], [-.02, .055, .02]]) p.cone(x, .006, z, r, r * .9, .004, 7); p.paint(0xf4e9ee); p.ball(.008, .018, 0, .012, .009, .012, 5, 3) }),
  drift: shape((p) => { p.paint(0xdde5ee); p.ball(0, -.02, 0, .15, .06, .07, 8, 4); p.ball(.09, -.02, .04, .08, .04, .045, 6, 3) }),
  cottage: shape((p) => { thatched(p, .12, .074, .09, .068, 0xcbb06c, 0xeadfc2); p.paint(0x827969, 'stone'); p.box(.034, .09, -.012, .018, .08, .018); p.paint(0x8a7658); p.box(-.078, -.04, -.008, .038, .08, .062); p.paint(0x7a6640, 'roof'); p.box(-.079, .04, -.008, .048, .009, .076) }),
  townhouse: house(plaster, tile, .12, .12, .1),
  brickhouse: house(0xa27360, slate, .13, .16, .11, (p) => { p.paint(0x7d4a38); p.box(.045, .19, .02, .022, .09, .022) }),
  longhouse: shape((p) => thatched(p, .175, .066, .082, .078, 0xb59a5c, 0xd0b58c)),
  roundhouse: shape((p) => round(p, .068, .058, .086, 0xb0945a, 0xe0d2b0)),
  wing: lot((p) => { p.paint(0xece0c4, 'stone'); p.box(-.02, -.06, 0, .13, .15, .08); p.box(.045, -.06, .055, .06, .14, .09); p.paint(tile, 'roof'); p.gable(-.02, .09, 0, .15, .052, .1); p.at(.045, .08, .055, Math.PI / 2, 1, () => p.gable(0, 0, 0, .11, .045, .078)); p.paint(dark); p.box(-.03, 0, .042, .024, .05, .006) }),
  court: lot((p) => { p.paint(0xe6d3b0, 'stone'); for (const [x, z, w, d] of [[0, -.045, .15, .045], [-.052, .015, .045, .08], [.052, .015, .045, .08]]) p.box(x, -.06, z, w, .13, d); p.paint(clay, 'roof'); p.gable(0, .07, -.045, .162, .034, .058); for (const x of [-.052, .052]) p.at(x, .07, .018, Math.PI / 2, 1, () => p.gable(0, 0, 0, .09, .03, .056)) }),
  narrow: house(0xbdae90, slate, .08, .14, .09, (p) => { p.paint(timber); p.box(0, .07, .045, .082, .007, .004); green(p, -.07, -.02, .028) }),
  gabled: house(0xc3a983, clay, .15, .085, .075, (p) => { p.paint(0xc3a983, 'stone'); p.box(.04, .015, .04, .05, .08, .04); p.paint(clay, 'roof'); p.at(.04, .095, .04, Math.PI / 2, 1, () => p.gable(0, 0, 0, .06, .035, .064)); green(p, -.055, .065, .022) }),
  flats: lot((p) => { p.paint(0xc9b9a0, 'stone'); p.box(0, -.06, 0, .17, .21, .1); p.paint(0x7d8288, 'roof'); p.box(0, .15, 0, .18, .016, .11); p.box(.04, .166, 0, .05, .024, .05); p.paint(0xffd36a, 'glow'); for (const y of [.04, .095]) for (const x of [-.055, -.018, .018, .055]) p.pane(x, y, .053, .016, .026, 0, 1) }),
  seat0: shape((p) => { p.raise(1.3); p.paint(0xb0a48c, 'stone'); p.box(0, -.15, 0, .3, .166, .2); thatched(p, .23, .1, .12, .13, 0xbca05c, 0xe4d3ac); p.paint(0x5f472f); for (const x of [-.02, .1]) pole(p, [x, .016, .092], [x, .09, .092], .0055, 0x5f472f); p.paint(0x8f7848, 'roof'); p.box(.04, .09, .08, .15, .01, .05); p.paint(0xffffff, 'owner'); for (const x of [.006, .074]) p.box(x, .036, .064, .024, .05, .004); p.box(0, .226, 0, .09, .008, .014) }),
  seat1: shape((p) => { square(p, .21); p.at(0, 0, -.11, 0, 1.3, () => p.at(0, 0, .1, 0, 1, () => { p.paint(stone, 'stone'); p.box(0, -.03, -.09, .19, .055, .11); p.paint(0xcfc3a8); p.box(0, .025, -.11, .15, .07, .06); for (let i = 0; i < 5; i++) p.cone(-.077 + i * .0385, .025, -.066, .009, .008, .07, 3); p.box(0, .095, -.09, .18, .012, .11); p.paint(tile, 'roof'); p.gable(0, .106, -.09, .19, .045, .12); p.paint(0xffffff, 'owner'); p.box(0, .086, -.043, .05, .012, .004) })) }),
  seat2: shape((p) => { square(p, .22); p.at(0, 0, -.11, 0, 1.3, () => p.at(0, 0, .1, 0, 1, () => { p.paint(0xcdbf9f, 'stone'); p.box(-.015, 0, -.1, .2, .1, .085); p.paint(umber, 'roof'); p.gable(-.015, .1, -.1, .22, .06, .115); p.paint(0xc2b293, 'stone'); p.box(.105, 0, -.095, .058, .2, .058); p.paint(umber, 'roof'); p.cone(.105, .2, -.095, .047, 0, .05, 4); p.paint(0xfff1c4, 'glow'); p.box(.105, .15, -.065, .022, .022, .003); for (const x of [-.075, -.035, .005, .045]) p.pane(x, .045, -.055, .016, .03, 0, 1); p.paint(dark); p.box(-.015, .005, -.057, .026, .032, .004); p.paint(0xffffff, 'owner'); p.box(.105, .095, -.064, .026, .05, .003) })) }),
  seat3: shape((p) => { square(p, .23); p.at(0, 0, -.11, 0, 1.3, () => p.at(0, 0, .1, 0, 1, () => { p.paint(0xc9c2b2, 'stone'); p.box(0, 0, -.1, .25, .11, .085); p.box(0, 0, -.09, .09, .145, .1); p.paint(slate, 'roof'); p.box(-.083, .11, -.1, .09, .016, .095); p.box(.083, .11, -.1, .09, .016, .095); p.gable(0, .145, -.09, .1, .035, .11); p.paint(0xfff1c4, 'glow'); for (const y of [.03, .07]) for (const x of [-.1, -.068, .068, .1]) p.pane(x, y, -.055, .016, .024, 0, 1); p.box(0, .112, -.039, .022, .022, .003); p.paint(0xe6e0d2); for (let i = 0; i < 4; i++) p.cone(-.035 + i * .0233, 0, -.034, .007, .006, .075, 3); p.paint(0xffffff, 'owner'); p.box(0, .083, -.037, .08, .012, .004) })) }),
  capitol: shape((p) => { square(p, .235); p.at(0, 0, -.11, 0, 1.3, () => p.at(0, 0, .1, 0, 1, () => { p.paint(stone, 'stone'); p.box(0, -.03, -.09, .27, .06, .13); p.paint(0xd8ccb2, 'stone'); p.box(0, .03, -.11, .15, .085, .08); for (let i = 0; i < 5; i++) p.cone(-.075 + i * .0375, .03, -.059, .009, .008, .08, 3); p.paint(tile, 'roof'); p.gable(0, .11, -.075, .17, .035, .08); p.paint(0xd8ccb2); p.cone(0, .11, -.11, .05, .048, .045, 10); p.paint(0x8f8a6c); p.ball(0, .155, -.11, .048, .05, .048, 8, 4); p.paint(0xb59c60); p.cone(0, .2, -.11, .007, 0, .045, 5); for (const x of [-.108, .108]) { p.paint(0xd0c3a8, 'stone'); p.box(x, .03, -.085, .058, .085, .09); p.paint(umber, 'roof'); p.gable(x, .115, -.085, .068, .028, .102); p.paint(0xffffff, 'owner'); p.box(x, .06, -.038, .022, .05, .003) } })) }),
  watch: shape((p) => { p.paint(0xaa9e88, 'stone'); p.box(0, -.06, 0, .085, .2, .075, .9); p.paint(0x8f8471, 'stone'); p.box(0, .14, 0, .088, .014, .08); p.paint(umber, 'roof'); p.cone(0, .154, 0, .064, 0, .04, 4); p.paint(dark); p.box(0, .085, .036, .016, .026, .004); p.paint(0xffffff, 'owner'); p.box(.026, .07, .037, .016, .05, .003) }),
  cart: shape((p) => { p.paint(timber); p.box(0, .025, 0, .07, .03, .045); p.paint(0x8e877c, 'stone'); p.ball(0, .055, 0, .028, .016, .018, 5, 3); wheel(p, .022, .018, .028, .018); wheel(p, .022, .018, -.028, .018) }),
  rails: shape((p) => { p.paint(0x6b5642); for (let i = 0; i < 9; i++) p.box(-.2 + i * .05, -.004, 0, .016, .01, .07); p.paint(0x5a5e63); for (const z of [-.022, .022]) p.box(0, .004, z, .44, .008, .007) }),
  rack: shape((p) => { p.paint(timber); for (const x of [-.05, .05]) p.box(x, -.01, 0, .008, .09, .008); p.box(0, .074, 0, .11, .007, .007); p.paint(0xb98d62); p.box(-.022, .028, 0, .03, .046, .004); p.paint(0x9a6c48); p.box(.022, .036, 0, .028, .038, .004) }),
  plume: shape((p) => { p.paint(0xffffff); for (let i = 0; i < 5; i++) { p.move('still', i / 5); p.puff() } p.move() }),
  temple: shape((p) => { p.paint(stone, 'stone'); p.box(0, -.06, 0, .2, .085, .15); p.paint(0xf1e9d8); columns(p, .16, .11, .025, .09, 4, 3); p.box(0, .025, 0, .09, .09, .06); p.paint(tile, 'roof'); p.gable(0, .115, 0, .2, .05, .15) }),
  storehouse: shape((p) => { p.paint(0xc9a56c); p.cone(0, -.05, 0, .055, .055, .15, 9); p.paint(thatch); p.cone(0, .1, 0, .07, 0, .06, 9); p.paint(0xc9a56c); p.cone(.11, -.05, .02, .045, .045, .12, 9); p.paint(thatch); p.cone(.11, .07, .02, .058, 0, .05, 9) }),
  hall: house(0xd8cbb0, 0x5a6f7c, .22, .13, .14, (p) => { p.paint(0xd8cbb0); p.box(-.06, .1, 0, .05, .17, .05); p.paint(0x5a6f7c); p.cone(-.06, .27, 0, .042, 0, .07, 4) }),
  market: shape((p) => { for (const [x, z, c] of [[-.07, -.05, 0xc8553d], [.07, -.05, 0xe0b04a], [-.07, .06, 0x3f7f8c], [.07, .06, 0xe8ded0]]) { p.paint(timber); p.box(x, 0, z, .07, .03, .05); p.box(x - .035, 0, z, .006, .08, .006); p.box(x + .035, 0, z, .006, .08, .006); p.paint(c); p.gable(x, .075, z, .1, .025, .08) } }),
  lighthouse: shape((p) => { p.paint(0xeae4d8); p.cone(0, -.06, 0, .05, .032, .3, 8); p.paint(0xb8493a); p.cone(0, .09, 0, .0425, .039, .05, 8); p.paint(0xffd873, 'glow'); p.cone(0, .24, 0, .022, .022, .035, 6); p.paint(0x4a4f55); p.cone(0, .275, 0, .035, 0, .04, 8) }),
  windmill: shape((p) => { p.paint(plaster); p.cone(0, -.06, 0, .06, .042, .24, 8); p.paint(timber); p.cone(0, .18, 0, .05, 0, .06, 8); p.move('rotor', .17); p.paint(0xf0e8d6); p.box(.058, .035, 0, .006, .27, .028); p.box(.058, .156, 0, .006, .028, .27) }),
  works: shape((p) => { p.paint(0x9a5a45); p.box(0, -.06, 0, .24, .17, .14); p.paint(0x4d545b); for (const x of [-.08, 0, .08]) p.gable(x, .11, 0, .085, .045, .15); p.paint(0x84493a); p.cone(.08, .1, .04, .02, .015, .2, 7); p.cone(-.06, .1, .04, .02, .015, .16, 7); }),
  gate: shape((p) => { p.paint(0x9d9280, 'stone'); for (const x of [-.165, .165]) p.box(x, -.12, 0, .17, .185, .034); for (const x of [-.068, .068]) p.box(x, -.12, 0, .046, .225, .05); p.paint(umber, 'roof'); p.gable(0, .105, 0, .2, .032, .062); p.paint(0x9d9280, 'stone'); p.box(0, .072, 0, .1, .033, .036); p.paint(0xffffff, 'owner'); p.box(0, .066, .022, .032, .034, .003) }),
  wall: shape((p) => { p.paint(0x9d9280, 'stone'); p.box(0, -.12, 0, .5, .185, .034); p.paint(0x847a6a, 'stone'); p.box(0, .065, 0, .5, .009, .042) }),
  turret: shape((p) => { p.paint(0x958a77, 'stone'); p.cone(0, -.12, 0, .05, .044, .225, 8); p.paint(0x7d7363); p.cone(0, .105, 0, .052, .052, .014, 8); p.paint(0xffffff, 'owner'); p.cone(0, .119, 0, .053, .053, .007, 8); p.paint(umber, 'roof'); p.cone(0, .126, 0, .048, 0, .03, 8) }),
  banner: shape((p) => { pole(p, [0, 0, 0], [0, .272, 0], .0034, 0x5b4630); p.paint(bronze); p.tube([[0, .27, 0, .006], [0, .286, 0, .0008]], 5); p.move('flag', .004); p.paint(0xffffff, 'owner'); const edge = (i) => [.003 + i * .023, .262 - i * .002, .202 + i * .0085]; for (let i = 0; i < 4; i++) { const [x, high, low] = edge(i), [next, top, foot] = edge(i + 1); p.vane([x, low, 0], [next, foot, 0], [next, top, 0]); p.vane([x, low, 0], [next, top, 0], [x, high, 0]) } }),
  fence: shape((p) => { p.paint(0x8a6a48); for (let i = 0; i < 4; i++) p.box(-.18 + i * .12, -.03, 0, .012, .085, .012); p.box(0, .015, 0, .38, .009, .007); p.box(0, .04, 0, .38, .009, .007) }),
  barn: house(0x8f5443, umber, .17, .1, .13),
  headframe: shape((p) => { p.paint(timber); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p.box(x * .042, -.03, z * .034, .014, .23, .014); p.box(0, .19, 0, .12, .014, .09); p.paint(dark); p.box(-.09, -.03, 0, .1, .07, .09); p.move('rotor', .22); p.paint(iron); p.box(0, .175, 0, .012, .09, .012); p.box(0, .214, 0, .012, .012, .09); p.move() }),
  spoil: shape((p) => { p.paint(0x7b6a58); p.cone(0, -.03, 0, .12, .02, .09, 7); p.paint(0x8f7d69); p.cone(.1, -.03, .05, .08, .015, .06, 7) }),
  tent: shape((p) => { p.paint(0xc7ad85); p.cone(0, -.02, 0, .075, .008, .13, 6); p.paint(dark); p.box(.05, 0, 0, .03, .05, .03, .4); p.paint(timber); p.box(0, .09, 0, .006, .05, .006) }),
  warTent: shape((p) => { p.paint(0x6d3a33); p.cone(0, -.02, 0, .085, .008, .14, 6); p.paint(dark); p.box(.056, 0, 0, .03, .055, .03, .4); p.paint(0xe9dfca); p.box(0, .1, 0, .007, .07, .007); p.ball(0, .175, 0, .015, .015, .015, 5, 3) }),
  fire: shape((p) => { p.paint(timber); p.box(0, 0, 0, .06, .012, .014); p.box(0, .006, 0, .014, .012, .06); p.move('sway', -.03); p.paint(0xf59b3a, 'glow'); p.cone(0, .012, 0, .02, 0, .055, 5); p.paint(0xffd873, 'glow'); p.cone(0, .012, 0, .011, 0, .035, 5) }),
  logs: shape((p) => { for (const [z, y] of [[-.022, 0], [.022, 0], [0, .036]]) { p.paint(0x86603c); p.box(0, y, z, .17, .036, .036); p.paint(0xd2ab77); p.box(.086, y + .004, z, .004, .028, .028) } }),
  crane: shape((p) => { p.paint(timber); p.box(0, -.03, 0, .02, .26, .02); p.box(.07, .21, 0, .18, .014, .014); p.paint(dark); p.box(.14, .1, 0, .004, .11, .004); p.paint(0xcfc8ba); p.box(.14, .065, 0, .045, .035, .035) }),
  boat: shape((p) => { p.paint(0x80572f); p.box(0, -.02, 0, .15, .04, .055, 1.25); p.paint(timber); p.box(0, .02, 0, .009, .17, .009); p.paint(0xf1e8d4); p.box(-.03, .06, 0, .075, .11, .006, .4) }),
  ring: shape((p) => { p.paint(0x9b9688, 'stone'); for (let i = 0; i < 9; i++) p.at(Math.cos(i * .698) * .13, 0, Math.sin(i * .698) * .13, -i * .698, 1, () => p.box(0, -.03, 0, .026, .14, .045)); for (let i = 0; i < 4; i++) p.at(Math.cos(i * 1.396 + .35) * .13, .11, Math.sin(i * 1.396 + .35) * .13, -i * 1.396 - .35, 1, () => p.box(0, 0, 0, .03, .022, .12)) }),
  pyramid: shape((p) => { p.paint(0xdcc080); p.at(0, -.05, 0, .5, 1, () => p.cone(0, 0, 0, .27, 0, .33, 4)); p.paint(0xcdb072); p.at(.23, -.05, .13, .5, 1, () => p.cone(0, 0, 0, .1, 0, .12, 4)) }),
  library: shape((p) => { p.paint(stone, 'stone'); p.box(0, -.06, 0, .3, .1, .2); p.paint(0xf1e9d8); p.box(0, .04, 0, .22, .14, .12); columns(p, .26, .16, .04, .13, 5, 2); p.paint(0x3f7f8c); p.ball(0, .19, 0, .075, .075, .075, 7, 4); p.paint(0xe1b64c); p.cone(0, .26, 0, .01, 0, .04, 5) }),
  gardens: shape((p) => { for (let i = 0; i < 4; i++) { p.paint(0xcdb489); p.box(0, -.06 + i * .075, 0, .32 - i * .075, .075, .24 - i * .055); p.move('sway', i * .075); p.paint(0x4f8a3d, 'leaf'); for (let k = 0; k < 6 - i; k++) p.ball(-.13 + i * .035 + k * .05, .02 + i * .075, .11 - i * .027, .024, .024, .024, 5, 2); p.move() } }),
  arena: shape((p) => { for (let i = 0; i < 12; i++) p.at(Math.cos(i * .5236) * .15, 0, Math.sin(i * .5236) * .12, -i * .5236, 1, () => { p.paint(0xc9b896, 'stone'); p.box(0, -.06, 0, .034, .2, .074); p.paint(0x5d4e3b); p.box(.015, .01, 0, .008, .09, .032) }) }),
  rampart: shape((p) => { p.paint(0xa79b85, 'stone'); p.box(0, -.12, 0, .34, .24, .07); for (let i = 0; i < 5; i++) p.box(-.14 + i * .07, .12, 0, .035, .03, .076); for (const x of [-.17, .17]) { p.box(x, -.12, 0, .09, .33, .1); p.paint(0x6f6555); p.gable(x, .21, 0, .11, .04, .12); p.paint(0xa79b85, 'stone') } }),
  college: shape((p) => { p.paint(0xcdb78d, 'stone'); p.box(0, -.06, 0, .3, .18, .09); p.box(-.13, -.06, .08, .05, .2, .2); p.box(.13, -.06, .08, .05, .2, .2); p.paint(0x565d66, 'roof'); p.gable(0, .12, 0, .3, .05, .11); p.paint(0xcdb78d, 'stone'); p.box(0, .1, 0, .06, .16, .06); p.paint(0x565d66, 'roof'); p.cone(0, .26, 0, .045, 0, .12, 4) }),
  dome: shape((p) => { p.paint(0xf5f1ea); p.box(0, -.06, 0, .3, .1, .3); p.box(0, .04, 0, .18, .12, .18); p.ball(0, .21, 0, .075, .085, .075, 8, 4); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { p.cone(x * .135, .04, z * .135, .013, .01, .22, 6); p.ball(x * .135, .27, z * .135, .016, .018, .016, 5, 2) } p.paint(0xe1b64c); p.cone(0, .29, 0, .008, 0, .04, 5) }),
  spire: shape((p) => { p.paint(0x6e5c4d); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { p.box(x * .075, -.04, z * .075, .035, .09, .035); p.box(x * .052, .05, z * .052, .028, .09, .028) } p.box(0, .045, 0, .19, .014, .19); p.box(0, .135, 0, .12, .014, .12); p.box(0, .14, 0, .06, .34, .06, .2) }),
  rocket: shape((p) => { p.paint(0xf0f0ee); p.cone(0, 0, 0, .04, .04, .3, 10); p.cone(0, .3, 0, .04, 0, .09, 10); p.paint(0xc8493a); for (let i = 0; i < 4; i++) p.at(0, 0, 0, i * Math.PI / 2, 1, () => p.box(.055, 0, 0, .04, .09, .008, .6)); p.paint(0x6b7278); p.box(-.11, -.06, 0, .035, .42, .035); p.box(-.07, .24, 0, .06, .012, .012); p.box(0, -.06, 0, .26, .06, .2) }),
  clubman: person((p) => { p.paint(wood); p.tube([[.048, .104, .022, .0038], [.006, .148, .028, .0052], [-.03, .178, .032, .0118], [-.044, .19, .033, .0075]], 4, true); p.paint(0x6e5236); p.tube([[.002, .128, 0, .0152, .0238], [.002, .148, 0, .0118, .0272]], 5); cape(p, .146, .088) }, { tunic: 0x9c7f58, legs: 0x54402e, grip: [.034, .116, .022] }),
  archer: person((p) => { bow(p); quiver(p); p.paint(0x46532f); p.tube([[-.002, .148, 0, .0125, .0155], [.003, .172, 0, .0172, .0168], [-.002, .19, 0, .0008]], 6) }, { tunic: 0x66703f, legs: 0x5c4834, grip: [.056, .14, .014], off: [.004, .146, .008], swing: false }),
  spearman: person((p) => { spear(p, [-.085, .062, .032], [.118, .166, .03]); slab(p, .016, .052, -.038, .084, .044); helmet(p, bronze) }, { tunic: 0xb09e7c, grip: [.022, .112, .031] }),
  hoplite: person((p) => { spear(p, [.012, .012, .03], [.038, .28, .03]); roundShield(p, .046); helmet(p, bronze); p.paint(0xffffff, 'owner'); p.tube([[.014, .181, 0, .002], [0, .2, 0, .008, .003], [-.022, .18, 0, .002]], 4) }, { tunic: 0xcdbd9c, legs: bronze, grip: [.025, .135, .03] }),
  swordsman: person((p) => { sword(p); roundShield(p); helmet(p); cape(p) }, { tunic: 0x6c7074, legs: 0x4a4038, grip: [.036, .146, .03] }),
  legionary: person((p) => { p.paint(steel); p.tube([[.03, .1, .029, .0022, .0062], [.064, .108, .029, .0018, .0052], [.078, .111, .029, .0003]], 4); slab(p, .024, .038, -.032, .112, .058); helmet(p, bronze); p.paint(0xffffff, 'owner'); p.tube([[.016, .183, 0, .002], [.002, .2, 0, .011, .0032], [-.016, .183, 0, .002]], 4) }, { tunic: 0x8a8d8e, legs: skin }),
  axeman: person((p) => { pole(p, [.036, .09, .022], [-.012, .212, .03], .0042); p.paint(iron); p.tube([[-.008, .202, .03, .013, .003], [.02, .212, .03, .023, .002]], 4, true); roundShield(p, .03); p.paint(0xb07c3c); p.tube([[.008, .152, 0, .006, .009], [.015, .14, 0, .008, .0105], [.018, .12, 0, .001]], 5) }, { tunic: 0x5e4a36, hair: 0xb07c3c, grip: [.03, .116, .022] }),
  pikeman: person((p) => { spear(p, [-.03, .03, .03], [.13, .365, .028]); helmet(p); cape(p) }, { tunic: 0x6d6f6a, grip: [.022, .128, .03], off: [.004, .092, .022], swing: false }),
  crossbowman: person((p) => { crossbow(p); helmet(p, 0x6f5a42); quiver(p) }, { tunic: 0x6b5a44, grip: [.03, .117, .024], off: [.006, .11, .012], swing: false }),
  musketman: person((p) => { musket(p); p.paint(dark); p.tube([[.003, .171, 0, .027, .025], [.003, .176, 0, .012, .0115], [.003, .19, 0, .0095]], 7, true); cape(p, .14, .1) }, { tunic: 0x424b62, grip: [.026, .102, .026], off: [.028, .142, .002], swing: false }),
  rifleman: person((p) => { p.paint(wood); p.tube([[-.004, .128, .024, .007, .0045], [.034, .138, .02, .0045], [.072, .141, .018, .0036]], 4, false, true); p.paint(0x44494e); p.tube([[.066, .143, .018, .003], [.138, .144, .018, .0026]], 4, true); helmet(p, 0x50573f); p.paint(0x55503a); p.tube([[-.022, .1, 0, .009, .014], [-.022, .138, 0, .009, .014]], 6, true, true) }, { tunic: 0x646647, legs: 0x4e5039, grip: [.048, .134, .02], off: [.012, .128, .012], swing: false }),
  worker: person((p) => { pole(p, [.046, .1, .022], [-.03, .192, .03], .0036); p.paint(iron); p.tube([[-.008, .208, .03, .0008], [-.03, .193, .03, .0052, .004], [-.046, .168, .03, .0008]], 4); p.paint(0xc4ab72); p.tube([[.003, .171, 0, .03, .028], [.003, .176, 0, .0125, .012], [.003, .188, 0, .0004]], 6); p.paint(0xffffff, 'owner'); p.tube([[.003, .171, 0, .0196, .0186], [.003, .176, 0, .0152, .0146]], 6); cape(p, .142, .11) }, { tunic: 0x96805a, legs: 0x5a4836, grip: [.032, .114, .022] }),
  walker: person((p) => { p.paint(0x7d6142); p.tube([[-.022, .096, 0, .008, .012], [-.027, .124, 0, .015, .018], [-.021, .15, 0, .007, .013]], 4, true, true); pole(p, [.019, 0, .03], [.027, .19, .031], .0024); p.paint(0xffffff, 'owner'); p.tube([[-.024, .157, -.021, .009], [-.024, .157, .021, .009]], 5, true, true) }, { tunic: 0xb29c74, legs: 0x665440 }),
  ranger: person((p) => { pole(p, [.02, 0, .03], [.028, .205, .031], .0028); cape(p, .146, .066); p.paint(0x4d5a3c); p.tube([[-.006, .149, 0, .012, .0155], [-.0015, .172, 0, .0172, .0168], [-.007, .188, 0, .0008]], 6); p.paint(leather); p.tube([[-.012, .075, -.02, .007, .008], [-.012, .098, -.021, .006, .007]], 5, true) }, { tunic: 0x756a48, legs: 0x4c3d2c }),
  horseman: rider((p) => { pole(p, [-.04, .08, .03], [.17, .13, .032], .0028); p.paint(steel); p.tube([[.165, .129, .032, .004], [.2, .137, .032, .0004]], 4); cape(p, .143, .07); helmet(p, bronze) }),
  knight: rider((p) => { helmet(p, steel); pole(p, [-.02, .09, .03], [.2, .14, .032], .0036, 0xcfc4a8); p.paint(steel); p.tube([[.195, .139, .032, .0045], [.226, .147, .032, .0004]], 4); roundShield(p, .034); cape(p, .143, .065) }, 0x4f4742, { tunic: 0x8e9194, legs: 0x7c8084 }),
  horseArcher: rider((p) => { bow(p); quiver(p); cape(p, .14, .088); p.paint(0x8a4f36); p.tube([[.003, .169, 0, .016, .015], [.001, .19, 0, .0008]], 6) }, 0x9c6e44, { tunic: 0x8f7a56, grip: [.056, .14, .014], off: [.004, .146, .008], swing: false }),
  cavalry: rider((p) => { sword(p); p.paint(dark); p.tube([[0, .169, 0, .015], [0, .19, 0, .0125]], 7, true); cape(p, .143, .068) }, 0x543824, { tunic: 0x3f4a62, grip: [.036, .146, .03] }),
  chariot: shape((p) => {
    p.at(.13, 0, 0, 0, .85, () => { quadruped(p, { coat: 0x9a6a3c, length: .18, girth: .042, legs: .09, neck: .078, head: .028, shade: 0x5a3c26 }); p.move() })
    wheel(p, -.07, .05, .06, .05); wheel(p, -.07, .05, -.06, .05); pole(p, [-.07, .055, 0], [.1, .12, 0], .004)
    p.paint(wood); p.box(-.07, .05, 0, .09, .012, .09); p.paint(0xffffff, 'owner'); p.tube([[-.035, .062, -.045, .004], [-.022, .1, -.03, .005], [-.018, .105, 0, .005], [-.022, .1, .03, .005], [-.035, .062, .045, .004]], 4)
    p.at(-.075, .062, 0, 0, 1, () => { figure(p, { tunic: 0xcbb48c, sides: 5 }); bow(p) })
  }),
  catapult: shape((p) => {
    p.paint(timber); for (const z of [.045, -.045]) p.box(0, .045, z, .25, .024, .016)
    for (const x of [-.11, .1]) p.box(x, .05, 0, .02, .018, .105)
    for (const z of [.046, -.046]) { pole(p, [.035, .06, z], [.035, .172, z * .8], .0085); pole(p, [.11, .062, z], [.04, .15, z * .82], .006) }
    p.paint(0x5d4129); p.box(.035, .166, 0, .022, .018, .09)
    pole(p, [.04, .058, 0], [-.105, .19, 0], .009, 0x8a6a45)
    p.paint(canvas); p.tube([[.038, .064, -.042, .014], [.038, .064, .042, .014]], 4, true, true)
    p.paint(leather); p.ball(-.112, .192, 0, .022, .012, .022, 6, 2); p.paint(0x928a7c, 'stone'); p.ball(-.112, .208, 0, .019, .018, .019, 5, 2)
    for (const x of [-.085, .085]) for (const z of [.064, -.064]) { p.paint(0x6b4b30); p.tube([[x, .034, z - .006, .035], [x, .034, z + .006, .035]], 6, true, true) }
    p.paint(0xffffff, 'owner'); for (const z of [.053, -.053]) p.pane(.035, .11, z, .009, .05, 0, Math.sign(z))
  }),
  cannon: shape((p) => { pole(p, [-.13, .012, 0], [0, .06, 0], .012, timber); wheel(p, 0, .055, .042, .055, 6); wheel(p, 0, .055, -.042, .055, 6); p.paint(0x44494e); p.tube([[-.05, .07, 0, .022], [-.02, .074, 0, .02], [.13, .09, 0, .013], [.142, .091, 0, .016]], 5, true, true) }),
  tank: shape((p) => {
    const prism = (side, near, far) => {
      const mid = [0, 1].map((k) => side.reduce((sum, v) => sum + v[k], 0) / side.length)
      side.forEach(([x, y], i) => { const [u, v] = side[(i + 1) % side.length], out = [(x + u) / 2 - mid[0], (y + v) / 2 - mid[1], 0]; p.face3([x, y, near], [u, v, near], [u, v, far], out); p.face3([x, y, near], [u, v, far], [x, y, far], out) })
      for (const z of [near, far]) for (let i = 2; i < side.length; i++) p.face3([...side[0], z], [...side[i - 1], z], [...side[i], z], [0, 0, z - (near + far) / 2])
    }
    for (const side of [-1, 1]) {
      p.paint(0x34332d); prism([[-.134, .026], [-.105, 0], [.108, 0], [.14, .032], [.124, .05], [-.122, .05]], side * .05, side * .082)
      p.paint(0x6a6a52)
      for (const x of [-.086, -.029, .029, .086]) for (let k = 2; k < 6; k++) { const rim = (i) => [x + Math.cos(i * Math.PI / 3) * .022, .024 + Math.sin(i * Math.PI / 3) * .022, side * .0835]; p.face3(rim(0), rim(k - 1), rim(k), [0, 0, side]) }
      p.paint(0x666845); p.box(-.002, .05, side * .065, .262, .007, .042)
    }
    p.paint(0x71734e); prism([[-.132, .06], [-.11, .04], [.112, .04], [.15, .057], [.072, .09], [-.118, .09]], -.05, .05)
    p.paint(0x7b7d57); p.tube([[-.022, .088, 0, .05, .058], [-.022, .106, 0, .047, .054], [-.026, .126, 0, .032, .038]], 8, true)
    p.paint(0x5e6042); p.cone(-.045, .124, .014, .017, .013, .012, 6); p.box(-.09, .09, 0, .045, .016, .076)
    p.paint(0x55584a); p.tube([[.024, .108, 0, .017, .02], [.05, .109, 0, .009], [.19, .112, 0, .0058], [.19, .112, 0, .009], [.216, .113, 0, .009]], 5, true)
    p.paint(0xffffff, 'owner'); for (const z of [.0515, -.0515]) p.pane(-.024, .094, z, .036, .016, 0, Math.sign(z))
    p.box(-.098, .106, 0, .012, .005, .062)
  }),
  wagon: shape((p) => {
    p.at(.15, 0, 0, 0, .9, () => { quadruped(p, { coat: 0x8a6a4c, length: .17, girth: .048, legs: .066, neck: .032, head: .028, shade: 0x5a4432 }); p.move(); p.paint(0xe3d8bd); for (const z of [1, -1]) p.tube([[.1, .148, z * .014, .0055], [.108, .156, z * .036, .0036], [.122, .17, z * .038, .0006]], 3) })
    pole(p, [0, .062, .044], [.2, .09, .044], .0035); pole(p, [0, .062, -.044], [.2, .09, -.044], .0035)
    p.paint(0x7a5636); p.box(-.065, .048, 0, .16, .016, .088); p.box(-.065, .064, .046, .165, .026, .007); p.box(-.065, .064, -.046, .165, .026, .007); p.box(.016, .064, 0, .007, .026, .09); p.box(-.146, .064, 0, .007, .026, .09)
    p.paint(0xffffff, 'owner'); p.box(-.065, .086, .05, .168, .007, .003); p.box(-.065, .086, -.05, .168, .007, .003)
    const hoop = (x, grow) => Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI; return [x, .09 + Math.sin(a) * .062 * grow, Math.cos(a) * .049 * grow] })
    const hoops = [hoop(-.138, 1.03), hoop(-.103, .94), hoop(-.066, 1.03), hoop(-.029, .94), hoop(.008, 1.03)]
    p.paint(canvas); for (let k = 1; k < hoops.length; k++) for (let i = 0; i < 6; i++) { const [a, b, c, d] = [hoops[k - 1][i], hoops[k - 1][i + 1], hoops[k][i + 1], hoops[k][i]], out = [0, a[1] + b[1] - .18, a[2] + b[2]]; p.face3(a, b, c, out); p.face3(a, c, d, out) }
    p.paint(0x4a3c2c); for (const [ring, way] of [[hoops[0], -1], [hoops[4], 1]]) for (let i = 1; i < 6; i++) p.face3(ring[0], ring[i], ring[i + 1], [way, 0, 0])
    for (const z of [.06, -.06]) { wheel(p, -.11, .046, z, .046); wheel(p, -.015, .037, z, .037) }
  }),
  arrow: shape((p) => { p.paint(0x3a2c20); p.box(0, -.006, 0, .15, .012, .012); p.paint(0xeef2f5); p.box(.082, -.011, 0, .032, .022, .022); p.paint(0xfbf6e8); p.box(-.07, -.02, 0, .04, .04, .006); p.box(-.07, -.004, 0, .04, .008, .04) }),
  shot: shape((p) => { p.paint(0x26262a); p.ball(0, 0, 0, .042, .042, .042, 7, 5); p.paint(0x8c8a88); p.ball(-.065, 0, 0, .026, .026, .026, 5, 3); p.paint(0xc2bfba); p.ball(-.115, 0, 0, .017, .017, .017, 4, 2) }),
  clash: shape((p) => { p.paint(0xffe6a0, 'glow'); for (let i = 0; i < 9; i++) { const a = i * .7, c = Math.cos(a), s = Math.sin(a), far = i % 2 ? .06 : .11, from = .025; p.vane([c * from - s * .006, .1 + s * from + c * .006, 0], [c * from + s * .006, .1 + s * from - c * .006, 0], [c * far, .1 + s * far, (i % 3 - 1) * .04]) } for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .03 + (i % 5) * .026; p.paint(i % 2 ? 0xcbb894 : 0xb09a76); p.ball(Math.cos(a) * r, .012 + (i % 3) * .014, Math.sin(a) * r, .026, .018, .026, 5, 2) } }),
  blast: shape((p) => { p.paint(0xff8a1e, 'glow'); p.ball(0, .06, 0, .06, .06, .06, 6, 3); p.paint(0xffd860, 'glow'); for (let i = 0; i < 9; i++) { const a = i * .7; p.cone(Math.cos(a) * .05, .05 + (i % 3) * .02, Math.sin(a) * .05, .018, 0, .1 + (i % 2) * .05, 4) } for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .05 + (i % 4) * .026, s = .018 + (i % 3) * .008; p.paint([0x8a8078, 0xa79c8e, 0x6e655e][i % 3]); p.ball(Math.cos(a) * r, .03 + (i % 5) * .034, Math.sin(a) * r, s * 1.15, s, s * 1.15, 5, 2) } }),
  muzzle: shape((p) => { p.paint(0xdedad2); for (let i = 0; i < 6; i++) { const a = i * 2.4, r = .012 * i; p.ball(Math.cos(a) * r, .02 + i * .012, Math.sin(a) * r, .04, .036, .04, 4, 2) } }),
  ruin: shape((p) => { p.paint(0x5d554d, 'stone'); p.box(0, -.06, .045, .12, .13, .018); p.box(-.052, -.06, 0, .018, .17, .09); p.paint(0x2b2624); p.box(-.052, .11, .02, .018, .04, .03); p.box(.04, .07, .045, .03, .035, .018); p.paint(0x241c18); p.at(0, 0, 0, .7, 1, () => p.box(.015, .025, -.012, .15, .014, .014)); p.paint(0x6e645a, 'stone'); for (let i = 0; i < 6; i++) p.ball(.02 + Math.cos(i * 2.1) * .045, .005, -.02 + Math.sin(i * 2.1) * .04, .024, .016, .022, 4, 2) }),
  shade: shape((p) => { p.paint(0x000000); p.cone(0, .012, 0, .085, 0, .0004, 12) }),
}

export const squads = {
  Settler: [['wagon', 0, 0, .94], ['walker', .1, .14, 1], ['walker', -.12, -.14, 1]],
  Builder: [['worker', .05, .05, 1.06], ['worker', -.05, -.06, 1.06]],
  Scout: [['ranger', -.02, .02, 1.08], ['dog', .1, -.06, .95]],
  Warrior: ['clubman', 3], Archer: ['archer', 3], Spearman: ['spearman', 4], Hoplite: ['hoplite', 4], Swordsman: ['swordsman', 4], Legionary: ['legionary', 5], Berserker: ['axeman', 3],
  Pikeman: ['pikeman', 4], Crossbowman: ['crossbowman', 4], 'Repeating Crossbow': ['crossbowman', 5], Musketman: ['musketman', 5], Rifleman: ['rifleman', 5],
  Horseman: ['horseman', 3], Knight: ['knight', 3], 'Horse Archer': ['horseArcher', 3], Cavalry: ['cavalry', 4],
  'War Chariot': [['chariot', 0, .11, 1], ['chariot', -.06, -.12, 1]],
  Catapult: [['catapult', 0, 0, 1.15], ['worker', -.16, .13, 1], ['worker', -.16, -.13, 1]],
  Cannon: [['cannon', .04, .09, 1.1], ['cannon', .04, -.1, 1.1], ['musketman', -.15, 0, 1]],
  Tank: [['tank', 0, .11, 1], ['tank', -.08, -.13, 1]],
}
for (const [name, plan] of Object.entries(squads)) {
  if (typeof plan[0] !== 'string') continue
  const [figure, count] = plan, mounted = ['horseman', 'knight', 'horseArcher', 'cavalry'].includes(figure)
  const [wide, gap, deep, skew] = mounted ? [2, .17, .17, .012] : { spearman: [2, .11, .1, .03], hoplite: [4, .08, .08, .006], pikeman: [2, .1, .1, .02], swordsman: [2, .12, .11, .045], legionary: [3, .092, .09, 0], archer: [3, .11, .12, .05], crossbowman: [2, .13, .12, .06] }[figure] ?? [2, .12, .11, .045]
  squads[name] = Array.from({ length: count }, (_, i) => [figure, (Math.floor(i / wide) - (Math.ceil(count / wide) - 1) / 2) * -deep + (i % 2) * skew, ((i % wide) - (Math.min(wide, count - Math.floor(i / wide) * wide) - 1) / 2) * gap, mounted ? .88 : 1.04])
}
for (const plan of Object.values(squads)) for (const [figure] of plan) models[figure].far = null
for (const effect of ['arrow', 'shot', 'clash', 'blast', 'muzzle', 'splash', 'vine', 'goldRock', 'whale', 'cow', 'elephant', 'grain', 'barrels', 'spice', 'cotton', 'sheaf', 'ashlar']) models[effect].far = null
