import { $, fill, game, greetings, inTurns, nationName, ownCities, paint } from './page.js'
import { barred } from './panels.js'
import { gap } from './play.js'

export const openLeader = (nation) => {
  game.leader = nation
  drawLeader()
  $('leader').showModal()
}

export const drawLeader = () => {
  const s = game.state, i = game.leader, n = s.nations[i]
  const name = nationName(i), towns = s.cities.filter((c) => c.owner === i)
  const from = ownCities()[0]?.hex ?? s.start
  const spot = (towns.length ? towns : s.units.filter((u) => u.owner === i)).toSorted((a, b) => gap(a.hex, from) - gap(b.hex, from))[0]
  const [mood, tone, said] = !n.alive ? ['Wiped out', 'cold', 'Their story has ended.']
    : n.war ? ['At war', 'bad', 'Our soldiers will answer for us.']
      : n.holds >= 100 ? ['Angry with you', 'bad', 'You have done us great wrong. Do not expect us to forget it.']
        : n.holds ? ['Wary of you', 'cold', 'We have not forgotten what you did.']
          : n.friend ? ['Friendly', 'good', 'Welcome, friend. Our doors stand open to you.']
            : ['Neutral', 'cold', greetings[name] ?? 'Speak. We are listening.']
  const facts = [
    n.war && (n.offered ? 'They offer you peace.' : n.asked ? 'You have offered peace and wait for their answer.' : 'You are at war.'),
    n.truce && `They will not attack you for ${inTurns(n.truce)}.`,
    n.friend && `You are friends for ${inTurns(n.friend)}.`,
    n.open ? `Their borders are open to you for ${inTurns(n.open)}.` : n.borders && 'Their borders are closed to you.',
    !n.war && n.alive && !n.canDenounce && !n.friend && 'You have denounced them.',
    n.holds > 0 && 'They hold your deeds of war against you. This fades while there is peace.',
  ].filter(Boolean)
  const act = (verb, label, note, off, mood = '') => fill('leader-act', { act: verb, nation: i, name: label, note, mood, off: off ? ' disabled' : '' })
  const peace = game.log.findLast(([, , text]) => text.startsWith(`Peace with ${name}`))?.[0]
  const short = n.giftPrice > 0 ? barred(n.giftPrice, i) : ''
  const talks = n.alive && !n.war && n.friendWhy !== undefined
  const actions = !n.alive ? '' : [
    !s.ending && !game.pair ? act('deal', 'Make a deal', 'Trade gold, resources and agreements.') : '',
    n.giftPrice > 0 ? act('gift', 'Send a gift', short || `${n.giftPrice} gold.`, short) : '',
    talks && !n.friend ? act('friend', 'Offer friendship', n.canFriend ? 'Neither side declares war while it lasts.' : n.friendWhy, !n.canFriend) : '',
    talks && n.openWhy !== undefined && !n.open ? act('open', 'Ask for open borders', n.canOpen ? 'Your units may cross their land.' : n.openWhy, !n.canOpen) : '',
    !n.war && n.canDenounce ? act('denounce', 'Denounce', 'Ends friendship. Five turns later a war costs you less.') : '',
    n.war
      ? act('peace', n.offered ? 'Accept peace' : n.asked ? 'Peace offered' : 'Offer peace', n.canPeace ? 'The fighting ends for both.' : n.asked ? 'Waiting for their answer.' : 'They will not talk about peace yet.', !n.canPeace, ' act')
      : act('war', 'Declare war', n.canWar ? { surprise: 'A surprise war: all who know you both will hold it against you.', formal: 'A formal war: it costs less than a surprise.', reason: 'You have a reason: only they will hold it against you.' }[n.warKind] ?? '' : n.friend ? 'Not while you are friends.' : n.truce ? `Your peace with them holds for ${inTurns(n.truce)}.` : s.turn < 10 ? 'War is possible from turn 10.' : peace + 10 > s.turn ? `Peace holds until turn ${peace + 10}.` : 'A peace treaty holds for 10 turns.', !n.canWar, ' war'),
  ].join('')
  const realm = [
    ['Points', n.score], ['Strength', n.might], ['Technologies', n.techs], ['Cities seen', towns.length],
    ...n.government >= 0 ? [['Government', game.rules.governments[n.government].name]] : [],
  ].map(([term, value]) => fill('leader-fact', { term, value })).join('')
  $('leader').style.setProperty('--scene', `url(bg-nation-${n.type}.webp)`)
  paint($('leader-body'), fill('leader', {
    art: `${n.type < 19 ? 'figure' : 'portrait'}-${n.type}`, name, mood, tone, said,
    agenda: n.habit ? fill('leader-agenda', { text: `${name} ${n.habit}.` }) : '',
    facts: facts.length ? fill('leader-between', { rows: facts.map((text) => fill('leader-line', { text })).join('') }) : '',
    realm, actions,
    show: n.alive && spot ? fill('show', { hex: spot.hex }) : '',
  }))
}
