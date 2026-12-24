import { boot } from './engine.js'
import { createHost } from './host.js'

const database = new Promise((done, fail) => {
  const request = indexedDB.open('strata', 1)
  request.onupgradeneeded = () => {
    request.result.createObjectStore('runs')
    request.result.createObjectStore('files')
  }
  request.onsuccess = () => done(request.result)
  request.onerror = () => fail(request.error)
}).catch((error) => console.warn(`the browser store is closed: ${error.message}`))

const spare = { runs: new Map(), files: new Map() }

const ask = async (kind, mode, act) => {
  const transaction = (await database).transaction(kind, mode, { durability: 'strict' })
  const request = act(transaction.objectStore(kind))
  return new Promise((done, fail) => {
    transaction.oncomplete = () => done(request.result)
    transaction.onabort = () => fail(transaction.error)
  })
}

const store = {
  broken: false,
  get: async (kind, key) => spare[kind].has(key) || !await database ? spare[kind].get(key) : ask(kind, 'readonly', (table) => table.get(key)),
  put: async (kind, key, value) => {
    try {
      await ask(kind, 'readwrite', (table) => table.put(value, key))
      spare[kind].delete(key)
    } catch (error) {
      console.warn(`${key} is kept in this window only: ${error?.message}`)
      spare[kind].set(key, value)
      store.broken = true
    }
  },
  del: async (kind, key) => {
    spare[kind].delete(key)
    if (await database) await ask(kind, 'readwrite', (table) => table.delete(key)).catch((error) => console.warn(error?.message))
  },
  keys: async (kind) => [...new Set([...await database ? await ask(kind, 'readonly', (table) => table.getAllKeys()) : [], ...spare[kind].keys()])],
  all: async (kind) => Promise.all((await store.keys(kind)).map((key) => store.get(kind, key))),
}

const modules = new Map()

const open = async (data, name) => {
  if (!data) throw new Error('a file of this saved game is missing')
  if (!modules.has(name)) modules.set(name, await WebAssembly.compile(data))
  return boot(modules.get(name))
}

const fetched = async (name) => {
  const response = await fetch(name)
  if (!response.ok) throw new Error(`${name} did not load`)
  return response
}

const host = (async () => {
  const [data, rules] = await Promise.all([fetched('strata.wasm').then((r) => r.arrayBuffer()), fetched('rules.json').then((r) => r.text())])
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-1', data))
  const name = `program-${[...hash].map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 12)}`
  return createHost({ store, open, program: { name, data }, rules })
})()

onmessage = async ({ data: { id, path, body } }) => {
  const reply = await host.then((handle) => handle(path, body), (error) => ({ status: 500, text: JSON.stringify({ error: `The game could not start: ${error.message}. Reload the page.` }) }))
  postMessage({ id, ...reply })
}
