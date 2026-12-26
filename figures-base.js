import { Mesh, add, sub, mul, dot, unit, clamp, noise } from './kit.js'
import { figure, joint } from './people.js'

export const scale = .107, girth = 1.14, parts = { still: 0, left: 2, right: 3, graze: 4, strike: 10 }, shoulder = .1605, hip = .098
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
open = cache.get(key) ?? 1 - (1 - occlusion(solids, solids.length, p, n, piece)) * (level.startsWith('herd') ? 1 : .7)
cache.set(key, open)
}
const x = p[2] * scale * girth, y = p[1] * scale, z = -p[0] * scale * girth, pivot = part === 'graze' ? m.graze * scale * girth : part === 'strike' ? m.hinge ?? shoulder : part === 'left' || part === 'right' ? m.pivot || (y > hip ? shoulder : hip) : 0
floats.set([x, y, z, part === 'still' ? 0 : part === 'strike' ? pivot : Math.max(0, part === 'graze' ? x - pivot : pivot - y)], at / 4)
signed.set([n[2] * 127, n[1] * 127, -n[0] * 127, parts[part]].map(Math.round), at + 16)
const worn = 1 + (noise(p[0] * 23 + p[2] * 11, p[1] * 23 - p[2] * 7) - .5) * .16, foot = k === 5 ? 1 : .9 + .1 * clamp(p[1] / .55)
const tone = level.startsWith('herd') ? c : blocks(c, k)
for (let j = 0; j < 3; j++) plain[at + 20 + j] = k === 10 ? Math.round(255 * open) : Math.min(255, Math.round(255 * Math.pow(Math.max(0, tone[j] * open * open * shade * worn * foot), 1 / 2.2)))
plain[at + 23] = codes[k]
}
return { bytes, count }
}

export const relaxed = { feet: [[.14, .1], [-.09, -.03]], hips: [-.045, .945, -.01], chest: [-.012, 1.315, 0] }
export const man = (m, { feet = [[.19, .15], [-.17, -.14]], hips = [-.015, .93, -.01], chest = [0, 1.31, 0], hands, elbows, arms: moves = ['left', 'strike'], skin = 0xa86c4a, face, crown, ...look }) => {
if (m.stance === 2) {
feet = [[feet[0][0] - .03, feet[0][1] - .09], [feet[1][0] + .03, feet[1][1] + .12]]
hips = [hips[0] - .02, hips[1] - .03, hips[2] - .02]
face = { ...face, turn: .46, beard: face?.beard > .5 ? 0 : .9, long: face?.long ? 0 : .7, hair: 0x241810 }
} else if (m.stance) {
feet = [[feet[0][0] + .02, feet[1][1] + .05], [feet[1][0] - .02, feet[0][1] - .05]]
hips = [hips[0] + .025, hips[1] - .012, hips[2]]
face = { ...face, turn: -.28, hair: 0xbc8a40 }
}
const dress = m.dress, flesh = dress?.skin ?? [skin, 0x8a5238, 0xc0875e][m.stance ?? 0]
if (m.stance === 1 && look.tunic) look.tunic = [16, 8, 0].reduce((hex, at) => hex | Math.min(255, Math.round((look.tunic >> at & 255) * 1.22)) << at, 0)
const shoulders = [1, -1].map((s) => add(chest, [s * .175, .12, 0]))
const legs = feet.map(([x, z], i) => { const root = add(hips, [(i ? -1 : 1) * .092, -.03, 0]), ankle = [x, .09, z]; return [i ? 'left' : 'right', [root, joint(root, ankle, .435, .43, [(i ? -1 : 1) * .15, 0, 1]), ankle, add(ankle, [0, -.05, .12])].map((p) => m.point(p))] })
const arms = hands.map((hand, i) => [moves[i], [shoulders[i], joint(shoulders[i], hand, .31, .275, elbows[i]), hand].map((p) => m.point(p))])
let body
m.wrist('still', [...legs, ...arms], () => { body = figure(m, { feet, hips, chest, hands, elbows, skin: flesh, bold: !!crown, weave: crown ? 'matte' : 'cloth', stout: m.stance === 2 ? 1.45 : 1.3, width: m.stance === 2 ? 1.2 : 1.12, flare: .04, face: { turn: .08, ...face, hair: dress?.hair ?? face?.hair ?? 0x5a3a20, skin: flesh }, ...look, ...look.hem > .5 && { hem: Math.max(look.hem, .66), trousers: look.trousers ?? 0x4f4030 }, ...dress?.tunic && { tunic: dress.tunic, trim: dress.trim } }) })
const [x, y, z] = body.head
if (crown) m.at(body.head, { s: 1.34 }, () => m.at([-x, -y, -z], {}, () => crown(body.head, body)))
return { ...body, hips }
}
export const sash = (m, [x, y, z]) => {
m.paint(0xffffff, 'owner')
m.loft([[x, y + .07, z, .146, .116], [x, y + .17, z, .14, .11]], { sides: 30, caps: false })
m.sheet((u, v) => [x + .03 + (u - .5) * (.1 + .05 * v), y + .09 - v * .34, z + .12 + v * .055 + .012 * Math.sin(u * 9)], 8, 8)
}

const blocks = (colour, kind) => {
const [r, g, b] = colour.map((v) => Math.pow(Math.max(0, v), 1 / 2.2)), light = .3 * r + .59 * g + .11 * b, earthy = r > g && g > b && g > r * .55
let out = [r, g, b]
switch (kind) {
case 1: if (earthy && light > .3 && light < .68) out = [r * .15 + .76, g * .15 + .75, b * .15 + .68]; break
case 2: if (r - b < .2) out = [light * 1.05, light * 1.09, light * 1.16]; break
case 3: case 11: if (earthy && light < .62) out = [r * .55, g * .52, b * .52]; break
case 4: if (earthy) out = [(r * .7 + light * .3) * .84, (g * .7 + light * .3) * .84, (b * .7 + light * .3) * .84]; break
case 5: out = [r * 1.12, g * 1.19, b * 1.3]; break
}
return out.map((v) => Math.pow(v, 2.2))
}
