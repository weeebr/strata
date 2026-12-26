import { $, fill, game, icon, nationName } from './page.js'

export const openLog = () => {
const icons = ['city', 'production', 'capital', 'science', 'melee', 'melee', 'city', 'melee', 'envoy', 'scout', 'melee', 'o-pillage', 'nations', 'food', 'melee', 'nations', 'capital', 'capital', 'o-stop', 'gold', 'culture', 'culture', 'city', 'o-pillage', 'gold', 'envoy', 'gold', 'capital', 'envoy', 'envoy', 'science', 'envoy', 'o-pillage', 'city', 'envoy', 'nations', 'melee', 'o-stop', 'o-nuke', 'nations', 'envoy', 'o-stop', 'envoy', 'nations', 'o-stop', 'nations', 'envoy', 'air', 'air', 'envoy', 'melee']
const told = new Set(game.log.map(([, , text]) => text))
const heard = (game.state.gossip ?? []).filter(([, , text]) => !told.has(text)).map(([turn, nation, text]) => [turn, -1, text, false, 15, nation])
const turns = Map.groupBy([...game.log, ...heard].sort((a, b) => a[0] - b[0]).toReversed(), ([turn]) => turn)
$('log-body').innerHTML = [...turns].map(([turn, lines]) => fill('log-turn', {
turn,
list: fill('turns', { list: lines.map(([, hex, text, worse, kind, teller]) => {
const nation = teller ?? game.state.nations.findIndex((n, i) => i && n.type >= 0 && text.includes(nationName(i)))
const mark = nation > 0 && game.state.nations[nation].type >= 0 ? fill('log-face', { type: game.state.nations[nation].type }) : fill('log-icon', { icon: icon(text.includes(' upgraded to ') ? 'o-upgrade' : icons[kind] ?? 'news') })
return fill(hex === -1 ? 'turn-plain' : 'turn-go', { mood: worse ? 'bad' : '', act: hex === -3 ? 'spend' : hex < 0 ? 'deeds' : 'place', hex, mark, text })
}).join('') }),
})).join('') || fill('log-empty')
$('log').querySelector('h1').textContent = 'News'
$('log').showModal()
}
