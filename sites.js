import { game, selectedUnit, water } from './page.js'
import { barsCity } from './panels.js'
import { gap, neighbours } from './play.js'

export const advice = (unit) => {
const held = game.advised
if (held?.state === game.state && held.id === unit.id && held.hex === unit.hex) return held.sites
const before = new Set(held?.sites.map((s) => s.hex))
const picked = []
const rings = rounds(unit.hex, 20)
const around = (from, to) => rings.slice(from, to).flatMap((ring, i) => ring.flatMap((hex) => judge(hex, from + i, before.has(hex))))
const near = around(0, 6)
const first = near.length ? 0 : rings.findIndex((ring, away) => away > 5 && ring.some((hex) => judge(hex, away, false).length))
const all = (near.length || first < 0 ? near : around(first, first + 3)).sort((a, b) => b.score - a.score)
const wet = all.filter((s) => s.wet)
for (const found of wet.length ? wet : all) {
if (picked.length === 3 || picked.length && found.score < picked[0].score * .7) break
if (picked.every((s) => gap(s.hex, found.hex) > 2)) picked.push(found)
}
const sites = picked.map((s, i) => ({ hex: s.hex, best: !i, far: s.away > 5 ? s.away : 0, words: `${i ? 'Recommended' : 'Best place'}: ${s.words}` }))
game.advised = { state: game.state, id: unit.id, hex: unit.hex, sites }
return sites
}

export const adviser = () => {
const unit = selectedUnit()
return unit?.owner === 0 && !game.state.ending && game.rules.units[unit.type].name === 'Settler' ? advice(unit) : []
}

const rounds = (from, reach) => {
const rings = [[from]], seen = new Set([from])
while (rings.length <= reach) rings.push(rings.at(-1).flatMap((hex) => neighbours(hex).filter((h) => game.tiles[h] && !seen.has(h) && seen.add(h))))
return rings
}

const judge = (hex, away, kept) => {
const tile = game.tiles[hex]
if (!tile || water.includes(tile.terrain) || tile.terrain === 8 || tile.site > 1 || barsCity(hex) || game.state.cityStates?.some((c) => gap(c.hex, hex) < 1.75 * (game.rules.tuning.cityDistance - .7))) return []
const [, ring = [], outer = []] = rounds(hex, 2)
const near = [hex, ...ring].map((h) => game.tiles[h]), wide = outer.map((h) => game.tiles[h])
const fresh = near.some((t) => t.river >= 0 || t.terrain === 2)
const coast = near.some((t) => t.terrain === 1)
const sum = (list, k) => list.reduce((all, t) => all + t.yields[k], 0)
const worth = (list) => sum(list, 0) * 2 + sum(list, 1) * 1.5 + sum(list, 2) / 2
const owned = new Set(game.tiles.filter((t) => t?.owner === 0 && t.resource >= 0).map((t) => t.resource))
const found = (kind) => [...new Set([...near, ...wide].filter((t) => t.resource >= 0 && !owned.has(t.resource) && game.rules.resources[t.resource].kind === kind).map((t) => t.resource))]
const luxuries = found('luxury'), strategic = found('strategic')
const words = [
fresh ? 'fresh water' : coast ? 'on the coast' : 'no fresh water',
luxuries.length && `${luxuries.length} ${luxuries.length === 1 ? 'luxury' : 'luxuries'} nearby`,
strategic.length && `${strategic.map((r) => game.rules.resources[r].name.toLowerCase()).join(' and ')} nearby`,
sum(near, 0) >= 13 && 'plenty of food',
sum(near, 1) >= 7 && 'good production',
].filter(Boolean).join(', ')
return [{ hex, away, words, wet: fresh || coast, score: (fresh ? 14 : coast ? 8 : 0) + worth(near) + worth(wide) * .35 + luxuries.length * 4 + strategic.length * 2 + (tile.hills ? 1.5 : 0) - away * 1.2 + (kept ? away ? 3 : 8 : 0) }]
}
