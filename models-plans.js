import { shape } from './models-base.js'

const dark = 0x3b2d22, beam = 0x5e422c, foot = 0x8f836c, cream = 0xf0e4c8, straw = 0xc29440

const shade = (hex, by) => [16, 8, 0].reduce((all, at) => all | Math.min(255, Math.round((hex >> at & 255) * by)) << at, 0)

const opening = (p, x, y, z, w, h, nx, nz) => {
if (!p.step) return
p.paint(0xeee3c8); p.pane(x + nx * .0012, y - .0022, z + nz * .0012, w + .0055, h + .0048, nx, nz)
p.paint(dark); p.pane(x + nx * .0024, y, z + nz * .0024, w, h, nx, nz)
if (p.step > 1) { p.paint(beam); p.box(x + nx * .003, y - .004, z + nz * .003, nx ? .006 : w + .006, .0028, nz ? .006 : w + .006) }
}

const mix = (a, b, by) => [16, 8, 0].reduce((all, at) => all | Math.round((a >> at & 255) * (1 - by) + (b >> at & 255) * by) << at, 0)

const quad = (p, a, b, c, d, hint) => { p.face3(a, b, c, hint); p.face3(a, c, d, hint) }

const pitched = (p, { w, d, h, rise, roof, wall, thatch, curved }) => {
const out = thatch ? 1.34 : curved ? 1.42 : 1.26, wide = w / 2 + (curved ? .018 : .011), deep = d / 2 * out, eave = h - (out - 1) * rise * .8, top = h + rise
p.paint(wall, 'stone'); for (const x of [-w / 2, w / 2]) p.face3([x, h - .001, d / 2], [x, h - .001, -d / 2], [x, top - .004, 0], [x, 0, 0])
for (const k of [1, -1]) {
const bent = (u) => curved ? eave + (top - eave) * u * (.55 + u * .45) + (u < .01 ? .006 : 0) : eave + (top - eave) * u
const at = (x, u, up = 0) => [x, bent(u) + up, k * deep * (1 - u)]
const slope = (from, to, colour, up = 0) => { p.paint(colour, 'roof'); quad(p, at(-wide, from, up), at(wide, from, up), at(wide, to, up), at(-wide, to, up), [0, 1, k]) }
const base = k > 0 ? roof : shade(roof, .9)
if (curved && p.step) { slope(0, .4, base); slope(.4, 1, base) } else slope(0, 1, base)
if (p.step > 1) for (const t of thatch ? [.3, .62] : [.24, .49, .74]) slope(t, t + .07, shade(roof, .82), .0016)
p.paint(shade(roof, .55)); quad(p, at(-wide, 0), at(wide, 0), at(wide, 0, -.0075), at(-wide, 0, -.0075), [0, 0, k])
if (p.step) { p.paint(curved ? 0x8e3a2a : shade(roof, .68)); for (const x of [-wide, wide]) p.tube([[x, bent(0), k * deep * (curved ? 1.05 : 1), .003], [x, top + .001, 0, .003]], 3) }
}
p.paint(shade(roof, thatch ? .7 : 1.28), 'roof'); p.box(0, top - .004, 0, wide * 2 + .003, thatch ? .011 : .007, thatch ? .014 : .009)
if (curved && p.step) for (const x of [-wide, wide]) { p.paint(shade(roof, 1.28)); p.tube([[x, top, 0, .0045], [x * 1.1, top + .014, 0, .002]], 4) }
}

const hipped = (p, { w, d, h, rise, roof }) => {
const wide = w / 2 + .012, deep = d / 2 + .012, eave = h - .004, top = h + rise, ridge = Math.max(.008, w / 2 - d / 2)
for (const k of [1, -1]) {
p.paint(k > 0 ? roof : shade(roof, .9), 'roof'); quad(p, [-wide, eave, k * deep], [wide, eave, k * deep], [ridge, top, 0], [-ridge, top, 0], [0, 1, k])
p.paint(shade(roof, k > 0 ? 1.08 : .84), 'roof'); p.face3([k * wide, eave, deep], [k * wide, eave, -deep], [k * ridge, top, 0], [k, 1, 0])
p.paint(shade(roof, .55)); quad(p, [-wide, eave, k * deep], [wide, eave, k * deep], [wide, eave - .007, k * deep], [-wide, eave - .007, k * deep], [0, 0, k])
quad(p, [k * wide, eave, deep], [k * wide, eave, -deep], [k * wide, eave - .007, -deep], [k * wide, eave - .007, deep], [k, 0, 0])
}
p.paint(shade(roof, 1.28), 'roof'); p.box(0, top - .004, 0, ridge * 2 + .006, .007, .009)
}

const level = (p, { w, d, h, roof, wall }) => {
p.paint(roof, 'stone'); p.box(0, h - .006, 0, w - .006, .007, d - .006)
p.paint(shade(wall, 1.06), 'stone'); for (const k of [-1, 1]) { p.box(0, h - .002, k * (d / 2 - .003), w + .004, .014, .007); p.box(k * (w / 2 - .003), h - .002, 0, .007, .014, d + .004) }
if (p.step) { p.paint(shade(wall, 1.1), 'stone'); for (const x of [-1, 1]) for (const z of [-1, 1]) p.box(x * (w / 2 - .004), h + .01, z * (d / 2 - .004), .011, .011, .011) }
}

const block = (p, m) => {
const { w, d, h, wall, kind, band, beams, posts, stilts } = m
if (stilts) {
p.paint(beam); for (const x of [-w * .42, 0, w * .42]) for (const z of [-d * .4, d * .4]) p.box(x, -.06, z, .008, .086, .008)
p.paint(0x8a6a48); p.box(0, .02, .004, w + .012, .007, d + .018)
p.paint(wall, 'stone'); p.box(0, .026, 0, w, h - .026, d)
} else {
p.paint(foot, 'stone'); p.box(0, -.08, 0, w + .007, .09, d + .007)
p.paint(wall, 'stone'); p.box(0, .01, 0, w, h - .01, d)
}
if (kind !== 'flat') { p.paint(shade(wall, .62)); p.box(0, h - .011, 0, w + .0016, .011, d + .0016) }
if (band) { p.paint(band); p.box(0, h - (kind === 'flat' ? .017 : .02), 0, w + .0024, .008, d + .0024) }
if (beams && p.step) {
p.paint(beam); p.box(0, h * .55, 0, w + .003, .0045, d + .003)
for (let i = 0; i <= 4; i++) for (const k of [-1, 1]) p.box(-w / 2 + .002 + i * (w - .004) / 4, .01, k * d / 2, .0045, h - .012, .003)
}
if (posts && p.step) { p.paint(posts); for (let i = 0; i <= 3; i++) for (const k of [-1, 1]) p.cone(-w / 2 + i * w / 3, stilts ? .028 : .008, k * (d / 2 + .004), .0036, .003, h - (stilts ? .032 : .012), 4) }
if (m.toron && p.step) { p.paint(beam); for (let i = 0; i < 4; i++) for (const k of [-1, 1]) p.box(-w * .36 + i * w * .24, h * .72, k * (d / 2 + .006), .004, .004, .014) }
if (kind === 'flat') level(p, m)
else if (kind === 'hip') hipped(p, m)
else pitched(p, m)
if (m.upper && p.step) for (const k of [-1, 1]) for (let i = 0; i < 3; i++) opening(p, -w * .3 + i * w * .3, h * .62, k * d / 2, .011, .014, 0, k)
}

const chimney = (p, x, y, z) => {
if (!p.step) return
p.paint(0xa8836a, 'stone'); p.box(x, y, z, .016, .036, .016)
p.paint(dark); p.box(x, y + .036, z, .019, .006, .019)
}

const crest = (p, { dome, wall }, x, y, z, size) => {
if (!dome) return
p.paint(wall, 'stone'); p.cone(x, y - .004, z, size, size, size * .4, 8); p.paint(dome, 'roof'); p.ball(x, y + size * .4, z, size, size * .95, size, 9, 5); p.paint(0xd9a93a); p.cone(x, y + size * 1.3, z, size * .14, 0, size * .6, 4)
}

const flag = (p, x, z, tall = .1) => { p.paint(foot, 'stone'); p.cone(x, -.04, z, .016, .012, .055, 6); p.paint(beam); p.cone(x, 0, z, .0068, .0055, tall, 5); p.paint(0xd9a93a); p.ball(x, tall + .004, z, .009, .009, .009, 6, 4); p.paint(0xffffff, 'owner'); p.box(x + .02, tall - .046, z, .034, .042, .008) }

const long = (p, m) => {
const w = .15, d = .07, h = m.tall, z = d / 2
block(p, { ...m, w, d, h, wall: m.walls[0] })
opening(p, -.014, .008, z, .019, .032, 0, 1)
for (const x of [-.052, .026, .056]) opening(p, x, .022, z, .012, .015, 0, 1)
for (const x of [-.04, .032]) opening(p, x, .022, -z, .012, .015, 0, -1)
opening(p, w / 2, .022, 0, .012, .015, 1, 0)
if (m.chimney) chimney(p, -.042, h + .01, -.012)
crest(p, m, .044, h + .004, 0, .022)
if (m.awning) { p.paint(m.awning); quad(p, [-.052, .048, z], [.022, .048, z], [.022, .036, z + .03], [-.052, .036, z + .03], [0, 1, .5]); p.paint(beam); for (const x of [-.05, .02]) p.box(x, 0, z + .028, .004, .036, .004) }
else if (p.step) { p.paint(0xb9ab8e, 'stone'); p.box(-.014, -.01, z + .012, .034, .017, .016) }
}

const corner = (p, m) => {
const wall = m.walls[1], h = m.tall + .004
p.at(-.018, 0, -.02, 0, 1, () => {
block(p, { ...m, w: .11, d: .066, h, wall })
opening(p, -.026, .022, .033, .012, .016, 0, 1)
for (const x of [-.026, .028]) opening(p, x, .022, -.033, .012, .016, 0, -1)
opening(p, -.055, .022, 0, .012, .016, -1, 0)
if (m.chimney) chimney(p, -.024, h + .01, -.01)
crest(p, m, -.02, h + .006, -.004, .026)
})
p.at(.036, 0, .016, Math.PI / 2, 1, () => {
block(p, { ...m, w: .104, d: .06, h: h - .008, rise: m.rise * .9, wall })
opening(p, -.052, .008, 0, .018, .031, -1, 0)
opening(p, -.008, .022, .03, .012, .015, 0, 1)
opening(p, .02, .022, -.03, .012, .015, 0, -1)
})
}

const lean = (p, m) => {
const wall = m.walls[2], w = .09, d = .066, h = m.tall - .002, z = d / 2
p.at(-.016, 0, 0, 0, 1, () => {
block(p, { ...m, w, d, h, wall })
opening(p, .014, .008, z, .018, .03, 0, 1)
opening(p, -.022, .022, z, .012, .015, 0, 1)
opening(p, -w / 2, .022, 0, .012, .015, -1, 0)
opening(p, 0, .022, -z, .012, .015, 0, -1)
if (m.chimney) chimney(p, .02, h + .014, -.014)
})
const low = h * .42, high = h * .82
p.paint(foot, 'stone'); p.box(.05, -.08, -.004, .046, .087, .06)
p.paint(shade(wall, .9), 'stone'); p.box(.05, .007, -.004, .042, low, .056)
const roof = shade(m.roof, .93), a = [.027, high, -.04], b = [.079, low, -.04], c = [.079, low, .034], e = [.027, high, .034]
p.paint(roof, 'roof'); quad(p, a, b, c, e, [.4, 1, 0])
p.paint(shade(roof, .55)); p.face3(e, c, [.079, low - .006, .034], [0, 0, 1]); p.face3(b, c, [.079, low - .006, .034], [1, 0, 0]); p.face3(b, [.079, low - .006, .034], [.079, low - .006, -.04], [1, 0, 0])
p.paint(shade(wall, .9), 'stone'); p.face3([.029, low, .024], [.071, low, .024], [.029, high - .002, .024], [0, 0, 1])
opening(p, .05, .007, .024, .014, Math.min(.023, low - .006), 0, 1)
}

const hut = (p, m, x, z, r, h) => {
p.paint(foot, 'stone'); p.cone(x, -.08, z, r + .004, r + .004, .088, 10)
p.paint(m.wall, 'stone'); p.cone(x, .006, z, r, r * .96, h - .006, 10)
if (m.band) { p.paint(m.band); p.cone(x, h * .55, z, r * 1.01, r * 1.005, .008, 10) }
p.paint(shade(m.roof, .58)); p.cone(x, h - .014, z, r * 1.36, r * 1.3, .008, 10)
p.paint(m.roof, 'roof'); p.cone(x, h - .008, z, r * 1.36, r * .6, m.rise * .8, 10)
p.paint(shade(m.roof, 1.12), 'roof'); p.cone(x, h - .008 + m.rise * .74, z, r * .7, 0, m.rise * .8, 10)
p.paint(beam); p.cone(x, h + m.rise * 1.45, z, .004, .002, .018, 4)
p.paint(0xe6d2a8); p.pane(x, .004, z + r + .0012, .024, h * .74, 0, 1)
p.paint(dark); p.pane(x, .006, z + r + .0024, .017, h * .66, 0, 1)
}

const yurt = (p, m, x, z, r, wall) => {
p.paint(wall, 'stone'); p.cone(x, -.04, z, r, r, .086, 12)
p.paint(m.band); p.cone(x, .032, z, r * 1.015, r * 1.015, .01, 12)
p.paint(m.roof, 'roof'); p.cone(x, .046, z, r * 1.08, r * .3, r * .68, 12)
p.paint(shade(m.roof, .66)); p.cone(x, .046 + r * .68, z, r * .32, r * .26, .008, 8)
p.paint(m.band); p.pane(x, .002, z + r + .001, .026, .042, 0, 1); p.paint(dark); p.pane(x, .002, z + r + .002, .018, .036, 0, 1)
}

const tipi = (p, m, x, z, r, high, wall) => {
p.paint(wall, 'stone'); p.cone(x, -.01, z, r, r * .08, high, 9)
p.paint(m.band); p.cone(x, high * .14, z, r * .86, r * .76, .012, 9)
p.paint(dark); p.face3([x - .014, 0, z + r * .99], [x + .014, 0, z + r * .99], [x, high * .42, z + r * .6], [0, .4, 1])
p.paint(beam); for (let i = 0; i < 4; i++) { const a = i * 1.7; p.tube([[x, high * .88, z, .0022], [x + Math.cos(a) * .018, high * 1.14, z + Math.sin(a) * .018, .0012]], 3) }
}

const hall = (p, m) => {
const wall = m.walls[2], h = m.tall + .02
p.paint(0xb4a78c, 'stone'); p.box(0, -.08, .012, .27, .094, .17)
block(p, { ...m, stilts: false, w: .17, d: .09, h, rise: m.rise * 1.35, wall })
for (const x of [-.11, .11]) p.at(x, 0, .016, Math.PI / 2, 1, () => block(p, { ...m, stilts: false, w: .11, d: .056, h: m.tall - .008, wall: m.walls[0] }))
opening(p, 0, .014, .045, .03, .05, 0, 1)
for (const x of [-.052, .052]) opening(p, x, .04, .045, .016, .024, 0, 1)
p.paint(m.posts ?? 0xf4ecd8, 'stone'); for (const x of [-.066, -.03, .03, .066]) p.cone(x, .012, .076, .0075, .0065, h - .03, 6)
p.paint(cream, 'stone'); p.box(0, h - .02, .066, .156, .009, .036)
p.paint(m.roof, 'roof'); quad(p, [-.082, h + .012, .046], [.082, h + .012, .046], [.082, h - .012, .088], [-.082, h - .012, .088], [0, 1, .6])
crest(p, m, 0, h + (m.kind === 'flat' ? .006 : m.rise), -.004, .036)
for (const x of [-.135, .135]) flag(p, x, .085)
}

const gild = (p, x, y, z, size) => { p.paint(0xe0ac34); p.cone(x, y, z, size * .45, size * .3, size, 6); p.ball(x, y + size * 1.3, z, size * .6, size * .6, size * .6, 7, 5); p.cone(x, y + size * 1.7, z, size * .22, 0, size * 1.3, 4) }

const keep = (p, from) => {
const flat = from.kind === 'flat', m = flat ? { ...from, band: from.awning || 0xc0583a, roof: 0xd99a52 } : from
p.paint(0xb4a78c, 'stone'); p.box(0, -.08, .002, .32, .108, .21)
p.paint(0xd9ceb2, 'stone'); p.box(0, .028, -.012, .29, .02, .165)
if (p.step) { p.paint(0xd9ceb2, 'stone'); for (let i = 0; i < 2; i++) p.box(0, .008 - i * .018, .114 + i * .016, .08 - i * .004, .02, .018) }
const high = m.tall + .112, top = high + (flat ? .012 : m.rise * 1.8)
p.at(0, .048, -.046, 0, 1, () => {
block(p, { ...m, stilts: false, upper: true, w: .078, d: .064, h: high, rise: m.rise * 1.8, kind: flat ? 'flat' : 'hip', wall: m.walls[0] })
crest(p, m, 0, high + .004, 0, .032)
if (flat && !m.dome) { p.paint(0xe8b840, 'roof'); p.cone(0, high + .006, 0, .048, .002, .056, 4) }
gild(p, 0, m.dome ? high + .07 : flat ? high + .05 : top, 0, .022)
})
p.at(0, .048, -.008, 0, 1, () => hall(p, { ...m, tall: m.tall + .012, dome: 0 }))
for (const x of [-.152, .152]) flag(p, x, .092, .19)
}

const courted = (chief, rise, roof) => ({ chief, palace: (p, m) => {
p.paint(0xb4a78c, 'stone'); p.cone(0, -.08, 0, .2, .19, .108, 14)
p.paint(0xd9ceb2, 'stone'); p.cone(0, .028, -.008, .155, .148, .016, 14)
p.at(0, .044, 0, 0, 1.16, () => chief(p, roof ? { ...m, roof } : m))
gild(p, 0, .044 + rise(m) * 1.16, -.01, .024)
for (const x of [-.165, .165]) flag(p, x, .08, .17)
} })

const sets = {
rooms: { homes: [long, corner, lean], chief: hall, palace: keep },
rounds: {
homes: [
(p, m) => hut(p, { ...m, wall: m.walls[0] }, 0, 0, .056, m.tall * .8),
(p, m) => { hut(p, { ...m, wall: m.walls[1] }, -.026, -.006, .044, m.tall * .76); hut(p, { ...m, wall: m.walls[2], rise: m.rise * .8 }, .048, .03, .03, m.tall * .58) },
(p, m) => long(p, { ...m, walls: [m.walls[2]], chimney: false, kind: 'gable', thatch: true }),
],
...courted((p, m) => { hut(p, { ...m, wall: m.walls[2], rise: m.rise * 1.3 }, 0, -.01, .092, m.tall); for (const x of [-.12, .12]) hut(p, { ...m, wall: m.walls[0] }, x, .03, .045, m.tall * .7); for (const x of [-.07, .07]) flag(p, x, .1) }, (m) => m.tall + m.rise * 1.9),
},
yurt: {
homes: [
(p, m) => yurt(p, m, 0, 0, .058, m.walls[0]),
(p, m) => { yurt(p, m, -.03, -.006, .046, m.walls[0]); yurt(p, m, .05, .026, .032, m.walls[1]) },
(p, m) => yurt(p, m, 0, 0, .048, m.walls[2]),
],
...courted((p, m) => { yurt(p, m, 0, -.01, .1, m.walls[2]); for (const x of [-.13, .13]) yurt(p, m, x, .03, .045, m.walls[0]); for (const x of [-.07, .07]) flag(p, x, .11, .11) }, () => .12, 0xc4603a),
},
tipi: {
homes: [
(p, m) => tipi(p, m, 0, 0, .055, .125, m.walls[0]),
(p, m) => { tipi(p, m, -.026, -.006, .045, .11, m.walls[1]); tipi(p, m, .046, .028, .032, .082, m.walls[0]) },
(p, m) => long(p, { ...m, walls: [0xa57f55], chimney: false, kind: 'gable', rise: .04, roof: 0x8a7048, thatch: true }),
],
...courted((p, m) => { tipi(p, m, 0, -.01, .095, .21, m.walls[2]); for (const x of [-.12, .12]) tipi(p, m, x, .03, .045, .11, m.walls[0]); for (const x of [-.07, .07]) flag(p, x, .1) }, () => .21),
},
}

const gable = { kind: 'gable', rise: .034, chimney: true }, flat = { kind: 'flat', rise: 0 }, huts = { set: 'rounds', rise: .06, thatch: true }

const looks = {
marble: { ...gable, roof: 0xc4603a, walls: [0xf6ebcc, 0xebd19a, 0xf8f0d8], early: [0xead3a0, 0xd9b77e, 0xf2e5c0], thatched: [1, 0, 1] },
nile: { ...flat, roof: 0xe6d3a8, walls: [0xead3a0, 0xd9b478, 0xf2e4c2], early: [0xd2a86c, 0xc29258, 0xdcb77e], band: 0x2f7d8a, awning: 0xb8503a },
sand: { ...flat, roof: 0xe9d9b0, walls: [0xe4c690, 0xcfa76e, 0xf0e2c0], early: [0xc99a66, 0xb8875a, 0xd6ae7a], dome: 0x3f8fa8, awning: 0x3f7f9c },
east: { ...gable, curved: true, chimney: false, roof: 0x8ea6bc, walls: [0xf0e6cc, 0xdcc59a, 0xf6efd9], early: [0xd8c090, 0xc4a875, 0xe6d4ac], posts: 0x9c3a2c, thatched: [0, 1, 0] },
indus: { ...flat, roof: 0xd9b896, walls: [0xc2674a, 0xd98a78, 0xe0b183], early: [0xb06a48, 0xc27f58, 0xa85c40], band: 0xf2e8d2, dome: 0xf2e8d2 },
lotus: { ...gable, curved: true, chimney: false, rise: .05, roof: 0xa8502e, walls: [0xa87850, 0xd2b47e, 0x93643e], early: [0x9a6c46, 0xb08a5c, 0x86603e], stilts: true, thatched: [1, 1, 1] },
sun: { ...flat, roof: 0xe2d2aa, walls: [0xdcc8a0, 0xcab28a, 0xeee0bc], early: [0xc4a47c, 0xb0906a, 0xd2b892], band: 0xa8432c },
earth: { ...huts, roof: 0xc29446, walls: [0xb57346, 0xc98a54, 0xd8a870], early: [0xad6c40, 0x9a5c36, 0xbd804e], band: 0xf0e2c4 },
sahel: { ...flat, roof: 0xdcb682, walls: [0xbd8050, 0xc99260, 0xd8a874], early: [0xac7248, 0x9c6440, 0xbd8458], toron: true },
steppe: { set: 'yurt', rise: 0, roof: 0xd8ccb0, walls: [0xece4d0, 0xd6c6a2, 0xf4efe0], early: [0xd8cbab, 0xc2ae88, 0xe4d9bc], band: 0xa8432c },
plains: { set: 'tipi', rise: 0, roof: 0x9c7c54, walls: [0xe2d2ac, 0xcdb48a, 0xeadfc0], early: [0xd6c29a, 0xc0a47c, 0xe0d0a8], band: 0x9a4a32 },
north: { ...gable, rise: .052, roof: 0x9cae72, walls: [0x9a5a40, 0x8a6244, 0xc9b48a], early: [0x8a6244, 0x79553a, 0x9c7450], thatched: [1, 0, 1] },
rus: { ...gable, rise: .054, roof: 0x3d6b50, walls: [0x8c6440, 0xd9cdb0, 0x9ab4bc], early: [0x7a5436, 0x6b482e, 0x8a6240], band: 0xf0ebdc, thatched: [1, 1, 0] },
isle: { ...gable, chimney: false, rise: .056, roof: 0xbe9246, walls: [0xa57f55, 0xc4a472, 0x8c6844], early: [0x957048, 0xb0905e, 0x7e5c3c], stilts: true, thatched: [1, 1, 1] },
tudor: { ...gable, rise: .05, roof: 0x9a5c44, walls: [0xf2ead6, 0xe8d8b4, 0xf7f0e0], early: [0xd6c098, 0xc4ac84, 0xe2d0a8], beams: true, thatched: [1, 0, 1] },
chateau: { ...gable, kind: 'hip', rise: .046, roof: 0x5f6b7a, walls: [0xf2e8d0, 0xe4d2aa, 0xf6f0dc], early: [0xd9c49a, 0xc9b084, 0xe6d6b0], thatched: [1, 0, 1] },
burgher: { ...gable, rise: .056, roof: 0xac563a, walls: [0xb8704a, 0xe6cd97, 0xa86040], early: [0xc9a878, 0xb08c64, 0xd6bc8c], thatched: [1, 0, 1] },
colonial: { ...gable, roof: 0xa85e44, walls: [0xf4f0e2, 0xa8bcc4, 0xc8705a], early: [0xc4a472, 0xa88a62, 0xd6bc8c], awning: 0xf0e6d0 },
}

const manner = (look, period, i) => {
const l = looks[look], young = !period, thatch = l.thatch || young && !!l.thatched?.[i]
return {
...l, thatch,
walls: young ? l.early.map((tone) => mix(tone, 0xf8eed4, l.kind === 'flat' ? .16 : .42)) : l.walls,
roof: thatch && !l.thatch ? [straw, 0xa8603a, 0xd0a44c][i] : l.roof,
curved: l.curved && !thatch,
kind: thatch && l.kind === 'hip' ? 'gable' : l.kind,
tall: [.064, .074, .09, .1][period], upper: period > 1, chimney: l.chimney && period > 0,
rise: l.rise * (period > 1 ? 1.12 : 1),
band: young && l.kind === 'flat' ? 0 : l.band, dome: period > 0 && l.dome, awning: period !== 3 && l.awning, beams: l.beams && period > 0,
}
}

export const planned = Object.fromEntries(Object.entries(looks).flatMap(([look, l]) => [0, 1, 2, 3].flatMap((period) => {
const { homes, chief, palace } = sets[l.set ?? 'rooms']
const made = homes.map((draw, i) => [`${look}Home${period}${'abc'[i]}`, shape((p) => draw(p, manner(look, period, i)))])
return period < 2 ? [...made, [`${look}Hall${period}`, shape((p) => chief(p, manner(look, period, 1)))], [`${look}Palace${period}`, shape((p) => palace(p, manner(look, period, 1)))]] : made
})))

const patch = (p, colour, wide, deep, y, sides) => {
p.paint(colour)
const rim = (i) => { const a = i / sides * Math.PI * 2, far = .86 + .24 * (Math.abs(Math.sin(i % sides * 78.23)) * 43758.5 % 1); return [Math.cos(a) * wide * far, y, Math.sin(a) * deep * far] }
for (let i = 0; i < sides; i++) p.face3([0, y + .001, 0], rim(i), rim(i + 1), [0, 1, 0])
}

export const modelsStreets = {
lane: shape((p) => patch(p, 0xbcb095, .085, .056, .004, 10)),
plaza: shape((p) => { patch(p, 0xbcb095, .265, .265, .0035, 22); patch(p, 0xd6ccb0, .2, .2, .005, 16) }),
crop: shape((p) => {
patch(p, 0x9a8448, .085, .052, .004, 8)
for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) { p.paint(i % 2 ? 0xa8933f : 0xb9a04c); p.cone(-.063 + k * .021 + i % 2 * .006, .004, -.032 + i * .021, .0085, .002, .02, 4) }
}),
plot: shape((p) => {
patch(p, 0x8b6c46, .048, .036, .004, 8)
for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { p.paint(i % 2 ? 0x6e8c3e : 0x85a04a, 'leaf'); p.cone(-.028 + k * .018, .004, -.017 + i * .017, .0075, .001, .012, 4) }
}),
}
