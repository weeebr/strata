export const village = (at, put, plume, roam, spot) => {
const [cx, cz] = at, place = (kind, dx, dz, scale, turn, more) => put(kind, cx + dx, cz + dz, scale, turn, more)
place('trodden', 0, 0, 2.1, 0)
for (let i = 0; i < 6; i++) { const a = i * 1.047 + .5; place('trodden', Math.cos(a) * .42, Math.sin(a) * .42, 1.3, a) }
place('longHouse', -.08, -.4, 1.2, .62)
place('thatchHut', -.48, -.16, 1.3, .7)
place('thatchHutRose', .48, -.18, 1.35, -.7)
place('thatchHutRose', -.58, .2, 1.05, 1.4)
place('thatchHut', .36, -.54, .95, -.3)
place('vegPlot', -.36, .42, 1.15, .25)
place('marketStall', .46, .18, 1.3, -.5)
place('fruitTree', -.36, -.52, 1.15, 0)
place('fruitTree', .62, .42, .85, 2)
place('hearthStones', 0, -.02, 1.2, 0)
place('logFire', 0, -.02, 1.2, 0)
plume(cx, cz - .02, .18, 1.2, 1)
for (const [x, z] of [[-.15, 0], [.15, -.04]]) place('villagerSeated', x, z, 1.35, Math.atan2(z + .02, -x))
place('gifts', .08, .44, 1.35, -.15)
place('villagerBlue', -.12, .36, 1.4, -1.57)
place('villager', .27, .48, 1.35, -1.75)
place('villagerGreen', .0, .2, 1.2, -1.4)
place('villagerGreen', -.26, .18, 1.3, -1.9)
place('baskets', .4, .4, 1.3, 0)
place('totem', -.66, -.04, 1.3, 0)
place('bunting', .02, .66, 1.2, 0)
for (const [x, z] of [[-.62, .42], [-.1, .56], [.34, .64], [.66, .02], [-.2, .2]]) place('flowers', x, z, 1.2, x * 4)
put('glint', cx + .08, cz + .44, .8, 0, { y: put.ground(cx + .08, cz + .44) + .22 })
for (let i = 0; i < 3; i++) { const [x, z] = spot(i, 47, .26); roam('walker', x, z, .7, .12) }
}

export const raiders = (at, put, plume) => {
const [cx, cz] = at, place = (kind, dx, dz, scale, turn, more) => put(kind, cx + dx, cz + dz, scale, turn, more)
place('campGround', 0, 0, 2.3, 0)
for (let i = 0; i < 6; i++) { const a = i * 1.047 + .3; place('campGround', Math.cos(a) * .42, Math.sin(a) * .42, 1.5, a) }
place('charred', .02, .1, 1.2, 0)
for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; if (i !== 4) place('palisade', Math.cos(a) * .66, Math.sin(a) * .66, Math.sin(a) > .3 ? .98 : 1.3, -a + Math.PI / 2) }
place('chiefTent', -.24, -.3, 1.55, .35)
place('watchTower', .3, -.32, 1.2, -.3)
place('hideTent', -.45, .08, 1.3, .9)
place('hideTent', .47, .06, 1.25, -.9)
place('hideTent', .02, -.5, 1.05, 0)
place('logFire', .02, .1, 2.2, 0)
plume(cx - .04, cz - .02, .18, 2.3, 0)
place('skullHeap', .2, .26, 1.1, .4)
place('weapons', -.3, .36, 1.15, .45)
place('cage', .34, .38, 1.2, -.45)
place('redBanner', -.04, -.28, 1.8, 0)
place('redBanner', -.6, -.14, 1.4, 0)
place('raider', -.18, .16, 1.45, -.2)
place('raiderRed', .26, .04, 1.45, 3.3)
for (const side of [-1, 1]) {
place('torchPost', side * .19, .66, 1.5, 0)
place('fire', side * .19, .66, 1.2, 0, { y: put.ground(cx + side * .19, cz + .66) + .29 })
place('skullPole', side * .34, .64, 1.25, 0)
place(side < 0 ? 'raider' : 'raiderRed', side * .09, .74, 1.55, -Math.PI / 2 + side * .25)
}
place('bones', -.42, .66, 1.4, 0)
place('bones', .5, .6, 1.2, 2)
}
