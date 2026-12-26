import { agree, $, fill, fine, game, icon, nationName, paint, leaderOf } from './page.js'

export const dealWords = () => {
const { nation, terms, sides } = game.state.table, name = nationName(nation)
const list = (words) => words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]
const given = [0, 1].map((side) => terms.filter((t) => t[0] === side && (t[1] < 4 || t[1] === 6)).map(([, kind, what, amount]) => ({
0: () => `${amount} gold`,
1: () => `${amount} gold a turn`,
2: () => game.rules.resources[what].name,
3: () => 'open borders',
6: () => sides[side].towns.find(([k]) => k === what)[1],
})[kind]()))
const both = terms.filter((t) => [4, 5, 7, 8].includes(t[1])).map(([, kind, what]) => ({
4: () => 'become friends',
5: () => 'make peace',
7: () => `both declare war on ${nationName(what)}`,
8: () => `form ${['a Research', 'a Cultural', 'an Economic', 'a Military'][what]} Alliance`,
})[kind]())
const open = given.every((words) => words.length === 1 && words[0] === 'open borders')
return [
open ? 'You open your borders to each other.' : [given[0].length && `you give ${list(given[0])}`, given[1].length && `${name} ${agree(name, 'gives', 'give')} ${list(given[1])}`].filter(Boolean).join(', and '),
both.length && `You ${list(both)}.`,
].filter(Boolean).map((line) => line.replace(/^./, (x) => x.toUpperCase()).replace(/\.?$/, '.')).join(' ')
}

export const drawDeal = () => {
const table = game.state.table
if (!table) return $('deal').close()
const { nation, terms, sides, reply, gap } = table
const why = wanting(table.why, nation), balk = wanting(table.balk, nation)
const name = nationName(nation), type = game.state.nations[nation].type
const titles = ['Gold', 'Gold a turn', '', 'Open borders', 'Friendship', 'Peace', '', 'War on', 'Alliance']
const notes = ['Paid at once', `Every turn for ${game.rules.tuning.friendTurns} turns`, '', `Units may cross for ${game.rules.tuning.openTurns} turns`, `${game.rules.tuning.friendTurns} turns without war`, 'The war ends', '', 'You both declare war', 'No war between you, open borders']
const allies = ['Research', 'Cultural', 'Economic', 'Military']
const row = (side, kind, what, n, amount, chosen, barred = '', named = [what]) => {
const resource = kind === 2 ? game.rules.resources[what] : null, [, town, price] = kind === 6 ? sides[side].towns.find(([k]) => k === what) : [], worth = price ?? sides[side].worth[kind]
return fill(barred ? 'deal-row-off' : 'deal-row', { art: resource ? `--pic:url(r-${resource.name.toLowerCase().replaceAll(' ', '-')}.webp)` : '', code: side * 1000 + kind * 100 + what, n, chosen: String(chosen), icon: resource ? '' : icon(kind < 2 ? 'gold' : kind === 4 ? 'culture' : kind === 6 ? 'city' : 'nations'), name: resource ? resource.name : kind === 8 ? barred ? titles[kind] : `${allies[what]} Alliance` : kind === 7 ? `${titles[kind]} ${named.map(nationName).join(', ')}` : town || titles[kind] + (amount ? `: ${amount}` : ''), worth: worth ? `Worth ${worth}${kind === 1 ? ' each' : ''}` : '', note: barred ? `${barred}.` : chosen ? `${fine.matches ? 'Click' : 'Tap'} to take it off` : resource ? (resource.kind === 'luxury' ? 'Luxury' : 'Strategic resource') + `, ${game.rules.tuning.friendTurns} turns` : kind === 6 ? 'The town changes hands for good' : notes[kind] })
}
const demand = table.offer && !table.war && !!terms.length && terms.every((t) => !t[0] && !t[1])
const column = (side) => {
const { gold, income, resources, borders, towns = [] } = sides[side]
const laid = (kind, what) => terms.find((t) => t[0] === side && t[1] === kind && t[2] === what)?.[3] ?? 0
const have = [
...gold > 0 && !laid(0, 0) ? [row(side, 0, 0, Math.min(gold, 25), 0, false)] : [],
...income > 0 && !laid(1, 0) ? [row(side, 1, 0, 1, 0, false)] : [],
...resources.filter((r) => !laid(2, r)).map((r) => row(side, 2, r, 1, 0, false)),
...borders && !laid(3, 0) ? [row(side, 3, 0, 1, 0, false)] : [],
...towns.filter(([k]) => !laid(6, k)).map(([k]) => row(side, 6, k, 1, 0, false)),
]
const put = terms.filter((t) => t[0] === side && (t[1] < 4 || t[1] === 6)).map(([, kind, what, amount]) => {
if (kind > 1) return row(side, kind, what, 0, 0, true)
if (demand) return fill('deal-due', { icon: icon('gold'), name: titles[kind], note: notes[kind], amount })
const step = kind ? 1 : 25, most = kind ? income : gold
return fill('deal-amount', { icon: icon('gold'), name: titles[kind], note: kind ? `${notes[kind]}, worth ${amount * sides[side].worth[1]}` : notes[kind], code: side * 1000 + kind * 100 + what, amount, less: Math.max(0, amount - step), more: Math.min(most, amount + step), off: amount < most ? '' : 'disabled' })
})
return fill('deal-side', { head: side ? `${name} ${agree(name, 'gives', 'give')}` : 'You give', put: put.join('') || fill('deal-nothing'), have: demand ? '' : have.join('') || fill('deal-bare') })
}
const mutual = [...(table.war ? [[5, 0]] : table.friends ? [] : [[4, 0]]), ...sides[0].wars.filter(([, why]) => !why).map(([target]) => [7, target]), ...Object.entries(Object.groupBy(sides[0].wars.filter(([, why]) => why), ([, why]) => why)).map(([why, shut]) => [7, shut[0][0], why, shut.map(([target]) => target)]), ...sides[0].allies.map((ally) => [8, ally]), ...sides[0].unbound ? [[8, 0, sides[0].unbound]] : []].map(([kind, what, why, named]) => row(0, kind, what, terms.some((t) => t[1] === kind && t[2] === what) ? 0 : 1, 0, terms.some((t) => t[1] === kind && t[2] === what), why, named)).join('')
const said = leaderOf(nation)?.lines[demand ? 'demand' : table.offer && Math.max(...terms.map((t) => t[1])) === 4 ? 'friend' : '']
const line = said ?? (demand ? 'Pay us this gold. We will remember it if you refuse.' : table.offer ? { 8: 'Our friendship is proven. Let us stand as allies.', 5: 'Enough blood has been spilled. We ask for peace.', 4: 'Our peoples have grown close. Let us be friends.', 3: 'Open your borders to us, and ours are open to you.' }[Math.max(...terms.map((t) => t[1]))] ?? 'We have goods to trade. Look at what we lay before you.' : reply === 1 ? `${leaderOf(nation)?.lines[game.gift ? 'thanks' : 'accepted'] ?? 'Agreed.'} ${game.agreed || 'We have a deal.'}` : !terms.length ? table.war ? 'You come to talk while our armies fight. What do you offer?' : 'What do you propose?' : why ? `${why}.` : table.demand && !reply ? balk ? `Ask that, and we refuse. ${balk}.` : leaderOf(nation)?.lines.yield ?? 'You leave us little choice. Ask it, and it is yours.' : reply === 2 ? [leaderOf(nation)?.lines.declined ?? 'That is not enough for us.', balk && `${balk}.`].filter(Boolean).join(' ') : reply === 3 ? 'With that, we would agree.' : reply === 4 ? 'Nothing you have would make that work.' : 'We are listening.')
paint($('deal-body'), fill('deal', { type, name, mood: `${leaderOf(nation) ? `${leaderOf(nation).name} \u00b7 ` : ''}` + (table.war ? 'At war' : table.friends ? 'Your friend' : 'At peace'), line, mine: column(0), theirs: column(1), mutual: demand ? '' : mutual, footer: reply === 1 && !terms.length ? fill('deal-done') : table.offer ? fill('deal-theirs') : fill('deal-own', { go: table.demand ? 'Make demand' : 'Propose deal', asked: why ? 'hidden' : terms.length && gap > 0 ? '' : 'disabled', ready: terms.length && !why ? '' : 'disabled' }) }))
$('deal').style.setProperty('--painting', `url(bg-nation-${type}.webp)`)
$('deal').style.setProperty('--painting-t', `var(--t-bg-nation-${type}, none)`)
}

const wanting = (refusal, nation) => {
if (refusal !== 'They are not friendly enough yet') return refusal
if (game.state.turn < 25) return `${refusal}: no nation is that close before turn 25`
const { reasons = [] } = game.state.nations[nation]
const short = 9 - reasons.reduce((sum, [, points]) => sum + points, 0)
const help = [
[['Your delegation', 'Your embassy'], 'a delegation (+3)'],
[['Trade between you'], 'a trade route between you (+6)'],
[['Your gift'], 'a gift (+6)'],
[['Open borders'], 'open borders (+3)'],
].filter(([felt]) => !reasons.some(([text]) => felt.includes(text))).map(([, words]) => words).slice(0, 3)
return `${refusal}, ${short} ${short === 1 ? 'point' : 'points'} short${help.length ? `. It helps to add ${help.join(', ')}` : ''}`
}
