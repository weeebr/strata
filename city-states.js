import { fill, game, icon, inTurns, minorColours, article, nationName, nationStyle } from './page.js'

export const minorAt = (hex) => game.state.cityStates?.find((c) => (c.found || c.mine) && c.hex === hex)

export const stateStyle = (type) => fill('nation', { colour: minorColours[type] ?? '#8d877a' })

export const envoySigns = (minor) => {
const rival = minor.sent.find(([n]) => n === minor.led)
return (minor.mine ? fill('envoys', { held: minor.led === 0 ? 'you' : 'mine', nation: '', words: `${minor.mine === 1 ? '1 envoy' : `${minor.mine} envoys`} of yours${minor.led === 0 ? ', it follows you' : ''}`, sign: icon('envoy'), count: minor.mine }) : '') +
(rival ? fill('envoys', { held: 'rival', nation: nationStyle(rival[0]), words: `${nationName(rival[0])} leads with ${rival[1]}`, sign: icon('capital'), count: rival[1] }) : '')
}

export const minorPanel = (minor) => {
const envoys = game.state.envoys ?? 0
const rows = minor.gives.map((text, i) => {
const need = [1, 3, 6][i], reached = minor.mine >= need
return fill('minor-step', { need: need === 1 ? '1 envoy' : `${need} envoys`, text, art: `b-${(/every (.+?)(?: or |$)/.exec(text)?.[1] ?? 'monument').toLowerCase().replaceAll(' ', '-')}.webp`, reached: reached ? 'yes' : 'no', held: reached ? 'Yours' : '' })
})
if (minor.gift) rows.push(fill('minor-step', { need: 'Suzerain', text: minor.gift, art: `cs-${minor.type.toLowerCase()}.webp`, reached: minor.led === 0 ? 'yes' : 'no', held: minor.led === 0 ? 'Yours' : '' }))
if (minor.quest) rows.push(fill('minor-step', { need: 'It asks, for one envoy', text: minor.quest, art: `cs-${minor.type.toLowerCase()}.webp`, reached: 'ask', held: '' }))
const others = minor.sent.map(([n, sent]) => `, ${nationName(n)} ${sent}`).join('')
const led = minor.led < 0 ? 'No nation leads it yet: that takes 3 envoys and more than anyone else.' : minor.led === 0 ? 'It follows you.' : `It follows ${article(minor.led)}${nationName(minor.led)}.`
return fill('minor-panel', {
head: fill('head', { title: minor.name }), picture: `cs-${minor.type.toLowerCase()}.webp`, type: minor.type, rows: rows.join(''), envoys: `Envoys: you ${minor.mine}${others}`, led,
button: minor.war ? fill(minor.peace ? 'minor-wait' : 'minor-peace', { seat: minor.seat, text: minor.peace || 'Make peace' }) : fill(envoys ? 'minor-send' : 'minor-wait', { i: minor.i, text: envoys ? `Send envoy (${envoys} to give)` : 'No envoy to send yet' }),
levy: minor.led !== 0 || minor.war || game.state.ending ? '' : minor.lent ? `<p><small>Its soldiers serve you for ${inTurns(minor.lent)}.</small></p>` : fill(minor.levy ? 'minor-wait' : 'minor-levy', { i: minor.i, text: minor.levy || `Levy ${minor.soldiers === 1 ? '1 unit' : `${minor.soldiers} units`} for 30 turns: ${minor.price} gold` }),
war: minor.war || game.state.ending ? '' : fill(minor.declare ? 'minor-peacetime' : 'minor-war', { seat: minor.seat, text: minor.declare }),
})
}

export const stateRows = (atWar) => (game.state.cityStates ?? []).filter((c) => !!c.war === atWar).map((c) => {
const step = [1, 3, 6].findIndex((need) => c.mine < need)
return fill(atWar ? 'state-war' : 'state-row', {
art: `cs-${c.type.toLowerCase()}.webp`, name: c.name, status: `${c.type}, ${c.mine} ${c.mine === 1 ? 'envoy' : 'envoys'} of yours${c.led === 0 ? ', follows you' : c.led > 0 ? `, follows ${nationName(c.led)}` : ''}`, show: c.found ? fill('show', { hex: c.hex }) : '',
bonus: step >= 0 ? `At ${[1, 3, 6][step] === 1 ? '1 envoy' : `${[1, 3, 6][step]} envoys`}: ${c.gives[step]}` : c.gift ? `Suzerain: ${c.gift}` : '', quest: c.quest ? `It asks: ${c.quest}` : '',
send: game.state.envoys && !game.state.ending ? fill('state-send', { i: c.i }) : '',
})
}).join('')
