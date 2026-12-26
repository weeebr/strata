import { request, say } from './link.js'
import { $, css, eras, fill, fixedColours, game, levelNames, paint, raiderColour, verbs } from './page.js'
import { turnList } from './screens.js'

export const endTurns = () => {
const { moments, timeline, turn: last } = game.state
if (!timeline.length) return ''
const whole = timeline.length > moments.length && game.story
let era = -1
const list = whole
? timeline.map(([turn, text, hex, at]) => {
const opened = at > era ? fill('story-era', { art: Math.min(at, 5), name: (game.rules.eras ?? eras)[at] }) : ''
era = Math.max(era, at)
return opened + turnList([['', `Turn ${Math.min(turn, last)}. ${text}`, hex]])
}).join('')
: turnList(moments.map(([turn, text, hex], i) => [fill('small', { text: i + 1 }), `Turn ${Math.min(turn, last)}. ${text}`, hex]))
const tabs = timeline.length > moments.length ? ['Turning points', 'Timeline'].map((name, i) => fill('story', { i, name, on: String(i === (whole ? 1 : 0)) })).join('') : ''
return fill('end-turns', { title: whole ? 'Your story' : moments.length === 5 ? 'Five turns that decided it' : 'Turns that decided it', tabs, list })
}

export const endActions = {
story: ({ b }) => {
game.story = +b
document.querySelector('#end .story').outerHTML = endTurns()
},
retire: (data, button) => {
if (button.textContent === 'Retire') return button.textContent = 'Give up? It counts as a defeat'
$('menu').hidePopover()
say([verbs.retire, 0, 0])
},
fame: async () => {
$('fame').showModal()
const rows = await request('/finished')
const games = [...new Map(rows.map((r) => [r.run, r])).values()]
const last = games[0]
const ranked = games.toSorted((a, b) => b.score - a.score || a.turn - b.turn)
paint($('fame-body'), !ranked.length ? fill('fame-empty') : fill('fame-list', { rows: ranked.map((r, i) => i < 10 || r === last ? fill('fame-row', {
mark: r === last ? 'last' : '', rank: i + 1, name: r.name, leader: r.leader ?? r.name, nation: fill('nation', { colour: css(fixedColours[r.name] ?? raiderColour) }), score: r.score,
about: `${r === last ? 'Last game. ' : ''}${r.won ? `Won ${r.how}` : r.how === 'by retiring' ? 'Retired' : `Lost ${r.how}`} on turn ${r.turn}, ${levelNames[r.level]}, ${new Date(r.date.replace(' ', 'T')).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`,
}) : '').join('') }))
},
}

$('menu').addEventListener('beforetoggle', (e) => {
if (e.newState === 'open') $('retire-menu').textContent = 'Retire'
if (e.newState === 'open') $('retire-menu').hidden = !game.state || !!game.sim || !!game.pair || !!game.state.ending || !game.state.nations[0].alive
})
