import { $, game, nationName, still } from './page.js'
import { openLeader } from './leader.js'

const moves = {
yes: [{ translate: '0 0' }, { translate: '0 12px', filter: 'brightness(1.25) sepia(.2)' }, { translate: '0 0' }],
no: [{ translate: '0 0' }, { translate: '-12px 0' }, { translate: '10px 0', filter: 'saturate(.6)' }, { translate: '-6px 0' }, { translate: '0 0' }],
war: [{ scale: 1 }, { scale: 1.08, filter: 'brightness(1.3) sepia(.6) hue-rotate(-30deg) saturate(2.2)', offset: .3 }, { scale: 1 }],
}

export const liven = () => {
const dialog = $('leader'), face = $('leader-body').querySelector('.leader-face'), i = game.leader, n = game.state.nations[i]
face.dataset.air = n.war ? 'embers' : airOf(game.rules.nations[n.type]?.name)
face.dataset.mood = !n.alive ? '' : n.war ? 'war' : n.friend || n.ally ? 'warm' : n.canDenounce ? '' : 'cold'
face.style.setProperty('--at', `${-(performance.now() % 144000)}ms`)
const goods = [n.friend, n.ally, n.open, n.vow, n.arms].filter(Boolean).length
const nays = (game.state.news ?? []).filter(([, , , text]) => text.includes(nationName(i)) && /refuse/i.test(text)).length
const was = dialog.felt
dialog.felt = { i, war: !!n.war, goods, nays }
if (still.matches || !dialog.open || was?.i !== i) return
const mood = n.war && !was.war ? 'war' : goods > was.goods || was.war && !n.war ? 'yes' : nays > was.nays ? 'no' : ''
if (mood) face.animate(moves[mood], { duration: mood === 'war' ? 700 : 500, easing: 'ease-out' })
}

export const declared = (i) => {
if (game.sim || !game.state.nations[i]?.war || game.state.nations[i].type < 0 || $('leader').open) return
openLeader(i)
if (!still.matches) $('leader-body').querySelector('.leader-face').animate(moves.war, { duration: 900, delay: 250, easing: 'ease-out' })
}

export const arrive = () => {
if (still.matches) return
const [face, ...rest] = $('leader-body').children
face?.animate([{ opacity: 0, translate: '-48px 0' }, { opacity: 1, translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.3,1)' })
for (const [i, part] of rest.entries()) part.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 260, delay: 60 * i, fill: 'backwards', easing: 'ease-out' })
}

const airOf = (name) => {
switch (name) {
case 'Norway': case 'Russia': case 'Canada': case 'Sweden': case 'Cree': case 'Scotland': case 'Poland': case 'Georgia': case 'Germany': return 'snow'
case 'Egypt': case 'Mongolia': case 'Nubia': case 'Sumeria': case 'Persia': case 'Scythia': case 'Arabia': case 'Mali': case 'Australia': case 'Ottomans': case 'Phoenicia': return 'dust'
default: return 'pollen'
}
}
