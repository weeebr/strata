import { shape } from './models-base.js'

const pack = (variant) => shape((p) => {
  const rand = (k) => { const v = Math.sin((k + 1) * 12.9898 + variant * 78.233) * 43758.5453; return v - Math.floor(v) }
  const seeds = [[0, 0], ...[[5, .38], [9, .74]].flatMap(([count, far], ring) => Array.from({ length: count }, (_, i) => { const a = (i + rand(ring * 20 + i) * .6) / count * Math.PI * 2; return [Math.cos(a) * far, Math.sin(a) * far] }))].map(([x, z], i) => [x + (rand(i + 50) - .5) * .22, z + (rand(i + 80) - .5) * .22])
  const clip = (cell, nx, nz, reach) => cell.flatMap((a, i) => {
    const b = cell[(i + 1) % cell.length], da = a[0] * nx + a[1] * nz - reach, db = b[0] * nx + b[1] * nz - reach
    return [...da <= 0 ? [a] : [], ...da * db < 0 ? [[a[0] + (b[0] - a[0]) * da / (da - db), a[1] + (b[1] - a[1]) * da / (da - db)]] : []]
  })
  const hex = Array.from({ length: 6 }, (_, i) => { const a = (i + .5) * Math.PI / 3; return [Math.cos(a) * 1.15, Math.sin(a) * 1.15] })
  seeds.forEach(([x, z], n) => {
    if (n > 5 && rand(n + 110) < .2) return
    let cell = hex
    for (let i = 0; i < 6; i++) cell = clip(cell, Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3), .875 + (rand(n * 7 + i + 320) - .45) * .24)
    for (const [ox, oz] of seeds) if (ox !== x || oz !== z) cell = clip(cell, ox - x, oz - z, (ox * ox + oz * oz - x * x - z * z) / 2)
    if (cell.length < 3) return
    const cx = cell.reduce((s, v) => s + v[0], 0) / cell.length, cz = cell.reduce((s, v) => s + v[1], 0) / cell.length
    const roll = rand(n + 140), brash = n > 0 && roll < .24, berg = roll > .84
    const gap = .012 + rand(n + 170) * .03 + (brash ? .07 : 0)
    const toward = (points, keep, ox = 0, oz = 0) => points.map(([px, pz]) => [cx + ox + (px - cx) * keep, cz + oz + (pz - cz) * keep])
    const rim = cell.flatMap((a, i) => {
      const b = cell[(i + 1) % cell.length], bend = (rand(n * 9 + i) - .5) * .28
      return [a, [(a[0] + b[0]) / 2 + (a[1] - b[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend]]
    }).map(([px, pz]) => { const keep = Math.max(.2, 1 - gap / (Math.hypot(px - cx, pz - cz) || 1)); return [cx + (px - cx) * keep, cz + (pz - cz) * keep] })
    const slab = (points, low, top, face, side, mx, mz, peak = top) => points.forEach(([ax, az], i) => {
      const [bx, bz] = points[(i + 1) % points.length], out = [(ax + bx) / 2 - mx, 0, (az + bz) / 2 - mz]
      p.paint(face); p.face3([mx, peak, mz], [ax, top, az], [bx, top, bz], [0, 1, 0])
      if (side === null) return
      p.paint(side); p.face3([ax, low, az], [bx, low, bz], [bx, top, bz], out); p.face3([ax, low, az], [bx, top, bz], [ax, top, az], out)
    })
    const high = brash ? .01 : berg ? .05 : .018 + rand(n + 200) * .012
    slab(toward(rim, 1.06), 0, .003, brash ? 0x86b7c6 : 0x9accd6, null, cx, cz)
    slab(rim, -.02, high, [0xe9f0f3, 0xdde9ee, 0xd0e0e7][n % 3], 0x6b9fb6, cx, cz)
    if (berg) {
      const ox = (rand(n + 230) - .5) * .06, oz = (rand(n + 260) - .5) * .06
      const crown = toward(rim.filter((_, i) => i % 2 === 0), .55, ox, oz)
      slab(crown, high, high + .022, 0xf6f9fb, 0xbcd3dd, cx + ox, cz + oz, high + .05 + rand(n + 290) * .03)
    } else if (!brash && !p.coarse) {
      const ox = (rand(n + 230) - .5) * .1, oz = (rand(n + 260) - .5) * .1
      slab(toward(rim, .3 + rand(n + 290) * .16, ox, oz), high, high + .001, 0xf4f8fa, null, cx + ox, cz + oz, high + .012)
    }
    if (p.coarse) return
    for (let k = 0; k < (brash ? 3 : 1); k++) {
      const [ax, az] = rim[Math.floor(rand(n * 13 + k + 350) * rim.length)], a = rand(n * 13 + k + 380) * Math.PI * 2, size = .018 + rand(n * 13 + k + 410) * .03
      const bx = ax + (ax - cx) * .12, bz = az + (az - cz) * .12
      slab([0, 1, 2, 3].map((i) => { const turn = a + i * Math.PI / 2, far = size * (i % 2 ? .65 : 1); return [bx + Math.cos(turn) * far, bz + Math.sin(turn) * far] }), -.01, .012 + k * .002, 0xe4eef2, 0x6b9fb6, bx, bz)
    }
  })
})

export const modelsIce = { pack0: pack(1), pack1: pack(2), pack2: pack(3) }
