import { $, fill, game } from './page.js'

export const draw = () => {
const form = $('new-form'), own = +new FormData(form).get('nation')
const count = +form.elements.rivals.value
const chosen = [...form.querySelectorAll('[name=pick]')].map((pick) => +pick.value)
$('pick-rivals').innerHTML = Array.from({ length: count }, (_, at) => fill('rival-pick', {
n: at + 1,
nations: game.rules.nations.map((nation, type) => type === own ? '' : fill('rival-nation', { type, name: nation.name, off: chosen.includes(type) && chosen[at] !== type ? ' disabled' : '' })).join(''),
})).join('')
for (const [at, pick] of form.querySelectorAll('[name=pick]').entries()) pick.value = chosen[at] === own ? -1 : chosen[at] ?? -1
}

$('new-form').addEventListener('change', draw)
$('new-form').querySelector('details.more').addEventListener('toggle', draw)
