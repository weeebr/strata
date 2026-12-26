import { $, fill, game, paint, verbs } from './page.js'
import { say } from './link.js'
import { drawGreat } from './great.js'

export const drawSpies = () => {
const effects = {
'Listening Post': 'See more of their plans while it runs',
'Gain Sources': 'Better odds in this city for a while',
Counterspy: 'Guard this city against their spies',
'Siphon Funds': 'Take their gold',
'Steal Tech Boost': 'Take a eureka you lack',
'Fabricate Scandal': 'Their suzerain loses 2 envoys',
'Great Work Heist': 'Take one of their great works',
'Sabotage Production': 'Pillage their Industrial Zone',
'Disrupt Rocketry': 'Pillage their Spaceport',
'Recruit Partisans': 'Raiders rise beside the city',
'Neutralize Governor': 'Send their governor away for 8 turns',
}
const rows = (game.state.spies ?? []).map((spy) => fill('spy-row', { level: spy.level, status: spy.status, mood: spy.idle ? 'ready' : '',
orders: Object.entries(Object.groupBy(spy.options, (option) => option.town)).map(([town, options]) => fill('spy-town', { town,
orders: options.map((option) => fill('spy-order', { spy: spy.id, b: option.b, label: option.label, effect: effects[option.label], note: option.note })).join('') })).join('') })).join('')
paint($('spy-body'), rows || fill('spy-none', {}))
}

export const spyActions = {
spies: () => { $('menu').hidePopover(); drawSpies(); $('spy').showModal() },
spysend: ({ a, b }) => say([verbs.spy, +a, +b]),
}
