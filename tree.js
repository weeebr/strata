import standIns from './pictures.js'
import { actions } from './actions.js'
import { draw } from './hud.js'
import { $, eras, fill, game, icon, inTurns, narrow, noUnlocks, paint, turnsFor, yieldNames } from './page.js'
import { barred, drawWaits } from './panels.js'

export const unlocks = (name) => {
  const r = game.rules, mine = r.nations[game.state.nations[0].type].name
  const units = r.units.filter((u) => u.tech === name && (!u.nation || u.nation === mine) && !r.units.some((o) => o.nation === mine && o.replaces === u.name))
  return [
    ...units.map((u) => u.name),
    ...r.buildings.filter((b) => b.tech === name && (!b.nation || b.nation === mine)).map((b) => b.name + (b.wonder ? ' (wonder)' : '')),
    ...r.improvements.filter((i) => i.tech === name && (!i.nation || i.nation === mine)).map((i) => i.name),
    ...r.improvements.filter((i) => i.better === name && (!i.nation || i.nation === mine)).map((i) => 'better ' + i.name.toLowerCase()),
    ...r.resources.filter((x) => x.revealedBy === name).map((x) => `reveals ${x.name}`),
    ...(name === 'Sailing' ? ['Land units can cross coasts and lakes'] : name === 'Astronomy' ? ['Land units can cross the open sea'] : []),
  ].join(', ') || noUnlocks
}

export const deedOf = (t, civic) => {
  const e = (civic ? culture().inspirations : game.state.eurekas)?.[t]
  if (!e || !e[2] && (civic ? culture().known : game.state.techs).includes(t)) return ''
  const rule = game.rules[civic ? 'civics' : 'techs'][t], deed = civic ? rule.deed : rule.eureka.deed, word = civic ? 'Inspiration' : 'Eureka'
  const percent = game.rules.tuning.boostPercent + (game.rules.nations[game.state.nations[0].type].boost ?? 0) + (game.state.nations[0].age > 0 && game.state.nations[0].vows >> (civic ? 2 : 1) & 1 ? 10 : 0)
  return fill('node-deed', {
    lit: e[2] ? 'data-lit' : '', title: e[2] ? `${word} earned: ${deed}` : `${word}: ${deed} to get ${percent}% of ${rule.name} at once`,
    text: (e[2] || e[1] < 2 ? deed : `${deed} (${e[0]} of ${e[1]})`).replace(/^./, (c) => c.toUpperCase()),
  })
}

export const techRow = (t, note, open) => fill(open ? 'tech' : 'tech-off', { tech: t, chosen: String(t === game.state.research), name: game.rules.techs[t].name, note, deed: deedOf(t), unlocks: unlocks(game.rules.techs[t].name) === noUnlocks ? noUnlocks : `Unlocks ${unlocks(game.rules.techs[t].name)}` })

export const openResearch = (branch = 'techs') => {
  game.branch = branch
  $('tree-find').value = ''
  $('tree-sheet').style.contentVisibility = 'hidden'
  $('research').dataset.branch = branch
  $('research-title').textContent = branch === 'civics' ? 'Civics' : 'Research'
  $('research').showModal()
  requestAnimationFrame(() => setTimeout(() => {
    if (!$('research').open) return
    drawResearch()
    drawWaits()
    $('tree-sheet').style.contentVisibility = ''
    actions.studying()
  }))
}

export const markEra = () => {
  const tree = $('tree'), nav = $('tree-eras'), { bands } = game.tree
  const end = tree.scrollTop + tree.clientHeight >= tree.scrollHeight - 2
  const era = String((end ? bands.at(-1) : bands.findLast((b) => b.top <= tree.scrollTop + 60) ?? bands[0]).era)
  for (const chip of nav.children) {
    const on = String(chip.dataset.b === era)
    if (chip.ariaPressed === on) continue
    if (on === 'true') nav.scrollLeft = chip.offsetLeft - nav.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2
    chip.ariaPressed = on
  }
}

export const culture = () => game.rules.civics && game.state.civics

export const fits = (kind, card) => kind === 2 || game.rules.cards[card].kind === (kind ? 'economic' : 'military')
export const openGovernment = (governing) => {
  game.passed.add(`government:${game.state.turn}`)
  game.governing = !!governing
  game.draft = undefined
  game.cardKind = ''
  game.slot = Math.max(0, culture().slots.findIndex(([, card]) => card < 0))
  $('government').showModal()
  requestAnimationFrame(() => setTimeout(draw))
}

export const slotSigns = ['i-melee', 'i-gold', 'i-capital']

export const cardYields = (cards) => {
  const mine = game.state.cities.filter((x) => x.owner === 0).length, sum = [0, 0, 0, 0, 0]
  for (const effect of cards.flatMap((i) => game.rules.cards[i]?.effects ?? [])) {
    if (effect.does !== 'yield' || effect.soldier || effect.with) continue
    effect.yield.forEach((n, y) => sum[y] += n * (effect.capital ? Math.min(1, mine) : mine))
  }
  return sum
}

export const drawGovernment = () => {
  const c = culture(), r = game.rules
  if (!c) return $('government').close()
  const held = r.governments[c.government]
  const locked = !c.free && c.government >= 0
  const short = barred(c.price)
  const now = c.slots.map(([, card]) => card)
  if (!game.draft || game.base !== `${c.government}:${now}`) game.draft = [...now]
  game.base = `${c.government}:${now}`
  const draft = game.draft, kind = c.slots[game.slot]?.[0] ?? 2, cities = game.state.cities.filter((x) => x.owner === 0).length
  const signs = (gov) => ['military', 'economic', 'wildcard'].map((key, i) => fill('sign', { kind: ['m', 'e', 'w'][i], icon: slotSigns[i] }).repeat(gov[key])).join('')
  $('government-name').textContent = game.governing ? 'Choose a government' : 'Government'
  const first = c.government < 0 && !game.governing && r.governments[0]
  $('government-free').textContent = first ? '' : `${c.free ? 'Changes are free this turn.' : `Changes cost ${c.price} gold.`}${c.unrest ? ` Unrest: ${inTurns(c.unrest)}.` : ''}${!c.free && short ? ` ${short}.` : ''}`
  const shade = (i) => r.cards[i].dark ? ' k-shade' : ''
  const card = (i, values) => {
    const total = cardYields([i]).flatMap((n, y) => n ? [`+${n} ${yieldNames[y].toLowerCase()}`] : []).join(', ')
    return fill(values.off ? 'card-off' : 'card', { b: i, kind: r.cards[i].kind[0], name: r.cards[i].name, text: r.cards[i].text, tip: `${r.cards[i].text}${total ? `\nNow: ${total} in ${cities} ${cities === 1 ? 'city' : 'cities'}.` : ''}`, ...values, mood: `${values.mood ?? ''}${shade(i)}` })
  }
  const rows = [0, 1, 2].map((row) => {
    const holders = c.slots.map(([slotKind], i) => slotKind !== row ? '' : fill('holder', { b: i, kind: ['m', 'e', 'w'][row], pressed: String(i === game.slot), name: ['Military', 'Economic', 'Wildcard'][row], icon: slotSigns[row], card: draft[i] < 0 ? '' : fill('laid', { b: draft[i], mood: shade(draft[i]), kind: r.cards[draft[i]].kind[0], name: r.cards[draft[i]].name, text: r.cards[draft[i]].text }) })).join('')
    return holders && fill('bench', { kind: ['m', 'e', 'w'][row], icon: slotSigns[row], holders })
  }).join('')
  const hand = c.cards.filter((i) => !game.cardKind || r.cards[i].kind === game.cardKind).sort((a, b) => r.cards[b].kind.localeCompare(r.cards[a].kind)).map((i) => {
    const at = draft.indexOf(i)
    return card(i, { pressed: String(at >= 0), mood: fits(kind, i) ? '' : ' dim', off: !c.free && (now[game.slot] >= 0 || now.includes(i)) })
  }).join('')
  const kinds = ['', 'military', 'economic'].map((value) => fill('card-kind', { b: value, pressed: String(value === game.cardKind), name: { '': 'All', military: 'Military', economic: 'Economic' }[value] })).join('')
  const sum = cardYields(draft).flatMap((n, y) => n ? [fill('stat', { icon: icon(yieldNames[y]), value: `+${n}` })] : []).join('')
  const unlock = c.free ? '' : fill(short ? 'unlock-off' : 'unlock', { price: c.price })
  const change = c.governments.length < 2 ? '' : fill('govern', { text: 'Change government' })
  const tiers = [...new Set(r.governments.map((x) => x.military + x.economic + x.wildcard))].sort((a, b) => a - b).map((size) => fill('tier', { plates: r.governments.flatMap((gov, id) => {
    if (gov.military + gov.economic + gov.wildcard !== size) return []
    const known = c.governments.includes(id)
    return [fill(!known || locked && id !== c.government ? 'gov-off' : 'gov', { id, pressed: String(id === c.government), name: gov.name, text: known ? gov.text : `Opens with ${gov.civic}`, mood: known ? '' : ' k-dark', signs: signs(gov) })]
  }).join('') })).join('')
  const seen = draft[game.slot] >= 0 ? r.cards[draft[game.slot]] : null
  const said = seen ? fill('laidsay', { name: seen.name, text: seen.text }) : ''
  if (first) return paint($('government-body'), fill('first-government', { gov: first.name, text: first.text, signs: signs(first), civic: first.civic,
    cards: r.cards.map((x, i) => x.civic === first.civic ? card(i, { pressed: 'false', mood: '', off: true }) : '').join('') }))
  paint($('government-body'), game.governing ? fill('ladder', { tiers, back: (locked ? unlock : '') + fill('govern', { text: 'Back to cards' }) }) : fill('council', { gov: held?.name ?? '', text: held?.text ?? '', signs: c.slots.map(([slot]) => fill('sign', { kind: ['m', 'e', 'w'][slot], icon: slotSigns[slot] })).join(''), change, rows, said, sum, unlock, off: String(draft.every((card, i) => card === now[i])), kinds, hand: hand || fill('small', { text: 'No card yet.' }) }))
  const confirm = $('government-body').querySelector('[data-act=seat]')
  if (confirm) confirm.disabled = confirm.dataset.off === 'true'
}

export const layCard = (card, from) => {
  if (!game.draft) return
  const c = culture(), draft = game.draft, now = c.slots.map((slot) => slot[1])
  if (!fits(c.slots[game.slot]?.[0] ?? 2, card) || draft[game.slot] >= 0 && !from) {
    const free = c.slots.findIndex(([kind], i) => draft[i] < 0 && fits(kind, card))
    if (free >= 0) game.slot = free
    else if (!fits(c.slots[game.slot]?.[0] ?? 2, card)) game.slot = c.slots.findIndex(([kind]) => fits(kind, card))
  }
  const at = game.slot
  if (at < 0 || !c.free && (now[at] >= 0 || now.includes(card))) return
  const start = from?.getBoundingClientRect()
  const was = draft.indexOf(card)
  if (was >= 0) draft[was] = -1
  draft[at] = was === at ? -1 : card
  const empty = draft.findIndex((x) => x < 0)
  if (draft[at] >= 0 && empty >= 0) game.slot = empty
  drawGovernment()
  const laid = $('government-body').querySelector(`.holder[data-b="${at}"] .k-card`)
  if (!laid || !start) return
  const end = laid.getBoundingClientRect()
  laid.animate([{ translate: `${start.x - end.x}px ${start.y - end.y}px`, scale: start.width / end.width, transformOrigin: '0 0' }, { translate: '0', scale: 1, transformOrigin: '0 0' }], { duration: 200, easing: 'ease-out' })
}

export const needsOf = (t, list = game.rules[game.branch]) => list[t].needs.map((name) => list.findIndex((x) => x.name === name))

export const rounded = (points) => {
  const way = points.filter(([x, y], i) => !i || x !== points[i - 1][0] || y !== points[i - 1][1])
  let d = `M${way[0]}`
  for (let i = 1; i < way.length - 1; i++) {
    const [before, at, after] = [way[i - 1], way[i], way[i + 1]]
    const toward = (other) => at.map((v, k) => v + Math.sign(other[k] - v) * Math.min(8, Math.abs(other[k] - v) / 2))
    d += `L${toward(before)}Q${at} ${toward(after)}`
  }
  return `${d}L${way.at(-1)}`
}

export const layTree = function* (width) {
  const techs = game.rules[game.branch], phone = width <= 700
  const cols = phone ? 2 : width < 900 ? 3 : width < 1100 ? 4 : 5, gutter = phone ? 24 : 28, head = phone ? 64 : 40, base = phone ? 30 : game.branch === 'civics' ? 44 : 36
  const pitch = (width - gutter) / cols, card = { w: Math.floor(pitch - gutter), h: phone ? 136 : 116 }
  const middle = (col) => Math.round(gutter + card.w / 2 + col * pitch), side = (col) => Math.round(gutter / 2 + col * pitch)
  const above = []
  const ancestors = (t) => above[t] ??= new Set(needsOf(t, techs).flatMap((n) => [n, ...ancestors(n)]))
  const needs = techs.map((_, t) => needsOf(t, techs).filter((n) => !needsOf(t, techs).some((m) => m !== n && ancestors(m).has(n))))
  const depth = []
  const deep = (t) => depth[t] ??= Math.max(0, ...needs[t].map((n) => deep(n) + 1))
  const order = techs.map((_, t) => t).sort((a, b) => !!techs[a].victory - !!techs[b].victory || techs[a].era - techs[b].era || deep(a) - deep(b))
  const rows = [], rowOf = []
  let era = -1, floor = 0
  for (const t of order) {
    if (techs[t].victory || techs[t].era !== era) floor = rows.length
    era = techs[t].era
    let row = Math.max(floor, ...needs[t].map((n) => rowOf[n] + 1))
    while (rows[row]?.length >= cols) row++
    ;(rows[row] ??= []).push(t)
    rowOf[t] = row
  }
  const links = order.flatMap((to) => needs[to].map((from) => ({ from, to })))
  const column = []
  for (const row of rows) row.forEach((t, i) => column[t] = i + Math.floor((cols - row.length) / 2))
  const taken = (col, from, to) => {
    for (let r = from + 1; r < to; r++) for (const t of rows[r]) if (column[t] === col) return true
    return false
  }
  const bend = ({ from, to }) => {
    const i = column[from], j = column[to]
    const far = rowOf[to] - rowOf[from] > 1 && taken(i, rowOf[from], rowOf[to]) && taken(j, rowOf[from], rowOf[to])
    return (i === j ? 0 : 6 + 3 * Math.abs(i - j)) + (far ? 8 : 0)
  }
  const clashes = (p, among) => {
    let count = 0
    for (const q of among) if (q !== p && crosses(p, q)) count++
    return count
  }
  const crosses = (p, q) => rowOf[p.from] < rowOf[q.to] && rowOf[q.from] < rowOf[p.to] && (column[p.from] - column[q.from]) * (column[p.to] - column[q.to]) < 0
  const places = (count) => count ? places(count - 1).flatMap((used) => Array.from({ length: cols }, (_, c) => c).filter((c) => !used.includes(c)).map((c) => [...used, c])) : [[]]
  const choices = Array.from({ length: cols + 1 }, (_, count) => places(count))
  for (let round = 0; round < 2; round++) {
    for (let pass = 0, better = true; better && pass < 4; pass++) {
      better = false
      for (let index = 0; index < rows.length; index++) {
        yield
        const r = pass % 2 ? rows.length - 1 - index : index, row = rows[r]
        const near = links.filter((link) => rowOf[link.from] <= r && rowOf[link.to] >= r)
        const touches = (p) => rowOf[p.from] === r || rowOf[p.to] === r
        const beside = near.map((p) => links.filter((q) => (touches(p) || touches(q)) && rowOf[p.from] < rowOf[q.to] && rowOf[q.from] < rowOf[p.to]))
        const cost = () => near.reduce((sum, p, n) => sum + bend(p) + 4 * clashes(p, beside[n]), 0)
        let kept = row.map((t) => column[t]), low = cost()
        for (const choice of choices[row.length]) {
          row.forEach((t, i) => column[t] = choice[i])
          const now = cost()
          if (now < low) [low, kept, better] = [now, choice, true]
        }
        row.forEach((t, i) => column[t] = kept[i])
      }
    }
    for (const t of order) {
      yield
      const mine = links.filter((link) => link.from === t || link.to === t)
      const local = () => mine.reduce((sum, p) => sum + bend(p) + 4 * clashes(p, links), 0)
      let low = local()
      const from = Math.max(0, ...needs[t].map((n) => rowOf[n] + 1)), to = Math.min(rows.length - 1, ...links.filter((link) => link.from === t).map((link) => rowOf[link.to] - 1))
      let kept = [rowOf[t], column[t]]
      const move = (r, col) => {
        rows[rowOf[t]].splice(rows[rowOf[t]].indexOf(t), 1)
        rows[r].push(t)
        rowOf[t] = r
        column[t] = col
      }
      for (let r = from; r <= to; r++) {
        if (techs[t].victory || rows[kept[0]].length < 2 && r !== kept[0] || !rows[r].length || techs[rows[r].find((o) => o !== t) ?? t].era !== techs[t].era) continue
        for (let col = 0; col < cols; col++) {
          if (rows[r].some((o) => o !== t && column[o] === col)) continue
          move(r, col)
          const now = local()
          if (now < low) [low, kept] = [now, [r, col]]
        }
      }
      move(...kept)
    }
  }
  const lanes = new Map(), bars = rows.map(() => new Map()), routes = [], left = {}
  for (const { from, to } of [...links].sort((p, q) => rowOf[p.to] - rowOf[p.from] - (rowOf[q.to] - rowOf[q.from]))) {
    const a = rowOf[from], b = rowOf[to], i = column[from], j = column[to], start = middle(i), end = middle(j)
    let run = end
    if (b > a + 1) {
      const gutters = Array.from({ length: cols + 1 }, (_, g) => side(g)).sort((p, q) => Math.abs(p - (start + end) / 2) - Math.abs(q - (start + end) / 2))
      run = [...!taken(i, a, b) ? [start] : [], ...!taken(j, a, b) ? [end] : [], ...gutters.flatMap((x) => phone ? [x, x - 7, x + 7] : [x - 5, x + 5])]
        .find((x) => (lanes.get(x) ?? []).every((lane) => lane.from === from || lane.b <= a || lane.a >= b))
      if (run === undefined || b - a > (phone ? 4 : 6) && run !== start && run !== end) {
        ;(left[to] ??= []).push(techs[from].name)
        continue
      }
      lanes.set(run, [...lanes.get(run) ?? [], { a, b, from }])
    }
    const across = (gap, x1, x2) => {
      if (x1 === x2) return
      const bar = bars[gap].get(from) ?? { lo: x1, hi: x1, ups: [], downs: [] }
      Object.assign(bar, { lo: Math.min(bar.lo, x1, x2), hi: Math.max(bar.hi, x1, x2) })
      bar.ups.push(x1)
      bar.downs.push(x2)
      bars[gap].set(from, bar)
    }
    if (b === a + 1) across(a, start, end)
    else {
      across(a, start, run)
      across(b - 1, run, end)
    }
    const off = false
    routes.push({ from, to, a, b, start, run, end, off })
  }
  const tracks = bars.map((gap) => {
    const todo = [...gap.values()], done = []
    const before = (p, q) => p.ups.some((x) => q.downs.some((y) => Math.abs(x - y) < 6))
    while (todo.length) {
      const next = todo.find((q) => !todo.some((p) => p !== q && before(p, q))) ?? todo[0]
      todo.splice(todo.indexOf(next), 1)
      let track = Math.max(0, ...done.filter((p) => before(p, next)).map((p) => p.track + 1))
      while (done.some((p) => p.track === track && p.lo < next.hi + 8 && next.lo < p.hi + 8)) track++
      next.track = track
      done.push(next)
    }
    return Math.max(0, ...done.map((p) => p.track + 1))
  })
  const tall = (gap) => Math.max(base, 16 + 12 * tracks[gap])
  const note = (t) => {
    const names = left[t]
    if (!names) return ''
    if (ancestors(t).size === techs.length - 1) return 'needs all technologies'
    const listed = names.join(', ')
    return names.length === 1 || listed.length <= (phone ? 20 : 26) ? `needs ${listed}` : `needs ${names.length} others`
  }
  const nodes = [], bands = [], bottom = []
  let y = 0
  for (const [r, row] of rows.entries()) {
    if (!r || techs[row[0]].era !== techs[rows[r - 1][0]].era) {
      bands.push({ era: techs[row[0]].era, top: y })
      y += head
    }
    for (const t of row) nodes[t] = { x: middle(column[t]), y, w: card.w, h: card.h, left: note(t) }
    bottom[r] = y += card.h
    y += tall(r)
  }
  const edges = routes.map(({ from, to, a, b, start, run, end, off }) => {
    const turn = (gap, x1, x2) => {
      if (x1 === x2) return []
      const level = bottom[gap] + Math.round((tall(gap) - 12 * (tracks[gap] - 1)) / 2) + 12 * bars[gap].get(from).track
      return [[x1, level], [x2, level]]
    }
    const corners = b === a + 1 ? turn(a, start, end) : [...turn(a, start, run), ...turn(b - 1, run, end)]
    return { from, to, off, d: rounded([[start, nodes[from].y + card.h], ...corners, [end, nodes[to].y]]) }
  })
  const final = order.find((t) => techs[t].victory)
  return { width, height: y, edges, nodes, bands: bands.map((band, i) => ({ ...band, height: (bands[i + 1]?.top ?? y) - band.top })), final }
}

export const turnsToLearn = (t, cost, progress) => {
  const s = game.state, { turns } = game.rules.techs[t]
  if (!turns) return turnsFor(cost - progress - s.stored, s.science)
  return t === s.research ? s.nations[0].study : turnsFor(cost - progress, Math.min(s.science, Math.floor(cost / turns)))
}

export const goalPath = (goal) => {
  const path = new Set()
  const need = (t) => {
    if (t === undefined || game.state.techs.includes(t) || path.has(t)) return
    path.add(t)
    needsOf(t).forEach(need)
  }
  need(goal)
  return path
}
export const trees = new WeakMap()

export const layOut = (width = narrow.matches ? $('tree').clientWidth : Math.min(1200, $('tree').clientWidth)) => {
  const rules = game.rules[game.branch]
  if (trees.get(rules)?.width !== width) {
    const work = layTree(width)
    let step = work.next()
    while (!step.done) step = work.next()
    trees.set(rules, step.value)
  }
  return game.tree = trees.get(rules)
}

export const warmTrees = (branches = ['techs', 'civics']) => {
  if (!game.rules) return void setTimeout(() => warmTrees(branches), 500)
  const [each, ...rest] = branches, rules = game.rules[each]
  const next = () => rest.length && setTimeout(() => (window.requestIdleCallback ?? setTimeout)(() => warmTrees(rest)), 500)
  if (!rules) return void next()
  const width = narrow.matches ? innerWidth : Math.min(1200, innerWidth - 16), branch = game.branch
  game.branch = each
  const work = layTree(width)
  let step = work.next()
  game.branch = branch
  const slice = () => {
    if (trees.get(rules)?.width === width) return next()
    const end = performance.now() + 8
    while (!step.done && performance.now() < end) step = work.next()
    if (!step.done) return void setTimeout(slice, 16)
    trees.set(rules, step.value)
    next()
  }
  slice()
}

export const paintTree = (lines, cards) => {
  const { width, height, bands } = game.tree
  const eraBands = bands.map((b) => fill('band', { ...b, name: (game.rules.eras ?? eras)[b.era] })).join('')
  $('tree-sheet').style.width = width + 'px'
  $('tree-sheet').style.height = height + 'px'
  paint($('tree-sheet'), eraBands + fill('edges', { paths: lines }) + cards)
  paint($('tree-eras'), [...new Set(bands.map((b) => b.era))].map((e) => fill('era-chip', { era: e, name: (game.rules.eras ?? eras)[e] })).join(''))
  markEra()
}

export const drawCivics = () => {
  const c = culture(), r = game.rules
  const { edges, nodes } = layOut()
  const open = new Map(c.open.map((entry) => [entry[0], entry]))
  const known = new Set(c.known)
  const path = new Set()
  const need = (i) => {
    if (i < 0 || known.has(i) || path.has(i)) return
    path.add(i)
    for (const name of r.civics[i].needs) need(r.civics.findIndex((x) => x.name === name))
  }
  need(c.goal)
  $('tree-way').hidden = path.size < 2
  $('tree-way').textContent = path.size < 2 ? '' : `Way to ${r.civics[c.goal].name}: ${path.size} civics, it carries on by itself`
  const lines = edges.map((e) => fill('edge', { ...e, mood: (known.has(e.from) && known.has(e.to) ? ' done' : path.has(e.to) && (known.has(e.from) || path.has(e.from)) ? ' lit' : '') + (e.off ? ' off' : '') })).join('')
  const cards = r.civics.map((civic, i) => {
    const entry = open.get(i), node = nodes[i]
    const state = known.has(i) ? 'known' : i === c.current ? 'studied' : entry ? 'open' : 'later'
    const mine = r.nations[game.state.nations[0].type].name
    const gives = [...r.governments, ...r.buildings, ...r.improvements, ...r.units, ...r.cards].filter((x) => x.civic === civic.name && (!x.nation || x.nation === mine)).map((x) => x.name).concat([
      civic.name === r.bordersCivic && 'Closed borders',
      civic.name === r.allianceCivic && 'Alliances',
      ['War of Reclaiming', 'War of Liberation', 'War of Retribution', 'Colonial War', 'War of Expansion', 'War of Ideas'][r.casusCivics.indexOf(civic.name)],
      civic.name === r.plant.civic && `Plant ${r.plant.feature.toLowerCase()}s`,
      civic.envoys && `+${civic.envoys} ${civic.envoys > 1 ? 'envoys' : 'envoy'}`,
      (civic.routes || r.nations[game.state.nations[0].type].routeCivic === civic.name) && 'Trade route',
    ].filter(Boolean)).join(', ')
    return fill('civic-node', {
      civic: i, state, name: civic.name, gives, icon: icon('culture'), turns: known.has(i) ? 'Known' : entry?.[3] > 0 ? inTurns(entry[3]) : `${civic.cost} culture`, mood: i === c.goal && !known.has(i) ? ' goal' : path.has(i) && state !== 'studied' ? ' path' : '',
      needs: node.left ? fill('node-needs', { text: node.left }) : '', deed: deedOf(i, true),
      x: Math.round(node.x - node.w / 2), y: node.y, w: node.w, h: node.h,
      ring: state === 'studied' ? fill('node-ring', { done: Math.round(entry ? entry[2] / entry[1] * 100 : 0) }) : '',
    })
  }).join('')
  paintTree(lines, cards)
  findTech()
}

export const drawResearch = () => {
  const civics = game.branch === 'civics' && culture()
  if (!civics) game.branch = 'techs'
  $('research').dataset.branch = game.branch
  $('research-title').textContent = civics ? 'Civics' : 'Research'
  $('tree-find').placeholder = civics ? 'Find civic, card, government or building' : 'Find technology, unit or building'
  $('tree-tabs').hidden = !culture()
  for (const tab of $('tree-tabs').children) {
    tab.hidden = tab.dataset.b === 'government' && !culture()?.governments.length
    tab.setAttribute('aria-pressed', tab.dataset.b === game.branch)
  }
  if (civics) {
    return drawCivics()
  }
  const s = game.state
  const { edges, nodes, final } = layOut()
  const open = new Map(s.studies.map(([t, cost, progress]) => [t, [cost, progress]]))
  const known = new Set(s.techs)
  const goal = s.goal >= 0 ? s.goal : s.research
  const path = goalPath(goal < 0 ? undefined : goal)
  const mine = game.rules.nations[s.nations[0].type].name
  const picture = (prefix, name) => {
    const file = `${prefix}-${name.toLowerCase().replace(/ /g, '-')}`
    return `${standIns[file] ?? file}.webp`
  }
  const marks = (name) => [
    ...game.rules.resources.filter((x) => x.revealedBy === name).map((x) => ['civil', picture('r', x.name), `Reveals ${x.name}`]),
    ...game.rules.units.filter((u) => u.tech === name && (!u.nation || u.nation === mine) && !game.rules.units.some((o) => o.nation === mine && o.replaces === u.name)).map((u) => [u.name === 'Settler' ? 'settler' : u.class, picture('unit', u.name), u.name]),
    ...game.rules.buildings.filter((b) => b.tech === name && (!b.nation || b.nation === mine)).map((b) => [b.wonder ? 'capital' : 'city', picture('b', b.name), b.name]),
    ...game.rules.improvements.filter((i) => (i.tech === name || i.better === name) && (!i.nation || i.nation === mine)).map((i) => ['civil', '', i.name]),
  ].slice(0, 4).map(([mark, pic, title]) => fill(pic ? 'node-medal' : 'node-mark', { icon: icon(mark), pic, title })).join('')
  const lines = edges.map((e) => fill('edge', { ...e, mood: (known.has(e.from) && known.has(e.to) ? ' done' : path.has(e.to) && (known.has(e.from) || path.has(e.from)) ? ' lit' : '') + (e.off ? ' off' : '') })).join('')
  const cards = game.rules.techs.map((tech, t) => {
    const study = open.get(t), node = nodes[t]
    const state = known.has(t) && !study ? 'known' : t === s.research ? 'studied' : study ? 'open' : 'later'
    const cost = study?.[0] ?? tech.cost
    const time = s.science && turnsToLearn(t, cost, study?.[1] ?? 0) ? inTurns(turnsToLearn(t, cost, study?.[1] ?? 0)) : `${cost} science`
    return fill('node', {
      tech: t, state, name: tech.name, opens: marks(tech.name), turns: state === 'known' ? 'Known' : time, deed: deedOf(t),
      mood: (t === goal && state !== 'known' ? ' goal' : path.has(t) && state !== 'studied' ? ' path' : '') + (t === final ? ' final' : ''),
      needs: node.left ? fill('node-needs', { text: node.left }) : '',
      x: Math.round(node.x - node.w / 2), y: node.y, w: node.w, h: node.h,
      ring: state === 'studied' ? fill('node-ring', { done: Math.round(study ? study[1] / study[0] * 100 : 0) }) : '',
    })
  }).join('')
  paintTree(lines, cards)
  const ahead = [...path].filter((t) => !known.has(t)), left = ahead.reduce((sum, t) => sum + (open.get(t)?.[0] ?? game.rules.techs[t].cost) - (open.get(t)?.[1] ?? 0), -s.stored)
  $('tree-way').hidden = ahead.length < 2
  const wayTurns = s.science && ahead.reduce((sum, t) => sum + (game.rules.techs[t].turns ? turnsToLearn(t, open.get(t)?.[0] ?? game.rules.techs[t].cost, open.get(t)?.[1] ?? 0) : 0), turnsFor(left - ahead.reduce((sum, t) => sum + (game.rules.techs[t].turns ? game.rules.techs[t].cost : 0), 0), s.science))
  $('tree-way').textContent = ahead.length < 2 ? '' : `Way to ${game.rules.techs[goal].name}: ${ahead.length} technologies${wayTurns && wayTurns <= Math.min(200, s.turns - s.turn) ? `, about ${inTurns(wayTurns)}` : ''}`
  findTech()
}

export const findTech = () => {
  const want = $('tree-find').value.trim().toLowerCase(), r = game.rules
  const hits = [...$('tree-sheet').querySelectorAll('.node')].filter((node) => {
    const civic = game.branch === 'civics'
    const name = (civic ? r.civics : r.techs)[+node.dataset.b].name
    const gives = civic ? [...r.governments, ...r.cards, ...r.buildings, ...r.improvements].filter((x) => x.civic === name && (!x.nation || x.nation === r.nations[game.state.nations[0].type].name)) : [...[...r.units, ...r.buildings, ...r.improvements].filter((x) => x.tech === name && (!x.nation || x.nation === r.nations[game.state.nations[0].type].name)), ...r.resources.filter((x) => r.improvements.some((i) => i.name === x.improvement && i.tech === name))]
    const found = !!want && [name, ...gives.map((x) => x.name)].some((x) => x.toLowerCase().includes(want))
    node.classList.toggle('found', found)
    node.style.opacity = want && !found ? .25 : ''
    return found
  })
  return hits.sort((a, b) => a.offsetTop - b.offsetTop)
}

export const pointTree = (e) => {
  const node = e.target.closest?.('.node'), way = new Set()
  const climb = (t) => {
    if (way.has(t)) return
    way.add(t)
    needsOf(t).forEach(climb)
  }
  if (node) climb(+node.dataset.b)
  for (const path of $('tree-sheet').querySelectorAll('path.edge')) path.classList.toggle('point', way.has(+path.dataset.from) && way.has(+path.dataset.to))
}
