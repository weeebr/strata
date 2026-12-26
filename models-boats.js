import { shape } from './models-base.js'
import { timber } from './models-shapes.js'

const hull = (p, long, wide, high, side, keel, deck) => {
const sheer = (x) => high + .7 * x * x * (x > 0 ? 1.1 : 1) / long, half = (x) => wide * Math.sqrt(Math.max(.04, 1 - (x / (long * 1.04)) ** 2))
const cuts = (p.step ? [-1, -.75, -.5, -.2, .15, .45, .75, 1] : [-1, -.5, 0, .5, 1]).map((t) => t * long)
for (let i = 1; i < cuts.length; i++) {
const a = cuts[i - 1], b = cuts[i]
for (const k of [1, -1]) {
const top = (x) => [x, sheer(x), k * half(x)], mid = (x) => [x, sheer(x) * .45, k * half(x) * .94], low = (x) => [x * .9, -.004, k * half(x) * .4]
p.paint(side); p.face3(mid(a), mid(b), top(b), [0, .2, k]); p.face3(mid(a), top(b), top(a), [0, .2, k])
p.paint(keel); p.face3(low(a), low(b), mid(b), [0, -.4, k]); p.face3(low(a), mid(b), mid(a), [0, -.4, k])
}
const floor = (x, k) => [x, sheer(x) - .014, k * half(x)]
p.paint(deck); p.face3(floor(a, 1), floor(b, 1), floor(b, -1), [0, 1, 0]); p.face3(floor(a, 1), floor(b, -1), floor(a, -1), [0, 1, 0])
}
}

const sail = (p, x, top, low, half, owned) => {
for (let i = 0; i < 4; i++) {
const z = -half + i * half / 2, z2 = z + half / 2, belly = x + .03, mid = (top + low) / 2
p.paint(owned && i % 2 ? 0xffffff : 0xe9dfc6, owned && i % 2 ? 'owner' : 'plain')
p.face3([x, top, z], [x, top, z2], [belly, mid, z2], [1, 0, 0]); p.face3([x, top, z], [belly, mid, z2], [belly, mid, z], [1, 0, 0])
p.face3([belly, mid, z], [belly, mid, z2], [x + .008, low, z2], [1, 0, 0]); p.face3([belly, mid, z], [x + .008, low, z2], [x + .008, low, z], [1, 0, 0])
}
p.paint(timber); p.box(x, top, 0, .008, .008, half * 2.2)
}

export const modelsBoats = {
sailship: shape((p) => {
hull(p, .19, .06, .07, 0x6e4526, 0x4a2f19, 0xb58c58)
p.paint(0x7a4f2a); p.box(-.14, .09, 0, .08, .045, .085); p.box(.135, .08, 0, .055, .025, .065)
p.paint(timber); for (const [x, h] of [[.075, .27], [-.04, .33], [-.14, .24]]) p.box(x, .04, 0, .009, h, .009)
p.tube([[.18, .09, 0, .006], [.27, .14, 0, .003]], 4)
sail(p, .075, .27, .14, .068, false); sail(p, -.04, .25, .11, .085, true); sail(p, -.04, .35, .265, .058, false); sail(p, -.14, .25, .17, .048, false)
p.paint(0xffffff, 'owner'); p.box(-.017, .36, 0, .044, .022, .003)
}),
steamer: shape((p) => {
hull(p, .21, .062, .06, 0x3b3f45, 0x7a2f26, 0x8c8478)
p.paint(0xd8d3c4); p.box(-.03, .05, 0, .15, .05, .07); p.box(-.02, .1, 0, .08, .032, .05)
p.paint(0x33363b); for (const x of [-.055, .012]) p.cone(x, .12, 0, .02, .018, .09, 8)
p.paint(0xffffff, 'owner'); for (const x of [-.055, .012]) p.cone(x, .17, 0, .022, .021, .022, 8)
p.paint(timber); p.box(.13, .06, 0, .008, .17, .008); p.box(-.165, .06, 0, .008, .13, .008)
p.paint(0xffffff, 'owner'); p.box(-.188, .165, 0, .04, .025, .003)
}),
}
