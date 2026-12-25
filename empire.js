import { $, fill, game, icon, inTurns, itemName, nationName, ownCities, ownUnits, paint, turnsFor, yieldNames } from './page.js'
import { spendRows } from './panels.js'

export const openEmpire = () => {
  drawEmpire()
  $('empire').showModal()
}

export const drawEmpire = () => {
  const tab = game.empire ?? 'gold'
  $('empire-tabs').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.b === tab)))
  paint($('empire-body'), { cities, gold, resources }[tab]())
}

const slug = (name) => name.toLowerCase().replaceAll(' ', '-')

const itemArt = (item) => `--pic:url(${item >= 100 ? 'b' : 'unit'}-${slug(itemName(item))}.webp)`

const signed = (v) => v > 0 ? `+${v}` : `${v}`

const cities = () => {
  const list = ownCities()
  const sum = (of) => list.reduce((all, c) => all + of(c), 0)
  const numbers = (values) => values.map((value, i) => fill('empire-number', { i, value })).join('')
  const rows = list.map((c) => {
    const rate = c.rate || c.yield[1]
    const grows = c.surplus > 0 ? `Grows in ${inTurns(turnsFor(c.need - c.food, c.surplus))}` : c.surplus < 0 ? 'Starving' : 'Not growing'
    const work = c.item < 0 ? 'Nothing' : game.rules.buildings[c.item - 100]?.convert ? 'runs' : c.stock < c.cost ? inTurns(turnsFor(c.cost - c.stock, rate)) : 'waits'
    return fill('empire-city', { id: c.id, name: c.name, capital: c.capital ? icon('capital') : '', people: c.people, housing: c.housing, grows, numbers: numbers(c.yield), art: c.item < 0 ? '' : itemArt(c.item), item: c.item < 0 ? 'Nothing' : itemName(c.item), work: c.item < 0 ? 'Choose something' : work })
  }).join('')
  const heads = yieldNames.map((name, i) => fill('empire-head', { i, name, icon: icon(name) })).join('')
  return fill('empire-cities', { heads, rows, people: sum((c) => c.people), totals: numbers(yieldNames.map((_, i) => sum((c) => c.yield[i]))) })
}

const gold = () => {
  const s = game.state, list = ownCities(), books = s.books
  const line = ([label, note, amount, art]) => fill('empire-line', { art: art ?? '', label, note, amount: signed(amount) })
  const column = (title, rows) => fill('empire-column', { title, total: signed(rows.reduce((all, row) => all + row[2], 0)), rows: rows.map(line).join('') || fill('empire-none', { text: 'Nothing' }) })
  const units = new Map()
  for (const u of ownUnits()) {
    const cost = Math.max(0, (game.rules.units[u.type].upkeep ?? 0) - books.less)
    if (cost) units.set(u.type, [(units.get(u.type)?.[0] ?? 0) + 1, cost])
  }
  const deals = (side) => (s.pacts ?? []).filter((p) => p[0] === side && p[2] === 1).map((p) => [`Deal with ${nationName(p[1])}`, `${inTurns(p[5])} left`, side ? p[4] : -p[4]])
  const income = [
    ...list.map((c) => [c.name, c.upkeep ? 'before building upkeep' : 'the city', c.yield[2] + c.upkeep]),
    ...list.filter((c) => c.item < 0 && c.yield[1] >= 3).map((c) => [c.name, 'no work chosen: production sold', Math.floor(c.yield[1] / 3)]),
    ...(books.goods ? [['Goods', 'from your resources', books.goods]] : []),
    ...deals(1),
  ]
  const costs = [
    ...[...units].map(([type, [count, cost]]) => [`${game.rules.units[type].name}${count > 1 ? ` \u00d7${count}` : ''}`, `${cost} gold each a turn`, -count * cost, itemArt(type)]),
    ...list.filter((c) => c.upkeep).map((c) => [`Buildings of ${c.name}`, c.built.filter((b) => game.rules.buildings[b].upkeep).map((b) => game.rules.buildings[b].name).join(', '), -c.upkeep]),
    ...deals(0),
  ]
  return fill('empire-gold', { coin: icon('gold'), gold: s.gold, net: `${signed(s.income)} a turn`, sides: column('Comes in', income) + column('Goes out', costs), spend: spendRows() || fill('empire-none', { text: 'Choose something for a city to build. Gold can then finish it at once.' }) })
}

const resources = () => {
  const s = game.state, have = new Set(s.books.have)
  const owned = new Map()
  for (const t of game.tiles) if (t?.owner === 0 && t.resource >= 0) {
    const [all, worked] = owned.get(t.resource) ?? [0, 0]
    const needed = game.rules.resources[t.resource].improvement
    const used = !needed || (t.improvement >= 0 && game.rules.improvements[t.improvement].name === needed) || s.cities.some((c) => c.hex === t.hex)
    owned.set(t.resource, [all + 1, worked + used])
  }
  const traded = (s.pacts ?? []).filter((p) => p[2] === 2)
  const tile = (r) => {
    const res = game.rules.resources[r], [all, worked] = owned.get(r) ?? [0, 0]
    const deals = traded.filter((p) => p[3] === r).map((p) => `${p[0] ? 'From' : 'To'} ${nationName(p[1])}, ${inTurns(p[5])}`)
    const need = game.rules.units.filter((u) => u.resource === res.name).map((u) => u.name)
    const status = [all ? `${worked} of ${all} ${all > 1 ? 'tiles' : 'tile'} worked` : '', !have.has(r) && all ? `Needs a ${res.improvement}` : '', ...deals].filter(Boolean).join('. ')
    return fill('empire-resource', { art: `--pic:url(r-${slug(res.name)}.webp)`, name: res.name, status, use: need.length ? `For ${need.slice(0, 3).join(', ')}` : '', off: have.has(r) ? '' : ' off' })
  }
  const all = [...new Set([...have, ...owned.keys(), ...traded.map((p) => p[3])])].sort((a, b) => a - b)
  const groups = [['luxury', 'Luxuries', `Each different one: +${game.rules.tuning.luxuryPercent}% to all yields in every city`], ['strategic', 'Strategic', 'Needed for some units'], ['bonus', 'Bonus', 'Better tiles']]
    .map(([kind, title, note]) => [title, note, all.filter((r) => game.rules.resources[r].kind === kind)])
    .filter(([, , list]) => list.length)
  return groups.map(([title, note, list]) => fill('empire-group', { title, note, tiles: list.map(tile).join('') })).join('') || fill('empire-none', { text: 'Your land holds no resources yet.' })
}
