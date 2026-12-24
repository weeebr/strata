import standIns from './pictures.js'
import { $, eras, fill, game, narrow, paint, yieldNames } from './page.js'

const kinds = ['Units', 'Buildings', 'Wonders', 'Technologies', 'Civics', 'Governments', 'Cards', 'Nations', 'Resources', 'Land']

export const openPedia = () => {
  $('pedia-find').value = ''
  delete $('pedia').dataset.entry
  $('pedia').showModal()
  drawPedia()
}

export const pickPedia = (id) => {
  $('pedia').dataset.entry = id
  drawPedia()
  $('pedia-page').scrollTop = 0
}

export const pickKind = (kind) => {
  $('pedia').dataset.kind = kind
  delete $('pedia').dataset.entry
  $('pedia-find').value = ''
  drawPedia()
  $('pedia-list').scrollTop = 0
}

export const drawPedia = () => {
  const all = entries(), want = $('pedia-find').value.trim().toLowerCase()
  const byName = new Map(all.toReversed().map((e) => [e.name, e]))
  const dialog = $('pedia'), kind = dialog.dataset.kind ?? kinds[0]
  const listed = all.filter((e) => want ? e.name.toLowerCase().includes(want) : e.kind === kind)
  const shown = all.find((e) => e.id === dialog.dataset.entry) ?? (narrow.matches ? undefined : listed[0])
  paint($('pedia-kinds'), kinds.map((name) => fill('pedia-kind', { name, pressed: String(!want && name === kind) })).join(''))
  paint($('pedia-list'), listed.map((e) => fill('pedia-row', { id: e.id, name: e.name, note: e.note, art: e.art, pressed: String(e === shown) })).join('') || fill('small', { text: 'Nothing by that name.' }))
  const facts = shown?.facts.filter(([, value]) => value || value === 0).map(([label, value]) => fill('pedia-fact', { label, value })).join('')
  const links = shown?.links.map(([label, names]) => {
    const found = [...new Set(names)].flatMap((name) => byName.has(name) ? [fill('pedia-link', { id: byName.get(name).id, name })] : [])
    return found.length ? fill('pedia-links', { label, links: found.join('') }) : ''
  }).join('')
  paint($('pedia-page'), shown ? fill('pedia-entry', { art: shown.art, name: shown.name, note: shown.note, text: shown.text, facts, links }) : '')
}

const entries = () => {
  const r = game.rules
  const art = (file) => `url(${standIns[file] ?? file}.webp)`
  const slug = (prefix, name) => art(`${prefix}-${name.toLowerCase().replace(/ /g, '-')}`)
  const gain = (values) => values?.flatMap((n, y) => n ? [`${n > 0 ? '+' : ''}${n} ${yieldNames[y].toLowerCase()}`] : []).join(', ')
  const named = (list, test) => list.filter(test).map((x) => x.name)
  const eraOf = (name) => (r.eras ?? eras)[name]
  const word = (text) => text ? text[0].toUpperCase() + text.slice(1) : ''
  const entry = (kind, x, i, rest) => ({ id: `${kind}:${i}`, kind, name: x.name, text: x.text ?? '', note: '', art: '', facts: [], links: [], ...rest })
  return [
    ...r.units.map((u, i) => entry('Units', u, i, {
      art: slug('unit', u.name), note: [word(u.class), u.nation].filter(Boolean).join(' \u00b7 '),
      facts: [['Cost', `${u.cost} production`], ['Strength', u.strength], ['Ranged strength', u.ranged], ['Range', u.range], ['Moves', u.move], ['Upkeep', u.upkeep && `${u.upkeep} gold`], ['Only for', u.nation]],
      links: [['Needs', [u.tech, u.resource]], ['Replaces', [u.replaces]], ['Upgrades to', [u.upgrade]], ['Upgraded from', named(r.units, (x) => x.upgrade === u.name)]],
    })),
    ...r.buildings.map((b, i) => entry(b.wonder ? 'Wonders' : 'Buildings', b, i, {
      art: slug('b', b.name), note: b.wonder ? 'Wonder, one in the world' : 'Building',
      facts: [['Cost', `${b.cost} production`], ['Gives', gain(b.yield)], ['Housing', b.housing && `+${b.housing}`], ['City defence', b.defence && `+${b.defence}`], ['Percent', gain(b.percent)?.replace(/(\d+)/g, '$1%')], ['Tiles give', gain(b.tileYield)], ['Trade routes', b.routes && `+${b.routes}`], ['Envoys', b.envoys && `+${b.envoys}`], ['Builds on', b.site && `a city by ${b.site === 'coast' ? 'the sea' : `a ${b.site}`}`], ['Upkeep', b.upkeep && `${b.upkeep} gold`], ['Wins the game', b.victory && 'Yes']],
      links: [['Needs', [b.tech, b.civic, b.after]], ['Then', named(r.buildings, (x) => x.after === b.name)]],
    })),
    ...r.techs.map((t, i) => entry('Technologies', t, i, {
      art: slug('t', t.name), note: `${eraOf(t.era)} technology`,
      facts: [['Cost', `${t.cost} science`], ['Eureka', t.eureka?.deed], ['Wins the game', t.victory && 'Yes']],
      links: [['Needs', t.needs], ['Leads to', named(r.techs, (x) => x.needs.includes(t.name))], ['Unlocks', [r.units, r.buildings, r.improvements].flatMap((list) => named(list, (x) => x.tech === t.name))], ['Shows on the map', named(r.resources, (x) => x.revealedBy === t.name)]],
    })),
    ...r.civics.map((c, i) => entry('Civics', c, i, {
      art: slug('c', c.name), note: `${eraOf(c.era)} civic`,
      facts: [['Cost', `${c.cost} culture`], ['Inspiration', c.deed], ['Envoys', c.envoys && `+${c.envoys}`]],
      links: [['Needs', c.needs], ['Leads to', named(r.civics, (x) => x.needs.includes(c.name))], ['Unlocks', [r.governments, r.cards, r.buildings, r.improvements].flatMap((list) => named(list, (x) => x.civic === c.name))]],
    })),
    ...r.governments.map((g, i) => entry('Governments', g, i, {
      art: slug('gov', g.name), note: 'Government',
      facts: [['Military slots', g.military], ['Economic slots', g.economic], ['Wildcard slots', g.wildcard]],
      links: [['Needs', [g.civic]]],
    })),
    ...r.cards.map((c, i) => entry('Cards', c, i, {
      art: slug('card', c.name), note: `${word(c.kind)} card`,
      links: [['Needs', [c.civic]], ['Replaced by', [c.next]], ['Replaces', named(r.cards, (x) => x.next === c.name)]],
    })),
    ...r.nations.map((n, i) => entry('Nations', n, i, {
      art: art(`portrait-${i}`), note: 'Nation',
      facts: [['Cities', n.cities.slice(0, 4).join(', ')]],
      links: [['Own units', named(r.units, (x) => x.nation === n.name)], ['Own buildings', named(r.buildings, (x) => x.nation === n.name)], ['Starts knowing', [n.startTech]]],
    })),
    ...r.resources.map((x, i) => entry('Resources', x, i, {
      art: slug('r', x.name), note: `${word(x.kind)} resource`,
      facts: [['Gives', gain(x.yield)], ['Found on', [...x.on ?? [], x.feature].filter(Boolean).join(', ')]],
      links: [['Improved by', [x.improvement]], ['Shown by', [x.revealedBy]], ['Needed for', named(r.units, (u) => u.resource === x.name)]],
    })),
    ...[...r.improvements, ...r.features, ...r.terrains, ...r.naturalWonders].map((x, i) => entry('Land', x, i, {
      note: r.improvements.includes(x) ? 'Built by a builder' : r.features.includes(x) ? 'Feature of the land' : r.terrains.includes(x) ? 'Land' : 'Natural wonder',
      facts: [['Gives', gain(x.yield)], ['Gives beside it', gain(x.beside)], ['Built on', x.on?.join(', ')]],
      links: [['Needs', [x.tech, x.civic]], ['Better with', [x.better]]],
    })),
  ]
}
