import { $, fill, game, paint } from './page.js'
import { words } from './nation-words.js'

export const showIntro = (i) => {
const n = game.rules.nations[i]
const gifts = words[n.name]?.map(([title, line]) => fill('nation-gift', { title, line })).join('') ?? n.text
$('intro').style.setProperty('--scene', `url(bg-nation-${i}.webp)`)
paint($('intro-body'), fill('intro', { name: n.name, ruler: n.leader.name, years: n.leader.years, gifts, speech: n.leader.lines.intro }))
$('intro').showModal()
}
