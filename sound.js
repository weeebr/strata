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
  { lead: 'horns', second: 'trumpets', beat: .75, motif: 'D4 D4 A4:1.5 A4:.5 B4 A4 F#4:2 G4 G4 B4 G4 A4:4', answer: 'F#4 F#4 B4:1.5 B4:.5 C#5 B4 A4:2 G4 F#4 E4 C#4 D4:4', chords: ['D2 A2+F#3', 'D2 A2+F#3', 'G1 B2+D3', 'A1 C#3+E3'], pulse: 'snare' },
  { lead: 'oboe', second: 'reed', beat: .85, motif: 'A4:3 A#4:.5 A4:.5 G4:2 F#4:2 G4 A4 A#4 C5 A4:4', answer: 'D5:2 C5 A#4 A4:2 G4:.5 F#4:.5 G4 F#4:2 D#4:2 D4:4', chords: ['D2 A2+D3', 'D2 A2+D3', 'D2 A2+D3', 'D2 A2+D3'], pulse: '' },
  { lead: 'cellos', second: 'horns', beat: .55, motif: 'D3 A3:.5 D4 C4:.5 A3 D4:.5 F4 E4:.5 C4 A3:.5 G3 C4:.5 A3:1.5 D3:4.5', answer: 'F3 C4:.5 F4 E4:.5 C4 D4:.5 G4 F4:.5 D4 C4:.5 A3 G3:.5 E3:1.5 D3:4.5', chords: ['D2 A2+D3', 'D2 A2+D3', 'C2 G2+C3', 'D2 A2+D3'], pulse: 'taiko' },
  { lead: 'flute', second: 'oboe', beat: .65, motif: 'D5:.5 E5:.5 F5 E5:.5 D5:.5 C5:.5 D5:.5 E5:.5 G5 F5:.5 E5:1.5 A5 G5:.5 F5 E5:.5 D5:.5 E5:.5 C5 A4:.5 D5:2.5', answer: 'F5:.5 G5:.5 A5 G5:.5 F5:.5 E5:.5 D5:.5 E5:.5 F5 D5:.5 C5:1.5 E5 F5:.5 G5 E5:.5 D5:.5 C5:.5 E5 C#5:.5 D5:2.5', chords: ['D2 F3+A3', 'C2 E3+G3', 'F2 A3+C4', 'D2 F3+A3'], pulse: '' },
  { lead: 'horns', second: 'cellos', beat: .9, motif: 'A4:2 E4:2 D4:4 A4 G4 E4:2 D4:4', answer: 'D5:2 A4:2 G4:4 C5 A4 G4:2 A4:4', chords: ['D2 A2+D3', 'D2 A2+D3', 'C2 G2+E3', 'D2 A2+D3'], pulse: '' },
  { lead: 'flute', second: 'violins', beat: .8, motif: 'D5:1.5 E5:.5 F#5 A5 B5:2 A5:2 F#5 E5 D5 E5 D5:4', answer: 'A5:1.5 B5:.5 D6 B5 A5:2 F#5:2 E5 F#5 A5 E5 D5:4', chords: ['D2 A2+F#3', 'B1 F#2+D3', 'G1 D3+B3', 'D2 A2+F#3'], pulse: '' },
]

const theme = { beat: .833, lines: {
  horns: '@.6 D4:1.5 A4:2.5 G4 F4 E4:2 D4:1.5 F4:.5 A#4:2 A4:4^ @.45 F4+A4:4 F4+A#4:4 E4+G4:4 F4+A4:4 G4+A#4:4 F4+A#4:4 E4+A4:4 E4+A4:4^ r:16 @.9 F4+A4:4 F4+A#4:4 F4+A4:2 E4+G4:2 G4+A#4:2 E4+A4:2 D4+F#4+A4:8',
  violins: 'r:16 @.6 D5:1.5 E5:.5 F5 A5 A#5:2 A5 G5 G5:1.5 F5:.5 E5 C5 D5:4 @.75 G5:1.5 A5:.5 A#5 D6 D6:2 C6 A#5 A5:2 D5 E5 C#5:2 E5 A5^ r:16 @.95 D5:1.5 E5:.5 F5 A5 A#5:2 A5 G5 A5:2 G5 E5 G5:2 C#5 E5 D5+F#5+D6:8',
  'violins.2': 'r:64 @.8 F5:4 F5:4 F5:2 E5:2 G5:2 E5:2 A5:8',
  trumpets: 'r:64 @.95 D5:1.5 E5:.5 F5 A5 A#5:2 A5 G5 A5:2 G5 E5 G5:2 C#5 E5 D5:8',
  brass: 'r:64 @.85 D3+A3:4 D3+F3+A#3:4 C3+F3+A3:2 C3+E3+G3:2 D3+G3+A#3:2 C#3+E3+A3:2 @1 D2+D3+F#3+A3:8',
  choir: 'r:32 @.3 C4+F4:4 C4+E4:4 A3+F4:4 A#3+D4:2 C4+E4:2^ r:16 @.9 D3+A3+F4:4 D3+A#3+F4:4 C3+A3+F4:2 C3+G3+E4:2 D3+A#3+G4:2 C#3+A3+E4:2 D3+A3+F#4+D5:8',
  cellos: '@.45 A2+D3:8 F2+D3:4 E2+C#3:4 @.5 F3+A3:4 F3+A#3:4 E3+G3:4 F3+A3:4 G3+A#3:4 F3+A#3:4 E3+A3:4 E3+C#4:4^ @.4 F2+C3+A3:4 E2+C3+G3:4 D2+A2+F3:4 A#1+F2+D3:2 C2+G2+E3:2^ @.85 D2+A2:4 A#1+F2:4 F2+C3:2 C2+G2:2 G2+D3:2 A2+E3:2 D2+A2+F#3:8',
  basses: '@.45 D2:8 A#1:4 A1:4 @.6 D2:4 A#1:4 C2:4 D2:4 G1:4 A#1:4 A1:4 A1:4^ @.35 F2:4 E2:4 D2:4 A#1:2 C2:2^ @.9 D2:4 A#1:4 F2:2 C2:2 G1:2 A1:2 D2:8',
  spicc: 'r:16 %.5 @.45 D3 D3 A2 D3 D3 D3 A2 D3 A#2 A#2 F2 A#2 A#2 A#2 F2 A#2 C3 C3 G2 C3 C3 C3 G2 C3 D3 D3 A2 D3 D3 D3 A2 D3 @.6 G2 G2 D3 G2 G2 G2 D3 G2 A#2 A#2 F2 A#2 A#2 A#2 F2 A#2 A2 A2 E2 A2 A2 A2 E2 A2 A2 A2 E2 A2 C#3 E3 A3 C#4',
  flute: 'r:48 @.6 C5:1.5 A4:.5 F5:2 E5:1.5 D5:.5 C5:2 D5 F5 A5:2 G5 F5 E5:2',
  oboe: 'r:56 @.4 F4:2 A4:2 A#4:2 C5:2^',
  harp: 'r:48 %.5 @.5 F3 A3 C4 F4 A4 F4 C4 A3 E3 G3 C4 E4 G4 E4 C4 G3 D3 F3 A3 D4 F4 D4 A3 F3 A#2 D3 F3 A#3 C3 E3 G3 C4',
  timpani: '@.35 D2~3 r:9 @.4 A2~4 @.55 D2:4 A#2:4 r:4 D2:4 @.65 D2:4 r:4 A2:4 A2~4 r:14 @.9 A2~2 D2 r:.5 D2:.5 A2 D2 A#2 r:.5 A#2:.5 F2 A#2 F2:2 C2:2 G2:2 A2~2 D2~6 D2:2',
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
  discovery: { length: 2.4, weight: 1.1, beat: .4, lines: { harp: '%.2 @.6 D4 E4 F#4 G#4 A4 B4 C#5 D5 E5 F#5 A5', violins: '@.35 D5+F#5:4^', flute: '@.6 r:2 A5:.5 B5 E6:2', cellos: '@.3 D3+A3:4' } },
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
  village: { length: 1.8, weight: 1.3, beat: .3, lines: { reed: '%.5 @.6 D4 F#4 A4 B4 A4:2.5', harp: '@.55 D3+A3+D4:2 G3+D4+B4:2', wood: 'r:.5 @.5 x x' } },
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
  era: { length: 3.2, weight: 1.1, beat: .45, lines: {
    timpani: '@.45 A2~1.5 r:.5 @.6 D2',
    horns: 'r @.65 A3:.5 D4:.5 E4:.5 F#4:.5 A4:4^',
    violins: 'r:3 @.45 A4+E5:4^',
    cellos: 'r:3 @.45 D2+A2+F#3:4',
    harp: 'r:2 %.2 @.55 D3 A3 D4 E4 F#4 A4 D5 E5 F#5',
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
  'your turn': { length: 1.6, weight: 1, beat: .35, lines: { horns: '@.5 A3 D4:2.5', harp: 'r @.55 D4:.3 A4' }, else: [
    { harp: '%.3 @.5 D4 F#4 A4:2' },
    { cellos: '@.4 A2 D3:2.5', harp: 'r @.35 F#4' },
    { harp: '%.3 @.45 A4 E4 D4:2' },
    { flute: '@.35 A5:.6 D5:2', harp: 'r @.3 D4' },
    { horns: '@.35 D4 A3:2.5' },
  ] },
  'unit lost': { length: 3, weight: 1, beat: .6, lines: { cellos: '@.6 A3 F3 D3:2.5', basses: '@.45 r:2 D2:2.5', drum: '@.35 r:2 x' } },
  grow: { length: .9, weight: 1.2, beat: .2, lines: { harp: '@.65 D4 A4 D5:2', flute: 'r @.55 F#5:2' } },
  select: { length: .12, weight: 1, beat: .1, lines: { wood: '@.55 x' } },
  button: { length: .1, weight: 1, beat: .1, lines: { paper: '@.7 x', wood: '@.2 x' } },
  order: { length: .35, weight: 1, beat: .12, lines: { leather: '@.85 x', metal: 'r:.7 @.65 x' } },
  march: { length: .8, weight: 1, beat: .19, lines: { leather: '@.75 x @.5 x @.8 x @.55 x', paper: 'r:.5 @.25 x x x x' } },
  build: { length: .9, weight: 1, beat: .24, lines: { wood: '@.85 x @.65 x @.9 x', leather: '@.4 x x x', metal: 'r:2 @.35 x' } },
  hit: { length: .4, weight: 1, beat: .1, lines: { taiko: '@.75 x', metal: '@.9 x', leather: 'r:.5 @.8 x' } },
  'march horse': { length: .9, weight: 1, beat: .1, lines: { hoof: '@.75 x:.7 @.55 x:.7 @.85 x:2 @.7 x:.7 @.5 x:.7 @.8 x', leather: 'r:2 @.3 x r:2 x' } },
  'march wheels': { length: 1, weight: 1, beat: .2, lines: { wood: '@.5 x:.6 @.3 x:.4 x:1.2 @.55 x:.6 @.3 x', rumble: '@.25 x', leather: '@.4 x:2 x' } },
  'march tank': { length: 1, weight: 1, beat: .12, lines: { rumble: '@.85 x', metal: '@.45 x:1.5 x:1.5 x:1.5 x:1.5 x' } },
  'hit bow': { length: .7, weight: 1, beat: .1, lines: { arrow: '@.8 x:.6 @.6 x', leather: 'r:2.6 @.9 x:.7 @.6 x', wood: '@.7 x' } },
  'hit gun': { length: .9, weight: .9, beat: .1, lines: { shot: '@.85 x:.6 @.6 x:1.1 @.75 x', leather: 'r:4 @.6 x' } },
  'hit cannon': { length: 1.8, weight: 1, beat: .1, lines: { boom: '@.9 x:4 @.35 x', shot: '@.65 x', wood: 'r:6 @.6 x x', leather: 'r:7 @.5 x' } },
  'hit stone': { length: 1.3, weight: 1, beat: .1, lines: { wood: '@.8 x @.5 x', arrow: 'r:2 @.45 x', boom: 'r:6 @.4 x', leather: 'r:6 @.9 x x' } },
}

const beds = {
  surf: { noise: 'brown', rate: .9, type: 'lowpass', freq: 640, q: .4, level: .25, every: [5, 6], rise: [1.2, 1.4], fall: 1.4, sway: [.35, 1.7], bend: 1.3 },
  wind: { noise: 'pink', rate: .7, type: 'bandpass', freq: 430, q: .9, level: .38, every: [2.5, 6], rise: [.8, 1.8], fall: 1.6, sway: [.55, 1.6], bend: .5 },
  town: { noise: 'brown', rate: 1.7, type: 'bandpass', freq: 480, q: .8, level: .2, every: [.35, .8], rise: [.1, .2], fall: .2, sway: [.7, 1.35], bend: .2 },
}

const units = {
  Warrior: [], Swordsman: [], Spearman: [], Pikeman: [], Hoplite: [], Legionary: [], Berserker: [],
  Archer: [, 'bow'], Crossbowman: [, 'bow'], 'Repeating Crossbow': [, 'bow'],
  Horseman: ['horse'], Knight: ['horse'], Cavalry: ['horse'], 'War Chariot': ['horse'], 'Horse Archer': ['horse', 'bow'],
  Musketman: [, 'gun'], Rifleman: [, 'gun'],
  Catapult: ['wheels', 'stone'], Cannon: ['wheels', 'cannon'], Tank: ['tank', 'cannon'],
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
      ...section('horns'),
      ...section('basses'),
      ...section('cellos'),
      percussion.timpani,
      touches,
      percussion.tamtam,
      percussion.swell,
      ...section('violins'),
      ...section('oboe'),
      ...section('flute'),
      ...section('spicc'),
      percussion.taiko,
      percussion.drum,
      ...zones.harp.map((midi) => () => harp(midi)),
      ...section('reed'),
      ...section('brass'),
      ...section('choir'),
      ...section('trumpets'),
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
  let mix = null, level = .8, rounds = 0, muted = false, asked = false, seed = 0, nation = 0, era = 0, turn = 0, told = false, quiet = false, warred = false
  let queue = [], musicAt = 0, bigAt = 0, ending = null, finished = null, live = [], foe = null, racing = 0
  const weights = { sea: 0, forest: 0, desert: 0, cold: 0, city: 0, height: 0, war: 0, rival: 0, race: 0, settled: 0 }
  const buffers = new Map(), own = new Map(), running = {}, recent = {}
  const next = { bird: 0, cricket: 0, hammer: 0 }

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
    if (kind === 'theme') return theme
    if (kind === 'war') return weights.war > .8 ? war : { beat: war.beat, lines: { ...war.lines, choir: 'r', ...count % 2 === 0 && { brass: 'r' } } }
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
    return { beat: n.beat, lines: {
      basses: `@.4 ${floor}`,
      cellos: `@.38 ${pad}`,
      [lead]: `@.6 ${phrase}`,
      ...count % 4 > 1 && { harp: `@.35 ${harp}` },
      ...era > 1 && count % 3 === 2 && { horns: `@.3 ${pad}` },
      ...n.pulse && era > 0 && { [n.pulse]: Array(Math.floor(total / 2)).fill('@.3 x @.18 x:.5 x:.5').join(' ') },
    } }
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
    musicAt = tail + ({ war: 0, race: 0, rivalry: 2, after: 2, theme: 6 }[kind] ?? 4 + Math.random() * 14) + resting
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
    hammer: [() => weights.city * (1 - weights.height * .5), (t, w) => {
      const tool = Math.random() < .6 ? 'wood' : 'metal', strikes = 2 + Math.floor(Math.random() * 3)
      for (let i = 0; i < strikes; i++) note([t + i * .44, tool, 0, 0, w * .3], land)
      return 2.5 + Math.random() * 5 / w
    }],
  }

  const layer = () => {
    const t = ctx.currentTime
    const wanted = { surf: weights.sea, wind: Math.max(weights.cold, weights.desert * .7, weights.height, weights.forest * .5, .2), town: weights.city * (1 - weights.height * .6) }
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
    if (!quiet && !ending) {
      const wanted = weights.war >= .4 ? 'war' : warred ? 'relief' : weights.race >= .5 ? 'race' : weights.rival >= .5 ? 'rivalry' : era > 0 || weights.settled >= .5 ? 'growth' : 'opening'
      const urgent = (kind) => kind === 'war' || kind === 'race'
      if (piece && piece.kind !== wanted && (urgent(wanted) || urgent(piece.kind))) begin(wanted, now + (wanted === 'war' ? 1.5 : wanted === 'relief' ? 6 : 3))
      if (!piece || now >= musicAt - 1) {
        begin(told ? wanted : 'theme', Math.max(musicAt, now + .15))
        told = true
      }
    } else if (!quiet && now >= musicAt - 1) begin('after', Math.max(musicAt, now + .15))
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
    const url = URL.createObjectURL(new Blob([`(${forge})()`], { type: 'text/javascript' }))
    worker = new Worker(url)
    finished = new Promise((done) => {
      worker.onmessage = ({ data }) => {
        if (data.done) {
          worker.terminate()
          worker = null
          URL.revokeObjectURL(url)
          return done()
        }
        const buffer = ctx.createBuffer(data.data.length, data.data[0].length, data.rate)
        data.data.forEach((x, i) => buffer.copyToChannel(x, i))
        if (data.key === 'hall') convolver.buffer = buffer
        buffers.set(data.key, buffer)
      }
    })
    worker.postMessage({ rate: ctx.sampleRate, zones: Object.fromEntries(Object.entries(orchestra).map(([name, spec]) => [name, spec.zones])) })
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
    musicAt = bigAt = 0
    buffers.clear()
    for (const k in running) delete running[k]
    for (const k in recent) delete recent[k]
    for (const k in next) next[k] = 0
  }

  return {
    start: ({ seed: run = 1, nation: who = 0, era: age = 0, context, music: wanted = true } = {}) => {
      const changed = asked && run !== seed
      asked = true
      seed = run
      nation = (who % nations.length + nations.length) % nations.length
      era = Math.max(0, Math.min(5, age))
      quiet = !wanted
      if (ctx && changed) {
        ending = foe = null
        warred = false
        musicAt = ctx.currentTime + 1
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
    play: (cue, winner) => {
      if (!ctx || !offline && ctx.state !== 'running') return
      const brief = !!cue?.endsWith(' short'), name = brief ? cue.slice(0, -6) : cue
      const now = ctx.currentTime + .03
      if (name === 'theme' || name?.endsWith(' music')) {
        ending = null
        told = true
        begin(name === 'theme' ? 'theme' : name.slice(0, -6), now)
        if (offline) for (const event of queue.splice(0)) note(event, piece)
        return
      }
      const heard = name?.match(/^nation (\d)$/)
      const [, deed, unit] = name?.match(/^(march|hit) (.+)$/) ?? []
      const closing = ['victory', 'domination', 'defeat'].includes(name)
      const n = nations[heard ? +heard[1] : nation]
      const tune = beats(n.motif)
      const entry = heard ? { length: tune * n.beat, weight: 1.5, beat: n.beat, lines: { [n.lead]: `@.6 ${n.motif}`, basses: `@.35 D2:${tune}` } }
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
          return { length: (first + 2 + beats(last)) * beat, weight: 1, beat, full: true, lines: {
            [theirs.lead]: `@.85 ${theirs.motif}`,
            [theirs.second === n.lead ? 'muted' : theirs.second]: `@.5 ${theirs.motif}`,
            basses: `@.55 ${floor}`,
            cellos: `@.45 ${pad}`,
            timpani: `@.4 D2 r:${first - 1} @.3 D2~2`,
            reed: `r:${first + 2} @.9 ${last}`,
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
        : deed ? moments[`${deed} ${units[unit]?.[deed === 'march' ? 0 : 1]}`] ?? moments[deed]
        : moments[name?.replace(/^(moon|cap|army|lost|score)\d$/, '$1')]
      if (!entry) return
      const { weight, beat, full, lead = 0, from = 0 } = entry
      const lines = entry.else ? [entry.lines, ...entry.else][rounds++ % (entry.else.length + 1)] : entry.lines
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
      let t = Math.max(now, past.length ? past.at(-1) + (big ? length * .8 : Math.max(.13, length * .6)) : now)
      if (big && !closing) t = Math.max(t, bigAt)
      if (!closing && (t - now > (big ? 3.5 : .7) || past.length > 4 || ending && big)) return
      past.push(t)
      if (big) bigAt = t + Math.min(length * .75, 5)
      if (closing) {
        if (ending) fade(ending, 0, now, .3)
        if (piece) fade(piece, 0, now, .6)
        queue = []
      }
      const to = bus(stage, weight * .7 ** (past.length - 1))
      if (closing) {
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
    },
    sample: (key, buffer) => own.set(key, buffer),
    memory: () => [...buffers.values()].reduce((sum, b) => sum + b.length * b.numberOfChannels * 4, 0),
    stop: () => {
      release()
      asked = told = false
    },
  }
}
