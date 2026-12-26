import { $, game, verbs } from './page.js'
import { openLeader } from './leader.js'
import { say } from './link.js'

export const answered = (nation, key) => { game.answer = { nation, turn: game.state.turn, key } }

const ask = async (nation, army) => {
answered(nation, 'asked')
await say([verbs.ask, nation, army])
}

export const replies = {
dealno: async () => {
const { nation, offer, war } = game.state.table
await say([verbs.deal, 0, 2])
$('deal').close()
if (!offer || war) return
answered(nation, 'refused')
setTimeout(() => openLeader(nation), 100)
},
plead: ({ b }) => ask(+b, 0),
muster: ({ b }) => ask(+b, 1),
}
