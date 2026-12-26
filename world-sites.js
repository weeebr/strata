export const village = (at, put, plume, roam, spot) => {
const [cx, cz] = at, place = (kind, dx, dz, scale, turn, more) => put(kind, cx + dx, cz + dz, scale, turn, more)
place('trodden', 0, 0, 1.9, 0)
for (let i = 0; i < 6; i++) { const a = i * 1.047 + .5; place('trodden', Math.cos(a) * .4, Math.sin(a) * .4, 1.25, a) }
for (const a of [2.55, 3.45, 4.35, 5.1, 5.95, .6]) place('thatchHut', Math.cos(a) * .48, Math.sin(a) * .48, a > 3.5 && a < 5.5 ? 1.35 : 1.15, Math.atan2(-Math.cos(a), -Math.sin(a)))
place('hearthStones', 0, .06, 1.3, 0)
place('fire', 0, .06, 2.2, 0)
plume(cx, cz + .06, .14, 1.25, 1)
place('rack', -.36, .42, 1.2, .5)
place('baskets', .28, .3, 1.3, 0)
place('totem', 0, -.2, 1.4, 0)
place('bunting', .06, .58, 1.2, 0)
put('glint', cx, cz, 1.4, 0, { y: .66 })
for (let i = 0; i < 3; i++) { const [x, z] = spot(i, 47, .26); roam('walker', x, z, .7, .12) }
}

export const raiders = (at, put, plume) => {
const [cx, cz] = at, place = (kind, dx, dz, scale, turn, more) => put(kind, cx + dx, cz + dz, scale, turn, more)
place('charred', 0, 0, 2, 0)
for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3; place('charred', Math.cos(a) * .44, Math.sin(a) * .44, 1.2, a) }
for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; if (i !== 4) place('stakes', Math.cos(a) * .66, Math.sin(a) * .66, 1.2, -a + Math.PI / 2) }
for (const a of [2.7, 3.95, 5.3, .35]) place('hideTent', Math.cos(a) * .4, Math.sin(a) * .4, 1.55, -a + Math.PI)
place('fire', .04, .1, 1.7, 0)
plume(cx + .04, cz + .1, .16, 2.8, 0)
place('redBanner', -.18, -.06, 2.5, 0)
place('redBanner', .34, -.34, 1.9, 0)
for (const side of [-1, 1]) {
place('torchPost', side * .2, .66, 1.4, 0)
place('fire', side * .2, .66, 1.1, 0, { y: put.ground(cx + side * .2, cz + .66) + .21 })
place('skullPole', side * .33, .6, 1.3, 0)
place('warShield', side * .44, .54, 1.3, side * .7)
}
place('bones', .26, .26, 1.4, 0)
place('bones', -.3, .3, 1.2, 2)
}
