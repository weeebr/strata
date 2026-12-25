import { drawSide } from './hud.js'
import { say } from './link.js'
import { $, fill, game, inTurns, itemName, selectedCity, turnsFor, verbs } from './page.js'

const takeOut = 31

export const queueList = (c) => {
  const project = (item) => item >= 100 && !!game.rules.buildings[item - 100].convert
  const work = (item) => c.options.find(([i]) => i === item)
  let left = Math.max(0, c.cost - c.stock)
  const rows = c.queue.map((item, i) => {
    const at = i + 1, [, cost, have] = work(item) ?? [], last = at === c.queue.length
    if (cost !== undefined) left += cost - have
    return fill('queued', {
      at, item, name: itemName(item), time: project(item) ? 'repeats' : cost === undefined || project(c.item) ? '' : inTurns(turnsFor(left, c.rate ?? c.yield[1])),
      up: at * 32 + at - 1, down: at * 32 + at + 1, out: at * 32 + takeOut,
      first: project(item) ? 'disabled' : '', last: last || project(c.queue[i]) ? 'disabled' : '',
    })
  }).join('')
  const on = game.queuing === c.id
  const toggle = c.item < 0 || project(c.queue.at(-1) ?? c.item) ? '' : fill('then', { on: String(on), text: on ? 'Adding' : 'Add to queue' })
  return (rows ? fill('queue', { rows }) : '') + toggle
}

export const produce = async (item, keys) => {
  const id = selectedCity().id, front = keys.ctrlKey || keys.metaKey
  if (!front && !keys.shiftKey && game.queuing !== id) {
    $('side').querySelector('.scroll').scrollTo(0, 0)
    return say([verbs.produce, id, item])
  }
  await say([verbs.queue, id, item])
  const waiting = selectedCity()?.queue.length
  if (front && !game.state.refused && waiting > 1) await reorder(waiting * 32 + 1)
}

export const reorder = (change) => say([verbs.reorder, selectedCity().id, change])

export const toggleQueue = () => {
  game.queuing = game.queuing === selectedCity().id ? undefined : selectedCity().id
  drawSide()
}

let dragged = -1
const target = (e) => dragged < 0 ? null : e.target.closest('.queue li, .now[data-b]')

$('side').addEventListener('dragstart', (e) => {
  const row = e.target.closest?.('.queue li')
  dragged = row ? +row.dataset.at : -1
  if (row) e.dataTransfer.setData('text/plain', row.dataset.at)
})
$('side').addEventListener('dragover', (e) => {
  if (target(e)) e.preventDefault()
})
$('side').addEventListener('drop', (e) => {
  const row = target(e)
  if (!row || !selectedCity()) return
  e.preventDefault()
  const to = +(row.dataset.at ?? 0)
  if (to !== dragged) reorder(dragged * 32 + to)
  dragged = -1
})
$('side').addEventListener('dragend', () => {
  dragged = -1
})
