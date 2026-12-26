import { game } from './page.js'
import standIns from './pictures.js'

const asked = new Set()

export const askAhead = (state) => {
const rules = game.rules, span = rules.tuning.ageTurns, ages = ['dark', 'normal', 'golden', 'heroic']
const soon = [
'm-first-city', 'm-village', 'gov-chiefdom', 'bg-government', 'm-war', 'bg-era-3', 'bg-era-5',
...state.turn > 1 ? [`bg-era-${Math.min(5, Math.max(0, ...state.techs.map((t) => rules.techs[t].era)) + 1)}`, 'bg-era-1'] : [],
...span && (state.turn - 1) % span >= span - 8 ? ages.map((age) => `m-${age}-age`) : [],
...[...state.studies.map(([t]) => `t-${rules.techs[t].name}`), ...(state.civics?.open ?? []).map(([c]) => `c-${rules.civics[c].name}`)].map((file) => standIns[file.toLowerCase().replace(/ /g, '-')] ?? file.toLowerCase().replace(/ /g, '-')),
...state.nations.flatMap((n) => n.type >= 0 ? [`portrait-${n.type}`, `bg-nation-${n.type}`, standIns[`scene-place-${n.type}`], standIns[`figure-${n.type}`] ?? `figure-${n.type}`] : []),
...state.cities.flatMap((c) => {
const wonder = c.owner === 0 && c.item >= game.rules.firstBuilding && rules.buildings[c.item - game.rules.firstBuilding]
if (!wonder?.wonder) return []
const slug = wonder.name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/'/g, '')
return [standIns[`scene-w-${slug.replace(/[^a-z0-9.]+/g, '-')}`] ?? `b-${slug.replace(/ /g, '-')}`]
}),
].map((name) => `${name}.webp`).filter((file) => !asked.has(file))
if (!soon.length) return
for (const file of soon) asked.add(file)
if (navigator.serviceWorker) void navigator.serviceWorker.ready.then(({ active }) => active.postMessage({ soon }))
else for (const file of soon) Object.assign(new Image(), { fetchPriority: 'low', src: file })
}
