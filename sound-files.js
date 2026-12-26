import { recorded } from './sound-list.js'

const pieces = {
2: [0], 4: [0], 5: [1], 6: [.5, true], 7: [2], 8: [2], 9: [3], 10: [3, true], 11: [4], 12: [4],
13: [5], 14: [6, true], 15: [6], 16: [7], 17: [8, true],
}
const apart = 20 * 60 * 1000, rare = .08

export const choose = (kind, era) => {
const held = (numbers) => numbers.filter((number) => recorded[number])
const heard = JSON.parse(localStorage.played || '{}'), now = Date.now()
const fresh = (number) => !(heard[number] > now - apart)
const take = (number) => {
if (!number) return
localStorage.played = JSON.stringify({ ...heard, [number]: now })
return { number, seconds: recorded[number], rest: 0 }
}
const oldest = (numbers) => held(numbers).sort((a, b) => (heard[a] ?? 0) - (heard[b] ?? 0))[0]
if (kind === 'bed menu') return take(held([1])[0])
if (kind === 'bed won' || kind === 'bed lost') return take(held([20, 14])[0])
if (kind === 'war') return take(oldest([3, 18, 19]))
if (kind !== 'opening' && kind !== 'growth' && kind !== 'theme') return
const several = held(Object.keys(pieces)).length >= 3
if (kind === 'theme' && !several) return
const free = held(Object.keys(pieces)).filter(fresh).map(Number)
if (recorded[1] && fresh(1) && (!free.length || Math.random() < rare)) return take(1)
if (!free.length) return several ? { number: 0, seconds: 0, rest: 90 + Math.random() * 90 } : undefined
const last = Object.keys(pieces).filter((number) => heard[number]).sort((a, b) => heard[b] - heard[a])[0]
const nearest = (list) => list.sort((a, b) => Math.abs(pieces[a][0] - era) - Math.abs(pieces[b][0] - era))[0]
const around = [nearest(free.filter((number) => pieces[number][0] <= era)), nearest(free.filter((number) => pieces[number][0] > era))].filter(Boolean)
const turn = around.filter((number) => !!pieces[number][1] !== !!pieces[last]?.[1])
const pool = turn.length ? turn : around
return take(pool[Math.floor(Math.random() * pool.length)])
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
