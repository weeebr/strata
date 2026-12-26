import { $, fill, game, paint } from './page.js'
import { words } from './nation-words.js'
import standIns from './pictures.js'

export const showIntro = (i) => {
const n = game.rules.nations[i]
const gifts = words[n.name]?.map(([title, line]) => fill('nation-gift', { title, line })).join('') ?? n.text
const place = standIns[`scene-place-${i}`]
$('intro').style.cssText = `--scene:url(${place}.webp);--scene-t:var(--t-${place}, none);--figure:url(${standIns[`figure-${i}`] ?? `figure-${i}`}.webp)`
paint($('intro-body'), fill('intro', { name: n.name, ruler: n.leader.name, years: n.leader.years, gifts, speech: n.leader.lines.intro }))
$('intro').showModal()
}
