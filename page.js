import { templatesMap } from './templates-map.js'
import { templatesScreens } from './templates-screens.js'
export const fixedColours = { Scythia: 0xb08d2f, Inca: 0x2f7a4a, Arabia: 0x1f6f5c, India: 0x4a2f8f, Macedon: 0x9a9a3a, Kongo: 0xa8502a, Mali: 0x8f2f6a, Cree: 0x3f6f8f, America: 0x2b4f9e, Scotland: 0x3b6ea5, Canada: 0xb23b3b, Spain: 0xc98a1e, Poland: 0xc2185b, Sweden: 0x1565c0, Hungary: 0x2e7d32, Mapuche: 0x00838f, Australia: 0xd4a017, Brazil: 0x388e3c, Georgia: 0xad1457, Germany: 0x546e7a, Netherlands: 0xef6c00, Khmer: 0x6d4c41, Indonesia: 0xd32f2f, Maori: 0x5d4037, Phoenicia: 0x7b1fa2, Russia: 0xc9a227, Zulu: 0x8a5a2b, England: 0x9c2f45, Korea: 0x2f5f8f, Rome: 0xb5322c, Egypt: 0xe0ac2b, Mongolia: 0x7a4ea3, Greece: 0x3f8fd2, Norway: 0x24796b, China: 0xe8702a, France: 0x3a4a9f, Ottomans: 0x8c1f4a, Nubia: 0x6b4a2b, 'Gran Colombia': 0xc9b23a, Sumeria: 0x8a8f3a, Aztec: 0x2f9e5b, Persia: 0xb8468c, Japan: 0xd9d3c2 }
export const spareColours = [0x5a7d3a, 0x9c5b7e, 0x4c6a9c, 0x8c6a3f, 0x6f7f87]
export const raiderColour = 0x2d2a28
export const eras = ['Ancient', 'Classical', 'Medieval', 'Renaissance', 'Industrial', 'Modern', 'Atomic', 'Information', 'Future']
export const yieldNames = ['food', 'production', 'gold', 'science', 'culture']
export const verbs = { move: 0, attack: 1, found: 2, improve: 3, fortify: 4, skip: 5, disband: 6, upgrade: 7, produce: 8, buy: 9, focus: 10, research: 11, strike: 12, war: 13, peace: 14, end: 15, sleep: 16, goal: 17, border: 18, buytile: 19, shop: 33, answer: 20, give: 21, civic: 22, government: 23, card: 24, unlock: 25, pillage: 26, labour: 27, route: 28, friend: 29, next: 30, dedicate: 31, envoy: 32, open: 34, clear: 35, harvest: 36, plant: 37, citizen: 38, table: 40, term: 41, deal: 42, denounce: 39 }
export const water = [0, 1, 2, 8]
export const spacing = 40
export const noUnlocks = 'Leads to later technologies'

export const $ = (id) => document.getElementById(id)
export const narrow = matchMedia('(max-width: 700px)')
export const still = matchMedia('(prefers-reduced-motion: reduce)')
export const fine = matchMedia('(pointer: fine)')
export const beside = matchMedia('(min-width: 1200px) and (hover: hover)')

export const game = { rules: null, state: null, world: null, tiles: [], colours: [], sel: null, hover: -1, armed: -1, aim: -1, column: -1, busy: false, news: [], error: '', ended: false, full: false, allNews: false, log: [], since: 0, way: '', suggest: null, hand: -1e4, following: false, chart: null, scale: 1, centre: [0, 0], heard: false, bought: 0, hint: null, queued: new Map(), route: [], pair: null, own: null, asks: 0, passed: new Set(), branch: 'techs', governing: false, slot: 0, moment: null, ticker: 0, glide: 0, glided: -1000, due: 0, at: -1, near: [], warned: new Set(), sim: null }
export const labels = new Map()
export let tips = null
export const bindTips = (next) => { tips = next }
export let sound = { acts: () => ({ stop: () => {}, hit: () => {} }), play: () => {}, start: () => {}, stop: () => {}, scene: () => {}, bed: () => {}, volume: () => {} }
export const bindSound = (next) => { sound = next }
export let touched = false
export const markTouched = () => { touched = true }
export const cues = { 1: 'build', 3: 'discovery', 4: 'hit', 5: 'unit lost', 9: 'village', 10: 'camp', 11: 'plunder', 14: 'hit', 19: 'coins', 20: 'discovery', 21: 'civic', 22: 'boost', 23: 'peace bought', 24: 'peace bought', 25: 'pillage', 26: 'route ended', 27: 'friendship', 28: 'route cut', 29: 'marvel' }
export const floats = new Set()
export const levelNames = ['Easy', 'Hard']
export const greetings = {
  Rome: 'Rome greets you. May our roads meet in peace.',
  Egypt: 'The river has told us of you. Come, you are welcome.',
  Mongolia: 'You have found the riders of the steppe. Choose your words well.',
  Greece: 'A new neighbour! Sit, and tell us how your people are ruled.',
  Norway: 'Strangers on our shore. Do you come to trade, or to fight?',
  China: 'You stand before the Middle Kingdom. We receive you.',
  France: 'Enchanté. Our court has been curious about you.',
  Ottomans: 'Peace be with you. Our gates are open, for now.',
  Nubia: 'The land of the bow welcomes you. Come in friendship.',
  'Gran Colombia': 'Welcome, neighbour. Free people should know each other.',
  Sumeria: 'Greetings. Uruk has walls, and a table for a guest.',
  Aztec: 'You stand before Tenochtitlan. Speak well.',
  Persia: 'The King of Kings receives you.',
  Russia: 'Our winters are long, and so is our memory.',
  Zulu: 'Speak plainly. My spears are listening.',
  England: 'Splendid to make your acquaintance. Do mind the fleet.',
  Korea: 'Scholars welcome you. Come and learn, not to take.',
  Macedon: 'You stand on the road ahead of me. Step well.',
  Kongo: 'Come in peace and admire what our hands make.',
  Mali: 'Our markets are open to those who keep their word.',
  Cree: 'Sit with us. Trade is how neighbours stay neighbours.',
  America: 'Good to meet you. Let us keep it friendly.',
  Scotland: 'You are welcome at our fire, if you come in peace.',
  Canada: 'Hello there. We would rather be good neighbours.',
  Spain: 'The wide world has room for those who sail it boldly.',
  Poland: 'A guest in the house is a guest of honour.',
  Sweden: 'Well met. Knowledge is the best thing we could trade.',
  Hungary: 'Sit by the warm water. Friends stand together here.',
  Mapuche: 'This land has never bowed. Come as an equal.',
  Australia: 'Plenty of room for good neighbours.',
  Brazil: 'Welcome! Stay for the music.',
  Georgia: 'A guest is a gift. Sit at our table.',
  Germany: 'Good day. Let us do honest business.',
  Netherlands: 'Trade keeps the dikes paid. Shall we?',
  Khmer: 'The waters feed us all. Be at peace.',
  Indonesia: 'Many islands, one welcome.',
  Maori: 'We crossed the great ocean. Speak plainly.',
  Phoenicia: 'Every shore is a market. Name your price.',
  Scythia: 'The steppe is wide. Do not mistake that for empty.',
  Inca: 'Our roads reach far. Walk them as a guest.',
  Arabia: 'Peace be upon you, and upon your markets.',
  India: 'Welcome, friend. Let us both live in peace.',
  Japan: 'Welcome. Let us measure each other with courtesy.',
}

export const templates = { ...templatesMap, ...templatesScreens }
export const fill = (name, values) => templates[name].replace(/\{(\w+)\}/g, (_, key) => values?.[key] ?? '')
export const css = (colour) => '#' + colour.toString(16).padStart(6, '0')
export const nationStyle = (owner) => fill('nation', { colour: css(game.colours[owner]) })
export const icon = (name) => fill('icon', { name })
export const yields = (values, all) => values.map((v, i) => all || v ? fill('yield', { i, name: yieldNames[i], icon: icon(yieldNames[i]), value: `${all && v >= 0 ? '+' : ''}${v}` }) : '').join('')
export const paint = (el, html) => {
  if (el.shown === html) return
  const held = el.contains(document.activeElement) && document.activeElement.dataset
  const scrolled = el.querySelector('.scroll')?.scrollTop
  el.shown = html
  el.innerHTML = html
  if (scrolled) el.querySelector('.scroll')?.scrollTo(0, scrolled)
  if (held) el.querySelector(`[data-act="${held.act}"]${['b', 'verb', 'run'].map((k) => held[k] === undefined ? '' : `[data-${k}="${held[k]}"]`).join('')}`)?.focus()
}
export const nationName = (n) => n === game.state.nations.length ? 'Raiders' : game.state.nations[n].type < 0 ? 'Unknown nation' : game.rules.nations[game.state.nations[n].type].name
export const itemName = (item) => item >= 100 ? game.rules.buildings[item - 100].name : game.rules.units[item].name
export const turnsFor = (left, rate) => rate > 0 ? Math.max(1, Math.ceil(left / rate)) : 0
export const inTurns = (n) => !n ? 'no progress' : n === 1 ? '1 turn' : n + ' turns'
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
export const goodTarget = (u) => u.targets?.find(([hex, dealt, taken]) => taken * 1.15 < u.health && (taken < dealt || dealt * 1.15 >= [...game.state.units, ...game.state.cities].find((x) => x.hex === hex && x.owner)?.health))?.[0]
export const unitWord = (u) => {
  const state = unitState(u)
  if (state === 'half') return `${u.moves} of ${u.move ?? game.rules.units[u.type].move} moves left`
  return { can: 'Can move', done: 'Done for this turn', rest: u.fortified ? 'Fortified' : 'Skipped', asleep: u.health < 100 ? 'Healing' : 'Asleep', explore: 'Exploring', travel: 'Travelling' }[state]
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
export const actor = (text) => ownCities().some((c) => text.startsWith(c.name + ' completed')) ? 0 : text.startsWith('An unknown nation') ? -1 : Math.max(0, game.state.nations.findIndex((n, i) => i && n.type >= 0 && text.startsWith(nationName(i))))
export const bad = ([kind, , , text]) => [5, 11, 13, 16].includes(kind) || kind === 6 && text.includes('your city') || kind === 7 && /you\b|troops near/.test(text) || kind === 12 && text.startsWith('You')

