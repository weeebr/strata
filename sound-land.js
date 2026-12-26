import { beds } from './sound-score.js'

export const createLand = (kit) => {
const { weights, running, buffers, note } = kit

const critters = {
bird: [() => Math.max(weights.forest, .45 * (1 - Math.max(weights.sea, weights.desert))) * (1 - weights.height * .6) * (1 - weights.cold * .7), (t, w) => {
note([t, 'bird', 0, 0, w * (.3 + Math.random() * .7)], kit.land)
return .9 + Math.random() * 4 / w
}],
murmur: [() => weights.city * (1 - weights.height) ** 2 * (kit.era < 6 ? 1 : .6), (t, w) => {
note([t, 'murmur', 0, 0, w * (.25 + Math.random() * .4)], kit.land)
return .5 + Math.random() * 1.6 / w
}],
gull: [() => weights.sea * (1 - weights.height * .6), (t, w) => {
note([t, 'gull', 0, 0, w * (.3 + Math.random() * .5)], kit.land)
return 4 + Math.random() * 7 / w
}],
crow: [() => Math.max(weights.cold, weights.height), (t, w) => {
note([t, 'crow', 0, 0, w * (.3 + Math.random() * .5)], kit.land)
return 5 + Math.random() * 8 / w
}],
cricket: [() => Math.max(weights.desert, weights.forest * .5) * (1 - weights.height * .7), (t, w) => {
note([t, 'cricket', 0, 0, w], kit.land)
return .7 + Math.random() * 2
}],
hammer: [() => weights.city * (1 - weights.height * .5), (t, w) => [
() => {
const tool = Math.random() < .6 ? 'wood' : 'metal', strikes = 2 + Math.floor(Math.random() * 3)
for (let i = 0; i < strikes; i++) note([t + i * .44, tool, 0, 0, w * .3], kit.land)
return 2.5 + Math.random() * 5 / w
},
() => {
const strikes = 2 + Math.floor(Math.random() * 3)
if (Math.random() < .4) for (let i = 0; i < strikes; i++) note([t + i * .9, 'harp', 79, 2.5, w * .22], kit.land)
else for (let i = 0; i < strikes; i++) note([t + i * .3, 'wood', 0, 0, w * .22], kit.land)
return 3 + Math.random() * 5 / w
},
() => {
if (Math.random() < .3) {
note([t, 'flute', 81, .9, w * .16], kit.land)
note([t, 'flute', 76, .9, w * .12], kit.land)
return 6 + Math.random() * 8 / w
}
for (let i = 0; i < 6; i++) note([t + i * .32, 'leather', 0, 0, w * (i % 2 ? .18 : .3)], kit.land)
return 3 + Math.random() * 5 / w
},
() => {
note([t, 'rumble', 0, 0, w * .2], kit.land)
if (Math.random() < .35) for (let i = 0; i < 3; i++) note([t + .5 + i * .18, 'metal', 0, 0, w * .12], kit.land)
return 2.5 + Math.random() * 4 / w
},
][Math.min(3, kit.era >> 1)]()],
}

const layer = () => {
const t = kit.ctx.currentTime
const wanted = { surf: weights.sea, wind: Math.max(weights.cold, weights.desert * .7, weights.height, weights.forest * .5, .3), town: weights.city * (1 - weights.height * .6), river: weights.river * (1 - weights.height * .7) }
for (const name in beds) {
const spec = beds[name], w = Math.min(1, wanted[name]), buffer = buffers.get(spec.noise)
let node = running[name]
if (!node) {
if (w < .03 || !buffer) continue
const source = kit.ctx.createBufferSource(), tone = kit.ctx.createBiquadFilter(), sway = kit.ctx.createGain(), gain = kit.ctx.createGain()
source.buffer = buffer
source.loop = true
source.playbackRate.value = spec.rate
tone.type = spec.type
tone.frequency.value = spec.freq
tone.Q.value = spec.q
gain.gain.value = 0
source.connect(tone).connect(sway).connect(gain).connect(kit.land.dry)
source.start(t, Math.random() * 2)
node = running[name] = { source, tone, sway, gain, quiet: 0, next: t }
}
if (t >= node.next) {
const force = Math.random() ** 1.5, [low, high] = spec.sway, rise = spec.rise[0] + Math.random() * spec.rise[1]
node.sway.gain.setTargetAtTime(low + (high - low) * (.3 + .7 * force), t, rise / 3)
node.sway.gain.setTargetAtTime(low, t + rise, spec.fall)
node.tone.frequency.setTargetAtTime(spec.freq * (1 + spec.bend * force), t, rise / 2)
node.tone.frequency.setTargetAtTime(spec.freq, t + rise, spec.fall)
node.next = t + Math.max(rise + .1, spec.every[0] + Math.random() * spec.every[1])
}
node.gain.gain.setTargetAtTime(w * spec.level, t, 1.1)
if (w >= .03) node.quiet = 0
else if (!node.quiet) node.quiet = t + 6
else if (t > node.quiet) {
node.source.stop()
node.gain.disconnect()
delete running[name]
}
}
}

return { critters, layer }
}
