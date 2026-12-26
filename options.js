import { actions } from './actions.js'
import { place } from './hud.js'
import { request } from './link.js'
import { $, game, sound } from './page.js'
import { pinned } from './pins.js'
import { drawHint } from './panels.js'
import { drawSwitches, load } from './screens.js'

const draw = () => {
$('pins-mode').textContent = `Resource icons: ${pinned() ? 'On' : 'Off'}`
$('quick-mode').textContent = `Animations: ${localStorage.quick === '1' ? 'Quick' : 'Normal'}`
}

Object.assign(actions, {
options: () => {
$('menu').hidePopover()
drawSwitches()
draw()
$('options').showModal()
},
resources: () => {
localStorage.resources = pinned() ? 'off' : 'on'
sound.play('select')
place()
if ($('lenses').matches(':popover-open')) $('lenses').hidePopover()
draw()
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
