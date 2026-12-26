import { game, water, yieldNames } from './page.js'
import { place } from './hud.js'

const pictures = new Map()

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

export const drawPin = (pen, x, y, radius, t, shown) => {
pen.globalAlpha = t.owner === 0 && connected(t) ? .9 * shown : shown
drawBadge(pen, x, y, radius, badgeOf(game.rules.resources[t.resource].name))
pen.globalAlpha = 1
}
