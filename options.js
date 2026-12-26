import { actions } from './actions.js'
import { openEmpire } from './empire.js'
import { place } from './hud.js'
import { request } from './link.js'
import { endMoment, soundOn, wake } from './moments.js'
import { $, game, sound, tips } from './page.js'
import { pinned } from './pins.js'
import { drawHint } from './panels.js'
import { chosen } from './world-graphics.js'
import { drawSound, drawSwitches, load, openSaves } from './screens.js'

$('keep').insertAdjacentHTML('afterbegin', '<div class="actions" id="named"><input maxlength="40" placeholder="Name this save" aria-label="Name of the save"><button data-act="namesave">Save game</button></div>')

const draw = () => {
const now = { graphics: chosen(), quick: localStorage.quick ?? '0', moments: localStorage.moments ?? 'full' }
for (const button of $('options').querySelectorAll('.pick button')) button.setAttribute('aria-pressed', button.dataset.b === now[button.dataset.act])
$('pins-mode').setAttribute('aria-pressed', pinned())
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
graphics: ({ b }) => {
localStorage.graphics = b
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
quick: ({ b }) => {
localStorage.quick = b
draw()
},
moments: ({ b }) => {
localStorage.moments = b
if (b === 'off') endMoment()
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
