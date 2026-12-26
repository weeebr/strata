import { unit, shape } from './models-base.js'

const roll = (k) => Math.abs(Math.sin(k * 78.23 + 4.7)) * 43758.5 % 1
const soft = (x, z, up = .9) => unit([x * .45, up, z * .45])

const blade = (p, [x, z], a, long, high, wide, droop, foot = .7, tip = 1.25) => {
const c = Math.cos(a), s = Math.sin(a), n = soft(c, s), left = [x - s * wide, 0, z + c * wide], right = [x + s * wide, 0, z - c * wide]
const end = [x + c * long, high - droop, z + s * long]
if (p.step < 2) return p.face3(left, right, end, [c, .6, s], [n, n, n], [foot, foot, tip])
const mid = [x + c * long * .45, high * .72, z + s * long * .45], one = [mid[0] - s * wide * .7, mid[1], mid[2] + c * wide * .7], two = [mid[0] + s * wide * .7, mid[1], mid[2] - c * wide * .7]
const half = (foot + tip) / 2
p.face3(left, right, two, [c, .6, s], [n, n, n], [foot, foot, half])
p.face3(left, two, one, [c, .6, s], [n, n, n], [foot, half, half])
p.face3(one, two, end, [c, .9, s], [n, n, n], [half, half, tip])
}

const bloom = (p, [x, y, z], size, petals, turn = 0) => {
for (let i = 0; i < petals; i++) {
const a = turn + i / petals * Math.PI * 2, b = a + Math.PI * 2 / petals * .85, m = (a + b) / 2
p.face3([x, y, z], [x + Math.cos(a) * size * .8, y + size * .28, z + Math.sin(a) * size * .8], [x + Math.cos(m) * size * 1.25, y + size * .22, z + Math.sin(m) * size * 1.25], [0, 1, 0], null, [.82, 1.05, 1.1])
p.face3([x, y, z], [x + Math.cos(m) * size * 1.25, y + size * .22, z + Math.sin(m) * size * 1.25], [x + Math.cos(b) * size * .8, y + size * .28, z + Math.sin(b) * size * .8], [0, 1, 0], null, [.82, 1.1, 1.05])
}
}

const leafy = (p, shades, [x, y, z], wide, high, seed, cards) => {
const normal = (v) => unit([(v[0] - x) / wide, (v[1] - y) / high + .5, (v[2] - z) / wide])
const tint = (v) => .72 + .42 * Math.max(0, Math.min(1, (v[1] - y) / high * .5 + .5))
p.paint(shades[0], 'leaf'); p.tuft(x, y, z, wide * .72, high * .72, seed, normal, tint)
for (let i = 0; i < cards; i++) {
const up = .9 - 1.3 * (i + .5) / cards, ring = Math.sqrt(1 - up * up), a = i * 2.39996 + seed
const at = [x + Math.cos(a) * ring * wide * .78, y + up * high * .8, z + Math.sin(a) * ring * wide * .78]
p.paint(shades[up > .2 ? 2 : 1], 'leaf')
p.card(at, unit([Math.cos(a) * ring, up * .5 + .55, Math.sin(a) * ring + .2]), wide * (1.15 + roll(seed + i) * .35), roll(seed + i + 9) * 6.3, i % 3, normal, tint)
}
}

const palm = shape((p) => {
const step = p.step
p.move('sway', .05)
const joints = [0, 4, 6, 8][step] || 2, at = (t) => [.036 * t * t, -.02 + .285 * t, 0]
for (let i = 0; i < joints; i++) {
const [ax, ay] = at(i / joints), [bx, by] = at((i + 1) / joints), r = .0165 - .007 * i / joints
p.paint(i % 2 ? 0x6e5a42 : 0x857052)
p.tube([[ax, ay, 0, r * (step ? 1.16 : 1)], [bx, by, 0, r * .92]], 5)
}
const top = [.036, .265, 0]
const count = step ? 11 : 8, pairs = [0, 5, 7, 9][step]
for (let i = 0; i < count; i++) {
const young = i < 3, old = i > 7
const a = i * 2.39996 + roll(i) * .4, c = Math.cos(a), s = Math.sin(a), long = young ? .1 : .165 + roll(i + 20) * .035
const lift = young ? .1 : old ? .025 : .06, fall = young ? .02 : old ? .14 : .085
const rib = (t) => [top[0] + c * long * t, top[1] + lift * 2 * t * (1 - t) + lift * .4 * t - fall * t * t, s * long * t]
const shade = young ? 0x7fa348 : old ? 0x44662f : 0x537b39
p.paint(shade, 'leaf')
const up = soft(c, s, 1.1)
if (!step) {
const mid = rib(.55), end = rib(1), wide = long * .17
const left = [mid[0] - s * wide, mid[1] - .006, mid[2] + c * wide], right = [mid[0] + s * wide, mid[1] - .006, mid[2] - c * wide]
p.face3(top, left, right, [0, 1, 0], [up, up, up], [.75, 1.05, 1.05]); p.face3(left, end, right, [0, 1, 0], [up, up, up], [1.05, 1.3, 1.05])
continue
}
for (let k = 0; k < pairs; k++) {
const t = .12 + .86 * k / pairs, u = t + 1.12 / pairs, from = rib(t), to = rib(u), tip = rib(Math.min(1.08, u + .12))
const wide = long * .31 * Math.sin(Math.PI * Math.min(.95, t * .85 + .12))
for (const side of [1, -1]) {
const out = [tip[0] - s * wide * side, tip[1] - wide * .55, tip[2] + c * wide * side]
p.face3(from, to, out, [0, 1, 0], [up, up, soft(c - s * side, s + c * side, .8)], [.72, .95, side > 0 ? 1.34 : 1.1])
}
}
p.paint(0xb4b860, 'leaf')
for (const [from, to] of [[rib(0), rib(.5)], [rib(.5), rib(.95)]]) p.face3([from[0] - s * .004, from[1] + .002, from[2] + c * .004], [from[0] + s * .004, from[1] + .002, from[2] - c * .004], [to[0], to[1] + .002, to[2]], [0, 1, 0])
}
if (step) { p.paint(0x8c6030); for (let i = 0; i < 3; i++) p.ball(top[0] + Math.cos(i * 2.1) * .015, top[1] - .014, Math.sin(i * 2.1) * .015, .012, .013, .012, 5, 3) }
})

const hedge = shape((p) => {
const clumps = [[-.058, .022, .004, .03], [-.02, .03, -.008, .038], [.022, .025, .008, .033], [.058, .02, -.002, .028]]
p.move('sway', .02)
clumps.forEach(([x, y, z, r], i) => leafy(p, [0x3a5a2b, 0x4c7034, 0x648a3e], [x, y, z], r, r * .9, i * 13 + 3, [0, 3, 6, 9][p.step]))
})

const reeds = shape((p) => {
p.move('sway', 0)
const count = [6, 13, 19, 24][p.step]
for (let i = 0; i < count; i++) {
const a = i * 2.39996, r = .055 * Math.sqrt((i + .4) / count), high = .085 + roll(i) * .065
p.paint([0xb3b85e, 0x94a850, 0x7e9646, 0xc4bc6a][i % 4])
blade(p, [Math.cos(a) * r, Math.sin(a) * r], a + roll(i + 7) * 1.2 - .6, .02 + roll(i + 3) * .038, high, .0055, roll(i + 11) * .02, .62, 1.3)
}
for (let i = 0; i < [2, 3, 4, 5][p.step]; i++) {
const a = i * 2.39996 + 1, r = .014 + i * .006, x = Math.cos(a) * r, z = Math.sin(a) * r, high = .125 + roll(i + 30) * .035
p.paint(0xa9a558); p.cone(x, 0, z, .0032, .0022, high, 3)
p.paint(0x7c4c2a); p.cone(x, high - .006, z, .0075, .0068, .03, 5); p.paint(0xc4bc6a); p.cone(x, high + .024, z, .0022, .0004, .018, 3)
}
})

const meadow = shape((p) => {
p.move('sway', 0)
const clumps = 5, blades = [3, 5, 6, 8][p.step]
for (let c = 0; c < clumps; c++) {
const a = c * 2.39996, r = .045 * Math.sqrt(c * .8), x = Math.cos(a) * r, z = Math.sin(a) * r
p.paint([0xb4bd6c, 0xc6c476, 0x9fae5c][c % 3])
for (let i = 0; i < blades; i++) {
const way = i * 2.39996 + c, high = .018 + roll(c * 9 + i) * .016
blade(p, [x + Math.cos(way) * .006, z + Math.sin(way) * .006], way, .008 + roll(c * 9 + i + 5) * .016, high, .0034, .002, .72, 1.22)
}
if (p.step && c % 2 === 0) { p.paint([0xe9cf6a, 0xe6e0cc, 0xc98088][c / 2]); bloom(p, [x + .013, .02, z - .006], .0075, 4, c) }
}
})

const tuft = shape((p) => {
p.move('sway', 0)
const count = [8, 17, 22, 28][p.step]
for (let i = 0; i < count; i++) {
const a = i * 2.39996, r = .019 * Math.sqrt((i + .3) / count), high = .02 + roll(i) * .024 - r * .4
p.paint([0xc9bd78, 0xaaa85e, 0xd6c98a][i % 3])
blade(p, [Math.cos(a) * r, Math.sin(a) * r], a + roll(i + 3) * .8 - .4, .008 + roll(i + 9) * .024, high, .0032, .003, .66, 1.24)
}
})

const flower = shape((p) => {
p.move('sway', 0)
p.paint(0x6f9648)
for (let i = 0; i < [5, 9, 13, 16][p.step]; i++) blade(p, [Math.cos(i * 2.2) * .016, Math.sin(i * 2.2) * .016], i * 2.39996, .014 + roll(i) * .02, .014 + roll(i + 4) * .008, .0045, .004, .75, 1.15)
const heads = [5, 7, 9, 11][p.step]
for (let i = 0; i < heads; i++) {
const a = i * 2.39996, r = .044 * Math.sqrt((i + .3) / heads), x = Math.cos(a) * r, z = Math.sin(a) * r, high = .017 + roll(i + 2) * .014
p.paint(0x6f9648); if (p.step) p.vane([x - .0018, 0, z], [x + .0018, 0, z], [x, high, z])
p.paint([0xdcc264, 0xd08a6c, 0xe6e2d4, 0xb08aae, 0xdcc264][i % 5]); bloom(p, [x, high, z], p.step ? .0092 : .011, p.step ? 5 : 3, i)
if (p.step > 1) { p.paint(0xa8742c); p.cone(x, high, z, .003, .001, .004, 3) }
}
})

const grain = shape((p) => {
p.move('sway', 0)
const count = [12, 24, 32, 40][p.step]
for (let i = 0; i < count; i++) {
const a = i * 2.39996, r = .085 * Math.sqrt((i + .4) / count), c = Math.cos(a), s = Math.sin(a), high = .058 + roll(i) * .026
const x = c * r, z = s * r, way = a + roll(i + 5) * 1.6 - .8, tip = [x + Math.cos(way) * .016, high, z + Math.sin(way) * .016]
p.paint(i % 3 ? 0xcfb25c : 0xb89c4c)
blade(p, [x, z], way, .016, high, .0042, 0, .62, 1.18)
p.paint(i % 4 ? 0xd9bc66 : 0xc49a40)
const head = [tip[0] + Math.cos(way) * .006, high + .032, tip[2] + Math.sin(way) * .006], waist = (side) => [tip[0] - s * .0072 * side, high + .012, tip[2] + c * .0072 * side]
for (const side of [1, -1]) p.face3(tip, waist(side), head, [c, .5, s], [soft(c, s), soft(c, s), soft(c, s)], [.82, side > 0 ? 1.04 : .9, 1.12])
}
})

const lily = shape((p) => {
const sides = [5, 9, 12, 14][p.step]
for (const [i, [x, z, r]] of [[0, 0, .04], [.066, .024, .028], [-.024, .06, .024]].entries()) {
p.paint([0x4f8a3d, 0x5c9546, 0x437a37][i])
for (let k = 0; k < sides - 1; k++) {
const at = (n) => { const a = n / sides * Math.PI * 2 + i * 2; return [x + Math.cos(a) * r, .008, z + Math.sin(a) * r] }
p.face3([x, .01, z], at(k), at(k + 1), [0, 1, 0], null, [.82, 1.08, 1.08])
}
}
p.paint(0xf1dce4); bloom(p, [.01, .012, 0], .017, 6)
if (p.step) { p.paint(0xf6eef0); bloom(p, [.01, .018, 0], .01, 5, .6); p.paint(0xe0b44a); p.cone(.01, .02, 0, .004, .002, .006, 4) }
})

const cactus = shape((p) => {
const arm = (points, sides) => p.tube(points, sides)
p.paint(0x647e52); arm([[0, -.01, 0, .018], [0, .06, 0, .022], [.001, .13, 0, .019], [.002, .156, 0, .012], [.002, .167, 0, .0005]], 9)
p.paint(0x6f8a5a); arm([[.012, .058, 0, .01], [.045, .07, 0, .012], [.048, .1, 0, .012], [.048, .122, 0, .009], [.048, .13, 0, .0005]], 7); arm([[-.012, .082, .002, .009], [-.036, .092, .006, .01], [-.038, .12, .007, .009], [-.038, .128, .007, .0005]], 7)
if (!p.step) return
p.paint(0xd0c49a)
for (let i = 0; i < 14; i++) { const a = i % 7 / 7 * Math.PI * 2, y = .02 + i * .009; p.face3([Math.cos(a) * .019, y, Math.sin(a) * .019], [Math.cos(a) * .029, y + .004, Math.sin(a) * .029], [Math.cos(a) * .019, y + .006, Math.sin(a) * .019], [0, 1, 0]) }
p.paint(0xc8646e); bloom(p, [.002, .166, 0], .012, 5); bloom(p, [.048, .13, 0], .008, 5, 1)
})

export const modelsPlants = { palm, hedge, reeds, meadow, tuft, flower, grain, lily, cactus }
