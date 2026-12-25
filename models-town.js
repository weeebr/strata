import { batteringRam, siegeTower, eagleWarrior, immortal, samurai, warCart, cossack, impi, redcoat, hwacha, supplyTruck, ambulance, aaGun, samTruck, balloon, drone, howitzer, machineGun, helicopter, carrier, rocketTruck, bomber, robot, manAtArms, skirmisher, infantry, courser, cuirassier, trebuchet, bombard, warrior, archer, spearman, mason, pilgrim, horseman, knight, horseArcher, cavalry, wagon, chariot, catapult, crew, ranger, hound, swordsman, pikeman, crossbowman, legionary, axeman, hoplite, slinger, fighter, propBomber, biplane, jetFighter, jetBomber, warakaq, sakaArcher, mamluk, warElephant, musketman, janissary, gardeImperiale, pitati, llanero, rifleman, cannon, tank } from './figures.js'
import { hypaspist, ngao, mandekalu, okihtcitaw, roughRider, mountie, highlander, conquistador, wingedHussar, huszar, malonRaider, carolean, digger, khevsureti, toa, domrey } from './figures-nations.js'
import { shape } from './models-base.js'
import { timber, plaster, stone, dark, iron, slate, umber, steel, bronze, crag, sculpted, person, bow, cape, pole, courses, windows, house } from './models-shapes.js'

export const modelsTown = {
  derrick: shape((p) => {
    const top = .46
    p.paint(0x3d3733); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p.tube([[x * .11, -.03, z * .11, .012], [x * .026, top, z * .026, .009]], 4)
    for (const [y, w] of [[.11, .092], [.23, .07], [.34, .048]]) for (const s of [1, -1]) { p.box(0, y, s * w, w * 2, .012, .012); p.box(s * w, y, 0, .012, .012, w * 2) }
    p.box(0, top, 0, .075, .022, .075); p.paint(0x2a2624); p.box(0, -.03, 0, .09, .08, .09)
    p.paint(0x8a4a32); p.cone(.24, -.03, .06, .085, .085, .14, 10); p.paint(0x6e3a28); p.cone(.24, .11, .06, .087, 0, .035, 10)
    p.paint(0x17130f); p.cone(-.04, -.022, .2, .1, .08, .026, 10)
  }),
  turbine: shape((p) => {
    p.paint(0xe9ecee); p.cone(0, -.04, 0, .032, .014, .6, 8); p.box(.012, .545, 0, .07, .036, .034)
    p.move('rotor', .562); p.paint(0xf7f8f9)
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; p.tube([[.052, .562, 0, .016], [.052, .562 + Math.cos(a) * .09, Math.sin(a) * .09, .02], [.052, .562 + Math.cos(a) * .27, Math.sin(a) * .27, .004]], 4) }
    p.move()
  }),
  solarPanel: shape((p) => {
    p.paint(0x8d9296); for (const x of [-.13, .13]) p.box(x, -.03, 0, .014, .1, .014)
    for (let i = 0; i < 4; i++) {
      const a = -.18 + i * .091, b = a + .083
      p.paint(i % 2 ? 0x24416f : 0x2e5288); p.face3([a, .035, .07], [b, .035, .07], [b, .125, -.06], [0, 1, .7]); p.face3([a, .035, .07], [b, .125, -.06], [a, .125, -.06], [0, 1, .7])
      p.paint(0x6b7176); p.face3([a, .035, .07], [b, .125, -.06], [b, .035, .07], [0, -1, -.7]); p.face3([a, .035, .07], [a, .125, -.06], [b, .125, -.06], [0, -1, -.7])
    }
    p.paint(0xc9ced2); p.box(.001, .122, -.06, .366, .008, .008)
  }),
  bastion: shape((p) => {
    const foot = [[-.09, -.04], [-.1, .045], [0, .15], [.1, .045], [.09, -.04]], top = foot.map(([x, z]) => [x * .82, z * .82 + .004])
    for (let i = 0; i < 5; i++) { const [ax, az] = foot[i], [bx, bz] = foot[(i + 1) % 5], [cx, cz] = top[i], [dx, dz] = top[(i + 1) % 5], out = [bz - az, .3, ax - bx]
      p.paint(i % 2 ? 0x9a8670 : 0x8a7862, 'stone'); p.face3([ax, -.12, az], [bx, -.12, bz], [dx, .085, dz], out); p.face3([ax, -.12, az], [dx, .085, dz], [cx, .085, cz], out)
      p.paint(0xd8ccb0, 'stone'); p.tube([[cx, .088, cz, .008], [dx, .088, dz, .008]], 4) }
    p.paint(0x74894a); for (let i = 1; i < 4; i++) p.face3([top[0][0], .082, top[0][1]], [top[i][0], .082, top[i][1]], [top[i + 1][0], .082, top[i + 1][1]], [0, 1, 0])
    p.paint(0x3a3a3e); p.tube([[-.02, .1, .045, .013], [-.055, .102, .095, .008]], 6); p.tube([[.02, .1, .045, .013], [.055, .102, .095, .008]], 6)
    p.paint(0xa8604a, 'stone'); p.cone(0, .082, -.008, .026, .026, .045, 6); p.paint(0x586069, 'roof'); p.cone(0, .127, -.008, .034, 0, .04, 6); p.paint(0xffffff, 'owner'); p.box(.014, .172, -.008, .028, .018, .003); p.paint(0x3a322b); p.box(0, .16, -.008, .003, .036, .003)
  }),
  windmill: shape((p) => { p.paint(plaster); p.cone(0, -.06, 0, .06, .042, .24, 8); p.paint(timber); p.cone(0, .18, 0, .05, 0, .06, 8); p.move('rotor', .17); p.paint(0xf0e8d6); p.box(.058, .035, 0, .006, .27, .028); p.box(.058, .156, 0, .006, .028, .27) }),
  works: shape((p) => {
    p.paint(0x8e8676, 'stone'); p.box(0, -.12, 0, .26, .14, .16); p.paint(0xa8604a, 'stone'); p.box(0, .02, 0, .24, .1, .14)
    for (const x of [-.08, 0, .08]) { p.paint(0x59636c, 'roof'); p.gable(x, .12, 0, .084, .05, .148); p.paint(0xffc45c, 'glow'); p.pane(x, .128, .0755, .03, .018, 0, 1) }
    windows(p, [[-.085, .065, .07, 0, 1], [-.028, .065, .07, 0, 1], [.028, .065, .07, 0, 1], [.085, .065, .07, 0, 1], [.12, .065, 0, 1, 0]], .022, .04)
    for (const [x, z, high] of [[.085, -.045, .3], [-.075, -.045, .25]]) { p.paint(0x8a4a3a, 'stone'); p.cone(x, .1, z, .024, .017, high, 8); p.paint(0xd8cdb2, 'stone'); p.cone(x, .1 + high * .82, z, .022, .022, .016, 8); p.paint(0x3a322b); p.cone(x, .1 + high, z, .021, .021, .012, 8); p.paint(0xdedad2); for (let i = 0; i < 4; i++) p.ball(x + i * .022, .13 + high + i * .028, z, .018 + i * .006, .016 + i * .005, .018 + i * .006, 5, 3) }
    p.paint(0x74532f); for (const [x, z] of [[.15, .06], [.155, .02], [.13, .1]]) p.box(x, .02 - .03, z, .032, .032, .032); p.paint(0xffffff, 'owner'); p.box(0, .02, .0755, .03, .05, .003)
  }),
  gate: shape((p) => { for (const x of [-.165, .165]) { p.paint(0x857a69, 'stone'); p.box(x, -.12, 0, .17, .145, .056); p.paint(0xa29780, 'stone'); p.box(x, .025, 0, .17, .07, .038); p.paint(0xaca18c, 'stone'); for (let i = 0; i < 3; i++) p.box(x - .055 + i * .055, .095, 0, .03, .03, .05) } for (const x of [-.076, .076]) { p.paint(0xa59982, 'stone'); p.box(x, -.12, 0, .058, .265, .082); p.paint(0xaca18c, 'stone'); p.box(x, .145, 0, .07, .014, .094); for (const [dx, dz] of [[-.023, -.034], [.023, -.034], [-.023, .034], [.023, .034]]) p.box(x + dx, .159, dz, .022, .028, .022); p.paint(dark); p.pane(x, .1, .042, .012, .03, 0, 1) } p.paint(0xa29780, 'stone'); p.box(0, .072, 0, .094, .05, .046); p.paint(0xaca18c, 'stone'); for (const x of [-.026, .026]) p.box(x, .122, 0, .026, .026, .046); p.paint(dark); p.box(0, -.02, 0, .094, .092, .03); p.paint(0x6b4a2f); for (const x of [-.023, .023]) p.box(x, -.02, .012, .042, .086, .012); p.paint(0xffffff, 'owner'); p.box(0, .074, .027, .034, .044, .003) }),
  wall: shape((p) => { p.paint(0x857a69, 'stone'); p.box(0, -.12, 0, .5, .145, .056); p.paint(0xa29780, 'stone'); p.box(0, .025, 0, .5, .058, .038); p.paint(0x8f8471, 'stone'); p.box(0, .083, 0, .5, .012, .056); p.paint(0xaca18c, 'stone'); for (let i = 0; i < 8; i++) for (const z of [-.019, .019]) p.box(-.22 + i * .063, .095, z, .034, .032, .016); p.paint(0x9c907c, 'stone'); for (const x of [-.17, 0, .17]) p.box(x, -.12, 0, .03, .2, .066, .8); if (p.coarse) return; p.paint(0x6c6254); for (const y of [.035, .06]) for (const k of [1, -1]) p.pane(0, y, k * .0195, .5, .003, 0, k) }),
  turret: shape((p) => { p.paint(0x857a69, 'stone'); p.cone(0, -.12, 0, .064, .054, .15, 10); p.paint(0xa99d87, 'stone'); p.cone(0, .03, 0, .052, .048, .11, 10); p.paint(0x8f8471, 'stone'); p.cone(0, .13, 0, .048, .064, .016, 10); p.cone(0, .146, 0, .064, .064, .012, 10); p.paint(0xaca18c, 'stone'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.box(Math.cos(a) * .054, .158, Math.sin(a) * .054, .02, .026, .02) } p.paint(umber, 'roof'); p.cone(0, .165, 0, .042, 0, .062, 10); p.paint(dark); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; p.pane(Math.cos(a) * .0515, .085, Math.sin(a) * .0515, .01, .028, Math.cos(a), Math.sin(a)) } p.paint(0x5b4630); p.box(0, .22, 0, .004, .05, .004); p.paint(0xffffff, 'owner'); p.box(.017, .245, 0, .03, .022, .003) }),
  banner: shape((p) => { pole(p, [0, 0, 0], [0, .272, 0], .0034, 0x5b4630); p.paint(bronze); p.tube([[0, .27, 0, .006], [0, .286, 0, .0008]], 5); p.move('flag', .004); p.paint(0xffffff, 'owner'); const edge = (i) => [.003 + i * .023, .262 - i * .002, .202 + i * .0085]; for (let i = 0; i < 4; i++) { const [x, high, low] = edge(i), [next, top, foot] = edge(i + 1); p.vane([x, low, 0], [next, foot, 0], [next, top, 0]); p.vane([x, low, 0], [next, top, 0], [x, high, 0]) } }),
  fence: shape((p) => { p.paint(0x8a6a48); for (let i = 0; i < 4; i++) p.box(-.18 + i * .12, -.03, 0, .012, .085, .012); p.box(0, .015, 0, .38, .009, .007); p.box(0, .04, 0, .38, .009, .007) }),
  barn: house(0x8f5443, umber, .17, .1, .13),
  barracks: shape((p) => {
    p.raise(1.6)
    p.paint(0x9c917d, 'stone'); p.box(0, -.15, -.03, .29, .165, .12); p.box(0, -.15, .085, .29, .156, .12)
    p.paint(0xbcae92, 'stone'); p.box(0, .015, -.045, .26, .08, .075); p.paint(0x8f4436, 'roof'); p.gable(0, .095, -.045, .285, .058, .105); courses(p, .095, .287, .058, .105, 0x66291f)
    windows(p, [[-.095, .04, -.0075, 0, 1], [-.045, .04, -.0075, 0, 1], [.045, .04, -.0075, 0, 1], [.095, .04, -.0075, 0, 1]], .018, .028)
    p.paint(0x4a3426); p.box(0, .015, -.008, .034, .056, .004)
    for (const x of [-.14, .14]) { p.paint(0x74532f); for (let i = 0; i < 4; i++) p.box(x, .006, .025 + i * .038, .007, .032, .007); p.box(x, .028, .082, .004, .005, .12) }
    for (const x of [-.095, -.055, .055, .095]) p.box(x, .006, .139, .007, .032, .007)
    for (const x of [-.075, .075]) p.box(x, .028, .139, .05, .005, .004)
    p.paint(0x5d4129); for (const x of [.045, .115]) p.box(x, .006, .05, .006, .055, .006); p.box(.08, .056, .05, .08, .006, .006)
    for (let i = 0; i < 4; i++) { pole(p, [.052 + i * .019, .006, .066], [.052 + i * .019, .1, .046], .0028, 0x8a6a45); p.paint(steel); p.cone(.052 + i * .019, .098, .046, .006, 0, .022, 4) }
    p.paint(0x74532f); p.box(-.085, .006, .07, .006, .05, .006); p.paint(0xd9c48a); p.tube([[-.085, .065, .064, .03], [-.085, .065, .08, .03]], 10, true, true); p.paint(0xa9503a); p.tube([[-.085, .065, .08, .017], [-.085, .065, .083, .017]], 10, true, true)
    p.paint(0x5b4630); p.box(-.128, .006, .125, .006, .19, .006); p.paint(0xffffff, 'owner'); p.box(-.104, .14, .125, .042, .05, .003); for (const x of [-.07, .07]) p.box(x, .045, -.0045, .022, .03, .004)
  }),
  aqueduct: shape((p) => {
    p.raise(1.5)
    for (let i = 0; i < 5; i++) { const x = -.18 + i * .09; p.paint(0x978c76, 'stone'); p.box(x, -.12, 0, .03, .24, .05, .85) }
    for (let i = 0; i < 4; i++) { const x = -.135 + i * .09; p.paint(0xc3b79c, 'stone'); for (let k = 0; k < 6; k++) { const a = Math.PI * (k + .5) / 6; p.box(x - Math.cos(a) * .033, .078 + Math.sin(a) * .03, 0, .022, .022, .042) } }
    p.paint(0xb3a78f, 'stone'); p.box(0, .12, 0, .4, .024, .052); p.paint(0xc9bda2, 'stone'); for (const z of [-.023, .023]) p.box(0, .144, z, .4, .018, .009); p.paint(0x5d9ab0); p.box(0, .144, 0, .4, .009, .032)
  }),
  headframe: shape((p) => { p.paint(timber); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p.box(x * .042, -.03, z * .034, .014, .23, .014); p.box(0, .19, 0, .12, .014, .09); p.paint(dark); p.box(-.09, -.03, 0, .1, .07, .09); p.move('rotor', .22); p.paint(iron); p.box(0, .175, 0, .012, .09, .012); p.box(0, .214, 0, .012, .012, .09); p.move() }),
  spoil: shape((p) => { p.paint(0x7b6a58); p.cone(0, -.03, 0, .12, .02, .09, 7); p.paint(0x8f7d69); p.cone(.1, -.03, .05, .08, .015, .06, 7) }),
  tent: shape((p) => { p.paint(0xc7ad85); p.cone(0, -.02, 0, .075, .008, .13, 6); p.paint(dark); p.box(.05, 0, 0, .03, .05, .03, .4); p.paint(timber); p.box(0, .09, 0, .006, .05, .006) }),
  warTent: shape((p) => { p.paint(0x6d3a33); p.cone(0, -.02, 0, .085, .008, .14, 6); p.paint(dark); p.box(.056, 0, 0, .03, .055, .03, .4); p.paint(0xe9dfca); p.box(0, .1, 0, .007, .07, .007); p.ball(0, .175, 0, .015, .015, .015, 5, 3) }),
  fire: shape((p) => { p.paint(timber); p.box(0, 0, 0, .06, .012, .014); p.box(0, .006, 0, .014, .012, .06); p.move('sway', -.03); p.paint(0xf59b3a, 'glow'); p.cone(0, .012, 0, .02, 0, .055, 5); p.paint(0xffd873, 'glow'); p.cone(0, .012, 0, .011, 0, .035, 5) }),
  logs: shape((p) => { for (const [z, y] of [[-.022, 0], [.022, 0], [0, .036]]) { p.paint(0x86603c); p.box(0, y, z, .17, .036, .036); p.paint(0xd2ab77); p.box(.086, y + .004, z, .004, .028, .028) } }),
  crane: shape((p) => { p.paint(timber); p.box(0, -.03, 0, .02, .26, .02); p.box(.07, .21, 0, .18, .014, .014); p.paint(dark); p.box(.14, .1, 0, .004, .11, .004); p.paint(0xcfc8ba); p.box(.14, .065, 0, .045, .035, .035) }),
  boat: shape((p) => {
    p.paint(0x80572f, 'plain'); p.tube([[-.105, .034, 0, .006, .008], [-.072, .008, 0, .02, .03], [0, .002, 0, .024, .038], [.072, .01, 0, .018, .028], [.112, .045, 0, .004, .006]], 8)
    p.paint(timber); for (const z of [-.034, .034]) p.tube([[-.085, .034, z * .6, .004], [0, .028, z, .004], [.085, .036, z * .5, .004]], 4); p.box(0, .02, 0, .008, .18, .008); p.box(0, .175, 0, .006, .006, .09)
    for (let i = 0; i < 4; i++) { const y = .058 + i * .029, bow = Math.sin((i + .5) / 4 * Math.PI) * .022; p.paint(i % 2 ? 0xffffff : 0xf1e8d4, i % 2 ? 'owner' : 'plain'); p.face3([bow, y, -.042], [bow, y, .042], [bow * 1.2, y + .029, .042], [1, 0, 0]); p.face3([bow, y, -.042], [bow * 1.2, y + .029, .042], [bow * 1.2, y + .029, -.042], [1, 0, 0]) }
    p.paint(0xffffff, 'owner'); p.box(.008, .2, 0, .03, .016, .003)
  }),
  caravel: shape((p) => {
    p.paint(0x6e4628); p.tube([[-.17, .045, 0, .012], [-.12, .038, 0, .05], [.02, .034, 0, .058], [.12, .042, 0, .036], [.19, .075, 0, .004]], 8, true, true)
    p.paint(0xb58c58); p.box(-.01, .07, 0, .22, .012, .085); p.paint(0x8a5a32); p.box(-.12, .075, 0, .08, .05, .085); p.box(.11, .075, 0, .05, .026, .06); p.paint(0xffffff, 'owner'); p.box(-.12, .108, .044, .075, .01, .002); p.box(-.12, .108, -.044, .075, .01, .002)
    p.paint(timber); for (const [x, h] of [[.075, .25], [-.015, .32], [-.11, .23]]) p.box(x, .07, 0, .009, h, .009); p.tube([[.14, .085, 0, .005], [.24, .14, 0, .003]], 4)
    for (const [x, y, h, w] of [[.075, .15, .075, .13], [.075, .235, .05, .09], [-.015, .14, .1, .17], [-.015, .255, .065, .12]]) { p.paint(0xf2e9d2); p.box(x + .012, y, 0, .006, h, w, .86); p.paint(timber); p.box(x + .01, y + h, 0, .008, .007, w * .95) }
    p.paint(0xc8493a); p.box(.092, .175, 0, .003, .034, .03); p.paint(0xf2e9d2); p.face3([-.11, .3, 0], [-.11, .15, 0], [-.2, .15, .02], [0, 0, 1]); p.face3([-.11, .3, 0], [-.2, .15, .02], [-.11, .15, 0], [0, 0, -1])
    p.paint(0xffffff, 'owner'); p.box(.008, .36, 0, .05, .026, .003)
  }),
  steamer: shape((p) => {
    p.paint(0x3b3f45); p.tube([[-.19, .045, 0, .014], [-.14, .038, 0, .05], [.08, .036, 0, .052], [.17, .05, 0, .022], [.205, .07, 0, .003]], 8, true, true)
    p.paint(0xa83a2c); p.box(0, -.004, 0, .28, .024, .072); p.paint(0xb9a887); p.box(0, .072, 0, .3, .01, .078)
    p.paint(0xeeeae0); p.box(-.01, .08, 0, .15, .04, .058); p.box(.005, .12, 0, .09, .03, .046); p.paint(0x55788f); p.pane(-.01, .09, .0295, .13, .016, 0, 1); p.pane(-.01, .09, -.0295, .13, .016, 0, -1); p.pane(.0505, .128, 0, .036, .014, 1, 0)
    for (const x of [-.04, .02]) { p.paint(0xffffff, 'owner'); p.cone(x, .15, 0, .018, .017, .07, 9); p.paint(0x2a2c30); p.cone(x, .22, 0, .0175, .017, .018, 9) }
    p.paint(timber); p.box(.13, .08, 0, .006, .16, .006); p.box(-.14, .08, 0, .006, .12, .006); p.paint(0xf6f8f8); p.ball(-.2, .008, 0, .05, .012, .04, 7, 3)
  }),
  galley: shape((p) => {
    const hull = 0x7a4f2a, sheer = (x) => .052 + .9 * x * x * (x > 0 ? 1.1 : 1), half = (x) => .052 * Math.sqrt(Math.max(.04, 1 - (x / .165) ** 2)), cuts = p.coarse ? [-.15, -.07, .02, .1, .16] : [-.155, -.12, -.075, -.025, .03, .08, .12, .155]
    for (let i = 1; i < cuts.length; i++) {
      const a = cuts[i - 1], b = cuts[i]
      for (const k of [1, -1]) {
        const top = (x) => [x, sheer(x), k * half(x)], mid = (x) => [x, sheer(x) - .03, k * half(x) * .92], keel = (x) => [x * .9, -.004, k * half(x) * .4]
        p.paint(hull); p.face3(mid(a), mid(b), top(b), [0, .2, k]); p.face3(mid(a), top(b), top(a), [0, .2, k])
        p.paint(0x5d3b1f); p.face3(keel(a), keel(b), mid(b), [0, -.4, k]); p.face3(keel(a), mid(b), mid(a), [0, -.4, k])
      }
      p.paint(0xb58c58); p.face3([a, sheer(a) - .016, half(a)], [b, sheer(b) - .016, half(b)], [b, sheer(b) - .016, -half(b)], [0, 1, 0]); p.face3([a, sheer(a) - .016, half(a)], [b, sheer(b) - .016, -half(b)], [a, sheer(a) - .016, -half(a)], [0, 1, 0])
    }
    p.paint(hull); p.tube([[.152, .07, 0, .008], [.178, .105, 0, .007], [.182, .135, 0, .005], [.168, .145, 0, .003]], 5); p.tube([[-.15, .07, 0, .008], [-.176, .11, 0, .007], [-.17, .15, 0, .004]], 5)
    p.paint(timber); for (const k of [1, -1]) p.tube([[-.15, sheer(-.15), k * half(-.15), .005], [-.06, sheer(-.06) + .002, k * half(-.06), .005], [.06, sheer(.06) + .002, k * half(.06), .005], [.15, sheer(.15), k * half(.15), .005]], 4)
    p.box(0, .03, 0, .01, .24, .01); p.box(0, .235, 0, .008, .008, .15)
    for (let i = 0; i < 5; i++) { const z = -.07 + i * .028, z2 = z + .028, bow = .03; p.paint(i % 2 ? 0xffffff : 0xefe5cc, i % 2 ? 'owner' : 'plain'); p.face3([.006, .232, z], [.006, .232, z2], [bow, .165, z2 * 1.08], [1, 0, 0]); p.face3([.006, .232, z], [bow, .165, z2 * 1.08], [bow, .165, z * 1.08], [1, 0, 0]); p.face3([bow, .165, z * 1.08], [bow, .165, z2 * 1.08], [.012, .098, z2 * .96], [1, 0, 0]); p.face3([bow, .165, z * 1.08], [.012, .098, z2 * .96], [.012, .098, z * .96], [1, 0, 0]) }
    p.paint(0xffffff, 'owner'); p.box(.018, .258, 0, .036, .018, .003)
    if (!p.coarse) for (const k of [1, -1]) {
      for (let i = 0; i < 5; i++) { const x = -.085 + i * .04; pole(p, [x, sheer(x) - .012, k * half(x) * .9], [x - .025, -.004, k * (half(x) + .06)], .0028, 0xa98a5a); p.paint(i % 2 ? 0xffffff : 0xb8863f, i % 2 ? 'owner' : 'plain'); p.ball(x + .02, sheer(x) - .004, k * (half(x) + .004), .014, .014, .004, 7, 4) }
    }
    for (const [x, z, cloth] of [[-.1, 0, 0x8a3a2a], [-.055, .022, 0x6a6a48], [.06, -.018, 0x4a5a70], [.1, .012, 0x9a7a4a]]) { p.paint(cloth); p.cone(x, .04, z, .014, .009, .036, 6); p.paint(0xb98262); p.ball(x, .089, z, .009, .011, .009, 6, 4) }
    p.paint(timber); pole(p, [-.135, .075, .04], [-.17, -.01, .06], .004, 0x6b4a2f)
  }),
  scorch: shape((p) => {
    for (let i = 0; i < 30; i++) { const a = i * 2.4, r = .06 + .36 * ((i * 7) % 11) / 11; p.paint(i % 3 ? 0x2c231c : 0x7a6647); p.box(Math.cos(a) * r, 0, Math.sin(a) * r, .011, .022 + (i % 5) * .012, .011) }
    p.paint(0x33271e); for (const [x, z, turn] of [[.1, .1, .6], [-.14, -.06, 2.2], [.05, -.18, 1.3], [-.06, .24, -.4]]) p.at(x, .014, z, turn, 1, () => p.box(0, 0, 0, .18, .016, .02))
    p.paint(0xff7a22, 'glow'); for (let i = 0; i < 9; i++) { const a = i * 4.1, r = .05 + (i % 4) * .08; p.box(Math.cos(a) * r, .012, Math.sin(a) * r, .014, .008, .014) }
  }),
  ring: shape((p) => { p.paint(0x9b9688, 'stone'); for (let i = 0; i < 9; i++) p.at(Math.cos(i * .698) * .13, 0, Math.sin(i * .698) * .13, -i * .698, 1, () => p.box(0, -.03, 0, .026, .14, .045)); for (let i = 0; i < 4; i++) p.at(Math.cos(i * 1.396 + .35) * .13, .11, Math.sin(i * 1.396 + .35) * .13, -i * 1.396 - .35, 1, () => p.box(0, 0, 0, .03, .022, .12)) }),
  pyramid: shape((p) => {
    const step = (x, z, half, high, n) => { for (let i = 0; i < n; i++) { const w = half * 2 * (1 - i / n); p.paint(i % 2 ? 0xd9bd7c : 0xc9ab6c, 'stone'); p.box(x, -.05 + i * high / n, z, w, high / n, w, 1 - .7 / (n - i)) } p.paint(0xf0c34a, 'glow'); p.cone(x, -.05 + high, z, half / n, 0, high / n * 1.3, 4) }
    step(-.03, -.03, .18, .25, p.coarse ? 5 : 11); step(.19, .13, .07, .09, 5)
    p.paint(dark); p.pane(-.03, -.03, .151, .03, .045, 0, 1); p.paint(0xc4a05e, 'stone'); p.box(.06, -.05, .19, .05, .035, .09); p.box(.06, -.02, .225, .036, .05, .03); p.paint(0xffffff, 'owner'); p.box(.06, .022, .238, .044, .012, .006)
  }),
  library: shape((p) => {
    const marble = 0xe9e0cc, warm = 0xcdbb96, roof = 0xa6543a, inside = 0x4d4033
    for (const [w, d, y, c] of [[.34, .24, -.06, warm], [.31, .21, .03, marble]]) { p.paint(c, 'stone'); p.box(0, y, 0, w, y < 0 ? .09 : .012, d) }
    p.paint(warm, 'stone'); p.box(0, .042, -.025, .17, .1, .1)
    p.paint(marble, 'stone'); for (let i = 0; i < 6; i++) p.cone(-.0775 + i * .031, .042, .048, .0085, .007, .092, 7)
    p.box(0, .134, .012, .19, .014, .092); p.paint(roof, 'roof'); p.gable(0, .148, .012, .198, .048, .096); p.paint(0xe1b64c); p.ball(0, .2, .058, .008, .01, .008, 6, 4)
    p.paint(inside); p.pane(0, .042, .0255, .034, .064, 0, 1); for (const x of [-.055, .055]) p.pane(x, .06, .0255, .018, .036, 0, 1)
    for (const x of [-.122, .122]) {
      p.paint(marble, 'stone'); p.box(x, .042, -.015, .066, .072, .15); p.box(x, .114, -.015, .074, .009, .158); p.paint(roof, 'roof'); p.gable(x, .123, -.015, .074, .03, .16)
      p.paint(inside); for (const z of [.012, -.045]) p.pane(x + Math.sign(x) * .0335, .058, z, .02, .034, Math.sign(x), 0); p.pane(x, .058, .0605, .02, .038, 0, 1)
    }
    p.paint(marble, 'stone'); p.cone(0, .15, -.07, .062, .062, .05, 12); p.paint(inside); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; p.pane(Math.cos(a) * .0625, .166, -.07 + Math.sin(a) * .0625, .014, .024, Math.cos(a), Math.sin(a)) }
    p.paint(warm, 'stone'); p.cone(0, .2, -.07, .07, .07, .009, 12)
    p.paint(0x3f7f8c); for (let k = 0; k < 4; k++) { const a = k * .36, b = a + .36; p.cone(0, .209 + Math.sin(a) * .062, -.07, Math.cos(a) * .061, Math.cos(b) * .061, (Math.sin(b) - Math.sin(a)) * .062, 12) }
    p.paint(0xe1b64c); p.cone(0, .27, -.07, .012, .006, .018, 8); p.ball(0, .295, -.07, .008, .008, .008, 6, 4)
    for (const x of [-.135, .135]) { p.paint(warm, 'stone'); p.box(x, .042, .085, .018, .03, .018); p.paint(0xffa53b, 'glow'); p.cone(x, .072, .085, .009, 0, .026, 5) }
  }),
  gardens: shape((p) => {
    const rand = (i, n) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v) }
    for (let i = 0; i < 4; i++) {
      const w = .34 - i * .078, d = .26 - i * .058, y = -.06 + i * .078
      p.paint(0xcdb489, 'stone'); p.box(0, y, 0, w, .062, d); p.paint(0xe3cfa4, 'stone'); p.box(0, y + .062, 0, w + .016, .012, d + .016); p.paint(dark); for (let k = 0; k < 6 - i; k++) p.pane(-w / 2 + (k + .5) * w / (6 - i), y + .012, d / 2 + .002, .018, .032, 0, 1)
      for (let k = 0; k < 16 - i * 3; k++) { const side = k % 3, t = rand(k, i) - .5, x = side ? t * w : (k % 2 ? 1 : -1) * w / 2, z = side === 1 ? d / 2 : side === 2 ? -d / 2 : t * d, r = .016 + rand(k, i + 9) * .012
        p.paint([0x4f8a3d, 0x6ca348, 0x3f7236][k % 3]); p.ball(x, y + .074 + r * .5, z, r, r * 1.1, r, 6, 3); if (k % 2) { p.paint(0x5a9040); p.ball(x * 1.04, y + .045, z * 1.05, .009, .03 + rand(k, 3) * .014, .009, 5, 3) } if (!(k % 5)) { p.paint(0xd4556a); p.ball(x, y + .085 + r, z, .008, .008, .008, 4, 2) } }
    }
    p.paint(0x6b4a2f); p.box(0, .25, 0, .012, .06, .012); p.paint(0x4f8a3d); p.ball(0, .33, 0, .045, .05, .045, 7, 4); p.paint(0x5d9ab0); p.box(0, -.05, .14, .03, .3, .006)
  }),
  arena: shape((p) => {
    const count = p.coarse ? 12 : 24, step = Math.PI * 2 / count, wide = .9 * step * .14
    p.paint(0xd8c08a); p.cone(0, -.06, 0, .085, .085, .075, p.coarse ? 8 : 16)
    for (let i = 0; i < count; i++) {
      const a = i * step, broken = i * 24 / count > 12.5 && i * 24 / count < 19.5, high = broken ? (i % 2 ? .085 : .105) : .15
      p.at(Math.cos(a) * .158, 0, Math.sin(a) * .128, -a, 1, () => {
        p.paint(0xcdbb96, 'stone'); p.box(0, -.06, 0, .022, high + .06, wide)
        p.paint(0xe3d6b8, 'stone'); for (const y of [.048, .096, high]) if (y <= high) p.box(.002, y, 0, .03, .007, wide * 1.08)
        p.paint(0x4d3f30); for (const y of [.006, .056]) if (y + .036 < high) { p.pane(.0115, y, 0, wide * .56, .025, 1, 0); p.face3([.0115, y + .025, wide * .28], [.0115, y + .025, -wide * .28], [.0115, y + .037, 0], [1, 0, 0]) }
        if (!broken && i % 2) p.pane(.0115, .114, 0, wide * .3, .018, 1, 0)
        if (!p.coarse && i % 4 === 0 && !broken) { p.paint(timber); p.box(0, high + .007, 0, .005, .034, .005); p.paint(0xffffff, 'owner'); p.box(.012, high + .02, 0, .022, .018, .003) }
      })
      for (const [r, h, c] of [[.128, .058, 0xbfae8a], [.104, .03, 0xaf9d7a]]) p.at(Math.cos(a) * r, 0, Math.sin(a) * r * .8, -a, 1, () => { p.paint(c, 'stone'); p.box(0, -.06, 0, .026, h + .06, wide * r / .15) })
    }
  }),
  rampart: shape((p) => { p.paint(0xa79b85, 'stone'); p.box(0, -.12, 0, .34, .24, .07); for (let i = 0; i < 5; i++) p.box(-.14 + i * .07, .12, 0, .035, .03, .076); for (const x of [-.17, .17]) { p.box(x, -.12, 0, .09, .33, .1); p.paint(0x6f6555); p.gable(x, .21, 0, .11, .04, .12); p.paint(0xa79b85, 'stone') } }),
  college: shape((p) => {
    const gold = 0xd3bb8a, pale = 0xe2cfa2, slate = 0x586069, glass = 0x3d4650, lawn = 0x6f8a46
    const spike = (x, y, z, r, h) => { p.paint(gold, 'stone'); p.cone(x, y, z, r, 0, h, 4) }
    const lights = (x, z, nx, nz, count, step, y, h) => { if (p.coarse) return; p.paint(glass); for (let i = 0; i < count; i++) { const u = (i - (count - 1) / 2) * step, a = x + nz * u, c = z - nx * u; p.pane(a, y, c, .012, h, nx, nz); p.face3([a + nz * .006, y + h, c - nx * .006], [a - nz * .006, y + h, c + nx * .006], [a, y + h + .012, c], [nx, 0, nz]) } }
    p.paint(0xb9a67e, 'stone'); p.box(0, -.08, 0, .34, .1, .3); p.paint(lawn); p.box(0, .02, .015, .17, .004, .13)
    p.paint(pale, 'stone'); p.box(0, .02, -.105, .31, .09, .065); p.paint(slate, 'roof'); p.gable(0, .11, -.105, .315, .05, .078); lights(0, -.072, 0, 1, 9, .032, .042, .034)
    for (const x of [-.13, .13]) {
      p.paint(gold, 'stone'); p.box(x, .02, .02, .058, .072, .19); p.paint(slate, 'roof'); p.at(x, .092, .02, Math.PI / 2, 1, () => p.gable(0, 0, 0, .196, .04, .07))
      lights(x - Math.sign(x) * .0295, .02, -Math.sign(x), 0, 5, .034, .036, .03); lights(x + Math.sign(x) * .0295, .02, Math.sign(x), 0, 5, .034, .036, .03)
      for (const z of [-.075, .115]) spike(x, .092, z, .009, .05)
    }
    p.paint(pale, 'stone'); for (const x of [-.066, .066]) p.box(x, .02, .11, .07, .05, .03); p.paint(slate, 'roof'); for (const x of [-.066, .066]) p.gable(x, .07, .11, .072, .022, .04)
    p.paint(gold, 'stone'); p.box(0, .02, .112, .052, .105, .046); p.paint(glass); p.pane(0, .022, .1356, .022, .034, 0, 1); p.face3([-.011, .056, .1356], [.011, .056, .1356], [0, .072, .1356], [0, 0, 1]); lights(0, .1356, 0, 1, 2, .018, .082, .022)
    for (const x of [-.026, .026]) for (const z of [.09, .134]) spike(x, .125, z, .006, .034)
    p.paint(pale, 'stone'); p.box(-.085, .02, -.105, .062, .24, .062); p.box(-.085, .26, -.105, .07, .012, .07); lights(-.085, -.0735, 0, 1, 2, .024, .19, .044); lights(-.1165, -.105, -1, 0, 2, .024, .19, .044)
    for (const x of [-.115, -.055]) for (const z of [-.135, -.075]) spike(x, .272, z, .008, .058)
    spike(-.085, .272, -.105, .027, .11)
    p.paint(gold, 'stone'); p.cone(.07, .02, -.1, .052, .052, .12, 12); p.paint(pale, 'stone'); p.cone(.07, .14, -.1, .058, .058, .01, 12)
    if (!p.coarse) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.paint(pale, 'stone'); p.cone(.07 + Math.cos(a) * .055, .07, -.1 + Math.sin(a) * .055, .004, .004, .07, 4); p.paint(glass); p.pane(.07 + Math.cos(a + .26) * .0515, .085, -.1 + Math.sin(a + .26) * .0515, .012, .036, Math.cos(a + .26), Math.sin(a + .26)) }
    p.paint(0x6b7d80); for (let k = 0; k < 4; k++) { const a = k * .36, c = a + .36; p.cone(.07, .15 + Math.sin(a) * .05, -.1, Math.cos(a) * .05, Math.cos(c) * .05, (Math.sin(c) - Math.sin(a)) * .05, 12) }
    p.paint(pale, 'stone'); p.cone(.07, .2, -.1, .009, .008, .022, 6); p.paint(0xe1b64c); p.cone(.07, .222, -.1, .009, 0, .022, 6)
    p.paint(0xffffff, 'owner'); p.box(0, .132, .112, .004, .042, .004); p.box(.014, .156, .112, .026, .016, .003)
  }),
  dome: shape((p) => {
    const white = 0xf5f1ea, shade = 0xe3dccd, gold = 0xe1b64c, arch = 0x6a5f55, sides = p.coarse ? 6 : 12
    const onion = (x, y, z, r, high) => { const rings = [[.86, 0], [1.02, .14], [1.06, .3], [.96, .46], [.74, .62], [.44, .76], [.18, .88], [.04, 1]]; for (let i = 1; i < rings.length; i++) p.cone(x, y + rings[i - 1][1] * high, z, r * rings[i - 1][0], r * rings[i][0], (rings[i][1] - rings[i - 1][1]) * high, sides) }
    p.paint(0xc8bca6, 'stone'); p.box(0, -.08, 0, .34, .1, .34); p.paint(shade, 'stone'); p.box(0, .02, 0, .3, .014, .3)
    p.paint(white, 'stone'); p.box(0, .034, 0, .17, .12, .17)
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const at = (u, y, out) => [nx * out + nz * u, y, nz * out - nx * u]
      p.paint(white, 'stone'); p.box(nx * .086, .034, nz * .086, nx ? .008 : .074, .136, nz ? .008 : .074)
      p.paint(arch); p.pane(...at(0, .036, .0912), .044, .074, nx, nz); p.face3(at(-.022, .11, .0912), at(.022, .11, .0912), at(0, .134, .0912), [nx, 0, nz])
      if (!p.coarse) for (const u of [-.061, .061]) for (const y of [.044, .096]) { p.paint(arch); p.pane(...at(u, y, .0852), .026, .034, nx, nz); p.face3(at(u - .013, y + .034, .0852), at(u + .013, y + .034, .0852), at(u, y + .048, .0852), [nx, 0, nz]) }
    }
    p.paint(shade, 'stone'); p.box(0, .154, 0, .18, .012, .18); p.cone(0, .166, 0, .056, .056, .034, sides); p.paint(gold); p.cone(0, .196, 0, .058, .058, .006, sides)
    p.paint(white); onion(0, .202, 0, .058, .105); p.paint(gold); p.cone(0, .306, 0, .007, .004, .018, 5); p.ball(0, .328, 0, .007, .007, .007, 6, 4); p.cone(0, .333, 0, .0022, 0, .024, 4)
    for (const x of [-.057, .057]) for (const z of [-.057, .057]) { p.paint(shade, 'stone'); for (const dx of [-.013, .013]) for (const dz of [-.013, .013]) p.box(x + dx, .166, z + dz, .004, .03, .004); p.box(x, .196, z, .036, .006, .036); p.paint(white); onion(x, .202, z, .017, .03) }
    for (const x of [-.14, .14]) for (const z of [-.14, .14]) { p.paint(white, 'stone'); p.cone(x, .034, z, .014, .0095, .22, 8); p.paint(shade, 'stone'); for (const y of [.108, .18, .254]) p.cone(x, y, z, .0185, .0185, .007, 8); p.paint(white); onion(x, .261, z, .012, .028); p.paint(gold); p.cone(x, .288, z, .0022, 0, .016, 4) }
  }),
  spire: shape((p) => {
    const iron = 0x6e5a48, at = [[.13, -.05], [.078, .09], [.045, .19], [.022, .33], [.009, .47]], corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]]
    for (const [x, z] of corners) { p.paint(0xb3a890, 'stone'); p.box(x * .13, -.07, z * .13, .05, .03, .05); for (let i = 1; i < at.length; i++) pole(p, [x * at[i - 1][0], at[i - 1][1], z * at[i - 1][0]], [x * at[i][0], at[i][1], z * at[i][0]], .016 - i * .0026, iron) }
    for (const [w, y, high] of [[.19, .09, .016], [.115, .19, .012], [.06, .33, .01]]) { p.paint(0x8a735a); p.box(0, y, 0, w, high, w); p.paint(0xb59c60); p.box(0, y + high, 0, w * .9, .004, w * .9) }
    if (!p.coarse) for (let i = 1; i < at.length; i++) corners.forEach(([x, z], k) => { const [u, v] = corners[(k + 1) % 4], [a, low] = at[i - 1], [b, high] = at[i]; pole(p, [x * a, low, z * a], [u * b, high, v * b], .0035, iron); pole(p, [u * a, low, v * a], [x * b, high, z * b], .0035, iron) })
    for (const k of [0, 1]) for (const side of [-1, 1]) for (let i = 0; i < 8; i++) { const spot = (t) => { const u = (t / 8 - .5) * .2, y = -.02 + Math.sin(t / 8 * Math.PI) * .085; return k ? [side * .1, y, u] : [u, y, side * .1] }; pole(p, spot(i), spot(i + 1), .006, iron) }
    pole(p, [0, .47, 0], [0, .56, 0], .004, iron); p.paint(0xffffff, 'owner'); p.box(.016, .53, 0, .03, .022, .003)
  }),
  rocket: shape((p) => { p.paint(0xf0f0ee); p.cone(0, 0, 0, .04, .04, .3, 10); p.cone(0, .3, 0, .04, 0, .09, 10); p.paint(0xc8493a); for (let i = 0; i < 4; i++) p.at(0, 0, 0, i * Math.PI / 2, 1, () => p.box(.055, 0, 0, .04, .09, .008, .6)); p.paint(0x6b7278); p.box(-.11, -.06, 0, .035, .42, .035); p.box(-.07, .24, 0, .06, .012, .012); p.box(0, -.06, 0, .26, .06, .2) }),
  pharos: shape((p) => {
    p.paint(0x6b6258, 'stone'); p.cone(0, -.08, 0, .2, .17, .09, 9); p.paint(0xe9dfc4, 'stone'); p.box(0, -.02, 0, .25, .075, .25); p.paint(dark); for (let i = 0; i < 4; i++) p.pane(-.078 + i * .052, -.002, .127, .018, .034, 0, 1)
    p.paint(0xf1e8cf, 'stone'); p.box(0, .055, 0, .14, .24, .14, .76); p.paint(0xd2c29c, 'stone'); p.box(0, .295, 0, .14, .014, .14); p.cone(0, .309, 0, .048, .042, .13, 8); p.cone(0, .439, 0, .056, .056, .012, 8)
    p.paint(dark); for (const y of [.1, .17, .235]) p.pane(0, y, .072 - (y - .055) * .07, .016, .03, 0, 1)
    p.paint(0xeee4ca, 'stone'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.cone(Math.cos(a) * .032, .451, Math.sin(a) * .032, .0055, .0055, .055, 5) }
    p.paint(0xffb23c, 'glow'); p.cone(0, .451, 0, .022, .006, .048, 7); p.paint(0xb8864a, 'roof'); p.cone(0, .506, 0, .048, 0, .045, 8); p.paint(0xc9a24a); p.box(0, .551, 0, .006, .04, .006)
  }),
  colossus: shape((p) => {
    const bronze = 0xb5853f, deep = 0x8e6430
    for (const x of [-.105, .105]) { p.paint(0xcdbf9f, 'stone'); p.box(x, -.08, 0, .1, .17, .11); p.box(x, .09, 0, .115, .016, .125); p.paint(deep); p.tube([[x, .1, 0, .017], [x * .78, .2, 0, .021], [x * .38, .29, 0, .026]], 6) }
    p.paint(bronze); p.tube([[0, .27, 0, .042], [0, .34, 0, .036], [0, .41, 0, .048]], 8); p.paint(0xd7a95a); p.cone(0, .262, 0, .052, .04, .045, 8)
    p.paint(deep); p.tube([[-.045, .41, 0, .017], [-.085, .35, .01, .014], [-.075, .28, .03, .011]], 5); p.tube([[.045, .415, 0, .018], [.09, .47, 0, .014], [.092, .54, 0, .012]], 5)
    p.paint(bronze); p.ball(0, .462, 0, .027, .03, .027, 8, 5); p.paint(0xf0c46a); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; p.vane([-.006, .487, 0], [.006, .487, 0], [Math.cos(a) * .055, .487 + Math.sin(a) * .05, 0]) }
    p.cone(.092, .54, 0, .02, .026, .018, 7); p.paint(0xffa53b, 'glow'); p.cone(.092, .556, 0, .022, 0, .058, 6)
  }),
  petra: shape((p) => {
    const rose = 0xc9775a, pale = 0xe0a07c, deep = 0xa85c48
    crag(p, -.17, -.09, .14, .34, 5, [0xb4664c, 0xc57a5a, 0x9c5642]); crag(p, .17, -.09, .14, .3, 9, [0xb4664c, 0xc57a5a, 0x9c5642]); crag(p, 0, -.14, .17, .39, 2, [0xa65d46, 0xb86f52, 0x9c5642])
    p.paint(rose, 'stone'); p.box(0, -.05, -.02, .28, .28, .07); p.paint(pale, 'stone'); p.box(0, -.04, .03, .28, .025, .06)
    p.paint(dark); p.pane(0, .012, .016, .045, .07, 0, 1); for (const x of [-.078, .078]) p.pane(x, .012, .016, .022, .045, 0, 1)
    p.paint(pale, 'stone'); for (const x of [-.12, -.072, -.034, .034, .072, .12]) p.cone(x, -.015, .045, .0095, .0085, .125, 7)
    p.box(0, .11, .035, .275, .022, .05); p.paint(rose, 'roof'); p.gable(0, .132, .04, .11, .04, .035)
    p.paint(pale, 'stone'); for (const x of [-.11, -.075, .075, .11]) p.cone(x, .132, .035, .0075, .007, .085, 7); for (const x of [-.092, .092]) { p.box(x, .217, .03, .07, .016, .045); p.paint(rose, 'roof'); p.gable(x, .233, .03, .07, .025, .04); p.paint(pale, 'stone') }
    for (const x of [-.026, .026]) p.cone(x, .15, .032, .0075, .007, .07, 7); p.cone(0, .15, .03, .026, .026, .068, 9); p.paint(deep, 'roof'); p.cone(0, .218, .03, .042, .006, .038, 9); p.paint(0xe9c06a); p.ball(0, .268, .03, .011, .017, .011, 6, 3)
  }),
  sophia: shape((p) => {
    const wall = 0xcf8a6e, trim = 0xe8d3b8, lead = 0x8f9aa6
    p.paint(wall, 'stone'); p.box(0, -.06, 0, .34, .17, .22); p.box(0, .11, 0, .24, .06, .18)
    windows(p, [[-.12, .04, .111, 0, 1], [-.06, .04, .111, 0, 1], [0, .04, .111, 0, 1], [.06, .04, .111, 0, 1], [.12, .04, .111, 0, 1]], .022, .04)
    p.paint(trim, 'stone'); p.cone(0, .17, 0, .1, .096, .045, 14); p.paint(dark); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; p.pane(Math.cos(a) * .098, .18, Math.sin(a) * .098, .012, .024, Math.cos(a), Math.sin(a)) }
    p.paint(lead, 'roof'); p.cone(0, .215, 0, .104, .084, .032, 14); p.cone(0, .247, 0, .084, .046, .03, 14); p.cone(0, .277, 0, .046, 0, .018, 14); p.paint(0xe9c06a); p.box(0, .29, 0, .006, .045, .006)
    for (const x of [-.125, .125]) { p.paint(lead, 'roof'); p.ball(x, .11, 0, .06, .055, .075, 10, 5) }
    for (const x of [-.19, .19]) for (const z of [-.115, .115]) { p.paint(trim, 'stone'); p.cone(x, -.06, z, .019, .014, .38, 8); p.cone(x, .25, z, .021, .021, .012, 8); p.paint(lead, 'roof'); p.cone(x, .32, z, .016, 0, .08, 8) }
  }),
  potala: shape((p) => {
    const white = 0xf1ece0, red = 0x8e3b32, gold = 0xe2b440
    crag(p, -.13, -.02, .2, .12, 3, [0x8a7a66, 0x776857, 0x9a8a74], 0x6f8a45); crag(p, .13, -.02, .2, .11, 8, [0x8a7a66, 0x776857, 0x9a8a74], 0x6f8a45)
    p.paint(white, 'stone'); p.box(0, .02, .075, .34, .09, .08, .96); p.box(-.12, .07, .0, .13, .13, .11, .94); p.box(.12, .07, .0, .13, .12, .11, .94)
    p.paint(red, 'stone'); p.box(0, .08, -.005, .15, .19, .12, .94); p.paint(0x5f2a24, 'roof'); p.box(0, .27, -.005, .148, .018, .12); for (const x of [-.12, .12]) p.box(x, x < 0 ? .2 : .19, 0, .128, .016, .108)
    p.paint(dark); for (const y of [.11, .15, .19, .23]) for (const x of [-.045, -.015, .015, .045]) p.pane(x, y, .0575 - (y - .08) * .01, .012, .022, 0, 1)
    for (const y of [.1, .145]) for (const x of [-.155, -.12, -.085, .085, .12, .155]) p.pane(x, y, .0555, .012, .022, 0, 1)
    for (const x of [-.13, -.09, -.05, .05, .09, .13]) p.pane(x, .05, .116, .012, .024, 0, 1)
    p.paint(gold, 'roof'); for (const [x, y] of [[-.035, .288], [.035, .288], [-.12, .216]]) { p.gable(x, y, -.005, .055, .03, .06); p.box(x, y + .03, -.005, .006, .025, .006) }
    p.paint(0xc9bfa8, 'stone'); for (let i = 0; i < 6; i++) p.box(-.14 + i * .045, -.04 + i * .012, .15 - i * .004, .05, .014, .03)
  }),
  forbidden: shape((p) => {
    const red = 0xa83a2c, gold = 0xe0a52e, marble = 0xe6dfcc
    p.paint(marble, 'stone'); p.box(0, -.05, 0, .38, .07, .28); p.box(0, .02, -.02, .3, .02, .2); p.box(0, -.03, .155, .07, .03, .035)
    const hall = (x, z, w, d, y) => { p.paint(red, 'stone'); p.box(x, y, z, w, .065, d); p.paint(dark); for (let i = 0; i < 3; i++) p.pane(x - w * .28 + i * w * .28, y + .006, z + d / 2 + .002, w * .14, .042, 0, 1); p.paint(gold, 'roof'); p.gable(x, y + .065, z, w * 1.22, .045, d * 1.45) }
    hall(0, -.045, .21, .1, .04); p.paint(red, 'stone'); p.box(0, .13, -.045, .15, .035, .066); p.paint(gold, 'roof'); p.gable(0, .165, -.045, .21, .055, .12); p.paint(0xf2c25a); for (const x of [-.105, .105]) p.box(x, .213, -.045, .012, .026, .012)
    for (const x of [-.14, .14]) hall(x, .06, .065, .085, .02)
    p.paint(red, 'stone'); for (const x of [-.11, .11]) p.box(x, .02, .13, .15, .032, .012); p.paint(gold, 'roof'); for (const x of [-.11, .11]) p.gable(x, .052, .13, .155, .012, .026)
  }),
  bigBen: shape((p) => {
    const stone = 0xcbb183, deep = 0xa8916a, roof = 0x45595c
    p.paint(stone, 'stone'); p.box(.11, -.05, -.02, .17, .15, .1); p.paint(roof, 'roof'); p.gable(.11, .1, -.02, .175, .05, .11); windows(p, [[.06, .03, .031, 0, 1], [.11, .03, .031, 0, 1], [.16, .03, .031, 0, 1]], .018, .044)
    p.paint(stone, 'stone'); p.box(-.04, -.05, 0, .095, .39, .095); p.paint(deep, 'stone'); for (const x of [-.072, -.04, -.008]) p.box(x, -.02, .0485, .007, .33, .004)
    p.box(-.04, .34, 0, .118, .1, .118); p.paint(0xfff4cf, 'glow'); p.pane(-.04, .358, .0605, .064, .064, 0, 1); p.pane(.0205, .358, 0, .064, .064, 1, 0); p.paint(0x2c2a2a); p.box(-.04, .388, .063, .005, .028, .002); p.box(-.03, .386, .063, .022, .005, .002)
    p.paint(deep, 'stone'); p.box(-.04, .44, 0, .1, .045, .1); p.paint(dark); for (const x of [-.066, -.04, -.014]) p.pane(x, .447, .051, .014, .03, 0, 1)
    p.paint(roof, 'roof'); p.cone(-.04, .485, 0, .072, .018, .1, 4); p.paint(0xe2b440); p.cone(-.04, .585, 0, .014, 0, .08, 6); for (const x of [-.09, .01]) for (const z of [-.05, .05]) p.box(x, .44, z, .009, .075, .009)
  }),
  goldenGate: shape((p) => {
    const red = 0xcc4a2c, deep = 0xa93a24
    for (const x of [-.19, .19]) { p.paint(0xb9b2a2, 'stone'); p.box(x, -.08, 0, .075, .09, .09); p.paint(red); for (const z of [-.028, .028]) p.box(x, .01, z, .017, .34, .015); for (const y of [.09, .18, .265, .335]) p.box(x, y, 0, .019, .018, .066) }
    p.paint(deep); p.box(0, .06, 0, .74, .014, .058); p.paint(0x4a4a4c); p.box(0, .074, 0, .74, .004, .044)
    const sag = (u) => Math.abs(u) < .19 ? .1 + .25 * (u / .19) ** 2 : .35 - .28 * (Math.abs(u) - .19) / .18
    for (const z of [-.028, .028]) { p.paint(red); p.tube(Array.from({ length: 25 }, (_, i) => { const u = -.37 + i * .74 / 24; return [u, sag(u), z, .0038] }), 4); for (let i = 1; i < 24; i++) { const u = -.37 + i * .74 / 24; if (sag(u) - .074 > .012) p.box(u, .074, z, .0028, sag(u) - .074, .0028) } }
    p.paint(0xb9b2a2, 'stone'); for (const x of [-.36, .36]) p.box(x, -.04, 0, .045, .1, .075)
  }),
  reef: shape((p) => {
    const at = (i, n) => Math.abs(Math.sin(i * 12.9898 + n * 78.233)) * 43758.5453 % 1
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? .2 + .5 * at(i, 1) : 0, x = Math.cos(a) * d, z = Math.sin(a) * d, r = .11 + .1 * at(i, 2)
      p.paint(i % 3 ? 0x5cc6c0 : 0x86d9cc); p.cone(x, -.03, z, r, r * .86, .042 + i * .0012, 9)
      for (let k = 0; k < 6; k++) { const b = k * 1.1 + i, e = r * (.2 + .65 * at(k, i)), s = .02 + .024 * at(i, k + 3); p.paint([0xe8735f, 0xd9588c, 0xf0a94a, 0x8b63b8, 0xe9d27a][(i + k) % 5]); p.ball(x + Math.cos(b) * e, .018, z + Math.sin(b) * e, s, s * .8, s, 6, 3) } }
    p.paint(0xf1e2b4); p.cone(.34, -.02, -.28, .14, .06, .06, 9); p.paint(0x5f8f46); p.ball(.34, .055, -.28, .05, .045, .05, 7, 4)
    p.paint(0xf4fbf8); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (i % 4) p.box(Math.cos(a) * .74, .002, Math.sin(a) * .74, .1, .012, .026) }
  }),
  galapagos: shape((p) => {
    for (const [x, z, r, h, seed] of [[-.2, -.12, .42, .34, 4], [.36, .26, .26, .2, 9]]) {
      p.paint(0xe6d3a0); p.cone(x, -.04, z, r * 1.2, r, .07, 11)
      crag(p, x, z, r * .9, h, seed, [0x4d453f, 0x5d524a, 0x6d5f52], 0x6f8a45)
      p.paint(0x2c2523); p.cone(x, h * 1.04, z, r * .22, r * .17, .03, 8); p.paint(0xd4602a, 'glow'); p.cone(x, h * 1.04, z, r * .1, r * .1, .034, 6)
    }
    for (const [x, z, s] of [[.22, -.3, 1.3], [-.52, .3, 1], [.02, .46, .85]]) { p.paint(0xe6d3a0); p.cone(x, -.03, z, .11 * s, .08 * s, .05, 8); p.paint(0x6f6a3c); p.ball(x, .045 * s + .012, z, .06 * s, .045 * s, .048 * s, 8, 4); p.paint(0x8d8a5c); p.ball(x + .07 * s, .055 * s + .012, z, .018 * s, .018 * s, .018 * s, 6, 3) }
    p.paint(0x55763a); for (const [x, z] of [[.55, -.05], [-.45, -.45], [-.05, .34], [.6, .42]]) { p.box(x, -.02, z, .014, .11, .014); p.ball(x, .11, z, .045, .035, .045, 6, 3) }
  }),
  dover: shape((p) => {
    const at = (i, n) => Math.abs(Math.sin(i * 12.9898 + n * 78.233)) * 43758.5453 % 1, last = 18
    const column = Array.from({ length: last + 1 }, (_, i) => {
      const u = i / last * 2 - 1, taper = Math.max(0, 1 - u * u) ** .45, x = u * .68 + (at(i, 1) - .5) * .03
      const z = .3 - .2 * u * u + (i % 3 === 1 ? .055 : i % 3 === 2 ? -.04 : 0) + (at(i, 2) - .5) * .05, h = (.17 + .07 * at(i, 3)) * taper
      return { foot: [x, -.05, z + .1 * taper], waist: [x, h * .45, z + .075 * taper], lip: [x, h, z], turf: [x, h * .97, z - .05], mid: [x, h * .5, z - .05 - .13 * taper], tail: [x, -.04, z - .08 - (.2 + .08 * at(i, 4)) * taper] }
    })
    const band = (from, to, i, hint) => { const a = column[i], b = column[i + 1]; p.face3(a[from], b[from], b[to], hint); p.face3(a[from], b[to], a[to], hint) }
    for (let i = 0; i < last; i++) {
      p.paint([0xf7f4ea, 0xe4dfcd, 0xfffcf2][i % 3]); band('foot', 'waist', i, [0, .3, 1])
      p.paint([0xebe6d4, 0xfbf8ee, 0xd6d0bc][i % 3]); band('waist', 'lip', i, [0, .3, 1])
      p.paint([0x93a556, 0x87994c, 0x9dab5e][i % 3]); band('lip', 'turf', i, [0, 1, .2])
      p.paint([0x8d9c55, 0x98a35c, 0x838f4f][(i + 1) % 3]); band('turf', 'mid', i, [0, 1, -.6])
      p.paint([0x9a9d5e, 0x8f9556][i % 2]); band('mid', 'tail', i, [0, 1, -1])
    }
    for (let i = 1; i < last; i += 3) { const [x, y, z] = column[i].lip; p.paint(0xb9b29c); p.tube([[x, -.02, column[i].foot[2] + .004, .009], [x + .006, y * .92, z + .012, .003]], 4) }
    for (let i = 0; i < 15; i++) { const c = column[2 + i], s = .012 + .022 * at(i, 5); p.paint(i % 2 ? 0xeeeadc : 0xcfc9b6); p.ball(c.foot[0] + .02, 0, c.foot[2] + .012 + .03 * at(i, 6), s, s * .7, s, 5, 3) }
    for (const [x, z, s] of [[-.3, .5, .032], [.17, .53, .044]]) { p.paint(0xf1eee2); p.cone(x, -.02, z, s, s * .6, s * 2.6, 6); p.paint(0x93a556); p.cone(x, s * 2.6 - .02, z, s * .62, 0, s * .4, 6) }
    p.paint(0xf6fbfa); for (let i = 2; i < last - 1; i += 2) { const [x, , z] = column[i].foot; p.box(x, .004, z + .075, .07, .01, .022) }
  }),
  crater: shape((p) => {
    p.paint(0x1f4f9c); p.cone(0, -.03, 0, .5, .5, .07, 28); p.paint(0x2f6fbd); p.cone(0, .039, 0, .3, .28, .004, 24)
    p.paint(0x54483d); p.cone(-.17, .03, -.08, .09, .012, .12, 11); p.paint(0x3f5a33); p.cone(-.17, .03, -.08, .1, .07, .03, 11)
  }),
  deadSea: shape((p) => {
    p.paint(0xe9e0c4); p.cone(0, -.03, 0, .8, .74, .05, 15); p.paint(0x59b7b4); p.cone(.04, -.02, .03, .56, .54, .052, 13); p.paint(0x86d0c4); p.cone(-.2, -.02, -.12, .24, .22, .056, 11)
    for (let i = 0; i < 22; i++) { const a = i * 2.39996, d = i % 3 ? .62 + .08 * Math.sin(i) : .34 + .14 * Math.sin(i * 3), s = .014 + .022 * Math.abs(Math.sin(i * 7)); p.paint(i % 2 ? 0xffffff : 0xf0ece0, 'stone'); p.cone(Math.cos(a) * d, .01, Math.sin(a) * d, s * 1.5, s * .5, s * 2.6, 6); p.ball(Math.cos(a) * d + .02, .034, Math.sin(a) * d, s * 1.1, s * .7, s, 5, 3) }
    for (let i = 0; i < 5; i++) crag(p, -.6 + i * .3, -.66 + Math.abs(i - 2) * .07, .14, .17 + .08 * (i % 2), i + 11, [0xb89466, 0xa6825a, 0xc9a878])
  }),
  pantanal: shape((p) => {
    for (const [x, z, r] of [[-.3, -.2, .34], [.28, .06, .4], [-.18, .42, .26], [.34, -.46, .2]]) { p.paint(0x55703c); p.cone(x, -.03, z, r * 1.14, r * 1.06, .045, 11); p.paint(0x3f7f8c); p.cone(x, -.02, z, r, r * .96, .042, 11)
      for (let k = 0; k < 7; k++) { const a = k * 2.4 + x, d = r * (.25 + .6 * Math.abs(Math.sin(k * 3 + z))); p.paint(0x6ca64a); p.cone(x + Math.cos(a) * d, .022, z + Math.sin(a) * d, .03, .03, .006, 7); if (!(k % 3)) { p.paint(0xf2a9c4); p.ball(x + Math.cos(a) * d, .036, z + Math.sin(a) * d, .012, .012, .012, 5, 3) } }
      for (let k = 0; k < 16; k++) { const a = k * .7 + z * 3, d = r * 1.04; p.paint(k % 2 ? 0x7f9a45 : 0x9aad55); p.cone(x + Math.cos(a) * d, 0, z + Math.sin(a) * d, .012, 0, .08 + .05 * Math.abs(Math.sin(k * 5)), 4) } }
    for (const [x, z] of [[.18, .1], [.34, -.02], [-.34, -.14], [.3, .2]]) { p.paint(0x9a8262); p.box(x, .02, z - .006, .006, .06, .006); p.box(x, .02, z + .012, .006, .06, .006); p.paint(0xf6f5ef); p.ball(x, .092, z, .034, .022, .022, 7, 4); p.box(x + .026, .095, z, .008, .05, .008); p.ball(x + .03, .148, z, .013, .012, .012, 5, 3); p.paint(0xe0902c); p.box(x + .05, .144, z, .03, .007, .007) }
    for (const [x, z] of [[-.68, .12], [.02, -.52], [.66, .34], [.12, .66], [-.52, -.54]]) { p.paint(0x6b5540); p.box(x, -.02, z, .022, .14, .022); p.paint(0x477038); p.ball(x, .17, z, .09, .07, .09, 8, 4); p.paint(0x5c8a44); p.ball(x + .03, .21, z + .01, .06, .05, .06, 7, 4) }
  }),
  everest: shape((p) => {
    p.paint(0x5c4a38); p.box(0, -.08, 0, .012, .24, .012)
    for (let i = 0; i < 7; i++) for (const side of [-1, 1]) { p.paint([0x3f6fb8, 0xf4f2ea, 0xc8493a, 0x4c8c4a, 0xeab23a][i % 5]); p.box(side * (.022 + i * .027), .128 - i * .027, 0, .02, .026, .004) }
  }),
  yosemite: shape((p) => {
    for (let i = 0; i < 9; i++) { p.paint(0x4f9ab8); p.box(.05 - .12 * Math.sin((-.6 + i * .15) * 3.2), -.012, -.6 + i * .15, .08, .03, .17) }
    for (let i = 0; i < 22; i++) { const z = -.62 + (i % 11) * .12, x = -.12 * Math.sin(z * 3.2) + (i < 11 ? -.12 : .13) + Math.sin(i * 5) * .03, s = .8 + .4 * Math.abs(Math.sin(i * 3)); p.paint(i % 2 ? 0x2f5236 : 0x3f6440); p.cone(x, -.03, z, .048 * s, 0, .19 * s, 6) }
    p.paint(0xf4fbff); p.box(-.21, .02, .1, .018, .52, .05)
  }),
  tsingy: shape((p) => {
    for (let i = 0; i < 74; i++) { const a = i * 2.39996, d = .74 * Math.sqrt((i + .5) / 74), x = Math.cos(a) * d, z = Math.sin(a) * d, h = (.2 + .34 * Math.abs(Math.sin(i * 4.7))) * (1.15 - d * .7), w = .028 + .026 * Math.abs(Math.sin(i * 2.9))
      if (i % 9 === 4) { p.paint(i % 2 ? 0x4f8040 : 0x66944a); p.ball(x, .08, z, .07, .08, .07, 7, 4); continue }
      p.paint([0x8f877c, 0x756e65, 0xa39a8c][i % 3], 'stone'); p.cone(x, -.04, z, w, w * .55, h * .66, 5); p.cone(x, h * .66 - .04, z, w * .55, 0, h * .46, 5) }
    p.paint(0x55763a); p.cone(0, -.05, 0, .82, .78, .056, 15)
  }),
  piopiotahi: shape((p) => {
    p.paint(0x3a86a8); for (let i = 0; i < 11; i++) { const z = -.75 + i * .15; p.box(-.1 * Math.sin(z * 2.6), -.02, z, .42, .1, .17) }
    p.paint(0xf2eee2); p.box(-.06, .08, .3, .05, .024, .12); p.paint(0xc8493a); p.box(-.06, .104, .29, .03, .024, .05)
  }),
  uluru: shape((p) => {
    const lumps = [[-.34, .01, .17, .17, 7], [-.18, -.02, .22, .23, 8], [.02, .02, .25, .21, 7], [.2, -.01, .22, .235, 9], [.36, .02, .16, .17, 7], [-.06, .1, .13, .13, 6], [.14, .11, .12, .11, 6], [-.4, -.06, .09, .08, 5]]
    lumps.forEach(([x, z, r, h, sides], i) => { p.paint([0xa8462a, 0xb85432, 0x9a3f27][i % 3]); p.cone(x, -.03, z, r, r * .86, h * .72, sides); p.paint([0xb95a36, 0xc4653c, 0xac4d30][i % 3]); p.cone(x, -.03 + h * .72, z, r * .86, r * .6, h * .28, sides) })
    p.paint(0x7c3420); for (let i = 0; i < 11; i++) { const x = -.36 + i * .072, z = .17 + .075 * Math.sin((i + .5) / 11 * Math.PI) + .012 * Math.sin(i * 5); p.tube([[x, -.02, z, .012], [x + .012, .07 + .03 * Math.abs(Math.sin(i * 3)), z - .03, .005]], 4) }
    p.paint(0xc98a52); p.cone(0, -.045, 0, .72, .66, .045, 14)
    for (let i = 0; i < 26; i++) { const a = i * 2.39996, d = .52 + .16 * Math.abs(Math.sin(i * 3)), x = Math.cos(a) * d, z = Math.sin(a) * d * .75, s = .018 + .02 * Math.abs(Math.sin(i * 7)); p.paint(i % 3 ? 0x7d8448 : 0xb29c58); p.ball(x, s * .5, z, s, s * .8, s, 5, 3) }
  }),
  mason: sculpted(mason), pilgrim: sculpted(pilgrim),
  clubman: sculpted(warrior),
  archer: sculpted(archer),
  spearman: sculpted(spearman),
  hoplite: sculpted(hoplite),
  swordsman: sculpted(swordsman),
  legionary: sculpted(legionary),
  axeman: sculpted(axeman),
  pikeman: sculpted(pikeman),
  crossbowman: sculpted(crossbowman),
  musketman: sculpted(musketman),
  rifleman: sculpted(rifleman),
  worker: person((p) => { pole(p, [.046, .1, .022], [-.03, .192, .03], .0036); p.paint(iron); p.tube([[-.008, .208, .03, .0008], [-.03, .193, .03, .0052, .004], [-.046, .168, .03, .0008]], 4); p.paint(0xc4ab72); p.tube([[.003, .171, 0, .03, .028], [.003, .176, 0, .0125, .012], [.003, .188, 0, .0004]], 6); p.paint(0xffffff, 'owner'); p.tube([[.003, .171, 0, .0196, .0186], [.003, .176, 0, .0152, .0146]], 6); cape(p, .142, .11) }, { tunic: 0x96805a, legs: 0x5a4836, grip: [.032, .114, .022] }),
  walker: person((p) => { p.paint(0x7d6142); p.tube([[-.022, .096, 0, .008, .012], [-.027, .124, 0, .015, .018], [-.021, .15, 0, .007, .013]], 4, true, true); pole(p, [.019, 0, .03], [.027, .19, .031], .0024); p.paint(0xffffff, 'owner'); p.tube([[-.024, .157, -.021, .009], [-.024, .157, .021, .009]], 5, true, true) }, { tunic: 0xb29c74, legs: 0x665440 }),
  ranger: sculpted(ranger),
  hound: sculpted(hound),
  crew: sculpted(crew),
  horseman: sculpted(horseman),
  knight: sculpted(knight), hypaspist: sculpted(hypaspist), ngao: sculpted(ngao), mandekalu: sculpted(mandekalu), okihtcitaw: sculpted(okihtcitaw), roughRider: sculpted(roughRider), mountie: sculpted(mountie), highlander: sculpted(highlander), conquistador: sculpted(conquistador), wingedHussar: sculpted(wingedHussar), huszar: sculpted(huszar), malonRaider: sculpted(malonRaider), carolean: sculpted(carolean), digger: sculpted(digger), khevsureti: sculpted(khevsureti), toa: sculpted(toa), domrey: sculpted(domrey, 'mid'),
  horseArcher: sculpted(horseArcher),
  cavalry: sculpted(cavalry),
  chariot: sculpted(chariot, 'mid'), eagleWarrior: sculpted(eagleWarrior), immortal: sculpted(immortal), samurai: sculpted(samurai), warCart: sculpted(warCart, 'mid'), batteringRam: sculpted(batteringRam, 'mid'), siegeTower: sculpted(siegeTower, 'mid'), cossack: sculpted(cossack), impi: sculpted(impi), redcoat: sculpted(redcoat), hwacha: sculpted(hwacha, 'mid'),
  catapult: sculpted(catapult),
  cannon: sculpted(cannon),
  tank: sculpted(tank),
  wagon: sculpted(wagon),
  supplyTruck: sculpted(supplyTruck), ambulance: sculpted(ambulance), aaGun: sculpted(aaGun), samTruck: sculpted(samTruck), balloon: sculpted(balloon), drone: sculpted(drone),
  fighter: sculpted(fighter, 'mid'), propBomber: sculpted(propBomber, 'mid'), biplane: sculpted(biplane, 'mid'), jetFighter: sculpted(jetFighter, 'mid'), jetBomber: sculpted(jetBomber, 'mid'),
  warakaq: sculpted(warakaq), sakaArcher: sculpted(sakaArcher), mamluk: sculpted(mamluk), warElephant: sculpted(warElephant, 'mid'),
  slinger: sculpted(slinger),
  machineGun: sculpted(machineGun), howitzer: sculpted(howitzer), helicopter: sculpted(helicopter), carrier: sculpted(carrier), rocketTruck: sculpted(rocketTruck), bomber: sculpted(bomber), robot: sculpted(robot),
  janissary: sculpted(janissary), gardeImperiale: sculpted(gardeImperiale), pitati: sculpted(pitati), llanero: sculpted(llanero), manAtArms: sculpted(manAtArms), skirmisher: sculpted(skirmisher), infantry: sculpted(infantry), courser: sculpted(courser), cuirassier: sculpted(cuirassier), trebuchet: sculpted(trebuchet), bombard: sculpted(bombard),
  arrow: shape((p) => { p.paint(0x3a2c20); p.box(0, -.006, 0, .15, .012, .012); p.paint(0xeef2f5); p.box(.082, -.011, 0, .032, .022, .022); p.paint(0xfbf6e8); p.box(-.07, -.02, 0, .04, .04, .006); p.box(-.07, -.004, 0, .04, .008, .04) }),
  shot: shape((p) => { p.paint(0x5f574e); p.ball(0, 0, 0, .019, .018, .019, 7, 5); p.paint(0xd9d2c4); p.tube([[-.015, 0, 0, .009], [-.07, 0, 0, .005], [-.14, 0, 0, .0005]], 4) }),
  clash: shape((p) => { p.paint(0xffe6a0, 'glow'); for (let i = 0; i < 9; i++) { const a = i * .7, c = Math.cos(a), s = Math.sin(a), far = i % 2 ? .06 : .11, from = .025; p.vane([c * from - s * .006, .1 + s * from + c * .006, 0], [c * from + s * .006, .1 + s * from - c * .006, 0], [c * far, .1 + s * far, (i % 3 - 1) * .04]) } for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .03 + (i % 5) * .026; p.paint(i % 2 ? 0xcbb894 : 0xb09a76); p.ball(Math.cos(a) * r, .012 + (i % 3) * .014, Math.sin(a) * r, .026, .018, .026, 5, 2) } }),
  blast: shape((p) => { p.paint(0xff8a1e, 'glow'); p.ball(0, .06, 0, .06, .06, .06, 6, 3); p.paint(0xffd860, 'glow'); for (let i = 0; i < 9; i++) { const a = i * .7; p.cone(Math.cos(a) * .05, .05 + (i % 3) * .02, Math.sin(a) * .05, .018, 0, .1 + (i % 2) * .05, 4) } for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .05 + (i % 4) * .026, s = .018 + (i % 3) * .008; p.paint([0x8a8078, 0xa79c8e, 0x6e655e][i % 3]); p.ball(Math.cos(a) * r, .03 + (i % 5) * .034, Math.sin(a) * r, s * 1.15, s, s * 1.15, 5, 2) } }),
  dust: shape((p) => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .016 + (i % 4) * .016; p.paint(i % 2 ? 0x9a8462 : 0x86724f); p.ball(Math.cos(a) * r, .01 + (i % 3) * .01, Math.sin(a) * r, .019, .013, .019, 7, 4) } }),
  muzzle: shape((p) => { p.paint(0xdedad2); for (let i = 0; i < 6; i++) { const a = i * 2.4, r = .012 * i; p.ball(Math.cos(a) * r, .02 + i * .012, Math.sin(a) * r, .04, .036, .04, 4, 2) } }),
  ruin: shape((p) => { p.paint(0x5d554d, 'stone'); p.box(0, -.06, .045, .12, .13, .018); p.box(-.052, -.06, 0, .018, .17, .09); p.paint(0x2b2624); p.box(-.052, .11, .02, .018, .04, .03); p.box(.04, .07, .045, .03, .035, .018); p.paint(0x241c18); p.at(0, 0, 0, .7, 1, () => p.box(.015, .025, -.012, .15, .014, .014)); p.paint(0x6e645a, 'stone'); for (let i = 0; i < 6; i++) p.ball(.02 + Math.cos(i * 2.1) * .045, .005, -.02 + Math.sin(i * 2.1) * .04, .024, .016, .022, 4, 2) }),
  shade: shape((p) => { p.paint(0x000000); p.cone(0, .012, 0, .085, 0, .0004, 12) }),
}
