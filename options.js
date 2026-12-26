import { actions } from './actions.js'
import { openEmpire } from './empire.js'
import { place } from './hud.js'
import { request } from './link.js'
import { soundOn, wake } from './moments.js'
import { $, game, sound, tips } from './page.js'
import { pinned } from './pins.js'
import { drawHint } from './panels.js'
import { chosen } from './world-graphics.js'
import { drawSound, drawSwitches, load, openSaves } from './screens.js'

$('keep').insertAdjacentHTML('afterbegin', '<div class="actions" id="named"><input maxlength="40" placeholder="Name this save" aria-label="Name of the save"><button data-act="namesave">Save game</button></div>')

const draw = () => {
$('pins-mode').textContent = `Resource icons: ${pinned() ? 'On' : 'Off'}`
$('graphics-mode').textContent = `Graphics: ${{ low: 'Low', medium: 'Medium', high: 'High' }[chosen()]}`
$('quick-mode').textContent = `Animations: ${localStorage.quick === '1' ? 'Quick' : 'Normal'}`
}

Object.assign(actions, {
sound: () => {
const on = soundOn() && localStorage.volume !== '0'
if (!on && localStorage.volume === '0') localStorage.volume = 0.8
localStorage.audio = on ? 'off' : 'on'
sound.volume(+(localStorage.volume ?? 0.8))
if (on) sound.stop()
else wake()
drawSound()
tips.hide()
},
religion: () => {
game.empire = 'religion'
openEmpire()
},
options: () => {
$('menu').hidePopover()
drawSwitches()
draw()
$('options').showModal()
},
graphics: () => {
localStorage.graphics = { low: 'medium', medium: 'high', high: 'low' }[chosen()]
game.world?.graphics()
draw()
},
resources: () => {
localStorage.resources = pinned() ? 'off' : 'on'
sound.play('select')
place()
if ($('lenses').matches(':popover-open')) $('lenses').hidePopover()
draw()
},
namesave: async () => {
const field = $('named').querySelector('input')
await request('/name', { label: field.value.trim() || `${$('crest').textContent}, turn ${game.state.turn}` })
field.value = ''
sound.play('select')
await openSaves()
},
nameover: async ({ run }, button) => {
if (button.textContent !== button.dataset.sure) return button.textContent = button.dataset.sure
await request('/name', { run })
sound.play('select')
await openSaves()
},
namedrop: async ({ run }, button) => {
if (button.textContent !== button.dataset.sure) return button.textContent = button.dataset.sure
await request('/name', { run, drop: true })
sound.play('select')
await openSaves()
},
quick: () => {
localStorage.quick = localStorage.quick === '1' ? '0' : '1'
draw()
},
})

for (const slider of $('options').querySelectorAll('[data-mix]')) {
const part = slider.dataset.mix
slider.value = localStorage[`mix_${part}`] ?? 1
sound.volume(+slider.value, part)
slider.addEventListener('input', () => {
localStorage[`mix_${part}`] = slider.value
sound.volume(+slider.value, part)
})
}

$('options').addEventListener('click', (e) => {
if (e.target.closest('[data-act=rehint]')) $('options').close()
})

addEventListener('keydown', async (e) => {
if (e.key !== 'F5' && e.key !== 'F8' || e.ctrlKey || e.metaKey || e.altKey) return
e.preventDefault()
if (e.repeat || !game.state || game.sim || game.pair || game.busy || document.querySelector('dialog[open]')) return
if (e.key === 'F8') return load('/resume', { quick: true })
await request('/quicksave', {})
game.stop = { text: `Saved at turn ${game.state.turn}. F8 loads it.` }
game.hint = null
game.quiet = 0
drawHint()
})
