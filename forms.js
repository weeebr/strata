export const meshes = ({ gl, kinds, stride, buffer, attribute, aimSlots, arrived }) => {
  const worker = new Worker(new URL('./bake-worker.js', import.meta.url), { type: 'module' }), asked = new Set()
  const ask = (name, level) => { if (!asked.has(`${name} ${level}`)) { asked.add(`${name} ${level}`); worker.postMessage([name, level]) } }
  worker.onmessage = ({ data: [name, level, mesh] }) => {
    asked.delete(`${name} ${level}`)
    const k = kinds[name]
    if (!mesh) k.lacks.add(level)
    else if (!k[level]) {
      const array = gl.createVertexArray(), geometry = buffer(mesh.bytes)
      gl.bindVertexArray(array); gl.bindBuffer(gl.ARRAY_BUFFER, geometry)
      attribute(0, 4, gl.FLOAT, false, stride, 0); attribute(1, 4, gl.BYTE, true, stride, 16); attribute(2, 4, gl.UNSIGNED_BYTE, true, stride, 20)
      gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); aimSlots(0)
      gl.bindVertexArray(null)
      k[level] = { array, vertices: mesh.count }
    }
    arrived()
  }
  return {
    formOf: (name, level = 'close') => {
      const k = kinds[name], wanted = k.lacks.has(level) ? 'close' : level
      if (k[wanted]) return k[wanted]
      const other = k.close ?? k.mid ?? k.far
      if (!other && !k.lacks.has('far')) ask(name, 'far')
      ask(name, wanted)
      return other
    },
    waiting: () => asked.size,
    stop: () => worker.terminate(),
  }
}
