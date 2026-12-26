import { templatesMap } from './templates-map.js'
import { templatesScreens } from './templates-screens.js'
export const fixedColours = { Scythia: 0xb08d2f, Inca: 0x2f7a4a, Arabia: 0x1f6f5c, India: 0x4a2f8f, Macedon: 0x9a9a3a, Kongo: 0xa8502a, Mali: 0x8f2f6a, Cree: 0x3f6f8f, America: 0x2b4f9e, Scotland: 0x3b6ea5, Canada: 0xb23b3b, Spain: 0xc98a1e, Poland: 0xc2185b, Sweden: 0x1565c0, Hungary: 0x2e7d32, Mapuche: 0x00838f, Australia: 0xd4a017, Brazil: 0x388e3c, Georgia: 0xad1457, Germany: 0x546e7a, Netherlands: 0xef6c00, Khmer: 0x6d4c41, Indonesia: 0xd32f2f, Maori: 0x5d4037, Phoenicia: 0x7b1fa2, Russia: 0xc9a227, Zulu: 0x8a5a2b, England: 0x9c2f45, Korea: 0x2f5f8f, Rome: 0xb5322c, Egypt: 0xe0ac2b, Mongolia: 0x7a4ea3, Greece: 0x3f8fd2, Norway: 0x24796b, China: 0xe8702a, France: 0x3a4a9f, Ottomans: 0x8c1f4a, Nubia: 0x6b4a2b, 'Gran Colombia': 0xc9b23a, Sumeria: 0x8a8f3a, Aztec: 0x2f9e5b, Persia: 0xb8468c, Japan: 0xd9d3c2 }
export const spareColours = [0x5a7d3a, 0x9c5b7e, 0x4c6a9c, 0x8c6a3f, 0x6f7f87]
export const raiderColour = 0x2d2a28
export const nationColours = (names) => {
const taken = [], seconds = [0xe8e2d0, 0x1e88e5, 0x43a047, 0xfdd835, 0x8e24aa, 0x00acc1, 0xfb8c00, 0x3949ab, ...spareColours]
const apart = (a, b) => Math.hypot(...[16, 8, 0].map((bit) => (a >> bit & 255) - (b >> bit & 255)))
for (const name of names) taken.push((name ? [fixedColours[name], ...seconds] : [...spareColours, ...seconds]).find((colour) => taken.every((other) => apart(colour, other) > 60)) ?? fixedColours[name] ?? spareColours[0])
return taken
}
export const eras = ['Ancient', 'Classical', 'Medieval', 'Renaissance', 'Industrial', 'Modern', 'Atomic', 'Information', 'Future']
export const yieldNames = ['food', 'production', 'gold', 'science', 'culture', 'faith']
export const verbs = { move: 0, attack: 1, found: 2, improve: 3, fortify: 4, skip: 5, disband: 6, upgrade: 7, produce: 8, buy: 9, focus: 10, research: 11, strike: 12, war: 13, peace: 14, end: 15, sleep: 16, goal: 17, border: 18, buytile: 19, shop: 33, answer: 20, link: 21, civic: 22, government: 23, card: 24, unlock: 25, pillage: 26, labour: 27, route: 28, reorder: 29, queue: 30, dedicate: 31, envoy: 32, swap: 34, clear: 35, harvest: 36, plant: 37, citizen: 38, table: 40, term: 41, deal: 42, pave: 43, denounce: 39, onward: 44, nuke: 45, fusion: 46, delegate: 49, ask: 47, patrol: 48, paradrop: 50, levy: 51, retire: 52, airlift: 53, appoint: 54, promote: 55, assign: 56, recruit: 57, pass: 58, patron: 59, use: 60, place: 61, spy: 62, pantheon: 63, religion: 64, devote: 65, preach: 66 }
export const water = [0, 1, 2, 8]
export const picking = ['offer', 'land', 'site']
export const choosable = (town) => (game.sel.kind === 'site' ? town?.sites?.[game.sel.item]?.toSorted((a, b) => b.slice(1).reduce((s, v) => s + v, 0) - a.slice(1).reduce((s, v) => s + v, 0)).map(([hex]) => hex) : town?.[game.sel.kind === 'offer' ? 'offer' : 'buyable']) ?? []
export const spacing = 40
export const noUnlocks = 'Leads to later technologies'

export const $ = (id) => document.getElementById(id)
export const narrow = matchMedia('(max-width: 700px)')
export const still = matchMedia('(prefers-reduced-motion: reduce)')
export const fine = matchMedia('(pointer: fine)')
export const beside = matchMedia('(min-width: 1200px) and (hover: hover)')

export const game = { quiet: 0, rules: null, state: null, world: null, tiles: [], colours: [], sel: null, hover: -1, armed: -1, aim: -1, column: -1, busy: false, news: [], error: '', ended: false, full: false, allNews: false, log: [], since: 0, way: '', suggest: null, hand: -1e4, following: false, chart: null, scale: 1, centre: [0, 0], heard: false, hint: null, queued: new Map(), route: [], pair: null, own: null, asks: 0, passed: new Set(), dropped: new Set(), kept: [], hinted: '', stop: null, folded: new Set(JSON.parse(localStorage.folded ?? '[]')), branch: 'techs', governing: false, slot: 0, moment: null, sited: null, waiting: [], shown: new Set(), ordered: false, touches: 0, staged: 0, breath: 0, glide: 0, glided: -1000, due: 0, at: -1, near: [], warned: new Set(), sim: null }
export const labels = new Map()
export let tips = null
export const bindTips = (next) => { tips = next }
export let sound = { acts: () => ({ stop: () => {}, hit: () => {} }), play: () => {}, start: () => {}, stop: () => {}, scene: () => {}, bed: () => {}, volume: () => {} }
export const bindSound = (next) => { sound = next }
export let touched = false
export const markTouched = () => { touched = true }
export const cues = { 1: 'build', 3: 'discovery', 4: 'hit', 5: 'unit lost', 9: 'village', 10: 'camp', 11: 'plunder', 14: 'hit', 20: 'civic', 21: 'boost', 30: 'boost' }
export const floats = new Set()
export const levelNames = ['Easy', 'Hard']

export const templates = { ...templatesMap, ...templatesScreens }
export const fill = (name, values) => templates[name].replace(/\{(\w+)\}/g, (_, key) => values?.[key] ?? '')
export const css = (colour) => '#' + colour.toString(16).padStart(6, '0')
export const nationStyle = (owner) => fill('nation', { colour: css(game.colours[owner]) })
export const icon = (name) => fill('icon', { name })
export const unitIcon = (kind) => ({ Settler: 'settler', Missionary: 'faith', Apostle: 'faith', Inquisitor: 'faith', Guru: 'faith', 'Great Prophet': 'faith', 'Battering Ram': 'ram', 'Siege Tower': 'tower', 'Military Engineer': kind.class, 'Anti-Air Gun': 'aagun', 'Mobile SAM': 'sam', 'Observation Balloon': 'balloon', Drone: 'drone', 'Supply Convoy': 'supply' }[kind.name] ?? (kind.support ? 'support' : kind.class))
export const stat = (key, name) => fill('stat-icon', { key, name })
export const yields = (values, all) => values.map((v, i) => all || v ? fill('yield', { i, name: yieldNames[i], icon: icon(yieldNames[i]), value: `${all && v >= 0 ? '+' : ''}${v}` }) : '').join('')
export const paint = (el, html) => {
if (el.shown === html) return
const held = el.contains(document.activeElement) && document.activeElement.dataset
const scrolled = html.includes('class="scroll') && el.querySelector('.scroll')?.scrollTop
el.shown = html
el.innerHTML = html
if (scrolled) el.querySelector('.scroll')?.scrollTo(0, scrolled)
if (held) el.querySelector(`[data-act="${held.act}"]${['b', 'verb', 'run'].map((k) => held[k] === undefined ? '' : `[data-${k}="${held[k]}"]`).join('')}`)?.focus()
}
export const leaderOf = (n) => game.rules.nations[game.state.nations[n]?.type]?.leader
export const warTerms = (kind) => ({ surprise: 'A surprise war: all who know you both will hold it against you.', formal: 'A formal war: it costs less than a surprise.' })[kind] ?? `${kind}: you have cause, so it costs you less than a formal war.`
export const minorColours = { Scientific: '#3f8fd2', Cultural: '#8a55b5', Trade: '#b9861f', Industrial: '#a4531f', Militaristic: '#b5322c' }
export const minorOf = (owner) => game.state.cityStates?.find((c) => c.seat === owner)
export const atWar = (owner) => owner === game.state.nations.length || !!(game.state.nations[owner] ?? minorOf(owner))?.war
export const minorTerms = (minor) => `You lose your envoys there.${minor.led > 0 ? ` ${nationName(minor.led)} ${agree(nationName(minor.led), 'leads', 'lead')} it and will hold 100 grievances against you.` : ''}${minor.sent.some(([n]) => n !== minor.led) ? ' Others with envoys there will hold 50 grievances against you.' : ''}`
export const warReasons = (n) => {
const era = Math.max(0, ...game.state.techs.map((t) => game.rules.techs[t].era))
const near = ([code, , , , , open]) => open || (game.rules.civics.find((c) => c.name === game.rules.casusCivics[[0, 1, -1, 2, 3, 5, 4, 6][code - 1]])?.era ?? 0) <= era + 1
const list = (game.state.nations[n]?.casus ?? []).filter(near).sort((a, b) => b[5] - a[5] || a[2] - b[2])
if (!list.length) return ''
return fill('war-reasons', { rows: list.map(([code, name, held, others, text, open], i) => open ? fill('war-reason', { code, name, held, others, text, off: i ? '' : ' checked' }) : fill('war-shut', { name, text })).join(''), them: nationName(n) })
}
export const warPick = () => +($('confirm-more').querySelector('input:checked')?.value ?? 0)
export const warQuestion = (n) => minorOf(n) ? `Declare war on the city-state ${minorOf(n).name}? ${minorTerms(minorOf(n))}` : `Declare war on ${nationName(n)}${leaderOf(n) ? `, ruled by ${leaderOf(n).name}` : ''}?`
export const nationName = (n) => n === game.state.nations.length ? 'Raiders' : n > game.state.nations.length ? minorOf(n)?.name ?? 'A city-state' : game.state.nations[n].type < 0 ? 'Unknown nation' : game.rules.nations[game.state.nations[n].type].name
export const article = (n) => game.rules.nations[game.state.nations[n]?.type]?.many || nationName(n) === 'Netherlands' ? 'the ' : ''
export const agree = (name, one, many) => name === 'Raiders' || game.rules.nations.some((n) => n.many && n.name === name) ? many : one
export const itemName = (item, nation = game.state.nations[0].type) => {
if (item < game.rules.firstBuilding) return game.rules.units[item].name
const { name } = game.rules.buildings[item - game.rules.firstBuilding], { own, ownName } = game.rules.nations[nation]
return own === name ? ownName : name
}
export const turnsFor = (left, rate) => rate > 0 ? Math.max(1, Math.ceil(left / rate)) : 0
export const inTurns = (n) => !n ? 'no progress' : n === 1 ? '1 turn' : n + ' turns'
export const unitName = (u) => u.title || game.rules.units[u.type].name
export const townName = (id) => game.state.cities.find((c) => c.id === id)?.name ?? 'a city beyond your map'
export const ownUnits = () => game.state.units.filter((u) => u.owner === 0)
export const ownCities = () => game.state.cities.filter((c) => c.owner === 0)
export const unitState = (u) => {
const left = u.moves > 0 && !game.passed.has(`stay${u.id}:${game.state.turn}`)
const standing = u.goal >= 0 ? 'travel' : u.exploring ? 'explore' : u.asleep ? 'asleep' : u.rest ? 'rest' : ''
if (standing && !(left && standing === 'asleep' && u.targets?.length)) return standing
if (!left) return 'done'
return u.moves < (u.move ?? game.rules.units[u.type].move) ? 'half' : 'can'
}
export const idle = (u) => ['can', 'half'].includes(unitState(u))
export const goodTarget = (u) => u.targets?.find(([hex, dealt, taken]) => taken * 1.15 < u.health && (taken < dealt || dealt * 1.15 >= [...game.state.cities, ...game.state.units].find((x) => x.hex === hex && x.owner)?.health))?.[0]
export const unitWord = (u) => {
const state = unitState(u)
if (state === 'half') return `${u.moves} of ${u.move ?? game.rules.units[u.type].move} moves left`
return { can: 'Can move', done: 'Done for this turn', rest: u.post >= 0 ? 'On patrol' : u.fortified ? 'Fortified' : 'Skipped', asleep: u.health < 100 ? 'Healing' : ['civil', 'air'].includes(game.rules.units[u.type].class) ? 'Asleep' : 'On alert', explore: 'Exploring', travel: 'Travelling' }[state]
}
export const selectedUnit = () => game.sel?.kind === 'unit' ? game.state.units.find((u) => u.id === game.sel.id) : null
export const selectedCity = () => game.sel?.kind === 'city' ? game.state.cities.find((c) => c.id === game.sel.id) : null
export const logged = (run) => JSON.parse(localStorage['news:' + run] ?? '[]')
export const keep = (run, lines) => {
const others = Object.keys(localStorage).filter((k) => k.startsWith('news:') && k !== 'news:' + run).sort()
for (const key of others.slice(0, -5)) localStorage.removeItem(key)
try {
localStorage['news:' + run] = JSON.stringify(lines)
} catch {
for (const key of others) localStorage.removeItem(key)
}
}
export const actor = (text) => ownCities().some((c) => text.startsWith(c.name + ' completed')) ? 0 : text.startsWith('An unknown nation') ? -1 : Math.max(0, game.state.nations.findIndex((n, i) => i && n.type >= 0 && text.replace(/^The /, '').startsWith(nationName(i))))
export const bad = ([kind, , , text]) => [5, 11, 13, 16].includes(kind) || kind === 6 && text.includes('your city') || kind === 7 && /you\b|on your land|intercepted your|troops near/.test(text) || kind === 12 && text.startsWith('You')

