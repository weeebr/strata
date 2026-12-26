import { agree, $, actor, css, cues, eras, fill, game, narrow, article, nationName, noUnlocks, ownCities, sound, touched, leaderOf, unitName, inTurns } from './page.js'
import { drawHint, drawNews, effect, hideHint, newsFolded } from './panels.js'
import { pointers } from './input.js'
import { openLeader } from './leader.js'
import { capitalsHeld, openEnd, openNations } from './screens.js'
import { openResearch, unlocks } from './tree.js'
import { emergencyMoments } from './emergency.js'
import { gap } from './play.js'
import standIns from './pictures.js'
import { sayings, sights } from './sayings.js'
import { askAhead } from './ahead.js'
import { strikeMoments } from './war.js'

export const goldLeft = (s) => s.income < 0 ? Math.max(0, Math.floor(s.gold / -s.income)) : Infinity

export const showMoment = (state, before, asked) => {
if (!game.sim) askAhead(state)
if (game.sim || before?.run !== state.run || state.ending) return state.ending && game.moment?.id === 20 || clearMoments()
if (state.turn > before.turn) newsForWaiting()
const gold = goldLeft(state)
if (gold <= 5 && goldLeft(before) > 5 || gold === 0 && goldLeft(before) > 0) {
game.news.push([0, -1, 0, gold ? `Your treasury lasts ${inTurns(gold)} at ${state.income} gold a turn. After that, soldiers outside your cities leave.` : 'Your treasury runs dry. Each turn you cannot pay, a soldier outside your cities leaves.', 'gold'])
drawNews()
}
const era = (s) => Math.max(0, ...s.techs.map((t) => game.rules.techs[t].era))
const mine = state.nations[0], gain = mine.score - before.nations[0].score
const points = gain > 0 ? `+${gain} points` : ''
const met = state.nations.map((n, i) => i).filter((i) => i && state.nations[i].score >= 0 && !(before.nations[i].score >= 0))
const city = !before.cities.some((c) => c.owner === 0) && state.cities.find((c) => c.owner === 0)
const gift = state.news.find(([kind]) => kind === 9)
const span = game.rules.tuning.ageTurns, ageNumber = (s) => Math.floor((s.turn - 1) / span) + 1
const dawn = span && state.nations[0].age !== undefined && ageNumber(state) > 1 && (asked || ageNumber(state) > ageNumber(before))
const last = before.turn < state.turns - 10 && state.turn >= state.turns - 10
const found = [...greatMoments(state, before), ...emergencyMoments(state, before), ...strikeMoments(state, before)]
if (last) {
const rival = state.nations.map((n, i) => i).filter((i) => i && state.nations[i].score >= 0 && state.nations[i].alive).sort((a, b) => state.nations[b].score - state.nations[a].score)[0]
const lead = rival && mine.score - state.nations[rival].score
found.push({ id: 10, scene: 'bg-era-5', owner: 0, symbol: 'culture', headline: 'Ten turns remain', sentence: rival ? `${lead >= 0 ? 'You lead' : `${nationName(rival)} ${agree(nationName(rival), 'leads', 'lead')} you`} by ${Math.abs(lead)} points.` : '', numbers: '', time: 8000, open: openNations, cue: 'victory near' })
}
if (dawn) {
const age = state.nations[0].age, deeds = before.nations[0].deeds, short = game.rules.tuning.ageGolden - deeds
const headline = `${eras[Math.min(ageNumber(state), eras.length) - 1]} ${['Dark', 'Normal', 'Golden', 'Heroic'][age + 1]} Age`
const sentence = ['Hard times. Your dedication earns deeds, the way back up.', 'Your dedication earns deeds towards a golden age.', 'Your dedication pays its bonus for the whole age.', 'Your people rise again: two dedications, both pay their bonus.'][age + 1]
const gifts = { Monumentality: ['A deed for each building finished', 'Builders move 2 further; Builders and Settlers bought 30% cheaper'], 'Free Inquiry': ['A deed for each eureka', 'Eurekas give 10% more; Commercial Hub and Harbour bonus is science too'], 'Pen, Brush and Voice': ['A deed for each inspiration', 'Inspirations give 10% more; each specialty district +1 culture'], 'Reform the Coinage': ['A deed for each trade route sent', 'Routes cannot be cut; every route +3 gold'], 'Heartbeat of Steam': ['2 deeds for each late building', '10% production towards wonders of the age; Campus bonus is production too'], 'To Arms': ['A deed for each unit beaten', 'Soldiers built 15% faster'], 'Sky and Stars': ['A deed for each technology of the latest era', 'Technologies of the latest era 10% cheaper'], 'Hic Sunt Dracones': ['3 deeds for each natural wonder found', 'Ships move 2 further; cities founded across the water from your capital start with 3 more citizens'], 'Automaton Warfare': ['A deed for each unit your Giant Death Robots beat', 'A Giant Death Robot in your capital and Uranium of your own'] }
const picks = (state.turn - 1) % span >= 5 ? '' : (game.rules.dedications ?? []).map((d, i) => ageNumber(state) >= d.from && ageNumber(state) <= d.to && (!state.nations[0].vowed || state.nations[0].vows >> i & 1) ? fill('dedication', { i, picked: !!state.nations[0].vowed && !!(state.nations[0].vows >> i & 1), art: `ded-${d.name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '')}`, name: d.name, gift: gifts[d.name]?.[age > 0 ? 1 : 0] ?? '' }).replace(state.nations[0].vowed ? ' data-act="vow"' : '', '') : '').join('')
found.push({ id: 16, age: ['dark', 'normal', 'golden', 'heroic'][age + 1], scene: standIns[`scene-${['dark', 'normal', 'golden', 'heroic'][age + 1]}-${Math.min(ageNumber(state), eras.length) - 1}`] ?? `m-${['dark', 'normal', 'golden', 'heroic'][age + 1]}-age`, owner: 0, symbol: 'culture', headline, sentence, numbers: asked || !(deeds >= 0) ? '' : `Your deeds: ${deeds}.${short > 0 && age < 1 ? ` ${short} more would have made it golden.` : ''}`, picks, time: picks ? 60000 : 8000, cue: age > 1 ? 'heroic age' : age > 0 ? 'golden age' : age < 0 ? 'dark age' : 'era' })
}
if (era(state) > era(before)) {
const tech = game.rules.techs[state.techs.find((t) => game.rules.techs[t].era === era(state))]
const opens = unlocks(tech.name)
found.push({ id: 4, scene: `bg-era-${Math.min(era(state), 5)}`, owner: 0, symbol: 'science', headline: `The ${(game.rules.eras ?? eras)[era(state)]} age`, sentence: `${tech.name} opens a new time.`, numbers: [opens !== noUnlocks && `Now possible: ${opens}`, `+${game.rules.tuning.scorePerTech} points`].filter(Boolean).join(' \u00b7 '), time: 6000, open: openResearch, cue: 'era' })
}
if (met.length && !state.picks?.some((p) => p.kind === 'nation' && met.includes(p.nation))) {
const [first] = met, alone = met.length === 1, ruler = alone && leaderOf(first)
found.push({ id: 3, face: `url(portrait-${state.nations[first].type}.webp)`, scene: standIns[`scene-place-${state.nations[first].type}`], owner: first, symbol: 'capital', headline: ruler ? ruler.name : alone ? nationName(first) : `You met ${met.map((i) => nationName(i)).join(' and ')}`, sentence: ruler ? `\u201c${ruler.lines.met}\u201d` : '', numbers: ruler ? `${nationName(first)}${state.nations[first].post === 0 && !state.nations[first].postNo ? '. A delegation: they think better of you, and you hear more of what they do.' : ''}` : '', time: alone ? 12000 : 6000, open: alone ? () => openLeader(first) : openNations, post: alone && state.nations[first].post === 0 && !state.nations[first].postNo ? { nation: first, label: `${state.nations[first].postKind > 1 ? 'Open an embassy' : 'Send a delegation'} (${state.nations[first].postPrice} gold)` } : null })
}
for (const [kind, , , text] of state.news) {
const minor = kind === 8 && !before.news?.some((n) => n[3] === text) && state.cityStates?.find((c) => text.startsWith(`You met ${c.name}, `))
if (minor) found.push({ id: 21, scene: `cs-${minor.type.toLowerCase()}`, owner: minor.seat, symbol: 'envoy', headline: minor.name, sentence: `${/^[aeiou]/i.test(minor.type) ? 'An' : 'A'} ${minor.type.toLowerCase()} city-state.${text.includes('Your first envoy') ? ' Your first envoy is there, free.' : ''}`, numbers: `1 envoy: ${minor.gives[0]}`, time: 6000, hex: minor.hex })
}
const marvel = state.news.find(([, , , text]) => text.startsWith('Your people found a natural wonder: '))
if (marvel) {
const [, hex, value] = marvel, { name, own, beside } = game.rules.naturalWonders[value]
const gives = (yields) => yields?.map((n, i) => n && `+${n} ${['food', 'production', 'gold', 'science', 'culture'][i]}`).filter(Boolean).join(', ')
const painting = standIns[`scene-nw-${name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/'/g, '').replace(/[^a-z0-9.]+/g, '-')}`]
found.push({ id: 17, stage: !!painting, scene: painting, symbol: 'scout', owner: 0, hex, headline: name, sentence: sights[name] ?? 'Your people found a natural wonder.', numbers: [gives(own) && `${gives(own)} on it`, gives(beside) && `${gives(beside)} beside it`].filter(Boolean).join(' \u00b7 '), time: 9000 })
}
if (gift && localStorage.village !== String(state.run)) {
localStorage.village = state.run
const [, hex, prize, text] = gift
const [symbol, sentence] = [
['gold', 'Its elders share their stores.'], ['gold', 'Its elders share their stores.'], ['gold', 'Its elders share their stores.'],
['science', 'Its elders share what they know.'], ['science', 'Its elders share what they know.'],
['culture', 'Its people teach you their songs.'], ['culture', 'Its people teach you their songs.'],
['science', 'Its wise ones teach you a whole craft.'], ['scout', 'One of its hunters follows you.'], ['civil', 'Some of its workers follow you.'],
['food', 'Its families move to your city.'], ['envoy', 'Its elders speak well of you.'], ['melee', 'Its warriors teach yours.'], ['food', 'Its healers tend your wounded.']][prize]
found.push({ id: 2, scene: 'm-village', owner: 0, symbol, headline: 'The village welcomes you', sentence, numbers: [text.replace('A village gave you ', '').replace(/^./, (first) => first.toUpperCase()), state.news.flatMap(([, , , line]) => line.match(/^Eureka: .*\. (.+?) is \d+% done|^Inspired: .*% of (.+?) done/)?.slice(1).filter(Boolean) ?? []).join(', ')].filter(Boolean).join(': '), time: 4000, hex })
}
if (city) {
found.push({ id: 1, scene: 'm-first-city', owner: 0, symbol: 'city', headline: city.name, sentence: 'Your wanderers have a home.', numbers: [`Capital of ${nationName(0)}`, points].filter(Boolean).join(' \u00b7 '), time: 6000, hex: city.hex })
}
if (localStorage.moments === 'off' && !asked) return
const shown = [...found.map((m) => ({ 1: /^You founded /, 2: /^(A village gave you|Eureka:|Inspired:) / })[m.id]), /^You met /].filter(Boolean)
for (const [, , , text] of game.news) if (shown.some((told) => told.test(text))) game.dropped.add(text)
drawNews()
if (asked) {
endMoment()
return present(found.find((m) => m.id === 16))
}
const rank = { 16: 0, 5: 1, 8: 1, 11: 1, 13: 1, 14: 1, 1: 2, 3: 2, 4: 2, 6: 2, 10: 2, 12: 2, 15: 2, 17: 2, 18: 1, 19: 1, 21: 2, 2: 3, 7: 3 }
game.waiting = [...game.waiting, ...found.map((m) => ({ ...m, rank: rank[m.id], turn: state.turn }))].sort((a, b) => a.rank - b.rank)
if (game.moment && game.waiting[0]?.picks && !game.moment.picks) endMoment()
}

const newsForWaiting = () => {
const late = game.waiting.filter((m) => m.rank > 1)
game.waiting = game.waiting.filter((m) => m.rank <= 1)
if (!late.length) return
game.news.push(...late.filter((m) => m.id !== 15 || !game.news.some((line) => line[3].startsWith(m.headline))).map((m) => [0, m.hex ?? -1, 0, [m.headline, m.sentence].filter(Boolean).join('. ')]))
drawNews()
}

const present = (moment) => {
if (!moment) return
const mode = localStorage.moments ?? 'full'
const seen = JSON.parse(localStorage.momentsSeen ?? '{}')
const short = !moment.picks && ![16, 17, 20].includes(moment.id) && (mode === 'short' || !moment.stage && moment.id !== 3 && seen[moment.id] >= 3)
const stage = !!(moment.picks || moment.id === 16 || moment.stage && !short && (moment.stays || game.staged !== game.state.turn))
if (stage) game.staged = game.state.turn
localStorage.momentsSeen = JSON.stringify({ ...seen, [moment.id]: (seen[moment.id] ?? 0) + 1 })
const words = `${moment.headline} ${moment.sentence} ${moment.numbers}`.split(/\s+/).length
game.moment = { ...moment, left: short ? 6000 : moment.picks ? moment.time : Math.min(10000, Math.max(6000, moment.time, 2000 + 300 * words)) }
const el = $('moment')
el.innerHTML = fill('moment')
Object.assign(el.dataset, { id: moment.id, owner: moment.owner, age: moment.age ?? '' })
el.classList.toggle('short', short)
el.classList.toggle('stage', stage)
el.classList.toggle('large', !!moment.large)
el.classList.toggle('big', !short && !stage && moment.time >= 8000 && !!moment.scene)
el.classList.toggle('painted', !!moment.scene && !short)
if (moment.scene && !short) Object.assign(el.querySelector('.scene'), { src: `${moment.scene}.webp` }).style.background = `var(--t-${moment.scene}, none) center / cover`
el.style.setProperty('--nation', css(game.colours[moment.owner]))
el.style.setProperty('--face', moment.face ?? 'none')
el.style.setProperty('--face-t', moment.face ? `var(--t-${moment.face.slice(4, -6)}, none)` : 'none')
el.querySelector('.picture use').setAttribute('href', '#i-' + moment.symbol)
for (const part of ['headline', 'sentence', 'numbers']) el.querySelector('.' + part).textContent = moment[part]
if (moment.picks) el.querySelector('.picks').innerHTML = moment.picks
const vow = el.querySelector('.vow'), rows = el.querySelectorAll('.picks [data-act=vow]')
vow.hidden = !stage && !moment.post || !!moment.picks && !rows.length
vow.disabled = !!rows.length
vow.textContent = rows.length ? 'Choose a dedication' : moment.go ?? 'Continue'
if (!rows.length) vow.dataset.act = 'gomoment'
if (moment.post) {
Object.assign(vow.dataset, { act: 'delegate', b: moment.post.nation })
vow.textContent = moment.post.label
}
el.querySelector('.later').hidden = !moment.post
if (rows.length === 1) takeVow(rows[0])
el.hidden = false
el.style.translate = ''
if (moment.id === 17 && game.tiles[moment.hex]) game.world.focus(moment.hex, 7)
if (moment.hex >= 0 && !stage && moment.id !== 17) {
const [x, y, depth] = game.world.place(moment.hex), box = el.getBoundingClientRect()
if (depth > 0 && x > box.left - 40 && x < box.right + 40 && y > box.top - 40 && y < box.bottom + 60) {
const panel = $('side').getBoundingClientRect(), min = panel.width && panel.left < innerWidth / 2 ? panel.right + 8 : 8, max = innerWidth - 8 - box.width
const [near, far] = x < innerWidth / 2 ? [x + 60, x - 60 - box.width] : [x - 60 - box.width, x + 60]
const left = near >= min && near <= max ? near : Math.max(min, Math.min(far, max))
el.style.translate = narrow.matches ? `0 ${Math.min(innerHeight - 90, y + 60) - box.top}px` : `${left - box.left}px 0`
}
}
if (moment.cue) sound.play(moment.cue + (short ? ' short' : ''))
drawHint()
drawNews()
}

const held = () => !game.state || game.sim || game.busy || game.walking || game.allNews || game.error || game.armed >= 0 || pointers.size || performance.now() < game.breath || !$('choice').hidden || document.querySelector('dialog[open], #menu:popover-open') || narrow.matches && $('side').classList.contains('full')

setInterval(() => {
if (game.state && $('news').classList.contains('folded') !== newsFolded()) drawNews()
if (!game.moment && game.waiting.length && !dedicationDue()) game.waiting = game.waiting.filter((m) => m.id !== 16)
if (!game.moment) {
const next = game.waiting[0]
if (!next || held()) return
if (next.id === 8 && !next.watched) {
next.watched = true
game.breath = performance.now() + 1800
return
}
return present(game.waiting.shift())
}
if ($('moment').querySelector('.picks [data-act=vow]') && !dedicationDue()) return endMoment()
const waits = $('moment').matches(':hover') || document.querySelector('dialog[open]') || narrow.matches && $('side').classList.contains('full')
if (!waits && !game.moment.picks && !game.moment.post && !(game.moment.stays && $('moment').classList.contains('stage')) && (game.moment.left -= 250) <= 0) endMoment()
}, 250)

for (const type of ['pointerdown', 'keydown'])
addEventListener(type, (e) => {
if (game.moment || !game.waiting[0]?.watched || performance.now() >= game.breath) return
game.breath = 0
if (e.key !== 'Enter' && e.key !== ' ') return
e.preventDefault()
e.stopImmediatePropagation()
}, true)

export const dedicationDue = () => {
const s = game.state, span = game.rules.tuning.ageTurns, own = s.nations[0]
return !!span && s.turn > span && (s.turn - 1) % span < 5 && own.age !== undefined && !own.vowed && !!game.rules.dedications?.some((d) => { const age = Math.floor((s.turn - 1) / span) + 1; return age >= d.from && age <= d.to })
}

export const greatMoments = (state, before) => {
const all = (kind, part) => state.news.filter(([k, , , text]) => k === kind && text.includes(part))
const news = (kind, part) => all(kind, part)[0]
const found = []
const gain = state.nations[0].score - before.nations[0].score
for (const [, hex, , text] of all(6, '')) {
const taken = text.includes('You captured')
if (!taken && !text.includes('your city')) continue
const old = before.cities.find((c) => c.hex === hex), town = state.cities.find((c) => c.hex === hex)
const seat = old?.capital && state.cities.find((c) => c.owner === 0 && c.capital)
const at = state.picks?.findIndex((p) => p.kind === 'town' && p.hex === hex) ?? -1
const picks = at < 0 ? '' : state.picks[at].options.map((o, option) => o.name ? fill('townpick', { pick: state.picks[at].id ?? at, option, name: o.name, note: o.note }) : '').join('')
if (old && town) found.push(taken ? {
id: 8, stage: old.original, stays: true, picks, scene: 'm-city-taken', owner: old.owner, symbol: old.original ? 'capital' : 'city', hex,
headline: old.original ? `${town.name} has fallen to you` : `${town.name} is yours`,
sentence: old.owner > state.nations.length ? 'The city-state is yours now.' : old.original ? `The heart of ${nationName(old.founder)} is in your hands.` : `Taken from ${nationName(old.owner)}.`,
numbers: old.original ? `${capitalsHeld(0)} of ${state.nations.length} capitals` : [town.people === 1 ? '1 citizen' : `${town.people} citizens`, gain > 0 && `+${gain} points`].filter(Boolean).join(' \u00b7 '),
time: old.original ? 8000 : 6000,
} : { id: 8, stage: old.original, stays: true, scene: old.original ? 'm-capital-lost' : 'm-city-lost', owner: town.owner, symbol: 'city', hex, headline: `${old.name} has fallen to ${nationName(town.owner)}`, sentence: seat ? `${seat.name} is your capital now.` : '', numbers: gain < 0 ? `${-gain} points lost` : '', time: 6000 })
}
for (const declared of all(7, 'declared war on you')) {
const rival = actor(declared[3]), name = nationName(rival)
const ruler = leaderOf(rival)
const held = [...state.cities, ...state.units], mine = held.filter((x) => x.owner === 0)
const near = (hex) => Math.min(...mine.map((m) => gap(m.hex, hex)))
const front = held.filter((x) => x.owner === rival).sort((a, b) => near(a.hex) - near(b.hex))[0]?.hex
if (rival > 0) found.push({ id: 13, stage: true, stays: true, go: front >= 0 ? 'Go to the front' : 'Nations', face: `url(portrait-${state.nations[rival].type}.webp)`, scene: standIns[`scene-place-${state.nations[rival].type}`], owner: rival, symbol: 'capital', headline: `${article(rival) && 'The '}${name} ${agree(name, 'declares', 'declare')} war`, sentence: ruler ? `\u201c${ruler.lines.war}\u201d` : '', numbers: ruler?.name ?? '', time: 6000, hex: front, open: openNations })
}
const peace = news(8, 'Peace with '), friend = peace ? state.nations.findIndex((n, i) => i && n.type >= 0 && peace[3] === `Peace with ${nationName(i)}`) : 0
if (friend > 0) found.push({ id: 15, scene: 'm-peace', owner: friend, symbol: 'capital', headline: `Peace with ${nationName(friend)}`, sentence: leaderOf(friend) ? `${leaderOf(friend).name}: “${leaderOf(friend).lines.peace}”` : 'The fighting is over.', numbers: '', time: 6000, open: openNations })
const final = game.rules.techs.find((t) => t.victory)?.name
const space = final && state.ways & 1 && (news(2, final) ?? news(16, ` finishes ${final} in `) ?? news(16, ' left to stop ') ?? news(16, ` to ${final}. Hold `))
const wonder = news(2, ' completed the wonder ') ?? news(2, ' finished ') ?? news(2, ' landed on the Moon')
if (space) {
const [, , , text] = space, owner = Math.max(0, actor(text)), [, headline, sentence] = text.match(/^(.*?)(?:\. |: )(.*)$/)
const hex = state.nations[owner].studyAt
found.push({ id: 14, scene: 'm-space', owner, symbol: 'science', headline, sentence, numbers: '', time: 10000, open: openNations, hex: hex >= 0 ? hex : undefined })
} else if (wonder) {
const [, hex, value, text] = wonder
const { name, victory } = game.rules.buildings[value], owner = actor(text), who = text.split(/ (?:completed|finished|landed) /)[0]
const points = game.rules.tuning.moonPoints + game.rules.tuning.scorePerWonder, left = `${state.turns - state.turn} turns remain`
const home = state.cities.find((c) => c.owner === 0 && c.built.includes(value))
const art = `b-${name.toLowerCase().replace(/'/g, '').replace(/ /g, '-')}`
const painting = standIns[`scene-w-${name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/'/g, '').replace(/[^a-z0-9.]+/g, '-')}`]
const town = before.cities.find((c) => c.owner === 0 && c.item === game.rules.firstBuilding + value)
const kept = town && state.cities.find((c) => c.hex === town.hex)?.stock
if (victory) found.push(owner === 0 ? { id: 11, scene: 'm-space', owner, symbol: 'science', hex: home?.hex, headline: 'Footsteps on the Moon', sentence: `${home?.name ?? who} sent them. The whole world looked up.`, numbers: `+${points} points \u00b7 ${left}`, time: 10000 }
: { id: 12, scene: 'm-space', owner: Math.max(0, owner), symbol: 'science', headline: `${who} ${agree(who, 'stands', 'stand')} on the Moon`, sentence: 'The whole world looked up, to them.', numbers: `+${points} points for ${owner > 0 ? who : 'them'} \u00b7 ${left}`, time: 6000 })
else if (owner === 0) found.push({ id: 5, stage: true, face: `url(${art}.webp)`, scene: painting ?? art, large: !!painting, owner, symbol: 'culture', hex, headline: name, sentence: `“${sayings[name]}”`, numbers: [`Raised in ${who}`, gain > 0 && `+${gain} points`, effect(game.rules.firstBuilding + value)].filter(Boolean).join(' \u00b7 '), time: 8000 })
else if (town && game.rules.buildings[value].wonder) found.push({ id: 6, scene: painting ?? art, owner: Math.max(0, owner), symbol: 'culture', hex, headline: `${name} is gone`, sentence: `${who} finished it first.`, numbers: `${town.name} keeps ${kept} of the production for other work.`, time: 6000 })
}
const lost = state.news.find(([k]) => k === 5)
const veteran = lost && before.units.find((u) => u.owner === 0 && u.type === lost[2] && u.level && !state.units.some((o) => o.id === u.id))
if (veteran) found.push({ id: 7, scene: `unit-${game.rules.units[veteran.type].name.toLowerCase().replaceAll(' ', '-')}`, owner: 0, symbol: game.rules.units[veteran.type].class, hex: lost[1], headline: `Your ${unitName(veteran)} has fallen`, sentence: '', numbers: '', time: 4000 })
return found
}

export const endMoment = () => {
if (!game.moment) return
game.moment = null
game.breath = performance.now() + 600
$('moment').hidden = true
drawHint()
}

export const showEnding = () => {
const s = game.state, mine = s.winner === 0, gone = !s.nations[0].alive
if (game.sim || s.ending === 4 || localStorage.moments === 'off') return openEnd()
const name = s.winner < 0 ? 'Raiders' : `${article(s.winner) && 'The '}${nationName(s.winner)}`
const does = (one, many) => `${name} ${agree(nationName(s.winner), one, many)}`
const last = game.rules.techs.find((t) => t.victory)?.name
const [scene, headline, sentence] = gone ? ['m-capital-lost', 'Your last city has fallen', s.winner < 0 ? 'Raiders have overrun your people.' : `${does('has', 'have')} ended your story.`]
: s.ending === 2 ? mine ? ['m-space', `${last} is yours`, 'Your people reached the stars first. History will remember them.'] : ['m-space', `${does('reaches', 'reach')} ${last.toLowerCase()} first`, 'They reached the stars before you.']
: s.ending === 1 ? mine ? ['m-city-taken', 'The world is yours', 'You hold the capital of every nation.'] : ['m-capital-lost', `${does('rules', 'rule')} the world`, 'They hold the capital of every nation, yours too.']
: mine ? ['bg-end-won', 'You lead the world', `The last turn has come and nobody has more points than you.`] : ['bg-end-lost', `${does('leads', 'lead')} the world`, 'The last turn has come and they have the most points.']
clearMoments()
present({ id: 20, stage: true, stays: true, scene, owner: Math.max(0, s.winner), symbol: s.ending === 2 ? 'science' : 'capital', headline, sentence, numbers: `Turn ${s.turn} \u00b7 Your points ${s.nations[0].score}${s.winner > 0 ? ` \u00b7 ${nationName(s.winner)} ${s.nations[s.winner].score}` : ''}`, time: 10000, go: 'See how it ended', open: openEnd })
}

export const takeVow = (chosen) => {
for (const row of $('moment').querySelectorAll('.picks [data-act=vow]')) row.setAttribute('aria-pressed', row === chosen)
const vow = $('moment').querySelector('.vow')
Object.assign(vow.dataset, { b: chosen.dataset.b })
vow.disabled = false
vow.textContent = `Take ${chosen.dataset.name}`
}

export const clearMoments = () => {
game.waiting = []
game.staged = 0
endMoment()
}

export const passBy = (target) => {
if (game.moment && !game.moment.picks && $('moment').checkVisibility() && !target.closest('#moment, #map')) endMoment()
if (!game.hint || target.closest('#hint')) return
game.hint = null
game.quiet = performance.now() + 4000
hideHint()
}

export const soundOn = () => localStorage.audio !== 'off'

export const wake = () => {
const s = game.state
game.heard = false
if (s && soundOn() && !navigator.webdriver) sound.start({ seed: s.seed, nation: s.nations[0].type, era: Math.max(0, ...s.techs.map((t) => game.rules.techs[t].era)), over: !!s.ending })
}

export const hear = (state, before) => {
if (touched) wake()
for (const [kind, at, value, text, cue] of state.news) {
const deed = kind !== 2 ? null : text.startsWith('You begin ') ? 'space begun' : text.includes(' to stop them') ? 'space rival' : text.startsWith('You were first with') ? 'wonder short' : text.includes(' was first with') ? 'lost' : text.includes('Your work on') ? '' : text.includes(' is stopped: ') ? 'victory near' : null
const system = kind === 53 ? text.includes(' has joined you') && 'great person' : kind === 54 ? text.includes('founded a religion') && 'religion' : kind === 55 ? /was caught|You caught a spy/.test(text) && 'spy caught' : null
const name = deed ?? system ?? (cue || kind === 16 ? cue : kind === 0 ? text.startsWith('You') && 'found city' : kind === 2 ? actor(text) === 0 ? game.rules.buildings[value]?.space === 2 ? 'moon landing' : 'wonder' : /Moon/.test(text) ? 'moon' : 'lost' : kind === 6 ? actor(text) === 0 ? 'city taken' : text.includes('your city') && (before?.cities.some((c) => c.hex === at && c.capital && c.owner === 0) ? 'capital lost' : 'city lost') : kind === 7 ? /you/i.test(text) && 'war' : kind === 8 ? text.startsWith('Peace') ? 'peace' : text.startsWith('You met') ? 'city-state met' : text.endsWith(' now follows you.') && 'friendship' : cues[kind])
if (name) sound.play(/ intercepted /.test(text) ? 'intercept' : kind === 1 ? value < game.rules.firstBuilding ? 'drilled' : game.rules.buildings[value - game.rules.firstBuilding]?.site === 'coast' ? 'build coast' : 'build' : name)
if (kind === 12 && !(actor(text) === 0 && state.news.some(([k]) => k === 6))) sound.play(actor(text) === 0 ? 'city taken' : 'lost')
}
if (before?.seed === state.seed && state.units.some((u) => u.owner === 0 && before.units.some((o) => o.id === u.id && o.level < u.level))) sound.play('promoted')
if (before?.seed === state.seed && state.cities.some((c) => c.owner === 0 && before.cities.some((o) => o.id === c.id && o.people < c.people))) sound.play('grow')
if (before?.seed === state.seed && state.cities.some((c) => c.owner === 0 && before.cities.some((o) => o.id === c.id && o.claimed < c.claimed))) sound.play('border')
if (before?.seed === state.seed && state.cities.some((c) => c.owner === 0 && before.cities.some((o) => o.id === c.id && o.owner === 0 && o.districts < c.districts))) sound.play('district')
if (before?.seed === state.seed && state.cities.some((c) => c.owner === 0 && c.grid?.[0] < c.grid?.[1] && before.cities.some((o) => o.id === c.id && o.grid?.[0] >= o.grid?.[1]))) sound.play('power out')
const raiding = (s) => s.units.some((u) => u.owner === s.nations.length)
if (before?.seed === state.seed && raiding(state) && !raiding(before) && !(Math.abs(state.turn - game.raided) < 10)) {
game.raided = state.turn
sound.play('army')
}
}

export const listen = () => {
if (!game.world || game.heard || !soundOn() || navigator.webdriver) return
game.heard = true
const seen = new Set(), ground = { river: 0, sea: 0, forest: 0, desert: 0, cold: 0 }
const shows = (hex) => {
const [x, y, depth] = game.world.place(hex)
return depth > 0 && x > 0 && x < innerWidth && y > 0 && y < innerHeight
}
for (const t of game.tiles) {
if (!t || !shows(t.hex)) continue
seen.add(t.hex)
if (t.terrain < 3) ground.sea++
if (t.feature === 1 || t.feature === 2) ground.forest++
if (t.terrain === 5) ground.desert++
if (t.terrain >= 6) ground.cold++
if (t.river >= 0) ground.river++
}
const share = (n, times) => Math.min(1, n / (seen.size || 1) * times)
const people = game.state.cities.filter((c) => seen.has(c.hex)).reduce((n, c) => n + c.people, 0)
const war = game.state.nations.some((n) => n.war)
const rivals = game.state.nations.slice(1).filter((n) => n.type >= 0 && n.score >= 0 && n.alive).sort((a, b) => b.score - a.score)
sound.scene({
rival: rivals.some((n) => n.war || n.score > game.state.nations[0].score) ? 1 : 0,
race: game.state.turn >= game.state.turns - 20 || game.state.nations.some((n) => n.study >= 0) || game.state.nations.some((n) => n.launch >= 0) ? 1 : 0,
settled: ownCities().length > 1 ? 1 : 0,
leader: rivals[0]?.type,
river: share(ground.river, 4), sea: share(ground.sea, 2), forest: share(ground.forest, 3), desert: share(ground.desert, 3), cold: share(ground.cold, 3),
city: Math.min(1, people / 10), height: Math.max(0, Math.min(1, (seen.size - 60) / 200)),
war: war ? (game.state.units.some((u) => u.owner !== 0 && seen.has(u.hex)) ? 1 : .4) : 0,
})
}
