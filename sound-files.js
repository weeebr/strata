import { recorded } from './sound-list.js'

const calm = [[2, 4, 6], [5, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15], [15, 16], [16, 17]]
const apart = 20 * 60 * 1000

export const choose = (kind, era) => {
const pools = kind === 'war' ? [[3, 18, 19]] : kind === 'opening' || kind === 'growth' ? [calm[era], calm[era - 1], calm[era + 1]]
: kind === 'bed menu' ? [[1]] : kind === 'bed won' || kind === 'bed lost' ? [[20]] : []
const heard = JSON.parse(localStorage.played || '{}'), now = Date.now(), again = !(kind === 'opening' || kind === 'growth')
for (const pool of pools) {
const held = (pool ?? []).filter((number) => recorded[number])
const free = held.filter((number) => !(heard[number] > now - apart))
const number = free[Math.floor(Math.random() * free.length)] ?? (again ? held.sort((a, b) => heard[a] - heard[b])[0] : undefined)
if (number) {
localStorage.played = JSON.stringify({ ...heard, [number]: now })
return { number, seconds: recorded[number] }
}
}
}

export const stream = (context, into, number, wait) => {
const audio = new Audio(`music-${String(number).padStart(2, '0')}.ogg`)
context.createMediaElementSource(audio).connect(into)
const late = setTimeout(() => audio.play().catch(() => {}), wait * 1000)
return {
hold: (hidden) => audio.currentTime && !audio.ended && (hidden ? audio.pause() : audio.play().catch(() => {})),
stop: () => {
clearTimeout(late)
audio.pause()
audio.removeAttribute('src')
audio.load()
},
failed: (act) => audio.addEventListener('error', () => {
delete recorded[number]
act()
}, { once: true }),
}
}
