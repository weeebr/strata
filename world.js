import { models, squads, stride } from './models.js'
import * as shaders from './shaders.js'

const root3 = Math.sqrt(3), detail = 6, patch = 3 * detail * (detail + 1) + 1, fastGap = 10, frameGap = 31, calmGap = 48, lateMs = 25, walkFor = 1.1, stirFor = 4, idleGap = 500, restAfter = 60000, burst = 2000, budgetMs = 10, slotFloats = 13, blocks = 7, farAway = 15, many = 40
const sides = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]
const ocean = 0, coast = 1, lake = 2, grassland = 3, plains = 4, desert = 5, tundra = 6, snow = 7, mountains = 8
const forest = 1, rainforest = 2, marsh = 3, oasis = 4
const animals = { Cattle: 'cow', Sheep: 'sheep', Deer: 'deer', Horses: 'horse', Furs: 'fox', Ivory: 'elephant' }
const fruit = { Grapes: 'vine', Spices: 'spice', Cotton: 'cotton' }
const clamp = (x, low, high) => Math.min(high, Math.max(low, x))
const pack = (hex) => (255 << 24 | (hex & 255) << 16 | (hex >> 8 & 255) << 8 | hex >> 16) >>> 0
const white = pack(0xcccccc)
const chimneys = { timber: [[.034, .25, -.02, .34]], tenement: [[.035, .33, -.03, .34]], cottage: [[.038, .17, 0, .34]], longhouse: [[0, .14, 0, .5]], roundhouse: [[0, .17, 0, .5]], brickhouse: [[.045, .29, .02, .34]], works: [[.08, .32, .04, 1], [-.06, .28, .04, 1]], fire: [[0, .07, 0, 1]] }

export const createWorld = (canvas, { radius, seed, colours, rules, onView }) => {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' })
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const phone = matchMedia('(pointer: coarse)').matches, maxPixels = phone ? 1.1e6 : 1.6e6, shadowSize = phone ? 1024 : 2048
  const extent = root3 * radius + 2.6
  const q = [], r = [], offset = []
  for (let a = -radius; a <= radius; a++) { offset.push(q.length - Math.max(-radius, -a - radius)); for (let b = Math.max(-radius, -a - radius); b <= Math.min(radius, -a + radius); b++) { q.push(a); r.push(b) } }
  const hexes = q.length, X = q.map((a, h) => root3 * (a + r[h] / 2)), Z = r.map((b) => 1.5 * b)
  const at = (a, b) => Math.max(Math.abs(a), Math.abs(b), Math.abs(a + b)) > radius ? -1 : offset[a + radius] + b
  const near = q.map((a, h) => sides.map(([da, db]) => at(a + da, r[h] + db)))
  const hexAt = (x, z) => {
    const fa = x * root3 / 3 - z / 3, fb = z * 2 / 3, fc = -fa - fb
    let a = Math.round(fa), b = Math.round(fb); const c = Math.round(fc), da = Math.abs(a - fa), db = Math.abs(b - fb), dc = Math.abs(c - fc)
    if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c
    return at(a, b)
  }

  const chance = (a, b = 0, c = 0) => { let x = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 13, 2147483647) ^ Math.imul(seed + 3, 1274126177); x = Math.imul(x ^ x >>> 13, 1103515245); return ((x ^ x >>> 16) >>> 0) / 4294967296 }
  const smooth = (f) => f * f * (3 - 2 * f)
  const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = smooth(x - i), v = smooth(z - j); return (chance(i, j, 91) * (1 - u) + chance(i + 1, j, 91) * u) * (1 - v) + (chance(i, j + 1, 91) * (1 - u) + chance(i + 1, j + 1, 91) * u) * v }

  const tiles = new Array(hexes).fill(null)
  const level = (t) => t.terrain === ocean ? -.6 : t.terrain === coast ? -.26 : t.terrain === lake ? -.24 : t.terrain === mountains ? .72 + (t.height - 14) * .035 : t.hills ? .33 : .11
  const sample = (x, z) => {
    const wx = x + (noise(x * 1.25 + 40, z * 1.25) - .5) * .5, wz = z + (noise(x * 1.25, z * 1.25 + 70) - .5) * .5, home = hexAt(wx, wz), found = []
    if (home < 0) return { found, sum: 0 }
    let sum = 0
    for (let k = -1; k < 6; k++) {
      const h = k < 0 ? home : near[home][k]
      if (h < 0 || !tiles[h]) continue
      const w = Math.max(0, 1 - ((wx - X[h]) ** 2 + (wz - Z[h]) ** 2) / 3) ** 3
      if (w > 0) { found.push([tiles[h], w]); sum += w }
    }
    return { found, sum }
  }
  const heightOf = (x, z, { found, sum } = sample(x, z)) => {
    if (!sum) return -.1
    let y = 0, peak = 0, hill = 0, drift = 0
    for (const [t, w] of found) { y += level(t) * w; peak += t.terrain === mountains ? w : 0; hill += t.hills ? w : 0; drift += t.terrain === snow ? w : 0 }
    y /= sum; peak /= sum; hill /= sum; drift /= sum
    if (peak) { const n = 1 - Math.abs(2 * noise(x * 2.1, z * 2.1) - 1), m = 1 - Math.abs(2 * noise(x * 4.7 + 9, z * 4.7) - 1); y += peak ** 1.6 * (n * n * .8 + m * .3 - .42) }
    if (hill) y += hill ** 2 * ((1 - Math.abs(2 * noise(x * 1.5 + 5, z * 1.5) - 1)) ** 2 * .44 - .12) + hill * (noise(x * 4.3, z * 4.3 + 5) - .5) * .07
    if (drift && y > .02) y += drift * Math.min(1, y * 12) * (.1 * (1 - Math.abs(2 * noise(x * 1.1 + 3, z * 1.9) - 1)) ** 2 - .015)
    return y > 0 ? y + (noise(x * 1.6, z * 1.6 + 30) - .5) * .045 * Math.min(1, y * 10) : y
  }

  const program = (sources) => {
    const p = gl.createProgram()
    const parts = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((kind, i) => { const s = gl.createShader(kind); gl.shaderSource(s, sources[i]); gl.compileShader(s); gl.attachShader(p, s); return s })
    gl.linkProgram(p)
    return () => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) + parts.map((s, i) => gl.getShaderInfoLog(s) && '\n' + gl.getShaderInfoLog(s) + '\n' + sources[i].split('\n').map((l, n) => `${n + 1} ${l}`).join('\n').slice(0, 4000)).join(''))
      const places = {}
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const name = gl.getActiveUniform(p, i).name.replace('[0]', ''); places[name] = gl.getUniformLocation(p, name) }
      return { p, places }
    }
  }
  const buffer = (data, kind = gl.ARRAY_BUFFER, usage = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(kind, b); gl.bufferData(kind, data, usage); return b }
  const attribute = (index, size, type, normal, step, start, divisor = 0) => { gl.enableVertexAttribArray(index); gl.vertexAttribPointer(index, size, type, normal, step, start); gl.vertexAttribDivisor(index, divisor) }
  const texture = (unit, filter, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return t }

  const noiseSize = 256, noiseData = new Uint8Array(noiseSize * noiseSize * 4)
  const sums = new Float64Array(noiseSize * noiseSize), from = new Uint8Array(noiseSize), to = new Uint8Array(noiseSize), part = new Float64Array(noiseSize)
  for (let c = 0; c < 4; c++) {
    sums.fill(0)
    for (const [k, [cells, weight]] of [[8, .5], [16, .27], [32, .15], [64, .08]].entries()) {
      const grid = Float32Array.from({ length: cells * cells }, (_, i) => chance(i, c, k + 200))
      for (let x = 0; x < noiseSize; x++) { const f = x * cells / noiseSize, i = Math.floor(f); from[x] = i; to[x] = (i + 1) % cells; part[x] = smooth(f - i) }
      for (let y = 0; y < noiseSize; y++) {
        const f = y * cells / noiseSize, j = Math.floor(f), v = smooth(f - j), top = j * cells, low = (j + 1) % cells * cells
        for (let x = 0; x < noiseSize; x++) { const i = from[x], n = to[x], u = part[x]; sums[y * noiseSize + x] += weight * ((grid[top + i] * (1 - u) + grid[top + n] * u) * (1 - v) + (grid[low + i] * (1 - u) + grid[low + n] * u) * v) }
      }
    }
    for (let i = 0; i < sums.length; i++) noiseData[i * 4 + c] = clamp((sums[i] - .5) * 1.7 + .5, 0, 1) * 255
  }

  const maskSize = radius > 16 ? 512 : 256, maskHex = new Int16Array(maskSize * maskSize)
  for (let j = 0; j < maskSize; j++) for (let i = 0; i < maskSize; i++) maskHex[j * maskSize + i] = hexAt(((i + .5) / maskSize * 2 - 1) * extent, ((j + .5) / maskSize * 2 - 1) * extent)
  let revealAt = -9
  const sharpMask = new Uint8Array(maskSize * maskSize * 2), softMask = new Uint8Array(sharpMask.length)
  let painted = null
  const paintMask = () => {
    let left = maskSize, top = maskSize, right = -1, bottom = -1
    for (let i = 0; i < maskHex.length; i++) {
      const t = maskHex[i] >= 0 && tiles[maskHex[i]], seen = t ? 255 : 0, lit = t?.visible ? 255 : 0
      if (sharpMask[i * 2] === seen && sharpMask[i * 2 + 1] === lit) continue
      sharpMask[i * 2] = seen; sharpMask[i * 2 + 1] = lit
      const x = i % maskSize, y = (i - x) / maskSize
      left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y)
    }
    if (right < 0) return
    const grow = (edges, by) => [Math.max(0, edges[0] - by), Math.max(0, edges[1] - by), Math.min(maskSize, edges[2] + by), Math.min(maskSize, edges[3] + by)]
    const changed = grow([left, top, right + 1, bottom + 1], 6), [x0, y0, x1, y1] = grow(changed, 6), row = (x1 - x0) * 2
    const next = new Uint8Array(row * (y1 - y0)), blur = new Uint8Array(next.length)
    for (let y = y0; y < y1; y++) next.set(sharpMask.subarray((y * maskSize + x0) * 2, (y * maskSize + x1) * 2), (y - y0) * row)
    for (const [from, to, step] of [[next, blur, 2], [blur, next, row], [next, blur, 4], [blur, next, row * 2], [next, blur, 6], [blur, next, row * 3]]) for (let i = step, end = from.length - step; i < end; i++) to[i] = from[i] * 2 + from[i - step] + from[i + step] >> 2
    for (let y = changed[1]; y < changed[3]; y++) softMask.set(next.subarray((y - y0) * row + (changed[0] - x0) * 2, (y - y0) * row + (changed[2] - x0) * 2), (y * maskSize + changed[0]) * 2)
    const [l, t, r, b] = painted ? [Math.min(changed[0], painted[0]), Math.min(changed[1], painted[1]), Math.max(changed[2], painted[2]), Math.max(changed[3], painted[3])] : [0, 0, maskSize, maskSize]
    painted = changed
    masks.reverse()
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, maskSize)
    masks.forEach((mask, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, mask); if (i || revealAt === -9) gl.texSubImage2D(gl.TEXTURE_2D, 0, l, t, r - l, b - t, gl.RG, gl.UNSIGNED_BYTE, softMask, (t * maskSize + l) * 2) })
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0)
    revealAt = clock
  }

  const hexSize = radius * 2 + 3, hexData = new Uint8Array(hexSize * hexSize * 4)
  const hexSlot = (h) => ((r[h] + radius + 1) * hexSize + q[h] + radius + 1) * 4
  const sendHexes = () => { gl.activeTexture(gl.TEXTURE3); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, hexSize, hexSize, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, hexData) }

  const lattice = [], slotOf = new Map()
  for (let a = -detail; a <= detail; a++) for (let b = Math.max(-detail, -a - detail); b <= Math.min(detail, -a + detail); b++) { slotOf.set(a * 100 + b, lattice.length); lattice.push([a * root3 / 2 / detail, (a / 2 + b) / detail]) }
  const corners = []
  for (let a = -detail; a <= detail; a++) for (let b = -detail; b <= detail; b++) {
    const s = [[a, b], [a, b + 1], [a + 1, b], [a + 1, b - 1]].map(([i, j]) => slotOf.get(i * 100 + j))
    if (s[0] === undefined || s[2] === undefined) continue
    if (s[1] !== undefined) corners.push(s[0], s[1], s[2])
    if (s[3] !== undefined) corners.push(s[0], s[2], s[3])
  }
  const triangles = new Uint32Array(hexes * corners.length)
  const wooded = (t) => !!t && (t.feature === forest || t.feature === rainforest)
  const glade = (x, z) => clamp((noise(x * .9 + 61, z * .9) - .3) * 7, 0, 1)
  const surface = (t) => t.terrain === mountains ? 5 : t.terrain === snow ? 4 : t.terrain === tundra ? 3 : t.terrain === desert ? 2 : t.terrain === plains ? 1 : 0
  const climate = (h) => {
    const around = [...new Set(near[h].flatMap((n) => n >= 0 ? [n, ...near[n]] : []))].map((n) => tiles[n]?.terrain), count = (...kinds) => around.filter((k) => kinds.includes(k)).length
    return count(desert) > 1 ? 2 : count(tundra, snow) > 1 || (!count(grassland, plains) && Math.abs(r[h]) > radius * .62) ? 3 : 0
  }
  const layGround = (h) => {
    const bytes = new ArrayBuffer(patch * 24), view = new DataView(bytes)
    lattice.forEach(([dx, dz], i) => {
      const x = Math.round((X[h] + dx) * 4096) / 4096, z = Math.round((Z[h] + dz) * 4096) / 4096, s = sample(x, z), y = carve(x, z, heightOf(x, z, s)), e = .06, start = i * 24, mix = new Array(8).fill(0)
      const nx = y - carve(x + e, z, heightOf(x + e, z)), nz = y - carve(x, z + e, heightOf(x, z + e)), length = Math.hypot(nx, e, nz)
      for (const [t, w] of s.found) { if (t.terrain <= lake) continue; mix[surface(t)] += w * w; if (t.terrain === mountains) mix[climate(t.hex)] += w * w * .42; if (t.feature === marsh) mix[6] += w * w * 1.6; if (wooded(t)) mix[7] += w * w * (.4 + 3 * glade(x, z)) }
      const top = Math.max(...mix, 1e-6);
      [x, y, z].forEach((v, k) => view.setFloat32(start + k * 4, v, true));
      [nx, e, nz].forEach((v, k) => view.setInt8(start + 12 + k, v / length * 127))
      mix.forEach((v, k) => view.setUint8(start + 16 + k, v / top * 255))
    })
    gl.bindBuffer(gl.ARRAY_BUFFER, groundBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, h * patch * 24, bytes)
  }

  const courses = new Array(hexes).fill(null)
  const gate = (h, d) => { const n = near[h][d], sway = (chance(Math.min(h, n), Math.max(h, n), 5) - .5) * .5, mx = (X[h] + X[n]) / 2, mz = (Z[h] + Z[n]) / 2, flip = h < n ? 1 : -1; return [mx - (Z[n] - Z[h]) * sway / root3 * flip, mz + (X[n] - X[h]) * sway / root3 * flip] }
  const bend = ([x, z]) => [x + (noise(x * 2.3 + 11, z * 2.3) - .5) * .24 + (noise(x * 5.5, z * 5.5 + 3) - .5) * .07, z + (noise(x * 2.3, z * 2.3 + 23) - .5) * .24 + (noise(x * 5.5 + 8, z * 5.5) - .5) * .07]
  const chart = () => {
    const inflows = near.map((around, h) => around.filter((n) => n >= 0 && tiles[n] && tiles[n].river >= 0 && near[n][tiles[n].river] === h))
    const size = new Array(hexes).fill(0)
    const grown = (h) => size[h] || (size[h] = 1, size[h] = 1 + inflows[h].reduce((sum, n) => sum + grown(n), 0))
    const breadth = (n) => Math.min(.125, .022 + .02 * n ** .72)
    for (let h = 0; h < hexes; h++) {
      const t = tiles[h]
      courses[h] = null
      if (!t || t.river < 0) continue
      const way = t.river, n = near[h][way], out = gate(h, way), forward = [(X[n] - X[h]) / root3, (Z[n] - Z[h]) / root3], end = tiles[n] && tiles[n].terrain <= lake
      const middle = [X[h] + (chance(h, 6) - .5) * .4, Z[h] + (chance(h, 7) - .5) * .4], wide = breadth(grown(h))
      const from = inflows[h].length ? inflows[h].map((u) => { const d = tiles[u].river, a = gate(u, d); return { a, b: [a[0] + (X[h] - X[u]) / root3 * .42, a[1] + (Z[h] - Z[u]) / root3 * .42], wide: breadth(grown(u)) } }) : [{ a: middle, b: [middle[0] * .6 + out[0] * .4, middle[1] * .6 + out[1] * .4], wide: .004 }]
      courses[h] = from.map(({ a, b, wide: start }, k) => {
        const c = [out[0] - forward[0] * .42, out[1] - forward[1] * .42], points = []
        for (let i = 0; i <= 14; i++) { const u = i / 14, v = 1 - u; points.push([...bend([0, 1].map((j) => a[j] * v * v * v + 3 * b[j] * u * v * v + 3 * c[j] * u * u * v + out[j] * u * u * u)), start + (wide - start) * u]) }
        if (end && !k) for (let i = 1; i <= 7; i++) points.push([...bend([0, 1].map((j) => out[j] + forward[j] * i * .07)), wide * (1 + i * i * .022)])
        return { points, spring: !inflows[h].length }
      })
    }
  }
  const riverSize = 512, riverData = new Uint8Array(riverSize * riverSize * 4), banks = new Float32Array(riverSize * riverSize), texel = extent * 2 / riverSize
  const cell = (v) => clamp(Math.floor((v + extent) / texel), 0, riverSize - 1)
  const digRivers = (x0 = 0, z0 = 0, x1 = riverSize - 1, z1 = riverSize - 1) => {
    for (let j = z0; j <= z1; j++) for (let i = x0, k = j * riverSize + x0; i <= x1; i++, k++) { banks[k] = .3; riverData[k * 4 + 1] = riverData[k * 4 + 2] = riverData[k * 4 + 3] = 128 }
    for (const lines of courses) for (const { points } of lines ?? []) for (let s = 1; s < points.length; s++) {
      const [ax, az, aw] = points[s - 1], [bx, bz, bw] = points[s], dx = bx - ax, dz = bz - az, long = dx * dx + dz * dz || 1e-6, way = Math.sqrt(long), reach = .3 + bw
      for (let j = Math.max(z0, cell(Math.min(az, bz) - reach)), end = Math.min(z1, cell(Math.max(az, bz) + reach)); j <= end; j++) for (let i = Math.max(x0, cell(Math.min(ax, bx) - reach)), stop = Math.min(x1, cell(Math.max(ax, bx) + reach)); i <= stop; i++) {
        const x = (i + .5) * texel - extent, z = (j + .5) * texel - extent, u = clamp(((x - ax) * dx + (z - az) * dz) / long, 0, 1), ox = x - ax - dx * u, oz = z - az - dz * u, d = Math.sqrt(ox * ox + oz * oz) - aw - (bw - aw) * u, k = j * riverSize + i
        if (d < banks[k]) { banks[k] = d; riverData[k * 4 + 1] = 128 + dx / way * 127; riverData[k * 4 + 2] = 128 + dz / way * 127 }
      }
    }
    for (let j = z0; j <= z1; j++) for (let k = j * riverSize + x0, end = j * riverSize + x1; k <= end; k++) riverData[k * 4] = clamp(banks[k] / .6 + .5, 0, 1) * 255
    gl.activeTexture(gl.TEXTURE5); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, riverSize)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, z0, x1 - x0 + 1, z1 - z0 + 1, gl.RGBA, gl.UNSIGNED_BYTE, riverData, (z0 * riverSize + x0) * 4)
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0)
  }
  const reflow = () => {
    const before = courses.slice(), box = [riverSize, riverSize, -1, -1], shape = (lines) => lines ? lines.map((l) => l.points.join()).join(';') : ''
    chart()
    for (let h = 0; h < hexes; h++) {
      if (shape(before[h]) === shape(courses[h])) continue
      for (const lines of [before[h], courses[h]]) for (const { points } of lines ?? []) for (const [x, z, w] of points) {
        box[0] = Math.min(box[0], cell(x - w - .3)); box[1] = Math.min(box[1], cell(z - w - .3)); box[2] = Math.max(box[2], cell(x + w + .3)); box[3] = Math.max(box[3], cell(z + w + .3))
      }
    }
    if (box[2] >= 0) digRivers(...box)
  }
  const carve = (x, z, y) => {
    const fx = clamp((x + extent) / texel - .5, 0, riverSize - 2), fz = clamp((z + extent) / texel - .5, 0, riverSize - 2), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, n = (a, b) => banks[(j + b) * riverSize + i + a]
    const d = (n(0, 0) * (1 - u) + n(1, 0) * u) * (1 - v) + (n(0, 1) * (1 - u) + n(1, 1) * u) * v
    return y > .012 && d < .22 ? Math.max(.012, y - .06 * smooth(clamp(1 - d / .22, 0, 1))) : y
  }
  const stream = (h, x, z) => { let least = 9; for (const c of [h, ...near[h]]) for (const { points } of courses[c] ?? []) for (const p of points) least = Math.min(least, Math.hypot(p[0] - x, p[1] - z) - p[2] + .06); return least }

  const aimSlots = (first) => { const at = first * slotFloats * 4; attribute(3, 4, gl.FLOAT, false, slotFloats * 4, at, 1); attribute(4, 4, gl.FLOAT, false, slotFloats * 4, at + 16, 1); attribute(5, 4, gl.UNSIGNED_BYTE, true, slotFloats * 4, at + 32, 1); attribute(6, 4, gl.FLOAT, false, slotFloats * 4, at + 36, 1) }
  const blockWide = extent * 2 / blocks, blockOf = (x, z) => clamp(Math.floor((z + extent) / blockWide), 0, blocks - 1) * blocks + clamp(Math.floor((x + extent) / blockWide), 0, blocks - 1)
  const inView = new Uint8Array(blocks * blocks), runs = new Uint32Array(blocks * blocks + 1), home = X.map((x, h) => blockOf(x, Z[h]))
  ;[...home.keys()].sort((a, b) => home[a] - home[b]).forEach((h, i) => { corners.forEach((c, j) => { triangles[i * corners.length + j] = h * patch + c }); runs[home[h] + 1] = (i + 1) * corners.length })
  for (let b = 0; b < inView.length; b++) runs[b + 1] = Math.max(runs[b], runs[b + 1])
  const cull = () => {
    for (let b = 0; b < inView.length; b++) {
      const x = (b % blocks) * blockWide - extent, z = Math.floor(b / blocks) * blockWide - extent
      let left = 0, right = 0, under = 0, over = 0, behind = 0
      for (let k = 0; k < 8; k++) {
        const px = k & 1 ? x + blockWide + 1 : x - 1, py = k & 2 ? 1.9 : -.7, pz = k & 4 ? z + blockWide + 1 : z - 1
        const cx = view[0] * px + view[4] * py + view[8] * pz + view[12], cy = view[1] * px + view[5] * py + view[9] * pz + view[13], cw = view[3] * px + view[7] * py + view[11] * pz + view[15]
        left += cx < -cw; right += cx > cw; under += cy < -cw; over += cy > cw; behind += cw < 0
      }
      inView[b] = left === 8 || right === 8 || under === 8 || over === 8 || behind === 8 ? 0 : 1
    }
  }

  const ages = [['Library', 'Market', 'Temple', 'Aqueduct', 'Colosseum', 'Great Library'], ['University', 'Bank', 'Workshop', 'Oxford University', 'Taj Mahal'], ['Factory', 'Public School', 'Power Plant', 'Eiffel Tower', 'Moon Landing']]
  const age = (city) => { const names = city.built.map((b) => rules.buildings[b].name); return 1 + ages.findLastIndex((group) => group.some((name) => names.includes(name))) }
  const grade = (city) => city.people < 3 ? 0 : city.people < 7 ? 1 : city.people < 13 ? 2 : 3

  const scenery = new Array(hexes).fill(null), dirty = new Set()
  let troops = new Map(), cityAt = new Map(), fallen = [], blows = [], crowd = new Map()
  const mounts = new Set(['horseman', 'knight', 'cavalry', 'horseArcher', 'wagon', 'chariot', 'catapult', 'cannon', 'tank'])
  const clutter = new Set(['oak', 'linden', 'elm', 'birch', 'fir', 'spruce', 'scots', 'snowFir', 'snowSpruce', 'jungle', 'kapok', 'palm', 'bush', 'reeds', 'tuft', 'meadow', 'flower', 'stones', 'rock', 'drift', 'cactus', 'grain'])
  const sacked = new Set()
  const furnish = (h) => {
    const t = tiles[h], out = new Map()
    if (!t) return out
    const put = (kind, x, z, scale = 1, turn = 0, { tint = white, mode = 0, range = 0, y = heightOf(x, z), phase = chance(h, Math.round(x * 97), Math.round(z * 89)), from = [0, 0, 0, 0] } = {}) => {
      if (!out.has(kind)) out.set(kind, [])
      out.get(kind).push([x, y, z, turn, scale, phase, mode, range, tint, ...from])
      for (const [cx, cy, cz, share] of chimneys[kind] ?? []) if (chance(h, Math.round(z * 131), Math.round(x * 71)) < share) {
        const c = Math.cos(turn) * scale, d = Math.sin(turn) * scale
        put('plume', x + cx * c + cz * d, z + cz * c - cx * d, kind === 'works' ? 1.7 : kind === 'fire' ? .8 : 1, 0, { y: y + cy * scale })
      }
      if (mode === 1) { if (!out.has('shade')) out.set('shade', []); out.get('shade').push([x, y, z, turn, scale * 1.1, phase, mode, range, tint, ...from]) }
    }
    const roll = (i, k) => chance(h, i, k), spot = (i, k, reach = .8) => { const a = roll(i, k) * Math.PI * 2, d = Math.sqrt(roll(i, k + 1)) * reach; return [X[h] + Math.cos(a) * d, Z[h] + Math.sin(a) * d] }
    const roam = (kind, x, z, scale, range) => { const y = heightOf(x, z), e = .1; put(kind, x, z, scale, 0, { mode: 1, range, from: [(heightOf(x + e, z) - y) / e, (heightOf(x, z + e) - y) / e, 0, 0], tint: kind === 'walker' || kind === 'worker' ? ink(t.owner) : white }) }
    const ink = (owner) => owner >= 0 ? pack(colours[owner]) : white
    const resource = t.resource >= 0 ? rules.resources[t.resource].name : '', work = t.improvement >= 0 ? rules.improvements[t.improvement].name : ''
    const wet = t.terrain <= lake, city = cityAt.get(h)
    const heading = Math.floor(roll(0, 50) * 6) * Math.PI / 3, along = (x, z) => [X[h] + Math.cos(heading) * x + Math.sin(heading) * z, Z[h] - Math.sin(heading) * x + Math.cos(heading) * z]
    if (wet) {
      if (resource === 'Whales') { put('whale', X[h], Z[h], 1, 0, { mode: 5, range: .16, y: -.02 }); put('whale', X[h] - .3, Z[h] + .22, .95, roll(0, 24) * 6, { mode: 8, y: -.025 }) }
      if (resource === 'Fish') { for (let i = 0; i < 7; i++) { const [x, z] = spot(i, 20, .55); put('fish', x, z, 1.7, 0, { mode: 5, range: .2, y: -.01 }) } for (let i = 0; i < 3; i++) { const [x, z] = spot(i, 23, .5); put('splash', x, z, 1 + i * .25, i, { y: .006 }) } }
      if (t.owner >= 0 && t.terrain === coast && (resource || roll(0, 21) < .34)) put('boat', X[h], Z[h], 1.25, 0, { mode: 3, range: .3, y: .01 })
      if (roll(0, 22) < .16) for (let i = 0; i < 3; i++) put('bird', X[h] + i * .09, Z[h] + i * .05, .9, 0, { mode: 4, range: .5 + i * .06, y: .55 + i * .05, phase: roll(1, 22) + i * .004 })
      return out
    }
    if (city) {
      const burnt = sacked.has(h)
      const has = (name) => city.built.some((b) => rules.buildings[b].name === name), tint = ink(city.owner), taken = []
      const era = age(city), size = grade(city), reach = .42 + size * .12
      const free = (x, z, s) => !taken.some(([tx, tz, o]) => Math.hypot(tx - x, tz - z) < s + o) && stream(h, x, z) > .09 + s && heightOf(x, z) > .02
      const spoke = (x, z) => { const dx = x - X[h], dz = z - Z[h], a = Math.atan2(dz, dx); return Math.hypot(dx, dz) * Math.abs(Math.sin(((a + Math.PI / 6 + Math.PI * 4) % (Math.PI / 3)) - Math.PI / 6)) }
      const build = (kind, distance, angle, scale, facing = [0, 0]) => { const x = X[h] + Math.cos(angle) * distance, z = Z[h] + Math.sin(angle) * distance; put(kind, x, z, scale, Math.atan2(facing[0] - Math.cos(angle) * distance, facing[1] - Math.sin(angle) * distance), { tint }); taken.push([x, z, scale * .12]) }
      const court = city.capital && size >= 2
      put(court ? 'capitol' : size ? `seat${era}` : 'longhouse', X[h], Z[h], court ? [1.1, 1.25][size - 2] : size ? [1, 1.15, 1.3][size - 1] : city.capital ? 1.3 : 1.1, 0, { tint }); taken.push([X[h], Z[h], court ? .19 : .1 + size * .02])
      if (!size) { const [wx, wz] = spot(0, 33, .3); put('well', wx + .08, wz - .16, .75) }
      const guards = size < 2 ? 0 : city.capital ? 4 : [2, 4][size - 2]
      for (let k = 0; k < guards; k++) { const a = [5, 4, 1, 2][k] * Math.PI / 3 + Math.PI / 6, d = .36 + size * .05, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d; if (stream(h, x, z) > .14 && heightOf(x, z) > .02) { put('watch', x, z, .85 + size * .1, 0, { tint }); taken.push([x, z, .07]) } }
      const special = [['Monument', 'obelisk'], ['Granary', 'storehouse'], ['Library', 'hall'], ['Market', 'market'], ['Water Mill', 'windmill'], ['Workshop', 'brickhouse'], ['University', 'college'], ['Factory', 'works'], ['Power Plant', 'works'], ['Barracks', 'barn'], ['Bank', 'bank'], ['Public School', 'college']].filter(([name]) => has(name))
      if (city.capital && has('Temple')) special.push(['Temple', 'temple'])
      const sites = [[.44, 1], [.44, 5], [.44, 7], [.44, 11], [.44, 9], [.55, 0], [.55, 6], [.55, 8], [.55, 10], [.55, 2], [.55, 4], [.69, 7], [.69, 11], [.69, 9], [.69, 1], [.69, 5]], site = (kind, i, scale) => build(kind, sites[i % sites.length][0], sites[i % sites.length][1] * Math.PI / 6, scale)
      const wonders = city.built.map((b) => rules.buildings[b]).filter((b) => b.wonder).map((b) => ({ Stonehenge: 'ring', 'Great Pyramid': 'pyramid', 'Great Library': 'library', 'Hanging Gardens': 'gardens', Colosseum: 'arena', 'Great Wall': 'rampart', 'Oxford University': 'college', 'Taj Mahal': 'dome', 'Eiffel Tower': 'spire', 'Moon Landing': 'rocket' })[b.name])
      const tall = ['spire', 'rocket', 'dome', 'college', 'library', 'pyramid', 'rampart', 'gardens', 'arena', 'ring'], grand = wonders.length > 3
      wonders.sort((p, q) => tall.indexOf(p) - tall.indexOf(q))
      if (grand) wonders.forEach((kind, i) => build(kind, .57, (9 + [0, -1, 1, -2, 2, -3, 3, -4, 4, 5][i] * 1.12) * Math.PI / 6, wonders.length > 7 ? .84 : .95))
      const minor = special.filter(([, kind], i) => special.findIndex((other) => other[1] === kind) === i && !(grand && (kind === 'obelisk' || kind === 'hall')))
      if (grand) minor.forEach(([, kind], i) => build(kind, .7, (9 + [.55, -.55, 1.7, -1.7, 2.8, -2.8, 3.9, -3.9, 5, -5, 0][i % 11]) * Math.PI / 6, .46))
      else { minor.forEach(([, kind], i) => site(kind, i, size ? .72 : .55)); wonders.forEach((kind, i) => site(kind, minor.length + i, 1)) }
      const water = near[h].map((n, d) => n >= 0 && tiles[n] && tiles[n].terrain <= lake ? d : -1).filter((d) => d >= 0)
      if (water.length) {
        const piers = water.slice(0, size >= 2 ? 2 : 1)
        for (const d of piers) {
          const a = d * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), place = (out, side) => [X[h] + c * out - s * side, Z[h] + s * out + c * side]
          const [px, pz] = place(.93, .2); put('pier', px, pz, 1.1, Math.atan2(c, s), { y: .012 })
          const [bx, bz] = place(1.06, .04); put('boat', bx, bz, .95, -a + 1.2, { y: .008, mode: 8, tint })
          if (size >= 2) { const [fx, fz] = place(1.0, .36); put('boat', fx, fz, .8, -a - .4, { y: .008, mode: 8, tint }) }
          if (size) { const [kx, kz] = place(.7, .3); if (heightOf(kx, kz) > .02) put('barrels', kx, kz, 1, a) }
        }
        if (has('Lighthouse')) { const a = water[water.length - 1] * Math.PI / 3 - .3; put('lighthouse', X[h] + Math.cos(a) * .76, Z[h] + Math.sin(a) * .76, 1.1); taken.push([X[h] + Math.cos(a) * .76, Z[h] + Math.sin(a) * .76, .08]) }
      }
      const styles = [['hut', 'roundhouse', 'longhouse', 'cottage', 'hut'], ['villa', 'court', 'wing', 'townhouse', 'villa'], ['timber', 'gabled', 'narrow', 'timber', 'wing'], ['tenement', 'flats', 'brickhouse', 'narrow', 'flats']][era]
      const lots = []
      for (let k = 0; k < 6; k++) {
        for (const side of [-1, 1]) for (let step = 0; step < 4; step++) { const d = .29 + step * .13, a = k * Math.PI / 3 + side * Math.atan(.11 / d); lots.push([d, a, k * Math.PI / 3]) }
        for (const d of [.46, .69]) lots.push([d, k * Math.PI / 3 + Math.PI / 6, null])
      }
      lots.sort((p, q) => p[0] + roll(Math.round(p[1] * 100), 30) * .1 - q[0] - roll(Math.round(q[1] * 100), 30) * .1)
      const wanted = Math.min(22 - (grand ? wonders.length * 1.6 : 0), size ? 3 + city.people * 1.4 : 3 + city.people * 2)
      const street = (x, z) => z > Z[h] && Math.abs(x - X[h]) < .12
      let n = 0, i = 0
      for (const [d, a, lane] of lots) {
        i++
        if (d > reach || n >= wanted) continue
        const x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d
        if (d < .34 || street(x, z) || !free(x, z, .056) || spoke(x, z) < .075) continue
        const toward = lane === null ? [-Math.cos(a), -Math.sin(a)] : [Math.cos(lane) * d * Math.cos(a - lane) - Math.cos(a) * d, Math.sin(lane) * d * Math.cos(a - lane) - Math.sin(a) * d]
        const kind = size || era > 1 ? styles[(Math.floor(roll(i, 31) * 2) + n) % styles.length] : ['hut', 'roundhouse', 'hut'][n % 3]
        put(burnt && n % 3 ? 'ruin' : kind === 'tenement' && d > .5 ? 'brickhouse' : kind, x, z, (size ? d < .42 ? 1.02 : .86 : .84) + roll(i, 32) * .2, Math.atan2(toward[0], toward[1]), { tint }); taken.push([x, z, .05]); n++
      }
      for (let k = 0; k < (grand ? 34 : 12); k++) {
        const d = .34 + .4 * Math.sqrt(roll(k, 34)), a = roll(k, 35) * Math.PI * 2, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d
        if (d > reach + .2 || street(x, z) || !free(x, z, .045) || spoke(x, z) < .08 || (size && !grand && k % 2)) continue
        put(size || k % 3 ? 'garden' : 'fence', x, z, size || k % 3 ? 1 : .5, roll(k, 36) * 6); taken.push([x, z, .035])
      }
      for (let g = 0; g < 3; g++) for (let k = 0; k < 3; k++) {
        const a = (g + roll(g, 63) * .5) * 2.1 + 2.3, d = Math.min(.8, reach + .1), x = X[h] + Math.cos(a) * d + Math.cos(k * 2.1) * .06, z = Z[h] + Math.sin(a) * d + Math.sin(k * 2.1) * .06
        if (!street(x, z) && free(x, z, .03)) put('oak', x, z, .42 + roll(g * 3 + k, 64) * .14, k * 2)
      }
      if (grand) for (let k = 0; k < 40; k++) {
        const d = [.38, .47, .6, .69][k % 4], a = k * .41 + roll(k, 65) * .3, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d
        if (!street(x, z) && !taken.some(([tx, tz, o]) => Math.hypot(tx - x, tz - z) < .022 + o * .8) && heightOf(x, z) > 0) { put(k % 3 ? 'oak' : 'linden', x, z, .3 + roll(k, 66) * .12, k); taken.push([x, z, .022]) }
      }
      if (era >= 2) for (let k = 0; k < 6; k++) for (const d of era > 2 ? [.3, .52] : [.24]) { const a = k * Math.PI / 3 + .065 / d, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d; if (d < reach && free(x, z, .012)) put('lamp', x, z, 1) }
      if (has('Walls')) for (let d = 0; d < 6; d++) { const a = d * Math.PI / 3, c = a + Math.PI / 6; put(d % 2 ? 'wall' : 'gate', X[h] + Math.cos(a) * .76, Z[h] + Math.sin(a) * .76, 1.72, -a + Math.PI / 2, { tint }); put('turret', X[h] + Math.cos(c) * .87, Z[h] + Math.sin(c) * .87, city.capital ? 1.3 : 1.1, 0, { tint }) }
      if (!size) { put('fire', X[h] + .14, Z[h] + .08, .8); put('logs', X[h] - .2, Z[h] - .12, .6, 1) }
      if (city.health < 60) for (let k = 0; k < 4; k++) { const [x, z] = spot(k, 37, .5); put('fire', x, z, 2) }
      if (burnt) for (let k = 0; k < 7; k++) { const a = k * 2.4, d = k ? .2 + (k % 3) * .14 : 0, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d; put('fire', x, z, 1.7); for (let j = 0; k < 4 && j < 5; j++) put('plume', x, z, 2.5 - j * .2, 0, { y: heightOf(x, z) + .2 + j * .06, phase: j / 5 + k * .07 }) }
      for (const side of city.capital ? [-1, 1] : [-1]) { const x = X[h] + side * .2, z = Z[h] + .2; put('banner', x, z, city.capital ? 1.3 + size * .2 : .8 + size * .2, 0, { tint, mode: 2, from: [x, 0, z, -9] }) }
      for (const flag of out.get('banner')) flag[10] = flag[1]
      for (let k = 0; k < Math.min(7, 2 + city.people / 3); k++) { const a = k * Math.PI / 3 + roll(k, 38), d = .2 + roll(k, 39) * .18; roam(k % 5 === 4 ? 'dog' : 'walker', X[h] + Math.cos(a) * d, Z[h] + Math.sin(a) * d, .55, .12) }
      return out
    }
    const trees = (kinds, count, reach = .92, scale = 1) => { for (let i = 0; i < count; i++) { const a = i * 2.39996 + roll(0, 40) * 6, d = reach * Math.sqrt((i + .4) / count), x = X[h] + Math.cos(a) * d + (roll(i, 41) - .5) * .3, z = Z[h] + Math.sin(a) * d + (roll(i, 42) - .5) * .3; if (stream(h, x, z) > .13 && heightOf(x, z) > .03 && !(resource === 'Spices' && d < .6) && !((resource === 'Furs' || resource === 'Deer') && d < .48)) put(kinds[Math.floor(roll(i, 43) * kinds.length)], x, z, scale * (.7 + roll(i, 44) * .9), roll(i, 45) * 6) } }
    for (const { points, spring } of courses[h] ?? []) if (spring) for (let i = 0; i < 5; i++) { const a = i * 1.45 + roll(i, 48); put('rock', points[0][0] + Math.cos(a) * .09, points[0][1] + Math.sin(a) * .09, .55 + roll(i, 49) * .35, a) }
    if (t.terrain === mountains) { if (roll(0, 46) < .4) put('eagle', X[h], Z[h], 1, 0, { mode: 4, range: .6, y: 1.75 }); return out }
    if (t.site === 1) { for (let i = 0; i < 5; i++) { const a = i * 1.257; put('hut', X[h] + Math.cos(a) * .3, Z[h] + Math.sin(a) * .3, 1, -a + Math.PI / 2) } put('fire', X[h], Z[h], 1.1); for (let i = 0; i < 3; i++) { const [x, z] = spot(i, 47, .3); roam('walker', x, z, .7, .16) } }
    if (t.site === 2) { for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4; put('warTent', X[h] + Math.cos(a) * .52, Z[h] + Math.sin(a) * .52, 1.15, -a) } put('fire', X[h] + .28, Z[h], 1.4) }
    const stands = (kinds, count) => {
      const open = [0, 1, 2, 3, 4, 5].filter((d) => !wooded(tiles[near[h][d]]))
      const inside = (x, z, spare) => open.every((d) => (x - X[h]) * Math.cos(d * Math.PI / 3) + (z - Z[h]) * Math.sin(d * Math.PI / 3) < .866 - spare)
      const clear = (x, z) => stream(h, x, z) > .13 && heightOf(x, z) > .03 && !(resource === 'Spices' && Math.hypot(x - X[h], z - Z[h]) < .6) && !((resource === 'Furs' || resource === 'Deer') && Math.hypot(x - X[h], z - Z[h]) < .48)
      for (let g = 0; g < count; g++) {
        const a = g * 2.39996 + roll(0, 40) * 6, d = .86 * Math.sqrt((g + .35) / count), cx = X[h] + Math.cos(a) * d + (roll(g, 41) - .5) * .52, cz = Z[h] + Math.sin(a) * d + (roll(g, 42) - .5) * .52
        if (glade(cx, cz) < .5) { if (clear(cx, cz) && inside(cx, cz, .1)) put('bush', cx, cz, .5 + roll(g, 47) * .35, g); continue }
        const tall = noise(cx * .8 + 17, cz * .8) + (roll(g, 50) - .5) * .3 > .47, kind = kinds[Math.floor(roll(g, 43) * kinds.length)]
        for (let i = 0; i < 4; i++) {
          const turn = i * 2.09 + roll(g, 46) * 6, far = i ? (.11 + roll(g * 4 + i, 48) * .11) * (tall ? 1 : .8) : 0, x = cx + Math.cos(turn) * far, z = cz + Math.sin(turn) * far
          const edge = !inside(x, z, .26)
          if (inside(x, z, .07 + roll(g * 4 + i, 49) * .12) && clear(x, z)) put(edge && i % 2 ? 'bush' : kind, x, z, (tall ? i ? 1.14 : 1.55 : i ? .76 : .96) * (edge ? .7 : 1) * (.88 + roll(g * 4 + i, 44) * .24), roll(g * 4 + i, 45) * 6)
        }
      }
    }
    const cool = t.terrain === tundra || t.terrain === snow || Math.abs(r[h]) > radius * .62
    if (t.feature === forest) { const woods = t.terrain === snow ? ['snowFir', 'snowSpruce', 'snowFir'] : t.terrain === tundra ? ['snowSpruce', 'spruce', 'fir', 'scots'] : cool ? ['fir', 'spruce', 'scots', 'birch'] : t.terrain === plains ? ['linden', 'oak', 'birch', 'elm'] : [['oak', 'oak', 'linden', 'elm'], ['oak', 'elm', 'birch', 'linden'], ['elm', 'oak', 'fir', 'linden']][Math.floor(noise(X[h] * .22, Z[h] * .22) * 3)]; stands(woods, work ? 5 : 11) }
    if (t.feature === rainforest) { stands(['jungle', 'kapok', 'jungle', 'palm'], work ? 5 : 11); if (roll(0, 48) < .5) for (let i = 0; i < 2; i++) put('bird', X[h], Z[h], .8, 0, { mode: 4, range: .45, y: .85, tint: white, phase: roll(2, 48) + i * .01 }) }
    if (t.feature === marsh) { trees(['reeds', 'reeds', 'reeds', 'bush', 'lily'], 34, .95, 1.15); if (roll(0, 49) < .5) put('bird', X[h], Z[h], .9, 0, { mode: 4, range: .4, y: .5 }) }
    if (t.feature === oasis) { trees(['palm'], 9, .55, .75); trees(['bush'], 7, .6, .6) }
    if (work === 'Farm' || work === 'Plantation') {
      const lay = Math.floor(roll(1, 50) * 3), [home, stack, idle] = [[[.55, .02], [.05, .05], [-.4, -.3]], [[-.5, .2], [.2, -.25], [.3, .35]], [[.1, -.55], [-.25, .15], [.35, .2]]][lay]
      const [bx, bz] = along(...home); if (stream(h, bx, bz) > .15) { put(roll(2, 50) < .25 ? 'windmill' : 'gabled', bx, bz, 1.05, heading, { tint: ink(t.owner) }); const [sx, sz] = along(home[0] - .17, home[1] + .14); put('storehouse', sx, sz, .7, heading) }
      for (let i = 0; i < 4; i++) { const [x, z] = along(stack[0] + (i % 2) * .15, stack[1] + Math.floor(i / 2) * .14); if (stream(h, x, z) > .12) put('hay', x, z, .42, i) }
      for (let i = 0; i < (work === 'Farm' ? 12 : 26); i++) {
        const t = (i % 6 - 2.5) * .085 + (roll(i, 51) - .5) * .03, [ax, az] = along(...idle), [x, z] = work === 'Farm' ? [ax + .93 * t + .37 * (i < 6 ? -.04 : .04), az - .37 * t + .93 * (i < 6 ? -.04 : .04)] : along(idle[0] + (i % 6 - 2.5) * .062, idle[1] + (Math.floor(i / 6) - 2) * .066)
        if (stream(h, x, z) > .14 && Math.hypot(x - X[h], z - Z[h]) < .7) put(work === 'Farm' ? 'grain' : 'bush', x, z, work === 'Farm' ? 1.15 + roll(i, 51) * .4 : .8, i, { tint: white })
        if (work === 'Plantation' && i % 2) put('flower', x + .02, z, 1.3, i)
      }
      for (const side of [-1, 1]) {
        if (roll(side + 1, 52) > .4) continue
        const off = side * (.56 + roll(side + 1, 56) * .12)
        for (let k = 0; k < 8; k++) { const t = (k - 3.5) * .11 + (roll(k, 57 + side) - .5) * .05, x = X[h] + .93 * t + .37 * off, z = Z[h] - .37 * t + .93 * off; if (stream(h, x, z) > .13) put(k === 5 && roll(side + 1, 58) < .5 ? 'linden' : 'bush', x, z, k === 5 ? .55 : .5 + roll(k + 8 * side + 8, 59) * .45, k) }
      }
      const [wx, wz] = along(-.05, .1); roam('worker', wx, wz, .7, .26)
    }
    if (work === 'Pasture') {
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; if (i !== 3) put('fence', X[h] + Math.cos(a) * .7, Z[h] + Math.sin(a) * .7, .96, -a + Math.PI / 2) }
      const [bx, bz] = along(-.05, .48); put('barn', bx, bz, 1.15, heading); const [tx, tz] = along(.34, .3); put('hay', tx, tz, .55)
      if (!animals[resource]) for (let i = 0; i < 6; i++) { const [x, z] = spot(i, 53, .45); roam(roll(0, 54) < .5 ? 'sheep' : 'cow', x, z, .75, .12) }
    }
    if (work === 'Mine') {
      const [mx, mz] = along(0, -.12); put('headframe', mx, mz, 1.55, heading)
      for (const [dx, dz, size] of [[-.4, -.22, 1.5], [-.22, -.46, 1.1], [.42, -.3, 1]]) { const [x, z] = along(dx, dz); put('spoil', x, z, size, heading + dx) }
      const [rx, rz] = along(.16, .14); put('rails', rx, rz, 1.1, heading - .6); const [cx, cz] = along(.24, .2); put('cart', cx, cz, 1.2, heading - .6); const [sx, sz] = along(-.36, .3); put('barn', sx, sz, .8, heading); const [lx, lz] = along(.4, .28); put('logs', lx, lz, 1, heading + 1); roam('worker', X[h] + .1, Z[h] + .32, .72, .2)
    }
    if (work === 'Quarry') { put('crane', X[h] + .1, Z[h] - .05, 1.6, heading); for (let i = 0; i < 9; i++) { const [x, z] = spot(i, 51, .6); put('block', x, z, 1.2, roll(i, 52) * 6) } const [cx, cz] = along(-.3, .36); put('cart', cx, cz, 1.2, heading); roam('worker', X[h] - .15, Z[h] + .2, .72, .2) }
    if (work === 'Camp') {
      for (let i = 0; i < 4; i++) { const a = heading + i * 1.35, x = X[h] + Math.cos(a) * .4, z = Z[h] + Math.sin(a) * .4; if (stream(h, x, z) > .12) put('tent', x, z, 1.35, -a + Math.PI) }
      put('fire', X[h], Z[h], 1.5); const [kx, kz] = along(.05, .6); put('rack', kx, kz, 1.2, heading); const [lx, lz] = along(-.55, -.15); put('rack', lx, lz, 1.2, heading + 1.4); const [gx, gz] = along(.18, -.12); put('logs', gx, gz, .7, heading); roam('walker', X[h] + .16, Z[h] + .1, .65, .14)
    }
    if (work === 'Lumber Mill') { const [x, z] = along(.2, .1); put('barn', x, z, 1, heading); const [lx, lz] = along(-.12, .12); put('logs', lx, lz, 1.2, heading); const [wx, wz] = along(0, .35); roam('worker', wx, wz, .68, .15) }
    if (animals[resource]) for (let i = 0; i < (resource === 'Ivory' ? 3 : 5); i++) { const [x, z] = spot(i, 53, .36); roam(animals[resource], x, z, .66 + roll(i, 54) * .18, .14 + roll(i, 55) * .12) }
    if (resource === 'Wheat') for (let i = 0; i < 9; i++) { const [x, z] = spot(i, 55, .6); if (stream(h, x, z) > .14) put('sheaf', x, z, 1.5, roll(i, 57) * 6) }
    if (resource === 'Wheat' && !work) trees(['grain'], 11, .7, 1)
    if (fruit[resource]) for (let i = 0; i < 7; i++) { const a = i * 2.39996, d = .62 * Math.sqrt((i + .4) / 7), x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d; if (stream(h, x, z) > .14) put(fruit[resource], x, z, resource === 'Spices' ? (i % 2 ? .6 : .85) : 1.35, resource === 'Grapes' ? heading : roll(i, 57) * 6) }
    if (resource === 'Stone') for (let i = 0; i < 3; i++) { const a = i * 2.1 + heading, x = X[h] + Math.cos(a) * .36, z = Z[h] + Math.sin(a) * .36; if (stream(h, x, z) > .14) put('ashlar', x, z, 1.05, roll(i, 59) * 6) }
    if (resource === 'Iron' || resource === 'Gold ore') for (let i = 0; i < 5; i++) { const [x, z] = spot(i, 60, .65); if (stream(h, x, z) > .14) put(resource === 'Iron' ? 'ironRock' : 'goldRock', x, z, 1.35, roll(i, 61) * 6) }
    if (resource === 'Furs') for (let i = 0; i < 2; i++) { const a = heading + 1 + i * 2.6, x = X[h] + Math.cos(a) * .42, z = Z[h] + Math.sin(a) * .42; if (stream(h, x, z) > .14) put('pelts', x, z, 1.4, -a) }
    if (work || t.site || t.feature) return out
    if (t.terrain === desert) { for (let i = 0; i < 8; i++) { const [x, z] = spot(i, 62); if (stream(h, x, z) > .15) put(i < 2 ? (roll(i, 63) < .55 ? 'cactus' : 'rock') : i < 5 ? 'stones' : 'tuft', x, z, .9 + roll(i, 64) * .4, roll(i, 65) * 6) } if (roll(0, 66) < .13) for (let i = 0; i < 2; i++) roam('camel', X[h] + i * .2, Z[h], .82, .3) }
    else if (t.terrain === snow) trees(['rock', 'snowFir', 'drift', 'stones', 'drift', 'snowSpruce'], 9, .85, .7)
    else {
      const drift = (kinds, count, salt, reach, scale) => { const [cx, cz] = spot(salt, 71, .68); for (let i = 0; i < count; i++) { const a = i * 2.39996 + salt, d = reach * Math.sqrt((i + .5) / count), x = cx + Math.cos(a) * d * 1.5, z = cz + Math.sin(a) * d * .8; if (stream(h, x, z) > .13 && heightOf(x, z) > .03) put(kinds[i % kinds.length], x, z, scale * (.8 + roll(i + salt * 40, 72) * .5), roll(i, 73 + salt) * 6) } }
      drift(t.terrain === tundra ? ['tuft', 'tuft', 'meadow'] : ['meadow', 'tuft', 'meadow'], 10, 1, .24, 1.05)
      drift(t.terrain === tundra ? ['stones', 'tuft'] : t.terrain === plains ? ['tuft', 'meadow', 'tuft'] : ['flower', 'meadow', 'flower'], 8, 2, .2, 1.1)
      drift(roll(0, 74) < .5 ? ['stones', 'tuft', 'stones'] : ['bush', 'tuft', 'bush'], 5, 3, .14, t.terrain === plains ? 1 : .9)
      if (roll(0, 67) < .3) trees(cool ? ['fir', 'spruce'] : t.terrain === plains ? ['birch', 'linden'] : ['oak', 'birch', 'elm'], 4, .75, .68)
      if (!resource && roll(0, 68) < .17) { const kind = t.terrain === tundra ? 'deer' : t.terrain === plains ? 'horse' : roll(1, 68) < .5 ? 'deer' : 'sheep'; for (let i = 0; i < 3; i++) { const [x, z] = spot(i, 69, .35); roam(kind, x, z, .62, .22) } }
      if (roll(0, 70) < .08) for (let i = 0; i < 4; i++) put('bird', X[h] + i * .07, Z[h] - i * .06, .75, 0, { mode: 4, range: .7 + i * .05, y: .75, phase: roll(1, 70) + i * .003 })
    }
    return out
  }

  const gather = (spend = 10) => {
    const begun = performance.now()
    for (const kind of [...dirty].sort((a, b) => urgent.has(b) - urgent.has(a))) {
      if (!urgent.has(kind) && performance.now() - begun > spend) return
      dirty.delete(kind)
      const still = [], moving = []
      const sort = (list) => { for (const i of list) (i[6] ? moving : still).push(i) }
      for (let h = 0; h < hexes; h++) {
        const list = scenery[h]?.get(kind)
        if (!list) continue
        const spots = clutter.has(kind) && crowd.get(h)
        sort(spots ? list.filter((i) => spots.every(([x, z]) => Math.hypot(i[0] - x, (i[2] - z) * (i[2] > z ? .6 : 1)) > .4)) : list)
      }
      sort(troops.get(kind) ?? [])
      const k = kinds[kind], data = new Float32Array((still.length + moving.length) * slotFloats), raw = new Uint32Array(data.buffer)
      let n = 0
      for (const [group, list] of [still, moving].entries()) {
        const home = list.map((i) => blockOf(i[0], i[2])), starts = k.starts[group], next = new Uint32Array(blocks * blocks)
        starts.fill(0)
        for (const b of home) starts[b + 1]++
        starts[0] = n
        for (let b = 0; b < blocks * blocks; b++) { next[b] = starts[b]; starts[b + 1] += starts[b] }
        list.forEach((i, at) => { const slot = next[home[at]]++; data.set(i, slot * slotFloats); raw[slot * slotFloats + 8] = i[8] })
        n += list.length
      }
      const before = k.raw, same = (end) => { for (let i = 0; i < end; i++) if (before[i] !== raw[i]) return false; return true }
      const kept = k.still === still.length && same(still.length * slotFloats)
      if (kept && k.moving === moving.length && same(raw.length)) continue
      if (!kept && kind !== 'shade' && kind !== 'plume') reshadow = true
      k.still = still.length; k.moving = moving.length; k.raw = raw
      gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
    }
    urgent.clear()
  }
  const refit = (h) => {
    for (const kind of scenery[h]?.keys() ?? []) dirty.add(kind)
    scenery[h] = furnish(h)
    for (const kind of scenery[h].keys()) dirty.add(kind)
  }
  let order = [], reached = 0, seenFrom = null, gathered = 0
  const settle = (spend) => {
    const begun = performance.now()
    if (unlaid.size || bare.size) {
      if (!seenFrom || Math.hypot(camera.x - seenFrom[0], camera.z - seenFrom[1]) > 3) {
        seenFrom = [camera.x, camera.z]; reached = 0
        order = [...new Set([...unlaid, ...bare])].sort((a, b) => (X[a] - camera.x) ** 2 + (Z[a] - camera.z) ** 2 - (X[b] - camera.x) ** 2 - (Z[b] - camera.z) ** 2)
      }
      while (reached < order.length && performance.now() - begun < spend) {
        const h = order[reached++]
        if (unlaid.delete(h)) layGround(h)
        if (bare.delete(h)) refit(h)
      }
      reshadow = true
    }
    const left = unlaid.size || bare.size
    if (dirty.size && (!left || performance.now() - gathered > 250)) { gather(); gathered = performance.now() }
    if (reshadow && !left && !dirty.size) { reshadow = false; sceneChanged = true }
  }

  const unlaid = new Set(), bare = new Set(), urgent = new Set(), tops = new Float32Array(hexes).fill(NaN)
  let walked = -9, reshadow = false, clock = 0, stirred = 0, sceneChanged = true, last = 0, awake = true, spots = new Map(), stopped = false
  const update = (state) => {
    stirred = clock
    const touched = new Set(), rebuilt = new Set(), oldCities = cityAt
    let flowed = false, unveiled = false
    cityAt = new Map(state.cities.map((c) => [c.hex, c]))
    for (const t of state.changed) {
      const before = tiles[t.hex]
      tiles[t.hex] = t
      if (!before || before.visible !== t.visible) unveiled = true
      if (before ? before.river !== t.river : t.river >= 0 || near[t.hex].some((n) => n >= 0 && tiles[n]?.river >= 0)) flowed = true
      const slot = hexSlot(t.hex); hexData[slot] = t.owner + 1
      if (!before || before.feature !== t.feature) for (const h of [t.hex, ...near[t.hex]]) if (h >= 0) rebuilt.add(h)
      if (!before || ['improvement', 'owner', 'site', 'resource', 'feature'].some((k) => before[k] !== t[k])) touched.add(t.hex)
    }
    for (const t of state.changed) if (!cityAt.has(t.hex)) { const code = { Farm: 100, Plantation: 100, Pasture: 110, Mine: 120, Quarry: 130, Camp: 140 }[rules.improvements[t.improvement]?.name]; hexData[hexSlot(t.hex) + 2] = code ? code + Math.floor(chance(t.hex, 0, 50) * 6) : 0 }
    for (const hex of oldCities.keys()) if (!cityAt.has(hex)) { hexData[hexSlot(hex) + 2] = 0; touched.add(hex) }
    for (const c of state.cities) {
      const was = oldCities.get(c.hex), key = (x) => [x.owner, x.people, x.built.join(), x.health < 60].join('/')
      if (was && was.owner !== c.owner) sacked.add(c.hex)
      if (sacked.has(c.hex) && c.health >= 70) sacked.delete(c.hex)
      if (!was || key(was) !== key(c) || was.health >= 70 !== c.health >= 70) touched.add(c.hex)
      hexData[hexSlot(c.hex) + 2] = 1 + age(c) + 4 * grade(c); hexData[hexSlot(c.hex) + 3] = c.capital ? 1 : 0
    }
    const known = [...rebuilt].filter((h) => tiles[h])
    if (flowed) { reflow(); tops.fill(NaN) }
    for (const h of known) touched.add(h)
    for (const h of known) { unlaid.add(h); tops[h] = NaN }
    if (touched.size > many) for (const h of touched) bare.add(h)
    else for (const h of touched) { bare.delete(h); refit(h) }
    seenFrom = null
    if (unveiled) paintMask()

    for (const kind of troops.keys()) { dirty.add(kind); urgent.add(kind) }
    troops = new Map()
    const seen = new Map()
    const armed = (type) => rules.units[type].class !== 'civil'
    const clash = new Map(), shooting = new Map(), present = new Set(state.units.map((u) => u.id))
    const apart = (a, b) => Math.max(Math.abs(q[a] - q[b]), Math.abs(r[a] - r[b]), Math.abs(q[a] + r[a] - q[b] - r[b]))
    const hurt = []
    for (const u of state.units) { const was = spots.get(u.id); if (was && was.type === u.type && u.health < was.health) hurt.push({ id: u.id, hex: u.hex, owner: u.owner }) }
    for (const [id, was] of spots) if (!present.has(id) && armed(was.type) && tiles[was.hex]?.visible) hurt.push({ id, hex: was.hex, owner: was.owner })
    for (const c of state.cities) { const was = oldCities.get(c.hex); if (was && c.health < was.health && was.owner === c.owner) hurt.push({ hex: c.hex, owner: c.owner, city: true }) }
    const struck = new Set(hurt.map((v) => v.id)), height = (hex) => Math.max(.02, heightOf(X[hex], Z[hex]))
    blows = blows.filter((e) => clock - e.when < 5)
    for (const v of still ? [] : hurt) {
      const foes = state.units.filter((o) => o.owner !== v.owner && armed(o.type) && apart(o.hex, v.hex) <= 2)
      const hand = foes.find((o) => apart(o.hex, v.hex) <= 1 && struck.has(o.id) && !rules.units[o.type].ranged)
      const shooter = !hand && (foes.find((o) => rules.units[o.type].ranged && apart(o.hex, v.hex) === 2) ?? foes.find((o) => rules.units[o.type].ranged))
      const close = hand ?? (!shooter && foes.find((o) => apart(o.hex, v.hex) <= 1))
      const town = !shooter && !close && !v.city && state.cities.find((c) => c.owner !== v.owner && apart(c.hex, v.hex) <= 2)
      const add = (kind, x, y, z, turn, scale, phase, mode, range, from = [0, 0, 0]) => blows.push({ kind, when: clock, data: [x, y, z, turn, scale, phase, mode, range, white, ...from, clock] })
      if (close) {
        clash.set(close.id, v.hex); if (v.id !== undefined) clash.set(v.id, close.hex)
        const mx = (X[v.hex] + X[close.hex]) / 2, mz = (Z[v.hex] + Z[close.hex]) / 2
        for (let i = 0; i < 3; i++) { const x = mx + (chance(v.hex, i, 80) - .5) * .5, z = mz + (chance(v.hex, i, 81) - .5) * .5; add('clash', x, Math.max(.02, heightOf(x, z)) + .03, z, i * 2, 1.8, i / 3, 10, i * .5) }
      } else if (shooter || town) {
        const source = shooter || town, siege = shooter && rules.units[shooter.type].class === 'siege', from = [X[source.hex], height(source.hex) + .14, Z[source.hex]]
        const way = (x, z) => Math.atan2(-(z - from[2]), x - from[0]), y = height(v.hex)
        if (shooter) shooting.set(shooter.id, v.hex)
        if (siege) {
          for (let i = 0; i < 2; i++) { add('shot', X[v.hex], y + (v.city ? .3 : .06), Z[v.hex], way(X[v.hex], Z[v.hex]), 1.3, i * .9, 9, .85, from); add('blast', X[v.hex], y + (v.city ? .26 : 0), Z[v.hex], i, v.city ? 2.4 : 1.8, i * .9, 10, .8) }
          add('muzzle', from[0], from[1] - .06, from[2], 0, 1.3, 0, 10, 0)
        } else for (let i = 0; i < 9; i++) {
          const dx = (chance(v.hex, i, 82) - .5) * .34, dz = (chance(v.hex, i, 83) - .5) * .34
          add('arrow', X[v.hex] + dx, y + .05, Z[v.hex] + dz, way(X[v.hex] + dx, Z[v.hex] + dz), 1.35, i / 9, 9, .42, [from[0] + dx * .6, from[1], from[2] + dz * .6])
        }
      }
    }
    for (const [id, was] of spots) {
      was.id = id
      if (present.has(id) || !armed(was.type) || !tiles[was.hex]?.visible || !state.units.some((o) => o.owner !== was.owner && (o.hex === was.hex || near[was.hex].includes(o.hex)))) continue
      fallen.push({ ...was, when: clock })
    }
    fallen = still ? [] : fallen.filter((f) => clock - f.when < 4)
    for (const e of blows) { if (!troops.has(e.kind)) troops.set(e.kind, []); troops.get(e.kind).push(e.data) }
    for (const f of fallen) for (const [kind, dx, dz, size] of squads[rules.units[f.type].name] ?? squads.Warrior) {
      if (!troops.has(kind)) troops.set(kind, [])
      const c = Math.cos(f.turn), s = Math.sin(f.turn), px = f.x + (dx * c + dz * s) * 1.5, pz = f.z + (dz * c - dx * s) * 1.5
      troops.get(kind).push([px, Math.max(.01, heightOf(px, pz)), pz, f.turn, size * 1.35, chance(f.id, Math.round(dx * 90), Math.round(dz * 90)), 6, 0, pack(colours[f.owner]), 0, 0, 0, f.when])
    }
    for (const u of state.units) {
      const was = spots.get(u.id), same = was && was.type === u.type && was.owner === u.owner, home = cityAt.has(u.hex), civil = rules.units[u.type].class === 'civil', shared = state.units.some((o) => o.hex === u.hex && (rules.units[o.type].class === 'civil') !== civil), x = X[u.hex] + (home ? civil ? -.5 : .52 : shared ? civil ? .24 : -.22 : 0), z = Z[u.hex] + (home ? .4 : civil ? .3 : shared ? -.2 : 0)
      const moved = same && was.hex !== u.hex && Math.hypot(was.x - x, was.z - z) < 9, facing = clash.get(u.id) ?? shooting.get(u.id), turn = facing !== undefined ? Math.atan2(-(Z[facing] - z), X[facing] - x) : moved ? Math.atan2(-(z - was.z), x - was.x) : same ? was.turn : u.owner * 1.3 + .4
      if (moved && !still) walked = clock
      seen.set(u.id, { type: u.type, owner: u.owner, hex: u.hex, health: u.health, x, z, turn })
      const squad = squads[rules.units[u.type].name] ?? squads.Warrior, alive = squad.length > 2 ? Math.max(1, Math.ceil(squad.length * u.health / 100)) : squad.length
      const press = clash.has(u.id) ? .3 : 0, ax = press && (X[facing] - X[u.hex]) * press, az = press && (Z[facing] - Z[u.hex]) * press
      const rank = (kind, dx, dz, size) => {
        const c = Math.cos(turn), s = Math.sin(turn), loose = kind !== 'banner' && squad.length > 1, key = Math.round(dx * 970 + dz * 4100), own = loose && !mounts.has(kind) ? chance(u.id, key, 3) - .5 : 0, jx = loose ? (chance(u.id, key, 1) - .5) * .034 : 0, jz = loose ? (chance(u.id, key, 2) - .5) * .034 : 0, ox = (dx + jx) * c + (dz + jz) * s, oz = (dz + jz) * c - (dx + jx) * s, px = x + ax + ox * 1.5, pz = z + az + oz * 1.5, fx = moved ? was.x + ox * 1.5 : px, fz = moved ? was.z + oz * 1.5 : pz
        if (!troops.has(kind)) troops.set(kind, [])
        troops.get(kind).push([px, Math.max(.01, heightOf(px, pz)), pz, turn + own * .7, size * (1 + own * .14), chance(u.id, Math.round(dx * 90), Math.round(dz * 90)), clash.has(u.id) && kind !== 'banner' && kind !== 'shade' ? 7 : 2, mounts.has(kind) ? 1 : 0, pack(colours[u.owner]), fx, Math.max(.01, heightOf(fx, fz)), fz, moved && !still ? clock : -9])
      }
      squad.slice(0, alive).forEach(([kind, dx, dz, size]) => { rank(kind, dx, dz, size * 1.35); rank('shade', dx, dz, size * 1.3 * (mounts.has(kind) ? 1.5 : .65)) })
      if (rules.units[u.type].class !== 'civil') rank('banner', -.17, .16, 1.2)
    }
    spots = seen
    const before = crowd
    crowd = new Map()
    for (const u of state.units) { const v = seen.get(u.id); if (!crowd.has(u.hex)) crowd.set(u.hex, []); crowd.get(u.hex).push([v.x, v.z]) }
    for (const h of new Set([...before.keys(), ...crowd.keys()])) if (String(before.get(h)) !== String(crowd.get(h))) for (const kind of scenery[h]?.keys() ?? []) if (clutter.has(kind)) dirty.add(kind)
    for (const kind of troops.keys()) { dirty.add(kind); urgent.add(kind) }
    if (bare.size <= many) gather(4)
    if (reshadow && !dirty.size && !unlaid.size) { reshadow = false; sceneChanged = true }
    sendHexes(); wake()
  }
  const recolour = (next) => {
    colours = next
    tint()
    for (let h = 0; h < hexes; h++) if (scenery[h] && (tiles[h].owner >= 0 || cityAt.has(h))) bare.add(h)
    seenFrom = null
    wake()
  }
  const mark = (flags) => { for (let h = 0; h < hexes; h++) hexData[hexSlot(h) + 1] = flags.get(h) ?? 0; sendHexes(); wake() }

  const camera = { x: 0, z: 0, away: 11, turn: 0, tilt: .92 }, goal = { ...camera }
  const multiply = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let w = 0; w < 4; w++) for (let k = 0; k < 4; k++) o[c * 4 + w] += a[k * 4 + w] * b[c * 4 + k]; return o }
  const look = (from, to) => {
    const f = [0, 1, 2].map((i) => from[i] - to[i]), fl = Math.hypot(...f), zed = f.map((v) => v / fl), xl = Math.hypot(zed[2], zed[0]), ex = [zed[2] / xl, 0, -zed[0] / xl], up = [zed[1] * ex[2] - zed[2] * ex[1], zed[2] * ex[0] - zed[0] * ex[2], zed[0] * ex[1] - zed[1] * ex[0]], d = (v) => -(v[0] * from[0] + v[1] * from[1] + v[2] * from[2])
    return new Float32Array([ex[0], up[0], zed[0], 0, ex[1], up[1], zed[1], 0, ex[2], up[2], zed[2], 0, d(ex), d(up), d(zed), 1])
  }
  const sunFrom = [-.66, .56, -.36], sunLength = Math.hypot(...sunFrom), sun = sunFrom.map((v) => v / sunLength), wide = extent + .5
  const sunView = multiply(new Float32Array([1 / wide, 0, 0, 0, 0, 1 / wide, 0, 0, 0, 0, -2 / 120, 0, 0, 0, -1, 1]), look(sun.map((v) => v * 60), [0, 0, 0]))
  const eye = () => { const flat = Math.cos(camera.tilt) * camera.away; return [camera.x + Math.sin(camera.turn) * flat, Math.sin(camera.tilt) * camera.away, camera.z + Math.cos(camera.turn) * flat] }
  let view = sunView, viewer = [0, 0, 0], ratio = 1, quality = 1
  const aim = () => {
    const width = canvas.clientWidth, height = canvas.clientHeight, pixels = Math.min(devicePixelRatio, Math.sqrt(maxPixels / Math.max(1, width * height))) * quality
    const w = Math.max(1, Math.round(width * pixels)), h = Math.max(1, Math.round(height * pixels))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    ratio = width / Math.max(1, height)
    viewer = eye()
    const f = 1 / Math.tan(.31) * Math.min(1, ratio / .75), low = .3, high = 140
    view = multiply(new Float32Array([f / ratio, 0, 0, 0, 0, f, 0, 0, 0, 0, (high + low) / (low - high), -1, 0, 0, 2 * high * low / (low - high), 0]), look(viewer, [camera.x, .15, camera.z]))
  }
  const project = (x, y, z) => { const c = [0, 1, 3].map((i) => view[i] * x + view[4 + i] * y + view[8 + i] * z + view[12 + i]); return [(c[0] / c[2] + 1) / 2 * canvas.clientWidth, (1 - c[1] / c[2]) / 2 * canvas.clientHeight, c[2]] }
  const groundUnder = (px, py) => {
    const nx = px / canvas.clientWidth * 2 - 1, ny = 1 - py / canvas.clientHeight * 2, from = eye()
    const solve = (level) => {
      const a = view[0] - nx * view[3], b = view[8] - nx * view[11], c = view[1] - ny * view[3], d = view[9] - ny * view[11]
      const e = nx * (view[7] * level + view[15]) - view[4] * level - view[12], g = ny * (view[7] * level + view[15]) - view[5] * level - view[13], det = a * d - b * c
      return [(e * d - b * g) / det, (a * g - e * c) / det]
    }
    let best = solve(0)
    for (let level = 1.3; level > 0; level -= .06) { const [x, z] = solve(level); if (Math.hypot(x - from[0], z - from[2]) < 90 && heightOf(x, z) >= level - .03) { best = [x, z]; break } }
    return best
  }

  const palette = new Float32Array(51)
  const tint = () => { palette.fill(.1); palette.set(colours.flatMap((c) => [c >> 16, c >> 8 & 255, c & 255].map((v) => (v / 255) ** 2.2)).slice(0, 51)) }
  tint()
  const use = ({ p, places }) => {
    gl.useProgram(p)
    const set = (name, how, a, b, c) => { if (places[name]) gl[how](places[name], a, b, c) }
    set('u_view', 'uniformMatrix4fv', false, view); set('u_sun', 'uniformMatrix4fv', false, sunView); set('u_eye', 'uniform3f', viewer[0], viewer[1], viewer[2]); set('u_light', 'uniform3f', sun[0], sun[1], sun[2])
    set('u_time', 'uniform1f', clock); set('u_reveal', 'uniform1f', still ? 1 : smooth(clamp((clock - revealAt) / .8, 0, 1))); set('u_extent', 'uniform1f', extent)
    set('u_noise', 'uniform1i', 0); set('u_maskOld', 'uniform1i', 1); set('u_maskNew', 'uniform1i', 2); set('u_hexes', 'uniform1i', 3); set('u_shadow', 'uniform1i', 4); set('u_river', 'uniform1i', 5)
    set('u_colours', 'uniform3fv', palette); set('u_radius', 'uniform1f', radius); set('u_target', 'uniform3f', camera.x, 0, camera.z); set('u_grid', 'uniform1f', clamp(1.5 - camera.away / 16, .12, .42))
  }
  const tiny = { tuft: 17, meadow: 30, flower: 20, stones: 26, grain: 22, lamp: 20, barrels: 22, bird: 26 }
  const ground = (all) => {
    gl.bindVertexArray(groundArray)
    for (let b = 0, from = -1; b <= inView.length; b++) {
      const open = b < inView.length && (all || inView[b])
      if (open && from < 0) from = runs[b]
      if (!open && from >= 0) { if (runs[b] > from) { gl.drawElements(gl.TRIANGLES, runs[b] - from, gl.UNSIGNED_INT, from * 4); stats.triangles += (runs[b] - from) / 3 } from = -1 }
    }
  }
  const draw = (k, form, first, count) => { gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); aimSlots(first); gl.drawArraysInstanced(gl.TRIANGLES, 0, form.vertices, count); stats.triangles += form.vertices / 3 * count }
  const things = (shadows) => {
    for (const name in kinds) {
      const k = kinds[name], detail = quality < .8 ? .8 : 1
      if (name === 'shade' || name === 'plume' || !(shadows ? k.still : k.still + k.moving && camera.away < (tiny[name] ?? 99) * detail)) continue
      const form = formOf(name, camera.away > farAway * detail)
      if (!form) continue
      gl.bindVertexArray(form.array)
      if (shadows) { draw(k, form, 0, k.still); continue }
      for (const starts of k.starts) for (let b = 0, from = -1; b <= inView.length; b++) {
        const open = b < inView.length && inView[b]
        if (open && from < 0) from = starts[b]
        if (!open && from >= 0) { if (starts[b] > from) draw(k, form, from, starts[b] - from); from = -1 }
      }
    }
  }

  let mistArray, timer, query = null, frames = 0, samples = 0, heavy = false
  let shadowsOwed = false
  const stats = { gpuMs: null, cpuMs: 0, frames: 0, triangles: 0, quality: 1, error: 0 }
  const measure = () => {
    if (!timer || !query || !gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) return
    if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) {
      const ms = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
      stats.gpuMs = stats.gpuMs === null || ++samples < 3 ? ms : stats.gpuMs * .7 + ms * .3
      heavy = stats.gpuMs > budgetMs
    }
    gl.deleteQuery(query); query = null
  }
  let late = 0, onTime = 0, changedAt = 0, raisedAt = -1e9, patienceMs = 4000
  const adapt = (step, now) => {
    if (step > lateMs) late++; else onTime++
    if (late + onTime < 30) return
    if ((late > 6 || heavy) && now - changedAt > 1000 && quality > .6) {
      if (now - raisedAt < 8000) patienceMs = Math.min(64000, patienceMs * 2)
      quality = Math.max(.6, quality * .9); changedAt = now; samples = 0; stats.gpuMs = null; heavy = false
    } else if (late < 2 && quality < 1 && now - changedAt > patienceMs && !(stats.gpuMs > budgetMs * .65)) {
      quality = Math.min(1, quality * 1.07); changedAt = raisedAt = now; samples = 0; stats.gpuMs = null
    }
    stats.quality = quality
    late = onTime = 0
  }

  const render = () => {
    const begun = performance.now()
    aim(); measure(); cull()
    spent = 0; allowed = stats.frames ? 8 : 30; owed = false
    const timed = timer && !query && ++frames % 20 === 0
    if (timed) { query = gl.createQuery(); gl.beginQuery(timer.TIME_ELAPSED_EXT, query) }
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND)
    if (sceneChanged) {
      sceneChanged = false
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame); gl.viewport(0, 0, shadowSize, shadowSize); gl.clear(gl.DEPTH_BUFFER_BIT)
      use(programs.terrainDepth); ground(true); use(programs.modelDepth); things(true)
      shadowsOwed ||= owed
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, shadowMap)
    }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(.77, .81, .85, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    stats.triangles = 0
    use(programs.model); things(false)
    use(programs.terrain); ground()
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false)
    const s = kinds.shade, soft = s.moving && formOf('shade', false); if (soft) { use(programs.shade); gl.bindVertexArray(soft.array); draw(s, soft, 0, s.moving) }
    const p = kinds.plume, puff = p.still && formOf('plume', false); if (puff) { use(programs.plume); gl.bindVertexArray(puff.array); draw(p, puff, 0, p.still) }
    use(programs.mist); gl.bindVertexArray(mistArray); gl.drawArrays(gl.TRIANGLES, 0, 6)
    gl.depthMask(true); gl.bindVertexArray(null)
    if (timed) gl.endQuery(timer.TIME_ELAPSED_EXT)
    if (!owed && shadowsOwed) { shadowsOwed = false; sceneChanged = owed = true }
    else if (!owed && !unlaid.size && !bare.size) { const name = Object.keys(kinds).find((n) => !kinds[n].close && kinds[n].still + kinds[n].moving); if (name) { allowed = 1e9; formOf(name, false) } }
    if (!stats.frames++) document.getElementById('splash')?.remove(); stats.cpuMs = stats.cpuMs * .9 + (performance.now() - begun) * .1
  }
  let programs, masks, shadowMap, shadowFrame, groundBuffer, groundArray
  const kinds = {}
  const allocate = () => {
    programs = Object.fromEntries(Object.entries(shaders).map(([name, source]) => [name, program(source)]).map(([name, finish]) => [name, finish()]))
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    texture(0, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, noiseSize, noiseSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseData); gl.generateMipmap(gl.TEXTURE_2D)
    const sharper = gl.getExtension('EXT_texture_filter_anisotropic')
    if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, phone ? 2 : 4)
    masks = [1, 2].map((u) => texture(u, gl.LINEAR, gl.CLAMP_TO_EDGE))
    masks.forEach((mask, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, mask); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, maskSize, maskSize, 0, gl.RG, gl.UNSIGNED_BYTE, softMask) })
    painted = null
    texture(3, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8UI, hexSize, hexSize, 0, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, hexData)
    shadowMap = texture(4, gl.LINEAR, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, shadowSize, shadowSize, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
    shadowFrame = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    groundBuffer = buffer(hexes * patch * 24, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); groundArray = gl.createVertexArray()
    gl.bindVertexArray(groundArray); gl.bindBuffer(gl.ARRAY_BUFFER, groundBuffer)
    attribute(0, 3, gl.FLOAT, false, 24, 0); attribute(1, 4, gl.BYTE, true, 24, 12); attribute(2, 4, gl.UNSIGNED_BYTE, true, 24, 16); attribute(3, 4, gl.UNSIGNED_BYTE, true, 24, 20)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW); gl.bindVertexArray(null)
    texture(5, gl.LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, riverSize, riverSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, riverData)
    digRivers()
    for (const name in models) {
      const k = kinds[name] ??= { still: 0, moving: 0, starts: [new Uint32Array(blocks * blocks + 1), new Uint32Array(blocks * blocks + 1)] }
      k.close = k.far = null; k.instances = gl.createBuffer()
      if (k.raw) { gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); gl.bufferData(gl.ARRAY_BUFFER, k.raw, gl.DYNAMIC_DRAW) }
    }
    mistArray = gl.createVertexArray()
    buffer(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1])); gl.bindVertexArray(mistArray); attribute(0, 2, gl.FLOAT, false, 8, 0); gl.bindVertexArray(null)
    timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'); query = null
  }
  allocate()

  let spent = 0, allowed = 30, owed = false
  const formOf = (name, distant) => {
    const k = kinds[name], slot = distant ? 'far' : 'close'
    if (k[slot]) return k[slot]
    if (spent > allowed) { owed = true; return null }
    const begun = performance.now(), mesh = distant ? models[name].far : models[name]
    if (mesh) {
      const array = gl.createVertexArray(), geometry = buffer(mesh.bytes)
      gl.bindVertexArray(array); gl.bindBuffer(gl.ARRAY_BUFFER, geometry)
      attribute(0, 4, gl.FLOAT, false, stride, 0); attribute(1, 4, gl.BYTE, true, stride, 16); attribute(2, 4, gl.UNSIGNED_BYTE, true, stride, 20)
      gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); aimSlots(0)
      gl.bindVertexArray(null)
      k[slot] = { array, vertices: mesh.count }
    } else k[slot] = formOf(name, false)
    spent += performance.now() - begun
    return k[slot]
  }

  const seenView = new Float32Array(16), axes = Object.keys(camera)
  let seenWidth = 0, prior = 0, quick = false
  const tick = (now) => {
    if (stopped) return
    requestAnimationFrame(tick)
    const step = now - prior; prior = now
    if (quick && step < 200) adapt(step, now)
    quick = false
    let moving = false
    for (const k of axes) moving ||= Math.abs(goal[k] - camera[k]) > .002
    const fast = moving || clock - walked < walkFor, active = now - used < (document.hasFocus() ? restAfter : burst), loading = unlaid.size + bare.size > many
    const gap = fast && active ? fastGap : loading || owed ? frameGap : !active ? idleGap : clock - stirred < stirFor ? frameGap : calmGap
    if (document.hidden || gl.isContextLost() || now - last < gap || (still && !awake)) return
    const passed = Math.min(.1, (now - last) / 1000); last = now
    clock += still ? 0 : passed
    let busy = false
    for (const k of axes) { const gap = goal[k] - camera[k]; if (Math.abs(gap) > .002) { camera[k] += gap * (still ? 1 : 1 - Math.exp(-passed * 11)); busy = true } else camera[k] = goal[k] }
    if (unlaid.size || bare.size || dirty.size) {
      settle(loading ? 22 : 6)
      stats.pending = unlaid.size + bare.size + dirty.size
      busy = true
    }
    render()
    awake = busy || owed
    quick = fast && active && !loading
    let changed = seenWidth !== canvas.clientWidth
    for (let i = 0; i < 16; i++) changed ||= seenView[i] !== view[i]
    if (changed) { seenView.set(view); seenWidth = canvas.clientWidth; onView() }
  }
  let used = performance.now()
  const wake = () => { awake = true; used = performance.now() }
  const listening = new AbortController()
  for (const type of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'focus', 'visibilitychange']) addEventListener(type, wake, { capture: true, passive: true, signal: listening.signal })
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: listening.signal })
  canvas.addEventListener('webglcontextrestored', () => {
    allocate()
    for (let h = 0; h < hexes; h++) if (tiles[h]) unlaid.add(h)
    seenFrom = null; sceneChanged = true
    wake()
  }, { signal: listening.signal })
  requestAnimationFrame(tick)

  return {
    update, recolour, mark, wake, stats, hexes, X, Z,
    pick: (px, py) => hexAt(...groundUnder(px, py)),
    place: (h, up = 0) => project(X[h], (tiles[h] ? (Number.isNaN(tops[h]) ? tops[h] = Math.max(0, heightOf(X[h], Z[h])) : tops[h]) : 0) + up, Z[h]),
    focus: (h, away = goal.away) => { goal.x = X[h]; goal.z = Z[h]; goal.away = away; wake() },
    jump: (h, away) => { Object.assign(goal, { x: X[h], z: Z[h], away }); Object.assign(camera, goal); wake() },
    pan: (dx, dy) => { const scale = goal.away * .62 / canvas.clientHeight, c = Math.cos(goal.turn), s = Math.sin(goal.turn), a = -dx * scale, b = -dy * scale / Math.sin(goal.tilt), limit = extent * .8; goal.x = clamp(goal.x + a * c + b * s, -limit, limit); goal.z = clamp(goal.z - a * s + b * c, -limit, limit); wake() },
    zoom: (factor) => { goal.away = clamp(goal.away * factor, 4, 34); goal.tilt = clamp(.62 + (goal.away - 4) * .03, .62, 1.12); wake() },
    spin: (angle) => { goal.turn += angle; wake() },
    memory: () => ({ groundKb: Math.round((hexes * patch * 24 + triangles.byteLength) / 1024), modelsKb: Math.round(Object.values(kinds).reduce((n, k) => n + (k.close?.vertices ?? 0) + (k.far && k.far !== k.close ? k.far.vertices : 0), 0) * stride / 1024), instances: Object.values(kinds).reduce((n, k) => n + k.still + k.moving, 0), instancesKb: Math.round(Object.values(kinds).reduce((n, k) => n + (k.still + k.moving) * slotFloats * 4, 0) / 1024), triangles: triangles.length / 3 + Object.values(kinds).reduce((n, k) => n + (k.still + k.moving) * (k.close?.vertices ?? 0) / 3, 0), drawn: stats.triangles, shadowKb: shadowSize * shadowSize * 4 / 1024 }),
    stop: () => { stopped = true; listening.abort(); gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
