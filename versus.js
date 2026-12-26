import { css, fill, stat } from './page.js'

const pictureOf = (name) => `unit-${name.normalize('NFD').replace(/[\u0300-\u036f']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webp`
const cityPicture = 'm-first-city.webp'
const sum = (parts) => parts.reduce((all, [, value]) => all + value, 0)
const counted = (parts) => parts.filter(([name]) => !['Strength', 'City defence', 'Fighter patrol'].includes(name)).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4)

const soldierAt = (state, rules, hex) => state.units.find((u) => u.hex === hex && u.owner && !['civil', 'air'].includes(rules.units[u.type].class))

export const versusOf = (state, rules, by, hex, { around, go } = {}) => {
if (!by || by.owner !== 0 || by.hex === hex) return null
if (by.volleys) {
const shot = by.volleys.find(([h]) => h === hex)
return shot ? fight(state, rules, by, shot, true) : null
}
if (rules.units[by.type].class === 'civil') return null
const town = state.cities.find((c) => c.hex === hex && c.owner), there = state.units.find((u) => u.hex === hex && u.owner)
const hit = by.targets?.find(([h]) => h === hex)
if (hit && (town || soldierAt(state, rules, hex))) return fight(state, rules, by, hit)
if (hit) return there ? { why: `Capture the ${rules.units[there.type].name}`, under: '' } : null
return town || there ? refusal(state, rules, by, town, there, around?.has(hex), go) : null
}

export const versusHtml = (model, colours, foot = model.foot, keys = '') => model.why
? fill('versus-why', { why: model.why, under: model.under, keys: model.keys ? fill('versus-keys', { text: model.keys }) : '' })
: fill('versus', { word: model.word, tone: model.tone, own: side(model.own, colours), foe: side(model.foe, colours), foot: foot ? fill('versus-foot', { text: foot }) : '', keys: keys ? fill('versus-keys', { text: keys }) : '' })

const levelsUp = (state, rules, u, hex, dealt) => {
const town = state.cities.some((c) => c.hex === hex && c.owner)
const gain = town ? 4 : Math.floor(dealt * .85) >= soldierAt(state, rules, hex)?.health ? 10 : 5
const { level1 = 15, level2 = 45, level3 = 90 } = rules.tuning
return u.level < 3 && u.xp + gain >= [level1, level2, level3][u.level]
}

const fight = (state, rules, by, [hex, dealt, taken, mine, theirs, met, walls], volley) => {
const town = !volley && state.cities.find((c) => c.hex === hex && c.owner)
const foe = !town && soldierAt(state, rules, hex)
const kind = volley ? null : rules.units[by.type]
const health = by.health, max = volley ? rules.tuning.cityHealth : 100
const patrolled = met === 1
const aim = town ? walls ? town.wall : town.health : foe.health
const low = (v) => v && Math.max(1, Math.floor(v * .85)), high = (v) => v && Math.max(1, Math.floor(v * 1.15))
const kills = !patrolled && !walls && dealt >= aim, falls = kills && town && !kind.range
const dies = !kills && taken >= health || kills && town && taken >= health
const left = dies ? 0 : Math.max(kills ? 1 : 0, health - taken)
const loss = health - left, harm = Math.min(dealt, aim)
const edge = harm - loss
const [word, tone] = dies ? ['Decisive defeat', 'bad'] : kills && !(town && kind.range) ? ['Decisive victory', 'good']
: Math.abs(edge) <= 5 ? ['Stalemate', ''] : edge > 0 ? [edge > 20 ? 'Major victory' : 'Minor victory', 'good'] : [edge < -20 ? 'Major defeat' : 'Minor defeat', 'bad']
const risk = !dies && high(taken) >= health
const foot = patrolled ? 'A fighter patrol meets you: the target is not reached.'
: risk ? 'You may lose this unit.'
: met === 2 ? 'A fighter patrol meets you.'
: falls && !dies ? 'You take the city.'
: town && !walls && high(dealt) >= aim && kind.range ? 'Breaks its defence; a melee unit must take it.'
: walls && dealt >= aim ? 'This brings the walls down.'
: foe && !kills && high(dealt) >= aim ? 'It may die.'
: !volley && levelsUp(state, rules, by, hex, dealt) ? 'A new level heals 25.' : ''
const own = { nation: by.owner, name: volley ? by.name : by.title || kind.name, pic: volley ? cityPicture : pictureOf(kind.name), power: sum(mine), before: health, after: left, max, walls: volley && by.wallMax ? [by.wall, by.wall, by.wallMax] : null, parts: counted(mine) }
const target = patrolled ? { nation: (town || foe).owner, name: 'Fighter patrol', pic: pictureOf('Fighter'), power: sum(theirs), parts: [] } : town
? { nation: town.owner, name: town.name, pic: cityPicture, power: sum(theirs), before: town.health, after: walls ? town.health : Math.max(0, town.health - dealt), max: rules.tuning.cityHealth, walls: town.wallMax ? [town.wall, walls ? town.wall - harm : town.wall, town.wallMax] : null, parts: counted(theirs) }
: { nation: foe.owner, name: rules.units[foe.type].name, pic: pictureOf(rules.units[foe.type].name), power: sum(theirs), before: foe.health, after: foe.health - harm, max: 100, walls: null, parts: counted(theirs) }
return { word: patrolled ? 'Intercepted' : word, tone: patrolled ? 'bad' : tone, own, foe: target, foot }
}

const side = ({ nation, name, pic, power, before, after, max, walls, parts }, colours) => {
const bar = (from, to, all, kind) => fill('versus-bar', { kind, stays: 100 * to / all, goes: 100 * (from - to) / all })
return fill('versus-side', {
colour: css(colours[nation]), pic, name, power, shield: stat('strength', 'Strength'),
walls: walls ? bar(...walls, ' walls') + (walls[0] === walls[1] ? '' : fill('versus-count', { text: `Walls ${walls[0]} › ${walls[1]}` })) : '',
health: before === undefined ? '' : bar(before, after, max, '') + fill('versus-count', { text: before === after ? `${before}` : `${before} › ${after}` }),
rows: parts.map(([part, value]) => fill('versus-part', { tone: value > 0 ? '' : 'bad', sign: value > 0 ? '+' : '−', value: Math.abs(value), part })).join(''),
})
}

const refusal = (state, rules, me, town, there, inRange, go) => {
const k = rules.units[me.type], owner = (town ?? there).owner
const rival = state.nations[owner] ?? state.cityStates?.find((c) => c.seat === owner)
const atWar = owner === state.nations.length || !!rival?.war
const why = !atWar ? 'You are at peace with them.' : !me.moves ? 'No moves left this turn.' : !(k.range && k.class !== 'air' && inRange) ? 'Out of reach this turn.' : k.class === 'siege' && me.moves < me.move ? 'Siege cannot move and shoot in one turn.' : 'No line of sight: hills or woods are in the way.'
const nation = owner === state.nations.length ? 'Raiders' : owner > state.nations.length ? rival?.name ?? 'A city-state' : rival.type < 0 ? 'Unknown nation' : rules.nations[rival.type].name
const what = town ? town.name : `${nation} ${rules.units[there.type].name}`
const ours = k.ranged ?? k.strength
const theirs = town ? `defence ${town.power} against your ${ours}, ${town.health} health` : `strength ${rules.units[there.type].strength ?? 0} against your ${ours}, ${there.health} health`
return { why, under: `${what}: ${theirs}.`, keys: go }
}
