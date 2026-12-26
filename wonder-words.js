export const wonderWords = (b) => [
b.wonder && b.routes && `+${b.routes} trade route`,
b.prophet && 'brings a Great Prophet',
b.slot && `+${b.slot} military card slot`,
b.econSlot && `+${b.econSlot} economic card slot`,
b.wildSlot && `+${b.wildSlot} wildcard card slot`,
b.hoard && `your treasury grows ${b.hoard}% once, when it is finished`,
b.eurekas && 'brings the eurekas of all Ancient and Classical technologies',
b.allGrowth && `all your cities grow ${b.allGrowth}% faster`,
b.wonderEnvoys && `+${b.wonderEnvoys} envoys for every wonder built in this city, this one too`,
b.sail && `your units move ${b.sail} farther at sea`,
].filter(Boolean)
