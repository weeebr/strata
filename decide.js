import { askedText } from './emergency.js'
import { drawSide } from './hud.js'
import { say } from './link.js'
import { endMoment } from './moments.js'
import { $, fill, game, icon, paint, verbs } from './page.js'
import standIns from './pictures.js'
import { choose } from './play.js'
import { creedChoice, pantheonChoice } from './religion.js'
import { confirmThen } from './screens.js'

const wide = matchMedia('(min-width: 768px) and (min-height: 501px)')

export const drawDecide = () => {
const dialog = $('decide')
const asked = wide.matches && !game.state.ending && { pantheon: pantheonChoice, creed: creedChoice }[game.asking]?.()
dialog.classList.toggle('many', !!asked && game.asking === 'pantheon')
dialog.classList.toggle('creed', !!asked && game.asking === 'creed')
if (asked) {
dialog.style.setProperty('--scene', 'url(m-gift.webp)')
paint(dialog, fill('decide', asked))
if (!dialog.open) dialog.showModal()
return true
}
const found = game.sel?.kind === 'pick' && game.state.picks?.[game.sel.id]
const pick = found && found.kind !== 'nation' && wide.matches && !game.state.ending && found
if (!pick) {
if (dialog.open) dialog.close()
return false
}
const type = game.state.nations[pick.nation]?.type ?? -1
const scene = { village: 'm-village', camp: 'm-camp', town: 'm-siege', emergency: standIns['scene-emergency'] ?? 'scene-emergency' }[pick.kind] ?? (type >= 0 ? `bg-nation-${type}` : 'm-gift')
dialog.style.setProperty('--scene', `url(${scene}.webp)`)
dialog.style.setProperty('--scene-at', scene.startsWith('bg-nation') ? 'top' : 'center')
dialog.style.setProperty('--scene-t', `var(--t-${scene}, none)`)
const cards = pick.options.map((o, k) => o.name && fill('decide-card', {
pick: pick.id ?? game.sel.id, option: k, name: o.name.replace(/:.*/, ''), gain: o.name.includes(': ') ? o.name.slice(o.name.indexOf(': ') + 2) : '', note: o.note ?? '', suggested: o.suggested ? fill('suggested') : '',
icon: icon([[/gold|silver/i, 'gold'], [/technolog|eureka/i, 'science'], [/inspiration/i, 'culture'], [/citizen|captives/i, 'food'], [/scout/i, 'scout'], [/builder/i, 'civil'], [/envoy|promise|back|free/i, 'envoy'], [/experience|join/i, 'strength'], [/healing/i, 'o-heal'], [/keep it/i, 'city'], [/destroy/i, 'o-pillage']].find(([like]) => like.test(o.name))?.[1] ?? 'close'),
})).join('')
paint(dialog, fill('decide', { title: { village: 'A gift from the village', camp: 'Raider camp', town: 'Taken town', emergency: 'Emergency', border: 'Settling', troops: 'Your army', promise: 'Your promise' }[pick.kind] ?? 'Travellers', text: askedText(pick), cards }))
if (!dialog.open) {
dialog.showModal()
dialog.focus()
}
return true
}

export const decide = async ({ b, verb }, button) => {
const send = () => say([verbs.answer, +b, +verb])
if (+verb === 1 && game.state.picks[+b]?.kind === 'town') return confirmThen('Destroy the town? Its buildings and its wonders are gone for good.', 'Destroy it', send)
await send()
if (button.closest('#moment') && !game.state.refused) endMoment()
}

$('decide').addEventListener('close', () => {
if (!$('decide').open) game.asking = null
if ($('decide').open || !wide.matches || game.sel?.kind !== 'pick') return
game.warned.add(`pick${game.sel.id}:${game.state.turn}`)
choose(game.back, -1)
game.due = 0
})

wide.addEventListener('change', () => game.state && drawSide())
