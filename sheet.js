import { drawSide } from './hud.js'
import { $, game } from './page.js'
import { choose, leave } from './play.js'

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

const glide = (sheet, down, done) => {
  sheet.style.transition = `translate ${settle}ms ease-out`
  sheet.style.translate = `0 ${down}px`
  clearTimeout(sheet.gliding)
  sheet.gliding = setTimeout(() => {
    game.world.rest(false)
    done()
  }, settle)
}

const stopAt = (sheet, full, down) => {
  game.full = full
  glide(sheet, down, () => {
    free(sheet)
    drawSide()
  })
}

const shutSheet = (sheet) => glide(sheet, sheet.offsetHeight + 24, () => {
  free(sheet)
  game.full = false
  choose(sheet.id === 'war' ? null : game.back, -1)
  game.due = 0
  if (sheet.id !== 'war') return
  sheet.addEventListener('close', () => (game.due = 0), { once: true })
  sheet.close()
})

let hold = null

const start = (sheet, e) => {
  if (e.touches.length > 1) return
  const { clientX, clientY } = e.touches[0]
  hold = { sheet, x: clientX, y: clientY, from: clientY, target: e.target, atTop: scrollers(e.target, sheet).every((list) => list.scrollTop <= 0), dragging: false, trail: [[e.timeStamp, clientY]] }
}

const move = (e) => {
  if (!hold || !sheets.matches || e.touches.length > 1) return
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
    if (sheet.style.translate) drawSide()
    free(sheet)
    const height = sheet.offsetHeight, open = full ? tallness(sheet, false) : height
    if (more) sheet.classList.add('full')
    Object.assign(hold, { dragging: true, full, open, top: sheet.offsetHeight, height, y: clientY })
    game.world.rest(true)
    sheet.style.transition = 'none'
  }
  e.preventDefault()
  const wanted = hold.height - (clientY - hold.y)
  sheet.style.translate = `0 ${Math.max(0, hold.top - wanted)}px`
  const recent = hold.trail.filter(([time]) => e.timeStamp - time < 100)
  hold.trail = [...recent.length ? recent : hold.trail.slice(-1), [e.timeStamp, clientY]]
}

const end = (e) => {
  const held = hold
  hold = null
  if (!sheets.matches && held?.sheet.id === 'side' && held.atTop && e.changedTouches[0].clientY - held.from > 60) {
    leave()
    game.due = 0
  }
  if (!held?.dragging) return
  if (e.cancelable) e.preventDefault()
  const { sheet, full, trail } = held
  const y = e.changedTouches[0].clientY, moved = y - held.from
  const [time, then] = trail[0], speed = (y - then) / Math.max(16, e.timeStamp - time)
  const down = speed > .4 || (moved > 60 && speed > -.2), low = held.top - held.open
  if (full) {
    if (speed > 1.2 && moved > innerHeight * .4) return shutSheet(sheet)
    return stopAt(sheet, !down, down ? low : 0)
  }
  if (down && moved > 0) return shutSheet(sheet)
  const up = low > 0 && (speed < -.4 || (moved < -40 && speed < .2))
  stopAt(sheet, up, up ? 0 : low)
}

for (const sheet of [$('side'), $('war')]) {
  sheet.addEventListener('touchstart', (e) => start(sheet, e), { passive: true })
  sheet.addEventListener('touchmove', move, { passive: false })
  sheet.addEventListener('touchend', end)
  sheet.addEventListener('touchcancel', end)
}
