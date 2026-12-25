import { root3, detail, patch, slotFloats, blocks, lake, grassland, plains, desert, tundra, snow, mountains, forest, rainforest, marsh, clamp } from './world-tables.js'

export const groundWorld = async (live) => {
  const { chance, smooth, radius, hexAt, extent, tiles, gl, r, q, hexes, noise, near, X, Z, sample, heightOf, attribute, rest } = live
  const noiseSize = 256, noiseData = new Uint8Array(noiseSize * noiseSize * 4)
  const sums = new Float64Array(noiseSize * noiseSize), from = new Uint8Array(noiseSize), to = new Uint8Array(noiseSize), part = new Float64Array(noiseSize)
  for (let c = 0; c < 4; c++) {
    await rest()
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

  await rest()
  const maskSize = radius > 16 ? 512 : 256, maskHex = new Int16Array(maskSize * maskSize)
  for (let j = 0; j < maskSize; j++) for (let i = 0; i < maskSize; i++) maskHex[j * maskSize + i] = hexAt(((i + .5) / maskSize * 2 - 1) * extent, ((j + .5) / maskSize * 2 - 1) * extent)
  await rest()
  live.revealAt = -9
  const sharpMask = new Uint8Array(maskSize * maskSize * 2), softMask = new Uint8Array(sharpMask.length)
  live.painted = null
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
    const [l, t, r, b] = live.painted ? [Math.min(changed[0], live.painted[0]), Math.min(changed[1], live.painted[1]), Math.max(changed[2], live.painted[2]), Math.max(changed[3], live.painted[3])] : [0, 0, maskSize, maskSize]
    live.painted = changed
    live.masks.reverse()
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, maskSize)
    live.masks.forEach((mask, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, mask); if (i || live.revealAt === -9) gl.texSubImage2D(gl.TEXTURE_2D, 0, l, t, r - l, b - t, gl.RG, gl.UNSIGNED_BYTE, softMask, (t * maskSize + l) * 2) })
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0)
    live.revealAt = live.clock
  }

  const hexSize = radius * 2 + 3, hexData = new Uint8Array(hexSize * hexSize * 4)
  live.hexDirty = false, live.priorFlags = new Map()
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
    gl.bindBuffer(gl.ARRAY_BUFFER, live.groundBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, h * patch * 24, bytes)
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
  live.tracks = [], live.paved = '', live.tunnels = new Set(), live.tainted = new Set()
  const digRivers = (x0 = 0, z0 = 0, x1 = riverSize - 1, z1 = riverSize - 1) => {
    for (let j = z0; j <= z1; j++) for (let i = x0, k = j * riverSize + x0; i <= x1; i++, k++) { banks[k] = .3; riverData[k * 4 + 1] = riverData[k * 4 + 2] = 128; riverData[k * 4 + 3] = 255 }
    for (const lines of courses) for (const { points } of lines ?? []) for (let s = 1; s < points.length; s++) {
      const [ax, az, aw] = points[s - 1], [bx, bz, bw] = points[s], dx = bx - ax, dz = bz - az, long = dx * dx + dz * dz || 1e-6, way = Math.sqrt(long), reach = .3 + bw
      for (let j = Math.max(z0, cell(Math.min(az, bz) - reach)), end = Math.min(z1, cell(Math.max(az, bz) + reach)); j <= end; j++) for (let i = Math.max(x0, cell(Math.min(ax, bx) - reach)), stop = Math.min(x1, cell(Math.max(ax, bx) + reach)); i <= stop; i++) {
        const x = (i + .5) * texel - extent, z = (j + .5) * texel - extent, u = clamp(((x - ax) * dx + (z - az) * dz) / long, 0, 1), ox = x - ax - dx * u, oz = z - az - dz * u, d = Math.sqrt(ox * ox + oz * oz) - aw - (bw - aw) * u, k = j * riverSize + i
        if (d < banks[k]) { banks[k] = d; riverData[k * 4 + 1] = 128 + dx / way * 127; riverData[k * 4 + 2] = 128 + dz / way * 127 }
      }
    }
    for (const [ax, az, bx, bz, rail] of live.tracks) {
      const dx = bx - ax, dz = bz - az, long = dx * dx + dz * dz || 1e-6
      for (let j = Math.max(z0, cell(Math.min(az, bz) - .4)), end = Math.min(z1, cell(Math.max(az, bz) + .4)); j <= end; j++) for (let i = Math.max(x0, cell(Math.min(ax, bx) - .4)), stop = Math.min(x1, cell(Math.max(ax, bx) + .4)); i <= stop; i++) {
        const x = (i + .5) * texel - extent, z = (j + .5) * texel - extent, u = clamp(((x - ax) * dx + (z - az) * dz) / long, 0, 1), k = (j * riverSize + i) * 4 + 3
        const off = Math.hypot(x - ax - dx * u, z - az - dz * u)
        riverData[k] = Math.min(riverData[k], (rail ? Math.abs(off - .075) * 1.8 : off) / .4 * 255)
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
        const cx = live.view[0] * px + live.view[4] * py + live.view[8] * pz + live.view[12], cy = live.view[1] * px + live.view[5] * py + live.view[9] * pz + live.view[13], cw = live.view[3] * px + live.view[7] * py + live.view[11] * pz + live.view[15]
        left += cx < -cw; right += cx > cw; under += cy < -cw; over += cy > cw; behind += cw < 0
      }
      inView[b] = left === 8 || right === 8 || under === 8 || over === 8 || behind === 8 ? 0 : 1
    }
  }
  Object.assign(live, { stream, courses, wooded, glade, blockOf, layGround, climates, hexSlot, hexData, reflow, digRivers, paintMask, inView, runs, aimSlots, sendHexes, cull, noiseSize, noiseData, maskSize, softMask, hexSize, triangles, riverSize, riverData })
}
