import { $, actor, css, cues, eras, fill, game, narrow, nationName, noUnlocks, ownCities, sound, touched, leaderOf } from './page.js'
import { drawHint, drawNews, effect, hideHint } from './panels.js'
import { openLeader } from './leader.js'
import { capitalsHeld, openNations } from './screens.js'
import { openResearch, unlocks } from './tree.js'

export const showMoment = (state, before, asked) => {
  if (game.sim || before?.run !== state.run || state.ending) return endMoment()
  const era = (s) => Math.max(0, ...s.techs.map((t) => game.rules.techs[t].era))
  const mine = state.nations[0], gain = mine.score - before.nations[0].score
  const points = gain > 0 ? `+${gain} points` : ''
  const met = state.nations.findIndex((n, i) => i && n.type >= 0 && before.nations[i].type < 0)
  const city = !before.cities.some((c) => c.owner === 0) && state.cities.find((c) => c.owner === 0)
  const gift = state.news.find(([kind]) => kind === 9)
  const span = game.rules.tuning.ageTurns, ageNumber = (s) => Math.floor((s.turn - 1) / span) + 1
  const dawn = span && state.nations[0].age !== undefined && ageNumber(state) > 1 && (asked || ageNumber(state) > ageNumber(before))
  const last = before.turn < state.turns - 10 && state.turn >= state.turns - 10
  const great = greatMoment(state, before)
  let moment = null
  if (last) {
    const rival = state.nations.map((n, i) => i).filter((i) => i && state.nations[i].score >= 0 && state.nations[i].alive).sort((a, b) => state.nations[b].score - state.nations[a].score)[0]
    const lead = rival && mine.score - state.nations[rival].score
    moment = { id: 10, owner: 0, symbol: 'culture', headline: 'Ten turns remain', sentence: rival ? `10 turns remain. ${lead >= 0 ? 'You lead' : nationName(rival) + ' leads you'} by ${Math.abs(lead)} points.` : '', numbers: '', time: 8000, open: openNations, cue: 'score' }
  } else if (dawn) {
    const age = state.nations[0].age, deeds = before.nations[0].deeds, short = game.rules.tuning.ageGolden - deeds
    const headline = `${eras[Math.min(ageNumber(state), eras.length) - 1]} ${['Dark', 'Normal', 'Golden', 'Heroic'][age + 1]} Age`
    const sentence = ['Hard times. Your dedication earns deeds, the way back up.', 'Your dedication earns deeds towards a golden age.', 'Your dedication pays its bonus for the whole age.', 'Your people rise again: two dedications, both pay their bonus.'][age + 1]
    const gifts = { Monumentality: ['A deed for each building finished', 'Builders move 2 further; Builders and Settlers bought 30% cheaper'], 'Free Inquiry': ['A deed for each eureka', 'Eurekas give 10% more; Library and University +1 science'], 'Pen, Brush and Voice': ['A deed for each inspiration', 'Inspirations give 10% more; every city +2 culture'], 'Reform the Coinage': ['A deed for each trade route sent', 'Routes cannot be cut; every route +3 gold'], 'Heartbeat of Steam': ['2 deeds for each late building', '10% production towards wonders of the age'], 'To Arms!': ['A deed for each unit beaten', 'Soldiers built 15% faster'], 'Sky and Stars': ['A deed for each technology of the latest era', 'Technologies of the latest era 10% cheaper'] }
    const picks = (state.turn - 1) % span >= 5 ? '' : (game.rules.dedications ?? []).map((d, i) => ageNumber(state) >= d.from && ageNumber(state) <= d.to && (!state.nations[0].vowed || state.nations[0].vows >> i & 1) ? fill('dedication', { i, picked: !!(state.nations[0].vows >> i & 1), art: `ded-${d.name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '')}`, name: d.name, gift: gifts[d.name]?.[age > 0 ? 1 : 0] ?? '' }).replace(state.nations[0].vowed ? ' data-act="dedicate"' : '', '') : '').join('')
    moment = { id: 16, age: ['dark', 'normal', 'golden', 'heroic'][age + 1], scene: `m-${['dark', 'normal', 'golden', 'heroic'][age + 1]}-age`, owner: 0, symbol: 'culture', headline, sentence, numbers: asked || !(deeds >= 0) ? '' : `Your deeds: ${deeds}.${short > 0 ? ` ${short} more would have made it golden.` : ''}`, picks, time: picks ? 60000 : 8000, cue: age > 0 ? 'golden age' : age < 0 ? 'dark age' : 'era' }
  } else if (great) {
    moment = great
  } else if (era(state) > era(before)) {
    const tech = game.rules.techs[state.techs.find((t) => game.rules.techs[t].era === era(state))]
    const opens = unlocks(tech.name)
    moment = { id: 4, scene: `bg-era-${Math.min(era(state), 5)}`, owner: 0, symbol: 'science', headline: `The ${(game.rules.eras ?? eras)[era(state)]} age`, sentence: `${tech.name} opens a new time.`, numbers: [opens !== noUnlocks && `Now possible: ${opens}`, `+${game.rules.tuning.scorePerTech} points`].filter(Boolean).join(' \u00b7 '), time: 6000, open: openResearch, cue: 'era' }
  } else if (met > 0) {
    const ruler = leaderOf(met)
    moment = { id: 3, face: `url(portrait-${state.nations[met].type}.webp)`, scene: `bg-nation-${state.nations[met].type}`, owner: met, symbol: 'capital', headline: ruler?.name ?? nationName(met), sentence: ruler ? `\u201c${ruler.lines.met}\u201d` : '', numbers: ruler ? nationName(met) : '', time: 6000, open: () => openLeader(met) }
  } else if (gift) {
    const [, hex, prize] = gift
    moment = { id: 2, scene: 'm-village', owner: 0, symbol: ['gold', 'science', 'culture', 'scout'][prize], headline: 'The village welcomes you', sentence: ['Its elders share their stores.', 'Its elders share what they know.', 'Its people teach you their songs.', 'Its hunters draw you the land around.'][prize], numbers: ['+80 gold', state.research >= 0 ? `+30 science towards ${game.rules.techs[state.research].name}` : '+30 science', '20 culture for the nearest city', 'Land within 5 tiles revealed'][prize], time: 4000, hex }
  } else if (city) {
    moment = { id: 1, scene: 'm-first-city', owner: 0, symbol: 'city', headline: city.name, sentence: 'Your wanderers have a home.', numbers: [`Capital of ${nationName(0)}`, points].filter(Boolean).join(' \u00b7 '), time: 6000, hex: city.hex }
  }
  const mode = localStorage.moments ?? 'full'
  if (!moment || mode === 'off' && !asked) return
  endMoment()
  const seen = JSON.parse(localStorage.momentsSeen ?? '{}')
  const short = !moment.picks && (mode === 'short' || seen[moment.id] >= 3)
  localStorage.momentsSeen = JSON.stringify({ ...seen, [moment.id]: (seen[moment.id] ?? 0) + 1 })
  const words = `${moment.headline} ${moment.sentence} ${moment.numbers}`.split(/\s+/).length
  game.moment = { ...moment, left: short ? 2500 : moment.picks ? moment.time : Math.min(10000, Math.max(moment.time, 2000 + 300 * words)) }
  const el = $('moment')
  el.innerHTML = fill('moment')
  Object.assign(el.dataset, { id: moment.id, owner: moment.owner, age: moment.age ?? '' })
  el.classList.toggle('short', short)
  el.classList.toggle('big', !short && !moment.picks && moment.time >= 8000)
  el.classList.toggle('painted', !!moment.scene && !short)
  if (moment.scene && !short) el.querySelector('.scene').src = `${moment.scene}.webp`
  el.style.setProperty('--nation', css(game.colours[moment.owner]))
  el.style.setProperty('--face', moment.face ?? 'none')
  el.querySelector('.picture use').setAttribute('href', '#i-' + moment.symbol)
  for (const part of ['headline', 'sentence', 'numbers']) el.querySelector('.' + part).textContent = moment[part]
  if (moment.picks) el.querySelector('.picks').innerHTML = moment.picks
  el.hidden = false
  el.style.translate = ''
  if (moment.hex >= 0) {
    const [x, y, depth] = game.world.place(moment.hex), box = el.getBoundingClientRect()
    if (depth > 0 && x > box.left - 40 && x < box.right + 40 && y > box.top - 40 && y < box.bottom + 60) {
      const panel = $('side').getBoundingClientRect(), min = panel.width && panel.left < innerWidth / 2 ? panel.right + 8 : 8, max = innerWidth - 8 - box.width
      const [near, far] = x < innerWidth / 2 ? [x + 60, x - 60 - box.width] : [x - 60 - box.width, x + 60]
      const left = near >= min && near <= max ? near : Math.max(min, Math.min(far, max))
      el.style.translate = narrow.matches ? `0 ${Math.min(innerHeight - 90, y + 60) - box.top}px` : `${left - box.left}px 0`
    }
  }
  if (moment.cue) sound.play(moment.cue + (short ? ' short' : ''))
  const turn = state.turn
  game.ticker = setInterval(() => {
    if (game.state.turn > turn + 1) {
      game.news.push([0, moment.hex ?? -1, 0, [moment.headline, moment.sentence].filter(Boolean).join('. ')])
      endMoment()
      return drawNews()
    }
    const waits = $('moment').matches(':hover') || document.querySelector('dialog[open]') || narrow.matches && $('side').classList.contains('full')
    if (!waits && (game.moment.left -= 250) <= 0) endMoment()
  }, 250)
}

export const greatMoment = (state, before) => {
  const news = (kind, part) => state.news.find(([k, , , text]) => k === kind && text.includes(part))
  const gain = state.nations[0].score - before.nations[0].score
  const taken = news(6, 'You captured'), fallen = news(6, 'your city'), wonder = news(2, ' completed the wonder ') ?? news(2, ' finished the ') ?? news(2, ' landed on the Moon')
  if (taken || fallen) {
    const [, hex] = taken ?? fallen
    const old = before.cities.find((c) => c.hex === hex), town = state.cities.find((c) => c.hex === hex)
    if (old && town) return taken ? {
      id: 8, scene: 'm-city-taken', owner: old.owner, symbol: old.capital ? 'capital' : 'city', hex,
      headline: old.capital ? `${town.name} has fallen to you` : `${town.name} is yours`,
      sentence: old.capital ? `The heart of ${nationName(old.owner)} is in your hands.` : `Taken from ${nationName(old.owner)}.`,
      numbers: old.capital ? `${capitalsHeld(0)} of ${state.nations.length} capitals` : [`${town.people} citizens`, gain > 0 && `+${gain} points`].filter(Boolean).join(' \u00b7 '),
      time: old.capital ? 8000 : 6000,
    } : { id: 8, scene: old.capital ? 'm-capital-lost' : 'm-city-lost', owner: town.owner, symbol: 'city', hex, headline: `${old.name} has fallen`, sentence: `${nationName(town.owner)} holds it now.`, numbers: gain < 0 ? `${-gain} points lost` : '', time: 6000 }
  }
  const declared = news(7, 'declared war on you')
  if (declared) {
    const rival = actor(declared[3]), name = nationName(rival)
    const line = leaderOf(rival)?.lines.war
    if (rival > 0) return { id: 13, scene: 'm-war', owner: rival, symbol: 'capital', headline: `${name} declares war`, sentence: line ? `\u201c${line}\u201d` : '', numbers: '', time: 8000, hex: state.cities.find((c) => c.owner === rival)?.hex ?? state.units.find((u) => u.owner === rival)?.hex, open: openNations }
  }
  const peace = news(8, 'Peace with '), friend = peace ? state.nations.findIndex((n, i) => i && n.type >= 0 && peace[3] === `Peace with ${nationName(i)}`) : 0
  if (friend > 0) return { id: 15, scene: 'm-peace', owner: friend, symbol: 'capital', headline: `Peace with ${nationName(friend)}`, sentence: leaderOf(friend) ? `${leaderOf(friend).name}: “${leaderOf(friend).lines.peace}”` : 'The fighting is over.', numbers: '', time: 6000, open: openNations }
  const final = game.rules.techs.find((t) => t.victory)?.name
  const space = final && (news(2, final) ?? news(16, ` finishes ${final} in `) ?? news(16, ' left to stop ') ?? news(16, ` to ${final}. Hold `))
  if (space) {
    const [, , , text] = space, owner = Math.max(0, actor(text)), [, headline, sentence] = text.match(/^(.*?)(?:\. |: )(.*)$/)
    const hex = state.nations[owner].studyAt
    return { id: 14, scene: 'm-space', owner, symbol: 'science', headline, sentence, numbers: '', time: 10000, open: openNations, hex: hex >= 0 ? hex : undefined }
  }
  if (wonder) {
    const [, hex, value, text] = wonder
    const { name, victory } = game.rules.buildings[value], owner = actor(text), who = text.split(/ (?:completed|finished|landed) /)[0]
    if (victory) {
      const points = game.rules.tuning.moonPoints + game.rules.tuning.scorePerWonder, left = `${state.turns - state.turn} turns remain`
      const home = state.cities.find((c) => c.owner === 0 && c.built.includes(value))
      return owner === 0 ? { id: 11, scene: 'm-space', owner, symbol: 'science', hex: home?.hex, headline: 'Footsteps on the Moon', sentence: `${home?.name ?? who} sent them. The whole world looked up.`, numbers: `+${points} points \u00b7 ${left}`, time: 10000 }
        : { id: 12, scene: 'm-space', owner: Math.max(0, owner), symbol: 'science', headline: `${who} stands on the Moon`, sentence: 'The whole world looked up, to them.', numbers: `+${points} points for ${owner > 0 ? who : 'them'} \u00b7 ${left}`, time: 6000 }
    }
    if (owner === 0) return { id: 5, scene: 'm-wonder', owner, symbol: 'culture', hex, headline: name, sentence: `${who} has raised it for all time.`, numbers: [gain > 0 && `+${gain} points`, effect(100 + value)].filter(Boolean).join(' \u00b7 '), time: 8000 }
    const town = before.cities.find((c) => c.owner === 0 && c.item === 100 + value)
    return { id: 6, owner: Math.max(0, owner), symbol: 'culture', hex, headline: `${name} is gone`, sentence: `${who} finished it first.`, numbers: town ? `${town.name} keeps the ${town.stock} production for other work.` : '', time: 6000 }
  }
  const lost = state.news.find(([k]) => k === 5)
  const veteran = lost && before.units.find((u) => u.owner === 0 && u.type === lost[2] && u.level && !state.units.some((o) => o.id === u.id))
  if (veteran) return { id: 7, owner: 0, symbol: game.rules.units[veteran.type].class, hex: lost[1], headline: `Your ${game.rules.units[veteran.type].name} has fallen`, sentence: '', numbers: '', time: 4000 }
  return null
}

export const endMoment = () => {
  if (!game.moment) return
  clearInterval(game.ticker)
  game.moment = null
  $('moment').hidden = true
  drawHint()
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
  if (s && soundOn()) sound.start({ seed: s.seed, nation: s.nations[0].type, era: Math.max(0, ...s.techs.map((t) => game.rules.techs[t].era)), over: !!s.ending })
}

export const hear = (state, before) => {
  if (touched) wake()
  for (const [kind, at, value, text, cue] of state.news) {
    const deed = kind !== 2 ? null : text.startsWith('You begin ') ? 'space begun' : text.includes(' to stop them') ? 'space rival' : text.startsWith('You were first with') ? 'wonder short' : text.includes(' was first with') ? 'lost' : text.includes('Your work on') ? '' : text.includes(' is stopped: ') ? 'victory near' : null
    const name = deed ?? (cue || kind === 16 ? cue : kind === 0 ? text.startsWith('You') && 'found city' : kind === 2 ? actor(text) === 0 ? game.rules.buildings[value]?.victory ? 'moon landing' : 'wonder' : /Moon/.test(text) ? 'moon' : 'lost' : kind === 6 ? actor(text) === 0 ? 'city taken' : text.includes('your city') && (before?.cities.some((c) => c.hex === at && c.capital && c.owner === 0) ? 'capital lost' : 'city lost') : kind === 7 ? /you/i.test(text) && 'war' : kind === 8 ? text.startsWith('Peace') ? 'peace' : text.startsWith('You met') ? 'city-state met' : text.endsWith(' now follows you.') && 'friendship' : cues[kind])
    if (name) sound.play(kind === 1 ? value >= 100 ? 'built' : game.rules.buildings[value]?.site === 'coast' ? 'build coast' : name : name)
    if (kind === 12) sound.play(actor(text) === 0 ? 'city taken' : 'lost')
  }
  if (before?.seed === state.seed && state.units.some((u) => u.owner === 0 && before.units.some((o) => o.id === u.id && o.level < u.level))) sound.play('promoted')
  if (before?.seed === state.seed && state.cities.some((c) => c.owner === 0 && before.cities.some((o) => o.id === c.id && o.people < c.people))) sound.play('grow')
}

export const listen = () => {
  if (!game.world || game.heard || !soundOn()) return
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
