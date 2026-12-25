const apron = [[.72, .2], [-.72, .2], [.46, .6], [-.46, .6], [.76, -.22], [-.76, -.22], [0, .72]]

export const offsetOnHex = (u, units, types, town) => {
  const { class: kind } = types[u.type], civil = kind === 'civil'
  if (town && kind === 'air') return apron[units.filter((o) => o.hex === u.hex && types[o.type].class === 'air' && o.id < u.id).length % apron.length]
  if (town) return civil ? [-.26, .26] : [.03, .4]
  const shared = units.some((o) => o.hex === u.hex && (types[o.type].class === 'civil') !== civil)
  return civil ? [shared ? .24 : 0, .3] : [shared ? -.22 : 0, shared ? -.2 : 0]
}
