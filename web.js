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

const paths = ['/game', '/rules', '/runs', '/finished', '/alive', '/new', '/play', '/resume', '/quicksave', '/name', '/export', '/import', '/sim']
const engine = new Worker('worker.js', { type: 'module' })
const waiting = new Map()
const network = window.fetch.bind(window)
let sent = 0
const stamp = ["e990fe714cc9", "eb2dbf3d3d15993c4721405a04e5a21cbc0b91cfd7342435225161229dae6054", "8020cabc72c25dc7c88907eb9c69a5e1cb25c1fa6c2902f36131f8610a253182"], files = ["actions.js", "ahead.js", "aim.js", "alive.js", "bake-worker.js", "bar.js", "bg-menu.webp", "choice.js", "city-states.js", "cover.png", "deal.js", "decide.js", "district-list.js", "done-card.js", "edge.js", "emergency.js", "empire.js", "engine.js", "fade.js", "failed.js", "figures-arms.js", "figures-base.js", "figures-beasts.js", "figures-dress.js", "figures-engines.js", "figures-modern.js", "figures-nations.js", "figures-people.js", "figures-ranks.js", "figures.js", "find.js", "flags.js", "forms.js", "frame.js", "game.js", "gear.js", "governors.js", "great.css", "great.js", "history-buildings.js", "history-civics.js", "history-governments.js", "history-land.js", "history-nations.js", "history-resources.js", "history-states.js", "history-techs.js", "history-units.js", "history-wonders.js", "history.js", "host.js", "hud.js", "icon.png", "icons-works.js", "icons.js", "index.html", "input-map.js", "input-panels.js", "input.js", "intro.js", "kept.js", "kit.js", "leader-life.css", "leader.css", "leader.js", "leaves.js", "lens.js", "link.js", "log.js", "manifest.webmanifest", "minimap.js", "models-base.js", "models-beasts.js", "models-boats.js", "models-city-fun.js", "models-city-late.js", "models-city-mid.js", "models-city-port.js", "models-city-tech.js", "models-city-worship.js", "models-city-yard.js", "models-city.js", "models-crops.js", "models-district-edges.js", "models-districts-own.js", "models-districts.js", "models-faith.js", "models-goods.js", "models-holdings.js", "models-homes.js", "models-ice.js", "models-land.js", "models-late.js", "models-parts-house.js", "models-plans.js", "models-plants.js", "models-shapes.js", "models-sites.js", "models-squads.js", "models-styles.js", "models-town.js", "models-trees.js", "models-walls.js", "models-wild.js", "models-wonders-ancient.js", "models-wonders-civic.js", "models-wonders-sacred.js", "models-wonders-space.js", "models-works.js", "models.js", "moments.js", "nation-words.js", "naturals.js", "new-rivals.js", "new-setup.js", "options.js", "overlay.js", "page.js", "pair.js", "panels.js", "pedia-rules.js", "pedia.js", "people.js", "pictures-2.css", "pictures-signs.css", "pictures.css", "pictures.js", "pins.js", "placing.js", "play.js", "queue.js", "religion.js", "rename.js", "replies.js", "reward.js", "roll.js", "routes.js", "rules.json", "sayings.js", "screens.js", "sea.js", "shaders-common.js", "shaders-terrain.js", "shaders.js", "sheet.js", "sheets-0.css", "sheets-1.css", "sheets-2.css", "sheets-3.css", "sheets-4.css", "sheets-5.css", "sheets-6.css", "signs.js", "sim-watch.js", "sites.js", "snapshot.js", "sound-bank.js", "sound-cues.js", "sound-eras.js", "sound-field.js", "sound-files.js", "sound-forge.js", "sound-land.js", "sound-list.js", "sound-score.js", "sound-write.js", "sound.js", "spend.js", "spy.js", "steps.js", "story.js", "strata.wasm", "strategic.js", "study.js", "style-03-minor.css", "style-31-naturals.css", "style-33-story.css", "style-34-tree-card.css", "style-35-adviser.css", "style-36-log.css", "style-37-meet.css", "style-38-states.css", "style-39-city.css", "style-40-frame.css", "style-41-banner.css", "style-41-hint.css", "style-42-intro.css", "style-43-ribbon.css", "style-44-spend.css", "style-45-stack.css", "style-46-meet.css", "style-47-study.css", "style-48-options.css", "style-48-signs.css", "style-49-crowd.css", "style-50-decide.css", "style-51-bar.css", "style-52-menu.css", "style-53-windows.css", "style-54-updated.css", "style-scene.css", "templates-map.js", "templates-screens.js", "tip-gifts.js", "tips.js", "town-lanes.js", "tree-marks.js", "tree-signs.js", "tree.js", "turn.js", "versus-view.js", "versus.js", "war.js", "way.js", "web.js", "why.js", "wonder-words.js", "wonders.js", "worker.js", "works.js", "world-acts.js", "world-districts.js", "world-graphics.js", "world-ground.js", "world-programs.js", "world-scenery.js", "world-sites.js", "world-tables.js", "world-trade.js", "world.js"]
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
