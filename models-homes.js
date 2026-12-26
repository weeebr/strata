import { lot, timber, dark } from './models-shapes.js'

const own = 0xffffff, gold = 0xd9a93a, base = 0x9d917c, snowTrim = 0xf4efe2

const foot = (p, w, d) => { p.paint(base, 'stone'); p.box(0, -.15, 0, w * 1.08, .165, d * 1.08) }
const tent = (p, x, y, z, r, rise, colour) => { p.paint(colour, 'roof'); p.cone(x, y, z, r, 0, rise, 8); p.paint(gold); p.ball(x, y + rise, z, r * .16, r * .16, r * .16, 6, 4) }
const chhatri = (p, x, y, z, r, colour, cap) => { p.paint(colour); for (const i of [-1, 1]) for (const k of [-1, 1]) p.box(x + i * r * .7, y, z + k * r * .7, .006, r * 1.2, .006); p.box(x, y + r * 1.2, z, r * 2.3, .008, r * 2.3); p.paint(cap, 'roof'); p.ball(x, y + r * 1.2 + r * .3, z, r, r * .95, r, 9, 5); p.paint(gold); p.cone(x, y + r * 2.4, z, .006, 0, .03, 4) }

export const shikhara = (tier) => lot((p) => {
const stone = [0xa8603c, 0xc0724c, 0xead9bc][tier], trim = 0xf0e4ca, high = .24 + tier * .045
p.raise(1.2); foot(p, .3, .24)
p.paint(stone, 'stone'); p.box(0, -.02, 0, .28, .048, .21); p.box(0, .028, -.01, .13, .085, .12)
p.paint(trim, 'stone'); p.box(0, .113, -.01, .148, .01, .138)
const spire = (x, z, r, tall) => { p.paint(stone, 'stone'); p.tube([[x, .115, z, r], [x, .115 + tall * .3, z, r * .95], [x, .115 + tall * .6, z, r * .74], [x, .115 + tall * .85, z, r * .46], [x, .115 + tall, z, r * .24]], 8); if (p.step) { p.paint(trim, 'stone'); for (const k of [.3, .6, .85]) p.tube([[x, .115 + tall * k, z, r * (k < .5 ? 1.04 : k < .7 ? .82 : .54)], [x, .115 + tall * k + .008, z, r * (k < .5 ? 1.02 : k < .7 ? .8 : .52)]], 8) } p.paint(gold); p.ball(x, .115 + tall + r * .16, z, r * .38, r * .2, r * .38, 8, 4); p.cone(x, .115 + tall + r * .3, z, .007, 0, .05, 4) }
spire(0, -.03, .062 + tier * .004, high)
if (tier) for (const x of [-.052, .052]) spire(x, .012, .028, high * .48)
for (const x of [-.11, .11]) chhatri(p, x, .028, .045, .026 + tier * .002, trim, stone)
p.paint(dark); p.box(0, .028, .052, .038, .06, .004); p.paint(own, 'owner'); p.box(0, .092, .058, .062, .012, .004)
p.paint(timber); p.box(.135, .02, -.06, .006, .16, .006); p.paint(own, 'owner'); p.box(.157, .148, -.06, .038, .028, .004)
})
