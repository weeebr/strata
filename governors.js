import { $, fill, game, inTurns, townName } from './page.js'

export const seatStatus = ({ city, left }) => city < 0 ? 'No town yet' : left ? `Reaches ${townName(city)} in ${inTurns(left)}` : `In ${townName(city)}`

export const governorWaits = () => {
const c = game.state.council
if (!c?.titles) return false
return game.rules.promotions.some((p, i) => !(c.taken >> i & 1) && (!p.needs.length || p.needs.some((n) => c.taken >> n & 1)))
}

export const governorSheet = () => {
const c = game.state.council
const has = (i) => !!(c.taken >> i & 1)
const act = (label, ...words) => fill('governor-act', { label, words: words.join(':') })
const line = (label, note, button = '', off = '') => fill('governor-line', { label, note, button, off })
const sides = game.rules.governors.map((g, at) => {
const own = game.rules.promotions.map((p, i) => [p, i]).filter(([p]) => p.governor === at)
const appointed = own.some(([, i]) => has(i))
const rows = own.map(([p, i]) => {
const open = !has(i) && (!p.needs.length || p.needs.some(has))
const button = open && c.titles ? appointed ? act('Promote', 'promote', at, i) : act('Appoint', 'appoint', at, 0) : ''
return line(p.name, p.text, button, has(i) ? '' : ' off')
}).join('')
const seat = c.seats[at]
const moves = appointed ? seat.towns.map((id) => act(townName(id), 'assign', at, id)).join('') : ''
return fill('governor', { name: `${g.name}, ${g.title}`, status: appointed ? seatStatus(seat) : `Takes ${inTurns(g.turns)} to settle in`, rows, moves: moves && fill('governor-moves', { towns: moves }) })
}).join('')
return fill('governors', { titles: c.titles ? `${c.titles} governor ${c.titles > 1 ? 'titles' : 'title'} to spend` : 'No title to spend. Civics and the Government Plaza bring more.', sides })
}
