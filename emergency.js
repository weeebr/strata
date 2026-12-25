import { fill, game, nationName } from './page.js'
import standIns from './pictures.js'

const joiners = (e) => e.members.map(([n, why]) => {
  const reason = ['lost it', `friend of ${nationName(e.victim)}`, 'grievances', 'agenda'][why]
  return reason ? `${nationName(n)} (${reason})` : nationName(n)
}).join(', ')

const stakes = (e) => `${e.left} turns. Freed: they share ${e.gold} gold. Held: the holder\u2019s cities hit harder.`

export const emergencyMoments = (state, before) => (state.emergencies ?? [])
  .filter((e) => (!e.open || e.victim === 0) && !before.emergencies?.some((o) => o.city === e.city && o.target === e.target) && !state.picks?.some((p) => p.kind === 'emergency'))
  .map((e) => ({
    id: 19, owner: e.target, symbol: 'capital', hex: state.cities.find((c) => c.name === e.name)?.hex,
    headline: e.target === 0 ? 'Emergency against you' : e.victim === 0 ? `Emergency: free ${e.name}` : `Emergency over ${e.name}`,
    sentence: `Joining: ${joiners(e)}. ${e.open ? `The war for ${e.name} has begun.` : `War for ${e.name} starts next turn.`}`,
    numbers: stakes(e), time: 7000,
  }))

export const askedHead = (pick, title) => {
  const nation = pick.kind === 'emergency' ? game.state.emergencies?.find((e) => !e.open && !e.member)?.target : pick.nation
  const type = nation > 0 ? game.state.nations[nation].type : -1
  return type >= 0 ? fill('face-head', { art: standIns[`figure-${type}`] ?? `figure-${type}`, title }) : fill('head', { title })
}

export const askedText = (pick) => {
  const e = pick.kind === 'emergency' && game.state.emergencies?.find((o) => !o.open && !o.member)
  return e ? `${pick.text.replace('a city from', `${e.name} from`).replace('from An unknown nation', 'from a nation you have not met')} Joining: ${joiners(e)}.` : pick.text
}
