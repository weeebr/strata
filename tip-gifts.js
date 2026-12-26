import { fill, game, inTurns, yieldNames } from './page.js'
import { perks, role } from './tips.js'
import { civicGifts, giftPicture, techGifts } from './tree-marks.js'

export const techRows = (name, spearEdge) => techGifts(name).map((gift) => row(gift, spearEdge, name)).join('')

export const civicTip = (id, spearEdge) => {
const civic = game.rules.civics[id], s = game.state
if (!civic || !s.civics) return null
const { known, open, inspirations } = s.civics
const entry = open.find(([i]) => i === id), [have, need, done] = inspirations?.[id] ?? []
const line = (text) => fill('tip-line', { text })
const missing = civic.needs.filter((name) => !known.includes(game.rules.civics.findIndex((x) => x.name === name)))
const when = known.includes(id) ? 'Known' : entry?.[3] > 0 ? `${civic.cost} culture, ${inTurns(entry[3])}` : `${civic.cost} culture${entry || !missing.length ? '' : `, first ${missing.join(' and ')}`}`
const deed = done ? [line(`Inspiration earned: ${civic.deed}`)] : need && !known.includes(id) ? [line(`Inspiration: ${civic.deed}${need > 1 ? ` (${have} of ${need})` : ''}`)] : []
const { things, words } = civicGifts(civic)
const after = game.rules.civics.filter((x) => x.needs.includes(civic.name)).map((x) => x.name)
return { title: civic.name, lines: [...s.advice?.civic[0] === id ? [line(`Your adviser recommends this: ${s.advice.civic[1]}.`)] : [], line(when), ...deed, things.map((gift) => row(gift, spearEdge)).join(''), ...words.map(line)], more: after.length ? [`Opens the way to ${after.join(', ')}`] : [] }
}

const row = ([prefix, x], spearEdge, study) => {
const better = prefix === 'i' && x.upgrades?.find((u) => (u.tech ?? u.civic) === study)
const what = {
gov: () => x.text,
card: () => x.text,
b: () => perks(x, game.rules.tuning).split('; ').slice(0, 2).join('; ') || x.text.split(/\. /)[0],
i: () => better ? better.yield.map((v, i) => v ? `+${v} ${yieldNames[i]}` : '').filter(Boolean).join(', ') : x.text,
r: () => 'Now shows on the map.',
unit: () => `${role(x, spearEdge).split(/[.;] |\.$/)[0]}.${x.strength ? ` Strength ${x.strength}${x.ranged ? `, ranged ${x.ranged}` : ''}.` : ''}`,
}[prefix]()
return fill('tip-gift', { kind: prefix === 'card' ? 'policy' : prefix, key: x.name, pic: prefix === 'card' ? '' : `background-image:url(${giftPicture(prefix, x)})`, name: `${prefix === 'r' ? 'Reveals ' : better ? 'Better ' : ''}${x.name}${x.wonder ? ' (wonder)' : ''}`, what })
}
