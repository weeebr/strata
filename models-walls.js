import { shape } from './models-base.js'

const timber = 0x6b4a2f, dark = 0x3a322b

const stones = (p, x, y, z, wide, high, deep, tones) => {
p.paint(tones[0], 'stone'); p.box(x, y, z, wide, high, deep)
if (p.step < 2) return
const count = Math.max(2, Math.round(wide / .045))
for (let i = 0; i < count; i++) for (const k of [-1, 1]) {
const roll = Math.abs(Math.sin((i + x * 31 + k) * 78.23)) * 43758.5 % 1
p.paint(tones[1 + (i + (k > 0)) % 2], 'stone')
p.pane(x - wide / 2 + (i + .5) * wide / count, y + high * (.12 + roll * .55), z + k * (deep / 2 + .0006), wide / count * .72, high * .22, 0, k)
}
}

const teeth = (p, x, y, wide, z, size, colour) => {
p.paint(colour, 'stone')
const count = Math.max(2, Math.round(wide / (size * 1.9)))
for (let i = 0; i < count; i++) for (const k of z ? [-1, 1] : [0]) p.box(x - wide / 2 + (i + .5) * wide / count, y, k * z, size, size * .95, size * .6)
}

const stretch = (p, x, wide, m) => {
stones(p, x, -.12, 0, wide, .13 + m.foot, m.deep + .016, m.tones)
stones(p, x, m.foot + .01, 0, wide, m.high - m.foot - .01, m.deep, m.tones)
p.paint(m.cap, 'stone'); p.box(x, m.high, 0, wide, .011, m.deep + .012)
p.paint(m.walk); p.box(x, m.high + .011, 0, wide, .002, m.deep - .008)
teeth(p, x, m.high + .011, wide, m.deep / 2 + .001, m.tooth, m.cap)
if (p.step && m.slits) { p.paint(dark); for (let i = 0; i < Math.round(wide / .11); i++) for (const k of [-1, 1]) p.pane(x - wide / 2 + .05 + i * .11, m.high * .46, k * (m.deep / 2 + .0012), .007, .026, 0, k) }
}

const run = (m) => shape((p) => {
stretch(p, 0, .5, m)
for (const x of [-.165, .005, .175]) { p.paint(m.tones[0], 'stone'); p.box(x, -.12, 0, .03, .12 + m.high * .8, m.deep + .028, .75) }
})

const pennant = (p, x, y, z) => { p.paint(timber); p.box(x, y, z, .007, .056, .007); p.paint(0xffffff, 'owner'); p.box(x + .018, y + .03, z, .034, .022, .003) }

const entry = (m) => shape((p) => {
for (const x of [-.17, .17]) stretch(p, x, .16, m)
for (const x of [-.068, .068]) {
stones(p, x, -.12, 0, .062, .12 + m.tower, m.deep + .048, m.tones)
p.paint(m.cap, 'stone'); p.box(x, m.tower, 0, .074, .012, m.deep + .06)
if (m.roof) { p.paint(m.roof, 'roof'); p.cone(x, m.tower + .012, 0, .054, 0, .07, 4); pennant(p, x, m.tower + .074, 0) }
else { teeth(p, x, m.tower + .012, .074, m.deep / 2 + .02, .017, m.cap); pennant(p, x, m.tower + .012, 0) }
if (p.step) { p.paint(dark); for (const k of [-1, 1]) p.pane(x, m.tower * .62, k * (m.deep / 2 + .026), .009, .026, 0, k) }
}
stones(p, 0, m.high * .7, 0, .074, m.high * .3 + .016, m.deep, m.tones)
teeth(p, 0, m.high * .7 + m.high * .3 + .016, .074, m.deep / 2, m.tooth, m.cap)
p.paint(dark); p.box(0, -.02, 0, .074, m.high * .72 + .02, m.deep * .5)
if (p.step) { p.paint(timber); for (const k of [-1, 1]) for (const x of [-.02, 0, .02]) p.box(x, 0, k * m.deep * .28, .016, m.high * .62, .005) }
})

const corner = (m, square) => shape((p) => {
const sides = square ? 4 : 10, r = square ? .072 : .056, top = m.tower + .02
p.paint(m.tones[0], 'stone'); p.cone(0, -.12, 0, r * 1.22, r * 1.05, .15, sides); p.cone(0, .03, 0, r, r * .92, top - .03, sides)
p.paint(m.cap, 'stone'); p.cone(0, top, 0, r * .92, r * 1.12, .012, sides); p.cone(0, top + .012, 0, r * 1.12, r * 1.12, .012, sides)
if (m.roof) { p.paint(m.roof, 'roof'); p.cone(0, top + .024, 0, r * 1.14, 0, .086, sides); pennant(p, 0, top + .1, 0) }
else { p.paint(m.cap, 'stone'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.box(Math.cos(a) * r * .9, top + .024, Math.sin(a) * r * .9, .018, .018, .018) } pennant(p, 0, top + .024, 0) }
if (p.step) { p.paint(dark); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + (square ? 0 : .4), far = square ? r * .71 : r * .96; p.pane(Math.cos(a) * far, top * .55, Math.sin(a) * far, .009, .028, Math.cos(a), Math.sin(a)) } }
})

const early = { high: .082, foot: .024, deep: .05, tooth: .022, tower: .13, tones: [0xa89274, 0x96805f, 0xb9a485], cap: 0xbfab8a, walk: 0x8a7658, slits: false }
const late = { high: .11, foot: .03, deep: .046, tooth: .02, tower: .17, tones: [0xa49b89, 0x928977, 0xb5ac99], cap: 0xc3baa6, walk: 0x857a66, slits: true, roof: 0x9e5a42 }

export const modelsWalls = {
rampart: run(early), rampartGate: entry(early), rampartTower: corner(early, true),
wall: run(late), gate: entry(late), turret: corner(late, false),
}
