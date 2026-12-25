import { $, fill, game, icon } from './page.js'
import { draw } from './hud.js'
import { say } from './link.js'

const pinIcons = [['city', 'City'], ['capital', 'Star'], ['food', 'Food'], ['production', 'Production'], ['gold', 'Gold'], ['o-fortify', 'Defence']]

export const pinParts = (text) => {
  const cut = text.indexOf(' '), at = +(cut < 0 ? text : text.slice(0, cut))
  return { at, icon: icon(pinIcons[at]?.[0] ?? 'city'), name: cut < 0 ? '' : text.slice(cut + 1) }
}

export const pinRow = (hex) => {
  if (game.state.ending) return ''
  const text = game.state.pins?.find(([at]) => at === hex)?.[1]
  const pin = text === undefined ? null : pinParts(text)
  if (game.renaming !== `p${hex}`) return fill('pin', { hex, label: pin ? `Change pin ${pin.name}` : 'Pin this tile', remove: pin ? fill('pin-remove', { hex }) : '' })
  const icons = pinIcons.map(([symbol, name], i) => fill('pin-icon', { i, name, icon: icon(symbol), pressed: String(i === (pin?.at ?? 0)) })).join('')
  return fill('pin-edit', { hex, at: pin?.at ?? 0, name: pin?.name ?? '', icons })
}

export const rename = ({ b }) => {
  game.renaming = b
  game.due = 0
  draw()
  const field = $('side').querySelector('input.renaming')
  field?.focus()
  field?.select()
}

export const pinicon = ({ b }) => {
  const field = $('side').querySelector('input.renaming')
  if (field) settle(field, true, b)
}

export const unpin = ({ b }) => void say(['name', 'p', +b, ''])

const settle = (field, keep, picked) => {
  const key = game.renaming
  if (!key || key !== field.dataset.b) return
  game.renaming = ''
  const name = field.value.replace(/\s+/g, ' ').replace(/[<>&"\\\p{C}]/gu, '').trim()
  const pin = key[0] === 'p'
  if (keep && (pin ? picked !== undefined || name !== field.defaultValue || !game.state.pins?.some(([at]) => at === +key.slice(1)) : name !== field.defaultValue)) void say(['name', key[0], +key.slice(1), pin ? `${picked ?? field.dataset.icon} ${name}`.trim() : name])
  else draw()
}

$('side').addEventListener('keydown', (e) => {
  if (!e.target.matches('input.renaming')) return
  e.stopPropagation()
  if (e.key === 'Enter' || e.key === 'Escape') {
    e.preventDefault()
    settle(e.target, e.key === 'Enter')
  }
})

$('side').addEventListener('mousedown', (e) => {
  if (e.target.closest('[data-act=pinicon]')) e.preventDefault()
})

$('side').addEventListener('focusout', (e) => {
  if (e.target.matches('input.renaming') && e.relatedTarget?.dataset.act !== 'pinicon') setTimeout(() => settle(e.target, e.target.dataset.b[0] !== 'p' || !!e.target.value.trim()))
})
