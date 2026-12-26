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
const stamp = ["a33da797a07f", "f5cec13e3be6a29bc4794e4ca92d02bff6de2fd478fdf732eb32e9479277e8fa", "85542a5e35f2b88514a999b02651a34f41755b3f4a815385a408c4156ac83515"], files = ["actions.js", "ahead.js", "aim.js", "alive.js", "bake-worker.js", "bg-menu.webp", "choice.js", "city-states.js", "cover.png", "deal.js", "done-card.css", "done-card.js", "edge.js", "emergency.js", "empire.css", "empire.js", "engine.js", "fade.js", "failed.js", "figures-arms.js", "figures-base.js", "figures-beasts.js", "figures-dress.js", "figures-engines.js", "figures-modern.js", "figures-nations.js", "figures-people.js", "figures-ranks.js", "figures.js", "find.js", "flags.js", "forms.js", "frame.js", "game.js", "gear.js", "history-buildings.js", "history-civics.js", "history-governments.js", "history-land.js", "history-nations.js", "history-resources.js", "history-states.js", "history-techs.js", "history-units.js", "history-wonders.js", "history.js", "host.js", "hud.js", "icon.png", "icons-works.js", "icons.js", "index.html", "input-map.js", "input-panels.js", "input.js", "kit.js", "leader-life.css", "leader.css", "leader.js", "lens.js", "link.js", "log.js", "manifest.webmanifest", "minimap.js", "models-base.js", "models-early.js", "models-homes.js", "models-ice.js", "models-late.js", "models-shapes.js", "models-squads.js", "models-styles.js", "models-town.js", "models-wild.js", "models-works.js", "models.js", "moments.js", "nation-words.js", "naturals.js", "overlay.js", "page.js", "pair.js", "panels.js", "pedia-rules.js", "pedia.js", "people.js", "pictures-2.css", "pictures.css", "pictures.js", "placing.js", "play.js", "queue.js", "rename.js", "replies.js", "reward.js", "roll.js", "routes.js", "rules.json", "sayings.js", "screens.js", "sea.js", "shaders-common.js", "shaders-terrain.js", "shaders.js", "sheet.js", "sites.js", "snapshot.js", "sound-cues.js", "sound-eras.js", "sound-field.js", "sound-forge.js", "sound-land.js", "sound-score.js", "sound-write.js", "sound.js", "steps.js", "story.js", "strata.wasm", "strategic.js", "stubs.css", "style-01-base.css", "style-02-moment.css", "style-03-minor.css", "style-03-side.css", "style-04-home.css", "style-05-news.css", "style-06-new.css", "style-07-tree.css", "style-08-splash.css", "style-09-open-research.css", "style-10-nations-body.css", "style-11-pick-nation.css", "style-12-end.css", "style-13-legend.css", "style-13-wall.css", "style-14-war.css", "style-15-saves-body.css", "style-16-research.css", "style-17-new-form.css", "style-18-goto.css", "style-18-stats.css", "style-19-status.css", "style-20-pedia.css", "style-21-deal.css", "style-21-nations.css", "style-21-screens.css", "style-22-scroll.css", "style-23-motion.css", "style-24-newgame.css", "style-25-overlays.css", "style-25-queue.css", "style-26-lenses.css", "style-27-swap.css", "style-28-end-footer.css", "style-29-site.css", "style-30-menu.css", "style-31-naturals.css", "style-32-roll.css", "style-33-story.css", "style-34-tree-card.css", "style-35-adviser.css", "style-36-log.css", "style-37-meet.css", "style-38-states.css", "style-39-city.css", "style-nations.css", "style-phone.css", "style-scene.css", "templates-map.js", "templates-screens.js", "tip-gifts.js", "tips.js", "tree-marks.js", "tree.js", "turn.js", "war.js", "way.js", "web.js", "why.js", "wonders.js", "worker.js", "works.js", "world-acts.js", "world-ground.js", "world-programs.js", "world-scenery.js", "world-tables.js", "world-trade.js", "world.js"]
let checked

const renew = async (from) => {
try {
if (String(from) === String(stamp)) return sessionStorage.removeItem('strata-renewed')
if (sessionStorage.getItem('strata-renewed')) return
if (!(await network(`sw.js?${Date.now()}`, { cache: 'no-store' })).ok) return
sessionStorage.setItem('strata-renewed', '1')
for (const key of await caches.keys()) if (key.startsWith('strata-') && key !== 'strata-pictures') await caches.delete(key)
await (await navigator.serviceWorker?.getRegistration())?.unregister()
await Promise.all(files.map(async (file) => (await network(file, { cache: 'reload' })).arrayBuffer()))
location.reload()
await new Promise(() => {})
} catch (error) {
console.warn('The game could not renew its files:', error.message)
}
}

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

engine.onmessage = async ({ data: { id, status, text, from } }) => {
await (checked ??= renew(from))
waiting.get(id)({ status, text })
waiting.delete(id)
}

engine.onerror = () => {
for (const done of waiting.values()) done({ status: 500, text: '{"error":"The game stopped. Reload the page; your game is saved."}' })
waiting.clear()
}

navigator.storage?.persist?.().catch(() => {})
addEventListener('load', () => setTimeout(() => {
if (!navigator.connection?.saveData) navigator.serviceWorker?.ready.then(async ({ active }) => {
const { nations = [] } = await window.fetch('/game').then((reply) => reply.json()).catch(() => ({}))
active.postMessage({ rest: nations.flatMap(({ type }) => [`portrait-${type}.webp`, `bg-nation-${type}.webp`, `nation-${type}.png`]) })
})
}, 2000))
}
