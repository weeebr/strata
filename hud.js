import { drawEmpire } from './empire.js'
import { blastAt } from './war.js'
import { pointers } from './input.js'
import { $, css, fill, fine, floats, game, icon, idle, inTurns, labels, narrow, nationName, nationStyle, ownCities, ownUnits, paint, selectedCity, selectedUnit, spacing, still, tips, unitState, yieldNames, yields } from './page.js'
import { askPanel, cityPanel, drawHint, drawHover, drawNews, meter, minorAt, minorPanel, naturalAt, stateStyle, tileText, unitPanel, drawWaits } from './panels.js'
import { drawMain, gap, goldDots, hostile, leave, nextStep, plot, route, trace } from './play.js'
import { adviser } from './sites.js'
import { turnsAlong } from './way.js'
import { drawLeader } from './leader.js'
import { drawLens, lensView } from './lens.js'
import { drawNations, hasEnded, standings } from './screens.js'
import { drawDeal } from './deal.js'
import { culture, drawGovernment, drawResearch, techRow, turnsToLearn } from './tree.js'

export const draw = () => {
  if (game.sel) game.warned.add(`${game.sel.kind}${game.sel.id}:${game.state.turn}`)
  tips.hide()
  document.body.classList.toggle('over', !!game.state.ending)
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
  if ($('government').open) drawGovernment()
  if ($('nations').open) drawNations()
  if ($('empire').open) drawEmpire()
  if ($('leader').open) drawLeader()
  if ($('deal').open) drawDeal()
  drawWaits()
}

export const drawPick = () => {
  if (game.sel) game.warned.add(`${game.sel.kind}${game.sel.id}:${game.state.turn}`)
  tips.hide()
  drawSide()
  drawHint()
  drawMain()
  drawLabels()
  drawHover()
  drawMarks()
  drawFrame()
}

export const drawTop = () => {
  const s = game.state
  $('crest').textContent = nationName(0)
  const study = s.studies.find(([t]) => t === s.research)
  const left = s.turns - s.turn
  const c = culture()
  const own = s.nations[0].age, age = game.rules.tuning.ageTurns && s.turn > game.rules.tuning.ageTurns && own !== undefined ? fill('age-mark', { age: ['dark', 'normal', 'golden', 'heroic'][own + 1] }) : ''
  const civic = c && (c.current >= 0 ? `${game.rules.civics[c.current].name}${c.open.find(([id]) => id === c.current)?.[3] > 0 ? `: ${inTurns(c.open.find(([id]) => id === c.current)[3])}` : ''}` : c.open.length ? 'Choose civic' : 'All civics known')
  paint($('stats'), fill('stats', { culture: fill(c ? 'culture-button' : 'culture', { icon: icon('culture'), rate: s.culture, civic }), turn: s.beyond ? fill('turn-on', { turn: s.turn, age }) : left > 10 || s.ending ? fill('turn', { turn: s.turn, turns: s.turns, age }) : fill('turns-left', { left: left > 1 ? left + ' turns left' : left ? '1 turn left' : 'Last turn' }), goldIcon: icon('gold'), gold: s.gold, income: `${s.income < 0 ? '' : '+'}${s.income}` }))
  const { near, mine } = standings()
  const wars = s.nations.filter((n) => n.war && n.alive).length
  paint($('nations-button'), fill('nations-button', { wars: wars ? fill('wars', { wars }) : '', near: s.ending ? '' : near && fill('near', { mine: mine ? ' mine' : '', near }) }))
  document.body.style.setProperty('--nations', $('nations-button').offsetWidth + 'px')
  paint($('open-research'), fill('research-button', { icon: icon('science'), science: s.science, study: study ? fill('study', { name: game.rules.techs[s.research].name, time: s.science ? inTurns(turnsToLearn(s.research, study[1], study[2])) : '', turns: s.science ? turnsToLearn(s.research, study[1], study[2]) : '', art: `t-${game.rules.techs[s.research].name.toLowerCase().replace(/ /g, '-')}.webp`, done: Math.min(1, study[2] / study[1]).toFixed(2) }) : fill('study-none', { icon: icon('science') }) }))
  $('crest').style.visibility = $('crest').getBoundingClientRect().right + 8 > $('nations-button').parentElement.getBoundingClientRect().left ? 'hidden' : ''
}

export const spot = (hex) => [110 + (game.world.X[hex] - game.centre[0]) * game.scale, 75 + (game.world.Z[hex] - game.centre[1]) * game.scale]

export const drawMinimap = () => {
  const s = game.state, { X, Z } = game.world
  const colours = { Ocean: '#5d87a8', Coast: '#86adc4', Lake: '#86adc4', Grassland: '#8fa861', Plains: '#c3b56c', Desert: '#e0cb90', Tundra: '#a9a78f', Snow: '#eceae2', Mountains: '#7d7268' }
  const key = `${s.run} ${game.colours} ${game.mapRev} ${devicePixelRatio}`
  if (game.chart?.key === key) return drawFrame()
  const seen = game.tiles.filter(Boolean).map((tile) => tile.hex)
  const xs = seen.map((h) => X[h]), zs = seen.map((h) => Z[h])
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...zs), bottom = Math.max(...zs)
  game.centre = [(left + right) / 2, (top + bottom) / 2]
  game.scale = Math.min(9, 106 / ((right - left) / 2 + 1), 71 / ((bottom - top) / 2 + 1))
  const towns = s.cities.map((c) => [c.hex, c.owner, c.capital])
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
  if (!game.sim && game.shot !== `${s.run} ${s.turn}`) {
    game.shot = `${s.run} ${s.turn}`
    keepShot(s.run, sheet)
  }
}

export const keepShot = (run, sheet) => {
  const small = document.createElement('canvas')
  small.width = 176
  small.height = 120
  small.getContext('2d').drawImage(sheet, 0, 0, small.width, small.height)
  const others = Object.keys(localStorage).filter((k) => k.startsWith('shot:') && k !== 'shot:' + run).sort()
  for (const key of others.slice(0, -29)) localStorage.removeItem(key)
  try {
    localStorage['shot:' + run] = small.toDataURL('image/webp', .7)
  } catch {
    for (const key of others) localStorage.removeItem(key)
  }
}

export const drawFrame = () => {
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

export const advance = () => {
  if (!game.due || performance.now() < game.due || !game.state || game.busy || game.walking || game.moment || game.allNews || pointers.size || !$('choice').hidden || document.querySelector('dialog[open], [popover=""]:popover-open, input:focus, select:focus')) return
  game.due = 0
  const s = game.state
  if (game.sim || s.ending || localStorage.follow === 'off' || hasEnded(0)) return
  const unit = selectedUnit()
  if (unit?.owner === 0 && unit.id === game.worked && unit.moves > 0 && unit.goal < 0 && !unit.asleep && !unit.rest && !unit.exploring && !game.passed.has(`stay${unit.id}:${s.turn}`) && !game.passed.has(`next${unit.id}:${s.turn}`)) return
  const step = nextStep()
  if (step.label === 'End turn') return
  const settler = step.label === 'Found city' && !step.sel && ownUnits().find((u) => u.found)
  const sel = settler ? { kind: 'unit', id: settler.id, type: settler.type, owner: 0 } : step.sel
  if (!sel) {
    const key = `auto:${step.label}:${s.turn}`
    if (!['Choose civic', 'Choose government', 'Choose cards'].includes(step.label) || game.passed.has(key)) return
    game.passed.add(key)
    return step.run()
  }
  const hex = settler ? settler.hex : step.hex
  game.sel = sel
  game.full = false
  game.glided = performance.now()
  draw()
  const at = hex >= 0 ? hex : narrow.matches ? game.at : -1
  if (at >= 0) game.world.focus(at, undefined, 0, narrow.matches ? ($('side').getBoundingClientRect().top + 56 - innerHeight) / 2 : 0)
}

const siloOrders = (t) => {
  if (game.rules.improvements[t.improvement]?.name !== 'Missile Silo' || t.owner !== 0 || game.state.ending) return ''
  if (game.drop) return fill('small', { text: `${fine.matches ? 'Click' : 'Tap'} an outlined tile to strike it. The red tiles are the blast.` }) + fill('order-on', { verb: 'unaim', sign: 'stop', b: 0, label: 'Cancel the launch' })
  const silo = game.state.silos?.find(([h]) => h === t.hex)
  const orders = [['nuke', 'an atomic bomb', 0], ['fusion', 'a thermonuclear device', 1]].filter(([, , i]) => silo?.[i + 1].length).map(([verb, what, i]) => fill('order-on', { verb: 'aim', sign: verb, b: verb, label: `Launch ${what} (${game.state.devices[i]} ready)` }))
  return orders.join('') || fill('small', { text: game.state.devices.some(Boolean) ? 'No target now: it fires once a turn, at explored land, and only at nations you are at war with.' : 'No nuclear device ready. Cities build them after the Manhattan Project.' })
}

export const inSight = (hex) => {
  const [x, y, depth] = game.world.place(hex)
  return depth > 0 && $('map').contains(document.elementFromPoint(x, y))
}

export const drawSide = () => {
  const unit = selectedUnit(), city = selectedCity()
  const tile = game.sel?.kind === 'tile' && game.tiles[game.sel.hex]
  const war = game.sel?.kind === 'pick' && game.state.picks?.[game.sel.id]?.kind === 'nation'
  if (war) {
    const them = game.state.picks[game.sel.id]
    $('war').dataset.kind = them.kind
    $('war').style.setProperty('--nation', css(game.colours[them.nation]))
    $('war').style.setProperty('--painting', `url(bg-nation-${game.state.nations[them.nation].type}.webp)`)
    $('war').style.setProperty('--painting-t', `var(--t-bg-nation-${game.state.nations[them.nation].type}, none)`)
    paint($('war'), askPanel())
  }
  if (war !== $('war').open) war ? $('war').showModal() : $('war').close()
  const managing = city?.owner === 0 && game.manage === city.id
  const html = war ? '' : managing ? fill('tile-panel', { head: fill('head', { title: city.name }), tile: `${game.swapped ? `${game.swapped} now works that tile. ` : ''}${fine.matches ? 'Click' : 'Tap'} a tile to keep a citizen there. ${fine.matches ? 'Click' : 'Tap'} it again to free it. ${city.swap?.length ? '"Swap tile" takes one from your other city. ' : ''}` + fill('citizens', { chosen: 'true' }).replace('>Citizens<', '>Done<') }) : ['pick', 'offer', 'land', 'spend'].includes(game.sel?.kind) ? askPanel() : game.sel?.kind === 'research' ? fill('research-panel', { head: fill('head', { title: 'Research' }), rows: game.state.studies.map(([t, cost, progress]) => techRow(t, `${cost} science${game.state.science && turnsToLearn(t, cost, progress) <= (game.state.beyond ? 200 : Math.min(200, game.state.turns - game.state.turn)) ? ', ' + inTurns(turnsToLearn(t, cost, progress)) : ''}`, true)).join('') }) : unit ? unitPanel(unit) : city ? cityPanel(city) : tile ? minorAt(tile.hex) ? minorPanel(minorAt(tile.hex)) : fill('tile-panel', { head: fill('head', { title: naturalAt(tile.hex)?.name ?? 'Tile' }), tile: tileText(tile, true) + siloOrders(tile) }) : ''
  document.body.classList.toggle('selected', !!html)
  $('side').hidden = !html
  $('side').classList.toggle('city', city?.owner === 0 && !managing)
  $('side').classList.toggle('full', game.full && !managing)
  const key = game.sel ? game.sel.kind + (game.sel.id ?? game.sel.hex) : ''
  const fresh = $('side').key !== key
  $('side').dataset.scene = game.sel?.kind === 'pick' ? { village: 'village', camp: 'camp', town: 'siege', nation: 'gift', trade: 'caravan' }[game.state.picks[game.sel.id]?.kind] ?? '' : city?.owner === 0 && city.health < game.rules.tuning.cityHealth * .85 ? 'siege' : ''
  paint($('side'), html)
  const choosing = ['offer', 'land'].includes(game.sel?.kind) || game.sel?.of === 'town' ? `${key}:${game.state.turn}` : ''
  if (choosing && choosing !== game.framed) {
    const panel = $('side').getBoundingClientRect()
    const town = game.sel.of === 'town' ? game.sel : ownCities().find((c) => c.id === game.sel.id)
    if (town) game.world.focus(town.hex, undefined, narrow.matches ? 0 : panel.right / 2, narrow.matches ? (panel.top - innerHeight) / 2 : 0)
  }
  game.framed = choosing
  if (fresh && narrow.matches && city && !game.full) game.world.focus(city.hex, undefined, 0, ($('side').getBoundingClientRect().top + 56 - innerHeight) / 2)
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
export const drawMarks = () => {
  const flags = new Map()
  const add = (h, f) => h >= 0 && flags.set(h, (flags.get(h) ?? 0) | f)
  const unit = selectedUnit(), city = selectedCity()
  if (game.drop) {
    for (const h of game.drop.hexes) add(h, 65)
    const aim = game.drop.hexes.includes(game.hover) ? game.hover : game.drop.at
    if (aim !== undefined) for (const h of blastAt(aim, game.drop.verb)) add(h, 2)
  }
  if (unit) {
    for (const h of game.drop ? [] : unit.reach ?? []) add(h, 1)
    for (const h of game.drop ? [] : (unit.targets ?? []).map(([at]) => at)) add(h, 2)
    add(unit.hex, 4)
    if (unit.goal >= 0) add(unit.goal, 4)
    for (const h of goldDots(unit)) add(h, 36)
  }
  if (city) {
    for (const h of city.worked ?? []) add(h, 16)
    if (game.manage === city.id) for (const h of city.fixed ?? []) add(h, 128)
    for (const h of city.strikes ?? []) add(h, 2)
    add(city.hex, 4)
  }
  if (game.sel?.kind === 'tile' || game.sel?.kind === 'pick') add(game.sel.hex, 4)
  if (game.sel?.kind === 'offer' || game.sel?.kind === 'land') {
    const town = ownCities().find((c) => c.id === game.sel.id)
    for (const h of town[game.sel.kind === 'offer' ? 'offer' : 'buyable']) add(h, 128)
  }
  add(game.hover, game.aim < 0 ? 8 : 12)
  game.world.mark(flags)
}

export const label = (key, hex, up, cls, html, at) => {
  let item = labels.get(key)
  if (!item) {
    item = { el: document.createElement('div') }
    $('labels').append(item.el)
    labels.set(key, item)
  }
  Object.assign(item, { hex, up, dx: 0, order: undefined, stack: undefined, under: false, within: false, live: true }, at)
  item.el.dataset.key = key
  if (item.el.className !== cls) item.el.className = cls
  paint(item.el, html)
}

export const drawLabels = () => {
  for (const item of labels.values()) item.live = false
  const cityHexes = new Set(game.state.cities.map((c) => c.hex))
  const units = game.state.units.toSorted((a, b) => !!a.owner - !!b.owner || a.id - b.id)
  const foes = game.state.units.filter(hostile)
  const behind = (u) => u.escort >= 0 && game.rules.units[u.type].class === 'civil'
  const inside = Map.groupBy(units.filter((u) => cityHexes.has(u.hex) && !behind(u)), (u) => u.hex)
  for (const [order, u] of units.entries()) {
    const kind = game.rules.units[u.type], row = inside.get(u.hex)
    const picked = game.sel?.kind === 'unit' && game.sel.id === u.id
    label('u' + u.id, u.hex, row ? 1 : .55, `badge${picked ? ' picked' : ''}${u.escort >= 0 ? ' linked' : ''}${behind(u) ? ' behind' : ''}${u.owner === 0 && !idle(u) ? ' spent' : ''}${u.owner === 0 && (kind.class === 'civil' || u.health < 50) && foes.some((f) => gap(f.hex, u.hex) < 3.6) ? ' danger' : ''}${u.owner === 0 && u.upgrade ? ' upgradable' : ''}${u.health < 34 ? ' low' : u.health < 67 ? ' half' : ''}`, fill('badge', { title: `${nationName(u.owner)} ${kind.name}`, mark: u.owner === 0 && !game.state.ending ? fill('mark-' + unitState(u), { place: 'position:absolute;right:-7px;top:-7px' }) : '', nation: nationStyle(u.owner), icon: icon(kind.name === 'Settler' ? 'settler' : kind.class), meter: meter(u.health, 100) }), behind(u) ? { stack: 'u' + u.escort } : row ? { under: true, dx: (row.indexOf(u) - (row.length - 1) / 2) * spacing } : { order })
  }
  if (['offer', 'land'].includes(game.sel?.kind)) {
    const land = game.sel.kind === 'land', town = ownCities().find((c) => c.id === game.sel.id)
    for (const hex of town?.[land ? 'buyable' : 'offer'] ?? []) if (game.tiles[hex]) label(`tile${hex}`, hex, .4, 'goal', fill('goal', { text: land ? `${game.state.tilePrice} gold` : yields(game.tiles[hex].yields) }), { within: true })
  }
  const managed = game.sel?.kind === 'city' && game.manage === game.sel.id && ownCities().find((c) => c.id === game.sel.id)
  if (managed) for (const tile of game.tiles) {
    if (tile?.city !== managed.id || tile.hex === managed.hex || !tile.yields.some((v) => v)) continue
    const kept = managed.fixed.includes(tile.hex), used = managed.worked.includes(tile.hex)
    const mark = `<svg viewBox="0 0 16 16" width="18" height="18" role="img" aria-label="${kept ? 'Kept by you' : used ? 'Worked' : 'Free'}" style="vertical-align:middle;fill:${used ? '#f2c14e' : 'none'};stroke:${used ? '#f2c14e' : 'currentColor'};stroke-width:1.6">${kept ? '<path d="M3.5 7.5h9v6.5h-9zM5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5"/>' : '<circle cx="8" cy="5" r="2.8"/><path d="M2.8 14c.4-3.4 2.4-5 5.2-5s4.8 1.6 5.2 5z"/>'}</svg>`
    label(`tile${tile.hex}`, tile.hex, .4, 'goal', fill('goal', { text: mark + yields(tile.yields) }))
  }
  for (const hex of managed && managed.swap || []) if (game.tiles[hex]) label(`tile${hex}`, hex, .4, 'goal', fill('goal', { text: `Swap tile ${yields(game.tiles[hex].yields)}` }))
  for (const s of adviser()) label(`advice${s.hex}`, s.hex, .2, `site${s.best ? ' best' : ''}${game.advice === s.hex ? ' shown' : ''}`, fill('site', { icon: icon('city'), words: s.words }), { under: true })
  const walker = game.state.units.find((u) => u.owner === 0 && u.goal >= 0 && (u.id === game.going || game.sel?.kind === 'unit' && u.id === game.sel.id))
  if (walker) {
    const turns = turnsAlong(walker, route(walker.hex, walker.goal))
    label('goal', walker.goal, .4, 'goal', fill('goal', { text: turns ? inTurns(turns) : 'this turn' }))
  }
  for (const c of game.state.cities) label('c' + c.id, c.hex, 1, `banner${c.health < game.rules.tuning.cityHealth / 3 ? ' low' : c.health < game.rules.tuning.cityHealth * 2 / 3 ? ' half' : ''}`, fill('banner', { nation: nationStyle(c.owner), people: c.people, name: c.name, capital: c.capital ? icon('capital') : '', walls: c.wallMax ? fill('meter', { share: c.wall / c.wallMax * 100, full: ' walls' }) : '', meter: c.health < game.rules.tuning.cityHealth ? meter(c.health, game.rules.tuning.cityHealth) : '' }))
  for (const c of game.state.cityStates ?? []) label('s' + c.hex, c.hex, 1, 'banner', fill('banner', { nation: stateStyle(c.type), people: c.mine, name: `${c.name} · ${c.type}`, capital: c.led === 0 ? icon('capital') : '', meter: '' }))
  for (const [key, item] of labels) if (!item.live) {
    item.el.remove()
    labels.delete(key)
  }
  plot()
  place()
}
export const place = () => {
  const width = innerWidth, height = innerHeight
  const free = [], rows = new Map()
  let sequence = 0
  const occupy = (x, y) => {
    const r = Math.floor(y / spacing), c = Math.floor(x / spacing)
    if (!rows.has(r)) rows.set(r, new Map())
    const row = rows.get(r)
    if (!row.has(c)) row.set(c, [])
    row.get(c).push([x, y, sequence++])
  }
  const collision = (x, y) => {
    const r = Math.floor(y / spacing), c = Math.floor(x / spacing)
    let hit
    // Match the first placed label, even across cell boundaries.
    for (let i = r - 1; i <= r + 1; i++) {
      const row = rows.get(i)
      if (!row) continue
      for (let j = c - 1; j <= c + 1; j++) {
        const cell = row.get(j)
        if (!cell) continue
        for (const point of cell) {
          if (hit && point[2] >= hit[2]) break
          if (Math.hypot(point[0] - x, point[1] - y) < spacing - .5) { hit = point; break }
        }
      }
    }
    return hit
  }
  const put = (item, x, y) => {
    item.at = [x, y]
    item.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, ${item.under ? '1px' : '-100%'})`
  }
  for (const item of [...labels.values(), ...floats]) {
    const [x, y, depth] = game.world.place(item.hex, item.up)
    const shown = depth > 0 && (item.within || x > -80 && x < width + 80) && y > -40 && y < height + 60
    item.el.style.display = shown ? '' : 'none'
    if (!shown) continue
    if (item.to !== undefined) {
      const [tx, ty] = game.world.place(item.to, item.up), dx = tx - x, dy = ty - y
      item.el.style.width = `${Math.round(Math.hypot(dx, dy) * .64)}px`
      item.el.style.transform = `translate(${Math.round(x + dx * .18)}px, ${Math.round(y + dy * .18)}px) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`
      continue
    }
    if (item.live) item.el.style.opacity = game.world.fighting?.(item.hex) ? .2 : ''
    if (item.stack) continue
    if (item.order !== undefined) free.push([item, x, y])
    else {
      const side = item.within && item.el.offsetWidth / 2 + 8
      put(item, item.within ? Math.min(Math.max(x, side), width - side) : x + item.dx, y)
      if (item.under) occupy(x + item.dx, y + 20)
    }
  }
  for (const [item, x, y] of free.sort(([a], [b]) => a.order - b.order)) {
    let at = x
    const middle = y - 23
    for (let hit; hit = collision(at, middle);) at = hit[0] + Math.sqrt(spacing ** 2 - (hit[1] - middle) ** 2)
    occupy(at, middle)
    put(item, at, y)
  }
  for (const item of labels.values()) if (item.stack) {
    const front = labels.get(item.stack)
    if (!front?.at) continue
    item.under = front.under
    put(item, front.at[0] - 19, front.at[1] - 13)
  }
  trace()
  drawOverlay()
}

export const drawOverlay = () => {
  const canvas = $('overlay'), ratio = devicePixelRatio, width = Math.round(innerWidth * ratio), height = Math.round(innerHeight * ratio)
  const view = lensView()
  const counting = localStorage.yields === 'on'
  if (canvas.counting !== counting) {
    canvas.counting = counting
    $('yields-menu').setAttribute('aria-pressed', counting)
    $('lens-yields').setAttribute('aria-pressed', counting)
  }
  drawLens(view)
  if (!view && !counting && !canvas.painted) return
  canvas.painted = !!view || counting
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
  const pen = canvas.getContext('2d')
  pen.setTransform(1, 0, 0, 1, 0, 0)
  pen.clearRect(0, 0, width, height)
  if (!view && !counting) return
  pen.setTransform(ratio, 0, 0, ratio, 0, 0)
  const projected = [], colours = ['#a6cd7a', '#eda36c', '#e9c35b', '#84c7e0', '#d6aadd']
  const project = h => projected[h] ??= game.world.place(h, .05)
  for (const tile of game.tiles) {
    if (!tile) continue
    const [x, y, depth] = project(tile.hex)
    if (depth <= 0 || x < -80 || x > innerWidth + 80 || y < -80 || y > innerHeight + 80) continue
    const sides = game.world.near[tile.hex].map(h => h >= 0 ? project(h) : null)
    for (let k = 0; k < 6; k++) sides[k] ??= sides[(k + 3) % 6] ? [2 * x - sides[(k + 3) % 6][0], 2 * y - sides[(k + 3) % 6][1]] : [x, y]
    const tint = view?.colour[tile.hex]
    if (tint) {
      const inset = view.outline ? .92 : 1
      pen.beginPath()
      for (let k = 0; k < 6; k++) {
        const [ax, ay] = sides[k], [bx, by] = sides[(k + 1) % 6]
        pen.lineTo(x + ((x + ax + bx) / 3 - x) * inset, y + ((y + ay + by) / 3 - y) * inset)
      }
      pen.closePath()
      pen.fillStyle = tint + (view.outline ? '59' : '66')
      pen.fill()
      if (view.outline) {
        pen.strokeStyle = tint
        pen.lineWidth = 2
        pen.stroke()
      }
    }
    if (!counting) continue
    const size = Math.min(24, Math.max(11, Math.hypot(sides[0][0] - x, sides[0][1] - y) * .2))
    const items = tile.yields.map((value, i) => [i, value]).filter(([, value]) => value > 0)
    for (const [n, [i, value]] of items.entries()) {
      const row = Math.floor(n / 3), count = Math.min(3, items.length - row * 3)
      const cx = x + (n % 3 - (count - 1) / 2) * size * 1.08, cy = y + (row - (Math.ceil(items.length / 3) - 1) / 2) * size * 1.08
      pen.beginPath()
      pen.arc(cx, cy, size / 2, 0, Math.PI * 2)
      pen.fillStyle = '#19130ee6'
      pen.strokeStyle = colours[i]
      pen.lineWidth = 1.5
      pen.fill()
      pen.stroke()
      const image = glyph(i, colours[i])
      if (image.complete) pen.drawImage(image, cx - size * .36, cy - size * .4, size * .72, size * .72)
      if (value < 2) continue
      pen.font = `700 ${Math.round(size * .55)}px sans-serif`
      pen.textAlign = 'center'
      pen.lineWidth = 3
      pen.strokeStyle = '#19130e'
      pen.strokeText(value, cx + size * .32, cy + size * .5)
      pen.fillStyle = '#faf6ec'
      pen.fillText(value, cx + size * .32, cy + size * .5)
    }
  }
}

export const glyphs = []

export const glyph = (i, colour) => {
  if (glyphs[i]) return glyphs[i]
  const symbol = $('i-' + yieldNames[i])
  const image = new Image()
  image.onload = () => place()
  image.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="${colour}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" color="${colour}">${symbol.innerHTML}</svg>`)
  return glyphs[i] = image
}

export const float = (hex, value, other, kind = 'damage') => {
  const el = document.createElement('div')
  el.className = 'damage'
  el.innerHTML = fill(kind, { value })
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

export const strike = (from, to, owner) => {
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
