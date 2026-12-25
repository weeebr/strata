import { askAt, closeChoice, eaten, inTown } from './choice.js'
import { draw, drawMarks, drawPick, drawSide } from './hud.js'
import { queue, say } from './link.js'
import { dedicationDue, endMoment, showMoment } from './moments.js'
import { agree, $, atWar, fill, fine, game, idle, inTurns, itemName, minorOf, narrow, nationName, ownCities, ownUnits, paint, selectedCity, selectedUnit, sound, turnsFor, verbs, water } from './page.js'
import { afloat, canSea, openTile } from './sea.js'
import { swapMate, swapSign, trace } from './way.js'
import { barsCity, buildSites, drawHover, drawNews, errand, pending } from './panels.js'
import { minorAt } from './city-states.js'
import { advice } from './sites.js'
import { confirmThen, hasEnded, openEnd, otherName, pairWait } from './screens.js'
import { dropAt, warAsk } from './war.js'
import { culture, fits, openGovernment, openResearch, turnsToLearn } from './tree.js'

export const press = (force) => {
  if (game.sim || game.busy || performance.now() - game.since <= 300) return
  if (force === true && !game.state.ending) return say([verbs.end, 0, 0])
  const step = pairWait() ?? nextStep()
  if (!narrow.matches && step.label === 'Choose production' && game.sel?.kind === 'city' && game.sel.id === step.sel.id) return $('side').querySelector('[data-act=produce]:not(:disabled)')?.focus()
  const open = narrow.matches && ['Choose production', 'Send trade route'].includes(step.label) && game.sel?.kind === 'city' && game.sel.id === step.sel.id
  step.run()
  if (!open) return
  game.full = true
  draw()
}

export const hostile = (u) => u.owner !== 0 && game.rules.units[u.type].class !== 'civil' && atWar(u.owner)

export const threatened = () => {
  const foes = game.state.units.filter(hostile)
  const close = (hex) => foes.some((f) => gap(f.hex, hex) < 3.6)
  const under = [
    ...ownCities().filter((c) => c.health < game.rules.tuning.cityHealth && close(c.hex)).map((c) => ({ key: `city${c.id}`, label: `${c.name} under attack`, sel: { kind: 'city', id: c.id }, hex: c.hex })),
    ...ownUnits().filter((u) => u.moves > 0 && u.goal < 0 && (game.rules.units[u.type].class === 'civil' && !ownCities().some((c) => c.hex === u.hex) || u.health < 50) && close(u.hex)).map((u) => ({ key: `unit${u.id}`, label: `${game.rules.units[u.type].name} in danger`, sel: { kind: 'unit', id: u.id, type: u.type, owner: 0 }, hex: u.hex })),
  ]
  for (const key of game.warned) if (!key.includes(':') && ![...ownCities().map((c) => [`city${c.id}`, c.hex]), ...ownUnits().map((u) => [`unit${u.id}`, u.hex])].some(([k, hex]) => k === key && close(hex))) game.warned.delete(key)
  return under.filter((d) => !game.warned.has(d.key) && !game.warned.has(`${d.key}:${game.state.turn}`))
}

export const asks = (u) => idle(u) && !useless(u) && !u.exploring && !!(u.reach?.length || u.targets?.length || u.improve?.length || u.found) && !game.passed.has(`next${u.id}:${game.state.turn}`) && (!game.passed.has(`moved${u.id}:${game.state.turn}`) || !!u.targets?.length || !!u.improve?.length)

export const useless = (u) => {
  const { name } = game.rules.units[u.type]
  return !u.improve?.length && !u.chores?.length && !u.found && name === 'Builder' && errand(u) < 0
}

const striking = () => ownCities().filter((c) => c.strikes.length && !game.passed.has(`strike${c.id}:${game.state.turn}`))

export const nextIdle = () => {
  const waiting = ownUnits().filter((u) => idle(u) && !useless(u))
  const next = waiting[(waiting.findIndex((u) => u.id === selectedUnit()?.id) + 1) % waiting.length]
  if (next) choose({ kind: 'unit', id: next.id, type: next.type, owner: 0 }, next.hex)
}

export const nextStep = () => {
  const s = game.state
  if (s.ending) return { label: 'Show result', run: openEnd }
  const alarm = pending().find((p) => ['town', 'nation'].includes(p.sel.of)) ?? threatened()[0]
  if (alarm) return { label: alarm.label, sel: alarm.sel, hex: alarm.hex, run: () => {
    game.warned.add(alarm.key)
    choose(alarm.sel, alarm.hex)
  } }
  const settler = !ownCities().length && ownUnits().find((u) => u.found && idle(u))
  if (settler) return {
    label: 'Found city',
    run: () => say([verbs.found, settler.id, 0]),
  }
  const near = (hex) => game.at >= 0 && game.world ? gap(hex, game.at) : 0
  const city = ownCities().filter((c) => c.item < 0 && c.options.length).sort((a, b) => near(a.hex) - near(b.hex))[0]
  if (city) return { label: 'Choose production', sel: { kind: 'city', id: city.id }, hex: city.hex, run: () => choose({ kind: 'city', id: city.id }, city.hex) }
  if (s.research < 0 && s.studies.length) return { label: 'Choose research', sel: { kind: 'research' }, run: () => openResearch() }
  if (dedicationDue()) return { label: 'Choose dedication', run: () => showMoment(s, s, true) }
  const civic = civicStep()
  if (civic) return civic
  const trader = routeStep()
  if (trader) return { label: 'Send trade route', sel: { kind: 'city', id: trader.id }, hex: trader.hex, run: () => {
    game.routesAsked = s.freeRoutes
    choose({ kind: 'city', id: trader.id }, trader.hex)
    game.sending = `${trader.id}:${s.turn}`
    drawPick()
  } }
  const ask = pending()[0]
  if (ask) return { label: ask.label, sel: ask.sel, hex: ask.hex, run: () => ask.open ? ask.open() : choose(ask.sel, ask.hex) }
  const rank = (u) => u.health < 60 ? 0 : game.rules.units[u.type].class === 'scout' ? 1 : 2
  const waiting = ownUnits().filter(asks).sort((a, b) => rank(a) - rank(b) || near(a.hex) - near(b.hex))
  const unit = waiting.find((u) => u.id === selectedUnit()?.id) ?? waiting[0]
  if (unit) {
    const sel = { kind: 'unit', id: unit.id, type: unit.type, owner: 0 }
    const kind = game.rules.units[unit.type]
    if (unit.id !== selectedUnit()?.id) return { label: unit.improve?.length || !['civil', 'scout'].includes(kind.class) ? 'Unit needs orders' : unit.found ? 'Settle or move' : errand(unit) >= 0 ? 'Go to build' : `Move ${kind.name}`, sel, hex: unit.hex, run: () => choose(sel, unit.hex) }
    if (unit.found && !afloat(unit.hex)) return { label: 'Found city', sel, hex: unit.hex, run: () => say([verbs.found, unit.id, 0]) }
    if (kind.name === 'Builder' && unit.improve?.length === 1) return { label: `Build ${game.rules.improvements[unit.improve[0]].name.toLowerCase()}`, sel, hex: unit.hex, run: () => say([verbs.improve, unit.id, unit.improve[0]]) }
    const site = errand(unit)
    if (site >= 0 && !game.passed.has(`sent${unit.id}:${s.turn}:${site}`)) return { label: 'Go to build', sel, hex: unit.hex, run: () => {
      game.passed.add(`sent${unit.id}:${s.turn}:${site}`)
      say(['go', unit.id, site])
    } }
    if (!unit.targets?.length && !['civil', 'scout', 'air'].includes(kind.class)) {
      if (unit.health < 100 && unit.canSleep) return { label: 'Rest until healed', sel, hex: unit.hex, run: () => say([verbs.sleep, unit.id, 0]) }
      if (!afloat(unit.hex) && game.tiles[unit.hex]?.owner === 0) return { label: 'Fortify', sel, hex: unit.hex, run: () => say([verbs.fortify, unit.id, 0]) }
    }
    const other = waiting[(waiting.indexOf(unit) + 1) % waiting.length]
    if (other === unit) return { label: 'Skip turn', sel, hex: unit.hex, run: () => say([verbs.skip, unit.id, 0]) }
    return { label: 'Next unit', sel, hex: unit.hex, run: () => {
      game.passed.add(`next${unit.id}:${s.turn}`)
      choose({ kind: 'unit', id: other.id, type: other.type, owner: 0 }, other.hex)
    } }
  }
  const gun = striking()[0]
  if (gun) {
    const sel = { kind: 'city', id: gun.id }
    return { label: 'City can strike', sel, hex: gun.hex, run: () => {
      game.passed.add(`strike${gun.id}:${s.turn}`)
      choose(sel, gun.hex)
    } }
  }
  const court = s.envoys && !game.passed.has(`envoy:${s.turn}`) && s.cityStates?.filter((c) => c.mine && !c.war).sort((a, b) => (b.mine < 6 ? b.mine : 0) - (a.mine < 6 ? a.mine : 0))[0]
  if (court) return { label: 'Send envoy', sel: { kind: 'tile', hex: court.hex }, hex: court.hex, run: () => {
    game.passed.add(`envoy:${s.turn}`)
    choose({ kind: 'tile', hex: court.hex }, court.hex)
  } }
  return { label: 'End turn', run: () => say([verbs.end, 0, 0]) }
}
export const note = (text) => {
  game.news.push([0, -1, 0, text])
  $('saves').close()
  drawNews()
}

export const drawMain = () => {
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
  const left = (c) => turnsFor(c.cost - c.stock, c.rate ?? c.yield[1])
  const rush = label === 'End turn' && !game.state.ending && ownCities().filter((c) => c.buy && c.item >= 0 && !(c.item >= 100 && game.rules.buildings[c.item - 100].wonder) && left(c) > 2).sort((a, b) => left(b) - left(a))[0]
  const next = label === 'End turn' && game.state.turn < game.state.turns && coming().rows[0]
  const count = !game.state.ending && !wait && label !== 'End turn' && waitingCount()
  $('main').style.setProperty('--waiting', count || 0)
  if (game.dial?.turn !== game.state.turn || count > game.dial.most) game.dial = { turn: game.state.turn, most: count || 0 }
  $('main').style.setProperty('--share', game.dial.most ? (count || 0) / game.dial.most : 0)
  const counted = count ? fill('main-count', { label, count }) : label
  const html = wait?.next ? fill('main-next', wait) : hasEnded(1) && !hasEnded(0) ? fill('main-next', { label: counted, next: `${otherName()} has ended the turn` }) : rush ? fill('main-next', { label, next: `${rush.name} can buy ${itemName(rush.item)}: ${rush.price} gold` }) : next ? fill('main-next', { label, next: `${next[2]} in ${inTurns(next[1])}` }) : counted
  if ($('main').shown !== html) game.since = performance.now()
  $('main').classList.toggle('long', /\S{10}/.test(label))
  paint($('main'), html)
  const still = label === 'End turn' && !game.state.ending && !hasEnded(0) ? ownUnits().filter((u) => idle(u) && !useless(u)).length : 0
  $('still').hidden = !still
  $('still').textContent = `${still} can still move`
}

export const waitingCount = () => (game.state.research < 0 && game.state.studies.length ? 1 : 0)
  + (civicStep() ? 1 : 0) + (routeStep() ? 1 : 0)
  + ownCities().filter((c) => c.item < 0 && c.options.length).length
  + pending().length
  + ownUnits().filter(asks).length
  + striking().length

export const coming = () => {
  const s = game.state, cities = ownCities()
  const study = s.studies.find(([t]) => t === s.research)
  const rows = [
    ...cities.filter((c) => c.item >= 0 && !game.rules.buildings[c.item - 100]?.convert).map((c) => [itemName(c.item), turnsFor(c.cost - c.stock, c.rate ?? c.yield[1]), cities.length > 1 ? `${c.name}: ${itemName(c.item)}` : itemName(c.item)]),
    ...study ? [[game.rules.techs[s.research].name, turnsToLearn(s.research, study[1], study[2]), game.rules.techs[s.research].name]] : [],
    ...cities.filter((c) => c.nextTile > 0).map((c) => [`${c.name} takes new land`, c.nextTile, `${c.name} takes new land`]),
    ...cities.filter((c) => c.surplus > 0).map((c) => [`${c.name} grows`, turnsFor(c.need - c.food, c.surplus), `${c.name} grows`]),
  ].filter(([, turns]) => turns).sort((a, b) => a[1] - b[1])
  const deed = (s.ambitions ?? []).filter((a) => a.holder < 0).sort((a, b) => b.own / b.target - a.own / a.target)[0]
  const rival = s.nations.map((n, i) => i).filter((i) => i && s.nations[i].score >= 0 && s.nations[i].alive).sort((a, b) => s.nations[b].score - s.nations[a].score)[0]
  const gap = rival ? s.nations[rival].score - s.nations[0].score : 0
  return {
    rows,
    notes: [deed && `Deed, ${deed.points} points: ${deed.text} (so far ${deed.own} of ${deed.target})`, rival && (gap > 0 ? `${nationName(rival)} ${agree(nationName(rival), 'leads', 'lead')} you by ${gap} points` : gap ? `You lead by ${-gap} points` : `Level with ${nationName(rival)} on score`)].filter(Boolean),
  }
}

export const neighbours = (hex) => game.world.adjacent[hex] ?? []

export const stepCost = (hex, from = -1) => {
  const t = game.tiles[hex]
  if (from >= 0 && afloat(from) !== afloat(hex)) return 99
  return from >= 0 && game.state.rails?.includes(hex) && game.state.rails.includes(from) ? .25 : t && !afloat(hex) && !game.state.roads?.includes(hex) && (t.hills || t.feature > 0 && t.feature < 4) || t?.feature === 6 ? 2 : 1
}

export const foeAt = (hex) => {
  const town = game.state.cities.find((c) => c.hex === hex)
  return town && town.owner !== 0 ? town.owner : game.state.units.find((u) => u.hex === hex && u.owner !== 0)?.owner
}

export const goalOf = (unit, hex) => {
  const tile = game.tiles[hex], foe = foeAt(hex)
  if (!tile || hex === unit.hex) return -1
  if (foe === undefined) return openTile(tile.terrain) ? hex : -1
  const open = game.rules.units[unit.type].class !== 'civil' && atWar(foe)
  return open ? freeNextTo(hex, unit.hex)?.hex ?? -1 : -1
}

export const plot = () => {
  const unit = selectedUnit()
  game.route = []
  if (unit?.owner !== 0 || game.drop || game.state.ending || unit.targets?.some(([h]) => h === game.hover)) return
  const aimed = (fine.matches || game.aim >= 0 || game.armed === game.hover) && game.hover >= 0 ? goalOf(unit, game.hover) : -1
  const to = aimed >= 0 ? aimed : unit.goal >= 0 ? unit.goal : errand(unit)
  if (to >= 0) game.route = route(unit.hex, to)
  swapSign(aimed < 0 ? -1 : game.hover)
}


// FIFO within each integer cost preserves the old stable sort's tie order.
// Entry cost depends only on the destination, so first discovery is optimal.
export const frontier = (from) => {
  const buckets = [[from]]
  let head = 0
  return {
    cost: 0,
    push(hex) {
      const cost = this.cost + stepCost(hex)
      ;(buckets[cost] ??= []).push(hex)
    },
    pop() {
      while (this.cost < buckets.length) {
        const row = buckets[this.cost]
        if (row && head < row.length) return row[head++]
        this.cost++
        head = 0
      }
    },
  }
}

export let preview
export const route = (from, to) => {
  if (preview?.state !== game.state || preview.from !== from) {
    const barred = new Set([...game.state.units, ...game.state.cities].filter((x) => x.owner !== 0).map((x) => x.hex))
    preview = { state: game.state, from, barred, back: new Map([[from, from]]), open: frontier(from) }
  }
  const { back, barred, open } = preview
  while (!back.has(to)) {
    const at = open.pop()
    if (at === undefined) break
    for (const hex of neighbours(at)) {
      if (back.has(hex) || !openTile(game.tiles[hex]?.terrain)) continue
      back.set(hex, at)
      if (!barred.has(hex) || hex === to) open.push(hex)
    }
  }
  const path = [to]
  while (path.at(-1) !== from) path.push(back.get(path.at(-1)) ?? from)
  return path.reverse()
}
export const leave = () => {
  if (closeChoice()) return
  if (game.drop) return (game.drop = null), draw()
  if (game.moment && $('moment').checkVisibility()) return endMoment()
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

export const choose = (sel, hex) => {
  closeChoice()
  game.queuing = undefined
  if (sel?.kind === 'city') localStorage.lens = ''
  if (sel?.kind !== 'city' || sel.id !== game.manage) game.manage = -1
  if (sel?.kind !== 'city' || sel.id !== game.sel?.id) game.sending = ''
  if (sel) sound.play(sel.kind === 'city' ? 'select city' : sel.kind === 'unit' ? `select ${game.rules.units[game.state.units.find((u) => u.id === sel.id)?.type]?.name}` : 'select')
  const left = pending().find((p) => p.sel.kind === game.sel?.kind && p.sel.id === game.sel.id)
  if (left && !['pick', 'deal'].includes(left.sel.kind) && (sel?.kind !== left.sel.kind || sel.id !== left.sel.id)) game.passed.add(left.key)
  clearTimeout(game.glide)
  game.due = !sel && ['offer', 'land', 'spend', 'pick'].includes(game.sel?.kind) ? performance.now() + 250 : 0
  game.full = false
  game.back = ['offer', 'land', 'spend', 'pick'].includes(sel?.kind) && (sel.kind !== game.sel?.kind || sel.id !== game.sel.id) ? game.sel : null
  game.sel = sel
  game.armed = game.aim = -1, game.drop = null
  game.error = ''
  if (hex >= 0) game.world.focus(hex)
  drawPick()
}

const keepCitizen = (hex) => {
  if (!game.state.ending && selectedCity()?.swap?.includes(hex)) return say([verbs.swap, game.sel.id, hex]).then(() => {
    game.swapped = game.error ? '' : selectedCity()?.name
    drawSide()
  })
  if (!game.state.ending && game.tiles[hex]?.city === game.sel.id && selectedCity()?.hex !== hex) return say([verbs.citizen, game.sel.id, hex])
  game.manage = -1
  draw()
}

export const select = (hex, key) => {
  if (hex < 0) return choose(null, -1)
  if (!key && claims(hex)) return say([game.sel.kind === 'land' ? verbs.buytile : verbs.border, game.sel.id, hex])
  if (key?.[0] === 's' || key?.[0] === 'n') return choose({ kind: 'tile', hex }, -1)
  if (!key && game.sel?.kind === 'city' && game.manage === game.sel.id) return keepCitizen(hex)
  const pressed = key?.[0] === 'u' && game.state.units.find((u) => u.id === +key.slice(1))
  if (pressed) return game.sel?.kind === 'unit' && game.sel.id === pressed.id ? undefined : choose({ kind: 'unit', id: pressed.id, type: pressed.type, owner: pressed.owner }, -1)
  if (minorAt(hex)) return game.sel?.kind === 'tile' && game.sel.hex === hex ? leave() : choose({ kind: 'tile', hex }, -1)
  if (!key && inTown(hex).length > 1) return askAt(null, hex, null, inTown(hex))
  const here = [
    ...game.state.units.filter((u) => u.hex === hex).map((u) => ({ kind: 'unit', id: u.id, type: u.type, owner: u.owner })),
    ...game.state.cities.filter((c) => c.hex === hex).map((c) => ({ kind: 'city', id: c.id, owner: c.owner })),
  ].sort((a, b) => !!a.owner - !!b.owner)
  if (game.tiles[hex]?.owner === 0 && game.rules.improvements[game.tiles[hex].improvement]?.name === 'Missile Silo') here.push({ kind: 'tile', hex })
  const at = here.findIndex((s) => s.kind === game.sel?.kind && s.id === game.sel.id)
  const hit = key && here.findIndex((s) => s.kind[0] === key[0] && s.id === +key.slice(1))
  const next = key ? hit !== at && here[hit] : here[at + 1]
  if (next) return choose(next, -1)
  if (game.sel) return leave()
  choose(game.tiles[hex] ? { kind: 'tile', hex } : null, -1)
}

const claims = (hex) => ['offer', 'land'].includes(game.sel?.kind) && !game.state.ending && !!ownCities().find((c) => c.id === game.sel.id)?.[game.sel.kind === 'land' ? 'buyable' : 'offer']?.includes(hex)

export const order = (hex, city = selectedCity(), unit = selectedUnit()) => {
  if (game.state.ending || hex < 0) return
  if (game.drop?.id < 0 || ['patrol', 'paradrop'].includes(game.drop?.verb)) return dropAt(hex)
  if (game.busy) {
    if (city?.strikes?.includes(hex)) queue('city', city.id, hex)
    else if (unit?.owner === 0 && hex !== unit.hex) queue('unit', unit.id, hex)
    return
  }
  if (city?.strikes?.includes(hex)) return say([verbs.strike, city.id, hex])
  if (!unit && (city || game.sel?.kind === 'tile')) return refuse('Select a unit to move it.')
  if (unit?.owner === 0 && hex === unit.hex && unit.goal >= 0) return say(['go', unit.id, hex])
  if (unit?.owner !== 0 || hex === unit.hex && !unit.targets?.some(([h]) => h === hex)) return
  if (warAsk(hex, unit)) return
  if (unit.targets?.some(([h]) => h === hex)) return say([verbs.attack, unit.id, hex])
  if (unit.reach?.includes(hex) || swapMate(unit, hex)) return say([verbs.move, unit.id, hex])
  const tile = game.tiles[hex], kind = game.rules.units[unit.type]
  if (!tile) return refuse('You have not seen that tile yet.')
  if (kind.class === 'air') return refuse('Aircraft strike within their range or move to your city with room.')
  const foe = foeAt(hex)
  if (foe !== undefined) {
    if (kind.class === 'civil') return refuse(`A ${kind.name} cannot attack.`)
    if (!atWar(foe)) return refuse(`You are at peace with ${nationName(foe)}.`)
    if (gap(unit.hex, hex) < 1.8) return refuse(unit.moves ? 'This unit cannot attack that now.' : 'No moves left this turn.')
    const goal = freeNextTo(hex, unit.hex)
    return goal ? say(['go', unit.id, goal.hex]) : refuse('No free tile next to it.')
  }
  if (tile.terrain === 8) return refuse('Units cannot cross mountains.')
  if (water.includes(tile.terrain) && !canSea(tile.terrain)) return refuse(tile.terrain === 0 ? 'The open sea needs Astronomy' : 'Your people need Sailing to cross water')
  if (gap(unit.hex, hex) < 1.8 && game.state.units.filter((u) => u.hex === hex).some((u) => game.rules.units[u.type].class !== 'air' && kind.class !== 'air' && (game.rules.units[u.type].class === 'civil') === (kind.class === 'civil'))) return refuse('Another of your units stands there.')
  say(['go', unit.id, hex])
}

export const refuse = (why) => {
  sound.play('refuse')
  game.error = why
  drawNews()
}

export const gap = (a, b) => {
  const { X, Z } = game.world
  return Math.hypot(X[a] - X[b], Z[a] - Z[b])
}

export const freeNextTo = (hex, from) => neighbours(hex).map(h => game.tiles[h])
  .filter((t) => t && !water.includes(t.terrain) && !game.state.units.some((u) => u.hex === t.hex) && !game.state.cities.some((c) => c.hex === t.hex))
  .sort((a, b) => gap(a.hex, from) - gap(b.hex, from))[0]

export const tap = (hex, key) => {
  if (eaten() && !key) return
  if (hex < 0) return choose(null, -1)
  const unit = selectedUnit(), city = selectedCity()
  const mine = unit?.owner === 0 && !game.state.ending
  if (key?.[0] === 's' || key?.[0] === 'n') {
    if (!mine) return choose({ kind: 'tile', hex }, -1)
    key = null
  }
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
  if (unit?.owner === 0 && !game.state.ending && (!key || key[0] === 'u' && (game.state.nations[foeAt(hex)]?.canWar || minorOf(foeAt(hex))?.declare === '')) && hex !== unit.hex && warAsk(hex, unit)) return
  const units = game.state.units.filter((u) => u.hex === hex)
  const town = game.state.cities.find((c) => c.hex === hex)
  if (mine && key?.[0] === 'u' && unit.reach?.includes(hex) && units.length && units.every((u) => u.owner !== 0)) key = null
  const walk = (words) => {
    game.going = unit.id
    game.armed = -1
    say(words).then(() => {
      game.hover = -1
      drawMarks()
    })
    game.hover = words[2]
    game.route = route(unit.hex, words[2])
    drawMarks()
    trace()
  }
  if (mine && unit.goal >= 0 && (key ? key === `u${unit.id}` : hex === unit.hex && town?.owner !== 0)) return say(['go', unit.id, unit.hex])
  if (key && !(key[0] === 'c' && minorAt(hex))) {
    const id = +key.slice(1), held = game.sel?.kind[0] === key[0] && game.sel.id === id
    const u = key[0] === 'u' && game.state.units.find((x) => x.id === id)
    if (held) return u ? undefined : leave()
    return choose(u ? { kind: 'unit', id, type: u.type, owner: u.owner } : { kind: 'city', id }, -1)
  }
  if (game.sel?.kind === 'city' && game.manage === game.sel.id) return keepCitizen(hex)
  if (minorAt(hex)) return game.sel?.kind === 'tile' && game.sel.hex === hex ? leave() : choose({ kind: 'tile', hex }, -1)
  if (claims(hex)) return say([game.sel.kind === 'land' ? verbs.buytile : verbs.border, game.sel.id, hex])
  const swapped = mine && !key && swapMate(unit, hex)
  if (swapped) return askAt(unit, hex, [verbs.move, unit.id, hex], town?.owner === 0 ? inTown(hex) : [{ kind: 'unit', id: swapped.id, type: swapped.type, owner: 0 }])
  const civil = (type) => game.rules.units[type].class === 'civil'
  const mates = units.filter((u) => u.owner === 0 && u.id !== unit?.id)
  const like = mine && mates.find((u) => game.rules.units[u.type].class !== 'air' && game.rules.units[unit.type].class !== 'air' && civil(u.type) === civil(unit.type))
  if (mine && !key && known && hex !== unit.hex && (town?.owner === 0 || !like)) {
    const home = town?.owner === 0 ? town : null
    const mate = home ? null : mates[0]
    const taken = home && like
    let goal = unit.reach?.includes(hex) && !taken ? hex : -1
    if (goal < 0 && !taken && game.rules.units[unit.type].class !== 'air') {
      const near = goalOf(unit, hex)
      if (near >= 0 && (near === hex || gap(unit.hex, hex) > 1.8)) {
        route(unit.hex, near)
        if (preview.back.has(near)) goal = near
      }
    }
    const others = home ? inTown(hex) : [mate ? { kind: 'unit', id: mate.id, type: mate.type, owner: 0 } : { kind: 'tile', hex }]
    const beside = taken && gap(unit.hex, hex) > 1.8 && freeNextTo(hex, unit.hex)
    if (taken) return askAt(unit, hex, beside ? ['go', unit.id, beside.hex] : null, others, `Your ${game.rules.units[like.type].name} already holds ${home.name}.`)
    if (goal < 0) return others.length > 1 ? askAt(unit, hex, null, others) : choose(others[0], -1)
    const words = unit.reach?.includes(goal) ? [verbs.move, unit.id, goal] : ['go', unit.id, goal]
    if (home || mate || !unit.moves) return askAt(unit, hex, words, others)
    return walk(words)
  }
  const here = town?.owner === 0 ? inTown(hex) : units.filter((u) => u.owner === 0).map((u) => ({ kind: 'unit', id: u.id, type: u.type, owner: 0 }))
  if (town?.owner === 0 && here.length > 1) return askAt(null, hex, null, here)
  if (here.length) {
    const next = here[here.findIndex((s) => s.kind === game.sel?.kind && s.id === game.sel.id) + 1]
    return next ? choose(next, -1) : leave()
  }
  if (mine && unit.reach?.includes(hex)) return walk([verbs.move, unit.id, hex])
  if (game.sel) return leave()
  choose(known ? { kind: 'tile', hex } : null, -1)
}

export const marked = (hex) => {
  const unit = selectedUnit()
  if (selectedCity()?.strikes?.includes(hex)) return true
  if (unit?.owner !== 0 || game.state.units.some((u) => u.hex === hex && !u.owner) || ownCities().some((c) => c.hex === hex)) return false
  return !!unit.reach?.includes(hex) || !!unit.targets?.some(([h]) => h === hex) || goldDots(unit).includes(hex)
}

export const goldDots = (unit) => {
  if (game.dots?.state === game.state && game.dots.id === unit.id && game.dots.hex === unit.hex) return game.dots.hexes
  const { name } = game.rules.units[unit.type]
  const hexes = unit.owner === 0 && name === 'Settler' ? advice(unit).map((s) => s.hex)
    : unit.owner === 0 && !unit.improve?.length && name === 'Builder' ? buildSites().filter((x) => x.known).map((x) => x.hex) : []
  game.dots = { state: game.state, id: unit.id, hex: unit.hex, hexes }
  return hexes
}
export const routeStep = () => {
  const free = game.state.freeRoutes ?? 0
  game.routesAsked = Math.min(game.routesAsked ?? 0, free)
  return free > game.routesAsked && ownCities().find((c) => c.targets?.length)
}

export const civicStep = () => {
  const c = culture()
  if (!c) return
  if (c.current < 0 && c.open.length) return { label: 'Choose civic', run: () => openResearch('civics') }
  if (game.passed.has(`government:${game.state.turn}`)) return
  if (c.new.governments.length && c.governments.length > 1) return { label: 'Choose government', run: () => openGovernment(true) }
  const fillable = c.slots.some(([kind, card]) => card < 0 && c.cards.some((i) => fits(kind, i) && !c.slots.some((slot) => slot[1] === i)))
  if (c.slots.length && c.free && (c.new.learned || fillable)) return { label: 'Choose cards', run: () => openGovernment() }
}
