import { bad, fill, game, icon, paint } from './page.js'

const routine = [0, 1, 3, 21, 24, 28, 30]
const most = 6

const rail = document.createElement('div')
rail.role = 'group'
rail.id = 'kept'
rail.ariaLabel = 'Kept notices'
rail.hidden = true
document.body.append(rail)

export const newsAct = (entry) => entry[4] === 'gold' ? 'spend' : { 17: 'deeds', 19: 'nations' }[entry[0]] ?? (entry[1] === -1 && (entry[5] > 0 || entry[6] > 0) ? 'nations' : 'news')

export const newsOpens = (entry) => entry[1] !== -1 || [17, 19].includes(entry[0]) || entry[5] > 0 || entry[6] > 0

export const retire = () => {
for (const entry of game.state.turn > 1 ? game.news : []) {
if (!newsOpens(entry) || game.dropped.has(entry[3]) || routine.includes(entry[0]) && !bad(entry)) continue
game.kept = [{ run: game.state.run, entry }, ...game.kept.filter((k) => k.entry[3] !== entry[3])].slice(0, most)
}
return []
}

const face = (entry) => bad(entry) ? 'melee' : [2, 6, 7, 19].includes(entry[0]) ? 'nations' : entry[4] === 'gold' ? 'gold' : entry[3].startsWith('Eureka') ? 'science' : entry[3].startsWith('Inspiration') ? 'culture' : 'news'

export const drawKept = () => {
const shown = game.state.ending ? [] : game.kept.filter((k) => k.run === game.state.run && !game.news.some((line) => line[3] === k.entry[3]))
rail.hidden = !shown.length
paint(rail, shown.map(({ entry }) => fill(bad(entry) ? 'kept-bad' : 'kept', { act: newsAct(entry), hex: entry[1], text: entry[3], face: icon(face(entry)) })).join(''))
}

const forget = (e) => {
const at = [...rail.children].indexOf(e.target.closest('button'))
if (at < 0) return
const text = rail.children[at].ariaLabel
setTimeout(() => {
game.kept = game.kept.filter((k) => k.entry[3] !== text)
drawKept()
})
}

rail.addEventListener('click', forget)
rail.addEventListener('contextmenu', (e) => {
e.preventDefault()
forget(e)
})
