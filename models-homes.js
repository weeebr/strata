import { lot, windows, timber, dark } from './models-shapes.js'

const own = 0xffffff, gold = 0xd9a93a, base = 0x9d917c, snowTrim = 0xf4efe2

const foot = (p, w, d) => { p.paint(base, 'stone'); p.box(0, -.15, 0, w * 1.08, .165, d * 1.08) }
const tent = (p, x, y, z, r, rise, colour) => { p.paint(colour, 'roof'); p.cone(x, y, z, r, 0, rise, 8); p.paint(gold); p.ball(x, y + rise, z, r * .16, r * .16, r * .16, 6, 4) }
const chhatri = (p, x, y, z, r, colour, cap) => { p.paint(colour); for (const i of [-1, 1]) for (const k of [-1, 1]) p.box(x + i * r * .7, y, z + k * r * .7, .006, r * 1.2, .006); p.box(x, y + r * 1.2, z, r * 2.3, .008, r * 2.3); p.paint(cap, 'roof'); p.ball(x, y + r * 1.2 + r * .3, z, r, r * .95, r, 9, 5); p.paint(gold); p.cone(x, y + r * 2.4, z, .006, 0, .03, 4) }

export const izba = (tier, v) => lot((p) => {
const wall = [0x5e3f28, 0xf0ebdc, v ? 0x9fbcc4 : 0xe6c46c][tier], roof = [0x2f5c44, 0x2f7a55, 0x2c6b50][tier], eave = .072 + tier * .016
foot(p, .12, .1)
p.paint(wall); p.box(0, -.02, 0, .11, eave + .02, .088)
if (!tier && !p.coarse) { p.paint(0x3f2a1b); for (let k = 1; k < 4; k++) p.box(0, k * .018, 0, .116, .004, .094); for (const x of [-.057, .057]) for (let k = 0; k < 4; k++) p.box(x, k * .018 + .006, .046, .012, .011, .012) }
p.paint(roof, 'roof'); p.gable(0, eave, 0, .132, .1, .12)
p.paint(snowTrim); for (const k of [-1, 1]) p.tube([[k * .062, eave + .004, .064, .0045], [0, eave + .097, .064, .0045]], 4)
if (v) { p.paint(wall, 'stone'); p.box(-.036, -.02, -.02, .048, eave + .085, .048); tent(p, -.036, eave + .065, -.02, .042, .095, roof) }
p.paint(dark); p.box(.02, 0, .045, .026, .046, .004)
windows(p, [[-.028, .03, .045, 0, 1], [.056, .03, 0, 1, 0], [-.056, .03, 0, -1, 0], [0, .03, -.045, 0, -1]], .018, .028, snowTrim)
p.paint(own, 'owner'); p.box(-.028, .062, .047, .026, .011, .004)
})

export const haveli = (tier, v) => lot((p) => {
const wall = [0xb05a3c, 0xc2674a, v ? 0xd98a78 : 0xc96a4e][tier], trim = [0xe9dcc0, 0xf2e8d2, 0xf8f0dc][tier], high = .082 + tier * .022
foot(p, .122, .102)
p.paint(wall, 'stone'); p.box(0, -.02, 0, .112, high + .02, .092)
p.paint(trim, 'stone'); p.box(0, high, 0, .126, .01, .106); p.box(0, high * .55, .048, .12, .006, .012)
if (!p.coarse) for (let k = -3; k <= 3; k++) { p.box(k * .017, high + .01, .047, .008, .016, .006); p.box(k * .017, high + .01, -.047, .008, .016, .006) }
if (v) chhatri(p, -.026, high + .01, -.012, .024, trim, wall)
else { p.paint(wall, 'stone'); p.box(.026, high + .01, -.018, .048, .042, .044); p.paint(trim, 'stone'); p.box(.026, high + .052, -.018, .058, .007, .054) }
p.paint(trim, 'stone'); p.box(-.02, high * .56, .052, .038, .036, .014); p.paint(dark); p.box(-.02, high * .56 + .006, .061, .024, .024, .003); p.paint(wall, 'roof'); p.cone(-.02, high * .56 + .036, .052, .028, 0, .024, 4)
p.paint(dark); p.box(.024, 0, .047, .026, .046, .004)
if (tier) windows(p, [[.028, high * .72, .047, 0, 1], [.057, .036, 0, 1, 0], [-.057, .036, 0, -1, 0]], .016, .028, trim)
p.paint(own, 'owner'); p.box(.024, .05, .056, .038, .006, .024)
})

export const shikhara = (tier) => lot((p) => {
const stone = [0xa8603c, 0xc0724c, 0xead9bc][tier], trim = 0xf0e4ca, high = .24 + tier * .045
p.raise(1.2); foot(p, .3, .24)
p.paint(stone, 'stone'); p.box(0, -.02, 0, .28, .048, .21); p.box(0, .028, -.01, .13, .085, .12)
p.paint(trim, 'stone'); p.box(0, .113, -.01, .148, .01, .138)
const spire = (x, z, r, tall) => { p.paint(stone, 'stone'); p.tube([[x, .115, z, r], [x, .115 + tall * .3, z, r * .95], [x, .115 + tall * .6, z, r * .74], [x, .115 + tall * .85, z, r * .46], [x, .115 + tall, z, r * .24]], 8); if (!p.coarse) { p.paint(trim, 'stone'); for (const k of [.3, .6, .85]) p.tube([[x, .115 + tall * k, z, r * (k < .5 ? 1.04 : k < .7 ? .82 : .54)], [x, .115 + tall * k + .008, z, r * (k < .5 ? 1.02 : k < .7 ? .8 : .52)]], 8) } p.paint(gold); p.ball(x, .115 + tall + r * .16, z, r * .38, r * .2, r * .38, 8, 4); p.cone(x, .115 + tall + r * .3, z, .007, 0, .05, 4) }
spire(0, -.03, .062 + tier * .004, high)
if (tier) for (const x of [-.052, .052]) spire(x, .012, .028, high * .48)
for (const x of [-.11, .11]) chhatri(p, x, .028, .045, .026 + tier * .002, trim, stone)
p.paint(dark); p.box(0, .028, .052, .038, .06, .004); p.paint(own, 'owner'); p.box(0, .092, .058, .062, .012, .004)
p.paint(timber); p.box(.135, .02, -.06, .006, .16, .006); p.paint(own, 'owner'); p.box(.157, .148, -.06, .038, .028, .004)
})
