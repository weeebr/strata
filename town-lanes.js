const ways = [Math.PI / 3, Math.PI, Math.PI * 5 / 3]

export const townLanes = ({ cx, cz, people, reach, roll, free, taken, put, tint, kind }) => {
const at = (a, d, off = 0) => [cx + Math.cos(a) * d - Math.sin(a) * off, cz + Math.sin(a) * d + Math.cos(a) * off]
const spots = []
for (const [i, a] of ways.entries()) {
for (const [k, d] of [.36, .5, .64, .76].entries()) for (const side of [-1, 1]) spots.push({ rank: d + (side > 0 ? .012 : 0) + i * .004, at: at(a, d + (side > 0 ? .03 : 0), side * .108), to: at(a, d + (side > 0 ? .03 : 0)), lane: k })
for (const turn of [.78, 1.31]) spots.push({ rank: .34 + i * .004, at: at(a + turn, .33), to: [cx, cz] })
for (const [turn, d] of [[.83, .53], [1.26, .53], [1.05, .68]]) spots.push({ rank: d + .06, at: at(a + turn, d), to: [cx, cz] })
}
spots.sort((p, q) => p.rank - q.rank)
const wanted = Math.round(Math.min(35, Math.max(12, 10 + people * 1.8)))
let built = 0, far = .34
for (const [i, spot] of spots.entries()) {
if (built >= wanted) break
const x = spot.at[0] + (roll(i, 36) - .5) * .012, z = spot.at[1] + (roll(i, 37) - .5) * .012
const d = Math.hypot(x - cx, z - cz)
if (d > reach + .06 || !free(x, z, .052)) continue
put(kind('acbc'[built % 4] === 'c' && built % 8 > 3 ? 'a' : 'acbc'[built % 4]), x, z, .92 + roll(i, 32) * .14, Math.atan2(spot.to[0] - x, spot.to[1] - z), { tint })
taken.push([x, z, .058]); built++; far = Math.max(far, d)
}
put('plaza', cx, cz, 1, roll(0, 39) * 6)
for (const a of ways) for (let d = .26; d < Math.min(reach + .06, far + .08); d += .1) { const [x, z] = at(a, d); put('lane', x, z, 1, -a) }
const [wx, wz] = at(ways[0] + 1.05, .2)
put('well', wx, wz, .62)
for (let k = 0; k < 52; k++) {
const a = k < 22 ? k / 22 * Math.PI * 2 + roll(k, 34) * .2 : roll(k, 34) * Math.PI * 2, d = k < 22 ? Math.min(reach + .08, far + .08 + roll(k, 35) * .05) : .3 + Math.max(0, far - .24) * Math.sqrt(roll(k, 35)), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d
if (ways.some((way) => Math.cos(a - way) > 0 && d * Math.abs(Math.sin(a - way)) < .07) || !free(x, z, .016)) continue
const what = k % 4
if (what === 0) { put('plot', x, z, .9, -a); taken.push([x, z, .04]) } else if (what === 1) put('hedge', x, z, .62, Math.PI / 2 - a); else { put(k % 8 > 3 ? 'oak' : 'linden', x, z, .34 + roll(k, 40) * .2, k); taken.push([x, z, .022]) }
}
}
