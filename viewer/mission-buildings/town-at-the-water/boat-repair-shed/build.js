// The boat repair shed, Town at the Water. Build sheet: ./README.md
// This file is the shed. inside.js furnishes it, lot.js fills the boat lot, outside.js does the lake, docks, east yard and road, waves.js is the fight plan.
// x runs west to east, z runs north to south. The lake is north (-z), the road is south. Metres.
import { T, mat } from '../../shared/stage.js'
import { worldMat, reseed } from '../../shared/textures.js'
import { props, signArt } from '../../shared/props.js'
import { nature } from '../../shared/nature.js'
import { buildKit } from '../../shared/build-kit.js'
import { lakeKit } from '../../shared/lake.js'
import { boats } from '../../shared/boats.js'
import { swampKit } from '../../assets/swamp.js'
import { waves, waveViews } from '../../shared/waves.js'
import { dock } from '../fuel-dock-office/dock-props.js'
import { FY, LY, TOP, S, SLIP, rampY } from './size.js'
import { inside } from './inside.js'
import { lot } from './lot.js'
import { outside } from './outside.js'
import { PLAN, CAMS } from './waves.js'

export const options = {
  title: 'Boat Repair Shed', sub: 'Town at the Water · The first full shootout. <a href="./README.md">Build sheet</a>',
  plot: [182.88, 137.16], plotAt: [0, -6], customGround: true, cutHeight: FY + 1.6, upperY: LY, shadowRadius: 95, wide: true, fogNear: 85,
  clear: [[-20, -52, 26, 12], [-88, -14, -18, 44], [28, -8, 64, 20]],
  cam: [-62, 30, 66], look: [-14, 0, 4], spawn: [-32, 48, 0], zone: { x0: -88, x1: 64, z0: -50, z1: 46 },
  views: [
    ['Whole site', [[-62, 30, 66], [-14, 0, 4]]], ['Boat lot', [[-18, 13, 45], [-52, 0, 14]]], ['Between the boats', [[-24.5, 1.9, 11], [-60, 1.4, 11.6]]], ['Broken boats', [[-84, 6, -10], [-58, .6, 2]]], ['Shed front', [[14, 5, 32], [0, 4, 4]]], ['From the lake', [[-20, 7, -58], [2, 2.6, -14]]], ['East yard', [[70, 11, 32], [42, 1, 2]]],
    ['Inside the shed', [[9.4, 3.4, 1], [-1, 1.6, -18]]], ['From the loft', [[-11.4, 7, 2.6], [6, .5, -14]]], ['Shed from above, roof off', [[2, 33, 22], [2, 0, -8.5]], { hide: ['r'] }], ['Floor plan', [[-8, 88, -4], [-8, 0, -4.1]], { cut: true }], ...waveViews(PLAN.list, CAMS)],
  facts: [['Shed', '118 x 98 ft, 39 ft to the ridge'], ['Slip', '26 ft wide, with a ramp down into the lake'], ['Boat lot', '203 x 119 ft, 88 stalls'], ['Boats and wrecks', 'About 50'], ['Loft', '14 ft up, along two sides'], ['Rooms and areas you can enter', '12'], ['Ways in', 'Boat door, 5 other doors and the slip'], ['Fight', '3 waves: 3, 4 and 4'], ['Plot', '600 x 450 ft']],
  parts: ['Large parking lot crowded with old and broken boats', 'Boats split in half, burnt, holed, upside down and down to the ribs', 'A 44 ft trawler on stands you can climb, looking over the whole lot', 'Open shed over a slip, with a trawler on the cradle and an overhead crane', 'Loft along two sides, with two stairs', 'Paint locker, parts office, tool crib, engine bench', 'Ramp into the water: wade in or out', 'Two docks with work boats you can step onto', 'East yard: boat lift, engine scrap and a grounded houseboat you can enter'],
  checklist: [['Shed, slip, loft and docks built', true], ['Boat lot full of old and broken boats', true], ['Rooms furnished', true], ['Doors, stairs, loft, trawler deck and ramp can be walked', true], ['Wave plan: starts, routes, cover and triggers', true], ['Day, dusk and night lighting', true], ['The fight itself', false], ['Boats that splinter, drums that burn', false], ['Crane and boat door you can work', false], ['Sound', false], ['Mission script', false], ['Placed in the town', false]],
  async build(c) {
    reseed(7319)
    const { box, cyl, pic, bar, room, floor, block, light } = c, R = c.root, P = props(c), M = P.M, N = nature(c), K = buildKit(c, P), L = lakeKit(c, P, N), W = swampKit(c, P, N), D = dock(c, P, K), Z = boats(c, P), up = c.layer('u', 'Loft'), roof = c.layer('r', 'Roofs'), U = c.on(up), V = c.on(roof), PU = props(U); U.P = PU
    const siding = worldMat('oldwood', 1.6, { coat: [0xdcd8bc, .74, 2.2] }), green = worldMat('oldwood', 1.5, { coat: [0x8aa091, .7, 1.9] }), trim = worldMat('creamwood', 1.4), tin = worldMat('tinRust', 2.4, { metalness: .3, roughness: .62, side: T.DoubleSide }), plank = worldMat('oldwood', 1.4), conc = worldMat('concrete', 3, { color: 0xb9b5a4 }), concD = worldMat('concreteDark', 3), boards = worldMat('floorboards', 1.5, { roughness: .85 })
    const X = { P, M, N, K, L, W, D, Z, U, V, PU, up, roof, siding, green, trim, tin, plank, conc, concD, boards }
    const Dr = (k, w = 1.1, h = 2.12) => ({ c: k, w, h }), Wn = (k, w, h, y, o = {}) => ({ c: k, w, h, y, win: true, o: { panes: 1, ...o } }), { x0, z0, x1, z1 } = S, s = SLIP
    // ---- walls: tall, half the panes gone
    K.shell({ x0, z0, x1, z1, fy: FY, y: FY, h: LY - FY, t: .22, m: siding, win: { sill: trim, sash: trim }, holes: {
      s: [Wn(-12.6, 2, 1.5, 1), Dr(-8), { c: 1, w: 7, h: 3.8 }, Wn(9.4, 2, 1.5, 1), Wn(16, 2, 1.2, 1.4, { bars: 1 })],
      n: [Dr(-12.9, 1.9, 2.5), { c: 1, w: 8, h: LY - FY }, Dr(12.5, 1.9, 2.5), Wn(-7, 2, 1.5, 1), Wn(17.4, 2, 1.5, 1)],
      w: [Dr(-8, 1.9, 2.5), Wn(-19, 2.4, 1.6, 1), Wn(-13.6, 2.4, 1.6, 1), Wn(-1.4, 1.4, 1.2, 1.3, { bars: 1 })],
      e: [Dr(-10, 1.9, 2.5), Wn(-19, 2.4, 1.6, 1), Wn(-14.4, 2.4, 1.6, 1), Wn(-4.4, 2.4, 1.6, 1)] } })
    const hi = [-20, -14, -8, -2, 3.4].map(k => Wn(k, 1.8, 1.4, .9)); K.shell({ x0, z0, x1, z1, fy: LY, y: LY, h: TOP - LY, t: .22, m: siding, win: { sill: trim, sash: trim }, holes: { s: [-12, -5, 9, 16].map(k => Wn(k, 2.4, 1.5, .9)), n: [Wn(-12.9, 2.4, 1.5, .9), { c: 1, w: 8, h: 1.1 }, Wn(12.5, 2.4, 1.5, .9)], w: hi, e: hi } })
    for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x1, z1]]) box(.3, TOP - FY, .3, x, FY, z, trim); for (const z of [z0, z1]) { box(8.6, .3, .3, 1, FY + (z < 0 ? 5.4 : 3.8), z, trim) }
    K.roof({ x0, x1, z0, z1, y: TOP, rise: 3.9, over: .8, end: .7, axis: 'x', m: tin, gable: siding, trusses: 8, purlins: 6, to: V, gap: 1.6 }); K.monitor({ x0: x0 + 1, x1: x1 - 1, z: -9, half: 1.6, y: TOP + 3.9 * (1 - 1.6 / 15), m: tin, to: V })
    // ---- floor on both sides of the slip: concrete on land, planks over the water
    for (const [a, b, p, q, m] of [[x0, -10, s.x0, z1, conc], [s.x1, -10, x1, z1, conc], [s.x0, s.z1, s.x1, z1, conc], [x0, z0, s.x0, -10, plank], [s.x1, z0, x1, -10, plank]]) { box(p - a, m === conc ? FY + .02 : .12, q - b, (a + p) / 2, m === conc ? -.02 : FY - .12, (b + q) / 2, m); floor(a, b, p, q, FY); block(a + .02, b, p - .02, q, -2, FY - .32) }
    for (const x of [-15.6, -11.4, -7.2, 9.2, 13.4, 17.6]) for (const z of [-23.6, -19, -14.5]) cyl(.2, 2.3, x, -2, z, M.old, undefined, 9); for (const x of [x0, x1]) box(.1, .6, 30, x, FY - .6, -9, plank)
    // the ramp, its side walls and the cradle rails
    { const len = Math.hypot(22, 1.8), g = box(s.x1 - s.x0, .3, len, 1, 0, -13, concD); g.position.y = (FY + rampY(s.z0)) / 2 - .15; g.rotation.x = -Math.atan(1.8 / 22); for (const x of [s.x0 - .14, s.x1 + .14]) box(.3, 2.4, 22, x, FY - 2.4, -13, concD); for (const x of [-.1, 2.1]) { const r = box(.12, .14, len, x, 0, -13, M.rust); r.position.y = (FY + rampY(s.z0)) / 2 + .07; r.rotation.x = -Math.atan(1.8 / 22) } for (let i = 0; i < 44; i++) { const z = s.z1 - i * .5, y = rampY(z - .25); if (y < -.9) break; floor(s.x0, z - .504, s.x1, z + .004, y) } }
    room('Work floor', x0 + .2, z0 + .2, x1 - .2, 1.6, FY, 4); room('Slip', s.x0, -13, s.x1, s.z1, -.4, 3)
    // ---- rooms under the loft
    const w = (ax, a, b, at, h = [], m = plank) => K.wall(ax, a, b, at, FY, LY - FY - .1, m, h, { t: .12 }), e = .22
    w('x', x0 + e, -5.6, 1.6, [{ c: -7.2 }]); w('z', 1.6, z1 - e, -5.6, [{ c: 3.7, w: 1.1 }]); room('Parts office', x0 + e, 1.6, -5.6, z1 - e, FY, 4.1); w('x', 12, x1 - e, 1.6, [{ c: 17.8 }], green); w('z', 1.6, z1 - e, 12, [{ c: 4.4 }], green); room('Paint locker', 12, 1.6, x1 - e, z1 - e, FY, 4.1); w('z', -5, 1.6, -10.6, [{ c: -1, w: 1.1 }]); w('x', x0 + e, -10.6, -5, []); room('Tool crib', x0 + e, -5, -10.6, 1.6, FY, 4.1)
    // ---- loft on the west and south sides, two stairs
    const t1 = K.stair({ x: -9.9, z: -20, dir: 's', y0: FY, y1: LY, w: 1.1, rails: [1] })[1], t2 = K.stair({ x: 8.4, z: 1, dir: 'e', y0: FY, y1: LY, w: 1.1, rails: [1] })[0]
    for (const [a, b, p, q] of [[x0 + e, z0 + e, -10.5, z1 - e], [-10.5, 1.6, x1 - e, z1 - e], [-10.5, t1, -9.3, t1 + 1.3], [t2, .4, t2 + 1.3, 1.6]]) K.deck(a, b, p, q, LY, plank, { to: U })
    const rl = (a, b) => K.rail(a, b, LY, { to: U, wood: true, m: M.old }); rl([-10.5, z0 + .3], [-10.5, t1]); rl([-10.5, t1 + 1.3], [-10.5, 1.6]); rl([-10.5, 1.6], [t2, 1.6]); rl([t2 + 1.3, 1.6], [x1 - e, 1.6]); rl([-9.3, t1], [-9.3, t1 + 1.3]); rl([-10.5, t1 + 1.3], [-9.3, t1 + 1.3]); rl([t2, .4], [t2 + 1.3, .4]); rl([t2 + 1.3, .4], [t2 + 1.3, 1.6])
    for (const z of [-22, -16.4, -10.8, -5]) box(.26, LY - FY - .1, .26, -10.6, FY, z, M.old); for (const x of [-5.6, 8, 12]) box(.26, LY - FY - .1, .26, x, FY, 1.7, M.old); U.box(.2, .3, 29, -10.6, LY - .4, -9, M.old); U.box(30, .3, .2, 4.8, LY - .4, 1.7, M.old); room('West loft', x0 + e, z0 + e, -10.5, 1.6, LY, 3); room('South loft', x0 + e, 1.6, x1 - e, z1 - e, LY, 3)
    // ---- overhead crane on two rails, a small boat hanging from it
    for (const x of [-4, 6]) { box(.22, .4, 24.6, x, 6.3, -11.4, M.rust); for (const z of [-23, -16, -9, -1.4]) { box(.28, 5.9, .28, x, FY, z, M.old); block(x - .14, z - .14, x + .14, z + .14, FY, 6) } } box(10.4, .42, .34, 1, 6.7, -18.4, M.mustard); box(.7, .5, .6, 1.4, 6.2, -18.4, M.gun); for (const q of [-1.6, 1.6]) { bar([1.4, 6.2, -18.4], [1.4, 5.5, -18.4 + q], .02, M.iron); for (const h of [-1, 1]) bar([1.4, 5.5, -18.4 + q], [1.4 + h * .98, 4.3, -18.4 + q], .025, M.rope) } { const g = Z.place(1.4, 3.35, -18.4, Math.PI / 2, .03, .05); Z.hull(g, { L: 5.4, W: 2, H: 1, m: Z.paint(0xb5543a), deck: false }) }
    // ---- boat door, apron, sign
    const slat = worldMat('metalGray', 1.4, { color: 0xc8cfc4, metalness: .25, roughness: .6, grime: .3, coat: [0x8aa091, .7, 1.6] }); c.shutter({ x: 1, z: z1 - .3, y: FY, w: 6.96, h: 3.8, open: true, name: 'Boat door', make: K.slats(slat, '') }); { const g = box(8, .2, 3, 1, 0, z1 + 1.4, conc); g.rotation.x = .1; g.position.y = .1; floor(-3, z1, 5, z1 + 2.8, .2) } for (const x of [-2.9, 4.9]) { cyl(.14, 1, x, 0, z1 + .7, M.mustard, undefined, 12); block(x - .14, z1 + .56, x + .14, z1 + .84, 0, 1) } box(1.6, .2, 1, -8, 0, z1 + .5, conc); floor(-8.8, z1, -7.2, z1 + 1, .2)
    V.box(15, 1.7, .1, 2, TOP - .75, z1 + .75, trim); V.pic(14.8, 1.5, 2, TOP + .1, z1 + .81, 's', signArt(2000, 203, [['BOAT REPAIR  ·  HAULING  ·  PARTS', .54, .58]], { bg: 0x46606e, fg: 0xe9e2c8, amount: 700 })); for (const x of [-3, 2, 7]) { V.bar([x, TOP + 1, z1 + .75], [x, TOP + 1.3, z1 + 1.6], .025, M.gun); V.cyl(.2, .12, x, TOP + 1.2, z1 + 1.65, M.gun, undefined, 14, .07); V.cyl(.14, .02, x, TOP + 1.18, z1 + 1.65, P.amber, undefined, 12) } V.light(2, TOP + 1, z1 + 3, 0xffb35c, 0, 26, 14); pic(9, 1.7, 1, FY + 6.4, z0 - .02, 'n', K.painted(1500, 280, [['BOATS', .54, .8, 'rgba(70,96,110,.9)']], { wear: 700 }))
    // ---- doors
    const st = P.leafSteel(M.gray, false), wd = P.leafWood(M.old), gn = P.leafWood(mat(0x5d7468, { roughness: .7 })); K.doors([[-8, z1 - .11, 'x', -1, -1, 'Side door', gn, 1.08, 2.1], [-7.2, 1.6, 'x', 1, 1, 'Parts office door', wd], [-5.6, 3.7, 'z', 1, 1, 'Office inner door', wd, 1.08], [17.8, 1.6, 'x', 1, 1, 'Paint locker door', gn], [12, 4.4, 'z', -1, 1, 'Paint locker side door', gn], [-10.6, -1, 'z', 1, 1, 'Tool crib door', wd, 1.08]], FY)
    for (const q of [-1, 1]) K.doors([[-12.9 + q * .475, z0 + .11, 'x', q, 1, 'West dock doors', st, .94, 2.48], [12.5 + q * .475, z0 + .11, 'x', q, 1, 'East dock doors', st, .94, 2.48], [x0 + .11, -8 + q * .475, 'z', q, 1, 'Lot doors', st, .94, 2.48], [x1 - .11, -10 + q * .475, 'z', q, 1, 'Yard doors', st, .94, 2.48]], FY)
    // ---- light
    const A = 0xffb168, C = 0xdcebdc; for (const [x, z] of [[-7, -16], [-7, -5], [11, -17], [11, -5]]) { P.shade(x, 7.9, z, .9, roof, .42); light(x, 6.2, z, C, 7, 17, 14) } P.shade(-10, LY - .1, 3.8, .5, up, .28); light(-10, 3.6, 3.8, A, 4, 10, 7); P.tube(16, LY - .1, 3.8, 'x', 1.4, up); light(16, 3.6, 3.8, C, 4, 10, 7); P.bulb(-13.2, LY - .1, -1.6, .4, up); light(-13.2, 3.4, -1.6, A, 3, 8, 6); for (const [x, z] of [[-13, -15], [-13, -2], [4, 3.8], [15, 3.8]]) { V.bar([x, 9.4, z], [x, 7.6, z], .008, M.black, undefined, 4); P.bulb(x, 7.7, z, .1, roof); light(x, 7.1, z, A, 2, 8, 8) }
    inside(c, X); lot(c, X); outside(c, X); waves(c, PLAN)
    for (const [k, x, z, t, y = 0] of [['way', -32, 46, 'Lot gate'], ['way', 1, 9, 'Boat door'], ['way', -17.4, -8, 'Lot doors'], ['way', 21.4, -10, 'Yard doors'], ['way', 1, -11, 'Up the slip from the water', -.4], ['way', -8, 7.6, 'Side door'], ['view', -30, 22, 'Trawler deck: the whole lot', 2.7], ['view', -13, 0, 'Loft: the work floor and the slip', LY], ['goal', -13.6, 4.6, 'Work orders: who paid for the fast boats', FY], ['goal', 16, 4, 'Paint locker: river blue over a stolen number', FY], ['goal', 52, 10.4, 'Houseboat: somebody sleeps here', .9], ['cover', -53, 20, 'Middle row of hulls'], ['cover', 10, -8, 'Cabin boat on stands', FY], ['cover', 1, -9.6, 'Trawler on the cradle', 0], ['risk', -52, 11, 'Open lane between the rows'], ['risk', 1, 3, 'Boat door: seen from the loft', FY], ['risk', 16.6, 3.2, 'Paint and thinner: burns', FY]]) c.mark(k, x, y, z, t)
  },
}
