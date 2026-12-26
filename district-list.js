import { fill, game, itemName, yieldNames } from './page.js'

export const builtList = (city) => {
if (!city.built.length && !city.districts) return ''
const own = game.tiles.filter((t) => t?.district && t.city === city.id)
const centre = city.built.filter((b) => !game.rules.buildings[b].district && !own.some((t) => t.built.includes(game.rules.buildings[b].name))).map((b) => itemName(100 + b))
const lines = [`Districts ${city.districts} of ${city.districtRoom}`,
...own.map((t) => `${t.own || t.district}${t.building ? ' (being built)' : t.pillaged ? ' (pillaged)' : ''}${t.built.length ? `: ${t.built.join(', ')}` : ''}`),
centre.length && `City centre: ${centre.join(', ')}`]
return lines.filter(Boolean).map((text) => fill('small', { text })).join('')
}

export const rises = (city, item, row) => {
const [district, hex] = city.plots?.[item] ?? []
if (district === undefined) return row
const { good, great, gives } = game.rules.buildings[district - 100], tiles = city.sites[district] ?? []
const gain = good ? tiles.find(([h]) => h === hex)?.[gives + 1] ?? 0 : 0
const words = gain ? `${itemName(district)} ${gain >= 4 ? great : good}: +${gain} ${yieldNames[gives]}` : district === item ? `${game.rules.buildings[district - 100].housing ? `+${game.rules.buildings[district - 100].housing} housing, on` : 'On'} a tile picked for you` : `A new ${itemName(district)} rises with it`
return fill('rises', { row, words, hex, other: tiles.length > 1 ? fill('other-tile', { item }) : '' })
}
