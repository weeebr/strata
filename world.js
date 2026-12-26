import { tradeWalks } from './world-trade.js'
import { link } from './world-programs.js'
import { models, stride } from './models.js'
import { offsetOnHex } from './placing.js'
import { paintLeaves } from './leaves.js'
import { meshes } from './forms.js'
import { shaped, wonderLand } from './wonders.js'
import { root3, patch, fastGap, frameGap, calmGap, lateMs, stirFor, idleGap, restAfter, burst, budgetMs, slotFloats, blocks, farAway, midAway, many, sides, ocean, coast, lake, grassland, desert, snow, mountains, clamp } from './world-tables.js'
import { groundWorld } from './world-ground.js'
import { sceneryWorld } from './world-scenery.js'
import { actWorld } from './world-acts.js'
import { graphics, deepen, judge } from './world-graphics.js'

export const createWorld = async (canvas, { radius, seed, colours, rules, onView }) => {
const live = {}
live.colours = colours
const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' })
const first = link(gl)
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const phone = matchMedia('(pointer: coarse)').matches; live.gfx = graphics(phone)
const extent = root3 * radius + 2.6
const q = [], r = [], offset = []
for (let a = -radius; a <= radius; a++) { offset.push(q.length - Math.max(-radius, -a - radius)); for (let b = Math.max(-radius, -a - radius); b <= Math.min(radius, -a + radius); b++) { q.push(a); r.push(b) } }
const hexes = q.length, X = q.map((a, h) => root3 * (a + r[h] / 2)), Z = r.map((b) => 1.5 * b)
const at = (a, b) => Math.max(Math.abs(a), Math.abs(b), Math.abs(a + b)) > radius ? -1 : offset[a + radius] + b
const near = q.map((a, h) => sides.map(([da, db]) => at(a + da, r[h] + db)))
// UI searches break ties by hex ID. Terrain and overlays need direction order.
const adjacent = near.map(row => row.filter(h => h >= 0).sort((a, b) => a - b))
const hexAt = (x, z) => {
const fa = x * root3 / 3 - z / 3, fb = z * 2 / 3, fc = -fa - fb
let a = Math.round(fa), b = Math.round(fb); const c = Math.round(fc), da = Math.abs(a - fa), db = Math.abs(b - fb), dc = Math.abs(c - fc)
if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c
return at(a, b)
}

const chance = (a, b = 0, c = 0) => { let x = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 13, 2147483647) ^ Math.imul(seed + 3, 1274126177); x = Math.imul(x ^ x >>> 13, 1103515245); return ((x ^ x >>> 16) >>> 0) / 4294967296 }
const smooth = (f) => f * f * (3 - 2 * f)
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = smooth(x - i), v = smooth(z - j); return (chance(i, j, 91) * (1 - u) + chance(i + 1, j, 91) * u) * (1 - v) + (chance(i, j + 1, 91) * (1 - u) + chance(i + 1, j + 1, 91) * u) * v }

const tiles = new Array(hexes).fill(null)
const level = (t) => t.terrain === ocean ? -.6 : t.terrain === coast ? -.26 : t.terrain === lake ? -.24 : t.terrain === mountains ? .72 + (t.height - 14) * .035 : t.hills ? .33 : .11
let natural = new Map()
const land = wonderLand({ X, Z, near, tiles, noise, lake, mountains })
const sample = (x, z) => {
const wx = x + (noise(x * 1.25 + 40, z * 1.25) - .5) * .5, wz = z + (noise(x * 1.25, z * 1.25 + 70) - .5) * .5, home = hexAt(wx, wz), found = []
if (home < 0) return { found, sum: 0 }
let sum = 0
for (let k = -1; k < 6; k++) {
const h = k < 0 ? home : near[home][k]
if (h < 0 || !tiles[h]) continue
const w = Math.max(0, 1 - ((wx - X[h]) ** 2 + (wz - Z[h]) ** 2) / 3) ** 3
if (w > 0) { found.push([tiles[h], w]); sum += w }
}
return { found, sum }
}
const heightOf = (x, z, { found, sum } = sample(x, z)) => {
if (!sum) return -.1
let y = 0, peak = 0, hill = 0, drift = 0
for (const [t, w] of found) { y += level(t) * w; peak += t.terrain === mountains ? w : 0; hill += t.hills ? w : 0; drift += t.terrain === snow ? w : 0 }
y /= sum; peak /= sum; hill /= sum; drift /= sum
if (peak) {
const wx = x + (noise(x * 1.2 + 7, z * 1.2) - .5) * .55, wz = z + (noise(x * 1.2, z * 1.2 + 5) - .5) * .55, u = wx * .8 - wz * .6, v = wx * .6 + wz * .8
const n = 1 - Math.abs(2 * noise(u * 2.1, v * 2.1) - 1), m = 1 - Math.abs(2 * noise(u * 4.7 + 9, v * 4.7) - 1)
y += peak ** 1.6 * (n * n * .94 + m * .32 - .48)
}
if (hill) y += hill ** 1.7 * (noise(x * 1.5 + 5, z * 1.5) * .36 + .22) + hill * (noise(x * 4.3, z * 4.3 + 5) - .5) * .035
if (drift && y > .02) y += drift * Math.min(1, y * 12) * (.1 * (1 - Math.abs(2 * noise(x * 1.1 + 3, z * 1.9) - 1)) ** 2 - .015)
if (natural.size) y = land.shape(found, x, z, y)
for (const [t] of found) if (t.polder) {
const out = Math.hypot(x - X[t.hex], z - Z[t.hex]), w = clamp((1.02 - out + (noise(x * 3.1, z * 3.1) - .5) * .16) / .12, 0, 1)
y = y * (1 - w) + w * .065
}
for (const [t] of found) if (t.cliff) {
const sea = Math.min(9, ...near[t.hex].filter((n) => n >= 0 && tiles[n]?.terrain <= lake).map((n) => Math.hypot(x - X[n], z - Z[n])))
const w = clamp((.93 - Math.hypot(x - X[t.hex], z - Z[t.hex]) + (noise(x * 3.7, z * 3.7) - .5) * .24) / .08, 0, 1) * clamp((1.9 - sea) / .5, 0, 1)
y = y * (1 - w) + w * Math.max(y, .34 + (noise(x * 5, z * 5 + 3) - .5) * .04)
}
const shoal = y < 0 ? Math.max(0, Math.min(1, (found.reduce((n, [t, w]) => rules.features[t.feature]?.name === 'Reef' ? n + w : n, 0) / sum - .5) * 4)) * Math.max(0, Math.min(1, (noise(x * 2.7, z * 2.7) - .34) * 5)) : 0
if (shoal) y = y * (1 - shoal) - shoal * (.02 + .08 * noise(x * 6, z * 6) ** 2)
return y > 0 ? y + (noise(x * 1.6, z * 1.6 + 30) - .5) * .045 * Math.min(1, y * 10) : y
}

const buffer = (data, kind = gl.ARRAY_BUFFER, usage = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(kind, b); gl.bufferData(kind, data, usage); return b }
const attribute = (index, size, type, normal, step, start, divisor = 0) => { gl.enableVertexAttribArray(index); gl.vertexAttribPointer(index, size, type, normal, step, start); gl.vertexAttribDivisor(index, divisor) }
const texture = (unit, filter, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return t }

Object.assign(live, { chance, smooth, radius, hexAt, extent, tiles, gl, r, q, hexes, noise, near, X, Z, sample, heightOf, attribute, rules, land, canvas, phone, still, rest: () => new Promise((r) => setTimeout(r)) })
const { rest } = live
await rest()
await groundWorld(live)
await rest()
const { climates, hexSlot, hexData, tints, reflow, digRivers, paintMask, inView, runs, aimSlots, sendHexes, cull, noiseSize, noiseData, maskSize, softMask, hexSize, triangles, riverSize, riverData } = live
sceneryWorld(live)
await rest()
const { sacked, period, age, grade, tops, rims, unlaid, bare, refit, scenery, clutter, dirty, settle } = live
let wasModern = []
const sow = (h) => {
const t = tiles[h], name = rules.improvements[t.improvement]?.name, code = live.razed.has(h) ? 150 : name === 'Farm' && live.reached[t.owner] >= 5 ? 106 : { Farm: 100, Polder: 100, Plantation: 100, Pasture: 110, Mine: 120, Quarry: 130, Camp: 140 }[name]
hexData[hexSlot(h) + 2] = code ? code + Math.floor(chance(h, 0, 50) * (code === 106 ? 3 : 6)) : 0
}
const update = (state) => {
live.finish()
live.stirred = live.clock
const touched = new Set(), rebuilt = new Set(), oldCities = live.cityAt
let flowed = false, unveiled = false
const worked = new Map()
climates.length = 0
const scorched = new Set(state.burnt), toxic = new Set(state.fallout?.map(([h]) => h)), relit = [...scorched, ...live.razed, ...toxic, ...live.tainted].filter((h) => (scorched.has(h) !== live.razed.has(h) || toxic.has(h) !== live.tainted.has(h)) && tiles[h])
live.razed = scorched
const struck = [...toxic].filter((h) => !live.tainted.has(h) && tiles[h])
live.tainted = toxic
if (state.nations) live.kin = state.nations.map((n) => rules.nations[n.type]?.name)
if (state.nations) { const eras = rules.techs.map((t) => t.era).sort((a, b) => a - b); live.reached = state.nations.map((n) => Math.min(5, eras[Math.min(n.techs, eras.length) - 1] ?? 0)) }
const modern = live.reached.map((era) => era >= 5), turned = modern.flatMap((now, owner) => now !== wasModern[owner] ? [owner] : [])
wasModern = modern
live.cityAt = new Map(state.cities.map((c) => [c.hex, c]))
for (const c of state.cities) c.period = period(c)
if (state.wonders) {
natural = new Map(state.wonders)
for (const h of natural.keys()) hexData[hexSlot(h) + 3] = 2
live.hexDirty = true
}
if (state.cityStates) live.minors = new Map(state.cityStates.map((c) => [c.hex, c]))
const claimed = []
for (const got of state.changed) {
const sent = rules.improvements[got.improvement]?.name === 'Polder' ? { ...got, terrain: grassland, hills: false, polder: true } : got
const t = natural.has(sent.hex) && sent.terrain === mountains && !shaped.has(natural.get(sent.hex)) ? { ...sent, terrain: natural.get(sent.hex) === 'Uluru' ? desert : grassland } : sent, before = tiles[t.hex]
tiles[t.hex] = t
if (before?.visible && t.visible && before.owner < 0 && t.owner >= 0) claimed.push(t.hex)
const cleared = !!before?.visible && !!before.feature && !t.feature
if (before?.visible && (cleared || before.improvement !== t.improvement && t.improvement >= 0)) worked.set(t.hex, cleared && [...scenery[t.hex] ?? []].filter(([kind]) => /^(oak|linden|elm|birch|fir|spruce|scots|snowFir|snowSpruce|jungle|kapok|palm|bush|reeds)$/.test(kind)).flatMap(([kind, rows]) => rows.map((row) => [kind, ...row])))
if (!before || before.visible !== t.visible) unveiled = true
if (before ? before.river !== t.river : t.river >= 0 || near[t.hex].some((n) => n >= 0 && tiles[n]?.river >= 0)) flowed = true
const slot = hexSlot(t.hex); hexData[slot] = t.owner + 1
if (!natural.has(t.hex)) hexData[slot + 3] = (rules.features[t.feature]?.name === 'Reef' ? 4 : 0) | (t.cliff || t.terrain <= lake && near[t.hex].some((n) => tiles[n]?.cliff) ? 8 : 0) | (t.polder ? 16 : t.terrain > lake && near[t.hex].some((n) => tiles[n]?.polder) ? 32 : 0)
if (t.polder) for (const n of near[t.hex]) if (n >= 0 && tiles[n]?.terrain > lake && !tiles[n].polder && !natural.has(n)) hexData[hexSlot(n) + 3] |= 32
if (!before || before.feature !== t.feature) for (const h of [t.hex, ...near[t.hex]]) if (h >= 0) rebuilt.add(h)
if (!before || ['improvement', 'owner', 'site', 'resource', 'feature', 'district', 'pillaged', 'building'].some((k) => before[k] !== t[k]) || String(before.built) !== String(t.built)) touched.add(t.hex)
}
if (natural.size) land.build(natural)
for (const t of state.changed) if (!live.cityAt.has(t.hex)) sow(t.hex)
for (const hex of oldCities.keys()) if (!live.cityAt.has(hex)) { hexData[hexSlot(hex) + 2] = 0; touched.add(hex) }
for (const c of state.cities) {
const was = oldCities.get(c.hex), key = (x) => [x.owner, x.people, x.period, x.built.join(), x.health < rules.tuning.cityHealth * .85].join('/')
if (was && was.owner !== c.owner) sacked.add(c.hex)
if (sacked.has(c.hex) && c.health >= rules.tuning.cityHealth) sacked.delete(c.hex)
if (!was || key(was) !== key(c) || was.health >= rules.tuning.cityHealth !== c.health >= rules.tuning.cityHealth) touched.add(c.hex)
hexData[hexSlot(c.hex) + 2] = 1 + Math.min(age(c), 3) + 4 * grade(c); hexData[hexSlot(c.hex) + 3] = c.capital ? 1 : 0
}
for (const t of tiles) if (t && turned.includes(t.owner) && rules.improvements[t.improvement]?.name === 'Farm' && !live.cityAt.has(t.hex)) { sow(t.hex); touched.add(t.hex) }
const known = [...rebuilt].filter((h) => tiles[h])
if (flowed) { reflow(); tops.fill(NaN); rims.length = 0; shots.clear() }
for (const h of new Set([...live.tunnels, ...state.tunnels ?? []])) if (live.tunnels.has(h) !== !!state.tunnels?.includes(h)) touched.add(h)
live.tunnels = new Set(state.tunnels)
if (`${state.roads}/${state.rails}` !== live.paved) {
live.paved = `${state.roads}/${state.rails}`
const laid = new Set(state.roads), iron = new Set(state.rails)
for (const [x, z, , , rail] of live.tracks) if (rail) for (let h = 0; h < hexes; h++) if (X[h] === x && Z[h] === z) touched.add(h)
for (const h of iron) touched.add(h)
live.tracks = [...laid].flatMap((a) => near[a].filter((b) => b > a && laid.has(b) && !near[a].some((c) => c >= 0 && c < a && laid.has(c) && near[b].includes(c))).flatMap((b) => {
const bend = (chance(a, b, 90) - .5) * .34, x = (X[a] + X[b]) / 2 - (Z[b] - Z[a]) * bend / root3, z = (Z[a] + Z[b]) / 2 + (X[b] - X[a]) * bend / root3
const rail = iron.has(a) && iron.has(b)
return [[X[a], Z[a], x, z, rail], [x, z, X[b], Z[b], rail]]
}))
digRivers()
}
const walks = tradeWalks(live, state.cities, state.roads)
for (const h of new Set([...live.walks.keys(), ...walks.keys()])) if (String(live.walks.get(h)) !== String(walks.get(h))) touched.add(h)
live.walks = walks
for (const h of known) touched.add(h)
for (const h of relit) { touched.add(h); if (!live.cityAt.has(h)) sow(h) }
for (const h of known) { unlaid.add(h); tops[h] = NaN; rims.length = 0 }
if (known.length) shots.clear()
if (touched.size > many) for (const h of touched) bare.add(h)
else for (const h of touched) { bare.delete(h); refit(h) }
live.seenFrom = null
if (unveiled) paintMask()

const seen = new Map(), prior = live.spots
for (const u of state.units) {
const was = prior.get(u.id), same = was && was.type === u.type && was.owner === u.owner, [dx, dz] = offsetOnHex(u, state.units, rules.units, live.cityAt.has(u.hex) || !!tiles[u.hex]?.district), x = X[u.hex] + dx, z = Z[u.hex] + dz
const moved = same && was.hex !== u.hex && Math.hypot(was.x - x, was.z - z) < 9, turn = moved ? live.heading(was.x, was.z, x, z) : same ? was.turn : [-1.1, -2.05, -1.55][u.owner % 3]
seen.set(u.id, { id: u.id, type: u.type, owner: u.owner, hex: u.hex, health: u.health, moves: u.moves, x, z, turn, done: u.owner === 0 && u.moves === 0, rest: u.owner === 0 && !!u.rest && !u.exploring, sleeps: u.owner === 0 && !!u.asleep, goes: u.owner === 0 && u.goal >= 0 })
}
const passed = state.units.some((u) => u.owner === 0 && u.moves > prior.get(u.id)?.moves)
live.extras = !prior.size || still ? [] : state.cities.filter((c) => tiles[c.hex]?.visible && c.built?.some((b) => rules.buildings[b].wonder && oldCities.get(c.hex)?.built?.includes(b) === false)).map((c) => ({ k: 'wonder', hex: c.hex, owner: c.owner })).concat([...worked].flatMap(([hex, trees]) => [...prior.values()].filter((u) => u.hex === hex && /Builder|Military Engineer/.test(rules.units[u.type].name)).slice(0, 1).map((u) => ({ k: 'work', hex, id: u.id, type: u.type, owner: u.owner, trees }))), struck.length > 2 ? [{ k: 'nuke', hex: struck.reduce((best, h) => struck.filter((n) => live.apart(h, n) <= 1).length > struck.filter((n) => live.apart(best, n) <= 1).length ? h : best), size: struck.length > 7 ? 1.5 : 1 }] : [])
if (prior.size && !still) live.extras.push(...(claimed.length < 4 ? claimed : []).map((hex) => ({ k: 'claim', hex })), ...state.cities.filter((c) => c.owner === 0 && oldCities.has(c.hex)).flatMap((c) => c.people > oldCities.get(c.hex).people ? [{ k: 'grow', hex: c.hex, owner: 0 }] : c.built?.length > oldCities.get(c.hex).built?.length ? [{ k: 'built', hex: c.hex }] : []))
for (const a of live.extras) if (a.k === 'grow' || a.k === 'built' || a.k === 'wonder') { const was = live.was.get(a.hex); live.raising.set(a.hex, { start: live.clock, old: was?.[0] === live.clock ? was[1] : undefined }); bare.add(a.hex) }
const acts = !prior.size || still ? [] : (state.acts ?? live.derive(prior, seen, oldCities, state.cities, !passed)).concat(live.extras)
const camped = live.sieged
live.sieged = new Map()
for (const u of state.units) if (rules.units[u.type].class !== 'civil' && tiles[u.hex]?.terrain > lake) for (const c of state.cities) if (c.owner !== u.owner && c.health < rules.tuning.cityHealth && live.apart(u.hex, c.hex) <= 2 && u.hex !== c.hex) live.sieged.set(u.hex, [X[c.hex], Z[c.hex]])
for (const h of new Set([...camped.keys(), ...live.sieged.keys()])) if (String(camped.get(h)) !== String(live.sieged.get(h)) && !bare.has(h) && !unlaid.has(h)) refit(h)
live.spots = seen
live.before = prior
live.army = state.units
const stood = live.crowd
live.crowd = new Map()
for (const u of state.units) { const v = seen.get(u.id); if (!live.crowd.has(u.hex)) live.crowd.set(u.hex, []); live.crowd.get(u.hex).push([v.x, v.z]) }
for (const h of new Set([...stood.keys(), ...live.crowd.keys()])) if (String(stood.get(h)) !== String(live.crowd.get(h))) for (const kind of scenery[h]?.keys() ?? []) if (clutter.has(kind)) dirty.add(kind)
if (acts.length) live.start(acts)
else live.muster()
if (live.reshadow && !dirty.size && !unlaid.size) { live.reshadow = false; live.sceneChanged = true }
live.hexDirty = true
live.wake()
}

actWorld(live)
const { recolour, mark, lens, show } = live
live.camera = { x: 0, z: 0, away: 11, turn: 0, tilt: .92 }, live.goal = { ...live.camera }
const multiply = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let w = 0; w < 4; w++) for (let k = 0; k < 4; k++) o[c * 4 + w] += a[k * 4 + w] * b[c * 4 + k]; return o }
const look = (from, to) => {
const f = [0, 1, 2].map((i) => from[i] - to[i]), fl = Math.hypot(...f), zed = f.map((v) => v / fl), xl = Math.hypot(zed[2], zed[0]), ex = [zed[2] / xl, 0, -zed[0] / xl], up = [zed[1] * ex[2] - zed[2] * ex[1], zed[2] * ex[0] - zed[0] * ex[2], zed[0] * ex[1] - zed[1] * ex[0]], d = (v) => -(v[0] * from[0] + v[1] * from[1] + v[2] * from[2])
return new Float32Array([ex[0], up[0], zed[0], 0, ex[1], up[1], zed[1], 0, ex[2], up[2], zed[2], 0, d(ex), d(up), d(zed), 1])
}
const sunFrom = [-.66, .56, -.36], sunLength = Math.hypot(...sunFrom), sun = sunFrom.map((v) => v / sunLength), wide = extent + .5
const sunView = multiply(new Float32Array([1 / wide, 0, 0, 0, 0, 1 / wide, 0, 0, 0, 0, -2 / 120, 0, 0, 0, -1, 1]), look(sun.map((v) => v * 60), [0, 0, 0]))
const eye = () => { const flat = Math.cos(live.camera.tilt) * live.camera.away; return [live.camera.x + Math.sin(live.camera.turn) * flat, Math.sin(live.camera.tilt) * live.camera.away, live.camera.z + Math.cos(live.camera.turn) * flat] }
live.view = sunView; let viewer = [0, 0, 0], ratio = 1; live.quality = 1; let boxW = canvas.clientWidth, boxH = canvas.clientHeight
const shots = new Map()
const aim = () => {
const width = canvas.clientWidth, height = canvas.clientHeight, pixels = Math.min(devicePixelRatio, live.gfx.sharp, Math.sqrt(live.gfx.pixels / Math.max(1, width * height))) * live.quality
const w = Math.max(1, Math.round(width * pixels)), h = Math.max(1, Math.round(height * pixels))
if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
ratio = width / Math.max(1, height); boxW = width; boxH = height
const cx = live.camera.x, cz = live.camera.z
viewer = eye()
const f = 1 / Math.tan(.31) * Math.min(1, ratio / .75), low = .3, high = 140
live.view = multiply(new Float32Array([f / ratio, 0, 0, 0, 0, f, 0, 0, 0, 0, (high + low) / (low - high), -1, 0, 0, 2 * high * low / (low - high), 0]), look(viewer, [cx, .15, cz]))
shots.clear()
}
live.project = (x, y, z) => { const v = live.view, w = v[3] * x + v[7] * y + v[11] * z + v[15]; return [((v[0] * x + v[4] * y + v[8] * z + v[12]) / w + 1) / 2 * boxW, (1 - (v[1] * x + v[5] * y + v[9] * z + v[13]) / w) / 2 * boxH, w] }
const groundUnder = (px, py, rough) => {
const nx = px / boxW * 2 - 1, ny = 1 - py / boxH * 2, from = eye()
const solve = (level) => {
const a = live.view[0] - nx * live.view[3], b = live.view[8] - nx * live.view[11], c = live.view[1] - ny * live.view[3], d = live.view[9] - ny * live.view[11]
const e = nx * (live.view[7] * level + live.view[15]) - live.view[4] * level - live.view[12], g = ny * (live.view[7] * level + live.view[15]) - live.view[5] * level - live.view[13], det = a * d - b * c
return [(e * d - b * g) / det, (a * g - e * c) / det]
}
if (rough) return solve(.15)
let best = solve(0)
for (let level = 1.3; level > 0; level -= .06) { const [x, z] = solve(level); if (Math.hypot(x - from[0], z - from[2]) < 90 && heightOf(x, z) >= level - .03) { best = [x, z]; break } }
return best
}

const palette = new Float32Array(120)
live.tint = () => { palette.fill(.1); palette.set(live.colours.flatMap((c) => [c >> 16, c >> 8 & 255, c & 255].map((v) => (v / 255) ** 2.2)).slice(0, 120)) }
live.tint()
const use = ({ p, places }) => {
gl.useProgram(p)
const set = (name, how, a, b, c) => { if (places[name]) gl[how](places[name], a, b, c) }
set('u_view', 'uniformMatrix4fv', false, live.view); set('u_sun', 'uniformMatrix4fv', false, sunView); set('u_eye', 'uniform3f', viewer[0], viewer[1], viewer[2]); set('u_light', 'uniform3f', sun[0], sun[1], sun[2])
set('u_look', 'uniform1f', live.gfx.look); set('u_time', 'uniform1f', live.clock); set('u_mark', 'uniform3f', X[live.markedHex], Z[live.markedHex], live.markedAt); set('u_reveal', 'uniform1f', still ? 1 : smooth(clamp((live.clock - live.revealAt) / .8, 0, 1))); set('u_extent', 'uniform1f', extent)
set('u_noise', 'uniform1i', 0); set('u_maskOld', 'uniform1i', 1); set('u_maskNew', 'uniform1i', 2); set('u_hexes', 'uniform1i', 3); set('u_lens', 'uniform1i', 7); set('u_shadow', 'uniform1i', 4); set('u_river', 'uniform1i', 5); set('u_leaves', 'uniform1i', 6)
set('u_colours', 'uniform3fv', palette); set('u_radius', 'uniform1f', radius); set('u_target', 'uniform3f', live.camera.x, 0, live.camera.z); set('u_karst', 'uniform3fv', land.karst()); set('u_reef', 'uniform4fv', land.span('Great Barrier Reef')); set('u_tanstone', 'uniform4fv', land.span('Torres del Paine')); set('u_palestone', 'uniform4fv', land.span('Yosemite')); set('u_chalk', 'uniform4fv', land.span('Cliffs of Dover')); set('u_horn', 'uniform4fv', land.span('Matterhorn')); set('u_ocean', 'uniform2fv', land.ocean()); set('u_brine', 'uniform4fv', land.span('Dead Sea')); set('u_shimmer', 'uniform1f', still ? 0 : 1); set('u_grid', 'uniform1f', localStorage.grid === 'on' ? 1 : clamp(1.5 - live.camera.away / 16, .08, .16))
}
const tiny = { tuft: 10.5, meadow: 10.5, flower: 10.5, stones: 10.5, bush: 10.5, grain: 22, lamp: 20, barrels: 22, bird: 26, walker: 22, trader: 30, worker: 22, splash: 24, deer: 28, doe: 28, horse: 28, reeds: 28, hedge: 32, logStack: 30, stumps: 30, woodpile: 30, planks: 30, railing: 30 }
const ground = (all) => {
gl.bindVertexArray(groundArray)
for (let b = 0, from = -1; b <= inView.length; b++) {
const open = b < inView.length && (all || inView[b])
if (open && from < 0) from = runs[b]
if (!open && from >= 0) { if (runs[b] > from) { gl.drawElements(gl.TRIANGLES, runs[b] - from, gl.UNSIGNED_INT, from * 4); stats.triangles += (runs[b] - from) / 3 } from = -1 }
}
}
const draw = (k, form, first, count) => { gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); aimSlots(first); gl.drawArraysInstanced(gl.TRIANGLES, 0, form.vertices, count); stats.triangles += form.vertices / 3 * count }
const things = (shadows) => {
for (const name in live.kinds) {
const k = live.kinds[name], detail = (live.quality < .8 ? .8 : 1) * live.gfx.reach
if (name === 'shade' || name === 'leafShade' || name === 'plume' || shadows && name === 'ownRing' || !(shadows ? k.still : k.acting || k.still + k.moving && live.camera.away < (tiny[name] ?? 99) * detail)) continue
const form = formOf(name, live.levelOf(detail))
if (!form) continue
gl.bindVertexArray(form.array)
if (shadows) { draw(k, form, 0, k.still); continue }
seen(k, form)
act(k, form)
}
}
const seen = (k, form) => {
const spare = 24000 / form.vertices
for (const starts of k.starts) {
let from = -1, to = 0
for (let b = 0; b < inView.length; b++) {
if (!inView[b] || starts[b + 1] === starts[b]) continue
if (from >= 0 && starts[b] - to > spare) { draw(k, form, from, to - from); from = -1 }
if (from < 0) from = starts[b]
to = starts[b + 1]
}
if (from >= 0) draw(k, form, from, to - from)
}
}
const act = (k, form) => { if (!k.acting) return; gl.bindBuffer(gl.ARRAY_BUFFER, k.actor); aimSlots(0); gl.drawArraysInstanced(gl.TRIANGLES, 0, form.vertices, k.acting); stats.triangles += form.vertices / 3 * k.acting }

let mistArray, timer, query = null, frames = 0, samples = 0, heavy = false
const stats = { gpuMs: null, cpuMs: 0, frames: 0, triangles: 0, quality: 1, error: 0 }
const measure = () => {
if (!timer || !query || !gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) return
if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) {
const ms = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
stats.gpuMs = stats.gpuMs === null || ++samples < 3 ? ms : stats.gpuMs * .7 + ms * .3
heavy = stats.gpuMs > budgetMs
}
gl.deleteQuery(query); query = null
}
const regrade = () => { live.gfx = graphics(phone); live.look = live.gfx.look; deepen(gl, shadowMap, live.gfx.shadow); live.sceneChanged = true; live.wake() }
let late = 0, onTime = 0, changedAt = 0, raisedAt = -1e9, patienceMs = 4000
const adapt = (step, now) => {
if (step > lateMs) late++; else onTime++
if (late + onTime < 30) return
if ((late > 6 || heavy) && now - changedAt > 1000 && live.quality > .6) {
if (now - raisedAt < 8000) patienceMs = Math.min(64000, patienceMs * 2)
live.quality = Math.max(.6, live.quality * .9); changedAt = now; samples = 0; stats.gpuMs = null; heavy = false
} else if (late < 2 && live.quality < 1 && now - changedAt > patienceMs && !(stats.gpuMs > budgetMs * .65)) {
live.quality = Math.min(1, live.quality * 1.07); changedAt = raisedAt = now; samples = 0; stats.gpuMs = null
}
stats.quality = live.quality
if (judge(live, stats.gpuMs, samples)) regrade()
late = onTime = 0
}

const lift = () => {
const cover = document.getElementById('splash')
if (!cover || cover.classList.contains('lifted')) return
cover.classList.add('lifted')
setTimeout(() => cover.remove(), 320)
}
const flat = document.getElementById('flat')
const render = () => {
const begun = performance.now()
if (live.hexDirty) { sendHexes(); live.hexDirty = false }
aim()
if (flat && !flat.hidden) { stats.frames++; lift(); return }
measure(); cull()
const timed = timer && !query && ++frames % 20 === 0
if (timed) { query = gl.createQuery(); gl.beginQuery(timer.TIME_ELAPSED_EXT, query) }
gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND)
if (live.sceneChanged) {
live.sceneChanged = false
gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null)
gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame); gl.viewport(0, 0, live.gfx.shadow, live.gfx.shadow); gl.clear(gl.DEPTH_BUFFER_BIT)
use(programs.terrainDepth); ground(true); use(programs.modelDepth); things(true)
gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, shadowMap)
}
gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(.77, .81, .85, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
stats.triangles = 0
use(programs.model); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); things(false); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)
for (const cover of programs.terrain ? [programs.terrain] : [programs.terrainLand, programs.terrainWater]) { use(cover); ground() }
gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false)
const k = live.kinds.shade, s = { moving: k.still + k.moving, acting: k.acting }, soft = (s.moving || s.acting) && formOf('shade'); if (soft) { use(programs.shade); gl.bindVertexArray(soft.array); seen(k, soft); act(k, soft) }; const w = live.kinds.leafShade, under = live.look > 1 && w.still && formOf('leafShade'); if (under) { use(programs.shade); gl.bindVertexArray(under.array); seen(w, under) }
const p = live.kinds.plume, puff = p.still && formOf('plume'); if (puff) { use(programs.plume); gl.bindVertexArray(puff.array); draw(p, puff, 0, p.still) }
use(programs.mist); gl.bindVertexArray(mistArray); gl.drawArrays(gl.TRIANGLES, 0, 6)
gl.depthMask(true); gl.bindVertexArray(null)
if (timed) gl.endQuery(timer.TIME_ELAPSED_EXT)
stats.frames++; if (!live.unlaid.size && !live.bare.size && !live.dirty.size) lift(); stats.cpuMs = stats.cpuMs * .9 + (performance.now() - begun) * .1
}
let programs; live.masks = undefined; let shadowMap, shadowFrame; live.groundBuffer = undefined; let groundArray
live.kinds = {}
const allocate = async (linking = link(gl)) => {
programs = await linking(live)
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
texture(0, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, noiseSize, noiseSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseData); gl.generateMipmap(gl.TEXTURE_2D)
const sharper = gl.getExtension('EXT_texture_filter_anisotropic')
if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, phone ? 2 : 4)
live.masks = [1, 2].map((u) => texture(u, gl.LINEAR, gl.CLAMP_TO_EDGE))
live.masks.forEach((mask, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, mask); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, maskSize, maskSize, 0, gl.RG, gl.UNSIGNED_BYTE, softMask) })
live.painted = null
texture(3, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8UI, hexSize, hexSize, 0, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, hexData)
texture(7, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, hexSize, hexSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, tints)
shadowMap = texture(4, gl.LINEAR, gl.CLAMP_TO_EDGE)
deepen(gl, shadowMap, live.gfx.shadow)
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
shadowFrame = gl.createFramebuffer()
gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null)
live.groundBuffer = buffer(hexes * patch * 24, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); groundArray = gl.createVertexArray()
gl.bindVertexArray(groundArray); gl.bindBuffer(gl.ARRAY_BUFFER, live.groundBuffer)
attribute(0, 3, gl.FLOAT, false, 24, 0); attribute(1, 4, gl.BYTE, true, 24, 12); attribute(2, 4, gl.UNSIGNED_BYTE, true, 24, 16); attribute(3, 4, gl.UNSIGNED_BYTE, true, 24, 20)
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW); gl.bindVertexArray(null)
texture(5, gl.LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, riverSize, riverSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, riverData)
digRivers()
paintLeaves(gl)
for (const name in models) {
const k = live.kinds[name] ??= { still: 0, moving: 0, acting: 0, lacks: new Set(), starts: [new Uint32Array(blocks * blocks + 1), new Uint32Array(blocks * blocks + 1)] }
k.steps = []; k.instances = gl.createBuffer(); k.actor = gl.createBuffer(); k.acting = 0
if (k.raw) { gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); gl.bufferData(gl.ARRAY_BUFFER, k.raw, gl.DYNAMIC_DRAW) }
}
mistArray = gl.createVertexArray()
buffer(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1])); gl.bindVertexArray(mistArray); attribute(0, 2, gl.FLOAT, false, 8, 0); gl.bindVertexArray(null)
timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'); query = null
}
await allocate(first)

live.look = live.gfx.look
live.levelOf = (reach) => Math.max(0, live.look + 1 - (live.camera.away > farAway * reach ? 2 : live.camera.away > midAway * reach ? 1 : 0))
const { formOf, waiting, stop: stopBaking } = meshes({ gl, kinds: live.kinds, stride, buffer, attribute, aimSlots, arrived: () => { live.sceneChanged = true; live.wake() } })
live.formOf = formOf

const seenView = new Float32Array(16), axes = Object.keys(live.camera)
live.seenWidth = 0; let prior = 0, quick = false, tour = null
const tick = (now) => {
if (live.stopped) return
requestAnimationFrame(tick)
const step = now - prior; prior = now
if (quick && step < 200) adapt(step, now)
quick = false
let moving = false
for (const k of axes) moving ||= Math.abs(live.goal[k] - live.camera[k]) > .002
const fast = moving || !!tour || !!live.play || live.clock - live.markedAt < .5, active = now - used < (document.hasFocus() ? restAfter : burst), loading = unlaid.size + bare.size > many
const stirred = live.clock - live.stirred < stirFor, quiet = !active && !fast && !stirred && !loading && !live.drifting
const gap = quiet ? idleGap * live.gfx.rest : fast ? fastGap : loading || stirred || live.drifting ? frameGap : calmGap * live.gfx.rest
if (live.resting || document.hidden || gl.isContextLost() || now - live.last < gap || (still && !live.awake)) return
const over = document.querySelector('dialog:modal')
if (stats.frames && over && over.id !== 'home' && over.offsetWidth >= canvas.clientWidth && over.offsetHeight >= canvas.clientHeight) return
const passed = Math.min(.1, (now - live.last) / 1000); live.last = now
live.clock += still || quiet ? 0 : passed
let busy = false
for (const k of axes) { const gap = live.goal[k] - live.camera[k]; if (Math.abs(gap) > .002) { live.camera[k] += gap * (still ? 1 : 1 - Math.exp(-passed * 11)); busy = true } else live.camera[k] = live.goal[k] }
if (live.drifting && !still) {
const s = (now - live.drifting.at) / 1000
live.camera.x = live.goal.x = live.drifting.x + Math.sin(s * .07) * 2.4; live.camera.z = live.goal.z = live.drifting.z + (1 - Math.cos(s * .07)) * 1.6; busy = true
}
if (tour !== null) {
const k = Math.min(1, (now - tour) / 3500), left = (1 - k) ** 3
live.camera.away = live.goal.away + left * 16; live.camera.tilt = live.goal.tilt + left * .22; busy = true
if (k === 1) tour = null
}
if ((unlaid.size || bare.size || dirty.size) && !(fast && flat && !flat.hidden)) {
settle(loading ? 22 : 6)
stats.pending = unlaid.size + bare.size + dirty.size + waiting()
busy = true
}
render()
live.awake = busy
quick = fast && active && !loading && (!flat || flat.hidden)
let changed = live.seenWidth !== canvas.clientWidth
for (let i = 0; i < 16; i++) changed ||= seenView[i] !== live.view[i]
if (changed || live.play?.walkers.size) { seenView.set(live.view); live.seenWidth = canvas.clientWidth; onView() }
}
let used = performance.now()
live.wake = () => { live.awake = true; used = performance.now() }
const listening = new AbortController()
for (const type of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'focus', 'visibilitychange']) addEventListener(type, live.wake, { capture: true, passive: true, signal: listening.signal })
for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { tour = null; live.finish() }, { capture: true, passive: true, signal: listening.signal })
canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: listening.signal })
canvas.addEventListener('webglcontextrestored', async () => {
await allocate()
for (let h = 0; h < hexes; h++) if (tiles[h]) unlaid.add(h)
live.seenFrom = null; live.sceneChanged = true
live.wake()
}, { signal: listening.signal })
requestAnimationFrame(tick)

const slide = (dx, dy) => { const scale = live.goal.away * .62 / canvas.clientHeight, c = Math.cos(live.goal.turn), s = Math.sin(live.goal.turn), a = -dx * scale, b = -dy * scale / Math.sin(live.goal.tilt), limit = extent * .8; live.goal.x = clamp(live.goal.x + a * c + b * s, -limit, limit); live.goal.z = clamp(live.goal.z - a * s + b * c, -limit, limit); live.wake() }
live.glide = (h, away, dx = 0, dy = 0) => { live.goal.x = X[h]; live.goal.z = Z[h]; live.goal.away = away; slide(dx, dy) }

return {
update, recolour, mark, lens, wake: live.wake, stats, hexes, X, Z, near, adjacent, play: show, finish: live.finish, fighting: (h) => h === undefined ? !!live.play?.fights.size : !!live.play?.fights.has(h),
pick: (px, py, rough) => hexAt(...groundUnder(px, py, rough)),
place: (h, up = 0) => {
const walker = !live.cityAt.has(h) && live.crowd.get(h)?.length === 1 && live.play?.walkers.get(h)
if (walker) {
const { nodes, when, long } = walker, legs = nodes.length - 1, done = (1 - (1 - clamp((live.clock - when) / long, 0, 1)) ** 2.2) * legs, i = Math.min(legs - 1, Math.floor(done)), k = done - i, [ox, oz] = nodes[legs]
const x = nodes[i][0] + (nodes[i + 1][0] - nodes[i][0]) * k + X[h] - ox, z = nodes[i][1] + (nodes[i + 1][1] - nodes[i][1]) * k + Z[h] - oz
return live.project(x, Math.max(0, heightOf(x, z)) + up, z)
}
const key = h + ':' + up, hit = shots.get(key)
if (hit) return hit
const at = live.project(X[h], (tiles[h] ? (Number.isNaN(tops[h]) ? tops[h] = Math.max(0, heightOf(X[h], Z[h])) : tops[h]) : 0) + up, Z[h])
shots.set(key, at)
return at
},
corners: (h) => (rims[h] ??= [0, 1, 2, 3, 4, 5].map((k) => { const x = X[h] + Math.cos((k + .5) * Math.PI / 3), z = Z[h] + Math.sin((k + .5) * Math.PI / 3); return [x, Math.max(0, heightOf(x, z)), z] })).map((rim) => live.project(...rim)),
focus: (h, away = live.goal.away, dx, dy) => { if (live.play && performance.now() < live.play.until) live.held = [h, away, dx, dy]; else live.glide(h, away, dx, dy) },
frame: (h, others, width, height, dx, dy, close) => {
const { turn, ...back } = live.goal, c = Math.cos(turn), s = Math.sin(turn)
const reach = (across) => 1.2 + Math.max(0, ...others.map((o) => Math.abs((X[o] - X[h]) * (across ? c : s) + (Z[o] - Z[h]) * (across ? -s : c))))
const away = clamp(Math.max(close ? 0 : back.away, (close ? 1.5 : 2.3) * canvas.clientHeight / .62 * Math.max(reach(true) / width, reach(false) * .8 / height)), 4, 34)
live.held = null
live.goal.tilt = clamp(.62 + (away - 4) * .03, .62, 1.12)
live.glide(h, away, dx, dy)
return back
},
restore: (view) => { live.held = null; Object.assign(live.goal, view); live.wake() },
drift: (on) => {
if (on === !!live.drifting) return
if (on) live.drifting = { at: performance.now(), x: live.goal.x, z: live.goal.z }
else { Object.assign(live.goal, { x: live.drifting.x, z: live.drifting.z }); Object.assign(live.camera, live.goal); live.drifting = null }
live.wake()
},
arrive: (h, away = live.goal.away) => { live.held = null; live.steered = false; Object.assign(live.goal, { x: X[h], z: Z[h], away }); Object.assign(live.camera, live.goal); tour = still ? null : performance.now(); live.wake() },
jump: (h, away) => { live.held = null; live.steered = false; Object.assign(live.goal, { x: X[h], z: Z[h], away }); Object.assign(live.camera, live.goal); live.wake() },
steered: () => !!live.steered, release: () => { live.steered = false }, away: () => live.camera.away,
pan: (dx, dy) => { live.held = null; live.steered ||= !!(dx || dy); slide(dx, dy) },
zoom: (factor) => { live.held = null; live.steered = true; live.goal.away = clamp(live.goal.away * factor, 4, 45); live.goal.tilt = clamp(.62 + (live.goal.away - 4) * .03, .62, 1.12); live.wake() },
spin: (angle) => { live.held = null; live.goal.turn += angle; live.wake() },
rest: (on) => { live.resting = on },
graphics: regrade,
memory: () => ({ groundKb: Math.round((hexes * patch * 24 + triangles.byteLength) / 1024), modelsKb: Math.round(Object.values(live.kinds).reduce((n, k) => k.steps.reduce((sum, form) => sum + (form?.vertices ?? 0), n), 0) * stride / 1024), instances: Object.values(live.kinds).reduce((n, k) => n + k.still + k.moving, 0), instancesKb: Math.round(Object.values(live.kinds).reduce((n, k) => n + (k.still + k.moving) * slotFloats * 4, 0) / 1024), triangles: triangles.length / 3 + Object.values(live.kinds).reduce((n, k) => n + (k.still + k.moving) * (k.steps[2]?.vertices ?? 0) / 3, 0), drawn: stats.triangles, shadowKb: live.gfx.shadow * live.gfx.shadow * 4 / 1024 }),
stop: () => { live.stopped = true; stopBaking(); listening.abort(); if (!live.compiling) gl.getExtension('WEBGL_lose_context')?.loseContext() },
}
}
