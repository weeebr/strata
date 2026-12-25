const worth = 700, held = 3, every = 4, room = 26e6, carried = 2e6

const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())

const turnOf = (command) => +command.split(' ').at(-4)

const base64 = (data) => {
let text = ''
for (let at = 0; at < data.length; at += 32768) text += String.fromCharCode(...data.subarray(at, at + 32768))
return btoa(text)
}

const thinned = (rows) => {
const gone = []
for (;;) {
let total = 0, least = Infinity, pick = null
rows.forEach((row, at) => row.marks.forEach(([count, size], i) => {
total += size
if (!at && i === row.marks.length - 1) return
const gap = (row.marks[i + 1]?.[0] ?? count) - (row.marks[i - 1]?.[0] ?? 0)
const loss = gap / (row.marks.at(-1)[0] - count + 1) / (at ? 8 : 1)
if (loss < least) [least, pick] = [loss, { row, i }]
}))
if (total <= room || !pick) return gone
gone.push(`mark:${pick.row.id}:${pick.row.marks.splice(pick.i, 1)[0][0]}`)
}
}

export const createSnapshots = (store, start) => {
let writing = Promise.resolve()
const later = (work) => writing = writing.then(work).catch((error) => console.warn('The game state was not kept:', error.message))
const packed = async (count, last, image) => ({ count, last, data: await through(image, new CompressionStream('gzip')) })
const marks = async () => await store.get('files', 'spread') ?? []
const unmark = async ({ id, marks }) => {
for (const [count] of marks) await store.del('files', `mark:${id}:${count}`)
}
const write = async (id, row) => {
await store.put('files', `state:${id}`, row)
const ids = [id, ...(await store.get('files', 'states') ?? []).filter((other) => other !== id)]
for (const old of ids.slice(held)) await store.del('files', `state:${old}`)
await store.put('files', 'states', ids.slice(0, held))
}
const spread = async (id, row) => {
const all = await marks(), mine = all.find((other) => other.id === id) ?? { id, marks: [] }
mine.marks = [...mine.marks.filter(([other]) => other !== row.count), [row.count, row.data.length, row.last]].sort((a, b) => a[0] - b[0])
const rows = [mine, ...all.filter((other) => other.id !== id)]
for (const place of thinned(rows)) await store.del('files', place)
await store.put('files', `mark:${id}:${row.count}`, row)
await store.put('files', 'spread', rows.filter((other) => other.marks.length))
}
const along = async (run, upto, budget) => {
const found = new Map()
for (const { id, marks: rows } of await marks())
for (const [count, size, last] of rows)
if (count < upto && run.commands[count - 1] === last) found.set(count, { count, size, place: `mark:${id}:${count}` })
const kept = [...found.values()].sort((a, b) => a.count - b.count)
let total = kept.reduce((sum, mark) => sum + mark.size, 0)
while (kept.length && total > Math.min(carried, budget)) {
const gaps = kept.map((mark, i) => (kept[i + 1]?.count ?? upto) - (kept[i - 1]?.count ?? 0))
total -= kept.splice(gaps.indexOf(Math.min(...gaps)), 1)[0].size
}
return { size: total, marks: await Promise.all(kept.map(async ({ count, place }) => ({ count, data: base64((await store.get('files', place)).data) }))) }
}
const newest = async (run) => {
await writing
const spots = (await marks()).flatMap(({ id, marks }) => marks.filter(([count, , last]) => run.commands[count - 1] === last).map(([count]) => [count, `mark:${id}:${count}`])).sort((a, b) => b[0] - a[0])
let row
for (const place of [`state:${run.id}`, ...spots.slice(0, 1).map(([, place]) => place)]) {
const found = await store.get('files', place)
if (found && run.commands[found.count - 1] === found.last && !(row?.count >= found.count)) row = found
}
return row
}
const load = async (row, setup) => {
try {
const engine = await start(setup)
if (!engine.load((await through(row.data, new DecompressionStream('gzip'))).buffer)) return null
const state = JSON.parse(await engine.line('full')), words = row.last.split(' ')
if (state.turn !== +words.at(-4) || state.hash !== words.at(-3)) return null
return { engine, count: row.count }
} catch (error) {
console.warn('The kept game state could not be read:', error.message)
return null
}
}
return {
load,
place: (id, [latest, ...others]) => later(async () => {
await write(id, latest)
for (const row of others) await spread(id, row)
}),
async pack(run, engine, budget) {
const count = run.commands.length
const row = engine ? await packed(count, run.commands[count - 1], engine.save()) : await newest(run)
if (!row) return
await writing
const { size, marks } = await along(run, row.count, budget - row.data.length)
return { size: size + row.data.length, state: { count: row.count, data: base64(row.data) }, marks }
},
mark(run, engine, count) {
const last = run.commands[count - 1], turn = turnOf(last)
if (turn % every || count < 2 || turnOf(run.commands[count - 2]) === turn) return
const id = run.id, state = engine.save()
return later(async () => spread(id, await packed(count, last, state)))
},
keep(run) {
if (!(run.spent >= worth)) return
run.spent = 0
const last = run.commands.at(-1), id = run.id, count = run.commands.length, state = run.engine.save()
later(async () => write(id, await packed(count, last, state)))
},
async restore(run) {
const row = await newest(run)
return row ? load(row, run.setup) : null
},
drop: (id) => later(async () => {
await store.del('files', `state:${id}`)
const all = await marks(), mine = all.find((row) => row.id === id)
if (!mine) return
await unmark(mine)
await store.put('files', 'spread', all.filter((row) => row !== mine))
}),
clear: () => later(() => store.del('files', IDBKeyRange.bound('mark:', 'states\uffff'))),
}
}
