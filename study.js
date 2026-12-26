import { artOf } from './done-card.js'
import { fill, game, icon, inTurns, noUnlocks, stat } from './page.js'
import { culture, deedOf, turnsToLearn } from './tree.js'
import { civicMarks, techMarks } from './tree-marks.js'

export const studyPanel = () => {
const s = game.state, civics = game.sel.kind === 'civics', c = civics && culture()
const most = s.beyond ? 200 : Math.min(200, s.turns - s.turn)
const rows = civics ? (c?.open ?? []).map(([i, cost, , turns]) => {
const civic = game.rules.civics[i]
return fill('study-row', {
act: 'civic', id: i, name: civic.name, chosen: String(i === c.current), advised: String(i === s.advice?.civic[0]), deed: deedOf(i, true),
note: `${cost} ${stat('culture', 'culture')}${turns > 0 && turns <= most ? `, ${inTurns(turns)}` : ''}`,
style: `--pic: ${artOf('civic', civic.name).replaceAll('"', "'") || 'none'}`, unlocks: civicMarks(civic) || noUnlocks,
})
}) : s.studies.map(([t, cost, progress]) => {
const name = game.rules.techs[t].name, turns = s.science && turnsToLearn(t, cost, progress)
return fill('study-row', {
act: 'study', id: t, name, chosen: String(t === s.research), advised: String(t === s.advice?.tech[0]), deed: deedOf(t),
note: `${cost} ${stat('science', 'science')}${turns && turns <= most ? `, ${inTurns(turns)}` : ''}`, style: '', unlocks: techMarks(name) || noUnlocks,
})
})
return fill('study-panel', { title: civics ? 'Civics' : 'Research', icon: icon(civics ? 'culture' : 'science'), rows: rows.join(''), branch: civics ? 'civics' : 'techs', tree: civics ? 'Full civics tree' : 'Full technology tree' })
}
