import { draw } from './hud.js'
import { adopt, receive, request } from './link.js'
import { soundOn } from './moments.js'
import { $, css, fill, fixedColours, game, inTurns, keep, levelNames, logged, narrow, nationName, nationStyle, ownCities, ownUnits, paint, raiderColour, sound, still, turnsFor } from './page.js'
import { barred, drawNews, meter } from './panels.js'
import { drawMain, gap } from './play.js'

export const otherName = () => game.rules.nations[game.pair.nations[1 - game.pair.me]]?.name ?? 'the other player'

export const hasEnded = (other) => !!game.pair?.ended?.includes(other ? 1 - game.pair.me : game.pair.me)

export const partner = () => {
  const nation = game.rules.nations[game.pair.nations[1 - game.pair.me]]?.name
  return nation ? `the ${nation} player` : 'the other player'
}

export const pairWait = () => {
  if (game.pair?.phase === 'joining') return { label: 'Waiting for player', run: () => $('pair').showModal() }
  if (hasEnded(0)) return { label: 'Take back', next: `Waiting for ${otherName()}`, run: () => pairAsk({ do: 'takeback' }) }
}

export const pairing = (pair) => {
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

export const drawPair = () => {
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

export const pairWish = () => {
  const nation = +(localStorage.pairNation ||= Math.floor(Math.random() * game.rules.nations.length))
  const world = +(localStorage.pairWorld ?? 0)
  return { nation: game.rules.nations[nation] ? nation : 0, world: game.rules.worlds[world] ? world : 0, level: +(localStorage.level ?? 1), of: game.rules.nations.length }
}

export const pairAsk = async (body) => {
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
export const drawNations = () => {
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
    const short = i && n.alive && n.giftPrice > 0 ? barred(n.giftPrice, i) : ''
    const gift = i && n.alive && n.giftPrice > 0 ? fill(short ? 'gift-off' : 'gift', { nation: i, price: n.giftPrice }) : ''
    const met = i && n.alive && !n.war && n.friendWhy !== undefined
    const friend = met && !n.friend ? fill(n.canFriend ? 'friend' : 'friend-off', { nation: i }) : ''
    const borders = met && n.openWhy !== undefined && !n.open ? fill(n.canOpen ? 'open' : 'open-off', { nation: i }) : ''
    return fill('nation-row', { dot: dotOf(i), name: nationName(i), status: `${status}${n.offered && n.alive && !s.ending ? ', offers peace' : ''}${n.truce ? `, will not attack for ${inTurns(n.truce)}` : ''}${n.friend ? `, friends for ${inTurns(n.friend)}` : ''}${n.open ? `, borders open for ${inTurns(n.open)}` : n.borders ? ', borders closed to you' : ''}`, score: n.score, might: n.might, techs: `${n.techs} ${n.techs === 1 ? 'technology' : 'technologies'}`, refusal: (actions.includes('disabled') ? fill('small', { text: n.asked ? 'Waiting for their answer.' : n.war ? 'They will not talk about peace yet.' : s.turn < 10 ? 'War is possible from turn 10.' : peace + 10 > s.turn ? `Peace holds until turn ${peace + 10}.` : 'A peace treaty holds for 10 turns.' }) : '') + (short ? fill('small', { text: `Gift: ${short}.` }) : '') + (friend && !n.canFriend && n.friendWhy ? fill('small', { text: `Friendship: ${n.friendWhy.replace(/\.$/, '')}.` }) : '') + (borders && !n.canOpen && n.openWhy ? fill('small', { text: `Open borders: ${n.openWhy.replace(/\.$/, '')}.` }) : ''), actions: show + gift + friend + borders + actions })
  }).join('')
  const war = met || s.nations.some((n) => n.heard) ? fill('war-and-peace', { nations, more: s.nations.some((n) => n.type < 0) ? fill('nations-more') : '' }) : ''
  paint($('nations-body'), fill('nations', { unmet: (s.condition ? fill('small', { text: `This world: ${s.condition.name}. ${s.condition.text}` }) : '') + (met ? '' : fill('nations-unmet')), ways: rows, war }))
}

export const dotOf = (i) => fill('dot', { nation: nationStyle(i), type: game.state.nations[i]?.type })

export const standings = () => {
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
  const studied = (i) => s.nations[i].study >= 0 ? [`Arrives in ${inTurns(s.nations[i].study)}`, 1] : [`${total - (i ? s.nations[i].techs : s.techs.length)} ${total - (i ? s.nations[i].techs : s.techs.length) === 1 ? 'technology' : 'technologies'} to go`, (i ? s.nations[i].techs : s.techs.length) / total]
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
    { key: 'score', name: 'Points', short: `Most when turn ${s.turns} ends, ${Math.max(0, s.turns - s.turn)} turns left`, you: [met.length ? `${s.nations[0].score}, ${gap < 0 ? -gap + ' behind' : gap ? 'ahead by ' + gap : 'level'}` : `${s.nations[0].score}`, -1], rival: met.length && [scoreLead, `${s.nations[scoreLead].score}`, -1], take: `Have the most points when turn ${s.turns} ends.`, stop: 'Grow, research, raise culture and do great deeds.', moonLine },
  ]
  const soon = flying ? `${nationName(flying)} wins in ${inTurns(s.nations[flying].study)}` : met.some((i) => held(i) > 1 && held(i) === count - 1) ? `${nationName(capitalLead)} needs 1 more capital` : ''
  const mine = s.nations[0].study >= 0 ? `You win in ${inTurns(s.nations[0].study)}` : held(0) > 1 && held(0) === count - 1 ? 'You need 1 more capital' : ''
  return { ways, met: met.length, near: soon || mine, mine: !soon && !!mine }
}

export const capitalsHeld = (i) => {
  const s = game.state, nation = s.nations[i]
  const capitals = s.cities.filter((c) => c.capital)
  const home = game.rules.nations[nation.type].cities[0]
  return capitals.filter((c) => c.owner === i).length + (nation.alive && !capitals.some((c) => c.name === home) ? 1 : 0)
}

export const wayDetail = (w) => {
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

export const openNations = () => {
  drawNations()
  $('nations').showModal()
}

export const openNew = (mine = game.state.nations[0].type) => {
  const words = {
    Rome: [['All Roads Lead to Rome', 'A Monument in every new city, routes home pay +1 gold, foot soldiers +3 strength and can work one tile each.'], ['Legionary', 'A stronger Swordsman.'], ['Bath', 'An Aqueduct at half price with 2 more room.']],
    Egypt: [['Gift of the River', 'Wonders cost 15% less, builders help raise them, traders from abroad pay you 2 gold.'], ['War Chariot', 'A cheap early chariot that needs no horses.'], ['Sphinx', 'Builders raise it for culture, more beside a wonder.']],
    Mongolia: [['Horse Lords', 'Riders +6 strength and may take over a beaten rider, soldiers move 1 further, pastures +2 production.'], ['Horse Archer', 'A rider who shoots, earlier and cheaper than the knight\'s charge.'], ['Ordu', 'A Stable whose riders move 1 further.']],
    Greece: [['Plato\'s Republic', 'One more free card slot, every city +1 science, any technology of your era in any order.'], ['Hoplite', 'A stronger Spearman.'], ['Acropolis', 'A Monument at half price with culture from the hills.']],
    Norway: [['Knarr', 'Coast tiles +1 production, coast cities start with a Lighthouse, foot soldiers +1 strength.'], ['Berserker', 'A faster, stronger Swordsman.'], ['Stave Church', 'A Temple that draws work from forests.']],
    China: [['Dynastic Cycle', 'Deeds give half a study, builders work 2 times more, cities grow faster, settlers cost no citizen.'], ['Repeating Crossbow', 'A Crossbowman that shoots harder.'], ['Great Wall', 'Builders raise it on your land: gold, and strength for its guard.']],
    France: [['Grand Tour', 'Medieval, Renaissance and Industrial wonders are built 20% faster.'], ['Garde Impériale', 'A stronger Line Infantry.'], ['Château', 'Builders raise it for culture and gold.']],
    Ottomans: [['Great Turkish Bombard', 'Siege units are built 50% faster.'], ['Janissary', 'A stronger, cheaper Musketman.'], ['Grand Bazaar', 'A cheaper Bank with 2 more gold.']],
    Nubia: [['Ta-Seti', 'Ranged units are built 50% faster.'], ['Pítati Archer', 'A stronger Archer that moves 3.'], ['Nubian Pyramid', 'Builders raise it on desert for food and culture.']],
    'Gran Colombia': [['Ejército Patriota', 'All units move 1 further.'], ['Llanero', 'A Cavalry that costs less to keep.'], ['Hacienda', 'Builders raise it for gold and production.']],
    Sumeria: [['Epic Quests', 'A cleared raider camp also gives a village reward.'], ['War-Cart', 'An early, strong chariot.'], ['Ziggurat', 'Builders raise it on flat land for science.']],
    Aztec: [['Gifts for the Tlatoani', 'Each luxury gives your units +1 strength; builders work on buildings.'], ['Eagle Warrior', 'A stronger Warrior that can take Builders.'], ['Tlachtli', 'A ball court for culture.']],
    Persia: [['Satrapies', 'One more trade route, richer routes home.'], ['Immortal', 'A swordsman that also shoots.'], ['Pairidaeza', 'Builders raise the garden for gold and culture.']],
    Russia: [['Mother Russia', 'Tundra gives production and culture; new cities claim 8 more tiles.'], ['Cossack', 'Fast cavalry, stronger at home.'], ['Lavra', 'A cheap Shrine with more culture.']],
    Zulu: [['Amabutho', 'Spear and melee units +3 strength and faster experience.'], ['Impi', 'A cheap pikeman with low upkeep.'], ['Ikanda', 'A cheap Barracks with housing.']],
    England: [['Workshop of the World', 'Workshops, Factories and Power Plants go up 20% faster.'], ['Redcoat', 'Far stronger away from home.'], ['Royal Navy Dockyard', 'A cheap Harbour with more gold.']],
    Korea: [['Three Kingdoms', 'With a Seowon, worked Mines give science and Farms food.'], ['Hwacha', 'Very strong shot, but not after moving.'], ['Seowon', 'A cheap Library with more science.']],
    Japan: [['Divine Wind', 'Units on the coast +5 strength; temples and barracks go up twice as fast.'], ['Samurai', 'Fights at full strength while wounded.'], ['Electronics Factory', 'A Factory with more production and culture.']],
  }
  $('pick-nation').innerHTML = game.rules.nations.map((n, i) => fill(i === mine ? 'pick-nation-on' : 'pick-nation', { i, name: n.name, text: words[n.name]?.map(([title, line]) => fill('nation-gift', { title, line })).join('') ?? n.text })).join('')
  $('pick-world').innerHTML = game.rules.worlds.map((w, i) => fill(i === game.state.world ? 'pick-world-on' : 'pick-world', { i, name: w.name })).join('')
  $('pick-seed').value = ''
  const last = game.rules.techs.find((t) => t.victory)?.name
  $('new-ways').textContent = last ? `Three ways to win: learn ${last} first, hold every nation's capital, or have the most points when turn ${game.rules.tuning.turns} ends.` : ''
  $('new-form').elements.level.value = localStorage.level ?? '1'
  $('kept-here').hidden = window.browserOnly !== true
  $('new-error').hidden = true
  $('new').showModal()
  sound.play('theme')
}

export const openEnd = () => {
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
  const told = space ? s.winner === 0 ? 'Your people learned all there was to learn. History will remember them. ' : `They learned everything first. You had ${game.rules.techs.length - 1 - s.techs.length} technologies to go. ` : ''
  $('end-line').textContent = `${told}You came ${['1st', '2nd', '3rd'][place - 1] ?? `${place}th`} of ${s.nations.length}${how ? `: ${how}` : ''}. Turn ${s.turn}. Your points ${s.nations[0].score}${rival ? `, best rival ${nationName(at)} ${rival.score}` : ''}.`
  $('end-world').textContent = `${nationName(0)} on a ${game.rules.worlds[s.world].name} world. Map ${s.seed}.`
  $('end').classList.toggle('short', !s.moments && !s.history)
  if ($('home').open) $('home').close()
  if (!$('end').open) $('end').showModal()
  const turns = s.moments ? fill('end-turns', { title: s.moments.length === 5 ? 'Five turns' : 'Turns', list: turnList(s.moments.map(([turn, text, hex], i) => [i + 1, `Turn ${turn}. ${text}`, hex])) }) : ''
  $('end-body').innerHTML = fill('end', { turns, chart: s.history ? fill('end-chart') : '', table: scoreTable(ranked.map(([, i]) => i)) })
  if (s.history) $('end-chart').innerHTML = chart($('end-chart').clientWidth)
  if (sim) $('end-line').textContent = `Turn ${s.turn}. The next simulation starts by itself.`
  $('end-how').hidden = sim || !gone
  $('end-how').textContent = `You played for ${s.turn} turns; your last city fell to ${s.winner < 0 ? 'raiders' : nationName(s.winner)}.`
  advise()
}

export const advise = async () => {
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

export const turnList = (list) => fill('turns', { list: list.map(([mark, text, hex, mood]) => fill(hex === -1 ? 'turn-plain' : 'turn-go', { mood, act: hex === -3 ? 'spend' : hex < 0 ? 'deeds' : 'place', hex, mark: mark ? fill('small', { text: mark }) : '', text })).join('') })

export const scoreParts = (i) => {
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

export const scoreTable = (order) => {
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

export const chart = (width) => {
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

export const openLog = () => {
  const turns = Map.groupBy(game.log.toReversed(), ([turn]) => turn)
  $('log-body').innerHTML = [...turns].map(([turn, lines]) => fill('log-turn', { turn, list: turnList(lines.map(([, hex, text, worse]) => ['', text, hex, worse ? 'bad' : ''])) })).join('') || fill('log-empty')
  $('log').showModal()
}

export const load = async (path, body) => {
  if (game.busy) return
  stopSim()
  game.busy = true
  game.following = false
  drawMain()
  try {
    const answer = await request(path, body)
    if (body?.turn) keep(answer.run, logged(body.run).filter(([turn]) => turn <= body.turn))
    await adopt(answer)
    if (path === '/new') {
      const picked = game.sel
      game.sel = null
      draw()
      game.world.arrive(ownUnits()[0]?.hex ?? game.state.start, narrow.matches ? 13 : 11)
      setTimeout(() => {
        if (game.state !== answer || game.sel) return
        game.sel = picked
        draw()
      }, still.matches ? 0 : 3500)
    }
    game.busy = false
    drawMain()
    if (game.state.ending) openEnd()
  } catch (error) {
    game.busy = false
    game.error = error.message
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close()
    draw()
    if (path !== '/new') return
    if (!$('pick-nation').childElementCount) openNew()
    $('new-error').textContent = error.message
    $('new-error').hidden = false
    if (!$('new').open) $('new').showModal()
  }
}

export const openSaves = async () => {
  $('keep').hidden = window.browserOnly !== true
  paint($('saves-body'), fill('loading'))
  $('saves').showModal()
  try {
    const runs = await request('/runs')
    paint($('saves-body'), !runs.length ? fill('saves-empty') : runs.map((r) => fill('save', { world: localStorage['shot:' + r.run] ? fill('save-map', { src: localStorage['shot:' + r.run] }) : fill('save-land', { world: r.world }), nation: fill('nation', { colour: css(fixedColours[r.nation] ?? raiderColour) }), name: r.nation, turn: r.turn,
      about: `${r.result[0].toUpperCase() + r.result.slice(1)}, ${new Date(r.date.replace(' ', 'T')).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${r.date.slice(11)}${r.from ? `, continued from turn ${r.from.turn}` : ''}`,
      resume: r.current ? fill('save-current') : fill('save-resume', { run: r.run }), rewind: r.turn > 1 ? fill('save-rewind', { turn: r.turn, before: r.turn - 1, run: r.run }) : '' })).join(''))
  } catch (error) {
    paint($('saves-body'), fill('saves-error', { text: error.message }))
  }
}

export const confirmThen = (text, yes, run) => {
  $('confirm-text').textContent = text
  $('confirm-yes').textContent = yes
  $('confirm').onclose = () => $('confirm').returnValue === 'yes' && run()
  $('confirm').returnValue = ''
  $('confirm').showModal()
}

export const drawSwitches = () => {
  const on = localStorage.hintsOff !== '1'
  $('hints').setAttribute('aria-pressed', on)
  $('hints').textContent = on ? 'Hints on' : 'Hints off'
  $('follow').setAttribute('aria-pressed', localStorage.follow !== 'off')
  $('follow').textContent = `Go to the next thing: ${localStorage.follow === 'off' ? 'off' : 'on'}`
  $('moments-mode').textContent = `Moments: ${{ full: 'Full', short: 'Short', off: 'Off' }[localStorage.moments ?? 'full']}`
  drawSound()
}

export const drawSound = () => {
  const on = soundOn()
  $('sound').setAttribute('aria-pressed', on)
  $('sound').querySelector('use').setAttribute('href', on ? '#i-sound' : '#i-mute')
  $('sound-menu').setAttribute('aria-pressed', on)
  $('sound-menu').textContent = on ? 'Sound on' : 'Sound off'
  if ($('home-sound')) {
    $('home-sound').setAttribute('aria-pressed', on)
    $('home-sound').textContent = on ? 'Sound on' : 'Sound off'
  }
}

export const openHome = async () => {
  if (window.browserOnly) {
    $('home-multi').hidden = false
    await pairAsk({ do: 'peek' })
  }
  $('home').showModal()
  sound.bed('menu')
  await drawHome()
  ;[$('home-together'), $('home-continue'), $('home-new')].find((button) => !button.hidden).focus()
}

$('home').addEventListener('close', () => sound.bed())
export const drawHome = async () => {
  const s = game.state, paired = ['playing', 'lost'].includes(game.pair?.phase)
  const own = paired ? (await request('/runs').catch(() => [])).find((r) => !r.two && !r.current && r.result.startsWith('running')) : null
  const fresh = paired ? !own : s.turn === 1 && !s.cities.length
  game.own = own?.run ?? null
  $('home-together').hidden = !paired
  if (paired) $('home-together').textContent = s.ending ? 'See the result' : `Continue with ${otherName()}, turn ${s.turn}`
  $('home-continue').hidden = fresh
  $('home-continue').textContent = own ? `Continue: ${own.nation}, turn ${own.turn}` : s.ending ? 'See the result' : `Continue: ${nationName(0)}, turn ${s.turn}`
  $('home-continue').classList.toggle('act', !paired)
  $('home-new').classList.toggle('act', fresh && !paired)
}

export const simulate = async (body) => {
  const sim = game.sim
  if (!sim) return
  if (sim.busy) {
    if (body.do === 'view') sim.pending = body
    return
  }
  sim.busy = true
  clearTimeout(sim.timer)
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
    if (game.sim !== sim) return
    drawSim()
    if (state.ending) {
      openEnd()
      sim.timer = setTimeout(() => simulate({ do: 'start' }), 8000)
    } else sim.timer = setTimeout(pulse, localStorage.simPace === 'slow' ? 2500 : 600)
  } catch (error) {
    if (game.sim !== sim) return
    game.error = error.message
    drawNews()
    sim.timer = setTimeout(() => simulate({ do: 'start' }), 5000)
  } finally {
    sim.busy = false
    if (game.sim === sim && sim.pending) {
      const pending = sim.pending
      sim.pending = null
      simulate(pending)
    }
  }
}

export const pulse = () => {
  if (!game.sim) return
  if (document.hidden || document.querySelector('dialog[open], #menu:popover-open')) game.sim.timer = setTimeout(pulse, 500)
  else simulate({ do: 'step' })
}

export const drawSim = () => {
  const { view, nations } = game.state.watch
  paint($('sim-nations'), nations.map(([type, alive], i) => fill(alive ? 'sim-nation' : 'sim-gone', { i, on: i === view, nation: fill('nation', { colour: css(fixedColours[game.rules.nations[type].name]) }), name: game.rules.nations[type].name })).join(''))
  for (const button of $('sim-pace').children) button.setAttribute('aria-pressed', button.dataset.b === (localStorage.simPace ?? 'fast'))
  $('simbar').hidden = false
}

export const stopSim = () => {
  if (!game.sim) return false
  clearTimeout(game.sim.timer)
  game.sim = null
  $('simbar').hidden = true
  document.body.classList.remove('sim')
  return true
}
