import { place } from './hud.js'
import { lensView } from './lens.js'
import { badges, drawBadge, pinBadge, siteSigns } from './pins.js'
import { $, css, game, selectedUnit } from './page.js'

const lands = { Ocean: '#7995a3', Coast: '#97b3b8', Lake: '#97b3b8', Grassland: '#a6ae79', Plains: '#c8b77e', Desert: '#dcc894', Tundra: '#b2ad96', Snow: '#e8e4d8', Mountains: '#ab9a83' }
const parchment = '#d9c9a2', ink = '#4d3b25', patterns = {}
const stamps = new Map()

export const drawFlat = () => {
const sheet = $('flat'), on = localStorage.flat === 'on' && !!game.world
sheet.hidden = !on
badges.flat.length = 0
if (!on) return
const ratio = devicePixelRatio, lens = lensView(), { near, X, Z } = game.world
const width = Math.floor(innerWidth * ratio), height = Math.floor(innerHeight * ratio)
if (sheet.width !== width || sheet.height !== height) Object.assign(sheet, { width, height })
const pen = sheet.getContext('2d')
pen.setTransform(ratio, 0, 0, ratio, 0, 0)
pen.fillStyle = parchment
pen.fillRect(0, 0, innerWidth, innerHeight)
pen.lineCap = 'round'
pen.lineJoin = 'round'
const seen = game.tiles.filter((tile) => {
if (!tile) return false
const [x, y, depth] = game.world.place(tile.hex)
return depth > 0 && x > -120 && x < innerWidth + 120 && y > -120 && y < innerHeight + 120
}).map((tile) => {
const at = game.world.place(tile.hex), corners = game.world.corners(tile.hex)
return { tile, at, corners, size: corners.reduce((sum, [x, y]) => sum + Math.hypot(x - at[0], y - at[1]), 0) / 6 }
}).filter(({ size }) => size)
const around = (points) => {
for (const [x, y] of points) pen.lineTo(x, y)
pen.closePath()
}
const trace = (points) => {
pen.beginPath()
around(points)
}
for (const { tile, corners, size } of seen) {
const land = game.rules.terrains[tile.terrain].name
trace(corners)
pen.fillStyle = lands[land]
pen.fill()
if (['Ocean', 'Coast', 'Lake'].includes(land)) {
pen.fillStyle = pattern(pen, 'waves')
pen.fill()
}
if (lens?.colour[tile.hex]) {
pen.globalAlpha = .55
pen.fillStyle = lens.colour[tile.hex]
pen.fill()
pen.globalAlpha = 1
}
const inner = inset(corners, size * .13).reverse()
pen.moveTo(...inner[0])
around(inner)
pen.fillStyle = 'rgb(77 59 37 / .11)'
pen.fill('evenodd')
trace(corners)
pen.lineWidth = 1
pen.strokeStyle = 'rgb(77 59 37 / .28)'
pen.stroke()
if (lens?.outline && lens.colour[tile.hex]) {
trace(inset(corners, size * .08))
pen.lineWidth = 2
pen.strokeStyle = lens.colour[tile.hex]
pen.stroke()
}
}
drawRivers(pen, seen, near)
drawRoads(pen, seen, near)
const towns = new Set([...game.state.cities, ...game.state.cityStates ?? []].map((c) => c.hex))
for (const { tile, at: [x, y], size } of seen) {
const feature = game.rules.features[tile.feature]?.name
const ground = game.rules.terrains[tile.terrain].name === 'Mountains' ? 'Mountains' : tile.hills && 'Hills'
for (const name of [ground, feature]) if (signs[name]) stamp(pen, name, x, y, size, signs[name])
if (towns.has(tile.hex)) {
const colour = tile.owner >= 0 ? css(game.colours[tile.owner]) : '#c9b79a'
stamp(pen, `town ${colour}`, x, y, size, (brush, px, py, wide) => drawTown(brush, px, py, wide, colour))
} else if (tile.improvement >= 0) {
const name = game.rules.improvements[tile.improvement].name
stamp(pen, `works ${name}`, x + size * .36, y - size * .12, size, (brush, px, py, wide) => drawImprovement(brush, px, py, wide, name))
}
if (tile.resource >= 0 && !towns.has(tile.hex)) pinBadge(pen, x, y + size * .52, size * .27, tile, 'flat')
if (tile.site) drawBadge(pen, x, y + size * .52, size * .29, siteSigns[tile.site])
}
for (const { tile, at: [x, y], corners, size } of seen) {
if (tile.owner < 0) continue
for (const next of near[tile.hex]) {
if (next < 0 || game.tiles[next]?.owner === tile.owner) continue
const k = (Math.round(Math.atan2(Z[next] - Z[tile.hex], X[next] - X[tile.hex]) / (Math.PI / 3)) + 6) % 6
const [from, to] = [corners[(k + 5) % 6], corners[k]].map(([cx, cy]) => [cx + (x - cx) * .045, cy + (y - cy) * .045])
pen.beginPath()
pen.moveTo(...from)
pen.lineTo(...to)
pen.lineWidth = Math.max(3, size * .075)
pen.strokeStyle = css(game.colours[tile.owner])
pen.stroke()
}
}
const chosen = selectedUnit()?.hex
if (chosen >= 0) {
trace(game.world.corners(chosen))
pen.lineWidth = 2.5
pen.strokeStyle = '#fffaf0'
pen.stroke()
}
pen.fillStyle = pattern(pen, 'grain')
pen.fillRect(0, 0, innerWidth, innerHeight)
}

const stamp = (pen, key, x, y, size, draw) => {
const ratio = devicePixelRatio, big = Math.ceil(1.25 ** Math.ceil(Math.log(size) / Math.log(1.25))), id = `${key} ${big} ${ratio}`
let sheet = stamps.get(id)
if (!sheet) {
if (stamps.size > 600) stamps.clear()
sheet = document.createElement('canvas')
sheet.width = sheet.height = Math.ceil(big * 2.4 * ratio)
const brush = sheet.getContext('2d')
brush.setTransform(ratio, 0, 0, ratio, 0, 0)
brush.lineCap = brush.lineJoin = 'round'
draw(brush, big * 1.2, big * 1.2, big)
stamps.set(id, sheet)
}
const wide = sheet.width / ratio * size / big
pen.drawImage(sheet, x - size * 1.2, y - size * 1.2, wide, wide)
}

const inset = (corners, depth) => {
const turn = Math.sign(corners.reduce((sum, [x, y], i) => sum + x * corners[(i + 1) % 6][1] - corners[(i + 1) % 6][0] * y, 0))
const edges = corners.map(([x, y], i) => {
const [tx, ty] = corners[(i + 1) % 6], long = Math.hypot(tx - x, ty - y) || 1
return [x - (ty - y) / long * depth * turn, y + (tx - x) / long * depth * turn, tx - x, ty - y]
})
return edges.map(([x, y, dx, dy], i) => {
const [px, py, ex, ey] = edges[(i + 5) % 6], cross = ex * dy - ey * dx
const k = cross ? ((x - px) * dy - (y - py) * dx) / cross : 0
return cross ? [px + ex * k, py + ey * k] : [x, y]
})
}

const pattern = (pen, name) => {
if (!patterns[name]) {
const tile = document.createElement('canvas'), grain = name === 'grain'
tile.width = grain ? 128 : 26
tile.height = grain ? 128 : 16
const brush = tile.getContext('2d')
if (grain) for (let i = 0; i < 2600; i++) {
brush.fillStyle = i % 2 ? 'rgb(77 59 37 / .09)' : 'rgb(255 250 235 / .12)'
brush.fillRect((i * 73 + i * i * 7) % 128, (i * 151 + i * i * 3) % 127, 1.4, 1.4)
} else {
brush.strokeStyle = 'rgb(240 247 245 / .45)'
brush.lineWidth = 1
brush.beginPath()
brush.arc(7, 10, 5, Math.PI * 1.18, Math.PI * 1.82)
brush.arc(19, 2, 5, Math.PI * .82, Math.PI * .18, true)
brush.stroke()
}
patterns[name] = tile
}
return pen.createPattern(patterns[name], 'repeat')
}

const drawRivers = (pen, seen, near) => {
const flows = new Map(), feeds = new Map(), ranks = new Map()
for (const { tile } of seen) {
const next = tile.river >= 0 ? near[tile.hex][tile.river] : -1
if (next < 0) continue
flows.set(tile.hex, next)
feeds.set(next, [...feeds.get(next) ?? [], tile.hex])
}
const rank = (hex) => {
if (!ranks.has(hex)) {
ranks.set(hex, 1)
ranks.set(hex, 1 + Math.max(0, ...(feeds.get(hex) ?? []).map(rank)))
}
return ranks.get(hex)
}
pen.strokeStyle = '#4c83a8'
for (const { tile, size } of seen) {
const next = flows.get(tile.hex)
if (next === undefined) continue
const here = game.world.place(tile.hex)
const joint = (a, b) => {
const [ax, ay] = game.world.place(Math.min(a, b)), [bx, by] = game.world.place(Math.max(a, b))
const sway = ((a + b) * 7919 % 101 / 101 - .5) * .5
return [(ax + bx) / 2 - (by - ay) * sway, (ay + by) / 2 + (bx - ax) * sway]
}
const end = joint(tile.hex, next), bend = (tile.hex * 37 % 2 ? 1 : -1) * (.14 + tile.hex * 13 % 7 / 50)
pen.lineWidth = size * Math.min(.2, .04 + rank(tile.hex) * .018)
for (const from of feeds.has(tile.hex) ? feeds.get(tile.hex).map((hex) => joint(hex, tile.hex)) : [here]) {
const dx = (end[0] - from[0]) * bend, dy = (end[1] - from[1]) * bend
pen.beginPath()
pen.moveTo(from[0], from[1])
pen.bezierCurveTo(from[0] * .4 + here[0] * .6 - dy, from[1] * .4 + here[1] * .6 + dx, end[0] * .4 + here[0] * .6 + dy, end[1] * .4 + here[1] * .6 - dx, end[0], end[1])
pen.stroke()
}
}
}

const drawRoads = (pen, seen, near) => {
const roads = new Set(game.state.roads), rails = new Set(game.state.rails)
for (const { tile, at: [x, y], size } of seen) {
if (!roads.has(tile.hex)) continue
for (const next of near[tile.hex]) {
if (next < tile.hex || !roads.has(next)) continue
const [tx, ty] = game.world.place(next), rail = rails.has(tile.hex) && rails.has(next)
pen.beginPath()
pen.moveTo(x, y)
pen.lineTo(tx, ty)
pen.lineWidth = Math.max(1.5, size * (rail ? .08 : .06))
pen.strokeStyle = rail ? '#2f2a26' : '#8a6a45'
pen.setLineDash(rail ? [] : [size * .14, size * .1])
pen.stroke()
}
}
pen.setLineDash([])
}

const shape = (pen, x, y, size, points, fill, line = ink) => {
pen.beginPath()
for (const [px, py] of points) pen.lineTo(x + px * size, y + py * size)
if (fill) {
pen.closePath()
pen.fillStyle = fill
pen.fill()
}
if (!line) return
pen.lineWidth = Math.max(1, size * .03)
pen.strokeStyle = line
pen.stroke()
}

const dot = (pen, x, y, radius, fill) => {
pen.beginPath()
pen.arc(x, y, radius, 0, Math.PI * 2)
pen.fillStyle = fill
pen.fill()
}

const trees = (pen, x, y, size, spots, crown) => {
for (const [px, py] of spots) {
shape(pen, x, y, size, [[px, py + .08], [px, py + .18]], null)
dot(pen, x + px * size, y + py * size, size * .12, crown)
dot(pen, x + (px - .03) * size, y + (py - .035) * size, size * .055, 'rgb(255 250 220 / .25)')
}
}

const signs = {
Mountains: (pen, x, y, size) => {
for (const [px, py, wide, high] of [[-.3, .3, .36, .5], [.28, .34, .34, .46], [0, .28, .48, .82]]) {
shape(pen, x, y, size, [[px - wide, py], [px, py - high], [px + wide, py]], '#7f6c57')
shape(pen, x, y, size, [[px, py - high], [px + wide, py], [px + wide * .15, py]], '#5f4e3d', null)
shape(pen, x, y, size, [[px - wide * .3, py - high * .7], [px, py - high], [px + wide * .3, py - high * .7], [px + wide * .08, py - high * .76], [px - wide * .08, py - high * .66]], '#f3efe3', null)
}
},
Hills: (pen, x, y, size) => {
for (const [px, py, wide] of [[-.26, .06, .3], [.24, .16, .34]]) shape(pen, x, y, size, [[px - wide, py], [px - wide * .6, py - wide * .5], [px, py - wide * .72], [px + wide * .6, py - wide * .5], [px + wide, py]], 'rgb(109 90 60 / .3)')
},
Forest: (pen, x, y, size) => trees(pen, x, y, size, [[-.4, .24], [.38, .22], [-.14, .42], [.16, .46], [.02, .2]], '#586f42'),
Rainforest: (pen, x, y, size) => trees(pen, x, y, size, [[-.46, .14], [-.22, .26], [.04, .16], [.3, .27], [.5, .12], [-.34, .46], [-.06, .48], [.22, .49]], '#3d5b40'),
Marsh: (pen, x, y, size) => {
for (const [px, py] of [[-.34, .3], [.05, .45], [.38, .24]]) {
shape(pen, x, y, size, [[px - .14, py + .07], [px + .14, py + .07]], null, '#4c6f7c')
for (const lean of [-.09, 0, .09]) shape(pen, x, y, size, [[px + lean * .4, py + .04], [px + lean, py - .14]], null, '#55603a')
}
},
Floodplains: (pen, x, y, size) => {
for (const [px, py] of [[-.3, .28], [.1, .44], [.32, .22]]) for (const down of [0, .09]) shape(pen, x, y, size, [[px - .15, py + down], [px - .05, py + down - .04], [px + .05, py + down], [px + .15, py + down - .04]], null, '#6f7f3f')
},
Oasis: (pen, x, y, size) => {
shape(pen, x, y, size, [[-.3, .34], [-.12, .25], [.18, .27], [.3, .37], [.1, .46], [-.18, .45]], '#6f9fb0')
shape(pen, x, y, size, [[.22, .34], [.28, -.02]], null)
for (const [px, py] of [[.08, .06], [.14, -.14], [.42, -.13], [.48, .07]]) shape(pen, x, y, size, [[.28, -.02], [px, py]], null, '#4f7038')
},
Reef: (pen, x, y, size) => {
for (const [px, py] of [[-.3, .2], [-.12, .36], [.14, .28], [.32, .4], [.04, .14]]) dot(pen, x + px * size, y + py * size, size * .07, '#c4766a')
},
Ice: (pen, x, y, size) => {
for (const [px, py] of [[-.3, .2], [.06, .42], [.3, .1]]) shape(pen, x, y, size, [[px - .18, py], [px - .04, py - .2], [px + .16, py - .03], [px + .05, py + .08]], '#f6f8f7', '#7f97a4')
},
'Geothermal Fissure': (pen, x, y, size) => {
shape(pen, x, y, size, [[-.24, .42], [-.06, .3], [.02, .4], [.2, .28]], null, '#a2502c')
for (const px of [-.08, .12]) shape(pen, x, y, size, [[px, .24], [px - .07, .12], [px + .05, .02], [px - .03, -.1]], null, '#f3efe3')
},
}

const drawTown = (pen, x, y, size, colour) => {
dot(pen, x, y + size * .08, size * .5, 'rgb(243 236 216 / .85)')
for (const [px, py, wide] of [[-.22, .12, .15], [.22, .14, .15], [0, .3, .19]]) {
shape(pen, x, y, size, [[px - wide, py + .1], [px - wide, py - .06], [px + wide, py - .06], [px + wide, py + .1]], '#efe4c8')
shape(pen, x, y, size, [[px - wide - .04, py - .06], [px, py - .22], [px + wide + .04, py - .06]], colour)
}
}

const drawImprovement = (pen, x, y, size, name) => {
const draw = {
Farm: () => [-.1, 0, .1].forEach((d) => shape(pen, x, y, size, [[-.16, d + .06], [.16, d - .06]], null, '#6c5a22')),
Mine: () => {
shape(pen, x, y, size, [[-.15, .13], [-.15, -.03], [0, -.15], [.15, -.03], [.15, .13]], '#8d7a62')
shape(pen, x, y, size, [[-.06, .13], [-.06, .01], [.06, .01], [.06, .13]], '#2f2417')
},
Pasture: () => {
shape(pen, x, y, size, [[-.18, .02], [.18, .02]], null)
for (const px of [-.13, 0, .13]) shape(pen, x, y, size, [[px, -.09], [px, .11]], null)
},
Camp: () => shape(pen, x, y, size, [[-.17, .12], [0, -.14], [.17, .12]], '#cdb489'),
Plantation: () => [[-.1, -.06], [.08, -.08], [-.04, .08], [.14, .06]].forEach(([px, py]) => dot(pen, x + px * size, y + py * size, size * .055, '#4f6a2c')),
Quarry: () => [[-.14, .02], [.02, .02], [-.06, -.12]].forEach(([px, py]) => shape(pen, x, y, size, [[px, py], [px + .14, py], [px + .14, py + .11], [px, py + .11]], '#c9c2b2')),
}[name]
if (draw) return draw()
shape(pen, x, y, size, [[-.13, .12], [-.13, -.03], [0, -.14], [.13, -.03], [.13, .12]], '#e6d7b4')
}
