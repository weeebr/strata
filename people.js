import { rgb, add, sub, mul, mix, unit, cross, dot, random, noise, clamp, smooth, lerp } from './kit.js'

export const palette = { skin: 0xb98262, linen: 0xcdbd9c, undyed: 0x9b8462, wool: 0x6e5a44, leather: 0x6d4a2c, darkLeather: 0x4a3122, bronze: 0xb8863f, iron: 0x8a8f96, steel: 0xb6bcc4, wood: 0x6f4b2c, hair: 0x54381f, gold: 0xd0a648, hide: 0xa27d55, cloth: 0xd9d2c4 }

export const joint = (root, end, a, b, pole) => {
const to = sub(end, root), d = clamp(Math.hypot(...to), Math.abs(a - b) + .001, a + b - .001), along = unit(to)
const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x))
const side = unit(sub(pole, mul(along, dot(pole, along))))
return add(root, add(mul(along, x), mul(side, h)))
}

const limb = (m, points, sides = 20) => {
const path = []
for (let i = 0; i < points.length - 1; i++) {
const [a, ra] = points[i], [b, rb] = points[i + 1]
for (let k = i ? 1 : 0; k <= 10; k++) { const t = k / 10; path.push([...mix(a, b, t), lerp(ra, rb, t) * (1 + .13 * Math.sin(Math.PI * Math.pow(t, .75)) - .05 * Math.exp(-(((t - .97) / .06) ** 2)))]) }
}
m.tube(path, { sides })
}

export const hand = (m, at, { grip = [0, 1, 0], out = [0, 0, 1], side = 1, open = 0, skin = palette.skin }) => {
const g = unit(grip), o = unit(sub(out, mul(g, dot(out, g)))), s = mul(cross(g, o), side)
const P = (u, v, w) => add(at, add(mul(s, u), add(mul(g, v), mul(o, w))))
m.paint(skin, 'skin')
m.tube([[...P(0, 0, -.036), .024, .03], [...P(0, 0, -.004), .022, .04], [...P(.004, 0, .018), .016, .038]], { sides: 12 })
for (let i = 0; i < 4; i++) {
const v = .027 - i * .019, r = .0098 - i * .0006
m.tube(open ? [[...P(.006, v, .014), r], [...P(.008, v * 1.25, .052), r * .9], [...P(.008, v * 1.4, .088), r * .65]] : [[...P(.01, v, .008), r], [...P(.024, v, .026), r], [...P(.005, v, .037), r * .9], [...P(-.015, v, .024), r * .7]], { sides: 8 })
}
m.tube([[...P(-.014, .026, -.02), .013], [...P(-.02, .036, .008), .0105], [...P(-.012, .036, .028), .008]], { sides: 8 })
}

export const head = (m, at, { turn = 0, tilt = 0, skin = palette.skin, hair = palette.hair, beard = 0, long = 0, bald = false, female = false, brow = 1, eyes = true, strands = true, bold = false } = {}) => {
m.at(at, { ry: turn, rx: tilt }, () => {
const base = rgb(skin), lip = rgb(0x9c5a4c), shade = mul(base, .62)
const bumps = (x, y, z, cx, cy, cz, wx, wy, wz) => Math.exp(-(((x - cx) / wx) ** 2 + ((y - cy) / wy) ** 2 + ((z - cz) / wz) ** 2))
m.tint(base, 'skin').ball([0, 0, 0], .082, .114, .098, {
sides: bold ? 40 : 84, rings: bold ? 30 : 68,
mod: ([x, y, z]) => {
const front = smooth(.1, .6, z), jaw = smooth(-.15, -.85, y)
let k = 1 - jaw * (female ? .2 : .13) * Math.abs(x) - jaw * .05 * (1 - front) + front * smooth(-.6, -.93, y) * .05
for (const s of [-.34, .34]) k += -.085 * bumps(x, y, z, s, .1, .92, .16, .1, .3) + .028 * bumps(x, y, z, s * 1.35, -.14, .85, .2, .16, .3)
k += .045 * brow * bumps(x, y, z, 0, .27, .92, .55, .085, .35) - .02 * bumps(x, y, z, 0, .05, 1, .1, .08, .2)
k += .05 * bumps(x, y, z, 0, -.82, .6, .24, .12, .3) + .028 * bumps(x, y, z, 0, -.47, .87, .22, .09, .2) - .022 * bumps(x, y, z, 0, -.56, .84, .24, .03, .2)
return k
},
colour: (p) => {
const x = p[0] / .082, y = p[1] / .114, z = p[2] / .098
let c = base
c = mix(c, lip, bumps(x, y, z, 0, -.5, .86, .2, .065, .3) * .85)
c = mix(c, shade, bumps(x, y, z, 0, -.555, .85, .2, .022, .25))
for (const s of [-.34, .34]) c = mix(c, shade, bumps(x, y, z, s, .09, .92, .17, .09, .3) * (bold ? .12 : .5))
return mix(c, rgb(0xa8604a), (bumps(x, y, z, -.5, -.2, .75, .25, .2, .4) + bumps(x, y, z, .5, -.2, .75, .25, .2, .4)) * .22)
},
})
m.tint(base, 'skin').tube(bold ? [[0, .022, .09, .011], [0, -.004, .11, .0145], [0, -.028, .126, .02, .017], [0, -.042, .104, .012]] : [[0, .026, .088, .008], [0, -.002, .103, .0095], [0, -.026, .114, .0122, .011], [0, -.035, .103, .009]], { sides: 14 })
for (const s of [-1, 1]) {
m.tint(base, 'skin').ball([s * .0115, -.03, .101], .0085, .0075, .008, { sides: 10, rings: 8 })
m.tint(mul(base, .9), 'skin').ball([s * .083, -.004, -.004], .012, .027, .018, { sides: 14, rings: 10 })
if (bold) {
m.paint(0x1a0e08, 'leather').ball([s * .03, .008, .089], .0135, .0125, .009, { sides: 7, rings: 5 })
m.paint(hair, 'matte').tube([[s * .012, .032, .097, .0065], [s * .034, .041, .095, .008], [s * .058, .033, .08, .0045]], { sides: 5 })
} else if (eyes) {
m.paint(0xb9aea2, 'matte').ball([s * .029, .011, .0778], .0118, .0065, .0085, { sides: 14, rings: 10 })
m.paint(0x2a1a10, 'matte').ball([s * .0285, .0105, .0858], .0062, .0068, .0034, { sides: 12, rings: 8 })
m.tint(mul(base, .86), 'skin').tube([[s * .014, .014, .085, .0026], [s * .028, .0192, .0885, .0033], [s * .043, .0145, .083, .0026]], { sides: 8 })
m.tube([[s * .015, .0055, .0845, .0018], [s * .029, .0022, .087, .0023], [s * .042, .0065, .0825, .0018]], { sides: 8 })
}
if (!bold) m.paint(hair, 'hair').tube([[s * .008, .029, .0945, .0034], [s * .029, .035, .094, .006, .0046], [s * .052, .027, .082, .0026]], { sides: 8 })
}
if (bold) return locked(m, { hair, beard, long, bald, lip: mul(rgb(skin), .5) })
const rand = random(17)
const locks = (count, pick, length, radius, fall) => {
if (!strands) return
const colour = rgb(hair)
for (let i = 0; i < count; i++) {
const root = pick(), n = unit([root[0] / .0067, root[1] / .013, root[2] / .0096]), down = unit(sub(fall, mul(n, dot(fall, n))))
const l = length * rand.range(.7, 1.3), side = [rand() - .5, rand() - .5, rand() - .5]
const mid = add(root, add(mul(n, radius * 1.3), add(mul(down, l * .5), mul(side, l * .35))))
m.tint(mul(colour, rand.range(.7, 1.5)), 'hair').tube([[...root, radius], [...mid, radius * .9], [...add(root, add(mul(down, l), mul(side, l * .15))), radius * .25]], { sides: 5, caps: false })
}
}
const skull = (low) => () => {
for (;;) {
const t = rand() * 6.283, y = rand.range(low, 1), w = Math.sqrt(1 - y * y), x = Math.cos(t) * w, z = Math.sin(t) * w
if (!(z > .5 && y < .62) && !(z > .15 && y < .12) && !(Math.abs(x) > .85 && y < .2 && y > -.25)) return [x * .084, y * .115, z * .099]
}
}
if (!bald) {
m.paint(hair, 'hair').ball([0, .014, -.014], .086, .106, .093, { sides: 40, rings: 28, mod: ([x, y, z]) => 1 + .04 * noise(x * 14 + y * 9, z * 14) })
locks(700, skull(long ? -.5 : -.2), .04 + long * .05, .0042, [0, -1, -.45])
if (long) locks(420, () => { const a = rand.range(2.85, 6.55); return [Math.cos(a) * .082, rand.range(-.05, .04), Math.sin(a) * .09] }, long * .2, .0062, [0, -1, -.1])
}
if (beard) {
const chin = () => { const a = rand.range(-1.15, 1.15), y = rand.range(-.104, -.074) + Math.abs(a) * .026, w = Math.sqrt(Math.max(.1, 1 - (y / .116) ** 2)); return [Math.sin(a) * .08 * w, y, Math.cos(a) * .096 * w] }
m.paint(hair, 'hair').tube([[-.062, -.048, .046, .008], [-.036, -.09, .07, .015], [0, -.1, .08, .018], [.036, -.09, .07, .015], [.062, -.048, .046, .008]], { sides: 14, mod: (a, t) => 1 + .25 * noise(a * 4, t * 14) })
locks(380, chin, beard * .05, .003, [0, -1, .15])
for (const s of [-1, 1]) m.paint(hair, 'hair').tube([[s * .002, -.043, .1, .0042], [s * .02, -.048, .097, .005], [s * .037, -.063, .085, .0016]], { sides: 8 })
}
})
}

const locked = (m, { hair, beard, long, bald, lip }) => {
const colour = rgb(hair), lit = mul(colour, 1.35)
const fine = m.level.cut < .01
if (fine) m.tint(lip, 'skin').tube([[-.026, -.056, .09, .0045], [0, -.059, .098, .006], [.026, -.056, .09, .0045]], { sides: 5 })
if (!bald) {
m.tint(colour, 'matte').ball([0, .022, -.018], .094, .112, .1, { sides: 14, rings: 10, mod: ([x, y, z]) => 1 + .09 * noise(x * 38 + y * 19, z * 38) })
for (const [x, y, z, r] of fine ? [[-.052, .098, .058, .03], [0, .112, .06, .034], [.05, .1, .056, .028], [-.088, .046, .006, .028], [.088, .046, .006, .028], [0, .055, -.108, .045]] : []) m.tint(lit, 'matte').ball([x, y, z], r, r * .72, r, { sides: 7, rings: 5 })
}
if (long && !bald) {
for (const s of [-1, 0, 1]) m.tint(s ? colour : lit, 'matte').tube([[s * .07, .02, -.07, .04, .03], [s * .085, -.07, -.085, .038, .028], [s * .095, -.075 - long * .1, -.07, .012]], { sides: 7 })
}
if (!beard || m.level.cut > .02) return
const fall = .03 + beard * .06
m.tint(colour, 'matte').tube([[-.078, -.032, .04, .008], [-.068, -.068, .056, .022], [-.036, -.094, .074, .03], [0, -.104, .082, .032], [.036, -.094, .074, .03], [.068, -.068, .056, .022], [.078, -.032, .04, .008]], { sides: 8, mod: (a, t) => 1 + .2 * noise(a * 5, t * 19) })
if (!fine) return
m.tint(lit, 'matte').tube([[0, -.09, .082, .042, .028], [0, -.1 - fall * .6, .092, .03, .022], [0, -.11 - fall, .084, .006]], { sides: 7 })
for (const s of [-1, 1]) m.tint(lit, 'matte').tube([[s * .004, -.044, .112, .009], [s * .03, -.05, .104, .011], [s * .052, -.072, .084, .003]], { sides: 5 })
}

export const figure = (m, {
feet = [[.14, .04], [-.13, -.06]], hips = [0, .95, 0], chest = [0, 1.33, 0], neck = [0, 1.52, 0], twist = 0,
hands = [[.27, .9, .06], [-.27, .9, .06]], elbows = [[.6, -.2, -.6], [-.6, -.2, -.6]], grips = [[0, 1, 0], [0, 1, 0]], palms = [], open = [0, 0],
kneeOut = .15, skin = palette.skin, tunic = palette.linen, hem = .56, sleeves = .45, trim, trousers, boots, sandals = true, belt = palette.darkLeather, width = 1, depth = 1,
face = {}, headAt, bare = false, stout = 1, straps = true, flare = .12, bold = false, weave = 'cloth',
} = {}) => {
const up = unit(sub(chest, hips)), right = [Math.cos(twist), 0, -Math.sin(twist)]
const shoulders = [1, -1].map((s) => add(chest, [right[0] * s * .175 * width, .12, right[2] * s * .175 * width]))
const knees = []
const floor = (hex, low) => {
const c = [16, 8, 0].map((at) => hex >> at & 255), up = Math.max(1, low * 255 / Math.max(1, .3 * c[0] + .59 * c[1] + .11 * c[2]))
return c.reduce((out, v) => out * 256 + Math.min(255, Math.round(v * up)), 0)
}
if (trousers) trousers = floor(trousers, .34)
if (boots) boots = floor(boots, .24)
feet.forEach(([x, z, y = 0], i) => {
const s = i ? -1 : 1, root = add(hips, [s * .092 * width, -.03, 0]), ankle = [x, y + .09, z]
const knee = joint(root, ankle, .435, .43, [s * kneeOut, 0, 1])
knees.push([knee, ankle, s])
m.tint(rgb(trousers ?? skin), trousers ? 'cloth' : 'skin')
limb(m, [[root, .088 * stout], [knee, .051 * stout]])
limb(m, [[knee, .052 * stout], [mix(knee, ankle, .3), .061 * stout], [ankle, .034 * stout]])
const toe = unit([s * .22, 0, 1]), F = (a, h, w = 0) => [x + toe[0] * a + toe[2] * w, y + h, z + toe[2] * a - toe[0] * w]
m.tint(rgb(boots ?? skin), boots ? 'leather' : 'skin')
m.tube([[...F(-.045, .046), .04 * stout, .038 * stout], [...F(.025, .052), .048 * stout, .048 * stout], [...F(.1, .038), .05 * stout, .034 * stout], [...F(.138, .034), .048 * stout, .03 * stout], [...F(.158, .032), .026 * stout, .018 * stout]], { sides: 16 })
if (boots) {
limb(m, [[mix(knee, ankle, .52), .061 * stout], [ankle, .044 * stout]])
m.tint(mul(rgb(boots), 1.7), 'leather').tube([[...mix(knee, ankle, .47), .068 * stout], [...mix(knee, ankle, .58), .065 * stout]], { sides: 14, caps: false })
if (bold && m.level.cut < .01) m.tint(rgb(boots), 'leather').tube([[...F(-.055, .055), .048 * stout, .05 * stout], [...F(.04, .062), .058 * stout, .056 * stout], [...F(.11, .047), .062 * stout, .042 * stout], [...F(.15, .04), .048 * stout, .034 * stout]], { sides: 9 })
m.paint(0x4a3220, 'matte').tube([[...F(-.064, .014), .046 * stout, .016], [...F(.04, .014), .058 * stout, .016], [...F(.125, .014), .062 * stout, .016], [...F(.16, .016), .042 * stout, .014]], { sides: 12 })
}
else if (sandals) {
m.paint(palette.leather, 'leather').tube([[...F(-.062, .013), .044, .013], [...F(.04, .013), .058, .013], [...F(.14, .013), .058, .013], [...F(.18, .014), .036, .011]], { sides: 12 })
for (const a of [.02, .09]) m.tube(Array.from({ length: 9 }, (_, k) => { const t = k / 8 * Math.PI; return [...F(a, .016 + Math.sin(t) * (a > .05 ? .052 : .086), Math.cos(t) * .052), .0058] }), { sides: 6 })
}
})
m.tint(rgb(bare ? skin : tunic), bare ? 'skin' : weave)
const torso = [
[...add(hips, [0, -.07, 0]), .135 * width, .1 * depth], [...add(hips, [0, .04, 0]), .142 * width, .104 * depth],
[...add(hips, mul(up, .14)), .122 * width, .09 * depth], [...add(hips, mul(up, .25)), .14 * width, .103 * depth],
[...add(chest, [0, .02, .008]), .17 * width, .122 * depth], [...add(chest, [0, .09, 0]), .178 * width, .11 * depth],
[...add(chest, [0, .15, -.008]), .14 * width, .082 * depth], [...add(neck, [0, -.02, -.008]), .062, .056],
]
m.loft(torso, { sides: 96, turn: twist, mod: (a, t) => 1 + (bare ? 0 : .034 * Math.sin(a * 13 + noise(a * 3, t * 9) * 6) * smooth(.62, .1, t) + .035 * (noise(a * 5, t * 23) - .5)) })
if (!bare) {
const dim = mul(rgb(trim ?? tunic), .5)
m.tint(dim, 'leather')
m.tube(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [neck[0] + Math.cos(a) * .066, neck[1] - .03 + .018 * Math.sin(a), neck[2] - .006 - Math.sin(a) * .06, .0085] }), { sides: 8 })
for (const s of straps ? [-1, 1] : []) m.tube([add(shoulders[s > 0 ? 0 : 1], [-right[0] * s * .09, .028, .03]), add(chest, [-right[0] * s * .02, -.06, .135 * depth]), add(hips, [-right[0] * s * .09, .17, .105 * depth])].map((p) => [...p, .011, .006]), { sides: 8 })
if (straps) m.paint(palette.bronze, 'metal').ball(add(chest, [-right[0] * .004, -.035, .145 * depth]), .02, .02, .012)
m.paint(palette.leather, 'leather').ball(add(hips, [.11 * width, .07, .085 * depth]), .05, .062, .036)
}
if (hem < .9) {
const top = hips[1] + .12
const rows = Array.from({ length: 14 }, (_, i) => {
const t = i / 13, y = lerp(top, hem, t)
let rx = (.138 + flare * t) * width, rz = (.112 + flare * .75 * t) * depth
for (const [knee, ankle, s] of knees) {
const root = add(hips, [s * .092 * width, -.03, 0]), [a, b] = y > knee[1] ? [root, knee] : [knee, ankle]
const [px, , pz] = mix(a, b, clamp((a[1] - y) / Math.max(.01, a[1] - b[1]), 0, 1))
rx = Math.max(rx, Math.abs(px - hips[0]) + (.04 + flare * .5) * stout); rz = Math.max(rz, Math.abs(pz - hips[2]) + (.04 + flare * .5) * stout)
}
return [hips[0], y, hips[2] + .005, rx, rz]
})
const cloth = rgb(tunic), edge = trim && rgb(trim)
m.tint(cloth, weave).loft(rows, { sides: 96, caps: false, mod: (a, t) => 1 + t * (.13 * Math.sin(a * 11 + 2 * noise(a * 2, 3)) + .06 * Math.sin(a * 23)), colour: (p, u) => edge && u > .9 ? edge : mul(cloth, 1 - .12 * u * noise(p[0] * 30, p[2] * 30)) })
}
if (belt) m.paint(belt, 'leather').loft([[...add(hips, [0, .09, 0]), .136 * width, .106 * depth], [...add(hips, [0, .15, 0]), .133 * width, .101 * depth]], { sides: 40, caps: false, turn: twist })
hands.forEach((end, i) => {
const s = i ? -1 : 1, root = add(shoulders[i], [-right[0] * s * .012, -.015, 0])
const elbow = joint(root, end, .31, .275, elbows[i]), wrist = mix(end, elbow, .13), arm = .5 + .5 * stout
m.tint(rgb(skin), 'skin')
limb(m, [[root, .063 * arm], [elbow, .044 * arm]]); limb(m, [[elbow, .046 * arm], [mix(elbow, wrist, .3), .052 * arm], [wrist, .03 * arm]])
m.ball(root, .07 * arm, .066 * arm, .064 * arm)
if (sleeves > 0) {
const stop = mix(root, elbow, Math.min(1, sleeves))
m.tint(rgb(tunic), weave); limb(m, [[add(root, [0, .008, 0]), .075 * arm], [stop, lerp(.069, .055, sleeves) * arm]])
if (sleeves >= 1) limb(m, [[elbow, .057 * arm], [mix(elbow, wrist, .9), .037 * arm]])
if (trim) m.paint(trim, weave).tube([[...mix(root, elbow, sleeves - .08), lerp(.074, .06, sleeves) * arm], [...stop, lerp(.074, .06, sleeves) * arm]], { sides: 20, caps: false })
}
m.paint(palette.darkLeather, 'leather')
for (const [t, r] of [[.56, .034], [.66, .031], [.76, .028]]) m.tube([[...mix(elbow, wrist, t), (r + .0045) * arm], [...mix(elbow, wrist, t + .085), (r + .0032) * arm]], { sides: 18, caps: false })
if (bold && m.level.cut < .01) {
m.tint(rgb(sleeves > 0 ? tunic : skin), sleeves > 0 ? weave : 'skin')
m.tube([[...add(neck, [right[0] * s * .04, -.045, right[2] * s * .04 - .012]), .062], [...add(root, [-right[0] * s * .02, .03, -right[2] * s * .02]), .088], [...mix(root, elbow, .24), .07]], { sides: 9 })
}
m.at(end, { s: bold ? 1.4 : 1 }, () => hand(m, [0, 0, 0], { grip: grips[i], out: palms[i] ?? sub(end, elbow), side: s, open: open[i], skin }))
})
const at = headAt ?? add(neck, [0, bold ? .17 : .14, .012])
m.tint(rgb(skin), 'skin'); limb(m, [[add(neck, [0, -.06, -.008]), bold ? .074 : .058], [add(at, [0, -.06, -.014]), bold ? .064 : .047]])
if (bold) m.at(at, { s: 1.34 }, () => head(m, [0, 0, 0], { skin, ...face, bold }))
else head(m, at, { skin, ...face })
return { shoulders, head: at, knees }
}

export const spear = (m, from, to, { wood = palette.wood, metal = palette.bronze, head: long = .3, butt = true, thick = 1.4 } = {}) => {
const d = unit(sub(to, from))
m.paint(wood, 'wood').tube([[...from, .03 * thick], [...to, .026 * thick]], { sides: 8 })
const side = unit(cross(d, [0, 0, 1])), face = cross(side, d)
const at = (k, w, t = 0) => add(add(to, mul(d, k)), add(mul(side, w), mul(face, t)))
m.paint(metal, 'metal').tube([[...at(-.06, 0), .036], [...at(.02, 0), .024]], { sides: 8 })
for (const t of [1, -1]) {
m.tri(at(0, 0, .004 * t), at(long * .32, .135), at(long * .34, 0, .022 * t)); m.tri(at(0, 0, .004 * t), at(long * .34, 0, .022 * t), at(long * .32, -.135))
m.tri(at(long * .32, .135), at(long, 0), at(long * .34, 0, .022 * t)); m.tri(at(long * .34, 0, .022 * t), at(long, 0), at(long * .32, -.135))
}
if (butt) m.tube([[...add(from, mul(d, .03)), .03], [...add(from, mul(d, -.11)), .006]], { sides: 8 })
}

export const roundShield = (m, at, { ry = 0, rx = 0, r = .44, face = palette.bronze, field = 0xffffff, rim = palette.bronze } = {}) => {
m.at(at, { ry, rx }, () => m.at([0, 0, 0], { rx: Math.PI / 2 }, () => {
const dome = (s) => .13 * r * 1.21 * (1 - (s / r) ** 2)
const profile = (from, to, lift) => Array.from({ length: 9 }, (_, i) => { const s = lerp(from, to, i / 8); return [s, dome(s) + lift] })
m.paint(rim, 'metal').lathe([[r * .84, dome(r * .84) + .006], [r * .9, dome(r * .9) + .028], [r, dome(r) + .012], [r * .995, dome(r) - .012], [r * .9, dome(r * .9) - .012]], { sides: 72 })
if (field === 0xffffff) m.paint(0xb3a893, 'owner'); else m.paint(field, 'leather')
m.lathe(profile(r * .42, r * .845, .008), { sides: 72 })
m.paint(face, 'metal').lathe(profile(.001, r * .425, .012), { sides: 72 })
m.lathe([[r * .41, dome(r * .41) + .012], [r * .435, dome(r * .435) + .026], [r * .46, dome(r * .46) + .01]], { sides: 72 })
m.paint(palette.darkLeather, 'wood').lathe(profile(.001, r * .93, -.03), { sides: 40 })
for (let i = 0; i < 8; i++) {
const a = i / 8 * Math.PI * 2, tip = (s, w) => { const t = a + w / s; return [Math.cos(t) * s, dome(s) + .013, Math.sin(t) * s] }
m.paint(face, 'metal').tri(tip(r * .46, -.045), tip(r * .46, .045), tip(r * .76, 0))
}
for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; m.paint(rim, 'metal').ball([Math.cos(a) * r * .945, dome(r * .945) + .022, Math.sin(a) * r * .945], .011, .007, .011, { sides: 10, rings: 6 }) }
}))
}

export const crest = (m, path, { colour = 0xffffff, high = .11, seed = 4, count = 900 } = {}) => {
const rand = random(seed), at = (t) => { const i = Math.min(path.length - 2, Math.floor(t * (path.length - 1))), f = t * (path.length - 1) - i; return [mix(path[i], path[i + 1], f), unit(sub(path[i + 1], path[i]))] }
if (colour === 0xffffff) m.paint(0xc9bda4, 'owner'); else m.paint(colour, 'hair')
const base = m.c
for (let i = 0; i < count; i++) {
const t = rand(), [p, d] = at(t), side = unit(cross(d, [0, 1, 0])), out = unit(cross(side, d))
const lean = rand.range(-.35, .35), h = high * rand.range(.82, 1.08) * (.55 + .45 * Math.sin(Math.PI * clamp(t * .85 + .08)))
const root = add(p, mul(side, lean * .022)), tip = add(add(root, mul(out, h)), add(mul(side, lean * .035), mul(d, -h * .35)))
m.tint(mul(base, rand.range(.75, 1.2))).tube([[...root, .0034], [...mix(root, tip, .55), .0032], [...tip, .0008]], { sides: 4, caps: false })
}
}

export const corinthian = (m, at, { turn = 0, tilt = 0, colour = palette.bronze, plume = 0xffffff, back = 0 } = {}) => {
m.at(at, { ry: turn, rx: tilt }, () => m.at([0, back * .06, -back * .025], { rx: -back }, () => {
const R = (phi, y) => [Math.sin(phi) * .099, y, Math.cos(phi) * .114]
const dome = (phi, v) => { const b = v * Math.PI / 2, p = R(phi, 0); return [p[0] * Math.cos(b), .03 + Math.sin(b) * .108, p[2] * Math.cos(b)] }
m.paint(colour, 'metal')
m.sheet((u, v) => dome(u * Math.PI * 2, v), 64, 16, { two: 0 })
m.sheet((u, v) => { const phi = lerp(.62, Math.PI * 2 - .62, u), side = Math.min(phi, 6.283 - phi), flare = 1 + .12 * smooth(.3, 1, v) * smooth(1, 2.2, side), low = lerp(-.092, -.075, smooth(1.2, 3, side)), p = R(phi, lerp(.03, low, v)); return [p[0] * flare * (1 - .05 * v), p[1], p[2] * flare * (1 - .04 * v)] }, 64, 12)
for (const s of [-1, 1]) m.sheet((u, v) => { const phi = s * lerp(.64, .24, u * smooth(0, .45, v)), y = lerp(.028, -.1, v * (1 - .25 * u * v)), p = R(phi, y); return [p[0] * (1 - .12 * v), y, p[2] * (1.012 - .05 * v)] }, 8, 14)
m.tube([[...add(R(0, .065), [0, 0, .002]), .011, .006], [...add(R(0, .02), [0, 0, .004]), .011, .006], [...add(R(0, -.033), [0, 0, .006]), .006, .004]], { sides: 10 })
m.tube(Array.from({ length: 40 }, (_, i) => { const p = R(i / 39 * Math.PI * 2, 0); return [p[0] * 1.012, .034, p[2] * 1.012, .0055] }), { sides: 6 })
if (plume !== null) {
const arc = Array.from({ length: 12 }, (_, i) => { const a = lerp(.55, 2.95, i / 11); return [0, .072 + Math.sin(a) * .096, Math.cos(a) * .112] })
m.paint(colour, 'metal').tube(arc.map((p) => [...p, .014, .009]), { sides: 10 })
crest(m, arc, { colour: plume, high: .12, count: 1500 })
}
}))
}

export const bowlHelmet = (m, at, { turn = 0, tilt = 0, colour = palette.iron, peak = .02, brim = 0, guards = true, neck = true } = {}) => {
m.at(at, { ry: turn, rx: tilt }, () => {
m.paint(colour, 'metal')
m.sheet((u, v) => { const a = u * Math.PI * 2, b = v * Math.PI / 2; return [Math.sin(a) * .1 * Math.cos(b), .035 + Math.sin(b) * .1 + peak * v ** 6, Math.cos(a) * .116 * Math.cos(b)] }, 64, 20, { two: 0 })
m.tube(Array.from({ length: 48 }, (_, i) => { const a = i / 47 * Math.PI * 2; return [Math.sin(a) * .102, .036, Math.cos(a) * .118, .008] }), { sides: 8 })
if (brim) m.lathe([[.1, .038], [.1 + brim, .022], [.1 + brim + .004, .03], [.1, .048]], { sides: 64 })
if (guards) for (const s of [-1, 1]) m.sheet((u, v) => { const a = s * lerp(.85, 1.65, u), k = 1 - .2 * v; return [Math.sin(a) * .097 * k, lerp(.035, -.085 + .03 * (u - .5) ** 2, v), Math.cos(a) * .112 * k] }, 8, 8)
if (neck) m.sheet((u, v) => { const a = lerp(1.75, 6.283 - 1.75, u), k = 1 + .22 * v; return [Math.sin(a) * .1 * k, lerp(.035, -.045, v), Math.cos(a) * .115 * k] }, 24, 6)
})
}

export const cloak = (m, { left, right, fall = 1, wide = .34, back = .2, wind = 0, colour = 0xffffff, seed = 1, trim }) => {
if (colour === 0xffffff) m.paint(0xb0a48e, 'owner'); else m.paint(colour, 'cloth')
const c = m.c, edge = trim && rgb(trim)
m.sheet((u, v) => {
const top = mix(add(left, [.02, .03, -.02]), add(right, [-.02, .03, -.02]), u), mid = (u - .5) * 2
const folds = Math.sin(u * 17 + seed + v * 2.5) * .032 * (.25 + v) + Math.sin(u * 7 - v * 5 + seed) * .025 * v
return [top[0] + mid * wide * v * .6 + wind * v * v * fall * .5 + folds * .4, top[1] - fall * v * (1 - .1 * wind * v) + .03 * Math.sin(u * 9 + seed) * v, top[2] - back * Math.sin(v * Math.PI * .5) - .06 * Math.sin(u * Math.PI) * (1 - v) + folds - wind * v * v * .12]
}, 72, 40, { colour: (p, i, j) => edge && (i > .93 || j < .035 || j > .965) ? edge : c })
for (const s of [left, right]) m.paint(palette.bronze, 'metal').ball(add(s, [0, .025, .06]), .026, .026, .014)
}

export const wrap = (m, { hips = [0, .95, 0], chest = [0, 1.33, 0], top, bottom, colour, edge, out = 1.14, seed = 1, width = 1 }) => {
const rings = [[.45, .235, .17], [.66, .2, .15], [hips[1] - .07, .142, .108], [hips[1] + .04, .15, .112], [hips[1] + .14, .13, .098], [hips[1] + .25, .148, .11], [chest[1] + .02, .18, .132], [chest[1] + .09, .2, .12], [chest[1] + .15, .172, .096], [chest[1] + .18, .09, .074]]
const at = (y) => { let i = 0; while (i < rings.length - 2 && rings[i + 1][0] < y) i++; const a = rings[i], b = rings[i + 1], t = clamp((y - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)] }
const c = rgb(colour), hemColour = edge && rgb(edge)
m.tint(c, 'cloth').sheet((u, v) => {
const a = u * Math.PI * 2, y = lerp(top(a), bottom(a), v), [rx, rz] = at(y)
const folds = 1 + .05 * Math.sin(a * 9 + y * 17 + seed) * (.4 + v) + .025 * Math.sin(a * 19 - y * 31)
const lean = clamp((y - hips[1]) / (chest[1] - hips[1]))
return [lerp(hips[0], chest[0], lean) + Math.sin(a) * rx * out * folds * width, y, lerp(hips[2], chest[2], lean) + Math.cos(a) * rz * out * folds]
}, 96, 44, { colour: (p, u, v) => hemColour && (v < .03 || v > .965) ? hemColour : c, two: .004 })
}
