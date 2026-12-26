import { $ } from './page.js'

const mark = () => {
const open = (id) => $(id).open, up = (id) => !$(id).hidden, moment = $('moment')
const flags = {
'research-open': open('research'),
'leader-open': open('leader'),
'deal-open': open('deal'),
'home-open': open('home'),
'new-open': open('new'),
'end-open': open('end'),
'roll-open': open('nations') || open('empire') || open('saves'),
'dialog-open': !!document.querySelector('dialog[open]'),
'still-up': up('still'),
'main-ready': !$('main').disabled,
'news-up': up('news'),
'news-wide': up('news') && $('news').classList.contains('open'),
'link-up': up('link'),
'moment-up': up('moment'),
'moment-card': up('moment') && !moment.classList.contains('stage'),
'moment-stage': up('moment') && moment.classList.contains('stage') && !moment.classList.contains('framed'),
}
for (const name in flags) document.body.classList.toggle(name, flags[name])
}

const watch = new MutationObserver(mark)
for (const el of [...document.querySelectorAll('dialog'), $('still'), $('main'), $('news'), $('link'), $('moment')]) watch.observe(el, { attributes: true, attributeFilter: ['open', 'hidden', 'disabled', 'class'] })
for (const id of ['menu', 'hint', 'lenses', 'find']) $(id).addEventListener('beforetoggle', (e) => document.body.classList.toggle(`${id}-open`, e.newState === 'open'))
mark()

new ResizeObserver(() => {
const { bottom, height } = $('news').getBoundingClientRect()
if (height) document.body.style.setProperty('--under-news', `${Math.round(bottom) + 6}px`)
}).observe($('news'))

new ResizeObserver(() => {
const { bottom, height } = $('status').getBoundingClientRect()
if (height && matchMedia('(max-width: 700px)').matches) document.body.style.setProperty('--top', `${Math.round(bottom) - 4}px`)
else document.body.style.removeProperty('--top')
}).observe($('status'))
