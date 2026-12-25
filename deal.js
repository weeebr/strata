import { $, fill, icon, game, nationName, paint } from './page.js'

export const drawDeal = () => {
  const table = game.state.table
  if (!table) return $('deal').close()
  const { nation, terms, sides, reply, why, gap } = table
  const name = nationName(nation), type = game.state.nations[nation].type
  const titles = ['Gold', 'Gold a turn', '', 'Open borders', 'Friendship', 'Peace']
  const notes = ['Paid at once, 25 a tap', `Every turn for ${game.rules.tuning.friendTurns} turns, 1 a tap`, '', `Units may cross for ${game.rules.tuning.openTurns} turns`, `${game.rules.tuning.friendTurns} turns without war`, 'The war ends']
  const row = (side, kind, what, n, amount, chosen) => {
    const resource = kind === 2 ? game.rules.resources[what] : null, town = kind === 6 ? sides[side].towns.find(([k]) => k === what)?.[1] : ''
    return fill('deal-row', { art: resource ? `--pic:url(r-${resource.name.toLowerCase().replaceAll(' ', '-')}.webp)` : '', code: side * 1000 + kind * 100 + what, n, chosen: String(chosen), icon: resource ? '' : icon(kind < 2 ? 'gold' : kind === 4 ? 'culture' : kind === 6 ? 'city' : 'nations'), name: resource ? resource.name : town || titles[kind] + (amount ? `: ${amount}` : ''), note: chosen ? 'Tap to take it off' : resource ? (resource.kind === 'luxury' ? 'Luxury' : 'Strategic resource') + `, ${game.rules.tuning.friendTurns} turns` : kind === 6 ? 'The town changes hands for good' : notes[kind] })
  }
  const column = (side) => {
    const { gold, income, resources, borders, towns = [] } = sides[side]
    const laid = (kind, what) => terms.find((t) => t[0] === side && t[1] === kind && t[2] === what)?.[3] ?? 0
    const have = [
      ...gold > laid(0, 0) ? [row(side, 0, 0, Math.min(gold, laid(0, 0) + 25), 0, false)] : [],
      ...income > laid(1, 0) ? [row(side, 1, 0, laid(1, 0) + 1, 0, false)] : [],
      ...resources.filter((r) => !laid(2, r)).map((r) => row(side, 2, r, 1, 0, false)),
      ...borders && !laid(3, 0) ? [row(side, 3, 0, 1, 0, false)] : [],
      ...towns.filter(([k]) => !laid(6, k)).map(([k]) => row(side, 6, k, 1, 0, false)),
    ]
    const put = terms.filter((t) => t[0] === side && (t[1] < 4 || t[1] === 6)).map(([, kind, what, amount]) => row(side, kind, what, 0, kind < 2 ? amount : 0, true))
    return fill('deal-side', { head: side ? `${name} gives` : 'You give', put: put.join('') || fill('deal-nothing'), have: have.join('') || fill('deal-bare') })
  }
  const mutual = (table.war ? [5] : table.friends ? [] : [4]).map((kind) => row(0, kind, 0, terms.some((t) => t[1] === kind) ? 0 : 1, 0, terms.some((t) => t[1] === kind))).join('')
  const line = reply === 1 ? 'Agreed. We have a deal.' : !terms.length ? table.war ? 'You come to talk while our armies fight. What do you offer?' : 'What do you propose?' : why ? `${why}.` : reply === 2 ? 'That is not enough for us.' : reply === 3 ? 'With that, we would agree.' : reply === 4 ? 'Nothing you have would make that work.' : 'We are listening.'
  paint($('deal-body'), fill('deal', { type, name, mood: table.war ? 'At war' : table.friends ? 'Your friend' : 'At peace', line, mine: column(0), theirs: column(1), mutual, asked: terms.length && !why && gap > 0 ? '' : 'disabled', ready: terms.length && !why ? '' : 'disabled' }))
  $('deal').style.setProperty('--painting', `url(bg-nation-${type}.webp)`)
}
