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
let picture = pictures.get(file)
if (!picture) {
picture = Object.assign(new Image(), { src: `${file}.webp`, onload: () => place() })
pictures.set(file, picture)
}
if (!picture.complete || !picture.naturalWidth) return
const wide = radius * 2.56
pen.imageSmoothingQuality = 'high'
pen.drawImage(picture, x - wide / 2, y - wide / 2, wide, wide)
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
