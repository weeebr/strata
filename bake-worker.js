import { models } from './models.js'

const waiting = []

onmessage = ({ data }) => {
  if (!waiting.length) setTimeout(next)
  if (data[1] === 'far') waiting.unshift(data)
  else waiting.push(data)
}

const next = () => {
  const [name, level] = waiting.shift()
  if (waiting.length) setTimeout(next)
  const mesh = level === 'close' ? models[name] : models[name][level]
  postMessage([name, level, mesh && { bytes: mesh.bytes, count: mesh.count }])
}
