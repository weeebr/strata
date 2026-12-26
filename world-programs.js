import * as shaders from './shaders.js'
import { terrain, terrainLand, terrainWater } from './shaders-terrain.js'

export const link = (gl) => {
const parallel = gl.getExtension('KHR_parallel_shader_compile')
const pending = (p) => parallel && !gl.isContextLost() && !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)
const program = (sources) => {
const p = gl.createProgram()
const parts = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((kind, i) => { const s = gl.createShader(kind); gl.shaderSource(s, sources[i]); gl.compileShader(s); gl.attachShader(p, s); return s })
gl.linkProgram(p)
return Object.assign(() => {
if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) + parts.map((s, i) => gl.getShaderInfoLog(s) && '\n' + gl.getShaderInfoLog(s) + '\n' + sources[i].split('\n').map((l, n) => `${n + 1} ${l}`).join('\n').slice(0, 4000)).join(''))
const places = {}
for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const name = gl.getActiveUniform(p, i).name.replace('[0]', ''); places[name] = gl.getUniformLocation(p, name) }
return { p, places }
}, { p })
}
const linking = Object.entries({ ...shaders, ...(parallel ? { terrainLand, terrainWater } : { terrain }) }).map(([name, source]) => [name, program(source)])
gl.flush()

return async (live) => {
const sent = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
gl.flush()
do await new Promise((r) => setTimeout(r, 30))
while (!gl.isContextLost() && gl.getSyncParameter(sent, gl.SYNC_STATUS) !== gl.SIGNALED)
gl.deleteSync(sent)
do await new Promise((r) => setTimeout(r, 30))
while (linking.some(([, { p }]) => pending(p)))
const made = []
for (const [name, finish] of linking) made.push([name, finish()]), await new Promise((r) => setTimeout(r))
const programs = Object.fromEntries(made)
if (parallel) (async () => {
live.compiling = true
const full = program(terrain)
while (pending(full.p)) await new Promise((r) => setTimeout(r, 100))
live.compiling = false
if (live.stopped) gl.getExtension('WEBGL_lose_context')?.loseContext()
if (live.stopped || gl.isContextLost()) return
programs.terrain = full()
live.wake?.()
})()
return programs
}
}
