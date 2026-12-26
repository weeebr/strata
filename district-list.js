import { fill, game, itemName, yieldNames } from './page.js'

export const builtList = (city) => {
if (!city.built.length && !city.districts) return ''
const own = game.tiles.filter((t) => t?.district && t.city === city.id)
const centre = city.built.filter((b) => !game.rules.buildings[b].district && !own.some((t) => t.built.includes(game.rules.buildings[b].name))).map((b) => itemName(game.rules.firstBuilding + b))
const lines = [`Districts ${city.districts} of ${city.districtRoom}`,
...own.map((t) => `${t.own || t.district}${t.building ? ' (being built)' : t.pillaged ? ' (pillaged)' : ''}${t.built.length ? `: ${t.built.join(', ')}` : ''}`),
centre.length && `City centre: ${centre.join(', ')}`,
city.works?.some(Boolean) && `Great works: ${city.works.map((n, i) => n && `${n} ${['writing', 'art', 'music'][i]}`).filter(Boolean).join(', ')}`]
const [got, asked] = city.grid ?? [], dark = got < asked && city.built.filter((b) => game.rules.buildings[b].power).map((b) => itemName(game.rules.firstBuilding + b))
return lines.filter(Boolean).map((text) => fill('small', { text })).join('') + (dark ? fill('unpowered', { text: `Unpowered, base yield only: ${dark.join(', ')}` }) : '')
}

export const rises = (city, item, row) => {
const [district, hex] = city.plots?.[item] ?? []
if (district === undefined) return row
const { good, great, gives } = game.rules.buildings[district - game.rules.firstBuilding], tiles = city.sites[district] ?? []
const gain = good ? tiles.find(([h]) => h === hex)?.[gives + 1] ?? 0 : 0
const words = gain ? `${itemName(district)} ${gain >= 4 ? great : good}: +${gain} ${yieldNames[gives]}` : district === item ? `${game.rules.buildings[district - game.rules.firstBuilding].housing ? `+${game.rules.buildings[district - game.rules.firstBuilding].housing} housing, on` : 'On'} a tile picked for you` : `A new ${itemName(district)} rises with it`
return fill('rises', { row, words, hex, other: tiles.length > 1 ? fill('other-tile', { item }) : '' })
}
