import { createLand } from './sound-land.js'
import { createField } from './sound-field.js'
import { cueFor } from './sound-cues.js'
import { forge } from './sound-forge.js'
import { orchestra, nations, scenes } from './sound-score.js'
import { written, compose } from './sound-write.js'

export const createSound = () => {
  let ctx = null, out = null, convolver = null, forged = null, hall = null, music = null, stage = null, land = null, piece = null, worker = null, timer = 0, offline = false
  const parts = { music: 1, moments: 1, land: 1 }
  let mix = null, level = .8, rounds = {}, muted = false, asked = false, seed = 0, nation = 0, era = 0, turn = 0, told = false, quiet = false, warred = false
  let queue = [], musicAt = 0, bigAt = 0, ending = null, live = [], foe = null, racing = 0, held = null
  const weights = { river: 0, sea: 0, forest: 0, desert: 0, cold: 0, city: 0, height: 0, war: 0, rival: 0, race: 0, settled: 0 }
  const buffers = new Map(), own = new Map(), running = {}, recent = {}
  const next = { bird: 0, cricket: 0, hammer: 0 }
  let sounding = [], duckedUntil = 0
  const marks = { fights: [], foughtAt: -9, movedAt: -9, blowAt: -9, landAt: -9 }
  const last = {}

  const bus = (into, gain) => {
    const dry = ctx.createGain(), wet = ctx.createGain()
    dry.gain.value = wet.gain.value = gain
    dry.connect(into ? into.dry : out)
    wet.connect(into ? into.wet : hall)
    return { dry, wet, sections: {} }
  }

  const fade = (target, value, at, over) => {
    for (const g of [target.dry.gain, target.wet.gain]) g.setTargetAtTime(value, at, over)
  }

  const note = ([t, inst, midi, dur, vel, swell, from, tied], to) => {
    const spec = orchestra[inst]
    const zone = spec.zones ? spec.zones.reduce((a, b) => Math.abs(b - midi) < Math.abs(a - midi) ? b : a) : Math.floor(Math.random() * spec.variants)
    const key = `${spec.from ?? inst}:${zone}`, buffer = own.get(key) ?? buffers.get(key)
    const now = ctx.currentTime
    if (!offline) live = live.filter(([, end]) => end > now)
    if (!buffer || live.filter(([start, end]) => start <= t && end > t).length > 56) return
    let section = to.sections[inst]
    if (!section) {
      section = to.sections[inst] = ctx.createGain()
      const send = ctx.createGain()
      section.gain.value = spec.gain
      send.gain.value = spec.send
      section.connect(to.dry)
      section.connect(send).connect(to.wet)
    }
    const source = ctx.createBufferSource(), gain = ctx.createGain()
    const speed = spec.zones ? 2 ** ((midi - zone + (Math.random() - .5) * .06) / 12) : .96 + Math.random() * .08
    source.buffer = buffer
    source.playbackRate.value = speed
    if (spec.loop) {
      source.loop = true
      source.loopStart = 1.2
      source.loopEnd = buffer.duration
    }
    const rolled = inst === 'timpani' && dur < .2
    const slur = from !== undefined, release = tied ? .18 : spec.release
    const attack = slur ? .08 : (spec.attack ?? .001) * (1.5 - vel)
    const length = rolled ? .15 : spec.loop ? dur : buffer.duration / speed
    const end = t + length + (spec.loop ? release * 1.6 : rolled ? .55 : 0)
    gain.gain.value = 0
    gain.gain.setValueAtTime(0, t)
    const bowed = spec.shape && !swell && length > attack + .4
    gain.gain.linearRampToValueAtTime(vel * (swell ? .45 : bowed ? spec.shape : spec.zones ? 1 : .8 + Math.random() * .35), t + attack)
    if (swell) gain.gain.linearRampToValueAtTime(vel, t + Math.max(attack + .05, length))
    if (bowed) {
      gain.gain.linearRampToValueAtTime(vel, t + attack + Math.min(1.2, (length - attack) * .45))
      gain.gain.linearRampToValueAtTime(vel * spec.shape, t + length)
    }
    if (spec.loop || rolled) gain.gain.setTargetAtTime(0, t + Math.max(length, attack + .05), rolled ? .12 : release / 3.5)
    let into = source
    if (spec.bright) {
      const tone = ctx.createBiquadFilter(), at = (v) => spec.dark + (spec.bright - spec.dark) * v ** 2
      tone.frequency.value = at(swell ? vel * .4 : vel)
      tone.Q.value = .3
      if (swell) {
        tone.frequency.setValueAtTime(at(vel * .4), t)
        tone.frequency.linearRampToValueAtTime(at(vel), t + length)
      }
      into = source.connect(tone)
    }
    into.connect(gain).connect(section)
    if (slur) {
      source.playbackRate.setValueAtTime(speed * 2 ** (Math.max(-2, Math.min(2, from - midi)) / 12), t)
      source.playbackRate.linearRampToValueAtTime(speed, t + .09)
    }
    source.start(t, slur ? 1.3 + Math.random() * .7 : 0)
    source.stop(end)
    live.push([t, end])
  }

  const shot = (name, gain, side, room = 0) => {
    const variant = last[name] = ((last[name] ?? 0) + 1 + Math.floor(Math.random() * 2)) % 3
    const buffer = buffers.get(`${name}:${variant}`)
    sounding = sounding.filter((end) => end > ctx.currentTime)
    if (!buffer || sounding.length > 28) return null
    const source = ctx.createBufferSource(), volume = ctx.createGain()
    source.buffer = buffer
    source.playbackRate.value = .96 + Math.random() * .08
    volume.gain.value = gain * (.85 + Math.random() * .3)
    let end = source.connect(volume)
    if (side) {
      const place = ctx.createStereoPanner()
      place.pan.value = Math.max(-1, Math.min(1, side)) * .7
      end = volume.connect(place)
    }
    end.connect(mix.moments.dry)
    if (room) {
      const send = ctx.createGain()
      send.gain.value = room
      end.connect(send).connect(mix.moments.wet)
    }
    return { source, volume, start: (at = ctx.currentTime) => {
      sounding.push(at + buffer.duration)
      source.start(at)
    } }
  }

  const duck = (now) => {
    if (now < duckedUntil) return
    for (const g of [music.dry.gain, music.wet.gain]) {
      g.cancelScheduledValues(now)
      g.setTargetAtTime(.34, now, .06)
      g.setTargetAtTime(.75, now + .8, .6)
    }
  }

  const rival = () => nations[foe ?? (nation + 1) % nations.length]

  const begin = (kind, at) => {
    if (piece) {
      const old = piece
      for (const event of queue) if (event[0] < at) note(event, old)
      fade(old, 0, kind === 'relief' ? at - 3 : at, kind === 'relief' ? 1.6 : .9)
      setTimeout(() => [old.dry, old.wet].forEach((g) => g.disconnect()), (at - ctx.currentTime + 6) * 1000)
    }
    if (kind === 'relief') warred = false
    if (kind !== 'race') racing = 0
    const { beat, lines } = compose(kind, { n: nations[nation], count: turn++, weights, era, theirs: rival(), racing: kind === 'race' ? racing++ : 0 })
    piece = bus(music, { opening: 1.6, war: .7 }[kind] ?? 1)
    piece.kind = kind
    queue = written(lines, at, beat)
    const tail = queue.reduce((end, [t, , , dur]) => Math.max(end, t + dur), at)
    const calm = kind === 'opening' || kind === 'growth'
    musicAt = tail + (kind.startsWith('bed leader ') ? 0 : kind.startsWith('bed ') ? 1 : { war: 0, race: 0, rivalry: 2, after: 2, theme: 6 }[kind] ?? (calm && turn % 4 ? 0 : 30 + Math.random() * 40))
  }

  const { critters, layer } = createLand({ get ctx() { return ctx }, get land() { return land }, get era() { return era }, weights, running, buffers, note })

  const pump = () => {
    const now = ctx.currentTime, until = offline ? ctx.length / ctx.sampleRate : now + 1.2
    if (!quiet && held) {
      if (now >= musicAt - 1) begin(`bed ${held}`, Math.max(musicAt, now + .15))
    } else if (!quiet && !ending) {
      const wanted = weights.war >= .4 ? 'war' : warred ? 'relief' : weights.race >= .5 ? 'race' : weights.rival >= .5 ? 'rivalry' : era > 0 || weights.settled >= .5 ? 'growth' : 'opening'
      const urgent = (kind) => kind === 'war' || kind === 'race'
      if (piece && piece.kind !== wanted && !piece.kind.startsWith('bed ') && (urgent(wanted) || urgent(piece.kind))) begin(wanted, now + (wanted === 'war' ? 1.5 : wanted === 'relief' ? 6 : 3))
      if (!piece || now >= musicAt - 1) {
        begin(told ? wanted : 'theme', Math.max(musicAt, now + .15))
        told = true
      }
    } else if (!quiet && now >= musicAt - 1) begin(piece?.kind === `bed ${ending.scene}` ? 'after' : `bed ${ending.scene}`, Math.max(musicAt, now + .15))
    while (queue.length && queue[0][0] < until) {
      const event = queue.shift()
      if (event[0] > now - .3) note(event, piece)
    }
    for (const name in critters) {
      const [weigh, make] = critters[name], w = weigh()
      if (w < .08) continue
      if (next[name] < now) next[name] = now + .1 + Math.random()
      while (next[name] < until) next[name] += make(next[name], w)
    }
  }

  const loud = () => out?.gain.setTargetAtTime(level * .62, ctx.currentTime, .06)

  const tick = () => {
    if (ctx.state !== 'running' || !buffers.has('hall') || lacks('cellos')) return
    layer()
    pump()
  }

  const lacks = (inst) => {
    const { zones = [0], from = inst } = orchestra[inst]
    return zones.some((zone) => !buffers.has(`${from}:${zone}`))
  }

  const reverb = () => {
    const into = convolver, buffer = buffers.get('hall')
    if (!ctx || !buffer) return
    if (offline) into.buffer = buffer
    else requestIdleCallback(() => into.buffer = buffer, { timeout: 2000 })
  }

  const prepare = (rate = 32000, kept = true) => {
    if (forged?.rate === rate) return forged.done
    worker?.terminate()
    worker = null
    buffers.clear()
    const source = `(${forge})()`, want = { rate, zones: Object.fromEntries(Object.entries(orchestra).map(([name, spec]) => [name, spec.zones])) }
    const text = source + JSON.stringify(want), stamp = text.length + ':' + [...text].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) | 0, 0)
    const mine = forged = { rate }
    const take = ({ key, rate, data }) => {
      const buffer = new AudioBuffer({ numberOfChannels: data.length, length: data[0].length, sampleRate: rate })
      data.forEach((x, i) => buffer.copyToChannel(x, i))
      buffers.set(key, buffer)
      if (key === 'hall') reverb()
    }
    return mine.done = new Promise((done) => {
      const make = (shelf) => {
        if (forged !== mine) return
        const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
        const keep = (value, key) => {
          try {
            const store = shelf?.transaction('orchestra', 'readwrite').objectStore('orchestra')
            if (key === undefined) store?.clear()
            else store?.put(value, key)
          } catch {}
        }
        let count = 0
        keep()
        try {
          worker = new Worker(url)
        } catch {
          return done()
        }
        worker.onmessage = ({ data }) => {
          if (!data.done) {
            keep(data, count++)
            return take(data)
          }
          worker.terminate()
          worker = null
          URL.revokeObjectURL(url)
          keep(stamp, 'stamp')
          done()
        }
        worker.postMessage(want)
      }
      if (!kept) return make()
      try {
        const open = indexedDB.open('strata-orchestra')
        open.onupgradeneeded = () => open.result.createObjectStore('orchestra')
        open.onerror = () => make()
        open.onsuccess = () => {
          const store = open.result.transaction('orchestra').objectStore('orchestra'), read = store.get('stamp')
          read.onerror = () => make()
          read.onsuccess = () => {
            if (read.result !== stamp) return make(open.result)
            const each = store.openCursor()
            each.onerror = () => make()
            each.onsuccess = () => {
              if (forged !== mine) return
              const at = each.result
              if (!at) return done()
              if (at.key !== 'stamp') take(at.value)
              at.continue()
            }
          }
        }
      } catch {
        make()
      }
    })
  }

  const rest = () => {
    ctx[document.hidden ? 'suspend' : 'resume']().catch(() => {})
  }

  const build = (context) => {
    ctx = context ?? new AudioContext({ latencyHint: 'playback', sampleRate: 32000 })
    offline = !!ctx.startRendering
    const shaper = ctx.createWaveShaper(), air = ctx.createBiquadFilter()
    convolver = ctx.createConvolver()
    air.type = 'highshelf'
    air.frequency.value = 4500
    air.gain.value = 4
    shaper.curve = new Float32Array(2049).map((_, i) => {
      const x = i / 1024 - 1, a = Math.abs(x)
      return Math.sign(x) * (a < .6 ? a : .6 + .36 * Math.tanh((a - .6) / .36))
    })
    out = ctx.createGain()
    out.gain.value = 0
    out.connect(air).connect(shaper).connect(ctx.destination)
    hall = ctx.createGain()
    convolver.normalize = false
    convolver.channelCount = 1
    convolver.channelCountMode = 'explicit'
    const sides = ctx.createChannelMerger(2), far = ctx.createDelay(.05)
    far.delayTime.value = .013
    hall.gain.value = 1.3
    hall.connect(convolver).connect(sides, 0, 0)
    convolver.connect(far).connect(sides, 0, 1)
    sides.connect(out)
    mix = Object.fromEntries(Object.entries(parts).map(([name, gain]) => [name, bus(null, gain)]))
    music = bus(mix.music, .75)
    stage = bus(mix.moments, 1)
    land = bus(mix.land, 1.35)
    prepare(ctx.sampleRate, !offline)
    reverb()
    loud()
    if (offline) return
    for (const type of ['visibilitychange', 'pointerup', 'keydown']) document.addEventListener(type, rest, true)
    timer = setInterval(tick, 120)
    rest()
  }

  const release = () => {
    if (!ctx) return
    clearInterval(timer)
    const old = ctx
    if (!offline) {
      for (const type of ['visibilitychange', 'pointerup', 'keydown']) document.removeEventListener(type, rest, true)
      out?.gain.setTargetAtTime(0, old.currentTime, .04)
      setTimeout(() => old.close().catch(() => {}), 200)
    }
    ctx = out = hall = convolver = mix = music = stage = land = piece = ending = null
    queue = []
    live = []
    musicAt = bigAt = duckedUntil = 0
    Object.assign(marks, { fights: [], foughtAt: -9, movedAt: -9, blowAt: -9, landAt: -9 })
    sounding = []
    for (const k in running) delete running[k]
    for (const k in recent) delete recent[k]
    for (const k in next) next[k] = 0
  }

  const { fight, move, acts } = createField({ get ctx() { return ctx }, get offline() { return offline }, get stage() { return stage }, marks, shot, duck, bus, note })

  return {
    start: ({ seed: run = 1, nation: who = 0, era: age = 0, context, music: wanted = true, over } = {}) => {
      const changed = asked && run !== seed
      asked = true
      seed = run
      nation = (who % nations.length + nations.length) % nations.length
      era = Math.max(0, Math.min(8, age))
      quiet = !wanted
      if (ctx && ending && over === false) {
        ending = null
        musicAt = ctx.currentTime + 1
      }
      if (ctx && changed) {
        ending = foe = null
        warred = false
        if (!piece || piece.kind === 'bed menu') musicAt = ctx.currentTime + 1
      }
      if (context) muted = false
      if (!ctx && !muted) {
        try {
          build(context)
        } catch {
          release()
        }
      }
      if (offline) return forged.done.then(pump)
      if (ctx && ctx.state !== 'running') rest()
      return forged?.done
    },
    prepare,
    warm: () => { if (!ctx && !muted) build() },
    volume: (v, part) => {
      const to = Math.max(0, Math.min(1, v))
      if (part) {
        parts[part] = to
        if (mix) fade(mix[part], to, ctx.currentTime, .06)
      } else {
        level = to
        loud()
      }
    },
    mute: (on) => {
      muted = !!on
      if (muted) release()
      else if (!ctx && asked) {
        try {
          build()
        } catch {
          release()
        }
      }
    },
    scene: (seen) => {
      if (weights.war >= .4 && !(seen.war >= .4)) warred = true
      for (const k in weights) weights[k] = Math.max(0, Math.min(1, seen[k] ?? 0))
      if (seen.leader >= 0) foe = seen.leader % nations.length
      if (offline && ctx && buffers.size) layer()
    },
    play: function play(cue, winner, side = 0, since = ctx?.currentTime) {
      if (!ctx || !offline && ctx.state !== 'running') return
      const brief = !!cue?.endsWith(' short'), name = brief ? cue.slice(0, -6) : cue
      const now = ctx.currentTime + .03
      const picked = name?.match(/^select (.+)$/)?.[1], worked = name?.match(/^work (.+)$/)?.[1]
      if (picked) shot('ui:select', 2.2, side)?.start()
      else if (buffers.has(`ui:${name}:0`)) {
        shot(`ui:${name}`, { select: 2.2, done: 2.8, button: 1.8 }[name] ?? 2, side)?.start()
        if (name !== 'end turn') return
      }
      if (name?.startsWith('hit') && now - marks.foughtAt < 1.5 || name?.startsWith('march') && now - marks.movedAt < .8) return
      if (name === 'theme' || name?.endsWith(' music')) {
        ending = null
        told = true
        begin(name === 'theme' ? 'theme' : name.slice(0, -6), now)
        if (offline) for (const event of queue.splice(0)) note(event, piece)
        return
      }
      const closing = ['victory', 'domination', 'defeat', 'space won', 'space lost'].includes(name)
      const entry = cueFor(name, { nation, era, winner, rival })
      if (!entry || name === 'hit' && (marks.blowAt > now - .1 || recent.hit?.some((at) => at > now - 2))) return
      const missing = !offline && [entry.lines, ...entry.else ?? []].flatMap(Object.keys).some((line) => lacks(line.split('.')[0]))
      const same = ctx, again = () => ctx.currentTime - since < 6 && setTimeout(() => ctx === same && play(cue, winner, side, since), 250)
      if (missing && ctx.currentTime - since < 1) return void again()
      const { weight, beat, full, lead = 0, from = 0 } = entry
      const scored = entry.else ? [entry.lines, ...entry.else][(rounds[name] = (rounds[name] ?? -1) + 1) % (entry.else.length + 1)] : entry.lines
      const standIns = {
        snare: ['drum', 'taiko', 'wood'], drum: ['taiko', 'leather', 'wood'], taiko: ['drum', 'leather'], timpani: ['drum', 'basses', 'cellos'],
        trumpets: ['horns', 'violins', 'cellos'], brass: ['horns', 'cellos'], horns: ['violins', 'cellos'], violins: ['cellos'], basses: ['cellos'],
        muted: ['cellos'], reed: ['cellos'], choir: ['violins', 'cellos'], flute: ['oboe', 'violins', 'harp'], oboe: ['flute', 'violins', 'harp'], spicc: ['cellos'],
      }
      const lines = !missing ? scored : Object.fromEntries(Object.entries(scored).flatMap(([line, words]) => {
        const own = line.split('.')[0], ready = [own, ...standIns[own] ?? []].find((inst) => !lacks(inst))
        return ready ? [[ready === own ? line : `${ready}.${line}`, words]] : []
      }))
      if (!Object.keys(lines).length) return void again()
      const events = written(lines, 0, beat).filter(([at]) => !brief || closing || at >= from * beat - .05 && at < (from + 2) * beat - .05)
      for (const event of events) {
        if (brief && !closing) {
          event[0] -= from * beat
          event[3] = Math.min(event[3], 2 * beat)
        }
      }
      const length = brief && !closing ? 2 * beat + .6 : entry.length
      const past = recent[name] = (recent[name] ?? []).filter((s) => s > now - 2)
      const big = length > 2
      const after = ['unit lost', 'victory near', 'hurt'].includes(name) ? marks.blowAt + .35 : ['camp', 'village', 'city lost', 'city taken', 'capital lost'].includes(name) ? marks.landAt : 0
      let t = Math.max(now, after, past.length ? past.at(-1) + (big ? length * .8 : Math.max(.13, length * .6)) : now)
      if (big && !closing) t = Math.max(t, bigAt)
      if (!closing && (t - Math.max(now, after) > (big ? name.startsWith('space') || name === 'capital lost' ? 12 : 3.5 : .7) || past.length > 4 || ending && big)) return
      past.push(t)
      if (big) bigAt = t + Math.min(length * .75, 5)
      if (big) duckedUntil = t + lead + length
      if (closing) {
        if (ending) fade(ending, 0, now, .3)
        if (piece) fade(piece, 0, now, .6)
        queue = []
      }
      const to = bus(stage, weight * .7 ** (past.length - 1))
      if (side) {
        const place = ctx.createStereoPanner()
        place.pan.value = Math.max(-1, Math.min(1, side)) * .7
        to.dry.disconnect()
        to.dry.connect(place).connect(stage.dry)
      }
      if (closing) {
        to.scene = ['victory', 'domination', 'space won'].includes(name) ? 'won' : 'lost'
        ending = to
        musicAt = t + lead + length + 8
      }
      if (big) {
        for (const g of [music.dry.gain, music.wet.gain]) {
          g.cancelScheduledValues(now)
          g.setTargetAtTime(full ? .03 : .3, now, .25)
          g.setTargetAtTime(.75, t + lead + length, 1.5)
        }
      }
      for (const event of events) {
        event[0] += t + lead
        note(event, to)
      }
      setTimeout(() => [to.dry, to.wet].forEach((g) => g.disconnect()), (t - now + lead + length + 8) * 1000)
      const painted = name === 'capital lost' ? 'city lost' : name
      if (big && !held && !quiet && !ending && scenes[painted]) begin(`bed ${painted}`, t + lead + length - .5)
    },
    bed: (name) => {
      const next = scenes[name] || name?.startsWith('leader ') ? name : null
      if (next === held) return
      held = next
      if (!ctx) return
      if (held) begin(`bed ${held}`, ctx.currentTime + .3)
      else if (piece?.kind === 'bed menu' || piece?.kind.startsWith('bed leader ')) {
        queue = []
        fade(piece, 0, ctx.currentTime, .6)
        musicAt = ctx.currentTime + 1.5
      }
      if (offline) for (const event of queue.splice(0)) note(event, piece)
    },
    fight,
    move,
    acts,
    sample: (key, buffer) => own.set(key, buffer),
    memory: () => [...buffers.values()].reduce((sum, b) => sum + b.length * b.numberOfChannels * 4, 0),
    stop: () => {
      release()
      asked = told = false
    },
  }
}
