import { Mesh, rgb, add, sub, mul, mix, dot, unit, clamp, noise, lerp } from './kit.js'
import { figure, joint, palette, cloak, spear, bowlHelmet, corinthian, roundShield } from './people.js'
import { board, mantle, bow, quiver, horse, rider, sword, axe, mail, kettle } from './gear.js'

const scale = .107, girth = 1.14, parts = { still: 0, left: 2, right: 3, strike: 10 }, shoulder = .1605, hip = .098
const codes = [255, 236, 248, 239, 242, 233, 96, 128, 255, 255, 0, 255, 208, 255]
const levels = {
  near: { seg: .095, cut: .009, keep: 4, grow: 2, sides: 13, ao: true },
  mid: { seg: .15, cut: .019, keep: 6, grow: 2.2, sides: 9, ao: true },
  far: { seg: .34, cut: .03, keep: 12, grow: 2.6, sides: 5, ao: false },
}

class Light extends Mesh {
  constructor(level) {
    super()
    Object.assign(this, { level, out: [], solids: [], piece: 0, part: 'still', chains: [], thin: 0, pivot: 0 })
  }
  wrist(part, chains, inner) { const before = [this.part, this.chains]; this.part = part; this.chains = chains; inner(); [this.part, this.chains] = before }
  sidesFor(radius, most = this.level.sides, least = 3) { return Math.round(clamp(6.2832 * radius / this.level.seg, least, most)) }
  solid(a, b, r) { this.solids.push([this.point(a), this.point(b), r * Math.hypot(this.m[0], this.m[1], this.m[2]), this.piece]) }
  limbAt(points) {
    if (!this.chains.length) return this.part
    const mid = points.reduce((sum, p) => add(sum, mul(this.point(p), 1 / points.length)), [0, 0, 0])
    const near = (a, b) => { const along = sub(b, a), t = clamp(dot(sub(mid, a), along) / (dot(along, along) || 1)); return Math.hypot(...sub(mid, add(a, mul(along, t)))) }
    const [part, far] = this.chains.map(([part, chain]) => [part, Math.min(...chain.slice(1).map((p, i) => near(chain[i], p)))]).sort((a, b) => a[1] - b[1])[0]
    return far < .085 ? part : this.part
  }
  tri(a, b, c, na, nb, nc, cols, occ) {
    const flat = !na && unit([(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])])
    const corners = [[a, na, 0], [b, nb, 1], [c, nc, 2]]
    for (const [p, n, i] of corners) this.out.push({ p: this.point(p), n: this.dir(n || flat), c: cols ? cols[i] : this.c, k: this.k, piece: this.piece, part: this.now, shade: occ ? occ[i] : 1 })
  }
  begin(points) { this.piece++; this.now = this.limbAt(points) }
  thinned(radius) {
    if (radius >= this.level.cut) return 1
    return this.thin++ % this.level.keep || radius < this.level.cut * .3 ? 0 : this.level.grow
  }
  along(path) {
    const out = [path[0]]
    for (let i = 1; i < path.length - 1; i++) {
      const last = out[out.length - 1], p = path[i]
      if (Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]) >= this.level.seg * .9 || Math.abs(p[3] - last[3]) > last[3] * .3) out.push(p)
    }
    if (path.length > 1) out.push(path[path.length - 1])
    return out
  }
  tube(path, { caps = true, colour, mod, sides } = {}) {
    let wide = Math.max(...path.map((p) => Math.max(p[3], p[4] ?? p[3])))
    if (this.k === 11 && wide > .007 && wide < .012) {
      if (this.thin++ % this.level.keep) return this
      path = path.map(([x, y, z, rx]) => [x, y, z, rx * 2.2])
      wide *= 2.2
    } else if (this.k === 11 && wide < .0055) {
      if (this.thin++ % (this.level.keep * 3) || this.level.cut > .01) return this
      path = path.map(([x, y, z], i) => [x, y, z, wide * (3.4 - i * .8)])
      wide *= 3.4
    } else if (this.k === 5 && wide < .016) path = path.map(([x, y, z, rx, rz = rx]) => [x, y, z, rx * 1.3, rz * 1.3])
    const grow = this.thinned(wide)
    if (!grow) return this
    const least = this.level.cut < .02 && (this.k === 5 && this.level.cut < .01 || wide > .04) ? this.k === 5 ? 6 : 5 : 3
    const points = this.along(path).map(([x, y, z, rx, rz = rx]) => [x, y, z, rx * grow, rz * grow])
    this.begin(points)
    if (wide > .012) points.slice(1).forEach((p, i) => this.solid(points[i].slice(0, 3), p.slice(0, 3), (points[i][3] + p[3]) / 2))
    return super.tube(points, { sides: this.sidesFor(wide, Math.min(sides ?? this.level.sides, this.level.sides), this.k === 11 ? 3 : least), caps: caps && wide > this.level.cut * 1.4, colour, mod })
  }
  ball(c, rx, ry = rx, rz = rx, { mod, colour } = {}) {
    let wide = Math.max(rx, ry, rz)
    if (this.k === 0 && wide < .013 && this.level.cut < .01) {
      if (wide > .01) return this
      ;[rx, ry, rz, wide] = [.0085, .0075, .006, .0085]
    } else if (wide < this.level.cut * 1.1) return this
    this.begin([c])
    this.solid(c, c, Math.min(rx, ry, rz))
    const sides = this.sidesFor(wide * 1.35)
    return super.ball(c, rx, ry, rz, { sides: Math.max(4, sides), rings: Math.max(3, Math.round(sides * .7)), mod, colour })
  }
  loft(rings, { mod, colour, caps = true, turn = 0 } = {}) {
    const wide = Math.max(...rings.map((r) => Math.max(r[3], r[4] ?? r[3])))
    const kept = this.along(rings)
    this.begin(kept)
    kept.slice(1).forEach((r, i) => this.solid([kept[i][0], kept[i][1], kept[i][2]], [r[0], r[1], r[2]], (kept[i][3] + r[3] + (kept[i][4] ?? kept[i][3]) + (r[4] ?? r[3])) / 4))
    const base = this.c, folded = mod && ((p, u, v, n) => mul(colour?.(p, u, v, n) || base, clamp(1 + (mod(v * Math.PI * 2, u) - 1) * 2.4, .66, 1.1)))
    return super.loft(kept, { sides: Math.max(5, this.sidesFor(wide, this.level.sides * 2)), mod, colour: folded || colour, caps, turn })
  }
  sheet(fn, nu, nv, { colour, two = .006 } = {}) {
    const span = (at) => [0, .25, .5, .75].reduce((sum, t) => sum + Math.hypot(...sub(at(t + .25), at(t))), 0)
    const u = Math.round(clamp(span((t) => fn(t, .6)) / this.level.seg, 2, Math.min(nu, this.level.sides + 2))), v = Math.round(clamp(span((t) => fn(.3, t)) / this.level.seg / 1.5, 2, Math.min(nv, this.level.sides)))
    this.begin([fn(.5, .5), fn(.5, 0), fn(.5, 1)])
    return super.sheet(fn, u, v, { colour, two })
  }
}

const occlusion = (flat, count, p, n, piece) => {
  const px = p[0], py = p[1], pz = p[2]
  let sum = 0
  for (let i = 0; i < count; i += 8) {
    if (flat[i + 7] === piece) continue
    const ax = flat[i], ay = flat[i + 1], az = flat[i + 2], dx = flat[i + 3], dy = flat[i + 4], dz = flat[i + 5], r = flat[i + 6]
    let t = ((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / (dx * dx + dy * dy + dz * dz || 1)
    t = t < 0 ? 0 : t > 1 ? 1 : t
    const x = ax + dx * t - px, y = ay + dy * t - py, z = az + dz * t - pz, far = x * x + y * y + z * z
    if (far > r * r * 10.24 || far < r * r * .1225) continue
    const facing = n[0] * x + n[1] * y + n[2] * z
    if (facing > 0) { const d = Math.sqrt(far); sum += facing / d * Math.min(1, r * r / far) }
  }
  return 1 - .52 * Math.min(1, sum * .62)
}

export const bake = (draw, level = 'near') => {
  const m = new Light(levels[level])
  m.at([0, 0, 0], {}, () => draw(m))
  const { out } = m, solids = Float64Array.from(m.solids.flatMap(([a, b, r, own]) => [...a, b[0] - a[0], b[1] - a[1], b[2] - a[2], r, own])), cache = new Map(), count = out.length, bytes = new ArrayBuffer(count * 24), floats = new Float32Array(bytes), signed = new Int8Array(bytes), plain = new Uint8Array(bytes)
  for (let i = 0; i < count; i++) {
    const { p, n, c, k, piece, part, shade } = out[i], at = i * 24
    let open = 1
    if (m.level.ao) {
      const key = (((Math.round(p[0] * 300) + 1000) * 2000 + Math.round(p[1] * 300) + 500) * 2000 + Math.round(p[2] * 300) + 1000) * 1024 + (Math.round(n[0] * 3) + 3) * 128 + (Math.round(n[2] * 3) + 3) * 16 + (piece & 15)
      open = cache.get(key) ?? occlusion(solids, solids.length, p, n, piece)
      cache.set(key, open)
    }
    const x = p[2] * scale * girth, y = p[1] * scale, z = -p[0] * scale * girth, pivot = part === 'strike' ? shoulder : part === 'left' || part === 'right' ? m.pivot || (y > hip ? shoulder : hip) : 0
    floats.set([x, y, z, part === 'still' ? 0 : part === 'strike' ? pivot : Math.max(0, pivot - y)], at / 4)
    signed.set([n[2] * 127, n[1] * 127, -n[0] * 127, parts[part]].map(Math.round), at + 16)
    const worn = 1 + (noise(p[0] * 23 + p[2] * 11, p[1] * 23 - p[2] * 7) - .5) * .16, foot = k === 5 ? 1 : .86 + .14 * clamp(p[1] / .55)
    for (let j = 0; j < 3; j++) plain[at + 20 + j] = k === 10 ? Math.round(255 * open) : Math.min(255, Math.round(255 * Math.pow(Math.max(0, c[j] * open * open * shade * worn * foot), 1 / 2.2)))
    plain[at + 23] = codes[k]
  }
  return { bytes, count }
}

const relaxed = { feet: [[.14, .1], [-.09, -.03]], hips: [-.045, .945, -.01], chest: [-.012, 1.315, 0] }
const man = (m, { feet = [[.19, .15], [-.17, -.14]], hips = [-.015, .93, -.01], chest = [0, 1.31, 0], hands, elbows, arms: moves = ['left', 'strike'], skin = 0xa86c4a, face, ...look }) => {
  const shoulders = [1, -1].map((s) => add(chest, [s * .175, .12, 0]))
  const legs = feet.map(([x, z], i) => { const root = add(hips, [(i ? -1 : 1) * .092, -.03, 0]), ankle = [x, .09, z]; return [i ? 'left' : 'right', [root, joint(root, ankle, .435, .43, [(i ? -1 : 1) * .15, 0, 1]), ankle, add(ankle, [0, -.05, .12])].map((p) => m.point(p))] })
  const arms = hands.map((hand, i) => [moves[i], [shoulders[i], joint(shoulders[i], hand, .31, .275, elbows[i]), hand].map((p) => m.point(p))])
  let body
  m.wrist('still', [...legs, ...arms], () => { body = figure(m, { feet, hips, chest, hands, elbows, skin, stout: 1.36, face: { turn: .08, hair: 0x5a3a20, ...face, skin }, ...look }) })
  return { ...body, hips }
}
const sash = (m, [x, y, z]) => {
  m.paint(0xffffff, 'owner')
  m.loft([[x, y + .07, z, .146, .116], [x, y + .17, z, .14, .11]], { sides: 30, caps: false })
  m.sheet((u, v) => [x + .03 + (u - .5) * (.1 + .05 * v), y + .09 - v * .34, z + .12 + v * .055 + .012 * Math.sin(u * 9)], 8, 8)
}

export const warrior = (m) => {
  const body = man(m, { hands: [[.33, 1.0, .22], [-.28, 1.36, .27]], elbows: [[1, -.3, -.6], [-1, -1, -.1]], tunic: 0xa58a5e, trim: 0x4a3420, boots: 0x6e4a2c, hem: .56, sleeves: .25, grips: [[0, 1, .15], [-.1, .73, -.68]], face: { beard: .8, long: .6, hair: 0x6e4624 } }), { hips } = body
  m.wrist('strike', [], () => {
    m.paint(0xa8804c, 'wood').tube([[-.265, 1.25, .37, .029], [-.28, 1.36, .27, .029], [-.3, 1.54, .1, .04], [-.325, 1.7, -.05, .069], [-.345, 1.82, -.16, .11], [-.355, 1.89, -.22, .068]], { sides: 12, mod: (a, t) => 1 + .2 * noise(a * 3, t * 9) })
    m.paint(palette.bronze, 'metal').tube([[-.335, 1.76, -.105, .102], [-.34, 1.79, -.135, .108]], { sides: 12, caps: false })
    for (const t of [0, 1]) m.paint(palette.darkLeather, 'leather').tube([[-.287 - t * .013, 1.43 + t * .11, .2 - t * .1, .031 + t * .004], [-.291 - t * .013, 1.47 + t * .11, .165 - t * .1, .031 + t * .004]], { sides: 10, caps: false })
  })
  m.wrist('left', [], () => board(m, [.37, .96, .29], { wide: .56, high: .9, round: 1, field: 0xffffff, rim: 0xc8ae7c, boss: palette.bronze, ry: .16, curve: .11 }))
  m.paint(palette.darkLeather, 'leather').tube(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [body.head[0] + Math.sin(a) * .091, body.head[1] + .052 + .012 * Math.cos(a), body.head[2] - .006 + Math.cos(a) * .101, .011, .011] }), { sides: 4, caps: false })
  mantle(m, body.shoulders, { fur: 0x7e6444, count: 420 })
  m.wrist('left', [], () => m.at([.37, .96, .29], { ry: .16 }, () => {
    for (const [x, y] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) m.paint(0x3f2a1a, 'leather').tube([[x * .07, y * .09, .004, .02, .012], [x * .265, y * .43, -.04 - x * x * .06, .018, .01]], { sides: 5, caps: false })
  }))
  cloak(m, { left: add(body.shoulders[1], [-.02, -.01, -.1]), right: add(body.shoulders[0], [.02, -.01, -.1]), fall: .5, wide: .25, back: .2, wind: -.12, seed: 2 })
  sash(m, hips)
}

export const spearman = (m) => {
  const body = man(m, { hands: [[.32, 1.03, .2], [-.3, 1.18, .24]], elbows: [[1, -.3, -.6], [-1, -.7, -.4]], grips: [[0, 1, .1], [0, 1, 0]], tunic: 0xc2b08a, trim: 0x5a4028, boots: 0x6e4a2c, hem: .6, sleeves: .45, face: { beard: .4 } })
  m.wrist('strike', [], () => spear(m, [-.3, .08, .24], [-.3, 2.12, .24], { head: .3 }))
  m.wrist('left', [], () => m.at([.36, 1.02, .28], { ry: .2 }, () => {
    board(m, [0, 0, 0], { wide: .48, high: .98, round: .25, field: 0xffffff, rim: 0xc8ae7c, curve: .12 })
    m.paint(0xd8c79c, 'leather').tube([[0, -.43, .01, .022, .012], [0, -.1, .02, .022, .012], [0, .1, .02, .022, .012], [0, .43, .01, .022, .012]], { sides: 5 })
  }))
  bowlHelmet(m, body.head, { colour: palette.bronze })
  cloak(m, { left: add(body.shoulders[1], [-.01, -.02, -.09]), right: add(body.shoulders[0], [.01, -.02, -.09]), fall: .5, wide: .24, back: .14, seed: 6 })
  sash(m, body.hips)
}

export const archer = (m) => {
  const body = man(m, { feet: [[.13, .24], [-.15, -.2]], hands: [[.14, 1.34, .46], [-.2, 1.34, .08]], elbows: [[1, -.4, -.1], [-1, .1, -.7]], grips: [[0, 1, 0], [0, 1, 0]], arms: ['still', 'still'], tunic: 0x76804a, trim: 0x3e4424, trousers: 0x6e5a40, boots: 0x74502f, hem: .66, sleeves: .5, face: { beard: .2 } })
  bow(m, [.14, 1.34, .46], { dir: [-.15, 0, 1], size: .72 })
  quiver(m, [.02, 1.02, -.17], [-.2, 1.52, -.17])
  const [x, y, z] = body.head
  m.paint(0x4e5830, 'cloth').loft([[x, y + .03, z - .012, .1, .118], [x, y + .1, z - .03, .084, .098], [x, y + .17, z - .07, .03, .036]], { sides: 20, caps: false })
  cloak(m, { left: add(body.shoulders[1], [-.01, -.01, -.09]), right: add(body.shoulders[0], [.01, -.01, -.09]), fall: .46, wide: .24, back: .16, wind: -.1, seed: 9 })
  sash(m, body.hips)
}

export const mason = (m) => {
  const body = man(m, { ...relaxed, hands: [[.27, .92, .12], [-.28, 1.3, .26]], elbows: [[1, -.3, -.6], [-1, -1, -.1]], arms: ['left', 'strike'], grips: [[0, 1, 0], [-.1, .8, -.6]], tunic: 0xb29a70, hem: .66, sleeves: .2, boots: 0x74502f, face: { beard: .5 } })
  m.wrist('strike', [], () => {
    m.paint(palette.wood, 'wood').tube([[-.27, 1.18, .36, .024], [-.31, 1.66, -.06, .024], [-.33, 1.84, -.22, .024]], { sides: 8 })
    m.paint(0x9a7446, 'wood').tube([[-.33, 1.98, -.08, .082], [-.33, 1.84, -.22, .09], [-.33, 1.7, -.36, .082]], { sides: 10 })
    for (const s of [1, -1]) m.paint(0x55504a, 'metal').tube([[-.33, 1.84 + s * .1, -.22 + s * .1, .092], [-.33, 1.84 + s * .132, -.22 + s * .132, .092]], { sides: 10, caps: false })
  })
  const [x, y, z] = body.head
  m.paint(0xc4a86c, 'wood').loft([[x, y + .06, z, .24, .25], [x, y + .085, z, .11, .12], [x, y + .17, z, .075, .082]], { sides: 22 })
  m.paint(0xffffff, 'owner').loft([[x, y + .088, z, .114, .124], [x, y + .128, z, .095, .104]], { sides: 22, caps: false })
  sash(m, body.hips)
  m.paint(0xffffff, 'owner').loft([[0, 1.1, 0, .158, .122], [0, 1.25, 0, .178, .132], [0, 1.4, 0, .192, .122], [0, 1.46, -.005, .15, .095]], { sides: 30, caps: false })
}

export const pilgrim = (m) => {
  const body = man(m, { ...relaxed, chest: [-.012, 1.3, .04], hands: [[.24, .96, .02], [-.3, 1.2, .3]], elbows: [[1, -.3, -.6], [-1, -.6, -.4]], arms: ['left', 'still'], tunic: 0xbfa87e, hem: .44, sleeves: 1, boots: 0x74502f, face: { long: .5 } })
  m.paint(palette.wood, 'wood').tube([[-.3, .03, .34, .02], [-.3, 1.62, .27, .026]], { sides: 8 })
  m.paint(palette.leather, 'leather').loft([[0, .98, -.2, .12, .09], [0, 1.2, -.25, .17, .13], [0, 1.42, -.2, .11, .09]], { sides: 16 })
  m.paint(0xb9a47c, 'cloth').tube([[-.24, 1.5, -.18, .07], [.24, 1.5, -.18, .07]], { sides: 12 })
  cloak(m, { left: add(body.shoulders[1], [-.01, 0, -.08]), right: add(body.shoulders[0], [.01, 0, -.08]), fall: .56, wide: .25, back: .3, seed: 11 })
  sash(m, body.hips)
}

const trot = [[[.05, .55], [.05, 0]], [[.1, .6], [.06, .12]], [[-.1, .56], [-.12, .04]], [[.04, .56], [.08, 0]]]
const mounted = (m, { coat, mane, hands, spec, seat }) => {
  m.pivot = 1.12 * scale
  m.wrist('still', horseLegs(m), () => horse(m, { coat, mane, legs: trot }))
  rider(m, { hands, stout: 1.2, skin: 0xa86c4a, face: { hair: 0x5a3a20, skin: 0xa86c4a, beard: .3 }, ...spec })
  m.at([0, .62, 0], {}, () => seat(m, [0, 1.67, .082], [[.175, 1.46, .05], [-.175, 1.46, .05]]))
}
const riderCloak = (m, shoulders, seed) => cloak(m, { left: add(shoulders[1], [-.01, -.02, -.09]), right: add(shoulders[0], [.01, -.02, -.09]), fall: .5, wide: .28, back: .34, wind: -.1, seed })

export const horseman = (m) => mounted(m, {
  coat: 0x8a5530, mane: 0x2a1c10, hands: [[.16, 1.12, .34], [-.33, 1.18, .22]], spec: { tunic: 0xc2b08a, trim: 0x5a4028, sleeves: .4, grips: [[0, 1, 0], [0, .78, .62]] },
  seat: (m, head, shoulders) => {
    spear(m, [-.34, .76, -.3], [-.32, 2.2, .86], { head: .34 })
    bowlHelmet(m, head, { colour: palette.bronze })
    board(m, [.36, 1.14, .2], { wide: .6, high: .66, round: 1, field: 0xffffff, rim: 0xc8ae7c, boss: palette.bronze, ry: 1.2, curve: .1 })
    riderCloak(m, shoulders, 4)
  },
})

export const knight = (m) => mounted(m, {
  coat: 0x57504a, mane: 0x1a1512, hands: [[.16, 1.12, .34], [-.33, 1.18, .22]], spec: { tunic: 0x9aa0a8, trim: 0x565c64, sleeves: 1, boots: 0x6a7078, trousers: 0x7c8288, grips: [[0, 1, 0], [0, .78, .62]] },
  seat: (m, head, shoulders) => {
    spear(m, [-.34, .7, -.36], [-.32, 2.34, 1.0], { head: .36, wood: 0xcfc4a8, metal: palette.steel })
    bowlHelmet(m, head, { colour: palette.steel, peak: .07 })
    m.paint(0xffffff, 'owner').tube([[head[0], head[1] + .2, head[2], .03], [head[0], head[1] + .3, head[2] - .05, .06], [head[0], head[1] + .24, head[2] - .24, .012]], { sides: 8 })
    board(m, [.38, 1.16, .2], { wide: .52, high: .78, round: .6, field: 0xffffff, rim: palette.steel, boss: palette.steel, ry: 1.2, curve: .1 })
    m.paint(0xffffff, 'owner').sheet((u, v) => { const a = lerp(-2.3, 2.3, u), z = lerp(-.82, -.2, v), r = .315; return [Math.sin(a) * r, .55 + Math.cos(a) * r * 1.08, z] }, 30, 10)
    riderCloak(m, shoulders, 7)
  },
})

export const horseArcher = (m) => mounted(m, {
  coat: 0xb08250, mane: 0x3a2814, hands: [[.14, 1.36, .48], [-.18, 1.36, .1]], spec: { tunic: 0x9a8656, trim: 0x5a4a28, sleeves: .6 },
  seat: (m, [x, y, z]) => {
    bow(m, [.14, 1.36, .48], { dir: [-.15, 0, 1], size: .7 })
    quiver(m, [.12, 1.02, -.18], [-.16, 1.56, -.2])
    m.paint(0x8a3f2a, 'cloth').loft([[x, y + .04, z - .01, .11, .125], [x, y + .12, z - .02, .07, .08], [x, y + .24, z - .05, .012, .014]], { sides: 20, caps: false })
  },
})

export const cavalry = (m) => mounted(m, {
  coat: 0x4a2f20, mane: 0x14100c, hands: [[.14, 1.12, .34], [-.3, 1.42, .3]], spec: { tunic: 0x35476e, trim: 0xd0a648, sleeves: 1, boots: 0x241a12, trousers: 0xc9bda4, grips: [[0, 1, 0], [-.1, .9, .4]] },
  seat: (m, [x, y, z], shoulders) => {
    m.paint(palette.steel, 'metal').tube([[-.3, 1.46, .32, .018], [-.33, 1.9, .5, .028, .01], [-.35, 2.2, .56, .004]], { sides: 8 })
    m.paint(palette.gold, 'metal').tube([[-.36, 1.45, .32, .018], [-.24, 1.45, .32, .018]], { sides: 8 })
    m.paint(0x1c1a18, 'leather').loft([[x, y + .05, z, .11, .125], [x, y + .25, z, .095, .11]], { sides: 22 })
    m.paint(0xffffff, 'owner').tube([[x, y + .24, z + .06, .025], [x, y + .36, z + .05, .04], [x, y + .42, z + .02, .008]], { sides: 8 })
    riderCloak(m, shoulders, 12)
  },
})

const horseLegs = (m) => [[.15, 1.12, .5], [-.15, 1.12, .5], [.17, 1.18, -.6], [-.17, 1.18, -.6]].map(([x, y, z], i) => { const [[kz, ky], [fz, fy]] = trot[i]; return [i === 0 || i === 3 ? 'left' : 'right', [[x, y - .2, z], [x * .92, ky, z + kz], [x * .9, fy + .05, z + fz + .04]].map((p) => m.point(p))] })
const draught = (m, x, z, options) => m.at([x, 0, z], {}, () => { m.pivot = 1.12 * scale; m.wrist('still', horseLegs(m), () => horse(m, { legs: trot, saddle: null, ...options })) })
const wheel = (m, x, y, z, r) => {
  const rim = (at, k) => Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2; return [x, y + Math.sin(a) * at, z + Math.cos(a) * at, k, k] })
  m.paint(0x4a331f, 'wood').tube(rim(r, .05), { sides: 6, caps: false })
  m.paint(palette.iron, 'metal').tube(rim(r + .045, .018), { sides: 4, caps: false })
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; m.paint(palette.wood, 'wood').tube([[x, y, z, .03], [x, y + Math.sin(a) * r, z + Math.cos(a) * r, .026]], { sides: 5 }) }
  m.paint(palette.bronze, 'metal').tube([[x - .08, y, z, .075], [x + .08, y, z, .075]], { sides: 10 })
}
const beam = (m, from, to, r, colour = 0x7a5636) => m.paint(colour, 'wood').tube([[...from, r], [...to, r]], { sides: 6 })

export const wagon = (m) => {
  draught(m, 0, 1.2, { coat: 0x8a6a4c, mane: 0x3a2a1a, seed: 8 })
  for (const x of [-.34, .34]) beam(m, [x, .78, -.2], [x * .95, 1.14, 1.55], .035)
  beam(m, [-.34, 1.2, 1.6], [.34, 1.2, 1.6], .045, 0x4a331f)
  for (const z of [-.3, -1.3]) { beam(m, [-.6, .45, z], [.6, .45, z], .04, 0x4a331f); for (const x of [-.62, .62]) wheel(m, x, .45, z, .4) }
  m.paint(0x7a5636, 'wood').box([0, .66, -.75], .96, .12, 1.75)
  for (const x of [-.49, .49]) for (const y of [.8, .93]) beam(m, [x, y, -1.62], [x, y, .12], .055, y > .9 ? 0x8a6540 : 0x6a4a2e)
  for (const z of [-1.62, .12]) beam(m, [-.49, .84, z], [.49, .84, z], .07)
  const hoop = (u, v) => { const a = lerp(-1.62, 1.62, u), swell = 1 + .055 * Math.cos(v * Math.PI * 8); return [Math.sin(a) * .5 * swell, .96 + Math.cos(a) * .66 * swell, lerp(-1.52, -.02, v)] }
  m.paint(0xd9ccab, 'cloth').sheet(hoop, 18, 16)
  for (const u of [.02, .98]) m.paint(0xffffff, 'owner').tube(Array.from({ length: 9 }, (_, i) => { const [x, y, z] = hoop(u, i / 8); return [x * 1.03, y, z, .055] }), { sides: 6 })
  for (let k = 0; k < 5; k++) m.paint(0x6a4a2e, 'wood').tube(Array.from({ length: 9 }, (_, i) => { const [x, y, z] = hoop(i / 8, k / 4); return [x * 1.015, y + .004, z, .022] }), { sides: 4, caps: false })
  m.paint(palette.leather, 'leather').loft([[.2, .72, -1.82, .17, .14], [.2, .94, -1.82, .19, .16], [.2, 1.08, -1.82, .07, .07]], { sides: 12 })
  m.paint(0x8a5a34, 'wood').loft([[-.24, .7, -1.82, .15, .15], [-.24, .88, -1.82, .19, .19], [-.24, 1.06, -1.82, .15, .15]], { sides: 12 })
}

const aboard = { sandals: false, boots: 0x6e4a2c, skin: 0xa86c4a, stout: 1.3, hem: .6 }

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
    bow(m, [.14, 1.36, .46], { dir: [-.15, 0, 1], size: .72 })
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
  beam(m, [0, .68, .02], [0, 1.68, -1.2], .075, 0x9a7446)
  m.paint(palette.darkLeather, 'leather').loft([[0, 1.66, -1.24, .1, .1], [0, 1.72, -1.27, .24, .24], [0, 1.82, -1.3, .26, .26]], { sides: 14, caps: false })
  m.paint(0x928a7c, 'stone').ball([0, 1.86, -1.29], .21, .19, .21)
  for (const [x, z] of [[.2, -.86], [-.18, -.92], [.02, -.62]]) m.ball([x, .72, z], .17, .15, .17)
  m.paint(palette.darkLeather, 'leather').tube([[0, 1.35, -.82, .018], [0, .58, -1.1, .018]], { sides: 4 })
  for (const x of [-.5, .5]) m.paint(0xffffff, 'owner').sheet((u, v) => [x, 1.5 - v * .52 - .1 * v * Math.abs(u - .5) * 2, .36 + (u - .5) * .42 + v * .02], 8, 10)
}

export const crew = (m) => {
  const body = man(m, { ...relaxed, hands: [[.27, .92, .12], [-.27, .96, .2]], elbows: [[1, -.3, -.6], [-1, -.4, -.6]], arms: ['left', 'still'], tunic: 0x96805a, trim: 0x4a3420, boots: 0x6e4a2c, hem: .62, sleeves: .2, face: { beard: .4 } })
  m.paint(palette.wood, 'wood').tube([[-.28, .5, .12, .03], [-.27, 1.14, .24, .03]], { sides: 8 })
  m.paint(0x55504a, 'metal').tube([[-.27, 1.14, .12, .07], [-.27, 1.16, .36, .085]], { sides: 10 })
  bowlHelmet(m, body.head, { colour: 0x6a5a3a })
  sash(m, body.hips)
}

export const ranger = (m) => {
  const body = man(m, { hands: [[.3, 1.1, .24], [-.27, .94, .08]], elbows: [[1, -.5, -.5], [-1, -.3, -.6]], arms: ['still', 'left'], tunic: 0x6f6a44, trim: 0x3e3a22, trousers: 0x5a4a34, boots: 0x6e4a2c, hem: .6, sleeves: .8, face: { beard: .5 } }), [x, y, z] = body.head
  m.paint(palette.wood, 'wood').tube([[.31, .04, .3, .024], [.29, 2.02, .22, .03]], { sides: 8 })
  m.paint(palette.bronze, 'metal').tube([[.29, 2.0, .22, .045], [.288, 2.2, .212, .004]], { sides: 8 })
  m.paint(0x4d5a3c, 'cloth').loft([[x, y + .02, z - .02, .115, .132], [x, y + .11, z - .035, .098, .11], [x, y + .2, z - .09, .02, .024]], { sides: 20, caps: false })
  cloak(m, { left: add(body.shoulders[1], [-.02, -.01, -.1]), right: add(body.shoulders[0], [.02, -.01, -.1]), fall: .68, wide: .28, back: .22, wind: -.12, colour: 0x4d5a3c, seed: 13 })
  quiver(m, [.02, 1.02, -.2], [-.2, 1.52, -.2])
  sash(m, body.hips)
}

export const hound = (m) => {
  const coat = rgb(0x9a7a52), pale = rgb(0xd8c39c)
  const skin = (colour) => m.tint(colour ?? coat, 'leather')
  skin().tube([[0, .66, -.5, .1, .11], [0, .66, -.36, .17, .18], [0, .6, -.08, .14, .15], [0, .62, .2, .18, .22], [0, .68, .36, .13, .15]], { sides: 16 })
  skin().tube([[0, .7, .28, .12, .14], [0, .9, .5, .085, .1], [0, .98, .58, .08, .085]], { sides: 12 })
  skin().tube([[0, 1.0, .52, .09, .09], [0, 1.0, .66, .1, .095], [0, .95, .76, .062, .058], [0, .93, .9, .044, .04]], { sides: 14 })
  m.paint(0x17110c, 'leather').ball([0, .945, .915], .032, .028, .028)
  for (const s of [-1, 1]) {
    m.paint(0x17110c, 'leather').ball([s * .058, 1.035, .715], .018, .018, .018)
    skin(mul(coat, .6)).tube([[s * .065, 1.06, .6, .045, .025], [s * .1, 1.17, .58, .03, .018], [s * .115, 1.24, .6, .006]], { sides: 8 })
  }
  skin().tube([[0, .7, -.5, .06], [0, .9, -.68, .045], [0, 1.08, -.66, .025], [0, 1.14, -.58, .008]], { sides: 8 })
  m.paint(0xffffff, 'owner').tube([[0, .77, .34, .122, .142], [0, .83, .4, .108, .126]], { sides: 14, caps: false })
  m.pivot = .6 * scale
  for (const [x, z, part] of [[.11, .25, 'left'], [-.11, .25, 'right'], [.11, -.36, 'right'], [-.11, -.36, 'left']]) m.wrist(part, [], () => {
    const hind = z < 0
    skin().tube([[x, .62, z, .07, .1], [x * 1.05, .34, z + (hind ? -.12 : .01), .042, .05], [x * 1.05, .1, z + (hind ? -.03 : 0), .032, .034]], { sides: 10 })
    skin(pale).tube([[x * 1.05, .1, z + (hind ? -.03 : 0), .036], [x * 1.05, .03, z + (hind ? 0 : .04), .045, .035]], { sides: 8 })
  })
}

const owned = (m, body, seed, fall = .55) => { cloak(m, { left: add(body.shoulders[1], [-.01, -.02, -.09]), right: add(body.shoulders[0], [.01, -.02, -.09]), fall, wide: .25, back: .18, seed }); sash(m, body.hips) }

export const swordsman = (m) => {
  const body = man(m, { hands: [[.33, 1.02, .25], [-.34, 1.2, .26]], elbows: [[1, -.3, -.6], [-1, -.7, -.3]], grips: [[0, 1, 0], [-.3, .75, .55]], tunic: 0x6a6258, trousers: 0x4a3c2e, boots: 0x3f2a1a, sleeves: .5, hem: .58, face: { beard: .7 } })
  mail(m, body.shoulders, { drop: .2 })
  m.wrist('strike', [], () => sword(m, [-.34, 1.2, .26], [-.3, .75, .55], { long: .78 }))
  m.wrist('left', [], () => board(m, [.37, .98, .31], { wide: .54, high: .86, round: .9, field: 0xffffff, rim: palette.iron, boss: palette.iron, ry: .16, curve: .11 }))
  bowlHelmet(m, body.head, { colour: palette.iron, peak: .03 })
  owned(m, body, 7)
}

export const pikeman = (m) => {
  const body = man(m, { feet: [[.14, .3], [-.15, -.24]], hands: [[.1, 1.22, .38], [-.24, 1.04, -.04]], elbows: [[1, -.7, 0], [-1, -.3, -.7]], grips: [[0, .5, 1], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x6d6f6a, trousers: 0x514434, boots: 0x3f2a1a, sleeves: 1, face: { beard: .4 } })
  m.wrist('strike', [], () => spear(m, [-.3, .6, -.66], [.26, 2.3, 1.45], { head: .26, butt: false, metal: palette.steel }))
  kettle(m, add(body.head, [0, .012, 0]))
  mail(m, body.shoulders, { drop: .14 })
  owned(m, body, 12, .48)
}

export const crossbowman = (m) => {
  const body = man(m, { feet: [[.14, .26], [-.14, -.22]], hands: [[.05, 1.22, .5], [-.15, 1.24, .12]], elbows: [[1, -.8, 0], [-1, -.5, -.5]], grips: [[.3, .9, 0], [0, .3, 1]], arms: ['still', 'still'], tunic: 0x6e5640, trousers: 0x544636, boots: 0x3f2a1a, sleeves: 1, face: { beard: .6 } })
  m.paint(palette.wood, 'wood').tube([[-.16, 1.25, -.08, .04, .055], [-.1, 1.27, .18, .034, .042], [.02, 1.29, .74, .028, .034]], { sides: 10 })
  bow(m, [.02, 1.31, .7], { dir: [0, 0, 1], up: [1, 0, -.12], size: .52, recurve: 0, draw: [-.075, 1.31, .36], colour: 0x52483c })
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

const firearm = (m, long, metal) => {
  m.paint(0x5a3c24, 'wood').tube([[-.2, 1.04, -.06, .05, .075], [-.14, 1.14, .12, .032, .042], [.04, 1.26, .46, .028, .03]], { sides: 8 })
  m.paint(metal, 'metal').tube([[-.1, 1.19, .2, .022], [-.1 + .4 * long, 1.19 + .25 * long, .2 + .72 * long, .018]], { sides: 7 })
}

export const musketman = (m) => {
  const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x424b62, trim: 0xc9bda4, trousers: 0xc9bda4, boots: 0x241a12, sleeves: 1, hem: .52, face: { beard: .2 } }), [x, y, z] = body.head
  firearm(m, .95, palette.iron)
  m.paint(0x221a14, 'leather').loft([[x, y + .07, z, .175, .165], [x, y + .095, z, .165, .155], [x, y + .1, z, .1, .11], [x, y + .19, z, .085, .092]], { sides: 3, caps: true, turn: Math.PI / 2 })
  m.paint(0xffffff, 'owner').tube([[x + .09, y + .1, z + .04, .025], [x + .1, y + .24, z - .02, .032], [x + .09, y + .3, z - .1, .006]], { sides: 6 })
  owned(m, body, 15, .42)
}

export const rifleman = (m) => {
  const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x6a6c48, trim: 0x3e4028, trousers: 0x55503a, boots: 0x2a2018, sleeves: 1, hem: .6, sandals: false, face: { beard: 0 } }), [x, y, z] = body.head
  firearm(m, .9, 0x3a3e42)
  m.paint(0x50573f, 'metal').loft([[x, y + .05, z, .135, .145], [x, y + .11, z, .122, .132], [x, y + .165, z, .075, .085], [x, y + .185, z, .012, .012]], { sides: 18 })
  m.paint(palette.leather, 'leather').loft([[0, 1.0, -.19, .13, .085], [0, 1.2, -.22, .15, .1], [0, 1.38, -.18, .11, .075]], { sides: 12 })
  owned(m, body, 17, .36)
}

export const cannon = (m) => {
  for (const x of [-.56, .56]) wheel(m, x, .56, .1, .5)
  beam(m, [-.62, .56, .1], [.62, .56, .1], .06, 0x4a331f)
  for (const x of [-.24, .24]) { beam(m, [x, .72, .5], [x * .8, .56, -.1], .1, 0x6a4a2e); beam(m, [x * .8, .56, -.1], [x * .4, .09, -1.5], .085, 0x6a4a2e) }
  beam(m, [-.14, .1, -1.46], [.14, .1, -1.46], .09, 0x4a331f)
  m.paint(0x8c6a36, 'metal').tube([[0, .8, -.6, .06], [0, .81, -.52, .19], [0, .85, -.1, .2], [0, .88, .12, .17], [0, 1.0, 1.0, .125], [0, 1.02, 1.14, .165], [0, 1.03, 1.2, .15]], { sides: 14 })
  for (const [y, z, r] of [[.83, -.3, .21], [.9, .3, .17], [.96, .75, .14]]) m.paint(0x5e4824, 'metal').tube([[0, y, z, r], [0, y + .012, z + .07, r * .98]], { sides: 14, caps: false })
  m.paint(0x14100c, 'leather').tube([[0, 1.03, 1.19, .085], [0, 1.033, 1.215, .085]], { sides: 12 })
  m.paint(palette.iron, 'metal').ball([0, .8, -.66], .08, .08, .08)
  for (const [x, z] of [[.86, -.7], [1.04, -.66], [.95, -.52]]) m.paint(0x3a3c40, 'metal').ball([x, .1, z], .1, .1, .1)
  m.paint(palette.wood, 'wood').tube([[-.82, .03, .6, .035], [-.7, 1.2, -.3, .03]], { sides: 7 })
  m.paint(0x8a7450, 'cloth').tube([[-.7, 1.2, -.3, .085], [-.68, 1.38, -.44, .085]], { sides: 9 })
  for (const x of [-.34, .34]) m.paint(0xffffff, 'owner').box([x * .9, .84, -.02], .04, .2, .42, .01)
}

export const tank = (m) => {
  const steel = 0x6c6e4c, shade = 0x55573c, dark = 0x2e2d28
  for (const x of [-.62, .62]) {
    const belt = [[-1.12, .12], [-.9, 0], [.9, 0], [1.16, .28], [1.02, .48], [-1.02, .48], [-1.12, .12]]
    m.paint(dark, 'leather').tube(belt.map(([z, y]) => [x, y + .05, z, .1]), { sides: 6, caps: false })
    for (const z of [-.82, -.41, 0, .41, .82]) { m.paint(steel, 'metal').tube([[x - .09, .25, z, .19], [x + .09, .25, z, .19]], { sides: 10 }); m.paint(dark, 'metal').tube([[x - .11, .25, z, .06], [x + .11, .25, z, .06]], { sides: 8 }) }
    m.paint(shade, 'metal').box([x, .57, -.02], .4, .09, 2.3, .03)
  }
  m.paint(steel, 'metal').box([0, .55, -.05], .9, .34, 2.0, .08)
  m.paint(steel, 'metal').loft([[0, .72, -.12, .56, .72], [0, .8, -.12, .58, .74], [0, 1.02, -.16, .44, .56], [0, 1.08, -.16, .3, .4]], { sides: 12 })
  m.paint(shade, 'metal').loft([[.16, 1.06, -.34, .17, .17], [.16, 1.2, -.34, .15, .15], [.16, 1.23, -.34, .06, .06]], { sides: 12 })
  m.paint(shade, 'metal').tube([[0, .9, .45, .17], [0, .9, .66, .13]], { sides: 10 })
  m.tube([[0, .9, .66, .065], [0, .93, 1.82, .058]], { sides: 10 })
  m.tube([[0, .93, 1.76, .095], [0, .935, 2.0, .095]], { sides: 10 })
  for (const x of [-.3, .3]) m.paint(dark, 'metal').box([x, .76, -.92], .22, .1, .26, .02)
  m.paint(dark, 'metal').tube([[-.3, 1.0, -.55, .012], [-.34, 1.9, -.72, .006]], { sides: 4 })
  for (const x of [-.5, .5]) m.paint(0xffffff, 'owner').box([x * 1.02, .9, -.16], .03, .18, .5, .01)
  m.paint(0xffffff, 'owner').box([0, .735, .84], .5, .02, .2, .005)
}
