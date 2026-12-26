import { drawEmpire, openEmpire } from './empire.js'
import { drawSide } from './hud.js'
import { say } from './link.js'
import { $, fill, game, townName, verbs } from './page.js'
import { drawMain } from './play.js'

export const preaching = (u) => {
if (!(u.creed >= 0)) return []
const creed = game.rules.faith.names[game.state.faith.creeds[u.creed].name]
const does = { Inquisitor: 'Remove heresy', Guru: 'Heal preachers' }[game.rules.units[u.type].name] ?? `Spread ${creed}`
const label = `${does} (${u.spreads} left)`
const own = u.noPreach ? fill('order-lack', { verb: 'preach', sign: 'labour', label, why: u.noPreach }) : fill('order-on', { verb: 'preach', sign: 'labour', b: 0, label })
return [own, ...u.foes.map(([id, type]) => fill('order-on', { verb: 'preach', sign: 'labour', b: id + 1, label: `Dispute with their ${game.rules.units[type].name}` }))]
}

export const faithDue = () => {
const faith = game.state.faith
if (!faith) return ''
if (faith.pantheon < 0 && faith.have >= game.rules.faith.pantheon) return 'pantheon'
return faith.prophet === 2 && !faith.creeds[faith.religion] && faith.creeds.length < faith.slots ? 'creed' : ''
}

export const askFaith = (due) => {
if (matchMedia('(min-width: 768px) and (min-height: 501px)').matches) {
game.asking = due
$('empire').close()
return drawSide()
}
game.empire = 'religion'
openEmpire()
drawMain()
}

const open = (kind) => game.rules.faith.beliefs.map((b, i) => [b, i]).filter(([b, i]) => b.kind === kind && !game.state.faith.taken.includes(i))

const founding = () => {
const faith = game.state.faith, { names } = game.rules.faith, pick = game.creedPick ?? {}
const free = names.map((_, i) => i).filter((i) => !faith.creeds.some((c) => c.name === i))
const name = free.includes(pick.name) ? pick.name : free[0]
const chosen = (kind) => open(kind).find(([, i]) => i === pick[kind])?.[1]
const ready = faith.prophet === 2 && chosen('follower') !== undefined && chosen('founder') !== undefined
return { pick, free, name, ready, words: ready ? ['religion', name, chosen('follower') | chosen('founder') << 8] : null }
}

export const creedChoice = () => {
if (faithDue() !== 'creed') return null
const { names } = game.rules.faith, { pick, free, name, ready, words } = founding()
const act = (label, value, chosen) => fill('faith-act', { label, words: value, chosen: String(chosen), off: 'false' })
const column = (kind, title) => fill('creed-part', { title, cards: open(kind).map(([b, i]) => fill('creed-card', { words: `pick:${kind}:${i}`, chosen: String(pick[kind] === i), name: b.name, text: b.text })).join('') })
const foot = fill('creed-foot', { button: fill('faith-act', { label: `Found ${names[name]}`, words: words?.join(':') ?? '', chosen: 'false', off: String(!ready) }) })
const title = fill('creed-names', { buttons: free.map((i) => act(names[i], `pick:name:${i}`, i === name)).join('') })
return { title: 'Found a religion', text: 'Pick its name, a follower belief and a founder belief. Escape decides later.', cards: title + column('follower', 'Follower belief') + column('founder', 'Founder belief') + foot }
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
const own = faith.pantheon >= 0 ? beliefs[faith.pantheon] : null
const parts = [fill('faith-part', {
title: 'Pantheon',
status: own ? 'Holds in your cities without another religion' : faith.have < pantheon ? `Choose one at ${pantheon} faith` : 'Choose one',
rows: own ? line(own.name, own.text) : faith.have >= pantheon && matchMedia('(min-width: 768px) and (min-height: 501px)').matches ? act('Choose a pantheon', ['ask', 'pantheon']) : open('pantheon').map(([b, i]) => line(b.name, b.text, faith.have < pantheon ? 'locked' : 'open', faith.have < pantheon ? '' : act('Choose', ['pantheon', i, 0]))).join(''),
})]
const mine = faith.creeds[faith.religion]
if (!mine && faith.creeds.length < faith.slots) {
const { pick, free, name, ready, words } = founding()
const choices = (kind, title) => fill('faith-part', { title, status: 'Choose one', rows: open(kind).map(([b, i]) => line(b.name, b.text, 'open', act(pick[kind] === i ? 'Chosen' : 'Pick', ['pick', kind, i], pick[kind] === i))).join('') })
parts.push(fill('faith-part', {
title: 'Found a religion',
status: ['Recruit a Great Prophet first: Holy Sites earn the points', 'Move your Great Prophet to your Holy Site', ready ? 'Ready to found' : 'Pick a follower and a founder belief below'][faith.prophet],
rows: faith.prophet ? line(names[name], 'Its name', 'open', free.map((i) => act(names[i], ['pick', 'name', i], i === name)).join('')) + (ready ? act(`Found ${names[name]}`, words) : '') : '',
}))
if (faith.prophet) parts.push(choices('follower', 'Follower belief'), choices('founder', 'Founder belief'))
}
for (const [r, creed] of faith.creeds.entries()) parts.push(fill('faith-part', {
title: names[creed.name],
status: `${r === faith.religion ? 'Your religion' : `Founded by ${creed.founder.replace(/^An /, 'an ')}`} · followed in ${creed.cities} ${creed.cities === 1 ? 'city' : 'cities'}`,
rows: creed.beliefs.map((i) => line(beliefs[i].name, beliefs[i].text)).join(''),
}))
if (mine && faith.apostle >= 0) {
const has = (kind) => mine.beliefs.some((i) => beliefs[i].kind === kind)
const offered = ['worship', 'enhancer'].filter((kind) => !has(kind)).flatMap(open)
parts.push(fill('faith-part', {
title: 'Your Apostle',
status: 'One of these uses the Apostle up',
rows: (faith.inquisition ? '' : line('Inquisition', 'Lets you buy Inquisitors', 'open', act('Launch', ['religion', -1, faith.apostle]))) + offered.map(([b, i]) => line(b.name, b.text, 'open', act('Add', ['religion', i, faith.apostle]))).join(''),
}))
}
const ware = (item) => item < game.rules.firstBuilding ? game.rules.units[item].name : game.rules.buildings[item - game.rules.firstBuilding].name
if (faith.shrines.length || mine) parts.push(fill('faith-part', {
title: 'Buy with faith',
status: faith.shrines.length ? `${faith.have} faith` : 'Needs a Shrine',
rows: faith.shrines.map((s) => line(`${ware(s.item)} in ${townName(s.city)}`, s.why || `${s.price} faith`, s.why ? 'locked' : 'open', s.why ? '' : act('Buy', ['devote', s.city, s.item]))).join(''),
}))
return fill('faith', { purse: `${faith.have} faith, +${faith.rate} a turn`, parts: parts.join('') })
}

export function faithAct({ b }) {
const [verb, a, c] = b.split(':')
if (verb === 'pick') return (game.creedPick = { ...game.creedPick, [a]: +c }, game.asking ? drawSide() : drawEmpire())
if (verb === 'ask') return askFaith(a)
return say([verbs[verb], +a, +c]).then(() => {
if (!game.asking || game.state.refused) return
game.asking = null
drawSide()
})
}
