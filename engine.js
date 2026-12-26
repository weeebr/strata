const encoder = new TextEncoder(), decoder = new TextDecoder()

export const boot = async (module) => {
let memory
const wasi = {
fd_write: (file, list, count, written) => {
const view = new DataView(memory.buffer)
let total = 0
for (let i = 0; i < count; i++) {
const at = view.getUint32(list + 8 * i, true), length = view.getUint32(list + 8 * i + 4, true)
console.warn(decoder.decode(new Uint8Array(memory.buffer, at, length)))
total += length
}
view.setUint32(written, total, true)
return 0
},
environ_sizes_get: (count, size) => {
new DataView(memory.buffer).setUint32(count, 0, true)
new DataView(memory.buffer).setUint32(size, 0, true)
return 0
},
clock_time_get: (id, precision, at) => {
new DataView(memory.buffer).setBigUint64(at, BigInt(Date.now()) * 1000000n, true)
return 0
},
random_get: (at, length) => {
crypto.getRandomValues(new Uint8Array(memory.buffer, at, length))
return 0
},
proc_exit: () => { throw new Error('The game stopped. Reload the page to go on.') },
}
const imports = Object.fromEntries(WebAssembly.Module.imports(module).map(({ name }) => [name, wasi[name] ?? (() => 8)]))
const { exports } = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: imports })
memory = exports.memory
exports._initialize?.()
const send = (text) => {
const data = encoder.encode(text)
const at = exports.strata_room(data.length)
new Uint8Array(memory.buffer, at, data.length).set(data)
}
const receive = (at) => {
const all = new Uint8Array(memory.buffer)
return decoder.decode(all.subarray(at, all.indexOf(0, at)))
}
return {
start: ({ seed, nation, world, rivals, level = 1, guest = -1, seat = 0, speed = 2, options = 0, picks = [] }, rules, bare) => {
exports.strata_want(-1, -1)
for (const [rival, pick] of picks.entries()) exports.strata_want(rival, pick)
send(rules)
return receive(exports.strata_start(seed, nation, world, rivals, level | 2 | (bare ? 4 : 0), guest, seat, speed, options))
},
line: (text) => {
send(text)
return receive(exports.strata_line())
},
save: () => {
const size = exports.strata_save()
const at = exports.strata_saved()
return memory.buffer.slice(at, at + size)
},
load: (state) => {
const at = exports.strata_room(state.byteLength)
new Uint8Array(memory.buffer, at, state.byteLength).set(new Uint8Array(state))
return !!exports.strata_load()
},
}
}
