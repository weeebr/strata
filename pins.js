import { fill, game, water } from './page.js'
import { place } from './hud.js'

const pictures = new Map()

export const pinned = () => localStorage.resources !== 'off'

export const neededFor = (t) => {
const { sea, improvement } = game.rules.resources[t.resource]
return water.includes(t.terrain) && sea || improvement
}

export const connected = (t) => t.improvement >= 0 && game.rules.improvements[t.improvement].name === neededFor(t) || game.state.cities.some((c) => c.hex === t.hex)

export const resourceLine = (t, act) => {
const { name } = game.rules.resources[t.resource], needed = neededFor(t)
const need = t.owner <= 0 && !connected(t) ? `needs ${/^[AEIOU]/.test(needed) ? 'an' : 'a'} ${needed}` : ''
return fill(act, { id: t.resource, file: badgeOf(name), name, need })
}

export const badges = { overlay: [], flat: [] }

export const badgeAt = (x, y) => [...badges.overlay, ...badges.flat].find((b) => Math.hypot(x - b.x, y - b.y) <= b.reach)

export const lightBadge = (hex) => {
if (game.badge === hex) return
game.badge = hex
place()
}

export const siteSigns = [null, 'site-village', 'site-camp']

export const badgeOf = (name) => `r-${name.toLowerCase().replaceAll(' ', '-')}`

export const drawBadge = (pen, x, y, radius, file) => {
let badge = pictures.get(file)
if (badge === undefined) {
const picture = Object.assign(new Image(), { src: `${file}.webp`, onload: () => {
pictures.set(file, calmRim(picture))
place()
} })
pictures.set(file, badge = null)
}
if (!badge) return
const wide = radius * 2.56 * badge.width / (badge.width - badge.pad * 2)
pen.imageSmoothingQuality = 'high'
pen.drawImage(badge, x - wide / 2, y - wide / 2, wide, wide)
}

const calmRim = (picture) => {
const side = picture.naturalWidth, pad = Math.round(side * .08), edge = Math.round(side * .075)
const flat = Object.assign(document.createElement('canvas'), { width: side, height: side })
const brush = flat.getContext('2d', { willReadFrequently: true })
brush.drawImage(picture, 0, 0)
const image = brush.getImageData(0, 0, side, side), from = image.data.slice(), to = image.data
const at = (x, y) => (y * side + x) * 4
const open = (x, y) => x < 0 || y < 0 || x >= side || y >= side || from[at(x, y) + 3] < 40
const dark = (i) => Math.max(from[i], from[i + 1], from[i + 2]) < 64
for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
const i = at(x, y)
if (!from[i + 3] || !dark(i)) continue
if (![[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([a, b]) => open(x + a * edge, y + b * edge))) continue
const away = Math.hypot(side / 2 - x, side / 2 - y) || 1
let tone = i
for (let step = 2; step < edge * 3 && dark(tone); step += 2) tone = at(Math.round(x + (side / 2 - x) / away * step), Math.round(y + (side / 2 - y) / away * step))
for (let c = 0; c < 3; c++) to[i + c] = from[tone + c] * .5 + [48, 34, 18][c]
}
brush.putImageData(image, 0, 0)
const badge = Object.assign(document.createElement('canvas'), { width: side + pad * 2, height: side + pad * 2, pad })
const stamp = badge.getContext('2d')
Object.assign(stamp, { shadowColor: '#2a1d0c80', shadowBlur: pad * .8, shadowOffsetY: pad * .35 })
stamp.drawImage(flat, pad, pad)
return badge
}

export const pinBadge = (pen, x, y, radius, t, list) => {
badges[list].push({ hex: t.hex, x, y, reach: radius * 1.28 + 3 })
if (game.badge === t.hex) Object.assign(pen, { shadowColor: '#fff3c4', shadowBlur: 9 })
for (const _ of game.badge === t.hex ? [1, 2, 3] : [1]) drawBadge(pen, x, y, radius, badgeOf(game.rules.resources[t.resource].name))
pen.shadowBlur = 0
}

export const drawPin = (pen, x, y, radius, t, shown) => {
pen.globalAlpha = t.owner === 0 && connected(t) ? .9 * shown : shown
pinBadge(pen, x, y, radius, t, 'overlay')
pen.globalAlpha = 1
}
