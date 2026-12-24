import { Mesh, rgb, add, sub, mul, mix, dot, unit, clamp, noise, lerp, smooth } from './kit.js'
import { figure, joint, palette, cloak, spear, bowlHelmet, corinthian, roundShield } from './people.js'
import { board, mantle, bow, quiver, horse, rider, sword, axe, mail, kettle } from './gear.js'

const scale = .107, girth = 1.14, parts = { still: 0, left: 2, right: 3, graze: 4, strike: 10 }, shoulder = .1605, hip = .098
const codes = [255, 236, 248, 239, 242, 233, 96, 128, 255, 255, 0, 255, 208, 255]
const levels = {
  near: { seg: .095, cut: .009, keep: 4, grow: 2, sides: 13, ao: true },
  mid: { seg: .15, cut: .019, keep: 6, grow: 2.2, sides: 9, ao: true },
  far: { seg: .34, cut: .03, keep: 12, grow: 2.6, sides: 5, ao: false },
  herd: { seg: .15, cut: .012, keep: 3, grow: 1.6, sides: 8, ao: true },
  herdFar: { seg: .5, cut: .045, keep: 12, grow: 2, sides: 4, ao: false },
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
    const x = p[2] * scale * girth, y = p[1] * scale, z = -p[0] * scale * girth, pivot = part === 'graze' ? m.graze * scale * girth : part === 'strike' ? shoulder : part === 'left' || part === 'right' ? m.pivot || (y > hip ? shoulder : hip) : 0
    floats.set([x, y, z, part === 'still' ? 0 : part === 'strike' ? pivot : Math.max(0, part === 'graze' ? x - pivot : pivot - y)], at / 4)
    signed.set([n[2] * 127, n[1] * 127, -n[0] * 127, parts[part]].map(Math.round), at + 16)
    const worn = 1 + (noise(p[0] * 23 + p[2] * 11, p[1] * 23 - p[2] * 7) - .5) * .16, foot = k === 5 ? 1 : .86 + .14 * clamp(p[1] / .55)
    for (let j = 0; j < 3; j++) plain[at + 20 + j] = k === 10 ? Math.round(255 * open) : Math.min(255, Math.round(255 * Math.pow(Math.max(0, c[j] * open * open * shade * worn * foot), 1 / 2.2)))
    plain[at + 23] = codes[k]
  }
  return { bytes, count }
}

const relaxed = { feet: [[.14, .1], [-.09, -.03]], hips: [-.045, .945, -.01], chest: [-.012, 1.315, 0] }
const man = (m, { feet = [[.19, .15], [-.17, -.14]], hips = [-.015, .93, -.01], chest = [0, 1.31, 0], hands, elbows, arms: moves = ['left', 'strike'], skin = 0xa86c4a, face, ...look }) => {
  if (m.stance) {
    feet = [[feet[0][0] + .02, feet[1][1] + .05], [feet[1][0] - .02, feet[0][1] - .05]]
    hips = [hips[0] + .025, hips[1] - .012, hips[2]]
    face = { ...face, turn: -.28 }
  }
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
  const body = man(m, { feet: [[.13, .24], [-.15, -.2]], hands: [[.14, 1.34, .46], [-.2, 1.34, .08]], elbows: [[1, -.4, -.1], [-1, .1, -.7]], grips: [[0, 1, 0], [0, 1, 0]], arms: ['still', 'strike'], tunic: 0x76804a, trim: 0x3e4424, trousers: 0x6e5a40, boots: 0x74502f, hem: .66, sleeves: .5, face: { beard: .2 } })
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
    m.wrist('strike', [], () => spear(m, [-.34, .76, -.3], [-.32, 2.2, .86], { head: .34 }))
    bowlHelmet(m, head, { colour: palette.bronze })
    board(m, [.36, 1.14, .2], { wide: .6, high: .66, round: 1, field: 0xffffff, rim: 0xc8ae7c, boss: palette.bronze, ry: 1.2, curve: .1 })
    riderCloak(m, shoulders, 4)
  },
})

export const knight = (m) => mounted(m, {
  coat: 0x57504a, mane: 0x1a1512, hands: [[.16, 1.12, .34], [-.33, 1.18, .22]], spec: { tunic: 0x9aa0a8, trim: 0x565c64, sleeves: 1, boots: 0x6a7078, trousers: 0x7c8288, grips: [[0, 1, 0], [0, .78, .62]] },
  seat: (m, head, shoulders) => {
    m.wrist('strike', [], () => spear(m, [-.34, .7, -.36], [-.32, 2.34, 1.0], { head: .36, wood: 0xcfc4a8, metal: palette.steel }))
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

const solidWheel = (m, x, y, z, r) => {
  for (const s of [-.045, .045]) m.paint(0x8a6238, 'wood').sheet((u, v) => [x + s, y + Math.sin(u * Math.PI * 2 * Math.sign(s)) * r * v, z + Math.cos(u * Math.PI * 2) * r * v], 20, 2)
  m.paint(palette.darkLeather, 'leather').tube(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [x, y + Math.sin(a) * r, z + Math.cos(a) * r, .055, .055] }), { sides: 6, caps: false })
  m.paint(palette.bronze, 'metal').tube([[x - .08, y, z, .07], [x + .08, y, z, .07]], { sides: 10 })
}

export const batteringRam = (m) => {
  for (const x of [-.52, .52]) for (const z of [-.75, .55]) solidWheel(m, x, .3, z, .26)
  for (const x of [-.42, .42]) { beam(m, [x, .34, -1.05], [x, .34, .85], .07, 0x5a3e28); for (const z of [-.95, .75]) beam(m, [x, .34, z], [x * .6, 1.25, z], .065) }
  for (const s of [1, -1]) m.paint(0x8a6a48, 'leather').sheet((u, v) => [s * lerp(.04, .56, v), lerp(1.52, 1.02, v), lerp(-1.05, .85, u)], 10, 4)
  beam(m, [0, 1.52, -1.08], [0, 1.52, .88], .05, 0x4a331f)
  for (const s of [1, -1]) m.paint(0xffffff, 'owner').sheet((u, v) => [s * lerp(.5, .575, v), lerp(1.085, 1.0, v), lerp(-1.05, .85, u)], 10, 2)
  beam(m, [0, .72, -1.0], [0, .72, 1.45], .15, 0x8a6238)
  m.paint(palette.iron, 'metal').tube([[0, .72, 1.4, .175], [0, .72, 1.62, .16], [0, .72, 1.76, .03]], { sides: 10 })
  for (const z of [-.6, .5]) m.paint(palette.darkLeather, 'leather').tube([[0, 1.5, z, .018], [0, .85, z, .018]], { sides: 4 })
}

export const siegeTower = (m) => {
  for (const x of [-.55, .55]) for (const z of [-.45, .45]) solidWheel(m, x, .3, z, .28)
  m.paint(0x5a3e28, 'wood').box([0, .34, 0], 1.0, .14, 1.2, .01)
  m.paint(0x9a7446, 'wood').box([0, .48, 0], .82, 1.36, .82, .01)
  m.paint(0x8a6238, 'wood').box([0, 1.84, 0], .7, .8, .7, .01)
  for (const y of [.48, 1.82]) m.paint(0x4a331f, 'wood').box([0, y, 0], .9, .09, .9, .01)
  for (const y of [.62, 1.2, 2.08]) m.paint(0x17100c, 'leather').box([0, y, y > 2 ? .355 : .415], .16, .22, .015, .004)
  for (const x of [-.3, 0, .3]) for (const z of [-.3, .3]) m.paint(0x8a6238, 'wood').box([x, 2.64, z], .14, .2, .14, .01)
  m.paint(0xffffff, 'owner').sheet((u, v) => [lerp(-.2, .2, u), 2.45 - v * .5, .37 + .015 * Math.sin(u * 6)], 6, 8)
  beam(m, [.05, 2.6, 0], [.05, 3.2, 0], .025)
  m.paint(0xffffff, 'owner').sheet((u, v) => [.07 + u * .34, 3.18 - v * .2, .02 * Math.sin(u * 6)], 6, 4)
}

export const warCart = (m) => {
  draught(m, .3, .72, { coat: 0x8d8376, mane: 0x3a322a, seed: 9 })
  draught(m, -.3, .72, { coat: 0x776a5c, mane: 0x2a241e, seed: 12 })
  beam(m, [0, .6, -.7], [0, 1.1, 1.1], .045)
  beam(m, [-.42, 1.24, 1.0], [.42, 1.24, 1.0], .045, 0x4a331f)
  for (const z of [-.72, -1.42]) { beam(m, [-.68, .38, z], [.68, .38, z], .045, 0x4a331f); for (const x of [-.66, .66]) solidWheel(m, x, .38, z, .34) }
  m.paint(0x8a6540, 'wood').box([0, .62, -1.08], .98, .14, 1.15)
  const front = (u, v) => [lerp(-.5, .5, u), .66 + v * (.6 + .12 * Math.sin(u * Math.PI)), -.5 + .06 * Math.sin(u * Math.PI)]
  m.paint(0xb58a54, 'leather').sheet(front, 12, 6)
  m.paint(0xffffff, 'owner').sheet((u, v) => front(u, .3 + v * .3).map((c, i) => i === 2 ? c + .012 : c), 12, 3)
  for (const x of [-.5, .5]) m.paint(0x8a6540, 'wood').box([x, .86, -1.1], .06, .38, 1.1)
  for (const x of [-.3, -.1]) m.paint(palette.wood, 'wood').tube([[x + .5, .7, -1.55, .018], [x + .55, 2.0, -1.75, .014]], { sides: 5 })
  for (const [at, hands] of [[[.18, .66, -.92], [[.14, 1.12, .42], [-.1, 1.12, .42]]], [[-.2, .66, -1.3], [[.2, 1.1, .2], [-.3, 1.5, .1]]]]) m.at(at, {}, () => {
    figure(m, { ...aboard, hands, tunic: 0xcbb48c, trim: 0x5a4028, face: { beard: .8, skin: 0xa86c4a, hair: 0x14100c } })
    bowlHelmet(m, [0, 1.69, .03], { colour: palette.bronze })
  })
  spear(m, [-.5, 1.5, -1.9], [-.5, 2.6, -.6], { head: .24 })
}

export const cossack = (m) => mounted(m, {
  coat: 0x5a3a22, mane: 0x17100a, hands: [[.16, 1.12, .34], [-.3, 1.46, .28]], spec: { tunic: 0x28376a, trim: 0xc8362c, sleeves: 1, boots: 0x17100c, trousers: 0xb0322a, grips: [[0, 1, 0], [-.1, .9, .4]], face: { beard: .8, long: .3, hair: 0x2a1c10, skin: 0xb27a56 } },
  seat: (m, [x, y, z], shoulders) => {
    m.paint(palette.steel, 'metal').tube([[-.3, 1.5, .3, .02], [-.33, 1.92, .45, .028, .01], [-.35, 2.24, .4, .004]], { sides: 8 })
    m.paint(0x17130f, 'fur').loft([[x, y + .05, z, .128, .14], [x, y + .2, z, .14, .152], [x, y + .235, z, .07, .08]], { sides: 22 })
    m.paint(0xc8362c, 'cloth').tube([[x, y + .2, z - .1, .05, .03], [x + .02, y + .08, z - .2, .025, .012]], { sides: 7 })
    for (const s of [1, -1]) for (let k = 0; k < 4; k++) m.paint(palette.gold, 'metal').tube([[s * (.05 + k * .032), 1.3, .24 - k * .012, .012], [s * (.05 + k * .032), 1.4, .235 - k * .012, .012]], { sides: 5 })
    m.paint(0xffffff, 'owner').loft([[0, 1.04, .07, .29, .2], [0, 1.12, .075, .27, .18]], { sides: 26, caps: false })
    riderCloak(m, shoulders, 16)
  },
})

export const impi = (m) => {
  const body = man(m, { feet: [[.17, .2], [-.18, -.18]], hands: [[.3, 1.08, .24], [-.3, 1.1, .2]], elbows: [[1, -.3, -.6], [-1, -.6, -.5]], grips: [[0, 1, .1], [0, .45, .9]], skin: 0x5a3420, tunic: 0x5a3420, trim: 0xe8e0d0, trousers: 0x5a3420, boots: 0x5a3420, hem: .72, sleeves: 0, sandals: false, face: { beard: .1, hair: 0x0c0806 } }), [x, y, z] = body.head, [hx, hy, hz] = body.hips
  m.wrist('strike', [], () => spear(m, [-.3, .82, -.3], [-.3, 1.62, 1.0], { head: .34, butt: false, metal: palette.steel }))
  m.wrist('left', [], () => m.at([.36, 1.0, .3], { ry: .2 }, () => {
    board(m, [0, 0, 0], { wide: .52, high: 1.22, round: 1, field: 0xece4d2, rim: 0x6a4a30, curve: .1 })
    for (const [bx, by] of [[-.11, .24], [.12, .05], [-.07, -.24], [.08, .36], [.1, -.34]]) m.paint(0x2a1c12, 'fur').ball([bx, by, .012], .075, .09, .016)
    m.paint(0xffffff, 'owner').tube([[0, -.66, .025, .024], [0, .68, .025, .024]], { sides: 6 })
  }))
  m.paint(0x7a4e22, 'fur').tube([[x, y + .055, z, .11, .118], [x, y + .095, z, .104, .11]], { sides: 18, caps: false })
  for (let k = -2; k <= 2; k++) m.paint(0x17100c, 'fur').tube([[x + k * .045, y + .1, z - .03, .026], [x + k * .09, y + .32 - Math.abs(k) * .035, z - .08, .008]], { sides: 5 })
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; m.paint(k % 2 ? 0xe8e0d0 : 0x8a6a48, 'fur').tube([[hx + Math.sin(a) * .15, hy + .09, hz + Math.cos(a) * .12, .03], [hx + Math.sin(a) * .2, hy - .2, hz + Math.cos(a) * .17, .014]], { sides: 4 }) }
  mantle(m, body.shoulders, { fur: 0xd8d0c0, count: 200 })
}

export const redcoat = (m) => {
  const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0xb0231c, trim: 0xf1ede0, trousers: 0xd8d2c2, boots: 0x171310, sleeves: 1, hem: .54, sandals: false, face: { beard: 0 } }), [x, y, z] = body.head
  firearm(m, .95, palette.iron)
  m.paint(0x17130f, 'leather').loft([[x, y + .065, z, .112, .118], [x, y + .27, z, .122, .128], [x, y + .285, z, .02, .02]], { sides: 18 })
  m.paint(palette.gold, 'metal').tube([[x, y + .12, z + .122, .034, .012], [x, y + .17, z + .128, .03, .012]], { sides: 8 })
  m.paint(0xf1ede0, 'cloth').tube([[x, y + .28, z + .07, .022], [x, y + .37, z + .07, .032], [x, y + .41, z + .06, .008]], { sides: 7 })
  for (const s of [1, -1]) m.paint(0xf4f0e4, 'leather').tube([[s * .13, 1.45, .1, .022, .012], [0, 1.27, .162, .022, .012], [-s * .14, 1.07, .11, .022, .012]], { sides: 5 })
  owned(m, body, 25, .18)
}

export const hwacha = (m) => {
  for (const x of [-.56, .56]) wheel(m, x, .46, -.1, .42)
  beam(m, [-.6, .46, -.1], [.6, .46, -.1], .055, 0x4a331f)
  for (const x of [-.3, .3]) beam(m, [x, .62, .5], [x * 1.05, .55, -1.5], .05)
  m.at([0, .88, 0], { rx: -.24 }, () => {
    m.paint(0x8a5a32, 'wood').box([0, -.25, 0], .9, .5, .72, .02)
    for (const x of [-.47, .47]) m.paint(0xffffff, 'owner').box([x, -.17, 0], .05, .34, .56, .01)
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      const px = -.34 + i * .136, py = -.16 + j * .11
      m.paint(0x17100c, 'leather').ball([px, py, .362], .042, .042, .012)
      m.paint(0xd8c79c, 'wood').tube([[px, py, .34, .012], [px, py, .66, .012]], { sides: 4 })
      m.paint(j % 2 ? 0xc8362c : palette.steel, 'metal').tube([[px, py, .66, .03], [px, py, .76, .002]], { sides: 5 })
    }
  })
  for (const [at, ry] of [[[.34, 0, -1.55], 0], [[-.82, 0, -.55], .7]]) m.at(at, { ry }, () => {
    figure(m, { ...aboard, stout: 1.36, sandals: true, hands: [[.14, 1.1, .42], [-.12, 1.04, .4]], tunic: 0xe6e0d0, trim: 0x2f4a6e, hem: .4, face: { beard: .5, skin: 0xb8845c, hair: 0x0e0a08 } })
    m.paint(0x17130f, 'leather').loft([[0, 1.72, .03, .2, .2], [0, 1.74, .03, .095, .1], [0, 1.86, .03, .07, .075], [0, 1.87, .03, .01, .01]], { sides: 18 })
  })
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

const beastLegs = (m, { x, front, back, top, high, low, coat, hoof = 0x1d1712, sock }) => {
  m.pivot = top * scale
  for (const [side, z, fore] of [[1, front, true], [-1, front, true], [1, back, false], [-1, back, false]]) {
    m.wrist((side > 0) === fore ? 'left' : 'right', [], () => {
      const knee = [side * x, top * .48, z + (fore ? .02 : -.11)]
      m.paint(coat, 'leather').tube([[side * x * .82, top + high, z, high * 1.25, high * 1.6], [side * x, top * .76, z + (fore ? 0 : -.04), high, high * 1.12], [...knee, low * 1.12]], { sides: 7 })
      m.paint(sock ?? coat, 'leather').tube([[...knee, low * 1.12], [side * x, .11, z + (fore ? 0 : -.05), low * .92]], { sides: 6, caps: false })
      m.paint(hoof, 'leather').tube([[side * x, .11, z + (fore ? 0 : -.05), low * 1.02], [side * x, .02, z + (fore ? .025 : -.02), low * 1.3]], { sides: 6 })
    })
  }
}
const eyes = (m, x, y, z, r = .024) => { for (const s of [1, -1]) m.paint(0x120c08, 'leather').ball([s * x, y, z], r, r, r, { sides: 5, rings: 3 }) }
const beastHead = (m, neck, inner) => { m.graze = neck; m.wrist('graze', [], inner) }

const ox = (m, { coat, patch, face, seed }) => {
  const hide = rgb(coat), other = rgb(patch), tint = (p) => noise(p[0] * 2.3 + seed, p[2] * 2.6 + p[1] * 1.7) > .56 ? other : hide
  m.paint(coat, 'leather').tube([[0, 1.08, -.86, .2, .24], [0, 1.06, -.62, .37, .38], [0, .98, -.2, .39, .39], [0, 1.0, .22, .38, .4], [0, 1.08, .55, .34, .42], [0, 1.1, .76, .2, .28]], { sides: 11, colour: tint })
  m.paint(0xd99c8e, 'skin').ball([0, .64, -.42], .17, .13, .2)
  beastLegs(m, { x: .25, front: .48, back: -.55, top: .72, high: .12, low: .075, coat, sock: patch })
  m.paint(coat, 'leather').tube([[0, 1.3, -.92, .05], [0, .95, -1.08, .03], [0, .55, -1.08, .028]], { sides: 5 })
  m.paint(0x241a12, 'leather').tube([[0, .57, -1.08, .03], [0, .4, -1.08, .08], [0, .24, -1.07, .012]], { sides: 6 })
  beastHead(m, .62, () => {
    m.paint(coat, 'leather').tube([[0, 1.12, .62, .25, .34], [0, 1.27, .92, .18, .24], [0, 1.36, 1.06, .16, .19]], { sides: 9, colour: tint })
    m.paint(face, 'leather').tube([[0, 1.45, 1.02, .19, .17], [0, 1.33, 1.2, .175, .15], [0, 1.14, 1.34, .13, .12]], { sides: 9 })
    m.paint(0xd9a592, 'skin').tube([[0, 1.14, 1.34, .14, .125], [0, 1.04, 1.4, .145, .12]], { sides: 9 })
    eyes(m, .165, 1.37, 1.17, .032)
    for (const s of [1, -1]) {
      m.paint(0xece2c6, 'wood').tube([[s * .1, 1.57, 1.0, .05], [s * .3, 1.63, 1.01, .036], [s * .36, 1.8, 1.07, .014]], { sides: 6 })
      m.paint(coat, 'leather').tube([[s * .15, 1.46, .98, .04], [s * .31, 1.43, .97, .075, .03], [s * .42, 1.4, .97, .012]], { sides: 6 })
    }
  })
}
export const cow = (m) => ox(m, { coat: 0x8a4a2a, patch: 0xe9e0cf, face: 0xe9e0cf, seed: 1.3 })
export const cowPied = (m) => ox(m, { coat: 0x26211f, patch: 0xf1ece0, face: 0x26211f, seed: 4.7 })

const steed = (m, { coat, mane, sock, blaze }) => {
  const c = rgb(coat)
  m.paint(coat, 'leather').tube([[0, 1.28, -.8, .14, .17], [0, 1.3, -.6, .29, .31], [0, 1.18, -.2, .26, .29], [0, 1.18, .2, .27, .31], [0, 1.24, .5, .25, .35], [0, 1.22, .72, .12, .18]], { sides: 11, colour: (p) => mul(c, .84 + .3 * noise(p[0] * 7 + p[2] * 4, p[1] * 7)) })
  beastLegs(m, { x: .17, front: .5, back: -.56, top: .96, high: .11, low: .062, coat, sock })
  m.paint(mane, 'hair').tube([[0, 1.45, -.82, .07], [0, 1.2, -1.04, .13, .1], [0, .74, -1.08, .08, .06], [0, .5, -1.04, .012]], { sides: 7 })
  beastHead(m, .5, () => {
    m.paint(coat, 'leather').tube([[0, 1.3, .5, .19, .3], [0, 1.66, .8, .12, .2], [0, 1.92, .98, .09, .13]], { sides: 9 })
    m.paint(mane, 'hair').tube([[0, 1.99, 1.0, .05], [0, 1.84, .78, .065, .11], [0, 1.6, .56, .06, .11], [0, 1.48, .38, .02]], { sides: 6 })
    m.paint(coat, 'leather').tube([[0, 1.95, .95, .11, .13], [0, 1.8, 1.14, .115, .12], [0, 1.6, 1.3, .072, .08], [0, 1.52, 1.36, .082, .085]], { sides: 9, colour: (p, u) => mix(c, mul(c, .4), smooth(.55, .9, u)) })
    if (blaze) m.paint(0xeee8da, 'leather').tube([[0, 2.01, 1.04, .03, .02], [0, 1.83, 1.24, .055, .02], [0, 1.64, 1.36, .025, .015]], { sides: 5 })
    eyes(m, .11, 1.87, 1.09)
    for (const s of [1, -1]) m.paint(coat, 'leather').tube([[s * .06, 2.01, .94, .042, .026], [s * .085, 2.11, .93, .03, .018], [s * .095, 2.2, .95, .004]], { sides: 5 })
  })
}
export const mare = (m) => steed(m, { coat: 0x9a5a2c, mane: 0x1c130d, sock: 0x241a14, blaze: true })
export const grey = (m) => steed(m, { coat: 0xd6d0c4, mane: 0x6e675e, sock: 0x8b847a })

const cervid = (m, antlers) => {
  const coat = antlers ? 0x9c5f2e : 0xb5743c, c = rgb(coat), cream = rgb(0xf0e4c8)
  m.paint(coat, 'leather').tube([[0, 1.12, -.66, .1, .13], [0, 1.12, -.5, .22, .25], [0, 1.03, -.14, .21, .23], [0, 1.06, .18, .22, .25], [0, 1.12, .44, .2, .27], [0, 1.12, .6, .1, .14]], { sides: 11, colour: (p) => p[1] < .9 ? mix(c, cream, .7) : mul(c, .86 + .28 * noise(p[0] * 9, p[2] * 9)) })
  m.paint(0xf4ecd8, 'leather').ball([0, 1.16, -.66], .14, .17, .09)
  m.paint(coat, 'leather').tube([[0, 1.3, -.68, .05], [0, 1.18, -.8, .045], [0, 1.08, -.8, .012]], { sides: 5 })
  beastLegs(m, { x: .14, front: .4, back: -.46, top: .86, high: .085, low: .045, coat, sock: 0x7a4c2a })
  beastHead(m, .42, () => {
    m.paint(coat, 'leather').tube([[0, 1.16, .42, .15, .23], [0, 1.45, .66, .09, .135], [0, 1.68, .76, .085, .1]], { sides: 9 })
    m.paint(coat, 'leather').tube([[0, 1.73, .73, .11, .115], [0, 1.67, .9, .095, .095], [0, 1.58, 1.05, .055, .058]], { sides: 9, colour: (p, u) => mix(c, cream, smooth(.55, .9, u)) })
    m.paint(0x1a110c, 'leather').ball([0, 1.58, 1.09], .046, .04, .04, { sides: 6, rings: 4 })
    eyes(m, .095, 1.73, .86)
    for (const s of [1, -1]) {
      m.paint(coat, 'leather').tube([[s * .07, 1.77, .72, .03], [s * .19, 1.86, .68, .072, .025], [s * .27, 1.94, .66, .006]], { sides: 6 })
      if (!antlers) continue
      m.paint(0xe3cf9e, 'wood')
      m.tube([[s * .05, 1.8, .76, .04], [s * .17, 2.07, .66, .034], [s * .32, 2.27, .66, .028], [s * .34, 2.48, .76, .012]], { sides: 5 })
      m.tube([[s * .15, 2.02, .68, .028], [s * .2, 2.13, .86, .012]], { sides: 5 })
      m.tube([[s * .29, 2.23, .66, .027], [s * .46, 2.37, .6, .012]], { sides: 5 })
    }
  })
}
export const stag = (m) => cervid(m, true)
export const hind = (m) => cervid(m, false)

export const ewe = (m) => {
  const curl = (a, t) => 1 + .1 * Math.sin(a * 5 + t * 29) * Math.sin(t * 17 + a)
  m.paint(0xeee6d2, 'cloth').tube([[0, .72, -.5, .2, .22], [0, .74, -.36, .35, .33], [0, .71, 0, .37, .34], [0, .74, .28, .34, .33], [0, .78, .46, .2, .22]], { sides: 12, mod: curl })
  for (const [x, y, z, r] of [[.16, .98, -.26, .17], [-.15, .99, -.05, .18], [.12, 1.0, .2, .17], [-.12, .96, -.36, .15], [0, .86, -.52, .14]]) m.paint(0xf6f0de, 'cloth').ball([x, y, z], r, r * .8, r, { sides: 7, rings: 5 })
  beastLegs(m, { x: .18, front: .27, back: -.27, top: .46, high: .065, low: .048, coat: 0x2e2620 })
  beastHead(m, .34, () => {
    m.paint(0x342b24, 'leather').tube([[0, .84, .36, .14, .18], [0, 1.0, .56, .1, .12]], { sides: 7 })
    m.paint(0x342b24, 'leather').tube([[0, 1.08, .54, .12, .12], [0, .99, .72, .1, .09], [0, .86, .84, .06, .058]], { sides: 8 })
    m.paint(0xf6f0de, 'cloth').ball([0, 1.16, .53], .12, .085, .11, { sides: 7, rings: 5 })
    eyes(m, .105, 1.04, .68, .022)
    for (const s of [1, -1]) m.paint(0x342b24, 'leather').tube([[s * .09, 1.07, .54, .03], [s * .22, 1.04, .53, .062, .025], [s * .3, .99, .53, .008]], { sides: 6 })
  })
}

export const manAtArms = (m) => {
  const body = man(m, { hands: [[.3, 1.0, .28], [-.33, 1.34, .2]], elbows: [[1, -.3, -.6], [-1, -.7, -.3]], grips: [[0, 1, 0], [-.15, .95, .25]], tunic: 0x9aa0a8, trim: 0x565c64, trousers: 0x7c8288, boots: 0x6a7078, sleeves: 1, hem: .56, face: { beard: .4 } })
  mail(m, body.shoulders, { drop: .24 })
  m.wrist('strike', [], () => sword(m, [-.33, 1.34, .2], [-.15, .95, .25], { long: .9 }))
  m.wrist('left', [], () => board(m, [.34, 1.0, .33], { wide: .46, high: .7, round: .3, field: 0xffffff, rim: palette.steel, boss: palette.steel, ry: .12, curve: .1 }))
  kettle(m, add(body.head, [0, .012, 0]))
  m.paint(0xffffff, 'owner').sheet((u, v) => [(u - .5) * (.26 + .1 * v), 1.34 - v * .7, .15 + .02 * Math.sin(u * 8) * v], 10, 12)
  owned(m, body, 21, .5)
}

export const skirmisher = (m) => {
  const body = man(m, { feet: [[.14, .24], [-.15, -.2]], hands: [[.14, 1.3, .44], [-.18, 1.3, .1]], elbows: [[1, -.4, -.1], [-1, .1, -.7]], grips: [[0, 1, 0], [0, 1, 0]], arms: ['still', 'strike'], tunic: 0x7a6a44, trim: 0x46381f, trousers: 0x5a4a34, boots: 0x6e4a2c, hem: .66, sleeves: .35, face: { beard: .2 } }), [x, y, z] = body.head
  bow(m, [.14, 1.3, .44], { dir: [-.15, 0, 1], size: .66 })
  quiver(m, [.02, 1.0, -.17], [-.2, 1.48, -.17])
  m.paint(0x5a4a2c, 'leather').loft([[x, y + .06, z - .005, .108, .12], [x, y + .11, z - .015, .09, .1], [x, y + .16, z - .02, .02, .02]], { sides: 18 })
  m.paint(0xffffff, 'owner').tube([[x + .07, y + .1, z - .03, .012], [x + .11, y + .22, z - .1, .02], [x + .13, y + .28, z - .2, .003]], { sides: 6 })
  sash(m, body.hips)
}

export const infantry = (m) => {
  const body = man(m, { feet: [[.14, .22], [-.16, -.2]], hands: [[.02, 1.25, .43], [-.18, 1.08, .06]], elbows: [[1, -.8, 0], [-1, -.4, -.6]], grips: [[0, 1, .3], [0, .5, 1]], arms: ['still', 'still'], tunic: 0x66643f, trim: 0x4a482c, trousers: 0x66643f, boots: 0x2a2018, sleeves: 1, hem: .7 }), [x, y, z] = body.head
  firearm(m, .82, 0x2a2e32)
  m.paint(0x4a5236, 'metal').loft([[x, y + .045, z, .14, .152], [x, y + .085, z, .128, .14], [x, y + .15, z, .09, .1], [x, y + .175, z, .02, .02]], { sides: 18 })
  m.paint(0x5a5238, 'cloth').loft([[0, 1.02, -.18, .14, .09], [0, 1.24, -.22, .16, .11], [0, 1.4, -.17, .12, .08]], { sides: 12 })
  m.paint(0xffffff, 'owner').box([.2, 1.36, 0], .03, .1, .12, .01)
  owned(m, body, 23, .2)
}

export const courser = (m) => mounted(m, {
  coat: 0xa06a3c, mane: 0x3a2410, hands: [[.14, 1.1, .34], [-.3, 1.3, .22]], spec: { tunic: 0x7a6a44, trim: 0x46381f, sleeves: .8, trousers: 0x5a4a34, grips: [[0, 1, 0], [-.1, .9, .45]] },
  seat: (m, [x, y, z], shoulders) => {
    spear(m, [-.31, 1.0, -.2], [-.31, 2.1, .7], { head: .2, metal: palette.steel })
    m.paint(0x5a4028, 'leather').loft([[x, y + .04, z, .105, .118], [x, y + .12, z, .085, .095], [x, y + .17, z - .03, .02, .02]], { sides: 18 })
    m.paint(0xffffff, 'owner').tube([[x, y + .15, z - .02, .016], [x, y + .28, z - .1, .03], [x, y + .26, z - .24, .004]], { sides: 6 })
    riderCloak(m, shoulders, 9)
  },
})

export const cuirassier = (m) => mounted(m, {
  coat: 0x2e241e, mane: 0x0e0a08, hands: [[.14, 1.12, .34], [-.3, 1.5, .26]], spec: { tunic: 0x2e3f66, trim: 0xd0a648, sleeves: 1, boots: 0x1a140e, trousers: 0xd8d0bc, grips: [[0, 1, 0], [-.05, .95, .3]] },
  seat: (m, [x, y, z], shoulders) => {
    sword(m, [-.3, 1.5, .26], [-.05, .95, .3], { long: .95 })
    m.paint(palette.steel, 'metal').loft([[0, 1.02, .085, .17, .13], [0, 1.24, .1, .185, .15], [0, 1.44, .08, .15, .11]], { sides: 22 })
    m.paint(palette.steel, 'metal').loft([[x, y + .05, z, .108, .122], [x, y + .13, z, .09, .1], [x, y + .18, z, .02, .02]], { sides: 20 })
    m.paint(0xffffff, 'owner').tube([[x, y + .17, z, .02], [x, y + .28, z - .06, .045], [x, y + .2, z - .26, .012]], { sides: 8 })
    riderCloak(m, shoulders, 14)
  },
})

export const trebuchet = (m) => {
  for (const x of [-.55, .55]) { beam(m, [x, .1, -1.3], [x, .1, 1.3], .1, 0x6a4a2e); beam(m, [x, .1, -.8], [x * .55, 2.05, 0], .09); beam(m, [x, .1, .8], [x * .55, 2.05, 0], .09); beam(m, [x * .9, .62, -.6], [x * .9, .62, .6], .055, 0x6a4a2e) }
  for (const z of [-1.2, 0, 1.2]) beam(m, [-.62, .14, z], [.62, .14, z], .08, 0x4a331f)
  beam(m, [-.4, 2.05, 0], [.4, 2.05, 0], .085, 0x3f2c1a)
  beam(m, [0, 2.45, .62], [0, 1.02, -1.62], .1, 0x9a7446)
  beam(m, [-.24, 2.45, .62], [.24, 2.45, .62], .045, 0x3f2c1a)
  for (const x of [-.22, .22]) m.paint(0x3a3c40, 'metal').tube([[x, 2.45, .62, .018], [x, 1.9, .66, .018]], { sides: 5 })
  m.paint(0x6a4a2e, 'wood').box([0, 1.2, .66], .62, .7, .52)
  m.paint(palette.iron, 'metal'); for (const y of [1.34, 1.72]) m.box([0, y, .66], .66, .06, .56)
  m.paint(0x8a7450, 'cloth').tube([[0, 1.02, -1.62, .014], [0, .5, -1.25, .014], [0, .26, -.6, .014]], { sides: 5 })
  m.paint(palette.darkLeather, 'leather').ball([0, .27, -.55], .2, .08, .2)
  m.paint(0x928a7c, 'stone').ball([0, .42, -.55], .17, .16, .17)
  for (const [x, z] of [[.85, -.9], [.98, -.62], [.82, -.55]]) m.ball([x, .14, z], .15, .14, .15)
  m.paint(0xffffff, 'owner').sheet((u, v) => [0, 2.95 - v * .34 - .02 * Math.sin(u * 7), .02 - u * .55], 10, 6)
  beam(m, [0, 2.05, 0], [0, 3.0, .02], .028)
}

export const bombard = (m) => {
  for (const x of [-.34, .34]) beam(m, [x, .14, -1.1], [x, .14, 1.0], .11, 0x6a4a2e)
  for (const z of [-.95, -.2, .75]) beam(m, [-.44, .16, z], [.44, .16, z], .085, 0x4a331f)
  m.paint(0x4a4c52, 'metal').tube([[0, .5, -.95, .2], [0, .52, -.5, .26], [0, .54, -.4, .2], [0, .66, .85, .31], [0, .68, 1.0, .34], [0, .69, 1.08, .3]], { sides: 16 })
  for (const [y, z, r] of [[.56, -.2, .245], [.6, .2, .27], [.64, .6, .3]]) m.paint(0x8c6a36, 'metal').tube([[0, y, z, r], [0, y + .01, z + .09, r * 1.02]], { sides: 16, caps: false })
  m.paint(0x100c0a, 'matte').tube([[0, .69, 1.07, .21], [0, .692, 1.1, .21]], { sides: 14 })
  beam(m, [-.4, .1, -1.15], [.4, .1, -1.15], .12, 0x4a331f)
  m.paint(0x9a9288, 'stone'); for (const [x, y, z] of [[.75, .16, -.5], [.75, .16, -.14], [.72, .16, .22], [.74, .42, -.3]]) m.ball([x, y, z], .17, .16, .17)
  for (const x of [-.47, .47]) m.paint(0xffffff, 'owner').box([x, .3, .1], .03, .16, .8, .01)
}

const track = (m, x, z, long, r) => {
  m.paint(0x24262a, 'metal').tube([[x, r, z - long / 2, .02, .02], [x, r, z - long / 2 + .12, .16, r], [x, r, z + long / 2 - .12, .16, r], [x, r, z + long / 2, .02, .02]], { sides: 10 })
  for (let i = 0; i < 5; i++) m.paint(0x54585e, 'metal').tube([[x + Math.sign(x) * .1, r * .9, z - long / 2 + .2 + i * (long - .4) / 4, r * .55], [x + Math.sign(x) * .17, r * .9, z - long / 2 + .2 + i * (long - .4) / 4, r * .5]], { sides: 10 })
}
const khaki = 0x6a6c48, shadow = 0x3a3e34

export const machineGun = (m) => {
  for (const [x, z] of [[-.34, .26], [.34, .26], [0, -.5]]) m.paint(0x2c2e30, 'metal').tube([[x, .03, z, .03], [0, .5, 0, .03]], { sides: 7 })
  m.paint(0x3a3c40, 'metal').box([0, .5, -.08], .16, .18, .48, .02)
  m.tube([[0, .62, .14, .07], [0, .62, .8, .065], [0, .62, .82, .03], [0, .62, 1.02, .028]], { sides: 12 })
  m.paint(0x8c6a36, 'metal').box([.14, .48, -.06], .12, .16, .2, .015)
  m.paint(0x55503a, 'cloth'); for (const [x, y, z] of [[-.5, .1, .5], [-.2, .1, .66], [.14, .1, .68], [.46, .1, .54], [-.34, .26, .6], [0, .26, .68], [.32, .26, .62]]) m.ball([x, y, z], .22, .1, .14)
  m.paint(0xffffff, 'owner').box([0, .29, .82], .34, .09, .02, .005)
}

export const helicopter = (m) => {
  const y = 1.9
  m.paint(khaki, 'metal').tube([[0, y - .06, .9, .05], [0, y, .6, .28, .26], [0, y + .05, .1, .34, .36], [0, y + .05, -.45, .25, .3], [0, y + .12, -.9, .1, .12], [0, y + .2, -1.9, .06]], { sides: 16 })
  m.paint(0x9cc4d8, 'metal').ball([0, y + .1, .56], .22, .18, .26)
  m.paint(shadow, 'metal').tube([[0, y + .38, -.05, .09], [0, y + .56, -.05, .045]], { sides: 10 })
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .5, c = Math.cos(a), sn = Math.sin(a); m.paint(0x23262a, 'metal').tube([[0, y + .57, -.05, .02], [c * .2, y + .57, -.05 + sn * .2, .07, .008], [c * 1.45, y + .55, -.05 + sn * 1.45, .065, .006]], { sides: 6 }) }
  m.paint(khaki, 'metal').sheet((u, v) => [0, y + .16 + v * .42, -1.9 + u * .2 - v * .14], 4, 6, { two: .02 })
  for (const a of [.3, 1.87]) m.paint(0x23262a, 'metal').tube([[.07, y + .22 - Math.cos(a) * .24, -1.86 - Math.sin(a) * .24, .016], [.07, y + .22 + Math.cos(a) * .24, -1.86 + Math.sin(a) * .24, .016]], { sides: 5 })
  for (const x of [-.34, .34]) { m.paint(shadow, 'metal').tube([[x, y - .5, -.55, .03], [x, y - .5, .55, .03], [x, y - .42, .68, .025]], { sides: 7 }); for (const z of [-.3, .3]) m.tube([[x, y - .5, z, .022], [x * .5, y - .2, z, .022]], { sides: 6 }) }
  for (const x of [-.5, .5]) m.paint(shadow, 'metal').tube([[x, y - .1, -.25, .08], [x, y - .1, .3, .08], [x, y - .1, .4, .02]], { sides: 10 })
  m.paint(0xffffff, 'owner'); for (const x of [-.31, .31]) m.box([x, y - .02, -.2], .03, .14, .42, .01)
}

export const carrier = (m) => {
  for (const x of [-.56, .56]) track(m, x, 0, 2.0, .24)
  m.paint(khaki, 'metal').box([0, .56, -.12], 1.0, .48, 1.55, .04)
  m.at([0, .56, .74], { rx: .55 }, () => m.box([0, 0, 0], .96, .3, .5, .04))
  m.box([0, .98, -.36], .86, .36, .98, .05)
  m.paint(shadow, 'metal').box([0, 1.18, -.62], .5, .05, .34, .015)
  m.box([0, 1.26, .0], .34, .2, .36, .04).tube([[0, 1.28, .14, .045], [0, 1.3, .92, .03]], { sides: 8 })
  m.paint(0x14181c, 'metal'); for (const x of [-.44, .44]) for (let k = 0; k < 3; k++) m.box([x, 1.0, -.68 + k * .3], .02, .07, .16, .004)
  m.paint(0xffffff, 'owner'); for (const x of [-.51, .51]) m.box([x, .66, -.12], .02, .2, .8, .006)
}

export const howitzer = (m) => {
  for (const x of [-.52, .52]) { m.paint(0x1b1c1e, 'leather').tube([[x * .9, .34, 0, .34], [x * 1.12, .34, 0, .34]], { sides: 16 }); m.paint(khaki, 'metal').tube([[x * 1.13, .34, 0, .16], [x * 1.16, .34, 0, .16]], { sides: 10 }) }
  m.paint(shadow, 'metal').box([0, .34, 0], .9, .12, .16, .02)
  for (const x of [-.14, .14]) m.tube([[x, .34, -.1, .055], [x * 3, .05, -1.35, .05]], { sides: 8 })
  m.paint(khaki, 'metal').box([0, .72, .14], .96, .52, .07, .02)
  m.tube([[0, .62, -.5, .14], [0, .78, .3, .12], [0, 1.06, 1.55, .075], [0, 1.08, 1.66, .1]], { sides: 12 })
  m.paint(0xffffff, 'owner'); for (const x of [-.3, .3]) m.box([x, .78, .18], .2, .14, .012, .004)
}

const wheels = (m, spots, r) => { for (const x of [-.46, .46]) for (const z of spots) m.paint(0x1b1c1e, 'leather').tube([[x * .86, r, z, r], [x * 1.1, r, z, r]], { sides: 14 }) }
const cab = (m, colour) => { m.paint(shadow, 'metal').box([0, .36, -.05], .72, .14, 1.95, .02); m.paint(colour, 'metal').box([0, .5, .68], .78, .46, .55, .09); m.paint(0x9cc4d8, 'metal').box([0, .76, .93], .6, .18, .07, .02); wheels(m, [-.72, .7], .24) }
const covered = (m, cloth) => { m.paint(cloth, 'cloth').tube([[0, .66, -.98, .4, .34], [0, .68, -.9, .46, .44], [0, .68, .28, .46, .44], [0, .66, .36, .4, .34]], { sides: 12 }) }

export const supplyTruck = (m) => {
  cab(m, khaki); covered(m, 0x8a8463)
  m.paint(0xffffff, 'owner').box([0, .72, -.3], .96, .16, .5, .02)
  for (const x of [-.18, .18]) m.paint(0x7a5636, 'wood').box([x, .42, -1.12], .28, .26, .26, .02)
}

export const ambulance = (m) => {
  cab(m, 0xd8d4c4); covered(m, 0xf2efe4)
  for (const x of [-.47, .47]) { m.paint(0xb5322c, 'cloth').box([x, .74, -.3], .02, .12, .38, .004); m.paint(0xb5322c, 'cloth').box([x, .74, -.3], .022, .38, .12, .004) }
  m.paint(0xb5322c, 'cloth').box([0, 1.14, -.3], .36, .02, .11, .004); m.paint(0xb5322c, 'cloth').box([0, 1.142, -.3], .11, .022, .36, .004)
  m.paint(0xffffff, 'owner').box([0, .5, -1.02], .6, .16, .04, .005)
}

export const aaGun = (m) => {
  for (const [x, z] of [[-.55, .4], [.55, .4], [-.55, -.4], [.55, -.4]]) m.paint(shadow, 'metal').tube([[x, .04, z, .06], [0, .34, 0, .08]], { sides: 7 })
  m.paint(khaki, 'metal').tube([[0, .3, 0, .26], [0, .6, 0, .2]], { sides: 12 })
  for (const x of [-.13, .13]) { m.paint(0x3a3c40, 'metal').tube([[x, .66, -.2, .07], [x, .94, .22, .055], [x, 1.62, 1.2, .034]], { sides: 9 }); m.paint(0x2c2e30, 'metal').box([x, .66, -.14], .16, .2, .36, .02) }
  m.paint(0xffffff, 'owner').box([0, .52, .3], .5, .26, .04, .005)
}

export const samTruck = (m) => {
  cab(m, khaki)
  m.paint(shadow, 'metal').tube([[0, .42, -.45, .2], [0, .68, -.45, .14]], { sides: 10 })
  for (const x of [-.27, -.09, .09, .27]) { m.paint(0xd9d6cb, 'metal').tube([[x, .62, -.95, .07], [x, 1.24, .14, .07], [x, 1.38, .39, .004]], { sides: 9 }); m.paint(0xb5322c, 'metal').tube([[x, 1.2, .07, .074], [x, 1.26, .175, .074]], { sides: 9 }) }
  m.paint(0xffffff, 'owner').box([0, .5, -1.06], .62, .14, .04, .005)
}

export const balloon = (m) => {
  m.paint(0xc9bfa2, 'cloth').ball([0, 2.15, 0], .55, .66, .55)
  m.paint(0xffffff, 'owner').tube([[0, 2.04, 0, .56], [0, 2.26, 0, .56]], { sides: 20, caps: false })
  for (const [x, z] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) m.paint(0x3a2a1a, 'leather').tube([[x, 1.3, z, .012], [x * 2.2, 1.8, z * 2.2, .012]], { sides: 4 })
  m.paint(0x7a5636, 'wood').box([0, 1.18, 0], .42, .28, .42, .04)
  m.paint(0x3a2a1a, 'leather').tube([[0, 1.06, 0, .014], [0, .2, -.5, .014]], { sides: 4 })
  m.paint(shadow, 'metal').box([0, .14, -.5], .3, .26, .3, .03)
}

export const drone = (m) => {
  const y = 1.55
  m.paint(0xb8bcc2, 'metal').ball([0, y, 0], .24, .14, .34)
  m.paint(0x22252a, 'metal').ball([0, y - .12, .18], .09, .09, .09)
  for (const [x, z] of [[-.55, -.45], [.55, -.45], [-.55, .45], [.55, .45]]) { m.paint(0x3a3c40, 'metal').tube([[0, y, 0, .035], [x, y + .06, z, .03]], { sides: 6 }); m.paint(0x54585e, 'metal').tube([[x, y + .1, z, .27], [x, y + .115, z, .27]], { sides: 14 }) }
  m.paint(0xffffff, 'owner').box([0, y + .14, -.08], .3, .03, .3, .008)
  m.paint(shadow, 'metal').box([0, .16, -.7], .42, .3, .3, .03); m.paint(0x2c2e30, 'metal').tube([[0, .3, -.7, .012], [0, .8, -.7, .008]], { sides: 5 })
}

export const rocketTruck = (m) => {
  for (const x of [-.46, .46]) for (const z of [-.75, -.25, .72]) m.paint(0x1b1c1e, 'leather').tube([[x * .86, .24, z, .24], [x * 1.1, .24, z, .24]], { sides: 14 })
  m.paint(shadow, 'metal').box([0, .36, -.05], .72, .14, 1.95, .02)
  m.paint(khaki, 'metal').box([0, .5, .68], .78, .46, .55, .09)
  m.paint(0x9cc4d8, 'metal').box([0, .76, .955], .62, .16, .02, .004)
  m.at([0, .86, -.42], { rx: -.38 }, () => {
    m.paint(khaki, 'metal').box([0, -.14, 0], .76, .38, 1.15, .04)
    m.paint(0x0f1012, 'matte'); for (let i = -2; i <= 2; i++) for (const y of [-.02, .13]) m.tube([[i * .13, y, .56, .052], [i * .13, y, .59, .052]], { sides: 8 })
    m.paint(0xffffff, 'owner'); for (const x of [-.39, .39]) m.box([x, -.06, -.1], .02, .2, .5, .006)
  })
}

export const bomber = (m) => {
  const y = 2.1, half = 1.7
  m.paint(0x34383f, 'metal').sheet((u, v) => { const x = (u - .5) * 2 * half, k = Math.abs(x) / half, saw = Math.abs(Math.sin(k * Math.PI * 2.5)) * .28; return [x, y + .09 * (1 - k) * Math.sin(v * Math.PI), lerp(.95 - k * 1.25, -.15 - k * .72 - saw * (1 - k * .5), v)] }, 40, 8, { two: .03 })
  m.paint(0x2a2e34, 'metal').ball([0, y + .06, .28], .26, .15, .55)
  m.paint(0x9cc4d8, 'metal').ball([0, y + .15, .56], .11, .06, .16)
  m.paint(0xffffff, 'owner'); for (const x of [-.85, .85]) m.box([x, y + .03, -.12], .28, .04, .1, .01)
}

export const robot = (m) => {
  const steel = 0x5f6672
  for (const x of [-.55, .55]) {
    m.paint(shadow, 'metal').box([x, 0, .06], .5, .22, .72, .06)
    m.paint(steel, 'metal').tube([[x, .2, 0, .17], [x * .95, .9, .16, .21], [x * .8, 1.55, -.02, .16], [x * .6, 1.95, 0, .24]], { sides: 12 })
    m.paint(shadow, 'metal').ball([x * .95, .9, .17], .19, .19, .19)
    m.paint(steel, 'metal').tube([[x * 1.55, 2.95, 0, .24], [x * 1.95, 2.35, .06, .17], [x * 1.95, 1.95, .34, .2]], { sides: 12 })
    m.paint(shadow, 'metal').tube([[x * 1.95, 1.95, .3, .13], [x * 1.95, 1.93, 1.05, .09]], { sides: 12 })
    m.paint(0xffffff, 'owner').box([x * 1.6, 2.92, 0], .44, .34, .5, .1)
  }
  m.paint(shadow, 'metal').box([0, 1.82, 0], .8, .34, .48, .08)
  m.paint(steel, 'metal').loft([[0, 2.1, 0, .34, .26], [0, 2.55, .04, .62, .4], [0, 3.05, 0, .7, .38], [0, 3.2, -.02, .34, .25]], { sides: 8 })
  m.box([0, 3.18, .04], .44, .36, .4, .1)
  m.paint(0x66e0ff, 'glow'); m.box([0, 3.35, .25], .3, .07, .02, .005); m.ball([0, 2.68, .42], .12, .12, .06)
  m.paint(0xffffff, 'owner').sheet((u, v) => [(u - .5) * .36, 2.42 - v * .34, .42 - v * .03], 4, 4)
}
