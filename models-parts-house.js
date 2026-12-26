const dark = 0x3b2d22, beam = 0x6b4c31, foot = 0x8f836c

export const shade = (hex, by) => [16, 8, 0].reduce((all, at) => all | Math.min(255, Math.round((hex >> at & 255) * by)) << at, 0)

export const plinth = (p, w, d, { x = 0, z = 0, colour = foot, over = .007, high = .09 } = {}) => {
p.paint(colour, 'stone'); p.box(x, .01 - high, z, w + over, high, d + over)
}

export const walls = (p, w, h, d, { wall, x = 0, z = 0, eaveShade = true, kind = 'stone' }) => {
p.paint(wall, kind); p.box(x, .01, z, w, h - .01, d)
if (eaveShade) { p.paint(shade(wall, .62)); p.box(x, h - .011, z, w + .0016, .011, d + .0016) }
}

export const roof = (p, y, w, d, { rise, colour, wall, kind = 'gable', over = [.011, kind === 'thatch' ? 1.34 : 1.26], courses = true, barge = true, ridge = shade(colour, kind === 'thatch' ? .7 : 1.28), tone = colour === 0xffffff ? 'ownerRoof' : 'roof' }) => {
const thatch = kind === 'thatch'
const wide = w / 2 + over[0], deep = d / 2 * over[1], eave = y - (over[1] - 1) * rise * .8, top = y + rise
if (wall !== undefined) { p.paint(wall, 'stone'); for (const x of [-w / 2, w / 2]) p.face3([x, y - .001, d / 2], [x, y - .001, -d / 2], [x, top - .004, 0], [x, 0, 0]) }
for (const k of [1, -1]) {
const at = (x, u, up = 0) => [x, eave + (top - eave) * u + up, k * deep * (1 - u)]
const strip = (from, to, paint, up = 0) => { p.paint(paint, tone); p.face3(at(-wide, from, up), at(wide, from, up), at(wide, to, up), [0, 1, k]); p.face3(at(-wide, from, up), at(wide, to, up), at(-wide, to, up), [0, 1, k]) }
strip(0, 1, k > 0 ? colour : shade(colour, .9))
if (courses && p.step > 1) for (const t of thatch ? [.3, .62] : [.24, .49, .74]) strip(t, t + .07, shade(colour, .82), .0016)
p.paint(shade(colour, .55), tone); p.face3(at(-wide, 0), at(wide, 0), at(wide, 0, -.0075), [0, 0, k]); p.face3(at(-wide, 0), at(wide, 0, -.0075), at(-wide, 0, -.0075), [0, 0, k])
if (barge && p.step > (p.trimmed ? 1 : 0)) { p.paint(shade(colour, .68), tone); for (const x of [-wide, wide]) p.tube([[x, eave - .001, k * deep, .003], [x, top + .001, 0, .003]], 3) }
}
if (ridge !== null) { p.paint(ridge, tone === 'ownerRoof' ? tone : 'plain'); p.box(0, top - .004, 0, wide * 2 + .003, thatch ? .011 : .007, thatch ? .014 : .009) }
}

export const opening = (p, x, y, z, w, h, nx, nz, { fill = dark, glow = false, frame = 0xeee3c8, sill = beam, shutter } = {}) => {
if (!p.step) return
p.paint(frame); p.pane(x + nx * .0012, y - .0022, z + nz * .0012, w + .0055, h + .0048, nx, nz)
p.paint(fill, glow ? 'glow' : 'plain'); p.pane(x + nx * .0024, y, z + nz * .0024, w, h, nx, nz)
if (shutter !== undefined) { p.paint(shutter); for (const side of [-1, 1]) p.pane(x + nx * .003 + nz * side * w * .86, y - h * .06, z + nz * .003 - nx * side * w * .86, w * .34, h * 1.12, nx, nz) }
if (sill !== null && p.step > 1) { p.paint(sill); p.box(x + nx * .003, y - .004, z + nz * .003, nx ? .006 : w + .006, .0028, nz ? .006 : w + .006) }
}

export const door = (p, x, z, w, h, { fill = 0x4a3426, frame = 0xeee3c8, step = 0xc4b79c } = {}) => {
p.paint(fill); p.box(x, 0, z, w, h, .008)
if (!p.step) return
p.paint(frame); p.box(x, 0, z - .001, w * 1.4, h + .007, .008)
p.paint(step, 'stone'); p.box(x, 0, z + .012, w * 1.36, .014, .022)
}

export const chimney = (p, x, y, z, { w = .016, h = .036, colour = 0xa8836a } = {}) => {
if (!p.step) return
p.paint(colour, 'stone'); p.box(x, y, z, w, h, w)
p.paint(dark); p.box(x, y + h, z, w + .003, .006, w + .003)
}

export const block = (p, { w, d, h, rise, wall, roof: colour, kind, over, ridge, base }) => {
plinth(p, w, d, base)
walls(p, w, h, d, { wall })
roof(p, h, w, d, { rise, colour, wall, kind, over, ridge })
}
