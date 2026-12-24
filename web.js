{
  window.browserOnly = true
  try {
    localStorage.setItem('probe', '1')
    localStorage.removeItem('probe')
  } catch {
    const kept = {}
    try {
      Object.assign(kept, localStorage)
    } catch {}
    Object.defineProperty(kept, 'removeItem', { value: (key) => delete kept[key] })
    Object.defineProperty(window, 'localStorage', { value: kept })
  }
  try {
    void navigator.serviceWorker
  } catch {
    Object.defineProperty(navigator, 'serviceWorker', { value: undefined })
  }
  if (!window.WebAssembly || !window.Worker) document.querySelector('#splash p').textContent = 'This browser cannot run the game. Use a current Chrome, Edge or Firefox.'

  const paths = ['/game', '/rules', '/runs', '/finished', '/alive', '/new', '/play', '/resume', '/export', '/import', '/sim']
  const engine = new Worker('worker.js', { type: 'module' })
  const waiting = new Map()
  const network = window.fetch.bind(window)
  let sent = 0

  const ask = (path, body) => new Promise((done) => {
    waiting.set(++sent, done)
    engine.postMessage({ id: sent, path, body: body && (typeof body === 'string' ? body : JSON.stringify(body)) })
  })

  const two = import('./pair.js').then((module) => module.createPair(ask))

  const reply = (text, status = 200) => new Response(text, { status, headers: { 'Content-Type': 'application/json' } })

  window.fetch = async (path, init) => {
    if (path !== '/pair' && !paths.includes(path)) return network(path, init)
    try {
      if (path === '/pair') return reply(JSON.stringify(await (await two).handle(JSON.parse(init.body))))
      if (path === '/play') {
        const state = await (await two).play(JSON.parse(init.body).say)
        if (state) return reply(JSON.stringify(state))
      }
      if (path === '/new' || path === '/resume') await (await two).leave()
      const { status, text } = await ask(path, init?.body)
      if (path !== '/alive' || status !== 200) return reply(text, status)
      return reply(JSON.stringify({ ...JSON.parse(text), pair: await (await two).state() }))
    } catch (error) {
      return reply(JSON.stringify({ error: error.message }), 500)
    }
  }

  engine.onmessage = ({ data: { id, status, text } }) => {
    waiting.get(id)({ status, text })
    waiting.delete(id)
  }

  engine.onerror = () => {
    for (const done of waiting.values()) done({ status: 500, text: '{"error":"The game stopped. Reload the page; your game is saved."}' })
    waiting.clear()
  }

  navigator.storage?.persist?.().catch(() => {})
  addEventListener('load', () => setTimeout(() => {
    if (!navigator.connection?.saveData) navigator.serviceWorker?.ready.then(({ active }) => active.postMessage('rest'))
  }, 8000))
}
