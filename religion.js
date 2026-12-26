import { drawEmpire } from './empire.js'
import { drawSide } from './hud.js'
import { say } from './link.js'
import { $, fill, game, townName, verbs } from './page.js'

export const preaching = (u) => {
if (!(u.creed >= 0)) return []
const label = `Spread ${game.rules.faith.names[game.state.faith.creeds[u.creed].name]} (${u.spreads} left)`
return [u.noPreach ? fill('order-lack', { verb: 'preach', sign: 'labour', label, why: u.noPreach }) : fill('order-on', { verb: 'preach', sign: 'labour', b: 0, label })]
}

export const pantheonChoice = () => {
const faith = game.state.faith, { beliefs, pantheon } = game.rules.faith
if (faith.pantheon >= 0 || faith.have < pantheon) return null
const cards = beliefs.map((b, i) => b.kind === 'pantheon' && !faith.taken.includes(i) && fill('belief-card', { words: `pantheon:${i}:0`, name: b.name, text: b.text })).filter(Boolean)
return { title: 'Choose a pantheon', text: 'Its effect holds in your cities without another religion. Escape decides later.', cards: cards.join('') }
}

export const religionSheet = () => {
const faith = game.state.faith, { beliefs, names, pantheon } = game.rules.faith
const act = (label, words, chosen = false, off = false) => fill('faith-act', { label, words: words.join(':'), chosen: String(chosen), off: String(off) })
const line = (label, note, kind = 'taken', button = '') => fill('faith-line', { label, note, kind, button })
const open = (kind) => beliefs.map((b, i) => [b, i]).filter(([b, i]) => b.kind === kind && !faith.taken.includes(i))
const own = faith.pantheon >= 0 ? beliefs[faith.pantheon] : null
const parts = [fill('faith-part', {
title: 'Pantheon',
status: own ? 'Holds in your cities without another religion' : faith.have < pantheon ? `Choose one at ${pantheon} faith` : 'Choose one',
rows: own ? line(own.name, own.text) : faith.have >= pantheon && matchMedia('(min-width: 768px) and (min-height: 501px)').matches ? act('Choose a pantheon', ['ask', 'pantheon']) : open('pantheon').map(([b, i]) => line(b.name, b.text, faith.have < pantheon ? 'locked' : 'open', faith.have < pantheon ? '' : act('Choose', ['pantheon', i, 0]))).join(''),
})]
const mine = faith.creeds[faith.religion]
if (!mine && faith.creeds.length < faith.slots) {
const pick = game.creedPick ?? {}, free = names.map((_, i) => i).filter((i) => !faith.creeds.some((c) => c.name === i))
const name = free.includes(pick.name) ? pick.name : free[0]
const chosen = (kind) => open(kind).find(([, i]) => i === pick[kind])?.[1]
const ready = faith.prophet === 2 && chosen('follower') !== undefined && chosen('founder') !== undefined
const choices = (kind, title) => fill('faith-part', { title, status: 'Choose one', rows: open(kind).map(([b, i]) => line(b.name, b.text, 'open', act(pick[kind] === i ? 'Chosen' : 'Pick', ['pick', kind, i], pick[kind] === i))).join('') })
parts.push(fill('faith-part', {
title: 'Found a religion',
status: ['Recruit a Great Prophet first: Holy Sites earn the points', 'Move your Great Prophet to your Holy Site', ready ? 'Ready to found' : 'Pick a follower and a founder belief below'][faith.prophet],
rows: faith.prophet ? line(names[name], 'Its name', 'open', free.map((i) => act(names[i], ['pick', 'name', i], i === name)).join('')) + (ready ? act(`Found ${names[name]}`, ['religion', name, chosen('follower') | chosen('founder') << 8]) : '') : '',
}))
if (faith.prophet) parts.push(choices('follower', 'Follower belief'), choices('founder', 'Founder belief'))
}
for (const [r, creed] of faith.creeds.entries()) parts.push(fill('faith-part', {
title: names[creed.name],
status: `${r === faith.religion ? 'Your religion' : `Founded by ${creed.founder.replace(/^An /, 'an ')}`} · followed in ${creed.cities} ${creed.cities === 1 ? 'city' : 'cities'}`,
rows: creed.beliefs.map((i) => line(beliefs[i].name, beliefs[i].text)).join(''),
}))
if (mine) parts.push(fill('faith-part', {
title: 'Missionaries',
status: faith.shrines.length ? `${faith.price} faith each` : 'Build a Shrine to buy them',
rows: faith.shrines.map((s) => line(townName(s.city), s.why, s.why ? 'locked' : 'open', s.why ? '' : act('Buy', ['devote', s.city, game.rules.units.findIndex((u) => u.name === 'Missionary')]))).join(''),
}))
return fill('faith', { purse: `${faith.have} faith, +${faith.rate} a turn`, parts: parts.join('') })
}

export function faithAct({ b }) {
const [verb, a, c] = b.split(':')
if (verb === 'pick') return (game.creedPick = { ...game.creedPick, [a]: +c }, drawEmpire())
if (verb === 'ask') return (game.asking = a, $('empire').close(), drawSide())
return say([verbs[verb], +a, +c]).then(() => {
if (!game.asking || game.state.refused) return
game.asking = null
drawSide()
})
}
