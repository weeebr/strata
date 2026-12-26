import { governorWaits } from './governors.js'
import { $, game, levelNames, nationName, ownCities } from './page.js'
import { culture, fits } from './tree.js'

document.body.insertAdjacentHTML('beforeend', `<svg hidden xmlns="http://www.w3.org/2000/svg"><symbol id="i-empire" viewBox="0 0 24 24"><path d="M3 9l9-6 9 6zM5 11v8M10 11v8M14 11v8M19 11v8M3 21h18"/></symbol><symbol id="i-government" viewBox="0 0 24 24"><path d="M4 7h10v14H4zM9 7V3h11v14h-6M7 11h4M7 15h4"/></symbol><symbol id="i-great" viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z"/></symbol><symbol id="i-spy" viewBox="0 0 24 24"><path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7z"/><circle cx="12" cy="12" r="3"/></symbol><symbol id="i-help" viewBox="0 0 24 24"><path d="M8 8.5a4 4 0 1 1 6 3.5c-1.4.8-2 1.6-2 3.5M12 20v.5"/></symbol></svg>`)

export const drawBar = () => {
const s = game.state, c = culture(), spy = game.rules.units.findIndex((u) => u.name === 'Spy')
const free = (kind, card) => card < 0 && c.cards.some((i) => fits(kind, i) && !c.slots.some((slot) => slot[1] === i))
const shown = {
government: c?.slots.length,
religion: s.faith && (s.faith.pantheon >= 0 || s.faith.have >= game.rules.faith.pantheon),
great: s.persons?.length,
spies: s.spies?.length || ownCities().some((city) => city.options.some((option) => (option[0] ?? option) === spy)),
}
const waits = { religion: s.faith?.pantheon < 0 && s.faith.have >= game.rules.faith.pantheon, roll: governorWaits(), government: c?.free && c.slots.some(([kind, card]) => free(kind, card)), great: s.persons?.some((p) => !p.recruit) }
for (const button of $('bar').querySelectorAll('[data-act]')) {
const act = button.dataset.b ?? button.dataset.act
if (act in shown) button.hidden = !shown[act]
if (act in waits) button.querySelector('.waiting').hidden = !waits[act]
}
$('menu-foot').textContent = `${nationName(0)} · Turn ${s.turn} · ${levelNames[s.level ?? 1]}`
fitRibbon()
}

const fitRibbon = () => {
const ribbon = $('ribbon'), status = $('status'), nav = ribbon.closest('nav'), faces = [...ribbon.children]
ribbon.hidden = false
for (const face of faces) {
face.hidden = false
face.style.marginLeft = ''
}
status.style.maxWidth = 'none'
const room = innerWidth - status.offsetWidth - (nav.offsetWidth - ribbon.offsetWidth) - 68
status.style.maxWidth = ''
if (ribbon.offsetWidth && faces.length) {
const fitting = Math.max(0, Math.floor((room - 32) / 16) + 1)
const kept = faces.toSorted((a, b) => b.classList.contains('war') - a.classList.contains('war')).slice(0, fitting)
const step = Math.min(28, Math.max(16, Math.floor((room - 32) / Math.max(1, kept.length - 1))))
for (const face of faces) face.hidden = !kept.includes(face)
for (const face of faces.filter((face) => !face.hidden).slice(1)) face.style.marginLeft = `${step - 32}px`
ribbon.hidden = !kept.length
}
document.body.style.setProperty('--nav', `${nav.offsetWidth}px`)
}

let leaving
const away = () => {
if ($('volume').matches(':active')) leaving = setTimeout(away, 300)
else if ($('volume').matches(':popover-open')) $('volume').hidePopover()
}
for (const part of [$('sound'), $('volume')]) {
part.addEventListener('pointerenter', () => {
clearTimeout(leaving)
if (!$('volume').matches(':popover-open')) $('volume').showPopover()
})
part.addEventListener('pointerleave', (e) => {
clearTimeout(leaving)
if (e.pointerType === 'mouse') leaving = setTimeout(away, 300)
})
}

addEventListener('pointerdown', (e) => {
if ($('volume').matches(':popover-open') && !e.target.closest('#volume, #sound')) $('volume').hidePopover()
}, true)

addEventListener('keydown', (e) => {
if (e.key === 'Escape' && $('volume').matches(':popover-open')) $('volume').hidePopover()
})

$('bar').addEventListener('click', () => {
if ($('bar').matches(':popover-open')) $('bar').hidePopover()
})
