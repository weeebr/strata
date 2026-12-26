import { models } from './models.js'

const waiting = []

onmessage = ({ data }) => {
if (!waiting.length) setTimeout(next)
if (data[1] === 0) waiting.unshift(data)
else waiting.push(data)
}

const next = () => {
const [name, step] = waiting.shift()
if (waiting.length) setTimeout(next)
const mesh = step === 2 ? models[name] : models[name].whole && step < 2 ? null : models[name].at(step)
postMessage([name, step, mesh && { bytes: mesh.bytes, count: mesh.count }])
}
