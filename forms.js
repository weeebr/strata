export const meshes = ({ gl, kinds, stride, buffer, attribute, aimSlots, arrived }) => {
const worker = new Worker(new URL('./bake-worker.js', import.meta.url), { type: 'module' }), asked = new Set()
const ask = (name, step) => { if (!asked.has(`${name} ${step}`)) { asked.add(`${name} ${step}`); worker.postMessage([name, step]) } }
worker.onmessage = ({ data: [name, step, mesh] }) => {
asked.delete(`${name} ${step}`)
const k = kinds[name]
if (!mesh) k.lacks.add(step)
else if (!k.steps[step]) {
const array = gl.createVertexArray(), geometry = buffer(mesh.bytes)
gl.bindVertexArray(array); gl.bindBuffer(gl.ARRAY_BUFFER, geometry)
attribute(0, 4, gl.FLOAT, false, stride, 0); attribute(1, 4, gl.BYTE, true, stride, 16); attribute(2, 4, gl.UNSIGNED_BYTE, true, stride, 20)
gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); aimSlots(0)
gl.bindVertexArray(null)
k.steps[step] = { array, vertices: mesh.count }
}
arrived()
}
return {
formOf: (name, step = 2) => {
const k = kinds[name], wanted = k.lacks.has(step) ? 2 : step
if (k.steps[wanted]) return k.steps[wanted]
const other = k.steps[2] ?? k.steps[1] ?? k.steps[3] ?? k.steps[0]
if (!other && !k.lacks.has(0)) ask(name, 0)
ask(name, wanted)
return other
},
waiting: () => asked.size,
stop: () => worker.terminate(),
}
}
