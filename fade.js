const loaded = new Set(), due = new Set()

const fade = (el) => {
  const picture = getComputedStyle(el).backgroundImage, standIn = picture.match(/url\("data:image[^"]+"\)/)?.[0]
  if (!standIn) return
  const waits = [...picture.matchAll(/url\("((?!data:)[^"]+)"\)/g)].filter(([, src]) => !loaded.has(src)).map(([layer, src]) => [layer, src, Object.assign(new Image(), { src })]).filter(([, , image]) => !image.complete)
  if (!waits.length) return
  const own = el.style.backgroundImage
  el.style.backgroundImage = waits.reduce((shown, [layer]) => shown.replace(layer, standIn), picture)
  Promise.all(waits.map(([, src, image]) => image.decode().then(() => loaded.add(src), () => {}))).then(() => {
    el.style.transition = 'background-image .15s'
    el.style.backgroundImage = own
    setTimeout(() => el.style.transition = '', 200)
  })
}

const sweep = () => {
  for (const root of due) {
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (!el.checkVisibility({ contentVisibilityAuto: true })) continue
      if (el.tagName !== 'IMG') fade(el)
      else if (!el.complete) el.addEventListener('load', () => el.animate([{ filter: 'blur(8px)' }, {}], 150), { once: true })
    }
  }
  due.clear()
}

for (const root of document.querySelectorAll('dialog, #moment, #side')) {
  new MutationObserver(() => {
    if (!due.size) requestAnimationFrame(sweep)
    due.add(root)
  }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden', 'src'] })
}
