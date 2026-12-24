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

  const paths = ['/game', '/rules', '/runs', '/alive', '/new', '/play', '/resume', '/export', '/import']
  const engine = new Worker('worker.js', { type: 'module' })
  const waiting = new Map()
  const network = window.fetch.bind(window)
  let sent = 0

  window.fetch = (path, init) => {
    if (!paths.includes(path)) return network(path, init)
    return new Promise((done) => {
      waiting.set(++sent, done)
      engine.postMessage({ id: sent, path, body: init?.body })
    })
  }

  engine.onmessage = ({ data: { id, status, text } }) => {
    waiting.get(id)(new Response(text, { status, headers: { 'Content-Type': 'application/json' } }))
    waiting.delete(id)
  }

  engine.onerror = () => {
    for (const done of waiting.values()) done(new Response('{"error":"The game stopped. Reload the page; your game is saved."}', { status: 500 }))
    waiting.clear()
  }

  navigator.storage?.persist?.().catch(() => {})
}
