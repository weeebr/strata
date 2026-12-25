import { game } from './page.js'

const full = matchMedia('(display-mode: fullscreen)')
let push = [0, 0], running = false

const slide = () => {
  running = !!(push[0] || push[1]) && !document.querySelector('dialog[open], #menu:popover-open')
  if (!running) return
  game.world.pan(...push)
  requestAnimationFrame(slide)
}

addEventListener('pointermove', (e) => {
  const side = (at, size) => at <= 2 ? 14 : at >= size - 3 ? -14 : 0
  push = e.pointerType === 'mouse' && full.matches && !e.buttons && game.world ? [side(e.clientX, innerWidth), side(e.clientY, innerHeight)] : [0, 0]
  if (!running) slide()
})

document.documentElement.addEventListener('pointerleave', () => push = [0, 0])
addEventListener('blur', () => push = [0, 0])
