export const landWorks = {
Farm: ({ set: lay, roll, house, era, roam: walk, tint }) => {
const flip = roll(3, 50) < .5 ? -1 : 1, set = (kind, x, z, size, turn = 0, look) => lay(kind, x * flip, z, size, turn * flip, look), roam = (kind, x, z, size, range) => walk(kind, x * flip, z, size, range)
const crops = ['fieldWheat', 'fieldGreen', 'fieldEarth', 'fieldWheat', 'fieldCabbage', 'fieldStubble', 'fieldWheat', 'fieldGreen'], first = Math.floor(roll(1, 50) * 8)
for (const [i, [x, z, size]] of [[-.25, -.36, 1.08], [.12, -.37, 1], [-.43, -.12, 1], [-.07, -.13, 1.04], [-.43, .11, 1.05], [-.06, .1, 1], [-.24, .33, 1.04], [.12, .33, 1]].entries()) set(crops[(first + i) % 8], x, z, size, (roll(i, 55) - .5) * .09)
set(house('a'), .42, -.1, 1.17, -1.57, { tint })
set(roll(2, 50) < .5 ? 'barn' : house('b'), .47, .19, 1.08, 3.14, { tint })
set('plaza', .36, .04, .62)
set('well', .34, .03, .62)
set('poultry', .31, .13)
set('linden', .6, -.03, .5)
set('linden', .38, -.29, .38)
set('scarecrow', -.06, -.14, 1.1, .6)
for (let k = 0; k < 5; k++) set('hedge', -.44 + k * .12 + (k > 2 ? .1 : 0), -.53, .8, .378)
for (let k = 0; k < 4; k++) set('railing', .22 + k * .1, .3 - k * .025, .7, .25)
if (era >= 2 || roll(4, 50) < .5) set('windmill', .34, -.45, .94, 0, { tint })
if (era >= 5) { set('grainSilo', .58, -.22, .9); set('tractor', .19, .2, 1.2, .5) }
else { set('hay', .58, .06, .42); set('hay', .6, .15, .34); set('cart', .22, .21, 1.1, .5) }
roam('worker', -.24, -.02, .68, .16)
},
'Lumber Mill': ({ set, house, era, roam, tint }) => {
set('plaza', -.04, .02, 1.3)
set(house('b'), -.24, -.2, .9, .2, { tint })
set('sawShed', .02, -.06, 1.35, -.2)
set('logStack', -.24, .14, 1.05, 1.35)
set('logStack', .28, -.2, .85, .3)
set('planks', .23, .12, 1.1, -.4)
set('woodpile', -.06, -.27, 1, 0)
set('cart', .04, .24, 1.2, .9)
set('sledge', .13, .02, .8, 2.6)
for (const [x, z, turn] of [[.36, -.03, 0], [-.38, .08, 2], [.1, .38, 4], [-.22, .34, 1], [.3, .27, 5]]) set('stumps', x, z, 1, turn)
if (era >= 4) set('tractor', .36, .14, 1.2, 2)
roam('worker', .02, .1, .68, .12)
roam('worker', -.3, .24, .68, .12)
},
Mine: ({ set, house, era, roam, tint }) => {
set('plaza', .02, .04, 1.15)
set('adit2', -.14, -.18, 1.9)
set('rails', -.1, .06, .75, 1.57)
set('cart', -.1, .1, 1.25, 1.57)
set(era >= 3 ? 'headframe' : 'pitProp', .2, -.14, era >= 3 ? 1.35 : 1.15)
set('oreHeap', .14, .14, 1.1)
set('oreHeap', .32, .02, .75, 2)
set('spoil', -.45, .03, .95, 1)
set('spoil', .3, -.3, .75, 3)
set('ladder', -.25, -.02, 1.1, 2.9)
set('woodpile', -.3, .2, .95, .6)
set(house('b'), .29, .27, .76, -.6, { tint })
if (era >= 4) set('works', -.34, -.28, .5, 0, { tint })
roam('worker', .02, .2, .7, .14)
roam('worker', -.22, .1, .7, .08)
},
Pasture: ({ set, roll, house, era, roam, tint, herd }) => {
for (let i = 0; i < 26; i++) { const a = i * Math.PI / 13; if (i !== 5 && i !== 6) set('railing', Math.cos(a) * .68, Math.sin(a) * .68, .98, Math.PI / 2 - a) }
set('barn', -.04, -.46, 1.55, 0, { tint })
set(house('a'), -.02, .47, .86, 3.14, { tint })
set('shelter', -.42, -.22, 1.2, .8)
set('trough', .34, -.26, 1.15, -.5)
set('trough', .4, .12, 1, 1.57)
set('hay', .24, .42, .5)
set('hay', .34, .37, .36)
set('woodpile', -.3, .38, .9, .4)
set('oak', -.47, .06, .46)
if (era >= 4) { set('grainSilo', .46, -.2, .95); set('tractor', .14, .54, 1.2, 1) }
else set('cart', .16, .54, 1.1, .3)
if (herd) for (const [i, [kind, x, z, size]] of [['cow', -.22, -.08, .84], ['cowPied', .06, -.24, .76], ['cow', .2, .06, .8], ['cow', .28, .16, .5], ['sheep', -.3, .14, .86], ['sheep', -.17, .22, .74], ['sheep', -.25, .26, .52], ['sheep', .02, .2, .8], ['sheep', -.1, -.14, .72]].entries()) roam(kind, x + (roll(i, 53) - .5) * .08, z + (roll(i, 54) - .5) * .08, size, .07)
},
Quarry: ({ set, house, era, roam, tint }) => {
set('quarrySteps', -.04, -.08, 1.4)
set('treadCrane', .23, .06, 1.15, .3)
set('blockStack', -.24, .17, 1.15, .3)
set('blockStack', .08, .25, .85, -.6)
set('sledge', -.04, .1, 1.1, -.5)
set('ladder', -.3, -.1, 1, .3)
set('oreHeap', .38, -.14, .6, 1)
set(house('b'), -.33, .34, .84, .7, { tint })
set('cart', .3, .28, 1.15, -.5)
if (era >= 4) { set('headframe', .36, -.3, 1.2); set('tractor', .1, .42, 1.2, 2) }
roam('worker', -.12, .14, .72, .1)
roam('worker', .16, .16, .72, .1)
},
Plantation: ({ set, roll, house, era, roam, tint }) => {
for (const [i, [x, z]] of [[-.25, -.37], [.12, -.37], [-.43, -.13], [-.06, -.13], [-.43, .11], [-.06, .11], [-.24, .35], [.13, .35]].entries()) set('fieldShrubs', x, z, 1 + (i % 2) * .04, (roll(i, 55) - .5) * .09)
set('barn', .45, -.12, 1.2, -1.57, { tint })
set(house('a'), .47, .18, .72, 3.14, { tint })
set('plaza', .38, .05, .55)
set('rack', .3, .06, 1.4, 1.57)
set('rack', .36, .12, 1.2, .4)
set('barrels', .53, .03, 1)
set('cart', .29, .23, 1.1, .5)
set('palm', .6, -.05, .6)
set('palm', .34, -.33, .48, 2)
if (era >= 5) set('tractor', .22, .38, 1.2, .5)
roam('worker', -.24, -.01, .68, .16)
roam('worker', .1, .22, .68, .1)
},
Camp: ({ set, house, era, roam, tint }) => {
set('plaza', .02, 0, 1.2)
for (const [i, [x, z, size]] of [[-.3, -.24, 1.45], [.06, -.38, 1.2], [.36, -.16, 1.3]].entries()) era >= 4 ? set(house(i % 2 ? 'b' : 'a'), x, z, .8, -x, { tint }) : set('tent', x, z, size, Math.PI / 2 + x * 1.4)
set('fire', 0, 0, 1.6)
set('rack', -.34, .08, 1.7, 1.3)
set('rack', -.18, .34, 1.5, .4)
set('pelts', .34, .14, 1.2, -.6)
set('butts', .16, .36, 1.1, 3.14)
set('logStack', -.44, -.04, .6, 1.4)
set('woodpile', .14, -.12, .8, .5)
set('sledge', .1, .17, .9, -2)
set('stumps', -.42, .24, .8, 1)
if (era >= 2) set('watch', .42, -.36, .8, 0, { tint })
roam('walker', .1, .06, .66, .12)
roam('walker', -.2, .17, .66, .08)
},
'Oil Well': ({ set, house, era, roam, tint }) => {
set('plaza', 0, .02, 1.5)
set('derrick', -.18, -.14, 1.15)
set('derrick', .26, .16, .72, .8)
set('pumpJack', .14, -.18, 1.25, -.4)
set('pumpJack', -.3, .18, 1.1, .5)
set('oilTank', .38, -.14, 1.05)
set('oilTank', .42, .02, .85)
set('pipes', .06, -.02, 1.15, .2)
set('pipes', -.16, .06, .9, 1.4)
set(house('b'), -.06, .34, .8, .1, { tint })
set('barrels', .11, .31, 1.2)
set('barrels', -.42, -.02, 1)
if (era >= 4) set('tractor', .2, .4, 1.2, -.8)
roam('worker', .02, .14, .68, .14)
},
around: ({ set, house, era, roam, tint }) => {
set(house('a'), -.5, -.25, .76, .9, { tint })
set(house('b'), .5, -.28, .74, -.9, { tint })
set('stall', -.44, .32, 1.05, 1.8)
for (const [x, z, turn] of [[-.14, .52, 0], [.16, -.56, 1.57]]) set('plot', x, z, 1.3, turn)
for (const [kind, x, z, size] of [['linden', -.6, .03, .44], ['oak', -.16, -.59, .38], ['linden', .46, .42, .42]]) set(kind, x, z, size)
set('cart', .2, .52, 1.1, .5)
set('barrels', .5, .06, 1.05)
roam(era >= 4 ? 'walker' : 'worker', -.3, .44, .66, .08)
roam('walker', .36, .36, .66, .1)
},
Fort: ({ set, era, roam, tint }) => {
for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; if (i !== 3 && i !== 4) set('stakes', Math.cos(a) * .66, Math.sin(a) * .66, .5, Math.PI / 2 - a) }
set('tent', -.47, -.1, 1.1, .2)
set('tent', .46, -.14, 1.1, 2.9)
set('tent', -.4, .26, 1, -.4)
set('fire', .43, .18, 1.1)
set('butts', .3, .44, 1.1, 2.6)
set('woodpile', -.18, .48, .9, .2)
set('barrels', .1, -.46, 1.1)
set('banner', -.16, .52, .7, 0, { tint })
set('banner', .2, .52, .7, 0, { tint })
if (era >= 2) set('watch', -.48, -.36, .72, 0, { tint })
roam('walker', .1, .45, .66, .1)
roam('walker', -.42, .08, .66, .08)
},
'Wind Farm': ({ set, house, roam, tint }) => {
set('stall', .06, .46, 1.05)
set('pipes', -.22, .3, .9, .6)
set('barrels', .24, .4, 1)
set('plot', -.44, -.34, 1.4, .3)
set('plot', .46, -.28, 1.4, -.4)
set(house('b'), -.46, .34, .76, .8, { tint })
set('tractor', .42, .36, 1.2, -.6)
roam('walker', -.04, .34, .66, .12)
},
'Solar Farm': ({ set, roam, tint }) => {
set('stall', .5, .16, .9, -1.57)
set('pipes', -.52, .02, 1, 1.57)
set('oilTank', -.5, .28, .7)
for (let k = 0; k < 8; k++) set('railing', -.4 + k * .115, .56, .8)
roam('walker', .02, .44, .66, .16)
},
Airstrip: ({ set, roam, tint }) => {
set('stall', -.42, -.36, 1.15, .3)
set('oilTank', .42, -.36, .8)
set('barrels', .3, .34, 1.1)
set('tractor', -.3, .38, 1.3, 2.2)
set('stall', .48, .28, 1.05, -.8)
roam('walker', -.1, .34, .66, .14)
},
'Missile Silo': ({ set, roam, tint }) => {
set('stall', -.44, .26, 1, .6)
set('watch', .46, -.3, .8, 0, { tint })
set('pipes', .36, .24, 1, -.5)
for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; if (i !== 3 && i !== 4) set('railing', Math.cos(a) * .62, Math.sin(a) * .62, 1.1, Math.PI / 2 - a) }
roam('walker', .06, .38, .66, .1)
},
}
