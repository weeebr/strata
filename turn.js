import { $, still } from './page.js'

export const turnPassed = () => {
if (still.matches) return
$('main').animate([{ scale: 1 }, { scale: 1.14, filter: 'brightness(1.35)' }, { scale: 1 }], { duration: 360, easing: 'ease-out' })
requestAnimationFrame(() => setTimeout(() => $('stats').querySelector('span b')?.animate([{ translate: '0 -12px', opacity: 0 }, { translate: '0 0', opacity: 1, color: '#ffe29a', textShadow: '0 0 10px #ffc94d', offset: .5 }, { translate: '0 0' }], { duration: 650, easing: 'ease-out' }), 30))
}
