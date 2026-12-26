import { $, game, labels } from './page.js'
import { label } from './hud.js'

export const drawNaturals = () => {
const { X, Z } = game.world
for (const [name, found] of Map.groupBy(game.state.wonders ?? [], ([, name]) => name)) {
const hexes = found.map(([hex]) => hex)
const x = hexes.reduce((sum, h) => sum + X[h], 0) / hexes.length, z = hexes.reduce((sum, h) => sum + Z[h], 0) / hexes.length
const hex = hexes.toSorted((a, b) => Math.hypot(X[a] - x, Z[a] - z) - Math.hypot(X[b] - x, Z[b] - z))[0]
const seen = hexes.some((h) => game.tiles[h]?.visible)
label(`natural ${name}`, hex, 1.1, `marvel${seen ? '' : ' unseen'}`, `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0l1.9 6.1L16 8l-6.1 1.9L8 16l-1.9-6.1L0 8l6.1-1.9z"/></svg><b>${name}</b>`)
$('labels').prepend(labels.get(`natural ${name}`).el)
}
}

let judged = 0, later

export const tuckNaturals = () => {
const plates = [...labels].filter(([key, item]) => key.startsWith('natural ') && item.el.style.display !== 'none')
clearTimeout(later)
if (!plates.length) return
const wait = judged + 150 - performance.now()
if (wait > 0) {
for (const [, item] of plates) if (item.tucked) item.el.style.display = 'none'
later = setTimeout(() => {
for (const [, item] of plates) item.el.style.display = ''
tuckNaturals()
}, wait)
return
}
judged = performance.now()
const { near } = game.world
const solid = [...labels].filter(([key, item]) => !key.startsWith('natural ') && item.at && item.el.style.display !== 'none')
for (const [, item] of plates) {
const [x, y] = game.world.place(item.hex), next = near[item.hex].find((h) => h >= 0), [nx, ny] = game.world.place(next)
item.el.classList.toggle('far', Math.hypot(nx - x, ny - y) < 64)
}
const boxes = new Map(solid.map(([, other]) => [other, other.el.getBoundingClientRect()]))
const tucked = plates.filter(([, item]) => {
const box = item.el.getBoundingClientRect()
const covers = solid.some(([, other]) => {
if (Math.abs(other.at[0] - item.at[0]) > 220 || Math.abs(other.at[1] - item.at[1]) > 100) return false
const b = boxes.get(other)
return box.left < b.right && box.right > b.left && box.top < b.bottom && box.bottom > b.top
})
return covers || ![box.left + 2, (box.left + box.right) / 2, box.right - 2].every((px) => $('map').contains(document.elementFromPoint(px, (box.top + box.bottom) / 2)))
})
for (const plate of plates) if ((plate[1].tucked = tucked.includes(plate))) plate[1].el.style.display = 'none'
}
