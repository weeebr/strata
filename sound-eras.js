const tunes = [
['maj', 4, .78, '1:1.5 2:.5 3 5 6:2 5 3 4:1.5 3:.5 2 1 2:4 3:1.5 5:.5 8:2 9 8 7 5 6:1.5 5:.5 3 2 1:4', '1 6 4 5 1 5 4 1'],
['maj', 3, .8, '5 6:.5 8:1.5 9 8:.5 6:1.5 5 3:.5 5:1.5 6:3 8 9:.5 10:1.5 12:2 10 9 8:.5 6:1.5 8:3', '1 4 1 4 1 6 5 1'],
['dor', 4, .8, '1:2 5:1.5 4:.5 3 4 5:2 7:1.5 6:.5 5 4 5:4 5:2 8:1.5 7:.5 9:2 8 7 5:1.5 4:.5 3 2 1:4', '1 4 7 5 1 7 4 1'],
['mix', 4, .74, '3:.5 4:.5 5:2 3 4:.5 5:.5 6:2 5 8:1.5 7:.5 6 4 5:4 5:.5 6:.5 8:2 9 10:2 9 8 7 6 4 2 1:4', '1 4 4 5 1 1 7 1'],
['maj', 3, .72, '1:2 3 5:2 6 5 4 3 2:3 3:2 5 8:2 9 8 6 7 8:3', '1 3 4 5 1 4m 5 1'],
['lyd', 4, .82, '1 5:2 4 3 2 1:2 2 6:2 5 4:2 5:2 5 9:2 8 10:1.5 9:.5 8 6 5 4 3 2 1:4', '1 1 2 2 5 6 2 1'],
['aeo', 4, .86, '5:1.5 5:.5 8:2 7 6 5:2 4:1.5 5:.5 6 4 5:4 8:1.5 9:.5 10:2 11 10 9 7 8:1.5 6:.5 5 2 3:2 1:2', '1 6 4 5 3 7 6 1'],
['maj', 4, .76, '0 1 5:2 3:1.5 2:.5 1:2 2 4 6:2 5:4 1 3 8:2 7 8 9 6 5:1.5 4:.5 2:2 1:4', '5 1 2 5 1 4 5 1'],
['maj', 3, .84, '3:1.5 2:.5 1 5:2 3 6:1.5 5:.5 3 2:3 3 5 8 10:2 9 8 5 6 8:3', '1 1 6 5 1 6 4 1'],
['mix', 3, .76, '5 8:2 7 6:.5 5:1.5 6 4 2 5:3 8 9 10 11:2 9 7 8 9 8:3', '1 7 4 5 1 4 7 1'],
]
const modes = { maj: [0, 2, 4, 5, 7, 9, 11], dor: [0, 2, 3, 5, 7, 9, 10], mix: [0, 2, 4, 5, 7, 9, 10], lyd: [0, 2, 4, 6, 7, 9, 11], aeo: [0, 2, 3, 5, 7, 8, 10] }
const keys = [0, -2, 3, 5, -4, 2, -5]
const ages = [['flute', 'reed'], ['reed', 'flute'], ['oboe', 'horns'], ['oboe', 'cellos'], ['cellos', 'oboe'], ['oboe', 'horns'], ['horns', 'flute'], ['harp', 'violins'], ['flute', 'cellos']]
const seats = { flute: 79, oboe: 70, reed: 62, horns: 58, cellos: 51, violins: 73, choir: 65, harp: 67 }
const steps = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const spelled = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export const lift = (line, by) => line.replace(/(?<=[A-G]#?)\d/g, (octave) => +octave + by)

export const pick = (heard) => {
const free = [...Array(tunes.length + 1).keys()].filter((tune) => !heard.includes(tune))
return free[Math.floor(Math.random() * free.length)]
}

const named = (midi) => spelled[midi % 12] + (Math.floor(midi / 12) - 1)
const pitch = (word) => 12 * (+word.slice(-1) + 1) + steps[word[0]] + (word[1] === '#' ? 1 : 0)

const read = (text, size) => {
const bars = []
let at = 0
for (const word of text.split(' ')) {
const [note, long = 1] = word.split(':')
for (let left = +long; left > 0;) {
const fits = Math.min(left, size - at % size)
;(bars[Math.floor(at / size)] ??= []).push([note, fits])
at += fits
left -= fits
}
}
return bars
}

const own = (n) => {
const scale = [2, 4, 5, 7, 9, 10, 0].map((step, i) => n.shade?.['DEFGABC'[i]] ? step + 1 : step)
const degree = (word) => {
const midi = pitch(word), at = Math.max(0, scale.findIndex((step) => step === midi % 12))
return { at: at + 7 * Math.floor((midi - 62) / 12), off: midi % 12 - scale[at] }
}
const whole = [n.motif, n.answer].map((line) => {
const words = line.split(' '), before = words.slice(0, -1).reduce((sum, word) => sum + +(word.split(':')[1] ?? 1), 0)
return [...words.slice(0, -1), `${words.at(-1).split(':')[0]}:${16 - before}`].join(' ')
}).join(' ')
const bars = read(whole, 4).map((bar) => bar.map(([word, long]) => [degree(word), long]))
const chords = n.chords.map((chord) => {
const [bass, low, high] = chord.split(/[ +]/).map(pitch)
return [bass, bass + 12, low, high ?? low]
})
return { size: 4, beat: Math.max(.7, n.beat * 1.15), scale: scale.map((step) => (step + 10) % 12), bars, chords: [...chords, ...chords] }
}

const written = ([mode, size, beat, text, chords]) => {
const scale = modes[mode]
const bars = read(text, size).map((bar) => bar.map(([note, long]) => [{ at: note - 1, off: 0 }, long]))
return { size, beat, scale, bars, chords: chords.split(' ').map((chord) => ({ degree: parseInt(chord) - 1, minor: chord.endsWith('m') })) }
}

export const setting = ({ tune, n, era, take }) => {
const song = tune < tunes.length ? written(tunes[tune]) : own(n)
const { size, scale } = song
const key = keys[(tune * 3 + era + take) % keys.length]
const height = ({ at, off }, raise, down = 0) => {
const step = at - down
return 62 + raise + 12 * Math.floor(step / 7) + scale[(step % 7 + 7) % 7] + off
}
const triad = (chord, raise, shift) => {
if (Array.isArray(chord)) return chord.map((midi) => midi + raise)
const tone = (i) => height({ at: chord.degree + shift + i, off: 0 }, raise)
return [tone(0) - 24, tone(0) - 12, tone(2) - (chord.minor ? 13 : 12), tone(4) - 12]
}
const verse = song.bars.map((notes, i) => ({ notes, chord: song.chords[i], shift: 0 }))
const moved = (from, by) => verse.slice(from, from + 2).map((bar) => ({ ...bar, shift: by, notes: bar.notes.map(([degree, long]) => [{ at: degree.at + by, off: 0 }, long]) }))
const bridge = Array.isArray(song.chords[0]) ? [...verse.slice(4, 6), ...verse.slice(2, 4), ...verse.slice(0, 2), ...verse.slice(2, 4)] : [...moved(0, 3), ...moved(2, 1), ...moved(4, -2), ...moved(2, 0)]
const sing = (bars, seat, raise, vel, down = 0) => {
const notes = bars.flatMap((bar) => bar.notes)
const mean = notes.reduce((sum, [degree]) => sum + height(degree, raise, down), 0) / notes.length
const octave = 12 * Math.round((seats[seat] - mean) / 12)
return `@${vel} ${notes.map(([degree, long]) => `${named(height(degree, raise, down) + octave)}:${long}`).join(' ')}`
}
const held = (bars, raise, vel, voices) => `@${vel} ${bars.map((bar) => `${voices.map((voice) => named(triad(bar.chord, raise, bar.shift)[voice])).join('+')}:${size}`).join(' ')}`
const rolled = (bars, raise, vel) => `@${vel} ${bars.flatMap((bar) => {
const [, root, third, fifth] = triad(bar.chord, raise, bar.shift)
return (size === 3 ? [root, fifth, third + 12, fifth, root + 12, fifth] : [root, fifth, third + 12, fifth, root + 12, fifth, third + 12, fifth]).map((midi) => `${named(midi)}:.5`)
}).join(' ')}`
const hand = (bars, vel) => `@${vel} ${bars.map(() => size === 3 ? 'x:1.5 x:1 x:.5' : 'x:1.5 x:.5 x x').join(' ')}`
const [solo, partner] = take % 2 ? [ages[era][1], ages[era][0]] : ages[era]
const under = era === 0 ? 7 : era < 3 ? 4 : 2, top = key + 2
const high = era === 0 ? 'flute' : 'violins', drum = era === 0 ? 'leather' : 'drum'
const lead = verse.slice(0, 4), answer = verse.slice(4)
const parts = [
[2, { cellos: held(verse.slice(0, 2), key, .28, [1, 3]), harp: `@.31 ${named(triad(verse[0].chord, key, 0)[1])}:${size} ${named(triad(verse[0].chord, key, 0)[3])}:${size}` }],
[8, { [solo]: sing(verse, solo, key, .64), 'cellos.2': held(verse, key, .28, [1]), 'harp.2': held(verse, key, .28, [3]) }],
[8, {
[solo]: `${sing(lead, solo, key, .64)} r:${4 * size}`,
choir: `r:${4 * size} ${sing(answer, 'choir', key, .59)}`,
'choir.2': `r:${4 * size} ${sing(answer, 'choir', key, .39, under)}`,
harp: rolled(verse, key, .28), basses: held(verse, key, .28, [0]), [drum]: hand(verse, .14),
}],
[8, { [`${partner}.3`]: sing(bridge, partner, key, .62), 'cellos.2': held(bridge, key, .31, [1, 2]), harp: rolled(bridge, key, .25), basses: held(bridge, key, .28, [0]), [drum]: hand(bridge, .14) }],
[8, {
choir: sing(verse, 'choir', top, .48), 'choir.2': sing(verse, 'choir', top, .3, under), [`${high}.2`]: sing(verse, high, top, .24),
harp: rolled(verse, top, .2), basses: held(verse, top, .26, [0]), [drum]: hand(verse, .14),
...era > 0 && { 'horns.2': held(verse, top, .2, [2, 3]), cellos: held(verse, top, .24, [1]), timpani: `@.14 ${named(triad(verse[0].chord, top, 0)[0])} r:${8 * size - 1}` },
}],
[8, {
[`${high}.3`]: sing(verse, high, top, .36), choir: held(verse, top, .24, [2, 3]),
...era > 0 && { horns: sing(verse, 'horns', top, .26, 7), cellos: held(verse, top, .24, [1]) },
harp: rolled(verse, top, .18), basses: held(verse, top, .24, [0]), [drum]: hand(verse, .12),
}],
[4, { [solo]: `${sing(verse.slice(6), solo, top, .39)} r:${2 * size}`, cellos: `${held(verse.slice(6), top, .23, [1, 3])} ${named(triad(verse[7].chord, top, 0)[1])}+${named(triad(verse[7].chord, top, 0)[3])}:${2 * size}`, basses: `r:${2 * size} @.21 ${named(triad(verse[7].chord, top, 0)[0])}:${2 * size}` }],
]
const lines = {}
for (const name of new Set(parts.flatMap(([, part]) => Object.keys(part)))) lines[name] = parts.map(([bars, part]) => part[name] ?? `r:${bars * size}`).join(' ')
return { beat: song.beat, lines, tune, key: spelled[(62 + key) % 12], lead: solo }
}
