import { hammer } from './works.js'
import { models, squads } from './models.js'
import { townStyles } from './works.js'
import { slotFloats, many, lake, snow, clamp, pack, white } from './world-tables.js'

export const actWorld = (live) => {
const { q, r, rules, heightOf, tiles, mounts, chance, busy, dirty, urgent, bare, gather, X, Z, near, flying, grade, canvas, phone, gl, still, hexes, scenery, hexData, hexSlot, tints } = live
live.before = new Map()
live.heading = (ax, az, bx, bz) => Math.atan2(-(bz - az), bx - ax)
live.apart = (a, b) => Math.max(Math.abs(q[a] - q[b]), Math.abs(r[a] - r[b]), Math.abs(q[a] + r[a] - q[b] - r[b]))
const armed = (type) => rules.units[type].class !== 'civil'
const lift = (x, z) => Math.max(.01, heightOf(x, z))
const side = new Set(['wagon', 'catapult', 'barrow', 'howitzer', 'tank', 'cannon'])
const figures = (u, health = u.health) => {
const squad = tiles[u.hex]?.terrain <= lake ? [[['galley', 'galley', 'caravel', 'sailship', 'steamer'][Math.min(4, live.reached[u.owner] ?? 0)], 0, 0, 1.25]] : squads[rules.units[u.type].name] ?? squads.Warrior, alive = squad.length > 2 ? Math.max(1, Math.ceil(squad.length * health / 100)) : squad.length
const out = [], town = live.cityAt.has(u.hex) || tiles[u.hex]?.district ? .45 : 1, look = townStyles[live.kin?.[u.owner]]
const rank = (kind, dx, dz, size, at) => {
const scale = kind === 'banner' ? 1 : .8, loose = kind !== 'banner' && kind !== 'ownRing' && squad.length > 1, key = Math.round(dx * 970 + dz * 4100), own = loose ? (chance(u.id, key, 3) - .5) * (mounts.has(kind) ? .45 : 1) : 0, jx = loose ? (chance(u.id, key, 1) - .5) * .06 : 0, jz = loose ? (chance(u.id, key, 2) - .5) * .06 : 0
out.push({ kind: models[`${kind}~${look}`] ? `${kind}~${look}` : kind, at, dx: (dx + jx) * 1.35 * town * 1.3, dz: (dz + jz) * 1.35 * town * 1.3, skew: own * 1.3, size: size * (kind === 'banner' ? 1.15 : 1.5) * scale * town * (1 + (loose && !mounts.has(kind) ? chance(u.id, key, 4) - .5 : 0) * .17), phase: chance(u.id, Math.round(dx * 90), Math.round(dz * 90)), mounted: mounts.has(kind) || kind === 'banner' ? 1 : 0, tint: pack(live.colours[u.owner]), figure: kind !== 'banner' && kind !== 'shade' && kind !== 'ownRing' })
}
squad.forEach(([kind, dx, dz, size], i) => { rank(kind, dx, dz, size * 1.35, i); rank('shade', dx, dz, size * 1.3 * (mounts.has(kind) ? 1.5 : .65), i) })
rank('ownRing', 0, 0, squad.some(([kind]) => mounts.has(kind)) ? 1.6 : 1.35, 0)
if (armed(u.type) && !(tiles[u.hex]?.terrain <= lake)) rank('banner', -.17, .16, 1.2, 0)
return { list: out, alive }
}
const stand = (f, x, z, turn) => { const c = Math.cos(turn), s = Math.sin(turn), px = x + f.dx * c + f.dz * s, pz = z + f.dz * c - f.dx * s; return [px, lift(px, pz), pz] }

live.muster = () => {
const prior = live.troops
live.troops = new Map()
for (const u of live.army) {
if (busy.has(u.id)) continue
const v = live.spots.get(u.id), { list, alive } = figures(v)
for (const f of list) {
if (f.at >= alive) continue
const [x, y, z] = stand(f, v.x, v.z, v.turn)
if (!live.troops.has(f.kind)) live.troops.set(f.kind, [])
live.troops.get(f.kind).push([x, y, z, v.turn + f.skew + (side.has(f.kind.split('~')[0]) || mounts.has(f.kind.split('~')[0]) ? .75 : 0), f.size, f.phase, 2, f.mounted + (f.figure ? (v.done ? 2 : 0) + (v.rest ? 4 : 0) + (v.sleeps ? 8 : 0) + (v.goes ? 16 : 0) : 0), f.tint, x, y, z, -9])
}
}
for (const kind of new Set([...prior.keys(), ...live.troops.keys()])) {
const before = prior.get(kind), next = live.troops.get(kind)
if (before && next && before.length === next.length && before.every((row, i) => row.every((v, k) => v === next[i][k]))) continue
dirty.add(kind)
urgent.add(kind)
}
if (bare.size <= many) gather(4)
}

const route = (from, to) => {
const path = [from]
for (let at = from; at !== to && path.length < 9;) {
const off = (h) => Math.abs((X[h] - X[from]) * (Z[to] - Z[from]) - (Z[h] - Z[from]) * (X[to] - X[from]))
at = near[at].filter((h) => h >= 0).reduce((best, h) => live.apart(h, to) < live.apart(best, to) || live.apart(h, to) === live.apart(best, to) && off(h) < off(best) ? h : best, at)
if (at === path.at(-1)) break
path.push(at)
}
if (path.at(-1) !== to) path.push(to)
return path
}

live.derive = (prior, seen, oldCities, cities, mine) => {
const blows = [], used = new Set(), took = new Set()
const after = (u) => { const now = seen.get(u.id); return now && now.type === u.type && now.owner === u.owner ? now : null }
const reach = (o) => rules.units[o.type].range || 1
const hurt = [...prior.values()].filter((u) => {
const now = after(u)
if (now) return now.health < u.health
return !seen.has(u.id) && armed(u.type) && !!tiles[u.hex]?.visible && [...prior.values()].some((o) => o.owner !== u.owner && (live.apart(o.hex, u.hex) <= 2 || live.apart(o.hex, u.hex) <= reach(o) && after(o)?.moves < o.moves))
}).sort((a, b) => (a.owner === 0 === mine) - (b.owner === 0 === mine))
const worth = (o, v) => {
if (o.owner === v.owner || !armed(o.type) || used.has(o.id)) return 0
const now = after(o), d = live.apart(o.hex, v.hex), spent = now && o.owner === 0 && mine && now.moves < o.moves
if (d > Math.max(2, reach(o))) return 0
if (now && now.hex === v.hex && d === 1) return 6
if (spent && d <= reach(o)) return 5
if (d === 1 && hurt.includes(o)) return 4
if (rules.units[o.type].ranged && d <= reach(o)) return 2
return d === 1 ? 1 : 0
}
const blow = (o, v, more) => blows.push({ k: 'hit', id: o?.id ?? -1, type: o?.type ?? -1, by: o?.owner ?? -1, from: o?.hex ?? -1, target: v?.id ?? -1, foeType: v?.type ?? -1, foe: v?.owner ?? -1, at: v?.hex ?? -1, dealt: 0, taken: 0, ranged: o ? +!!rules.units[o.type].ranged : 1, dead: 0, city: -1, tower: -1, ...more })
const follow = (o, hex) => { took.add(o.id); blows.push({ k: 'move', id: o.id, type: o.type, owner: o.owner, path: [o.hex, hex] }) }
for (const v of hurt) {
if (used.has(v.id)) continue
const o = [...prior.values()].reduce((best, u) => worth(u, v) > (best ? worth(best, v) : 0) ? u : best, null), now = after(v)
const town = !o && [...oldCities.values()].find((c) => c.owner !== v.owner && live.apart(c.hex, v.hex) <= 2)
if (!o && !town && now) continue
used.add(v.id)
if (o) used.add(o.id)
const end = o && after(o)
blow(o, v, { from: o?.hex ?? (town ? town.hex : -1), dealt: v.health - (now?.health ?? 0), taken: o ? o.health - (end?.health ?? 0) : 0, dead: !now ? 1 : o && !end ? 2 : 0, tower: town ? town.id : -1 })
if (end && !now && end.hex === v.hex && o.hex !== v.hex) follow(o, v.hex)
}
const conquests = []
for (const c of cities) {
const was = oldCities.get(c.hex)
if (!was || !tiles[c.hex]?.visible || was.owner === c.owner && c.health >= was.health) continue
const score = (u) => u && u.owner !== was.owner && armed(u.type) && !used.has(u.id) && live.apart(u.hex, c.hex) <= 2 ? (after(u)?.hex === c.hex ? 5 : 0) + (after(u) && after(u).moves < u.moves ? 3 : 0) + (live.apart(u.hex, c.hex) === 1 || rules.units[u.type].ranged ? 1 : 0) : 0
const o = [...prior.values()].reduce((best, u) => score(u) > score(best) ? u : best, null)
if (o) {
used.add(o.id)
blow(o, null, { at: c.hex, foe: was.owner, city: c.id, dead: after(o) ? 0 : 2 })
if (after(o)?.hex === c.hex) follow(o, c.hex)
}
if (was.owner !== c.owner) conquests.push({ k: 'taken', city: c.id, hex: c.hex, owner: c.owner, from: was.owner })
}
const moves = []
for (const now of seen.values()) {
const was = prior.get(now.id)
if (!was || was.type !== now.type || was.owner !== now.owner || was.hex === now.hex || took.has(now.id) || Math.hypot(was.x - now.x, was.z - now.z) >= 9) continue
moves.push({ k: 'move', id: now.id, type: now.type, owner: now.owner, path: route(was.hex, now.hex) })
}
return [...moves, ...blows, ...conquests]
}

const quiet = () => {
const done = live.play
if (!done) return
live.play = null
live.seenWidth = -1
for (const timer of done.timers) clearTimeout(timer)
for (const k of Object.values(live.kinds)) k.acting = 0
busy.clear()
for (const h of flying) dirty.add('banner')
flying.clear()
urgent.add('banner')
live.muster()
done.resolve()
if (live.held) { live.glide(...live.held); live.held = null }
live.wake()
}
live.finish = () => {
if (!live.play) return
for (const hit of live.play.hits.splice(0)) live.play.onHit?.(hit)
quiet()
}

live.start = (acts, { fast = false, onHit } = {}) => {
quiet()
const t = live.clock, motions = new Map(), walkers = new Map(), tracks = new Map(), ready = new Map(), where = new Map(), hp = new Map(), hits = [], timers = [], cues = [], merged = new Set()
const theirs = acts.some((a) => (a.k === 'move' ? a.owner : a.k === 'hit' ? a.by : 0) !== 0)
const pace = (fast ? .6 : 1) * (theirs ? .85 : 1) * (localStorage.quick === '1' ? .45 : 1)
let resolve, segment = null
const promise = new Promise((done) => resolve = done)
const put = (kind, x, y, z, turn, size, phase, mode, range, tint, fx, fy, fz, from, long = 0) => {
if (!motions.has(kind)) motions.set(kind, [])
const item = [x, y, z, turn, size, phase, mode + Math.min(.999, long / 4), range, tint, fx, fy, fz, from]
motions.get(kind).push(item)
segment?.items.push(item)
}
const take = (id, at) => {
const follows = tracks.has(id)
if (!follows) tracks.set(id, [])
tracks.get(id).push(segment = { at, items: [] })
busy.add(id)
return follows
}
const unit = (id, type, owner, hex) => {
if (!where.has(id)) {
const v = live.before.get(id) ?? live.spots.get(id)
where.set(id, v && v.type === type && v.owner === owner ? { ...v } : { id, type, owner, hex, health: 100, x: X[hex], z: Z[hex], turn: [-1.1, -2.05, -1.55][owner % 3] })
hp.set(id, where.get(id).health)
}
const u = where.get(id)
if (u.hex !== hex) Object.assign(u, { hex, x: X[hex], z: Z[hex] })
return u
}
const spin = (from, to) => Math.round(((Math.atan2(Math.sin(from - to), Math.cos(from - to)) / (Math.PI * 2)) + .5) * 255)
const walk = (f, nodes, turns, old, when, long, waits) => {
const legs = nodes.length - 1, delay = waits ? 0 : .02 + f.phase * .04
for (let i = 0; i < legs; i++) {
const [ax, ay, az] = stand(f, nodes[i][0], nodes[i][1], i ? turns[i] : old), [bx, by, bz] = stand(f, nodes[i + 1][0], nodes[i + 1][1], turns[i])
put(f.kind, bx, by, bz, turns[i] + f.skew, f.size, f.phase, 11, f.mounted + 2 * i + 64 * legs + 2048 * spin(old, turns[0]) + (waits ? 524288 : 0), f.tint, ax, ay, az, when + delay, long)
}
}
const march = (act, when, long, follows) => {
const u = unit(act.id, act.type, act.owner, act.path[0]), last = act.path.at(-1), now = live.spots.get(act.id)
const end = now && now.hex === last && now.owner === act.owner ? [now.x, now.z] : [X[last], Z[last]]
const nodes = act.path.map((h, i) => i === 0 ? [u.x, u.z] : i === act.path.length - 1 ? end : [X[h], Z[h]])
const turns = nodes.slice(1).map(([x, z], i) => live.heading(nodes[i][0], nodes[i][1], x, z))
const waits = take(act.id, when), { list, alive } = figures({ ...u, hex: last }, hp.get(act.id))
for (const f of list) if (f.at < alive) walk(f, nodes, turns, u.turn, when, long, waits)
if (!follows) walkers.set(last, { nodes, when: when + .03, long })
const land = tiles[last]?.terrain
segment = null
if (land > lake && land !== snow) { puff('dust', nodes[0][0], nodes[0][1], 1.1, when, .32); puff('dust', end[0], end[1], 1.1, when + long * .7, .32); for (let i = 1; i < nodes.length; i++) puff('dust', (nodes[i - 1][0] + nodes[i][0]) / 2, (nodes[i - 1][1] + nodes[i][1]) / 2, 1.3, when + long * (i - .5) / (nodes.length - 1), .4) }
else if (land <= lake) for (let i = 1; i < nodes.length; i++) for (let j = 1; j <= 4; j++) puff('wake', nodes[i - 1][0] + (nodes[i][0] - nodes[i - 1][0]) * j / 4, nodes[i - 1][1] + (nodes[i][1] - nodes[i - 1][1]) * j / 4, 1.5, when + long * (i - 1 + j / 4) / (nodes.length - 1), .55)
Object.assign(u, { hex: last, x: end[0], z: end[1], turn: turns.at(-1) })
if (now && now.hex === last) now.turn = u.turn
}
const puff = (kind, x, z, size, when, long, up = 0) => put(kind, x, lift(x, z) + up, z, chance(Math.round(x * 50), Math.round(z * 50)) * 6, size, chance(Math.round(x * 90), Math.round(z * 90)), 17, 0, white, 0, 0, 0, when, long)
const flight = (kind, a, b, size, when, long, arc, phase = 0) => put(kind, b[0], b[1], b[2], live.heading(a[0], a[2], b[0], b[2]), size, phase, 16, arc, white, a[0], a[1], a[2], when, long)
const banners = (hex, owner, kind, when, long, grow = 1) => {
const c = live.cityAt.get(hex), size = c ? grade(c) : 1
for (const side of c?.capital ? [-1, 1] : [-1]) { const x = X[hex] + side * .2, z = Z[hex] + .2; put('banner', x, lift(x, z), z, 0, (c?.capital ? 1.3 + size * .2 : .8 + size * .2) * grow, chance(hex, side + 2), 18, kind, pack(live.colours[owner]), 0, 0, 0, when, long) }
}
const ring = (hex, when) => { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; puff('dust', X[hex] + Math.cos(a) * .6, Z[hex] + Math.sin(a) * .6, 1.7, when + i * .015, .6, .02) } }
const against = (a) => theirs && (a.k === 'hit' && a.foe === 0)
const longest = acts.reduce((n, a) => Math.max(n, a.k === 'move' && !against(a) ? a.path.length - 1 : 0), 0)
const rest = Math.min(.7, .2 * longest * pace + .06)
let end = 0, tail = 0, clashed = 0, queue = 0, started = 0, fought = 0
for (const [n, act] of acts.entries()) {
segment = null
if (merged.has(act)) continue
const slot = theirs ? against(act) ? (acts.some((a) => a.k === 'move') ? rest : 0) + Math.min(.24, .12 * fought++) : Math.min(.3, .05 * started++) : queue
const when = t + Math.max(slot * pace, ready.get(act.id) ?? 0)
if (act.k === 'move') {
if (act.path.length < 2) continue
const long = Math.min(theirs ? .7 : .9, .2 * (act.path.length - 1)) * pace
march(act, when, long)
ready.set(act.id, when - t + long)
end = Math.max(end, when - t + long + .06)
if (!theirs) queue = (when - t + long + .04) / pace
continue
}
if (act.k === 'found') {
flying.add(act.hex); dirty.add('banner'); urgent.add('banner')
banners(act.hex, act.owner, 1, when, .45 * pace, 1.25)
ring(act.hex, when)
tail = Math.max(tail, when - t + .8)
end = Math.max(end, when - t + .1)
continue
}
if (act.k === 'work') {
const worker = unit(act.id, act.type, act.owner, act.hex), { list } = figures(worker)
for (let i = 0; i < 3; i++) {
const at = when + i * .36 * pace, waits = take(act.id, at)
for (const f of list) { const [x, y, z] = stand(f, worker.x, worker.z, worker.turn); put(f.kind, x, y, z, worker.turn + f.skew, f.size, f.phase, 12, f.mounted + 4 * waits, f.tint, x, y, z, at, .36 * pace) }
}
segment = null
hammer(act.hex, X[act.hex], Z[act.hex], when + .2 * pace, puff)
for (const [i, [kind, x, y, z, turn, size, phase, , , tint]] of (act.trees || []).entries()) {
const falls = when + (1 + (i % 7) * .07) * pace
put(kind, x, y, z, turn, size, phase, 14, 1, tint, x, y, z, falls)
if (i % 3 === 0) puff('dust', x, z, 1.5, falls + .2, .5, .03)
}
tail = Math.max(tail, when - t + (act.trees ? 2.6 : 1.3) * pace)
end = Math.max(end, when - t + .1)
continue
}
if (act.k === 'nuke') {
const x = X[act.hex], z = Z[act.hex], big = act.size
const round = (kind, count, far, size, at, long, up) => { for (let i = 0; i < count; i++) { const a = i / count * Math.PI * 2 + up * 3; puff(kind, x + Math.cos(a) * far * big * (.86 + .14 * (i % 3)), z + Math.sin(a) * far * big * (.86 + .14 * (i % 3)), size * big, at, long, up * big) } }
puff('fireball', x, z, 14 * big, when, .8, .1)
round('fireball', 6, .3, 7, when + .05, .9, .05)
for (let k = 0; k < 3; k++) round('soot', 9 + k * 5, .45 + k * .42, 5.5 - k, when + .15 + k * .2, 1.4, .01)
for (let k = 0; k < 9; k++) puff('soot', x, z, (8 - k * .35) * big, when + .2 + k * .08, 2.9 - k * .08, k * .16 * big)
round('fireball', 7, .42, 8, when + .65, 2.1, 1.3)
round('soot', 9, .48, 9, when + .85, 2.8, 1.36)
round('billow', 7, .4, 10, when + .9, 2.8, 1.55)
round('billow', 4, .2, 11, when + 1, 2.8, 1.74)
puff('billow', x, z, 13 * big, when + 1.1, 2.8, 1.86 * big)
tail = Math.max(tail, when - t + 4)
end = Math.max(end, when - t + 1.6)
continue
}
if (act.k === 'claim' || act.k === 'built') {
for (let i = 0; i < 7; i++) puff('shine', X[act.hex] + (i && Math.cos(i * 1.0472) * .55), Z[act.hex] + (i && Math.sin(i * 1.0472) * .55), i ? .8 : 1.5, when + i * .07 * pace, .8 * pace, .1)
if (act.k === 'built') ring(act.hex, when)
tail = Math.max(tail, when - t + 1.3 * pace)
continue
}
if (act.k === 'grow') {
flying.add(act.hex); dirty.add('banner'); urgent.add('banner')
banners(act.hex, act.owner, 1, when, .55 * pace, 1.45)
puff('shine', X[act.hex], Z[act.hex], 1.8, when + .15 * pace, .9 * pace, .2)
tail = Math.max(tail, when - t + 1.1 * pace)
continue
}
if (act.k === 'wonder') {
const raised = when + .9, built = [...scenery[act.hex]?.values() ?? []].flat().filter((i) => i[6] === 18.3).sort((a, b) => b[4] - a[4])[0], x = built?.[0] ?? X[act.hex], z = built?.[2] ?? Z[act.hex]
ring(act.hex, raised)
for (let i = 0; i < 24; i++) { const a = i * 2.4; puff('clash', x + Math.cos(a) * (.1 + (i % 4) * .05), z + Math.sin(a) * (.1 + (i % 4) * .05), 1.5, raised + i * .09, .7, .12 + (i % 8) * .06) }
for (let i = 0; i < 4; i++) puff('shine', x, z, 2.2 - (i % 2) * .5, raised + i * .55, 1.1, .08)
tail = Math.max(tail, raised - t + 3.2)
continue
}
if (act.k === 'taken') {
flying.add(act.hex); dirty.add('banner'); urgent.add('banner')
const from = Math.max(when, t + clashed)
ring(act.hex, from + .2 * pace)
for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .4, bx = X[act.hex] + Math.cos(a) * .62, bz = Z[act.hex] + Math.sin(a) * .62, at = from + i * .07 * pace; puff('blast', bx, bz, 1.7, at, .3 * pace, .12); puff('dust', bx, bz, 1.3, at + .05 * pace, .55 * pace, .05); puff('soot', X[act.hex] + Math.cos(a) * .36, Z[act.hex] + Math.sin(a) * .36, 1.2, at + .14 * pace, .8 * pace, .2) }
if (live.cityAt.get(act.hex)?.built?.some((b) => /Walls$/.test(rules.buildings[b]?.name))) for (let i = 0; i < 20; i++) {
const a = i * 2.39996, far = .96 + (i % 4) * .07, at = from + (i % 5) * .06 * pace, x = X[act.hex] + Math.cos(a) * .76, z = Z[act.hex] + Math.sin(a) * .76, ox = X[act.hex] + Math.cos(a) * far, oz = Z[act.hex] + Math.sin(a) * far
flight('ashlar', [x, lift(x, z) + .16 + (i % 3) * .05, z], [ox, lift(ox, oz), oz], .55 + (i % 3) * .15, at, .55 * pace, .12, i / 20)
if (i % 2 === 0) puff('dust', ox, oz, 1.6, at + .5 * pace, .7, .02)
}
for (let i = 0; i < 12; i++) { const a = i * 2.39996, far = .12 + (i % 4) * .11; puff('soot', X[act.hex] + Math.cos(a) * far, Z[act.hex] + Math.sin(a) * far, 2.4 - (i % 3) * .35, from + .15 * pace + i * .14, 1.4, .18 + (i % 3) * .08) }
tail = Math.max(tail, from - t + 3.1)
banners(act.hex, act.from, 0, from, .32 * pace)
banners(act.hex, act.owner, 1, from + .32 * pace, .38 * pace)
for (let i = 0; i < 12; i++) { const a = i * 2.39996, near = i < 8, [out, back] = near ? [.16, .98] : [1.05, .3], spot = (d, turn) => { const x = X[act.hex] + Math.cos(turn) * d, z = Z[act.hex] + Math.sin(turn) * d; return [x, lift(x, z), z] }; flight(near ? 'worker' : 'swordsman', spot(out, a), spot(back, a + (near ? .35 : 0)), near ? 1.35 : 1.2, from + (near ? .05 + i * .05 : .4 + (i - 8) * .08) * pace, (near ? 1.3 : .9) * pace, .012, chance(act.hex, i)) }
end = Math.max(end, from - t + .7 * pace)
tail = Math.max(tail, from - t + 1.7 * pace)
continue
}
if (act.k !== 'hit') continue
const attacker = act.id >= 0 ? unit(act.id, act.type, act.by, act.from) : null, victim = act.target >= 0 ? unit(act.target, act.foeType, act.foe, act.at) : null
const town = act.city >= 0, shooting = !!act.ranged
const name = attacker ? rules.units[attacker.type].name : '', siege = !!attacker && rules.units[attacker.type].class === 'siege', armour = /^Tank$|Armour/.test(name), gun = armour || /Cannon|Bombard|Artillery|Anti-Tank/.test(name), heavy = siege || armour
const pole = /Spearman|Pikeman|Hoplite|Knight|Horseman|Llanero|Impi/.test(name)
const rifle = /Musketman|Infantry|Ranger|Machine Gun|Special Forces|Anti-Tank|Helicopter|Redcoat|Janissary|Garde|Digger/.test(name), aims = shooting || rifle || armour
const air = !!attacker && rules.units[attacker.type].class === 'air'
const contact = (air ? .4 : aims ? siege || gun ? .4 : .36 : heavy ? .27 : .22) * pace, hold = .06 * pace
const vx = victim ? victim.x : X[act.at], vz = victim ? victim.z : Z[act.at]
const source = attacker ? [attacker.x, attacker.z] : act.from >= 0 ? [X[act.from], Z[act.from]] : [vx + 1.7, vz - .4]
const [ax, az] = source, face = live.heading(ax, az, vx, vz), strike = when + contact
const moveIn = attacker && acts.slice(n + 1).find((a) => a.k === 'move' && a.id === act.id && a.path.at(-1) === act.at && a.path[0] === act.from)
if (attacker) {
const mounted = !!squads[name]?.some(([k]) => mounts.has(k)), share = aims ? 0 : town ? .52 : mounted ? .76 : .7
const sx = ax + (vx - ax) * share, sz = az + (vz - az) * share
const had = hp.get(act.id), after = act.dead === 2 ? 0 : had - act.taken
const { list, alive } = figures(attacker, had), left = after > 0 ? figures(attacker, after).alive : 0
hp.set(act.id, after)
const falls = (f) => left === 0 || f.at >= left && f.figure
const waits = take(act.id, when)
for (const f of list) {
if (f.at >= alive || air && !falls(f)) continue
const [hx, hy, hz] = stand(f, ax, az, face), turned = spin(attacker.turn, face)
if (aims) put(f.kind, hx, hy, hz, face + f.skew, f.size, f.phase, 15, f.mounted + (siege ? 2 : 0) + 4 * waits + 8 * turned, f.tint, hx, hy, hz, when, contact)
else { const [px, py, pz] = stand(f, sx, sz, face); put(f.kind, hx, hy, hz, face + f.skew, f.size, f.phase, 12, f.mounted + (pole ? 2 : 0) + 4 * waits + 8 * turned, f.tint, px, py, pz, when, contact + hold) }
if (!falls(f)) continue
const lost = segment.items.at(-1), [fx, fy, fz] = aims ? [hx, hy, hz] : stand(f, sx, sz, face), group = segment
lost[8] = (lost[8] & 0xffffff | Math.round((contact + hold) * 100) << 24) >>> 0
segment = null
if (f.kind !== 'shade' && f.kind !== 'ownRing') put(f.kind, fx, fy, fz, face + f.skew, f.size, f.phase, 14, f.mounted + 2, f.tint, fx, fy, fz, strike + hold)
segment = group
}
attacker.turn = face
const now = live.spots.get(act.id)
if (now && now.hex === act.from) now.turn = face
if (moveIn && left) {
merged.add(moveIn)
Object.assign(attacker, { x: sx, z: sz })
march(moveIn, strike + hold, .2 * pace, true)
}
segment = null
if (aims) {
const from = [ax, lift(ax, az) + .2, az], y = lift(vx, vz) + (town ? .3 : .1)
if (air) {
const plane = squads[name]?.[0][0] ?? 'fighter', over = [vx, y + .3, vz], up = [ax, from[1] + .3, az]
flight(plane, up, over, 1.3, when, contact, .35)
flight(plane, over, up, 1.3, strike, contact, .35)
puff('blast', vx, vz, 2.6, strike, .34, .2)
puff('dust', vx, vz, 2, strike + .04, .4, .05)
} else if (siege || gun) {
for (let i = 0; i < 2; i++) flight('shot', from, [vx + (i - .5) * .12, y, vz], 2.4, when + (contact - .3 * pace) + i * .03, .3 * pace, gun ? .08 : .6, i)
if (gun) for (const f of list) {
if (!f.mounted || !f.figure || f.at >= alive) continue
const [hx, , hz] = stand(f, ax, az, face), fire = strike - .22 * pace, x = hx + Math.cos(face) * .2, z = hz - Math.sin(face) * .2
puff('blast', x, z, 2.7, fire, .2 * pace, .1)
puff('clash', x, z, 2, fire, .14 * pace, .06)
for (let i = 0; i < 3; i++) puff('muzzle', x + Math.cos(face) * i * .11, z - Math.sin(face) * i * .11, 3.2 - i * .5, fire + .05 + i * .05, .75, .08 + i * .03)
}
if (gun) puff('soot', vx, vz, 2.6, strike + .06, .8, .08)
} else if (rifle) for (let i = 0; i < 5; i++) {
const x = ax + (vx - ax) * .13 + (chance(act.at, i, 84) - .5) * .42, z = az + (vz - az) * .13 + (chance(act.at, i, 85) - .5) * .42, at = strike - .2 * pace + i * .025 * pace
puff('muzzle', x, z, 1.7, at, .4, .12)
puff('blast', x, z, 1.4, at, .15, .13)
} else for (let i = 0; i < 9; i++) {
const dx = (chance(act.at, i, 82) - .5) * .32, dz = (chance(act.at, i, 83) - .5) * .32
flight('arrow', [from[0] + dx * .6, from[1], from[2] + dz * .6], [vx + dx, y, vz + dz], 1.6, strike - .3 * pace + (i % 5) * .012, .3 * pace, .32, i / 9)
}
}
} else {
const from = [ax, lift(ax, az) + .5, az], y = lift(vx, vz) + .06
for (let i = 0; i < 9; i++) { const dx = (chance(act.at, i, 82) - .5) * .32, dz = (chance(act.at, i, 83) - .5) * .32; flight('arrow', from, [vx + dx, y, vz + dz], 1.6, when + .08 * pace + (i % 5) * .012, .3 * pace, .3, i / 9) }
}
if (victim) {
const health = hp.get(act.target), after = act.dead === 1 ? 0 : health - act.dealt
const { list, alive } = figures(victim, health), left = after > 0 ? figures(victim, after).alive : 0
hp.set(act.target, after)
const back = live.heading(vx, vz, ax, az), far = .15 / Math.max(.01, Math.hypot(ax - vx, az - vz)), px = vx - (ax - vx) * far, pz = vz - (az - vz) * far
const waits = take(act.target, strike)
for (const f of list) {
if (f.at >= alive) continue
const [hx, hy, hz] = stand(f, vx, vz, back), turned = spin(victim.turn, back)
if (left && (f.at < left || !f.figure)) { const [bx, by, bz] = stand(f, px, pz, back); put(f.kind, hx, hy, hz, back + f.skew, f.size, f.phase, 13, f.mounted + 4 * waits + 8 * turned, f.tint, bx, by, bz, strike) }
else if (f.kind !== 'shade' && f.kind !== 'ownRing') put(f.kind, hx, hy, hz, back + f.skew, f.size, f.phase, 14, f.mounted + 2 * waits + 8 * turned, f.tint, hx, hy, hz, strike)
}
victim.turn = back
const now = live.spots.get(act.target)
if (now && now.hex === act.at) now.turn = back
}
segment = null
const mx = attacker && !aims ? ax + (vx - ax) * .66 : vx, mz = attacker && !aims ? az + (vz - az) * .66 : vz
puff('clash', mx, mz, shooting ? .8 : 1.1, strike, .2, .12)
puff('dust', mx + .09, mz + .06, heavy ? 2.6 : 1.8, strike, .45, .03)
puff('dust', mx - .1, mz - .02, 1.4, strike + .03, .45, .02)
if (town) {
for (let i = 0; i < 4; i++) { const a = face + Math.PI + (i - 1.5) * .42, x = X[act.at] + Math.cos(a) * .55, z = Z[act.at] - Math.sin(a) * .55; puff('dust', x, z, 1.8, strike + i * .025, .42, .08); flight('shot', [x, lift(x, z) + .24, z], [x + Math.cos(a + i - 1.5) * .26, lift(x, z), z - Math.sin(a + i - 1.5) * .26], .75, strike + i * .02, .28, .22, i) }
if (gun) puff('blast', vx, vz, 2.4, strike, .34, .2)
if (siege && !gun) for (let i = 0; i < 5; i++) puff('dust', vx + (chance(act.at, i, 86) - .5) * .4, vz + (chance(act.at, i, 87) - .5) * .4, 4.2 - i * .4, strike + i * .035, .6, .04 + .035 * i)
if (live.cityAt.has(act.at) && !acts.some((a) => a.k === 'taken' && a.hex === act.at)) banners(act.at, live.cityAt.get(act.at).owner, 2, strike, .26, 1.04)
}
hits.push(act)
cues.push([act, (strike - t) * 1000])
const over = strike - t + (air ? contact : (shooting ? .2 : moveIn ? .28 : .25) * pace)
clashed = Math.max(clashed, strike - t + .1)
end = Math.max(end, over)
ready.set(act.id, over)
if (act.dead) tail = Math.max(tail, strike - t + .95)
if (!theirs) queue = over / pace
}
for (const track of tracks.values()) {
track.sort((a, b) => a.at - b.at)
for (let i = 0; i + 1 < track.length; i++) for (const item of track[i].items) {
const ticks = clamp(Math.round((track[i + 1].at - item[12]) * 100), 0, 254)
item[8] = (item[8] & 0xffffff | ticks << 24) >>> 0
}
}
const ms = end * 1000
const own = acts.find((a) => a.k === 'hit' && (a.by === 0 || a.foe === 0)), cue = own && cues.find(([a]) => a === own)?.[1]
const ends = own ? [own.at, own.from >= 0 ? own.from : own.at] : [], middle = own && { x: (X[ends[0]] + X[ends[1]]) / 2, z: (Z[ends[0]] + Z[ends[1]]) / 2 }
const inside = (h, side, edge) => { const [sx, sy] = live.project(X[h], lift(X[h], Z[h]), Z[h]); return sx > side && sy > edge && sx < canvas.clientWidth - side && sy < canvas.clientHeight - edge }
const seen = cue !== undefined
if (seen && !(live.steered && document.body.classList.contains('sim')) && !ends.every((h) => inside(h, 56, 96))) Object.assign(live.goal, middle)
const lasts = Math.max(tail * 1000, ms + 60)
live.seenWidth = -1
live.play = { fights: new Set(acts.flatMap((a) => a.k === 'hit' ? [a.at, a.from] : [])), promise, resolve, onHit, hits, timers, walkers, acts, until: performance.now() + ms }
for (const [act, at] of cues) timers.push(setTimeout(() => { const i = live.play.hits.indexOf(act); if (i >= 0) live.play.hits.splice(i, 1); if (!phone) live.shakeAt = performance.now(), live.shakeHard = !!act.dead; live.play.onHit?.(act) }, at))
timers.push(setTimeout(() => { resolve(); if (live.held) { live.glide(...live.held); live.held = null } }, ms), setTimeout(quiet, lasts))
live.muster()
for (const [name, list] of motions) {
const k = live.kinds[name], data = new Float32Array(list.length * slotFloats), raw = new Uint32Array(data.buffer)
list.forEach((i, at) => { data.set(i, at * slotFloats); raw[at * slotFloats + 8] = i[8] })
k.acting = list.length
gl.bindBuffer(gl.ARRAY_BUFFER, k.actor); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
live.formOf(name, live.levelOf(live.quality < .8 ? .8 : 1))
}
live.last = Math.min(live.last, performance.now() - 16)
live.wake()
return promise
}

const show = (acts, { fast, onHit } = {}) => {
if (still) { live.finish(); for (const act of acts ?? []) if (act.k === 'hit') onHit?.(act); return Promise.resolve() }
if (acts) { const all = [...acts, ...live.extras ?? []]; live.extras = []; if (all.length) return live.start(all, { fast, onHit }); quiet(); return Promise.resolve() }
if (!live.play) return Promise.resolve()
if (fast) return live.start(live.play.acts, { fast, onHit })
live.play.onHit = onHit
return live.play.promise
}

const recolour = (next) => {
live.colours = next
live.tint()
for (let h = 0; h < hexes; h++) if (scenery[h] && (tiles[h]?.owner >= 0 || live.cityAt.has(h))) bare.add(h)
live.seenFrom = null
live.wake()
}
let tinted
const lens = (colours, rim) => {
if (colours === tinted) return
tinted = colours
tints.fill(0)
colours?.forEach((colour, h) => {
if (!colour) return
const value = parseInt(colour.slice(1), 16)
tints.set([value >> 16, value >> 8 & 255, value & 255, rim ? 255 : 128], hexSlot(h))
})
live.hexDirty = true
live.wake()
}
const mark = (flags) => {
let key = '', at = -1
for (const [h, f] of flags) if (f & 4 && !(f & 8)) { key += h + ' '; at = h }
if (key && key !== live.markedKey && !still) { live.markedAt = live.clock; live.markedHex = at }
live.markedKey = key
for (const h of live.priorFlags.keys()) if (!flags.has(h)) {
hexData[hexSlot(h) + 1] = 0
live.hexDirty = true
}
for (const [h, f] of flags) if (live.priorFlags.get(h) !== f) {
hexData[hexSlot(h) + 1] = f
live.hexDirty = true
}
live.priorFlags = flags
live.wake()
}
Object.assign(live, { recolour, mark, lens, show })
}
