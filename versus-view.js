import { $, game, paint, selectedCity, selectedUnit } from './page.js'
import { neighbours } from './play.js'
import { versusHtml, versusOf } from './versus.js'
import { wayTo } from './way.js'

export const versusAt = (hex) => {
if (hex < 0 || !game.state || game.state.ending || game.drop) return null
const by = selectedCity() ?? selectedUnit()
if (!by) return null
const around = new Set([by.hex])
for (let i = 0; i < (by.volleys ? 0 : game.rules.units[by.type].range ?? 0); ++i) for (const h of [...around]) neighbours(h).forEach((n) => around.add(n))
return versusOf(game.state, game.rules, by, hex, { around, go: wayTo(hex) })
}

export const drawVersus = () => {
const hex = game.hover, el = $('versus')
const aimed = game.aim >= 0 && game.aim === hex, armed = game.armed === hex
const shown = !game.busy && !game.walking && (armed || aimed || matchMedia('(hover: hover)').matches) ? versusAt(hex) : null
el.hidden = !shown
if (!shown) return false
const foot = [shown.foot, armed && 'Tap again to attack.'].filter(Boolean).join(' ')
paint(el, versusHtml(shown, game.colours, foot, aimed ? 'Enter attacks. M next target, Esc stops.' : ''))
place(el, hex, (selectedCity() ?? selectedUnit()).hex)
return true
}

const place = (el, hex, from) => {
const box = (at) => {
const [x, y] = game.world.place(at, .2), next = game.world.place(at + 1, .2)
const r = Math.max(22, Math.min(70, Math.hypot(next[0] - x, next[1] - y) / 2))
return { left: x - r, right: x + r, top: y - r, bottom: y + r }
}
const target = box(hex), attacker = box(from), gap = 8
const w = el.offsetWidth, h = el.offsetHeight, W = document.documentElement.clientWidth, H = innerHeight
const keep = [target, attacker, ...[...document.querySelectorAll('#side, #main, #status, nav, #lenses, #legend, #feed > *, #crest')].filter((e) => e.checkVisibility()).map((e) => e.getBoundingClientRect())]
const fit = (v, size, max) => Math.max(gap, Math.min(max - size - gap, v))
const middle = fit((target.top + target.bottom - h) / 2, h, H), mid = fit((target.left + target.right - w) / 2, w, W)
const spots = [
[target.right + gap, middle], [target.left - gap - w, middle], [attacker.right + gap, middle], [attacker.left - gap - w, middle],
[mid, target.top - gap - h], [mid, target.bottom + gap], [mid, attacker.top - gap - h], [mid, attacker.bottom + gap],
].map(([l, t]) => [fit(l, w, W), fit(t, h, H)])
const covered = ([l, t]) => keep.reduce((all, k) => all + Math.max(0, Math.min(l + w, k.right) - Math.max(l, k.left)) * Math.max(0, Math.min(t + h, k.bottom) - Math.max(t, k.top)), 0)
const [left, top] = spots.reduce((best, spot) => covered(spot) < covered(best) ? spot : best)
el.style.left = Math.round(left) + 'px'
el.style.top = Math.round(top) + 'px'
}
