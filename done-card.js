import { game, icon, still } from './page.js'
import { sayings } from './sayings.js'
import { civicMarks, techMarks } from './tree-marks.js'

let waiting = [], card = null, ticking = 0, left = 0, run

export const studied = (state, before) => {
if (run !== state.run || state.turn !== before.turn) close()
run = state.run
if (game.sim) return close()
const done = [
...state.techs.filter((i) => !before.techs.includes(i)).map((i) => ({ kind: 'Technology', attr: 'tech', thing: game.rules.techs[i] })),
...(state.civics?.known ?? []).filter((i) => before.civics && !before.civics.known.includes(i)).map((i) => ({ kind: 'Civic', attr: 'civic', thing: game.rules.civics[i] })),
]
if (!done.length) return
flash(done)
waiting.push(...done)
card?.remove()
card = null
ticking ||= setInterval(tick, 300)
setTimeout(tick)
}

const tick = () => {
if (game.sim || !waiting.length) return close()
const busy = document.querySelector('dialog[open]:not(#research, #government), :popover-open, #moment:not([hidden]), #choice:not([hidden]), #still:not([hidden])')
if (busy) {
if (card) card.hidden = true
return
}
if (!card) show()
card.hidden = false
const choice = document.querySelector('#research[open], #government[open]'), host = choice ?? document.body
if (card.parentElement !== host) {
host.append(card)
left = Math.max(left, 3000)
}
if ((left -= 300) <= 0) close()
}

const show = () => {
left = 4500 + 1000 * waiting.length
card = document.body.appendChild(document.createElement('aside'))
card.id = 'studied'
card.setAttribute('role', 'status')
const shown = waiting.slice(0, 2)
card.innerHTML = shown.map(({ kind, thing }, i) => `<section><i class="art"></i><div><small>${icon(kind === 'Civic' ? 'culture' : 'science')}${kind} finished</small><b>${thing.name}</b>${!i && sayings[thing.name] ? `<q>${sayings[thing.name]}</q>` : ''}<p>${kind === 'Civic' ? civicMarks(thing) : techMarks(thing.name, 6)}</p></div></section>`).join('')
for (const [i, { attr, thing }] of shown.entries()) card.querySelectorAll('.art')[i].style.backgroundImage = artOf(attr, thing.name)
addEventListener('pointerdown', dismiss, { capture: true })
addEventListener('keydown', dismiss, { capture: true })
}

const close = () => {
clearInterval(ticking)
ticking = 0
waiting = []
removeEventListener('pointerdown', dismiss, { capture: true })
removeEventListener('keydown', dismiss, { capture: true })
const gone = card
card = null
if (!gone) return
if (still.matches || gone.hidden) return gone.remove()
gone.style.pointerEvents = 'none'
gone.animate([{}, { opacity: 0, translate: '0 -8px' }], { duration: 160, fill: 'forwards' }).onfinish = () => gone.remove()
}

const dismiss = (e) => {
const asks = (e.target.closest?.('#main') || ['Enter', ' '].includes(e.key)) && /choose/i.test(document.querySelector('#main').textContent)
if (card && !card.hidden && !asks) close()
}

const artOf = (attr, name) => {
const rules = [...document.styleSheets].filter((s) => /pictures|style-07-tree/.test(s.href ?? '')).flatMap((s) => [...s.cssRules])
const named = rules.findLast((r) => r.selectorText?.includes(`[data-${attr}="${name}"]`) && r.style.backgroundImage)
const spare = rules.find((r) => r.selectorText?.includes(`:where([data-${attr}])`))
return (named ?? spare)?.style.backgroundImage ?? ''
}

const flash = (done) => {
if (still.matches) return
requestAnimationFrame(() => setTimeout(() => {
for (const act of new Set(done.map(({ attr }) => attr === 'tech' ? 'research' : 'civics'))) {
for (const el of document.querySelectorAll(`header [data-act="${act}"], #stats [data-act="${act}"]`)) el.animate([{ scale: 1 }, { scale: 1.2, color: '#ffe29a', textShadow: '0 0 12px #ffc94d', offset: .3 }, { scale: 1 }], { duration: 900, easing: 'ease-out' })
}
}, 30))
}
