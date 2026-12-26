import { $, game, yieldNames } from './page.js'
import { drawLens, lensView } from './lens.js'
import { drawBadge, drawPin, pinned, siteSigns } from './pins.js'
import { place } from './hud.js'

export const drawOverlay = () => {
const canvas = $('overlay'), ratio = devicePixelRatio, width = Math.round(innerWidth * ratio), height = Math.round(innerHeight * ratio)
const view = lensView()
const counting = localStorage.yields === 'on'
if (canvas.counting !== counting) {
canvas.counting = counting
$('lens-yields').setAttribute('aria-pressed', counting)
}
drawLens(view)
const marked = !!game.state && pinned() && localStorage.flat !== 'on', wanted = !!view || counting || marked || localStorage.flat !== 'on' && !!game.tiles?.some((t) => t?.site)
if (!wanted && !canvas.painted) return
canvas.painted = wanted
if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
const pen = canvas.getContext('2d')
pen.setTransform(1, 0, 0, 1, 0, 0)
pen.clearRect(0, 0, width, height)
if (!wanted) return
pen.setTransform(ratio, 0, 0, ratio, 0, 0)
const projected = [], colours = ['#a6cd7a', '#eda36c', '#e9c35b', '#84c7e0', '#d6aadd']
const project = h => projected[h] ??= game.world.place(h, .05)
const towns = new Set(game.state?.cities.map((c) => c.hex)), shown = Math.min(1, Math.max(0, (42 - game.world.away()) / 6))
for (const tile of game.tiles) {
if (!tile) continue
const [x, y, depth] = project(tile.hex)
if (depth <= 0 || x < -80 || x > innerWidth + 80 || y < -80 || y > innerHeight + 80) continue
const pin = marked && shown > 0 && tile.resource >= 0 && !towns.has(tile.hex)
if (!pin && !view && !counting && !tile.site) continue
const sides = game.world.near[tile.hex].map(h => h >= 0 ? project(h) : null)
for (let k = 0; k < 6; k++) sides[k] ??= sides[(k + 3) % 6] ? [2 * x - sides[(k + 3) % 6][0], 2 * y - sides[(k + 3) % 6][1]] : [x, y]
const tint = view?.colour[tile.hex]
if (tint) {
const inset = view.outline ? .92 : 1
pen.beginPath()
for (let k = 0; k < 6; k++) {
const [ax, ay] = sides[k], [bx, by] = sides[(k + 1) % 6]
pen.lineTo(x + ((x + ax + bx) / 3 - x) * inset, y + ((y + ay + by) / 3 - y) * inset)
}
pen.closePath()
pen.fillStyle = tint + (view.outline ? '59' : '66')
pen.fill()
if (view.outline) {
pen.strokeStyle = tint
pen.lineWidth = 2
pen.stroke()
}
}
const size = Math.min(24, Math.max(11, Math.hypot(sides[0][0] - x, sides[0][1] - y) * .2))
const low = Math.max(...sides.map(([, cy], k) => (cy + sides[(k + 1) % 6][1] + y) / 3))
const coin = Math.round(Math.min(27, Math.max(15, Math.hypot(sides[0][0] - x, sides[0][1] - y) * .165)))
const under = y + Math.max(size * .54 + coin * 1.1, Math.min(size * 1.06 + coin * 1.1, low - y - coin * 1.05))
if (pin) drawPin(pen, x, under, coin, tile, shown)
if (tile.site && localStorage.flat !== 'on') drawBadge(pen, x, under, coin, siteSigns[tile.site])
const flat = localStorage.flat === 'on'
if (!counting || flat && (tile.site || towns.has(tile.hex) || game.state.cityStates?.some((c) => c.hex === tile.hex))) continue
const lift = flat && tile.resource >= 0 ? size * .6 : 0
const items = tile.yields.map((value, i) => [i, value]).filter(([, value]) => value > 0)
for (const [n, [i, value]] of items.entries()) {
const row = Math.floor(n / 3), count = Math.min(3, items.length - row * 3)
const cx = x + (n % 3 - (count - 1) / 2) * size * 1.08, cy = y - lift + (row - (Math.ceil(items.length / 3) - 1) / 2) * size * 1.08
pen.beginPath()
pen.arc(cx, cy, size / 2, 0, Math.PI * 2)
pen.fillStyle = '#19130ee6'
pen.strokeStyle = colours[i]
pen.lineWidth = 1.5
pen.fill()
pen.stroke()
const image = glyph(i, colours[i])
if (image.complete) pen.drawImage(image, cx - size * .36, cy - size * .4, size * .72, size * .72)
if (value < 2) continue
pen.font = `700 ${Math.round(size * .55)}px sans-serif`
pen.textAlign = 'center'
pen.lineWidth = 3
pen.strokeStyle = '#19130e'
pen.strokeText(value, cx + size * .32, cy + size * .5)
pen.fillStyle = '#faf6ec'
pen.fillText(value, cx + size * .32, cy + size * .5)
}
}
}

export const glyphs = []

export const glyph = (i, colour) => {
if (glyphs[i]) return glyphs[i]
const symbol = $('i-' + yieldNames[i])
const image = new Image()
image.onload = () => place()
image.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="${colour}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" color="${colour}">${symbol.innerHTML}</svg>`)
return glyphs[i] = image
}
