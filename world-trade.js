export const tradeWalks = ({ near, X, Z, chance }, cities, roads) => {
const laid = new Set(roads), ends = cities.map((c) => c.hex), walks = new Map(), root3 = Math.sqrt(3)
for (const city of cities) for (const [target] of city.routes ?? []) {
const goal = ends[target]
if (goal === undefined || goal === city.hex) continue
const came = new Map([[city.hex, -1]]), open = [city.hex]
for (let i = 0; i < open.length && !came.has(goal); i++) for (const next of near[open[i]]) if (next >= 0 && !came.has(next) && (laid.has(next) || next === goal)) { came.set(next, open[i]); open.push(next) }
if (!came.has(goal)) continue
const path = [goal]
while (path[0] !== city.hex) path.unshift(came.get(path[0]))
const points = path.slice(1).flatMap((hex, i) => {
const a = Math.min(path[i], hex), b = Math.max(path[i], hex), bend = (chance(a, b, 90) - .5) * .34
const middle = [(X[a] + X[b]) / 2 - (Z[b] - Z[a]) * bend / root3, (Z[a] + Z[b]) / 2 + (X[b] - X[a]) * bend / root3, path[i]]
return [middle, [X[hex], Z[hex], hex]]
})
let from = [X[city.hex], Z[city.hex], city.hex]
points.forEach((to, k) => {
if (!walks.has(from[2])) walks.set(from[2], [])
walks.get(from[2]).push([from[0], from[1], to[0], to[1], k, points.length])
from = to
})
}
return walks
}
