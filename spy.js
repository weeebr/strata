import { $, fill, game, paint, verbs } from './page.js'
import { say } from './link.js'
import { drawGreat } from './great.js'

export const drawSpies = () => {
const rows = (game.state.spies ?? []).map((spy) => fill('spy-row', { level: spy.level, status: spy.status, mood: spy.idle ? 'ready' : '',
orders: Object.entries(Object.groupBy(spy.options, (option) => option.town)).map(([town, options]) => fill('spy-town', { town,
orders: options.map((option) => fill('spy-order', { spy: spy.id, b: option.b, label: option.label, note: option.note })).join('') })).join('') })).join('')
paint($('spy-body'), rows || fill('spy-none', {}))
}

export const spyActions = {
spies: () => { $('menu').hidePopover(); drawSpies(); $('spy').showModal() },
spysend: ({ a, b }) => say([verbs.spy, +a, +b]),
}
