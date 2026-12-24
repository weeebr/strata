import { createWorld } from './world.js'
import { createSound } from './sound.js'
import { createTips } from './tips.js'

const fixedColours = { Rome: 0xb5322c, Egypt: 0xe0ac2b, Mongolia: 0x7a4ea3, Greece: 0x3f8fd2, Norway: 0x24796b, China: 0xe8702a }
const spareColours = [0x5a7d3a, 0x9c5b7e, 0x4c6a9c, 0x8c6a3f, 0x6f7f87]
const raiderColour = 0x2d2a28
const eras = ['Ancient', 'Classical', 'Medieval', 'Renaissance', 'Industrial', 'Modern', 'Atomic', 'Information', 'Future']
const yieldNames = ['food', 'production', 'gold', 'science', 'culture']
const verbs = { move: 0, attack: 1, found: 2, improve: 3, fortify: 4, skip: 5, disband: 6, upgrade: 7, produce: 8, buy: 9, focus: 10, research: 11, strike: 12, war: 13, peace: 14, end: 15, sleep: 16, goal: 17, border: 18, buytile: 19, answer: 20, give: 21 }
const water = [0, 1, 2, 8]
const spacing = 40
const noUnlocks = 'Leads to later technologies'

const $ = (id) => document.getElementById(id)
const narrow = matchMedia('(max-width: 700px)')
const still = matchMedia('(prefers-reduced-motion: reduce)')
const fine = matchMedia('(pointer: fine)')
const beside = matchMedia('(min-width: 1200px) and (hover: hover)')

const game = { rules: null, state: null, world: null, tiles: [], colours: [], sel: null, hover: -1, armed: -1, aim: -1, column: -1, busy: false, news: [], error: '', ended: false, full: false, allNews: false, log: [], since: 0, way: '', suggest: null, hand: -1e4, following: false, chart: null, scale: 1, centre: [0, 0], heard: false, bought: 0, hint: null, queued: new Map(), route: [], pair: null, own: null, asks: 0, passed: new Set(), moment: null, ticker: 0, glide: 0, glided: -1000, near: [], warned: new Set(), sim: null }
const labels = new Map()
let tips = null
const sound = createSound()
let touched = false
const cues = { 1: 'build', 3: 'discovery', 4: 'hit', 5: 'unit lost', 9: 'village', 10: 'camp', 11: 'plunder', 14: 'hit' }
const floats = new Set()
const levelNames = ['Easy', 'Hard']

const templates = Object.fromEntries([...document.querySelectorAll('script[type="text/x-template"]')].map((t) => [t.id.slice(2), t.textContent.trim()]))
const fill = (name, values) => templates[name].replace(/\{(\w+)\}/g, (_, key) => values?.[key] ?? '')
const css = (colour) => '#' + colour.toString(16).padStart(6, '0')
const nationStyle = (owner) => fill('nation', { colour: css(game.colours[owner]) })
const icon = (name) => fill('icon', { name })
const yields = (values, all) => values.map((v, i) => all || v ? fill('yield', { i, name: yieldNames[i], icon: icon(yieldNames[i]), value: `${all && v >= 0 ? '+' : ''}${v}` }) : '').join('')
const paint = (el, html) => {
  if (el.shown === html) return
  const held = el.contains(document.activeElement) && document.activeElement.dataset
  const scrolled = el.querySelector('.scroll')?.scrollTop
  el.shown = html
  el.innerHTML = html
  if (scrolled) el.querySelector('.scroll')?.scrollTo(0, scrolled)
  if (held) el.querySelector(`[data-act="${held.act}"]${['b', 'verb', 'run'].map((k) => held[k] === undefined ? '' : `[data-${k}="${held[k]}"]`).join('')}`)?.focus()
}
const nationName = (n) => n === game.state.nations.length ? 'Raiders' : game.state.nations[n].type < 0 ? 'Unknown nation' : game.rules.nations[game.state.nations[n].type].name
const itemName = (item) => item >= 100 ? game.rules.buildings[item - 100].name : game.rules.units[item].name
const turnsFor = (left, rate) => rate > 0 ? Math.max(1, Math.ceil(left / rate)) : 0
const inTurns = (n) => !n ? 'no progress' : n === 1 ? '1 turn' : n + ' turns'
const ownUnits = () => game.state.units.filter((u) => u.owner === 0)
const ownCities = () => game.state.cities.filter((c) => c.owner === 0)
const unitState = (u) => {
  const left = u.moves > 0 && !game.passed.has(`stay${u.id}:${game.state.turn}`)
  const standing = u.goal >= 0 ? 'travel' : u.exploring ? 'explore' : u.asleep ? 'asleep' : u.rest ? 'rest' : ''
  if (standing && !(left && standing !== 'travel' && u.targets?.length)) return standing
  if (!left) return 'done'
  return u.moves < game.rules.units[u.type].move ? 'half' : 'can'
}
const idle = (u) => ['can', 'half'].includes(unitState(u))
const goodTarget = (u) => u.targets?.find(([, dealt, taken]) => taken < dealt && taken * 1.15 < u.health)?.[0]
const unitWord = (u) => {
  const state = unitState(u)
  if (state === 'half') return `${u.moves} of ${game.rules.units[u.type].move} moves left`
  return { can: 'Can move', done: 'Done for this turn', rest: 'Resting', asleep: u.health < 100 ? 'Healing' : 'Asleep', explore: 'Exploring', travel: 'Travelling' }[state]
}
const selectedUnit = () => game.sel?.kind === 'unit' ? game.state.units.find((u) => u.id === game.sel.id) : null
const selectedCity = () => game.sel?.kind === 'city' ? game.state.cities.find((c) => c.id === game.sel.id) : null
const logged = (run) => JSON.parse(localStorage['news:' + run] ?? '[]')
const keep = (run, lines) => {
  const others = Object.keys(localStorage).filter((k) => k.startsWith('news:') && k !== 'news:' + run).sort()
  for (const key of others.slice(0, -5)) localStorage.removeItem(key)
  try {
    localStorage['news:' + run] = JSON.stringify(lines)
  } catch {
    for (const key of others) localStorage.removeItem(key)
  }
}
const actor = (text) => ownCities().some((c) => text.startsWith(c.name + ' completed')) ? 0 : text.startsWith('An unknown nation') ? -1 : Math.max(0, game.state.nations.findIndex((n, i) => i && n.type >= 0 && text.startsWith(nationName(i))))
const bad = ([kind, , , text]) => [5, 11, 13, 16].includes(kind) || kind === 6 && text.includes('your city') || kind === 7 && /you\b|troops near/.test(text) || kind === 12 && text.startsWith('You')

const link = { pending: new Set(), back: [], boot: null }

const request = async (path, body) => {
  const sent = { since: Date.now() }
  link.pending.add(sent)
  try {
    for (let again = false;; again = true) {
      const response = await fetch(path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(again ? { ...body, again } : body) }).catch(() => null)
      const answer = await response?.json().catch(() => null)
      if (response?.ok && answer) return answer
      if (answer?.error) throw new Error(answer.error)
      const alive = await new Promise((done) => link.back.push(done))
      if (body && path !== '/play' && game.state && alive.run !== game.state.run) return await request('/game')
    }
  } finally {
    link.pending.delete(sent)
  }
}

const beat = async () => {
  const asks = game.asks
  const alive = document.hidden && !link.back.length ? undefined : await fetch('/alive', { signal: AbortSignal.timeout(2500) }).then((r) => r.ok ? r.json() : r.status === 404 ? { run: game.state?.run } : null).catch(() => null)
  if (alive !== undefined) {
    const late = [...link.pending].some((sent) => Date.now() - sent.since > 3000)
    const lost = !!alive && game.pair?.phase === 'lost'
    $('link').hidden = !!alive && !late && !lost
    paint($('link'), lost ? fill(game.pair.elsewhere ? 'link-elsewhere' : game.pair.left ? 'link-left' : 'link-lost', { name: otherName() }) : alive ? 'The game is still working on it.' : 'The game\u2019s server is not answering. Trying again; your game is saved.')
    if (alive) {
      if (game.rules && alive.pair !== undefined && asks === game.asks) {
        $('home-multi').hidden = false
        pairing(alive.pair)
      }
      const restarted = link.boot && link.boot !== alive.boot
      link.boot = alive.boot
      for (const done of link.back.splice(0)) done(alive)
      const elsewhere = alive.rev && game.state && !game.sim && !game.busy && !link.pending.size && (alive.run !== game.state.run || alive.rev !== game.state.rev)
      if (restarted || elsewhere) await catchUp()
    }
  }
  setTimeout(beat, link.pending.size || !$('link').hidden || game.following || game.pair ? 1000 : 3000)
}

const receive = (state) => {
  const before = game.state
  game.state = state
  game.sounds?.stop()
  const sounds = game.sounds = sound.acts(state.acts, { rules: game.rules, tiles: game.tiles, where: (hex) => { const [x, y, depth] = game.world?.place(hex) ?? [0, 0, 0]; return depth > 0 && x > 0 && x < innerWidth && y > 0 && y < innerHeight ? x / innerWidth * 2 - 1 : null } })
  hear(state, before)
  game.heard = false
  const met = state.nations.map((n, i) => [n.type < 0 ? null : fixedColours[game.rules.nations[n.type].name], i]).filter(([colour, i]) => colour && game.colours[i] !== colour)
  for (const [colour, i] of met) {
    game.colours[i] = colour
    sound.play('nation ' + state.nations[i].type)
  }
  if (met.length) game.world.recolour(game.colours)
  const changed = state.tiles.map(([hex, terrain, feature, hills, resource, river, height, improvement, owner, city, site, visible, out]) => ({ hex, terrain, feature, hills, resource, river, height, improvement, owner, city, site, visible, yields: out }))
  for (const t of changed) game.tiles[t.hex] = t
  const blows = !!game.world.play && !!state.acts?.some((a) => a.k === 'hit')
  const onHit = ({ at, from, dealt, taken, by, foe, id }) => {
    sounds.hit({ at })
    if (by >= 0 && from >= 0 && from !== at) strike(from, at, by)
    const mine = by === 0 ? state.units.find((u) => u.id === id)?.hex : undefined
    if (dealt && mine !== at) float(at, dealt, from)
    if (taken && from >= 0) float(mine ?? from, taken, at)
  }
  game.world.update({ changed, units: state.units, cities: state.cities })
  game.motion = game.world.play?.(state.acts, blows ? { onHit } : {})
  game.motion?.then(place)
  for (const entry of state.news.filter(([kind, hex]) => kind === 5 && hex >= 0)) {
    const town = ownCities().toSorted((a, b) => gap(a.hex, entry[1]) - gap(b.hex, entry[1]))[0]
    if (town && gap(town.hex, entry[1]) < 9) entry[3] += ` near ${town.name}`
  }
  for (const [kind, hex, value] of state.news) if (kind === 14 && !blows) float(hex, value)
  const fresh = state.news.filter(([kind]) => kind !== 14)
  if (state.turn === 1 && state.ambitions?.length && !game.news.some(([kind]) => kind === 17)) fresh.push([17, -2, 0, `This world honours ${state.ambitions.map((a) => a.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}. The first nation to do each scores ${state.ambitions[0].points}.`])
  const work = state.cities.filter((c) => c.owner === 0 && c.buy && c.item >= 0).sort((a, b) => b.price - a.price)[0]
  const nagged = game.log.findLast(([, hex]) => hex === -3)?.[0] ?? 0
  if (work && state.gold >= 150 && before?.turn < state.turn && state.turn - Math.max(nagged, game.bought) >= 8) fresh.push([18, -3, 0, `You have ${state.gold} gold, enough to finish the ${itemName(work.item)} in ${work.name}.`])
  game.news.push(...fresh)
  const lines = fresh.map((entry) => [state.turn, entry[1], entry[3], bad(entry)]).filter(([turn, , text]) => before?.run === state.run || !game.log.some(([t, , s]) => t === turn && s === text))
  if (lines.length) {
    game.log = [...game.log, ...lines].slice(-400)
    if (!game.sim) keep(state.run, game.log)
  }
  if (game.sel?.kind === 'unit') {
    const u = selectedUnit()
    if (!u || u.type !== game.sel.type || u.owner !== game.sel.owner) game.sel = null
  }
  if (game.sel?.kind === 'city' && selectedCity()?.owner !== 0) game.sel = null
  if (game.sel?.kind === 'research' && (state.research >= 0 || !state.studies.length)) game.sel = null
  if (game.sel?.kind === 'pick' && (state.picks?.[game.sel.id]?.hex !== game.sel.hex || state.picks[game.sel.id].kind !== game.sel.of)) game.sel = null
  if (['offer', 'land'].includes(game.sel?.kind) && !ownCities().find((c) => c.id === game.sel.id)?.[game.sel.kind === 'offer' ? 'offer' : 'buyable']?.length) game.sel = null
  game.armed = game.aim = -1
  if (game.motion) game.motion.then(() => game.state === state && showMoment(state, before))
  else showMoment(state, before)
}

const showMoment = (state, before) => {
  if (game.sim || before?.run !== state.run || state.ending) return endMoment()
  const era = (s) => Math.max(0, ...s.techs.map((t) => game.rules.techs[t].era))
  const mine = state.nations[0], gain = mine.score - before.nations[0].score
  const points = gain > 0 ? `+${gain} points` : ''
  const met = state.nations.findIndex((n, i) => i && n.type >= 0 && before.nations[i].type < 0)
  const city = !before.cities.some((c) => c.owner === 0) && state.cities.find((c) => c.owner === 0)
  const gift = state.news.find(([kind]) => kind === 9)
  const last = before.turn < state.turns - 10 && state.turn >= state.turns - 10
  const great = greatMoment(state, before)
  let moment = null
  if (last) {
    const rival = state.nations.map((n, i) => i).filter((i) => i && state.nations[i].score >= 0 && state.nations[i].alive).sort((a, b) => state.nations[b].score - state.nations[a].score)[0]
    const lead = rival && mine.score - state.nations[rival].score
    moment = { id: 10, owner: 0, symbol: 'culture', headline: 'Ten turns remain', sentence: rival ? `10 turns remain. ${lead >= 0 ? 'You lead' : nationName(rival) + ' leads you'} by ${Math.abs(lead)} points.` : '', numbers: '', time: 8000, open: openNations, cue: 'score' }
  } else if (great) {
    moment = great
  } else if (era(state) > era(before)) {
    const tech = game.rules.techs[state.techs.find((t) => game.rules.techs[t].era === era(state))]
    const opens = unlocks(tech.name)
    moment = { id: 4, owner: 0, symbol: 'science', headline: `The ${(game.rules.eras ?? eras)[era(state)]} age`, sentence: `${tech.name} opens a new time.`, numbers: [opens !== noUnlocks && `Now possible: ${opens}`, `+${game.rules.tuning.scorePerTech} points`].filter(Boolean).join(' \u00b7 '), time: 6000, open: openResearch, cue: 'era' }
  } else if (met > 0) {
    moment = { id: 3, owner: met, symbol: 'capital', headline: nationName(met), sentence: 'Your people are not alone.', numbers: state.nations[met].score < 0 ? '' : `${nationName(met)} ${state.nations[met].score} points \u00b7 you ${mine.score}`, time: 6000, hex: state.cities.find((c) => c.owner === met)?.hex ?? state.units.find((u) => u.owner === met)?.hex, open: openNations }
  } else if (gift) {
    const [, hex, prize] = gift
    moment = { id: 2, owner: 0, symbol: ['gold', 'science', 'culture', 'scout'][prize], headline: 'The village welcomes you', sentence: ['Its elders share their stores.', 'Its elders share what they know.', 'Its people teach you their songs.', 'Its hunters draw you the land around.'][prize], numbers: ['+80 gold', state.research >= 0 ? `+30 science towards ${game.rules.techs[state.research].name}` : '+30 science', '20 culture for the nearest city', 'Land within 5 tiles revealed'][prize], time: 4000, hex }
  } else if (city) {
    moment = { id: 1, owner: 0, symbol: 'city', headline: city.name, sentence: 'Your wanderers have a home.', numbers: [`Capital of ${nationName(0)}`, points].filter(Boolean).join(' \u00b7 '), time: 6000, hex: city.hex }
  }
  const mode = localStorage.moments ?? 'full'
  if (!moment || mode === 'off') return
  endMoment()
  const seen = JSON.parse(localStorage.momentsSeen ?? '{}')
  const short = mode === 'short' || seen[moment.id] >= 3
  localStorage.momentsSeen = JSON.stringify({ ...seen, [moment.id]: (seen[moment.id] ?? 0) + 1 })
  game.moment = { ...moment, left: short ? 2500 : moment.time }
  const el = $('moment')
  el.innerHTML = fill('moment')
  Object.assign(el.dataset, { id: moment.id, owner: moment.owner })
  el.classList.toggle('short', short)
  el.style.setProperty('--nation', css(game.colours[moment.owner]))
  el.querySelector('.picture use').setAttribute('href', '#i-' + moment.symbol)
  for (const part of ['headline', 'sentence', 'numbers']) el.querySelector('.' + part).textContent = moment[part]
  el.hidden = false
  el.style.translate = ''
  if (moment.hex >= 0) {
    const [x, y, depth] = game.world.place(moment.hex), box = el.getBoundingClientRect()
    if (depth > 0 && x > box.left - 40 && x < box.right + 40 && y > box.top - 40 && y < box.bottom + 60) el.style.translate = narrow.matches ? `0 ${Math.min(innerHeight - 90, y + 60) - box.top}px` : `${x < innerWidth / 2 ? x + 60 - box.left : x - 60 - box.right}px 0`
  }
  if (moment.cue) sound.play(moment.cue + (short ? ' short' : ''))
  game.ticker = setInterval(() => {
    const waits = $('moment').matches(':hover') || document.querySelector('dialog[open]') || narrow.matches && $('side').classList.contains('full')
    if (!waits && (game.moment.left -= 250) <= 0) endMoment()
  }, 250)
}

const greatMoment = (state, before) => {
  const news = (kind, part) => state.news.find(([k, , , text]) => k === kind && text.includes(part))
  const gain = state.nations[0].score - before.nations[0].score
  const taken = news(6, 'You captured'), fallen = news(6, 'your city'), wonder = news(2, ' completed the wonder ') ?? news(2, ' finished the ') ?? news(2, ' landed on the Moon')
  if (taken || fallen) {
    const [, hex] = taken ?? fallen
    const old = before.cities.find((c) => c.hex === hex), town = state.cities.find((c) => c.hex === hex)
    if (old && town) return taken ? {
      id: 8, owner: old.owner, symbol: old.capital ? 'capital' : 'city', hex,
      headline: old.capital ? `${town.name} has fallen to you` : `${town.name} is yours`,
      sentence: old.capital ? `The heart of ${nationName(old.owner)} is in your hands.` : `Taken from ${nationName(old.owner)}.`,
      numbers: old.capital ? `${capitalsHeld(0)} of ${state.nations.length} capitals` : [`${town.people} citizens`, gain > 0 && `+${gain} points`].filter(Boolean).join(' \u00b7 '),
      time: old.capital ? 8000 : 6000,
    } : { id: 8, owner: town.owner, symbol: 'city', hex, headline: `${old.name} has fallen`, sentence: `${nationName(town.owner)} holds it now.`, numbers: gain < 0 ? `${-gain} points lost` : '', time: 6000 }
  }
  const declared = news(7, 'declared war on you')
  if (declared) {
    const rival = actor(declared[3]), name = nationName(rival)
    const line = { Rome: 'Rome has decided. It is war.', Egypt: 'Enough words. Egypt is at war with you.', Mongolia: 'No more talk on this grass. It is war.', Greece: 'We have thought it through. It is war.', Norway: 'The talking is done. Take up your shield.', China: 'Our patience has ended. It is war.' }[name]
    if (rival > 0) return { id: 13, owner: rival, symbol: 'capital', headline: `${name} declares war`, sentence: line ? `\u201c${line}\u201d` : '', numbers: '', time: 8000, hex: state.cities.find((c) => c.owner === rival)?.hex ?? state.units.find((u) => u.owner === rival)?.hex, open: openNations }
  }
  const final = game.rules.techs.find((t) => t.victory)?.name
  const space = final && (news(2, final) ?? news(16, ` finishes ${final} in `) ?? news(16, ' left to stop ') ?? news(16, ` to ${final}. Hold `))
  if (space) {
    const [, , , text] = space, owner = Math.max(0, actor(text)), [, headline, sentence] = text.match(/^(.*?)(?:\. |: )(.*)$/)
    const hex = state.nations[owner].studyAt
    return { id: 14, owner, symbol: 'science', headline, sentence, numbers: '', time: 10000, open: openNations, hex: hex >= 0 ? hex : undefined }
  }
  if (wonder) {
    const [, hex, value, text] = wonder
    const { name, victory } = game.rules.buildings[value], owner = actor(text), who = text.split(/ (?:completed|finished|landed) /)[0]
    if (victory) {
      const points = game.rules.tuning.moonPoints + game.rules.tuning.scorePerWonder, left = `${state.turns - state.turn} turns remain`
      const home = state.cities.find((c) => c.owner === 0 && c.built.includes(value))
      return owner === 0 ? { id: 11, owner, symbol: 'science', hex: home?.hex, headline: 'Footsteps on the Moon', sentence: `${home?.name ?? who} sent them. The whole world looked up.`, numbers: `+${points} points \u00b7 ${left}`, time: 10000 }
        : { id: 12, owner: Math.max(0, owner), symbol: 'science', headline: `${who} stands on the Moon`, sentence: 'The whole world looked up, to them.', numbers: `+${points} points for ${owner > 0 ? who : 'them'} \u00b7 ${left}`, time: 6000 }
    }
    if (owner === 0) return { id: 5, owner, symbol: 'culture', hex, headline: name, sentence: `${who} has raised it for all time.`, numbers: [gain > 0 && `+${gain} points`, effect(100 + value)].filter(Boolean).join(' \u00b7 '), time: 8000 }
    const town = before.cities.find((c) => c.owner === 0 && c.item === 100 + value)
    return { id: 6, owner: Math.max(0, owner), symbol: 'culture', hex, headline: `${name} is gone`, sentence: `${who} finished it first.`, numbers: town ? `${town.name} keeps the ${town.stock} production for other work.` : '', time: 6000 }
  }
  const lost = state.news.find(([k]) => k === 5)
  const veteran = lost && before.units.find((u) => u.owner === 0 && u.type === lost[2] && u.level && !state.units.some((o) => o.id === u.id))
  if (veteran) return { id: 7, owner: 0, symbol: game.rules.units[veteran.type].class, hex: lost[1], headline: `Your ${game.rules.units[veteran.type].name} has fallen`, sentence: '', numbers: '', time: 4000 }
  return null
}

const endMoment = () => {
  if (!game.moment) return
  clearInterval(game.ticker)
  game.moment = null
  $('moment').hidden = true
  drawHint()
}

const wake = () => {
  const s = game.state
  game.heard = false
  if (s && localStorage.audio === 'on') sound.start({ seed: s.seed, nation: s.nations[0].type, era: Math.max(0, ...s.techs.map((t) => game.rules.techs[t].era)) })
}

const hear = (state, before) => {
  if (touched) wake()
  for (const [kind, , value, text, cue] of state.news) {
    const deed = kind !== 2 ? null : text.startsWith('You begin ') ? 'space begun' : text.includes(' to stop them') ? 'space rival' : text.startsWith('You were first with') ? 'wonder short' : text.includes(' was first with') ? 'lost' : text.includes('Your work on') ? '' : text.includes(' is stopped: ') ? 'victory near' : null
    const name = deed ?? (cue || kind === 16 ? cue : kind === 0 ? text.startsWith('You') && 'found city' : kind === 2 ? actor(text) === 0 ? game.rules.buildings[value]?.victory ? 'moon landing' : 'wonder' : /Moon/.test(text) ? 'moon' : 'lost' : kind === 6 ? actor(text) === 0 ? 'city taken' : text.includes('your city') && (/capital/.test(text) ? 'capital lost' : 'city lost') : kind === 7 ? /you/i.test(text) && 'war' : kind === 8 ? text.startsWith('Peace') && 'peace' : cues[kind])
    if (name) sound.play(kind === 1 && value >= 100 ? 'built' : name)
    if (kind === 12) sound.play(actor(text) === 0 ? 'city taken' : 'lost')
  }
  if (before?.seed === state.seed && state.cities.some((c) => c.owner === 0 && before.cities.some((o) => o.id === c.id && o.people < c.people))) sound.play('grow')
}

const listen = () => {
  if (!game.world || game.heard || localStorage.audio !== 'on') return
  game.heard = true
  const seen = new Set(), ground = { sea: 0, forest: 0, desert: 0, cold: 0 }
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
    sea: share(ground.sea, 2), forest: share(ground.forest, 3), desert: share(ground.desert, 3), cold: share(ground.cold, 3),
    city: Math.min(1, people / 10), height: Math.max(0, Math.min(1, (seen.size - 60) / 200)),
    war: war ? (game.state.units.some((u) => u.owner !== 0 && seen.has(u.hex)) ? 1 : .4) : 0,
  })
}

const catchUp = async () => {
  if (!game.state || game.busy || game.sim) return
  const state = await request('/game').catch(() => null)
  if (!state || game.busy || game.sim || state.run === game.state.run && state.rev === game.state.rev && !state.news.some(([kind]) => kind === 16)) return
  game.following = true
  if (state.run !== game.state.run) return await adopt(state)
  const before = game.state
  if (game.hand < 0) for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close()
  const free = !game.pair && !pointers.size && performance.now() - game.hand > 5000 && !document.querySelector('dialog[open], #menu:popover-open') && !(game.sel && game.hand >= 0)
  if (free) game.sel = null
  if (state.turn !== before.turn) game.news = []
  receive(state)
  draw()
  if (game.pair && state.turn !== before.turn) sound.play('your turn')
  const was = new Map(before.units.map((u) => [u.id, u]))
  const [event] = [
    ...state.cities.filter((c) => before.cities.find((o) => o.id === c.id)?.owner !== c.owner),
    ...before.units.filter((u) => !state.units.some((o) => o.id === u.id)),
    ...state.units.filter((u) => was.has(u.id) && was.get(u.id).hex !== u.hex).sort((a, b) => a.owner - b.owner),
    ...state.units.filter((u) => !was.has(u.id)),
    ...state.cities.filter((c) => before.cities.some((o) => o.id === c.id && o.people < c.people)),
  ]
  if (free && event && !inSight(event.hex)) game.world.focus(event.hex)
  if (state.ending && !game.ended) {
    game.ended = true
    sound.play(game.state.ending === 2 ? game.state.winner === 0 ? 'space won' : 'space lost' : game.state.winner !== 0 ? 'defeat' : game.state.ending === 1 ? 'domination' : 'victory', game.state.winner)
    openEnd()
  }
}

const adopt = async (state) => {
  Object.assign(game.rules, await request('/rules'))
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close()
  begin(state)
}

const say = async (words, carried) => {
  if (game.sim) return
  const [verb, a] = words
  if (hasEnded(0)) return refuse(`Your turn has ended. Waiting for ${otherName()}.`)
  if (game.busy) {
    if ([verbs.move, verbs.attack, verbs.strike, 'go'].includes(verb)) queue(verb === verbs.strike ? 'city' : 'unit', a, words[2])
    return
  }
  if (verb === verbs.end) sound.play('end turn')
  const held = game.sel, unit = game.state.units.find((u) => u.id === a)
  const picked = game.sel?.kind === 'unit' && game.sel.id === a
  game.busy = true
  game.following = false
  game.error = ''
  game.hover = game.aim = -1
  clearTimeout(game.glide)
  if (!carried) endMoment()
  drawMain()
  try {
    let state = await request('/play', { say: words, run: game.state.run, rev: game.state.rev })
    const stuck = verb === 'go' && words[2] >= 0 && unit.moves > 0 && state.units.find((u) => u.id === a)?.hex === unit.hex
    if (stuck) state = await request('/play', { say: ['go', a, unit.hex], run: state.run, rev: state.rev })
    if (state.run !== game.state.run) {
      await adopt(state)
      game.busy = false
      return drawMain()
    }
    if (verb === verbs.end) game.news = []
    const moved = game.sel !== held
    const woke = verb === verbs.sleep && !!words[2]
    if (woke) game.passed.delete(`stay${a}:${state.turn}`)
    else if ([verbs.skip, verbs.fortify, verbs.sleep].includes(verb)) game.passed.add(`stay${a}:${state.turn}`)
    const lessons = { [verbs.found]: ['found'], [verbs.research]: ['research'], [verbs.produce]: ['build'], go: ['walk'], [verbs.attack]: ['attack'], [verbs.improve]: ['builder', 'resource'], [verbs.buy]: ['buy'], [verbs.border]: ['land'] }
    learn(...lessons[verb] ?? [])
    if (verb === verbs.upgrade && game.sel?.id === a) game.sel.type = state.units.find((u) => u.id === a)?.type
    receive(state)
    if (game.motion) {
      drawLabels()
      game.busy = false
      game.walking = true
      hideHint()
      await game.motion
      game.walking = false
    }
    if (stuck) game.error = 'There is no way there.'
    if (state.refused) game.error = state.refused
    if (game.error) sound.play('refuse')
    const cue = verb === verbs.end ? 'your turn' : verb === verbs.move || verb === 'go' ? 'march' : verb === verbs.goal && game.rules.techs[a]?.victory ? 'space goal' : [verbs.found, verbs.attack, verbs.strike, verbs.war, verbs.peace].includes(verb) ? '' : 'order'
    sound.play(cue)
    const founded = verb === verbs.found && state.cities.find((c) => c.hex === unit.hex)
    if (founded && game.sel === held) game.sel = { kind: 'city', id: founded.id }
    if (verb === verbs.produce) game.full = false
    if (verb === verbs.buy || verb === verbs.buytile) {
      game.bought = state.turn
      game.news = game.news.filter(([kind]) => kind !== 18)
    }
    const done = picked && !(verb === 'go' && !unit.moves) && !state.units.some((u) => u.id === a && idle(u))
    if (done) sound.play('done')
    if (verb === verbs.buytile && !moved) game.sel = { kind: 'city', id: a }
    const steering = moved || game.queued.size || $('research').open
    if (!steering && (done || [verbs.end, verbs.research, verbs.found, verbs.border, verbs.answer].includes(verb))) follow(!carried && verb !== verbs.end, done && (game.world.play ? 400 : 600), done && verb !== verbs.end)
  } catch (error) {
    game.error = error.message
    game.queued.clear()
  }
  game.busy = false
  draw()
  if (game.state.ending && !game.ended) {
    game.ended = true
    sound.play(game.state.ending === 2 ? game.state.winner === 0 ? 'space won' : 'space lost' : game.state.winner !== 0 ? 'defeat' : game.state.ending === 1 ? 'domination' : 'victory', game.state.winner)
    openEnd()
  }
  sendQueued()
}

const queue = (kind, id, hex) => game.queued.set(kind + id, { kind, id, hex })

const sendQueued = () => {
  for (const [key, { kind, id, hex }] of game.queued) {
    if (game.busy) return
    game.queued.delete(key)
    const who = (kind === 'unit' ? game.state.units : game.state.cities).find((x) => x.id === id)
    if (who) order(hex, kind === 'city' ? who : null, kind === 'unit' ? who : null)
  }
}

const begin = (state) => {
  document.body.classList.remove('loading')
  game.world?.stop()
  const canvas = document.createElement('canvas')
  $('world').replaceWith(canvas)
  canvas.id = 'world'
  let spare = 0
  game.colours = [...state.nations.map((n) => n.type < 0 ? spareColours[spare++ % spareColours.length] : fixedColours[game.rules.nations[n.type].name]), raiderColour]
  game.queued.clear()
  Object.assign(game, { tiles: [], sel: null, hover: -1, news: [], error: '', ended: !!state.ending, full: false, allNews: false, way: '', bought: state.turn, log: logged(state.run), passed: new Set(), near: [], warned: new Set() })
  clearTimeout(game.glide)
  for (const { el } of labels.values()) el.remove()
  labels.clear()
  for (const f of floats) f.el.remove()
  floats.clear()
  game.world = createWorld(canvas, { radius: state.radius, seed: state.seed, colours: game.colours, rules: game.rules, onView: () => { game.heard = false; place(); tips.moved(); drawFrame() } })
  receive(state)
  const first = state.units.find((u) => u.owner === 0)
  game.world.jump(first?.hex ?? state.cities.find((c) => c.owner === 0)?.hex ?? state.start, narrow.matches ? 13 : 11)
  const settler = !ownCities().length && ownUnits().find((u) => u.found)
  if (settler && !game.sim) game.sel = { kind: 'unit', id: settler.id, type: settler.type, owner: 0 }
  else if (!game.sim) follow()
  draw()
}

const draw = () => {
  if (game.sel) game.warned.add(`${game.sel.kind}${game.sel.id}:${game.state.turn}`)
  tips.hide()
  drawTop()
  drawSide()
  drawHint()
  drawNews()
  drawMain()
  drawLabels()
  drawHover()
  drawMarks()
  drawMinimap()
  if ($('research').open) drawResearch()
  if ($('nations').open) drawNations()
}

const drawTop = () => {
  const s = game.state
  $('crest').textContent = nationName(0)
  const study = s.studies.find(([t]) => t === s.research)
  const left = s.turns - s.turn
  paint($('stats'), fill('stats', { turn: left > 10 || s.ending ? fill('turn', { turn: s.turn, turns: s.turns }) : fill('turns-left', { left: left > 1 ? left + ' turns left' : left ? '1 turn left' : 'Last turn' }), goldIcon: icon('gold'), gold: s.gold, income: `${s.income < 0 ? '' : '+'}${s.income}`, cultureIcon: icon('culture'), culture: s.culture }))
  const { near, mine } = standings()
  const wars = s.nations.filter((n) => n.war && n.alive).length
  paint($('nations-button'), fill('nations-button', { wars: wars ? fill('wars', { wars }) : '', near: s.ending ? '' : near && fill('near', { mine: mine ? ' mine' : '', near }) }))
  document.body.style.setProperty('--nations', $('nations-button').offsetWidth + 'px')
  paint($('open-research'), fill('research-button', { icon: icon('science'), science: s.science, study: study ? fill('study', { name: game.rules.techs[s.research].name, time: s.science ? inTurns(turnsToLearn(s.research, study[1], study[2])) : '' }) : 'Research' }))
}

const spot = (hex) => [110 + (game.world.X[hex] - game.centre[0]) * game.scale, 75 + (game.world.Z[hex] - game.centre[1]) * game.scale]

const drawMinimap = () => {
  const s = game.state, { X, Z } = game.world
  const colours = { Ocean: '#5d87a8', Coast: '#86adc4', Lake: '#86adc4', Grassland: '#8fa861', Plains: '#c3b56c', Desert: '#e0cb90', Tundra: '#a9a78f', Snow: '#eceae2', Mountains: '#7d7268' }
  const seen = game.tiles.filter(Boolean).map((tile) => tile.hex)
  const xs = seen.map((h) => X[h]), zs = seen.map((h) => Z[h])
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...zs), bottom = Math.max(...zs)
  game.centre = [(left + right) / 2, (top + bottom) / 2]
  game.scale = Math.min(9, 106 / ((right - left) / 2 + 1), 71 / ((bottom - top) / 2 + 1))
  const towns = s.cities.map((c) => [c.hex, c.owner, c.capital])
  const key = `${s.run} ${game.colours} ${game.scale} ${game.centre} ${towns} ${game.tiles.map((t) => t && `${t.hex}.${t.terrain}.${t.owner}`).filter(Boolean)}`
  if (game.chart?.key === key) return
  const ratio = devicePixelRatio, sheet = document.createElement('canvas')
  sheet.width = 220 * ratio
  sheet.height = 150 * ratio
  const pen = sheet.getContext('2d')
  pen.scale(ratio, ratio)
  const dot = (hex, size, colour) => {
    pen.fillStyle = colour
    pen.beginPath()
    pen.arc(...spot(hex), size, 0, Math.PI * 2)
    pen.fill()
  }
  for (const t of game.tiles.filter(Boolean)) {
    dot(t.hex, game.scale * 1.05, colours[game.rules.terrains[t.terrain].name])
    if (t.owner < 0) continue
    pen.globalAlpha = .5
    dot(t.hex, game.scale * 1.05, css(game.colours[t.owner]))
    pen.globalAlpha = 1
  }
  for (const [hex, owner, capital] of towns) {
    if (capital) dot(hex, 6, '#2a2119')
    dot(hex, capital ? 4.5 : 4, '#faf6ec')
    dot(hex, 3, css(game.colours[owner]))
  }
  game.chart = { key, sheet }
  drawFrame()
}

const drawFrame = () => {
  const map = $('minimap'), ratio = devicePixelRatio
  if (!game.chart) return
  const corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => {
    for (let reach = 1; reach > 0; reach -= .1) {
      const hex = game.world.pick(innerWidth * (.5 + (x - .5) * reach), innerHeight * (.5 + (y - .5) * reach))
      if (hex >= 0) return spot(hex).map(Math.round)
    }
  }).filter(Boolean)
  const view = `${game.chart.key} ${corners}`
  if (map.view === view) return
  map.view = view
  map.width = 220 * ratio
  map.height = 150 * ratio
  map.style.maxWidth = '220px'
  const pen = map.getContext('2d')
  pen.drawImage(game.chart.sheet, 0, 0)
  pen.scale(ratio, ratio)
  pen.strokeStyle = '#f4eddf'
  pen.lineWidth = 1.5
  pen.beginPath()
  for (const corner of corners) pen.lineTo(...corner)
  pen.closePath()
  pen.stroke()
}

const follow = (stay, wait, on) => {
  const step = nextStep()
  const other = !step.sel && on && ownUnits().find(idle)
  const sel = other ? { kind: 'unit', id: other.id, type: other.type, owner: 0 } : step.sel, hex = other ? other.hex : step.hex
  if (!sel) return
  const take = () => {
    game.sel = sel
    game.full = false
  }
  clearTimeout(game.glide)
  const seen = !(hex >= 0) || inSight(hex)
  if (seen && !wait) return take()
  if (!seen && stay) return
  game.glide = setTimeout(() => {
    take()
    if (!seen) {
      game.glided = performance.now()
      game.world.focus(hex)
    }
    draw()
  }, seen ? wait : 800)
}

const inSight = (hex) => {
  const [x, y, depth] = game.world.place(hex)
  return depth > 0 && $('map').contains(document.elementFromPoint(x, y))
}

const drawSide = () => {
  const unit = selectedUnit(), city = selectedCity()
  const tile = game.sel?.kind === 'tile' && game.tiles[game.sel.hex]
  const html = ['pick', 'offer', 'land', 'spend'].includes(game.sel?.kind) ? askPanel() : game.sel?.kind === 'research' ? fill('research-panel', { head: fill('head', { title: 'Research' }), rows: game.state.studies.map(([t, cost, progress]) => techRow(t, `${cost} science${game.state.science && turnsToLearn(t, cost, progress) <= Math.min(200, game.state.turns - game.state.turn) ? ', ' + inTurns(turnsToLearn(t, cost, progress)) : ''}`, true)).join('') }) : unit ? unitPanel(unit) : city ? cityPanel(city) : tile ? fill('tile-panel', { head: fill('head', { title: 'Tile' }), tile: tileText(tile) }) : ''
  document.body.classList.toggle('selected', !!html)
  $('side').hidden = !html
  $('side').classList.toggle('city', city?.owner === 0)
  $('side').classList.toggle('full', city?.owner === 0 && game.full)
  const key = game.sel ? game.sel.kind + (game.sel.id ?? game.sel.hex) : ''
  const fresh = $('side').key !== key
  paint($('side'), html)
  if (!fine.matches && window.CloseWatcher && !!html !== !!game.watcher) {
    if (html) {
      game.watcher = new CloseWatcher()
      game.watcher.onclose = () => {
        game.watcher = null
        leave()
        drawSide()
      }
    } else {
      game.watcher.destroy()
      game.watcher = null
    }
  }
  if (fresh) {
    $('side').key = key
    $('side').querySelector('.scroll')?.scrollTo(0, 0)
  }
}

const meter = (value, of) => fill('meter', { share: Math.max(0, Math.min(100, value / of * 100)) })

const factLine = (facts) => fill('facts', { list: facts.map(([name, value]) => fill('fact', { name, value })).join('') })

const panelHead = (owner, symbol, title, under) => fill('owner-head', { nation: nationStyle(owner), icon: icon(symbol), title, extra: '', under })

const spendPanel = () => {
  const s = game.state
  const rows = ownCities().flatMap((c) => [
    s.tilePrice !== undefined && (c.buyable.length || s.tilePrice > s.gold) && { act: 'spendland', b: c.id, price: s.tilePrice, can: s.tilePrice <= s.gold, text: `${c.name}: buy land (${s.tilePrice} gold)` },
    c.item >= 0 && !(c.item >= 100 && game.rules.buildings[c.item - 100].wonder) && { act: 'finish', b: c.id, price: c.price, can: c.buy, text: c.item < 100 ? `${c.name}: buy ${itemName(c.item)}, moves next turn (${c.price} gold)` : `${c.name}: finish ${itemName(c.item)} now (${c.price} gold)` },
  ]).filter(Boolean).sort((a, b) => a.price - b.price)
  const list = rows.map((r) => fill(r.can ? 'spend' : 'spend-off', { act: r.act, b: r.b, text: r.text, note: r.can ? '' : fill('answer-note', { text: r.price > s.gold ? `${r.price - s.gold} more gold` : 'Not possible this turn' }) }))
  return fill('ask-panel', { head: fill('head', { title: 'Spend your gold' }), text: rows.length ? `You have ${s.gold} gold.` : 'Nothing to buy yet.', rows: list.join('') })
}

const askPanel = () => {
  const { kind, id } = game.sel
  if (kind === 'spend') return spendPanel()
  const city = kind !== 'pick' && ownCities().find((c) => c.id === id)
  const pick = kind === 'pick' && game.state.picks[id]
  const study = game.state.studies.find(([t]) => t === game.state.research)
  const named = game.state.nations[pick?.nation]?.type >= 0 && nationName(pick.nation)
  const title = pick ? { village: 'Village', camp: 'Raider camp', promise: 'Your promise' }[pick.kind] ?? (named || 'Travellers') : city.name
  const notes = { nation: [`You see their capital. No war from them until turn ${game.state.turn + 30}.`, 'You learn no more for now.'] }[pick?.kind]
  const text = pick ? pick.text : kind === 'offer' ? `${city.name} can take more land. Choose a tile.` : `${game.state.tilePrice} gold each. Choose a tile.`
  const rows = pick ? pick.options.map((o, k) => fill('answer', { pick: pick.id ?? id, option: k, name: o.name, suggested: o.suggested ? fill('suggested') : '', note: pick.kind === 'village' ? fill('answer-note', { text: o.science && study ? `Counts towards ${game.rules.techs[study[0]].name}` : 'Yours at once' }) : o.note ?? notes?.[k] ? fill('answer-note', { text: o.note ?? notes[k] }) : '' }))
    : city[kind === 'offer' ? 'offer' : 'buyable'].filter((hex) => game.tiles[hex]).map((hex) => fill('offered-tile', { act: kind === 'offer' ? 'border' : 'buytile', hex, verb: kind === 'offer' ? 'Take' : 'Buy', name: tileName(game.tiles[hex]), yields: yields(game.tiles[hex].yields) }))
  return fill('ask-panel', { head: fill('head', { title }), text, rows: rows.join('') })
}

const tileName = (t) => {
  const r = game.rules
  return [r.terrains[t.terrain].name + (t.hills ? ' hills' : ''), t.feature && r.features[t.feature].name, t.river >= 0 && 'River', t.resource >= 0 && r.resources[t.resource].name, t.improvement >= 0 && r.improvements[t.improvement].name].filter(Boolean).join(', ')
}

const pending = () => [
  ...ownCities().filter((c) => c.offer?.length).map((c) => ({ key: `offer${c.id}:${c.offer}`, label: 'Choose a tile', sel: { kind: 'offer', id: c.id }, hex: c.hex })),
  ...(game.state.picks ?? []).map((p, id) => ({ key: `pick${p.kind}:${p.nation ?? ''}:${p.hex}`, label: { village: 'Choose a gift', camp: 'Choose a reward', promise: 'Choose a promise' }[p.kind] ?? `Answer ${game.state.nations[p.nation]?.type >= 0 ? nationName(p.nation) : 'the travellers'}`, sel: { kind: 'pick', id, hex: p.hex, of: p.kind }, hex: p.hex })),
].filter((p) => !game.passed.has(p.key))

const unitPanel = (u) => {
  const kind = game.rules.units[u.type]
  const head = panelHead(u.owner, kind.name === 'Settler' ? 'settler' : kind.class, kind.name)
  const facts = [['Health', u.health + '\u2009/\u2009100']]
  if (u.owner === 0) facts.unshift(['Moves', `${u.moves}\u2009/\u2009${kind.move}`])
  if (kind.strength) facts.push(['Strength', kind.strength])
  if (kind.ranged) facts.push(['Ranged', `${kind.ranged}, range ${kind.range}`])
  if (kind.class !== 'civil' && u.level) facts.push(['Level', u.level])
  if (u.owner === 0 && kind.name === 'Builder') facts.push(['Charges', u.charges])
  const table = factLine(facts) + meter(u.health, 100)
  if (u.owner !== 0) return fill('unit-other', { head, nation: u.owner === game.state.nations.length ? 'Raiders belong to no nation and attack anyone they meet.' : nationName(u.owner), table })
  if (game.state.ending) return fill('unit-over', { head, table })
  const mine = game.rules.nations[game.state.nations[0].type].name
  const better = game.rules.units.find((x) => x.nation === mine && x.replaces === kind.upgrade)?.name ?? kind.upgrade
  const orders = []
  const state = unitState(u)
  const blocked = kind.name === 'Settler' && !u.found ? unsettled(u) : ''
  if (kind.name === 'Settler' && u.moves) orders.push(u.found ? fill('order', { verb: 'found', label: 'Found city' }) : fill('order-found-off', { why: blocked }))
  const site = u.owner === 0 ? cityPlace(u) : -1
  if (site >= 0) {
    const turns = turnsAlong(u, route(u.hex, site))
    orders.push(fill('order-on', { verb: 'goto', sign: 'goto', b: site, label: `Go to a city place, ${turns ? inTurns(turns) : 'this turn'}` }))
  }
  for (const i of u.improve ?? []) orders.push(fill('order-on', { verb: 'improve', sign: 'improve', b: i, label: `Build ${game.rules.improvements[i].name.toLowerCase()} ${yields(game.rules.improvements[i].yield)}` }))
  if (u.upgrade) orders.push(fill('order', { verb: 'upgrade', label: `Upgrade to ${better} (${u.upgrade} gold)` }))
  if (kind.class !== 'civil' && state !== 'rest') orders.push(fill('order', { verb: 'fortify', label: 'Fortify' }))
  if (u.asleep || u.canSleep) orders.push(fill('order-on', { verb: 'sleep', sign: u.asleep ? 'wake' : u.health < 100 ? 'heal' : 'sleep', b: u.asleep ? 1 : 0, label: u.asleep ? 'Wake' : u.health < 100 ? 'Heal' : 'Sleep' }))
  if (u.exploring !== undefined && kind.class !== 'civil') orders.push(u.exploring ? fill('order-on', { verb: 'sleep', sign: 'stop', b: 1, label: 'Stop' }) : fill('order', { verb: 'explore', label: 'Explore' }))
  if (idle(u)) orders.push(fill('order', { verb: 'skip', label: 'Skip turn' }))
  if (kind.name !== 'Settler' || ownCities().length) orders.push(fill('disband'))
  const way = u.goal >= 0 ? turnsAlong(u, route(u.hex, u.goal)) : 0
  const stopped = { enemy: 'It stopped: it saw an enemy.', healed: 'It is healthy again.', explored: 'It has explored all it can reach.' }[u.woke]
  const press = fine.matches ? 'Right-click' : 'Tap'
  const word = u.targets?.length ? goodTarget(u) >= 0 ? `${press} a red tile to attack.` : 'An attack from here would go badly.' : kind.name === 'Builder' && !u.improve?.length && u.moves ? idleBuilder(u.hex) : goldDots(u).length ? `${press} a tile with a gold dot.` : u.moves && u.reach?.length ? fine.matches ? 'Right-click a tile to move.' : 'Tap a tile twice to move.' : ''
  const hint = u.targets?.length ? `${stopped ? `${stopped} ` : ''}${word}` : stopped || word
  const text = {
    can: hint,
    half: hint,
    done: u.moves ? 'Skipped, but it can still be moved.' : '',
    rest: 'Move it or give it an order to wake it.',
    asleep: u.health < 100 ? 'It wakes when healthy.' : 'Wakes for new work or a near enemy.',
    explore: 'Stops when it sees an enemy.',
    travel: `${u.moves ? 'To the marked tile' : 'Moves next turn'}, ${arrival(way)}. Any other order cancels it.`,
  }[state]
  const note = fill('unit-state', { state, word: unitWord(u), text, mark: fill('mark-' + state, { place: 'vertical-align:-2px' }) })
  return fill('unit-panel', { head, table, note, found: blocked && fill('small', { text: site >= 0 || u.goal >= 0 || !barsCity(u.hex) ? blocked : `${blocked} No free place known. Send a scout to find one.` }), orders: orders.join('') })
}

const buildSites = () => {
  const r = game.rules
  return game.tiles.flatMap((t) => {
    if (t?.owner !== 0 || water.includes(t.terrain) || game.state.cities.some((c) => c.hex === t.hex)) return []
    const ground = r.terrains[t.terrain].name
    const flat = !t.hills && !t.feature && (['Grassland', 'Plains'].includes(ground) || ground === 'Desert' && t.river >= 0)
    const wanted = t.resource >= 0 ? r.resources[t.resource].improvement : t.hills && !t.feature ? 'Mine' : r.features[t.feature]?.name === 'Forest' ? 'Lumber Mill' : flat && 'Farm'
    const which = r.improvements.findIndex((i) => i.name === wanted)
    if (which < 0 || t.improvement === which) return []
    const tech = r.techs.findIndex((x) => x.name === r.improvements[which].tech)
    return [{ hex: t.hex, name: wanted, tech: r.techs[tech], known: game.state.techs.includes(tech) }]
  })
}

const idleBuilder = (hex) => {
  const sites = buildSites(), ready = sites.filter((x) => x.known)
  const here = sites.find((x) => x.hex === hex && !x.known)
  if (here) return `A ${here.name} can be built here once you know ${here.tech.name}.${ready.length ? ` Or ${fine.matches ? 'right-click' : 'tap'} a tile with a gold dot.` : ''}`
  if (ready.length) return `Nothing to build on this tile. ${fine.matches ? 'Right-click' : 'Tap'} a tile with a gold dot.`
  const next = sites.sort((a, b) => a.tech.cost - b.tech.cost)[0]
  return next ? `Nothing to build yet: ${next.tech.name} lets you build a ${next.name}.` : 'Nothing left to build in your land. New land brings new work.'
}

const freeTiles = (unit) => game.tiles.filter((t) => t && !water.includes(t.terrain) && gap(unit.hex, t.hex) < 7 && !barsCity(t.hex))

const cityPlace = (u) => {
  if (game.rules.units[u.type].name !== 'Settler' || u.found || u.goal >= 0 || !barsCity(u.hex)) return -1
  if (u.site !== undefined) return u.site
  const taken = new Set([...game.state.units, ...game.state.cities].filter((x) => x.owner !== 0).map((x) => x.hex))
  const foes = game.state.units.filter(hostile)
  const cost = new Map([[u.hex, 0]]), open = [u.hex]
  let best = -1, value = -Infinity
  while (open.length) {
    const at = open.sort((a, b) => cost.get(a) - cost.get(b)).shift()
    const round = neighbours(at)
    const worth = [at, ...round].reduce((sum, h) => sum + (game.tiles[h] ? game.tiles[h].yields[0] * 2 + game.tiles[h].yields[1] + game.tiles[h].yields[2] / 2 : 0), 0)
      + (game.tiles[at]?.river >= 0 || round.some((h) => [1, 2].includes(game.tiles[h]?.terrain)) ? 8 : 0) - cost.get(at) * 3
    if (worth > value && at !== u.hex && !barsCity(at) && !round.some((h) => game.tiles[h]?.owner > 0) && !foes.some((f) => gap(f.hex, at) < 3.6)) [best, value] = [at, worth]
    for (const hex of round) {
      if (!game.tiles[hex] || water.includes(game.tiles[hex].terrain) || taken.has(hex)) continue
      const next = cost.get(at) + stepCost(hex)
      if (next >= (cost.get(hex) ?? Infinity)) continue
      cost.set(hex, next)
      open.push(hex)
    }
  }
  return u.site = best
}

const barsCity = (hex) => {
  const owner = game.tiles[hex]?.owner
  if (owner > 0) return `This land belongs to ${nationName(owner)}.`
  const town = game.state.cities.find((c) => gap(c.hex, hex) < 1.75 * (game.rules.tuning.cityDistance - .7))
  return town ? `Too close to ${town.name}: a city needs ${game.rules.tuning.cityDistance - 1} tiles between.` : ''
}

const unsettled = (u) => barsCity(u.hex) || (u.moves ? 'Too close to a city you have not seen.' : 'No moves left this turn. It can found next turn.')

const growth = (c) => c.surplus > 0 ? `Grows in ${inTurns(turnsFor(c.need - c.food, c.surplus))}${c.housing - c.people <= 1 ? '. Little room: growing slowly.' : ''}` : c.surplus < 0 ? 'Starving' : c.people >= c.housing ? 'No room to grow. A Granary or an Aqueduct makes room.' : 'No spare food. A farm would help.'

const effect = (item) => {
  if (item < 100) {
    const u = game.rules.units[item]
    if (u.name === 'Settler') return 'Founds a new city. Needs 2 citizens.'
    if (u.name === 'Builder') return 'Builds improvements on your tiles.'
    const role = { scout: 'Fast explorer', melee: 'Melee', spear: 'Good against mounted', mounted: 'Mounted', ranged: 'Ranged', siege: 'Good against cities' }[u.class]
    return `${role}, strength ${u.strength}${u.ranged ? `, ranged ${u.ranged}` : ''}, ${u.move} moves`
  }
  const b = game.rules.buildings[item - 100]
  const parts = []
  if (b.victory && game.rules.tuning.moonPoints) parts.push(`+${game.rules.tuning.moonPoints + game.rules.tuning.scorePerWonder} points`)
  b.yield?.forEach((v, i) => v && parts.push(`+${v} ${yieldNames[i]}`))
  b.percent?.forEach((v, i) => v && parts.push(`+${v}% ${yieldNames[i]}`))
  if (b.housing) parts.push(`+${b.housing} housing`)
  if (b.defence) parts.push(`+${b.defence} city defence, the city can strike`)
  if (b.level) parts.push(`new units start at level ${b.level}`)
  if (b.waterFood) parts.push(`+${b.waterFood} food on water tiles`)
  if (b.builderCharges) parts.push(`builders work ${b.builderCharges} more tile`)
  if (b.growth) parts.push(`cities grow ${b.growth}% faster`)
  if (b.homeDefence) parts.push(`+${b.homeDefence} defence in your land`)
  if (b.upkeep) parts.push(`costs ${b.upkeep} gold per turn`)
  return parts.join(', ')
}

const cityPanel = (c) => {
  const facts = [['Citizens', c.owner === 0 ? `${c.people}\u2009/\u2009${c.housing}` : c.people], ['Defence', c.power]]
  if (c.owner !== 0 || c.health < game.rules.tuning.cityHealth) facts.push(['Health', `${c.health}\u2009/\u2009${game.rules.tuning.cityHealth}`])
  if (c.owner !== 0) return fill('city-other', { head: panelHead(c.owner, 'city', c.name), nation: nationName(c.owner), facts: factLine(facts) })
  const prod = c.yield[1], rate = c.rate ?? prod
  const launch = c.item >= 100 && game.rules.buildings[c.item - 100].victory && game.rules.tuning.launchTurns
  const wonder = c.item >= 100 && game.rules.buildings[c.item - 100].wonder
  const current = c.item < 0 ? fill('now-empty') : fill('now', { name: itemName(c.item), stock: c.stock, cost: c.cost, time: inTurns(turnsFor(c.cost - c.stock, rate)), meter: meter(c.stock, c.cost),
    refusal: c.buy || wonder ? '' : fill('small', { text: c.price > game.state.gold ? `Buying needs ${c.price - game.state.gold} more gold` : 'Not possible this turn' }),
    launch: launch ? fill('small', { text: `This work cannot be rushed: at least ${launch} turns.` }) : '', buy: wonder ? '' : fill(c.buy ? 'buy' : 'buy-off', { price: c.price, ready: c.item < 100 ? ', moves next turn' : '' }) })
  const settler = game.rules.units.findIndex((u) => u.name === 'Settler')
  const row = (i, note, off) => fill(off ? 'produce-off' : 'produce', { item: i, chosen: String(i === c.item), name: itemName(i), note, effect: effect(i) })
  const groups = [['Units', (i) => i < 100], ['Buildings', (i) => i >= 100 && !game.rules.buildings[i - 100].wonder], ['Wonders', (i) => i >= 100 && game.rules.buildings[i - 100].wonder]]
  const list = groups.map(([title, fits]) => {
    const rows = c.options.filter(([i]) => fits(i)).map(([i, cost]) => row(i, inTurns(turnsFor(cost - c.stock, prod))))
    if (title === 'Units' && c.people < 2) rows.push(row(settler, 'needs 2 citizens', true))
    return rows.length ? fill('group', { title, rows: rows.join('') }) : ''
  }).join('')
  const focus = fill('foot', { buttons: ['Balanced', ...yieldNames].map((name, i) => fill('focus', { i: i - 1, b: i, chosen: String(i === c.focus), name, face: i ? icon(name) : name })).join('') })
  const numbers = fill('yields', { list: yields(c.yield, true) })
  const land = game.state.ending || game.state.tilePrice === undefined ? '' : fill(c.buyable.length ? 'land' : 'land-off', { offer: c.offer.length ? fill('offer-button') : '', price: game.state.tilePrice, refusal: c.tileRefusal })
  const about = `${land}${game.state.ending ? '' : fill('growth', { growth: growth(c), food: c.food, need: c.need })}${factLine(facts)}${c.strikes.length ? fill('order-line', { text: `City can strike: ${fine.matches ? 'right-click' : 'tap'} a red tile.` }) : ''}`
  const built = c.built.length ? fill('small', { text: `Built: ${c.built.map((b) => game.rules.buildings[b].name).join(', ')}` }) : ''
  const head = panelHead(c.owner, 'city', c.name, narrow.matches ? numbers : '')
  if (!narrow.matches) return fill('city-wide', { head, numbers, about, current, list, built, focus })
  return fill('city-sheet', { grip: fill('grip', { label: game.full ? 'Show less' : 'Show more' }), head, current, list, about, built, focus })
}

const tileText = (t) => {
  const r = game.rules
  const site = t.site ? t.site === 1 ? ', Village' : ', Raider camp' : ''
  return fill('tile', { name: tileName(t), site, yields: fill('yields', { list: yields(t.yields) }), owner: t.owner < 0 ? 'Unclaimed' : 'Owned by ' + (t.owner === 0 ? 'you' : nationName(t.owner)), sight: t.visible ? '' : ', out of sight' })
}

const levelsUp = (u, hex) => {
  const town = game.state.cities.some((c) => c.hex === hex && c.owner)
  const foe = game.state.units.find((x) => x.hex === hex && x.owner && game.rules.units[x.type].class !== 'civil')
  const [, dealt] = u.targets.find(([h]) => h === hex)
  const gain = town ? 4 : Math.floor(dealt * .85) >= foe?.health ? 10 : 5
  const { level1 = 15, level2 = 45, level3 = 90 } = game.rules.tuning
  return u.level < 3 && u.xp + gain >= [level1, level2, level3][u.level]
}

const forecast = (hex) => {
  const unit = selectedUnit()
  const hit = unit?.targets?.find(([h]) => h === hex)
  if (hit) return fill('fight', { text: `Attack: you deal ${hit[1]}, take ${hit[2]}${levelsUp(unit, hex) ? '. A new level heals 25.' : ''}` })
  return selectedCity()?.strikes?.includes(hex) ? fill('fight', { text: 'City strike' }) : ''
}

const drawHover = () => {
  const t = game.tiles[game.hover]
  const aimed = game.aim >= 0 && game.aim === game.hover
  $('hover').hidden = !t || game.armed !== game.hover && !aimed
  if (!t) return
  const fight = forecast(game.hover)
  const keys = aimed ? fill('small', { text: fight ? 'Enter attacks. M picks the next target, Esc stops.' : `${wayTo(game.hover) || 'Arrows choose a tile.'} Esc stops.` }) : ''
  const armed = game.armed === game.hover
  const unit = selectedUnit(), goal = armed && !fight && unit ? goalOf(unit, game.hover) : -1
  const again = goal < 0 ? 'Tap again to attack.' : `Tap again to go: ${arrival(turnsAlong(unit, route(unit.hex, goal)))}.`
  paint($('hover'), fight + tileText(t) + (armed ? fill('again', { text: again }) : keys))
}

const drawHint = () => {
  const el = $('hint'), now = performance.now()
  if (game.sim || !game.state) return hideHint()
  const unit = selectedUnit(), city = selectedCity()
  const mine = unit?.owner === 0 ? game.rules.units[unit.type] : null
  const list = city?.owner === 0 && !!city.options.length && !!document.querySelector('#side [data-act=produce]')
  const nearest = (hexes) => hexes.toSorted((a, b) => gap(a, unit.hex) - gap(b, unit.hex)).find(spotOf)
  const inView = (site) => game.tiles.find((t) => t?.visible && site(t.site) && spotOf(t.hex))?.hex
  const rows = {
    found: ['Your first city becomes your capital.', () => !ownCities().length && mine?.name === 'Settler' && (narrow.matches ? '#main' : '#side [data-verb=found]')],
    danger: ['A soldier inside the city helps defend it.', () => {
      const { X, Z } = game.world
      const foes = game.state.units.filter(hostile), soldiers = ownUnits().filter((u) => game.rules.units[u.type].class !== 'civil')
      const town = ownCities().find((c) => foes.some((u) => Math.hypot(X[u.hex] - X[c.hex], Z[u.hex] - Z[c.hex]) < 8) && !soldiers.some((u) => u.hex === c.hex))
      return town && `[data-key="c${town.id}"]`
    }],
    attack: [fine.matches ? 'Right-click the red tile to attack.' : 'Tap the red tile to attack.', () => mine && unit.moves > 0 && goodTarget(unit)],
    research: ['Technologies open new units, buildings and land work.', () => $('research').open ? '#research .node[data-state=open]' : game.sel?.kind === 'research' && '#side [data-act=study]'],
    build: ['Your city makes one thing at a time.', () => list && city.item < 0 && '#side [data-act=produce]'],
    walk: [fine.matches ? 'Right-click a tile in reach and it walks there.' : 'Tap a tile twice to walk there.', () => mine && mine.class !== 'civil' && unit.moves > 0 && unit.goal < 0 && `[data-key="u${unit.id}"]`],
    village: ['The first to walk in gets a gift.', () => inView((site) => site === 1)],
    camp: ['Raiders come from here. Clear it for gold.', () => inView((site) => site > 1)],
    builder: ['Walk here to improve this tile.', () => mine?.name === 'Builder' && unit.moves > 0 && !unit.improve?.length && nearest(buildSites().filter((x) => x.known).map((x) => x.hex))],
    resource: ['A Builder on this tile makes its resource yours.', () => {
      if (mine?.name !== 'Builder') return
      const wanted = (t) => game.rules.improvements.findIndex((i) => i.name === game.rules.resources[t.resource].improvement)
      const known = (name) => game.state.techs.includes(game.rules.techs.findIndex((t) => t.name === name))
      return nearest(game.tiles.filter((t) => t?.owner === 0 && t.resource >= 0 && !game.state.cities.some((c) => c.hex === t.hex) && t.improvement !== wanted(t) && known(game.rules.improvements[wanted(t)]?.tech)).map((t) => t.hex))
    }],
    escort: ['Take a soldier along. Alone it can be captured.', () => mine?.name === 'Settler' && ownCities().length && `[data-key="u${unit.id}"]`],
    wonder: ['Only one nation can finish each wonder.', () => {
      const item = list && city.options.find(([i]) => i >= 100 && game.rules.buildings[i - 100].wonder)?.[0]
      return item && `#side [data-act=produce][data-b="${item}"]`
    }],
    buy: ['Gold finishes this at once.', () => city?.owner === 0 && '#side [data-act=buy]:not(:disabled)'],
    land: ['Pick the tile your city takes next.', () => game.sel?.kind === 'offer' && ownCities().find((c) => c.id === game.sel.id)?.offer?.find(spotOf)],
    veteran: ['A veteran fights better than a new unit.', () => mine && unit.level > 0 && '#side .state'],
  }
  const blocked = localStorage.hintsOff === '1' || game.state.ending || game.moment || game.busy || game.walking || game.error || document.querySelector($('research').open ? '#new[open]' : 'dialog[open], #menu:popover-open')
  let hint = game.hint, at = null, spent = 0
  if (!blocked && hint) {
    spent = el.matches('[data-over]') ? 0 : Math.min(500, now - hint.last)
    hint.left -= spent
    at = rows[hint.id][1]()
    if (hint.left <= 0 || !spotOf(at) || $('research').open && hint.id !== 'research') hint = game.hint = null
  }
  if (!blocked && !hint) {
    const seen = JSON.parse(localStorage.hints ?? '[]')
    const id = Object.keys(rows).find((key) => !seen.includes(key) && (!$('research').open || key === 'research') && spotOf(at = rows[key][1]()))
    if (id) {
      hint = game.hint = { id, left: 3000 + 300 * rows[id][0].split(' ').length }
    }
  }
  if (blocked || !hint) return hideHint()
  hint.last = now
  paint(el, fill('hint', { text: fine.matches ? rows[hint.id][0] : rows[hint.id][0].replace('Right-click', 'Tap') }))
  el.hidden = false
  if (!el.matches(':popover-open')) el.showPopover()
  const spot = spotOf(at), box = typeof at === 'string' && document.querySelector(at), panel = box && box.closest('#side')?.getBoundingClientRect()
  const w = el.offsetWidth, h = el.offsetHeight, wide = document.documentElement.clientWidth, around = panel || spot
  const taken = [...document.querySelectorAll($('research').open ? '#research > header, #tree-eras' : '#labels > [data-key], #minimap, #main, #side, #status, nav, #crest, #news, #still, #hover, #open-research, #nations-button')].filter((e) => e !== box && e.checkVisibility({ visibilityProperty: true })).map((e) => e.getBoundingClientRect()).filter((r) => r.width)
  const mid = (spot.left + spot.right - w) / 2, level = Math.max(8, Math.min(innerHeight - h - 8, (spot.top + spot.bottom - h) / 2))
  const [side, left, top] = [
    ...panel ? [['right', panel.right + 10, level]] : [],
    ...[mid, spot.left - 16, spot.right + 16 - w].flatMap((x) => [['above', x, around.top - h - 10], ['below', x, around.bottom + 10]]).map(([where, x, y]) => [where, Math.max(8, Math.min(wide - w - 8, x)), y]),
    ['right', around.right + 10, level], ['left', around.left - w - 10, level],
  ].find(([, x, y]) => x >= 8 && x + w <= wide - 8 && y >= 8 && y + h <= innerHeight - 8 && !taken.some((r) => x < r.right && x + w > r.left && y < r.bottom && y + h > r.top)) ?? []
  if (!side) {
    hint.left += spent
    return hideHint()
  }
  if (hint.left < 1000 + 300 * rows[hint.id][0].split(' ').length + 1000) learn(hint.id)
  el.dataset.side = side
  el.style.left = `${Math.round(left)}px`
  el.style.setProperty('--at', `${Math.max(14, Math.min(w - 14, (spot.left + spot.right) / 2 - left))}px`)
  el.style.top = `${Math.round(top)}px`
  el.toggleAttribute('data-over', !!game.pointer && game.pointer[0] >= left && game.pointer[0] <= left + w && game.pointer[1] >= top && game.pointer[1] <= top + h)
}

const hideHint = () => {
  $('hint').hidden = true
  if ($('hint').matches(':popover-open')) $('hint').hidePopover()
}

const learn = (...ids) => localStorage.hints = JSON.stringify([...new Set([...JSON.parse(localStorage.hints ?? '[]'), ...ids])])

const spotOf = (at) => {
  if (typeof at === 'string') {
    const el = document.querySelector(at), box = el?.getBoundingClientRect()
    return box?.width && !el.closest('[hidden]') && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth && (!el.closest('#side') || el.contains(document.elementFromPoint((box.left + box.right) / 2, (box.top + box.bottom) / 2))) ? box : null
  }
  if (typeof at !== 'number') return null
  const [x, y, depth] = game.world.place(at, .2)
  return depth > 0 && x > 0 && x < innerWidth && y > 0 && y < innerHeight && $('map').contains(document.elementFromPoint(x, y)) ? { left: x - 14, right: x + 14, top: y - 14, bottom: y + 14 } : null
}

const drawNews = () => {
  const offers = game.state.nations.flatMap((n, i) => n.offered && n.alive ? [[19, -4, 0, `${nationName(i)} offers peace.`]] : [])
  const sorted = [...game.error ? [[16, -1, 0, game.error]] : [], ...offers, ...game.news.toSorted((a, b) => bad(b) - bad(a))]
  const list = sorted.map((entry) => fill(entry[1] === -1 ? 'news-line-off' : 'news-line', { mark: bad(entry) ? 'class="bad"' : [2, 6].includes(entry[0]) && actor(entry[3]) >= 0 ? `class="by" ${nationStyle(actor(entry[3]))}` : '', act: entry[4] === 'gold' ? 'spend' : { 17: 'deeds', 18: 'spend', 19: 'nations' }[entry[0]] ?? 'news', hex: entry[1], text: entry[3] }))
  if (list.length > 1) list.push(fill('news-more', { label: game.allNews ? 'Show one line' : 'Show all news', face: game.allNews ? 'Less' : '+' + (list.length - 1) }))
  $('news').hidden = !list.length
  $('news').classList.toggle('open', game.allNews)
  $('news').classList.toggle('urgent', !!sorted.length && (bad(sorted[0]) || !!offers.length))
  paint($('news'), list.join(''))
}

const press = () => {
  if (!game.sim && !game.busy && performance.now() - game.since > 300) (pairWait() ?? nextStep()).run()
}

const hostile = (u) => u.owner !== 0 && game.rules.units[u.type].class !== 'civil' && (u.owner === game.state.nations.length || game.state.nations[u.owner].war)

const threatened = () => {
  const foes = game.state.units.filter(hostile)
  const close = (hex) => foes.some((f) => gap(f.hex, hex) < 3.6)
  return [
    ...ownCities().filter((c) => c.health < game.rules.tuning.cityHealth && close(c.hex)).map((c) => ({ key: `city${c.id}`, label: `${c.name} under attack`, sel: { kind: 'city', id: c.id }, hex: c.hex })),
    ...ownUnits().filter((u) => u.moves > 0 && u.goal < 0 && (game.rules.units[u.type].class === 'civil' && !ownCities().some((c) => c.hex === u.hex) || u.health < 50) && close(u.hex)).map((u) => ({ key: `unit${u.id}`, label: `${game.rules.units[u.type].name} in danger`, sel: { kind: 'unit', id: u.id, type: u.type, owner: 0 }, hex: u.hex })),
  ].filter((d) => !game.warned.has(`${d.key}:${game.state.turn}`))
}

const pressing = (u) => game.rules.units[u.type].class === 'civil' && (u.canSleep || !ownCities().some((c) => c.hex === u.hex)) || u.targets?.length

const nextIdle = () => {
  const waiting = ownUnits().filter(idle)
  const next = waiting[(waiting.findIndex((u) => u.id === selectedUnit()?.id) + 1) % waiting.length]
  if (next) choose({ kind: 'unit', id: next.id, type: next.type, owner: 0 }, next.hex)
}

const nextStep = () => {
  const s = game.state
  if (s.ending) return { label: 'Show result', run: openEnd }
  const alarm = threatened()[0]
  if (alarm) return { label: alarm.label, sel: alarm.sel, hex: alarm.hex, run: () => choose(alarm.sel, alarm.hex) }
  const settler = !ownCities().length && ownUnits().find((u) => u.found)
  if (settler) return {
    label: 'Found city',
    run: () => say([verbs.found, settler.id, 0]),
  }
  if (s.research < 0 && s.studies.length) return { label: 'Choose research', sel: { kind: 'research' }, run: () => openResearch() }
  const city = ownCities().find((c) => c.item < 0 && c.options.length)
  if (city) return { label: 'Choose production', sel: { kind: 'city', id: city.id }, hex: city.hex, run: () => choose({ kind: 'city', id: city.id }, city.hex) }
  const ask = pending()[0]
  if (ask) return { label: ask.label, sel: ask.sel, hex: ask.hex, run: () => choose(ask.sel, ask.hex) }
  const rank = (u) => u.health < 60 ? 0 : game.rules.units[u.type].class === 'scout' ? 1 : 2
  const waiting = ownUnits().filter((u) => idle(u) && pressing(u)).sort((a, b) => rank(a) - rank(b))
  const unit = waiting.find((u) => u.id === selectedUnit()?.id) ?? waiting[0]
  if (unit) {
    const sel = { kind: 'unit', id: unit.id, type: unit.type, owner: 0 }
    const kind = game.rules.units[unit.type]
    if (unit.id !== selectedUnit()?.id) return { label: unit.improve?.length || !['civil', 'scout'].includes(kind.class) ? 'Unit needs orders' : unit.found ? 'Settle or move' : cityPlace(unit) >= 0 ? 'Go to a city place' : `Move ${kind.name}`, sel, hex: unit.hex, run: () => choose(sel, unit.hex) }
    if (unit.found) return { label: 'Found city', sel, hex: unit.hex, run: () => say([verbs.found, unit.id, 0]) }
    const site = cityPlace(unit)
    if (site >= 0) return { label: 'Go to a city place', sel, hex: unit.hex, run: () => say(['go', unit.id, site]) }
    return { label: 'Skip turn', sel, hex: unit.hex, run: () => say([verbs.skip, unit.id, 0]) }
  }
  return { label: 'End turn', run: () => say([verbs.end, 0, 0]) }
}

const otherName = () => game.rules.nations[game.pair.nations[1 - game.pair.me]]?.name ?? 'the other player'

const hasEnded = (other) => !!game.pair?.ended?.includes(other ? 1 - game.pair.me : game.pair.me)

const partner = () => {
  const nation = game.rules.nations[game.pair.nations[1 - game.pair.me]]?.name
  return nation ? `the ${nation} player` : 'the other player'
}

const pairWait = () => {
  if (game.pair?.phase === 'joining') return { label: 'Waiting for player', run: () => $('pair').showModal() }
  if (hasEnded(0)) return { label: 'Take back', next: `Waiting for ${otherName()}`, run: () => pairAsk({ do: 'takeback' }) }
}

const pairing = (pair) => {
  if (JSON.stringify(pair) === JSON.stringify(game.pair)) return
  const before = game.pair
  game.pair = pair
  const calls = pair?.ask && !before?.ask || pair?.error && !before?.error || pair?.phase === 'joining' && before?.phase !== 'joining'
  if (before && (!pair || pair.phase === 'playing' && before.phase !== 'playing')) $('pair').close()
  else if (pair) {
    drawPair()
    if (calls && !document.querySelector('dialog[open]')) $('pair').showModal()
  }
  if (game.state) drawMain()
  if ($('home').open) drawHome()
}

const drawPair = () => {
  const { phase, error, ask, asked, here = [], levels = {}, name, code, open, down } = game.pair
  $('pair-enter').hidden = phase !== 'lobby' || !!error || !!ask || !!asked || !!open
  if (!error && (phase === 'playing' || phase === 'lost')) return
  $('pair-title').textContent = 'Play together'
  const person = (id) => here.find((p) => p.id === id)?.name ?? 'the other player'
  const wish = pairWish()
  const option = (chosen) => (text, i) => `<option value="${i}"${i === chosen ? ' selected' : ''}>${text}</option>`
  const views = {
    failed: () => fill('pair-failed', { text: error }),
    asking: () => fill('pair-asking', { name: ask.name, id: ask.id, level: levelNames[ask.level ?? 1] }),
    asked: () => fill('pair-asked', { name: person(asked) }),
    lobby: () => fill('pair-lobby', {
      nations: game.rules.nations.map((n) => n.name).map(option(wish.nation)).join(''),
      text: game.rules.nations[wish.nation].text,
      worlds: game.rules.worlds.map((w) => w.name).map(option(wish.world)).join(''),
      levels: levelNames.map(option(wish.level)).reverse().join(''),
      list: here.length ? here.map((p) => fill(p.open ? 'pair-open' : 'pair-person', { ...p, level: levelNames[levels[p.id]] ?? '' })).join('') : down ? fill('pair-down') : open ? '' : fill('pair-empty'),
      name,
      create: open && code ? fill('pair-created', { code }) : fill('pair-create'),
    }),
    joining: () => fill('pair-joining'),
  }
  paint($('pair-view'), views[error ? 'failed' : ask ? 'asking' : asked ? 'asked' : phase]())
}

const pairWish = () => {
  const nation = +(localStorage.pairNation ||= Math.floor(Math.random() * game.rules.nations.length))
  return { nation, world: +(localStorage.pairWorld ?? 0), level: +(localStorage.level ?? 1), of: game.rules.nations.length }
}

const pairAsk = async (body) => {
  game.asks++
  try {
    const { pair } = await request('/pair', { ...body, wish: pairWish() })
    game.asks++
    pairing(pair)
  } catch (error) {
    $('pair-enter').hidden = true
    paint($('pair-view'), fill('pair-failed', { text: error.message }))
    if (!$('pair').open) $('pair').showModal()
  }
}

const note = (text) => {
  game.news.push([0, -1, 0, text])
  $('saves').close()
  drawNews()
}

const drawMain = () => {
  if (game.sim) return
  $('main').disabled = false
  document.body.classList.toggle('busy', game.busy)
  if (game.busy) {
    game.slow ||= setTimeout(() => {
      $('main').setAttribute('aria-disabled', true)
      paint($('main'), 'Working...')
    }, 1000)
    return
  }
  clearTimeout(game.slow)
  game.slow = 0
  $('main').setAttribute('aria-disabled', false)
  const wait = pairWait()
  const label = (wait ?? nextStep()).label
  const next = label === 'End turn' && game.state.turn < game.state.turns && coming().rows[0]
  const count = !game.state.ending && !wait && label !== 'End turn' && waitingCount()
  $('main').style.setProperty('--waiting', count || 0)
  if (game.dial?.turn !== game.state.turn || count > game.dial.most) game.dial = { turn: game.state.turn, most: count || 0 }
  $('main').style.setProperty('--share', game.dial.most ? (count || 0) / game.dial.most : 0)
  const counted = count ? fill('main-count', { label, count }) : label
  const html = wait?.next ? fill('main-next', wait) : hasEnded(1) && !hasEnded(0) ? fill('main-next', { label: counted, next: `${otherName()} has ended the turn` }) : next ? fill('main-next', { label, next: `${next[2]} in ${inTurns(next[1])}` }) : counted
  if ($('main').shown !== html) game.since = performance.now()
  paint($('main'), html)
  const still = label === 'End turn' && !game.state.ending && !hasEnded(0) ? ownUnits().filter(idle).length : 0
  $('still').hidden = !still
  $('still').textContent = `${still} can still move`
}

const waitingCount = () => (game.state.research < 0 && game.state.studies.length ? 1 : 0)
  + ownCities().filter((c) => c.item < 0 && c.options.length).length
  + pending().length
  + ownUnits().filter(idle).length

const coming = () => {
  const s = game.state, cities = ownCities()
  const study = s.studies.find(([t]) => t === s.research)
  const rows = [
    ...cities.filter((c) => c.item >= 0).map((c) => [itemName(c.item), turnsFor(c.cost - c.stock, c.rate ?? c.yield[1]), cities.length > 1 ? `${c.name}: ${itemName(c.item)}` : itemName(c.item)]),
    ...study ? [[game.rules.techs[s.research].name, turnsToLearn(s.research, study[1], study[2]), game.rules.techs[s.research].name]] : [],
    ...cities.filter((c) => c.nextTile > 0).map((c) => [`${c.name} takes new land`, c.nextTile, `${c.name} takes new land`]),
    ...cities.filter((c) => c.surplus > 0).map((c) => [`${c.name} grows`, turnsFor(c.need - c.food, c.surplus), `${c.name} grows`]),
  ].filter(([, turns]) => turns).sort((a, b) => a[1] - b[1])
  const deed = (s.ambitions ?? []).filter((a) => a.holder < 0).sort((a, b) => b.own / b.target - a.own / a.target)[0]
  const rival = s.nations.map((n, i) => i).filter((i) => i && s.nations[i].score >= 0 && s.nations[i].alive).sort((a, b) => s.nations[b].score - s.nations[a].score)[0]
  const gap = rival ? s.nations[rival].score - s.nations[0].score : 0
  return {
    rows,
    notes: [deed && `${deed.name}: ${deed.own} of ${deed.target}`, rival && (gap > 0 ? `${nationName(rival)} leads you by ${gap} points` : gap ? `You lead by ${-gap} points` : `Level with ${nationName(rival)} on score`)].filter(Boolean),
  }
}

const drawMarks = () => {
  const flags = new Map()
  const add = (h, f) => h >= 0 && flags.set(h, (flags.get(h) ?? 0) | f)
  const unit = selectedUnit(), city = selectedCity()
  if (unit) {
    for (const h of unit.reach ?? []) add(h, 1)
    for (const [h] of unit.targets ?? []) add(h, 2)
    add(unit.hex, 4)
    if (unit.goal >= 0) add(unit.goal, 4)
    for (const h of goldDots(unit)) add(h, 36)
  }
  if (city) {
    for (const h of city.worked ?? []) add(h, 16)
    for (const h of city.strikes ?? []) add(h, 2)
    add(city.hex, 4)
  }
  if (game.sel?.kind === 'tile' || game.sel?.kind === 'pick') add(game.sel.hex, 4)
  if (game.sel?.kind === 'offer' || game.sel?.kind === 'land') {
    const town = ownCities().find((c) => c.id === game.sel.id)
    for (const h of town[game.sel.kind === 'offer' ? 'offer' : 'buyable']) add(h, 64)
  }
  add(game.hover, game.aim < 0 ? 8 : 12)
  game.world.mark(flags)
}

const label = (key, hex, up, cls, html, at) => {
  let item = labels.get(key)
  if (!item) {
    item = { el: document.createElement('div') }
    $('labels').append(item.el)
    labels.set(key, item)
  }
  Object.assign(item, { hex, up, dx: 0, order: undefined, under: false, live: true }, at)
  item.el.dataset.key = key
  if (item.el.className !== cls) item.el.className = cls
  paint(item.el, html)
}

const drawLabels = () => {
  for (const item of labels.values()) item.live = false
  const cityHexes = new Set(game.state.cities.map((c) => c.hex))
  const units = game.state.units.toSorted((a, b) => !!a.owner - !!b.owner || a.id - b.id)
  const foes = game.state.units.filter(hostile)
  const inside = Map.groupBy(units.filter((u) => cityHexes.has(u.hex)), (u) => u.hex)
  for (const [order, u] of units.entries()) {
    const kind = game.rules.units[u.type], row = inside.get(u.hex)
    const picked = game.sel?.kind === 'unit' && game.sel.id === u.id
    label('u' + u.id, u.hex, row ? 1 : .55, `badge${picked ? ' picked' : ''}${u.owner === 0 && !idle(u) ? ' spent' : ''}${u.owner === 0 && (kind.class === 'civil' || u.health < 50) && foes.some((f) => gap(f.hex, u.hex) < 3.6) ? ' danger' : ''}`, fill('badge', { title: `${nationName(u.owner)} ${kind.name}`, mark: u.owner === 0 && !game.state.ending ? fill('mark-' + unitState(u), { place: 'position:absolute;right:-7px;top:-7px' }) : '', nation: nationStyle(u.owner), icon: icon(kind.name === 'Settler' ? 'settler' : kind.class), meter: meter(u.health, 100) }), row ? { under: true, dx: (row.indexOf(u) - (row.length - 1) / 2) * spacing } : { order })
  }
  for (const c of game.state.cities) label('c' + c.id, c.hex, 1, 'banner', fill('banner', { nation: nationStyle(c.owner), people: c.people, name: c.name, capital: c.capital ? icon('capital') : '', meter: c.health < game.rules.tuning.cityHealth ? meter(c.health, game.rules.tuning.cityHealth) : '' }))
  for (const [key, item] of labels) if (!item.live) {
    item.el.remove()
    labels.delete(key)
  }
  plot()
  place()
}

const neighbours = (hex) => game.near[hex] ??= [...game.world.X.keys()].filter((h) => h !== hex && gap(h, hex) < 1.8)

const stepCost = (hex) => {
  const t = game.tiles[hex]
  return t && (t.hills || t.feature > 0 && t.feature < 4) ? 2 : 1
}

const foeAt = (hex) => {
  const town = game.state.cities.find((c) => c.hex === hex)
  return town && town.owner !== 0 ? town.owner : game.state.units.find((u) => u.hex === hex && u.owner !== 0)?.owner
}

const goalOf = (unit, hex) => {
  const tile = game.tiles[hex], foe = foeAt(hex)
  if (!tile || hex === unit.hex) return -1
  if (foe === undefined) return water.includes(tile.terrain) ? -1 : hex
  const open = game.rules.units[unit.type].class !== 'civil' && (foe === game.state.nations.length || game.state.nations[foe].war)
  return open ? freeNextTo(hex, unit.hex)?.hex ?? -1 : -1
}

const turnsAlong = (unit, path) => {
  const move = game.rules.units[unit.type].move
  let turns = unit.moves ? 0 : 1, left = unit.moves || move
  for (const hex of path.slice(1)) {
    if (!left) {
      turns++
      left = move
    }
    left = Math.max(0, left - stepCost(hex))
  }
  return turns
}

const arrival = (turns) => turns ? `arrives in ${inTurns(turns)}` : 'arrives this turn'

const wayTo = (hex) => {
  const unit = selectedUnit()
  if (unit?.owner !== 0 || game.state.ending || unit.targets?.some(([h]) => h === hex)) return ''
  const goal = goalOf(unit, hex)
  const path = goal < 0 ? [] : route(unit.hex, goal)
  if (path.length < 2) return ''
  return `${game.aim >= 0 ? 'Enter' : fine.matches ? 'Right-click' : 'Tap'} to move: ${arrival(turnsAlong(unit, path))}.`
}

const plot = () => {
  const unit = selectedUnit()
  game.route = []
  if (unit?.owner !== 0 || game.state.ending || unit.targets?.some(([h]) => h === game.hover)) return
  const aimed = (fine.matches || game.aim >= 0 || game.armed === game.hover) && game.hover >= 0 ? goalOf(unit, game.hover) : -1
  const to = aimed >= 0 ? aimed : unit.goal >= 0 ? unit.goal : cityPlace(unit)
  if (to >= 0) game.route = route(unit.hex, to)
}

const trace = () => $('route').firstElementChild.setAttribute('points', game.route.map((h) => game.world.place(h, .15)).filter(([, , depth]) => depth > 0).map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(' '))

const route = (from, to) => {
  const barred = new Set([...game.state.units, ...game.state.cities].filter((x) => x.owner !== 0).map((x) => x.hex))
  const back = new Map(), cost = new Map([[from, 0]]), open = [from]
  while (open.length) {
    const at = open.sort((a, b) => cost.get(a) - cost.get(b)).shift()
    if (at === to) break
    for (const hex of neighbours(at)) {
      if (water.includes(game.tiles[hex]?.terrain) || hex !== to && barred.has(hex)) continue
      const next = cost.get(at) + stepCost(hex)
      if (next >= (cost.get(hex) ?? Infinity)) continue
      cost.set(hex, next)
      back.set(hex, at)
      open.push(hex)
    }
  }
  const path = [to]
  while (path[0] !== from) path.unshift(back.get(path[0]) ?? from)
  return path
}

const place = () => {
  const width = innerWidth, height = innerHeight
  const taken = [], free = []
  const put = (item, x, y) => item.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, ${item.under ? '1px' : '-100%'})`
  for (const item of [...labels.values(), ...floats]) {
    const [x, y, depth] = game.world.place(item.hex, item.up)
    const shown = depth > 0 && x > -80 && x < width + 80 && y > -40 && y < height + 60
    item.el.style.display = shown ? '' : 'none'
    if (!shown) continue
    if (item.to !== undefined) {
      const [tx, ty] = game.world.place(item.to, item.up), dx = tx - x, dy = ty - y
      item.el.style.width = `${Math.round(Math.hypot(dx, dy) * .64)}px`
      item.el.style.transform = `translate(${Math.round(x + dx * .18)}px, ${Math.round(y + dy * .18)}px) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`
      continue
    }
    if (item.live) item.el.style.opacity = game.world.fighting?.(item.hex) ? .2 : ''
    if (item.order !== undefined) free.push([item, x, y])
    else {
      put(item, x + item.dx, y)
      if (item.under) taken.push([x + item.dx, y + 20])
    }
  }
  for (const [item, x, y] of free.sort(([a], [b]) => a.order - b.order)) {
    let at = x
    const middle = y - 23
    for (let hit; hit = taken.find(([tx, ty]) => Math.hypot(tx - at, ty - middle) < spacing - .5);) at = hit[0] + Math.sqrt(spacing ** 2 - (hit[1] - middle) ** 2)
    taken.push([at, middle])
    put(item, at, y)
  }
  trace()
}

const float = (hex, value, other) => {
  const el = document.createElement('div')
  el.className = 'damage'
  el.innerHTML = fill('damage', { value })
  $('labels').append(el)
  const dx = other >= 0 ? game.world.place(hex)[0] >= game.world.place(other)[0] ? 44 : -44 : 0
  const item = { el, hex, up: .9, dx }
  floats.add(item)
  place()
  el.firstChild.animate(still.matches ? [{ opacity: 1 }, { opacity: 1 }] : [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-28px)', opacity: 0 }], { duration: 1800, easing: 'ease-in' }).onfinish = () => {
    el.remove()
    floats.delete(item)
  }
}

const strike = (from, to, owner) => {
  const el = document.createElement('div')
  el.className = 'strike'
  el.style.setProperty('--nation', css(game.colours[owner]))
  el.innerHTML = fill('strike')
  $('labels').append(el)
  const item = { el, hex: from, to, up: .35 }
  floats.add(item)
  place()
  el.firstChild.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 1200 }).onfinish = () => {
    el.remove()
    floats.delete(item)
  }
}

const leave = () => {
  if (game.moment) return endMoment()
  if (game.allNews) {
    game.allNews = false
    return drawNews()
  }
  if (game.armed >= 0) {
    game.armed = game.hover = -1
    drawHover()
    drawMarks()
    plot()
    return trace()
  }
  if (game.full) {
    game.full = false
    return drawSide()
  }
  if (game.sel) choose(game.back, -1)
}

const choose = (sel, hex) => {
  if (sel) sound.play('select')
  const left = pending().find((p) => p.sel.kind === game.sel?.kind && p.sel.id === game.sel.id)
  if (left && (sel?.kind !== left.sel.kind || sel.id !== left.sel.id)) game.passed.add(left.key)
  clearTimeout(game.glide)
  game.full = false
  game.back = ['offer', 'land', 'spend', 'pick'].includes(sel?.kind) ? game.sel : null
  game.sel = sel
  game.armed = game.aim = -1
  game.error = ''
  if (hex >= 0) game.world.focus(hex)
  draw()
  if (offered().length) showOffered()
}

const offered = () => ['offer', 'land'].includes(game.sel?.kind) && ownCities().find((c) => c.id === game.sel.id)?.[game.sel.kind === 'offer' ? 'offer' : 'buyable'] || []

const showOffered = () => {
  const { X, Z } = game.world, tiles = offered()
  const mean = (at) => tiles.reduce((sum, h) => sum + at[h], 0) / tiles.length
  const x = mean(X), z = mean(Z), spread = Math.max(...tiles.map((h) => Math.hypot(X[h] - x, Z[h] - z)))
  const middle = tiles.reduce((best, h) => Math.hypot(X[h] - x, Z[h] - z) < Math.hypot(X[best] - x, Z[best] - z) ? h : best)
  const side = $('side'), sheet = side.offsetWidth > innerWidth * .8
  game.world.focus(middle, Math.min(22, Math.max(11, 7 + spread * 4)), sheet ? 0 : (side.offsetLeft + side.offsetWidth) / 2, sheet ? (side.offsetTop + 60 - innerHeight) / 2 : 0)
}

const select = (hex, key) => {
  if (hex < 0) return choose(null, -1)
  const here = [
    ...game.state.units.filter((u) => u.hex === hex).map((u) => ({ kind: 'unit', id: u.id, type: u.type, owner: u.owner })),
    ...game.state.cities.filter((c) => c.hex === hex).map((c) => ({ kind: 'city', id: c.id, owner: c.owner })),
  ].sort((a, b) => !!a.owner - !!b.owner)
  const at = here.findIndex((s) => s.kind === game.sel?.kind && s.id === game.sel.id)
  const hit = key && here.findIndex((s) => s.kind[0] === key[0] && s.id === +key.slice(1))
  const next = key ? hit !== at && here[hit] : here[at + 1]
  if (next) return choose(next, -1)
  if (offered().includes(hex)) return say([game.sel.kind === 'offer' ? verbs.border : verbs.buytile, game.sel.id, hex])
  if (game.sel) return leave()
  choose(game.tiles[hex] ? { kind: 'tile', hex } : null, -1)
}

const order = (hex, city = selectedCity(), unit = selectedUnit()) => {
  if (game.state.ending || hex < 0) return
  if (game.busy) {
    if (city?.strikes?.includes(hex)) queue('city', city.id, hex)
    else if (unit?.owner === 0 && hex !== unit.hex) queue('unit', unit.id, hex)
    return
  }
  if (city?.strikes?.includes(hex)) return say([verbs.strike, city.id, hex])
  if (!unit && (city || game.sel?.kind === 'tile')) return refuse('Select a unit to move it.')
  if (unit?.owner !== 0 || hex === unit.hex) return
  if (unit.targets?.some(([h]) => h === hex)) return say([verbs.attack, unit.id, hex])
  if (unit.reach?.includes(hex)) return say([verbs.move, unit.id, hex])
  const tile = game.tiles[hex], kind = game.rules.units[unit.type]
  if (!tile) return refuse('You have not seen that tile yet.')
  const units = game.state.units.filter((u) => u.hex === hex)
  const foe = foeAt(hex)
  if (foe !== undefined) {
    if (kind.class === 'civil') return refuse(`A ${kind.name} cannot attack.`)
    if (foe < game.state.nations.length && !game.state.nations[foe].war) return refuse(`You are at peace with ${nationName(foe)}.`)
    if (gap(unit.hex, hex) < 1.8) return refuse(unit.moves ? 'This unit cannot attack that now.' : 'No moves left this turn.')
    const goal = freeNextTo(hex, unit.hex)
    return goal ? say(['go', unit.id, goal.hex]) : refuse('No free tile next to it.')
  }
  if (water.includes(tile.terrain)) return refuse(game.rules.terrains[tile.terrain].name === 'Mountains' ? 'Units cannot cross mountains.' : 'Units cannot cross water.')
  if (gap(unit.hex, hex) < 1.8 && units.some((u) => (game.rules.units[u.type].class === 'civil') === (kind.class === 'civil'))) return refuse('Another of your units stands there.')
  say(['go', unit.id, hex])
}

const refuse = (why) => {
  sound.play('refuse')
  game.error = why
  drawNews()
}

const gap = (a, b) => {
  const { X, Z } = game.world
  return Math.hypot(X[a] - X[b], Z[a] - Z[b])
}

const freeNextTo = (hex, from) => game.tiles
  .filter((t) => t && t.hex !== hex && gap(t.hex, hex) < 1.8 && !water.includes(t.terrain) && !game.state.units.some((u) => u.hex === t.hex) && !game.state.cities.some((c) => c.hex === t.hex))
  .sort((a, b) => gap(a.hex, from) - gap(b.hex, from))[0]

const tap = (hex, key) => {
  if (hex < 0) return choose(null, -1)
  const unit = selectedUnit(), city = selectedCity()
  const known = game.tiles[hex]
  const target = unit?.targets?.some(([h]) => h === hex), strike = city?.strikes?.includes(hex)
  const arm = (words) => {
    if (game.armed === hex) {
      game.hover = -1
      return say(words)
    }
    game.armed = game.hover = hex
    drawHover()
    drawMarks()
    plot()
    trace()
  }
  if (target || strike) return arm(target ? [verbs.attack, unit.id, hex] : [verbs.strike, city.id, hex])
  if (!key && offered().includes(hex)) return arm([game.sel.kind === 'offer' ? verbs.border : verbs.buytile, game.sel.id, hex])
  const units = game.state.units.filter((u) => u.hex === hex)
  const town = game.state.cities.find((c) => c.hex === hex)
  if (key) {
    if (game.sel?.kind[0] === key[0] && game.sel.id === +key.slice(1)) return leave()
    const id = +key.slice(1)
    const u = key[0] === 'u' && game.state.units.find((x) => x.id === id)
    return choose(u ? { kind: 'unit', id, type: u.type, owner: u.owner } : { kind: 'city', id }, -1)
  }
  if (unit?.owner === 0 && unit.reach?.includes(hex)) return arm([verbs.move, unit.id, hex])
  const here = [...units.filter((u) => u.owner === 0).map((u) => ({ kind: 'unit', id: u.id, type: u.type, owner: 0 })), ...town?.owner === 0 ? [{ kind: 'city', id: town.id }] : []]
  if (here.length) {
    const next = here[here.findIndex((s) => s.kind === game.sel?.kind && s.id === game.sel.id) + 1]
    return next ? choose(next, -1) : leave()
  }
  const foe = foeAt(hex)
  if (unit?.owner === 0 && foe !== undefined && game.rules.units[unit.type].class !== 'civil' && (foe === game.state.nations.length || game.state.nations[foe].war)) {
    const goal = freeNextTo(hex, unit.hex)
    if (goal && gap(unit.hex, hex) > 1.8) return arm(['go', unit.id, goal.hex])
  }
  if (unit?.owner === 0 && known && !units.length && !town && !water.includes(known.terrain) && hex !== unit.hex) return arm(['go', unit.id, hex])
  if (game.sel) return leave()
  choose(known ? { kind: 'tile', hex } : null, -1)
}

const marked = (hex) => {
  const unit = selectedUnit()
  if (selectedCity()?.strikes?.includes(hex)) return true
  if (unit?.owner !== 0 || game.state.units.some((u) => u.hex === hex && !u.owner) || ownCities().some((c) => c.hex === hex)) return false
  return !!unit.reach?.includes(hex) || !!unit.targets?.some(([h]) => h === hex) || goldDots(unit).includes(hex)
}

const goldDots = (unit) => {
  const { name } = game.rules.units[unit.type]
  if (unit.owner === 0 && !unit.found && name === 'Settler') return freeTiles(unit).map((t) => t.hex)
  return unit.owner === 0 && !unit.improve?.length && name === 'Builder' ? buildSites().filter((x) => x.known).map((x) => x.hex) : []
}

const unlocks = (name) => {
  const r = game.rules, mine = r.nations[game.state.nations[0].type].name
  const units = r.units.filter((u) => u.tech === name && (!u.nation || u.nation === mine) && !r.units.some((o) => o.nation === mine && o.replaces === u.name))
  return [
    ...units.map((u) => u.name),
    ...r.buildings.filter((b) => b.tech === name).map((b) => b.name + (b.wonder ? ' (wonder)' : '')),
    ...r.improvements.filter((i) => i.tech === name).map((i) => i.name),
    ...r.improvements.filter((i) => i.better === name).map((i) => 'better ' + i.name.toLowerCase()),
  ].join(', ') || noUnlocks
}

const techRow = (t, note, open) => fill(open ? 'tech' : 'tech-off', { tech: t, chosen: String(t === game.state.research), name: game.rules.techs[t].name, note, unlocks: unlocks(game.rules.techs[t].name) })

const openResearch = () => {
  $('tree-find').value = ''
  $('research').showModal()
  drawResearch()
  actions.studying()
}

const markEra = () => {
  const tree = $('tree'), nav = $('tree-eras'), bands = [...tree.querySelectorAll('.band')]
  const end = tree.scrollTop + tree.clientHeight >= tree.scrollHeight - 2
  const band = end ? bands.at(-1) : bands.findLast((b) => b.offsetTop <= tree.scrollTop + 60) ?? bands[0]
  for (const chip of nav.children) {
    const on = chip.dataset.b === band?.dataset.era
    if (on && chip.ariaPressed !== 'true') nav.scrollLeft = chip.offsetLeft - nav.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2
    chip.ariaPressed = String(on)
  }
}

$('tree').addEventListener('scroll', markEra, { passive: true })
$('tree-find').addEventListener('input', () => findTech()[0]?.scrollIntoView({ block: 'center' }))
$('tree-find').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return
  const hits = findTech(), next = hits.find((node) => node.offsetTop > $('tree').scrollTop + $('tree').clientHeight / 2) ?? hits[0]
  next?.scrollIntoView({ block: 'center' })
})

const needsOf = (t) => game.rules.techs[t].needs.map((name) => game.rules.techs.findIndex((x) => x.name === name))

const layTree = (width) => {
  const techs = game.rules.techs, phone = width <= 700
  const per = phone || width < 900 ? 3 : width < 1100 ? 4 : 5, card = phone ? { w: width < 380 ? 100 : 108, h: 126 } : { w: 208, h: 76 }
  const gap = phone ? 10 : 28, lane = phone ? 4 : 10, rise = phone ? 40 : 48, head = phone ? 34 : 40, edge = phone ? 6 : 16
  const depth = []
  const deep = (t) => depth[t] ??= Math.max(0, ...needsOf(t).map((n) => deep(n) + 1))
  const rows = [], rowOf = []
  const settle = (t, from) => {
    let row = Math.max(from, ...needsOf(t).map((n) => rowOf[n] + 1))
    while (rows[row]?.length >= per) row++
    ;(rows[row] ??= []).push({ t, up: [], down: [] })
    rowOf[t] = row
  }
  const order = techs.map((_, t) => t).sort((a, b) => !!techs[a].victory - !!techs[b].victory || techs[a].era - techs[b].era || deep(a) - deep(b))
  let era = -1, floor = 0
  for (const t of order) {
    if (techs[t].victory) floor = rows.length
    else if (techs[t].era !== era) floor = rows.length
    era = techs[t].era
    settle(t, floor)
  }
  const eraOfRow = rows.map((row) => techs[row[0].t].era)
  const nodes = []
  for (const row of rows) for (const item of row) nodes[item.t] = item
  const chains = order.flatMap((to) => needsOf(to).map((from) => {
    const chain = [nodes[from]]
    for (let r = rowOf[from] + 1; r < rowOf[to]; r++) {
      const item = { up: [], down: [] }
      rows[r].push(item)
      chain.push(item)
    }
    chain.push(nodes[to])
    chain.forEach((item, i) => {
      if (!i) return
      item.up.push(chain[i - 1])
      chain[i - 1].down.push(item)
    })
    return { from, to, chain }
  }))
  const place = (row) => row.forEach((item, i) => item.at = i)
  const crossings = (r) => {
    const links = []
    for (const item of rows[r] ?? []) for (const above of item.up) links.push([above.at, item.at])
    let count = 0
    for (let i = 0; i < links.length; i++) for (let k = i + 1; k < links.length; k++) if ((links[i][0] - links[k][0]) * (links[i][1] - links[k][1]) < 0) count++
    return count
  }
  let seed = 7
  const random = () => (seed = seed * 48271 % 2147483647) / 2147483647
  const sweep = (row, side) => {
    const want = new Map(row.map((item) => [item, item[side].length ? item[side].reduce((sum, n) => sum + n.at, 0) / item[side].length : item.at]))
    row.sort((a, b) => want.get(a) - want.get(b))
    place(row)
  }
  let best = Infinity, kept
  rows.forEach(place)
  for (let attempt = 0; attempt < 80 && best; attempt++) {
    if (attempt) for (const row of rows) {
      for (let i = row.length - 1; i > 0; i--) {
        const k = Math.floor(random() * (i + 1))
        ;[row[i], row[k]] = [row[k], row[i]]
      }
      place(row)
    }
    for (let pass = 0; pass < 6; pass++) {
      for (let r = 1; r < rows.length; r++) sweep(rows[r], 'up')
      for (let r = rows.length - 2; r >= 0; r--) sweep(rows[r], 'down')
    }
    for (let better = true; better;) {
      better = false
      rows.forEach((row, r) => {
        for (let i = 0; i + 1 < row.length; i++) {
          const swap = () => {
            ;[row[i], row[i + 1]] = [row[i + 1], row[i]]
            place(row)
          }
          const before = crossings(r) + crossings(r + 1)
          swap()
          if (crossings(r) + crossings(r + 1) < before) better = true
          else swap()
        }
      })
    }
    const total = rows.reduce((sum, _, r) => sum + crossings(r), 0)
    if (total < best) [best, kept] = [total, rows.map((row) => [...row])]
  }
  const bands = []
  let y = 0
  const final = order.find((t) => techs[t].victory)
  for (const [r, row] of kept.entries()) {
    const large = final !== undefined && row.includes(nodes[final])
    if (large) y += rise / 2
    if (!r || eraOfRow[r] !== eraOfRow[r - 1]) {
      bands.push({ era: eraOfRow[r], top: y })
      y += head
    }
    for (const item of row) Object.assign(item, { y, w: item.t === undefined ? lane : card.w, h: card.h })
    if (large) Object.assign(nodes[final], { w: phone ? width - 40 : 520, h: phone ? 116 : 132 })
    const between = row.slice(1).map((item, i) => item.t !== undefined && row[i].t !== undefined ? gap : gap / 2)
    const solid = row.reduce((sum, item) => sum + item.w, 0), loose = between.reduce((sum, v) => sum + v, 0)
    const squeeze = Math.min(1, Math.max(0, width - 2 * edge - solid) / (loose || 1))
    row.apart = row.slice(1).map((item, i) => (item.w + row[i].w) / 2 + between[i] * squeeze)
    let x = (width - solid - loose * squeeze) / 2
    row.forEach((item, i) => {
      item.x = x + item.w / 2
      x += item.w + (between[i] ?? 0) * squeeze
    })
    y += (large ? nodes[final].h : card.h) + rise
  }
  for (let pass = 0; pass < 8; pass++) {
    for (const row of pass % 2 ? [...kept].reverse() : kept) {
      const want = row.map((item) => {
        const near = pass % 2 ? item.down : item.up
        return near.length ? near.reduce((sum, n) => sum + n.x, 0) / near.length : item.x
      })
      row.forEach((item, i) => item.x = Math.max(want[i], i ? row[i - 1].x + row.apart[i - 1] : edge + item.w / 2))
      for (let i = row.length - 1; i >= 0; i--) row[i].x = Math.min(row[i].x, i + 1 < row.length ? row[i + 1].x - row.apart[i] : width - edge - row[i].w / 2)
    }
  }
  const curve = (x, from, to, end) => `C${x} ${(from + to) / 2} ${end} ${(from + to) / 2} ${end} ${to}`
  const edges = chains.map(({ from, to, chain }) => {
    let x = chain[0].x, at = chain[0].y + chain[0].h, d = `M${x} ${at}`
    for (const item of chain.slice(1)) {
      d += curve(x, at, item.y, item.x)
      if (item.t === undefined) d += `V${item.y + item.h}`
      x = item.x
      at = item.y + item.h
    }
    return { from, to, d }
  })
  return { width, height: y, edges, nodes, bands: bands.map((b, i) => ({ ...b, height: (bands[i + 1]?.top ?? y) - b.top })), final, crossings: best }
}

const turnsToLearn = (t, cost, progress) => {
  const s = game.state, { turns } = game.rules.techs[t]
  if (!turns) return turnsFor(cost - progress - s.stored, s.science)
  return t === s.research ? s.nations[0].study : turnsFor(cost - progress, Math.min(s.science, Math.floor(cost / turns)))
}

const goalPath = (goal) => {
  const path = new Set()
  const need = (t) => {
    if (t === undefined || game.state.techs.includes(t) || path.has(t)) return
    path.add(t)
    needsOf(t).forEach(need)
  }
  need(goal)
  return path
}

const drawResearch = () => {
  const s = game.state
  const width = narrow.matches ? $('tree').clientWidth : Math.min(1200, $('tree').clientWidth)
  if (game.tree?.width !== width || game.tree.rules !== game.rules.techs) game.tree = { ...layTree(width), rules: game.rules.techs }
  const { edges, nodes, bands, height, final } = game.tree
  const open = new Map(s.studies.map(([t, cost, progress]) => [t, [cost, progress]]))
  const known = new Set(s.techs)
  const goal = s.goal >= 0 ? s.goal : s.research
  const path = goalPath(goal < 0 ? undefined : goal)
  const mine = game.rules.nations[s.nations[0].type].name
  const marks = (name) => [
    ...game.rules.units.filter((u) => u.tech === name && (!u.nation || u.nation === mine) && !game.rules.units.some((o) => o.nation === mine && o.replaces === u.name)).map((u) => u.name === 'Settler' ? 'settler' : u.class),
    ...game.rules.buildings.filter((b) => b.tech === name).map((b) => b.wonder ? 'capital' : 'city'),
    ...game.rules.improvements.filter((i) => i.tech === name || i.better === name).map(() => 'civil'),
  ].slice(0, 5).map((mark) => fill('node-mark', { icon: icon(mark) })).join('')
  const lines = edges.map((e) => fill('edge', { ...e, mood: known.has(e.from) && known.has(e.to) ? ' done' : path.has(e.to) && (known.has(e.from) || path.has(e.from)) ? ' lit' : '' })).join('')
  const cards = game.rules.techs.map((tech, t) => {
    const study = open.get(t), node = nodes[t]
    const state = known.has(t) ? 'known' : t === s.research ? 'studied' : study ? 'open' : 'later'
    const cost = study?.[0] ?? tech.cost
    const time = s.science && turnsToLearn(t, cost, study?.[1] ?? 0) <= Math.min(200, s.turns - s.turn) ? inTurns(turnsToLearn(t, cost, study?.[1] ?? 0)) : `${cost} science`
    return fill('node', {
      tech: t, state, name: tech.name, opens: marks(tech.name), turns: known.has(t) ? 'Known' : time,
      mood: (t === goal && state !== 'known' ? ' goal' : path.has(t) && state !== 'studied' ? ' path' : '') + (t === final ? ' final' : ''),
      x: Math.round(node.x - node.w / 2), y: node.y, w: node.w, h: node.h,
      ring: state === 'studied' ? fill('node-ring', { done: Math.round(study ? study[1] / study[0] * 100 : 0) }) : '',
    })
  }).join('')
  const eraBands = bands.map((b) => fill('band', { ...b, name: (game.rules.eras ?? eras)[b.era] })).join('')
  $('tree-sheet').style.width = width + 'px'
  $('tree-sheet').style.height = height + 'px'
  paint($('tree-sheet'), eraBands + fill('edges', { paths: lines }) + cards)
  const ahead = [...path].filter((t) => !known.has(t)), left = ahead.reduce((sum, t) => sum + (open.get(t)?.[0] ?? game.rules.techs[t].cost) - (open.get(t)?.[1] ?? 0), -s.stored)
  $('tree-way').hidden = ahead.length < 2
  const wayTurns = s.science && ahead.reduce((sum, t) => sum + (game.rules.techs[t].turns ? turnsToLearn(t, open.get(t)?.[0] ?? game.rules.techs[t].cost, open.get(t)?.[1] ?? 0) : 0), turnsFor(left - ahead.reduce((sum, t) => sum + (game.rules.techs[t].turns ? game.rules.techs[t].cost : 0), 0), s.science))
  $('tree-way').textContent = ahead.length < 2 ? '' : `Way to ${game.rules.techs[goal].name}: ${ahead.length} technologies${wayTurns && wayTurns <= Math.min(200, s.turns - s.turn) ? `, about ${inTurns(wayTurns)}` : ''}`
  paint($('tree-eras'), [...new Set(bands.map((b) => b.era))].map((e) => fill('era-chip', { era: e, name: (game.rules.eras ?? eras)[e] })).join(''))
  markEra()
  findTech()
}

const findTech = () => {
  const want = $('tree-find').value.trim().toLowerCase(), r = game.rules
  const hits = [...$('tree-sheet').querySelectorAll('.node')].filter((node) => {
    const name = r.techs[+node.dataset.b].name
    const found = !!want && [name, ...[...r.units, ...r.buildings, ...r.improvements].filter((x) => x.tech === name).map((x) => x.name), ...r.resources.filter((x) => r.improvements.some((i) => i.name === x.improvement && i.tech === name)).map((x) => x.name)].some((x) => x.toLowerCase().includes(want))
    node.classList.toggle('found', found)
    node.style.opacity = want && !found ? .25 : ''
    return found
  })
  return hits.sort((a, b) => a.offsetTop - b.offsetTop)
}

const drawNations = () => {
  const s = game.state
  const { ways, met } = standings()
  const rows = ways.map((w) => {
    const open = game.way === w.key
    const side = (kind, head, [text, share]) => fill('side', { kind, head, text, meter: share < 0 ? '' : meter(share, 1) })
    return fill('way', { alert: w.alert ? ' alert' : '', key: w.key, open: String(open), name: w.name, short: w.short, you: side('own', 'You', w.you), rival: w.rival ? side('lead', `${dotOf(w.rival[0])}${nationName(w.rival[0])}`, w.rival.slice(1)) : '', why: open ? fill('why-way', { detail: wayDetail(w) }) : '' })
  }).join('')
  const nations = s.nations.map((n, i) => {
    if (n.type < 0) return ''
    if (n.score < 0) return fill('nation-heard', { dot: dotOf(i), name: nationName(i), direction: n.heard })
    const status = !n.alive ? 'Wiped out' : !i ? 'You' : n.war ? 'At war' : 'At peace'
    const towns = s.cities.filter((c) => c.owner === i)
    const from = ownCities()[0]?.hex ?? s.start
    const spot = (towns.length ? towns : s.units.filter((u) => u.owner === i)).toSorted((a, b) => gap(a.hex, from) - gap(b.hex, from))[0]
    const show = i && n.alive && spot ? fill('show', { hex: spot.hex }) : ''
    const peace = game.log.findLast(([, , text]) => text.startsWith(`Peace with ${nationName(i)}`))?.[0]
    const actions = !i || !n.alive ? '' : n.war
      ? fill(n.canPeace ? 'peace' : 'peace-off', { nation: i, label: n.offered ? 'Accept peace' : n.asked ? 'Peace offered' : 'Offer peace' })
      : fill(n.canWar ? 'war' : 'war-off', { nation: i })
    const gift = i && n.alive && n.giftPrice > 0 ? fill('gift', { nation: i, price: n.giftPrice }) : ''
    return fill('nation-row', { dot: dotOf(i), name: nationName(i), status: `${status}${n.offered && n.alive ? ', offers peace' : ''}${n.truce ? `, will not attack for ${inTurns(n.truce)}` : ''}`, score: n.score, might: n.might, techs: `${n.techs} ${n.techs === 1 ? 'technology' : 'technologies'}`, refusal: actions.includes('disabled') ? fill('small', { text: n.asked ? 'Waiting for their answer.' : n.war ? 'They will not talk about peace yet.' : s.turn < 10 ? 'War is possible from turn 10.' : peace + 10 > s.turn ? `Peace holds until turn ${peace + 10}.` : 'A peace treaty holds for 10 turns.' }) : '', actions: show + gift + actions })
  }).join('')
  const war = met || s.nations.some((n) => n.heard) ? fill('war-and-peace', { nations, more: s.nations.some((n) => n.type < 0) ? fill('nations-more') : '' }) : ''
  paint($('nations-body'), fill('nations', { unmet: met ? '' : fill('nations-unmet'), ways: rows, war }))
}

const dotOf = (i) => fill('dot', { nation: nationStyle(i), type: game.state.nations[i]?.type })

const standings = () => {
  const s = game.state, r = game.rules, count = s.nations.length
  const met = s.nations.map((n, i) => i).filter((i) => i && s.nations[i].score >= 0 && s.nations[i].alive)
  const held = capitalsHeld
  const wonder = r.buildings.find((b) => b.victory)
  const path = new Set()
  const climb = (name) => {
    const t = r.techs.findIndex((x) => x.name === name)
    if (path.has(t)) return
    path.add(t)
    r.techs[t].needs.forEach(climb)
  }
  climb(wonder.tech)
  const togo = [...path].filter((t) => !s.techs.includes(t)).length
  const site = ownCities().find((c) => c.item >= 100 && r.buildings[c.item - 100].victory)
  const landing = site ? Math.max(1, turnsFor(site.cost - site.stock, site.rate ?? site.yield[1])) : 0
  const space = r.techs.findIndex((t) => t.victory), total = r.techs.length - 1
  const flying = met.filter((i) => s.nations[i].study >= 0).sort((a, b) => s.nations[a].study - s.nations[b].study)[0]
  const studied = (i) => s.nations[i].study >= 0 ? [`Arrives in ${inTurns(s.nations[i].study)}`, 1] : [`${total - (i ? s.nations[i].techs : s.techs.length)} technologies to go`, (i ? s.nations[i].techs : s.techs.length) / total]
  const lead = (value) => met.toSorted((a, b) => value(b) - value(a) || s.nations[b].score - s.nations[a].score)[0]
  const sage = flying ?? lead((i) => s.nations[i].techs)
  const landed = s.cities.find((c) => c.built.includes(r.buildings.indexOf(wonder)))
  const moonLine = r.tuning.moonPoints && `Moon Landing: ${r.tuning.moonPoints + r.tuning.scorePerWonder} points. ${landed ? landed.owner ? `${nationName(landed.owner)} landed` : 'You landed' : site ? `Lands in ${inTurns(landing)}` : `${togo} technologies to go`}.`
  const capitalLead = lead(held), scoreLead = lead((i) => s.nations[i].score)
  const gap = met.length ? s.nations[0].score - s.nations[scoreLead].score : 0
  const capitalText = (i) => [`${held(i)} of ${count} capitals`, held(i) / count]
  const ways = [
    ...space < 0 ? [] : [{ key: 'science', name: 'Science', short: `First to learn ${r.techs[space].name}`, you: studied(0), rival: met.length && [sage, ...studied(sage)], alert: !!flying, take: `Be the first to learn ${r.techs[space].name}.`, stop: 'Take their capital while they study it, or finish first.' }],
    { key: 'conquest', name: 'Domination', short: 'Hold every capital', you: capitalText(0), rival: met.length && [capitalLead, ...capitalText(capitalLead)], alert: met.some((i) => held(i) > 1 && held(i) === count - 1), take: 'Hold the capital of every nation at the same time.', stop: 'Keep your capital: walls and a soldier inside.' },
    { key: 'score', name: 'Points', short: `Most at turn ${s.turns}, ${Math.max(0, s.turns - s.turn)} left`, you: [met.length ? `${s.nations[0].score}, ${gap < 0 ? -gap + ' behind' : gap ? 'ahead by ' + gap : 'level'}` : `${s.nations[0].score}`, -1], rival: met.length && [scoreLead, `${s.nations[scoreLead].score}`, -1], take: `Have the most points when turn ${s.turns} ends.`, stop: 'Grow, research, raise culture and do great deeds.', moonLine },
  ]
  const soon = flying ? `${nationName(flying)} wins in ${inTurns(s.nations[flying].study)}` : met.some((i) => held(i) > 1 && held(i) === count - 1) ? `${nationName(capitalLead)} needs 1 more capital` : ''
  const mine = s.nations[0].study >= 0 ? `You win in ${inTurns(s.nations[0].study)}` : held(0) > 1 && held(0) === count - 1 ? 'You need 1 more capital' : ''
  return { ways, met: met.length, near: soon || mine, mine: !soon && !!mine }
}

const capitalsHeld = (i) => {
  const s = game.state, nation = s.nations[i]
  const capitals = s.cities.filter((c) => c.capital)
  const home = game.rules.nations[nation.type].cities[0]
  return capitals.filter((c) => c.owner === i).length + (nation.alive && !capitals.some((c) => c.name === home) ? 1 : 0)
}

const wayDetail = (w) => {
  const s = game.state
  const known = s.nations.map((n, i) => i).filter((i) => s.nations[i].score >= 0)
  const who = (i) => `${dotOf(i)}${i ? nationName(i) : 'You'}`
  const sheet = (heads, cells) => fill('sheet', { heads: heads.map((text) => fill('th', { text })).join(''), rows: known.map((i) => fill('tr', { first: who(i), cells: cells(i).map((text) => fill('td', { text })).join('') })).join('') })
  const middle = {
    science: () => sheet(['Technologies', 'To the end'], (i) => [`${i ? s.nations[i].techs : s.techs.length} of ${game.rules.techs.length - 1}`, s.nations[i].study >= 0 ? inTurns(s.nations[i].study) : '\u2013']),
    conquest: () => sheet(['Capitals'], (i) => [`${capitalsHeld(i)} of ${s.nations.length}`]),
    score: () => sheet(['Points'], (i) => [s.nations[i].score]) + (s.ambitions ? s.ambitions.map((a) => fill('deed', { name: a.holder < 0 ? `${a.name}: ${a.own} of ${a.target}` : a.name, text: a.text, state: a.holder < 0 ? `${a.rival < 0 ? 'Nobody has done it yet.' : `${nationName(a.rival)}: ${a.best} of ${a.target}.`} Worth ${a.points} points.` : a.holder === 0 ? `You were first: +${a.points} points.` : `${a.holderName} was first.` })).join('') : '') + (w.moonLine ? fill('small', { text: w.moonLine }) : ''),
  }[w.key]()
  return fill('way-detail', { take: w.take, middle, stop: w.stop ? fill('small', { text: known.length > 1 ? `To stop a rival: ${w.stop[0].toLowerCase()}${w.stop.slice(1)}` : 'No rival met yet.' }) : '' })
}

const openNations = () => {
  drawNations()
  $('nations').showModal()
}

const openNew = (mine = game.state.nations[0].type) => {
  $('pick-nation').innerHTML = game.rules.nations.map((n, i) => fill(i === mine ? 'pick-nation-on' : 'pick-nation', { i, name: n.name, text: n.text })).join('')
  $('pick-world').innerHTML = game.rules.worlds.map((w, i) => fill(i === game.state.world ? 'pick-world-on' : 'pick-world', { i, name: w.name })).join('')
  $('pick-seed').value = ''
  const last = game.rules.techs.find((t) => t.victory)?.name
  $('new-ways').textContent = last ? `Three ways to win: learn ${last} first, hold every nation's capital, or have the most points when turn ${game.rules.tuning.turns} ends.` : ''
  $('new-form').elements.level.value = localStorage.level ?? '1'
  $('kept-here').hidden = window.browserOnly !== true
  $('new').showModal()
  sound.play('theme')
}

const openEnd = () => {
  const s = game.state
  const winner = s.winner < 0 ? '' : s.winner === 0 ? 'You' : nationName(s.winner)
  const gone = !s.nations[0].alive
  const space = s.ending === 2 && s.winner >= 0 && game.rules.techs.find((t) => t.victory)?.name
  const how = space ? `${winner} learned ${space} first` : !winner || gone ? '' : s.ending === 1 ? `${winner} ${s.winner ? 'holds' : 'hold'} every capital` : `${winner} ${s.winner ? 'leads' : 'lead'} the world`
  const ranked = s.nations.map((n, i) => [n, i]).sort(([a, i], [b, k]) => (k === s.winner) - (i === s.winner) || b.alive - a.alive || b.score - a.score)
  const place = ranked.findIndex(([, i]) => !i) + 1
  const [rival, at] = ranked.filter(([n, i]) => i && n.alive).sort(([a], [b]) => b.score - a.score)[0] ?? []
  const sim = !!game.sim
  $('end').classList.toggle('sim', sim)
  Object.assign($('end').dataset, { nation: s.nations[0].type, winner: s.nations[s.winner]?.type ?? '', won: s.winner === 0 })
  $('end-title').textContent = sim ? winner ? `${nationName(s.winner)} won` : 'The game is over' : space ? s.winner === 0 ? `${space} is yours` : `${winner} masters ${space.toLowerCase()}` : s.winner === 0 ? 'You won' : game.pair && winner ? `${winner} won` : winner || gone ? 'You lost' : 'The game is over'
  const told = space ? s.winner === 0 ? 'Your people learned all there was to learn. History will remember them. ' : `They learned everything first. You had ${game.rules.techs.length - s.techs.length} ${game.rules.techs.length - s.techs.length === 1 ? 'technology' : 'technologies'} to go. ` : ''
  $('end-line').textContent = `${told}You came ${['1st', '2nd', '3rd'][place - 1] ?? `${place}th`} of ${s.nations.length}${how ? `: ${how}` : ''}. Turn ${s.turn}. Your points ${s.nations[0].score}${rival ? `, best rival ${nationName(at)} ${rival.score}` : ''}.`
  $('end-world').textContent = `${nationName(0)} on a ${game.rules.worlds[s.world].name} world. Map ${s.seed}.`
  $('end').classList.toggle('short', !s.moments && !s.history)
  if (!$('end').open) $('end').showModal()
  const turns = s.moments ? fill('end-turns', { title: s.moments.length === 5 ? 'Five turns' : 'Turns', list: turnList(s.moments.map(([turn, text, hex], i) => [i + 1, `Turn ${turn}. ${text}`, hex])) }) : ''
  $('end-body').innerHTML = fill('end', { turns, chart: s.history ? fill('end-chart') : '', table: scoreTable(ranked.map(([, i]) => i)) })
  if (s.history) $('end-chart').innerHTML = chart($('end-chart').clientWidth)
  if (sim) $('end-line').textContent = `Turn ${s.turn}. The next simulation starts by itself.`
  $('end-how').hidden = sim || !gone
  $('end-how').textContent = `You played for ${s.turn} turns; your last city fell to ${s.winner < 0 ? 'raiders' : nationName(s.winner)}.`
  advise()
}

const advise = async () => {
  const s = game.state
  const played = game.rules.nations[s.nations[0].type].name
  const tell = (text) => {
    $('end-next').textContent = text
    $('end-next').hidden = !text
  }
  game.suggest = null
  if (game.sim) return tell('')
  if (!s.nations[0].alive) return tell('Next time keep a soldier in every city and raise Walls when strangers come near.')
  if (s.winner > 0 && s.ending === 2) return tell(`Next time take ${game.rules.nations[s.nations[s.winner].type].cities[0]} while ${nationName(s.winner)} studies ${game.rules.techs.find((t) => t.victory).name}.`)
  if (s.winner > 0 && s.ending === 1) return tell(`${nationName(s.winner)} took the capitals. Next time raise Walls when you first see their soldiers.`)
    const suggest = (name) => game.suggest = game.rules.nations.findIndex((n) => n.name === name)
  if (s.winner > 0) {
    const theirs = scoreParts(s.winner), mine = scoreParts(0)
    const lead = Object.fromEntries(mine.map(([name, , points], row) => [name, theirs[row][2] - points]))
    const [[road, gap, name]] = [
      ['cities, citizens and land', lead.Cities + lead.Citizens + lead.Land, 'China'],
      ['technologies', lead.Technologies, 'Greece'],
      ['wonders and culture', lead.Wonders + lead.Culture, 'Egypt'],
      ['great deeds', lead['Great deeds'], 'Rome'],
    ].sort((a, b) => b[1] - a[1])
    if (name !== played) suggest(name)
    return tell(`${nationName(s.winner)} got ${gap} more points than you from ${road}.${name !== played ? ` Try ${name} next game.` : ''}`)
  }
  tell('')
  if (s.winner < 0) return
  if (s.level === 0) return tell('Now try this world on Hard.')
  const runs = await request('/runs').catch(() => null)
  if (!runs || game.state !== s) return
  const won = runs.filter((r) => r.result.startsWith('won'))
  const names = game.rules.nations.map((n) => n.name)
  const fresh = names.find((name) => !won.some((r) => r.nation === name))
  const next = fresh ?? names.find((name) => !won.some((r) => r.nation === name && r.level === 1))
  if (!next) return tell('')
  suggest(next)
  tell(fresh ? `You have not won as ${next} yet.` : `Now win on Hard with ${next}.`)
}

const turnList = (list) => fill('turns', { list: list.map(([mark, text, hex, mood]) => fill(hex === -1 ? 'turn-plain' : 'turn-go', { mood, act: hex === -3 ? 'spend' : hex < 0 ? 'deeds' : 'place', hex, mark: mark ? fill('small', { text: mark }) : '', text })).join('') })

const scoreParts = (i) => {
  const s = game.state, tuning = game.rules.tuning
  const own = s.cities.filter((c) => c.owner === i)
  const parts = [
    ['Cities', tuning.scorePerCity, own.length],
    ['Citizens', tuning.scorePerCitizen, own.reduce((sum, c) => sum + c.people, 0)],
    ['Technologies', tuning.scorePerTech, s.nations[i].techs],
    ['Wonders', tuning.scorePerWonder, own.reduce((sum, c) => sum + c.built.filter((b) => game.rules.buildings[b].wonder).length, 0)],
    ['Great deeds', tuning.ambitionPoints, (s.ambitions ?? []).filter((a) => a.holder === i).length],
    ['Land', 1 / tuning.tilesPerPoint, game.tiles.filter((t) => t?.owner === i).length],
  ].map(([name, worth, count]) => [name, count, Math.floor(count * worth)])
  return [...parts, ['Culture', '', s.nations[i].score - parts.reduce((sum, [, , points]) => sum + points, 0)]]
}

const scoreTable = (order) => {
  const s = game.state
  const parts = s.nations.map((n, i) => scoreParts(i))
  const rows = [
    ...parts[0].map(([name], row) => [name, (i) => fill('points', { count: parts[i][row][1], points: parts[i][row][2] })]),
    ['Total', (i) => fill('total', { score: s.nations[i].score })],
  ]
  const who = (i) => `${dotOf(i)}${i ? nationName(i) : 'You'}${s.nations[i].alive ? '' : ', wiped out'}`
  const head = (text) => fill('th', { text }), cell = (text) => fill('td', { text })
  return narrow.matches
    ? fill('turned-sheet', { heads: order.map((i) => head(who(i))).join(''), rows: rows.map(([name, of]) => fill('tr', { first: name, cells: order.map((i) => cell(of(i))).join('') })).join('') })
    : fill('sheet', { heads: rows.map(([name]) => head(name)).join(''), rows: order.map((i) => fill('tr', { first: who(i), cells: rows.map(([, of]) => cell(of(i))).join('') })).join('') })
}

const chart = (width) => {
  const { history, moments = [], turn } = game.state
  const height = Math.round(width * (width < 500 ? .6 : .45))
  const top = Math.max(1, ...history.flat())
  const left = Math.max(32, 12 + String(top).length * 8)
  const x = (t) => left + (t - 1) / Math.max(1, turn - 1) * (width - 80 - left), y = (v) => height - 24 - v / top * (height - 40)
  const grid = [0, .5, 1].map((part) => fill('chart-grid', { left, textX: left - 8, right: width - 80, y: y(top * part), textY: y(top * part) + 4, value: Math.round(top * part) })).join('')
  const marks = moments.map(([t], i) => fill('chart-mark', { x: x(t), bottom: height - 24, number: i + 1 })).join('')
  const ends = game.state.nations.map((n, i) => [y(history.at(-1)[i]), i]).sort(([a], [b]) => a - b)
  ends.forEach((end, k) => end.push(Math.max(end[0] + 4, k ? ends[k - 1][2] + 14 : 0)))
  const lines = ends.map(([, i, at]) => fill('chart-line', { colour: css(game.colours[i]), points: history.map((scores, t) => x(t + 1) + ',' + y(scores[i])).join(' '), x: width - 72, y: at, name: i ? nationName(i) : 'You' })).join('')
  return fill('chart', { left, width, height, grid, marks, lines, textY: height - 4, right: width - 80, turn })
}

const openLog = () => {
  const turns = Map.groupBy(game.log.toReversed(), ([turn]) => turn)
  $('log-body').innerHTML = [...turns].map(([turn, lines]) => fill('log-turn', { turn, list: turnList(lines.map(([, hex, text, worse]) => ['', text, hex, worse ? 'bad' : ''])) })).join('') || fill('log-empty')
  $('log').showModal()
}

const load = async (path, body) => {
  if (game.busy) return
  stopSim()
  game.busy = true
  game.following = false
  drawMain()
  try {
    const answer = await request(path, body)
    if (body?.turn) keep(answer.run, logged(body.run).filter(([turn]) => turn <= body.turn))
    await adopt(answer)
    game.busy = false
    drawMain()
    if (game.state.ending) openEnd()
  } catch (error) {
    game.busy = false
    game.error = error.message
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close()
    draw()
  }
}

const openSaves = async () => {
  $('keep').hidden = window.browserOnly !== true
  paint($('saves-body'), fill('loading'))
  $('saves').showModal()
  try {
    const runs = await request('/runs')
    paint($('saves-body'), !runs.length ? fill('saves-empty') : runs.map((r) => fill('save', { nation: fill('nation', { colour: css(fixedColours[r.nation] ?? raiderColour) }), name: r.nation, turn: r.turn,
      about: `${r.result[0].toUpperCase() + r.result.slice(1)}, ${new Date(r.date.replace(' ', 'T')).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${r.date.slice(11)}${r.from ? `, continued from turn ${r.from.turn}` : ''}`,
      resume: r.current ? fill('save-current') : fill('save-resume', { run: r.run }), rewind: r.turn > 1 ? fill('save-rewind', { turn: r.turn, before: r.turn - 1, run: r.run }) : '' })).join(''))
  } catch (error) {
    paint($('saves-body'), fill('saves-error', { text: error.message }))
  }
}

const confirmThen = (text, yes, run) => {
  $('confirm-text').textContent = text
  $('confirm-yes').textContent = yes
  $('confirm').onclose = () => $('confirm').returnValue === 'yes' && run()
  $('confirm').returnValue = ''
  $('confirm').showModal()
}

const drawSwitches = () => {
  const on = localStorage.hintsOff !== '1'
  $('hints').setAttribute('aria-pressed', on)
  $('hints').textContent = on ? 'Hints on' : 'Hints off'
  $('moments-mode').textContent = `Moments: ${{ full: 'Full', short: 'Short', off: 'Off' }[localStorage.moments ?? 'full']}`
  drawSound()
}

const drawSound = () => {
  const on = localStorage.audio === 'on'
  $('sound').setAttribute('aria-pressed', on)
  $('sound').querySelector('use').setAttribute('href', on ? '#i-sound' : '#i-mute')
  $('sound-menu').setAttribute('aria-pressed', on)
  $('sound-menu').textContent = on ? 'Sound on' : 'Sound off'
}

const openHome = async () => {
  if (window.browserOnly) {
    $('home-multi').hidden = false
    await pairAsk({ do: 'peek' })
  }
  $('home').showModal()
  await drawHome()
  ;[$('home-together'), $('home-continue'), $('home-new')].find((button) => !button.hidden).focus()
}

const drawHome = async () => {
  const s = game.state, paired = ['playing', 'lost'].includes(game.pair?.phase)
  const own = paired ? (await request('/runs').catch(() => [])).find((r) => !r.two && r.result.startsWith('running')) : null
  const fresh = paired ? !own : s.turn === 1 && !s.cities.length
  game.own = own?.run ?? null
  $('home-together').hidden = !paired
  if (paired) $('home-together').textContent = s.ending ? 'See the result' : `Continue with ${otherName()}, turn ${s.turn}`
  $('home-continue').hidden = fresh
  $('home-continue').textContent = own ? `Continue: ${own.nation}, turn ${own.turn}` : s.ending ? 'See the result' : `Continue: ${nationName(0)}, turn ${s.turn}`
  $('home-continue').classList.toggle('act', !paired)
  $('home-new').classList.toggle('act', fresh && !paired)
}

const simulate = async (body) => {
  clearTimeout(game.sim.timer)
  const sim = game.sim
  try {
    const state = await request('/sim', body)
    if (game.sim !== sim) return
    if (body.do === 'step') {
      game.news = []
      receive(state)
      draw()
    } else {
      await adopt(state)
    }
    drawSim()
    if (state.ending) {
      openEnd()
      sim.timer = setTimeout(() => simulate({ do: 'start' }), 8000)
    } else sim.timer = setTimeout(pulse, localStorage.simPace === 'slow' ? 2500 : 600)
  } catch (error) {
    game.error = error.message
    drawNews()
    sim.timer = setTimeout(pulse, 5000)
  }
}

const pulse = () => {
  if (!game.sim) return
  if (document.hidden || document.querySelector('dialog[open], #menu:popover-open')) game.sim.timer = setTimeout(pulse, 500)
  else simulate({ do: 'step' })
}

const drawSim = () => {
  const { view, nations } = game.state.watch
  paint($('sim-nations'), nations.map(([type, alive], i) => fill(alive ? 'sim-nation' : 'sim-gone', { i, on: i === view, nation: fill('nation', { colour: css(fixedColours[game.rules.nations[type].name]) }), name: game.rules.nations[type].name })).join(''))
  for (const button of $('sim-pace').children) button.setAttribute('aria-pressed', button.dataset.b === (localStorage.simPace ?? 'fast'))
  $('simbar').hidden = false
}

const stopSim = () => {
  if (!game.sim) return false
  clearTimeout(game.sim.timer)
  game.sim = null
  $('simbar').hidden = true
  document.body.classList.remove('sim')
  return true
}

const actions = {
  home: () => {
    $('menu').hidePopover()
    if (!stopSim()) return openHome()
    leaveSim()
  },
  'home-new': () => {
    $('home').close()
    openNew()
  },
  'home-single': () => {
    $('home').close()
    if (game.own) return confirmThen(`Leave your game with ${partner()} and continue your own?`, 'Continue my game', () => load('/resume', { run: game.own }))
    if (game.state.ending) openEnd()
  },
  'home-result': () => {
    $('home').close()
    if (game.state.ending) openEnd()
  },
  simulate: () => {
    $('home').close()
    game.sim = { timer: 0 }
    document.body.classList.add('sim')
    simulate({ do: 'start' })
  },
  watch: ({ b }) => simulate({ do: 'view', seat: +b }),
  pace: ({ b }) => {
    localStorage.simPace = b
    drawSim()
    clearTimeout(game.sim.timer)
    pulse()
  },
  allnews: () => {
    game.allNews = !game.allNews
    drawNews()
  },
  sound: () => {
    localStorage.audio = localStorage.audio === 'on' ? 'off' : 'on'
    if (localStorage.audio === 'on') wake()
    else sound.stop()
    drawSound()
    tips.hide()
  },
  saves: () => {
    $('menu').hidePopover()
    openSaves()
  },
  resume: ({ run }) => load('/resume', { run }),
  fromturn: (data, button) => {
    button.hidden = true
    button.nextElementSibling.hidden = false
    button.nextElementSibling.querySelector('input').focus()
  },
  rewind: ({ run }, button) => {
    const input = button.previousElementSibling
    if (input.reportValidity()) load('/resume', { run, turn: +input.value })
  },
  grow: () => {
    game.full = !game.full
    drawSide()
  },
  offer: () => choose({ kind: 'offer', id: selectedCity().id }, -1),
  land: () => choose({ kind: 'land', id: selectedCity().id }, -1),
  border: ({ b }) => say([verbs.border, game.sel.id, +b]),
  buytile: ({ b }) => say([verbs.buytile, game.sel.id, +b]),
  answer: ({ b, verb }) => say([verbs.answer, +b, +verb]),
  still: () => nextIdle(),
  order: ({ verb, b }) => say(verb === 'explore' || verb === 'goto' ? ['go', selectedUnit().id, verb === 'goto' ? +b : -1] : [verbs[verb], selectedUnit().id, +(b ?? 0)]),
  spend: () => {
    $('log').close()
    choose({ kind: 'spend' }, -1)
  },
  spendland: ({ b }) => choose({ kind: 'land', id: +b }, game.state.cities.find((c) => c.id === +b).hex),
  finish: ({ b }) => say([verbs.buy, +b, 0]),
  disband: () => {
    const id = selectedUnit().id
    confirmThen('Disband this unit? It is gone for good.', 'Disband', () => say([verbs.disband, id, 0]))
  },
  produce: ({ b }) => {
    $('side').querySelector('.scroll').scrollTo(0, 0)
    say([verbs.produce, selectedCity().id, +b])
  },
  buy: () => say([verbs.buy, selectedCity().id, 0]),
  focus: ({ b }) => say([verbs.focus, selectedCity().id, +b]),
  news: ({ b }) => game.world.focus(+b),
  log: () => {
    $('menu').hidePopover()
    openLog()
  },
  place: ({ b }, button) => {
    button.closest('dialog').close()
    game.world.focus(+b)
  },
  research: () => openResearch(),
  keys: () => {
    $('menu').hidePopover()
    $('keys').showModal()
  },
  gomoment: () => {
    const { hex, open } = game.moment
    endMoment()
    if (hex >= 0) game.world.focus(hex)
    else open?.()
  },
  moments: () => {
    localStorage.moments = { full: 'short', short: 'off', off: 'full' }[localStorage.moments ?? 'full']
    if (localStorage.moments === 'off') endMoment()
    drawSwitches()
  },
  hints: () => {
    localStorage.hintsOff = localStorage.hintsOff === '1' ? '0' : '1'
    drawSwitches()
    drawHint()
  },
  rehint: () => {
    localStorage.removeItem('hints')
    localStorage.hintsOff = '0'
    game.hint = null
    $('menu').hidePopover()
    drawSwitches()
    drawHint()
  },
  nations: () => {
    game.way = ''
    openNations()
  },
  deeds: () => {
    $('log').close()
    game.way = 'score'
    openNations()
    $('nations').querySelector('[aria-expanded=true]').scrollIntoView()
  },
  way: ({ b }, button) => {
    if (beside.matches && !game.way) return
    game.way = game.way === b ? '' : b
    drawNations()
    if (game.way) $('nations').querySelector('[aria-expanded=true]').scrollIntoView()
  },
  new: () => {
    $('menu').hidePopover()
    openNew()
  },
  era: ({ b }) => $('tree').scrollTo({ top: $('tree').querySelector(`.band[data-era="${b}"]`).offsetTop, behavior: still.matches ? 'auto' : 'smooth' }),
  studying: () => $('tree').querySelector('[data-state=studied], [data-state=open]')?.scrollIntoView({ block: 'center' }),
  dismiss: (data, button) => button.closest('dialog').close(),
  together: () => {
    $('home').close()
    const look = () => {
      $('pair-title').textContent = 'Play together'
      $('pair').showModal()
      return pairAsk({ do: 'look' })
    }
    if (!['playing', 'lost'].includes(game.pair?.phase)) return look()
    confirmThen(`Leave your game with ${partner()} and look for a new one?`, 'Leave game', async () => {
      await pairAsk({ do: 'leave' })
      await catchUp()
      $('home').close()
      look()
    })
  },
  meet: ({ verb, b }) => pairAsk({ do: verb, id: b }),
  create: () => pairAsk({ do: 'create' }),
  copy: async (data, button) => {
    await navigator.clipboard?.writeText(game.pair.link).catch(() => {})
    button.textContent = 'Copied'
  },
  unpair: () => {
    $('pair').close()
    if (!['playing', 'lost'].includes(game.pair?.phase)) pairAsk({ do: 'leave' })
  },
  alone: async () => {
    await pairAsk({ do: 'alone' })
    if (game.pair?.me !== 1) return
    game.news.push([16, -1, 0, `If ${partner()} plays on too, their game counts, not yours.`])
    drawNews()
  },
  export: async () => {
    const blob = await fetch('/export').then((r) => r.blob())
    Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'strata-games.json' }).click()
    note('Games exported. Keep the file to bring them back.')
  },
  import: () => $('import-file').click(),
  study: ({ b }) => {
    const tech = +b, open = game.state.studies.some(([t]) => t === tech)
    if (game.state.techs.includes(tech)) return
    if (open) {
      $('research').close()
      if (tech !== game.state.research) say([verbs.research, tech, 0])
      return
    }
    if (game.state.goal !== undefined) return say([verbs.goal, tech, 0]).then(drawResearch)
    const path = goalPath(tech)
    const [first] = game.state.studies.filter(([t]) => path.has(t)).sort((a, b) => a[1] - b[1])
    if (first && !path.has(game.state.research)) say([verbs.research, first[0], 0]).then(drawResearch)
    else drawResearch()
  },
  war: ({ b }) => confirmThen(`Declare war on ${nationName(+b)}?`, 'Declare war', () => say([verbs.war, +b, 0])),
  peace: ({ b }) => say([verbs.peace, +b, 0]),
  gift: ({ b }) => confirmThen(`Send ${nationName(+b)} a gift of ${game.state.nations[+b].giftPrice} gold?`, 'Send gift', () => say([verbs.give, +b, 0])),
  again: ({ b }) => {
    $('end').close()
    const s = game.state
    if (b === 'new') return openNew(game.suggest ?? s.nations[0].type)
    load('/new', { seed: s.seed, nation: s.nations[0].type, world: s.world, rivals: s.nations.length - 1 })
  },
}

for (const panel of document.querySelectorAll('dialog, #menu')) panel.addEventListener('toggle', (e) => sound.play(e.newState === 'open' ? 'open' : 'close'))

const leaveSim = async () => {
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close()
  await adopt(await request('/game'))
  openHome()
}

addEventListener('click', (e) => {
  const button = e.target.closest('button')
  if (!button || !game.state || game.busy && button.closest('#side, #feed, nav, #status')) return
  if (e.detail) button.blur()
  sound.play('button')
  if (button.id === 'main') return press()
  actions[button.dataset.act]?.(button.dataset, button)
})

$('new-form').addEventListener('submit', (e) => {
  e.preventDefault()
  const form = new FormData(e.target)
  $('new').close()
  localStorage.level = form.get('level')
  const start = () => load('/new', { seed: +form.get('seed') || 0, nation: +form.get('nation'), world: +form.get('world'), level: +form.get('level'), rivals: game.state.nations.length - 1 })
  if (['playing', 'lost'].includes(game.pair?.phase)) return confirmThen(`Leave your game with ${partner()} and start a new one?`, 'Start new game', start)
  start()
})

$('new-form').addEventListener('change', (e) => e.target.name === 'nation' && sound.play('nation theme ' + e.target.value))

const joinByLink = async () => {
  const code = new URLSearchParams(location.hash.slice(1)).get('join')
  history.replaceState(null, '', location.pathname)
  await pairAsk({ do: 'peek' })
  const join = () => {
    $('pair-title').textContent = 'Play together'
    $('pair').showModal()
    pairAsk({ do: 'code', code })
  }
  if (!['playing', 'lost'].includes(game.pair?.phase)) return join()
  const leave = async () => {
    await pairAsk({ do: 'leave' })
    await catchUp()
    join()
  }
  if (game.state.ending) return leave()
  confirmThen(`Leave your game with ${partner()} and join this one?`, 'Leave and join', leave)
}

addEventListener('hashchange', () => location.hash.startsWith('#join=') && joinByLink())

$('pair').addEventListener('submit', (e) => {
  e.preventDefault()
  const form = new FormData(e.target)
  pairAsk({ do: 'code', code: form.get('code').trim() })
})

$('pair').addEventListener('change', (e) => {
  const key = { nation: 'pairNation', world: 'pairWorld', level: 'level' }[e.target.name]
  if (!key) return
  localStorage[key] = e.target.value
  pairAsk({ do: 'peek' }).then(drawPair)
})

$('pair').addEventListener('close', () => {
  if (game.pair?.phase !== 'lobby') return
  pairAsk({ do: 'close' })
  openHome()
})

$('import-file').addEventListener('change', async (e) => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  try {
    note((await request('/import', { file: await file.text() })).text)
  } catch (error) {
    note(error.message)
  }
})

const card = (e) => {
  const row = ['pointerover', 'focusin'].includes(e.type) && beside.matches && e.target.closest?.('.way[aria-expanded=false]')
  const way = row && standings().ways.find((w) => w.key === row.dataset.b)
  $('way-card').hidden = !way
  if (!way) return
  paint($('way-card'), fill('way-card', { name: way.name, detail: wayDetail(way) }))
  $('way-card').style.left = $('nations').getBoundingClientRect().right + 8 + 'px'
  $('way-card').style.top = Math.max(8, Math.min(row.getBoundingClientRect().top, innerHeight - $('way-card').offsetHeight - 8)) + 'px'
}

for (const type of ['pointerover', 'focusin', 'focusout', 'close']) $('nations').addEventListener(type, card)

const pointers = new Map()
let drag = null

for (const type of ['pointerover', 'focusin']) $('side').addEventListener(type, (e) => {
  const hex = +(e.target.closest('[data-hex]')?.dataset.hex ?? -1)
  if (hex === game.hover) return
  game.hover = hex
  drawMarks()
})

for (const type of ['pointerdown', 'pointermove']) $('minimap').addEventListener(type, (e) => {
  if (!game.world) return
  const { hexes } = game.world
  const map = e.currentTarget
  const px = e.offsetX * 220 / map.clientWidth, py = e.offsetY * 150 / map.clientHeight
  let near = -1, best = Infinity
  for (let h = 0; h < hexes; h++) {
    const [x, y] = spot(h), away = Math.hypot(x - px, y - py)
    if (away < best) [near, best] = [h, away]
  }
  if (e.buttons & 1) {
    e.currentTarget.setPointerCapture(e.pointerId)
    return game.world.focus(near)
  }
  const town = game.state.cities.find((c) => Math.hypot(spot(c.hex)[0] - px, spot(c.hex)[1] - py) < 7)
  e.currentTarget.title = town ? `${town.name}, ${town.owner ? nationName(town.owner) : 'yours'}` : game.tiles[near] ? '' : 'Not explored'
})

$('map').addEventListener('pointerdown', (e) => {
  clearTimeout(game.glide)
  $('map').setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, [e.clientX, e.clientY])
  if (pointers.size > 1) drag.moved = true
  else drag = { x: e.clientX, y: e.clientY, early: performance.now() - game.glided < 400, button: e.button, key: e.target.closest('[data-key]')?.dataset.key, moved: false }
})

$('map').addEventListener('pointermove', (e) => {
  const was = pointers.get(e.pointerId)
  if (!was) {
    const hex = e.pointerType === 'mouse' ? game.world.pick(e.clientX, e.clientY) : game.hover
    tips.map(hex, e)
    if (hex === game.hover) return
    game.hover = hex
    game.aim = -1
    drawHover()
    drawMarks()
    plot()
    trace()
    return
  }
  const now = [e.clientX, e.clientY]
  drag.moved ||= Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > (e.pointerType === 'touch' ? 12 : 5)
  if (pointers.size === 2) {
    const other = [...pointers].find(([id]) => id !== e.pointerId)[1]
    const before = Math.hypot(was[0] - other[0], was[1] - other[1]), after = Math.hypot(now[0] - other[0], now[1] - other[1])
    if (before && after) game.world.zoom(before / after)
  } else if (drag.moved) {
    if (drag.button === 2) game.world.spin((now[0] - was[0]) * .006)
    else game.world.pan(now[0] - was[0], now[1] - was[1])
  }
  pointers.set(e.pointerId, now)
})

$('map').addEventListener('pointerup', (e) => {
  const mouse = e.pointerType === 'mouse'
  if (!pointers.delete(e.pointerId) || pointers.size || drag.moved || drag.early || !game.state || tips.held() || shut) return
  if (drag.button !== 0 && !(mouse && drag.button === 2)) return
  if (game.moment || game.allNews) {
    leave()
    if (!mouse) return
  }
  const key = drag.key && labels.has(drag.key) ? drag.key : null
  const hex = key ? labels.get(key).hex : game.world.pick(e.clientX, e.clientY)
  if (!mouse) tap(hex, key)
  else if (drag.button === 2) order(hex)
  else if (game.nudged === game.sel || !marked(hex)) select(hex, key)
  else {
    game.nudged = game.sel
    const unit = selectedUnit(), line = document.querySelector(unit ? '#side .state' : '#side [data-order]')
    if (!line) return
    line.lastChild.textContent = ` Right-click to ${!unit || unit.targets?.some(([h]) => h === hex) ? 'attack' : 'move'} here.`
    line.animate([{ backgroundColor: 'rgb(255 205 80 / .55)' }, { backgroundColor: 'rgb(255 205 80 / .55)', offset: .5 }, { backgroundColor: 'transparent' }], 1600)
  }
})

$('map').addEventListener('pointercancel', (e) => pointers.delete(e.pointerId))

$('map').addEventListener('pointerleave', () => {
  if (game.armed >= 0 || game.hover < 0) return
  game.hover = -1
  drawHover()
  drawMarks()
  plot()
  trace()
})

$('map').addEventListener('contextmenu', (e) => e.preventDefault())

let beyond = false, shut = false, pull = null
setInterval(drawHint, 200)
for (const move of ['pointermove', 'pointerdown', 'pointerup']) addEventListener(move, (e) => game.pointer = move === 'pointerup' && e.pointerType !== 'mouse' ? null : [e.clientX, e.clientY], true)
addEventListener('pointerdown', (e) => {
  const box = e.target.matches('dialog:not(#home)') && e.target.getBoundingClientRect()
  beyond = box && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
  shut = !!document.querySelector('#menu:popover-open') && !e.target.closest('#menu, [popovertarget]')
  if (game.allNews && !e.target.closest('#news, #map')) leave()
}, true)
addEventListener('click', (e) => {
  if (!shut || !e.detail) return
  e.preventDefault()
  e.stopImmediatePropagation()
}, true)
addEventListener('click', (e) => {
  if (beyond && e.target.matches('dialog')) e.target.close()
})
$('side').addEventListener('touchstart', (e) => {
  const list = e.target.closest('.scroll')
  pull = { y: e.touches[0].clientY, list: !!list, top: !list?.scrollTop && !$('side').scrollTop }
}, { passive: true })
$('side').addEventListener('touchend', (e) => {
  const moved = e.changedTouches[0].clientY - pull.y
  if (moved > 60 && pull.top) leave()
  else if (moved < -40 && narrow.matches && !pull.list && $('side').classList.contains('city') && !game.full) actions.grow()
}, { passive: true })

$('map').addEventListener('wheel', (e) => {
  e.preventDefault()
  game.world.zoom(Math.exp(e.deltaY * .0012))
}, { passive: false })

let leaving = false
for (const gesture of ['pointerup', 'keydown']) addEventListener(gesture, () => {
  leaving = false
  for (let n = history.state?.guard ?? 0; n < 3; n++) history.pushState({ guard: n + 1 }, '')
}, true)
addEventListener('popstate', () => {
  if (leaving) return
  const top = [...document.querySelectorAll('dialog[open]:not(#home), #menu:popover-open')].at(-1)
  if (top) return top.id === 'menu' ? top.hidePopover() : top.close()
  if (game.moment || game.allNews || game.armed >= 0 || game.full || game.sel) return leave()
  if (!$('home').open) refuse('Go back once more to leave the game.')
  leaving = true
  if (history.state?.guard) history.go(-history.state.guard)
})

const aimAt = (hex) => {
  game.aim = game.hover = hex
  if (hex >= 0 && !inSight(hex)) game.world.focus(hex)
  drawHover()
  drawMarks()
  plot()
  trace()
}

const aimable = () => {
  const unit = selectedUnit()
  if (game.state.ending || game.busy) return null
  if (unit) return unit.owner === 0 ? { from: unit.hex, targets: (unit.targets ?? []).map(([hex]) => hex) } : null
  const city = selectedCity()
  return city?.strikes?.length ? { from: city.hex, targets: city.strikes } : null
}

const aimStep = (dx, dy) => {
  const [x, y] = game.world.place(game.aim), column = game.world.place(game.column)[0]
  const next = neighbours(game.aim).map((hex) => {
    const [a, b] = game.world.place(hex)
    return { hex, ahead: Math.round(((a - x) * dx + (b - y) * dy) / Math.hypot(a - x, b - y) * 10), off: Math.abs(a - column) }
  }).filter((n) => n.ahead > 4).sort((a, b) => b.ahead - a.ahead || a.off - b.off)[0]
  if (!next) return
  if (dx) game.column = next.hex
  aimAt(next.hex)
}

addEventListener('keydown', (e) => {
  if (!game.world || e.ctrlKey || e.metaKey || e.altKey) return
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
  const open = document.querySelector('dialog[open], #menu:popover-open')
  const screen = { t: openResearch, v: actions.nations, l: openLog, '?': () => $('keys').showModal() }[key]
  const id = { t: 'research', v: 'nations', l: 'log', '?': 'keys' }[key]
  if (screen && !e.repeat && !game.sim && !e.target.closest('input, select') && (!open || open.id === id || open.id === 'menu')) {
    e.preventDefault()
    if (open?.id === id) return open.close()
    open?.hidePopover()
    return screen()
  }
  if (open) return
  if (key === 'm') {
    const who = aimable()
    if (!who) return refuse('Select a unit first. N takes the next one.')
    game.column = who.targets[(who.targets.indexOf(game.aim) + 1) % who.targets.length] ?? (game.aim >= 0 ? game.aim : who.from)
    return aimAt(game.column)
  }
  if (game.aim >= 0) {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key]
    if (way) {
      e.preventDefault()
      return aimStep(...way)
    }
    if (key === 'Enter' || key === ' ') {
      e.preventDefault()
      const hex = game.aim
      aimAt(-1)
      return order(hex)
    }
    if (key === 'Escape') return aimAt(-1)
  }
  if (key === 'Escape') {
    if (game.watcher) return
    if (game.moment || game.allNews || game.armed >= 0 || game.full || game.sel) return leave()
    e.preventDefault()
    return $('menu').showPopover()
  }
  const onControl = e.target.closest('button, input, select')
  if (key === 'Enter' || key === ' ') {
    if (onControl) return
    e.preventDefault()
    if (!e.repeat) press()
    return
  }
  if (e.target.closest('input, select')) return
  switch (key) {
    case 'ArrowLeft': case 'a': game.world.pan(60, 0); break
    case 'ArrowRight': case 'd': game.world.pan(-60, 0); break
    case 'ArrowUp': case 'w': game.world.pan(0, 60); break
    case 'ArrowDown': case 's': game.world.pan(0, -60); break
    case 'q': game.world.spin(-.25); break
    case 'e': game.world.spin(.25); break
    case '+': case '=': game.world.zoom(.85); break
    case '-': game.world.zoom(1.18); break
    case 'n':
      nextIdle()
      break
    case 'b': case 'f': case 'x': case 'z': case 'r': case 'u': case 'Delete':
      if (!e.repeat) $('side').querySelector({ b: '[data-verb=found]', f: '[data-verb=fortify]', x: '[data-verb=skip]', z: '[data-verb=sleep]', r: '[data-verb=explore]', u: '[data-verb=upgrade]', Delete: '[data-act=disband]' }[key])?.click()
      break
    default: return
  }
  e.preventDefault()
})

addEventListener('resize', () => {
  game.world?.pan(0, 0)
  if ($('research').open) drawResearch()
})
addEventListener('focus', () => catchUp())
narrow.addEventListener('change', () => game.state && draw())

for (const gesture of ['pointerdown', 'keydown', 'wheel']) addEventListener(gesture, () => {
  game.hand = performance.now()
}, { capture: true, passive: true })

for (const gesture of ['pointerdown', 'keydown']) addEventListener(gesture, () => {
  game.world?.finish?.()
  touched = true
  wake()
}, true)
drawSwitches()
$('volume').value = localStorage.volume ?? .8
sound.volume(+$('volume').value)
$('volume').addEventListener('input', (e) => sound.volume(+(localStorage.volume = e.target.value)))
setInterval(listen, 600)

navigator.serviceWorker?.register('sw.js').catch(() => {})
beat()
const [rules, state] = await Promise.all([request('/rules'), request('/game')]).catch((error) => {
  $('news').hidden = false
  paint($('news'), fill('load-error', { text: error.message }))
  $('main').textContent = 'Try again'
  $('main').disabled = false
  $('main').onclick = () => location.reload()
  return new Promise(() => {})
})
game.rules = rules
tips = createTips({ fill, rules, coming, state: () => game.state, tiles: () => game.tiles, sel: () => game.sel, place: (h, up) => game.world.place(h, up), pick: (x, y) => game.world.pick(x, y), way: wayTo, word: unitWord, levelsUp, fine: () => fine.matches })
begin(state)
if (location.hash.startsWith('#join=')) joinByLink()
else {
  const alive = await request('/alive').catch(() => null)
  if (alive?.pair !== undefined) {
    $('home-multi').hidden = false
    pairing(alive.pair)
  }
  await openHome()
  if (state.turn === 1 && !state.cities.length) {
    game.hint = null
    draw()
  }
}
