import { era as age, lift, pattern } from './sound-eras.js'
import { nations, orchestra, scenes, theme, war } from './sound-score.js'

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
const [color, held] = [
['reed', 'D3:8 C3:8 A#2:8 A2:8'], ['horns', 'r:8 A3:8 r:8 E3:8'], ['choir', 'D3+A3:16 A#2+F3:8 A2+E3:8'], ['violins', 'r:8 A4:8 F4:8 E4:8'], ['horns', 'D3+A3:16 A#2+F3:8 A2+E3:8'],
['brass', 'D2+A2:16 A#1+F2:8 A1+E2:8'], ['muted', 'D3+A3:16 A#2+F3:8 A2+E3:8'], ['harp', 'D3:4 A3:4 C3:4 G3:4 A#2:4 F3:4 A2:4 E3:4'], ['violins', 'A4+D5:16 A#4+D5:8 A4+C#5:8'],
][era]
const tune = lift(n.motif, -1).split(' ').map((word) => { const [notes, long = 1] = word.split(':'); return `${notes}:${2 * long}` }).join(' ').replace(/([FC])#/g, '$1')
return { beat: war.beat, lines: {
...war.lines,
[`${color}.7`]: `@.3 ${held}`,
...count % 2 === 0 && { horns: 'r', [n.lead === 'flute' || n.lead === 'oboe' ? 'reed' : n.lead]: `@.38 ${tune}` },
...weights.war > .8 && count % 4 > 1 && { choir: '@.26 D3+A3:8^ C3+G3:8^ D3+F3:8^ C#3+E3:8' },
} }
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
if (kind === 'rivalry') return { beat: 1, lines: {
cellos: '@.3 D2+A2:8 C2+G2:4 A1+E2:4',
basses: '@.28 D2:8 C2:4 A1:4',
muted: count % 2 ? 'r:2 @.35 A3:3^ G3:1 F3:2 r:2 E3+A3:3^ D3+A3:3' : 'r:4 @.35 D3+F3:4^ C3+G3:4^ C#3+E3:4',
harp: '@.3 D3:2 r:2 A2:2 r:2 D3:2 r:2 C3:2 r:2',
...count % 3 === 1 && { timpani: 'r:8 @.2 D2~2 r:4 @.25 A1:2' },
} }
if (kind === 'race') {
const mine = beats(n.motif), long = mine + beats(theirs.motif), step = long / 4
return { beat: Math.max(.75, .85 - .01 * racing), lines: {
harp: `@.3 ${Array.from({ length: Math.ceil(long) }, (_, i) => ['D3', 'E3', 'F3', 'G3', 'A3'][Math.min(4, Math.floor(i / long * 5))]).join(' ')}`,
basses: `@.3 D2:${step} C2:${step} F2:${step} G2:${step}`,
choir: `@.22 D3+A3:${step}^ @.28 E3+G3:${step}^ @.32 F3+C4:${step}^ @.36 G3+D4:${step}^`,
violins: `@.38 ${n.motif}`,
horns: `r:${mine} @.4 ${theirs.motif}`,
timpani: Array.from({ length: Math.floor(long / 8) }, () => '@.22 D2:8').join(' '),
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
