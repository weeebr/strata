export const forge = () => {
let seed = 7
const rnd = () => {
seed = seed + 0x6d2b79f5 | 0
let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
t ^= t + Math.imul(t ^ t >>> 7, 61 | t)
return ((t ^ t >>> 14) >>> 0) / 4294967296
}
const spread = () => rnd() * 2 - 1
const sr = 32000, tau = Math.PI * 2
const sine = new Float32Array(2048).map((_, i) => Math.sin(tau * i / 2048))
const filter = (x, type, freq, q, db = 0, rate = sr) => {
const w = tau * Math.min(freq, rate * .45) / rate, cos = Math.cos(w), alpha = Math.sin(w) / 2 / q, a = 10 ** (db / 40)
const [b0, b1, b2, a0, a1, a2] = {
low: [(1 - cos) / 2, 1 - cos, (1 - cos) / 2, 1 + alpha, -2 * cos, 1 - alpha],
high: [(1 + cos) / 2, -1 - cos, (1 + cos) / 2, 1 + alpha, -2 * cos, 1 - alpha],
band: [alpha, 0, -alpha, 1 + alpha, -2 * cos, 1 - alpha],
peak: [1 + alpha * a, -2 * cos, 1 - alpha * a, 1 + alpha / a, -2 * cos, 1 - alpha / a],
}[type]
let x1 = 0, x2 = 0, y1 = 0, y2 = 0
for (let i = 0; i < x.length; i++) {
const v = x[i], y = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
x2 = x1
x1 = v
y2 = y1
y1 = y
x[i] = y
}
return x
}
const noise = (length) => new Float32Array(length).map(spread)
const level = (data, rms, from = 0) => {
let power = 0, peak = 0
for (const x of data) for (let i = from; i < x.length; i++) power += x[i] * x[i] / (x.length - from) / data.length
for (const x of data) for (const v of x) peak = Math.max(peak, Math.abs(v))
const by = Math.min(rms / Math.sqrt(power || 1), .95 / (peak || 1))
for (const x of data) for (let i = 0; i < x.length; i++) x[i] *= by
return data
}
const send = (key, data, rate = sr) => self.postMessage({ key, rate, data }, data.map((x) => x.buffer))

const sections = {
violins: { players: 11, bloom: .09, cut: 1800, wood: 240, cents: 11, vib: 17, slope: (h) => 1 / h, scratch: .05, hiss: 3200, pan: -.42, wide: .5, body: [['peak', 290, 3, 4], ['peak', 480, 3, 3], ['peak', 2600, 1.4, 4], ['low', 7500, .7, 0]] },
cellos: { players: 9, bloom: .1, cut: 800, wood: 110, cents: 9, vib: 13, slope: (h) => 1 / h, scratch: .04, hiss: 1900, pan: .34, wide: .4, body: [['peak', 110, 2, 3], ['peak', 250, 2.5, 4], ['peak', 1400, 1.2, 3], ['low', 5500, .7, 0]] },
basses: { players: 6, cents: 8, vib: 7, slope: (h) => 1 / h ** 1.1, scratch: .03, hiss: 900, pan: .5, wide: .2, mono: true, body: [['peak', 90, 1.6, 4], ['low', 2600, .7, 0]] },
horns: { players: 6, bloom: .09, cut: 500, blat: .2, cents: 7, vib: 4, slope: (h, f) => 1 / h ** .6 / (1 + (h * f / 1100) ** 2), scratch: .012, hiss: 1200, pan: -.22, wide: .3, body: [['peak', 450, 1.6, 5], ['peak', 120, 1, 2]] },
trumpets: { players: 4, bloom: .065, cut: 1100, blat: .4, cents: 7, vib: 7, slope: (h, f) => 1 / h ** .45 / Math.sqrt(1 + (h * f / 2400) ** 4), scratch: .012, hiss: 3500, pan: .18, wide: .3, body: [['peak', 1300, 1.3, 5], ['high', 250, .7, 0]] },
brass: { players: 6, bloom: .1, cut: 450, blat: .45, cents: 8, vib: 3, slope: (h, f) => 1 / h ** .6 / Math.sqrt(1 + (h * f / 1500) ** 4), scratch: .015, hiss: 1000, pan: .44, wide: .35, body: [['peak', 520, 1.2, 5], ['peak', 1500, 2, 2]] },
choir: { players: 14, cents: 17, vib: 28, slope: (h) => 1 / h ** 1.15, scratch: .02, hiss: 2500, pan: 0, wide: .85, body: [] },
flute: { players: 1, cents: 0, vib: 16, slope: (h) => [1, .34, .13, .06, .025][h - 1] ?? 0, scratch: .09, hiss: 2800, pan: -.1, wide: 0, mono: true, body: [] },
oboe: { players: 1, cents: 0, vib: 13, slope: (h, f) => (Math.exp(-(((h * f - 1150) / 650) ** 2)) + .5 * Math.exp(-(((h * f - 2900) / 700) ** 2)) + .12) / h ** .5, scratch: .015, hiss: 3000, pan: .1, wide: 0, mono: true, body: [] },
reed: { players: 1, cents: 0, vib: 7, slope: (h, f) => (h % 2 ? 1 : .12) / h / (1 + (h * f / 2500) ** 2), scratch: .02, hiss: 2000, pan: .05, wide: 0, mono: true, body: [] },
spicc: { players: 9, cents: 10, vib: 0, slope: (h) => 1 / h ** .9, scratch: .09, hiss: 2400, pan: .2, wide: .5, short: true, body: [['peak', 250, 2, 3], ['peak', 2400, 1.3, 4], ['low', 7000, .7, 0]] },
}

const ensemble = (name, midi) => {
const s = sections[name], f = 440 * 2 ** ((midi - 69) / 12), length = Math.round(sr * (s.short ? .7 : 3.4)), channels = s.mono ? 1 : 2
const out = Array.from({ length: channels }, () => new Float32Array(length))
for (let p = 0; p < s.players; p++) {
const table = new Float32Array(2049), soft = s.bloom && new Float32Array(2049)
for (let h = 1; h <= Math.min(700, 13000 / f); h++) {
const amp = s.slope(h, f) * (.7 + rnd() * .6), shift = Math.floor(rnd() * 2048)
if (amp > .0004) for (let i = 0; i < 2048; i++) table[i] += amp * sine[h * i + shift & 2047]
if (h === Math.max(1, Math.round(s.cut / f))) soft.set(table)
}
table[2048] = table[0]
if (soft) soft[2048] = soft[0]
const opens = s.bloom ? sr * s.bloom * (.7 + rnd() * .6) : 0, settled = s.blat ? opens * 4 : opens
const where = Math.max(-1, Math.min(1, s.pan + s.wide * (s.players > 1 ? p / (s.players - 1) * 2 - 1 : 0)))
const gains = s.mono ? [1] : [Math.cos((where + 1) * Math.PI / 4), Math.sin((where + 1) * Math.PI / 4)]
const detune = spread() * s.cents, rate = 4.8 + rnd() * 1.5, turn = rnd() * tau, wander = .13 + rnd() * .3, from = rnd() * tau
const late = s.players > 1 ? Math.floor(rnd() * sr * (s.short ? .016 : .06)) : 0, rise = sr * (s.short ? .012 + rnd() * .012 : .05 + rnd() * .09), depth = s.vib * (.6 + rnd() * .7)
let phase = rnd() * 2048, step = 0, bow = 1
for (let i = late; i < length; i++) {
const t = (i - late) / sr
if (!(i - late & 31)) {
const cents = detune + Math.sin(tau * wander * t + from) * s.cents * .35 + Math.sin(tau * rate * t + turn) * depth * Math.min(1, Math.max(0, t - .22) * 1.8) - (s.players > 1 ? 14 * Math.exp(-t / .06) : 0)
step = f * 2 ** (cents / 1200) * 2048 / sr
if (s.players > 1) bow = 1 + .18 * Math.sin(tau * wander * 2.3 * t + turn * 3)
}
phase = (phase + step) % 2048
const at = phase | 0
let v = table[at] + (table[at + 1] - table[at]) * (phase - at)
const age = i - late
if (age < settled) {
const dull = soft[at] + (soft[at + 1] - soft[at]) * (phase - at)
v = dull + (v - dull) * (age < opens ? (age / opens) ** 2 * (1 + (s.blat ?? 0)) : 1 + s.blat * Math.exp(-(age - opens) / (sr * .09)) * (settled - age) / (settled - opens))
}
v *= bow * Math.min(1, age / rise) * (s.short ? Math.exp(-t / .16) + .1 * Math.exp(-t / .4) : 1)
for (let c = 0; c < channels; c++) out[c][i] += v * gains[c]
}
}
if (name === 'choir') {
for (let c = 0; c < 2; c++) {
const parts = (midi < 55 ? [[600, 6, 1], [1040, 9, .55], [2300, 14, .25], [3000, 16, .12]] : [[800, 7, 1], [1180, 10, .65], [2850, 16, .22], [3800, 18, .1]]).map(([freq, q, gain]) => filter(out[c].slice(), 'band', freq * (1 + c * .015), q).map((v) => v * gain))
for (let i = 0; i < length; i++) out[c][i] = parts[0][i] + parts[1][i] + parts[2][i] + parts[3][i] + out[c][i] * .015
}
}
for (const x of out) for (const [type, freq, q, db] of s.body) filter(x, type, freq, q, db)
if (s.wood) for (let k = 0; k < 18; k++) {
const freq = s.wood * (4500 / s.wood) ** ((k + rnd()) / 18), db = (k % 2 ? -1 : 1) * (5 + rnd() * 5)
for (const x of out) filter(x, 'peak', freq, 22, db)
}
level(out, .16, sr >> 2)
for (const x of out) {
const breath = filter(noise(length), 'band', s.hiss, .8)
for (let i = 0; i < length; i++) x[i] += breath[i] * s.scratch * Math.min(1, i / sr / .02) * (1 + 1.8 * Math.exp(-i / sr / .09)) * (s.short ? Math.exp(-i / sr / .1) : 1)
if (s.short) for (let i = 0; i < 600; i++) x[length - 1 - i] *= i / 600
else {
const start = Math.round(sr * 1.2), fade = Math.round(sr * .5)
for (let i = 0; i < fade; i++) x[length - fade + i] = x[length - fade + i] * Math.cos(i / fade * Math.PI / 2) + x[start - fade + i] * Math.sin(i / fade * Math.PI / 2)
}
}
send(`${name}:${midi}`, out)
}

const harp = (midi) => {
const f = 440 * 2 ** ((midi - 69) / 12), period = sr / f - .5, size = Math.ceil(period) + 2, length = sr * 2.4
const line = filter(noise(size), 'low', 2600, .6), x = new Float32Array(length)
let last = 0
for (let i = 0; i < length; i++) {
const read = (i - period + size * 4) % size, at = read | 0
const v = line[at] + (line[(at + 1) % size] - line[at]) * (read - at)
line[i % size] = (v + last) * .5 * .9985
last = v
x[i] = v * Math.min(1, i / 60) * Math.min(1, (length - i) / 4000)
}
send(`harp:${midi}`, level([filter(x, 'peak', 220, 1, 3)], .09))
}

const struck = (seconds, modes, hiss, channels = 1) => {
const length = Math.round(sr * seconds), out = Array.from({ length: channels }, () => new Float32Array(length))
for (const [freq, amp, decay, rise = .002, drop = 0] of modes) {
const where = rnd(), gains = channels > 1 ? [Math.cos(where * Math.PI / 2), Math.sin(where * Math.PI / 2)] : [1]
let phase = rnd() * 2048
for (let i = 0; i < length; i++) {
const t = i / sr
phase = (phase + freq * (1 + drop * Math.exp(-t / .045)) * 2048 / sr) % 2048
const v = sine[phase | 0] * amp * Math.min(1, t / rise) * Math.exp(-t / decay)
for (let c = 0; c < channels; c++) out[c][i] += v * gains[c]
}
}
for (const [type, freq, q, amp, decay, rise = .001] of hiss) for (const x of out) {
const n = filter(noise(length), type, freq, q)
for (let i = 0; i < length; i++) x[i] += n[i] * amp * Math.min(1, i / sr / rise) * Math.exp(-i / sr / decay)
}
for (const x of out) for (let i = 0; i < 400; i++) x[length - 1 - i] *= i / 400
return out
}

const percussion = {
timpani: () => {
for (const midi of [38, 45]) {
const f = 440 * 2 ** ((midi - 69) / 12)
send(`timpani:${midi}`, level(struck(3, [[f, 1, .95, .003, .04], [f * 1.5, .6, .7, .003, .04], [f * 1.99, .42, .5], [f * 2.44, .26, .36], [f * 2.89, .16, .28], [f * 3.9, .07, .14]], [['low', 900, .7, .9, .022], ['low', 220, .7, .5, .1]]), .14))
}
},
drum: () => {
for (let i = 0; i < 2; i++) send(`drum:${i}`, level(struck(3, [[43 + i * 4, 1, 1, .006, .22], [69 + i * 5, .55, .6, .004, .15], [93 + i * 6, .3, .36, .003, .1], [141 + i * 8, .14, .2]], [['low', 180, .7, 2.2, .22], ['low', 2400, .7, .35, .012]]), .13))
},
taiko: () => {
for (let i = 0; i < 3; i++) send(`taiko:${i}`, level(struck(1.3, [[78 + i * 9, 1, .3, .002, .3], [127 + i * 14, .55, .18, .002, .2], [181 + i * 17, .3, .11], [260 + i * 20, .16, .08]], [['low', 3200, .7, .8, .02], ['band', 420, 1, 1.4, .07]]), .17))
},
snare: () => {
for (let i = 0; i < 2; i++) send(`snare:${i}`, level(struck(.6, [[188 + i * 11, .5, .07], [330 + i * 17, .3, .05]], [['band', 3800, .6, 2, .11], ['high', 1500, .7, .6, .06]]), .12))
},
cymbal: () => send('cymbal:0', level(struck(4.5, Array.from({ length: 90 }, () => [700 + rnd() ** 1.4 * 9000, .03 + rnd() * .07, .5 + rnd() * 1.1]), [['high', 4200, .7, .9, .9], ['band', 7000, .7, .8, .35]], 2), .1)),
swell: () => {
const out = struck(4.6, Array.from({ length: 80 }, () => [600 + rnd() ** 1.4 * 8000, .03 + rnd() * .06, 30]), [['high', 3500, .7, .8, 30]], 2)
for (const x of out) for (let i = 0; i < x.length; i++) x[i] *= i / sr < 2.7 ? (i / sr / 2.7) ** 2.6 : Math.exp(-(i / sr - 2.7) / .45)
send('swell:0', level(out, .09))
},
tamtam: () => send('tamtam:0', level(struck(5.2, Array.from({ length: 110 }, () => {
const freq = 55 * 2 ** (rnd() ** 1.3 * 5.5)
return [freq, (.4 + rnd()) / Math.sqrt(freq / 55) * .12, 1.2 + rnd() * 2.6 * Math.min(1, 300 / freq), .004 + freq / 2600 * rnd() * 1.4]
}), [['low', 300, .7, .8, .3]], 2), .11)),
}

const touches = () => {
for (let i = 0; i < 3; i++) {
send(`arrow:${i}`, level(struck(.5, [], [['band', 1700 + i * 500, 3, 1, .1, .14], ['high', 4800, .7, .3, .06, .12]]), .07))
send(`shot:${i}`, level(struck(.7, [[92 + i * 13, 1, .07, .001, .9]], [['low', 5200 - i * 700, .7, 2.6, .022], ['low', 900, .7, 1.2, .13]]), .11))
}
for (let i = 0; i < 2; i++) {
send(`boom:${i}`, level(struck(2.2, [[47 + i * 5, 1, .45, .003, .5], [73 + i * 7, .5, .3, .003, .3]], [['low', 2600, .7, 1.6, .035], ['low', 320, .7, 2.6, .4]]), .14))
send(`rumble:${i}`, level(struck(1.1, [[52 + i * 4, .5, .5, .08], [83 + i * 6, .35, .4, .08]], [['low', 210, .7, 2.4, .4, .12], ['band', 1300, 4, .25, .3, .1]]), .12))
}
for (let i = 0; i < 4; i++) {
send(`hoof:${i}`, level(struck(.2, [[150 + i * 19, 1, .028, .001, .5], [410 + i * 31, .4, .012, .001]], [['low', 1500 + i * 200, .7, 1.4, .009]]), .11))
const up = 1 + i * .09
send(`wood:${i}`, level(struck(.16, [[640 * up, 1, .022, .001], [1530 * up, .5, .012, .001], [2710 * up, .2, .006, .001]], [['band', 2400 * up, 1.4, .8, .004]]), .1))
send(`paper:${i}`, level(struck(.14, [], [['band', 2600 + i * 500, .9, 1, .025, .012], ['high', 5200, .7, .35, .018, .03]]), .07))
send(`leather:${i}`, level(struck(.24, [[96 * up, .7, .05, .004, .4], [168 * up, .3, .03]], [['low', 620 * up, .8, 2, .032, .004], ['band', 1900, 1, .3, .012]]), .12))
send(`metal:${i}`, level(struck(.55, [[1870, 1, .11], [2740, .7, .14], [3910, .55, .09], [5230, .35, .07], [6640, .25, .05]].map(([freq, amp, decay]) => [freq * up * (1 + spread() * .03), amp, decay, .001]), [['high', 3000, .7, .5, .008]]), .07))
}
}

const creatures = () => {
for (let i = 0; i < 8; i++) {
const x = new Float32Array(sr), base = 2000 + rnd() * 1800, trill = 18 + rnd() * 30
let at = .03, phase = 0
for (let n = 2 + Math.floor(rnd() * 4); n > 0 && at < .78; n--) {
const long = .05 + rnd() * .13, bend = spread() * .35, pitch = base * (.85 + rnd() * .35)
for (let k = 0; k < long * sr; k++) {
const u = k / long / sr
phase += tau * pitch * (1 + bend * (u - .5) + .07 * Math.sin(tau * trill * k / sr)) / sr
x[Math.floor(at * sr) + k] += (Math.sin(phase) + .22 * Math.sin(2 * phase)) * Math.sin(Math.PI * u) ** 1.6 * (.6 + .4 * Math.sin(tau * trill * k / sr))
}
at += long + .03 + rnd() * .12
}
send(`bird:${i}`, level([x], .09))
}
for (let i = 0; i < 6; i++) {
const x = new Float32Array(Math.round(sr * 1.4)), pitch = 105 + rnd() * 120
let at = .02, phase = 0
while (at < 1.15) {
const long = .08 + rnd() * .16, rise = spread() * .18
const voiced = new Float32Array(Math.round(long * sr)).map((_, k) => {
phase += tau * pitch * (1 + rise * (k / long / sr - .5) + spread() * .02) / sr
return (Math.sin(phase) + .6 * Math.sin(2 * phase) + .45 * Math.sin(3 * phase) + .3 * Math.sin(5 * phase) + spread() * .25) * Math.sin(Math.PI * k / long / sr)
})
const first = filter(voiced.slice(), 'band', 320 + rnd() * 480, 4), second = filter(voiced, 'band', 900 + rnd() * 1300, 6)
for (let k = 0; k < first.length && Math.round(at * sr) + k < x.length; k++) x[Math.round(at * sr) + k] += first[k] + second[k] * .5
at += long * (.8 + rnd() * .5) + (rnd() < .15 ? .2 : 0)
}
send(`murmur:${i}`, level([filter(x, 'low', 1900, .7)], .07))
}
for (let i = 0; i < 4; i++) {
const x = new Float32Array(Math.round(sr * 1.6)), base = 1250 + rnd() * 450
let at = .02, phase = 0
for (let n = 2 + Math.floor(rnd() * 3); n > 0 && at < 1.2; n--) {
const long = .18 + rnd() * .2
for (let k = 0; k < long * sr; k++) {
const u = k / long / sr
phase += tau * base * (1 + .28 * Math.sin(Math.PI * Math.min(1, u * 2.2)) - .3 * u) / sr
x[Math.round(at * sr) + k] += (Math.sin(phase) + .5 * Math.sin(2 * phase) + .2 * Math.sin(3 * phase) + spread() * .12) * Math.sin(Math.PI * u) ** .7 * (1 - u * .4)
}
at += long + .04 + rnd() * .1
}
send(`gull:${i}`, level([x], .08))
}
for (let i = 0; i < 4; i++) {
const x = new Float32Array(Math.round(sr * 1.5)), base = 480 + rnd() * 140
let at = .02, phase = 0
for (let n = 2 + Math.floor(rnd() * 2); n > 0 && at < 1.1; n--) {
const long = .16 + rnd() * .12
for (let k = 0; k < long * sr; k++) {
const u = k / long / sr
phase += tau * base * (1.08 - .2 * u + .02 * spread()) / sr
x[Math.round(at * sr) + k] += (2 * (phase / tau % 1) - 1 + spread() * .7) * Math.sin(Math.PI * u) ** .5 * (.6 + .4 * Math.sin(tau * 34 * k / sr) ** 2)
}
at += long + .12 + rnd() * .12
}
send(`crow:${i}`, level([filter(filter(x, 'band', 1150, 1.6), 'low', 2600, .7)], .07))
}
for (let i = 0; i < 2; i++) {
const x = filter(noise(sr * .6), 'band', 4400 + i * 500, 22)
for (let k = 0; k < x.length; k++) x[k] *= Math.max(0, Math.sin(tau * (17 + i * 3) * k / sr)) ** 3 * Math.sin(Math.PI * k / x.length)
send(`cricket:${i}`, level([x], .1))
}
for (const name of ['pink', 'brown']) {
const size = sr * 3, fade = sr / 4
const out = [0, 1].map(() => {
const raw = noise(size + fade)
let a = 0, b = 0, c = 0
for (let i = 0; i < raw.length; i++) {
const white = raw[i]
if (name === 'brown') raw[i] = a = (a + white * .02) / 1.02
else {
a = .99765 * a + white * .099
b = .963 * b + white * .2965
c = .57 * c + white * 1.0527
raw[i] = a + b + c + white * .1848
}
}
for (let i = 0; i < fade; i++) raw[i] = raw[i] * Math.sin(i / fade * Math.PI / 2) + raw[size + i] * Math.cos(i / fade * Math.PI / 2)
return filter(raw.slice(0, size), 'high', 40, .7)
})
send(name, level(out, .16))
}
}

const air = (seconds, from, to, q, shape) => {
const length = Math.round(sr * seconds), x = new Float32Array(length)
let low = 0, band = 0
for (let i = 0; i < length; i++) {
const u = i / length, f = 2 * Math.sin(Math.PI * from * (to / from) ** u / sr)
low += f * band
band += f * (spread() - low - band / q)
x[i] = band * shape(u)
}
return x
}

const effects = () => {
const rising = (u) => u * u * Math.min(1, (1 - u) * 8), flying = (u) => Math.min(1, u * 6, (1 - u) * 5) * (.35 + .65 * u)
const knock = (seconds, modes, hiss = []) => struck(seconds, modes, hiss)[0]
const make = (name, seconds, peak, parts) => {
const fought = /^(hit|wind|step|end):/.test(name), struckHere = name.startsWith('hit:'), long = struckHere ? seconds + .22 : seconds
for (let v = 0; v < (fought ? 5 : 3); v++) {
const x = new Float32Array(Math.round(sr * long)), k = fought ? .9 + v * .05 : 1 + v * .07
const tail = struckHere ? [
[knock(.22, [[54 * k, 1, .07, .004, .9]], [['low', 260, .7, 1.4, .05]]), 0, /arrow|gun|air/.test(name) ? .1 : .38],
...Array.from({ length: 4 + Math.floor(rnd() * 4) }, () => {
const at = .03 + rnd() ** 1.4 * (long - .1)
return [knock(.06, [[(600 + rnd() * 2400) * k, .5, .008]], [['band', 1500 + rnd() * 3500, 2, 1.4, .006]]), at, .24 * (1 - at / long)]
}),
] : []
for (const [part, at, gain] of [...parts(k), ...tail]) {
const from = Math.round(sr * at)
let top = 0
for (const value of part) top = Math.max(top, Math.abs(value))
for (let i = 0; i < part.length && from + i < x.length; i++) x[from + i] += part[i] * gain / (top || 1)
}
let top = 0
for (const value of x) top = Math.max(top, Math.abs(value))
for (let i = 0; i < x.length; i++) x[i] *= peak / (top || 1) * Math.min(1, (x.length - i) / 160)
send(`${name}:${v}`, [x])
}
}
const thud = (k, low = 95) => knock(.2, [[low * k, 1, .05, .001, .7], [low * 1.8 * k, .4, .03]], [['low', 700 * k, .7, 1.5, .025]])
const clang = (k, decay = .07) => knock(.3, [[1230 * k, 1, decay], [1975 * k, .8, decay * .8], [3160 * k, .6, decay * .6], [4420 * k, .4, decay * .4]], [['high', 2500, .7, 1.2, .008]])
const crack = (k) => knock(.12, [[520 * k, .8, .016], [1180 * k, .5, .009]], [['band', 2100 * k, 1.2, 2, .012]])
const hooves = (k) => knock(.14, [[150 * k, 1, .028, .001, .5], [410 * k, .4, .012]], [['low', 1600 * k, .7, 1.4, .01]])
const whistle = (k, from, to) => air(.21, from * k, to * k, 9, flying)
const bang = (k, seconds, low) => knock(seconds, [[52 * k, 1, seconds / 5, .002, .8], [88 * k, .5, seconds / 7, .002, .4]], [['low', 3800 * k, .7, 2.4, .02], ['low', low, .7, 3, seconds / 4]])

make('wind:blade', .22, .34, (k) => [[air(.21, 500 * k, 2900 * k, 2.2, rising), 0, 1], [knock(.1, [], [['band', 700 * k, 3, 1, .03, .015]]), 0, .35]])
make('wind:spear', .22, .34, (k) => [[air(.21, 260 * k, 950 * k, 1.6, rising), 0, 1], [crack(k * .6), 0, .4]])
make('wind:hoof', .24, .5, (k) => [0, .06, .11, .152, .186].map((at, i) => [hooves(k * (1 + .04 * i)), at, .35 + i * .13]))
make('wind:arrow', .24, .42, (k) => [[knock(.16, [[138 * k, 1, .035, .001, .35], [277 * k, .7, .028], [815 * k, .25, .012]], [['band', 3000, 1, .8, .006]]), 0, 1], [whistle(k, 4200, 2300), .025, .55]])
make('wind:gun', .5, .8, (k) => [[knock(.45, [[110 * k, .8, .05, .001, 1.2]], [['low', 5200 * k, .7, 3, .018], ['low', 900, .7, 1.4, .09]]), 0, 1]])
make('wind:stone', .26, .55, (k) => [[crack(k * .5), 0, .8], [thud(k, 120), .025, 1], [air(.21, 180 * k, 520 * k, 1.4, flying), .04, .75]])
make('wind:cannon', .6, .9, (k) => [[bang(k * 1.2, .55, 500), 0, 1], [whistle(k, 1900, 800), .04, .2]])

make('hit:blade', .34, .85, (k) => [[clang(k), 0, .8], [thud(k), 0, .85], [crack(k), .004, .5]])
make('hit:spear', .24, .85, (k) => [[crack(k * .8), 0, 1], [thud(k * .9), 0, .65], [clang(k * .7, .025), .006, .3]])
make('hit:hoof', .34, .9, (k) => [[thud(k, 70), 0, 1], [crack(k * .7), 0, .7], [clang(k * .9, .04), .012, .45], [hooves(k), .05, .5], [hooves(k * .9), .1, .3]])
make('hit:arrow', .16, .7, (k) => [[knock(.1, [[310 * k, 1, .018, .001, .3], [940 * k, .4, .008]], [['band', 1500 * k, .9, 1.6, .014]]), 0, 1], [thud(k, 130), 0, .45], [air(.1, 1900 * k, 900, 6, (u) => Math.sin(u * 40) ** 2 * (1 - u)), .01, .25]])
make('hit:gun', .2, .72, (k) => [[thud(k, 130), 0, .65], [knock(.14, [], [['band', 2300 * k, .8, 2, .02]]), 0, 1]])
make('hit:stone', .6, .9, (k) => [[bang(k, .5, 420), 0, 1], ...[.05, .09, .15, .22, .31].map((at, i) => [crack(k * (.5 + rnd() * .7)), at, .55 - i * .08])])
make('hit:cannon', .9, .92, (k) => [[bang(k, .85, 700), 0, 1], [knock(.7, [], [['band', 1300 * k, .6, 1, .18, .03]]), .03, .35]])

const engine = (seconds, pitch, blades) => {
const x = new Float32Array(Math.round(sr * seconds)), rush = air(seconds, 500, 900, 1.2, () => 1)
let phase = 0
for (let i = 0; i < x.length; i++) {
const u = i / x.length
phase += tau * pitch * (1.08 - .16 / (1 + Math.exp((.5 - u) * 12))) / sr
let tone = 0
for (let h = 1; h < 8; h++) tone += Math.sin(phase * h) / h
x[i] = (tone * (.65 + .35 * Math.sin(phase / blades)) + rush[i] * .5) * Math.sin(Math.PI * u) ** .8
}
return x
}
const roar = (k, seconds) => air(seconds, 380 * k, 1500 * k, 1.1, (u) => Math.sin(Math.PI * u) ** 1.4)
const burst = (k) => [0, .05, .1, .15, .2, .25].map((at) => [knock(.08, [[170 * k, .7, .012]], [['band', 1900 * k, .9, 2, .009]]), at, .8])
make('fly:prop', .9, .6, (k) => [[engine(.9, 96 * k, 3), 0, 1]])
make('fly:jet', .9, .6, (k) => [[roar(k, .9), 0, 1], [air(.9, 3400 * k, 2100 * k, 14, (u) => Math.sin(Math.PI * u) ** 2), 0, .25]])
make('wind:air', .55, .55, (k) => [[engine(.55, 118 * k, 3), 0, 1]])
make('hit:air', .42, .85, (k) => [...burst(k), [thud(k, 110), .27, .6]])
make('wind:bombs', .55, .55, (k) => [[engine(.55, 84 * k, 4), 0, 1], [air(.4, 2600 * k, 900 * k, 24, flying), .12, .45]])
make('hit:bombs', 1, .92, (k) => [[bang(k, .55, 520), 0, 1], [bang(k * .85, .55, 420), .13, .85], [bang(k * 1.15, .6, 480), .29, .75]])

make('end:kill', .5, .72, (k) => [[thud(k, 68), .02, 1], [clang(k * 1.15, .035), .09, .55], [clang(k * .87, .03), .17, .4], [crack(k), .2, .3], [knock(.2, [], [['low', 600 * k, .7, 2, .06, .03]]), .06, .5]])
make('end:loss', .55, .7, (k) => [[thud(k, 55), 0, 1], [knock(.45, [[61 * k, 1, .16, .02, .4], [183 * k, .5, .12, .02, .3], [305 * k, .25, .09, .02, .25]], [['low', 260, .7, 2, .12, .05]]), .09, .8], [knock(.2, [], [['low', 900 * k, .7, 2, .07, .03]]), .2, .45]])
make('end:stand', .34, .6, (k) => [[knock(.14, [[215 * k, 1, .03, .001, .2], [455 * k, .5, .016]], [['low', 1400, .7, 1, .01]]), 0, 1], [knock(.14, [[186 * k, 1, .03, .001, .2], [398 * k, .5, .016]], [['low', 1200, .7, 1, .01]]), .15, .8]])

make('end:foot', .5, .66, (k) => [[thud(k, 92), 0, .8], [knock(.12, [], [['band', 1400 * k, 1, 1.5, .03]]), .09, .55], [clang(k * 1.45, .02), .2, .4], [thud(k, 60), .24, .7]])
make('end:horse', .8, .74, (k) => [[air(.42, 2100 * k, 650 * k, 11, (u) => Math.sin(Math.PI * u) * (.55 + .45 * Math.sin(u * 64))), 0, .9], [hooves(k), .2, .7], [hooves(k * .8), .34, .65], [thud(k, 46), .46, 1]])
make('end:wheels', .7, .72, (k) => [[crack(k), 0, 1], [crack(k * .66), .08, .85], [knock(.3, [[190 * k, 1, .05], [415 * k, .6, .03]], [['low', 1800, .7, 1.4, .05]]), .06, .8], [crack(k * 1.3), .19, .5], [thud(k, 74), .3, .75]])
make('end:tank', .9, .8, (k) => [[bang(k, .55, 380), 0, 1], [clang(k * .52, .13), .1, .75], [clang(k * .71, .08), .27, .5], [air(.55, 3200 * k, 900 * k, 2, (u) => (1 - u) ** 2), .24, .4]])
make('end:air', 1.1, .8, (k) => [[air(.55, 1700 * k, 280 * k, 16, (u) => Math.min(1, u * 5) * (.4 + .6 * u)), 0, .9], [bang(k * 1.1, .5, 440), .55, 1], [clang(k * .8, .05), .7, .35]])
make('step:grass', .09, .5, (k) => [[knock(.08, [[105 * k, .5, .016, .002]], [['band', 850 * k, .8, 2, .022, .006]]), 0, 1]])
make('step:sand', .11, .42, (k) => [[knock(.1, [], [['band', 2400 * k, .7, 2, .028, .018]]), 0, 1]])
make('step:stone', .08, .5, (k) => [[knock(.07, [[330 * k, .5, .009], [1650 * k, .25, .006]], [['band', 1900 * k, 1.2, 2, .008]]), 0, 1]])
make('step:water', .16, .48, (k) => [[air(.15, 600 * k, 2100 * k, 3, (u) => Math.min(1, u * 12) * (1 - u) ** 2), 0, 1], [knock(.09, [[420 * k, .5, .02, .002, -.4]]), .025, .35]])
make('step:hoof', .1, .55, (k) => [[hooves(k), 0, 1]])
make('step:wheels', .16, .46, (k) => [[knock(.15, [[88 * k, 1, .05, .01], [590 * k, .2, .02]], [['low', 320, .7, 2, .06, .02]]), 0, 1], [crack(k * .55), .05, .3]])
make('step:tank', .16, .55, (k) => [[knock(.15, [[47 * k, 1, .07, .012]], [['low', 240, .7, 2, .07, .02]]), 0, 1], [clang(k * .55, .018), .02, .25], [clang(k * .62, .014), .08, .18]])
make('step:rotor', .14, .5, (k) => [[knock(.11, [[58 * k, 1, .032, .006]], [['low', 380, .7, 2, .035, .008]]), 0, 1], [air(.12, 240 * k, 820 * k, 1.4, flying), .01, .55]])

const slide = (from, to) => air(.09, from, to, 1.3, (u) => Math.sin(Math.PI * u) ** 1.5)
const tap = (k, f) => knock(.07, [[f * k, 1, .013], [f * 2.4 * k, .4, .007]], [['band', f * 3.6 * k, 1.4, .7, .004]])
const chink = (k) => knock(.08, [[2350 * k, 1, .022], [3720 * k, .6, .016], [5400 * k, .3, .01]], [['high', 3500, .7, .5, .004]])
const cloth = (seconds, from, to) => air(seconds, from, to, .9, (u) => Math.sin(Math.PI * u) * (.55 + .45 * Math.sin(u * 34)))
make('act:found', .55, .55, (k) => [[tap(k, 250), 0, .8], [tap(k, 265), .11, .85], [tap(k, 205), .22, 1], [thud(k, 90), .22, .7], [cloth(.3, 500 * k, 1900 * k), .22, .45]])
make('act:taken', .7, .62, (k) => [[cloth(.22, 2400 * k, 500), 0, .55], [thud(k, 75), .2, 1], [crack(k * .6), .2, .5], [cloth(.34, 450 * k, 2200 * k), .3, .65], [tap(k, 300), .6, .5]])
make('ui:select', .11, .34, (k) => [[knock(.1, [[640 * k, 1, .022], [1530 * k, .5, .012], [2710 * k, .2, .006]], [['band', 2400 * k, 1.4, .8, .004]]), 0, 1]])
make('ui:button', .1, .3, (k) => [[knock(.09, [], [['band', 2600 * k, .9, 1, .025, .012], ['high', 5200, .7, .35, .018, .03]]), 0, 1], [tap(k, 640), .004, .25]])
make('ui:open', .11, .34, (k) => [[slide(1100 * k, 3600 * k), 0, 1], [tap(k, 520), .065, .5]])
make('ui:close', .1, .3, (k) => [[slide(3200 * k, 900 * k), 0, 1], [tap(k, 340), .05, .55]])
make('ui:order', .11, .45, (k) => [[tap(k, 170), 0, 1], [slide(1800, 1200), 0, .3], [chink(k), .038, .4]])
make('ui:refuse', .11, .42, (k) => [[tap(k, 262), 0, 1], [tap(k, 220), .052, .95]])
make('ui:done', .1, .3, (k) => [[tap(k, 760), 0, 1], [chink(k * 1.1), .022, .3]])
make('ui:end turn', .11, .52, (k) => [[tap(k, 230), 0, 1], [thud(k, 115), 0, .7], [slide(2400, 1100), .015, .3]])
make('ui:next turn', .11, .4, (k) => [[slide(1400 * k, 3000 * k), 0, .6], [tap(k, 640), .02, .8], [chink(k * .8), .055, .5]])
make('ui:card', .11, .45, (k) => [[slide(4200 * k, 1500 * k), 0, .7], [knock(.07, [[190 * k, 1, .014]], [['band', 2100 * k, .9, 1.6, .006]]), .045, 1], [tap(k, 420), .05, .3]])
make('ui:culture', .5, .3, (k) => [[slide(900 * k, 2600 * k), 0, .7], [tap(k, 392), .05, .5], [tap(k, 588), .14, .4], [chink(k * .7), .22, .18]])
make('ui:council', .5, .3, (k) => [[thud(k, 98), 0, .7], [tap(k, 294), .09, .5], [tap(k, 440), .2, .4], [slide(2200 * k, 1200 * k), .02, .25]])
make('ui:card out', .11, .34, (k) => [[slide(1500 * k, 4400 * k), 0, .7], [tap(k, 330), .012, .45], [knock(.05, [], [['band', 3200 * k, 1.2, 1, .004]]), .055, .35]])
make('ui:built', .11, .48, (k) => [[tap(k, 410), 0, .8], [tap(k, 480), .045, 1], [chink(k * .9), .06, .35]])
make('ui:patrol', .7, .34, (k) => [[engine(.7, 92 * k, 3), 0, 1], [knock(.06, [[880 * k, 1, .012]]), 0, .3]])
make('ui:muster', .34, .5, (k) => [[thud(k, 92), 0, 1], [cloth(.08, 900 * k, 2200 * k), .03, .35], [thud(k * 1.1, 92), .13, .85], [chink(k * .75), .14, .4], [clang(k * .9, .02), .2, .22]])
make('ui:skip', .2, .3, (k) => [[cloth(.18, 2600 * k, 700 * k), 0, 1], [tap(k, 210), .12, .4]])
make('ui:assign', .16, .38, (k) => [[tap(k, 560), 0, .8], [slide(1500 * k, 2600 * k), .02, .25], [tap(k, 470), .07, 1], [knock(.05, [], [['band', 3000 * k, 1.2, 1, .004]]), .072, .3]])
make('ui:queue', .2, .36, (k) => [[cloth(.07, 3200 * k, 1800 * k), 0, .55], [tap(k, 330), .045, .9], [cloth(.07, 2800 * k, 1600 * k), .08, .5], [tap(k, 392), .125, .8]])
make('ui:study', .7, .3, (k) => [[cloth(.12, 3600 * k, 4800 * k), 0, .45], [cloth(.09, 4400 * k, 3000 * k), .13, .35], [knock(.45, [[1174 * k, 1, .16], [1760 * k, .55, .12], [2637 * k, .25, .07], [3520 * k, .12, .05]]), .2, .8]])
make('ui:rail', .5, .55, (k) => [[clang(k * .55, .05), 0, 1], [thud(k, 120), 0, .5], [clang(k * .53, .06), .17, .9], [thud(k * .9, 110), .17, .5], [clang(k * .8, .03), .34, .5]])
make('ui:rename', .42, .26, (k) => [[air(.13, 3200 * k, 4600 * k, 2, (u) => Math.sin(Math.PI * u) * (.5 + .5 * Math.sin(u * 40) ** 2)), 0, 1], [air(.09, 4400 * k, 2800 * k, 2, (u) => Math.sin(Math.PI * u)), .15, .7], [air(.14, 2600 * k, 5200 * k, 2, (u) => Math.sin(Math.PI * u) ** 2), .27, .9]])
make('ui:pin', .22, .5, (k) => [[knock(.08, [[1900 * k, .5, .008]], [['band', 3300 * k, 1.2, 1, .004]]), 0, .6], [knock(.16, [[196 * k, 1, .03, .001, .2], [520 * k, .5, .016]], [['low', 1400, .7, 1, .01]]), .05, 1]])
make('ui:dark card', .9, .42, (k) => [[cloth(.22, 1500 * k, 420), 0, .5], [knock(.8, [[98 * k, 1, .28, .004], [233 * k, .55, .22], [277 * k, .4, .18], [415 * k, .2, .12]]), .1, 1]])
}

const hall = (rate) => {
const length = Math.round(rate * 1.9), x = new Float32Array(length)
let soft = 0, energy = 0
for (let i = Math.round(rate * .028); i < length; i++) {
const t = i / rate, open = .08 + .55 * Math.exp(-t / .55)
soft += (spread() - soft) * open
x[i] = soft / Math.sqrt(open) * Math.min(1, (t - .028) / .06) * Math.exp(-t * 6.9 / 2) * Math.min(1, (1.9 - t) * 4)
}
for (let n = 0; n < 16; n++) x[Math.round(rate * (.009 + rnd() * .085))] += spread() * 3.2 * (1 - n / 22)
for (const v of x) energy += v * v
for (let i = 0; i < length; i++) x[i] /= Math.sqrt(energy)
send('hall', [x], rate)
}

self.onmessage = async (e) => {
const zones = e.data.zones
const section = (name) => zones[name].map((midi) => () => ensemble(name, midi))
const jobs = [
() => hall(e.data.rate),
...section('cellos'),
effects,
...section('violins'),
...zones.harp.map((midi) => () => harp(midi)),
touches,
...section('horns'),
percussion.timpani,
percussion.taiko,
percussion.drum,
...section('basses'),
...section('reed'),
...section('flute'),
...section('oboe'),
...section('trumpets'),
...section('choir'),
...section('brass'),
percussion.tamtam,
percussion.swell,
...section('spicc'),
percussion.snare,
percussion.cymbal,
creatures,
]
for (const job of jobs) {
job()
await new Promise((next) => setTimeout(next, 4))
}
self.postMessage({ done: true })
}
}

