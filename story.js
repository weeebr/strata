import { request, say } from './link.js'
import { $, css, eras, fill, fixedColours, game, levelNames, paint, raiderColour, verbs } from './page.js'
import { confirmThen, turnList } from './screens.js'

export const endTurns = () => {
  const { moments, timeline } = game.state
  if (!timeline.length) return ''
  const whole = timeline.length > moments.length && game.story
  let era = -1
  const list = whole
    ? timeline.map(([turn, text, hex, at]) => {
      const opened = at > era ? fill('story-era', { art: Math.min(at, 5), name: (game.rules.eras ?? eras)[at] }) : ''
      era = Math.max(era, at)
      return opened + turnList([['', `Turn ${turn}. ${text}`, hex]])
    }).join('')
    : turnList(moments.map(([turn, text, hex], i) => [i + 1, `Turn ${turn}. ${text}`, hex]))
  const tabs = timeline.length > moments.length ? ['Turning points', 'Timeline'].map((name, i) => fill('story', { i, name, on: String(i === (whole ? 1 : 0)) })).join('') : ''
  return fill('end-turns', { title: whole ? 'Your story' : moments.length === 5 ? 'Five turns that decided it' : 'Turns that decided it', tabs, list })
}

export const endActions = {
  story: ({ b }) => {
    game.story = +b
    document.querySelector('#end .story').outerHTML = endTurns()
  },
  retire: () => {
    $('menu').hidePopover()
    confirmThen('Give up this game? It ends now and counts as a defeat.', 'Retire', () => say([verbs.retire, 0, 0]), game.rules.nations[game.state.nations[0].type].name)
  },
  fame: async () => {
    $('fame').showModal()
    const rows = await request('/finished')
    const first = [...new Map(rows.map((r) => [r.run, r])).values()].filter((r) => r.score >= 0).sort((a, b) => b.won - a.won || b.score - a.score || a.turn - b.turn).slice(0, 10)
    paint($('fame-body'), !first.length ? fill('fame-empty') : fill('fame-list', { rows: first.map((r) => fill('fame-row', {
      name: r.name, nation: fill('nation', { colour: css(fixedColours[r.name] ?? raiderColour) }), score: r.score,
      about: `${r.won ? `Won ${r.how}` : r.how === 'by retiring' ? 'Retired' : `Lost ${r.how}`} on turn ${r.turn}. ${{ 1: 'Duel', 2: 'Compact', 3: 'Tiny', 5: 'Small', 7: 'Standard', 9: 'Large', 11: 'Huge' }[r.rivals]} map, ${levelNames[r.level]}, ${new Date(r.date.replace(' ', 'T')).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`,
    })).join('') }))
  },
}

$('menu').addEventListener('beforetoggle', (e) => {
  if (e.newState === 'open') $('retire-menu').hidden = !game.state || !!game.sim || !!game.pair || !!game.state.ending || !game.state.nations[0].alive
})
