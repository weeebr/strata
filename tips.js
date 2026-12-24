const yieldNames = ['food', 'production', 'gold', 'science', 'culture']

const look = { delay: 150, rest: 900, press: 450, gap: 8 }

const plus = (values) => values.map((v, i) => v ? `+${v} ${yieldNames[i]}` : '').filter(Boolean).join(', ')
const turns = (left, rate) => rate > 0 ? Math.max(1, Math.ceil(left / rate)) : 0
const soon = (n) => !n ? 'no progress' : n === 1 ? '1 turn' : n + ' turns'
const signed = (v) => (v < 0 ? '−' : '+') + Math.abs(v)

export const createTips = ({ fill, rules, coming, state, tiles, sel, place, pick, way, fine, word, levelsUp }) => {
  const line = (text) => fill('tip-line', { text })
  const bad = (text) => fill('tip-bad', { text })
  const yields = (values) => values.map((v, i) => v ? fill('tip-yield', { i, icon: fill('icon', { name: yieldNames[i] }), sign: v > 0 ? '' : '−', value: Math.abs(v), name: yieldNames[i] }) : '').join('')
  const levels = [rules.tuning.level1 ?? 15, rules.tuning.level2 ?? 45, rules.tuning.level3 ?? 90]
  const spearEdge = rules.tuning.spearEdge ?? 8
  const card = document.getElementById('tip')

  let now = null, wait = 0, rest = 0, press = 0, held = false, deep = false, keys = false, from = null

  const nationName = (n) => n === state().nations.length ? 'Raiders' : rules.nations[state().nations[n].type]?.name ?? 'Unknown nation'
  const mine = () => rules.nations[state().nations[0].type].name
  const selected = () => sel()?.kind === 'unit' ? state().units.find((u) => u.id === sel().id && u.owner === 0) : null
  const unitAt = (hex) => state().units.filter((u) => u.hex === hex).sort((a, b) => (rules.units[a.type].class === 'civil') - (rules.units[b.type].class === 'civil'))[0]
  const cityAt = (hex) => state().cities.find((c) => c.hex === hex)
  const known = (name) => !name || state().techs.includes(rules.techs.findIndex((t) => t.name === name))
  const itemName = (i) => i >= 100 ? rules.buildings[i - 100].name : rules.units[i].name

  const perks = (b) => [
    b.victory && rules.tuning.moonPoints && `Worth ${rules.tuning.moonPoints + rules.tuning.scorePerWonder} points`,
    b.yield && plus(b.yield),
    b.percent?.map((v, i) => v ? `+${v}% ${yieldNames[i]}` : '').filter(Boolean).join(', '),
    b.housing && `+${b.housing} room for citizens`,
    b.defence && `+${b.defence} city defence, the city can shoot`,
    b.level && `new soldiers start at level ${b.level}`,
    b.waterFood && `+${b.waterFood} food on worked water`,
    b.builderCharges && `builders work ${b.builderCharges} more tile`,
    b.growth && `cities grow ${b.growth}% faster`,
    b.homeDefence && `+${b.homeDefence} defence in your land`,
  ].filter(Boolean).join('; ')

  const role = (u) => ({
    civil: u.name === 'Settler' ? 'Founds a city. Costs the city 1 citizen.' : 'Improves your tiles.',
    scout: 'Sees far. Walks past enemy soldiers.',
    melee: 'Front line: takes ground and cities.',
    spear: `+${spearEdge} strength against mounted.`,
    mounted: 'Fast, slips past enemies, can move on after attacking.',
    ranged: `Shoots ${u.range} tiles, takes no return damage. Half damage to cities.`,
    siege: 'City breaker: most damage to cities.',
  })[u.class]

  const unlocks = (name) => [
    ...rules.units.filter((u) => u.tech === name && (!u.nation || u.nation === mine()) && !rules.units.some((o) => o.nation === mine() && o.replaces === u.name)).map((u) => u.name),
    ...rules.buildings.filter((b) => b.tech === name).map((b) => b.name + (b.wonder ? ' (wonder)' : '')),
    ...rules.improvements.filter((i) => i.tech === name).map((i) => i.name),
    ...rules.improvements.filter((i) => i.better === name).map((i) => `better ${i.name} (${plus(i.extra)})`),
  ]

  const improvable = (t) => rules.improvements.filter((i, n) => n !== t.improvement && (t.resource >= 0 ? rules.resources[t.resource].improvement === i.name
    : i.name === 'Farm' ? !t.hills && !t.feature && (t.terrain === 3 || t.terrain === 4 || t.terrain === 5 && t.river >= 0)
      : i.name === 'Mine' ? t.hills && !t.feature : i.name === 'Lumber Mill' && t.feature === 1))

  const resource = (t) => {
    const r = rules.resources[t.resource]
    const users = rules.units.filter((u) => u.resource === r.name && (!u.nation || u.nation === mine())).map((u) => u.name)
    const use = r.kind === 'strategic' ? `needed for ${users.join(', ')}` : r.kind === 'luxury' ? `luxury, all cities +${rules.tuning.luxuryPercent}% once you hold it` : 'extra yield'
    return line(`${r.name}: ${use}`)
  }

  const tile = (hex) => {
    const t = tiles()[hex]
    if (!t || t.terrain === 0 && t.resource < 0) return null
    const town = state().cities.find((c) => c.owner === 0 && c.worked?.includes(hex))
    const name = [rules.terrains[t.terrain].name + (t.hills ? ' hills' : ''), t.feature && rules.features[t.feature].name, t.river >= 0 && 'river'].filter(Boolean).join(', ')
    const whose = t.owner < 0 ? 'Unclaimed' : t.owner ? nationName(t.owner) + ' land' : town ? `Worked by ${town.name}` : 'Your land, not worked'
    const rough = t.hills || t.feature >= 1 && t.feature <= 3
    const land = t.terrain > 2 && t.terrain < 8
    const can = land && !cityAt(hex) ? improvable(t) : []
    const site = t.site === 1 ? '. Village: walk in for a gift' : t.site ? `. Raider camp: clear it for ${rules.tuning.campGold} gold` : ''
    const lines = [line(yields(t.yields) || 'Yields nothing'), line(`${whose}${t.visible ? '' : ', out of sight'}${site}`)]
    const go = way(hex)
    if (go) lines.push(line(go))
    if (t.resource >= 0) lines.push(resource(t))
    if (t.improvement >= 0) lines.push(line(`Has a ${rules.improvements[t.improvement].name}`))
    const more = can.map((i) => `Builder: ${i.name} ${plus(i.yield)}${known(i.tech) ? '' : ` (needs ${i.tech})`}`)
    if (t.terrain === 8) more.push('Nobody can cross')
    else if (land && rough) more.push(`Rough: 2 moves to enter, +${rules.tuning.roughDefence} defence`)
    return { title: name, lines, more }
  }

  const unit = (id) => {
    const u = state().units.find((x) => x.id === id)
    if (!u || selected()?.id === id) return null
    const k = rules.units[u.type], own = u.owner === 0
    const strength = k.strength ? k.ranged ? `strength ${k.strength}, ranged ${k.ranged}` : `strength ${k.strength}` : 'defenceless'
    const lines = [line(`${u.health < 100 ? bad(`${u.health} health`) + ', ' : ''}${strength}${own && word(u) !== `${u.moves} of ${k.move} moves left` ? `, ${u.moves} of ${k.move} moves` : ''}`)]
    if (own) lines.push(line(`${word(u)}${k.name === 'Builder' ? `, ${u.charges} jobs left` : ''}`))
    if (u.owner === state().nations.length) lines.push(line('Raiders belong to no nation and attack anyone they meet.'))
    const more = [role(k)]
    if (k.class !== 'civil' && u.level) more.push(`Level ${u.level} (+${u.level * rules.tuning.levelStrength} strength)${own && u.level < 3 ? `, next at ${levels[u.level]} experience (has ${u.xp})` : ''}`)
    if (own && u.upgrade) more.push(`Upgrade here for ${u.upgrade} gold`)
    else if (own && k.upgrade) more.push(`Later becomes ${k.upgrade}`)
    return { title: `${own ? 'Your' : nationName(u.owner)} ${k.name}`, lines, more }
  }

  const city = (id) => {
    const c = state().cities.find((x) => x.id === id), open = sel()
    if (!c || open?.kind === 'city' && open.id === id) return null
    const title = `${c.name}${c.capital ? ', capital' : ''}`
    const built = c.built.length ? 'Built: ' + c.built.map((b) => rules.buildings[b].name).join(', ') : ''
    if (c.owner) return { title, lines: [line(`${nationName(c.owner)}: ${c.people} citizens`), line(`Defence ${c.power}, ${c.health} health`)], more: [built] }
    const grows = c.surplus > 0 ? `Grows in ${soon(turns(c.need - c.food, c.surplus))} (${c.food} of ${c.need} food, ${signed(c.surplus)})` : c.surplus < 0 ? bad(`Starving: loses a citizen in ${soon(turns(c.food + 1, -c.surplus))}`) : bad('Not growing: no spare food')
    const makes = c.item < 0 ? bad('Making nothing: a third of production turns to gold') : `${itemName(c.item)} in ${soon(turns(c.cost - c.stock, c.yield[1]))} (${c.stock} of ${c.cost})`
    const room = `Room for ${c.housing} citizens, has ${c.people}${c.people >= c.housing - 1 ? ': growth slowed' : ''}`
    return { title, lines: [line(grows), line(makes), line(yields(c.yield))], more: [room, `Defence ${c.power}, health ${c.health}`, built] }
  }

  const foe = (hex) => {
    const me = selected(), town = cityAt(hex), them = unitAt(hex)
    const enemy = town?.owner ? town : them?.owner ? them : null
    if (!me || !enemy || rules.units[me.type].class === 'civil') return null
    const hit = me.targets?.find(([h]) => h === hex)
    const what = town === enemy ? town.name : `${nationName(enemy.owner)} ${rules.units[enemy.type].name}`
    const nation = state().nations[enemy.owner], k = rules.units[me.type]
    if (!hit) {
      const why = nation && !nation.war ? 'You are at peace with them.' : !me.moves ? 'No moves left this turn.' : 'Out of reach this turn.'
      const theirs = town === enemy ? `Defence ${town.power}, ${town.health} health` : `Strength ${rules.units[them.type].strength ?? 0}, ${them.health} health`
      return { title: what, lines: [line(why), line(`${theirs}; yours ${k.ranged ?? k.strength}`), line(way(hex))], more: [] }
    }
    const [, dealt, taken] = hit, low = (v) => v && Math.max(1, Math.floor(v * .85)), high = (v) => v && Math.max(1, Math.floor(v * 1.15))
    const falls = low(dealt) >= enemy.health, may = high(dealt) >= enemy.health
    const left = Math.max(1, enemy.health - dealt), rises = levelsUp(me, hex), keep = Math.min(100, me.health - taken + (rises ? 25 : 0))
    const end = town === enemy
      ? falls && !k.range ? 'You take the city.' : may ? k.range ? 'Breaks its defence; a melee unit must take it.' : 'You may take the city.' : `The city holds, about ${left} health left.`
      : falls ? 'It dies.' : may ? 'It may die.' : `It survives with about ${left}.`
    const risk = low(taken) >= me.health ? bad(falls && town !== enemy ? 'You are left with 1 health.' : 'You will lose this unit.') : high(taken) >= me.health ? bad('You may lose this unit.') : rises ? `A new level heals 25: you keep about ${keep}.` : taken ? `You keep about ${keep}.` : 'You take no damage.'
    return { title: 'Attack ' + what, lines: [line(`${end} ${risk}`), line(`Deal ${low(dealt)}–${high(dealt)}${taken ? `, take ${low(taken)}–${high(taken)}` : ''}`), fine() ? line('Right-click to attack.') : ''], more: [] }
  }

  const stat = (kind) => {
    const s = state(), cities = s.cities.filter((c) => c.owner === 0)
    const at = { gold: 2, science: 3, culture: 4 }[kind]
    if (!at) {
      const best = Math.max(-1, ...s.nations.slice(1).map((n) => n.score))
      return { title: `Turn ${s.turn} of ${s.turns}`, lines: [line(`Three ways to win: Spaceflight first, every capital, or most points after turn ${s.turns}`), line(`Yours ${s.nations[0].score}${best >= 0 ? `, best rival met ${best}` : ''}`)], more: [`Points: city ${rules.tuning.scorePerCity}, citizen ${rules.tuning.scorePerCitizen}, technology ${rules.tuning.scorePerTech}, wonder ${rules.tuning.scorePerWonder}, ${rules.tuning.culturePerPoint} culture 1, ${rules.tuning.tilesPerPoint} tiles of land 1`] }
    }
    const lines = cities.map((c) => line(`${signed(c.yield[at])} ${c.name}`))
    if (!cities.length) lines.push(line('No city yet. Found one with your Settler.'))
    if (s.weary) lines.push(bad(`War weariness: −${s.weary}% in every city`))
    if (kind === 'gold') {
      const units = s.units.filter((u) => u.owner === 0).length, free = rules.tuning.freeUnits + rules.tuning.freeUnitsPerCity * cities.length
      const cost = Math.max(0, units - free)
      lines.push(fill(cost ? 'tip-bad-line' : 'tip-line', { text: `${cost ? '−' + cost : 'No'} unit pay (${units} unit${units === 1 ? '' : 's'}, ${free} free)` }))
      return { title: `Gold ${s.gold}, ${signed(s.income)} a turn`, lines, more: ['Each city shows its gold after paying for buildings. Gold buys production and upgrades.'] }
    }
    if (kind === 'culture') return { title: `Culture +${s.culture} a turn`, lines, more: [`Grows city borders. ${rules.tuning.culturePerPoint} culture = 1 point.`] }
    const study = s.studies.find(([t]) => t === s.research)
    lines.push(line(study ? `${rules.techs[s.research].name} in ${soon(rules.techs[s.research].turns ? s.nations[0].study : turns(study[1] - study[2] - s.stored, s.science))}` : bad('Nothing being researched')))
    return { title: `Science +${s.science} a turn`, lines, more: s.stored ? [`${s.stored} saved for the next study`] : [] }
  }

  const tech = (t) => {
    const s = state(), x = rules.techs[t]
    if (!x) return null
    const study = s.studies.find(([i]) => i === t), missing = x.needs.filter((n) => !known(n))
    const when = s.techs.includes(t) ? 'Known' : study ? `${study[2] ? `${study[2]} of ${x.cost}` : x.cost} science, ${soon(turns(x.cost - study[2] - s.stored, s.science))}` : `${x.cost} science, first ${missing.join(' and ')}`
    if (x.victory) {
      const own = s.nations[0], togo = rules.techs.length - 1 - s.techs.length
      const home = rules.nations[own.type].cities[0]
      const where = own.study >= 0 ? `Arrives in ${soon(own.study)}. Hold ${home}.` : study ? `${x.turns} turns or more. Everyone is told; peace treaties end.` : `Needs every other technology. ${togo} to go.`
      return { title: x.name, lines: [line('The first nation to learn it wins the game.'), ...s.techs.includes(t) ? [] : [line(where)]], more: [`${x.cost} science`] }
    }
    const gives = unlocks(x.name), after = rules.techs.filter((n) => n.needs.includes(x.name)).map((n) => n.name)
    return { title: x.name, lines: [line(when), line(gives.length ? 'Gives ' + gives.join(', ') : 'Gives nothing by itself')], more: after.length ? ['Opens the way to ' + after.join(', ')] : [] }
  }

  const item = (i) => {
    const c = sel()?.kind === 'city' && state().cities.find((x) => x.id === sel().id)
    const option = c && c.options?.find(([n]) => n === i)
    const time = option ? line(`${soon(turns(option[1] - c.stock, c.yield[1]))} in ${c.name} (${option[1]} production)`) : ''
    if (i >= 100) {
      const b = rules.buildings[i - 100]
      return { title: `${b.name}${b.wonder ? ', wonder' : ''}`, lines: [time, line(perks(b))], more: [b.wonder && 'Only one in the world; a rival can finish it first. Cannot be bought.', b.upkeep && `Costs ${b.upkeep} gold each turn`] }
    }
    const u = rules.units[i]
    const facts = u.strength ? `Strength ${u.strength}${u.ranged ? `, ranged ${u.ranged}` : ''}, ${u.move} moves` : `${u.move} moves`
    const next = rules.units.find((x) => x.nation === mine() && x.replaces === u.upgrade)?.name ?? u.upgrade
    return { title: u.name, lines: [time, line(role(u)), line(facts)], more: [next && `Upgrades to ${next} (${rules.units.find((x) => x.name === next).tech})`, u.replaces && `Only ${u.nation}: replaces the ${u.replaces}`, u.resource && `Needs ${u.resource}`] }
  }

  const nation = (type) => {
    const n = rules.nations[type]
    const own = rules.units.filter((u) => u.nation === n.name).map((u) => line(`${u.name} replaces ${u.replaces} (${u.tech})`))
    return { title: n.name, lines: [line(n.text), ...own], more: [] }
  }

  const rival = (at) => {
    const n = state().nations[at], me = state().nations[0]
    if (!n || n.type < 0 || n.score < 0) return null
    if (!at) return nation(n.type)
    const x = rules.nations[n.type]
    const stands = !n.alive ? 'Wiped out' : n.war ? n.offered ? 'At war, they offer peace' : 'At war with you' : 'At peace with you'
    const force = n.might > me.might * 1.25 ? bad('Their army is stronger') : me.might > n.might * 1.25 ? 'Your army is stronger' : 'Armies about equal'
    const moon = n.launch > 0 ? fill('tip-bad-line', { text: `${n.launch > 1 ? 'Half way to' : 'Started'} the Moon Landing` }) : ''
    return { title: x.name, lines: [line(stands), moon, line(`${force} (${n.might} to your ${me.might})`), line(x.text)], more: [`Points ${n.score} to your ${me.score}; technologies ${n.techs} to your ${me.techs}`] }
  }

  const speaker = () => {
    const on = localStorage.audio === 'on'
    return { title: on ? 'Sound is on' : 'Sound is off', lines: [line(on ? 'Click to switch it off' : 'Music and the sounds of your land. Click to switch on')], more: ['Volume is in the menu'] }
  }

  const winning = (near) => ({ title: 'Nations', lines: [line(`Nations, and how close each is to winning.${near ? '' : ' Nobody is about to win.'}`), fine() ? line('Key: V') : ''], more: [] })

  const next = () => {
    const { rows, notes } = coming()
    return { title: 'Coming next', lines: [...rows.map(([name, turns]) => fill('tip-due', { name, time: soon(turns) })), notes.length ? fill('tip-more', { text: notes.join(fill('tip-break')) }) : '', ...gold()], more: [] }
  }

  const gold = () => fine() ? [line('Key: Enter'), line('N next unit. M, arrows, Enter: move or attack'), line('?: all keys')] : []

  const main = () => ({ title: 'Next step', lines: gold(), more: [] })

  const order = (verb) => ({ title: { found: 'Found city', fortify: 'Fortify', skip: 'Skip turn', sleep: 'Sleep, heal or wake', explore: 'Explore', upgrade: 'Upgrade' }[verb], lines: [line(`Key: ${{ found: 'B', fortify: 'F', skip: 'X', sleep: 'Z', explore: 'R', upgrade: 'U' }[verb]}`)], more: [] })

  const kinds = { tile, unit, city, foe, stat, tech, item, nation, rival, speaker, winning, next, main, order }

  const area = (hex) => {
    const [x, y] = place(hex, .2), next = place(hex + 1, .2)
    const r = Math.max(22, Math.min(70, Math.hypot(next[0] - x, next[1] - y) / 2))
    return { left: x - r, right: x + r, top: y - r, bottom: y + r }
  }

  const stop = () => { clearTimeout(wait); clearTimeout(rest) }

  const hide = () => {
    if (!now) return
    stop()
    now = from = null
    if (card.matches(':popover-open')) card.hidePopover()
  }

  const put = () => {
    const { kind, id, x, y } = now
    const c = kinds[kind](id)
    if (!c) return hide()
    const more = c.more.filter(Boolean)
    const html = fill('tip', { title: c.title, lines: c.lines.join(''), more: deep && more.length ? fill('tip-more', { text: more.join(fill('tip-break')) }) : '' })
    if (card.shown !== html) { card.shown = html; card.innerHTML = html }
    if (!card.matches(':popover-open')) card.showPopover()
    const rect = now.rect ?? { left: x - 14, right: x + 14, top: y - 14, bottom: y + 14 }
    const w = card.offsetWidth, h = card.offsetHeight, W = document.documentElement.clientWidth, H = innerHeight, gap = look.gap
    const fit = (v, size, max) => Math.max(gap, Math.min(max - size - gap, v))
    let left = rect.right + gap, top = fit(rect.top, h, H)
    if (left + w > W - gap) left = rect.left - gap - w
    if (left < gap) {
      left = fit((rect.left + rect.right - w) / 2, w, W)
      top = rect.bottom + gap + h > H - gap && rect.top - gap - h >= gap ? rect.top - gap - h : fit(rect.bottom + gap, h, H)
    }
    if (matchMedia('(max-width: 700px)').matches) {
      const sheetTop = document.querySelector('#side:not([hidden])')?.getBoundingClientRect().top ?? H
      const floor = sheetTop > h + 2 * gap ? Math.min(sheetTop, document.getElementById('main').getBoundingClientRect().top) : document.getElementById('main').getBoundingClientRect().top
      left = gap
      top = rect.bottom + gap + h <= floor - gap ? rect.bottom + gap : rect.top - gap - h >= gap && rect.top - gap <= floor ? rect.top - gap - h : Math.max(gap, floor - gap - h)
    }
    if (rect.top < 64 && rect.height <= 48) {
      left = fit(rect.left, w, W)
      top = rect.bottom + gap
    }
    if (kind === 'next') {
      left = fit(rect.right - w, w, W)
      top = rect.top - gap - h
    }
    card.style.left = Math.round(left) + 'px'
    card.style.top = Math.round(top) + 'px'
  }

  const show = (kind, id, x, y, rect, delay = 0) => {
    if (now?.kind === kind && now.id === id) return
    stop()
    const open = card.matches(':popover-open'), warm = open && !delay
    if (open && !warm) card.hidePopover()
    now = { kind, id, x, y, rect }
    if (!warm) deep = false
    const reveal = () => {
      put()
      if (now && !deep) rest = setTimeout(() => { deep = true; put() }, look.rest)
    }
    if (delay) wait = setTimeout(reveal, delay)
    else reveal()
  }

  const onMap = (hex, x, y, delay) => {
    const me = selected(), them = unitAt(hex), town = cityAt(hex)
    if (me?.hex === hex) return hide()
    const fight = me && rules.units[me.type].class !== 'civil' && (town ? town.owner : them?.owner)
    const kind = fight ? 'foe' : town ? 'city' : them ? 'unit' : 'tile'
    show(kind, fight || kind === 'tile' ? hex : (town ?? them).id, x, y, area(hex), delay)
  }

  const targets = '[data-key], #stats > *, #open-research, [data-act=study], [data-act=produce], #pick-nation label, #nations-body article, #sound, #nations-button, #main, [data-verb=found], [data-verb=fortify], [data-verb=skip], [data-verb=sleep], [data-verb=explore], [data-verb=upgrade]'

  const read = (el) => {
    const d = el.dataset
    if (d.key) {
      const id = +d.key.slice(1), c = d.key[0] === 'c' && state().cities.find((x) => x.id === id), them = c || state().units.find((x) => x.id === id)
      const me = selected()
      if (me && them?.owner && rules.units[me.type].class !== 'civil') return ['foe', them.hex]
      return [c ? 'city' : 'unit', id]
    }
    if (el.id === 'sound') return ['speaker', 0]
    if (el.id === 'main') return el.querySelector('small') ? ['next', 0] : fine() ? ['main', 0] : null
    if (d.verb) return fine() ? ['order', d.verb] : null
    if (el.id === 'nations-button') return ['winning', el.querySelector('.near') ? 1 : 0]
    if (d.act === 'study') return ['tech', +d.b]
    if (d.act === 'produce') return ['item', +d.b]
    if (el.id === 'open-research') return state().research < 0 ? null : ['tech', state().research]
    if (el.matches('label')) return ['nation', +el.querySelector('input').value]
    if (el.matches('article')) return ['rival', state().nations.map((n, i) => n.type < 0 ? -1 : i).filter((i) => i >= 0)[[...el.parentElement.children].indexOf(el)]]
    return ['stat', { y2: 'gold', y3: 'science', y4: 'culture' }[el.classList[1]] ?? 'turn']
  }

  const open = (el, delay) => {
    const what = read(el)
    if (!what) return hide()
    for (const x of [el, ...el.querySelectorAll('[title]')]) x.removeAttribute('title')
    const own = el.getBoundingClientRect(), panel = el.closest('#side')?.getBoundingClientRect()
    const rect = panel ? new DOMRect(panel.left, own.top, panel.width, own.height) : own
    show(...what, rect.right, rect.top, rect, delay)
    from = el
  }

  addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons) return
    const el = e.target.closest(targets)
    if (el) open(el, card.matches(':popover-open') && !el.dataset.key && from ? 0 : look.delay)
    else if (from) hide()
  })

  addEventListener('pointerdown', (e) => {
    clearTimeout(press)
    held = keys = false
    hide()
    if (e.pointerType === 'mouse' || !e.isPrimary) return
    const el = e.target.closest(targets), x = e.clientX, y = e.clientY
    if (!el && e.target.id !== 'world') return
    press = setTimeout(() => {
      held = true
      if (el) open(el, 0)
      else {
        const hex = pick(x, y)
        if (hex >= 0) onMap(hex, x, y, 0)
      }
      deep = true
      if (now) put()
    }, look.press)
    const drop = () => {
      clearTimeout(press)
      for (const type of ['pointermove', 'pointerup', 'pointercancel']) removeEventListener(type, moved)
    }
    const moved = (m) => { if (m.type !== 'pointermove' || Math.hypot(m.clientX - x, m.clientY - y) > 8) drop() }
    for (const type of ['pointermove', 'pointerup', 'pointercancel']) addEventListener(type, moved)
  }, true)

  addEventListener('click', (e) => { if (held && e.detail) { held = false; e.stopImmediatePropagation(); e.preventDefault() } }, true)
  addEventListener('contextmenu', (e) => { if (held) e.preventDefault() })
  addEventListener('wheel', hide, { passive: true, capture: true })

  addEventListener('keydown', (e) => {
    keys = true
    if (e.key === 'Shift') {
      deep = true
      if (now && card.matches(':popover-open')) put()
      return
    }
    const s = sel()
    if (e.key.toLowerCase() !== 'i' || !s || e.ctrlKey || e.metaKey) return hide()
    const at = s.kind === 'tile' ? s : (s.kind === 'unit' ? state().units : state().cities).find((v) => v.id === s.id)
    if (!at) return
    hide()
    show(s.kind, s.kind === 'tile' ? s.hex : s.id, 0, 0, area(at.hex))
    deep = true
    if (now) put()
  })

  addEventListener('focusin', (e) => {
    const el = keys && e.target.closest(targets)
    if (el) open(el, 0)
  })

  return {
    show: (kind, id, x, y) => show(kind, id, x, y),
    hide,
    moved: () => { if (!from || from.dataset.key) hide() },
    held: () => held,
    map: (hex, e) => {
      if (e.pointerType !== 'mouse' || e.target.closest?.('[data-key]')) return
      if (hex < 0) return hide()
      from = null
      onMap(hex, e.clientX, e.clientY, look.delay)
    },
  }
}
