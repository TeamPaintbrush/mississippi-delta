// The Gator Boys' compound, Swamp Crossing: twelve lodges, a trap wood, dead-end tracks and blocked roads. Build sheet: ./README.md
// This file lays out the ground, roads and buildings. woods.js is the trap wood and the hiding places, waves.js the fight plan.
// x runs west to east, z runs north to south. The back water is north (-z), the dirt track comes in from the south. Metres.
import { T, mat } from '../../shared/stage.js'
import { worldMat, reseed, rnd } from '../../shared/textures.js'
import { nature } from '../../shared/nature.js'
import { lakeKit } from '../../shared/lake.js'
import { townKit } from '../../shared/town-kit.js'
import { boats } from '../../shared/boats.js'
import { freight } from '../../shared/freight.js'
import { swampKit } from '../../assets/swamp.js'
import { roadKit, path } from '../../roads/road.js'
import { waves, waveViews } from '../../shared/waves.js'
import { LODGES, COAST, PITS, FY, Y2, STILT } from './size.js'
import { woods } from './woods.js'
import { PLAN, CAMS } from './waves.js'

export const options = {
  title: 'Hunting Lodge', sub: "Swamp Crossing · The Gator Boys' compound. Boss site. <a href=\"./README.md\">Build sheet</a>",
  plot: [274.3, 228.6], customGround: true, cutHeight: FY + 1.6, upperY: Y2, shadowRadius: 135, wide: true, fogNear: 130, fogScale: 1.8,
  cam: [-96, 62, 128], look: [-2, 0, -4], spawn: [0, 110, 0], zone: { x0: -62, x1: 62, z0: -58, z1: 58 },
  views: [
    ['Whole compound', [[-96, 62, 128], [-2, 0, -4]]], ['The gate', [[-1, 3, 105], [8, 1.4, 84]]], ['First roadblock', [[-3, 3.4, 83], [3, .6, 68]]], ["Cade's lodge", [[-17, 6, 12], [0, 3.4, -20]]], ['The yard', [[26, 14, 26], [-10, 0, -4]]], ['Crew lodge', [[-54, 7, 8], [-38, 3, -16]]], ['From the back water', [[-34, 8, -98], [-20, 2, -50]]],
    ['Old north lodge', [[42, 6, -14], [54, 3, -35]]], ['Burnt lodge', [[-82, 5, 5], [-98, 1.6, -8]]], ['Drowned lodge', [[84, 5, 54], [104, 1.4, 40]]], ['Trap wood', [[-100, 5, 42], [-116, .4, 16]]], ['Stake pit', [[-104.6, 3.6, 33], [-110, -1, 28.4]]], ['Dead end west', [[-88, 5, 40], [-122, .8, 34]]], ['Dead end east', [[90, 6, 60], [110, .4, 69]]],
    ["Cade's great room", [[2.2, 2.9, -17.4], [-6, 1.4, -26]]], ['Roofs off', [[-20, 60, 50], [0, 0, -8]], { hide: ['r'] }], ['Ground floors from above', [[0, 92, 6], [0, 0, 5.8]], { hide: ['r', 'u'] }], ['Compound map', [[0, 265, 2], [0, 0, 1.6]]], ...waveViews(PLAN.list, CAMS)],
  facts: [['Lodges', '12: seven lived in, five abandoned'], ['Two-storey lodges', '3, each with a balcony'], ["Cade's lodge", '59 x 39 ft, two floors'], ['Rooms you can enter', '50'], ['Roads', 'One way in, a loop, and three dead ends'], ['Roadblocks', '4, made of cars, a log truck\'s load and tires'], ['Traps', '2 stake pits, 4 tripwires, 9 jaw traps, 2 hung logs, 3 snares'], ['Hiding places', '17'], ['Fight', '4 waves: 5, 5, 6 and 6'], ['Plot', '900 x 750 ft'], ['Parking', '12 spaces in the yard']],
  parts: ['Twelve log lodges. No two sit the same way', 'Three with a second floor and a balcony that covers the yard', 'Five empty for years: one burnt, one sinking, one full of trees', 'One track in. The gate is watched and the track is blocked twice', 'Dead ends west, east and north, each one a place to get caught', 'A trap wood on the west side, with a warning sign at the edge', 'Gator pit in the yard with one plank across it', 'Boat shed, skinning shed, generator hut, dog run, two watch towers', 'A stilt lodge over the water with a boat hidden under it', 'Outhouses, woodpiles, a root cellar, blinds and tree stands to hide in'],
  checklist: [['Lodges, roads and yard built', true], ['Rooms furnished', true], ['Trap wood and hiding places', true], ['Doors, stairs, balconies and towers can be walked', true], ['Wave plan: starts, routes, cover and triggers', true], ['Day, dusk and night lighting', true], ['Traps that spring', false], ['Cutting the generator to kill the lights', false], ['The fight itself', false], ['Sound: frogs that go quiet', false], ['Mission script', false], ['Placed in the town', false]],
  async build(c) {
    reseed(6113)
    const N = nature(c), Y = townKit(c, N, { lamps: 28 }), { P0: P, K0: K, M, J } = Y, L = lakeKit(c, P, N), S = swampKit(c, P, N), Z = boats(c, P), F = freight(c, P, K), Q = roadKit(c, P), { box, block, light } = c
    const lake = L.lake({ coast: COAST, pits: PITS })
    // ---- tracks. The drive, the west loop, the east spur, and three that go nowhere
    const roads = { drive: path([['line', 34], ['arc', 60, -24], ['arc', 60, 24], ['line', 44]], { x: 9, z: 132, h: -90 }), west: path([['line', 34], ['arc', 22, 90], ['line', 34], ['arc', 14, 90], ['line', 26]], { x: -4, z: 60, h: 180 }), east: path([['line', 42], ['arc', 20, -90], ['line', 26]], { x: 2, z: 46, h: 0 }), deadWest: path([['line', 20], ['arc', 50, 20], ['line', 24]], { x: -64, z: 34, h: 170 }), deadEast: path([['line', 14], ['arc', 60, 34], ['line', 22]], { x: 58, z: 47, h: 6 }), deadNorth: path([['line', 20], ['arc', 40, -30], ['line', 14]], { x: 64, z: 2, h: -62 }) }
    for (const k in roads) { Q.road(roads[k], 'dirt'); Y.track(roads[k], 3.8) }
    N.patch(-26, -13, 25, 22, J.dirt, .016, 1.2); N.patch(-52, -11, -24, 2, J.dirt, .015, .8); N.patch(20, -24, 32, 6, J.dirt, .015, .8); N.patch(5, 16, 25, 34, J.gravel, .021, .5); for (const r of [[-26, -13, 25, 22], [-50, -10, -24, 1], [21, -23, 31, 5], [5, 16, 25, 34]]) c.clear.push(r)
    for (const [x, z, w, d] of [[-3, 74, 4, 1.6], [2, 52, 3.4, 1.4], [-40, 60, 4, 1.4], [30, 45, 3, 1.4], [-6, 0, 4, 2.4], [12, 12, 3, 2], [-90, 30, 4, 1.8], [92, 62, 5, 2.4]]) N.puddle(x, z, w, d, .05)

    // ---- the lodges
    const gunPlan = (w, d) => ({ walls: [['z', -d / 2, d / 2, -1, [-d * .2, d * .26]]], rooms: [['Gun room', 'gun', -w / 2, -d / 2, -1, d / 2], ['Skins store', 'store', -1, -d / 2, w / 2, d / 2]], doors: { s: [-3.4, 3], n: [3.6] } })
    const char = worldMat('oldwood', 1.2, { color: 0x4a423c })
    for (const [n, name, x, z, rot, w, d, plan, state] of LODGES) { const over = n === 12; Y.house({ x, z, rot, w, d, plan: plan === 'gun' ? gunPlan : plan, state, name, fy: over ? STILT : FY, ground: over ? -.3 : 0, porch: n === 1 ? 3.2 : 2.5, rise: plan === 'lodge' ? 3 : undefined, sign: n === 1 ? 'GATOR BOYS HUNT CLUB' : undefined, ...(n === 1 ? { roles: { 'Gun room': 'office' } } : {}), ...(over ? { noSteps: true, stepAt: -4.2 } : {}), ...(n === 8 ? { m: char, inner: char } : {}) })
      Y.at(x, z, rot); const s = d / 2 + (n === 1 ? 3.2 : 2.5); Y.W.box(.46, .46, .05, -w / 2 + .5, (over ? STILT : FY) + 1.6, s - .02, state === 'lived' ? mat(0xd0b45c) : M.old) }
    // burnt lodge: char over the walls that are left
    for (let i = 0; i < 26; i++) { const g = box(rnd(.6, 2.4), .05, rnd(.1, .3), -98 + rnd(-6, 6), .6 + rnd(.12), -8 + rnd(-5, 5), mat(0x1f1b18)); g.rotation.y = rnd(3) } for (const [x, z] of [[-101, -12], [-95, -4], [-99, -3]]) K.stain(x, FY + .02, z, 5, 5, .9)
    // stilt lodge: walkway from the shore, ladder deck and a skiff under the floor
    L.pier(-54, -64, -50, -56, .4, {}); { const y = Y; y.at(0, 0); Y.K.stair({ x: -46.6, z: -62.4, dir: 'w', y0: .4, y1: STILT, w: 1.1, m: J.plank }) } L.pier(-50.4, -63.4, -44.8, -61.4, .4, {}); c.floor(-53.2, -66.2, -47.8, -63.1, STILT); box(1.1, .1, 1.4, -48.1, STILT - .1, -65.3, J.plank); c.floor(-53.2, -66.2, -48.6, -61.9, STILT); box(4.6, .1, 2.4, -50.9, STILT - .1, -63, J.plank); for (const [x, z] of [[-53, -62.1], [-48.8, -62.1]]) box(.2, STILT + 1, .2, x, -1, z, M.old)
    L.pier(-49, -86, -46.6, -76.4, .5, { tall: .8 }); Y.at(0, 0); Y.K.stair({ x: -47.8, z: -78, dir: 's', y0: .5, y1: STILT, w: 1.4, run: .27, m: J.plank }); L.skiff(S, -45, -82, 1); L.skiff(S, -52.4, -69.6, 0)

    // ---- outbuildings
    Y.shed({ x: 18, z: -50, rot: 2, w: 13, d: 9, open: 10, h: 3.4, name: 'Boat shed', room: 'bay', role: 'shed', rise: 1.7 }); L.pier(12, -78, 15, -54, .35, { tires: true, tall: .8 }); L.pier(15, -78, 27, -75.4, .35, { tall: .8 }); L.pier(14.6, -56.4, 24, -54, .35, {}); L.workboat(16.7, -69, 1, { K, name: 'LAST LIGHT', hull: 0x3f4a35 }); L.skiff(S, 10.4, -66, 1); L.skiff(S, 29, -61, .1); Z.runabout(18, -50, 0, { on: 'trailer', color: 0x5a6b4e })
    Y.shed({ x: -20, z: -42, rot: 0, w: 8, d: 6, open: 5.6, name: 'Skinning shed', room: 'floor', role: 'empty' }); for (let i = 0; i < 6; i++) { c.bar([-23 + i * 1.2, 2.7, -42], [-23 + i * 1.2, 2.1, -42], .014, M.gun); const g = c.ball(.16, -23 + i * 1.2, 1.5, -42, mat(0x4f5636, { flatShading: true }), undefined, 7); g.scale.set(.7, 3.4, .5) } { box(3, .08, 1, -20, .85, -43.4, M.steel); for (const s of [-1, 1]) box(.1, .85, .8, -20 + s * 1.3, .1, -43.4, M.gun); block(-21.5, -43.9, -18.5, -42.9, 0, .95); K.stain(-20, .13, -41.6, 5, 3, .6, '60,20,14') }
    Y.house({ x: 24, z: -36, rot: 3, w: 5, d: 4, plan: 'one', skin: 'raw', name: 'Generator hut', porch: 0, back: false, roles: { Room: 'shed' }, noChimney: true, fy: .19 }); { box(1.6, 1, .9, 28.4, 0, -37.6, M.green); block(27.6, -38.1, 29.2, -37.1, 0, 1.1); P.drum(28.4, 0, -35.6); P.drum(29, 0, -36.2, M.blue) }
    Y.tower(17, 40, 1, 7, 'South tower'); Y.tower(-66, 6, 3, 6.4, 'West tower'); for (const [x, z] of [[-23, 24], [24, 8], [-22, -7], [50, 36], [-46, 52], [3, 96], [20, -46], [-30, -44]]) Y.lamp(x, z)
    // yard: gator pit with a plank over it, dogs, fire, meat rack, tables
    { const [a, b, p, q] = PITS[2], w = p - a, d = q - b, x = (a + p) / 2, z = (b + q) / 2, deep = 2; box(w, .06, d, x, -deep, z, J.mud); box(w, .02, d, x, -1.75, z, mat(0x4a5236, { roughness: .12, metalness: .3 }), undefined, false); for (const [W, D, X, Z2] of [[w + .4, .2, x, b - .1], [w + .4, .2, x, q + .1], [.2, d, a - .1, z], [.2, d, p + .1, z]]) box(W, deep, D, X, -deep, Z2, J.plank); c.pit(a, b, p, q); for (const [u, v, r] of [[-17, 7.4, .4], [-12, 10.6, 2.6]]) { const n = c.colliders.length, g = S.gator(u, v, r); g.position.y = -1.9; c.colliders.length = n }
      Y.at(0, 0); Y.K.deck(a - .2, 8.4, p + .2, 9.4, .1, J.plank, { t: .1 }); const R2 = (s, e) => Y.K.rail(s, e, 0, { wood: true, m: M.old }); R2([a - .2, b - .2], [p + .2, b - .2]); R2([a - .2, q + .2], [p + .2, q + .2]); for (const X of [a - .2, p + .2]) { R2([X, b - .2], [X, 8.3]); R2([X, 9.5], [X, q + .2]) } light(x, -.6, z, 0x9fc27a, 1, 9, 9) }
    P.chainFence('x', -14, -4, 34, 2, [[-9, 1.2]]); P.chainFence('x', -14, -4, 41, 2); P.chainFence('z', 34, 41, -14, 2); P.chainFence('z', 34, 41, -4, 2); for (const x of [-12.4, -9, -5.6]) { box(1.1, .8, 1, x, 0, 39.8, J.plank); const r = box(1.4, .05, 1.3, x, .85, 39.8, J.tin); r.rotation.x = .2; block(x - .55, 39.3, x + .55, 40.3, 0, 1) }
    Y.fire(-2, 6); for (const [x, z, r] of [[-2, 8.6, 2], [-4.6, 5.6, 1], [.8, 5.4, 3]]) P.bench(x, 0, z, r, 2, M.old); Y.woodpile(12, -14.4); Y.woodpile(-27.4, -14, 1); Y.woodpile(38, 24, 0); Y.woodpile(-20, 44, 1); F.stack(5, 0, -1, 2, 2, 2, .9, { tarp: mat(0x4d5a48) }); F.stack(18, 0, -6, 3, 2, 2, .9); F.stack(-26, 0, 16, 2, 3, 2, .9); P.sandbags(-5, 0, -9.4, 'x', 6, 3); P.sandbags(7, 0, -9.6, 'x', 6, 3); P.sandbags(20.4, 0, 27, 'z', 6, 3); S.traps(-28, -40); S.traps(9, -53)
    for (const [x, z, a, k, col] of [[8.6, 20, 1.57, 'truck', 0x5a6b4e], [12, 20.4, 1.6, 'truck', 0x84402e], [15.6, 20, 1.55, 'van', 0x59656a], [9, 30, -1.5, 'wagon', 0x6a6a52]]) Y.good(x, z, a, k, col)

    // ---- fence and gate, then the roadblocks
    Y.at(0, 0); Y.K.planks('x', -30, 46, 92, 2, [[8, 8.4]]); for (const x of [3.4, 12.6]) { box(.4, 4.4, .4, x, 0, 92, M.old); block(x - .2, 91.8, x + .2, 92.2, 0, 4) } box(10, .34, .34, 8, 4.2, 92, M.old); Y.sign(18, 94.4, 0, [['PRIVATE HUNT CLUB', .36, .26], ['TURN ROUND', .72, .2]], { w: 3.4, h: 1.1, y: 1.1 }); Y.house({ x: 17, z: 87, rot: 3, w: 4, d: 4, plan: 'one', skin: 'raw', name: 'Gate hut', porch: 0, back: false, roles: { Room: 'office' }, fy: .19, noChimney: true })
    Y.wreck(.4, 72.4, .4, { kind: 'truck' }); Y.wreck(5.6, 71, 2.3, { kind: 'sedan', burnt: 1 }); Y.tires(9, 72, 4); Y.tires(-3.4, 71, 5)                       // on the drive
    Y.wreck(-49, 58, 1.4, { kind: 'van' }); Y.wreck(-45.4, 61.6, .2, { kind: 'coupe', burnt: 1 }); Y.fallen(-59, 24, .2, 9)                                       // on the west loop
    Y.wreck(28, 44.6, 1.2, { kind: 'wagon' }); Y.wreck(31.8, 48, 2.2, { kind: 'truck' }); Y.tires(26, 48.8, 4); F.stack(34, 0, 44.4, 2, 1, 2, .8)                      // on the east spur
    // dead ends: berm and trees west, sunken cars east, a fallen tree north
    Y.berm(-127, 33, 9, 1); Y.fallen(-119, 33, 1.3, 8); Y.wreck(-100, 41, .3, { kind: 'sedan', tip: .1 }); Y.sign(-70, 40.4, 1, [['NO WAY OUT', .5, .4]], { w: 1.8, h: .7, y: 1 }); Y.wreck(101, 60, -.5, { kind: 'wagon', sink: .3 }); Y.wreck(110, 68.6, -.9, { kind: 'truck', sink: .5, pitch: -.12 }); Y.berm(119, 75, 9, 1); Y.fallen(78, -32, .3, 9); Y.berm(78, -47, 8, 0); Y.wreck(75, -17, 1, { kind: 'coupe' })
    woods(c, { Y, N, L, S, P, K, M, J, Z, F, lake, T, worldMat })
    waves(c, PLAN)
    for (const [k, x, z, t, y = 0] of [['way', 8, 95, 'The gate. Watched'], ['way', -48, -86, 'Stilt lodge landing', .5], ['way', 13.5, -77, 'Boat shed dock', .4], ['way', -112, 48, 'Through the trap wood'], ['way', 104, 10, 'Wade in from the east'], ['view', 17, 40, 'South tower', 7], ['view', -66, 6, 'West tower', 6.4], ['view', 0, -14, "Cade's balcony", Y2], ['goal', 5.4, -25, "Cade's office", FY], ['goal', 24, -36, 'Generator: cut it and the yard goes dark', .2], ['goal', 16.7, -67, 'His way out', .8], ['risk', 3, 72, 'First roadblock'], ['risk', -47, 60, 'Second roadblock'], ['risk', 30, 46, 'Third roadblock'], ['risk', -60, 24, 'Tree across the loop'], ['risk', -121, 34, 'Dead end'], ['risk', 112, 70, 'Dead end'], ['risk', 78, -40, 'Dead end'], ['risk', -14.5, 9, 'Gator pit, one plank'], ['cover', -6, -9.4, 'Sandbags'], ['cover', 5, -1, 'Tarped crates']]) c.mark(k, x, y, z, t)
  },
}
