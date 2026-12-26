import { $, fill, game, paint } from './page.js'

export const drawGreat = () => {
const rows = (game.state.persons ?? []).map((row) => {
const person = game.rules.persons[row.person]
return fill('great-row', { kind: person.kind, name: person.name, text: person.text, points: row.points, cost: row.cost, rate: row.rate, at: row.kind, price: row.price,
recruit: row.recruit, buy: row.buy, noRecruit: String(!!row.recruit), noBuy: String(!!row.buy) })
}).join('')
paint($('great-body'), rows || fill('great-none', {}))
}
