import { $, fill, game, inTurns, townName } from './page.js'

export const seatStatus = ({ city, left }) => city < 0 ? 'No town yet' : left ? `Reaches ${townName(city)} in ${inTurns(left)}` : `In ${townName(city)}`

export const governorWaits = () => {
const c = game.state.council
if (!c?.titles) return false
return game.rules.promotions.some((p, i) => !(c.taken >> i & 1) && (!p.needs.length || p.needs.some((n) => c.taken >> n & 1)))
}

export const governorSheet = () => {
const roles = { Victor: 'Holds a town against attack.', Amani: 'Speaks for you in city-states.', Liang: 'Gets more out of Builders.', Magnus: 'Turns land into growth and Settlers.', Pingala: 'Drives science, culture and great people.', Reyna: 'Widens borders and brings gold.' }
const c = game.state.council
const has = (i) => !!(c.taken >> i & 1)
const act = (label, ...words) => fill('governor-act', { label, words: words.join(':') })
const sides = game.rules.governors.map((g, at) => {
const own = game.rules.promotions.map((p, i) => [p, i]).filter(([p]) => p.governor === at)
const appointed = own.some(([, i]) => has(i))
const open = ([p, i]) => appointed && !has(i) && (!p.needs.length || p.needs.some(has))
const next = own.slice(1).find(open) ?? own.slice(1).find(([, i]) => !has(i))
const unfolded = !!(game.fold >> at & 1)
const line = ([p, i]) => {
const kind = has(i) ? 'taken' : open([p, i]) ? 'open' : 'locked'
const needs = kind === 'locked' && p.needs.length ? `Needs ${p.needs.map((n) => game.rules.promotions[n].name).join(' or ')}` : ''
return fill('governor-line', { kind, label: p.name, note: p.text, needs: needs && fill('governor-needs', { needs }), button: kind === 'open' && c.titles ? act('Promote', 'promote', at, i) : '' })
}
const shown = own.filter((row, n) => unfolded || !n || has(row[1]) || row === next)
const hidden = own.length - shown.length
const seat = c.seats[at]
const moves = appointed ? seat.towns.filter((id) => id !== seat.city).map((id) => act(townName(id), 'assign', at, id)).join('') : ''
return fill('governor', {
mood: appointed ? 'on' : '', name: g.name, title: g.title, role: roles[g.name] ?? '',
act: !appointed && c.titles ? act('Appoint', 'appoint', at, 0) : '',
status: appointed ? seatStatus(seat) : `Takes ${inTurns(g.turns)} to settle in`,
rows: shown.map(line).join(''),
more: unfolded || hidden ? fill('governor-more', { at, open: String(unfolded), label: unfolded ? 'Show less' : `${hidden} more promotion${hidden > 1 ? 's' : ''}` }) : '',
moves: moves && fill('governor-moves', { towns: moves }),
})
}).join('')
return fill('governors', { titles: c.titles ? `${c.titles} governor ${c.titles > 1 ? 'titles' : 'title'} to spend` : 'No title to spend. Civics and the Government Plaza bring more.', sides })
}
