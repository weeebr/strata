import { drawSide } from './hud.js'
import { $, game } from './page.js'
import { choose } from './play.js'

const sheets = matchMedia('(max-width: 700px), (max-height: 500px) and (pointer: coarse)')
const settle = 200

const scrollers = (from, sheet) => {
  const list = []
  for (let e = from; e && e !== sheet.parentElement; e = e.parentElement)
    if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) list.push(e)
  return list
}

const grows = (sheet) => sheet.id === 'side' && (sheet.classList.contains('city') || [sheet, ...sheet.querySelectorAll('*')].some((e) => scrollers(e, sheet)[0] === e))

const free = (sheet) => Object.assign(sheet.style, { height: '', maxHeight: '', translate: '', transition: '' })

const tallness = (sheet, full) => {
  const was = sheet.classList.contains('full'), kept = sheet.style.cssText
  free(sheet)
  sheet.style.transition = 'none'
  sheet.classList.toggle('full', full)
  const height = sheet.offsetHeight
  sheet.classList.toggle('full', was)
  sheet.style.cssText = kept
  return height
}

const glide = (sheet, to, done) => {
  sheet.style.transition = `height ${settle}ms ease-out, translate ${settle}ms ease-out`
  Object.assign(sheet.style, to)
  clearTimeout(sheet.gliding)
  sheet.gliding = setTimeout(done, settle)
}

const stopAt = (sheet, full) => {
  const from = sheet.offsetHeight
  game.full = full
  drawSide()
  const to = tallness(sheet, full)
  Object.assign(sheet.style, { transition: 'none', height: `${from}px`, maxHeight: 'none', translate: '' })
  sheet.offsetHeight
  glide(sheet, { height: `${to}px` }, () => free(sheet))
}

const shutSheet = (sheet) => glide(sheet, { translate: `0 ${sheet.offsetHeight + 24}px` }, () => {
  free(sheet)
  if (sheet.id === 'war') return sheet.close()
  game.full = false
  choose(game.back, -1)
})

let hold = null

const start = (sheet, e) => {
  hold = null
  if (!sheets.matches || e.touches.length > 1) return
  const { clientX, clientY } = e.touches[0]
  hold = { sheet, x: clientX, y: clientY, from: clientY, target: e.target, dragging: false, trail: [[e.timeStamp, clientY]] }
}

const move = (e) => {
  if (!hold || e.touches.length > 1) return
  const { sheet } = hold, { clientX, clientY } = e.touches[0]
  if (!hold.dragging) {
    const dx = clientX - hold.x, dy = clientY - hold.y
    if (!dx && !dy) return
    const full = sheet.classList.contains('full')
    const more = !full && grows(sheet)
    const atTop = scrollers(hold.target, sheet).every((list) => list.scrollTop <= 0)
    if (!e.cancelable) return (hold = null)
    const own = Math.abs(dx) <= Math.abs(dy) && (dy < 0 ? more : atTop)
    if (Math.hypot(dx, dy) < 8) return own && e.preventDefault()
    if (!own) return (hold = null)
    clearTimeout(sheet.gliding)
    const height = sheet.offsetHeight
    free(sheet)
    Object.assign(hold, { dragging: true, full, height, open: full ? tallness(sheet, false) : height, top: full || !more ? height : tallness(sheet, true), y: clientY })
    sheet.style.transition = 'none'
    sheet.style.maxHeight = 'none'
  }
  e.preventDefault()
  const wanted = hold.height - (clientY - hold.y)
  sheet.style.height = `${Math.min(hold.top, Math.max(hold.open, wanted))}px`
  sheet.style.translate = `0 ${Math.max(0, hold.open - wanted)}px`
  const recent = hold.trail.filter(([time]) => e.timeStamp - time < 100)
  hold.trail = [...recent.length ? recent : hold.trail.slice(-1), [e.timeStamp, clientY]]
}

const end = (e) => {
  const held = hold
  hold = null
  if (!held?.dragging) return
  if (e.cancelable) e.preventDefault()
  const { sheet, full, trail } = held
  const y = e.changedTouches[0].clientY, moved = y - held.from
  const [time, then] = trail[0], speed = (y - then) / Math.max(16, e.timeStamp - time)
  const down = speed > .4 || (moved > 60 && speed > -.2)
  if (full) {
    if (speed > 1.2 && moved > innerHeight * .4) return shutSheet(sheet)
    return stopAt(sheet, !down)
  }
  if (down && moved > 0) return shutSheet(sheet)
  if (sheet.id === 'side' && held.top > held.open && (speed < -.4 || (moved < -40 && speed < .2))) return stopAt(sheet, true)
  glide(sheet, { height: `${held.open}px`, translate: '0 0' }, () => free(sheet))
}

for (const sheet of [$('side'), $('war')]) {
  sheet.addEventListener('touchstart', (e) => start(sheet, e), { passive: true })
  sheet.addEventListener('touchmove', move, { passive: false })
  sheet.addEventListener('touchend', end)
  sheet.addEventListener('touchcancel', end)
}
