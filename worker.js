import { boot } from './engine.js'
import { createHost } from './host.js'

const openStore = (name) => new Promise((done, fail) => {
  const request = indexedDB.open(name, 2)
  request.onupgradeneeded = () => {
    const database = request.result
    if (!database.objectStoreNames.contains('runs')) database.createObjectStore('runs')
    if (!database.objectStoreNames.contains('files')) database.createObjectStore('files')
    if (!database.objectStoreNames.contains('commands')) database.createObjectStore('commands')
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
      get: (kind, key) => ask(kind, 'readonly', (table) => table.get(key)),
      put: (kind, key, value) => ask(kind, 'readwrite', (table) => table.put(value, key)),
      del: (kind, key) => ask(kind, 'readwrite', (table) => table.delete(key)),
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
  const store = await openStore(`strata-v2-${program}-${digest}`)
  return createHost({ store, open: () => boot(module), program, rules, digest })
})()

onmessage = async ({ data: { id, path, body } }) => {
  const reply = await host.then((handle) => handle(path, body), (error) => ({ status: 500, text: JSON.stringify({ error: `The game could not start: ${error.message}. Reload the page.` }) }))
  postMessage({ id, ...reply })
}
