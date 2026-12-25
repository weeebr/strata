import { models, squads, stride } from './models.js'
import * as shaders from './shaders.js'
import { offsetOnHex } from './placing.js'
import { meshes } from './forms.js'

const root3 = Math.sqrt(3), detail = 6, patch = 3 * detail * (detail + 1) + 1, fastGap = 10, frameGap = 31, calmGap = 48, lateMs = 25, stirFor = 4, idleGap = 500, restAfter = 60000, burst = 2000, budgetMs = 10, slotFloats = 13, blocks = 7, farAway = 15, midAway = 7.5, many = 40
const sides = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]
const ocean = 0, coast = 1, lake = 2, grassland = 3, plains = 4, desert = 5, tundra = 6, snow = 7, mountains = 8
const forest = 1, rainforest = 2, marsh = 3, oasis = 4
const animals = { Cattle: 'cow', Sheep: 'sheep', Deer: 'deer', Horses: 'horse', Furs: 'fox', Ivory: 'elephant' }
const twins = { cow: 'cowPied', horse: 'horseGrey', deer: 'doe' }
const fruit = { Grapes: 'vine', Spices: 'spice', Cotton: 'cotton', Bananas: 'bush', Citrus: 'citrus', Cocoa: 'cocoaTree', Coffee: 'coffeeBush', Dyes: 'flower', Honey: 'flower', Incense: 'incenseTree', Olives: 'olive', Silk: 'mulberry', Sugar: 'cane', Tea: 'teaRows', Tobacco: 'tobaccoPlant', Truffles: 'bush', Maize: 'maize', Rice: 'rice' }
const ores = { Iron: 'ironRock', 'Gold ore': 'goldRock', Silver: 'ironRock', Copper: 'copperRock', Amber: 'amberLumps', Diamonds: 'diamonds', Jade: 'jade', Marble: 'marbleBlocks', Gypsum: 'gypsum', Mercury: 'mercuryPool', Salt: 'saltPiles', Niter: 'niter', Coal: 'coalHeap', Oil: 'oilSeep', Aluminium: 'bauxite', Uranium: 'uraniumRock' }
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
  // UI searches break ties by hex ID. Terrain and overlays need direction order.
  const adjacent = near.map(row => row.filter(h => h >= 0).sort((a, b) => a - b))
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
  let natural = new Map()
  const near01 = (v) => clamp(v, 0, 1), cone = (dx, dz, reach) => Math.max(0, 1 - Math.hypot(dx, dz) / reach)
  const massif = {
    'Mount Everest': (dx, dz, y) => y + 1.05 * cone(dx, dz, .95) ** 1.5 + .34 * cone(dx + .46, dz - .2, .42) + .28 * cone(dx - .48, dz - .08, .4),
    'Mount Kilimanjaro': (dx, dz, y) => { const w = near01((1 - Math.hypot(dx, dz)) / .35); return y * (1 - w * .8) + w * (.58 + Math.min(.82 * cone(dx, dz, .98), .58) - .3 * cone(dx, dz, .34)) },
    Matterhorn: (dx, dz, y) => { const lean = .2 * cone(dx, dz, .7) ** 2, across = (dx - lean) * .9 + dz * .35, along = dz * .9 - (dx - lean) * .35, p = Math.max(0, 1 - (Math.abs(across) * (across > 0 ? 1.7 : .85) + Math.abs(along) * (along > 0 ? .8 : 1.35)) / .92), w = near01((.95 - Math.hypot(dx, dz)) / .35); return y * (1 - w * .85) + w * .5 + 1.7 * p ** 1.5 },
    'Torres del Paine': (dx, dz, y) => { const w = near01((1 - Math.hypot(dx, dz)) / .3); return y * (1 - w * .7) + w * .5 + Math.max(1.0 * cone(dx + .34, dz + .06, .27) ** .6, 1.3 * cone(dx, dz + .16, .29) ** .6, .9 * cone(dx - .33, dz - .01, .25) ** .6) },
    Yosemite: (dx, dz, y) => { const side = Math.abs(dx + .12 * Math.sin(dz * 3.2)), w = near01((1.02 - Math.hypot(dx, dz)) / .25), wall = near01((side - .24) / .13); return y * (1 - w) + w * (.3 + wall * (dx < 0 ? 1.0 : .72) + .34 * cone(dx - .5, dz + .2, .3) ** .5 + (noise(dx * 7, dz * 7) - .5) * .12 * wall) },
    'Crater Lake': (dx, dz, y) => { const r = Math.hypot(dx, dz), w = near01((.62 - r) / .14); return y * (1 - w) + w * .42 + .32 * Math.exp(-(((r - .58) / .15) ** 2)) * (.7 + .6 * noise(dx * 5, dz * 5)) },
    'Piopiotahi': (dx, dz, y) => { const side = Math.abs(dx + .1 * Math.sin(dz * 2.6)), reach = near01((1.05 - Math.hypot(dx, dz)) / .25), w = near01((.36 - side) / .12) * reach; return y * (1 - w) + w * .1 + .7 * Math.max(0, 1 - Math.abs(side - .5) / .26) * reach },
  }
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
    if (natural.size) for (const [t] of found) { const form = massif[natural.get(t.hex)]; if (form) y = form(x - X[t.hex], z - Z[t.hex], y) }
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
  let hexDirty = false, priorFlags = new Map()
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
  const climates = []
  const climate = (h) => climates[h] ??= zone(h)
  const zone = (h) => {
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
  let tracks = [], paved = ''
  const digRivers = (x0 = 0, z0 = 0, x1 = riverSize - 1, z1 = riverSize - 1) => {
    for (let j = z0; j <= z1; j++) for (let i = x0, k = j * riverSize + x0; i <= x1; i++, k++) { banks[k] = .3; riverData[k * 4 + 1] = riverData[k * 4 + 2] = 128; riverData[k * 4 + 3] = 255 }
    for (const lines of courses) for (const { points } of lines ?? []) for (let s = 1; s < points.length; s++) {
      const [ax, az, aw] = points[s - 1], [bx, bz, bw] = points[s], dx = bx - ax, dz = bz - az, long = dx * dx + dz * dz || 1e-6, way = Math.sqrt(long), reach = .3 + bw
      for (let j = Math.max(z0, cell(Math.min(az, bz) - reach)), end = Math.min(z1, cell(Math.max(az, bz) + reach)); j <= end; j++) for (let i = Math.max(x0, cell(Math.min(ax, bx) - reach)), stop = Math.min(x1, cell(Math.max(ax, bx) + reach)); i <= stop; i++) {
        const x = (i + .5) * texel - extent, z = (j + .5) * texel - extent, u = clamp(((x - ax) * dx + (z - az) * dz) / long, 0, 1), ox = x - ax - dx * u, oz = z - az - dz * u, d = Math.sqrt(ox * ox + oz * oz) - aw - (bw - aw) * u, k = j * riverSize + i
        if (d < banks[k]) { banks[k] = d; riverData[k * 4 + 1] = 128 + dx / way * 127; riverData[k * 4 + 2] = 128 + dz / way * 127 }
      }
    }
    for (const [ax, az, bx, bz] of tracks) {
      const dx = bx - ax, dz = bz - az, long = dx * dx + dz * dz || 1e-6
      for (let j = Math.max(z0, cell(Math.min(az, bz) - .4)), end = Math.min(z1, cell(Math.max(az, bz) + .4)); j <= end; j++) for (let i = Math.max(x0, cell(Math.min(ax, bx) - .4)), stop = Math.min(x1, cell(Math.max(ax, bx) + .4)); i <= stop; i++) {
        const x = (i + .5) * texel - extent, z = (j + .5) * texel - extent, u = clamp(((x - ax) * dx + (z - az) * dz) / long, 0, 1), k = (j * riverSize + i) * 4 + 3
        riverData[k] = Math.min(riverData[k], Math.hypot(x - ax - dx * u, z - az - dz * u) / .4 * 255)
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

  const ages = [['Library', 'Market', 'Temple', 'Aqueduct', 'Colosseum', 'Great Library'], ['University', 'Bank', 'Workshop', 'Oxford University', 'Taj Mahal'], ['Factory', 'Public School', 'Eiffel Tower', 'Zoo', 'Ferris Wheel', 'Water Park'], ['Research Lab', 'Broadcast Centre', 'Aerodrome', 'Refinery', 'Seaport', 'Food Market', 'Power Plant', 'Moon Landing', 'Data Centre', 'Nuclear Plant', 'Network Hub', 'AI Institute', 'Arcology', 'Airfield', 'War College', 'Laser Defence', 'Fusion Plant', 'Floating Farm', 'Cell Works', 'Cybernetics Lab', 'Forecasting Office', 'Hangar', 'Airport', 'Shopping Mall', 'Aquatics Center', 'Hydroelectric Dam']]
  const age = (city) => { const names = city.built.map((b) => rules.buildings[b].name); return 1 + ages.findLastIndex((group) => group.some((name) => names.includes(name))) }
  const grade = (city) => city.people < 3 ? 0 : city.people < 7 ? 1 : city.people < 13 ? 2 : 3

  const scenery = new Array(hexes).fill(null), dirty = new Set()
  let troops = new Map(), cityAt = new Map(), crowd = new Map(), army = [], play = null, drifting = null, markedAt = -9, markedKey = '', markedHex = 0, held = null, shakeAt = 0
  const flying = new Set(), busy = new Set()
  const mounts = new Set(['fighter', 'propBomber', 'sakaArcher', 'mamluk', 'mandekalu', 'roughRider', 'mountie', 'wingedHussar', 'huszar', 'malonRaider', 'warElephant', 'batteringRam', 'siegeTower', 'hwacha', 'cossack', 'warCart', 'supplyTruck', 'ambulance', 'aaGun', 'samTruck', 'balloon', 'drone', 'horseman', 'knight', 'cavalry', 'horseArcher', 'wagon', 'chariot', 'catapult', 'cannon', 'tank', 'galley', 'courser', 'cuirassier', 'llanero', 'trebuchet', 'bombard', 'machineGun', 'howitzer', 'helicopter', 'carrier', 'rocketTruck', 'bomber', 'robot', 'caravel', 'steamer'])
  const clutter = new Set(['oak', 'linden', 'elm', 'birch', 'fir', 'spruce', 'scots', 'snowFir', 'snowSpruce', 'jungle', 'kapok', 'palm', 'bush', 'reeds', 'tuft', 'meadow', 'flower', 'stones', 'rock', 'drift', 'cactus', 'grain'])
  const sacked = new Set()
  let razed = new Set(), kin = [], minors = new Map()
  let sieged = new Map()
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
    const foe = sieged.get(h)
    if (foe && t.visible) {
      const away = Math.atan2(Z[h] - foe[1], X[h] - foe[0])
      for (const [turn, reach, size] of [[-.75, .66, 1.7], [0, .74, 2.1], [.75, .66, 1.7]]) { const x = X[h] + Math.cos(away + turn) * reach, z = Z[h] + Math.sin(away + turn) * reach; if (stream(h, x, z) > .12) put('warTent', x, z, size, -(away + turn)) }
      put('fire', X[h] + Math.cos(away + .4) * .42, Z[h] + Math.sin(away + .4) * .42, 1.6)
    }
    const resource = t.resource >= 0 ? rules.resources[t.resource].name : '', work = t.improvement >= 0 && !razed.has(h) ? rules.improvements[t.improvement].name : ''
    if (razed.has(h) && !cityAt.has(h)) {
      put('scorch', X[h], Z[h], 1.2, roll(0, 71) * 6)
      for (let k = 0; k < 3; k++) { const [x, z] = spot(k, 72, .45); put(k ? 'ruin' : 'fire', x, z, k ? .9 : 1.6, k * 2); for (let j = 0; !k && j < 5; j++) put('plume', x, z, 3 - j * .25, 0, { y: heightOf(x, z) + .2 + j * .09, phase: j / 5 }) }
    }
    const wet = t.terrain <= lake, city = cityAt.get(h)
    const heading = Math.floor(roll(0, 50) * 6) * Math.PI / 3, along = (x, z) => [X[h] + Math.cos(heading) * x + Math.sin(heading) * z, Z[h] - Math.sin(heading) * x + Math.cos(heading) * z]
    if (wet) {
      if (resource === 'Whales') { put('whale', X[h], Z[h], 1, 0, { mode: 5, range: .16, y: -.02 }); put('whale', X[h] - .3, Z[h] + .22, .95, roll(0, 24) * 6, { mode: 8, y: -.025 }) }
      if (resource === 'Fish' || resource === 'Crabs' || resource === 'Pearls' || resource === 'Turtles') { for (let i = 0; i < 7; i++) { const [x, z] = spot(i, 20, .55); put('fish', x, z, 1.7, 0, { mode: 5, range: .2, y: -.01 }) } for (let i = 0; i < 3; i++) { const [x, z] = spot(i, 23, .5); put('splash', x, z, 1 + i * .25, i, { y: .006 }) } if (resource !== 'Fish') for (let i = 0; i < 4; i++) { const [x, z] = spot(i, 24, .5); put({ Crabs: 'crab', Pearls: 'oyster', Turtles: 'turtle' }[resource], x, z, resource === 'Crabs' ? 1.2 : 1.5, roll(i, 25) * 6, { y: .012, mode: 3, range: .12 }) } }
      if (work === 'Fishing Boats') for (const [dx, dz, turn, size] of [[-.34, .18, .5, 1], [.3, -.22, -2.2, .85], [.16, .36, 2.6, .75]]) { put('boat', X[h] + dx, Z[h] + dz, size, heading + turn, { mode: 8, y: .01, tint: ink(t.owner) }); put('logs', X[h] + dx * .45, Z[h] + dz * .45, .5, turn) }
      else if (t.owner >= 0 && t.terrain === coast && !resource && roll(0, 21) < .34) put('boat', X[h], Z[h], 1.25, 0, { mode: 3, range: .3, y: .01 })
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
      const special = [['Monument', 'obelisk'], ['Granary', 'storehouse'], ['Library', 'hall'], ['Market', 'market'], ['Water Mill', 'watermill'], ['Tlachtli', 'ballcourt'], ['Workshop', 'workshop'], ['University', 'college'], ['Factory', 'works'], ['Power Plant', 'powerPlant'], ['Barracks', 'barracks'], ['Aqueduct', 'aqueduct'], ['Bank', 'bank'], ['Public School', 'school'], ['Shrine', 'shrine'], ['Stable', 'stable'], ['Armory', 'armory'], ['Military Academy', 'academy'], ['Customs House', 'customsHouse'], ['Stock Exchange', 'exchange'], ['Pumping Works', 'waterTower'], ['Sewer', 'outfall'], ['Research Lab', 'lab'], ['Aerodrome', 'hangar'], ['Refinery', 'refinery'], ['Food Market', 'foodMarket'], ['Broadcast Centre', 'mast'], ['Airfield', 'airfield'], ['War College', 'warCollege'], ['Data Centre', 'dataCentre'], ['Nuclear Plant', 'nuclear'], ['Network Hub', 'networkHub'], ['Laser Defence', 'laser'], ['Fusion Plant', 'fusion'], ['Floating Farm', 'floatingFarm'], ['AI Institute', 'aiInstitute'], ['Cell Works', 'cellWorks'], ['Cybernetics Lab', 'cyberLab'], ['Arcology', 'arcology'], ['Forecasting Office', 'forecast'], ['Arena', 'fightHall'], ['Amphitheater', 'odeon'], ['Museum of Art', 'museum'], ['Stadium', 'stadium'], ['Archaeological Museum', 'archaeology'], ['Zoo', 'zoo'], ['Hangar', 'flightShed'], ['Airport', 'airport'], ['Shopping Mall', 'mall'], ['Water Park', 'slides'], ['Ferris Wheel', 'ferris'], ['Aquatics Center', 'pools'], ['Hydroelectric Dam', 'dam']].filter(([name]) => has(name))
      if (has('Temple')) special.push(['Temple', 'temple'])
      const own = { Rome: ['Aqueduct', 'bath'], Greece: ['Monument', 'acropolis'], Mongolia: ['Stable', 'ordu'], Norway: ['Temple', 'staveChurch'], Ottomans: ['Bank', 'bazaar'] }[kin[city.owner]]
      for (const entry of special) if (entry[0] === own?.[0]) entry[1] = own[1]
      const sites = [[.44, 1], [.44, 5], [.44, 7], [.44, 11], [.44, 9], [.55, 0], [.55, 6], [.55, 8], [.55, 10], [.55, 2], [.55, 4], [.69, 7], [.69, 11], [.69, 9], [.69, 1], [.69, 5]], site = (kind, i, scale) => build(kind, sites[i % sites.length][0], sites[i % sites.length][1] * Math.PI / 6, scale)
      const wonders = city.built.map((b) => rules.buildings[b]).filter((b) => b.wonder).map((b) => ({ Stonehenge: 'ring', 'Great Pyramid': 'pyramid', 'Great Library': 'library', 'Hanging Gardens': 'gardens', Colosseum: 'arena', 'Great Wall': 'rampart', 'Oxford University': 'oxford', 'Taj Mahal': 'dome', 'Eiffel Tower': 'spire', 'Moon Landing': 'rocket', 'Great Lighthouse': 'pharos', Colossus: 'colossus', Petra: 'petra', 'Hagia Sophia': 'sophia', 'Potala Palace': 'potala', 'Forbidden City': 'forbidden', 'Big Ben': 'bigBen', 'Golden Gate Bridge': 'goldenGate', 'Satellite Launch': 'satellite', Biosphere: 'biosphere', 'Mars Colony': 'marsColony', 'Deep Space Array': 'spaceArray', 'Monument to Tomorrow': 'tomorrow', Etemenanki: 'ziggurat', 'Great Bath': 'greatBath', 'Temple of Artemis': 'artemis', Oracle: 'oracle', Apadana: 'apadana', 'Mausoleum at Halicarnassus': 'mausoleum', 'Jebel Barkal': 'barkal', 'Machu Picchu': 'machu', Hermitage: 'hermitage', 'Estadio do Maracana': 'maracana', 'Terracotta Army': 'terracotta', Alhambra: 'alhambra', 'Chichen Itza': 'chichen', 'Mont St Michel': 'montStMichel', 'Huey Teocalli': 'teocalli', 'Angkor Wat': 'angkor', 'Great Zimbabwe': 'zimbabwe', 'Ruhr Valley': 'ruhr', 'Bolshoi Theatre': 'bolshoi', 'Broadway': 'broadway', 'Cristo Redentor': 'redentor', 'Sydney Opera House': 'opera', 'Kotoku-in': 'buddha', 'Meenakshi Temple': 'gopuram', 'University of Sankore': 'sankore', 'Kilwa Kisiwani': 'kilwa', 'Casa de Contratacion': 'contratacion', "St. Basil's Cathedral": 'basil', 'Torre de Belem': 'belem', 'Orszaghaz': 'orszaghaz', 'Statue of Liberty': 'liberty', 'Amundsen-Scott Research Station': 'amundsen' })[b.name]).filter(Boolean)
      const tall = ['zimbabwe', 'ruhr', 'bolshoi', 'broadway', 'redentor', 'opera', 'buddha', 'gopuram', 'sankore', 'kilwa', 'contratacion', 'basil', 'belem', 'orszaghaz', 'liberty', 'amundsen', 'angkor', 'chichen', 'montStMichel', 'teocalli', 'hermitage', 'maracana', 'alhambra', 'terracotta', 'ziggurat', 'machu', 'mausoleum', 'apadana', 'barkal', 'artemis', 'oracle', 'greatBath', 'spire', 'tomorrow', 'rocket', 'satellite', 'spaceArray', 'marsColony', 'biosphere', 'bigBen', 'dome', 'potala', 'sophia', 'pharos', 'colossus', 'oxford', 'college', 'library', 'forbidden', 'goldenGate', 'pyramid', 'petra', 'rampart', 'gardens', 'arena', 'ring'], grand = wonders.length > 3
      wonders.sort((p, q) => tall.indexOf(p) - tall.indexOf(q))
      if (grand) wonders.forEach((kind, i) => build(kind, i < 10 ? .57 : .8, (9 + [0, -1, 1, -2, 2, -3, 3, -4, 4, 5][i % 10] * 1.12) * Math.PI / 6, wonders.length > 7 ? .84 : .95))
      const minor = special.filter(([, kind], i) => special.findIndex((other) => other[1] === kind) === i && !(grand && (kind === 'obelisk' || kind === 'hall')))
      if (grand) minor.slice(-11).forEach(([, kind], i) => build(kind, .7, (9 + [.55, -.55, 1.7, -1.7, 2.8, -2.8, 3.9, -3.9, 5, -5, 0][i % 11]) * Math.PI / 6, .46))
      else { const shown = minor.slice(wonders.length - 16); shown.forEach(([, kind], i) => site(kind, i, kind === own?.[1] ? 1.05 : size ? .72 : .55)); wonders.forEach((kind, i) => site(kind, shown.length + i, 1)) }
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
        for (const [kind, turn, list] of [[has('Seaport') ? 'dockCrane' : 'quay', .36, ['Harbour', 'Seaport']], ['shipway', -.36, ['Slipway', 'Shipyard', 'Admiralty']]]) if (list.some(has)) { const a = water[0] * Math.PI / 3 + turn, x = X[h] + Math.cos(a) * .74, z = Z[h] + Math.sin(a) * .74; put(kind, x, z, 1.15, Math.atan2(Math.cos(a), Math.sin(a)), { y: .01 }); taken.push([x, z, .1]) }
      }
      const styles = [['hut', 'roundhouse', 'longhouse', 'cottage', 'hut'], ['villa', 'court', 'wing', 'townhouse', 'villa'], ['timber', 'gabled', 'narrow', 'timber', 'wing'], ['tenement', 'flats', 'brickhouse', 'narrow', 'flats'], ['tower', 'slab', 'office', 'flats', 'office']][era]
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
        const far = d + (roll(i, 36) - .5) * .08, x = X[h] + Math.cos(a) * far, z = Z[h] + Math.sin(a) * far
        if (d < (Math.sin(a) < .25 ? .24 : .34) || street(x, z) || !free(x, z, .056) || spoke(x, z) < .075) continue
        const toward = lane === null ? [-Math.cos(a), -Math.sin(a)] : [Math.cos(lane) * d * Math.cos(a - lane) - Math.cos(a) * d, Math.sin(lane) * d * Math.cos(a - lane) - Math.sin(a) * d]
        const kind = size || era > 1 ? styles[(Math.floor(roll(i, 31) * 2) + n) % styles.length] : ['hut', 'roundhouse', 'hut'][n % 3]
        put(burnt && n % 3 ? 'ruin' : kind === 'tenement' && d > .5 ? 'brickhouse' : kind === 'tower' && d > .5 ? 'slab' : kind, x, z, (size ? d < .42 ? 1.12 : .95 : .93) + roll(i, 32) * .2, Math.atan2(toward[0], toward[1]) + (roll(i, 37) - .5) * .5, { tint }); taken.push([x, z, .05]); n++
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
      if (has('Walls')) for (let d = 0; d < 6; d++) { const a = d * Math.PI / 3, c = a + Math.PI / 6; put(d % 2 ? 'wall' : 'gate', X[h] + Math.cos(a) * .76, Z[h] + Math.sin(a) * .76, has('Renaissance Walls') ? 1.76 : has('Medieval Walls') ? 1.74 : 1.72, -a + Math.PI / 2, { tint }); put(has('Renaissance Walls') ? 'bastion' : 'turret', X[h] + Math.cos(c) * .87, Z[h] + Math.sin(c) * .87, (city.capital ? 1.15 : 1) * (has('Renaissance Walls') ? 1.2 : has('Medieval Walls') ? 1.1 : 1), has('Renaissance Walls') ? -c + Math.PI / 2 : 0, { tint }) }
      if (!size) { put('fire', X[h] + .14, Z[h] + .08, .8); put('logs', X[h] - .2, Z[h] - .12, .6, 1) }
      if (city.health < rules.tuning.cityHealth * .85) for (let k = 0; k < 4; k++) { const [x, z] = spot(k, 37, .5); put('fire', x, z, 1.5); for (let j = 0; k < 2 && j < 5; j++) put('plume', x, z, 2.6 - j * .2, 0, { y: heightOf(x, z) + .22 + j * .1, phase: j / 5 + k * .43 }) }
      if (burnt) for (let k = 0; k < 7; k++) { const a = k * 2.4, d = k ? .2 + (k % 3) * .14 : 0, x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d; put('fire', x, z, 1.7); for (let j = 0; k < 4 && j < 5; j++) put('plume', x, z, 2.5 - j * .2, 0, { y: heightOf(x, z) + .2 + j * .06, phase: j / 5 + k * .07 }) }
      for (const side of city.capital ? [-1, 1] : [-1]) { const x = X[h] + side * .2, z = Z[h] + .2; put('banner', x, z, city.capital ? 1.3 + size * .2 : .8 + size * .2, 0, { tint, mode: 2, from: [x, 0, z, -9] }) }
      for (const flag of out.get('banner')) flag[10] = flag[1]
      for (let k = 0; k < Math.min(7, 2 + city.people / 3); k++) { const a = k * Math.PI / 3 + roll(k, 38), d = .2 + roll(k, 39) * .18; roam(k % 5 === 4 ? 'dog' : 'walker', X[h] + Math.cos(a) * d, Z[h] + Math.sin(a) * d, .55, .12) }
      return out
    }
    const trees = (kinds, count, reach = .92, scale = 1) => { for (let i = 0; i < count; i++) { const a = i * 2.39996 + roll(0, 40) * 6, d = reach * Math.sqrt((i + .4) / count), x = X[h] + Math.cos(a) * d + (roll(i, 41) - .5) * .3, z = Z[h] + Math.sin(a) * d + (roll(i, 42) - .5) * .3; if (stream(h, x, z) > .13 && heightOf(x, z) > .03 && !(resource === 'Spices' && d < .6) && !((resource === 'Furs' || resource === 'Deer') && d < .48)) put(kinds[Math.floor(roll(i, 43) * kinds.length)], x, z, scale * (.7 + roll(i, 44) * .9), roll(i, 45) * 6) } }
    for (const { points, spring } of courses[h] ?? []) if (spring) for (let i = 0; i < 5; i++) { const a = i * 1.45 + roll(i, 48); put('rock', points[0][0] + Math.cos(a) * .09, points[0][1] + Math.sin(a) * .09, .55 + roll(i, 49) * .35, a) }
    const marvel = { 'Great Barrier Reef': 'reef', 'Galápagos Islands': 'galapagos', 'Cliffs of Dover': 'dover', 'Crater Lake': 'crater', 'Dead Sea': 'deadSea', Pantanal: 'pantanal', 'Mount Everest': 'everest', Yosemite: 'yosemite', 'Tsingy de Bemaraha': 'tsingy', Piopiotahi: 'piopiotahi', Uluru: 'uluru' }[natural.get(h)]
    if (marvel) { const sea = near[h].findIndex((n) => n >= 0 && tiles[n] && tiles[n].terrain <= lake), a = sea * Math.PI / 3; put(marvel, X[h], Z[h], 1.05, massif[natural.get(h)] ? 0 : marvel === 'dover' && sea >= 0 ? Math.atan2(Math.cos(a), Math.sin(a)) : roll(0, 73) * 6); return out }
    const minor = !city && minors.get(h)
    if (minor) {
      const tint = pack({ Scientific: 0x3f8fd2, Cultural: 0x8a55b5, Trade: 0xe0ac2b, Industrial: 0xd9702a, Militaristic: 0xb5322c }[minor.type] ?? 0xcfc8ba)
      for (let d = 0; d < 6; d++) { const a = d * Math.PI / 3, c = a + Math.PI / 6; put(d === 1 ? 'gate' : 'wall', X[h] + Math.cos(a) * .42, Z[h] + Math.sin(a) * .42, .95, -a + Math.PI / 2, { tint }); put('turret', X[h] + Math.cos(c) * .48, Z[h] + Math.sin(c) * .48, .8, 0, { tint }) }
      put('seat1', X[h], Z[h] - .06, .95, 0, { tint })
      for (let i = 0; i < 7; i++) { const a = -.5 + i * .68, x = X[h] + Math.cos(a) * .27, z = Z[h] + Math.sin(a) * .27; if (Math.abs(x - X[h]) > .07 || z < Z[h]) put(['cottage', 'gabled', 'villa', 'timber'][i % 4], x, z, .72, -a, { tint }) }
      for (const side of [-1, 1]) { const x = X[h] + side * .2, z = Z[h] + .24; put('banner', x, z, 2.5, 0, { tint, mode: 2, from: [x, 0, z, -9] }) }
      for (const flag of out.get('banner')) flag[10] = flag[1]
      return out
    }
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
    if (t.feature === 5) { trees(['reeds', 'bush', 'lily', 'bush'], work ? 6 : 16, .55, .8) }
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
      if (!animals[resource]) for (let i = 0; i < 6; i++) { const [x, z] = spot(i, 53, .45); roam(roll(0, 54) < .5 ? 'sheep' : i % 2 ? 'cowPied' : 'cow', x, z, .75, .12) }
    }
    if (work === 'Mine') {
      const [mx, mz] = along(0, -.12); put('headframe', mx, mz, 1.55, heading)
      for (const [dx, dz, size] of [[-.4, -.22, 1.5], [-.22, -.46, 1.1], [.42, -.3, 1]]) { const [x, z] = along(dx, dz); put('spoil', x, z, size, heading + dx) }
      const [rx, rz] = along(.16, .14); put('rails', rx, rz, 1.1, heading - .6); const [cx, cz] = along(.24, .2); put('cart', cx, cz, 1.2, heading - .6); const [sx, sz] = along(-.36, .3); put('barn', sx, sz, .8, heading); const [lx, lz] = along(.4, .28); put('logs', lx, lz, 1, heading + 1); roam('worker', X[h] + .1, Z[h] + .32, .72, .2)
    }
    if (work === 'Quarry') { put('crane', X[h] + .1, Z[h] - .05, 1.6, heading); for (let i = 0; i < 9; i++) { const [x, z] = spot(i, 51, .6); put('block', x, z, 1.2, roll(i, 52) * 6) } const [cx, cz] = along(-.3, .36); put('cart', cx, cz, 1.2, heading); roam('worker', X[h] - .15, Z[h] + .2, .72, .2) }
    if (work === 'Oil Well') for (const [dx, dz, size] of [[-.22, -.12, 1.15], [.28, .2, .9]]) { const [x, z] = along(dx, dz); put('derrick', x, z, size, heading + dx) }
    if (work === 'Wind Farm') for (const [dx, dz] of [[-.4, .08], [.02, -.34], [.38, .14]]) put('turbine', X[h] + dx, Z[h] + dz, 1, -1.25, { phase: roll(dx > 0 ? 2 : 1, 62) })
    if (work === 'Solar Farm') for (let i = 0; i < 6; i++) put('solarPanel', X[h] + (i % 2 ? .24 : -.24), Z[h] + (Math.floor(i / 2) - 1) * .26, 1.2, 0)
    if (work === 'Fort') put('fort', X[h], Z[h], 1.2, 0, { tint: ink(t.owner) })
    if (['Nubian Pyramid', 'Château', 'Hacienda'].includes(work)) { put({ 'Nubian Pyramid': 'nubianPyramid', 'Château': 'chateau', Hacienda: 'hacienda' }[work], X[h], Z[h], 1.5, 0, { tint: ink(t.owner) }) }
    if (work === 'Sphinx') { put('sphinx', X[h], Z[h], 1.25, -Math.PI / 2 + .35); for (let i = 0; i < 5; i++) { const [x, z] = spot(i, 51, .65); if (Math.hypot(x - X[h], z - Z[h]) > .42) put('rock', x, z, .5, i) } }
    if (work === 'Nubian Pyramid') put('sphinx', X[h], Z[h], 1, 0)
    if (work === 'Château') put('hall', X[h], Z[h], 1, 0)
    if (work === 'Golf Course') put('walledGarden', X[h], Z[h], 1.2, 0)
    if (work === 'Open-Air Museum') put('walledGarden', X[h], Z[h], 1.1, 0)
    if (work === 'Chemamull') put('spoil', X[h], Z[h], 1.2, 0)
    if (work === 'Outback Station') put('walledGarden', X[h], Z[h], .9, 0)
    if (work === 'Polder') put('walledGarden', X[h], Z[h], 1.1, 0)
    if (work === 'Kampung') put('walledGarden', X[h], Z[h], 1, 0)
    if (work === 'Hockey Rink') put('walledGarden', X[h], Z[h], .9, 0)
    if (work === 'Mission') put('walledGarden', X[h], Z[h], .8, 0)
    if (work === 'Mekewap') put('walledGarden', X[h], Z[h], .8, 0)
    if (work === 'Kurgan') put('spoil', X[h], Z[h], 2.4, 0)
    if (work === 'Terrace Farm') put('stepTemple', X[h], Z[h], .8, 0)
    if (work === 'Stepwell') put('walledGarden', X[h], Z[h], 1, 0)
    if (work === 'Ziggurat') put('stepTemple', X[h], Z[h], 1.5, 0)
    if (work === 'Pairidaeza') put('walledGarden', X[h], Z[h], 1.5, 0)
    if (work === 'Hacienda') put('storehouse', X[h], Z[h], 1.1, 0)
    if (work === 'Border Wall') { const rim = near[h].map((n, d) => n >= 0 && tiles[n] && tiles[n].owner !== t.owner ? d : -1).filter((d) => d >= 0); for (const d of rim.length ? rim : [1]) { const a = d * Math.PI / 3; put('borderWall', X[h] + Math.cos(a) * .8, Z[h] + Math.sin(a) * .8, 1.05, -a + Math.PI / 2, { tint: ink(t.owner) }) } }
    if (work === 'Camp') {
      for (let i = 0; i < 4; i++) { const a = heading + i * 1.35, x = X[h] + Math.cos(a) * .4, z = Z[h] + Math.sin(a) * .4; if (stream(h, x, z) > .12) put('tent', x, z, 1.35, -a + Math.PI) }
      put('fire', X[h], Z[h], 1.5); const [kx, kz] = along(.05, .6); put('rack', kx, kz, 1.2, heading); const [lx, lz] = along(-.55, -.15); put('rack', lx, lz, 1.2, heading + 1.4); const [gx, gz] = along(.18, -.12); put('logs', gx, gz, .7, heading); roam('walker', X[h] + .16, Z[h] + .1, .65, .14)
    }
    if (work === 'Lumber Mill') { const [x, z] = along(.2, .1); put('barn', x, z, 1, heading); const [lx, lz] = along(-.12, .12); put('logs', lx, lz, 1.2, heading); const [wx, wz] = along(0, .35); roam('worker', wx, wz, .68, .15) }
    if (animals[resource]) for (let i = 0; i < (resource === 'Ivory' ? 3 : 5); i++) { const [x, z] = spot(i, 53, .36); roam(i % 2 && twins[animals[resource]] || animals[resource], x, z, .66 + roll(i, 54) * .18, .14 + roll(i, 55) * .12) }
    if (resource === 'Wheat') for (let i = 0; i < 9; i++) { const [x, z] = spot(i, 55, .6); if (stream(h, x, z) > .14) put('sheaf', x, z, 1.5, roll(i, 57) * 6) }
    if (resource === 'Wheat' && !work) trees(['grain'], 11, .7, 1)
    if (fruit[resource]) for (let i = 0; i < 7; i++) { const a = i * 2.39996, d = .62 * Math.sqrt((i + .4) / 7), x = X[h] + Math.cos(a) * d, z = Z[h] + Math.sin(a) * d; if (stream(h, x, z) > .14) put(fruit[resource], x, z, resource === 'Spices' ? (i % 2 ? .6 : .85) : 1.35, resource === 'Grapes' ? heading : roll(i, 57) * 6) }
    if (resource === 'Dyes' || resource === 'Honey' || resource === 'Truffles') put({ Dyes: 'dyeVats', Honey: 'beeSkeps', Truffles: 'truffles' }[resource], X[h] + .22, Z[h] + .2, 1.5, roll(0, 58) * 6)
    if (resource === 'Stone') for (let i = 0; i < 3; i++) { const a = i * 2.1 + heading, x = X[h] + Math.cos(a) * .36, z = Z[h] + Math.sin(a) * .36; if (stream(h, x, z) > .14) put('ashlar', x, z, 1.05, roll(i, 59) * 6) }
    if (ores[resource]) for (let i = 0; i < 5; i++) { const [x, z] = spot(i, 60, .65); if (stream(h, x, z) > .14) put(ores[resource], x, z, 1.35, roll(i, 61) * 6) }
    if (resource === 'Furs') for (let i = 0; i < 2; i++) { const a = heading + 1 + i * 2.6, x = X[h] + Math.cos(a) * .42, z = Z[h] + Math.sin(a) * .42; if (stream(h, x, z) > .14) put('pelts', x, z, 1.4, -a) }
    if (work || t.site || (t.feature && t.feature !== 5)) return out
    if (t.terrain === desert) { for (let i = 0; i < 8; i++) { const [x, z] = spot(i, 62); if (stream(h, x, z) > .15) put(i < 2 ? (roll(i, 63) < .55 ? 'cactus' : 'rock') : i < 5 ? 'stones' : 'tuft', x, z, .9 + roll(i, 64) * .4, roll(i, 65) * 6) } if (roll(0, 66) < .13) for (let i = 0; i < 2; i++) roam('camel', X[h] + i * .2, Z[h], .82, .3) }
    else if (t.terrain === snow) trees(['rock', 'snowFir', 'drift', 'stones', 'drift', 'snowSpruce'], 9, .85, .7)
    else {
      const drift = (kinds, count, salt, reach, scale) => { const [cx, cz] = spot(salt, 71, .68); for (let i = 0; i < count; i++) { const a = i * 2.39996 + salt, d = reach * Math.sqrt((i + .5) / count), x = cx + Math.cos(a) * d * 1.5, z = cz + Math.sin(a) * d * .8; if (stream(h, x, z) > .13 && heightOf(x, z) > .03) put(kinds[i % kinds.length], x, z, scale * (.8 + roll(i + salt * 40, 72) * .5), roll(i, 73 + salt) * 6) } }
      drift(t.terrain === tundra ? ['tuft', 'tuft', 'meadow'] : ['meadow', 'tuft', 'meadow'], 10, 1, .24, 1.05)
      drift(t.terrain === tundra ? ['stones', 'tuft'] : t.terrain === plains ? ['tuft', 'meadow', 'tuft'] : ['flower', 'meadow', 'flower'], 8, 2, .2, 1.1)
      drift(roll(0, 74) < .5 ? ['stones', 'tuft', 'stones'] : ['bush', 'tuft', 'bush'], 5, 3, .14, t.terrain === plains ? 1 : .9)
      if (roll(0, 67) < .3) trees(cool ? ['fir', 'spruce'] : t.terrain === plains ? ['birch', 'linden'] : ['oak', 'birch', 'elm'], 4, .75, .68)
      if (!resource && roll(0, 68) < .17) { const kind = t.terrain === tundra ? 'deer' : t.terrain === plains ? 'horse' : roll(1, 68) < .5 ? 'deer' : 'sheep'; for (let i = 0; i < 3; i++) { const [x, z] = spot(i, 69, .35); roam(i % 2 && twins[kind] || kind, x, z, .62, .22) } }
      if (roll(0, 70) < .08) for (let i = 0; i < 4; i++) put('bird', X[h] + i * .07, Z[h] - i * .06, .75, 0, { mode: 4, range: .7 + i * .05, y: .75, phase: roll(1, 70) + i * .003 })
    }
    return out
  }

  // One bit per hex for each scenery kind. Visit in hex order regardless of
  // refit order so unchanged instance buffers still compare byte for byte.
  const locations = new Map()
  const gather = (spend = 10) => {
    const begun = performance.now()
    for (const kind of [...dirty].sort((a, b) => urgent.has(b) - urgent.has(a))) {
      if (!urgent.has(kind) && performance.now() - begun > spend) return
      dirty.delete(kind)
      const still = [], moving = []
      const sort = (list) => { for (const i of list) (i[6] ? moving : still).push(i) }
      const words = locations.get(kind)
      if (words) for (let w = 0; w < words.length; w++) {
        for (let bits = words[w]; bits; bits &= bits - 1) {
          const h = w * 32 + 31 - Math.clz32(bits & -bits)
          if (kind === 'banner' && flying.has(h)) continue
          const list = scenery[h].get(kind), spots = clutter.has(kind) && crowd.get(h)
          sort(spots ? list.filter((i) => spots.every(([x, z]) => Math.hypot(i[0] - x, (i[2] - z) * (i[2] > z ? .6 : 1)) > .4)) : list)
        }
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
      const before = k.raw, same = (start, end) => { for (let i = start; i < end; i++) if (before[i] !== raw[i]) return false; return true }
      const split = still.length * slotFloats
      const kept = k.still === still.length && same(0, split)
      if (kept && k.moving === moving.length && same(split, raw.length)) continue
      if (!kept && kind !== 'shade' && kind !== 'plume') reshadow = true
      k.still = still.length; k.moving = moving.length; k.raw = raw
      gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
    }
    urgent.clear()
  }
  const refit = (h) => {
    const word = h >>> 5, bit = 1 << (h & 31)
    for (const kind of scenery[h]?.keys() ?? []) {
      dirty.add(kind)
      locations.get(kind)[word] &= ~bit
    }
    scenery[h] = furnish(h)
    for (const kind of scenery[h].keys()) {
      dirty.add(kind)
      if (!locations.has(kind)) locations.set(kind, new Uint32Array(Math.ceil(hexes / 32)))
      locations.get(kind)[word] |= bit
    }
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
  let reshadow = false, clock = 0, stirred = 0, sceneChanged = true, last = 0, awake = true, spots = new Map(), stopped = false
  const update = (state) => {
    finish()
    stirred = clock
    const touched = new Set(), rebuilt = new Set(), oldCities = cityAt
    let flowed = false, unveiled = false
    climates.length = 0
    const scorched = new Set(state.burnt ?? []), relit = [...scorched, ...razed].filter((h) => scorched.has(h) !== razed.has(h) && tiles[h])
    razed = scorched
    if (state.nations) kin = state.nations.map((n) => rules.nations[n.type]?.name)
    cityAt = new Map(state.cities.map((c) => [c.hex, c]))
    if (state.wonders) natural = new Map(state.wonders)
    if (state.cityStates) minors = new Map(state.cityStates.map((c) => [c.hex, c]))
    for (const sent of state.changed) {
      const t = natural.has(sent.hex) && sent.terrain === mountains && !massif[natural.get(sent.hex)] ? { ...sent, terrain: grassland } : sent, before = tiles[t.hex]
      tiles[t.hex] = t
      if (!before || before.visible !== t.visible) unveiled = true
      if (before ? before.river !== t.river : t.river >= 0 || near[t.hex].some((n) => n >= 0 && tiles[n]?.river >= 0)) flowed = true
      const slot = hexSlot(t.hex); hexData[slot] = t.owner + 1
      if (!before || before.feature !== t.feature) for (const h of [t.hex, ...near[t.hex]]) if (h >= 0) rebuilt.add(h)
      if (!before || ['improvement', 'owner', 'site', 'resource', 'feature'].some((k) => before[k] !== t[k])) touched.add(t.hex)
    }
    for (const t of state.changed) if (!cityAt.has(t.hex)) { const code = razed.has(t.hex) ? 150 : { Farm: 100, Plantation: 100, Pasture: 110, Mine: 120, Quarry: 130, Camp: 140 }[rules.improvements[t.improvement]?.name]; hexData[hexSlot(t.hex) + 2] = code ? code + Math.floor(chance(t.hex, 0, 50) * 6) : 0 }
    for (const hex of oldCities.keys()) if (!cityAt.has(hex)) { hexData[hexSlot(hex) + 2] = 0; touched.add(hex) }
    for (const c of state.cities) {
      const was = oldCities.get(c.hex), key = (x) => [x.owner, x.people, x.built.join(), x.health < rules.tuning.cityHealth * .85].join('/')
      if (was && was.owner !== c.owner) sacked.add(c.hex)
      if (sacked.has(c.hex) && c.health >= rules.tuning.cityHealth) sacked.delete(c.hex)
      if (!was || key(was) !== key(c) || was.health >= rules.tuning.cityHealth !== c.health >= rules.tuning.cityHealth) touched.add(c.hex)
      hexData[hexSlot(c.hex) + 2] = 1 + Math.min(age(c), 3) + 4 * grade(c); hexData[hexSlot(c.hex) + 3] = c.capital ? 1 : 0
    }
    const known = [...rebuilt].filter((h) => tiles[h])
    if (flowed) { reflow(); tops.fill(NaN); shots.clear() }
    if (String(state.roads ?? '') !== paved) {
      paved = String(state.roads ?? '')
      const laid = new Set(state.roads)
      tracks = [...laid].flatMap((a) => near[a].filter((b) => b > a && laid.has(b) && !near[a].some((c) => c >= 0 && c < a && laid.has(c) && near[b].includes(c))).flatMap((b) => {
        const bend = (chance(a, b, 90) - .5) * .34, x = (X[a] + X[b]) / 2 - (Z[b] - Z[a]) * bend / root3, z = (Z[a] + Z[b]) / 2 + (X[b] - X[a]) * bend / root3
        return [[X[a], Z[a], x, z], [x, z, X[b], Z[b]]]
      }))
      digRivers()
    }
    for (const h of known) touched.add(h)
    for (const h of relit) { touched.add(h); if (!cityAt.has(h)) { const code = razed.has(h) ? 150 : { Farm: 100, Plantation: 100, Pasture: 110, Mine: 120, Quarry: 130, Camp: 140 }[rules.improvements[tiles[h].improvement]?.name]; hexData[hexSlot(h) + 2] = code ? code + Math.floor(chance(h, 0, 50) * 6) : 0 } }
    for (const h of known) { unlaid.add(h); tops[h] = NaN }
    if (known.length) shots.clear()
    if (touched.size > many) for (const h of touched) bare.add(h)
    else for (const h of touched) { bare.delete(h); refit(h) }
    seenFrom = null
    if (unveiled) paintMask()

    const seen = new Map(), prior = spots
    for (const u of state.units) {
      const was = prior.get(u.id), same = was && was.type === u.type && was.owner === u.owner, [dx, dz] = offsetOnHex(u, state.units, rules.units, cityAt.has(u.hex)), x = X[u.hex] + dx, z = Z[u.hex] + dz
      const moved = same && was.hex !== u.hex && Math.hypot(was.x - x, was.z - z) < 9, turn = moved ? heading(was.x, was.z, x, z) : same ? was.turn : u.owner * 1.3 + .4
      seen.set(u.id, { id: u.id, type: u.type, owner: u.owner, hex: u.hex, health: u.health, moves: u.moves, x, z, turn, done: u.owner === 0 && u.moves === 0, rest: u.owner === 0 && !!u.rest && !u.exploring, sleeps: u.owner === 0 && !!u.asleep, goes: u.owner === 0 && u.goal >= 0 })
    }
    const passed = state.units.some((u) => u.owner === 0 && u.moves > prior.get(u.id)?.moves)
    const acts = !prior.size || still ? [] : (state.acts ?? derive(prior, seen, oldCities, state.cities, !passed)).concat(state.cities.filter((c) => tiles[c.hex]?.visible && c.built?.some((b) => rules.buildings[b].wonder && oldCities.get(c.hex)?.built?.includes(b) === false)).map((c) => ({ k: 'wonder', hex: c.hex, owner: c.owner })))
    const camped = sieged
    sieged = new Map()
    for (const u of state.units) if (rules.units[u.type].class !== 'civil' && tiles[u.hex]?.terrain > lake) for (const c of state.cities) if (c.owner !== u.owner && c.health < rules.tuning.cityHealth && apart(u.hex, c.hex) <= 2 && u.hex !== c.hex) sieged.set(u.hex, [X[c.hex], Z[c.hex]])
    for (const h of new Set([...camped.keys(), ...sieged.keys()])) if (String(camped.get(h)) !== String(sieged.get(h)) && !bare.has(h) && !unlaid.has(h)) refit(h)
    spots = seen
    before = prior
    army = state.units
    const stood = crowd
    crowd = new Map()
    for (const u of state.units) { const v = seen.get(u.id); if (!crowd.has(u.hex)) crowd.set(u.hex, []); crowd.get(u.hex).push([v.x, v.z]) }
    for (const h of new Set([...stood.keys(), ...crowd.keys()])) if (String(stood.get(h)) !== String(crowd.get(h))) for (const kind of scenery[h]?.keys() ?? []) if (clutter.has(kind)) dirty.add(kind)
    if (acts.length) start(acts)
    else muster()
    if (reshadow && !dirty.size && !unlaid.size) { reshadow = false; sceneChanged = true }
    hexDirty = true
    wake()
  }

  let before = new Map()
  const heading = (ax, az, bx, bz) => Math.atan2(-(bz - az), bx - ax)
  const apart = (a, b) => Math.max(Math.abs(q[a] - q[b]), Math.abs(r[a] - r[b]), Math.abs(q[a] + r[a] - q[b] - r[b]))
  const armed = (type) => rules.units[type].class !== 'civil'
  const lift = (x, z) => Math.max(.01, heightOf(x, z))
  const figures = (u, health = u.health) => {
    const squad = tiles[u.hex]?.terrain <= lake ? [['galley', 0, 0, 1.25]] : squads[rules.units[u.type].name] ?? squads.Warrior, alive = squad.length > 2 ? Math.max(1, Math.ceil(squad.length * health / 100)) : squad.length
    const out = [], town = cityAt.has(u.hex) ? .5 : 1
    const rank = (kind, dx, dz, size, at) => {
      const scale = kind === 'banner' ? 1 : .8, loose = kind !== 'banner' && squad.length > 1, key = Math.round(dx * 970 + dz * 4100), own = loose && !mounts.has(kind) ? chance(u.id, key, 3) - .5 : 0, jx = loose ? (chance(u.id, key, 1) - .5) * .034 : 0, jz = loose ? (chance(u.id, key, 2) - .5) * .034 : 0
      out.push({ kind, at, dx: (dx + jx) * 1.35 * town, dz: (dz + jz) * 1.35 * town, skew: own * .7, size: size * scale * town * (1 + own * .14), phase: chance(u.id, Math.round(dx * 90), Math.round(dz * 90)), mounted: mounts.has(kind) || kind === 'banner' ? 1 : 0, tint: pack(colours[u.owner]), figure: kind !== 'banner' && kind !== 'shade' })
    }
    squad.forEach(([kind, dx, dz, size], i) => { rank(kind, dx, dz, size * 1.35, i); rank('shade', dx, dz, size * 1.3 * (mounts.has(kind) ? 1.5 : .65), i) })
    if (armed(u.type)) rank('banner', -.17, .16, 1.2, 0)
    return { list: out, alive }
  }
  const stand = (f, x, z, turn) => { const c = Math.cos(turn), s = Math.sin(turn), px = x + f.dx * c + f.dz * s, pz = z + f.dz * c - f.dx * s; return [px, lift(px, pz), pz] }

  const muster = () => {
    const prior = troops
    troops = new Map()
    for (const u of army) {
      if (busy.has(u.id)) continue
      const v = spots.get(u.id), { list, alive } = figures(v)
      for (const f of list) {
        if (f.at >= alive) continue
        const [x, y, z] = stand(f, v.x, v.z, v.turn)
        if (!troops.has(f.kind)) troops.set(f.kind, [])
        troops.get(f.kind).push([x, y, z, v.turn + f.skew, f.size, f.phase, 2, f.mounted + (f.figure ? (v.done ? 2 : 0) + (v.rest ? 4 : 0) + (v.sleeps ? 8 : 0) + (v.goes ? 16 : 0) : 0), f.tint, x, y, z, -9])
      }
    }
    for (const kind of new Set([...prior.keys(), ...troops.keys()])) {
      const before = prior.get(kind), next = troops.get(kind)
      if (before && next && before.length === next.length && before.every((row, i) => row.every((v, k) => v === next[i][k]))) continue
      dirty.add(kind)
      urgent.add(kind)
    }
    if (bare.size <= many) gather(4)
  }

  const route = (from, to) => {
    const path = [from]
    for (let at = from; at !== to && path.length < 9;) {
      const off = (h) => Math.abs((X[h] - X[from]) * (Z[to] - Z[from]) - (Z[h] - Z[from]) * (X[to] - X[from]))
      at = near[at].filter((h) => h >= 0).reduce((best, h) => apart(h, to) < apart(best, to) || apart(h, to) === apart(best, to) && off(h) < off(best) ? h : best, at)
      if (at === path.at(-1)) break
      path.push(at)
    }
    if (path.at(-1) !== to) path.push(to)
    return path
  }

  const derive = (prior, seen, oldCities, cities, mine) => {
    const blows = [], used = new Set(), took = new Set()
    const after = (u) => { const now = seen.get(u.id); return now && now.type === u.type && now.owner === u.owner ? now : null }
    const hurt = [...prior.values()].filter((u) => {
      const now = after(u)
      if (now) return now.health < u.health
      return !seen.has(u.id) && armed(u.type) && !!tiles[u.hex]?.visible && [...prior.values()].some((o) => o.owner !== u.owner && apart(o.hex, u.hex) <= 2)
    }).sort((a, b) => (a.owner === 0 === mine) - (b.owner === 0 === mine))
    const reach = (o) => rules.units[o.type].range || 1
    const worth = (o, v) => {
      if (o.owner === v.owner || !armed(o.type) || used.has(o.id)) return 0
      const now = after(o), d = apart(o.hex, v.hex), spent = now && o.owner === 0 && mine && now.moves < o.moves
      if (d > Math.max(2, reach(o))) return 0
      if (now && now.hex === v.hex && d === 1) return 6
      if (spent && d <= reach(o)) return 5
      if (d === 1 && hurt.includes(o)) return 4
      if (rules.units[o.type].ranged && d <= reach(o)) return 2
      return d === 1 ? 1 : 0
    }
    const blow = (o, v, more) => blows.push({ k: 'hit', id: o?.id ?? -1, type: o?.type ?? -1, by: o?.owner ?? -1, from: o?.hex ?? -1, target: v?.id ?? -1, foeType: v?.type ?? -1, foe: v?.owner ?? -1, at: v?.hex ?? -1, dealt: 0, taken: 0, ranged: o ? +!!rules.units[o.type].ranged : 1, dead: 0, city: -1, tower: -1, ...more })
    const follow = (o, hex) => { took.add(o.id); blows.push({ k: 'move', id: o.id, type: o.type, owner: o.owner, path: [o.hex, hex] }) }
    for (const v of hurt) {
      if (used.has(v.id)) continue
      const o = [...prior.values()].reduce((best, u) => worth(u, v) > (best ? worth(best, v) : 0) ? u : best, null), now = after(v)
      const town = !o && [...oldCities.values()].find((c) => c.owner !== v.owner && apart(c.hex, v.hex) <= 2)
      if (!o && !town && now) continue
      used.add(v.id)
      if (o) used.add(o.id)
      const end = o && after(o)
      blow(o, v, { from: o?.hex ?? (town ? town.hex : -1), dealt: v.health - (now?.health ?? 0), taken: o ? o.health - (end?.health ?? 0) : 0, dead: !now ? 1 : o && !end ? 2 : 0, tower: town ? town.id : -1 })
      if (end && !now && end.hex === v.hex && o.hex !== v.hex) follow(o, v.hex)
    }
    const conquests = []
    for (const c of cities) {
      const was = oldCities.get(c.hex)
      if (!was || !tiles[c.hex]?.visible || was.owner === c.owner && c.health >= was.health) continue
      const score = (u) => u && u.owner !== was.owner && armed(u.type) && !used.has(u.id) && apart(u.hex, c.hex) <= 2 ? (after(u)?.hex === c.hex ? 5 : 0) + (after(u) && after(u).moves < u.moves ? 3 : 0) + (apart(u.hex, c.hex) === 1 || rules.units[u.type].ranged ? 1 : 0) : 0
      const o = [...prior.values()].reduce((best, u) => score(u) > score(best) ? u : best, null)
      if (o) {
        used.add(o.id)
        blow(o, null, { at: c.hex, foe: was.owner, city: c.id, dead: after(o) ? 0 : 2 })
        if (after(o)?.hex === c.hex) follow(o, c.hex)
      }
      if (was.owner !== c.owner) conquests.push({ k: 'taken', city: c.id, hex: c.hex, owner: c.owner, from: was.owner })
    }
    const moves = []
    for (const now of seen.values()) {
      const was = prior.get(now.id)
      if (!was || was.type !== now.type || was.owner !== now.owner || was.hex === now.hex || took.has(now.id) || Math.hypot(was.x - now.x, was.z - now.z) >= 9) continue
      moves.push({ k: 'move', id: now.id, type: now.type, owner: now.owner, path: route(was.hex, now.hex) })
    }
    return [...moves, ...blows, ...conquests]
  }

  const quiet = () => {
    const done = play
    if (!done) return
    play = null
    seenWidth = -1
    for (const timer of done.timers) clearTimeout(timer)
    for (const k of Object.values(kinds)) k.acting = 0
    busy.clear()
    for (const h of flying) dirty.add('banner')
    flying.clear()
    urgent.add('banner')
    muster()
    done.resolve()
    if (held) { glide(...held); held = null }
    wake()
  }
  const finish = () => {
    if (!play) return
    for (const hit of play.hits.splice(0)) play.onHit?.(hit)
    quiet()
  }

  const start = (acts, { fast = false, onHit } = {}) => {
    quiet()
    const t = clock, motions = new Map(), walkers = new Map(), tracks = new Map(), ready = new Map(), where = new Map(), hp = new Map(), hits = [], timers = [], cues = [], merged = new Set()
    const theirs = acts.some((a) => (a.k === 'move' ? a.owner : a.k === 'hit' ? a.by : 0) !== 0)
    const pace = (fast ? .6 : 1) * (theirs ? .85 : 1)
    let resolve, segment = null
    const promise = new Promise((done) => resolve = done)
    const put = (kind, x, y, z, turn, size, phase, mode, range, tint, fx, fy, fz, from, long = 0) => {
      if (!motions.has(kind)) motions.set(kind, [])
      const item = [x, y, z, turn, size, phase, mode + Math.min(.999, long / 4), range, tint, fx, fy, fz, from]
      motions.get(kind).push(item)
      segment?.items.push(item)
    }
    const take = (id, at) => {
      const follows = tracks.has(id)
      if (!follows) tracks.set(id, [])
      tracks.get(id).push(segment = { at, items: [] })
      busy.add(id)
      return follows
    }
    const unit = (id, type, owner, hex) => {
      if (!where.has(id)) {
        const v = before.get(id) ?? spots.get(id)
        where.set(id, v && v.type === type && v.owner === owner ? { ...v } : { id, type, owner, hex, health: 100, x: X[hex], z: Z[hex], turn: owner * 1.3 + .4 })
        hp.set(id, where.get(id).health)
      }
      const u = where.get(id)
      if (u.hex !== hex) Object.assign(u, { hex, x: X[hex], z: Z[hex] })
      return u
    }
    const spin = (from, to) => Math.round(((Math.atan2(Math.sin(from - to), Math.cos(from - to)) / (Math.PI * 2)) + .5) * 255)
    const walk = (f, nodes, turns, old, when, long, waits) => {
      const legs = nodes.length - 1, delay = waits ? 0 : .02 + f.phase * .04
      for (let i = 0; i < legs; i++) {
        const [ax, ay, az] = stand(f, nodes[i][0], nodes[i][1], i ? turns[i] : old), [bx, by, bz] = stand(f, nodes[i + 1][0], nodes[i + 1][1], turns[i])
        put(f.kind, bx, by, bz, turns[i] + f.skew, f.size, f.phase, 11, f.mounted + 2 * i + 64 * legs + 2048 * (i ? 128 : spin(old, turns[0])) + (waits ? 524288 : 0), f.tint, ax, ay, az, when + delay, long)
      }
    }
    const march = (act, when, long, follows) => {
      const u = unit(act.id, act.type, act.owner, act.path[0]), last = act.path.at(-1), now = spots.get(act.id)
      const end = now && now.hex === last && now.owner === act.owner ? [now.x, now.z] : [X[last], Z[last]]
      const nodes = act.path.map((h, i) => i === 0 ? [u.x, u.z] : i === act.path.length - 1 ? end : [X[h], Z[h]])
      const turns = nodes.slice(1).map(([x, z], i) => heading(nodes[i][0], nodes[i][1], x, z))
      const waits = take(act.id, when), { list, alive } = figures({ ...u, hex: last }, hp.get(act.id))
      for (const f of list) if (f.at < alive) walk(f, nodes, turns, u.turn, when, long, waits)
      if (!follows) walkers.set(last, { nodes, when: when + .03, long })
      const land = tiles[last]?.terrain
      segment = null
      if (land > lake && land !== snow) { puff('dust', nodes[0][0], nodes[0][1], 1.1, when, .32); puff('dust', end[0], end[1], 1.1, when + long * .7, .32); for (let i = 1; i < nodes.length; i++) puff('dust', (nodes[i - 1][0] + nodes[i][0]) / 2, (nodes[i - 1][1] + nodes[i][1]) / 2, 1.3, when + long * (i - .5) / (nodes.length - 1), .4) }
      Object.assign(u, { hex: last, x: end[0], z: end[1], turn: turns.at(-1) })
      if (now && now.hex === last) now.turn = u.turn
    }
    const puff = (kind, x, z, size, when, long, up = 0) => put(kind, x, lift(x, z) + up, z, chance(Math.round(x * 50), Math.round(z * 50)) * 6, size, chance(Math.round(x * 90), Math.round(z * 90)), 17, 0, white, 0, 0, 0, when, long)
    const flight = (kind, a, b, size, when, long, arc, phase = 0) => put(kind, b[0], b[1], b[2], heading(a[0], a[2], b[0], b[2]), size, phase, 16, arc, white, a[0], a[1], a[2], when, long)
    const banners = (hex, owner, kind, when, long, grow = 1) => {
      const c = cityAt.get(hex), size = c ? grade(c) : 1
      for (const side of c?.capital ? [-1, 1] : [-1]) { const x = X[hex] + side * .2, z = Z[hex] + .2; put('banner', x, lift(x, z), z, 0, (c?.capital ? 1.3 + size * .2 : .8 + size * .2) * grow, chance(hex, side + 2), 18, kind, pack(colours[owner]), 0, 0, 0, when, long) }
    }
    const ring = (hex, when) => { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; puff('dust', X[hex] + Math.cos(a) * .6, Z[hex] + Math.sin(a) * .6, 1.7, when + i * .015, .6, .02) } }
    const against = (a) => theirs && (a.k === 'hit' && a.foe === 0)
    const longest = acts.reduce((n, a) => Math.max(n, a.k === 'move' && !against(a) ? a.path.length - 1 : 0), 0)
    const rest = Math.min(.7, .2 * longest * pace + .06)
    let end = 0, tail = 0, clashed = 0, queue = 0, started = 0, fought = 0
    for (const [n, act] of acts.entries()) {
      segment = null
      if (merged.has(act)) continue
      const slot = theirs ? against(act) ? (acts.some((a) => a.k === 'move') ? rest : 0) + Math.min(.24, .12 * fought++) : Math.min(.3, .05 * started++) : queue
      const when = t + Math.max(slot * pace, ready.get(act.id) ?? 0)
      if (act.k === 'move') {
        if (act.path.length < 2) continue
        const long = Math.min(theirs ? .7 : .9, .2 * (act.path.length - 1)) * pace
        march(act, when, long)
        ready.set(act.id, when - t + long)
        end = Math.max(end, when - t + long + .06)
        if (!theirs) queue = (when - t + long + .04) / pace
        continue
      }
      if (act.k === 'found') {
        flying.add(act.hex); dirty.add('banner'); urgent.add('banner')
        banners(act.hex, act.owner, 1, when, .45 * pace, 1.25)
        ring(act.hex, when)
        tail = Math.max(tail, when - t + .8)
        end = Math.max(end, when - t + .1)
        continue
      }
      if (act.k === 'wonder') {
        for (let i = 0; i < 12; i++) { const a = i * 2.4; puff('clash', X[act.hex] + Math.cos(a) * .3, Z[act.hex] + Math.sin(a) * .3, 1.3, when + i * .08, .5, .15 + i * .035) }
        ring(act.hex, when)
        tail = Math.max(tail, when - t + 1.5)
        continue
      }
      if (act.k === 'taken') {
        flying.add(act.hex); dirty.add('banner'); urgent.add('banner')
        const from = Math.max(when, t + clashed)
        ring(act.hex, from + .2 * pace)
        for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .4, bx = X[act.hex] + Math.cos(a) * .62, bz = Z[act.hex] + Math.sin(a) * .62, at = from + i * .07 * pace; puff('blast', bx, bz, 1.7, at, .3 * pace, .12); puff('dust', bx, bz, 2.3, at + .05 * pace, .55 * pace, .05); for (let j = 0; j < 3; j++) puff('plume', X[act.hex] + Math.cos(a) * .36, Z[act.hex] + Math.sin(a) * .36, 2.2 + j * .5, at + (.1 + j * .16) * pace, .9 * pace, .22 + j * .2) }
        banners(act.hex, act.from, 0, from, .32 * pace)
        banners(act.hex, act.owner, 1, from + .32 * pace, .38 * pace)
        end = Math.max(end, from - t + .7 * pace)
        tail = Math.max(tail, from - t + 1.7 * pace)
        continue
      }
      if (act.k !== 'hit') continue
      const attacker = act.id >= 0 ? unit(act.id, act.type, act.by, act.from) : null, victim = act.target >= 0 ? unit(act.target, act.foeType, act.foe, act.at) : null
      const town = act.city >= 0, shooting = !!act.ranged
      const name = attacker ? rules.units[attacker.type].name : '', siege = !!attacker && rules.units[attacker.type].class === 'siege', gun = /Cannon|Bombard|Artillery|Anti-Tank|Tank/.test(name), heavy = siege || name === 'Tank'
      const pole = /Spearman|Pikeman|Hoplite|Knight|Horseman|Llanero|Impi/.test(name)
      const rifle = /Musketman|Infantry|Ranger|Machine Gun|Special Forces|Anti-Tank/.test(name), aims = shooting || rifle
      const air = !!attacker && rules.units[attacker.type].class === 'air'
      const contact = (air ? .4 : aims ? siege || gun ? .34 : .3 : heavy ? .27 : .2) * pace, hold = .06 * pace
      const vx = victim ? victim.x : X[act.at], vz = victim ? victim.z : Z[act.at]
      const source = attacker ? [attacker.x, attacker.z] : act.from >= 0 ? [X[act.from], Z[act.from]] : [vx + 1.7, vz - .4]
      const [ax, az] = source, face = heading(ax, az, vx, vz), strike = when + contact
      const moveIn = attacker && acts.slice(n + 1).find((a) => a.k === 'move' && a.id === act.id && a.path.at(-1) === act.at && a.path[0] === act.from)
      if (attacker) {
        const mounted = !!squads[name]?.some(([k]) => mounts.has(k)), share = rifle ? 0 : town ? .52 : mounted ? .62 : .56
        const sx = ax + (vx - ax) * share, sz = az + (vz - az) * share
        const had = hp.get(act.id), after = act.dead === 2 ? 0 : had - act.taken
        const { list, alive } = figures(attacker, had), left = after > 0 ? figures(attacker, after).alive : 0
        hp.set(act.id, after)
        const falls = (f) => left === 0 || f.at >= left && f.figure
        const waits = take(act.id, when)
        for (const f of list) {
          if (f.at >= alive) continue
          const [hx, hy, hz] = stand(f, ax, az, face), turned = spin(attacker.turn, face)
          if (aims) put(f.kind, hx, hy, hz, face + f.skew, f.size, f.phase, 15, f.mounted + 4 * waits + 8 * turned, f.tint, hx, hy, hz, when, contact)
          else { const [px, py, pz] = stand(f, sx, sz, face); put(f.kind, hx, hy, hz, face + f.skew, f.size, f.phase, 12, f.mounted + (pole ? 2 : 0) + 4 * waits + 8 * turned, f.tint, px, py, pz, when, contact + hold) }
          if (!falls(f)) continue
          const lost = segment.items.at(-1), [fx, fy, fz] = aims ? [hx, hy, hz] : stand(f, sx, sz, face), group = segment
          lost[8] = (lost[8] & 0xffffff | Math.round((contact + hold) * 100) << 24) >>> 0
          segment = null
          if (f.kind !== 'shade') put(f.kind, fx, fy, fz, face + f.skew, f.size, f.phase, 14, f.mounted + 2, f.tint, fx, fy, fz, strike + hold)
          segment = group
        }
        attacker.turn = face
        const now = spots.get(act.id)
        if (now && now.hex === act.from) now.turn = face
        if (moveIn && left) {
          merged.add(moveIn)
          Object.assign(attacker, { x: sx, z: sz })
          march(moveIn, strike + hold, .2 * pace, true)
        }
        segment = null
        if (aims) {
          const from = [ax, lift(ax, az) + .2, az], y = lift(vx, vz) + (town ? .3 : .1)
          if (air) {
            const plane = squads[name]?.[0][0] ?? 'fighter', over = [vx, y + .45, vz], up = [ax, from[1] + .3, az]
            flight(plane, up, over, 1.3, when, contact, .35)
            flight(plane, over, up, 1.3, strike, contact, .35)
            puff('blast', vx, vz, 2.6, strike, .34, .2)
            puff('dust', vx, vz, 2, strike + .04, .4, .05)
          } else if (siege || gun) {
            for (let i = 0; i < 2; i++) flight('shot', from, [vx + (i - .5) * .12, y, vz], 1.5, when + (contact - .22 * pace) + i * .03, .22 * pace, gun ? .08 : .6, i)
            if (gun) puff('muzzle', ax + (vx - ax) * .14, az + (vz - az) * .14, 2.4, strike - .22 * pace, .35, .05)
            if (gun) puff('blast', ax + (vx - ax) * .12, az + (vz - az) * .12, 1.1, strike - .22 * pace, .14, .06)
          } else if (rifle) for (let i = 0; i < 5; i++) {
            const x = ax + (vx - ax) * .13 + (chance(act.at, i, 84) - .5) * .42, z = az + (vz - az) * .13 + (chance(act.at, i, 85) - .5) * .42, at = strike - .2 * pace + i * .025 * pace
            puff('muzzle', x, z, 1.7, at, .4, .12)
            puff('blast', x, z, 1, at, .14, .13)
          } else for (let i = 0; i < 9; i++) {
            const dx = (chance(act.at, i, 82) - .5) * .32, dz = (chance(act.at, i, 83) - .5) * .32
            flight('arrow', [from[0] + dx * .6, from[1], from[2] + dz * .6], [vx + dx, y, vz + dz], .62, strike - .2 * pace + (i % 5) * .008, .2 * pace, .32, i / 9)
          }
        }
      } else {
        const from = [ax, lift(ax, az) + .5, az], y = lift(vx, vz) + .06
        for (let i = 0; i < 9; i++) { const dx = (chance(act.at, i, 82) - .5) * .32, dz = (chance(act.at, i, 83) - .5) * .32; flight('arrow', from, [vx + dx, y, vz + dz], .62, when + .08 * pace + (i % 5) * .01, .22 * pace, .3, i / 9) }
      }
      if (victim) {
        const health = hp.get(act.target), after = act.dead === 1 ? 0 : health - act.dealt
        const { list, alive } = figures(victim, health), left = after > 0 ? figures(victim, after).alive : 0
        hp.set(act.target, after)
        const back = heading(vx, vz, ax, az), px = vx - (ax - vx) * .2, pz = vz - (az - vz) * .2
        const waits = take(act.target, strike)
        for (const f of list) {
          if (f.at >= alive) continue
          const [hx, hy, hz] = stand(f, vx, vz, back), turned = spin(victim.turn, back)
          if (left && (f.at < left || !f.figure)) { const [bx, by, bz] = stand(f, px, pz, back); put(f.kind, hx, hy, hz, back + f.skew, f.size, f.phase, 13, f.mounted + 4 * waits + 8 * turned, f.tint, bx, by, bz, strike) }
          else if (f.kind !== 'shade') put(f.kind, hx, hy, hz, back + f.skew, f.size, f.phase, 14, f.mounted + 2 * waits + 8 * turned, f.tint, hx, hy, hz, strike)
        }
        victim.turn = back
        const now = spots.get(act.target)
        if (now && now.hex === act.at) now.turn = back
      }
      segment = null
      const mx = attacker && !aims ? ax + (vx - ax) * .66 : vx, mz = attacker && !aims ? az + (vz - az) * .66 : vz
      if (shooting) puff('clash', mx, mz, .8, strike, .16, .08)
      puff('dust', mx + .09, mz + .06, heavy ? 1.5 : .9, strike, .3)
      puff('dust', mx - .1, mz - .02, .7, strike + .03, .3)
      if (town) {
        for (let i = 0; i < 4; i++) { const a = face + Math.PI + (i - 1.5) * .42, x = X[act.at] + Math.cos(a) * .55, z = Z[act.at] - Math.sin(a) * .55; puff('dust', x, z, 1.8, strike + i * .025, .42, .08); flight('shot', [x, lift(x, z) + .24, z], [x + Math.cos(a + i - 1.5) * .26, lift(x, z), z - Math.sin(a + i - 1.5) * .26], .75, strike + i * .02, .28, .22, i) }
        if (siege || gun) puff('blast', vx, vz, 2.4, strike, .34, .2)
        if (cityAt.has(act.at) && !acts.some((a) => a.k === 'taken' && a.hex === act.at)) banners(act.at, cityAt.get(act.at).owner, 2, strike, .26, 1.04)
      }
      hits.push(act)
      cues.push([act, (strike - t) * 1000])
      const over = strike - t + (shooting ? .2 : moveIn ? .28 : .25) * pace
      clashed = Math.max(clashed, strike - t + .1)
      end = Math.max(end, over)
      ready.set(act.id, over)
      if (act.dead) tail = Math.max(tail, strike - t + .95)
      if (!theirs) queue = over / pace
    }
    for (const track of tracks.values()) {
      track.sort((a, b) => a.at - b.at)
      for (let i = 0; i + 1 < track.length; i++) for (const item of track[i].items) {
        const ticks = clamp(Math.round((track[i + 1].at - item[12]) * 100), 0, 254)
        item[8] = (item[8] & 0xffffff | ticks << 24) >>> 0
      }
    }
    const ms = end * 1000
    const own = acts.find((a) => a.k === 'hit' && (a.by === 0 || a.foe === 0)), cue = own && cues.find(([a]) => a === own)?.[1]
    const ends = own ? [own.at, own.from >= 0 ? own.from : own.at] : [], middle = own && { x: (X[ends[0]] + X[ends[1]]) / 2, z: (Z[ends[0]] + Z[ends[1]]) / 2 }
    const inside = (h, side, edge) => { const [sx, sy] = project(X[h], lift(X[h], Z[h]), Z[h]); return sx > side && sy > edge && sx < canvas.clientWidth - side && sy < canvas.clientHeight - edge }
    const seen = cue !== undefined
    if (seen && !ends.every((h) => inside(h, 56, 96))) Object.assign(goal, middle)
    const close = seen && goal.away > 8 ? { from: performance.now() + Math.max(0, cue - 200), until: performance.now() + cue + 650, ...middle } : null
    const lasts = Math.max(tail * 1000, ms + 60, close ? cue + 650 : 0)
    seenWidth = -1
    play = { fights: new Set(acts.flatMap((a) => a.k === 'hit' ? [a.at, a.from] : [])), close, promise, resolve, onHit, hits, timers, walkers, acts, until: performance.now() + ms }
    for (const [act, at] of cues) timers.push(setTimeout(() => { const i = play.hits.indexOf(act); if (i >= 0) play.hits.splice(i, 1); if (!phone) shakeAt = performance.now(); play.onHit?.(act) }, at))
    timers.push(setTimeout(() => { resolve(); if (held) { glide(...held); held = null } }, ms), setTimeout(quiet, lasts))
    muster()
    for (const [name, list] of motions) {
      const k = kinds[name], data = new Float32Array(list.length * slotFloats), raw = new Uint32Array(data.buffer)
      list.forEach((i, at) => { data.set(i, at * slotFloats); raw[at * slotFloats + 8] = i[8] })
      k.acting = list.length
      gl.bindBuffer(gl.ARRAY_BUFFER, k.actor); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
      formOf(name, levelOf(quality < .8 ? .8 : 1))
    }
    last = Math.min(last, performance.now() - 16)
    wake()
    return promise
  }

  const show = (acts, { fast, onHit } = {}) => {
    if (still) { finish(); for (const act of acts ?? []) if (act.k === 'hit') onHit?.(act); return Promise.resolve() }
    if (acts) { if (acts.length) return start(acts, { fast, onHit }); quiet(); return Promise.resolve() }
    if (!play) return Promise.resolve()
    if (fast) return start(play.acts, { fast, onHit })
    play.onHit = onHit
    return play.promise
  }

  const recolour = (next) => {
    colours = next
    tint()
    for (let h = 0; h < hexes; h++) if (scenery[h] && (tiles[h].owner >= 0 || cityAt.has(h))) bare.add(h)
    seenFrom = null
    wake()
  }
  const mark = (flags) => {
    let key = '', at = -1
    for (const [h, f] of flags) if (f & 4 && !(f & 8)) { key += h + ' '; at = h }
    if (key && key !== markedKey && !still) { markedAt = clock; markedHex = at }
    markedKey = key
    for (const h of priorFlags.keys()) if (!flags.has(h)) {
      hexData[hexSlot(h) + 1] = 0
      hexDirty = true
    }
    for (const [h, f] of flags) if (priorFlags.get(h) !== f) {
      hexData[hexSlot(h) + 1] = f
      hexDirty = true
    }
    priorFlags = flags
    wake()
  }

  const camera = { x: 0, z: 0, away: 11, turn: 0, tilt: .92 }, goal = { ...camera }
  const multiply = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let w = 0; w < 4; w++) for (let k = 0; k < 4; k++) o[c * 4 + w] += a[k * 4 + w] * b[c * 4 + k]; return o }
  const look = (from, to) => {
    const f = [0, 1, 2].map((i) => from[i] - to[i]), fl = Math.hypot(...f), zed = f.map((v) => v / fl), xl = Math.hypot(zed[2], zed[0]), ex = [zed[2] / xl, 0, -zed[0] / xl], up = [zed[1] * ex[2] - zed[2] * ex[1], zed[2] * ex[0] - zed[0] * ex[2], zed[0] * ex[1] - zed[1] * ex[0]], d = (v) => -(v[0] * from[0] + v[1] * from[1] + v[2] * from[2])
    return new Float32Array([ex[0], up[0], zed[0], 0, ex[1], up[1], zed[1], 0, ex[2], up[2], zed[2], 0, d(ex), d(up), d(zed), 1])
  }
  const sunFrom = [-.66, .56, -.36], sunLength = Math.hypot(...sunFrom), sun = sunFrom.map((v) => v / sunLength), wide = extent + .5
  const sunView = multiply(new Float32Array([1 / wide, 0, 0, 0, 0, 1 / wide, 0, 0, 0, 0, -2 / 120, 0, 0, 0, -1, 1]), look(sun.map((v) => v * 60), [0, 0, 0]))
  const eye = () => { const flat = Math.cos(camera.tilt) * camera.away; return [camera.x + Math.sin(camera.turn) * flat, Math.sin(camera.tilt) * camera.away, camera.z + Math.cos(camera.turn) * flat] }
  let view = sunView, viewer = [0, 0, 0], ratio = 1, quality = 1, boxW = canvas.clientWidth, boxH = canvas.clientHeight
  const shots = new Map()
  const aim = () => {
    const width = canvas.clientWidth, height = canvas.clientHeight, pixels = Math.min(devicePixelRatio, Math.sqrt(maxPixels / Math.max(1, width * height))) * quality
    const w = Math.max(1, Math.round(width * pixels)), h = Math.max(1, Math.round(height * pixels))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    ratio = width / Math.max(1, height); boxW = width; boxH = height
    const near = play?.close, now = performance.now(), k = near ? smooth(clamp((now - near.from) / 200, 0, 1)) * smooth(clamp((near.until - now) / 250, 0, 1)) : 0
    const tall = ratio < .75, cx = camera.x + k * (tall ? .9 : .5) * ((near?.x ?? camera.x) - camera.x), cz = camera.z + k * (tall ? .9 : .5) * ((near?.z ?? camera.z) - camera.z)
    viewer = eye().map((v, i) => { const to = [cx, .15, cz][i]; return to + (v - [camera.x, .15, camera.z][i]) * (1 - (tall ? .38 : .3) * k) })
    const jolt = performance.now() - shakeAt, shake = shakeAt && jolt < 130 ? Math.sin(jolt * .09) * (1 - jolt / 130) * .022 : 0
    const f = 1 / Math.tan(.31) * Math.min(1, ratio / .75), low = .3, high = 140
    view = multiply(new Float32Array([f / ratio, 0, 0, 0, 0, f, 0, 0, 0, 0, (high + low) / (low - high), -1, 0, 0, 2 * high * low / (low - high), 0]), look([viewer[0] + shake, viewer[1], viewer[2]], [cx + shake, .15, cz]))
    shots.clear()
  }
  const project = (x, y, z) => { const c = [0, 1, 3].map((i) => view[i] * x + view[4 + i] * y + view[8 + i] * z + view[12 + i]); return [(c[0] / c[2] + 1) / 2 * boxW, (1 - c[1] / c[2]) / 2 * boxH, c[2]] }
  const groundUnder = (px, py) => {
    const nx = px / boxW * 2 - 1, ny = 1 - py / boxH * 2, from = eye()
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
    set('u_time', 'uniform1f', clock); set('u_mark', 'uniform3f', X[markedHex], Z[markedHex], markedAt); set('u_reveal', 'uniform1f', still ? 1 : smooth(clamp((clock - revealAt) / .8, 0, 1))); set('u_extent', 'uniform1f', extent)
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
      if (name === 'shade' || name === 'plume' || !(shadows ? k.still : k.acting || k.still + k.moving && camera.away < (tiny[name] ?? 99) * detail)) continue
      const form = formOf(name, levelOf(detail))
      if (!form) continue
      gl.bindVertexArray(form.array)
      if (shadows) { draw(k, form, 0, k.still); continue }
      for (const starts of k.starts) for (let b = 0, from = -1; b <= inView.length; b++) {
        const open = b < inView.length && inView[b]
        if (open && from < 0) from = starts[b]
        if (!open && from >= 0) { if (starts[b] > from) draw(k, form, from, starts[b] - from); from = -1 }
      }
      act(k, form)
    }
  }
  const act = (k, form) => { if (!k.acting) return; gl.bindBuffer(gl.ARRAY_BUFFER, k.actor); aimSlots(0); gl.drawArraysInstanced(gl.TRIANGLES, 0, form.vertices, k.acting); stats.triangles += form.vertices / 3 * k.acting }

  let mistArray, timer, query = null, frames = 0, samples = 0, heavy = false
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
    if (hexDirty) { sendHexes(); hexDirty = false }
    aim(); measure(); cull()
    const timed = timer && !query && ++frames % 20 === 0
    if (timed) { query = gl.createQuery(); gl.beginQuery(timer.TIME_ELAPSED_EXT, query) }
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND)
    if (sceneChanged) {
      sceneChanged = false
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFrame); gl.viewport(0, 0, shadowSize, shadowSize); gl.clear(gl.DEPTH_BUFFER_BIT)
      use(programs.terrainDepth); ground(true); use(programs.modelDepth); things(true)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, shadowMap)
    }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(.77, .81, .85, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    stats.triangles = 0
    use(programs.model); things(false)
    use(programs.terrain); ground()
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false)
    const s = kinds.shade, soft = (s.moving || s.acting) && formOf('shade'); if (soft) { use(programs.shade); gl.bindVertexArray(soft.array); if (s.moving) draw(s, soft, 0, s.moving); act(s, soft) }
    const p = kinds.plume, puff = p.still && formOf('plume'); if (puff) { use(programs.plume); gl.bindVertexArray(puff.array); draw(p, puff, 0, p.still) }
    use(programs.mist); gl.bindVertexArray(mistArray); gl.drawArrays(gl.TRIANGLES, 0, 6)
    gl.depthMask(true); gl.bindVertexArray(null)
    if (timed) gl.endQuery(timer.TIME_ELAPSED_EXT)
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
      const k = kinds[name] ??= { still: 0, moving: 0, acting: 0, lacks: new Set(), starts: [new Uint32Array(blocks * blocks + 1), new Uint32Array(blocks * blocks + 1)] }
      k.close = k.mid = k.far = null; k.instances = gl.createBuffer(); k.actor = gl.createBuffer(); k.acting = 0
      if (k.raw) { gl.bindBuffer(gl.ARRAY_BUFFER, k.instances); gl.bufferData(gl.ARRAY_BUFFER, k.raw, gl.DYNAMIC_DRAW) }
    }
    mistArray = gl.createVertexArray()
    buffer(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1])); gl.bindVertexArray(mistArray); attribute(0, 2, gl.FLOAT, false, 8, 0); gl.bindVertexArray(null)
    timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'); query = null
  }
  allocate()

  const levelOf = (reach) => camera.away > farAway * reach ? 'far' : camera.away > midAway * reach ? 'mid' : 'close'
  const { formOf, waiting, stop: stopBaking } = meshes({ gl, kinds, stride, buffer, attribute, aimSlots, arrived: () => { sceneChanged = true; wake() } })

  const seenView = new Float32Array(16), axes = Object.keys(camera)
  let seenWidth = 0, prior = 0, quick = false, tour = null
  const tick = (now) => {
    if (stopped) return
    requestAnimationFrame(tick)
    const step = now - prior; prior = now
    if (quick && step < 200) adapt(step, now)
    quick = false
    let moving = false
    for (const k of axes) moving ||= Math.abs(goal[k] - camera[k]) > .002
    const fast = moving || !!tour || !!play || clock - markedAt < .5, active = now - used < (document.hasFocus() ? restAfter : burst), loading = unlaid.size + bare.size > many
    const gap = fast && active ? fastGap : loading || drifting ? frameGap : !active ? idleGap : clock - stirred < stirFor ? frameGap : calmGap
    if (document.hidden || gl.isContextLost() || now - last < gap || (still && !awake)) return
    const passed = Math.min(.1, (now - last) / 1000); last = now
    clock += still ? 0 : passed
    let busy = false
    for (const k of axes) { const gap = goal[k] - camera[k]; if (Math.abs(gap) > .002) { camera[k] += gap * (still ? 1 : 1 - Math.exp(-passed * 11)); busy = true } else camera[k] = goal[k] }
    if (drifting && !still) {
      const s = (now - drifting.at) / 1000
      camera.x = goal.x = drifting.x + Math.sin(s * .07) * 2.4; camera.z = goal.z = drifting.z + (1 - Math.cos(s * .07)) * 1.6; busy = true
    }
    if (tour !== null) {
      const k = Math.min(1, (now - tour) / 3500), left = (1 - k) ** 3
      camera.away = goal.away + left * 16; camera.tilt = goal.tilt + left * .22; busy = true
      if (k === 1) tour = null
    }
    if (unlaid.size || bare.size || dirty.size) {
      settle(loading ? 22 : 6)
      stats.pending = unlaid.size + bare.size + dirty.size + waiting()
      busy = true
    }
    render()
    awake = busy
    quick = fast && active && !loading
    let changed = seenWidth !== canvas.clientWidth
    for (let i = 0; i < 16; i++) changed ||= seenView[i] !== view[i]
    if (changed || play?.walkers.size) { seenView.set(view); seenWidth = canvas.clientWidth; onView() }
  }
  let used = performance.now()
  const wake = () => { awake = true; used = performance.now() }
  const listening = new AbortController()
  for (const type of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'focus', 'visibilitychange']) addEventListener(type, wake, { capture: true, passive: true, signal: listening.signal })
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { tour = null; finish() }, { capture: true, passive: true, signal: listening.signal })
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: listening.signal })
  canvas.addEventListener('webglcontextrestored', () => {
    allocate()
    for (let h = 0; h < hexes; h++) if (tiles[h]) unlaid.add(h)
    seenFrom = null; sceneChanged = true
    wake()
  }, { signal: listening.signal })
  requestAnimationFrame(tick)

  const slide = (dx, dy) => { const scale = goal.away * .62 / canvas.clientHeight, c = Math.cos(goal.turn), s = Math.sin(goal.turn), a = -dx * scale, b = -dy * scale / Math.sin(goal.tilt), limit = extent * .8; goal.x = clamp(goal.x + a * c + b * s, -limit, limit); goal.z = clamp(goal.z - a * s + b * c, -limit, limit); wake() }
  const glide = (h, away, dx = 0, dy = 0) => { goal.x = X[h]; goal.z = Z[h]; goal.away = away; slide(dx, dy) }

  return {
    update, recolour, mark, wake, stats, hexes, X, Z, near, adjacent, play: show, finish, fighting: (h) => !!play?.fights.has(h),
    pick: (px, py) => hexAt(...groundUnder(px, py)),
    place: (h, up = 0) => {
      const walker = !cityAt.has(h) && crowd.get(h)?.length === 1 && play?.walkers.get(h)
      if (walker) {
        const { nodes, when, long } = walker, legs = nodes.length - 1, done = (1 - (1 - clamp((clock - when) / long, 0, 1)) ** 2.2) * legs, i = Math.min(legs - 1, Math.floor(done)), k = done - i, [ox, oz] = nodes[legs]
        const x = nodes[i][0] + (nodes[i + 1][0] - nodes[i][0]) * k + X[h] - ox, z = nodes[i][1] + (nodes[i + 1][1] - nodes[i][1]) * k + Z[h] - oz
        return project(x, Math.max(0, heightOf(x, z)) + up, z)
      }
      const key = h + ':' + up, hit = shots.get(key)
      if (hit) return hit
      const at = project(X[h], (tiles[h] ? (Number.isNaN(tops[h]) ? tops[h] = Math.max(0, heightOf(X[h], Z[h])) : tops[h]) : 0) + up, Z[h])
      shots.set(key, at)
      return at
    },
    focus: (h, away = goal.away, dx, dy) => { if (play && performance.now() < play.until) held = [h, away, dx, dy]; else glide(h, away, dx, dy) },
    drift: (on) => {
      if (on === !!drifting) return
      if (on) drifting = { at: performance.now(), x: goal.x, z: goal.z }
      else { Object.assign(goal, { x: drifting.x, z: drifting.z }); Object.assign(camera, goal); drifting = null }
      wake()
    },
    arrive: (h, away = goal.away) => { held = null; Object.assign(goal, { x: X[h], z: Z[h], away }); Object.assign(camera, goal); tour = still ? null : performance.now(); wake() },
    jump: (h, away) => { held = null; Object.assign(goal, { x: X[h], z: Z[h], away }); Object.assign(camera, goal); wake() },
    pan: (dx, dy) => { held = null; slide(dx, dy) },
    zoom: (factor) => { held = null; goal.away = clamp(goal.away * factor, 4, 34); goal.tilt = clamp(.62 + (goal.away - 4) * .03, .62, 1.12); wake() },
    spin: (angle) => { held = null; goal.turn += angle; wake() },
    memory: () => ({ groundKb: Math.round((hexes * patch * 24 + triangles.byteLength) / 1024), modelsKb: Math.round(Object.values(kinds).reduce((n, k) => n + (k.close?.vertices ?? 0) + (k.far && k.far !== k.close ? k.far.vertices : 0), 0) * stride / 1024), instances: Object.values(kinds).reduce((n, k) => n + k.still + k.moving, 0), instancesKb: Math.round(Object.values(kinds).reduce((n, k) => n + (k.still + k.moving) * slotFloats * 4, 0) / 1024), triangles: triangles.length / 3 + Object.values(kinds).reduce((n, k) => n + (k.still + k.moving) * (k.close?.vertices ?? 0) / 3, 0), drawn: stats.triangles, shadowKb: shadowSize * shadowSize * 4 / 1024 }),
    stop: () => { stopped = true; stopBaking(); listening.abort(); gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
