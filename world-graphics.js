const levels = {
low: { look: 0, sharp: 1, pixels: .9e6, shadow: 1024, reach: .6, rest: 2 },
medium: { look: 1, sharp: 4, pixels: 1.6e6, shadow: 2048, reach: 1, rest: 1 },
high: { look: 2, sharp: 4, pixels: 8.3e6, shadow: 3072, reach: 1.6, rest: 1 },
}

export const chosen = () => localStorage.graphics ?? localStorage.graphicsAuto ?? 'medium'

export const graphics = (phone) => {
const set = levels[chosen()]
return phone ? { ...set, pixels: Math.min(set.pixels, 1.1e6), shadow: Math.min(set.shadow, 1024) } : set
}

export const deepen = (gl, map, size) => {
gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, map)
gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null)
}

export const judge = (live, gpuMs, samples) => {
if (localStorage.graphics || localStorage.graphicsAuto || (samples < 4 && live.quality > .6)) return false
localStorage.graphicsAuto = live.quality <= .6 || gpuMs > 24 ? 'low' : !live.phone && gpuMs !== null && gpuMs < 4 ? 'high' : 'medium'
return true
}
