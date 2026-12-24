const endings = ['running', 'by conquest', 'by science', 'on score']
const kept = 50
const earlier = 'This game was saved by an earlier version. It continues with that version, so it plays exactly as before. New games use the newest one.'

const unsaved = 'This browser cannot save your game. Export it before you close this page.'
const order = /^(@[01] (back|away|here)|(@[01] )?(go|-?\d+) -?\d+ -?\d+) \d+ \w+ -?\d+ -?\d+$/

const revOf = ({ setup, commands }) => `${commands.length}.${commands.length ? commands.at(-1).split(' ').at(-3) : setup.start}`
const turnOf = (command) => +command.split(' ').at(-4)
const clamp = (value, low, high) => Math.min(Math.max(Math.trunc(value), low), high)

export const createHost = ({ store, open, program, rules }) => {
  const notices = [], boot = String(Date.now())
  let current = null, unheard = [], missed = [], warned = false, digest

  const runs = async () => (await store.all('runs')).sort((a, b) => b.used - a.used)

  const launch = async (setup, name) => {
    const engine = await open(await store.get('files', name), name)
    const opening = JSON.parse(await engine.start(setup, await store.get('files', `rules-${setup.rules}`)))
    if (!opening.hash) throw new Error(opening.error)
    return { engine, opening }
  }

  const replay = async (run) => {
    const older = run.setup.program ? [run.setup.program] : (await store.keys('files')).filter((key) => key.startsWith('program-'))
    let reached = 0
    for (const name of new Set(run.setup.two ? older : [program.name, ...older])) {
      try {
        const { engine, opening } = await launch(run.setup, name)
        if (opening.hash !== run.setup.start) continue
        let matched = 1, same = true
        for (const command of run.commands) {
          const words = command.split(' ')
          const state = JSON.parse(await engine.line(`quiet ${words.slice(0, -4).join(' ')}`))
          same = state.turn === +words.at(-4) && state.hash === words.at(-3)
          if (!same) break
          matched = state.turn
        }
        reached = Math.max(reached, matched)
        if (!same) continue
        if (name !== program.name) notices.push(earlier)
        run.engine = engine
        run.fresh = true
        run.setup = { ...run.setup, program: name }
        return true
      } catch (error) {
        console.warn(`${run.id}: ${name}: ${error.message}`)
      }
    }
    run.reached = reached
    return false
  }

  const explain = (run) => `The saved run of ${run.setup.name} at turn ${run.commands.length ? turnOf(run.commands.at(-1)) : 1} cannot be continued exactly: the game has changed since it was saved. The save is kept.${run.reached ? ` It still matches up to turn ${run.reached}, and you can continue from there as a new run.` : ''}`

  const save = (run) => {
    const { id, setup, commands } = run
    run.used = Date.now()
    return store.put('runs', id, { id, setup, commands, used: run.used })
  }

  const change = async (run) => {
    if (current && current.id !== run.id && !current.commands.length && !current.setup.two) await store.del('runs', current.id)
    current = run
    await save(run)
    await store.put('files', 'last', run.id)
    const others = (await runs()).filter((other) => other.id !== run.id)
    for (const other of others.splice(kept - 1)) await store.del('runs', other.id)
    const used = new Set([run, ...others].flatMap(({ setup }) => [`rules-${setup.rules}`, setup.program]).concat(program.name, `rules-${digest}`, 'last'))
    for (const key of await store.keys('files')) if (!used.has(key)) await store.del('files', key)
  }

  const freeId = async () => {
    let id = Date.now()
    while (await store.get('runs', String(id))) id++
    return String(id)
  }

  const newRun = async (seed, nation = 0, world = 0, rivals = 2, level = current?.setup.level ?? 1, together) => {
    await store.put('files', `rules-${digest}`, rules)
    await store.put('files', program.name, program.data)
    const setup = { seed, nation, world, rivals, level: Math.min(level, 1), rules: digest, program: program.name, ...together }
    const { engine, opening } = await launch(setup, program.name)
    setup.name = JSON.parse(rules.replace(/^\uFEFF/, '')).nations[opening.nations[0].type].name
    setup.start = opening.hash
    await change({ id: await freeId(), setup, commands: [], engine })
  }

  const randomSeed = () => 1 + Math.floor(Math.random() * 99999)

  const resumeLast = async (alone) => {
    const last = await store.get('files', 'last'), saved = (await runs()).filter(({ setup }) => !setup.left && !(alone && setup.two))
    const tried = saved.length ? [] : JSON.parse(rules.replace(/^\uFEFF/, '')).worlds[0].first ?? []
    for (const run of saved.sort((a, b) => (b.id === last) - (a.id === last))) {
      try {
        if (await replay(run)) return await change(run)
        notices.push(`${explain(run)} A new run was started instead.`)
        break
      } catch (error) {
        notices.push('A save could not be read and was skipped.')
        console.warn(`${run.id}: ${error.message}`)
      }
    }
    await newRun(tried.length ? tried[Math.floor(Math.random() * tried.length)] : randomSeed())
  }

  const recover = async () => {
    if (!current) return resumeLast()
    const saved = await store.get('runs', current.id)
    const moved = saved && saved.commands.length >= current.commands.length && revOf(saved) !== revOf(current)
    if (moved) current = saved
    if (current.engine) return
    if (!await replay(current)) {
      notices.push(`${explain(current)} A new run was started instead.`)
      await newRun(randomSeed())
    } else if (!moved) notices.push('The game stopped and was restored from your save.')
  }

  const answer = (state) => {
    if (store.broken && !warned) {
      warned = true
      notices.push(unsaved)
    }
    state.news = [...notices.splice(0).map((text) => [16, -1, 0, text]), ...missed.splice(0), ...state.news]
    return Object.assign(state, { run: current.id, rev: revOf(current), level: current.setup.level ?? 1 })
  }

  const look = async () => {
    for (let again = true;; again = false) {
      await recover()
      try {
        return answer(JSON.parse(await current.engine.line('full')))
      } catch (error) {
        current.engine = null
        if (!again) throw error
      }
    }
  }

  const play = async (body) => {
    const say = body.say
    if (!Array.isArray(say) || !say.length || say.length > 3) throw new RangeError('say needs one to three values')
    const words = [...say.map((word, i) => !i && word === 'go' ? word : Math.trunc(+word)), 0, 0].slice(0, 3)
    if (words.some((word) => word !== 'go' && !(Math.abs(word) <= 100000))) throw new RangeError('number out of range')
    await recover()
    const command = current.setup.two ? [`@${current.setup.seat}`, ...words].join(' ') : words.join(' ')
    if (body.again && body.run === current.id && current.commands.length && revOf({ setup: current.setup, commands: current.commands.slice(0, -1) }) === body.rev && current.commands.at(-1).split(' ').slice(0, -4).join(' ') === command) {
      const state = await look()
      state.news = [...unheard, ...state.news]
      return state
    }
    unheard = []
    if ((body.run ?? current.id) !== current.id) {
      notices.push('Another window switched to a different run. Your command was not applied.')
      return look()
    }
    if (body.rev != null && body.rev !== revOf(current)) {
      notices.push('This window was out of date, so your command was not applied. It now shows the current game.')
      return look()
    }
    let state
    try {
      if (body.rev == null || current.fresh) await current.engine.line('forget')
      state = JSON.parse(await current.engine.line(command))
      current.fresh = false
    } catch (error) {
      console.warn(error.message)
      current.engine = null
      notices.push('Your last command was not applied.')
      return look()
    }
    if (state.changed) {
      current.commands.push(`${command} ${state.turn} ${state.hash} ${state.ending} ${state.winner}`)
      try {
        await save(current)
      } catch (error) {
        notices.push(`Your last move could not be saved (${error.message}). It will be tried again with your next move.`)
      }
    }
    state = answer(state)
    unheard.push(...state.news)
    return state
  }

  const share = async (body) => {
    if (body.do === 'start') {
      const { seed, nation, guest, world, rivals, level } = body.setup
      await newRun(seed, nation, world, rivals, level, { guest, seat: body.two.seat, two: body.two })
      const { nations } = JSON.parse(rules.replace(/^\uFEFF/, ''))
      const taken = body.taken == null ? '' : `You both chose ${nations[body.taken].name}. ${body.two.seat ? 'You lead' : 'The other player leads'} ${nations[guest].name}. `
      const told = taken + (body.two.seat ? `The other player set the game to ${['Easy', 'Hard'][level]}.` : '')
      if (told) missed.push([taken ? 16 : 0, -1, 0, told.trim()])
      return { hash: current.setup.start, rules: current.setup.rules, program: current.setup.program, two: current.setup.two }
    }
    await recover()
    if (body.do === 'info') {
      if (!current.setup.two) return {}
      const state = await current.engine.line('full')
      current.fresh = true
      return { two: current.setup.two, ended: JSON.parse(state).ended }
    }
    if (body.do === 'log') return { setup: current.setup, commands: current.commands }
    if (body.do === 'forget') {
      current.setup.left = true
      await save(current)
      current = null
      await resumeLast(true)
      return {}
    }
    if (body.do === 'gone') {
      current.setup.two.gone = true
      await save(current)
      return {}
    }
    if (body.do === 'split') {
      missed.push([16, -1, 0, `You both played on alone. The other player\u2019s game counts, so you continue from turn ${Math.trunc(+body.turn)}.`])
      return {}
    }
    if (body.do === 'load') {
      const run = { id: current.id, setup: { ...current.setup, start: body.setup.start }, commands: body.commands }
      if (!await replay(run)) throw new Error('the other game cannot be read here')
      await change(run)
      return {}
    }
    const state = JSON.parse(await current.engine.line(body.words))
    current.fresh = true
    if (state.changed) {
      current.commands.push(`${body.words} ${state.turn} ${state.hash} ${state.ending} ${state.winner}`)
      await save(current)
    }
    if (body.view) return answer(state)
    missed.push(...state.news)
    return { hash: state.hash, ended: state.ended }
  }

  const resume = async (body) => {
    let source = await store.get('runs', String(body.run))
    if (!source) throw new RangeError('there is no such run')
    const turn = body.turn == null ? null : Math.trunc(+body.turn)
    if (turn !== null) {
      if (!(turn >= 1 && turn <= (source.commands.length ? turnOf(source.commands.at(-1)) : 1))) throw new RangeError('that run has no such turn')
      const count = turn === 1 ? 0 : source.commands.findIndex((command) => turnOf(command) >= turn) + 1
      source = { id: await freeId(), setup: { ...source.setup, from: { run: source.id, turn } }, commands: source.commands.slice(0, count) }
    } else if (current?.id === source.id) return look()
    if (await replay(source)) await change(source)
    else notices.push(explain(source))
    return look()
  }

  const start = async (body) => {
    await recover()
    const number = (key, fallback) => clamp(+(body[key] ?? fallback) || 0, 0, 100)
    try {
      await newRun(clamp(+body.seed || randomSeed(), 1, 2 ** 31 - 1), number('nation', 0), number('world', 0), number('rivals', 2), 'level' in body ? clamp(+body.level || 0, 0, 1) : undefined)
    } catch (error) {
      notices.push('A new run could not be started. Your current run continues.')
      console.warn(error.message)
    }
    return look()
  }

  const list = async () => (await runs()).filter(({ setup }) => !setup.two).slice(0, 10).map(({ id, setup, commands, used }) => {
    const words = commands.at(-1)?.split(' ')
    const ending = words ? +words.at(-2) : 0
    let result = ending ? `${+words.at(-1) ? 'lost' : 'won'} ${endings[ending]}` : 'running'
    if (setup.program !== program.name) result += current?.id === id ? ', on an earlier version without newer fixes' : ', last played on an earlier version'
    const at = new Date(used), two = (value) => String(value).padStart(2, '0')
    return { run: id, two: !!setup.two, nation: setup.name, level: setup.level ?? 1, turn: words ? +words.at(-4) : 1, result, date: `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())} ${two(at.getHours())}:${two(at.getMinutes())}`, from: setup.from, current: current?.id === id }
  })

  const pack = async () => {
    await recover()
    const saved = (await runs()).filter((run) => run.commands.length && !run.setup.two).map(({ id, setup, commands, used }) => ({ id, setup, commands, used }))
    const files = {}
    for (const name of new Set(saved.flatMap(({ setup }) => [`rules-${setup.rules}`, setup.program]))) {
      const data = await store.get('files', name)
      if (data) files[name] = typeof data === 'string' ? data : btoa(Array.from(new Uint8Array(data), (byte) => String.fromCharCode(byte)).join(''))
    }
    return { strata: 1, runs: saved, files }
  }

  const unpack = async ({ file }) => {
    const none = { added: 0, text: 'This file holds no saved games. Nothing was changed.' }
    let found
    try {
      const { strata, runs: packed, files } = JSON.parse(file)
      if (strata !== 1) return none
      found = packed.map(({ id, setup, commands, used }) => {
        const { seed, nation, world, rivals, level, start, from, guest, seat } = setup
        if (!commands.length || !commands.every((command) => order.test(command))) throw new Error('not a saved game')
        const clean = { seed: seed | 0, nation: nation | 0, world: world | 0, rivals: rivals | 0, level: level === 0 ? 0 : 1, name: String(setup.name).replace(/[<>&"']/g, ''), start: String(start), rules: String(setup.rules).replace(/\W/g, ''), program: `program-${String(setup.program).replace(/^program-|\W/g, '')}` }
        if (guest != null) Object.assign(clean, { guest: guest | 0, seat: seat | 0 })
        if (from) clean.from = { run: String(from.run).replace(/\D/g, ''), turn: from.turn | 0 }
        return { id: String(id).replace(/\D/g, ''), setup: clean, commands, used: +used || Date.now() }
      })
      for (const [name, data] of Object.entries(files)) {
        if (!/^(rules|program)-\w+$/.test(name) || await store.get('files', name)) continue
        await store.put('files', name, name.startsWith('rules-') ? String(data) : Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0)).buffer)
      }
    } catch (error) {
      console.warn(error.message)
      return none
    }
    if (!found.length) return none
    let added = 0
    for (const run of found) {
      const same = (await runs()).some((other) => other.setup.start === run.setup.start && run.commands.every((command, i) => other.commands[i] === command))
      if (same) continue
      if (!run.id || await store.get('runs', run.id)) run.id = await freeId()
      await store.put('runs', run.id, run)
      added++
    }
    return { added, text: added ? `Games imported: ${added}.` : 'These games are already here. Nothing was changed.' }
  }

  let last = Promise.resolve()
  const exclusive = (work) => {
    const mine = last.then(async () => {
      try {
        return await navigator.locks.request('strata', work)
      } catch (error) {
        if (error.name !== 'SecurityError') throw error
        return work()
      }
    })
    last = mine.catch(() => {})
    return mine
  }

  const ready = (async () => {
    const hash = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(rules))
    digest = [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 12)
    await store.put('files', program.name, program.data)
    await store.put('files', `rules-${digest}`, rules)
  })()

  let sim = null

  const watch = async (body) => {
    if (body.do === 'start' || !sim) {
      const table = JSON.parse(rules.replace(/^\uFEFF/, ''))
      const seed = randomSeed()
      const setup = { seed, nation: Math.floor(Math.random() * table.nations.length), world: Math.floor(Math.random() * table.worlds.length), rivals: 2, level: 1, rules: digest }
      const { engine } = await launch(setup, program.name)
      await engine.line('watch')
      sim = { engine, run: `sim-${seed}-${Date.now()}` }
    }
    const word = body.do === 'step' ? 'step' : body.do === 'view' ? `view ${Math.trunc(+body.seat) || 0}` : 'full'
    const state = JSON.parse(await sim.engine.line(word))
    return Object.assign(state, { run: body.do === 'view' ? `${sim.run}-${state.watch.view}` : sim.run, rev: `${state.turn}`, level: 1 })
  }

  const routes = {
    '/sim': watch,
    '/two': share,
    '/game': look,
    '/runs': list,
    '/rules': async () => {
      await recover()
      return store.get('files', `rules-${current.setup.rules}`)
    },
    '/new': start,
    '/play': play,
    '/resume': resume,
    '/export': pack,
    '/import': unpack,
  }

  return async (path, body) => {
    if (path === '/alive') return { status: 200, text: JSON.stringify({ boot, run: current?.id ?? null, rev: current ? revOf(current) : null }) }
    try {
      await ready
      const result = await exclusive(() => routes[path](body ? JSON.parse(body) : {}))
      return { status: 200, text: typeof result === 'string' ? result : JSON.stringify(result) }
    } catch (error) {
      console.error(error)
      return { status: error instanceof RangeError ? 400 : 500, text: JSON.stringify({ error: `The game had a problem: ${error.message}. Your saves are kept.` }) }
    }
  }
}
