import { moments, units } from './sound-score.js'
import { written } from './sound-write.js'

export const createField = (kit) => {
  const { shot, duck, bus, note } = kit

  const fight = ({ by, result = 'stand', side = 0, city = false, after: wait = 0 } = {}) => {
    const none = { hit: () => {}, stop: () => {} }
    if (!kit.ctx || !kit.offline && kit.ctx.state !== 'running') return none
    const now = kit.ctx.currentTime
    kit.marks.fights = kit.marks.fights.filter((at) => at > now - 1.2)
    const crowd = kit.marks.fights.length
    if (crowd >= 4) return none
    kit.marks.fights.push(now)
    kit.marks.foughtAt = now
    const [gait, missile] = units[by] ?? [, 'bow']
    const flown = ['air', 'bombs'].includes(missile)
    const weapon = missile === 'bow' ? 'arrow' : missile ?? (gait === 'horse' ? 'hoof' : ['Spearman', 'Pikeman', 'Hoplite'].includes(by) ? 'spear' : 'blade')
    const level = .62 ** crowd
    const wind = crowd < 3 && shot(`wind:${weapon}`, .8 * level, side, .1)
    const blow = shot(`hit:${weapon}`, level, side, .14)
    const wall = city && shot('hit:stone', .45 * level, side, .14)
    const after = crowd < 4 && shot(`end:${result}`, .8 * level, side, .18)
    if (wind) wind.start(now + wait)
    duck(now + wait)
    let over = false
    const hush = () => wind && wind.volume.gain.setTargetAtTime(0, kit.ctx.currentTime, .012)
    return {
      hit: () => {
        if (over || !kit.ctx) return
        over = true
        const at = kit.ctx.currentTime
        if (!flown && !['gun', 'cannon'].includes(weapon)) hush()
        blow?.start(at)
        if (wall) wall.start(at)
        if (after) after.start(at + .14)
        const lines = { kill: { trumpets: '@.55 D4:.5 A4:2', horns: 'r:.5 @.6 D4+F#4:2' }, loss: { cellos: '@.7 F3 D3:2.5', basses: '@.5 r D2:2.5' } }[result]
        if (crowd > 1 || !lines) return
        const to = bus(kit.stage, .8)
        for (const event of written(lines, at + .17, .2)) note(event, to)
        setTimeout(() => [to.dry, to.wet].forEach((g) => g.disconnect()), 6000)
      },
      stop: () => {
        over = true
        if (kit.ctx) hush()
      },
    }
  }

  const move = (unit, tiles, ms, side = 0, wait = 0) => {
    const none = { stop: () => {} }
    if (!kit.ctx || !tiles?.length || !kit.offline && kit.ctx.state !== 'running') return none
    const now = kit.ctx.currentTime, long = Math.min(900, ms ?? 110 * tiles.length) / 1000, gait = units[unit]?.[0] ?? 'foot'
    kit.marks.movedAt = now
    if (['prop', 'jet'].includes(gait)) {
      const flight = shot(`fly:${gait}`, 1.2, side)
      flight?.start(now + wait)
      return { stop: () => flight?.source.stop() }
    }
    const [pace, gain] = { foot: [.058, .65], horse: [.042, .52], wheels: [.09, .56], tank: [.085, .56], rotor: [.07, .6] }[gait]
    const steps = []
    for (let at = 0; at < long - .02; at += pace * (.85 + Math.random() * .3)) {
      const tile = tiles[Math.floor(at / long * tiles.length)]
      const ground = typeof tile === 'string' ? tile : tile.terrain < 3 || tile.feature >= 3 && tile.feature !== 7 ? 'water' : tile.hills || tile.terrain === 8 ? 'stone' : tile.terrain >= 5 ? 'sand' : 'grass'
      const step = shot(`step:${gait !== 'rotor' && (ground === 'water' || gait === 'foot') ? ground : gait === 'horse' ? 'hoof' : gait}`, gain, side)
      if (!step) continue
      step.start(now + wait + at)
      steps.push(step.source)
      const under = gait !== 'foot' && gait !== 'rotor' && ground !== 'water' && shot(`step:${ground}`, gain * .45, side)
      if (under) {
        under.start(now + wait + at)
        steps.push(under.source)
      }
    }
    return { stop: () => steps.forEach((source) => source.stop()) }
  }

  const acts = (list, { rules, tiles = [], where = () => 0, fast = false } = {}) => {
    const blows = [], moving = [], touched = []
    const heard = {
      hit: (act) => {
        const i = Math.max(0, blows.findIndex((b) => b.act === act), blows.findIndex((b) => b.act.at === act?.at))
        blows.splice(i, 1)[0]?.sound.hit()
      },
      stop: () => {
        for (const b of blows.splice(0)) b.sound.stop()
        for (const step of moving) step.stop()
        for (const source of touched) source.stop()
      },
    }
    if (!kit.ctx || !list?.length || !kit.offline && kit.ctx.state !== 'running') return heard
    const theirs = list.some((a) => (a.k === 'move' ? a.owner : a.k === 'hit' ? a.by : 0) !== 0)
    const pace = (fast ? .6 : 1) * (theirs ? .85 : 1)
    const against = (a) => theirs && a.k === 'hit' && a.foe === 0
    const rest = Math.min(.7, .2 * pace * Math.max(0, ...list.map((a) => a.k === 'move' ? a.path.length - 1 : 0)) + .06)
    const touch = (name, gain, side, at) => {
      const one = shot(name, gain, side, .2)
      if (!one) return
      one.start(kit.ctx.currentTime + at)
      touched.push(one.source)
    }
    const ready = new Map()
    let queue = 0, started = 0, fought = 0, clashed = 0
    const merged = new Set()
    const lands = (at) => kit.marks.landAt = Math.max(kit.marks.landAt, kit.ctx.currentTime + at)
    for (const [n, act] of list.entries()) {
      if (merged.has(act)) continue
      const slot = !theirs ? queue : against(act) ? ((list.some((a) => a.k === 'move') ? rest : 0) + Math.min(.24, .12 * fought++)) * pace : Math.min(.3, .05 * started++) * pace
      const at = Math.max(slot, ready.get(act.id) ?? 0)
      const side = where(act.k === 'move' ? act.path.at(-1) : act.k === 'hit' ? act.at : act.hex)
      const unseen = side === null || side === undefined
      if (act.k === 'move' && act.path.length > 1) {
        const long = Math.min(theirs ? .7 : .9, .2 * (act.path.length - 1)) * pace
        if (!unseen) lands(at + long)
        if (!unseen) moving.push(move(rules?.units[act.type]?.name, act.path.map((hex) => tiles[hex] ?? 'grass'), long * 1000, side, at))
        ready.set(act.id, at + long)
        const wet = (hex) => tiles[hex]?.terrain < 3, sails = wet(act.path.at(-1))
        if (!unseen && act.owner === 0 && tiles[act.path[0]] && wet(act.path[0]) !== sails) {
          const cue = moments[sails ? 'embark' : 'disembark'], to = bus(kit.stage, .8)
          for (const event of written(cue.lines, kit.ctx.currentTime + at, cue.beat)) note(event, to)
          setTimeout(() => [to.dry, to.wet].forEach((g) => g.disconnect()), (at + cue.length + 6) * 1000)
        }
        queue = at + long + .04
      } else if (act.k === 'hit') {
        const name = rules?.units[act.type]?.name ?? '', siege = rules?.units[act.type]?.class === 'siege', gun = /Cannon|Bombard|Artillery|Anti-Tank|Tank/.test(name)
        const aims = !!act.ranged || /Musketman|Infantry|Ranger|Machine Gun|Special Forces|Anti-Tank/.test(name)
        const contact = (aims ? siege || gun ? .34 : .3 : siege || name === 'Tank' ? .27 : .2) * pace
        const onward = list.slice(n + 1).find((a) => a.k === 'move' && a.id === act.id && a.path.at(-1) === act.at && a.path[0] === act.from)
        const over = at + contact + (act.ranged ? .2 : onward ? .28 : .25) * pace
        clashed = Math.max(clashed, at + contact + .1)
        if (onward) {
          merged.add(onward)
          if (!unseen) moving.push(move(name, onward.path.map((hex) => tiles[hex] ?? 'grass'), .2 * pace * 1000, side, at + contact + .06 * pace))
        }
        if (!unseen) lands(over)
        const lost = act.dead === 1 && act.foe === 0 || act.dead === 2 && act.by === 0
        if (!unseen) blows.push({ act, sound: fight({ by: act.tower >= 0 ? undefined : rules?.units[act.type]?.name ?? 'Warrior', result: lost ? 'loss' : act.dead ? 'kill' : 'stand', side, city: act.city >= 0, after: Math.max(0, at + contact - (siege || gun ? .22 : .2) * pace) }) })
        ready.set(act.id, over)
        if (!unseen) kit.marks.blowAt = Math.max(kit.marks.blowAt, kit.ctx.currentTime + at + contact)
        queue = over
      } else if (!unseen && (act.k === 'found' || act.k === 'taken')) {
        const when = act.k === 'taken' ? Math.max(at, clashed) + .2 * pace : at
        touch(`act:${act.k}`, 1, side, when)
        lands(when)
      }
      else if (!unseen && act.k === 'gone' && act.owner === 0) touch('end:loss', .35, side, at)
    }
    return heard
  }

  return { fight, move, acts }
}
