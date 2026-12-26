import { lot, timber, dark } from './models-shapes.js'
import { hip, dome } from './models-styles.js'

const own = 0xffffff, steel = 0x3a3f45, footing = 0x9d917c

const foot = (p, w, d) => { p.paint(footing, 'stone'); p.box(0, -.15, 0, w * 1.08, .165, d * 1.08) }
const body = (p, x, y, z, w, h, d, wall) => { p.paint(wall, 'stone'); p.box(x, y, z, w, h, d) }
const rows = (p, x, z, w, d, from, to, step, glass, lit) => {
if (p.coarse) return
for (let y = from, n = 0; y + step * .55 <= to; y += step, n++) {
for (const k of [-1, 1]) {
p.paint(n % 3 === 1 && k > 0 ? lit : glass, n % 3 === 1 && k > 0 ? 'glow' : undefined)
p.pane(x, y, z + k * (d / 2 + .0012), w * .8, step * .5, 0, k)
p.paint(n % 3 === 2 && k > 0 ? lit : glass, n % 3 === 2 && k > 0 ? 'glow' : undefined)
p.pane(x + k * (w / 2 + .0012), y, z, d * .72, step * .5, k, 0)
}
}
}
const band = (p, x, y, z, w, d, colour) => { p.paint(colour, 'stone'); p.box(x, y, z, w * 1.07, .01, d * 1.07) }

const crowns = {
europe: (p, x, y, z, w, d, roof) => { body(p, x, y, z, w * .86, .03, d * .86, roof); p.paint(roof, 'roof'); p.at(x, y + .03, z, 0, 1, () => p.gable(0, 0, 0, w * .9, .04, d * .92)); body(p, x - w * .26, y + .03, z, .018, .05, .018, 0x8a4a38) },
med: (p, x, y, z, w, d, roof) => { p.at(x, 0, z, 0, 1, () => hip(p, y, w * 1.14, d * 1.14, .045, roof, .004)) },
mideast: (p, x, y, z, w, d, roof) => { band(p, x, y, z, w, d, 0xf2e8d0); dome(p, x, y + .008, z, Math.min(w, d) * .4, roof) },
east: (p, x, y, z, w, d, roof) => { p.at(x, 0, z, 0, 1, () => hip(p, y, w * 1.42, d * 1.42, .046, roof, .022)); p.paint(0xd9a93a); p.ball(x, y + .05, z, .009, .012, .009, 6, 4) },
south: (p, x, y, z, w, d, roof) => { band(p, x, y, z, w, d, 0xf4e6cc); p.paint(0xf4e6cc); for (const i of [-1, 1]) for (const k of [-1, 1]) p.box(x + i * w * .24, y + .008, z + k * d * .24, .007, .032, .007); body(p, x, y + .038, z, w * .62, .008, d * .62, 0xf4e6cc); dome(p, x, y + .046, z, w * .26, roof) },
africa: (p, x, y, z, w, d, roof) => { band(p, x, y, z, w, d, roof); p.paint(roof, 'stone'); for (const i of [-1, 0, 1]) for (const k of [-1, 1]) p.cone(x + i * w * .46, y + .008, z + k * d * .46, .012, 0, i ? .042 : .054, 4) },
america: (p, x, y, z, w, d, roof) => { band(p, x, y, z, w, d, roof); body(p, x, y + .008, z, w * .7, .028, d * .7, 0xd9b48a); band(p, x, y + .036, z, w * .7, d * .7, roof); body(p, x, y + .044, z, w * .4, .024, d * .4, 0xd9b48a); band(p, x, y + .068, z, w * .4, d * .4, 0x2f9c94) }
}

const styles = {
europe: { walls: [0x8a4434, 0xa86a4c], roof: 0x4d5663, trim: 0xe8dcc0, glass: 0x5b7894, sheer: 0x667a8a },
med: { walls: [0xe6c58c, 0xf1e6d0], roof: 0xb55a36, trim: 0xfaf4e6, glass: 0x4f7f94, sheer: 0xcdb48a },
mideast: { walls: [0xe8d6ae, 0xd3b17c], roof: 0x3f8fa8, trim: 0xf6eeda, glass: 0x2f7c8c, sheer: 0xc0a06a },
east: { walls: [0xe9e4d8, 0x9e3f30], roof: 0x2f6a55, trim: 0x8d3529, glass: 0x3f6a72, sheer: 0x7f9a97 },
south: { walls: [0xc8735a, 0xe2a07c], roof: 0xc0452f, trim: 0xf4e6cc, glass: 0x52707c, sheer: 0xb9705a },
africa: { walls: [0xb8794a, 0xd2a05c], roof: 0x7d4a2c, trim: 0xe9d5a4, glass: 0x45606a, sheer: 0x9e6a3e },
america: { walls: [0xbf7350, 0xd9b48a], roof: 0x9c3f2c, trim: 0x2f9c94, glass: 0x356d7c, sheer: 0xa57f58 }
}

const block = (group, v) => lot((p) => {
const { walls, roof, trim, glass } = styles[group], w = v ? .11 : .15, d = .092, high = v ? .165 : .118
foot(p, w, d)
body(p, 0, -.02, 0, w, high + .02, d, walls[v])
rows(p, 0, 0, w, d, .048, high - .006, .038, glass, 0xffd98a)
p.paint(dark); p.box(w * .2, 0, d / 2, .028, .04, .006)
p.paint(own, 'owner'); p.box(-w * .18, .03, d / 2 + .004, w * .38, .011, .008)
band(p, 0, high, 0, w, d, trim)
crowns[group](p, 0, high + .008, 0, w, d, roof)
})

const modern = (group, v) => lot((p) => {
const { walls, roof, trim, sheer } = styles[group], w = v ? .1 : .13, d = .088, high = v ? .2 : .14
foot(p, .15, d)
body(p, 0, -.02, 0, .15, .06, d, walls[v])
body(p, v ? -.02 : 0, .04, -.005, w, high - .04, d * .9, sheer)
rows(p, v ? -.02 : 0, -.005, w, d * .9, .052, high - .004, .03, 0x3f5c74, 0xffe2a0)
p.paint(dark); p.box(.03, 0, d / 2, .032, .034, .006)
p.paint(own, 'owner'); p.box(-.036, .022, d / 2 + .004, .044, .011, .008)
band(p, v ? -.02 : 0, high, -.005, w, d * .9, trim)
const x = v ? -.02 : 0
if (v && !['europe', 'med'].includes(group)) crowns[group](p, x, high + .008, -.005, w * .5, d * .5, roof)
else { body(p, x, high + .008, -.005, w * .84, .008, d * .72, 0x6f7378); body(p, x - w * .2, high + .016, -.012, w * .22, .022, d * .3, trim); body(p, x + w * .22, high + .016, .006, w * .18, .014, d * .26, 0x8a9096) }
if (v) { body(p, .056, .04, 0, .036, .03, d * .7, walls[v]); band(p, .056, .07, 0, .036, d * .7, roof) }
})

const rise = (group) => lot((p) => {
const { walls, roof, trim, glass } = styles[group]
foot(p, .13, .11)
let y = -.02
for (const [w, top, d] of [[.12, .15, .096], [.092, .235, .074], [.062, .29, .052]]) { body(p, 0, y, 0, w, top - y, d, walls[1]); rows(p, 0, 0, w, d, Math.max(y + .008, .045), top - .004, .032, glass, 0xffd98a); band(p, 0, top, 0, w, d, trim); y = top }
p.paint(dark); p.box(0, 0, .048, .036, .046, .006)
p.paint(own, 'owner'); p.box(0, .05, .052, .05, .012, .008)
crowns[group](p, 0, y + .008, 0, .062, .052, roof)
})

const spire = (group) => lot((p) => {
const { walls, roof, trim, sheer } = styles[group]
foot(p, .13, .11)
body(p, 0, -.02, 0, .12, .07, .096, walls[0])
for (const [w, from, top, d] of [[.084, .05, .27, .074], [.066, .27, .35, .058], [.046, .35, .4, .042]]) {
body(p, 0, from, 0, w, top - from, d, sheer)
rows(p, 0, 0, w, d, from + .008, top - .002, .025, 0x35526c, 0xffe2a0)
band(p, 0, top, 0, w, d, trim)
p.paint(walls[0]); if (!p.coarse) for (const i of [-1, 1]) for (const k of [-1, 1]) p.box(i * w / 2, from, k * d / 2, .008, top - from, .008)
}
p.paint(dark); p.box(0, 0, .048, .036, .044, .006)
p.paint(own, 'owner'); p.box(0, .05, .052, .05, .012, .008)
crowns[group](p, 0, .408, 0, .046, .042, roof)
p.paint(steel); p.box(0, .44, 0, .004, .075, .004)
p.paint(timber); p.box(0, .515, 0, .008, .008, .008)
})

export const modelsLate = Object.fromEntries(Object.keys(styles).flatMap((group) => [...[0, 1].flatMap((v) => [[`${group}3${'ab'[v]}`, block(group, v)], [`${group}4${'ab'[v]}`, modern(group, v)]]), [`${group}Tall3`, rise(group)], [`${group}Tall4`, spire(group)]]))
