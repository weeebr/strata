import { band, era as age, lift, pattern } from './sound-eras.js'
import { nations, orchestra, ostinato, scenes, theme, war } from './sound-score.js'

export const beats = (line) => line.split(' ').reduce((sum, word) => sum + +(word.split(':')[1] ?? 1), 0)

export const written = (lines, t, beat) => {
const events = []
for (const name in lines) {
const inst = name.split('.')[0]
let at = 0, vel = .6, usual = 1, last = null
for (const word of lines[name].split(' ')) {
if (word[0] === '@') vel = +word.slice(1)
else if (word[0] === '%') usual = +word.slice(1)
else {
const [, notes, roll, given, swell] = word.match(/^([^:~^]+)(?:~([\d.]+))?(?::([\d.]+))?(\^)?$/)
const length = +(roll ?? given ?? usual)
const slurs = orchestra[inst].shape && !roll && !notes.includes('+') && notes !== 'r'
let held = null
if (notes !== 'r') for (const pitch of notes.split('+')) {
const midi = pitch === 'x' ? 0 : 12 * (+pitch.slice(-1) + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[pitch[0]] + (pitch[1] === '#' ? 1 : 0)
if (roll) for (let s = 0; s < length * beat; s += .085) events.push([t + at * beat + s + Math.random() * .012, inst, midi, .1, vel * (.25 + .5 * s / length / beat) * (.85 + Math.random() * .3)])
else {
const from = slurs && last && last[2] !== midi ? last[2] : undefined
if (from !== undefined) last[7] = true
events.push(held = [t + at * beat + Math.random() * .012, inst, midi, length * beat, vel, !!swell, from])
}
}
at += length
last = slurs ? held : null
}
}
}
return events.sort((a, b) => a[0] - b[0])
}

export const harmony = (n, total) => {
const bar = total / n.chords.length
return [0, 1].map((voice) => n.chords.map((chord) => `${chord.split(' ')[voice]}:${bar}`).join(' '))
}

export const compose = (kind, { n, count, weights, era, theirs, racing }) => {
const scene = scenes[kind.slice(4)]
if (kind.startsWith('bed ') && scene) return { beat: scene.beat, lines: [scene.lines, ...scene.else ?? []][count % (1 + (scene.else?.length ?? 0))] }
if (kind === 'theme') return theme
if (kind.startsWith('bed leader ')) return compose('growth', { n: nations[+kind.slice(11) % nations.length], count: count % 2, weights, era })
if (kind === 'war') {
const lines = { ...war.lines, ...[
{},
{ brass: 'r', choir: 'r', horns: '@.65 D4:1.5 E4:.5 F4:2 r:4 A#3:1.5 C4:.5 D4:2 r:4 G4:2 F4:2 E4:2 D4:2 r:2 C#4:2 E4:4^', cellos: '@.5 r:16 D3:4 D#3:4 D3:4 C#3:4' },
{ horns: 'r', trumpets: 'r:6 @.55 A4:.5 A4:.5 D5:3 r:6 @.6 A#4:.5 A#4:.5 D#5:3 r:6 @.65 A4:.5 A4:.5 C#5:3', timpani: '@.55 D2 r:7 D2 r:7 A1 r:7 @.7 D2~2' },
{ horns: 'r', violins: '@.4 D5:4^ D#5:4 D5:4^ C#5:4 D5:4^ F5:4 E5:4^ C#5:4' },
][count % 4],
...count % 2 === 0 && { horns: 'r', [n.lead]: `@.7 ${n.motif} ${n.answer}`.replace(/([FC])#/g, '$1') },
...count % 2 === 1 && { [n.lead]: `@.55 ${wander(n, count)} ${wander(n, count + 1)}`.replace(/([FC])#/g, '$1') },
}
const kept = { ...band(era, lines, beats(lines.basses.replace(/@[\d.]+ /g, ''))), [n.lead]: lines[n.lead], 'cellos.5': '@.5 D3+A3:8 D3+A#3:8 D3+A3:8 C#3+A3:8' }
return { beat: war.beat, lines: weights.war > .8 ? kept : { ...kept, choir: 'r', ...count % 2 === 0 && { brass: 'r' } } }
}
const form = count % 4, tier = Math.floor(era / 3)
const phrase = [n.motif, wander(n, count), n.answer, `${n.motif} ${n.answer}`][form]
const total = beats(phrase), bar = total / n.chords.length
const [floor, pad] = harmony(n, total)
if (kind === 'after') return { beat: 2, lines: { basses: `@.18 ${floor}`, cellos: `@.22 ${pad}` } }
if (kind === 'relief') {
const low = Math.min(...n.motif.match(/\d(?=[:+ ]|$)/g))
return { beat: 19 / beats(n.motif), lines: { basses: `@.35 ${floor}`, reed: `@.95 ${n.motif.replace(/([A-G]#?)(\d)/g, (_, name, octave) => name + (+octave - low + 3))}` } }
}
if (kind === 'rivalry') return { beat: .75, lines: {
spicc: `@.4 ${'D2 D2 A2 D2 '.repeat(2)}${'D#2 D#2 A#2 D#2 '.repeat(1)}C#2 C#2 A2 C#2`,
basses: '@.3 D2:8 D#2:4 C#2:4',
muted: count % 2 ? 'r:2 @.55 A3:3^ A#3:1 A3:2 r:2 D#3+A#3:3^ C#3+A3:3' : 'r:4 @.55 D3+F3:4^ D#3+G3:4^ C#3+E3:4',
...count % 3 === 1 && { timpani: 'r:8 @.3 D2~2 r:4 @.45 A1:2' },
...count % 3 === 2 && { cellos: 'r:4 @.35 D3:2 F3:2 D#3:4^ E3:4' },
} }
if (kind === 'race') {
const mine = beats(n.motif), long = mine + beats(theirs.motif), step = long / 4
return { beat: Math.max(.5, .55 - .01 * racing), lines: {
spicc: `@.5 %.5 ${Array.from({ length: Math.ceil(long * 2) }, (_, i) => ['D3', 'E3', 'F3', 'G3', 'A3'][Math.min(4, Math.floor(i / long / 2 * 5))]).join(' ')}`,
basses: `@.4 D2:${step} D#2:${step} F2:${step} G2:${step}`,
choir: `@.3 D3+A3:${step}^ @.4 D#3+A#3:${step}^ @.5 F3+C4:${step}^ @.6 G3+D4:${step}^`,
violins: `@.55 ${n.motif}`,
horns: `r:${mine} @.65 ${theirs.motif}`,
timpani: Array.from({ length: Math.floor(long / 2) }, (_, i) => `@${(.25 + .25 * i / long * 2).toFixed(2)} D2 A2`).join(' '),
} }
}
const beat = n.beat * (kind === 'opening' ? 1.15 : 1)
const harp = n.chords.map((chord) => {
const [low, high] = chord.split(' ')
const tones = [low.replace(/\d/, (o) => +o + 1), ...high.split('+')]
return Array.from({ length: Math.round(bar * 2) }, (_, i) => `${tones[[0, 1, 2, 1][i % 4] % tones.length]}:.5`).join(' ')
}).join(' ')
const rhythm = { [`${n.pulse || 'leather'}.7`]: pattern(n.rhythm.split(' ').map((long, i) => `@${i ? .2 : .34} x:${long}`).join(' '), total, 4) }
if (form === 0) return { beat, lines: {
[n.lead]: `@.6 ${phrase}`,
'cellos.5': `@.26 ${floor}`,
...rhythm,
...tier > 0 && { harp: `@.36 ${harp}` },
...tier > 1 && { 'horns.5': `@.22 ${pad}`, 'basses.5': `@.3 ${floor}` },
} }
if (form === 2) return { beat: beat * 1.15, lines: {
[n.second]: `@.4 ${phrase}`,
'basses.5': `@.24 ${floor}`,
...tier > 0 && { 'cellos.5': `@.22 ${pad}` },
...tier > 1 && { 'violins.5': `@.18 ${lift(pad, 1)}`, harp: `r:${total - 3} %.33 @.3 D4 A4 D5 F#5:2` },
} }
const lead = form === 3 || tier > 1 ? n.lead : n.second
const piece = age(era, { floor, pad, phrase, lead, second: n.second, harp, run: harp.replace(/:\.5/g, ':.25'), total, bar, pulse: n.pulse && { [n.pulse]: Array(Math.floor(total / 2)).fill('@.3 x @.18 x:.5 x:.5').join(' ') }, beat })
const under = {
...rhythm,
'cellos.5': `@.34 ${pad}`,
...!piece.lines.basses && { 'basses.5': `@.3 ${floor}` },
...tier > 0 && { 'horns.5': `r:${bar} @.24 ${pad.split(' ').slice(1).join(' ')}` },
}
const whole = form === 1 ? { ...under, [`${n.lead}.7`]: `r:${bar} @.24 ${phrase}` } : {
...under,
[n.lead]: `@.6 ${phrase}`,
harp: `@.3 ${harp}`,
[`${tier > 0 ? 'violins' : 'oboe'}.6`]: `r:${bar} @.3 ${lift(wander(n, count + 7), tier > 0 ? 1 : 0)}`,
...tier > 0 && { 'violins.5': `@.26 ${lift(pad, 1)}`, timpani: `@.3 ${pattern('D2 r:3 A1 r:3', total, 8)}` },
...tier > 1 && { choir: `@.34 ${pad}`, 'trumpets.5': `r:${total / 2} @.28 ${n.answer}` },
}
return { beat: piece.beat, lines: { ...whole, ...piece.lines } }
}

export const wander = (n, seed) => {
const height = (pitch) => 12 * +pitch.slice(-1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[pitch[0]] + (pitch[1] === '#' ? 1 : 0)
const pool = [...new Set(`${n.motif} ${n.answer}`.match(/[A-G]#?\d/g))].sort((a, b) => height(a) - height(b))
const roll = (sides) => (seed = seed * 48271 % 2147483647) % sides
const bar = beats(n.motif) / n.chords.length
let at = pool.indexOf(n.motif.match(/[A-G]#?\d/)[0])
seed = seed * 7919 + 1
return n.chords.flatMap((chord, i) => {
const held = chord.split(/[ +]/).map((tone) => tone.slice(0, -1)), words = []
for (let left = bar; left > 0;) {
const long = Math.min(left, i === n.chords.length - 1 && left <= 2 ? left : [.5, 1, 1, 1.5, 2][roll(5)])
const near = pool.map((pitch, index) => index).filter((index) => held.includes(pool[index].slice(0, -1))).sort((a, b) => Math.abs(a - at) - Math.abs(b - at))
at = left === bar && near.length ? near[roll(Math.min(2, near.length))] : Math.max(0, Math.min(pool.length - 1, at + [-2, -1, -1, 1, 1, 2][roll(6)]))
if (i === n.chords.length - 1 && long === left) at = pool.findIndex((pitch) => pitch.startsWith('D') && pitch[1] !== '#')
words.push(`${pool[Math.max(0, at)]}:${long}`)
left -= long
}
return words
}).join(' ')
}
