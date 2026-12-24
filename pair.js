const meet = ['localhost', '127.0.0.1'].includes(location.hostname) ? `ws://${location.hostname}:8787` : 'wss://strata-meet.chchch.workers.dev'
const moods = ['Calm', 'Bright', 'Quiet', 'Swift', 'Bold', 'Kind', 'Green', 'Amber']
const animals = ['Otter', 'Falcon', 'Lynx', 'Heron', 'Badger', 'Ibex', 'Fox', 'Stork']
const pick = (list) => list[Math.floor(Math.random() * list.length)]

export const createPair = (engine) => {
  const run = async (body) => {
    const { status, text } = await engine('/two', body)
    const answer = JSON.parse(text)
    if (status !== 200) throw new Error(answer.error)
    return answer
  }
  let name = `${pick(moods)} ${pick(animals)}`
  let state = null, net = null, room = null, peer = null, channel = null, two = null
  let heard = 0, beat = 0, retry = 0, sent = 0, queue = Promise.resolve()
  const orders = new Map(), asking = new Map()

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
    for (const done of orders.values()) done(null)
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
    drop()
    hang()
    forget()
    asking.clear()
    state = two = null
  }

  const fail = (error) => {
    drop()
    hang()
    if (state) state = { ...state, error }
  }

  const to = (ws, id, data) => ws?.say({ t: 'to', id, data })

  const build = () => {
    hang()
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
    if (role === 'host') await offer(ws, id)
  }

  const signal = async (message, ws) => {
    if (message.t === 'here') {
      if (ws !== net || !state) return
      state.here = message.list
      state.down = false
      const gone = (id) => asking.get(id) === net && !message.list.some((p) => p.id === id)
      if (state.ask && gone(state.ask.id)) delete state.ask
      if (state.asked && gone(state.asked)) delete state.asked
      return
    }
    const { id, data } = message
    asking.set(id, ws)
    if ((data.k === 'invite' || data.k === 'join') && state?.phase === 'lobby') {
      if (state.ask) return to(ws, id, { k: 'refuse' })
      state.ask = { id, name: String(message.name), kind: data.k }
    }
    if (data.k === 'refuse' && state?.asked === id) delete state.asked
    if (data.k === 'accept' && state?.asked === id) await connect(ws, id, state.role, message.name)
    if (data.k === 'offer' && state?.phase === 'joining' && state.with === id) await answer(ws, id, data.sdp)
    if (data.k === 'answer' && state?.with === id && peer?.signalingState === 'have-local-offer') await peer.setRemoteDescription(data.sdp)
  }

  const lobby = () => {
    stop()
    const mine = state = { phase: 'lobby', name, here: [], nations: [null, null], ended: [] }
    net = socket('/net', () => !!state?.open, signal, () => mine.down = true)
    const hold = () => {
      const code = String(1000 + Math.floor(Math.random() * 9000))
      room = socket(`/code/${code}`, () => true, (message, ws) => {
        if (message.t !== 'here') return signal(message, ws)
        if (mine.code) return
        if (message.list.some((p) => p.open)) {
          shut(ws)
          return hold()
        }
        mine.code = state.code = code
        state.link = `${location.origin}${location.pathname}#join=${code}`
      })
    }
    hold()
  }

  const say = (value) => channel?.readyState === 'open' && channel.send(JSON.stringify(value))

  const use = (opened) => {
    channel = opened
    channel.onopen = async () => {
      clearTimeout(retry)
      drop()
      heard = Date.now()
      clearInterval(beat)
      beat = setInterval(() => {
        say({ k: 'ping' })
        if (Date.now() - heard > 7000) lose()
      }, 2000)
      if (!two) {
        state.phase = 'choose'
        if (state.role === 'host') options({})
        return
      }
      const { commands, setup } = await run({ do: 'log' })
      say({ k: 'log', commands, setup })
    }
    channel.onmessage = ({ data }) => {
      heard = Date.now()
      queue = queue.then(() => receive(JSON.parse(data))).catch((error) => console.warn(error.message))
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

  const rejoin = () => {
    clearTimeout(retry)
    if (!two || channel?.readyState === 'open') return
    shut(room)
    const guest = two.seat === 1
    let tried = false
    room = socket(`/code/${two.room}`, () => !guest, async (message, ws) => {
      if (message.t === 'here') {
        const host = message.list.find((p) => p.open)
        if (guest && host && !tried) {
          tried = true
          to(ws, host.id, { k: 'back' })
        }
        return
      }
      const { id, data } = message
      if (data.k === 'back' && !guest) await offer(ws, id)
      else if (data.k === 'offer' && guest) await answer(ws, id, data.sdp)
      else if (data.k === 'answer' && peer?.signalingState === 'have-local-offer') await peer.setRemoteDescription(data.sdp)
    })
    retry = setTimeout(rejoin, 8000)
  }

  const apply = async (words, view) => {
    const done = await run({ do: 'line', words, view })
    if (state && done.ended) state.ended = done.ended
    return done
  }

  const sequencer = () => two.seat === 0 || state.phase === 'alone'

  const options = ({ world = state.world ?? 0, level = state.level ?? +(localStorage.level ?? 1) }) => {
    Object.assign(state, { world, level })
    say({ k: 'options', world, level })
  }

  const begin = async () => {
    const [nation, guest] = state.nations
    if (state.role !== 'host' || nation == null || guest == null || two) return
    const setup = { seed: 1 + Math.floor(Math.random() * 99999), nation, guest, world: state.world, level: state.level, rivals: 1 }
    const code = `g${crypto.randomUUID().replaceAll('-', '')}`
    const opened = await run({ do: 'start', setup, two: { seat: 0, room: code, nations: state.nations, other: state.other } })
    two = opened.two
    say({ k: 'start', setup, room: code, hash: opened.hash, rules: opened.rules, program: opened.program })
    state.phase = 'playing'
  }

  const receive = async (message) => {
    const { k } = message
    if (k === 'options') {
      Object.assign(state, { world: message.world, level: message.level })
    } else if (k === 'nation') {
      state.nations[1 - state.me] = message.nation
      await begin()
    } else if (k === 'start') {
      const opened = await run({ do: 'start', setup: message.setup, two: { seat: 1, room: message.room, nations: state.nations, other: state.other } })
      if (opened.hash !== message.hash || opened.rules !== message.rules || opened.program !== message.program) {
        await run({ do: 'forget' })
        return fail('The two devices run different versions of the game. Reload both and try again.')
      }
      two = opened.two
      state.phase = 'playing'
    } else if (k === 'order') {
      if (!sequencer()) return
      const done = await apply(message.words, false)
      say({ k: 'line', id: message.id, words: message.words, hash: done.hash })
    } else if (k === 'line') {
      const done = await apply(message.words, true)
      if (done.hash !== message.hash) say({ k: 'differs' })
      orders.get(message.id)?.(done)
      orders.delete(message.id)
    } else if (k === 'differs') {
      const { commands, setup } = await run({ do: 'log' })
      say({ k: 'log', commands, setup, take: true })
    } else if (k === 'log') {
      const own = await run({ do: 'log' })
      const theirs = message.commands
      const newer = theirs.length > own.commands.length || two.seat === 1 && (theirs.length !== own.commands.length || theirs.at(-1) !== own.commands.at(-1))
      if (message.take || newer) await run({ do: 'load', commands: theirs, setup: message.setup })
      state.phase = 'playing'
      shut(room)
      room = null
      clearTimeout(retry)
      if (two.seat === 0) {
        const done = await apply('@1 here', false)
        say({ k: 'line', words: '@1 here', hash: done.hash })
      }
    } else if (k === 'bye') {
      state.phase = 'lost'
      state.left = true
      hang()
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
      const id = ++sent
      orders.set(id, done)
      say({ k: 'order', id, words })
      setTimeout(() => {
        orders.get(id)?.(null)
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
    state.role = kind === 'invite' ? 'host' : 'guest'
    asking.set(id, net)
    to(net, id, { k: kind })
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
      const ws = asking.get(id), { kind, name: other } = state.ask
      to(ws, id, { k: 'accept' })
      await connect(ws, id, kind === 'join' ? 'host' : 'guest', other)
    },
    refuse: ({ id }) => {
      to(asking.get(id), id, { k: 'refuse' })
      delete state.ask
    },
    code: ({ code }) => {
      if (two) throw new Error('A game for two is already running here.')
      if (!/^\d{4}$/.test(code ?? '')) throw new Error('Enter the four digits the other device shows.')
      if (state?.phase !== 'lobby') lobby()
      if (code === state.code) throw new Error('These are the digits of this device. Enter them on the other one.')
      let tried = false
      shut(room)
      room = socket(`/code/${code}`, () => false, (message, ws) => {
        if (message.t !== 'here') return signal(message, ws)
        if (tried) return
        tried = true
        const host = message.list.find((p) => p.open)
        if (!host) return fail('Nobody is waiting with these digits. Check them on the other device.')
        state.asked = host.id
        state.role = 'guest'
        asking.set(host.id, ws)
        to(ws, host.id, { k: 'join' })
      }, () => state?.phase === 'lobby' && fail('The meeting point does not answer. Try again in a moment.'))
    },
    options: (body) => {
      if (state?.role === 'host' && !two) options(body)
    },
    nation: async (body) => {
      state.nations[state.me] = body.nation
      say({ k: 'nation', nation: body.nation })
      await begin()
    },
    takeback: () => send(`@${two.seat} back`),
    alone: async () => {
      state.phase = 'alone'
      await apply(`@${1 - two.seat} away`, false)
      rejoin()
    },
    leave,
  }

  const shown = () => state && { ...state, phase: state.phase === 'alone' ? 'playing' : state.phase }

  const resume = async () => {
    const found = await run({ do: 'info' })
    if (!found.two || state) return
    two = found.two
    state = { phase: 'lost', role: two.seat ? 'guest' : 'host', me: two.seat, name, other: two.other, nations: two.nations, ended: found.ended ?? [], here: [] }
    rejoin()
  }

  const ready = resume().catch((error) => console.warn(error.message))

  return {
    state: async () => {
      await ready
      return shown()
    },
    handle: async (body) => {
      await ready
      await acts[body.do]?.(body)
      return { pair: shown() }
    },
    play: async (say) => {
      await ready
      if (!two || state.left && state.phase !== 'alone') return null
      const done = await send([`@${two.seat}`, ...say, 0, 0].slice(0, 4).join(' '))
      if (done) return done
      throw new Error('The other device is not connected. Your order was not given.')
    },
    leave: async () => {
      await ready
      if (two) await leave()
    },
  }
}
