import { game, icon, still } from './page.js'
import { sayings } from './sayings.js'
import { civicMarks, techMarks } from './tree-marks.js'

let card = null

export const studied = (state, before) => [
...state.techs.filter((i) => !before.techs.includes(i)).map((i) => ({ kind: 'Technology', attr: 'tech', thing: game.rules.techs[i], id: i, branch: 'techs' })),
...(state.civics?.known ?? []).filter((i) => before.civics && !before.civics.known.includes(i)).map((i) => ({ kind: 'Civic', attr: 'civic', thing: game.rules.civics[i], id: i, branch: 'civics' })),
]

export const markStudied = (done) => {
for (const { branch, id } of done) document.querySelector(`#research[data-branch="${branch}"] .node[data-b="${id}"]`)?.classList.add('fresh')
}

export const showStudied = (done, dismiss) => {
flash(done)
card = document.body.appendChild(document.createElement('aside'))
card.id = 'studied'
card.setAttribute('role', 'status')
card.addEventListener('click', dismiss)
card.innerHTML = done.map(({ kind, thing }, i) => `<section><i class="art"></i><div><small>${icon(kind === 'Civic' ? 'culture' : 'science')}${kind} finished</small><b>${thing.name}</b>${!i && sayings[thing.name] ? `<q>${sayings[thing.name]}</q>` : ''}<p>${kind === 'Civic' ? civicMarks(thing) : techMarks(thing.name)}</p></div></section>`).join('')
for (const [i, { attr, thing }] of done.entries()) card.querySelectorAll('.art')[i].style.backgroundImage = artOf(attr, thing.name)
return card
}

export const closeStudied = () => {
const gone = card
card = null
if (!gone) return
if (still.matches) return gone.remove()
gone.style.pointerEvents = 'none'
gone.animate([{}, { opacity: 0, translate: '0 -8px' }], { duration: 160, fill: 'forwards' }).onfinish = () => gone.remove()
}

export const artOf = (attr, name) => {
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
