import { lot, windows, columns, timber, dark, thatch, wood } from './models-shapes.js'

const own = 0xffffff, gold = 0xd9a93a, base = 0x9d917c

const foot = (p, w, d) => { p.paint(base, 'stone'); p.box(0, -.15, 0, w * 1.08, .165, d * 1.08) }
const door = (p, z, h = .05, w = .028, x = .02) => { p.paint(dark); p.box(x, 0, z, w, h, .006) }
const flag = (p, x, y, z, tall = .09) => { p.paint(timber); p.box(x, y, z, .006, tall, .006); p.paint(own, 'owner'); p.box(x + .022, y + tall - .028, z, .038, .026, .004) }
const dome = (p, x, y, z, r, colour) => { p.paint(colour, 'stone'); p.cone(x, y, z, r, r, r * .35, 10); p.paint(colour, 'roof'); p.ball(x, y + r * .42, z, r, r * .9, r, 10, 6); p.paint(gold); p.cone(x, y + r * 1.25, z, r * .12, 0, r * .6, 5) }

const slab = (p, x, z, w, h, d, wall, trim) => {
  p.paint(wall, 'stone'); p.box(x, -.02, z, w, h + .02, d)
  p.paint(trim, 'stone'); for (const k of [-1, 1]) { p.box(x, h, z + k * (d / 2 - .004), w, .014, .008); p.box(x + k * (w / 2 - .004), h, z, .008, .014, d) }
}
const beams = (p, y, w, d) => { if (p.coarse) return; p.paint(timber); for (let k = -2; k <= 2; k++) p.box(k * w * .2, y, d / 2 + .006, .007, .007, .014) }

const hip = (p, y, w, d, rise, colour, lift = .022) => {
  const c = (i, k) => [i * w / 2, y + lift, k * d / 2], e = (i, k) => [i * w / 2, y, k * d / 2], r = (i) => [i * w * .2, y + rise, 0]
  p.paint(colour, 'roof')
  for (const k of [-1, 1]) { p.face3(c(-1, k), e(0, k), r(-1), [0, 1, k]); p.face3(e(0, k), r(1), r(-1), [0, 1, k]); p.face3(e(0, k), c(1, k), r(1), [0, 1, k]) }
  for (const i of [-1, 1]) { p.face3(c(i, -1), e(i, 0), r(i), [i, 1, 0]); p.face3(e(i, 0), c(i, 1), r(i), [i, 1, 0]) }
  p.paint(dark); p.box(0, y + rise - .004, 0, w * .42, .01, .012)
}
const posts = (p, y, h, w, d, colour) => { p.paint(colour); for (const i of [-1, 0, 1]) for (const k of [-1, 1]) p.box(i * w / 2, y, k * d / 2, .01, h, .01) }

const sand = (tier, v) => lot((p) => {
  const wall = [0xc9a06a, 0xd9b884, 0xeadfc4][tier], trim = [0xa67f4e, 0xb8623a, 0x3f7f9c][tier]
  foot(p, .12, .1)
  slab(p, 0, 0, .12, .085, .1, wall, trim); beams(p, .065, .12, .1); door(p, .05)
  if (v) slab(p, -.02, -.012, .07, .14 + tier * .02, .06, wall, trim)
  else if (tier === 2) dome(p, -.022, .085, -.008, .036, 0x3f8fa8)
  else slab(p, .028, -.022, .05, .12 + tier * .012, .045, wall, trim)
  p.paint(own, 'owner'); p.box(.03, .052, .068, .05, .006, .034)
  p.paint(timber); for (const x of [.008, .052]) p.box(x, 0, .082, .005, .052, .005)
  if (tier) windows(p, [[-.032, .035, .05, 0, 1], [.06, .035, 0, 1, 0], [-.06, .035, 0, -1, 0]], .016, .028, trim)
})
const pylon = (tier) => lot((p) => {
  const wall = [0xcfa971, 0xd8b77f, 0xe6d3a8][tier]
  p.raise(1.25); foot(p, .3, .24)
  p.paint(wall, 'stone'); for (const x of [-.085, .085]) { p.box(x, 0, .07, .11, .15 + tier * .02, .05, .72); p.box(x, .15 + tier * .02, .07, .084, .012, .04) }
  p.box(0, 0, .07, .06, .1, .035); door(p, .09, .075, .034, 0)
  slab(p, 0, -.05, .24, .09, .13, wall, 0x2f7d8a)
  if (tier) { p.paint(0xe9dcbc); for (let i = -3; i <= 3; i += 2) p.cone(i * .028, 0, .02, .009, .008, .1, 6) }
  if (tier === 2) { p.paint(gold, 'roof'); p.cone(0, .104, -.06, .085, 0, .09, 4) }
  for (const x of [-.165, .165]) { p.paint(0xd2bd95, 'stone'); p.box(x, -.02, .1, .02, .24 + tier * .03, .02, .6); p.paint(gold); p.cone(x, .22 + tier * .03, .1, .0085, 0, .022, 4) }
  p.paint(own, 'owner'); for (const x of [-.085, .085]) p.box(x, .05, .098, .03, .075, .004)
})
const palace = (tier) => lot((p) => {
  const wall = [0xc9a06a, 0xdcc295, 0xeee4cc][tier], cap = [0xb8623a, 0x3f8fa8, 0x2f8f9c][tier]
  p.raise(1.25); foot(p, .28, .22)
  slab(p, 0, -.01, .26, .1, .16, wall, cap)
  slab(p, 0, -.03, .14, .16 + tier * .02, .1, wall, cap); door(p, .072, .07, .05, 0)
  if (tier) { dome(p, 0, .18 + tier * .02, -.03, .058, cap); for (const x of [-.155, .155]) { p.paint(wall, 'stone'); p.cone(x, -.02, .07, .018, .015, .24 + tier * .05, 7); dome(p, x, .22 + tier * .05, .07, .019, cap) } }
  else for (let k = 0; k < 3; k++) slab(p, 0, -.03, .11 - k * .03, .19 + k * .035, .08 - k * .02, wall, cap)
  flag(p, .1, .1, .02)
})

const marble = (tier, v) => lot((p) => {
  const wall = [0xe8dec8, 0xf3ecd9, 0xf0d9a8][tier], roof = 0xc0562f
  foot(p, .125, .095)
  p.paint(wall, 'stone'); p.box(0, -.02, 0, .12, .1 + tier * .02, .09)
  p.paint(roof, 'roof'); p.gable(0, .08 + tier * .02, 0, .14, .034, .112)
  if (v) { p.paint(wall, 'stone'); p.box(-.045, -.02, .06, .05, .085, .055); p.paint(roof, 'roof'); p.at(-.045, .065, .06, Math.PI / 2, 1, () => p.gable(0, 0, 0, .07, .025, .062)) }
  else { p.paint(0xfaf6ea); columns(p, .066, .018, 0, .066, 4, 0); p.paint(roof, 'roof'); p.box(0, .07, .06, .11, .008, .04) }
  door(p, .047, .048)
  windows(p, [[.038, .03 + tier * .006, .046, 0, 1], [-.06, .03, 0, -1, 0], [.06, .03, 0, 1, 0], [0, .03, -.046, 0, -1]], .016, .028, 0x4f7f9c)
  if (tier === 2) windows(p, [[-.025, .075, .046, 0, 1], [.03, .075, .046, 0, 1]], .014, .022, 0x4f7f9c)
})
const temple = (tier) => lot((p) => {
  const white = 0xf4eee0, roof = 0xc0562f
  p.raise(1.3); foot(p, .3, .24)
  for (let k = 0; k < 3; k++) { p.paint(0xd9d0ba, 'stone'); p.box(0, -.02 + k * .013, 0, .29 - k * .022, .015, .22 - k * .022) }
  p.paint(white, 'stone'); p.box(0, .02, -.02, .15, .11, .1)
  p.paint(white); for (let i = 0; i < 6; i++) for (const z of [-.085, .075]) p.cone(-.1 + i * .04, .02, z, .0105, .009, .11, 7)
  p.paint(white, 'stone'); p.box(0, .13, -.005, .24, .018, .19)
  p.paint(roof, 'roof'); p.at(0, .148, -.005, Math.PI / 2, 1, () => p.gable(0, 0, 0, .2, .055, .25))
  if (tier) dome(p, 0, .18, -.04, .046 + tier * .006, tier === 2 ? 0xc0562f : 0xd9d0ba)
  if (tier === 2) for (const x of [-.14, .14]) { p.paint(white, 'stone'); p.box(x, -.02, -.07, .04, .26, .04); p.paint(roof, 'roof'); p.cone(x, .24, -.07, .034, 0, .05, 4) }
  flag(p, .13, .02, .09, .12)
})

const eastRoofs = [0x6c7886, 0x2f7a5c, 0x50687e]
const east = (tier, v) => lot((p) => {
  const roof = eastRoofs[tier], wall = [0xd9c9a6, 0xefe6d0, 0xf2ede0][tier], red = 0xa8362a
  foot(p, .13, .1)
  p.paint(wall); p.box(0, .0, 0, .11, .075, .08); posts(p, 0, .08, .11, .08, red); door(p, .041, .052, .032)
  if (v) { hip(p, .072, .17, .14, .035, roof); p.paint(wall); p.box(0, .095, 0, .07, .055, .055); posts(p, .095, .055, .07, .055, red); hip(p, .148, .12, .1, .045, roof) }
  else hip(p, .074, .18, .15, .062 + tier * .006, roof)
  windows(p, [[-.028, .028, .041, 0, 1], [.056, .028, 0, 1, 0], [-.056, .028, 0, -1, 0]], .018, .03, red)
  p.paint(own, 'owner'); p.box(-.07, .03, .05, .004, .045, .022)
})
const pagoda = (tier) => lot((p) => {
  const roof = eastRoofs[tier], red = 0xa8362a, floors = 2 + tier
  p.raise(1.15); foot(p, .3, .24)
  p.paint(0xb8ab92, 'stone'); p.box(0, -.02, 0, .27, .045, .21)
  for (let k = 0; k < floors; k++) { const w = .15 - k * .022, y = .025 + k * .085; p.paint(0xefe6d0); p.box(0, y, 0, w, .06, w * .8); posts(p, y, .065, w, w * .8, red); hip(p, y + .058, w * 1.75, w * 1.55, .045, k === floors - 1 && tier ? 0xc9972f : roof, .028) }
  p.paint(gold); p.cone(0, .06 + floors * .085, 0, .008, 0, .07, 5); door(p, .061, .065, .04, 0)
  for (const x of [-.115, .115]) flag(p, x, .02, .08, .11)
})

const lotus = (tier, v) => lot((p) => {
  const wall = [0x8a6540, 0xb06a3c, 0xe6d7b4][tier], roof = [thatch, 0xa8412c, 0xc4632c][tier]
  p.paint(timber); for (const x of [-.045, .045]) for (const z of [-.033, .033]) p.box(x, -.12, z, .011, .155, .011)
  p.paint(wood); p.box(0, .03, 0, .125, .01, .11)
  p.paint(wall); p.box(0, .04, -.008, .095, .062, .07); door(p, .028, .09, .024)
  p.paint(roof, 'roof'); p.gable(0, .1, -.008, .145, .05, .112); p.gable(0, .128, -.008, .1, .06, .07)
  p.paint(gold); for (const x of [-.072, .072]) p.cone(x, .1, -.008, .006, 0, .032, 4)
  if (v) { p.paint(own, 'owner'); p.box(-.03, .068, .029, .026, .026, .004) }
  windows(p, [[.028, .062, .028, 0, 1], [.048, .062, -.008, 1, 0], [-.048, .062, -.008, -1, 0]], .016, .024, 0x6a3b28)
})
const prasat = (tier) => lot((p) => {
  const stone = [0xb89a78, 0xc4a585, 0xe9dcc4][tier], cap = [0xa8412c, gold, gold][tier]
  p.raise(1.2); foot(p, .3, .24)
  p.paint(stone, 'stone'); p.box(0, -.02, 0, .28, .055, .22); p.box(0, .035, 0, .2, .03, .16)
  const tower = (x, z, s, levels) => { p.paint(stone, 'stone'); for (let k = 0; k < levels; k++) p.cone(x, .065 + k * .038 * s, z, (.066 - k * .011) * s, (.05 - k * .01) * s, .04 * s, 8); p.paint(cap, 'roof'); p.ball(x, .065 + levels * .038 * s + .012, z, .022 * s, .026 * s, .022 * s, 8, 4); p.paint(gold); p.cone(x, .085 + levels * .038 * s, z, .007 * s, 0, .07 * s, 5) }
  tower(0, -.02, 1.15 + tier * .1, 4)
  if (tier) for (const x of [-.095, .095]) for (const z of [-.07, .05]) tower(x, z, .62, 3)
  door(p, .082, .075, .036, 0); flag(p, .125, .03, .09)
})

const sun = (tier, v) => lot((p) => {
  const wall = [0xb7a58a, 0xd6c3a0, 0xe8dcc0][tier], band = [0x8c4a32, 0xb8432f, 0x2f8a7c][tier]
  foot(p, .125, .1)
  slab(p, 0, 0, .12, .075 + tier * .012, .095, wall, band)
  p.paint(band); p.box(0, .052, .048, .12, .012, .004); door(p, .049, .046, .03)
  if (v) { p.paint(thatch, 'roof'); p.cone(0, .09 + tier * .012, 0, .085, 0, .075, 4) }
  else slab(p, -.015, -.012, .065, .125 + tier * .02, .055, wall, band)
  p.paint(own, 'owner'); p.box(.04, .02, .05, .02, .03, .004)
})
const stepped = (tier) => lot((p) => {
  const stone = [0xab9c82, 0xc0ae8c, 0xd8cba8][tier], band = [0x8c4a32, 0xb8432f, 0x2f8a7c][tier], steps = 3 + tier
  p.raise(1.15); foot(p, .3, .28)
  for (let k = 0; k < steps; k++) { const w = .29 - k * (.17 / steps); p.paint(stone, 'stone'); p.box(0, -.02 + k * .042, 0, w, .044, w * .92); p.paint(band); p.box(0, .016 + k * .042, 0, w + .003, .007, w * .92 + .003) }
  const top = -.02 + steps * .042
  p.paint(0xcabb99, 'stone'); for (let k = 0; k < steps * 3; k++) p.box(0, -.02 + k * .014, .143 - k * .0093, .056, .016, .03)
  p.paint(0xe6dcc2, 'stone'); p.box(0, top, -.01, .09, .06, .065); door(p, .024, top + .042, .026, 0)
  p.paint(band, 'roof'); p.box(0, top + .06, -.01, .105, .018, .08); p.box(0, top + .078, -.02, .085, .03, .02)
  flag(p, .09, top - .04, .05)
})

const hutRound = (p, x, z, r, h, wall, roof) => { p.paint(wall, 'stone'); p.tube([[x, -.02, z, r], [x, h, z, r * .94]], 8); p.paint(roof, 'roof'); p.cone(x, h - .008, z, r * 1.42, 0, r * 1.25, 9); p.paint(dark); p.box(x, 0, z + r * .9, r * .5, h * .7, r * .2) }
const earth = (tier, v) => lot((p) => {
  const wall = [0xb98355, 0xc98f5a, 0xd9a46a][tier], roof = [0x9a7c42, 0x87693a, 0x6f5431][tier]
  p.paint(base, 'stone'); p.tube([[0, -.15, 0, .075], [0, .006, 0, .072]], 8)
  hutRound(p, 0, 0, .06, .06 + tier * .012, wall, roof)
  if (v) hutRound(p, .07, -.045, .034, .045, wall, roof)
  if (tier) { p.paint(0xf0e2c4); p.tube([[0, .038, 0, .0615], [0, .05, 0, .061]], 8) }
  p.paint(own, 'owner'); p.box(-.04, .02, .046, .022, .03, .006)
})
const kraal = (tier) => lot((p) => {
  const wall = [0xb98355, 0xc98f5a, 0xd9a46a][tier]
  p.raise(1.2); foot(p, .26, .22)
  hutRound(p, 0, -.02, .12 + tier * .008, .09 + tier * .015, wall, 0x87693a)
  p.paint(0xf0e2c4); p.tube([[0, .058, -.02, .123 + tier * .008], [0, .074, -.02, .122 + tier * .008]], 8)
  for (const x of [-.15, .15]) hutRound(p, x, .06, .038, .05, wall, 0x9a7c42)
  p.paint(0xf1ecd8); for (const k of [-1, 1]) p.tube([[k * .04, 0, .12, .009], [k * .058, .08, .125, .006], [k * .022, .14, .128, .001]], 5)
  flag(p, 0, .2, -.02)
})
const sahel = (tier, v) => lot((p) => {
  const wall = [0xb07a48, 0xc08a52, 0xd09c62][tier]
  foot(p, .12, .1)
  slab(p, 0, 0, .12, .09 + tier * .012, .095, wall, wall); door(p, .049, .058, .028)
  p.paint(wall, 'stone'); for (const x of [-.05, -.017, .017, .05]) p.cone(x, .09 + tier * .012, .042, .011, 0, .032 + tier * .006, 4)
  beams(p, .072, .12, .095)
  if (v) { p.paint(wall, 'stone'); p.box(-.03, 0, -.02, .05, .15 + tier * .025, .045, .7); p.cone(-.03, .15 + tier * .025, -.02, .02, 0, .035, 4) }
  p.paint(own, 'owner'); p.box(.035, .036, .05, .022, .03, .004)
})
const mosque = (tier) => lot((p) => {
  const wall = [0xb07a48, 0xc08a52, 0xd09c62][tier]
  p.raise(1.2); foot(p, .29, .2)
  slab(p, 0, -.02, .27, .11, .14, wall, wall)
  for (const [x, h] of [[-.095, .2], [0, .27 + tier * .03], [.095, .2]]) { p.paint(wall, 'stone'); p.box(x, -.02, .055, .058, h, .05, .62); p.cone(x, h - .022, .055, .025, 0, .06, 4); p.paint(timber); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) p.box(x + s * .027, .07 + k * .045 * (h / .27), .055, .022, .005, .005) }
  p.paint(wall, 'stone'); for (const x of [-.05, .05, -.135, .135]) p.cone(x, .11, .05, .012, 0, .045 + tier * .008, 4)
  door(p, .082, .06, .03, 0); flag(p, .13, .1, -.05)
})

const felt = [0xe4d9bf, 0xefe7d2, 0xf6f1e2]
const ger = (p, x, z, r, tier) => { p.paint(felt[tier]); p.tube([[x, -.02, z, r], [x, r * .68, z, r * .98]], 10); p.paint(felt[tier], 'roof'); p.cone(x, r * .68, z, r * 1.06, r * .14, r * .55, 10); p.paint(own, 'owner'); p.tube([[x, r * .46, z, r * 1.015], [x, r * .63, z, r * 1.01]], 10); p.paint(0x9c3f2c); p.box(x, 0, z + r * .96, r * .42, r * .6, r * .1); p.paint(timber); p.cone(x, r * 1.22, z, r * .15, r * .1, r * .14, 6) }
const tipi = (p, x, z, r) => { p.paint(0xdbc59a); p.cone(x, -.02, z, r, r * .1, r * 2.1, 9); p.paint(own, 'owner'); p.cone(x, r * .3, z, r * .86, r * .74, r * .25, 9); p.paint(dark); p.box(x, 0, z + r * .84, r * .36, r * .66, r * .2, .3); p.paint(timber); for (const k of [-1, 0, 1]) p.tube([[x, r * 1.95, z, .003], [x + k * r * .24, r * 2.45, z - k * r * .12, .002]], 3) }
const steppe = (tier, v) => lot((p) => { ger(p, 0, 0, .064 + tier * .004, tier); if (v) ger(p, .08, -.05, .038, tier) })
const horde = (tier) => lot((p) => {
  p.raise(1.2); foot(p, .27, .24)
  ger(p, 0, -.02, .125 + tier * .008, 2)
  p.paint(gold, 'roof'); p.cone(0, .165 + tier * .012, -.02, .045 + tier * .008, 0, .06 + tier * .012, 10)
  for (const x of [-.155, .155]) { ger(p, x, .06, .044, tier); flag(p, x * .8, 0, .12, .18) }
})
const plains = (tier, v) => lot((p) => { tipi(p, 0, 0, .062 + tier * .004); if (v) tipi(p, .085, -.045, .04) })
const camp = (tier) => lot((p) => {
  p.raise(1.2); foot(p, .27, .22)
  tipi(p, 0, -.03, .115 + tier * .01)
  for (const x of [-.15, .15]) tipi(p, x, .05, .055)
  for (const x of [-.07, .07]) { p.paint(wood); p.box(x, -.02, .12, .018, .17, .018); p.paint(0xb8432f); p.box(x, .11, .12, .05, .016, .02); p.paint(own, 'owner'); p.box(x, .075, .131, .022, .022, .004) }
})

const north = (tier, v) => lot((p) => {
  const wall = [0x7a5836, 0x8a4a32, 0x9c3f30][tier], roof = [0x77724c, 0x7d776d, 0x5f6b7e][tier]
  foot(p, .13, .095)
  p.paint(wall); p.box(0, -.02, 0, .12, .085 + tier * .015, .088)
  if (!p.coarse) { p.paint(timber); for (let k = 1; k < 4; k++) p.box(0, k * .02, 0, .124, .004, .092) }
  const eave = .064 + tier * .015
  p.paint(roof, 'roof'); p.gable(0, eave, 0, .14, .085, .118)
  p.paint(0xf1ece0); for (const x of [-.071, .071]) for (const k of [-1, 1]) p.tube([[x, eave, k * .06, .004], [x, eave + .086, 0, .004], [x, eave + .1, -k * .014, .002]], 4)
  if (v) { p.paint(wall); p.box(.02, -.02, .058, .05, .075, .035); p.paint(roof, 'roof'); p.at(.02, .055, .058, Math.PI / 2, 1, () => p.gable(0, 0, 0, .05, .04, .064)) }
  door(p, v ? .077 : .046, .048, .026)
  windows(p, [[-.033, .028, .045, 0, 1], [.06, .028, 0, 1, 0], [-.06, .028, 0, -1, 0], [0, .028, -.045, 0, -1]], .017, .028, 0xf1ece0)
  p.paint(own, 'owner'); p.box(-.033, .066, .048, .024, .012, .004)
})
const stave = (tier) => lot((p) => {
  const wall = [0x6e4c2e, 0x7a4630, 0x8a3c2e][tier], roof = [0x6c6846, 0x6a6a76, 0x55647a][tier]
  p.raise(1.15); foot(p, .28, .22)
  for (let k = 0; k < 2 + Math.min(tier, 1); k++) { const w = .2 - k * .055, y = k * .1; p.paint(wall); p.box(0, y - .02, 0, w * .82, .1, w * .6); p.paint(roof, 'roof'); p.gable(0, y + .075, 0, w * 1.12, .085, w * .95); p.paint(gold); for (const x of [-w * .56, w * .56]) p.cone(x, y + .075, 0, .006, 0, .04, 4) }
  p.paint(timber); p.cone(0, .2 + Math.min(tier, 1) * .1, 0, .012, 0, .09, 5); door(p, .061, .066, .038, 0)
  if (tier === 2) windows(p, [[-.05, .03, .061, 0, 1], [.05, .03, .061, 0, 1]], .022, .036, 0xf1ece0)
  for (const x of [-.13, .13]) flag(p, x, -.02, .08, .14)
})
const onion = (tier) => lot((p) => {
  const wall = [0x8a6540, 0xe9e4d8, 0xf2ede2][tier], caps = [0x5d5a3c, 0x2f8a5c, gold][tier]
  p.raise(1.15); foot(p, .28, .22)
  p.paint(wall, 'stone'); p.box(0, -.02, 0, .22, .11, .15)
  p.paint(0x7a3c30, 'roof'); p.gable(0, .09, 0, .235, .05, .17)
  const bulb = (x, z, y, r, colour) => { p.paint(wall, 'stone'); p.cone(x, .06, z, r * .72, r * .66, y - .06, 8); p.paint(colour, 'roof'); p.tube([[x, y, z, r * .7], [x, y + r * .55, z, r * 1.08], [x, y + r * 1.15, z, r * .8], [x, y + r * 1.75, z, r * .22], [x, y + r * 2.25, z, .001]], 9); p.paint(gold); p.box(x, y + r * 2.2, z, .004, .03, .004) }
  bulb(0, -.01, .21 + tier * .02, .064, caps)
  if (tier) for (const x of [-.095, .095]) bulb(x, .02, .155, .042, tier === 2 ? 0x2f6fb0 : caps)
  door(p, .077, .06, .034, 0); windows(p, [[-.07, .032, .076, 0, 1], [.07, .032, .076, 0, 1]], .022, .036, 0xb8432f)
  flag(p, .13, -.02, .08, .14)
})

const isle = (tier, v) => lot((p) => {
  const wall = [0x8a6540, 0x8f3f2c, 0x9c4430][tier], roof = [0x9a8246, 0x87693a, 0x74552e][tier]
  foot(p, .12, .11)
  p.paint(wall); p.box(0, -.02, -.008, .095, .07, .09)
  p.paint(roof, 'roof'); p.at(0, .042, 0, Math.PI / 2, 1, () => p.gable(0, 0, 0, .14, .07 + tier * .006, .135))
  p.paint(0xa8362a); for (const k of [-1, 1]) p.tube([[k * .07, .035, .072, .008], [0, .12 + tier * .006, .072, .008]], 4)
  p.box(0, .1, .072, .012, .065, .012); door(p, .039, .044, .024, 0)
  if (v) { p.paint(0xf1ece0); for (const x of [-.03, .03]) p.box(x, .012, .039, .01, .03, .004) }
  p.paint(own, 'owner'); p.box(0, .052, .04, .03, .012, .004)
})
const marae = (tier) => lot((p) => {
  const red = 0x9c3f2c
  p.raise(1.2); foot(p, .26, .24)
  p.paint(red); p.box(0, -.02, -.03, .18, .11, .14)
  p.paint([0x9a8246, 0x87693a, 0x74552e][tier], 'roof'); p.at(0, .08, -.015, Math.PI / 2, 1, () => p.gable(0, 0, 0, .2, .11 + tier * .012, .25))
  p.paint(0xc0472f); for (const k of [-1, 1]) p.tube([[k * .125, .07, .088, .014], [0, .2 + tier * .012, .088, .014]], 4)
  p.box(0, .17, .088, .022, .1, .022); door(p, .042, .08, .05, 0)
  p.paint(red); for (const x of [-.095, -.045, .045, .095]) p.box(x, -.02, .07, .016, .11, .016)
  p.paint(0xf1ece0); for (const x of [-.095, -.045, .045, .095]) p.box(x, .05, .08, .011, .016, .004)
  for (const x of [-.145, .145]) flag(p, x, -.02, .07, .16)
})

const families = { nile: [sand, pylon], sand: [sand, palace], marble: [marble, temple], east: [east, pagoda], lotus: [lotus, prasat], sun: [sun, stepped], earth: [earth, kraal], sahel: [sahel, mosque], steppe: [steppe, horde], plains: [plains, camp], north: [north, stave], rus: [north, onion], isle: [isle, marae] }

export const modelsStyles = Object.fromEntries(Object.entries(families).flatMap(([name, [home, seat]]) => [0, 1, 2].flatMap((tier) => [[`${name}${tier}a`, home(tier, 0)], [`${name}${tier}b`, home(tier, 1)], [`${name}Seat${tier}`, seat(tier)]])))
