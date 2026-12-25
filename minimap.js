import { $, css, game } from './page.js'

export const spot = (hex) => [110 + (game.world.X[hex] - game.centre[0]) * game.scale, 75 + (game.world.Z[hex] - game.centre[1]) * game.scale]

export const drawMinimap = () => {
  const s = game.state, { X, Z } = game.world
  const colours = { Ocean: '#5d87a8', Coast: '#86adc4', Lake: '#86adc4', Grassland: '#8fa861', Plains: '#c3b56c', Desert: '#e0cb90', Tundra: '#a9a78f', Snow: '#eceae2', Mountains: '#7d7268' }
  const key = `${s.run} ${game.colours} ${game.mapRev} ${devicePixelRatio}`
  if (game.chart?.key === key) return drawFrame()
  const seen = game.tiles.filter(Boolean).map((tile) => tile.hex)
  const xs = seen.map((h) => X[h]), zs = seen.map((h) => Z[h])
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...zs), bottom = Math.max(...zs)
  game.centre = [(left + right) / 2, (top + bottom) / 2]
  game.scale = Math.min(9, 106 / ((right - left) / 2 + 1), 71 / ((bottom - top) / 2 + 1))
  const towns = s.cities.map((c) => [c.hex, c.owner, c.capital])
  const ratio = devicePixelRatio, sheet = document.createElement('canvas')
  sheet.width = 220 * ratio
  sheet.height = 150 * ratio
  const pen = sheet.getContext('2d')
  pen.scale(ratio, ratio)
  const dot = (hex, size, colour) => {
    pen.fillStyle = colour
    pen.beginPath()
    pen.arc(...spot(hex), size, 0, Math.PI * 2)
    pen.fill()
  }
  for (const t of game.tiles.filter(Boolean)) {
    dot(t.hex, game.scale * 1.05, colours[game.rules.terrains[t.terrain].name])
    if (t.owner < 0) continue
    pen.globalAlpha = .5
    dot(t.hex, game.scale * 1.05, css(game.colours[t.owner]))
    pen.globalAlpha = 1
  }
  for (const [hex, owner, capital] of towns) {
    if (capital) dot(hex, 6, '#2a2119')
    dot(hex, capital ? 4.5 : 4, '#faf6ec')
    dot(hex, 3, css(game.colours[owner]))
  }
  game.chart = { key, sheet }
  drawFrame()
  if (!game.sim && game.shot !== `${s.run} ${s.turn}`) {
    game.shot = `${s.run} ${s.turn}`
    ;(window.requestIdleCallback ?? setTimeout)(() => keepShot(s.run, sheet))
  }
}

export const keepShot = (run, sheet) => {
  const small = document.createElement('canvas')
  small.width = 176
  small.height = 120
  small.getContext('2d').drawImage(sheet, 0, 0, small.width, small.height)
  const others = Object.keys(localStorage).filter((k) => k.startsWith('shot:') && k !== 'shot:' + run).sort()
  for (const key of others.slice(0, -29)) localStorage.removeItem(key)
  try {
    localStorage['shot:' + run] = small.toDataURL('image/webp', .7)
  } catch {
    for (const key of others) localStorage.removeItem(key)
  }
}

export const drawFrame = () => {
  const map = $('minimap'), ratio = devicePixelRatio
  if (!game.chart) return
  const corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => {
    for (let reach = 1; reach > 0; reach -= .1) {
      const hex = game.world.pick(innerWidth * (.5 + (x - .5) * reach), innerHeight * (.5 + (y - .5) * reach))
      if (hex >= 0) return spot(hex).map(Math.round)
    }
  }).filter(Boolean)
  const view = `${game.chart.key} ${corners}`
  if (map.view === view) return
  map.view = view
  map.width = 220 * ratio
  map.height = 150 * ratio
  map.style.maxWidth = '220px'
  const pen = map.getContext('2d')
  pen.drawImage(game.chart.sheet, 0, 0)
  pen.scale(ratio, ratio)
  pen.strokeStyle = '#f4eddf'
  pen.lineWidth = 1.5
  pen.beginPath()
  for (const corner of corners) pen.lineTo(...corner)
  pen.closePath()
  pen.stroke()
}
