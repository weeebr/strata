import { spot } from './minimap.js'
import { fill, game, nationName } from './page.js'
import { gap } from './play.js'
import standIns from './pictures.js'

const joiners = (e) => e.members.map(([n, why]) => {
  const reason = [['lost it', 'struck', 'betrayed'][e.cause], `friend of ${nationName(e.victim)}`, 'grievances', 'agenda'][why]
  return reason ? `${nationName(n)} (${reason})` : nationName(n)
}).join(', ')

const stakes = (e) => e.cause
  ? `${e.left} turns. Take one of their cities: the members share up to ${e.gold} gold. Fail: their cities hit harder.`
  : `${e.left} turns. Freed: they share up to ${e.gold} gold. Held: the holder\u2019s cities hit harder.`

export const emergencyMoments = (state, before) => (state.emergencies ?? [])
  .filter((e) => (!e.open || e.victim === 0) && !before.emergencies?.some((o) => o.city === e.city && o.target === e.target) && !state.picks?.some((p) => p.kind === 'emergency'))
  .map((e) => ({
    id: 19, scene: standIns['scene-emergency'], owner: e.target, symbol: 'capital', hex: state.cities.find((c) => c.name === e.name)?.hex,
    headline: e.target === 0 ? 'Emergency against you' : e.cause ? ['Atomic strike emergency', 'Betrayal emergency'][e.cause - 1] : e.victim === 0 ? `Emergency: free ${e.name}` : `Emergency over ${e.name}`,
    sentence: `Joining: ${joiners(e)}. ${e.cause ? (e.open ? 'The war has begun.' : 'War starts next turn.') : e.open ? `The war for ${e.name} has begun.` : `War for ${e.name} starts next turn.`}`,
    numbers: stakes(e), time: 7000,
  }))

export const askedHead = (pick, title) => {
  const nation = pick.kind === 'emergency' ? game.state.emergencies?.find((e) => !e.open && !e.member)?.target : pick.nation
  const type = nation > 0 ? game.state.nations[nation]?.type ?? -1 : -1
  return type >= 0 ? fill('face-head', { art: standIns[`figure-${type}`] ?? `figure-${type}`, title }) : fill('head', { title })
}

export const askedText = (pick) => {
  const e = pick.kind === 'emergency' && game.state.emergencies?.find((o) => !o.open && !o.member)
  return e ? `${pick.text.replace('a city from', `${e.name} from`)} ${whereIs(pick.hex)}Joining: ${joiners(e)}.` : pick.text
}

export const lapsed = (state, before) => {
  const pick = state.turn > before?.turn && state.run === before.run && !state.picks?.some((p) => p.kind === 'emergency') && before.picks?.find((p) => p.kind === 'emergency')
  const e = pick && before.emergencies?.find((o) => !o.open && !o.member)
  return pick ? [[16, pick.hex, 0, `You did not answer the emergency, so you stay out of the war${e?.cause ? '' : ` for ${e?.name ?? 'the taken town'}`}.`]] : []
}

const whereIs = (hex) => {
  const home = game.state.cities.find((c) => c.owner === 0 && c.capital) ?? game.state.cities.find((c) => c.owner === 0)
  return home ? `The town lies about ${placeFrom(hex, home)}. ` : ''
}

export const placeFrom = (hex, home) => {
  const [x, y] = spot(hex), [a, b] = spot(home.hex), tiles = Math.round(gap(hex, home.hex) / 1.73)
  const way = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][Math.round(Math.atan2(y - b, x - a) / (Math.PI / 4) + 8) % 8]
  return `${tiles} ${tiles === 1 ? 'tile' : 'tiles'} ${way} of ${home.name}`
}
