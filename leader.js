import { agree, $, fill, game, inTurns, itemName, nationName, ownCities, paint, leaderOf, sound, townName, warTerms } from './page.js'
import { gap } from './play.js'
import { arrive, liven } from './alive.js'
import standIns from './pictures.js'

export const openLeader = (nation) => {
if (game.state.nations[nation].type < 0) return
game.leader = nation
drawLeader()
$('leader').showModal()
arrive()
sound.bed(`leader ${game.state.nations[nation].type}`)
$('leader').addEventListener('close', () => sound.bed(), { once: true })
}

export const whyNoWar = (i) => {
const s = game.state, n = s.nations[i], name = nationName(i)
const peace = s.turn >= 10 && game.log.findLast(([, , text]) => text.startsWith(`Peace with ${name}`))?.[0]
return n.friend ? 'Not while you are friends.' : n.truce ? `Your peace with them holds for ${inTurns(n.truce)}.` : s.turn < 10 ? 'War is possible from turn 10.' : peace + 10 > s.turn ? `Peace holds until turn ${peace + 10}.` : n.formalIn ? `You have denounced them: war is possible in ${inTurns(n.formalIn)}.` : game.rules.nations[n.type]?.noSurprise ? `Nobody can surprise ${name}: denounce them first, then wait 5 turns.` : game.rules.nations[s.nations[0].type]?.noSurprise ? `${nationName(0)} starts no surprise wars: denounce them first, then wait 5 turns.` : 'A peace treaty holds for 10 turns.'
}

export const drawLeader = () => {
const s = game.state, i = game.leader, n = s.nations[i]
const name = nationName(i), towns = s.cities.filter((c) => c.owner === i)
const from = ownCities()[0]?.hex ?? s.start
const spot = (towns.length ? towns : s.units.filter((u) => u.owner === i)).toSorted((a, b) => gap(a.hex, from) - gap(b.hex, from))[0]
const tones = { Friendly: 'good', Neutral: 'cold', Unfriendly: 'bad' }
const denounced = n.alive && !n.war && !n.friend && !n.canDenounce
const [mood, tone, said] = !n.alive ? ['Wiped out', 'cold', 'Their story has ended.']
: n.war ? ['At war', 'bad', 'Our soldiers will answer for us.']
: n.mood ? [n.mood, tones[n.mood], n.mood === 'Friendly' ? 'Welcome, friend. Our doors stand open to you.' : n.mood === 'Unfriendly' ? 'You have done us wrong. Do not expect us to forget it.' : 'What brings you to us? Speak.']
: n.holds >= 100 ? ['Angry with you', 'bad', 'You have done us great wrong. Do not expect us to forget it.']
: n.holds ? ['Wary of you', 'cold', 'We have not forgotten what you did.']
: n.friend ? ['Friendly', 'good', 'Welcome, friend. Our doors stand open to you.']
: ['Neutral', 'cold', n.truce ? 'There is peace between us. Let it last.' : 'What brings you to us? Speak.']
const ruler = leaderOf(i), wants = game.rules.nations[n.type]?.agenda, felt = (text) => n.reasons?.some(([reason]) => reason === text)
const sour = tone === 'bad' || n.holds > 0 || denounced
const opinion = felt(wants?.bad) ? tone === 'good' ? '' : 'disliked' : !sour && felt(wants?.good) ? 'liked' : ''
const theirs = game.log.findLast(([, , text]) => text.includes('declared war') && text.includes(name))?.[2].replace(/^The /, '').startsWith(name)
const answered = game.answer?.nation === i && game.answer.turn === s.turn ? game.answer.key : ''
const promise = answered === 'asked' && (n.vow || n.arms ? 'You have our word.' : 'We will make no such promise.')
const line = promise || ruler && ruler.lines[!n.alive ? 'defeat' : n.war ? theirs ? 'war' : 'attacked' : answered || (denounced ? 'denounced' : n.truce ? 'peace' : opinion)]
const facts = [
n.war && (n.offered ? 'They offer you peace.' : n.asked ? 'You have offered peace and wait for their answer.' : 'You are at war.'),
n.truce && `They will not attack you for ${inTurns(n.truce)}.`,
n.ally ? `${['Research', 'Cultural', 'Economic', 'Military'][n.ally[0]]} Alliance, level ${n.ally[1]}, for ${inTurns(n.ally[2])}.` : n.friend && `You are friends for ${inTurns(n.friend)}.`,
n.open ? `Their borders are open to you for ${inTurns(n.open)}.` : n.borders && 'Their borders are closed to you.',
!n.war && n.alive && !n.canDenounce && !n.friend && 'You have denounced them.',
n.vow && `They promised to found no cities near yours for ${inTurns(n.vow)}.`,
n.vowed && `You promised to found no cities near theirs for ${inTurns(n.vowed)}.`,
n.arms && `They promised to keep their army away from your cities for ${inTurns(n.arms)}.`,
n.armsGiven && `You promised to keep your army away from their cities for ${inTurns(n.armsGiven)}.`,
n.holds > 0 && 'They hold your deeds of war against you. This fades while there is peace.',
n.post > 0 && (n.post > 1 ? 'Your embassy is at their court.' : 'Your delegation is at their court.'),
n.theirPost > 0 && (n.theirPost > 1 ? 'Their embassy is at your court.' : 'Their delegation is at your court.'),
].filter(Boolean)
const act = (verb, label, note, off, mood = '') => fill('leader-act', { act: verb, nation: i, name: label, note, mood, off: off ? ' disabled' : '' })
const heard = [
n.plans && [n.plans[0] >= 0 && `They study ${game.rules.techs[n.plans[0]].name}.`, n.plans[1] >= 0 && `Their people take up ${game.rules.civics[n.plans[1]].name}.`].filter(Boolean).join(' '),
...(n.making ?? []).filter(([, item]) => item >= 0).map(([city, item]) => `${townName(city)} builds ${itemName(item, n.type)}.`),
...(s.gossip ?? []).filter(([, nation]) => nation === i).slice(-5).reverse().map(([turn, , text]) => `Turn ${turn}: ${text}`),
].filter(Boolean)
const actions = !n.alive ? '' : [
n.post < n.postKind && !s.ending ? act('delegate', n.postKind > 1 ? 'Open an embassy' : 'Send a delegation', n.postNo || `${n.postPrice} gold. They think better of you and you hear more of what they do.`, !!n.postNo) : '',
!s.ending && !game.pair ? act('deal', n.war ? n.offered ? 'Accept peace' : 'Offer peace' : 'Make a deal', n.war ? 'Opens the table with peace on it.' : 'Trade gold, resources and agreements.') : '',
!s.ending && !game.pair && !n.war && !n.friend && game.rules.tuning.friendTurns ? act('befriend', 'Declare friendship', `${game.rules.tuning.friendTurns} turns in which neither declares war. They agree if they like you enough.`) : '',
n.canAsk ? act('plead', 'Ask not to settle near', 'They promise or refuse. A broken promise gives you a reason for war.') : '',
n.canAskArms ? act('muster', 'Ask to move their army away', 'They promise or refuse. A broken promise gives you a reason for war.') : '',
!n.war && n.canDenounce ? act('denounce', 'Denounce', `${n.friend ? 'Ends friendship. ' : ''}Five turns later a war costs you less${n.cause ? ` and can be a ${n.cause}` : ''}.`) : '',
n.war && game.pair
? act('peace', n.offered ? 'Accept peace' : n.asked ? 'Peace offered' : 'Offer peace', n.canPeace ? 'The fighting ends for both.' : n.asked ? 'Waiting for their answer.' : 'They will not talk about peace yet.', !n.canPeace, ' act')
: !n.war && act('war', 'Declare war', n.canWar ? warTerms(n.warKind) : whyNoWar(i), !n.canWar, ' war'),
].filter(Boolean).join('')
const realm = [
['Points', n.score], ['Strength', n.might], ['Technologies', n.techs], ['Cities seen', towns.length],
...n.government >= 0 ? [['Government', game.rules.governments[n.government].name]] : [],
].map(([term, value]) => fill('leader-fact', { term, value })).join('')
const place = standIns[`scene-place-${n.type}`]
$('leader').style.setProperty('--scene', `url(${place}.webp)`)
$('leader').style.setProperty('--scene-t', `var(--t-${place}, none)`)
paint($('leader-body'), fill('leader', {
art: standIns[`figure-${n.type}`] ?? `figure-${n.type}`, name, mood, tone, said: line || said, ruler: ruler ? `${ruler.name}, ${ruler.years}. ${ruler.who}` : '',
agenda: n.habit ? fill('leader-agenda', { text: `${n.agenda ? `${n.agenda}: ${name} ${agree(name, n.wants, n.wants?.replace(/^(\w+)s /, '$1 '))}. ` : ''}${name} ${n.habit}.` }) : '',
facts: (facts.length ? fill('leader-between', { rows: facts.map((text) => fill('leader-line', { text })).join('') }) : '') + (heard.length ? fill('leader-heard', { rows: heard.map((text) => fill('leader-line', { text })).join('') }) : ''),
reasons: n.reasons?.length ? fill('leader-reasons', { rows: n.reasons.map(([text, value]) => fill('leader-fact', { term: text, value: text === 'Grievances against you' ? value > -10 ? 'A few' : value > -20 ? 'Many' : 'Bitter' : value > 0 ? `+${value}` : value })).join('') }) : '',
realm, actions,
show: n.alive && spot ? fill('show', { hex: spot.hex }) : '',
}))
liven()
}
