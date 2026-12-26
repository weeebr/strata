import { $, eras, fill, game, inTurns, paint, verbs } from './page.js'
import { say } from './link.js'

export const drawGreat = () => {
const columns = (game.state.persons ?? []).map((row) => {
const person = game.rules.persons[row.person]
const sources = game.rules.buildings.filter((b) => b.great?.[person.kind] && !b.wonder).map((b) => b.name)
const bar = (mood, who, points, note) => fill('great-bar', { mood, who, points, cost: row.cost, note, share: Math.min(100, Math.round(100 * points / row.cost)) })
const soon = row.points >= row.cost ? 'Ready' : row.rate ? `+${row.rate} a turn, ${inTurns(Math.ceil((row.cost - row.points) / row.rate))}` : 'No points a turn yet'
const button = row.recruit
? fill('great-act', { verb: 'greatbuy', mood: '', at: row.kind, off: String(!!row.buy), why: row.buy, label: `Buy for ${row.price} gold` })
: fill('great-act', { verb: 'greatrecruit', mood: 'ready', at: row.kind, off: 'false', why: '', label: 'Recruit' })
return fill('great-column', {
mood: row.recruit ? '' : 'ready', art: person.kind.toLowerCase(), bare: ['Engineer', 'General'].includes(person.kind) ? '' : 'bare', initial: person.name[0], kind: person.kind, era: eras[person.era], name: person.name, text: person.text, at: row.kind, button, pass: row.pass, noPass: String(!!row.pass),
yours: bar('you', 'You', row.points, soon),
rival: row.best ? bar('rival', row.lead, row.best, row.best > row.points ? 'Leads you' : 'Behind you') : fill('great-alone', {}),
need: row.need, earns: row.from.length ? `From ${Object.entries(Object.groupBy(row.from, ([city]) => city)).map(([city, list]) => `${city}: ${list.map(([, name, points]) => `${name} +${points}`).join(', ')}`).join('; ')}` : sources.length ? `Earned by ${sources.join(', ')}` : 'Earned by wonders',
})
}).join('')
paint($('great-body'), columns || fill('great-none', {}))
paint($('great').querySelector('h1'), `Great people${game.joined ? fill('small', { text: game.joined }) : ''}`)
}

export const greatActions = {
great: () => { $('menu').hidePopover(); game.joined = ''; drawGreat(); $('great').showModal() },
greatrecruit: ({ b }) => take(verbs.recruit, +b),
greatpass: ({ b }) => say([verbs.pass, +b, 0]),
greatbuy: ({ b }) => take(verbs.patron, +b),
}

const take = async (verb, kind) => {
const { name } = game.rules.persons[game.state.persons.find((row) => row.kind === kind).person]
await say([verb, kind, 0])
game.joined = game.log.findLast(([, , text]) => text.startsWith(name))?.[2] ?? ''
drawGreat()
}
