import { game, water, yieldNames } from './page.js'
import { place } from './hud.js'

const pictures = new Map(), sprites = new Map()

export const pinned = () => localStorage.resources !== 'off'

export const neededFor = (t) => {
const { sea, improvement } = game.rules.resources[t.resource]
return water.includes(t.terrain) && sea || improvement
}

export const connected = (t) => t.improvement >= 0 && game.rules.improvements[t.improvement].name === neededFor(t) || game.state.cities.some((c) => c.hex === t.hex)

export const aboutResource = (t) => {
const r = game.rules.resources[t.resource], { luxuryPercent, luxuryCap } = game.rules.tuning
const gives = r.yield.flatMap((n, i) => n ? [`+${n} ${yieldNames[i].toLowerCase()}`] : []).join(', ')
const needed = neededFor(t), article = /^[AEIOU]/.test(needed) ? 'an' : 'a'
const link = t.owner !== 0 ? `${article === 'a' ? 'A' : 'An'} ${needed} works it` : connected(t) ? 'Connected' : `Not connected: needs ${article} ${needed}`
const users = game.rules.units.filter((u) => u.resource === r.name && (!u.nation || u.nation === game.rules.nations[game.state.nations[0].type].name)).map((u) => u.name)
const use = r.kind === 'strategic' ? users.length ? ` For ${users.join(', ')}.` : ''
: r.kind !== 'luxury' ? ''
: game.state.books?.have.includes(t.resource) ? ` You already have ${r.name}.` : ` You have no ${r.name} yet: the first gives all cities +${luxuryPercent}% (${luxuryCap}% at most).`
return `${r.name}: ${r.kind} resource${gives && `, ${gives}`}. ${link}.${use}`
}

const kinds = {
bonus: ['#4f8a74', (pen, r) => pen.arc(0, 0, r, 0, Math.PI * 2)],
luxury: ['#b8913f', (pen, r) => {
for (let k = 0; k < 6; k++) pen.lineTo(Math.sin(k * Math.PI / 3) * r * 1.12, -Math.cos(k * Math.PI / 3) * r * 1.12)
pen.closePath()
}],
strategic: ['#83302a', (pen, r) => pen.roundRect(-r * .94, -r * .94, r * 1.88, r * 1.88, r * .28)],
}

export const drawPin = (pen, x, y, radius, t) => {
const { name, kind } = game.rules.resources[t.resource], slug = name.toLowerCase().replaceAll(' ', '-')
const dim = t.owner === 0 && connected(t), ratio = devicePixelRatio, key = `${slug}:${radius}:${ratio}`
let picture = pictures.get(slug)
if (!picture) {
picture = Object.assign(new Image(), { src: `r-${slug}.webp`, onload: () => place() })
pictures.set(slug, picture)
}
if (!picture.complete || !picture.naturalWidth) return
const rim = Math.max(1.5, radius * .13), half = Math.ceil((radius + rim) * 1.2)
let sprite = sprites.get(key)
if (!sprite) {
const [colour, outline] = kinds[kind]
sprite = Object.assign(document.createElement('canvas'), { width: half * 2 * ratio, height: (half * 2 + rim * 2) * ratio })
const ink = sprite.getContext('2d')
ink.scale(ratio, ratio)
ink.translate(half, half)
ink.beginPath()
ink.moveTo(-radius * .4, radius * .8)
ink.lineTo(0, radius + rim * 4)
ink.lineTo(radius * .4, radius * .8)
ink.closePath()
ink.fillStyle = colour
ink.fill()
const bevel = ink.createLinearGradient(-radius, -radius, radius, radius)
bevel.addColorStop(0, '#d9ceb0')
bevel.addColorStop(.35, colour)
bevel.addColorStop(1, '#1c130d')
ink.fillStyle = bevel
ink.beginPath()
outline(ink, radius + rim)
ink.shadowColor = '#000000a0'
ink.shadowBlur = 4
ink.fill()
ink.shadowBlur = 0
ink.beginPath()
outline(ink, radius)
ink.clip()
const wide = kind === 'luxury' ? radius * 2.24 : radius * 2
ink.drawImage(picture, -wide / 2, -wide / 2, wide, wide)
sprites.set(key, sprite)
}
if (dim) pen.globalAlpha = .55
pen.drawImage(sprite, x - half, y - half - radius * .6, half * 2, half * 2 + rim * 2)
pen.globalAlpha = 1
}
