import { $, still } from './page.js'

export const turnPassed = () => {
if (still.matches) return
const wash = document.body.appendChild(document.createElement('div'))
wash.setAttribute('aria-hidden', 'true')
wash.style.cssText = 'position:fixed;inset:0 auto 0 0;width:42vw;z-index:3;pointer-events:none;background:linear-gradient(100deg,#0000,#ffd9861f 45%,#ffe9b838 52%,#0000);will-change:transform'
wash.animate([{ transform: 'translateX(-45vw)' }, { transform: 'translateX(105vw)' }], { duration: 620, easing: 'cubic-bezier(.4,0,.5,1)' }).onfinish = () => wash.remove()
$('main').animate([{ scale: 1 }, { scale: 1.14, filter: 'brightness(1.35)' }, { scale: 1 }], { duration: 360, easing: 'ease-out' })
requestAnimationFrame(() => setTimeout(() => $('stats').querySelector('span b')?.animate([{ translate: '0 -12px', opacity: 0 }, { translate: '0 0', opacity: 1, color: '#ffe29a', textShadow: '0 0 10px #ffc94d', offset: .5 }, { translate: '0 0' }], { duration: 650, easing: 'ease-out' }), 30))
}
