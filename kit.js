export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x))
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

export const random = (seed) => {
  let s = seed >>> 0 || 1
  const next = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 }
  next.range = (a, b) => a + (b - a) * next()
  next.pick = (list) => list[Math.floor(next() * list.length)]
  return next
}

const hash = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h) }
export const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g)
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}
export const fbm = (x, y, octaves = 4) => { let sum = 0, a = .5; for (let k = 0; k < octaves; k++) { sum += a * noise(x, y); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= .5 } return sum / (1 - 2 * a) }

export const MAT = { matte: 0, cloth: 1, metal: 2, leather: 3, wood: 4, skin: 5, stone: 6, leaf: 7, ground: 8, water: 9, owner: 10, hair: 11, glow: 12, smoke: 13 }

const linear = (c) => Math.pow(c / 255, 2.2)
export const rgb = (hex) => [linear(hex >> 16), linear(hex >> 8 & 255), linear(hex & 255)]

const identity = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
const compose = (a, b) => {
  const out = new Array(12)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) out[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2] + (c === 3 ? a[9 + r] : 0)
  return out
}
export const place = ([x, y, z] = [0, 0, 0], { rx = 0, ry = 0, rz = 0, s = 1 } = {}) => {
  const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s]
  const cx = Math.cos(rx), ax = Math.sin(rx), cy = Math.cos(ry), ay = Math.sin(ry), cz = Math.cos(rz), az = Math.sin(rz)
  const Y = [cy, 0, -ay, 0, 1, 0, ay, 0, cy, 0, 0, 0], X = [1, 0, 0, 0, cx, ax, 0, -ax, cx, 0, 0, 0], Z = [cz, az, 0, -az, cz, 0, 0, 0, 1, 0, 0, 0]
  const m = compose(compose(Y, X), compose(Z, [sx, 0, 0, 0, sy, 0, 0, 0, sz, 0, 0, 0]))
  m[9] = x; m[10] = y; m[11] = z
  return m
}

export class Mesh {
  constructor() { this.data = new Float32Array(1 << 20); this.used = 0; this.m = identity; this.c = [.5, .5, .5]; this.k = 0; this.o = 1 }
  paint(hex, kind = 'matte') { this.c = rgb(hex); this.k = MAT[kind]; return this }
  tint(colour, kind) { this.c = colour; if (kind !== undefined) this.k = MAT[kind]; return this }
  point(p) { const m = this.m; return [m[0] * p[0] + m[3] * p[1] + m[6] * p[2] + m[9], m[1] * p[0] + m[4] * p[1] + m[7] * p[2] + m[10], m[2] * p[0] + m[5] * p[1] + m[8] * p[2] + m[11]] }
  dir(n) {
    const m = this.m, a = [m[0], m[1], m[2]], b = [m[3], m[4], m[5]], c = [m[6], m[7], m[8]]
    const x = cross(b, c), y = cross(c, a), z = cross(a, b), flip = dot(a, x) < 0 ? -1 : 1
    return unit([(x[0] * n[0] + y[0] * n[1] + z[0] * n[2]) * flip, (x[1] * n[0] + y[1] * n[1] + z[1] * n[2]) * flip, (x[2] * n[0] + y[2] * n[1] + z[2] * n[2]) * flip])
  }
  at(where, how, inner) { const before = this.m; this.m = compose(before, place(where, how)); inner(); this.m = before; return this }
  raw(p, n, c, o) {
    if (this.used + 11 > this.data.length) { const more = new Float32Array(this.data.length * 2); more.set(this.data); this.data = more }
    const d = this.data, i = this.used
    d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = n[0]; d[i + 4] = n[1]; d[i + 5] = n[2]; d[i + 6] = c[0]; d[i + 7] = c[1]; d[i + 8] = c[2]; d[i + 9] = this.k; d[i + 10] = o
    this.used += 11
  }
  tri(a, b, c, na, nb, nc, cols, occ) {
    const flat = !na && unit(cross(sub(b, a), sub(c, a)))
    this.raw(this.point(a), this.dir(na || flat), cols ? cols[0] : this.c, occ ? occ[0] : this.o)
    this.raw(this.point(b), this.dir(nb || flat), cols ? cols[1] : this.c, occ ? occ[1] : this.o)
    this.raw(this.point(c), this.dir(nc || flat), cols ? cols[2] : this.c, occ ? occ[2] : this.o)
  }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d) }
  grid(rows, { closed = false, colour, flip = false, occlude } = {}) {
    const R = rows.length, C = rows[0].length, normals = []
    for (let i = 0; i < R; i++) {
      normals.push([])
      for (let j = 0; j < C; j++) {
        const up = rows[Math.min(R - 1, i + 1)][j], down = rows[Math.max(0, i - 1)][j]
        const next = rows[i][closed ? (j + 1) % C : Math.min(C - 1, j + 1)], prev = rows[i][closed ? (j - 1 + C) % C : Math.max(0, j - 1)]
        let n = cross(sub(next, prev), sub(up, down))
        if (Math.hypot(...n) < 1e-12) n = i < R / 2 ? sub(rows[0][0], rows[Math.min(R - 1, 2)][0]) : sub(rows[R - 1][0], rows[Math.max(0, R - 3)][0])
        normals[i].push(unit(flip ? mul(n, -1) : n))
      }
    }
    const cols = colour && rows.map((row, i) => row.map((p, j) => colour(p, i / (R - 1), j / (closed ? C : C - 1), normals[i][j]) || this.c))
    const occ = occlude && rows.map((row, i) => row.map((p, j) => occlude(i / (R - 1), j / (closed ? C : C - 1))))
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < (closed ? C : C - 1); j++) {
      const k = (j + 1) % C, q = [[i, j], [i, k], [i + 1, k], [i + 1, j]]
      for (const [x, y, z] of [[0, 1, 2], [0, 2, 3]]) {
        const v = [q[x], q[y], q[z]]
        this.tri(...v.map(([r, s]) => rows[r][s]), ...v.map(([r, s]) => normals[r][s]), cols && v.map(([r, s]) => cols[r][s]), occ && v.map(([r, s]) => occ[r][s]))
      }
    }
    return this
  }
  loft(rings, { sides = 24, mod, colour, caps = true, turn = 0, occlude } = {}) {
    const rows = rings.map((ring, i) => {
      const [x, y, z, rx, rz = rx] = ring
      return Array.from({ length: sides }, (_, j) => {
        const a = j / sides * Math.PI * 2 + turn, k = mod ? mod(a, i / (rings.length - 1)) : 1
        return [x + Math.cos(a) * rx * k, y, z - Math.sin(a) * rz * k]
      })
    })
    const falling = rings[rings.length - 1][1] < rings[0][1]
    if (caps) { const hub = (ring) => Array.from({ length: sides }, () => [ring[0], ring[1], ring[2]]); rows.unshift(hub(rings[0])); rows.push(hub(rings[rings.length - 1])) }
    return this.grid(rows, { closed: true, colour, flip: falling, occlude })
  }
  lathe(profile, { sides = 32, mod, colour, at = [0, 0, 0], caps = false } = {}) {
    return this.loft(profile.map(([r, y]) => [at[0], at[1] + y, at[2], r, r]), { sides, mod, colour, caps })
  }
  tube(path, { sides = 12, caps = true, colour, mod } = {}) {
    const points = path.map((p) => [p[0], p[1], p[2]]), rows = []
    let u
    points.forEach((p, i) => {
      const along = unit(sub(points[Math.min(points.length - 1, i + 1)], points[Math.max(0, i - 1)]))
      if (!u) u = unit(cross(along, Math.abs(along[2]) > .9 ? [1, 0, 0] : [0, 0, 1]))
      u = unit(sub(u, mul(along, dot(u, along))))
      const v = cross(along, u), [, , , rx, rz = rx] = path[i]
      rows.push(Array.from({ length: sides }, (_, j) => {
        const a = j / sides * Math.PI * 2, k = mod ? mod(a, i / (path.length - 1)) : 1
        return add(p, add(mul(u, Math.cos(a) * rx * k), mul(v, Math.sin(a) * rz * k)))
      }))
    })
    if (caps) {
      const round = (ring, from, to, r) => { const along = unit(sub(to, from)); return [ring.map((p) => add(mix(to, p, .7), mul(along, r * .55))), ring.map(() => add(to, mul(along, r * .72)))] }
      const n = points.length
      rows.push(...round(rows[n - 1], points[n - 2], points[n - 1], path[n - 1][3]))
      const [mid, end] = round(rows[0], points[1], points[0], path[0][3])
      rows.unshift(end, mid)
    }
    return this.grid(rows, { closed: true, colour, flip: false })
  }
  ball(c, rx, ry = rx, rz = rx, { sides = 24, rings = 14, mod, colour } = {}) {
    const rows = Array.from({ length: rings + 1 }, (_, i) => {
      const b = i / rings * Math.PI - Math.PI / 2
      return Array.from({ length: sides }, (_, j) => {
        const a = j / sides * Math.PI * 2, d = [Math.cos(a) * Math.cos(b), Math.sin(b), -Math.sin(a) * Math.cos(b)], k = mod ? mod(d) : 1
        return [c[0] + d[0] * rx * k, c[1] + d[1] * ry * k, c[2] + d[2] * rz * k]
      })
    })
    return this.grid(rows, { closed: true, colour })
  }
  sheet(fn, nu, nv, { colour, two = .006 } = {}) {
    const rows = Array.from({ length: nv + 1 }, (_, i) => Array.from({ length: nu + 1 }, (_, j) => fn(j / nu, i / nv)))
    this.grid(rows, { colour })
    if (two) {
      const back = rows.map((row, i) => row.map((p, j) => {
        const n = unit(cross(sub(row[Math.min(nu, j + 1)], row[Math.max(0, j - 1)]), sub(rows[Math.min(nv, i + 1)][j], rows[Math.max(0, i - 1)][j])))
        return sub(p, mul(n, two))
      }))
      this.grid(back, { colour, flip: true })
    }
    return this
  }
  box([x, y, z], w, h, d, bevel = Math.min(w, h, d) * .08) {
    const hx = w / 2, hy = h / 2, hz = d / 2, b = Math.min(bevel, hx * .9, hy * .9, hz * .9)
    const half = [hx, hy, hz], centre = [x, y + hy, z]
    const P = (s, axis) => add(centre, [0, 1, 2].map((k) => s[k] * (half[k] - (k === axis ? 0 : b))))
    const N = (s, axis) => [0, 1, 2].map((k) => k === axis ? s[k] : 0)
    const tri = (a, b2, c, na, nb, nc) => { const n = cross(sub(b2, a), sub(c, a)); if (dot(n, add(add(na, nb), nc)) < 0) this.tri(a, c, b2, na, nc, nb); else this.tri(a, b2, c, na, nb, nc) }
    for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
      const u = (axis + 1) % 3, v = (axis + 2) % 3
      const corner = (i, j) => { const s = [0, 0, 0]; s[axis] = side; s[u] = i; s[v] = j; return [P(s, axis), N(s, axis)] }
      const [a, b2, c, e] = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)]
      tri(a[0], b2[0], c[0], a[1], b2[1], c[1]); tri(a[0], c[0], e[0], a[1], c[1], e[1])
    }
    if (b > 0) {
      for (let axis = 0; axis < 3; axis++) {
        const u = (axis + 1) % 3, v = (axis + 2) % 3
        for (const i of [-1, 1]) for (const j of [-1, 1]) {
          const s = (t) => { const r = [0, 0, 0]; r[axis] = t; r[u] = i; r[v] = j; return r }
          const a = [P(s(-1), u), N(s(-1), u)], b2 = [P(s(1), u), N(s(1), u)], c = [P(s(1), v), N(s(1), v)], e = [P(s(-1), v), N(s(-1), v)]
          tri(a[0], b2[0], c[0], a[1], b2[1], c[1]); tri(a[0], c[0], e[0], a[1], c[1], e[1])
        }
      }
      for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
        const s = [i, j, k]
        tri(P(s, 0), P(s, 1), P(s, 2), N(s, 0), N(s, 1), N(s, 2))
      }
    }
    return this
  }
  blade(base, tip, width, lean = [1, 0, 0]) {
    const side = mul(unit(lean), width / 2), mid = add(mix(base, tip, .55), [0, width * .6, 0])
    const n = unit(add(cross(side, sub(tip, base)), [0, .001, 0])), up = n[2] < 0 ? mul(n, -1) : n, soft = unit(add(up, [0, 1.2, 0]))
    const a = sub(base, side), b = add(base, side), c = add(mid, mul(side, .7)), d = sub(mid, mul(side, .7)), dark = [.45, .45, .75, .75, 1]
    this.tri(a, b, c, soft, soft, soft, null, [dark[0], dark[1], dark[2]]); this.tri(a, c, d, soft, soft, soft, null, [dark[0], dark[2], dark[3]]); this.tri(d, c, tip, soft, soft, soft, null, [dark[3], dark[2], 1])
    return this
  }
}
