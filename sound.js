const orchestra = {
  violins: { zones: [57, 63, 69, 75, 81, 86], loop: true, shape: .7, attack: .16, release: .5, dark: 2200, bright: 9000, gain: .5, send: .42 },
  cellos: { zones: [36, 43, 50, 57], loop: true, shape: .72, attack: .16, release: .6, dark: 900, bright: 6000, gain: .55, send: .38 },
  basses: { zones: [28, 34, 40], loop: true, shape: .8, attack: .18, release: .6, gain: .38, send: .3 },
  horns: { zones: [46, 53, 60, 67], loop: true, shape: .82, attack: .11, release: .55, dark: 650, bright: 4200, gain: .5, send: .75 },
  trumpets: { zones: [62, 69, 76], loop: true, shape: .85, attack: .06, release: .35, dark: 1100, bright: 9000, gain: .34, send: .55 },
  brass: { zones: [36, 43, 50], loop: true, shape: .82, attack: .08, release: .45, dark: 450, bright: 5500, gain: .46, send: .55 },
  muted: { from: 'horns', zones: [46, 53, 60, 67], loop: true, shape: .7, attack: .2, release: .7, dark: 260, bright: 1100, gain: .6, send: .8 },
  choir: { zones: [50, 57, 65], loop: true, attack: .3, release: .9, gain: .42, send: .8 },
  flute: { zones: [72, 79, 86], loop: true, attack: .09, release: .3, gain: .24, send: .7 },
  oboe: { zones: [62, 69, 76], loop: true, attack: .07, release: .3, gain: .2, send: .65 },
  reed: { zones: [50, 57, 64], loop: true, attack: .08, release: .3, gain: .26, send: .65 },
  spicc: { zones: [38, 50, 62], attack: .004, release: .12, gain: .55, send: .3 },
  harp: { zones: [43, 55, 67, 79], attack: .002, release: 1.6, gain: .65, send: .55 },
  timpani: { zones: [38, 45], attack: .002, release: 2, gain: .75, send: .5 },
  drum: { variants: 2, gain: .36, send: .55 },
  taiko: { variants: 3, gain: .55, send: .45 },
  snare: { variants: 2, gain: .25, send: .4 },
  cymbal: { variants: 1, gain: .55, send: .5 },
  swell: { variants: 1, gain: .5, send: .5 },
  tamtam: { variants: 1, gain: .28, send: .6 },
  wood: { variants: 4, gain: .9, send: .12 },
  paper: { variants: 4, gain: .9, send: .06 },
  leather: { variants: 4, gain: .85, send: .14 },
  metal: { variants: 4, gain: .36, send: .25 },
  hoof: { variants: 4, gain: .7, send: .16 },
  arrow: { variants: 3, gain: .5, send: .2 },
  shot: { variants: 3, gain: .42, send: .5 },
  boom: { variants: 2, gain: .6, send: .55 },
  rumble: { variants: 2, gain: .55, send: .15 },
  bird: { variants: 8, gain: .4, send: .6 },
  cricket: { variants: 2, gain: .07, send: .3 },
}

const nations = [
  { lead: 'horns', second: 'trumpets', beat: .75, motif: 'D4 D4 A4:1.5 A4:.5 B4 A4 F#4:2 G4 G4 B4 G4 A4:4', answer: 'F#4 F#4 B4:1.5 B4:.5 C#5 B4 A4:2 G4 F#4 E4 C#4 D4:4', chords: ['D2 A2+F#3', 'D2 A2+F#3', 'G1 B2+D3', 'A1 C#3+E3'], pulse: 'snare', shade: { F: 'F#' } },
  { lead: 'oboe', second: 'reed', beat: .85, motif: 'A4:3 A#4:.5 A4:.5 G4:2 F#4:2 G4 A4 A#4 C5 A4:4', answer: 'D5:2 C5 A#4 A4:2 G4:.5 F#4:.5 G4 F#4:2 D#4:2 D4:4', chords: ['D2 A2+D3', 'D2 A2+D3', 'D2 A2+D3', 'D2 A2+D3'], pulse: '', shade: { F: 'F#', E: 'D#' } },
  { lead: 'cellos', second: 'horns', beat: .55, motif: 'D3 A3:.5 D4 C4:.5 A3 D4:.5 F4 E4:.5 C4 A3:.5 G3 C4:.5 A3:1.5 D3:4.5', answer: 'F3 C4:.5 F4 E4:.5 C4 D4:.5 G4 F4:.5 D4 C4:.5 A3 G3:.5 E3:1.5 D3:4.5', chords: ['D2 A2+D3', 'D2 A2+D3', 'C2 G2+C3', 'D2 A2+D3'], pulse: 'taiko' },
  { lead: 'flute', second: 'oboe', beat: .65, motif: 'D5:.5 E5:.5 F5 E5:.5 D5:.5 C5:.5 D5:.5 E5:.5 G5 F5:.5 E5:1.5 A5 G5:.5 F5 E5:.5 D5:.5 E5:.5 C5 A4:.5 D5:2.5', answer: 'F5:.5 G5:.5 A5 G5:.5 F5:.5 E5:.5 D5:.5 E5:.5 F5 D5:.5 C5:1.5 E5 F5:.5 G5 E5:.5 D5:.5 C5:.5 E5 C#5:.5 D5:2.5', chords: ['D2 F3+A3', 'C2 E3+G3', 'F2 A3+C4', 'D2 F3+A3'], pulse: '' },
  { lead: 'horns', second: 'cellos', beat: .9, motif: 'A4:2 E4:2 D4:4 A4 G4 E4:2 D4:4', answer: 'D5:2 A4:2 G4:4 C5 A4 G4:2 A4:4', chords: ['D2 A2+D3', 'D2 A2+D3', 'C2 G2+E3', 'D2 A2+D3'], pulse: '' },
  { lead: 'flute', second: 'violins', beat: .8, motif: 'D5:1.5 E5:.5 F#5 A5 B5:2 A5:2 F#5 E5 D5 E5 D5:4', answer: 'A5:1.5 B5:.5 D6 B5 A5:2 F#5:2 E5 F#5 A5 E5 D5:4', chords: ['D2 A2+F#3', 'B1 F#2+D3', 'G1 D3+B3', 'D2 A2+F#3'], pulse: '', shade: { F: 'F#', G: 'A' } },
  { lead: 'trumpets', second: 'oboe', beat: .65, motif: 'D4:1.5 D4:.5 F#4 A4 D5:2 C#5 B4 A4:1.5 G4:.5 F#4 G4 A4:4', answer: 'B4:1.5 B4:.5 C#5 D5 E5:2 D5 B4 A4:1.5 F#4:.5 G4 E4 D4:4', chords: ['D2 A2+F#3', 'D2 A2+F#3', 'G1 D3+B3', 'A1 C#3+E3'], pulse: 'snare', shade: { F: 'F#', C: 'C#' } },
  { lead: 'reed', second: 'horns', beat: .55, motif: 'D4:.5 D#4:.5 F#4 G4 A4:2 A#4:.5 A4:.5 G4 F#4:1.5 D#4:.5 D4 F#4 G4 F#4 D#4 D4:2', answer: 'A4:.5 A#4:.5 C5 D5:2 C5:.5 A#4:.5 A4:2 G4 F#4:.5 G4:.5 A4 G4 F#4 D#4 D4:3', chords: ['D2 A2+D3', 'D2 A2+D3', 'G1 A#2+D3', 'D2 A2+D3'], pulse: 'taiko', shade: { F: 'F#', E: 'D#' } },
  { lead: 'oboe', second: 'flute', beat: .7, motif: 'A4 C5:.5 D5:1.5 A4 G4 F4:.5 G4:.5 A4:2 D5 C5:.5 A4:1.5 G4 F4 D4:3', answer: 'D5 F5:.5 G5:1.5 F5 D5 C5:.5 D5:.5 A4:2 C5 A4:.5 G4:1.5 F4 G4 D4:3', chords: ['D2 A2+D3', 'D2 A2+D3', 'F2 A2+C3', 'D2 A2+D3'], pulse: 'taiko' },
  { lead: 'violins', second: 'flute', beat: .55, motif: 'F#4:.5 A4:.5 D5:1.5 C#5:.5 B4 A4:2 B4:.5 A4:.5 G4:1.5 B4:.5 E4 F#4:1.5 A4:.5 G4 E4 D4:2', answer: 'A4:.5 D5:.5 F#5:1.5 E5:.5 D5 C#5:2 D5:.5 C#5:.5 B4:1.5 D5:.5 G4 A4:1.5 C#5:.5 B4 C#5 D5:2', chords: ['D2 A2+F#3', 'G1 D3+B3', 'A1 C#3+G3', 'D2 A2+F#3'], pulse: '', shade: { F: 'F#', C: 'C#' } },
]

const theme = { beat: .833, lines: {
  horns: '@.32 D4:1.5 A4:2.5 @.42 G4 F4 E4:2 @.55 D4:1.5 F4:.5 A#4:2 A4:4^ @.45 F4+A4:4 F4+A#4:4 E4+G4:4 F4+A4:4 G4+A#4:4 F4+A#4:4 E4+A4:4 E4+A4:4^ r:16 @.9 F4+A4:4 F4+A#4:4 F4+A4:2 E4+G4:2 G4+A#4:2 E4+A4:2 D4+F#4+A4:8',
  violins: 'r:16 @.6 D5:1.5 E5:.5 F5 A5 A#5:2 A5 G5 G5:1.5 F5:.5 E5 C5 D5:4 @.75 G5:1.5 A5:.5 A#5 D6 D6:2 C6 A#5 A5:2 D5 E5 C#5:2 E5 A5^ r:16 @.95 D5:1.5 E5:.5 F5 A5 A#5:2 A5 G5 A5:2 G5 E5 G5:2 C#5 E5 D5+F#5+D6:8',
  'violins.2': 'r:64 @.8 F5:4 F5:4 F5:2 E5:2 G5:2 E5:2 A5:8',
  trumpets: 'r:64 @.95 D5:1.5 E5:.5 F5 A5 A#5:2 A5 G5 A5:2 G5 E5 G5:2 C#5 E5 D5:8',
  brass: 'r:64 @.85 D3+A3:4 D3+F3+A#3:4 C3+F3+A3:2 C3+E3+G3:2 D3+G3+A#3:2 C#3+E3+A3:2 @1 D2+D3+F#3+A3:8',
  choir: 'r:32 @.3 C4+F4:4 C4+E4:4 A3+F4:4 A#3+D4:2 C4+E4:2^ r:16 @.9 D3+A3+F4:4 D3+A#3+F4:4 C3+A3+F4:2 C3+G3+E4:2 D3+A#3+G4:2 C#3+A3+E4:2 D3+A3+F#4+D5:8',
  cellos: '@.28 A2+D3:8 F2+D3:4 E2+C#3:4 @.5 F3+A3:4 F3+A#3:4 E3+G3:4 F3+A3:4 G3+A#3:4 F3+A#3:4 E3+A3:4 E3+C#4:4^ @.4 F2+C3+A3:4 E2+C3+G3:4 D2+A2+F3:4 A#1+F2+D3:2 C2+G2+E3:2^ @.85 D2+A2:4 A#1+F2:4 F2+C3:2 C2+G2:2 G2+D3:2 A2+E3:2 D2+A2+F#3:8',
  basses: '@.28 D2:8 @.45 A#1:4 A1:4 @.6 D2:4 A#1:4 C2:4 D2:4 G1:4 A#1:4 A1:4 A1:4^ @.35 F2:4 E2:4 D2:4 A#1:2 C2:2^ @.9 D2:4 A#1:4 F2:2 C2:2 G1:2 A1:2 D2:8',
  spicc: 'r:16 %.5 @.45 D3 D3 A2 D3 D3 D3 A2 D3 A#2 A#2 F2 A#2 A#2 A#2 F2 A#2 C3 C3 G2 C3 C3 C3 G2 C3 D3 D3 A2 D3 D3 D3 A2 D3 @.6 G2 G2 D3 G2 G2 G2 D3 G2 A#2 A#2 F2 A#2 A#2 A#2 F2 A#2 A2 A2 E2 A2 A2 A2 E2 A2 A2 A2 E2 A2 C#3 E3 A3 C#4',
  flute: 'r:48 @.6 C5:1.5 A4:.5 F5:2 E5:1.5 D5:.5 C5:2 D5 F5 A5:2 G5 F5 E5:2',
  oboe: 'r:56 @.4 F4:2 A4:2 A#4:2 C5:2^',
  harp: 'r:48 %.5 @.5 F3 A3 C4 F4 A4 F4 C4 A3 E3 G3 C4 E4 G4 E4 C4 G3 D3 F3 A3 D4 F4 D4 A3 F3 A#2 D3 F3 A#3 C3 E3 G3 C4',
  timpani: '@.18 D2~3 r:9 @.4 A2~4 @.55 D2:4 A#2:4 r:4 D2:4 @.65 D2:4 r:4 A2:4 A2~4 r:14 @.9 A2~2 D2 r:.5 D2:.5 A2 D2 A#2 r:.5 A#2:.5 F2 A#2 F2:2 C2:2 G2:2 A2~2 D2~6 D2:2',
  drum: 'r:64 @.9 x:4 x:4 x:4 x:2 x x x:4 x:4',
  snare: 'r:64 @.6 x x:.5 x:.5 x x x x:.5 x:.5 x x x x:.5 x:.5 x x x x x x',
  swell: 'r:12.8 @.35 x:3 r:44.2 @.7 x:4 r:12 @.9 x',
  cymbal: 'r:64 @.9 x:16 @1 x',
  tamtam: '@.25 x:64 r:16 @.9 x',
} }

const ostinato = 'D3 D3 D3 D#3 D3 C3 D3 D3 D3 D3 D3 F3 D#3 D3 C3 D3 D3 D3 D3 D#3 D3 C3 D3 G3 G3 F3 F3 D#3 D#3 C#3 C#3 D3'

const war = { beat: .545, lines: {
  spicc: `@.75 %.5 ${ostinato} ${ostinato}`,
  basses: '@.4 D2:8 D2:4 D2:4 D2:8 G1:4 A1:4',
  taiko: '@.8 x @.45 x:.5 x:.5 @.8 x x x x:.5 x:.5 x x:.5 x:.5 x @.45 x:.5 x:.5 @.8 x x x x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 x x:.5 x:.5 x x x x:.5 x:.5 x x:.5 x:.5 x @.45 x:.5 x:.5 @.8 x x x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 x:.5',
  drum: '@.8 x:4 x:4 x:4 x:4 x:4 x:4 x:4 x:2 x:2',
  brass: 'r:8 @.75 D3+A3:3 D#3+A#3 D3+A3:4^ r:8 G2+D3+A#3:4 A2+E3+C#4:4^',
  horns: '@.6 r:4 A3:1.5 D4:.5 A#3:2 r:4 F4:1.5 E4:.5 D4:2 A3:1.5 D4:.5 F4:2 E4:4 G4:2 A#4:2 A4:4^',
  choir: 'r:16 @.7 D3+A3+D4:4 D#3+A#3+D#4:4 D3+A#3+G4:4 E3+A3+C#4:4',
  timpani: 'r:14 @.6 D2~2 r:14 @.8 A2~2',
} }

const moments = {
  moon: { length: 5, weight: 1.1, beat: .6, full: true, lead: 2, lines: { drum: '@.8 x', horns: '@.6 r D4 A4 G#4:3^', choir: '@.45 r D3+A3+D#4:5^', timpani: 'r:2 @.5 D2~3 @.8 D2' } },
  cap: { length: 2.6, weight: 1, beat: .5, lines: { brass: '@.65 D3+F3:1.5 C#3+E3:3', timpani: '@.6 D2 r:.5 A2:.5' } },
  army: { length: 2.4, weight: 1, beat: .4, lines: { horns: '@.65 A3:.5 A3:.5 D4:1.5 A3:2', snare: '@.5 x:.5 x:.25 x:.25 x x' } },
  lost: { length: 2.6, weight: 1, beat: .6, lines: { cellos: '@.65 D3:1 A#2:1 A2:2.5', drum: '@.45 r:2 x' } },
  score: { length: 2.2, weight: 1, beat: .4, lines: { violins: '@.45 D4+A4:2 D#4+A#4:3^', timpani: '@.45 A2 r A2' } },
  'found city': { length: 3.6, weight: 1, beat: .5, lines: { timpani: '@.7 D2', horns: '@.75 D4:.75 A4:.25 D5:4', cellos: '@.55 D2+A2+F#3:6', violins: '@.55 F#4+A4:6^', harp: '%.2 @.6 D3 F#3 A3 D4 F#4 A4 D5' } },
  discovery: { length: 2.4, weight: 1.1, beat: .4, lines: { harp: '%.2 @.6 D4 E4 F#4 G#4 A4 B4 C#5 D5 E5 F#5 A5', violins: '@.35 D5+F#5:4^', flute: '@.6 r:2 A5:.5 B5 E6:2', cellos: '@.3 D3+A3:4' }, else: [
    { harp: '%.2 @.6 A4 B4 C#5 D5 E5 F#5 A5 B5 C#6 D6 E6', violins: '@.35 A4+F#5:4^', flute: '@.6 r:2 D6:.5 E6 F#6:2', cellos: '@.3 A2+F#3:4' },
    { harp: '%.2 @.6 D4 F#4 A4 D5 C#5 E5 A5 D5 F#5 A5 D6', violins: '@.35 F#4+D5:4^', flute: '@.6 r:2 F#5:.5 A5 D6:2', cellos: '@.3 D3+F#3:4' },
  ] },
  wonder: { length: 8, weight: .95, beat: .5, full: true, from: 6, lines: {
    timpani: '@.8 D2~6 @1 D2:2',
    swell: 'r:.6 @.9 x',
    trumpets: 'r:2 @.8 A4 D5 @.9 E5 F#5 @1 A5:6',
    horns: '@.6 D4:2 F#4:2 G4:2 @1 D4+A4:6',
    brass: '@.55 D3+A3:2 D3+A3+F#4:2^ G2+D3+B3:2^ @1 D2+D3+F#3+A3:6',
    violins: 'r:2 @.6 D5:2 B4+G5:2^ @1 F#5+A5+D6:6',
    choir: 'r:4 @.55 B3+D4+G4:2^ @1 D3+A3+F#4+D5:6',
    cellos: '@.5 D2+A2:4 G2+D3:2 @.9 D2+A2+F#3:6',
    cymbal: 'r:6 @1 x',
    drum: 'r:6 @1 x',
    tamtam: 'r:6 @.6 x',
  } },
  village: { length: 1.8, weight: 1.3, beat: .3, lines: { reed: '%.5 @.6 D4 F#4 A4 B4 A4:2.5', harp: '@.55 D3+A3+D4:2 G3+D4+B4:2', wood: 'r:.5 @.5 x x' }, else: [
    { reed: '%.5 @.6 A4 B4 D5 E5 D5:2.5', harp: '@.55 G3+B3+D4:2 D3+A3+D4:2', wood: 'r:.5 @.5 x x' },
    { flute: '%.5 @.45 F#5 E5 D5 F#5 A5:2.5', harp: '@.55 D3+F#3+A3:2 A3+C#4+E4:2', wood: 'r @.45 x:.5 x' },
  ] },
  camp: { length: 2.2, weight: 1.2, beat: .3, lines: { wood: '@.7 x:.5 x:.5 x', leather: '@.6 x x', horns: 'r:1 @.6 A3:.5 D4:3', taiko: 'r:1 @.55 x', cellos: 'r:1 @.4 D2+A2:3' }, else: [
    { wood: '@.7 x x:.5 x:.5', leather: 'r:.5 @.6 x x', horns: 'r:1 @.6 D4:.5 A3:.5 D4:2.5', taiko: 'r:1 @.55 x', cellos: 'r:1 @.4 D2+A2:3' },
    { wood: '@.65 x:.5 x', leather: '@.6 x:1.5 x', horns: 'r:1 @.55 F4:.5 D4:3', taiko: 'r:1.5 @.55 x', cellos: 'r:1 @.4 A#1+F2:3' },
  ] },
  plunder: { length: 1.6, weight: 1.1, beat: .22, lines: { wood: '@.8 x:.6 @.6 x:.4 x', metal: 'r:.5 @.5 x r:.5 @.35 x', leather: '@.5 x r @.4 x', basses: 'r @.55 A#1:1 A1:3' } },
  'city lost': { length: 5, weight: 1.05, beat: .42, full: true, lines: {
    taiko: '@.9 x x:.5 x:.5 x @1 x x:4',
    drum: '@1 x:3 x x',
    brass: '@.85 D2+A2+D3:1.5 D#2+A#2+D#3:1.5 @1 D2+A2+D3+F3:7',
    trumpets: 'r:2 @.9 D4:.5 A4:.5 D5:7',
    horns: 'r:3 @.9 F4+A4:7',
    violins: 'r:3 @.85 D5+F5+A5:7',
    choir: 'r:3 @.85 D3+A3+F4+D5:7',
    cellos: '@.8 D2:3 D2+A2:7',
    timpani: '@.8 D2 D2:.5 D2:.5 A2 @1 D2',
    cymbal: 'r:3 @.9 x',
  } },
  'capital lost': { length: 5, lead: 4, weight: 1.05, beat: .42, full: true, lines: {
    taiko: '@.9 x x:.5 x:.5 x @1 x x:4',
    drum: '@1 x:3 x x',
    brass: '@.85 D2+A2+D3:1.5 D#2+A#2+D#3:1.5 @1 D2+A2+D3+F3:7',
    trumpets: 'r:2 @.9 D4:.5 A4:.5 D5:7',
    horns: 'r:3 @.9 F4+A4:7',
    violins: 'r:3 @.85 D5+F5+A5:7',
    choir: 'r:3 @.85 D3+A3+F4+D5:7',
    cellos: '@.8 D2:3 D2+A2:7',
    timpani: '@.8 D2 D2:.5 D2:.5 A2 @1 D2',
    cymbal: 'r:3 @.9 x',
  } },
  'city taken': { length: 4, weight: 1.05, beat: .4, from: 2, lines: {
    taiko: '@.8 x:.5 x:.5 @1 x',
    snare: '@.45 x:.25 x:.25 x:.5 @.6 x',
    trumpets: '@.75 D4:.5 F#4:.5 A4 @.9 D5:5^',
    horns: 'r:2 @.75 F#4+A4:5',
    violins: 'r:2 @.6 D5+F#5:5^',
    cellos: 'r:2 @.65 D2+A2+F#3:5',
    timpani: '@.55 D2 A2 @.8 D2',
    cymbal: 'r:2 @.55 x',
  } },
  civic: { length: 3, weight: 1.05, beat: .42, lines: { harp: '%.25 @.55 D3 A3 D4 F#4 A4', choir: 'r @.4 D3+A3+F#4:2^ @.3 G3+B3+D4:2 @.35 D3+A3+F#4:2', oboe: 'r @.55 A4:.5 B4:.5 D5:1.5 B4:.5 A4:2', cellos: 'r @.35 D3:2 G2:2 D3:2' }, else: [
    { harp: '%.25 @.55 G3 B3 D4 G4 B4', choir: 'r @.4 G3+B3+D4:2^ @.3 C4+E4+G4:2 @.35 G3+B3+D4:2', oboe: 'r @.55 D5:1.5 E5:.5 B4 D5:3', cellos: 'r @.35 G2:2 C2:2 G2:2' },
    { harp: '%.25 @.55 A3 C#4 E4 A4 C#5', choir: 'r @.4 A3+C#4+E4:2^ @.3 D4+F#4+A4:2 @.35 A3+C#4+E4:2', reed: 'r @.55 E4:.5 F#4:.5 A4 C#5 B4:.5 A4:3', cellos: 'r @.35 A2:2 D2:2 A2:2' },
  ] },
  government: { length: 5, weight: .72, beat: .5, full: true, lines: { drum: '@.7 x r x:.5 x:.5 @.9 x', brass: '@.55 D2+A2:2 @.65 G2+D3+B3:2 A2+E3+C#4:1 @.8 D2+A2+F#3:4', horns: '@.65 D4 D4:.5 D4:.5 G4:2 A4 @.8 F#4+D5:4', trumpets: 'r:5 @.7 A4+D5:4', choir: 'r:5 @.55 D3+A3+F#4:4', violins: 'r:5 @.5 F#5+A5:4^', timpani: 'r:5 @.7 D2', cymbal: 'r:5 @.45 x' } },
  era: { length: 3.2, weight: 1.1, beat: .45, lines: {
    timpani: '@.45 A2~1.5 r:.5 @.6 D2',
    horns: 'r @.65 A3:.5 D4:.5 E4:.5 F#4:.5 A4:4^',
    violins: 'r:3 @.45 A4+E5:4^',
    cellos: 'r:3 @.45 D2+A2+F#3:4',
    harp: 'r:2 %.2 @.55 D3 A3 D4 E4 F#4 A4 D5 E5 F#5',
  } },
  'era 1': { length: 3.4, weight: 1.1, beat: .45, lines: { harp: '%.2 @.55 D3 A3 D4 F#4 A4 D5', oboe: 'r @.65 A4:.5 D5:.5 F#5:.5 E5:.5 D5:3', cellos: '@.4 D2+A2:3 G2+D3:2 D2+A2:3', timpani: '@.4 D2' } },
  'era 2': { length: 3.8, weight: 1.1, beat: .5, lines: { metal: '@.3 x r:3 x', choir: '@.5 D3+A3+D4:3 C3+G3+E4:1.5 D3+A3+F#4:3', horns: 'r @.55 D4:1 C4:.5 D4:.5 A4:4', timpani: '@.45 D2 r:2 A2 D2' } },
  'era 3': { length: 3.4, weight: 1.1, beat: .38, lines: { flute: '@.6 D5:.5 E5:.5 F#5 A5:.5 G5:.5 F#5 E5 D5:3', violins: '@.4 A4:2 B4:1 C#5:1 D5:4', harp: '@.5 D3+A3:2 G3+B3:2 A3+E4:1 D3+F#4:3', cellos: '@.35 D3:2 G2:2 A2:1 D2:3', wood: '@.3 x x x:.5 x:.5 x' } },
  'era 4': { length: 3.6, weight: 1.1, beat: .36, lines: { snare: '@.5 x:.5 x:.5 x x:.25 x:.25 x:.5 x @.7 x', metal: '@.4 x:2 x:2 x', brass: '@.6 D2+A2:1 D2+A2:1 G2+D3:2 A2+E3:1 @.75 D2+A2+F#3:4', trumpets: 'r:2 @.55 D4:.5 F#4:.5 G4 A4:1 D5:3', drum: '@.55 x:2 x:2 x:1 x' } },
  'era 5': { length: 4, weight: 1.1, beat: .42, lines: { trumpets: '@.6 D4:.5 A4:.5 D5 C#5:.5 D5:.5 E5 F#5:4', horns: '@.6 D4+F#4:3 E4+A4:2 F#4+D5:4', violins: '@.45 A4+F#5:3 C#5+A5:2 D5+A5:4', cellos: '@.5 D2+A2:3 A2+E3:2 D2+A2+F#3:4', timpani: '@.5 D2 r:2 A2:.5 A2:.5 A2 D2', cymbal: 'r:5 @.5 x' } },
  'era 6': { length: 4.6, weight: 1.1, beat: .55, lines: { tamtam: '@.5 x', brass: '@.6 D2+G#2:2^ @.75 C#2+A2:2 D2+A2+F#3:4', muted: '@.6 r G#4:1^ A4:2', violins: 'r @.35 D5+G#5:3^ D5+F#5:4', timpani: '@.4 D2~3 r:1 @.6 D2' } },
  'era 7': { length: 3.6, weight: 1.1, beat: .3, lines: { harp: '@.55 D4:.5 A4:.5 E5:.5 A4:.5 F#4:.5 B4:.5 F#5:.5 B4:.5 G4:.5 D5:.5 A5:.5 D5:.5 A4:.5 E5:.5 D6:3', violins: '@.35 D4+A4:4^ E4+B4:2 F#4+D5:5', flute: 'r:6 @.5 A5 D6:4', basses: '@.4 D2:4 G2:2 D2:5' } },
  'era 8': { length: 4.8, weight: 1.1, beat: .55, lines: { choir: '@.45 D3+A3+E4:3^ E3+B3+G#4:2^ D3+A3+F#4+C#5:4', violins: '@.3 A5:3 B5:2 C#6+E6:4^', horns: 'r @.45 D4 A4:2 G#4:1 A4:3', harp: 'r:4 %.25 @.45 D4 F#4 A4 C#5 E5 A5 C#6', cellos: '@.35 D2+A2:5 D2+A2+F#3:4' } },
  boost: { length: 1.2, weight: 1.15, beat: .18, lines: { harp: '@.65 A4 E5:4', flute: 'r @.55 E6:3.5', metal: 'r @.2 x' }, else: [
    { harp: '@.65 D4 A4:4', flute: 'r @.55 A5:3.5', metal: 'r @.2 x' },
    { harp: '@.65 F#4 D5:4', flute: 'r @.55 D6:3.5', metal: 'r @.2 x' },
  ] },
  'space goal': { length: 1.8, weight: 1.05, beat: .3, lines: { harp: '%.3 @.5 D4 A4 D5 E5', flute: 'r @.45 A5:.5 E6:3', metal: 'r:.5 @.2 x' } },
  'space begun': { length: 5.6, weight: 1.1, beat: .45, full: true, lines: {
    metal: '@.3 x x x x @.45 x',
    timpani: 'r:1 @.4 D2~3 @.75 D2 r A2',
    horns: 'r:4 @.65 D4 A4 @.8 D5:2 E5:3^',
    violins: 'r:4 @.45 A4+D5:2 D5+A5:2 E5+B5:4^',
    choir: 'r:6 @.45 D3+A3+E4:2^ E3+B3+G#4:4',
    cellos: 'r:4 @.4 D2+A2:4 E2+B2:4',
    harp: 'r:4 %.25 @.5 D3 A3 D4 E4 A4 D5 E5 A5 D6 E6',
  } },
  'space rival': { length: 5, weight: 1.1, beat: .48, full: true, lines: {
    wood: '@.45 x x x x @.6 x x x x',
    muted: '@.6 r:2 D4 A4 G#4:2^ F4:3',
    cellos: '@.55 D2+A2:4 D#2+A#2:2 D2+A2:3',
    violins: 'r:4 @.35 A5:2 G#5:2^ A5:2',
    timpani: '@.45 D2 r:3 D2 r:2 @.6 D2~2',
  } },
  'victory near': { length: 1.6, weight: 1.15, beat: .28, lines: { snare: '@.5 x:.5 x:.5 @.7 x', horns: '@.7 A3:.5 A3:.5 D4+F#4:3', trumpets: 'r @.55 A4:.5 D5:2.5', timpani: 'r @.6 D2' } },
  war: { length: 6.5, weight: 1.1, beat: .55, full: true, lead: 2, lines: {
    tamtam: '@.9 x',
    drum: '@1 x:4 x:2 x x x',
    brass: '@.7 D2+D3:3^ @.9 D#2+D#3 D2+A2+D3:5^',
    horns: 'r:2 @.85 A3+A4 A#3+A#4:2 A3+A4:4^',
    cellos: '@.7 D2:3 D#2 D2:5',
    taiko: 'r:4 @.5 x x:.5 x:.5 @.65 x x:.5 x:.5 @.8 x:.5 x:.5 x:.5 x:.5 @1 x',
    timpani: 'r:4 @.55 D2~4 @1 D2',
    choir: 'r:4 @.6 D3+A3:4^ D3+A3+D4:2',
  } },
  peace: { length: 4.5, weight: 1, beat: .75, lines: { violins: '@.4 B4+D5:2 A4+C#5:1.5 A4+D5:3^', cellos: '@.4 G2+D3+B3:2 A2+E3:1.5 D2+A2+F#3:3', horns: '@.4 D4:2 E4:1.5 F#4:3', harp: 'r:3.5 %.25 @.5 D3 A3 D4 F#4 A4' } },
  hurt: { length: 1.4, weight: 1.1, beat: .22, lines: { horns: '@.6 A3:.7 D#4:2.5', drum: '@.5 x r:.5 x', metal: '@.3 x' }, else: [
    { horns: '@.6 D4:.7 G#3:2.5', drum: '@.5 x:.5 x', metal: 'r:.5 @.3 x' },
  ] },
  fire: { length: 1.8, weight: 1.15, beat: .25, lines: { boom: '@.45 x r:2 @.25 x', muted: '@.65 D3+G#3:1 D3+A3:3', drum: 'r:1 @.45 x x', wood: 'r:2 @.45 x:.5 x' } },
  'build coast': { length: 1.6, weight: 1.1, beat: .24, lines: { wood: '@.8 x @.6 x r:.5 @.75 x', leather: 'r:1.5 @.45 x:.5 x', bird: 'r:2 @.45 x r:1.5 @.3 x', flute: 'r:3 @.35 A5:.6 D6:2' }, else: [
    { wood: '@.7 x:1.5 @.8 x x:.5 x', leather: 'r @.45 x', bird: 'r:1 @.4 x', harp: 'r:3 @.45 D4 A4:2' },
  ] },
  'trade route': { length: 1.8, weight: 1, beat: .25, lines: { wood: '@.5 x:.6 @.3 x:.4 x:1.2 @.5 x:.6 @.3 x', metal: 'r:3 @.3 x:.5 @.25 x', harp: 'r:1 %.5 @.5 D4 F#4 A4 D5:2', reed: 'r:3 @.35 A4 D5:2' } },
  'route cut': { length: 2.2, weight: 1.1, beat: .25, lines: { wood: '@.85 x:.5 x @.6 x:.5', leather: 'r:1 @.7 x:.4 x:.6', horns: 'r:2 @.55 D4:.5 G#3:3', harp: 'r:2 @.45 A4 D#4 A3:2', cellos: 'r:2 @.35 D3 G#2:3' } },
  marvel: { length: 4.2, weight: 1.05, beat: .42, lines: { harp: '%.3 @.45 D3 A3 E4 A4 D5 E5 A5 D6', flute: 'r:2 @.5 E5:1 A5:1 B5:1 A5:4', choir: 'r:1 @.35 D3+A3+E4:5^', violins: 'r:1 @.3 A5+E6:6^', metal: 'r:5 @.2 x' } },
  'work sphinx': { length: 2, weight: .95, beat: .28, lines: { metal: '@.45 x r @.4 x', wood: 'r:.5 @.45 x', reed: 'r:1.5 @.45 D4:.5 D#4:.5 F#4:.5 G4 F#4:2' } },
  'work border wall': { length: 1.6, weight: .95, beat: .24, lines: { drum: '@.6 x r @.5 x r @.7 x', wood: 'r:1 @.6 x r @.5 x', metal: 'r:4 @.3 x' } },
  'wonder late': { length: 7.4, weight: .95, beat: .46, full: true, from: 6, lines: { timpani: '@.7 D2~6 @1 D2:2', harp: '%.25 @.5 D4 A4 E5 A5 D5 A5 E6 A6', brass: 'r:2 @.6 D3+A3:2 E3+B3+G#4:2^ @.9 D2+A2+F#3+A3:6', horns: 'r:2 @.6 A4:2 B4:2 D4+A4:6^', violins: '@.35 A5:4 B5:2^ @.8 F#5+C#6+E6:6', choir: 'r:4 @.45 D3+B3+G#4:2^ @.9 D3+A3+F#4+E5:6', cellos: '@.4 D2+A2:4 E2+B2:2 @.8 D2+A2+F#3:6', cymbal: 'r:6 @.8 x', tamtam: 'r:6 @.5 x' } },
  deed: { length: 1.8, weight: 1, beat: .26, lines: { drum: '@.45 x r:.5 @.35 x', horns: 'r:.5 @.4 A3:.5 D4:.5 D#4:3', cellos: 'r:.5 @.3 D3+A3:4' } },
  stuck: { length: 1.2, weight: .9, beat: .25, lines: { wood: '@.55 x r @.4 x', reed: 'r:.5 @.35 F4:.5 D4:2' } },
  promoted: { length: 2.2, weight: 1.15, beat: .2, lines: { metal: '@.5 x r:2 @.4 x', drum: '@.5 x:.5 x:.5 x', trumpets: 'r:1.5 @.55 D4:.5 F#4:.5 A4:.5 D5:3', horns: 'r:3 @.4 D4+F#4:3' } },
  'route ended': { length: 1.4, weight: 1, beat: .3, lines: { wood: '@.4 x', harp: '@.45 A4 F#4 D4:2', cellos: '@.3 D3:3' } },
  friendship: { length: 2.8, weight: 1.1, beat: .3, lines: { harp: '%.4 @.5 D3 A3 D4 F#4 A4 D5', flute: 'r:1 @.45 F#5:1 A5:1 B5:1 A5:4', violins: 'r:2 @.3 F#4+A4:2 G4+B4:2 F#4+A4:4^', horns: 'r:2 @.3 D4:6' } },
  coins: { length: 1, weight: 1, beat: .2, lines: { metal: '@.35 x:.5 @.25 x:.5 x:.4 @.4 x', harp: 'r:1.5 @.35 A4:2' } },
  fortify: { length: 1, weight: .8, beat: .2, lines: { wood: '@.8 x @.6 x', leather: 'r:2 @.45 x x', metal: 'r:3 @.25 x' } },
  sleep: { length: 1.2, weight: .7, beat: .25, lines: { paper: '@.3 x', leather: 'r:1 @.25 x', cellos: '@.25 D3+A3:4' } },
  disband: { length: 1.6, weight: .9, beat: .25, lines: { leather: '@.55 x x', drum: 'r:2 @.3 x', cellos: '@.45 A3 F3 D3:3' } },
  upgrade: { length: 1.4, weight: 1, beat: .2, lines: { metal: '@.55 x r:.5 @.45 x', wood: '@.4 x', horns: 'r:2 @.45 A3:.5 D4:3' } },
  chosen: { length: 1.2, weight: .8, beat: .2, lines: { paper: '@.45 x', harp: 'r:.5 @.45 D4 A4:3' } },
  'work field': { length: 1.4, weight: .9, beat: .22, lines: { leather: '@.6 x r @.5 x', paper: 'r:.5 @.5 x r @.4 x', wood: 'r:4 @.45 x' } },
  'work stone': { length: 1.4, weight: .9, beat: .22, lines: { metal: '@.55 x r @.45 x r @.55 x', wood: 'r:1 @.3 x' } },
  'work herd': { length: 1.4, weight: .9, beat: .22, lines: { wood: '@.65 x x:.5 x:.5 r @.5 x', leather: 'r:2 @.45 x r x' } },
  'city-state met': { length: 1.8, weight: 1.05, beat: .25, lines: { reed: '@.55 D4 A4:.5 G4:.5 A4:3', harp: '@.45 D3+A3:2 G3+D4:3', wood: 'r:2 @.3 x' } },
  envoy: { length: 1.4, weight: 1, beat: .22, lines: { paper: '@.45 x', flute: 'r @.45 A5:.5 D6:2', harp: '@.45 D4 F#4 A4:2' } },
  'golden age': { length: 4.6, weight: 1.05, beat: .45, full: true, lines: { harp: '%.2 @.55 D3 A3 D4 F#4 A4 D5 F#5 A5', horns: 'r:2 @.65 D4 A4 D5:4', violins: 'r:3 @.45 F#5+A5:5^', choir: 'r:3 @.45 D3+A3+F#4:5^', timpani: 'r:2 @.55 D2' } },
  'dark age': { length: 4.2, weight: 1.05, beat: .55, full: true, lines: { muted: '@.55 D3+A3:2 D3+A#3:2 C#3+G3:3', cellos: '@.45 D2+A2:4 A#1+F2:3', choir: 'r:2 @.3 D3+F3:4^', tamtam: '@.3 x' } },
  pillage: { length: 2.4, weight: 1.1, beat: .25, lines: { wood: '@.85 x:.5 x:.5 x @.6 x:.5 x:1.5', paper: 'r:1.5 @.7 x:.4 x:.3 x:.5 x:.3 x:.6 x', leather: 'r @.55 x r @.4 x', taiko: '@.6 x r:2 @.4 x', basses: 'r:2 @.5 D2:1 C2:4' } },
  'peace bought': { length: 2.8, weight: 1.1, beat: .3, lines: { metal: '@.4 x:.5 @.3 x:.5 x:.4 @.45 x', harp: 'r:2 %.3 @.55 G3 B3 D4 A3 D4 F#4:3', violins: 'r:2 @.3 B4+D5:1 A4+D5:4^', cellos: 'r:2 @.35 G2+D3:1 D2+A2:4' } },
  'peace refused': { length: 2.6, weight: 1.1, beat: .4, lines: { muted: '@.65 D3+G#3:1.5 r:.5 C#3+G3:3', drum: '@.55 x r x', basses: 'r:2 @.45 C#2:3' } },
  embark: { length: 3, weight: 1.05, beat: .35, lines: { horns: '@.55 A3:1 D4:1 A4:3', flute: 'r:2 @.35 D5:.5 E5:.5 F#5 A5:3', wood: '@.45 x:2 x:2 x', cellos: '@.4 D2+A2:3 G2+D3:3', drum: '@.3 x r x r x' } },
  disembark: { length: 2.2, weight: 1.05, beat: .28, lines: { wood: '@.8 x:1.5 @.5 x:.5', leather: 'r:2 @.65 x x x:.5 x:.5 x', trumpets: 'r:3 @.5 D4:.5 A4:2.5', cellos: 'r:3 @.4 D2+A2:3', drum: '@.45 x' } },
  'select civil': { length: .4, weight: .5, beat: .1, lines: { leather: '@.45 x', paper: 'r:1 @.3 x' } },
  'select builder': { length: .4, weight: .5, beat: .1, lines: { wood: '@.45 x:1.2 @.3 x', leather: '@.25 x' } },
  'select blade': { length: .4, weight: .5, beat: .1, lines: { leather: '@.4 x', metal: 'r:.6 @.45 x r:.6 @.25 x' } },
  'select bow': { length: .4, weight: .5, beat: .1, lines: { wood: '@.35 x', arrow: 'r:.8 @.3 x', leather: '@.3 x' } },
  'select gun': { length: .5, weight: .5, beat: .1, lines: { metal: '@.3 x:.5 @.35 x', leather: '@.4 x' } },
  'select horse': { length: .6, weight: .5, beat: .1, lines: { hoof: '@.45 x:1 @.35 x:1.4 @.5 x', leather: 'r @.25 x' } },
  'select wheels': { length: .6, weight: .5, beat: .12, lines: { wood: '@.4 x:.8 x:.8 @.3 x', rumble: '@.12 x' } },
  'select tank': { length: .6, weight: .5, beat: .12, lines: { rumble: '@.5 x', metal: 'r @.3 x' } },
  'select city': { length: .7, weight: .45, beat: .12, lines: { wood: 'r @.35 x:1.2 x', metal: 'r:2.5 @.2 x', harp: '@.25 D4+A4:3' } },
  'turn breath': { length: .9, weight: .4, beat: .3, lines: { timpani: '@.22 D2', harp: 'r:.5 @.22 A4:2' }, else: [
    { timpani: '@.2 A2', harp: 'r:.5 @.22 F#4:2' },
    { timpani: '@.22 D2', harp: 'r:.5 @.2 D5:2' },
    { timpani: '@.18 A2', harp: 'r:.5 @.22 E4:2' },
  ] },
  'your turn': { length: 1.6, weight: 1, beat: .35, lines: { horns: '@.5 A3 D4:2.5', harp: 'r @.55 D4:.3 A4' }, else: [
    { harp: '%.3 @.5 D4 F#4 A4:2' },
    { cellos: '@.4 A2 D3:2.5', harp: 'r @.35 F#4' },
    { harp: '%.3 @.45 A4 E4 D4:2' },
    { flute: '@.35 A5:.6 D5:2', harp: 'r @.3 D4' },
    { horns: '@.35 D4 A3:2.5' },
  ] },
  'unit lost': { length: 3, weight: 1, beat: .6, lines: { cellos: '@.6 A3 F3 D3:2.5', basses: '@.45 r:2 D2:2.5', drum: '@.35 r:2 x' }, else: [
    { cellos: '@.6 F3 D3 C#3:2.5', basses: '@.45 r:2 A1:2.5', drum: '@.35 r:2 x' },
    { cellos: '@.6 G3 F3 D3:2.5', basses: '@.45 r:2 D2:2.5', drum: '@.35 r x' },
  ] },
  grow: { length: .9, weight: 1.2, beat: .2, lines: { harp: '@.65 D4 A4 D5:2', flute: 'r @.55 F#5:2' }, else: [
    { harp: '@.65 A4 D5 F#5:2', flute: 'r @.55 A5:2' },
    { harp: '@.65 F#4 B4 D5:2', flute: 'r @.55 E5:2' },
  ] },
  march: { length: .8, weight: 1, beat: .19, lines: { leather: '@.75 x @.5 x @.8 x @.55 x', paper: 'r:.5 @.25 x x x x' } },
  build: { length: .9, weight: 1, beat: .24, lines: { wood: '@.85 x @.65 x @.9 x', leather: '@.4 x x x', metal: 'r:2 @.35 x' }, else: [
    { wood: '@.7 x x @.9 x', leather: '@.45 x:1.5 x:1.5', metal: 'r:2.5 @.3 x' },
    { wood: '@.85 x:1.5 @.7 x:.5 x', leather: 'r:.5 @.4 x x', metal: 'r:2 @.3 x' },
  ] },
  hit: { length: .4, weight: 1, beat: .1, lines: { taiko: '@.75 x', metal: '@.9 x', leather: 'r:.5 @.8 x' } },
  'march horse': { length: .9, weight: 1, beat: .1, lines: { hoof: '@.75 x:.7 @.55 x:.7 @.85 x:2 @.7 x:.7 @.5 x:.7 @.8 x', leather: 'r:2 @.3 x r:2 x' } },
  'march wheels': { length: 1, weight: 1, beat: .2, lines: { wood: '@.5 x:.6 @.3 x:.4 x:1.2 @.55 x:.6 @.3 x', rumble: '@.25 x', leather: '@.4 x:2 x' } },
  'march tank': { length: 1, weight: 1, beat: .12, lines: { rumble: '@.85 x', metal: '@.45 x:1.5 x:1.5 x:1.5 x:1.5 x' } },
  'hit bow': { length: .7, weight: 1, beat: .1, lines: { arrow: '@.8 x:.6 @.6 x', leather: 'r:2.6 @.9 x:.7 @.6 x', wood: '@.7 x' } },
  'hit gun': { length: .9, weight: .9, beat: .1, lines: { shot: '@.85 x:.6 @.6 x:1.1 @.75 x', leather: 'r:4 @.6 x' } },
  'hit cannon': { length: 1.8, weight: 1, beat: .1, lines: { boom: '@.9 x:4 @.35 x', shot: '@.65 x', wood: 'r:6 @.6 x x', leather: 'r:7 @.5 x' } },
  'hit stone': { length: 1.3, weight: 1, beat: .1, lines: { wood: '@.8 x @.5 x', arrow: 'r:2 @.45 x', boom: 'r:6 @.4 x', leather: 'r:6 @.9 x x' } },
}

const scenes = {
  menu: { beat: .9, lines: { cellos: '@.24 D2+A2:4 B1+F#2:4 G1+D3:4 A1+E3:4', violins: '@.16 F#4+A4:4^ D4+F#4:4 B3+D4:4^ C#4+E4:4', harp: '%.5 @.26 D3 A3 D4 F#4 A4 F#4 D4 A3 B2 F#3 B3 D4 F#4 D4 B3 F#3 G2 D3 G3 B3 D4 B3 G3 D3 A2 E3 A3 C#4 E4 C#4 A3 E3', flute: 'r:8 @.28 D5:1.5 E5:.5 F#5:2 E5:3 C#5' }, else: [
    { basses: '@.22 D2:8 A#1:4 A1:4', cellos: '@.2 A2+F3:8 F2+D3:4 E2+C#3:4', muted: 'r:2 @.4 D4:1.5 A4:2.5 G4 F4 E4:2 D4:4', harp: 'r:8 @.2 D3 A3 F4 A3 D3 A3 E4 A3' },
  ] },
  war: { beat: .65, lines: { basses: '@.3 D2:4 D2:4 A#1:4', cellos: '@.24 D2+A2:4^ D#2+A#2:4 D2+A2:4', muted: 'r:2 @.45 A3:3^ A#3 A3:4', timpani: '@.22 D2~2 r:3 D2 r:3 @.3 A1' } },
  peace: { beat: .8, lines: { cellos: '@.26 D2+A2:4 G2+D3:4 D2+A2:4', harp: '%.5 @.28 D3 A3 F#4 A3 D4 A3 F#4 A3 G3 B3 G4 B3 D4 B3 G4 B3 D3 A3 F#4 A3 D4:2', flute: '@.28 A5:2 F#5:2 B5:1.5 A5:.5 G5:2 F#5:4', violins: 'r:4 @.16 B4+D5:4^ A4+D5:4' } },
  'city lost': { beat: .85, lines: { basses: '@.24 D2:4 A#1:4 A1:4', cellos: '@.4 D3:2 C3:2 A#2:2 D3:2 C#3:4', reed: 'r:2 @.38 F4:2 E4 D4 F4:2 E4:4', drum: '@.16 x r:5 x' } },
  won: { beat: .85, lines: { basses: '@.3 D2:4 G1:4 A1:2 D2:4', choir: '@.26 D3+A3+F#4:4^ D3+B3+G4:4 E3+A3+E4:2 D3+A3+F#4:4', horns: 'r:2 @.3 A3:2 B3:2 D4:2 C#4:2 D4:4', harp: '%.5 @.26 D3 F#3 A3 D4 F#4 A4 D5 A4 G3 B3 D4 G4' } },
  lost: { beat: 1, lines: { basses: '@.26 D2:4 A#1:4 D2:4', cellos: '@.26 D2+A2:4 A#1+F2:4 D2+A2:4', muted: '@.34 A3:3 A#3 A3:2 F3:2 D3:4', oboe: 'r:6 @.2 A4:3 F4:3' } },
}

for (const [name, same] of [['burn', 'pillage'], ['cut', 'pillage'], ['refused', 'peace refused'], ['trade', 'envoy'], ['space', 'space goal'], ['ahead', 'boost'], ['lead', 'deed'], ['moonstop', 'deed'], ['gold', 'coins'], ['close', 'deed']]) moments[name] = moments[same]

const beds = {
  surf: { noise: 'brown', rate: .9, type: 'lowpass', freq: 640, q: .4, level: .25, every: [5, 6], rise: [1.2, 1.4], fall: 1.4, sway: [.35, 1.7], bend: 1.3 },
  wind: { noise: 'pink', rate: .7, type: 'bandpass', freq: 430, q: .9, level: .38, every: [2.5, 6], rise: [.8, 1.8], fall: 1.6, sway: [.55, 1.6], bend: .5 },
  river: { noise: 'pink', rate: 1.3, type: 'bandpass', freq: 1700, q: .7, level: .16, every: [.5, 1.4], rise: [.2, .4], fall: .5, sway: [.7, 1.4], bend: .4 },
  town: { noise: 'brown', rate: 1.7, type: 'bandpass', freq: 480, q: .8, level: .2, every: [.35, .8], rise: [.1, .2], fall: .2, sway: [.7, 1.35], bend: .2 },
}

const units = {
  Warrior: [], Swordsman: [], Spearman: [], Pikeman: [], Hoplite: [], Legionary: [], Berserker: [],
  Archer: [, 'bow'], Crossbowman: [, 'bow'], 'Repeating Crossbow': [, 'bow'],
  Horseman: ['horse'], Knight: ['horse'], Cavalry: ['horse'], 'War Chariot': ['horse'], 'Horse Archer': ['horse', 'bow'],
  Musketman: [, 'gun'], Rifleman: [, 'gun'], 'Pike and Shot': [, 'gun'], 'Man-at-Arms': [], Skirmisher: [, 'bow'], Courser: ['horse'],
  'Garde Impériale': [, 'gun'], Janissary: [, 'gun'], 'Pítati Archer': [, 'bow'], Llanero: ['horse'], 'War-Cart': ['horse'], 'Eagle Warrior': [, 'blade'], Immortal: [, 'bow'], Samurai: [, 'blade'],
  Cossack: ['horse'], Impi: [], Redcoat: [, 'gun'], Hwacha: ['wheels', 'cannon'],
  Cuirassier: ['horse'], Ranger: [, 'gun'], Infantry: [, 'gun'], 'Anti-Tank Crew': [, 'gun'],
  Catapult: ['wheels', 'stone'], Trebuchet: ['wheels', 'stone'], Cannon: ['wheels', 'cannon'], Bombard: ['wheels', 'cannon'], 'Field Cannon': ['wheels', 'cannon'], Artillery: ['wheels', 'cannon'], Tank: ['tank', 'cannon'],
  'Line Infantry': [, 'gun'], 'Machine Gun': [, 'gun'], 'Special Forces': [, 'gun'], 'Mechanized Infantry': ['tank', 'gun'], Helicopter: ['rotor', 'gun'],
  'Rocket Artillery': ['wheels', 'cannon'], 'Modern Armour': ['tank', 'cannon'], 'Modern Anti-Tank': [, 'cannon'], 'Giant Death Robot': ['tank', 'cannon'], 'Battering Ram': ['wheels'], 'Siege Tower': ['wheels'],
}

const forge = () => {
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
      for (let v = 0; v < 3; v++) {
        const x = new Float32Array(Math.round(sr * seconds))
        for (const [part, at, gain] of parts(1 + v * .07)) {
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

    make('end:kill', .5, .72, (k) => [[thud(k, 68), .02, 1], [clang(k * 1.15, .035), .09, .55], [clang(k * .87, .03), .17, .4], [crack(k), .2, .3], [knock(.2, [], [['low', 600 * k, .7, 2, .06, .03]]), .06, .5]])
    make('end:loss', .55, .7, (k) => [[thud(k, 55), 0, 1], [knock(.45, [[61 * k, 1, .16, .02, .4], [183 * k, .5, .12, .02, .3], [305 * k, .25, .09, .02, .25]], [['low', 260, .7, 2, .12, .05]]), .09, .8], [knock(.2, [], [['low', 900 * k, .7, 2, .07, .03]]), .2, .45]])
    make('end:stand', .34, .6, (k) => [[knock(.14, [[215 * k, 1, .03, .001, .2], [455 * k, .5, .016]], [['low', 1400, .7, 1, .01]]), 0, 1], [knock(.14, [[186 * k, 1, .03, .001, .2], [398 * k, .5, .016]], [['low', 1200, .7, 1, .01]]), .15, .8]])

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
      effects,
      touches,
      ...section('horns'),
      percussion.timpani,
      ...section('cellos'),
      ...section('violins'),
      ...zones.harp.map((midi) => () => harp(midi)),
      ...section('trumpets'),
      ...section('brass'),
      ...section('basses'),
      ...section('choir'),
      percussion.tamtam,
      percussion.swell,
      ...section('oboe'),
      ...section('flute'),
      ...section('spicc'),
      percussion.taiko,
      percussion.drum,
      ...section('reed'),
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

export const createSound = () => {
  let ctx = null, out = null, hall = null, music = null, stage = null, land = null, piece = null, worker = null, timer = 0, offline = false
  const parts = { music: 1, moments: 1, land: 1 }
  let mix = null, level = .8, rounds = {}, muted = false, asked = false, seed = 0, nation = 0, era = 0, turn = 0, told = false, quiet = false, warred = false
  let queue = [], musicAt = 0, bigAt = 0, ending = null, finished = null, live = [], foe = null, racing = 0, held = null
  const weights = { river: 0, sea: 0, forest: 0, desert: 0, cold: 0, city: 0, height: 0, war: 0, rival: 0, race: 0, settled: 0 }
  const buffers = new Map(), own = new Map(), running = {}, recent = {}
  const next = { bird: 0, cricket: 0, hammer: 0 }
  let fights = [], sounding = [], foughtAt = -9, movedAt = -9, duckedUntil = 0, blowAt = -9, landAt = -9
  const last = {}

  const bus = (into, gain) => {
    const dry = ctx.createGain(), wet = ctx.createGain()
    dry.gain.value = wet.gain.value = gain
    dry.connect(into ? into.dry : out)
    wet.connect(into ? into.wet : hall)
    return { dry, wet, sections: {} }
  }

  const fade = (target, value, at, over) => {
    for (const g of [target.dry.gain, target.wet.gain]) g.setTargetAtTime(value, at, over)
  }

  const note = ([t, inst, midi, dur, vel, swell, from, tied], to) => {
    const spec = orchestra[inst]
    const zone = spec.zones ? spec.zones.reduce((a, b) => Math.abs(b - midi) < Math.abs(a - midi) ? b : a) : Math.floor(Math.random() * spec.variants)
    const key = `${spec.from ?? inst}:${zone}`, buffer = own.get(key) ?? buffers.get(key)
    const now = ctx.currentTime
    if (!offline) live = live.filter(([, end]) => end > now)
    if (!buffer || live.filter(([start, end]) => start <= t && end > t).length > 56) return
    let section = to.sections[inst]
    if (!section) {
      section = to.sections[inst] = ctx.createGain()
      const send = ctx.createGain()
      section.gain.value = spec.gain
      send.gain.value = spec.send
      section.connect(to.dry)
      section.connect(send).connect(to.wet)
    }
    const source = ctx.createBufferSource(), gain = ctx.createGain()
    const speed = spec.zones ? 2 ** ((midi - zone + (Math.random() - .5) * .06) / 12) : .96 + Math.random() * .08
    source.buffer = buffer
    source.playbackRate.value = speed
    if (spec.loop) {
      source.loop = true
      source.loopStart = 1.2
      source.loopEnd = buffer.duration
    }
    const rolled = inst === 'timpani' && dur < .2
    const slur = from !== undefined, release = tied ? .18 : spec.release
    const attack = slur ? .08 : (spec.attack ?? .001) * (1.5 - vel)
    const length = rolled ? .15 : spec.loop ? dur : buffer.duration / speed
    const end = t + length + (spec.loop ? release * 1.6 : rolled ? .55 : 0)
    gain.gain.value = 0
    gain.gain.setValueAtTime(0, t)
    const bowed = spec.shape && !swell && length > attack + .4
    gain.gain.linearRampToValueAtTime(vel * (swell ? .45 : bowed ? spec.shape : spec.zones ? 1 : .8 + Math.random() * .35), t + attack)
    if (swell) gain.gain.linearRampToValueAtTime(vel, t + Math.max(attack + .05, length))
    if (bowed) {
      gain.gain.linearRampToValueAtTime(vel, t + attack + Math.min(1.2, (length - attack) * .45))
      gain.gain.linearRampToValueAtTime(vel * spec.shape, t + length)
    }
    if (spec.loop || rolled) gain.gain.setTargetAtTime(0, t + Math.max(length, attack + .05), rolled ? .12 : release / 3.5)
    let into = source
    if (spec.bright) {
      const tone = ctx.createBiquadFilter(), at = (v) => spec.dark + (spec.bright - spec.dark) * v ** 2
      tone.frequency.value = at(swell ? vel * .4 : vel)
      tone.Q.value = .3
      if (swell) {
        tone.frequency.setValueAtTime(at(vel * .4), t)
        tone.frequency.linearRampToValueAtTime(at(vel), t + length)
      }
      into = source.connect(tone)
    }
    into.connect(gain).connect(section)
    if (slur) {
      source.playbackRate.setValueAtTime(speed * 2 ** (Math.max(-2, Math.min(2, from - midi)) / 12), t)
      source.playbackRate.linearRampToValueAtTime(speed, t + .09)
    }
    source.start(t, slur ? 1.3 + Math.random() * .7 : 0)
    source.stop(end)
    live.push([t, end])
  }

  const shot = (name, gain, side, room = 0) => {
    const variant = last[name] = ((last[name] ?? 0) + 1 + Math.floor(Math.random() * 2)) % 3
    const buffer = buffers.get(`${name}:${variant}`)
    sounding = sounding.filter((end) => end > ctx.currentTime)
    if (!buffer || sounding.length > 28) return null
    const source = ctx.createBufferSource(), volume = ctx.createGain()
    source.buffer = buffer
    source.playbackRate.value = .96 + Math.random() * .08
    volume.gain.value = gain * (.85 + Math.random() * .3)
    let end = source.connect(volume)
    if (side) {
      const place = ctx.createStereoPanner()
      place.pan.value = Math.max(-1, Math.min(1, side)) * .7
      end = volume.connect(place)
    }
    end.connect(mix.moments.dry)
    if (room) {
      const send = ctx.createGain()
      send.gain.value = room
      end.connect(send).connect(mix.moments.wet)
    }
    return { source, volume, start: (at = ctx.currentTime) => {
      sounding.push(at + buffer.duration)
      source.start(at)
    } }
  }

  const duck = (now) => {
    if (now < duckedUntil) return
    for (const g of [music.dry.gain, music.wet.gain]) {
      g.cancelScheduledValues(now)
      g.setTargetAtTime(.34, now, .06)
      g.setTargetAtTime(.75, now + .8, .6)
    }
  }

  const beats = (line) => line.split(' ').reduce((sum, word) => sum + +(word.split(':')[1] ?? 1), 0)

  const written = (lines, t, beat) => {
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

  const harmony = (n, total) => {
    const bar = total / n.chords.length
    return [0, 1].map((voice) => n.chords.map((chord) => `${chord.split(' ')[voice]}:${bar}`).join(' '))
  }

  const rival = () => nations[foe ?? (nation + 1) % nations.length]

  const compose = (kind) => {
    const n = nations[nation], count = turn++
    const scene = scenes[kind.slice(4)]
    if (kind.startsWith('bed ') && scene) return { beat: scene.beat, lines: [scene.lines, ...scene.else ?? []][count % (1 + (scene.else?.length ?? 0))] }
    if (kind === 'theme') return theme
    if (kind === 'war') {
      const lines = { ...war.lines, ...[
        {},
        { brass: 'r', choir: 'r', horns: '@.65 D4:1.5 E4:.5 F4:2 r:4 A#3:1.5 C4:.5 D4:2 r:4 G4:2 F4:2 E4:2 D4:2 r:2 C#4:2 E4:4^', cellos: '@.5 r:16 D3:4 D#3:4 D3:4 C#3:4' },
        { horns: 'r', trumpets: 'r:6 @.55 A4:.5 A4:.5 D5:3 r:6 @.6 A#4:.5 A#4:.5 D#5:3 r:6 @.65 A4:.5 A4:.5 C#5:3', timpani: '@.55 D2 r:7 D2 r:7 A1 r:7 @.7 D2~2' },
        { horns: 'r', violins: '@.4 D5:4^ D#5:4 D5:4^ C#5:4 D5:4^ F5:4 E5:4^ C#5:4' },
      ][count % 4] }
      return { beat: war.beat, lines: weights.war > .8 ? lines : { ...lines, choir: 'r', ...count % 2 === 0 && { brass: 'r' } } }
    }
    const phrase = count % 2 ? n.answer : n.motif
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
      const theirs = rival(), mine = beats(n.motif), long = mine + beats(theirs.motif), step = long / 4
      return { beat: Math.max(.5, .55 - .01 * racing++), lines: {
        spicc: `@.5 %.5 ${Array.from({ length: Math.ceil(long * 2) }, (_, i) => ['D3', 'E3', 'F3', 'G3', 'A3'][Math.min(4, Math.floor(i / long / 2 * 5))]).join(' ')}`,
        basses: `@.4 D2:${step} D#2:${step} F2:${step} G2:${step}`,
        choir: `@.3 D3+A3:${step}^ @.4 D#3+A#3:${step}^ @.5 F3+C4:${step}^ @.6 G3+D4:${step}^`,
        violins: `@.55 ${n.motif}`,
        horns: `r:${mine} @.65 ${theirs.motif}`,
        timpani: Array.from({ length: Math.floor(long / 2) }, (_, i) => `@${(.25 + .25 * i / long * 2).toFixed(2)} D2 A2`).join(' '),
      } }
    }
    if (kind === 'opening') return { beat: n.beat * 1.25, lines: { basses: `@.35 ${floor}`, cellos: `@.3 ${pad}`, [count % 4 < 2 ? n.lead : n.second]: `@.5 ${phrase}`, harp: `r:${total - 3} %.33 @.35 D3 A3 D4 F#4:2` } }
    const lead = [n.lead, 'violins', n.second][count % 3]
    const harp = n.chords.map((chord) => {
      const [low, high] = chord.split(' ')
      const tones = [low.replace(/\d/, (o) => +o + 1), ...high.split('+')]
      return Array.from({ length: Math.round(bar * 2) }, (_, i) => `${tones[[0, 1, 2, 1][i % 4] % tones.length]}:.5`).join(' ')
    }).join(' ')
    const stage = Math.min(3, era >> 1)
    const pulse = n.pulse && { [n.pulse]: Array(Math.floor(total / 2)).fill('@.3 x @.18 x:.5 x:.5').join(' ') }
    const run = harp.replace(/:\.5/g, ':.25')
    const late = era > 6 && [
      { basses: `@.4 ${floor}`, cellos: `@.35 ${pad}`, [lead]: `@.55 ${phrase}`, [`${n.second}.2`]: `r:${bar} @.35 ${phrase}`, harp: `@.3 ${run} ${run}`, ...pulse },
      { basses: `@.35 ${floor}`, choir: `@.35 ${pad}`, 'violins.3': `@.25 ${pad}`, [lead]: `r:${bar} @.5 ${phrase}`, harp: `@.25 ${harp}`, metal: `@.15 r:${total - 1} x` },
    ][era - 7]
    return { beat: n.beat, lines: late ? { ...late, ...count % 4 === 3 && { [lead]: 'r' } } : [
      { basses: `@.2 ${floor}`, [lead]: `@.6 ${phrase}` },
      { basses: `@.4 ${floor}`, cellos: `@.38 ${pad}`, [lead]: `@.6 ${phrase}`, ...count % 2 && { harp: `@.35 ${harp}` } },
      { basses: `@.4 ${floor}`, cellos: `@.4 ${pad}`, [lead]: `@.6 ${phrase}`, [`${n.second}.2`]: `@.4 ${phrase}`, 'horns.4': `@.3 ${pad}`, harp: `@.35 ${harp}`, ...pulse },
      { basses: `@.45 ${floor}`, cellos: `@.45 ${pad}`, [lead]: `@.6 ${phrase}`, [`${n.second}.2`]: `@.45 ${phrase}`, 'violins.3': `@.5 ${phrase}`, 'horns.4': `@.35 ${pad}`, brass: `@.3 ${floor}`, choir: `@.25 ${pad}`, harp: `@.35 ${harp}`, timpani: `@.3 D2 r:${total - 3} @.2 A2~2`, ...pulse },
    ][stage] }
  }

  const begin = (kind, at) => {
    if (piece) {
      const old = piece
      fade(old, 0, at, .9)
      setTimeout(() => [old.dry, old.wet].forEach((g) => g.disconnect()), (at - ctx.currentTime + 6) * 1000)
    }
    if (kind === 'relief') warred = false
    if (kind !== 'race') racing = 0
    const { beat, lines } = compose(kind)
    piece = bus(music, 1)
    piece.kind = kind
    queue = written(lines, at, beat)
    const tail = queue.reduce((end, [t, , , dur]) => Math.max(end, t + dur), at)
    const resting = (kind === 'opening' || kind === 'growth') && turn % 4 === 0 ? 30 + Math.random() * 40 : 0
    musicAt = tail + (kind.startsWith('bed ') ? 1 : { war: 0, race: 0, rivalry: 2, after: 2, theme: 6 }[kind] ?? 4 + Math.random() * 14) + resting
  }

  const critters = {
    bird: [() => Math.max(weights.forest, .45 * (1 - Math.max(weights.sea, weights.desert))) * (1 - weights.height * .6) * (1 - weights.cold * .7), (t, w) => {
      note([t, 'bird', 0, 0, w * (.3 + Math.random() * .7)], land)
      return .9 + Math.random() * 4 / w
    }],
    cricket: [() => Math.max(weights.desert, weights.forest * .5) * (1 - weights.height * .7), (t, w) => {
      note([t, 'cricket', 0, 0, w], land)
      return .7 + Math.random() * 2
    }],
    hammer: [() => weights.city * (1 - weights.height * .5), (t, w) => [
      () => {
        const tool = Math.random() < .6 ? 'wood' : 'metal', strikes = 2 + Math.floor(Math.random() * 3)
        for (let i = 0; i < strikes; i++) note([t + i * .44, tool, 0, 0, w * .3], land)
        return 2.5 + Math.random() * 5 / w
      },
      () => {
        const strikes = 2 + Math.floor(Math.random() * 3)
        if (Math.random() < .4) for (let i = 0; i < strikes; i++) note([t + i * .9, 'harp', 79, 2.5, w * .22], land)
        else for (let i = 0; i < strikes; i++) note([t + i * .3, 'wood', 0, 0, w * .22], land)
        return 3 + Math.random() * 5 / w
      },
      () => {
        if (Math.random() < .3) {
          note([t, 'flute', 81, .9, w * .16], land)
          note([t, 'flute', 76, .9, w * .12], land)
          return 6 + Math.random() * 8 / w
        }
        for (let i = 0; i < 6; i++) note([t + i * .32, 'leather', 0, 0, w * (i % 2 ? .18 : .3)], land)
        return 3 + Math.random() * 5 / w
      },
      () => {
        note([t, 'rumble', 0, 0, w * .2], land)
        if (Math.random() < .35) for (let i = 0; i < 3; i++) note([t + .5 + i * .18, 'metal', 0, 0, w * .12], land)
        return 2.5 + Math.random() * 4 / w
      },
    ][Math.min(3, era >> 1)]()],
  }

  const layer = () => {
    const t = ctx.currentTime
    const wanted = { surf: weights.sea, wind: Math.max(weights.cold, weights.desert * .7, weights.height, weights.forest * .5, .2), town: weights.city * (1 - weights.height * .6), river: weights.river * (1 - weights.height * .7) }
    for (const name in beds) {
      const spec = beds[name], w = Math.min(1, wanted[name]), buffer = buffers.get(spec.noise)
      let node = running[name]
      if (!node) {
        if (w < .03 || !buffer) continue
        const source = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), sway = ctx.createGain(), gain = ctx.createGain()
        source.buffer = buffer
        source.loop = true
        source.playbackRate.value = spec.rate
        tone.type = spec.type
        tone.frequency.value = spec.freq
        tone.Q.value = spec.q
        gain.gain.value = 0
        source.connect(tone).connect(sway).connect(gain).connect(land.dry)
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

  const pump = () => {
    const now = ctx.currentTime, until = offline ? ctx.length / ctx.sampleRate : now + 1.2
    if (!quiet && held) {
      if (now >= musicAt - 1) begin(`bed ${held}`, Math.max(musicAt, now + .15))
    } else if (!quiet && !ending) {
      const wanted = weights.war >= .4 ? 'war' : warred ? 'relief' : weights.race >= .5 ? 'race' : weights.rival >= .5 ? 'rivalry' : era > 0 || weights.settled >= .5 ? 'growth' : 'opening'
      const urgent = (kind) => kind === 'war' || kind === 'race'
      if (piece && piece.kind !== wanted && !piece.kind.startsWith('bed ') && (urgent(wanted) || urgent(piece.kind))) begin(wanted, now + (wanted === 'war' ? 1.5 : wanted === 'relief' ? 6 : 3))
      if (!piece || now >= musicAt - 1) {
        begin(told ? wanted : 'theme', Math.max(musicAt, now + .15))
        told = true
      }
    } else if (!quiet && now >= musicAt - 1) begin(piece?.kind === `bed ${ending.scene}` ? 'after' : `bed ${ending.scene}`, Math.max(musicAt, now + .15))
    while (queue.length && queue[0][0] < until) {
      const event = queue.shift()
      if (event[0] > now - .3) note(event, piece)
    }
    for (const name in critters) {
      const [weigh, make] = critters[name], w = weigh()
      if (w < .08) continue
      if (next[name] < now) next[name] = now + .1 + Math.random()
      while (next[name] < until) next[name] += make(next[name], w)
    }
  }

  const loud = () => out?.gain.setTargetAtTime(level * .62, ctx.currentTime, .06)

  const tick = () => {
    if (ctx.state !== 'running' || !buffers.has('hall') || !orchestra.cellos.zones.every((z) => buffers.has(`cellos:${z}`))) return
    layer()
    pump()
  }

  const rest = () => {
    ctx[document.hidden ? 'suspend' : 'resume']().catch(() => {})
  }

  const build = (context) => {
    ctx = context ?? new AudioContext({ latencyHint: 'playback', sampleRate: 32000 })
    offline = !!ctx.startRendering
    const shaper = ctx.createWaveShaper(), convolver = ctx.createConvolver(), air = ctx.createBiquadFilter()
    air.type = 'highshelf'
    air.frequency.value = 4500
    air.gain.value = 4
    shaper.curve = new Float32Array(2049).map((_, i) => {
      const x = i / 1024 - 1, a = Math.abs(x)
      return Math.sign(x) * (a < .6 ? a : .6 + .36 * Math.tanh((a - .6) / .36))
    })
    out = ctx.createGain()
    out.gain.value = 0
    out.connect(air).connect(shaper).connect(ctx.destination)
    hall = ctx.createGain()
    convolver.normalize = false
    convolver.channelCount = 1
    convolver.channelCountMode = 'explicit'
    const sides = ctx.createChannelMerger(2), far = ctx.createDelay(.05)
    far.delayTime.value = .013
    hall.gain.value = 1.3
    hall.connect(convolver).connect(sides, 0, 0)
    convolver.connect(far).connect(sides, 0, 1)
    sides.connect(out)
    mix = Object.fromEntries(Object.entries(parts).map(([name, gain]) => [name, bus(null, gain)]))
    music = bus(mix.music, .75)
    stage = bus(mix.moments, 1)
    land = bus(mix.land, 1.35)
    const source = `(${forge})()`, want = { rate: ctx.sampleRate, zones: Object.fromEntries(Object.entries(orchestra).map(([name, spec]) => [name, spec.zones])) }
    const text = source + JSON.stringify(want), stamp = text.length + ':' + [...text].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) | 0, 0)
    const mine = ctx
    const take = ({ key, rate, data }) => {
      const buffer = ctx.createBuffer(data.length, data[0].length, rate)
      data.forEach((x, i) => buffer.copyToChannel(x, i))
      if (key === 'hall') convolver.buffer = buffer
      buffers.set(key, buffer)
    }
    finished = new Promise((done) => {
      const make = (shelf) => {
        if (ctx !== mine) return
        const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' })), made = []
        try {
          worker = new Worker(url)
        } catch {
          return done()
        }
        worker.onmessage = ({ data }) => {
          if (!data.done) {
            made.push(data)
            return take(data)
          }
          worker.terminate()
          worker = null
          URL.revokeObjectURL(url)
          try {
            const store = shelf?.transaction('orchestra', 'readwrite').objectStore('orchestra')
            store?.clear()
            store?.put(made, stamp)
          } catch {}
          done()
        }
        worker.postMessage(want)
      }
      if (offline) return make()
      try {
        const open = indexedDB.open('strata-orchestra')
        open.onupgradeneeded = () => open.result.createObjectStore('orchestra')
        open.onerror = () => make()
        open.onsuccess = () => {
          const read = open.result.transaction('orchestra').objectStore('orchestra').get(stamp)
          read.onerror = () => make()
          read.onsuccess = () => {
            if (!read.result) return make(open.result)
            if (ctx !== mine) return
            for (const part of read.result) take(part)
            done()
          }
        }
      } catch {
        make()
      }
    })
    loud()
    if (offline) return
    for (const type of ['visibilitychange', 'pointerup', 'keydown']) document.addEventListener(type, rest, true)
    timer = setInterval(tick, 120)
    rest()
  }

  const release = () => {
    if (!ctx) return
    clearInterval(timer)
    worker?.terminate()
    worker = null
    const old = ctx
    if (!offline) {
      for (const type of ['visibilitychange', 'pointerup', 'keydown']) document.removeEventListener(type, rest, true)
      out?.gain.setTargetAtTime(0, old.currentTime, .04)
      setTimeout(() => old.close().catch(() => {}), 200)
    }
    ctx = out = hall = mix = music = stage = land = piece = ending = finished = null
    queue = []
    live = []
    musicAt = bigAt = duckedUntil = 0
    foughtAt = movedAt = blowAt = landAt = -9
    fights = []
    sounding = []
    buffers.clear()
    for (const k in running) delete running[k]
    for (const k in recent) delete recent[k]
    for (const k in next) next[k] = 0
  }

  const fight = ({ by, result = 'stand', side = 0, city = false, after: wait = 0 } = {}) => {
    const none = { hit: () => {}, stop: () => {} }
    if (!ctx || !offline && ctx.state !== 'running') return none
    const now = ctx.currentTime
    fights = fights.filter((at) => at > now - 1.2)
    const crowd = fights.length
    if (crowd >= 4) return none
    fights.push(now)
    foughtAt = now
    const [gait, missile] = units[by] ?? [, 'bow']
    const weapon = missile === 'bow' ? 'arrow' : missile ?? (gait === 'horse' ? 'hoof' : ['Spearman', 'Pikeman', 'Hoplite'].includes(by) ? 'spear' : 'blade')
    const level = .62 ** crowd
    const wind = crowd < 3 && shot(`wind:${weapon}`, .8 * level, side, .1)
    const blow = shot(`hit:${weapon}`, level, side, .14)
    const wall = city && shot('hit:stone', .45 * level, side, .14)
    const after = crowd < 4 && shot(`end:${result}`, .8 * level, side, .18)
    if (wind) wind.start(now + wait)
    duck(now + wait)
    let over = false
    const hush = () => wind && wind.volume.gain.setTargetAtTime(0, ctx.currentTime, .012)
    return {
      hit: () => {
        if (over || !ctx) return
        over = true
        const at = ctx.currentTime
        if (!['gun', 'cannon'].includes(weapon)) hush()
        blow?.start(at)
        if (wall) wall.start(at)
        if (after) after.start(at + .14)
        const lines = { kill: { trumpets: '@.55 D4:.5 A4:2', horns: 'r:.5 @.6 D4+F#4:2' }, loss: { cellos: '@.7 F3 D3:2.5', basses: '@.5 r D2:2.5' } }[result]
        if (crowd > 1 || !lines) return
        const to = bus(stage, .8)
        for (const event of written(lines, at + .17, .2)) note(event, to)
        setTimeout(() => [to.dry, to.wet].forEach((g) => g.disconnect()), 6000)
      },
      stop: () => {
        over = true
        if (ctx) hush()
      },
    }
  }

  const move = (unit, tiles, ms, side = 0, wait = 0) => {
    const none = { stop: () => {} }
    if (!ctx || !tiles?.length || !offline && ctx.state !== 'running') return none
    const now = ctx.currentTime, long = Math.min(900, ms ?? 110 * tiles.length) / 1000, gait = units[unit]?.[0] ?? 'foot'
    const [pace, gain] = { foot: [.058, .34], horse: [.042, .28], wheels: [.09, .3], tank: [.085, .3], rotor: [.07, .32] }[gait]
    movedAt = now
    const steps = []
    for (let at = 0; at < long - .02; at += pace * (.85 + Math.random() * .3)) {
      const tile = tiles[Math.floor(at / long * tiles.length)]
      const ground = typeof tile === 'string' ? tile : tile.terrain < 3 || tile.feature >= 3 ? 'water' : tile.hills || tile.terrain === 8 ? 'stone' : tile.terrain >= 5 ? 'sand' : 'grass'
      const step = shot(`step:${gait !== 'rotor' && (ground === 'water' || gait === 'foot') ? ground : gait === 'horse' ? 'hoof' : gait}`, gain, side)
      if (!step) continue
      step.start(now + wait + at)
      steps.push(step.source)
      const under = gait !== 'foot' && gait !== 'rotor' && ground !== 'water' && shot(`step:${ground}`, gain * .45, side)
      if (under) {
        under.start(now + wait + at)
        steps.push(under.source)
      }
    }
    return { stop: () => steps.forEach((source) => source.stop()) }
  }

  const acts = (list, { rules, tiles = [], where = () => 0, fast = false } = {}) => {
    const blows = [], moving = [], touched = []
    const heard = {
      hit: (act) => {
        const i = Math.max(0, blows.findIndex((b) => b.act === act), blows.findIndex((b) => b.act.at === act?.at))
        blows.splice(i, 1)[0]?.sound.hit()
      },
      stop: () => {
        for (const b of blows.splice(0)) b.sound.stop()
        for (const step of moving) step.stop()
        for (const source of touched) source.stop()
      },
    }
    if (!ctx || !list?.length || !offline && ctx.state !== 'running') return heard
    const theirs = list.some((a) => (a.k === 'move' ? a.owner : a.k === 'hit' ? a.by : 0) !== 0)
    const pace = (fast ? .6 : 1) * (theirs ? .85 : 1)
    const against = (a) => theirs && a.k === 'hit' && a.foe === 0
    const rest = Math.min(.7, .2 * pace * Math.max(0, ...list.map((a) => a.k === 'move' ? a.path.length - 1 : 0)) + .06)
    const touch = (name, gain, side, at) => {
      const one = shot(name, gain, side, .2)
      if (!one) return
      one.start(ctx.currentTime + at)
      touched.push(one.source)
    }
    const ready = new Map()
    let queue = 0, started = 0, fought = 0, clashed = 0
    const merged = new Set()
    const lands = (at) => landAt = Math.max(landAt, ctx.currentTime + at)
    for (const [n, act] of list.entries()) {
      if (merged.has(act)) continue
      const slot = !theirs ? queue : against(act) ? ((list.some((a) => a.k === 'move') ? rest : 0) + Math.min(.24, .12 * fought++)) * pace : Math.min(.3, .05 * started++) * pace
      const at = Math.max(slot, ready.get(act.id) ?? 0)
      const side = where(act.k === 'move' ? act.path.at(-1) : act.k === 'hit' ? act.at : act.hex)
      const unseen = side === null || side === undefined
      if (act.k === 'move' && act.path.length > 1) {
        const long = Math.min(theirs ? .7 : .9, .2 * (act.path.length - 1)) * pace
        if (!unseen) lands(at + long)
        if (!unseen) moving.push(move(rules?.units[act.type]?.name, act.path.map((hex) => tiles[hex] ?? 'grass'), long * 1000, side, at))
        ready.set(act.id, at + long)
        const wet = (hex) => tiles[hex]?.terrain < 3, sails = wet(act.path.at(-1))
        if (!unseen && act.owner === 0 && tiles[act.path[0]] && wet(act.path[0]) !== sails) {
          const cue = moments[sails ? 'embark' : 'disembark'], to = bus(stage, .8)
          for (const event of written(cue.lines, ctx.currentTime + at, cue.beat)) note(event, to)
          setTimeout(() => [to.dry, to.wet].forEach((g) => g.disconnect()), (at + cue.length + 6) * 1000)
        }
        queue = at + long + .04
      } else if (act.k === 'hit') {
        const name = rules?.units[act.type]?.name ?? '', siege = rules?.units[act.type]?.class === 'siege', gun = /Cannon|Bombard|Artillery|Anti-Tank|Tank/.test(name)
        const aims = !!act.ranged || /Musketman|Infantry|Ranger|Machine Gun|Special Forces|Anti-Tank/.test(name)
        const contact = (aims ? siege || gun ? .34 : .3 : siege || name === 'Tank' ? .27 : .2) * pace
        const onward = list.slice(n + 1).find((a) => a.k === 'move' && a.id === act.id && a.path.at(-1) === act.at && a.path[0] === act.from)
        const over = at + contact + (act.ranged ? .2 : onward ? .28 : .25) * pace
        clashed = Math.max(clashed, at + contact + .1)
        if (onward) {
          merged.add(onward)
          if (!unseen) moving.push(move(name, onward.path.map((hex) => tiles[hex] ?? 'grass'), .2 * pace * 1000, side, at + contact + .06 * pace))
        }
        if (!unseen) lands(over)
        const lost = act.dead === 1 && act.foe === 0 || act.dead === 2 && act.by === 0
        if (!unseen) blows.push({ act, sound: fight({ by: act.tower >= 0 ? undefined : rules?.units[act.type]?.name ?? 'Warrior', result: lost ? 'loss' : act.dead ? 'kill' : 'stand', side, city: act.city >= 0, after: Math.max(0, at + contact - (siege || gun ? .22 : .2) * pace) }) })
        ready.set(act.id, over)
        if (!unseen) blowAt = Math.max(blowAt, ctx.currentTime + at + contact)
        queue = over
      } else if (!unseen && (act.k === 'found' || act.k === 'taken')) {
        const when = act.k === 'taken' ? Math.max(at, clashed) + .2 * pace : at
        touch(`act:${act.k}`, 1, side, when)
        lands(when)
      }
      else if (!unseen && act.k === 'gone' && act.owner === 0) touch('end:loss', .35, side, at)
    }
    return heard
  }

  return {
    start: ({ seed: run = 1, nation: who = 0, era: age = 0, context, music: wanted = true, over } = {}) => {
      const changed = asked && run !== seed
      asked = true
      seed = run
      nation = (who % nations.length + nations.length) % nations.length
      era = Math.max(0, Math.min(8, age))
      quiet = !wanted
      if (ctx && ending && over === false) {
        ending = null
        musicAt = ctx.currentTime + 1
      }
      if (ctx && changed) {
        ending = foe = null
        warred = false
        if (!piece || piece.kind === 'bed menu') musicAt = ctx.currentTime + 1
      }
      if (context) muted = false
      if (!ctx && !muted) {
        try {
          build(context)
        } catch {
          release()
        }
      }
      if (offline) return finished.then(pump)
      if (ctx && ctx.state !== 'running') rest()
      return finished
    },
    volume: (v, part) => {
      const to = Math.max(0, Math.min(1, v))
      if (part) {
        parts[part] = to
        if (mix) fade(mix[part], to, ctx.currentTime, .06)
      } else {
        level = to
        loud()
      }
    },
    mute: (on) => {
      muted = !!on
      if (muted) release()
      else if (!ctx && asked) {
        try {
          build()
        } catch {
          release()
        }
      }
    },
    scene: (seen) => {
      if (weights.war >= .4 && !(seen.war >= .4)) warred = true
      for (const k in weights) weights[k] = Math.max(0, Math.min(1, seen[k] ?? 0))
      if (seen.leader >= 0) foe = seen.leader % nations.length
      if (offline && ctx && buffers.size) layer()
    },
    play: (cue, winner, side = 0) => {
      if (!ctx || !offline && ctx.state !== 'running') return
      const brief = !!cue?.endsWith(' short'), name = brief ? cue.slice(0, -6) : cue
      const now = ctx.currentTime + .03
      const picked = name?.match(/^select (.+)$/)?.[1], worked = name?.match(/^work (.+)$/)?.[1]
      if (picked) shot('ui:select', 1, side)?.start()
      else if (buffers.has(`ui:${name}:0`)) {
        shot(`ui:${name}`, 1, side)?.start()
        if (name !== 'end turn') return
      }
      if (name?.startsWith('hit') && now - foughtAt < 1.5 || name?.startsWith('march') && now - movedAt < .8) return
      if (name === 'theme' || name?.endsWith(' music')) {
        ending = null
        told = true
        begin(name === 'theme' ? 'theme' : name.slice(0, -6), now)
        if (offline) for (const event of queue.splice(0)) note(event, piece)
        return
      }
      const heard = name?.match(/^nation (\d)$/)
      const chosen = name?.match(/^nation theme (\d)$/)
      const [, deed, unit] = name?.match(/^(march|hit) (.+)$/) ?? []
      const closing = ['victory', 'domination', 'defeat', 'space won', 'space lost'].includes(name)
      const n = nations[((heard ?? chosen)?.[1] ?? nation) % nations.length]
      const tune = beats(n.motif)
      const entry = heard ? { length: tune * n.beat, weight: 1.5, beat: n.beat, lines: { [n.lead]: `@.6 ${n.motif}`, basses: `@.35 D2:${tune}` } }
        : chosen ? (() => {
          const head = 'D4:1.5 A4:2.5 G4 F4 E4:2 D4:4'.replace(/[A-G](?=\d)/g, (pitch) => n.shade?.[pitch] ?? pitch)
          const low = n.lead === 'cellos', high = n.lead === 'flute'
          const [root, fifth] = n.chords[0].split(' ')
          return { length: 12 * n.beat, weight: 1.2, beat: n.beat, lines: {
            [n.lead]: `@.6 ${head.replace(/(?<=[A-G]#?)\d/g, (octave) => +octave + (high ? 1 : low ? -1 : 0))}`,
            [n.lead === 'horns' ? 'cellos' : 'horns']: `r:6 @.3 ${fifth}:6`,
            basses: `@.3 ${root}:12`,
            ...n.pulse && { [n.pulse]: `r:2 ${Array(4).fill('@.35 x @.2 x:.5 x:.5').join(' ')}` },
          } }
        })()
        : name === 'victory' ? (() => {
          const whole = tune + beats(n.answer), beat = Math.min(.9, 22 / (whole + 6))
          const [floor, pad] = harmony(n, tune)
          return { length: (whole + 6) * beat, weight: 1, beat, full: true, lines: {
            horns: `@.6 ${n.motif} @.75 ${n.answer} D4+F#4+A4:6`,
            violins: `r:${tune} @.65 ${n.answer} @.85 F#5+A5+D6:6`,
            cellos: `@.45 ${pad} @.55 ${pad} @.7 D2+A2+F#3:6`,
            basses: `@.4 ${floor} @.5 ${floor} @.6 D2:6`,
            timpani: `r:${tune} @.45 D2 r:${whole - tune - 3} A2~2 @.7 D2`,
          } }
        })()
        : name === 'domination' ? (() => {
          const beat = Math.min(1.1, 20 / (tune + 8)), bar = tune / n.chords.length
          const [floor, pad] = harmony(n, tune)
          return { length: (tune + 8) * beat, weight: .72, beat, full: true, lines: {
            horns: `@.75 ${n.motif} @1 D4+F#4+A4:8`,
            trumpets: `@.6 ${n.motif} @1 A5:8`,
            brass: `@.65 ${pad} @1 D2+D3+F#3+A3:8`,
            basses: `@.55 ${floor} @.7 D2:8`,
            choir: `r:${tune - bar} @.55 E3+A3+E4:${bar}^ @1 D3+A3+F#4+D5:8`,
            violins: `r:${tune} @1 F#5+A5+D6:8`,
            drum: `${Array(Math.floor(tune / 2)).fill('@.75 x @.45 x').join(' ')} r:${tune % 2} @1 x`,
            timpani: `r:${tune - 2} @.7 A2~2 @1 D2~6 D2:2`,
            swell: `r:${Math.max(0, tune - 2.7 / beat)} @.8 x`,
            cymbal: `r:${tune} @1 x`,
            tamtam: `r:${tune} @.7 x`,
          } }
        })()
        : name === 'defeat' ? (() => {
          const theirs = winner >= 0 ? nations[winner % nations.length] : rival(), first = beats(theirs.motif)
          const last = n.motif.split(' ').slice(0, -Math.ceil(n.motif.split(' ').length / 3)).join(' ')
          const beat = Math.min(.9, 24 / (first + 2 + beats(last)))
          const [floor, pad] = harmony(theirs, first)
          return { length: (first + 2 + beats(last)) * beat, weight: 1.9, beat, full: true, lines: {
            [theirs.lead]: `@.85 ${theirs.motif}`,
            [theirs.second === n.lead ? 'muted' : theirs.second]: `@.5 ${theirs.motif}`,
            basses: `@.55 ${floor}`,
            cellos: `@.45 ${pad}`,
            timpani: `@.4 D2 r:${first - 1} @.3 D2~2`,
            reed: `r:${first + 2} @.9 ${last}`,
          } }
        })()
        : name === 'space won' ? (() => {
          const beat = Math.min(.8, 18 / (tune + 8))
          const [floor, pad] = harmony(n, tune)
          return { length: (tune + 8) * beat, weight: 1, beat, full: true, lines: {
            flute: `@.6 ${n.motif} @.7 D6:8`,
            violins: `r:${tune} @.75 D5+F#5:2 E5+A5:2 F#5+D6:4^`,
            choir: `@.3 ${pad} @.65 D3+A3+E4:4^ D3+A3+F#4+D5:4`,
            cellos: `@.4 ${pad} @.6 D2+A2+F#3:8`,
            basses: `@.35 ${floor} @.5 D2:8`,
            harp: `r:${tune} %.25 @.65 D3 A3 D4 E4 F#4 A4 D5 E5 F#5 A5 D6 E6`,
            horns: `r:${tune} @.7 D4+A4:4^ D4+F#4+A4:4`,
            timpani: `r:${tune - 2} @.4 A2~2 @.7 D2~4 D2:2`,
            cymbal: `r:${tune} @.55 x`,
          } }
        })()
        : name === 'space lost' ? (() => {
          const theirs = winner >= 0 ? nations[winner % nations.length] : rival(), first = beats(theirs.motif)
          const beat = Math.min(.85, 19 / (first + 8))
          const [floor, pad] = harmony(theirs, first)
          return { length: (first + 8) * beat, weight: 1.7, beat, full: true, lines: {
            flute: `@.6 ${theirs.motif} @.4 A5:8`,
            violins: `@.35 ${theirs.motif} @.3 D5+A5:8`,
            choir: `@.3 ${pad} @.35 D3+A3+E4:8`,
            basses: `@.45 ${floor} @.35 D2:8`,
            muted: `r:${first} @.6 ${n.motif.split(' ').slice(0, 3).join(' ')} D4:4`,
            harp: `r:${first} %2 @.4 D5 A4 F4 D4`,
            timpani: `r:${first} @.35 D2~3`,
          } }
        })()
        : name === 'moon landing' ? { length: 13, weight: 1.1, beat: .8, full: true, lead: .8, lines: {
          violins: '@.16 A5:6^ @.3 D6:6^ @.45 E6+A5:4',
          choir: 'r:4 @.3 D4+A4:4^ @.55 D4+G4+B4:4^ @.7 E4+A4+C#5:4',
          horns: `r:5 @.5 ${n.motif.split(' ').slice(0, 5).join(' ')} A4:3^`,
          cellos: 'r:4 @.35 D3+A3:4 G2+D3:4 A2+E3:4',
          basses: 'r:8 @.35 G1:4 A1:4',
          harp: 'r:8 %.33 @.35 D4 E4 F#4 A4 B4 D5 E5 F#5 A5 B5 D6 E6',
          timpani: 'r:10 @.35 A2~2 @.55 A2',
        } }
        : picked ? moments[`select ${picked === 'city' || picked === 'Builder' ? picked.toLowerCase() : units[picked]?.[0] ?? units[picked]?.[1] ?? (units[picked] ? 'blade' : 'civil')}`]
        : name === 'end turn' ? moments['turn breath']
        : worked ? moments[`work ${worked.toLowerCase()}`] ?? moments[`work ${/Mine|Quarry/.test(worked) ? 'stone' : /Camp|Pasture/.test(worked) ? 'herd' : 'field'}`]
        : deed ? moments[`${deed} ${units[unit]?.[deed === 'march' ? 0 : 1]}`] ?? moments[deed]
        : moments[name === 'wonder' && era > 5 ? 'wonder late' : name === 'era' && moments[`era ${era}`] ? `era ${era}` : name?.replace(/^(moon|cap|army|lost|score|space|lead|ahead) ?\d+$/, '$1')]
      if (!entry || name === 'hit' && (blowAt > now - .1 || recent.hit?.some((at) => at > now - 2))) return
      const { weight, beat, full, lead = 0, from = 0 } = entry
      const lines = entry.else ? [entry.lines, ...entry.else][(rounds[name] = (rounds[name] ?? -1) + 1) % (entry.else.length + 1)] : entry.lines
      const events = written(lines, 0, beat).filter(([at]) => !brief || closing || at >= from * beat - .05 && at < (from + 2) * beat - .05)
      for (const event of events) {
        if (brief && !closing) {
          event[0] -= from * beat
          event[3] = Math.min(event[3], 2 * beat)
        }
      }
      const length = brief && !closing ? 2 * beat + .6 : entry.length
      const past = recent[name] = (recent[name] ?? []).filter((s) => s > now - 2)
      const big = length > 2
      const after = ['unit lost', 'victory near', 'hurt'].includes(name) ? blowAt + .35 : ['camp', 'village', 'city lost', 'city taken', 'capital lost'].includes(name) ? landAt : 0
      let t = Math.max(now, after, past.length ? past.at(-1) + (big ? length * .8 : Math.max(.13, length * .6)) : now)
      if (big && !closing) t = Math.max(t, bigAt)
      if (!closing && (t - Math.max(now, after) > (big ? name.startsWith('space') || name === 'capital lost' ? 12 : 3.5 : .7) || past.length > 4 || ending && big)) return
      past.push(t)
      if (big) bigAt = t + Math.min(length * .75, 5)
      if (big) duckedUntil = t + lead + length
      if (closing) {
        if (ending) fade(ending, 0, now, .3)
        if (piece) fade(piece, 0, now, .6)
        queue = []
      }
      const to = bus(stage, weight * .7 ** (past.length - 1))
      if (side) {
        const place = ctx.createStereoPanner()
        place.pan.value = Math.max(-1, Math.min(1, side)) * .7
        to.dry.disconnect()
        to.dry.connect(place).connect(stage.dry)
      }
      if (closing) {
        to.scene = ['victory', 'domination', 'space won'].includes(name) ? 'won' : 'lost'
        ending = to
        musicAt = t + lead + length + 8
      }
      if (big) {
        for (const g of [music.dry.gain, music.wet.gain]) {
          g.cancelScheduledValues(now)
          g.setTargetAtTime(full ? .03 : .3, now, .25)
          g.setTargetAtTime(.75, t + lead + length, 1.5)
        }
      }
      for (const event of events) {
        event[0] += t + lead
        note(event, to)
      }
      setTimeout(() => [to.dry, to.wet].forEach((g) => g.disconnect()), (t - now + lead + length + 8) * 1000)
      const painted = name === 'capital lost' ? 'city lost' : name
      if (big && !held && !quiet && !ending && scenes[painted]) begin(`bed ${painted}`, t + lead + length - .5)
    },
    bed: (name) => {
      const next = scenes[name] ? name : null
      if (next === held) return
      held = next
      if (!ctx) return
      if (held) begin(`bed ${held}`, ctx.currentTime + .3)
      else if (piece?.kind === 'bed menu') {
        queue = []
        fade(piece, 0, ctx.currentTime, .6)
        musicAt = ctx.currentTime + 1.5
      }
      if (offline) for (const event of queue.splice(0)) note(event, piece)
    },
    fight,
    move,
    acts,
    sample: (key, buffer) => own.set(key, buffer),
    memory: () => [...buffers.values()].reduce((sum, b) => sum + b.length * b.numberOfChannels * 4, 0),
    stop: () => {
      release()
      asked = told = false
    },
  }
}
