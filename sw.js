const name = 'strata-0d1edf829f13'
const files = ["./", "b-aqueduct.png", "b-bank.png", "b-barracks.png", "b-colosseum.png", "b-eiffel-tower.png", "b-factory.png", "b-granary.png", "b-great-library.png", "b-great-pyramid.png", "b-great-wall.png", "b-hanging-gardens.png", "b-library.png", "b-lighthouse.png", "b-market.png", "b-monument.png", "b-moon-landing.png", "b-oxford-university.png", "b-power-plant.png", "b-public-school.png", "b-stonehenge.png", "b-taj-mahal.png", "b-temple.png", "b-university.png", "b-walls.png", "b-water-mill.png", "b-workshop.png", "cover.png", "engine.js", "game.js", "host.js", "icon.png", "index.html", "mask-archer.png", "mask-berserker.png", "mask-builder.png", "mask-cannon.png", "mask-catapult.png", "mask-cavalry.png", "mask-crossbowman.png", "mask-hoplite.png", "mask-horse-archer.png", "mask-horseman.png", "mask-knight.png", "mask-legionary.png", "mask-musketman.png", "mask-pikeman.png", "mask-repeating-crossbow.png", "mask-rifleman.png", "mask-scout.png", "mask-settler.png", "mask-spearman.png", "mask-swordsman.png", "mask-tank.png", "mask-war-chariot.png", "mask-warrior.png", "models.js", "nation-0.png", "nation-1.png", "nation-2.png", "nation-3.png", "nation-4.png", "nation-5.png", "pair.js", "rules.json", "shaders.js", "sound.js", "strata.wasm", "t-astronomy.png", "t-husbandry.png", "t-mining.png", "t-printing.png", "tips.js", "unit-archer.png", "unit-berserker.png", "unit-builder.png", "unit-cannon.png", "unit-catapult.png", "unit-cavalry.png", "unit-crossbowman.png", "unit-hoplite.png", "unit-horse-archer.png", "unit-horseman.png", "unit-knight.png", "unit-legionary.png", "unit-musketman.png", "unit-pikeman.png", "unit-repeating-crossbow.png", "unit-rifleman.png", "unit-scout.png", "unit-settler.png", "unit-spearman.png", "unit-swordsman.png", "unit-tank.png", "unit-war-chariot.png", "unit-warrior.png", "web.js", "worker.js", "world.js"]

addEventListener('install', (event) => event.waitUntil(caches.open(name).then((cache) => cache.addAll(files.map((file) => new Request(file, { cache: 'reload' })))).then(() => skipWaiting())))

addEventListener('activate', (event) => event.waitUntil(caches.keys()
  .then((keys) => Promise.all(keys.filter((key) => key.startsWith('strata-') && key !== name).map((key) => caches.delete(key))))
  .then(() => clients.claim())))

addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return
  const wanted = event.request.mode === 'navigate' ? 'index.html' : event.request
  event.respondWith(caches.open(name).then((cache) => cache.match(wanted, { ignoreSearch: true })).then((found) => found ?? fetch(event.request)))
})
