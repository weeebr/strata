import { moments, nations, units } from './sound-score.js'
import { beats, harmony } from './sound-write.js'

export const cueFor = (name, { nation, era, winner, rival }) => {
  const picked = name?.match(/^select (.+)$/)?.[1], worked = name?.match(/^work (.+)$/)?.[1]
  const heard = name?.match(/^nation (\d+)$/)
  const chosen = name?.match(/^nation theme (\d+)$/)
  const [, deed, unit] = name?.match(/^(march|hit) (.+)$/) ?? []
  const n = nations[((heard ?? chosen)?.[1] ?? nation) % nations.length]
  const tune = beats(n.motif)
  return heard ? { length: tune * n.beat, weight: 1.5, beat: n.beat, lines: { [n.lead]: `@.6 ${n.motif}`, basses: `@.35 D2:${tune}` } }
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
    : worked ? moments[`work ${worked.toLowerCase()}`] ?? moments[`work ${[['engine', /Oil|Wind|Solar|Geothermal|Airstrip|Silo/], ['water', /Fishing|Polder/], ['stone', /Mine|Quarry/], ['herd', /Camp|Pasture|Outback/], ['build', /Fort|Mission|Museum|Ch.teau|Pyramid|Ziggurat|Pairidaeza|Hacienda|Kurgan|Stepwell|Mekewap|Rink|Course|Kampung/]].find(([, names]) => names.test(worked))?.[0] ?? 'field'}`]
    : deed ? moments[`${deed} ${units[unit]?.[deed === 'march' ? 0 : 1]}`] ?? moments[deed]
    : moments[name === 'wonder' && era > 5 ? 'wonder late' : name === 'era' && moments[`era ${era}`] ? `era ${era}` : name?.replace(/^(moon|cap|army|lost|score|space|lead|ahead) ?\d+$/, '$1')]
}
