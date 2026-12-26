// Tire and junk row, Swamp Crossing: a maze of tire stacks and dead cars between six work sheds. Build sheet: ./README.md
// x runs west to east, z runs north to south. The main road is south, Junk Alley runs behind and goes nowhere. Metres.
import { mat } from '../../shared/stage.js'
import { rnd } from '../../shared/textures.js'
import { site } from '../../shared/swamp-site.js'
import { garage } from '../../bayou-main-street/moss-motor/garage-props.js'
import { waves, waveViews } from '../../shared/waves.js'
import { PLAN, CAMS, FY, TOP } from './waves.js'
const COAST = [[-230, -40], [-110, -47], [-60, -50], [0, -48], [50, -51], [92, -46], [120, -52], [230, -40], [250, -140], [0, -190], [-250, -130]]
// tire walls of the maze: [x0, z0, x1, z1]. Lanes are about 10 ft wide
const WALLS = [[14, -38, 14, -30], [14, -26, 14, -19], [14, -19, 24, -19], [28, -19, 44, -19], [19, -38, 30, -38], [34, -38, 48, -38], [20, -33, 20, -25], [20, -33, 27, -33], [26, -28, 26, -22], [26, -28, 35, -28], [32, -38, 32, -33], [32, -23, 41, -23], [39, -33, 39, -26], [39, -33, 45, -33], [48, -38, 48, -30], [48, -26, 48, -19]]
/** The open tire shop: customer counter and waiting area, office, restroom, tire stock, two service bays and a front lot. */
function tireShop(c, X, shop) {
  const { N, Y, P, K, M, J, D } = X, { box, cyl, block } = c, ox = -62, oz = 5, y = .1
  const plan = () => ({ walls: [['x', -11, 0, 0, [-10, -7.4, -2]], ['z', -6, 0, -9, []], ['z', -6, 0, -4, []], ['z', -6, 6, 0, [-3, 3]]],
    rooms: [['Front counter', 'empty', -11, 0, 0, 6], ['Restroom', 'empty', -11, -6, -9, 0], ['Office', 'office', -9, -6, -4, 0], ['Tire stock', 'empty', -4, -6, 0, 0], ['Service bays', 'empty', 0, -6, 11, 6]], doors: { s: [-6], n: [-6.5] } })
  Y.house({ x: ox, z: oz, w: 22, d: 12, plan, skin: 'boards', color: 0xc98f4a, name: 'Tire shop', porch: 0, fy: y, slab: true, floorMat: J.conc, h: 3.87, roofKind: 'flat', roofStair: 1, noChimney: true, holes: { s: [[3.1, 3.6, 3.1], [8, 3.6, 3.1]] }, sign: 'TIRES · NEW & USED' })
  const x = lx => ox + lx, z = lz => oz + lz
  // counter and waiting area
  box(3.4, 1, .7, x(-3), y, z(2.2), J.plank); box(3.6, .08, .85, x(-3), y + 1, z(2.2), M.wood); block(x(-4.7), z(1.85), x(-1.3), z(2.55), y, y + 1.1); box(.42, .3, .34, x(-3.6), y + 1.08, z(2.2), M.black); P.chair(x(-3), y, z(1.1), 0)
  P.bench(x(-10.3), y, z(3.4), 1, 2.6); P.vending(x(-10.4), y, z(1.55), 1); P.cooler(x(-8.6), y, z(.5), 0); shop.tireRack(x(-4.7), y, z(.45), 0, 2.4, 2); shop.tireStack(x(-10.3), y, z(5.3), 4)
  P.toilet(x(-10.4), y, z(-5.2), 0); P.desk(x(-6.6), y, z(-3), 0); P.chair(x(-6.6), y, z(-4), 0); P.cabinet(x(-8.5), y, z(-5.4), 0, 2)
  for (const lz of [-4.6, -1.8]) shop.tireRack(x(-3.55), y, z(lz), 1, 2.4, 3); shop.tireStack(x(-.8), y, z(-5.3), 6); shop.tireStack(x(-1.6), y, z(-5.3), 5)
  // service bays: two lifts with a car on the first, tire changer, balancer, bench and air
  for (const lx of [3.1, 8]) shop.lift(x(lx), y, z(.2), lx < 5 ? 1.8 : 1.2); Y.wreck(x(3.1), z(.2), Math.PI / 2, { kind: 'sedan', y: 1.35, tip: 0, pitch: 0 })
  D.workbench(x(3), y, z(-5.3), 0, 2.4); shop.compressor(x(10.3), y, z(-4.6), 3); shop.chest(x(10.4), y, z(3.6), 3); shop.tireStack(x(10.2), y, z(-2.4), 5)
  { cyl(.34, .75, x(1), y, z(-3.4), M.gun, undefined, 18); cyl(.42, .08, x(1), y + .75, z(-3.4), M.rust, undefined, 18); box(.14, 1.5, .14, x(1), y, z(-3.9), M.blue); box(.1, .1, .55, x(1), y + 1.45, z(-3.65), M.blue); block(x(.55), z(-4), x(1.45), z(-3), y, y + 1) }
  { box(.8, .95, .6, x(1), y, z(-1.6), M.blue); box(.5, .3, .1, x(1), y + .95, z(-1.85), M.black); const w = cyl(.36, .22, x(1.55), y + .9, z(-1.6), M.black, undefined, 20); if (w) w.rotation.z = Math.PI / 2; block(x(.6), z(-1.9), x(1.8), z(-1.3), y, y + 1.2) }
  // front lot: open to the road, painted stalls, nothing in the way in
  N.patch(-73, 11.2, -51, 22.4, J.conc, .024, 1); c.clear.push([-73, 11.2, -51, 22.4])
  for (let i = 0; i <= 7; i++) box(.1, .012, 5, -71.6 + i * 2.75, .03, 15.9, M.cream)
  Y.good(-70.2, 15.9, Math.PI / 2, 'truck', 0x6a4438); Y.good(-53.7, 15.9, Math.PI / 2, 'van', 0x59656a)
}
export const options = {
  title: 'Tire and Junk Row', sub: 'Swamp Crossing · Second base. A maze of tires and dead cars. <a href="./README.md">Build sheet</a>',
  plot: [192, 79.9], customGround: true, cutHeight: FY + 1.7, upperY: 9, shadowRadius: 100, wide: true, fogNear: 100, fogScale: 1.5,
  cam: [-50, 34, 60], look: [2, 0, -6], spawn: [-92, 25, -Math.PI / 2], zone: { x0: -78, x1: 74, z0: -40, z1: 34 },
  views: [['Whole row', [[-50, 34, 60], [2, 0, -6]]], ['The road', [[-88, 3.2, 29], [-60, 2, 14]]], ['Garage front', [[-48, 5, 26], [-34, 1.8, 8]]], ['Tire maze', [[6, 11, -10], [30, 0, -29]]], ['In the maze', [[17, 1.7, -35.6], [23, 1.2, -23]]], ['Car stacks', [[-26, 5, -14], [-8, 1.6, -29]]], ['Junk Alley', [[-84, 4, -8], [-40, 1, -12]]], ['Alley dead end', [[62, 5, -5], [80, .8, -13]]], ['Trailer', [[50, 4, 24], [60, 1.6, 8]]], ['Crane', [[-36, 9, -14], [-54, 4, -32]]],
    ['Inside the garage', [[-40.6, 3, 12.4], [-30, 1, 3]]], ['Tire shop', [[-72.4, 3.4, 10.4], [-60, .8, 2]]], ['Welding shop', [[-8, 2.6, 9], [-1, 1, 3]]], ['Roofs off', [[-6, 60, 30], [-6, 0, -2]], { hide: ['r'] }], ['Site map', [[0, 122, 1], [0, 0, .6]]], ...waveViews(PLAN.list, CAMS)],
  facts: [['Garage', '52 x 36 ft, open front and back, so you can cut straight through'], ['Tire shops', '2, each with a roof you can stand on'], ['Tire maze', '112 x 62 ft, walls 5 ft high'], ['Dead cars', '35, some stacked three high'], ['Rooms you can enter', '15'], ['Tire shop', 'Counter, waiting area, office, restroom, tire stock, two service bays and a front lot'], ['Roads', 'Main road, and Junk Alley, which ends at a pile of cars'], ['Fight', '3 waves: 4, 4 and 5'], ['Plot', '630 x 262 ft']],
  parts: ['A working tire shop with two service bays, and a shut one', 'Three-bay garage with open doors on both sides', 'Welding shop, scrapyard shed and a trailer somebody lives in', 'Tire maze with three ways in', 'Car stacks two and three high, with gaps to hide in', 'Scrap crane with a car still on the hook', 'Junk Alley, a dead end behind everything', 'Dog run by the scrapyard'],
  checklist: [['Shops, maze and scrapyard built', true], ['Rooms furnished', true], ['Shop roofs and maze can be walked', true], ['Wave plan: starts, routes, cover and triggers', true], ['Day, dusk and night lighting', true], ['Stacks you can topple', false], ['Dogs', false], ['The fight itself', false], ['Sound', false], ['Mission script', false], ['Placed in the town', false]],
  async build(c) {
    const X = site(c, 7741), { N, Y, P, K, M, J, L, S, F, D } = X, { box, cyl, bar, block, light } = c, lake = L.lake({ coast: COAST }), shop = garage(c, P)
    X.lane([['line', 260]], { x: -130, z: 26 }, 'gravel'); X.lane([['line', 172]], { x: -96, z: -11 }); X.lane([['line', 32]], { x: -84, z: -11, h: 90 }); X.lane([['line', 34]], { x: 12, z: -11, h: 90 })
    for (const r of [[-78, 14, 40, 23], [-74, -40, 12, -15], [12, -40, 50, -16], [-50, -4, -16, 1]]) { N.patch(...r, J.dirt, .016, 1); c.clear.push([r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1]) }
    const store = (o) => Y.house({ plan: 'store', skin: 'boards', porch: 2.2, fy: FY, h: 3.4, roofKind: 'flat', roofGaps: { n: [{ c: o.w / 2 - 1.3, w: 1.1, h: 2 }] }, roofStair: 1, display: true, ...o })
    tireShop(c, X, shop)
    store({ x: 26, z: 5, w: 13, d: 11, color: 0x9aa79c, state: 'left', name: 'Shut tire shop', sign: 'BIG WHEEL TIRES' })
    const bays = [[-5.2, 3.4, 3], [0, 3.4, 3], [5.2, 3.4, 3]], gplan = () => ({ walls: [], rooms: [['Bays', 'empty', -8, -5.5, 8, 5.5]], doors: {} })
    Y.house({ x: -34, z: 6, w: 16, d: 11, plan: gplan, skin: 'raw', name: 'Garage', porch: 0, fy: .1, slab: true, floorMat: J.conc, h: 3.9, rise: 2.4, noChimney: true, noWin: 'sn', holes: { s: bays, n: bays }, sign: 'AUTO REPAIR' }); shop.lift(-39.2, .1, 6, 1.8); shop.lift(-28.8, .1, 6, 1.2); Y.wreck(-28.8, 6, Math.PI / 2, { kind: 'coupe', y: 1.35, tip: 0, pitch: 0 }); shop.hoist(-34, .1, 3.4, 0); shop.engineStand(-36, .1, 9, 1); for (const [x, z, r] of [[-41.4, 2.6, 1], [-26.6, 9.6, 3]]) { shop.chest(x, .1, z, r) } D.workbench(-41.4, .1, 9, 1, 2.4); shop.compressor(-26.6, .1, 2, 3); K.stain(-34, .11, 6, 6, 6, .8); shop.tireStack(-31.4, .1, 10.4, 5)
    Y.house({ x: -4, z: 5, w: 11, d: 9, plan: 'one', skin: 'raw', name: 'Welding shop', porch: 0, fy: .1, slab: true, floorMat: J.conc, h: 3.2, noChimney: true, holes: { s: [[-2.8, 3.2, 2.6]], n: [[3, 1.6, 2.2]] }, roles: { Room: 'shed' }, sign: 'WELDING' }); shop.welder(-7.6, .1, 2.4, 1); shop.welder(-.6, .1, 7, 3)
    Y.house({ x: 60, z: 6, rot: 1, w: 12, d: 4.2, plan: (w, d) => ({ walls: [['z', -d / 2, d / 2, 1.4, [.3]]], rooms: [['Kitchen', 'kitchen', -w / 2, -d / 2, 1.4, d / 2], ['Bedroom', 'bed', 1.4, -d / 2, w / 2, d / 2]], doors: { s: [-1.6] } }), skin: 'boards', color: 0xc4ccc0, name: 'Trailer', roofKind: 'flat', front: .1, noTank: true, porch: 1.8, back: false, h: 2.4 })
    Y.shed({ x: -40, z: -31, w: 11, d: 7, open: 9, name: 'Scrap shed', room: 'floor', role: 'shed', h: 3 })
    // ---- the maze
    for (const [a, b, p, q] of WALLS) { const L0 = Math.hypot(p - a, q - b), n = Math.max(1, Math.round(L0 / .74)); for (let i = 0; i <= n; i++) Y.tires(a + (p - a) * i / n, b + (q - b) * i / n, rnd() < .12 ? 5 : 7) } Y.wreck(35.5, -20.8, .1, { kind: 'van', burnt: 1 }); Y.wreck(45, -28, 1.5, { kind: 'sedan' }); Y.wreck(17, -22, 1.6, { kind: 'truck' }); P.crate(29.6, 0, -36, .9, .1); P.crate(42, 0, -36, .8, .3); P.drum(23, 0, -30.4)
    // ---- scrapyard: stacks, crane, dogs
    for (const [x, z, a, n] of [[-24, -34, .05, 3], [-18, -34.4, -.04, 2], [-12, -34, .06, 3], [-24, -26, .03, 2], [-12, -26.6, -.05, 2], [-4, -31, 1.6, 3], [2, -31, 1.54, 2], [2, -21, .1, 2], [-20, -19.6, 0, 1], [-69, -34, 1.5, 2], [-71, -26, 1.57, 2], [-64, -20, .1, 2]]) for (let i = 0; i < n; i++) Y.wreck(x + rnd(-.12, .12), z + rnd(-.12, .12), a + rnd(-.05, .05), { y: i * 1.28, tip: 0, pitch: rnd(-.02, .02), kind: ['sedan', 'coupe', 'wagon', 'sedan'][rnd(4) | 0] })
    { const g = P.G(-60, 0, -29); for (const s of [-1, 1]) box(3.4, .8, .7, 0, 0, s * 1.2, M.gun, g); cyl(1.1, .4, 0, .8, 0, M.gun, g, 18); box(2.6, 1.7, 2.2, -.3, 1.2, 0, mat(0xb07a2c), g); box(1, .8, 1.3, 1, 1.7, .5, mat(0x2b3f48, { roughness: .2 }), g); bar([.8, 2.4, 0], [7.4, 9, 0], .16, M.rust, g, 6); bar([.8, 3, .5], [7.4, 9.1, 0], .06, M.rust, g); bar([.8, 3, -.5], [7.4, 9.1, 0], .06, M.rust, g); bar([-1, 2.9, 0], [7.4, 9.1, 0], .025, M.gun, g); bar([7.4, 9, 0], [7.4, 5.2, 0], .025, M.gun, g); cyl(.7, .3, 7.4, 4.9, 0, M.gun, g, 18); P.solid(-60, 0, -29, 0, 3.6, 3.2, 3); const n = c.colliders.length; Y.wreck(-52.6, -29, .5, { y: 3.6, kind: 'coupe', tip: .12 }); c.colliders.length = n; Y.wreck(-46.6, -23, .3, { kind: 'sedan' }) }
    P.chainFence('x', -74, 12, -39, 2.2); P.chainFence('x', -74, 12, -15.4, 2.2, [[-52, 5], [-8, 5], [8, 3]]); P.chainFence('z', -39, -15.4, -74, 2.2); P.chainFence('x', -34, -28, -18.4, 1.6); P.chainFence('z', -18.4, -15.4, -34, 1.6); P.chainFence('z', -18.4, -15.4, -28, 1.6, [[-17, 1.2]]); for (const x of [-32.6, -30]) { box(1.1, .8, 1, x, 0, -17.6, J.plank); block(x - .55, -18.1, x + .55, -17.1, 0, 1) }
    // ---- Junk Alley and its dead end
    for (const [x, z, a, n] of [[78, -11, 1.55, 2], [80.6, -14.6, 1.5, 3], [80.4, -7, 1.6, 2], [83, -11, 1.57, 1]]) for (let i = 0; i < n; i++) Y.wreck(x, z, a, { y: i * 1.28, tip: 0, pitch: 0 }); Y.berm(86, -11, 10, 1); Y.wreck(-56, -8.6, .4, { kind: 'van' }); Y.wreck(42, -13.4, -.5, { kind: 'truck' }); Y.tires(-20, -8, 5); Y.tires(-19.2, -8.4, 4); Y.tires(4, -8.6, 5); Y.sign(-90, -7, 3, [['JUNK ALLEY', .5, .36]], { w: 2, h: .7 }); F.stack(-12, 0, -7, 2, 1, 2, .8); P.drum(34, 0, -8); P.drum(34.8, 0, -8.2, M.blue)
    // road side: blocked by a wreck and tires, with a gap to weave
    Y.wreck(-48, 24.6, .5, { kind: 'wagon' }); Y.wreck(-42.6, 28, 2.2, { kind: 'van', burnt: 1 }); Y.tires(-45, 29.6, 5); Y.wreck(8, 25, 1.2, { kind: 'truck' }); Y.wreck(12, 28.4, .2, { kind: 'sedan' }); for (const [x, z] of [[-22, 18], [-20.6, 17], [10, 17], [36, 17], [37, 16.4], [46, 19]]) Y.tires(x, z, 3 + rnd(4) | 0); Y.wreck(-18, 15, 1.4, { kind: 'coupe' }); Y.wreck(14, 13, 1.55, { kind: 'wagon' }); Y.wreck(41, 6, 1.6, { kind: 'truck' }); Y.good(50, 16, .1, 'truck', 0x5a6b4e); P.sandbags(-26, 0, 17.4, 'x', 5, 3)
    Y.outhouse(48, -4, 3); Y.outhouse(-78, -34, 1); Y.blind(66, 36, 2); Y.stand(-20, 38, 2); Y.woodpile(68, -2, 1); Y.tower(70, -28, 3, 6.4, 'Scrap tower'); S.log(30, 38, 0, 6); Y.cellar(80, 6, 3, 'Trailer cellar')
    for (const [x, z] of [[-75, 19], [-24, 19.6], [18, 19], [55, 20], [-36, -14], [10, -14], [-72, -14]]) Y.lamp(x, z); for (let i = 0; i < 5; i++) P.pole(-80 + i * 38, 33, 9, i < 4 ? [[-42 + i * 38, 33, 9]] : [])
    for (const [x, z] of [[-70, -48], [-20, -48], [24, -49], [70, -48]]) S.cattails(x, z, 1.4); S.gator(-34, -46, .3); L.drifter(S, 10, -64, 8); L.heron(44, -49.6, -.3, 1); const R = (a, b, p, q) => () => [rnd(a, p), rnd(b, q)]; Y.woods(26, R(-94, 34, 94, 42)); Y.woods(20, R(54, -44, 96, -18)); Y.woods(12, R(66, -4, 96, 20)); Y.woods(12, R(-98, -44, -78, 14)); Y.woods(80, R(-110, 44, 110, 84))
    lake.plants(S, { box: [-98, -76, 98, 44], open: [], reeds: 4600, grass: 5600, cypress: 20, lilies: 12 }); Y.finish(); L.mist(-90, -80, 90, -46, 12); waves(c, PLAN)
    for (const [k, x, z, t, y = 0] of [['way', -90, 26, 'Main road'], ['way', -90, -11, 'Junk Alley'], ['way', 12, -22, 'Into the maze'], ['way', 28, -44, 'From the water'], ['cover', -34, 6, 'Cut through the garage', .1], ['cover', -8, -30, 'Between the stacks'], ['view', 28, 3, 'Shut tire shop roof', TOP], ['view', 70, -28, 'Scrap tower', 6.4], ['goal', -68.6, 2, 'Plate book in the office', .1], ['goal', 60, 8, 'Trailer: who sells the cars', .57], ['risk', 80, -11, 'Dead end'], ['risk', -45, 26, 'Road blocked'], ['risk', -31, -17, 'Dogs']]) c.mark(k, x, y, z, t)
  },
}
