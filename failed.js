addEventListener('error', ({ target }) => {
  if (!target.src?.endsWith('/game.js')) return
  document.getElementById('news').hidden = false
  document.getElementById('news').innerHTML = '<li class=bad><button disabled>The game did not load. Reload the page.</button></li>'
  Object.assign(document.getElementById('main'), { textContent: 'Try again', disabled: false, onclick: () => location.reload() })
}, true)
