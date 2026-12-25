import { $, game, still } from './page.js'

export const reward = (el) => {
  if (!el?.checkVisibility() || still.matches) return
  const { left, top, width, height } = el.getBoundingClientRect()
  const ring = document.createElement('i')
  ring.className = 'reward'
  Object.assign(ring.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` })
  ;(el.closest('dialog[open]') ?? document.body).append(ring)
  ring.animate([{ opacity: 0, scale: 1 }, { opacity: 1, scale: 1.06, offset: .2 }, { opacity: 0, scale: 1.3 }], { duration: 800, easing: 'ease-out' }).onfinish = () => ring.remove()
}

export const rewards = (state, before) => {
  if (game.sim || before?.run !== state.run) return
  if (state.techs.length > before.techs.length) reward($('open-research'))
  if (state.civics?.known.length > before.civics?.known.length) reward($('stats').querySelector('.y4'))
  if (state.turn === before.turn && state.gold < before.gold) reward($('stats').querySelector('.y2'))
}
