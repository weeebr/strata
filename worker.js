import { boot } from './engine.js'
import { createHost } from './host.js'

const build = '69e3f9fbd196'

const openStore = (name) => new Promise((done, fail) => {
const request = indexedDB.open(name, 1)
request.onupgradeneeded = () => {
const database = request.result
database.createObjectStore('runs')
database.createObjectStore('files')
database.createObjectStore('commands')
}
request.onerror = () => fail(request.error)
request.onsuccess = () => {
const database = request.result
const ask = (kind, mode, act) => new Promise((resolve, reject) => {
const transaction = database.transaction(kind, mode, { durability: 'strict' })
const operation = act(transaction.objectStore(kind))
transaction.oncomplete = () => resolve(operation.result)
transaction.onabort = () => reject(transaction.error)
})
done({
close: () => database.close(),
get: (kind, key) => ask(kind, 'readonly', (table) => table.get(key)),
put: (kind, key, value) => ask(kind, 'readwrite', (table) => table.put(value, key)),
del: (kind, ...keys) => ask(kind, 'readwrite', (table) => keys.map((key) => table.delete(key)).at(-1) ?? {}),
many: (kind, keys) => ask(kind, 'readonly', (table) => {
const result = []
keys.forEach((key, i) => {
const request = table.get(key)
request.onsuccess = () => result[i] = request.result
})
return { result }
}),
putAll: (kind, rows) => ask(kind, 'readwrite', (table) => rows.map(([key, value]) => table.put(value, key)).at(-1) ?? {}),
all: (kind) => ask(kind, 'readonly', (table) => table.getAll()),
})
}
})

const fingerprint = async (bytes) => {
const hash = await crypto.subtle.digest('SHA-256', bytes)
return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

const fetched = async (name) => {
const response = await fetch(name)
if (!response.ok) throw new Error(`${name} did not load`)
return response
}

const host = (async () => {
const [data, rules] = await Promise.all([fetched('strata.wasm').then((r) => r.arrayBuffer()), fetched('rules.json').then((r) => r.text())])
const [program, digest, module] = await Promise.all([fingerprint(data), fingerprint(new TextEncoder().encode(rules)), WebAssembly.compile(data)])
const own = `strata-3-${program}-${digest}`
const store = await openStore(own)
let older = false
try {
for (const { name } of await indexedDB.databases?.() ?? []) {
if (!name.startsWith('strata-3-') || name === own) continue
const past = await openStore(name)
older ||= (await past.all('runs')).some((run) => run.count)
past.close()
indexedDB.deleteDatabase(name)
}
} catch (error) {
console.warn('Old games were not looked at:', error.message)
}
return { handle: createHost({ store, hall: await openStore('strata-hall'), open: () => boot(module), program, rules, digest, older }), from: [build, program, digest] }
})()

onmessage = async ({ data: { id, path, body } }) => {
const reply = await host.then(async ({ handle, from }) => ({ from, ...await handle(path, body) }), (error) => ({ status: 500, text: JSON.stringify({ error: `The game could not start: ${error.message}. Reload the page.` }) }))
postMessage({ id, ...reply })
}
