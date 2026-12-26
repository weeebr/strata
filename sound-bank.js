import { forge } from './sound-forge.js'
import { orchestra } from './sound-score.js'

export const createBank = (buffers, arrived) => {
let forged = null, worker = null
return (rate = 32000, kept = true) => {
if (forged?.rate === rate) return forged.done
worker?.terminate()
worker = null
buffers.clear()
const source = `(${shelve})(${forge})`, want = { rate, zones: Object.fromEntries(Object.entries(orchestra).map(([name, spec]) => [name, spec.zones])) }
const text = `(${forge})()` + JSON.stringify(want), stamp = text.length + ':' + [...text].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) | 0, 0)
const mine = forged = { rate }
return mine.done = new Promise((done) => {
const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
try {
worker = new Worker(url)
} catch {
return done()
}
worker.onmessage = ({ data }) => {
if (forged !== mine) return
if (!data.done) {
const buffer = new AudioBuffer({ numberOfChannels: data.data.length, length: data.data[0].length, sampleRate: data.rate })
data.data.forEach((x, i) => buffer.copyToChannel(x, i))
buffers.set(data.key, buffer)
return arrived(data.key)
}
worker.terminate()
worker = null
URL.revokeObjectURL(url)
done()
}
worker.postMessage({ want, stamp, kept })
})
}
}

const shelve = (make) => {
make()
const forge = self.onmessage, send = self.postMessage.bind(self)
const ask = (request) => new Promise((done) => {
request.onsuccess = () => done(request.result)
request.onerror = () => done()
})
self.onmessage = async ({ data: { want, stamp, kept } }) => {
const db = kept && await new Promise((done) => {
try {
const open = indexedDB.open('strata-orchestra')
open.onupgradeneeded = () => open.result.createObjectStore('orchestra')
open.onerror = () => done()
open.onsuccess = () => done(open.result)
} catch {
done()
}
})
const shelf = () => db.transaction('orchestra', 'readwrite').objectStore('orchestra')
if (db && await ask(shelf().get('stamp')) === stamp) {
for (const key of await ask(shelf().getAllKeys())) {
if (key === 'stamp') continue
const item = await ask(shelf().get(key))
send(item, item.data.map((x) => x.buffer))
}
return send({ done: true })
}
const keep = (act) => {
try {
if (db) return act(shelf())
} catch {}
}
let count = 0
keep((store) => store.clear())
self.postMessage = (message, transfer) => {
if (!message.done) {
keep((store) => store.put(message, count++))
return send(message, transfer)
}
const last = keep((store) => store.put(stamp, 'stamp'))?.transaction
if (!last) return send(message)
last.oncomplete = last.onabort = () => send(message)
}
forge({ data: want })
}
}
