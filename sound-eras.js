export const lift = (line, by) => line.replace(/(?<=[A-G]#?)\d/g, (octave) => +octave + by)

const slow = (line) => line.split(' ').map((word) => {
if (word[0] === '@' || word[0] === '%') return word
const [notes, long = 1] = word.split(':')
return `${notes}:${2 * long}`
}).join(' ')

export const pattern = (cell, total, size) => Array(Math.max(1, Math.round(total / size))).fill(cell).join(' ')

export const era = (age, { floor, pad, phrase, lead, second, harp, run, total, bar, pulse, beat }) => [
{ beat: beat * 1.1, lines: {
basses: `@.4 D2:${total / 2} D2:${total / 2}`,
[['reed', 'oboe', 'flute'].includes(lead) ? lead : 'reed']: `@1 ${phrase}`,
leather: pattern('@.9 x:1.5 x:.5 @.54 x x', total, 4),
wood: pattern('r @.81 x:.5 x:.5 r @.54 x', total, 4),
} },
{ beat, lines: {
basses: `@.25 ${floor}`,
harp: `@.55 ${harp}`,
flute: `@.4 ${lift(phrase, 1)}`,
[`${second}.2`]: `r:${bar} @.3 ${phrase}`,
wood: pattern('@.35 x:2 x:2', total, 4),
} },
{ beat: beat * 1.15, lines: {
basses: `@.52 ${floor}`,
choir: `@.52 ${pad}`,
reed: `@.78 ${phrase}`,
oboe: `r:${bar} @.39 ${phrase}`,
taiko: pattern('@.52 x:3 @.33 x', total, 4),
} },
{ beat, lines: {
cellos: `@.45 ${floor}`,
'cellos.2': `@.3 ${pad}`,
violins: `@.55 ${phrase}`,
oboe: `r:${bar} @.35 ${phrase}`,
harp: `@.4 ${harp}`,
} },
{ beat, lines: {
basses: `@.45 ${floor}`,
cellos: `@.45 ${pad}`,
'horns.4': `@.4 ${pad}`,
[lead]: `@.6 ${phrase}`,
'violins.3': `@.35 ${lift(phrase, 1)}`,
timpani: `@.35 ${pattern('D2 r:3 A1 r:3', total, 8)}`,
...pulse,
} },
{ beat: beat * .85, lines: {
brass: `@.4 ${floor}`,
cellos: `@.35 ${pad}`,
trumpets: `@.45 ${phrase}`,
'horns.2': `r:${bar} @.35 ${phrase}`,
snare: pattern('@.4 x x:.5 x:.5 @.25 x x', total, 4),
spicc: `@.35 ${pattern('D2:.5 D3:.5 A2:.5 D3:.5', total, 2)}`,
} },
{ beat, lines: {
basses: `@.45 ${floor}`,
muted: `@.45 ${pad}`,
[lead]: `r:${bar} @.45 ${phrase}`,
spicc: `@.3 ${pattern('D3:.25 r:.25 D3:.25 r:.25 D#3:.25 r:.75 C3:.25 r:1.75', total, 4)}`,
metal: `@.2 ${pattern('r:3 x', total, 4)}`,
tamtam: `@.2 x r:${total - 1}`,
} },
{ beat: beat * .9, lines: {
basses: `@.3 ${floor}`,
harp: `@.4 ${run} ${run}`,
'violins.3': `@.3 ${lift(pad, 1)}`,
[lead]: `@.45 ${phrase}`,
spicc: `@.22 ${pattern('D4:.25 A3:.25', total, .5)}`,
wood: pattern('@.25 x:.5 x:.5 r x:.5 x:.5 r', total, 4),
...pulse,
} },
{ beat: beat * 1.3, lines: {
choir: `@.72 ${pad}`,
'violins.3': `@.4 ${lift(pad, 1)}`,
basses: `@.36 ${floor}`,
flute: `@.54 ${slow(lift(phrase, 1))}`,
metal: `@.36 ${pattern('x:2.5 r:5.5', total * 2, 8)}`,
'harp.2': `r:${total} %.5 @.54 D4 A4 D5 F#5 A5:2`,
} },
][age]

export const band = (age, lines, total) => {
const drums = (cell) => pattern(cell, total, 4)
const [keep, add] = [
[['basses', 'taiko', 'drum'], { reed: '@.6 r:8 D4:.5 E4:.5 F4 D4:2 r:4 A4:.5 G4:.5 F4 D4:2 r:12', wood: drums('@.6 x:.5 x:.5 x r:2'), leather: drums('r:2 @.55 x x') }],
[['basses', 'taiko', 'horns'], { trumpets: 'r:8 @.6 D4:.5 D4:.5 A4:3 r:12 D4:.5 D4:.5 A4:3 r:4', metal: drums('r @.35 x r x') }],
[['basses', 'drum', 'choir', 'horns'], { cellos: `@.45 ${pattern('D3:2 D#3:2 D3:2 C3:2', total, 8)}`, leather: drums('@.5 x:1.5 x:.5 x x') }],
[['basses', 'spicc', 'timpani'], { violins: 'r:8 @.55 D5:4^ D#5:4 D5:4^ C#5:4 D5:4', snare: drums('@.3 x:2 x x') }],
[['basses', 'spicc', 'taiko', 'brass', 'horns', 'timpani'], { snare: drums('@.4 x x:.5 x:.5 @.25 x x') }],
[['basses', 'spicc', 'brass', 'horns', 'trumpets', 'drum'], { snare: drums('@.35 x:.5 x:.25 x:.25 x:.5 x:.5'), cymbal: `@.3 x r:${total - 1}` }],
[['basses', 'taiko', 'muted'], { 'spicc.2': `@.4 %.25 ${lines.spicc.replace(/^@[\d.]+ %[\d.]+ /, '')}`, muted: `@.6 ${pattern('D3+A3:1 r D#3+A#3:1 r:5', total, 8)}`, metal: drums('r:3 @.35 x') }],
[['basses', 'spicc', 'drum', 'choir'], { harp: `@.45 ${pattern('D4:.25 F4:.25 A4:.25 D5:.25', total, 1)}`, wood: drums('@.4 x:.5 x:.5 r x:.5 x:.5 r') }],
[['taiko', 'choir'], { 'violins.3': `@.4 ${pattern('D5:4 D#5:4 D5:4 C#5:4', total, 16)}`, basses: `@.35 D2:${total}`, metal: drums('@.3 x:2.5 r:1.5'), tamtam: `@.35 x r:${total - 1}` }],
][age]
return { ...Object.fromEntries(Object.entries(lines).filter(([name]) => keep.includes(name.split('.')[0]))), ...add }
}
