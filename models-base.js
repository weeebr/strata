export const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

const parts = { still: 0, sway: 1, left: 2, right: 3, graze: 4, flag: 5, rotor: 6, wing: 7, smoke: 8, hearth: 9, strike: 10 }
export const stride = 24
export const seeded = (seed) => (k) => Math.abs(Math.sin(seed * 12.99 + k * 78.23)) * 43758.5 % 1

export const shape = (draw) => {
let full
const made = () => full ??= build(draw, 2)
return {
get bytes() { return made().bytes },
get count() { return made().count },
at: (step) => {
if (step === 2) return made()
const form = build(draw, step)
return (step === 3 ? form.count > made().count : form.count < made().count * (form.lean ? .92 : step ? .85 : .7)) ? form : null
},
}
}

const build = (draw, step) => {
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
let small = [.03, .013, 0, 0][step], ball0 = [.014, .006, 0, 0][step], speck = 0
const round = (sides, least = 4) => step === 0 ? Math.min(sides, least) : sides < 6 || step === 2 ? sides : Math.round(sides * (step === 1 ? .75 : 1.4))
const pen = {
step,
lean: () => { if (step < 2) Object.assign(pen, { trimmed: true }), small = [.03, .017][step], ball0 = small / 2, speck = [.0012, .0003][step] },
card: (at, facing, size, turn, variant, normal, tint) => {
const side = unit(cross(Math.abs(facing[1]) > .95 ? [1, 0, 0] : [0, 1, 0], facing)), lift = cross(facing, side), c = Math.cos(turn), s = Math.sin(turn)
const u = side.map((v, k) => (v * c + lift[k] * s) * size / 2), w = side.map((v, k) => (lift[k] * c - v * s) * size / 2)
const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => at.map((v, k) => v + u[k] * i + w[k] * j))
for (const i of [0, 1, 3, 0, 3, 2]) { const p = place(corners[i]), m = spin(normal(corners[i])), lit = tint(corners[i]); out.push(p[0], p[1], p[2], lever(p), m[0], m[1], m[2], part, Math.min(255, colour[0] * lit), Math.min(255, colour[1] * lit), Math.min(255, colour[2] * lit), 116 + variant * 4 + i) }
},
paint: (hex, kind = 'plain') => { colour = [hex >> 16, hex >> 8 & 255, hex & 255, { plain: 255, owner: 0, ownerRoof: 32, stone: 96, karst: 108, leaf: 136, roof: 160, glow: 208 }[kind]] },
raise: (factor) => { rise = factor },
move: (name = 'still', at = 0) => { part = parts[name]; pivot = at },
at: (x, y, z, turn, size, inner) => { const before = frame, [ox, oy, oz] = place([x, y, z]); frame = [ox, oy, oz, before[3] + turn, before[4] * size]; inner(); frame = before },
skin: (rows, colours, hint, kind) => {
const last = rows.length - 1, wide = rows[0].length - 1
const normal = (r, c) => { const n = unit(cross(minus(rows[r][Math.min(wide, c + 1)], rows[r][Math.max(0, c - 1)]), minus(rows[Math.min(last, r + 1)][c], rows[Math.max(0, r - 1)][c]))), want = hint(rows[r][c]); return dot(n, want) < 0 ? n.map((v) => -v) : n }
for (let r = 0; r < last; r++) {
pen.paint(colours[r], kind)
for (let c = 0; c < wide; c++) for (const cell of [[[r, c], [r, c + 1], [r + 1, c + 1]], [[r, c], [r + 1, c + 1], [r + 1, c]]]) face(cell.map(([i, j]) => rows[i][j]), hint(rows[r][c]), cell.map(([i, j]) => normal(i, j)))
}
},
box: (x, y, z, w, h, d, top = 1) => {
if (Math.max(w, h, d) * frame[4] < small) return
const c = (i, j, k) => [x + i * w / 2 * (j ? top : 1), y + j * h, z + k * d / 2 * (j ? top : 1)], seen = (a, b) => a * b * frame[4] ** 2 >= speck
if (seen(h, d)) { quad(c(1, 0, -1), c(1, 0, 1), c(1, 1, 1), c(1, 1, -1), [1, 0, 0]); quad(c(-1, 0, -1), c(-1, 0, 1), c(-1, 1, 1), c(-1, 1, -1), [-1, 0, 0]) }
if (seen(w, h)) { quad(c(-1, 0, 1), c(1, 0, 1), c(1, 1, 1), c(-1, 1, 1), [0, 0, 1]); quad(c(-1, 0, -1), c(1, 0, -1), c(1, 1, -1), c(-1, 1, -1), [0, 0, -1]) }
if (seen(w * top, d * top)) quad(c(-1, 1, -1), c(1, 1, -1), c(1, 1, 1), c(-1, 1, 1), [0, 1, 0])
},
pane: (x, y, z, w, h, nx, nz) => {
if (Math.max(w, h) * frame[4] < small) return
const a = nz * w / 2, b = -nx * w / 2
quad([x - a, y, z - b], [x + a, y, z + b], [x + a, y + h, z + b], [x - a, y + h, z - b], [nx, 0, nz])
},
cone: (x, y, z, low, high, h, sides = 7) => {
const wide = Math.max(low, high) * frame[4], tip = pen.trimmed && high * frame[4] < small * 1.5
if (pen.trimmed && Math.max(wide * 2, h * frame[4]) < small) return
if (!pen.trimmed || wide < .25) sides = pen.trimmed && step === 1 && wide < .032 ? Math.min(sides, wide < .022 ? 4 : 5) : round(sides)
const rim = (i, r, up) => { const a = i / sides * Math.PI * 2; return [x + Math.cos(a) * r, y + up, z + Math.sin(a) * r] }
const slope = (i) => { const a = i / sides * Math.PI * 2; return [Math.cos(a), (low - high) / h, Math.sin(a)] }
for (let i = 0; i < sides; i++) {
const mid = slope(i + .5)
face([rim(i, low, 0), rim(i + 1, low, 0), rim(i + 1, high, h)], mid, [slope(i), slope(i + 1), slope(i + 1)])
if (high > .001 && !tip) { face([rim(i, low, 0), rim(i + 1, high, h), rim(i, high, h)], mid, [slope(i), slope(i + 1), slope(i)]); face([rim(i, high, h), rim(i + 1, high, h), [x, y + h, z]], [0, 1, 0]) }
}
},
fringe: (y, wide, high, turn) => {
const sides = !step ? 4 : high > .115 ? 9 : 8
const rim = (i) => { const k = i % sides, a = k / sides * Math.PI * 2 + turn * 1.9, tip = !step || !(k % 2), out = wide * (tip ? 1.02 + .08 * Math.sin(k * 5.3 + turn * 2.1) : .84); return [Math.cos(a) * out, y + (tip ? -high * .06 : high * .2), Math.sin(a) * out] }
const lean = (i) => { const [x, , z] = rim(i), flat = Math.hypot(x, z) || 1; return unit([x / flat, .75, z / flat]) }
const lit = (i) => !step || !(i % sides % 2) ? 1.22 : .84
for (let i = 0; i < sides; i++) { const mid = unit([lean(i)[0] + lean(i + 1)[0], 2.2, lean(i)[2] + lean(i + 1)[2]]); face([rim(i), rim(i + 1), [0, y + high, 0]], mid, [lean(i), lean(i + 1), mid], [lit(i), lit(i + 1), .74]) }
},
clump: (x, y, z, wide, high, seed, normal, tint) => {
const rand = seeded(seed), turn = seed * 2.4
const side = [0, 1, 2, 3, 4].map((k) => { const a = turn + k * Math.PI * .4 + (rand(k) - .5) * .5, r = wide * (.9 + .16 * rand(k + 3)); return [x + Math.cos(a) * r, y + (rand(k + 6) - .5) * high, z + Math.sin(a) * r] })
const leafy = side.map((v, k) => tint(v) * (.92 + .2 * rand(k + 9)))
for (const [up, k0] of [[1, 12], [-.7, 15]]) {
const end = [x + (rand(k0) - .5) * wide * .6, y + up * high * (.68 + .14 * rand(k0 + 1)), z + (rand(k0 + 2) - .5) * wide * .6]
for (let k = 0; k < 5; k++) { const l = (k + 1) % 5, points = [side[k], side[l], end]; face(points, [(side[k][0] + side[l][0]) / 2 - x, end[1] - y, (side[k][2] + side[l][2]) / 2 - z], points.map(normal), [leafy[k], leafy[l], tint(end)]) }
}
},
tuft: (x, y, z, wide, high, seed, normal, tint) => {
const gold = 1.618, rand = seeded(seed)
const points = [[-1, gold, 0], [1, gold, 0], [-1, -gold, 0], [1, -gold, 0], [0, -1, gold], [0, 1, gold], [0, -1, -gold], [0, 1, -gold], [gold, 0, -1], [gold, 0, 1], [-gold, 0, -1], [-gold, 0, 1]].map((v, i) => {
const [a, b, c] = unit(v), out = .78 + .46 * rand(i), turn = seed * 2.4, cos = Math.cos(turn), sin = Math.sin(turn)
return [x + (a * cos + c * sin) * wide * out, y + b * high * out, z + (c * cos - a * sin) * wide * out]
})
const lit = points.map(tint), lean = points.map(normal)
for (const corners of [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]) {
const three = corners.map((i) => points[i])
face(three, [0, 1, 2].map((k) => three[0][k] + three[1][k] + three[2][k] - 3 * [x, y, z][k]), corners.map((i) => lean[i]), corners.map((i) => lit[i]))
}
},
ball: (x, y, z, rx, ry = rx, rz = rx, sides = 6, rings = 4) => {
if (Math.max(rx, ry, rz) * frame[4] < ball0) return
if (!step) { sides = 5; rings = 2 } else if (pen.trimmed && Math.max(rx, ry, rz) * frame[4] < .016) { sides = 4; rings = 2 } else { if (step !== 2 && sides >= 6) rings = Math.max(2, rings + step - 2); sides = round(sides) }
const ragged = colour[3] === 136 ? .42 : 0, n = (i, j) => { const a = i / sides * Math.PI * 2 + (j % 2) * .4, b = j / rings * Math.PI - Math.PI / 2, far = j && j < rings ? 1 + ragged * ((Math.abs(Math.sin((i % sides) * 12.99 + j * 78.23 + x * 371 + y * 193 + z * 517)) * 43758.5) % 1 - .5) : 1; return [Math.cos(a) * Math.cos(b) * far, Math.sin(b) * far, Math.sin(a) * Math.cos(b) * far] }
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
if (pen.trimmed && step === 1 && points.length > 6 && points.every((point) => point[3] < .006)) points = points.filter((_, i) => !(i % 2) || i === points.length - 1)
sides = round(sides)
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
return { bytes, count, lean: pen.trimmed }
}
