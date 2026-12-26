import { wonderWords } from './wonder-words.js'
import { aboutResource } from './pins.js'
import { atWar, minorOf, stat, water } from './page.js'
import { effect } from './panels.js'
import { neighbours } from './play.js'
import { openPedia } from './pedia.js'
import { ruleNames, rulePages } from './pedia-rules.js'
import { sourceLines } from './why.js'
import { civicTip, techRows } from './tip-gifts.js'

const yieldNames = ['food', 'production', 'gold', 'science', 'culture']

const look = { delay: 150, rest: 900, press: 450, gap: 8 }

const plus = (values) => values.map((v, i) => v ? `+${v} ${yieldNames[i]}` : '').filter(Boolean).join(', ')
const turns = (left, rate) => rate > 0 ? Math.max(1, Math.ceil(left / rate)) : 0
const soon = (n) => !n ? 'no progress' : n === 1 ? '1 turn' : n + ' turns'
const signed = (v) => (v < 0 ? '−' : '+') + Math.abs(v)

export const perks = (b, tuning) => [
b.victory && tuning.moonPoints && `Worth ${tuning.moonPoints + tuning.scorePerWonder} points`,
b.yield && plus(b.yield),
b.percent?.map((v, i) => v ? `+${v}% ${yieldNames[i]}` : '').filter(Boolean).join(', '),
b.convert?.map((v, i) => v ? `${v}% of production becomes ${yieldNames[i]}, turn after turn` : '').filter(Boolean).join(', '),
b.housing && `+${b.housing} room for citizens`,
b.defence && `+${b.defence} city defence, the city can shoot`,
b.air && `room for ${b.air}${b.after ? ' more' : ''} aircraft`,
b.level && `new soldiers start at level ${b.level}`,
b.waterFood && `+${b.waterFood} food on worked water`,
b.builderCharges && `builders have ${b.builderCharges} more job${b.builderCharges === 1 ? '' : 's'}`,
b.growth && `cities grow ${b.growth}% faster`,
b.homeDefence && `+${b.homeDefence} defence in your land`,
b.promote && 'your soldiers gain a level when it is finished',
...wonderWords(b),
b.routeBonus && `trade routes from this city bring +${b.routeBonus} gold for every bonus resource of its land`,
b.people && `every city of yours gains ${b.people} citizen when it is finished`,
b.allHousing && `+${b.allHousing} room for citizens in every city of yours`,
b.freeCivics && `teaches ${b.freeCivics} civics at once`,
b.boostCivics && 'brings one civic inspiration',
b.envoys && `+${b.envoys} envoys`, b.great && Object.entries(b.great).map(([kind, n]) => `+${n} Great ${kind} point${n > 1 ? 's' : ''} a turn`).join(', '), b.art && Object.entries(b.art).map(([kind, n]) => `${n} great work${n > 1 ? 's' : ''} by a Great ${kind}`).join(', '),
b.routeIn && `+${b.routeIn} science for every trade route that ends here`,
b.routeLuxury && `your routes abroad bring +${b.routeLuxury} gold for every luxury at the far end`,
b.far && `+15% production, gold and culture in your cities more than ${b.far} tiles from the capital`,
b.empirePercent?.map((v, i) => v ? `+${v}% ${yieldNames[i]} in all your cities` : '').filter(Boolean).join(', '),
].filter(Boolean).join('; ')

export const role = (u, spearEdge) => ({
civil: u.text ?? (u.name === 'Settler' ? 'Founds a city. Costs the city 1 citizen.' : 'Improves your tiles.'),
scout: 'Sees far. Walks past enemy soldiers.',
melee: 'Front line: takes ground and cities.',
spear: `+${spearEdge} strength against mounted.`,
mounted: 'Fast, slips past enemies, can move on after attacking.',
ranged: `Shoots ${u.range} ${u.range === 1 ? 'tile' : 'tiles'}, takes no return damage. Woods and hills block the shot. Weaker against cities; walls halve the damage.`,
siege: 'City breaker: full damage to walls, weak against units.',
air: 'Flies from your city: strikes within its range or moves to another city with room. Anti-air and patrolling fighters answer.',
})[u.class]

export const poison = (state, hex) => {
const left = state.fallout?.find(([h]) => h === hex)?.[1]
return left ? `Radioactive fallout for ${left} more ${left === 1 ? 'turn' : 'turns'}: nothing grows or is built here, a unit ending its turn here loses 50 health. A Builder can clean it up` : ''
}

export const createTips = ({ fill, rules, coming, state, tiles, sel, place, pick, way, fine, word, levelsUp, dropTip }) => {
const line = (text) => fill('tip-line', { text })
const advised = (pick, id) => pick?.[0] === id ? line(`Your adviser recommends this: ${pick[1]}.`) : ''
const bad = (text) => fill('tip-bad', { text })
const yields = (values) => values.map((v, i) => v ? fill('tip-yield', { i, icon: fill('icon', { name: yieldNames[i] }), sign: v > 0 ? '' : '−', value: Math.abs(v), name: yieldNames[i] }) : '').join('')
const levels = [rules.tuning.level1, rules.tuning.level2, rules.tuning.level3]
const spearEdge = rules.tuning.spearEdge
const card = document.getElementById('tip')

let now = null, wait = 0, rest = 0, press = 0, held = false, deep = false, keys = false, from = null

const nationName = (n) => n === state().nations.length ? 'Raiders' : minorOf(n)?.name ?? rules.nations[state().nations[n]?.type]?.name ?? 'Unknown nation'
const mine = () => rules.nations[state().nations[0].type].name
const selected = () => sel()?.kind === 'unit' ? state().units.find((u) => u.id === sel().id && u.owner === 0) : null
const unitAt = (hex) => state().units.filter((u) => u.hex === hex).sort((a, b) => (rules.units[a.type].class === 'civil') - (rules.units[b.type].class === 'civil'))[0]
const cityAt = (hex) => state().cities.find((c) => c.hex === hex)
const known = (name) => !name || state().techs.includes(rules.techs.findIndex((t) => t.name === name))
const ownName = (name) => rules.nations[state().nations[0].type].own === name ? rules.nations[state().nations[0].type].ownName : name
const itemName = (i) => i >= rules.firstBuilding ? ownName(rules.buildings[i - rules.firstBuilding].name) : rules.units[i].name

const improvable = (t) => rules.improvements.filter((i, n) => n !== t.improvement && (t.resource >= 0 ? (water.includes(t.terrain) && rules.resources[t.resource].sea || rules.resources[t.resource].improvement) === i.name
: i.name === 'Farm' ? !t.hills && (!t.feature || t.feature === 5) && (t.terrain === 3 || t.terrain === 4 || t.terrain === 5 && t.river >= 0)
: i.nation ? i.nation === mine() && !t.feature && (i.border || !t.hills)
: i.name === 'Mine' ? t.hills && !t.feature : i.name === 'Lumber Mill' && t.feature === 1))

const tile = (hex) => {
const t = tiles()[hex]
if (!t || t.terrain === 0 && t.resource < 0 && !t.feature) return null
const town = state().cities.find((c) => c.owner === 0 && c.worked?.includes(hex))
const name = [rules.terrains[t.terrain].name + (t.hills ? ' hills' : ''), t.feature && rules.features[t.feature].name, t.river >= 0 && 'river'].filter(Boolean).join(', ')
const whose = t.owner < 0 ? 'Unclaimed' : t.owner ? nationName(t.owner) + ' land' : town ? `Worked by ${town.name}` : 'Your land, not worked'
const rough = t.hills || t.feature >= 1 && t.feature <= 3 || t.feature === 6
const land = t.terrain > 2 && t.terrain < 8
const can = land && !cityAt(hex) ? improvable(t) : []
const site = t.site === 1 ? '. Tribal village, friendly: walk in for a gift' : t.site ? `. Raider camp, dangerous: raiders set out from here; clear it for ${rules.tuning.campGold} gold` : ''
const lines = [line(yields(t.yields) || 'Yields nothing'), line(`${whose}${t.visible ? '' : ', out of sight'}${site}`)]
if (poison(state(), hex)) lines.push(line(poison(state(), hex)))
if (rules.features[t.feature]?.name === 'Ice') lines.push(line('Nothing can cross the ice'))
if (t.cliff && !cityAt(hex)) lines.push(line('Cliffs: no boarding or landing here'))
const go = way(hex)
if (go) lines.push(line(go))
if (t.resource >= 0) lines.push(line(aboutResource(t)))
if (t.improvement >= 0) lines.push(line(`Has a ${rules.improvements[t.improvement].name}`))
const more = can.map((i) => `Builder: ${i.name} ${plus(i.yield)}${known(i.tech) ? '' : ` (needs ${i.tech})`}`)
if (t.terrain === 8) more.push('Nobody can cross')
else if (land && rough) more.push(`Rough: ${1 + t.hills + (t.feature >= 1 && t.feature <= 3)} moves to enter, +${rules.tuning.roughDefence} defence`)
if (land && t.river >= 0) more.push('River: stepping onto it from dry land costs 2 more moves unless roads bridge it; attacking across it gives −5')
return { title: name, lines, more }
}

const unit = (id) => {
const u = state().units.find((x) => x.id === id)
if (!u || selected()?.id === id) return null
const k = rules.units[u.type], own = u.owner === 0
const strength = k.strength ? k.ranged ? `strength ${k.strength}, ranged ${k.ranged}` : `strength ${k.strength}` : 'defenceless'
const lines = [line(`${u.health < 100 ? bad(`${u.health} health`) + ', ' : ''}${strength}${own && word(u) !== `${u.moves} of ${u.move ?? k.move} moves left` ? `, ${u.moves} of ${u.move ?? k.move} moves` : ''}`)]
if (own) lines.push(line(`${word(u)}${k.name === 'Builder' ? `, ${u.charges} ${u.charges === 1 ? 'job' : 'jobs'} left` : ''}`))
if (u.owner === state().nations.length) lines.push(line('Raiders belong to no nation and attack anyone they meet.'))
const more = [role(k)]
if (k.class !== 'civil' && u.level) more.push(`Level ${u.level} (+${u.level * rules.tuning.levelStrength} strength)${own && u.level < 3 ? `, next at ${levels[u.level]} experience (has ${u.xp})` : ''}`)
if (own && u.upgrade) more.push(`Upgrade here for ${u.upgrade} gold`)
else if (own && k.upgrade) more.push(`Later becomes ${k.upgrade}`)
return { title: `${own ? 'Your' : nationName(u.owner)} ${k.name}`, lines, more }
}

const city = (id) => {
const c = state().cities.find((x) => x.id === id), open = sel()
if (!c || open?.kind === 'city' && open.id === id) return null
const title = `${c.name}${c.capital ? ', capital' : ''}`
const built = c.built.length ? 'Built: ' + c.built.map((b) => c.owner ? rules.buildings[b].name : itemName(rules.firstBuilding + b)).join(', ') : ''
const minor = minorOf(c.owner), rival = minor?.sent.find(([n]) => n === minor.led)
if (c.owner) return { title, lines: [line(`${nationName(c.owner)}: ${c.people === 1 ? '1 citizen' : `${c.people} citizens`}`), line(`Defence ${c.power}, ${c.health} health`), minor && line(`Envoys of yours: ${minor.mine}${minor.led === 0 ? '. It follows you' : rival ? `. ${nationName(minor.led)} leads with ${rival[1]}` : ''}`)].filter(Boolean), more: [built] }
const grows = c.surplus > 0 ? `Grows in ${soon(turns(c.need - c.food, c.surplus))} (${c.food} of ${c.need} food, ${signed(c.surplus)})` : c.surplus < 0 ? bad(`Starving: loses a citizen in ${soon(turns(c.food + 1, -c.surplus))}`) : bad('Not growing: no spare food')
const makes = c.item < 0 ? bad('Making nothing: a third of production turns to gold') : `${itemName(c.item)} in ${soon(turns(c.cost - c.stock, c.rate ?? c.yield[1]))} (${c.stock} of ${c.cost})`
const room = `Room for ${c.housing} citizens, has ${c.people}${c.people >= c.housing - 1 ? ': growth slowed' : ''}`
return { title, lines: [line(grows), line(makes), line(yields(c.yield))], more: [room, `Defence ${c.power}, health ${c.health}`, built] }
}

const foe = (hex) => {
const aimed = dropTip(hex)
if (aimed !== undefined) return aimed && { title: aimed[0], lines: aimed[1].map((text) => line(text)), more: [] }
const me = selected(), town = cityAt(hex), them = unitAt(hex)
const enemy = town?.owner ? town : them?.owner ? them : null
if (!me || !enemy || rules.units[me.type].class === 'civil') return null
const hit = me.targets?.find(([h]) => h === hex)
const what = town === enemy ? town.name : `${nationName(enemy.owner)} ${rules.units[enemy.type].name}`
const k = rules.units[me.type]
if (!hit) {
const around = new Set([me.hex]); for (let i = 0; i < (k.range ?? 0); ++i) for (const h of [...around]) neighbours(h).forEach((n) => around.add(n))
const unseen = k.range && k.class !== 'air' && around.has(hex)
const why = !atWar(enemy.owner) ? 'You are at peace with them.' : !me.moves ? 'No moves left this turn.' : !unseen ? 'Out of reach this turn.' : k.class === 'siege' && me.moves < me.move ? 'Siege cannot move and shoot in one turn.' : 'No line of sight: hills or woods are in the way.'
const theirs = town === enemy ? `Defence ${town.power}, ${town.health} health` : `Strength ${rules.units[them.type].strength ?? 0}, ${them.health} health`
return { title: what, lines: [line(why), line(`${theirs}; yours ${k.ranged ?? k.strength}`), line(way(hex))], more: [] }
}
const [, dealt, taken] = hit, sum = (side) => side?.length ? side.map(([name, value], i) => i && !['Air defence', 'Fighter patrol'].includes(name) ? `${name} ${value > 0 ? '+' : '−'}${Math.abs(value)}` : `${name} ${value}`).join(', ') : '', low = (v) => v && Math.max(1, Math.floor(v * .85)), high = (v) => v && Math.max(1, Math.floor(v * 1.15))
const falls = !hit[6] && low(dealt) >= enemy.health, may = !hit[6] && high(dealt) >= enemy.health
const left = Math.max(1, enemy.health - dealt), rises = levelsUp(me, hex), keep = Math.min(100, me.health - taken + (rises ? 25 : 0))
const end = hit[5] === 1 ? 'A fighter patrol meets you: the target is not reached.' : town === enemy
? may ? k.range ? 'Breaks its defence; a melee unit must take it.' : low(taken) >= me.health ? 'Breaks its defence, but you do not take it.' : falls && high(taken) < me.health ? 'You take the city.' : 'You may take the city.' : hit[6] ? dealt < town.wall ? `The walls take it, about ${town.wall - dealt} of ${town.wallMax} left.` : 'This brings the walls down.' : `The city holds, about ${left} health left.`
: falls ? 'It dies.' : may ? 'It may die.' : `It survives with about ${left}.`
const risk = low(taken) >= me.health ? bad(falls && town !== enemy ? 'You are left with 1 health.' : 'You will lose this unit.') : high(taken) >= me.health ? bad('You may lose this unit.') : rises ? `A new level heals 25: you keep about ${keep}.` : taken ? `You keep about ${keep}.` : 'You take no damage.'
return { title: 'Attack ' + what, lines: [line(`${end} ${risk}`), line(`Deal ${low(dealt)}–${high(dealt)}${taken ? `, take ${low(taken)}–${high(taken)}` : ''}`), hit[3]?.length ? line(`You: ${sum(hit[3])}`) : '', hit[4]?.length ? line(`They: ${sum(hit[4])}`) : '', fine() ? line('Right-click to attack.') : ''], more: [] }
}

const statTip = (kind) => {
const s = state(), cities = s.cities.filter((c) => c.owner === 0)
const at = { gold: 2, science: 3, culture: 4 }[kind]
if (!at) {
const best = Math.max(-1, ...s.nations.slice(1).map((n) => n.score))
const { ageTurns: span, ageDark, ageGolden } = rules.tuning, deeds = s.nations[0].deeds, ageLines = span && deeds >= 0 ? [line(`Deeds this age: ${deeds}. Normal age from ${ageDark}, golden from ${ageGolden}. Next age in ${span - (s.turn - 1) % span} turns`), line('A deed for each village, camp or nation met, 2 for a city founded or taken or a new era of technology, 3 for a wonder')] : []
const ways = [s.ways & 1 && 'Spaceflight first', s.ways & 2 && 'every capital', s.ways & 4 && `most points after turn ${s.turns}`].filter(Boolean)
return { title: s.ways & 4 ? `Turn ${s.turn} of ${s.turns}` : `Turn ${s.turn}`, lines: [...ageLines, line(ways.length ? `To win: ${ways.join(', or ')}` : 'Nobody can win; the game goes on'), line(`Yours ${s.nations[0].score}${best >= 0 ? `, best rival met ${best}` : ''}`)], more: [`Points: city ${rules.tuning.scorePerCity}, citizen ${rules.tuning.scorePerCitizen}, technology ${rules.tuning.scorePerTech}, wonder ${rules.tuning.scorePerWonder}, ${rules.tuning.culturePerPoint} culture 1, ${rules.tuning.tilesPerPoint} tiles of land 1`] }
}
const lines = cities.map((c) => line(`${signed(c.yield[at])} ${c.name}`))
if (!cities.length) lines.push(line('No city yet. Found one with your Settler.'))
if (s.weary) lines.push(bad(`War weariness: −${s.weary}% in every city`))
if (kind === 'gold') {
const units = s.units.filter((u) => u.owner === 0).length
const off = (s.civics?.slots ?? []).flatMap(([, card]) => rules.cards[card]?.effects ?? []).reduce((sum, e) => sum + (e.does === 'freeUnits' ? e.amount : 0), 0)
const cost = s.units.filter((u) => u.owner === 0).reduce((sum, u) => sum + Math.max(0, (rules.units[u.type].upkeep ?? 0) - off), 0)
lines.push(fill(cost ? 'tip-bad-line' : 'tip-line', { text: `${cost ? '−' + cost : 'No'} unit pay (${units} unit${units === 1 ? '' : 's'})` }))
const bombs = (s.devices ?? []).reduce((sum, n, k) => sum + n * rules.buildings.find((b) => b.device === k + 1).upkeep, 0)
if (bombs) lines.push(bad(`−${bombs} for your nuclear devices (${s.devices[0] + s.devices[1]} held)`))
return { title: `Gold ${s.gold}, ${signed(s.income)} a turn`, lines, more: ['Each city shows its gold after paying for buildings. Gold buys production and upgrades.'] }
}
if (kind === 'culture') return { title: `Culture +${s.culture} a turn`, lines, more: [`Grows city borders. ${rules.tuning.culturePerPoint} culture = 1 point.`] }
const study = s.studies.find(([t]) => t === s.research)
lines.push(line(study ? `${rules.techs[s.research].name} in ${soon(rules.techs[s.research].turns ? s.nations[0].study : turns(study[1] - study[2] - s.stored, s.science))}` : bad('Nothing being researched')))
return { title: `Science +${s.science} a turn`, lines, more: s.stored ? [`${s.stored} saved for the next study`] : [] }
}

const tech = (t) => {
const s = state(), x = rules.techs[t]
if (!x) return null
const study = s.studies.find(([i]) => i === t), missing = x.needs.filter((n) => !known(n))
const when = s.techs.includes(t) && !study ? 'Known' : study ? `${study[2] ? `${study[2]} of ${x.cost}` : x.cost} science, ${soon(turns(x.cost - study[2] - s.stored, s.science))}` : `${x.cost} science, first ${missing.join(' and ')}`
if (x.victory) {
const own = s.nations[0], togo = rules.techs.length - 1 - s.techs.length
const home = s.cities.find((c) => c.original && c.founder === 0)?.name ?? rules.nations[own.type].cities[0]
const where = own.study > s.turns - s.turn ? `${soon(own.study)} of work left: too late, turn ${s.turns} ends the game.` : own.study >= 0 ? `Arrives in ${soon(own.study)}. Hold ${home}.` : study ? `${x.turns} turns or more. Everyone is told; peace treaties end.` : `Needs every other technology. ${togo} to go.`
return { title: x.name, lines: [line('The first nation to learn it wins the game.'), ...s.techs.includes(t) ? [] : [line(where)]], more: [`${x.cost} science`] }
}
const gives = techRows(x.name, spearEdge), after = rules.techs.filter((n) => n.needs.includes(x.name)).map((n) => n.name)
const [have, need, done] = s.eurekas?.[t] ?? [], deed = x.eureka?.deed
const eureka = done ? [line(`Eureka earned: ${deed}`)] : need && !s.techs.includes(t) ? [line(`Eureka: ${deed}${need > 1 ? ` (${have} of ${need})` : ''}, gives ${rules.tuning.boostPercent + (rules.nations[s.nations[0].type].boost ?? 0) + (s.nations[0].age > 0 && s.nations[0].vows >> 1 & 1 ? 10 : 0)}% at once`)] : []
return { title: x.name, lines: [advised(s.advice?.tech, t), gives || line('Gives nothing by itself'), line(when), ...eureka], more: after.length ? ['Opens the way to ' + after.join(', ')] : [] }
}

const item = (i) => {
const c = sel()?.kind === 'city' && state().cities.find((x) => x.id === sel().id)
const option = c && c.options?.find(([n]) => n === i)
const time = option && !rules.buildings[i - rules.firstBuilding]?.convert ? line(`${soon(turns(option[1] - option[2], option[3]))} in ${c.name} (${option[1]} production)`) : ''
if (i >= rules.firstBuilding) {
const b = rules.buildings[i - rules.firstBuilding]
const best = b.district && Math.max(0, ...(c?.sites?.[i] ?? []).map((s) => s[b.gives + 1]))
const district = b.district ? [line(effect(i).replace(/, costs.*$/, '')), best ? line(`Best free tile: +${best} ${yieldNames[b.gives]}`) : '', line(`Opens ${rules.buildings.filter((x) => x.in === b.name && !x.district && !x.nation).map((x) => x.name).join(', ') || 'no building yet'}`)] : []
return { title: `${itemName(i)}${b.wonder ? ', wonder' : ''}`, lines: [advised(c && state().advice?.works[c.id], i), line(perks(b, rules.tuning)), ...district, time], more: [b.wonder && 'Only one in the world; a rival can finish it first. Cannot be bought.', b.upkeep && `Costs ${b.upkeep} gold each turn`, b.device && state().income < b.upkeep && 'That is more than you earn: your treasury would shrink', b.device && b.text] }
}
const u = rules.units[i]
const facts = `${u.strength ? `${stat('strength', 'Strength')} ${u.strength}\u2003` : ''}${u.ranged ? `${stat('ranged', 'Ranged strength')} ${u.ranged}\u2003` : ''}${stat('moves', 'Moves')} ${u.move}`
const next = rules.units.find((x) => x.nation === mine() && x.replaces === u.upgrade)?.name ?? u.upgrade
return { title: u.name, lines: [advised(c && state().advice?.works[c.id], i), line(role(u, spearEdge)), line(facts), time], more: [next && `Upgrades to ${next} (${rules.units.find((x) => x.name === next).tech})`, u.replaces && `Only ${u.nation}: replaces the ${u.replaces}`, u.resource && `Needs ${u.resource}`] }
}

const nation = (type) => {
const n = rules.nations[type]
const own = rules.units.filter((u) => u.nation === n.name).map((u) => line(`${u.replaces ? `${u.name} replaces ${u.replaces}` : `Only they build the ${u.name}`} (${u.tech ?? 'from the start'})`))
return { title: n.name, lines: [line(n.text), ...own], more: [] }
}

const rival = (at) => {
const n = state().nations[at], me = state().nations[0]
if (!n || n.type < 0 || n.score < 0) return null
if (!at) return nation(n.type)
const x = rules.nations[n.type]
const stands = !n.alive ? 'Wiped out' : n.war ? n.offered ? 'At war, they offer peace' : 'At war with you' : 'At peace with you'
const force = n.might > me.might * 1.25 ? bad('Their army is stronger') : me.might > n.might * 1.25 ? 'Your army is stronger' : 'Armies about equal'
const moon = n.launch > 0 ? fill('tip-bad-line', { text: `${n.launch > 1 ? 'Half way to' : 'Started'} the Moon Landing` }) : ''
return { title: x.name, lines: [line(stands), moon, line(`${force} (${n.might} to your ${me.might})`), line(x.text)], more: [`Points ${n.score} to your ${me.score}; technologies ${n.techs} to your ${me.techs}`] }
}

const speaker = () => {
const on = localStorage.audio !== 'off'
return { title: on ? 'Sound is on' : 'Sound is off', lines: [line(on ? 'Click to switch it off' : 'Music and the sounds of your land. Click to switch on')], more: ['Volume is in the menu'] }
}

const winning = (near) => ({ title: 'Nations', lines: [line(`Nations, and how close each is to winning.${near ? '' : ' Nobody is about to win.'}`), fine() ? line('Key: V') : ''], more: [] })

const next = () => {
const { rows, notes } = coming()
return { title: 'Coming next', lines: [...rows.map(([, turns, name]) => fill('tip-due', { name, time: soon(turns) })), notes.length ? fill('tip-more', { text: notes.join(fill('tip-break')) }) : '', ...gold()], more: [] }
}

const gold = () => fine() ? [line('Key: Enter'), line('N next unit. M, arrows, Enter: move or attack'), line('?: all keys')] : []

const main = () => {
const waiting = +document.getElementById('main').style.getPropertyValue('--waiting')
return { title: 'Next step', lines: [waiting ? line(waiting > 1 ? `${waiting} things still want an order` : 'One thing still wants an order') : '', ...gold()], more: [] }
}

const source = (k) => {
const c = state().cities.find((x) => x.id === sel()?.id)
if (!c?.from) return null
return { title: `${['Food', 'Production', 'Gold', 'Science', 'Culture'][k]} ${c.yield[k]} a turn`, lines: sourceLines(c, k).map((text) => line(text)), more: [] }
}

const chores = { clear: ['Clear the land', 'The city gets the food or production at once. Uses one of the Builder\'s jobs.'], harvest: ['Harvest', 'The city gets it at once. The resource is gone for good. Uses one job.'], plant: ['Plant woods', 'New woods on open flat or hill land. Uses one job.'], link: ['Escort formation', 'Soldier and civilian move as one: ordering either moves both. Press again to part them.'], halt: ['Stop', 'The unit stays where it is and waits for orders.'] }
const order = (el) => {
const { verb = 'disband', why } = el.dataset
const does = { found: 'A new city on this tile. Uses the Settler.', fortify: 'Digs in and defends better until given a new order.', skip: 'Does nothing this turn.', explore: 'Walks into unknown land by itself.', disband: 'The unit is gone for good.', clear: 'The city gets the food or production at once. Uses one of the Builder\'s jobs.', harvest: 'The city gets it at once. The resource is gone for good. Uses one job.', plant: 'New woods on open flat or hill land. Uses one job.', link: 'Both units on the tile move as one: ordering either moves both. Press again to part them.', halt: 'The unit stays where it is and waits for orders.' }[verb]
const key = { found: 'B', fortify: 'F', skip: 'X', sleep: 'Z', explore: 'E', upgrade: 'U' }[verb]
return { title: el.querySelector('span').innerHTML, lines: [why ? bad(why) : does ? line(does) : '', key ? line(`Key: ${key}`) : ''], more: [] }
}

const term = (code) => {
const kind = Math.floor(code / 100) % 10, resource = kind === 2 ? rules.resources[code % 100] : null, span = rules.tuning.friendTurns
const [title, text] = [
['Gold', 'Moves from one treasury to the other when the deal is agreed.'],
['Gold a turn', `Paid every turn for ${span} turns. It ends early if the payer cannot pay.`],
[resource?.name, `${resource?.kind === 'luxury' ? 'A luxury: it pleases the cities of the side that gets it.' : 'A strategic resource: the side that gets it can build what needs it.'} It lasts ${span} turns.`],
['Open borders', `The other side's units may cross this land for ${rules.tuning.openTurns} turns.`],
['Friendship', `${span} turns in which neither side goes to war with the other.`],
['Peace', 'The war ends at once and a truce holds.'],
['A town', 'The town passes to the other side as part of the peace.'],
[kind === 7 && `War on ${nationName(code % 100)}`, 'You both declare war on them when the deal is agreed.'],
][kind]
return { title, lines: [line(text)], more: [] }
}

const label = (el) => ({ title: el.querySelector('span').innerHTML, lines: el.dataset.why ? [bad(el.dataset.why)] : [], more: [] })
const rule = (i) => ({ title: ruleNames[i], lines: [line(rulePages(rules.tuning)[i].text)], more: [] })
const kinds = { tile, unit, city, foe, stat: statTip, tech, item, nation, rival, speaker, winning, next, main, order, label, term, rule, source, civic: (id) => civicTip(id, spearEdge) }

const area = (hex) => {
const [x, y] = place(hex, .2), next = place(hex + 1, .2)
const r = Math.max(22, Math.min(70, Math.hypot(next[0] - x, next[1] - y) / 2))
return { left: x - r, right: x + r, top: y - r, bottom: y + r }
}

const stop = () => { clearTimeout(wait); clearTimeout(rest) }

const hide = () => {
if (!now) return
stop()
now = from = null
if (card.matches(':popover-open')) card.hidePopover()
}

const put = () => {
const { kind, id, x, y } = now
const c = kinds[kind](id)
if (!c) return hide()
const more = c.more.filter(Boolean)
const html = fill('tip', { title: c.title, lines: c.lines.join(''), more: deep && more.length ? fill('tip-more', { text: more.join(fill('tip-break')) }) : '' })
if (card.shown !== html) { card.shown = html; card.innerHTML = html }
if (!card.matches(':popover-open')) card.showPopover()
const rect = now.rect ?? { left: x - 14, right: x + 14, top: y - 14, bottom: y + 14 }
const w = card.offsetWidth, h = card.offsetHeight, W = document.documentElement.clientWidth, H = innerHeight, gap = look.gap
const fit = (v, size, max) => Math.max(gap, Math.min(max - size - gap, v))
const mid = (rect.left + rect.right) / 2, middle = (rect.top + rect.bottom) / 2, under = fit(mid - w / 2, w, W)
const keep = ['#main', '#side:not([hidden])'].map(name => document.querySelector(name)?.getBoundingClientRect()).filter(box => box?.height && !(mid >= box.left && mid <= box.right && middle >= box.top && middle <= box.bottom))
const legend = document.querySelector('#legend:not([hidden])')?.getBoundingClientRect()
if (legend?.height) keep.push(legend)
const beside = [[rect.right + gap, fit(rect.top, h, H)], [rect.left - gap - w, fit(rect.top, h, H)]], stacked = [[under, rect.top - gap - h], [under, rect.bottom + gap]]
let [left, top] = (matchMedia('(max-width: 700px)').matches ? [...stacked, ...beside] : [...beside, ...stacked.reverse()])
.find(([l, t]) => l >= gap && t >= gap && l + w <= W - gap && t + h <= H - gap && !keep.some(box => l < box.right && l + w > box.left && t < box.bottom && t + h > box.top))
?? [under, Math.max(gap, Math.min(rect.top, ...keep.map(box => box.top), H) - gap - h)]
if (rect.top < 64 && rect.height <= 48) {
left = fit(rect.left, w, W)
top = rect.bottom + gap
}
if (kind === 'next') {
left = fit(rect.right - w, w, W)
top = rect.top - gap - h
}
card.style.left = Math.round(left) + 'px'
card.style.top = Math.round(top) + 'px'
}

const show = (kind, id, x, y, rect, delay = 0) => {
if (now?.kind === kind && now.id === id) return
stop()
const open = card.matches(':popover-open'), warm = open && !delay
if (open && !warm) card.hidePopover()
now = { kind, id, x, y, rect }
if (!warm) deep = false
const reveal = () => {
put()
if (now && !deep) rest = setTimeout(() => { deep = true; put() }, look.rest)
}
if (delay) wait = setTimeout(reveal, delay)
else reveal()
}

const onMap = (hex, x, y, delay) => {
const me = selected(), them = unitAt(hex), town = cityAt(hex)
if (me?.hex === hex) return hide()
const aimed = dropTip(hex), fight = aimed !== undefined ? aimed : me && rules.units[me.type].class !== 'civil' && (town ? town.owner : them?.owner)
const kind = fight ? 'foe' : town ? 'city' : them ? 'unit' : 'tile'
show(kind, fight || kind === 'tile' ? hex : (town ?? them).id, x, y, area(hex), delay)
}

const entry = ({ kind, id }) => {
const building = (i) => `${rules.buildings[i].wonder ? 'Wonders' : 'Buildings'}:${i}`
const land = (t) => t.resource >= 0 ? `Resources:${t.resource}` : `Land:${t.improvement >= 0 ? t.improvement : rules.improvements.length + (t.feature ? t.feature : rules.features.length + t.terrain)}`
const how = (name) => `Rules:${ruleNames.indexOf(name)}`
const of = {
stat: () => how({ gold: 'Gold', culture: 'Borders and land', science: 'Eurekas and inspirations', turn: 'Winning' }[id]),
foe: () => how('Battle'),
city: () => how('Cities under attack'),
tech: () => `Technologies:${id}`,
civic: () => `Civics:${id}`,
item: () => id >= rules.firstBuilding ? building(id - rules.firstBuilding) : `Units:${id}`,
unit: () => `Units:${state().units.find((u) => u.id === id)?.type}`,
nation: () => `Nations:${id}`,
rival: () => `Nations:${state().nations[id]?.type}`,
tile: () => land(tiles()[id]),
term: () => how('Deals'),
rule: () => `Rules:${id}`,
}
return of[kind]?.()
}

const targets = '[data-key], #stats > *, #open-research, [data-act=study], [data-act=civic], [data-act=produce], #pick-nation label, #nations-body article, #sound, #nations-button, #main, #side .orders button:has(> .icon), #deal [data-act=term], [data-rule], #side.city .yields .yield'

const read = (el) => {
const d = el.dataset
const topic = d.rule ?? (d.verb === 'pave' && !d.why && fine() && 'Roads and railroads')
if (topic) return ['rule', ruleNames.indexOf(topic)]
if (d.key && d.key[0] !== 's') {
const id = +d.key.slice(1), c = d.key[0] === 'c' && state().cities.find((x) => x.id === id), them = c || state().units.find((x) => x.id === id)
const me = selected()
if (me && them?.owner && rules.units[me.type].class !== 'civil') return ['foe', them.hex]
return [c ? 'city' : 'unit', id]
}
if (el.id === 'sound') return ['speaker', 0]
if (el.matches('#side .yields .yield')) return ['source', [...el.parentElement.children].indexOf(el)]
if (d.act === 'term') return ['term', +d.b]
if (el.id === 'main') return el.querySelector('small') ? ['next', 0] : fine() ? ['main', 0] : null
if (el.matches('.orders button')) return [fine() ? 'order' : 'label', el]
if (el.id === 'nations-button') return ['winning', el.querySelector('.near') ? 1 : 0]
if (d.act === 'study') return ['tech', +d.b]
if (d.act === 'civic') return ['civic', +d.b]
if (d.act === 'produce') return ['item', +d.b]
if (el.id === 'open-research') return state().research < 0 ? null : ['tech', state().research]
if (el.matches('label')) return el.querySelector('input').value < 0 ? null : ['nation', +el.querySelector('input').value]
if (el.matches('article')) return ['rival', state().nations.map((n, i) => n.type < 0 ? -1 : i).filter((i) => i >= 0)[[...el.parentElement.children].indexOf(el)]]
return ['stat', { y2: 'gold', y3: 'science', y4: 'culture' }[el.classList[1]] ?? 'turn']
}

const open = (el, delay) => {
const what = read(el)
if (!what) return hide()
for (const x of [el, ...el.querySelectorAll('[title]')]) x.removeAttribute('title')
const own = el.getBoundingClientRect(), panel = el.closest('#side')?.getBoundingClientRect()
const rect = panel ? new DOMRect(panel.left, own.top, panel.width, own.height) : own
show(...what, rect.right, rect.top, rect, delay)
from = el
}

addEventListener('pointerover', (e) => {
if (e.pointerType !== 'mouse' || e.buttons) return
const el = e.target.closest(targets)
if (el) open(el, card.matches(':popover-open') && !el.dataset.key && from ? 0 : look.delay)
else if (from) hide()
})

addEventListener('pointerdown', (e) => {
clearTimeout(press)
held = keys = false
hide()
if (e.pointerType === 'mouse' || !e.isPrimary) return
const el = e.target.closest(targets), x = e.clientX, y = e.clientY
if (!el && e.target.id !== 'world') return
press = setTimeout(() => {
held = true
if (el) open(el, 0)
else {
const hex = pick(x, y)
if (hex >= 0) onMap(hex, x, y, 0)
}
deep = true
if (now) put()
press = setTimeout(() => {
const at = now && entry(now)
if (!at) return
hide()
openPedia(at)
}, look.press * 2)
}, look.press)
const drop = () => {
clearTimeout(press)
for (const type of ['pointermove', 'pointerup', 'pointercancel']) removeEventListener(type, moved)
}
const moved = (m) => { if (m.type !== 'pointermove' || Math.hypot(m.clientX - x, m.clientY - y) > 8) drop() }
for (const type of ['pointermove', 'pointerup', 'pointercancel']) addEventListener(type, moved)
}, true)

addEventListener('click', (e) => { if (held && e.detail) { held = false; e.stopImmediatePropagation(); e.preventDefault() } }, true)
addEventListener('contextmenu', (e) => { if (held) e.preventDefault() })
addEventListener('wheel', hide, { passive: true, capture: true })

addEventListener('keydown', (e) => {
keys = true
if (e.key === 'Shift') {
deep = true
if (now && card.matches(':popover-open')) put()
return
}
const s = sel()
if (e.key.toLowerCase() !== 'i' || !s || e.ctrlKey || e.metaKey) return hide()
const at = s.kind === 'tile' ? s : (s.kind === 'unit' ? state().units : state().cities).find((v) => v.id === s.id)
if (!at) return
hide()
show(s.kind, s.kind === 'tile' ? s.hex : s.id, 0, 0, area(at.hex))
deep = true
if (now) put()
})

addEventListener('focusin', (e) => {
const el = keys && e.target.closest(targets)
if (el) open(el, 0)
})

return {
show: (kind, id, x, y) => show(kind, id, x, y),
hide,
moved: () => { if (!from || from.dataset.key) hide() },
held: () => held,
entry: () => card.matches(':popover-open') && now ? entry(now) : undefined,
map: (hex, e) => {
if (e.pointerType !== 'mouse' || e.target.closest?.('[data-key]')) return
if (hex < 0) return hide()
from = null
onMap(hex, e.clientX, e.clientY, look.delay)
},
}
}
