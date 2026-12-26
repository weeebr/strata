import { $, fill, game, icon, itemName, ownCities } from './page.js'
import { itemArt } from './empire.js'

export const spendPanel = () => {
const s = game.state, list = spendRows()
return fill('ask-panel', { head: fill('head', { title: 'Spend your gold' }), text: list ? `You have ${s.gold} gold.` : 'Choose something for a city to build. Gold can then finish it at once.', rows: list })
}

export const spendRows = () => {
const s = game.state
return ownCities().map((c) => {
const rows = [
(c.buyable.length || s.tilePrice > s.gold) && { act: 'spendland', price: s.tilePrice, can: s.tilePrice <= s.gold, art: '--pic:url(i-farm.webp)', text: 'Buy land' },
c.item >= 0 && !(c.item >= game.rules.firstBuilding && (game.rules.buildings[c.item - game.rules.firstBuilding].wonder || game.rules.buildings[c.item - game.rules.firstBuilding].convert)) && { act: 'finish', price: c.price, can: c.buy, refusal: c.buyRefusal, art: itemArt(c.item), text: itemName(c.item), more: c.item < game.rules.firstBuilding ? 'Buy it, moves next turn' : 'Finish it now' },
].filter(Boolean).map((r) => fill(r.can ? 'spend' : 'spend-off', { act: r.act, b: c.id, art: r.art, text: r.text, price: r.price, coin: icon('gold'), note: fill('spend-note', { text: r.can ? r.more ?? 'One tile' : r.price > s.gold ? `You need ${r.price - s.gold} more gold` : r.refusal || 'Not possible this turn' }) })).join('')
return rows && fill('spend-city', { name: c.name, rows })
}).join('')
}
