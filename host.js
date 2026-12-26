import { createSnapshots } from './snapshot.js'

const endings = ['running', 'by conquest', 'by science', 'on score', 'by retiring']
const kept = 50
const shared = 8e6
const format = 2
const order = /^(@[01] (back|away|here)|(@[01] )?((go|-?\d+) -?\d+ -?\d+|name [cup] \d+( [^\s<>&"\\]+)*)) \d+ \w+ -?\d+ -?\d+$/

const countOf = (run) => run.commands?.length ?? run.count ?? 0
const lastOf = (run) => run.commands?.at(-1) ?? run.last ?? null
const revOf = (run) => `${countOf(run)}.${countOf(run) ? lastOf(run).split(' ').at(-3) : run.setup.start}`
const turnOf = (command) => +command.split(' ').at(-4)
const labelOf = (text) => String(text ?? '').replace(/[<>&"'\\{}]/g, '').trim().slice(0, 40)
const clamp = (value, low, high) => Math.min(Math.max(Math.trunc(value), low), high)

class Unstartable extends Error {}

export const createHost = ({ store, hall, open, program, rules, digest, older }) => {
const boot = String(Date.now()), missed = []
const table = JSON.parse(rules.replace(/^\uFEFF/, ''))
let current = null, unheard = []
const snapshots = createSnapshots(store, async (setup) => (await launch(setup, true)).engine)
const written = async (way, ...row) => {
try {
return await store[way](...row)
} catch {
await snapshots.clear()
return store[way](...row)
}
}
const places = (run) => Array.from({ length: countOf(run) }, (_, i) => `${run.id}:${i}`)
const compatible = (setup) => setup?.format === format && setup.program === program && setup.rules === digest
const runs = async () => (await store.all('runs')).filter((run) => compatible(run.setup)).sort((a, b) => b.used - a.used)
const hydrate = async (run) => {
if (!run) return run
const commands = await store.many('commands', places(run))
if (!commands.every((command) => typeof command === 'string')) throw new Unstartable('The saved game does not match this build.')
return { ...run, commands, saved: commands.length }
}
const drop = async (run) => {
await store.del('commands', ...places(run))
await store.del('runs', run.id)
snapshots.drop(run.id)
}

const launch = async (setup, bare) => {
const engine = await open()
const opening = JSON.parse(await engine.start(setup, rules, bare))
if (!opening.hash) throw new Unstartable(opening.error)
return { engine, opening }
}

const begin = async (setup) => {
const begun = await launch(setup)
if (begun.opening.hash !== setup.start) throw new Unstartable('The saved starting position does not match.')
return begun
}

const replay = async (run, carried) => {
if (!compatible(run.setup)) throw new Unstartable('This save requires a different game build.')
const found = carried ? await snapshots.load(carried, run.setup) : await snapshots.restore(run)
if (carried && !found) throw new Unstartable('The saved game does not match this build.')
const { engine } = found || await begin(run.setup)
const begun = performance.now()
for (let count = found ? found.count : 0; count < run.commands.length;) {
const command = run.commands[count++]
const words = command.split(' ')
const state = JSON.parse(await engine.line('quiet ' + words.slice(0, -4).join(' ')))
if (state.turn !== +words.at(-4) || state.hash !== words.at(-3)) throw new Unstartable('The saved game does not match this build.')
if (!carried) await snapshots.mark(run, engine, count)
}
run.engine = engine
run.fresh = true
run.spent = performance.now() - begun
if (!carried) snapshots.keep(run)
}

const save = async (run) => {
const { id, setup, commands } = run
run.used = Date.now()
const row = run.saved == null ? await store.get('runs', id) : null
const from = run.saved ?? row?.count ?? 0
await written('putAll', 'commands', commands.slice(from).map((command, i) => [`${id}:${from + i}`, command]))
run.saved = commands.length
return written('put', 'runs', id, { id, setup, used: run.used, count: commands.length, last: commands.at(-1) ?? null })
}

const change = async (run) => {
await save(run)
await written('put', 'files', 'last', run.id)
const previous = current
current = run
if (previous && previous.id !== run.id && !previous.commands.length && !previous.setup.two) await drop(previous)
const others = (await runs()).filter((other) => other.id !== run.id && !other.setup.label)
const reached = (other) => countOf(other) ? turnOf(lastOf(other)) : 1
for (const other of others.slice(20).reverse().sort((a, b) => reached(a) - reached(b)).slice(0, Math.max(others.length - (kept - 1), 0))) {
await drop(other)
}
}

const freeId = async () => {
let id = Date.now()
while (await store.get('runs', String(id))) id++
return String(id)
}

const newRun = async (seed, nation = 0, world = 0, rivals = 2, level = current?.setup.level ?? 1, speed = current?.setup.speed ?? 2, together) => {
const setup = { format, seed, nation, world, rivals, level: Math.min(level, 1), speed, options: 0, rules: digest, program, ...together }
const { engine, opening } = await launch(setup)
setup.name = table.nations[opening.nations[0].type].name
setup.start = opening.hash
setup.turns = opening.turns
await change({ id: await freeId(), setup, commands: [], engine })
return opening
}

const randomSeed = () => 1 + Math.floor(Math.random() * 99999)

const resumeLast = async (alone) => {
const last = await store.get('files', 'last'), saved = (await runs()).filter(({ setup }) => !setup.left && !setup.label && !(alone && setup.two))
const run = await hydrate(saved.find((entry) => entry.id === last) ?? saved[0])
if (run) {
await replay(run)
return change(run)
}
const seeds = table.worlds[0].first
return newRun(seeds?.length ? seeds[Math.floor(Math.random() * seeds.length)] : randomSeed(), 0, 0, 2, undefined, undefined, { idle: true })
}

const recover = async () => {
if (!current) return resumeLast()
const saved = await store.get('runs', current.id)
if (!saved) throw new Unstartable('This game is no longer saved. Start a new game.')
if (!current.engine || revOf(saved) !== revOf(current)) {
const run = await hydrate(saved)
await replay(run)
current = run
}
}

const answer = (state) => {
state.news = [...missed.splice(0), ...state.news]
return Object.assign(state, { run: current.id, rev: revOf(current), level: current.setup.level, idle: !!current.setup.idle && !current.commands.length, older })
}

const look = async () => {
const opening = await recover()
return answer(opening ?? JSON.parse(await current.engine.line('full')))
}

const record = async ({ turn, ending, winner, nations }) => {
const { name, level } = current.setup
const row = { run: current.id, date: new Date().toISOString(), turn, how: endings[ending], won: winner === 0, score: nations[0].score, name, leader: table.nations[nations[0].type].leader?.name, level }
await hall.put('files', 'finished', [...await hall.get('files', 'finished') ?? [], row])
}

const play = async (body) => {
const say = body.say
const naming = say?.[0] === 'name'
if (!Array.isArray(say) || !say.length || say.length > (naming ? 4 : 3)) throw new RangeError('say needs one to three values')
const words = naming ? ['name', ['c', 'p'].includes(say[1]) ? say[1] : 'u', Math.trunc(+say[2]), ...String(say[3] ?? '').split(/\s+/).filter(Boolean)] : [...say.map((word, i) => !i && word === 'go' ? word : Math.trunc(+word)), 0, 0].slice(0, 3)
if (!naming && words.some((word) => word !== 'go' && !(Math.abs(word) <= 100000))) throw new RangeError('number out of range')
await recover()
const command = current.setup.two ? [`@${current.setup.seat}`, ...words].join(' ') : words.join(' ')
if (body.again && body.run === current.id && current.commands.length && revOf({ setup: current.setup, commands: current.commands.slice(0, -1) }) === body.rev && current.commands.at(-1).split(' ').slice(0, -4).join(' ') === command) {
const state = await look()
state.news = [...unheard, ...state.news]
return state
}
unheard = []
if ((body.run ?? current.id) !== current.id) {
missed.push([16, -1, 0, 'Another window switched to a different run. Your command was not applied.'])
return look()
}
if (body.rev != null && body.rev !== revOf(current)) {
return { ...await look(), refused: 'This window was out of date. Your command was not applied. It now shows the current game.' }
}
if (body.rev == null || current.fresh) await current.engine.line('forget')
const begun = performance.now()
const state = JSON.parse(await current.engine.line(command))
current.spent = (current.spent ?? 0) + performance.now() - begun
current.fresh = false
if (state.changed) {
current.commands.push(`${command} ${state.turn} ${state.hash} ${state.ending} ${state.winner}`)
try {
await save(current)
} catch (error) {
current.engine = null
throw new Unstartable('The move could not be saved. Free space and reload this game.')
}
snapshots.keep(current)
snapshots.mark(current, current.engine, current.commands.length)
if (state.ending) await record(state)
}
answer(state)
unheard.push(...state.news)
return state
}

const share = async (body) => {
if (body.do === 'start') {
const { seed, nation, guest, world, rivals, level } = body.setup
await newRun(seed, nation, world, rivals, level, 2, { guest, seat: body.two.seat, two: body.two })
const { nations } = table
const taken = body.taken == null ? '' : `You both chose ${nations[body.taken].name}. ${body.two.seat ? 'You lead' : 'The other player leads'} ${nations[guest].name}. `
const told = taken + (body.two.seat ? `The other player set the game to ${['Easy', 'Hard'][level]}.` : '')
if (told) missed.push([taken ? 16 : 0, -1, 0, told.trim()])
return { hash: current.setup.start, rules: current.setup.rules, program: current.setup.program, two: current.setup.two }
}
await recover()
if (body.do === 'info') {
if (!current.setup.two || current.setup.two.gone && taken(current)) return {}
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
if (body.do === 'load') {
if (!compatible(body.setup) || body.setup.start !== current.setup.start) throw new Unstartable('Different game.')
const run = { id: current.id, setup: current.setup, commands: body.commands }
await replay(run)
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

const quicksave = async () => {
if (current) await written('put', 'files', 'quick', { run: current.id, count: current.commands.length })
return { saved: !!current }
}

const nameSave = async (body) => {
const old = body.run && await store.get('runs', String(body.run))
if (body.run && !old?.setup.label) throw new RangeError('There is no such named save.')
const label = old ? old.setup.label : labelOf(body.label)
if (!body.drop && (!label || !current || current.setup.two)) throw new RangeError('This game cannot be saved under a name.')
if (!body.drop) await save({ id: await freeId(), setup: { ...current.setup, label }, commands: [...current.commands] })
if (old) await drop(old)
return { saved: label }
}

const resume = async (body) => {
const mark = body.quick && await store.get('files', 'quick')
if (body.quick && !mark) throw new RangeError('There is no quick save yet. F5 makes one.')
let source = await hydrate(await store.get('runs', String(mark ? mark.run : body.run)))
if (!compatible(source?.setup)) throw new RangeError('there is no such run')
const turn = body.turn == null ? null : Math.trunc(+body.turn)
if (turn !== null) {
if (!(turn >= 1 && turn <= (source.commands.length ? turnOf(source.commands.at(-1)) : 1))) throw new RangeError('that run has no such turn')
const count = turn === 1 ? 0 : source.commands.findIndex((command) => turnOf(command) >= turn) + 1
source = { id: await freeId(), setup: { ...source.setup, from: { run: source.id, turn } }, commands: source.commands.slice(0, count) }
} else if (mark && (current?.id !== source.id || mark.count !== source.commands.length)) {
source = { id: await freeId(), setup: { ...source.setup, from: { run: source.id, turn: mark.count ? turnOf(source.commands[mark.count - 1]) : 1 } }, commands: source.commands.slice(0, mark.count) }
} else if (source.setup.label) {
source = { id: await freeId(), setup: { ...source.setup, label: undefined, from: { run: source.id, turn: source.commands.length ? turnOf(source.commands.at(-1)) : 1 } }, commands: source.commands }
} else if (current?.id === source.id) return look()
if (source.setup.two) source.setup = { ...source.setup, left: false, two: { ...source.setup.two, gone: true } }
await replay(source)
await change(source)
return look()
}

const start = async (body) => {
if (body.again) {
const { setup } = current
body = { nation: setup.nation, world: setup.world, rivals: setup.rivals, level: setup.level, speed: setup.speed, options: setup.options, picks: setup.picks }
}
const number = (key, fallback) => clamp(+(body[key] ?? fallback) || 0, 0, 100)
try {
const opening = await newRun(clamp(+body.seed || randomSeed(), 1, 2 ** 31 - 1), number('nation', 0), number('world', 0), number('rivals', 2), 'level' in body ? clamp(+body.level || 0, 0, 1) : undefined, 'speed' in body ? clamp(+body.speed || 0, 0, 4) : undefined, { options: clamp(+body.options || 0, 0, 8388607), ...Array.isArray(body.picks) && body.picks.some((pick) => pick >= 0) && { picks: body.picks.slice(0, 16).map((pick) => clamp(Math.trunc(pick), -1, 255)) } })
return answer(opening)
} catch (error) {
console.warn(error.message)
throw new Unstartable('A new game could not be started. Reload the page and try once more. Your current game is unchanged.')
}
}

const taken = ({ setup, commands }) => commands.findLast((command) => /^@[01] (away|here) /.test(command) && +command[1] !== setup.two.seat)?.split(' ')[1] === 'away'

const list = async () => {
const rows = []
let games = 0
for (const run of await runs()) {
if (!run.setup.label && (games === 10 || !lastOf(run) && run.setup.idle) || run.setup.two && !taken(await hydrate(run))) continue
if (!run.setup.label) games++
rows.push(run)
}
return rows.map((run) => {
const { id, setup, used } = run
const words = lastOf(run)?.split(' ')
const ending = words ? +words.at(-2) : 0
const result = ending ? `${+words.at(-1) ? 'lost' : 'won'} ${endings[ending]}` : 'running'
const at = new Date(used), two = (value) => String(value).padStart(2, '0')
const turn = words ? +words.at(-4) : 1
const text = `Turn ${turn}${setup.options & 8 ? '' : ` of ${setup.turns}`} on ${table.worlds[setup.world].name}, ${setup.rivals} ${setup.rivals === 1 ? 'rival' : 'rivals'}, ${['Easy', 'Hard'][Math.min(setup.level, 1)]}, map ${setup.seed}. ${result[0].toUpperCase()}${result.slice(1)}, last played ${at.getDate()} ${at.toLocaleDateString('en-GB', { month: 'short' })}, ${two(at.getHours())}:${two(at.getMinutes())}.${setup.from ? ` Continued from turn ${setup.from.turn}.` : ''}`
return { run: id, label: setup.label, two: false, nation: setup.two?.seat ? table.nations[setup.guest].name : setup.name, level: setup.level, turn, seed: setup.seed, world: setup.world, rivals: setup.rivals, speed: setup.speed, text, result, date: `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())} ${two(at.getHours())}:${two(at.getMinutes())}`, from: setup.from, current: current?.id === id }
})
}

const pack = async () => {
await recover()
const saved = []
let room = shared
for (const row of await runs()) {
const run = await hydrate(row)
if (!run.commands.length && !run.setup.label || run.setup.two && !taken(run)) continue
const kept = await snapshots.pack(run, run.id === current.id && current.engine, room)
room -= kept?.size ?? 0
saved.push({ id: run.id, setup: run.setup, commands: run.commands, used: run.used, state: kept?.state, marks: kept?.marks })
}
return { strata: format, runs: saved }
}

const unpack = async ({ file }) => {
let data
try { data = JSON.parse(file) } catch { throw new RangeError('Invalid save file.') }
if (data?.strata !== format || !Array.isArray(data.runs) || Object.keys(data).length !== 2) throw new RangeError('Unsupported save format.')
const found = []
for (const { id, setup, commands, used, state, marks = [] } of data.runs) {
if (!compatible(setup)) throw new Unstartable('This file is from another version of the game and cannot be opened here.')
const { seed, nation, world, rivals, level, speed, options, turns, start, from, guest, seat, two, picks, label } = setup
if (![seed, nation, world, rivals, level, speed, options, turns].every(Number.isInteger) || speed < 0 || speed > 4 || seed < 1 || seed > 2147483647 ||
!table.nations[nation] || !table.worlds[world] || picks !== undefined && !(Array.isArray(picks) && picks.length <= 16 && picks.every(Number.isInteger)) || rivals < 0 || rivals > 100 || ![0, 1].includes(level) ||
!Array.isArray(commands) || !commands.length && !labelOf(label) || !commands.every((line) => typeof line === 'string' && order.test(line)) ||
!/^\d+$/.test(id) || !Number.isFinite(used) ||
!Array.isArray(marks) || !state && marks.length ||
![...state ? [state] : [], ...marks].every((row) => Number.isInteger(row?.count) && row.count >= 1 && row.count <= commands.length && typeof row.data === 'string' && /^[A-Za-z0-9+/]+=*$/.test(row.data))) throw new RangeError('Invalid save.')
const clean = { format, seed, nation, world, rivals, level, speed, options, turns, name: table.nations[nation].name, start, rules: digest, program, ...picks && { picks }, ...labelOf(label) && { label: labelOf(label) } }
if (two) {
if (![0, 1].includes(seat) || !Number.isInteger(guest) || !table.nations[guest]) throw new RangeError('Invalid seats.')
Object.assign(clean, { guest, seat, two: { seat, nations: [nation, guest], gone: true } })
}
if (from) {
if (!/^\d+$/.test(from.run) || !Number.isInteger(from.turn)) throw new RangeError('Invalid source.')
clean.from = { run: from.run, turn: from.turn }
}
const run = { id: String(id), setup: clean, commands, used }
const kept = (state ? [state, ...marks] : []).map(({ count, data }) => ({ count, last: commands[count - 1], data: Uint8Array.from(atob(data), (char) => char.charCodeAt(0)) }))
if (kept.length) await replay({ ...run }, kept[0])
else await begin(clean)
found.push({ run, kept })
}
let added = 0
for (const { run, kept } of found.sort((a, b) => a.run.used - b.run.used)) {
let same = false
for (const row of await runs()) {
if (row.setup.start !== run.setup.start || row.setup.seat !== run.setup.seat || countOf(row) !== run.commands.length || lastOf(row) !== run.commands.at(-1)) continue
const other = await hydrate(row)
if (run.commands.every((command, i) => other.commands[i] === command)) same = true
}
if (same) continue
if (await store.get('runs', run.id)) run.id = await freeId()
await save(run)
if (kept.length) await snapshots.place(run.id, kept)
added++
}
return { added, text: added ? `Games imported: ${added}.` : 'These games are already here. Nothing was changed.' }
}

let last = Promise.resolve()
const exclusive = (work) => {
const mine = last.then(() => navigator.locks.request('strata', work))
last = mine.catch(() => {})
return mine
}

let sim = null

const watch = async (body) => {
if (body.do === 'start' || !sim) {
const seed = randomSeed()
const setup = { seed, nation: Math.floor(Math.random() * table.nations.length), world: Math.floor(Math.random() * table.worlds.length), rivals: 2, level: 1, rules: digest }
const { engine } = await launch(setup)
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
'/finished': async () => (await hall.get('files', 'finished') ?? []).slice(-200).reverse(),
'/rules': () => rules,
'/new': start,
'/play': play,
'/resume': resume,
'/quicksave': quicksave,
'/name': nameSave,
'/export': pack,
'/import': unpack,
}

return async (path, body) => {
try {
const result = await exclusive(async () => {
if (path === '/alive') {
if (current) await recover()
return { boot, run: current?.id ?? null, rev: current ? revOf(current) : null }
}
return routes[path](body ? JSON.parse(body) : {})
})
return { status: 200, text: typeof result === 'string' ? result : JSON.stringify(result) }
} catch (error) {
if (error instanceof Unstartable) return { status: 503, text: JSON.stringify({ error: error.message }) }
if (error instanceof RangeError) return { status: 400, text: JSON.stringify({ error: error.message }) }
console.error(error)
return { status: 500, text: JSON.stringify({ error: 'Something went wrong. Your saves are kept.' }) }
}
}
}
