const home = '/terra-nova/'
addEventListener('install', () => skipWaiting())
addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate') event.respondWith(Response.redirect(home + new URL(event.request.url).search, 302))
})
