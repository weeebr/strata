import { unit, shape } from './models-base.js'

export const broadleaf = ({ shades, wide, high, lift, bark = 0x6b5540, girth = .016, waist = 0, lean = 0 }) => shape((p) => {
const step = p.step, middle = lift + high
const rand = (k) => Math.abs(Math.sin(wide * 917 + high * 431 + k * 78.23)) * 43758.5 % 1
const level = (y) => Math.min(1, Math.max(0, (y - lift) / (high * 2)))
const round = (v) => unit([(v[0] - lean) / wide, (v[1] - middle) / high + .32, v[2] / wide])
const tint = (v) => .31 + .52 * level(v[1]) + .95 * Math.max(0, level(v[1]) - .66) - .1 * Math.max(0, 1 - Math.hypot(v[0] - lean, v[2]) / wide)
p.move('sway', .05); p.paint(bark); if (girth) p.cone(0, -.02, 0, girth * 1.2, girth * .7, lift + high * .7 + .02, 5)
if (girth && step > 1) for (const [x, y, z] of [[.4, .05, .14], [-.36, -.08, .24], [.04, .22, -.4]]) p.tube([[0, lift * .8, 0, girth * .5], [lean + x * wide, middle + y * high, z * wide, girth * .14]], 3)
p.paint(shades[0], 'leaf')
if (!step) return p.tuft(lean, middle, 0, wide * .84, high * .88, wide * 100, round, tint)
p.tuft(lean, middle - high * .08, 0, wide * .46, high * .48, wide * 100, round, (v) => tint(v) * .7)
const count = [0, 9, 19, 26][step], size = wide * [0, 1.2, .9, .84][step]
for (let i = 0; i < count; i++) {
const up = .96 - 1.7 * (i + .5) / count, ring = Math.sqrt(1 - up * up), a = i * 2.39996 + rand(i) * .9, out = (i % 5 === 4 ? .4 : .66) + rand(i + 40) * .24
const belt = 1 - waist * Math.max(0, -up)
const at = [lean + Math.cos(a) * ring * wide * out * belt, middle + up * high * (.66 + rand(i + 80) * .26), Math.sin(a) * ring * wide * out * belt]
const facing = unit([Math.cos(a) * ring * .7 + rand(i + 160) - .5, up * .5 + .5 + (rand(i + 200) - .5) * .6, Math.sin(a) * ring * .7 + .25])
p.paint(shades[level(at[1]) < .34 ? 0 : level(at[1]) < .66 || i % 3 === 0 ? 1 : 2], 'leaf')
p.card(at, facing, size * (.82 + rand(i + 120) * .4), rand(i + 240) * 6.3, i % 3, round, tint)
}
})

export const conifer = ({ shades, wide, tall, lift = .045, bark = 0x6b5540 }) => shape((p) => {
const step = p.step
const rand = (k) => Math.abs(Math.sin(wide * 917 + tall * 431 + k * 78.23)) * 43758.5 % 1
p.move('sway', .05); p.paint(bark); p.cone(0, -.02, 0, .012, .005, tall * .7, 5)
if (!step) return [0, 1].forEach((i) => { p.paint(shades[i], 'leaf'); p.fringe(lift + i * (tall - lift) * .42, wide * (.95 - i * .38), (tall - lift) * .58, i) })
p.paint(shades[0], 'leaf'); p.cone(0, lift + .02, 0, wide * .34, 0, tall - lift - .03, 7)
const tiers = [0, 5, 6, 8][step], around = [0, 5, 7, 8][step], rise = (tall - lift) / (tiers + .4)
for (let i = 0; i < tiers; i++) {
const up = i / tiers, reach = wide * (1.08 - .9 * up), y = lift + (i + .45) * rise
p.paint(shades[Math.min(2, Math.floor(up * 3))], 'leaf')
for (let k = 0; k < around; k++) {
const a = (k + i * .5) / around * Math.PI * 2 + rand(i * 9 + k) * .5, c = Math.cos(a), t = Math.sin(a), long = reach * (.8 + rand(i * 9 + k + 50) * .42)
p.card([c * long * .52, y - long * .14, t * long * .52], unit([c * .5, .87, t * .5]), long * 1.16, (rand(i * 9 + k + 90) - .5) * .3, 3,
(v) => unit([v[0] / wide, .55, v[2] / wide]), (v) => (.5 + .42 * Math.min(1, Math.hypot(v[0], v[2]) / reach)) * (.82 + .42 * up))
}
}
p.paint(shades[2], 'leaf'); p.cone(0, tall - rise, 0, wide * .16, 0, rise * 1.15, 5)
})

const kinds = {
oak: { shades: [0x466639, 0x5a7d41, 0x72934c], wide: .142, high: .105, lift: .065, girth: .02 },
elm: { shades: [0x517536, 0x699042, 0x84a652], wide: .118, high: .135, lift: .078, waist: .5 },
linden: { shades: [0x395e32, 0x4c753d, 0x628d4a], wide: .122, high: .115, lift: .055, girth: .018 },
birch: { shades: [0x769548, 0x8bab55, 0xa1bf67], wide: .09, high: .13, lift: .092, bark: 0xcdc6b4, girth: .012 },
}

export const modelsTrees = {
...Object.fromEntries(Object.entries(kinds).flatMap(([name, form]) => [
[name, broadleaf(form)],
[`${name}Tall`, broadleaf({ ...form, wide: form.wide * .8, high: form.high * 1.24, lift: form.lift * 1.3 })],
[`${name}Lean`, broadleaf({ ...form, wide: form.wide * 1.08, high: form.high * .86, lean: form.wide * .34 })],
])),
scots: broadleaf({ shades: [0x365e37, 0x467141, 0x58874d], wide: .11, high: .062, lift: .19, bark: 0x8a5a3c, girth: .016 }),
jungle: broadleaf({ shades: [0x2b5e39, 0x397141, 0x518442], wide: .15, high: .072, lift: .21, girth: .022 }),
kapok: broadleaf({ shades: [0x265634, 0x3d7543, 0x609049], wide: .122, high: .1, lift: .11, girth: .022 }),
bush: broadleaf({ shades: [0x517536, 0x648c3f, 0x648c3f], wide: .06, high: .036, lift: -.006, girth: 0 }),
fir: conifer({ shades: [0x2a4c2e, 0x385e36, 0x4a7240], wide: .098, tall: .3 }),
spruce: conifer({ shades: [0x23432c, 0x315434, 0x41673c], wide: .076, tall: .35 }),
snowFir: conifer({ shades: [0x3f6252, 0x93aaa6, 0xc4d1d4], wide: .098, tall: .31 }),
snowSpruce: conifer({ shades: [0x35574a, 0x54756a, 0xaebfc0], wide: .076, tall: .34 }),
}
