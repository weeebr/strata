import { shape } from './models-base.js'
import { stone, timber, dark } from './models-shapes.js'

const far = .65, corner = .75, gap = .24, roofTint = 0xbcb6b0
const sides = (p, draw) => {
p.lean()
for (let i = 0; i < 6; i++) {
const a = (i + .5) * Math.PI / 3, spans = i === 1 ? [[gap / 2, corner / 2], [-corner / 2, -gap / 2]] : [[-corner / 2, corner / 2]]
p.at(Math.cos(a) * far, 0, Math.sin(a) * far, Math.PI / 2 - a, 1, () => spans.forEach(([from, to]) => draw((from + to) / 2, to - from)))
}
}
const wall = (body, cap) => shape((p) => sides(p, (x, length) => {
p.paint(body, 'stone'); p.box(x, -.02, 0, length, .08, .034)
p.paint(cap, 'stone'); p.box(x, .06, 0, length + .008, .016, .048)
for (const end of [-1, 1]) { p.paint(body, 'stone'); p.box(x + end * length / 2, -.02, 0, .052, .112, .052) }
}))
const tip = (p, x, z, high, r) => { p.paint(roofTint, 'ownerRoof'); p.cone(x, high, z, r, 0, r * 1.25, 6) }

export const modelsDistrictEdges = {
edgeWall: wall(0xbcae92, 0xd9cfb6),
edgeWhite: wall(0xdcd5c4, 0xb9ac90),
edgeBrick: wall(0x94584a, 0xb9a58c),
edgeHedge: shape((p) => sides(p, (x, length) => {
const count = Math.round(length / .05)
for (let i = 0; i < count; i++) { p.paint(i % 2 ? 0x55813a : 0x47702f, 'leaf'); p.ball(x - length / 2 + (i + .5) * length / count, .024, 0, .034, .034 + (i % 3) * .004, .028, 6, 4) }
})),
edgePale: shape((p) => sides(p, (x, length) => {
const count = Math.round(length / .034)
for (let i = 0; i < count; i++) { const at = x - length / 2 + (i + .5) * length / count; p.paint(i % 3 ? 0x80603f : 0x6b4a2f, 'stone'); p.cone(at, -.02, 0, .013, .011, .09 + (i % 2) * .008, 5); p.cone(at, .07 + (i % 2) * .008, 0, .011, 0, .022, 5) }
p.paint(timber); p.box(x, .042, .012, length, .01, .008)
})),
edgeKerb: shape((p) => sides(p, (x, length) => {
const count = Math.round(length / .09)
for (let i = 0; i < count; i++) { p.paint(i % 2 ? 0xcfc6b0 : 0xaaa08c, 'stone'); p.box(x - length / 2 + (i + .5) * length / count, -.02, 0, length / count - .008, .034, .05) }
for (const end of [-1, 1]) { p.paint(stone, 'stone'); p.cone(x + end * length / 2, -.02, 0, .018, .014, .07, 6) }
})),
edgeStakes: shape((p) => sides(p, (x, length) => {
for (let i = 0; i <= 3; i++) { p.paint(timber); p.box(x - length / 2 + i * length / 3, -.02, 0, .014, .09, .014) }
p.paint(0xd8c9a0); p.box(x, .05, 0, length, .006, .004)
})),
districtGate: shape((p) => {
p.lean()
for (const x of [-.145, .145]) { p.paint(stone, 'stone'); p.box(x, -.02, far, .055, .15, .065) }
p.paint(timber); p.box(0, .116, far, .35, .022, .05)
p.paint(roofTint, 'ownerRoof'); p.box(0, .136, far, .4, .044, .15, .5); p.box(0, .178, far, .22, .03, .075, .1)
p.paint(0xffffff, 'owner'); p.box(0, .072, far + .028, .16, .044, .006)
}),
districtKiosks: shape((p) => {
p.lean()
for (const x of [-corner, corner]) {
p.paint(stone, 'stone'); p.cone(x, -.02, 0, .056, .05, .12, 6)
p.paint(dark); p.cone(x, .072, 0, .052, .052, .02, 6)
tip(p, x, 0, .096, .074)
}
}),
districtBanners: shape((p) => {
p.lean()
for (const x of [-.375, .375]) {
const z = -far
p.paint(timber); p.box(x, -.02, z, .02, .4, .02)
p.paint(timber); p.box(x + .07, .352, z, .15, .012, .012)
p.paint(0xffffff, 'owner'); p.box(x + .075, .2, z + .008, .12, .15, .008); p.box(x + .045, .17, z + .008, .045, .032, .008); p.box(x + .105, .17, z + .008, .045, .032, .008)
tip(p, x, z, .38, .036)
}
}),
}
