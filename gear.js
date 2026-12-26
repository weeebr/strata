import { rgb, add, sub, mul, mix, unit, cross, random, noise, clamp, smooth, lerp } from './kit.js'
import { palette, figure, joint } from './people.js'

export const horse = (m, { coat = 0x6a3f24, mane = 0x1e150f, legs, neck = 0, head = 0, saddle = 0xffffff, harness = true, seed = 3 } = {}) => {
const c = rgb(coat), dark = mul(c, .45), rand = random(seed)
const skin = () => m.tint(c, 'leather')
const body = [
[0, 1.3, -.86, .09, .1], [0, 1.31, -.76, .24, .25], [0, 1.27, -.56, .295, .31], [0, 1.19, -.3, .27, .29], [0, 1.15, -.02, .28, .3],
[0, 1.18, .26, .28, .32], [0, 1.23, .48, .25, .34], [0, 1.22, .66, .18, .26], [0, 1.2, .74, .06, .1],
]
skin().tube(body, { sides: 40, colour: (p) => mul(c, .82 + .3 * noise(p[0] * 9 + p[2] * 4, p[1] * 9) + .12 * smooth(1.45, 1.6, p[1])) })
const nb = [0, 1.36, .52], nt = [0, 1.92 + neck, .98 + neck * .4]
skin().tube([[...nb, .15, .25], [...add(mix(nb, nt, .4), [0, .03, -.03]), .122, .21], [...add(mix(nb, nt, .75), [0, .02, -.03]), .09, .148], [...nt, .07, .1]], { sides: 30 })
m.tint(mul(rgb(mane), 1.1), 'hair').tube([[...add(nb, [0, .17, -.13]), .022, .05], [...add(mix(nb, nt, .4), [0, .18, -.1]), .032, .08], [...add(mix(nb, nt, .75), [0, .13, -.07]), .03, .07], [...add(nt, [0, .11, -.03]), .018, .03]], { sides: 8 })
const poll = nt, muzzle = add(nt, [0, -.36 + head, .34 + head * .3])
skin().tube([[...add(poll, [0, .02, -.03]), .08, .1], [...add(mix(poll, muzzle, .25), [0, .015, .02]), .095, .12], [...mix(poll, muzzle, .55), .065, .09], [...mix(poll, muzzle, .82), .05, .062], [...muzzle, .056, .066], [...add(muzzle, [0, -.035, .02]), .03, .035]], { sides: 28, colour: (p, u) => mix(c, dark, smooth(.55, .9, u)) })
for (const s of [-1, 1]) {
skin().tube([[...add(poll, [s * .05, .06, -.04]), .03, .018], [...add(poll, [s * .068, .13, -.045]), .022, .012], [...add(poll, [s * .075, .2, -.035]), .003]], { sides: 10 })
m.paint(0x140d08, 'leather').ball(add(mix(poll, muzzle, .27), [s * .086, .028, .02]), .016, .02, .022)
m.ball(add(muzzle, [s * .042, .004, .035]), .014, .018, .014)
}
const poses = legs ?? [[[.05, .55], [.05, 0]], [[-.02, .55], [-.02, 0]], [[-.05, .56], [0, 0]], [[.04, .56], [.08, 0]]]
const roots = [[.15, 1.12, .5, true], [-.15, 1.12, .5, true], [.17, 1.18, -.6, false], [-.17, 1.18, -.6, false]]
roots.forEach(([x, y, z, front], i) => {
const [[kz, ky], [fz, fy]] = poses[i], root = [x, y, z]
const knee = [x * .92, ky, z + kz], fet = [x * .9, fy + .15, z + fz], hoof = [x * .9, fy + .05, z + fz + .04]
const upper = mix(root, knee, .45), hock = front ? upper : add(upper, [0, 0, -.11])
skin().tube([[...add(root, [-x * .2, .08, 0]), front ? .12 : .155, front ? .15 : .205], [...hock, front ? .08 : .092, front ? .095 : .115], [...knee, .058, .064]], { sides: 20 })
m.tube([[...knee, .062, .068], [...mix(knee, fet, .4), .044, .05], [...fet, .052, .056], [...mix(fet, hoof, .6), .044]], { sides: 16, colour: (p) => mix(c, dark, smooth(.5, .25, p[1] - fy)) })
m.paint(0x191310, 'leather').loft([[hoof[0], fy, hoof[2] + .012, .074, .082], [hoof[0], fy + .045, hoof[2], .064, .07], [hoof[0], fy + .08, hoof[2] - .012, .052, .056]], { sides: 18 })
})
const strand = (root, fall, wave, r) => {
const side = [(rand() - .5) * wave, (rand() - .5) * wave * .4, (rand() - .5) * wave]
m.tint(mul(rgb(mane), rand.range(.7, 1.6)), 'hair').tube([[...root, r], [...add(root, add(mul(fall, .5), side)), r * .9], [...add(root, add(fall, mul(side, 1.5))), r * .2]], { sides: 4, caps: false })
}
for (let i = 0; i < 520; i++) {
const t = rand(), root = add(mix(nb, nt, t), [(rand() - .5) * .05, lerp(.2, .09, t) - .03 * Math.sin(t * 3.14), lerp(-.1, -.02, t)])
strand(root, [rand() < .8 ? .09 + rand() * .07 : -.08, -.14 - rand() * .14, -.07], .08, .008)
}
for (let i = 0; i < 60; i++) strand(add(poll, [(rand() - .5) * .07, .1, .0]), [(rand() - .5) * .08, -.12, .12], .05, .006)
m.tint(mul(rgb(mane), 1.25), 'hair').tube([[0, 1.45, -.82, .06], [0, 1.34, -.98, .085], [0, 1.08, -1.05, .065], [0, .82, -1.03, .015]], { sides: 10 })
for (let i = 0; i < 150; i++) strand([(rand() - .5) * .1, 1.36 + rand() * .08, -.92 - rand() * .07], [(rand() - .5) * .07, -.4 - rand() * .22, -.04 - rand() * .08], .06, .012)
if (saddle !== null) {
if (saddle === 0xffffff) m.paint(0xb3a893, 'owner'); else m.paint(saddle, 'cloth')
const cloth = m.c, edge = rgb(palette.gold)
m.sheet((u, v) => { const a = lerp(-2.15, 2.15, u), z = lerp(-.2, .3, v), r = .298 + .006 * Math.sin(u * 40) * Math.abs(a) * .3; return [Math.sin(a) * r, 1.17 + Math.cos(a) * r * 1.07, z] }, 40, 20, { colour: (p, u, v) => u < .06 || u > .94 || v < .07 || v > .93 ? edge : cloth })
m.paint(palette.darkLeather, 'leather').tube(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [Math.sin(a) * .29, 1.16 + Math.cos(a) * .315, .1, .016, .008] }), { sides: 8 })
}
if (harness) {
m.paint(palette.darkLeather, 'leather')
for (const [t, r] of [[.82, .075], [.45, .055]]) { const at = mix(poll, muzzle, t); m.tube(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [at[0] + Math.sin(a) * r, at[1] + Math.cos(a) * r * .85, at[2] + Math.cos(a) * r * .75, .008] }), { sides: 6 }) }
for (const s of [-1, 1]) m.tube([[...add(mix(poll, muzzle, .82), [s * .066, 0, 0]), .006], [s * .15, 1.6, .62, .006], [s * .07, 1.62, .34, .006]], { sides: 6 })
}
}

export const canter = [[[.34, .72], [.5, .3]], [[.1, .52], [-.02, 0]], [[-.12, .56], [-.2, 0]], [[.16, .6], [.1, .06]]]
export const gallop = [[[.42, .78], [.72, .46]], [[.26, .66], [.34, .24]], [[-.36, .6], [-.62, .18]], [[.1, .56], [-.16, 0]]]

export const rider = (m, spec, { y = .62, ride = {} } = {}) => m.at([0, y, 0], {}, () => figure(m, {
feet: [[.37, .2, -.22], [-.37, .2, -.22]], hips: [0, .97, 0], chest: [0, 1.34, .05], neck: [0, 1.53, .07], kneeOut: 1.1, hands: [[.08, 1.12, .33], [-.34, 1.2, .2]], hem: .72, sandals: false, boots: palette.leather, trousers: palette.wool, ...spec, ...ride,
}))

export const bow = (m, grip, { dir = [0, 0, 1], up = [0, 1, 0], size = .72, draw, recurve = .12, colour = 0x9a6c3c, thick = 2.6 } = {}) => {
const d = unit(dir), u = unit(up)
const at = (t, k) => add(grip, add(mul(u, t * size), mul(d, k)))
const limb = []
for (let i = 0; i <= 24; i++) { const t = i / 12 - 1, a = Math.abs(t); limb.push([...at(t, -.3 * a * a * size * (draw ? 1.2 : .7) + recurve * size * smooth(.72, 1, a)), lerp(.02, .007, a) * thick, lerp(.013, .006, a) * thick]) }
m.paint(colour, 'wood').tube(limb, { sides: 10 })
m.paint(palette.darkLeather, 'leather').tube([[...at(-.09, 0), .024], [...at(.09, 0), .024]], { sides: 12 })
const tipA = limb[0].slice(0, 3), tipB = limb[24].slice(0, 3)
m.paint(0xd8ceb4, 'cloth').tube(draw ? [[...tipA, .012], [...draw, .012], [...tipB, .012]] : [[...tipA, .012], [...tipB, .012]], { sides: 5 })
if (draw) arrow(m, draw, add(grip, mul(d, .16)))
}

export const arrow = (m, from, to) => {
const d = unit(sub(to, from)), s = unit(cross(d, [0, 1, 0])), u = cross(s, d)
m.paint(palette.wood, 'wood').tube([[...from, .0055], [...to, .0055]], { sides: 6 })
m.paint(palette.iron, 'metal').tube([[...to, .011], [...add(to, mul(d, .05)), .001]], { sides: 6 })
m.paint(0xd8cfb8, 'cloth')
for (const k of [s, u, mul(s, -1)]) m.tri(add(from, mul(d, .02)), add(add(from, mul(d, .03)), mul(k, .03)), add(from, mul(d, .12)))
}

export const quiver = (m, from, to, { seed = 4 } = {}) => {
const d = unit(sub(to, from)), rand = random(seed)
m.paint(palette.leather, 'leather').tube([[...from, .046], [...mix(from, to, .5), .058], [...to, .066]], { sides: 18 })
for (const t of [.12, .88]) m.paint(palette.darkLeather, 'leather').tube([[...mix(from, to, t - .03), .064], [...mix(from, to, t + .03), .066]], { sides: 18, caps: false })
for (let i = 0; i < 9; i++) { const o = [(rand() - .5) * .07, (rand() - .5) * .03, (rand() - .5) * .07]; arrow(m, add(add(to, mul(d, .17 + rand() * .05)), mul(o, 1.3)), add(to, o)) }
}

export const sword = (m, grip, dir, { long = .66, metal = palette.steel, curved = 0, flat = [0, 0, 1] } = {}) => {
const d = unit(dir), side = unit(cross(d, flat)), face = cross(side, d)
const at = (k, w, t = 0) => add(add(grip, mul(d, k)), add(mul(side, w + curved * (k / long) ** 2), mul(face, t)))
m.paint(metal, 'metal')
for (let i = 0; i < 10; i++) for (const t of [1, -1]) for (const w of [1, -1]) {
const k0 = .08 + i / 10 * long, k1 = .08 + (i + 1) / 10 * long, w0 = .072 * (1 - (i / 10) ** 4), w1 = .072 * (1 - ((i + 1) / 10) ** 4)
m.tri(at(k0, 0, t * .009), at(k0, w * w0), at(k1, w * w1)); m.tri(at(k0, 0, t * .009), at(k1, w * w1), at(k1, 0, t * .009 * (i < 9 ? 1 : 0)))
}
m.paint(palette.bronze, 'metal').tube([[...at(.072, -.13), .018], [...at(.085, 0), .026], [...at(.072, .13), .018]], { sides: 10 })
m.ball(at(-.1, 0), .03, .03, .022)
m.paint(palette.darkLeather, 'leather').tube([[...at(-.085, 0), .018], [...at(.07, 0), .018]], { sides: 12 })
}

export const axe = (m, from, to, { double = false, metal = palette.iron } = {}) => {
const d = unit(sub(to, from)), s = unit(cross(d, [0, 0, 1])), f = cross(s, d)
m.paint(palette.wood, 'wood').tube([[...from, .03], [...add(to, mul(d, .06)), .032]], { sides: 12 })
for (const k of double ? [1, -1] : [1]) {
const P = (along, out, t) => add(add(add(to, mul(d, along)), mul(s, out * k)), mul(f, t))
const edge = Array.from({ length: 11 }, (_, i) => { const a = i / 10 * 2 - 1; return [a * .24 - .028 * a * a, .28 - .075 * a * a] })
for (const t of [1, -1]) for (let i = 0; i < 10; i++) {
const [a0, o0] = edge[i], [a1, o1] = edge[i + 1]
m.paint(metal, 'metal').tri(P(a0 * .3, .015, .016 * t), P(a0, o0, 0), P(a1, o1, 0)); m.tri(P(a0 * .3, .015, .016 * t), P(a1, o1, 0), P(a1 * .3, .015, .016 * t))
}
}
m.paint(metal, 'metal').tube([[...add(to, mul(d, -.07)), .03], [...add(to, mul(d, .07)), .03]], { sides: 14 })
}

export const board = (m, at, { wide = .55, high = 1, round = 0, curve = .12, ry = 0, rx = 0, rz = 0, field = 0xffffff, rim = palette.bronze, boss = palette.bronze, stripes } = {}) => {
m.at(at, { ry, rx, rz }, () => {
const edge = (v) => wide / 2 * lerp(1, Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)), round) * (round ? 1 : 1)
const P = (u, v, lift = 0) => { const x = (u - .5) * 2 * Math.max(.004, edge(clamp(v, .002, .998))); return [x, (v - .5) * high, lift - curve * (x / (wide / 2)) ** 2] }
if (field === 0xffffff) m.paint(0xb3a893, 'owner'); else m.paint(field, 'leather')
const base = m.c, band = stripes && rgb(stripes)
m.sheet((u, v) => P(u, v), 30, 44, { colour: (p, u, v) => band && (Math.abs(u - .5) < .07 || Math.abs(v - .5) < .045) ? band : base, two: .02 })
m.paint(rim, 'metal')
const outline = [...Array.from({ length: 33 }, (_, i) => P(0, i / 32, .006)), ...Array.from({ length: 33 }, (_, i) => P(1, 1 - i / 32, .006)), P(0, 0, .006)]
m.tube(outline.map((p) => [...p, .016, .012]), { sides: 8, caps: false })
m.paint(boss, 'metal').ball([0, 0, .02], .075, .095, .055)
})
}

export const kettle = (m, at, { turn = 0, tilt = 0, colour = palette.iron, wide = .085, felt = false } = {}) => m.at(at, { ry: turn, rx: tilt }, () => {
m.paint(colour, felt ? 'cloth' : 'metal')
m.lathe([[.104, .05], [.103, .09], [.085, .13], [.05, .152], [.004, .16]], { sides: 48 })
m.lathe([[.102, .055], [.104 + wide, .028], [.108 + wide, .036], [.104, .068]], { sides: 64, mod: (a) => 1 + (felt ? .09 * Math.sin(a * 2 + 1) : 0) })
if (!felt) m.tube([[0, .06, .11, .008], [0, .12, .092, .008], [0, .163, 0, .008], [0, .12, -.092, .008]], { sides: 8 })
})

export const greatHelm = (m, at, { turn = 0, tilt = 0, colour = 0x9aa0a8, plume = 0xffffff } = {}) => m.at(at, { ry: turn, rx: tilt }, () => {
m.paint(colour, 'metal').loft([[0, -.105, .004, .1, .112], [0, -.03, .004, .112, .125], [0, .075, 0, .108, .12], [0, .13, 0, .096, .106], [0, .148, 0, .05, .056]], { sides: 48 })
m.paint(0x0d0b0a, 'matte')
for (const s of [-1, 1]) m.box([s * .048, .018, .117], .068, .014, .012)
for (let i = 0; i < 4; i++) for (const s of [-1, 1]) m.ball([s * (.03 + (i % 2) * .022), -.04 - i * .016, .121 - (i % 2) * .006], .0055, .0055, .004, { sides: 8, rings: 6 })
m.paint(palette.gold, 'metal').box([0, -.1, .122], .018, .2, .01); m.box([0, .03, .122], .17, .016, .008)
if (plume === 0xffffff) m.paint(0xc9bda4, 'owner'); else m.paint(plume, 'cloth')
const rand = random(9), base = m.c
for (let i = 0; i < 260; i++) {
const a = rand() * 6.283, out = .04 + rand() * .09, root = [0, .148, 0], mid = [Math.sin(a) * out * .5, .27 + rand() * .05, Math.cos(a) * out * .4 - .03]
m.tint(mul(base, rand.range(.75, 1.2))).tube([[...root, .006], [...mid, .006], [Math.sin(a) * out, .2 + rand() * .08, Math.cos(a) * out * .8 - .11, .0012]], { sides: 4, caps: false })
}
})

export const furHat = (m, at, { turn = 0, tilt = 0, fur = 0x4a3426, cap = 0x7a3b2a, seed = 2 } = {}) => m.at(at, { ry: turn, rx: tilt }, () => {
m.paint(cap, 'cloth').lathe([[.102, .05], [.096, .11], [.065, .158], [.022, .185], [.004, .19]], { sides: 40 })
m.paint(palette.gold, 'metal').ball([0, .196, 0], .016, .02, .016)
const rand = random(seed), c = rgb(fur)
m.tint(c, 'hair').loft([[0, .03, -.004, .108, .12], [0, .055, -.004, .122, .134], [0, .085, -.004, .11, .122]], { sides: 40, caps: false })
for (let i = 0; i < 900; i++) {
const a = rand() * 6.283, y = rand.range(.03, .09), o = [Math.sin(a), 0, Math.cos(a)], root = [o[0] * .114, y, o[2] * .126]
m.tint(mul(c, rand.range(.7, 1.7)), 'hair').tube([[...root, .0035], [...add(root, [o[0] * .025 + rand() * .008, rand.range(-.02, .02), o[2] * .025]), .0008]], { sides: 3, caps: false })
}
})

export const mantle = (m, shoulders, { fur = 0x5a3f2a, seed = 5, count = 2600 } = {}) => {
const rand = random(seed), c = rgb(fur), mid = mix(shoulders[0], shoulders[1], .5)
m.tint(mul(c, .8), 'hair').loft([[mid[0], mid[1] - .13, mid[2] - .02, .235, .15], [mid[0], mid[1] - .02, mid[2] - .02, .265, .14], [mid[0], mid[1] + .07, mid[2] - .02, .13, .1]], { sides: 40, caps: false, mod: (a, t) => 1 + .1 * noise(a * 6, t * 8) })
for (let i = 0; i < count; i++) {
const a = rand() * 6.283, t = rand(), r = t < .5 ? lerp(.235, .265, t * 2) : lerp(.265, .13, t * 2 - 1), y = mid[1] - .14 + t * .21
const o = [Math.cos(a), 0, -Math.sin(a)], root = [mid[0] + o[0] * r, y, mid[2] - .02 + o[2] * r * .56]
m.tint(mul(c, rand.range(.55, 1.8)), 'hair').tube([[...root, .006], [...add(root, [o[0] * .03, -.05 - rand() * .05, o[2] * .03]), .001]], { sides: 3, caps: false })
}
}

export const mail = (m, shoulders, { drop = .1, colour = 0x7d828a } = {}) => {
const mid = mix(shoulders[0], shoulders[1], .5)
m.paint(colour, 'metal').loft([[mid[0], mid[1] - drop, mid[2], .205, .14], [mid[0], mid[1] - .01, mid[2], .225, .125], [mid[0], mid[1] + .08, mid[2], .09, .085], [mid[0], mid[1] + .13, mid[2], .062, .062]], { sides: 90, caps: false, mod: (a, t) => 1 + .012 * Math.sin(a * 45) * Math.sin(t * 60) })
}

export { joint }
