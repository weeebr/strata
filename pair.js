const meet = ['localhost', '127.0.0.1'].includes(location.hostname) ? `ws://${location.hostname}:8787` : 'wss://strata-meet.chchch.workers.dev'
const moods = ['Calm', 'Bright', 'Quiet', 'Swift', 'Bold', 'Kind', 'Green', 'Amber']
const animals = ['Otter', 'Falcon', 'Lynx', 'Heron', 'Badger', 'Ibex', 'Fox', 'Stork']
const piece = 60000
const older = 'The other device runs an older version of the game. Reload it and try again.'
const pick = (list) => list[Math.floor(Math.random() * list.length)]

export const createPair = (engine) => {
  const run = async (body) => {
    const { status, text } = await engine('/two', body)
    const answer = JSON.parse(text)
    if (status !== 200) throw new Error(answer.error)
    return answer
  }
  let name = `${pick(moods)} ${pick(animals)}`
  let state = null, net = null, room = null, peer = null, channel = null, two = null, wish = null, release = null
  let heard = 0, ticked = 0, beat = 0, retry = 0, limit = 0, pause = 4000, started = 0, sent = 0, unsure = null, parts = '', queue = Promise.resolve()
  const orders = new Map(), asking = new Map(), answered = new Map()

  try {
    name = localStorage.pairName ||= name
  } catch {}

  const socket = (path, open, receive, down) => {
    const ws = new WebSocket(meet + path)
    ws.say = (value) => ws.readyState === 1 && ws.send(JSON.stringify(value))
    ws.onopen = () => ws.say({ t: 'hi', name, open: open() })
    ws.onmessage = ({ data }) => receive(JSON.parse(data), ws)
    ws.onclose = () => down?.()
    return ws
  }

  const shut = (ws) => {
    if (!ws) return
    ws.onclose = ws.onmessage = null
    ws.close()
  }

  const drop = () => {
    shut(net)
    shut(room)
    net = room = null
  }

  const forget = () => {
    for (const done of orders.values()) done()
    orders.clear()
  }

  const hang = () => {
    clearInterval(beat)
    if (channel) channel.onclose = channel.onmessage = null
    if (peer) peer.onconnectionstatechange = null
    peer?.close()
    peer = channel = null
  }

  const stop = () => {
    clearTimeout(retry)
    clearTimeout(limit)
    drop()
    hang()
    forget()
    asking.clear()
    release?.()
    release = state = two = null
  }

  const fail = (error) => {
    clearTimeout(limit)
    drop()
    hang()
    if (state) state = { ...state, error }
  }

  const claim = () => release || !navigator.locks ? true : new Promise((done) => {
    navigator.locks.request('strata-two', { ifAvailable: true }, (lock) => {
      done(!!lock)
      return lock && new Promise((free) => release = free)
    }).catch(() => done(true))
  })

  const to = (ws, id, data) => ws?.say({ t: 'to', id, data })

  const build = () => {
    hang()
    started = Date.now()
    peer = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] })
    peer.onconnectionstatechange = () => peer?.connectionState === 'failed' && lose()
    return peer
  }

  const gathered = (own) => new Promise((done) => {
    if (own.iceGatheringState === 'complete') return done()
    own.onicegatheringstatechange = () => own.iceGatheringState === 'complete' && done()
    setTimeout(done, 2000)
  })

  const offer = async (ws, id) => {
    const own = build()
    use(own.createDataChannel('game'))
    await own.setLocalDescription()
    await gathered(own)
    to(ws, id, { k: 'offer', sdp: own.localDescription })
  }

  const answer = async (ws, id, sdp) => {
    const own = build()
    own.ondatachannel = ({ channel: opened }) => use(opened)
    await own.setRemoteDescription(sdp)
    await own.setLocalDescription()
    await gathered(own)
    to(ws, id, { k: 'answer', sdp: own.localDescription })
  }

  const connect = async (ws, id, role, other) => {
    state = { ...state, phase: 'joining', role, me: role === 'host' ? 0 : 1, other, with: id }
    delete state.ask
    delete state.asked
    clearTimeout(limit)
    limit = setTimeout(() => state?.phase === 'joining' && fail('The other device did not answer. Close this and try again.'), 20000)
    if (role === 'host') await offer(ws, id)
  }

  const agree = async (ws, id, role, other) => {
    to(ws, id, { k: 'accept', role: role === 'host' ? 'guest' : 'host' })
    await connect(ws, id, role, other)
  }

  const signal = async (message, ws) => {
    if (message.t === 'here') {
      if (ws !== net || !state) return
      state.here = message.list
      state.down = false
      const gone = (id) => asking.get(id) === net && !message.list.some((p) => p.id === id)
      if (state.ask && gone(state.ask.id)) delete state.ask
      if (state.asked && gone(state.asked)) delete state.asked
      for (const p of message.list) if (p.open && !(p.id in state.levels)) {
        state.levels[p.id] = null
        to(net, p.id, { k: 'what' })
      }
      return
    }
    const { id, data } = message
    asking.set(id, ws)
    const free = state?.phase === 'lobby' && !state.error
    if (data.k === 'what' && free) to(ws, id, { k: 'level', level: wish.level })
    if (data.k === 'level' && free) state.levels[id] = data.level
    if (data.k === 'join') {
      if (!free) return to(ws, id, { k: 'refuse' })
      await agree(ws, id, 'host', message.name)
    }
    if (data.k === 'invite') {
      if (!free) return to(ws, id, { k: 'refuse' })
      if (state.asked === id) {
        if (state.draw > data.draw) await agree(ws, id, 'host', message.name)
        return
      }
      if (state.ask) return to(ws, id, { k: 'refuse' })
      state.ask = { id, name: String(message.name), level: data.level }
    }
    if (data.k === 'refuse' && state?.asked === id) {
      delete state.asked
      if (ws === room) fail('That game has already started.')
    }
    if (data.k === 'accept' && state?.asked === id) {
      state.old = !data.role
      await connect(ws, id, data.role ?? 'guest', message.name)
    }
    if (data.k === 'offer' && state?.phase === 'joining' && state.with === id) await answer(ws, id, data.sdp)
    if (data.k === 'answer' && state?.with === id && peer?.signalingState === 'have-local-offer') await peer.setRemoteDescription(data.sdp)
  }

  const lobby = () => {
    stop()
    const mine = state = { phase: 'lobby', name, here: [], levels: {}, nations: [null, null], ended: [] }
    let wait = 1000
    const again = (open) => setTimeout(() => state === mine && mine.phase === 'lobby' && open(), wait = Math.min(30000, wait * 2))
    const look = () => net = socket('/net', () => !!state?.open, signal, () => {
      mine.down = true
      again(look)
    })
    const hold = (code = String(1000 + Math.floor(Math.random() * 9000))) => {
      room = socket(`/code/${code}`, () => true, (message, ws) => {
        if (message.t !== 'here') return signal(message, ws)
        if (mine.code) return
        if (message.list.some((p) => p.open)) {
          shut(ws)
          return hold()
        }
        mine.code = state.code = code
        state.link = `${location.origin}${location.pathname}#join=${code}`
      }, () => state?.phase === 'lobby' && again(() => hold(state.code)))
    }
    look()
    hold()
  }

  const say = (value) => {
    if (channel?.readyState !== 'open') return
    const text = JSON.stringify(value)
    if (text.length <= piece) return channel.send(text)
    for (let at = 0; at < text.length; at += piece) channel.send(JSON.stringify({ k: 'part', text: text.slice(at, at + piece), last: at + piece >= text.length }))
  }

  const use = (opened) => {
    channel = opened
    channel.onopen = async () => {
      clearTimeout(retry)
      clearTimeout(limit)
      drop()
      parts = ''
      unsure = null
      answered.clear()
      pause = 4000
      heard = ticked = Date.now()
      if (!two && state.old) return fail(older)
      clearInterval(beat)
      beat = setInterval(() => {
        const now = Date.now()
        if (now - ticked > 5000) heard = now
        ticked = now
        say({ k: 'ping' })
        if (now - heard > 7000) lose()
      }, 2000)
      if (!two) {
        if (state.role === 'guest') say({ k: 'nation', nation: wish.nation, of: wish.of })
        return
      }
      const { commands, setup } = await run({ do: 'log' })
      say({ k: 'log', commands, setup, alone: state.phase === 'alone' })
    }
    channel.onmessage = ({ data }) => {
      heard = Date.now()
      let message = JSON.parse(data)
      if (message.k === 'part') {
        parts += message.text
        if (!message.last) return
        message = JSON.parse(parts)
        parts = ''
      }
      queue = queue.then(() => receive(message)).catch((error) => console.warn(error.message))
    }
    channel.onclose = () => lose()
  }

  const lose = () => {
    hang()
    forget()
    if (!two) return state && !state.error && fail('The connection to the other device was lost. Close this and try again.')
    if (state.phase !== 'alone') state.phase = 'lost'
    rejoin()
  }

  const rejoin = async () => {
    clearTimeout(retry)
    if (!two || channel?.readyState === 'open') return
    if (!await claim()) {
      state.elsewhere = true
      retry = setTimeout(rejoin, 3000)
      return
    }
    if (!two) return
    delete state.elsewhere
    if (peer && ['new', 'connecting'].includes(peer.connectionState) && Date.now() - started < 20000) {
      retry = setTimeout(rejoin, 4000)
      return
    }
    shut(room)
    const guest = two.seat === 1
    let tried = null
    room = socket(`/code/${two.room}`, () => !guest, async (message, ws) => {
      if (message.t === 'here') {
        const host = message.list.find((p) => p.open)
        if (guest && host && tried !== host.id) {
          tried = host.id
          to(ws, host.id, { k: 'back' })
        }
        return
      }
      const { id, data } = message
      if (data.k === 'back' && !guest) await offer(ws, id)
      else if (data.k === 'offer' && guest) await answer(ws, id, data.sdp)
      else if (data.k === 'answer' && peer?.signalingState === 'have-local-offer') await peer.setRemoteDescription(data.sdp)
    })
    retry = setTimeout(rejoin, pause)
    pause = Math.min(30000, pause * 2)
  }

  const wake = () => {
    if (document.hidden || !two) return
    if (channel?.readyState === 'open') {
      heard = ticked = Date.now()
      return say({ k: 'ping' })
    }
    pause = 4000
    rejoin()
  }

  const apply = async (words, view) => {
    const done = await run({ do: 'line', words, view })
    if (state && done.ended) state.ended = done.ended
    return done
  }

  const sequencer = () => two.seat === 0 || state.phase === 'alone'

  const begin = async ({ nation: theirs, of }) => {
    if (state.role !== 'host' || two) return
    if (!of) return fail(older)
    const nation = wish.nation, taken = theirs === nation ? nation : null
    const guest = taken === null ? theirs : (nation + 1 + Math.floor(Math.random() * (of - 1))) % of
    state.nations = [nation, guest]
    const setup = { seed: 1 + Math.floor(Math.random() * 99999), nation, guest, world: wish.world, level: wish.level, rivals: 1 }
    const code = `g${crypto.randomUUID().replaceAll('-', '')}`
    await claim()
    const opened = await run({ do: 'start', setup, taken, two: { seat: 0, room: code, nations: state.nations, other: state.other } })
    two = opened.two
    say({ k: 'start', setup, taken, nations: state.nations, room: code, hash: opened.hash, rules: opened.rules, program: opened.program })
    state.phase = 'playing'
  }

  const receive = async (message) => {
    const { k } = message
    if (k === 'nation') {
      await begin(message)
    } else if (k === 'start') {
      if (!message.nations) return fail(older)
      state.nations = message.nations
      await claim()
      const opened = await run({ do: 'start', setup: message.setup, taken: message.taken, two: { seat: 1, room: message.room, nations: state.nations, other: state.other } })
      if (opened.hash !== message.hash || opened.rules !== message.rules || opened.program !== message.program) {
        await run({ do: 'forget' })
        return fail('The two devices run different versions of the game. Reload both and try again.')
      }
      two = opened.two
      state.phase = 'playing'
    } else if (k === 'order') {
      if (!sequencer()) return
      if (!answered.has(message.id)) answered.set(message.id, { k: 'line', id: message.id, words: message.words, hash: (await apply(message.words, false)).hash })
      say(answered.get(message.id))
    } else if (k === 'line') {
      if (unsure?.id === message.id) unsure = null
      const done = await apply(message.words, orders.has(message.id))
      if (done.hash !== message.hash) say({ k: 'differs' })
      orders.get(message.id)?.(done)
      orders.delete(message.id)
    } else if (k === 'differs') {
      const { commands, setup } = await run({ do: 'log' })
      say({ k: 'log', commands, setup, take: true })
    } else if (k === 'log') {
      const own = await run({ do: 'log' })
      if (message.setup.program !== own.setup.program || message.setup.rules !== own.setup.rules) return fail('The two devices run different versions of the game. Reload both.')
      const mine = own.commands, theirs = message.commands
      let shared = 0
      while (shared < mine.length && mine[shared] === theirs[shared]) shared++
      const turn = (command) => +(command?.split(' ').at(-4) ?? 1)
      const played = (log) => log.slice(shared).some((command) => !/^@[01] (away|here) /.test(command) || turn(command) > turn(log[shared - 1]))
      const split = !message.take && shared < mine.length && shared < theirs.length
      const both = split && played(mine) && played(theirs)
      const take = message.take || (split ? (played(mine) === played(theirs) ? two.seat === 1 : played(theirs)) : theirs.length > mine.length)
      if (take) await run({ do: 'load', commands: theirs, setup: message.setup })
      if (take && both) await run({ do: 'split', turn: turn(theirs.at(-1)) })
      state.phase = 'playing'
      shut(room)
      room = null
      clearTimeout(retry)
      if (two.seat === 0) {
        for (const seat of [0, 1]) {
          const done = await apply(`@${seat} here`, false)
          say({ k: 'line', words: `@${seat} here`, hash: done.hash })
        }
      }
    } else if (k === 'bye') {
      state.phase = 'lost'
      state.left = true
      hang()
      await run({ do: 'gone' })
    }
  }

  const send = async (words) => {
    if (sequencer()) {
      const done = await apply(words, true)
      say({ k: 'line', words, hash: done.hash })
      return done
    }
    if (channel?.readyState !== 'open') return null
    return new Promise((done) => {
      const id = unsure?.words === words ? unsure.id : `${Date.now()}-${++sent}`
      unsure = { id, words }
      orders.set(id, done)
      say({ k: 'order', id, words })
      setTimeout(() => {
        orders.get(id)?.()
        orders.delete(id)
      }, 6000)
    })
  }

  const leave = async () => {
    if (two) {
      say({ k: 'bye' })
      await apply(`@${1 - two.seat} away`, false)
      await run({ do: 'forget' })
    }
    stop()
  }

  const ask = (kind, id) => {
    state.asked = id
    state.draw = Math.random()
    asking.set(id, net)
    to(net, id, { k: kind, level: wish.level, draw: state.draw })
  }

  const acts = {
    look: () => {
      if (!two) lobby()
    },
    close: () => {
      if (!two) stop()
    },
    create: () => {
      state.open = true
      net.say({ t: 'set', open: true })
    },
    invite: ({ id }) => ask('invite', id),
    join: ({ id }) => ask('join', id),
    accept: async ({ id }) => {
      if (state.ask?.id !== id) return
      await agree(asking.get(id), id, 'guest', state.ask.name)
    },
    refuse: ({ id }) => {
      to(asking.get(id), id, { k: 'refuse' })
      delete state.ask
    },
    code: ({ code }) => {
      if (two) throw new Error('A game for two is already running here.')
      if (!/^\d{4}$/.test(code ?? '')) throw new Error('Enter the four digits the other device shows.')
      if (state?.phase !== 'lobby' || state.error) lobby()
      if (code === state.code) throw new Error('These are the digits of this device. Enter them on the other one.')
      let tried = null
      shut(room)
      room = socket(`/code/${code}`, () => false, (message, ws) => {
        if (message.t !== 'here') return signal(message, ws)
        const host = message.list.find((p) => p.open)
        if (tried) {
          if (state.phase === 'lobby' && !message.list.some((p) => p.id === tried)) fail('The other device closed the game. Ask for new digits.')
          return
        }
        if (!host) return fail('Nobody is waiting with these digits. Check them on the other device.')
        tried = state.asked = host.id
        asking.set(host.id, ws)
        to(ws, host.id, { k: 'join' })
      }, () => state?.phase === 'lobby' && fail('The meeting point does not answer. Try again in a moment.'))
    },
    takeback: () => send(`@${two.seat} back`),
    alone: async () => {
      state.phase = 'alone'
      await apply(`@${1 - two.seat} away`, false)
      rejoin()
    },
    leave,
  }

  const shown = () => state && { ...state, wish, phase: state.phase === 'alone' ? 'playing' : state.phase }

  const resume = async () => {
    const found = await run({ do: 'info' })
    if (!found.two || state) return
    two = found.two
    state = { phase: 'lost', role: two.seat ? 'guest' : 'host', me: two.seat, name, other: two.other, nations: two.nations, ended: found.ended ?? [], here: [], levels: {}, left: two.gone }
    rejoin()
  }

  const ready = resume().catch((error) => console.warn(error.message))
  document.addEventListener('visibilitychange', wake)
  addEventListener('online', wake)

  return {
    state: async () => {
      await ready
      return shown()
    },
    handle: async (body) => {
      await ready
      wish = body.wish ?? wish
      await acts[body.do]?.(body)
      return { pair: shown() }
    },
    play: async (say) => {
      await ready
      if (!two) return null
      if (state.elsewhere) throw new Error('This game is open in another window. Your order was not given.')
      if (state.left && state.phase !== 'alone') throw new Error('The other player has left. Press Computer takes over to go on.')
      const done = await send([`@${two.seat}`, ...say, 0, 0].slice(0, 4).join(' '))
      if (done) return done
      throw new Error(done === null ? 'The other device is not connected. Your order was not given.' : 'No answer from the other device yet. Your order is unconfirmed.')
    },
    leave: async () => {
      await ready
      if (two) await leave()
    },
  }
}
