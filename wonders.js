const near01 = (v) => Math.max(0, Math.min(1, v)), cone = (dx, dz, reach) => Math.max(0, 1 - Math.hypot(dx, dz) / reach)
const marvels = { 'Great Barrier Reef': 'reef', 'Galápagos Islands': 'galapagos', 'Crater Lake': 'crater', Pantanal: 'pantanal', Uluru: 'uluru' }
export const shaped = new Set(['Great Barrier Reef', 'Pantanal', 'Mount Everest', 'Mount Kilimanjaro', 'Matterhorn', 'Torres del Paine', 'Yosemite', 'Crater Lake', 'Piopiotahi', 'Tsingy de Bemaraha'])

export const wonderLand = ({ X, Z, near, tiles, noise, lake, mountains }) => {
let groups = new Map()
const gorge = (g, x, z) => {
const u = x - g.x + (noise(x * 2.1 + 7, z * 2.1) - .5) * .34, v = z - g.z + (noise(x * 2.1, z * 2.1 + 19) - .5) * .34
const cut = Math.min(Math.abs(v + .36 - .1 * Math.sin(u * 5 + 1)), Math.abs(v - .1 - .12 * Math.sin(u * 4 + 4)), Math.abs(v - .55 - .08 * Math.sin(u * 6)), Math.abs(u + .28 - .16 * v), Math.abs(u - .34 - .12 * Math.sin(v * 5)))
return near01((.17 - cut) / .11)
}
const wet = (h) => h >= 0 && tiles[h] && tiles[h].terrain <= lake
const nearest = (g, x, z) => Math.min(...g.hexes.map((h) => Math.hypot(x - X[h], z - Z[h])))
const axial = (g, x, z) => [(x - g.x) * g.ax + (z - g.z) * g.az, (z - g.z) * g.ax - (x - g.x) * g.az]
const off = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = near01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)); return Math.hypot(x - ax - dx * t, z - az - dz * t) }
const build = (natural) => {
groups = new Map()
for (const [first, name] of natural) {
if (groups.has(first)) continue
const hexes = [first]
for (const h of hexes) for (const n of near[h]) if (n >= 0 && natural.get(n) === name && !hexes.includes(n)) hexes.push(n)
const mean = (list) => hexes.reduce((sum, h) => sum + list[h], 0) / hexes.length
let a = hexes[0], b = hexes[0], span = 0
for (const p of hexes) for (const q of hexes) if (Math.hypot(X[q] - X[p], Z[q] - Z[p]) > span) [a, b, span] = [p, q, Math.hypot(X[q] - X[p], Z[q] - Z[p])]
const mouth = hexes.find((h) => near[h].some((n) => wet(n) && !natural.has(n))) ?? a, chain = [mouth], lines = []
for (const h of chain) for (const n of near[h]) if (n >= 0 && hexes.includes(n) && !chain.includes(n)) { chain.push(n); lines.push([X[h], Z[h], X[n], Z[n]]) }
const head = chain.at(-1), sea = near[mouth].find((n) => wet(n) && !natural.has(n))
if (sea !== undefined) lines.push([X[mouth], Z[mouth], X[sea], Z[sea]])
if (!lines.length) lines.push([X[mouth] - .5, Z[mouth], X[mouth] + .5, Z[mouth]])
const g = { name, hexes, head, lines, x: mean(X), z: mean(Z), ax: span ? (X[b] - X[a]) / span : 1, az: span ? (Z[b] - Z[a]) / span : 0 }
if (tiles[first]?.terrain === mountains) g.walls = hexes.flatMap((h) => near[h].flatMap((n, d) => {
if (hexes.includes(n)) return []
const a = d * Math.PI / 3, x = X[h] + Math.cos(a) * .83, z = Z[h] + Math.sin(a) * .83, sx = -Math.sin(a) * .5, sz = Math.cos(a) * .5
return [[x - sx, z - sz, x + sx, z + sz]]
}))
g.summit = hexes.reduce((best, h) => Math.hypot(X[h] - g.x, Z[h] - g.z) < Math.hypot(X[best] - g.x, Z[best] - g.z) ? h : best)
for (const h of hexes) groups.set(h, g)
}
}
const ridge = (f, o, x, z) => 1 - Math.abs(2 * noise(x * f + o, z * f) - 1)
const warp = (x, z, by) => [x + (noise(x * 3.3 + 2, z * 3.3) - .5) * by, z + (noise(x * 3.3, z * 3.3 + 8) - .5) * by]
const horn = (u, v, [cx, cz, wide, high, turn], sides = 3, sharp = 1.1) => high * near01(1 - Math.max(...Array.from({ length: sides }, (_, i) => (u - cx) * Math.cos(turn + i * 6.2832 / sides) + (v - cz) * Math.sin(turn + i * 6.2832 / sides))) / wide) ** sharp
const gullies = (x, z, cx, cz, turns) => {
const spur = Math.abs(Math.sin(Math.atan2(z - cz, x - cx) * turns + 1.6 * noise(x * 1.7, z * 1.7)))
return (spur - .6) * .42 * near01((Math.hypot(x - cx, z - cz) - .08) / .25) + (near01((ridge(2.6, 5, x, z) - .5) * 2.4) - .5) * .26
}
const forms = {
'Mount Everest': (g, x, z, y) => {
const w = near01((1.35 - nearest(g, x, z)) / .4), [u, v] = warp(x, z, .24), top = [X[g.summit], Z[g.summit]]
const side = g.hexes.filter((h) => h !== g.summit).map((h, i) => horn(u, v, [X[h], Z[h], .54, 1.08 - .14 * i, .5 + 1.8 * i]))
const rock = Math.max(horn(u, v, [...top, .7, 1.56, 1.4]), ...side), slope = near01(rock * 2.4) * (1 - .7 * near01((rock - 1.2) / .36))
return y * (1 - w) + w * (.14 + rock + gullies(u, v, ...top, 2.5) * slope)
},
'Tsingy de Bemaraha': (g, x, z, y) => {
const w = near01((1.3 - Math.hypot(x - g.x, z - g.z)) / .28), sharp = 1 - Math.abs(2 * noise(x * 6.3, z * 6.3) - 1), crest = .16 + .08 * cone(x - g.x, z - g.z, .9) + .08 * sharp * sharp
return y * (1 - w) + w * (crest - gorge(g, x, z) * (crest - .08))
},
'Mount Kilimanjaro': (g, x, z, y) => {
const dx = x - g.x, dz = z - g.z, r = Math.hypot(dx, dz), w = near01((1.1 - r) / .35), gully = Math.abs(Math.sin(Math.atan2(dz, dx) * 7 + 4 * noise(x * 2.6, z * 2.6)))
const rise = .2 + Math.min(1.05 * near01((1.02 - r) / .82) ** 1.3, .82) - .2 * (1 - gully) * near01((r - .26) / .14) * near01((1 - r) / .3) - .2 * near01((.22 - r) / .07) + (noise(x * 7, z * 7) - .5) * .09
return y * (1 - w) + w * rise
},
Matterhorn: (g, x, z, y) => {
const w = near01((1.25 - Math.hypot(x - g.x, z - g.z)) / .35), [u, v] = warp(x, z, .07), main = [g.x - .02, g.z - .04, .66, 1.85, .76]
const lean = horn(u, v, main, 4, 1.3), peak = horn(u - .1 * lean, v + .03 * lean, main, 4, 1.3), rock = Math.max(peak, horn(u, v, [g.x - .34, g.z + .18, .36, .78, 1.2]), horn(u, v, [g.x + .36, g.z + .1, .3, .62, .3]))
return y * (1 - w) + w * (.12 + rock + gullies(u, v, g.x, g.z, 2) * .7 * near01(rock * 2.4) * (1 - near01((rock - 1.2) / .4)))
},
'Torres del Paine': (g, x, z, y) => {
const w = near01((1.5 - nearest(g, x, z)) / .35), [u, v] = warp(x, z, .1), [along, across] = axial(g, u, v)
const tower = (a, b, wide, high) => { const d = Math.hypot(along - a, (across - b) * .85); return high * near01(1 - d / wide) ** .62 * (1 + (noise(u * 11, v * 11) - .5) * .12) }
const spires = Math.max(tower(-.52, -.14, .31, 1.42), tower(-.02, -.3, .34, 1.86), tower(.5, -.1, .3, 1.56))
const base = Math.max(horn(u, v, [g.x, g.z - .14, .95, .42, .3], 5, .9), ...g.hexes.map((h, i) => horn(u, v, [X[h] + (i ? .34 : -.34), Z[h] + .12, .42, .48, 1.3 + i])))
const front = g.hexes.reduce((best, h) => Z[h] > Z[best] ? h : best)
if (Math.hypot((x - X[front]) * .75, z - Z[front] - .4) + (noise(x * 5, z * 5) - .5) * .12 < .25) return -.07
return y * (1 - w) + w * (.11 + Math.max(base + (ridge(4.2, 3, u, v) - .6) * .2 * near01(base * 3), spires + base * .2))
},
Yosemite: (g, x, z, y) => {
const w = near01((1.5 - nearest(g, x, z)) / .35), [u, v] = warp(x, z, .1), [along, across] = axial(g, u, v)
if (Math.abs(along + .08 * Math.sin(across * 5)) < .11 && Math.abs(across) < .4) return -.07
const round = Math.hypot(along + .8, across + .12) / .62, dome = 1.34 * Math.sqrt(near01(1 - round * round)) * near01((.22 - across) / .14)
const block = Math.max(Math.abs(along - .74) / .48, Math.abs(across + .1) / .52), wall = .98 * near01((1 - block) / .2) * (1 - .18 * near01((along - .5) / .6))
const spires = Math.max(horn(u, v, [g.x - g.ax * .5, g.z - g.az * .5 + .52, .26, .5, .4]), horn(u, v, [g.x + g.ax * 1.2, g.z + g.az * 1.2 + .46, .3, .62, 1.6]))
const rock = Math.max(dome, wall, spires)
return y * (1 - w) + w * (.1 + rock + (ridge(5.1, 11, u, v) - .6) * .09 * near01(rock * 3) + (noise(x * 6, z * 6) - .5) * .05)
},
'Crater Lake': (g, x, z, y) => { const r = Math.hypot(x - g.x, z - g.z), w = near01((.6 - r) / .12); return y * (1 - w) - w * .55 + .5 * Math.exp(-(((r - .7) / .14) ** 2)) * (.7 + .6 * noise(x * 5, z * 5)) + near01((r - .7) / .1) * near01((1.3 - r) / .2) * Math.max(0, .1 - y) },
'Great Barrier Reef': (g, x, z, y) => { const d = Math.min(nearest(g, x, z), ...g.lines.slice(0, g.hexes.length - 1).map((line) => off(x, z, line))) + (noise(x * 3.1, z * 3.1) - .5) * .7, w = near01((.62 - d) / .16); return y >= 0 ? y : y * (1 - w) - w * (.022 + .09 * noise(x * 6, z * 6) ** 2) },
Pantanal: (g, x, z, y) => { const d = Math.min(nearest(g, x, z), ...g.lines.slice(0, g.hexes.length - 1).map((line) => off(x, z, line))), w = near01((.8 - d) / .2) * near01((noise(x * 3.9 + 3, z * 3.9) - .5) / .06); return y * (1 - w) - w * .06 },
'Cliffs of Dover': (g, x, z, y) => { const w = near01((.92 - nearest(g, x, z) + (noise(x * 3.7, z * 3.7) - .5) * .3) / .08); return y * (1 - w) + w * Math.max(y, .55 + (noise(x * 5, z * 5 + 3) - .5) * .12) },
Piopiotahi: (g, x, z, y) => {
const d = Math.min(...g.lines.map((line) => off(x, z, line))) + (noise(x * 2.3, z * 2.3) - .5) * .18, open = near01((.4 - d) / .12), band = Math.max(0, 1 - Math.abs(d - .68) / .32) * near01((1.35 - nearest(g, x, z)) / .35)
return y * (1 - open) - open * .2 + .46 * band * (1 - open)
},
}
const shape = (found, x, z, y) => {
const done = []
for (const [t] of found) { const g = groups.get(t.hex); if (g && forms[g.name] && !done.includes(g)) { done.push(g); y = forms[g.name](g, x, z, y) } }
for (const g of done) if (g.walls && y > .09) y -= (y - .09) * near01((.3 - Math.min(...g.walls.map((wall) => off(x, z, wall)))) / .2)
return y
}
const furnish = (h, { put, heightOf, roll }) => {
const g = groups.get(h)
if (!g) return
const first = g.hexes[0] === h, level = wet(h) ? { y: -.02 } : {}
const edges = (keep, far, kind, size) => near[h].forEach((n, d) => {
if (n < 0 || !keep(n)) return
const a = d * Math.PI / 3, x = X[h] + Math.cos(a) * far, z = Z[h] + Math.sin(a) * far
put(kind, x, z, size, Math.atan2(Math.cos(a), Math.sin(a)), { y: Math.max(-.02, kind === 'salt' ? heightOf(x, z) : -.02) })
})
if (g.name === 'Dead Sea') return edges((n) => !wet(n), .93, 'salt', 1)
if (g.name === 'Piopiotahi') {
if (!first) return
for (const [i, [ax, az, bx, bz]] of g.lines.entries()) {
const long = Math.hypot(bx - ax, bz - az), px = -(bz - az) / long, pz = (bx - ax) / long
for (let k = 0; k < 34; k++) {
const t = (k % 17) / 16, s = k < 17 ? 1 : -1, far = .5 + .16 * roll(k + i * 40, 74), x = ax + (bx - ax) * t + px * s * far, z = az + (bz - az) * t + pz * s * far, y = heightOf(x, z)
if (y > .03 && y < .75) for (let j = 0; j < 3; j++) put('fir', x + (roll(k + i * 40, 76 + j) - .5) * .12, z + (roll(k + i * 40, 79 + j) - .5) * .12, .55 + .35 * roll(k + i * 40, 75 + j), k + j)
}
}
const score = ([, az, , bz]) => (az + bz) / 2 + Math.abs(bz - az), [ax, az, bx, bz] = g.lines.reduce((best, line) => score(line) < score(best) ? line : best), long = Math.hypot(bx - ax, bz - az), px = -(bz - az) / long, pz = (bx - ax) / long, side = pz > 0 ? -1 : 1
for (let k = 0; k < 96; k++) {
const far = .66 - k * .005, x = (ax + bx) / 2 + px * side * far + (roll(k, 82) - .5) * .02, z = (az + bz) / 2 + pz * side * far + (roll(k, 83) - .5) * .02
put('spray', x, z, k > 88 ? 2.2 : .8 + .5 * k / 96, Math.atan2(px, pz), { y: Math.max(0, heightOf(x, z)) + .02 })
}
return
}
if (g.name === 'Tsingy de Bemaraha') {
put('tsingy', g.x, g.z, .86, 0, { y: .1 })
for (let k = 0; k < 150; k++) { const a = k * 2.4, d = .92 * Math.sqrt((k + .5) / 150), x = g.x + Math.cos(a) * d, z = g.z + Math.sin(a) * d, y = heightOf(x, z); if (y > .03 && y < .3 && (d > .8 || gorge(g, x, z) > .6)) put('fir', x, z, .32 + .22 * roll(k, 87), k) }
return
}
if (['Matterhorn', 'Torres del Paine', 'Yosemite'].includes(g.name)) {
if (!first) return
if (g.name === 'Yosemite') for (let k = 0; k < 15; k++) { const x = g.x + g.ax * (.3 - k * .007) + (roll(k, 82) - .5) * .02, z = g.z + g.az * .3 + .02 + (roll(k, 83) - .5) * .02; put('spray', x, z, .7 + .5 * k / 15, 1.57, { y: Math.max(.02, .92 - k * .062) }) }
for (let k = 0; k < 90; k++) { const c = g.hexes[k % g.hexes.length], a = k * 2.4, d = .5 + .4 * roll(k, 85), x = X[c] + Math.cos(a) * d, z = Z[c] + Math.sin(a) * d, y = heightOf(x, z); if (y > .02 && y < .3) put('fir', x, z, .34 + .26 * roll(k, 86), k) }
return
}
if (g.name === 'Pantanal') for (let k = 0; k < 110; k++) {
const a = roll(k, 88) * Math.PI * 2, d = .82 * Math.sqrt(roll(k, 89)), x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d, y = heightOf(x, z)
if (y < -.02) { if (k % 2) put('lily', x, z, .8 + .5 * roll(k, 90), k, { y: .002 }) } else if (y > 0 && y < .2) put(k % 3 ? 'reeds' : 'bush', x, z, .6 + .4 * roll(k, 90), k)
}
const kind = marvels[g.name]
if (!kind) return
if (kind === 'reef') put('coral', X[h], Z[h], 1, roll(0, 74) * 6, level)
if (kind !== 'reef' || first) put(kind, X[h], Z[h], first ? 1.05 : .8, kind === 'reef' ? 0 : roll(0, 73) * 6, level)
}
const karst = () => { const g = [...groups.values()].find((each) => each.name === 'Tsingy de Bemaraha'); return g ? [g.x, g.z, .92] : [0, 0, 0] }
const span = (name) => { const g = [...groups.values()].find((each) => each.name === name); return g ? [X[g.hexes[0]], Z[g.hexes[0]], X[g.head], Z[g.head]] : [1e4, 1e4, 1e4, 1e4] }
const ocean = () => {
const g = [...groups.values()].find((each) => each.name === 'Great Barrier Reef')
if (!g) return [0, 0]
let x = 0, z = 0
for (const h of g.hexes) near[h].forEach((n, d) => {
if (n < 0 || g.hexes.includes(n)) return
const weight = wet(n) ? tiles[n].terrain < 1 ? 2 : 1 : -2
x += Math.cos(d * Math.PI / 3) * weight; z += Math.sin(d * Math.PI / 3) * weight
})
const long = Math.hypot(x, z)
return long > .1 ? [x / long, z / long] : [-g.az, g.ax]
}
return { build, shape, furnish, karst, span, ocean, has: (h) => groups.has(h) }
}
