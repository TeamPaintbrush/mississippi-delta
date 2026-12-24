// The laundry yards and the narrow cut, Bayou Main Street. Build sheet: ./README.md
// This file is the steam laundry and the two brick stores. inside.js furnishes them, outside.js does the cut, the yards and the sheds.
// x runs west to east, z runs north to south, the shop fronts face south (+z) onto Main Street. Metres.
import { T, mat } from '../../shared/stage.js'
import { worldMat, rnd, reseed } from '../../shared/textures.js'
import { props, signArt } from '../../shared/props.js'
import { nature } from '../../shared/nature.js'
import { buildKit } from '../../shared/build-kit.js'
import { FY, LY, EV, RISE, L, A, B, SZ, CUT, BR } from './size.js'
import { laundry } from './laundry-props.js'
import { inside } from './inside.js'
import { outside } from './outside.js'

export const options = {
  title: 'Laundry Yards',
  sub: 'Bayou Main Street · Chapter One, the narrow cut and the sheets. <a href="./README.md">Build sheet</a>',
  plot: [91.44, 60.96], customGround: true, cutHeight: FY + 1.5, upperY: LY, shadowRadius: 52, wide: true, clear: [[-6.2, -2.2, 24.2, 19.8], [-41, 1.8, -12.3, 19.8], [-41, -25, -33.8, -17], [14.8, -25.2, 31.2, -19.2], [-11.6, -25.2, -1.8, -20.4]],
  cam: [-34, 17, 47], look: [-2, 2, 2], spawn: [-26.2, 23, 0], zone: { x0: -43, x1: 43, z0: -31, z1: 22 },
  views: [
    ['Front', [[-34, 17, 47], [-2, 2, 2]]], ['Street level', [[-6, 1.9, 29], [8, 4.2, 12]]], ['The narrow cut', [[-26.2, 1.9, 20.5], [-26.2, 2, 4]]], ['Sheet yards', [[-24, 17, -42], [0, 0, -9]]], ['Among the sheets', [[-20, 1.7, -14.7], [-32, 1.4, -8]]], ['Chimney and tank', [[46, 14, -27], [16, 4, -4]]],
    ['Floor plan', [[-6, 66, 1], [-6, 0, 0]], { cut: true }], ['Rooms from above', [[9, 24, 31], [9, 0, 6]], { cut: true }], ['Drying loft, roof off', [[9, 20, 30], [9, 3.4, 6]], { hide: ['r'] }], ['Wash floor', [[2, 12.5, -13], [4, .5, 5]], { hide: ['r', 'u'] }],
  ],
  facts: [['Steam laundry', '98 x 59 ft'], ['Two brick stores', '41 x 46 ft each'], ['The narrow cut', '8 ft wide, 46 ft long'], ['Yards', '276 x 85 ft, in three parts'], ['Chimney', '56 ft'], ['Rooms you can enter', '14: the laundry, the mending shop and the yard sheds'], ['Drying loft', '14 ft up, over the wash floor'], ['Ways in', '7 doors, the loft stair and 5 yard gates'], ['Plot', '300 x 200 ft']],
  parts: ['The narrow cut: an 8 ft gap between two brick stores, with one bad lamp', 'Three laundry yards with rows of moving sheets that hide movement but stop above the ankles', 'Steam laundry: counter, office, wash floor, pressing room, boiler room, linen store', 'Drying loft that looks down on the wash floor and out over the yards', 'Mending shop with a side door onto the cut, and a stair to its roof', 'Drying shed, wash shed and the yard keeper\'s cabin', 'Plank fences with staggered gaps, so a runner breaks your line of sight twice', 'Brick chimney, water tank, coal bunker and live steam'],
  checklist: [['Laundry, stores, cut and yards built', true], ['Rooms and drying loft furnished', true], ['Doors swing, stairs, loft and roof can be walked', true], ['Sheets move in the wind', true], ['Steam from the vents', true], ['Day, dusk and night lighting', true], ['Game camera opens the roofs', true], ['The runner, two gunmen in the cut and the shooter behind the sheet', false], ['Sheets that can be shot, pulled down or pushed aside', false], ['Workers who duck, run or shut doors', false], ['Sound', false], ['Mission script', false], ['Placed in the town', false]],

  async build(c) {
    reseed(5203)
    const { box, cyl, pic, bar, run, room, floor, block, light, door } = c, R = c.root
    const P = props(c), M = P.M, N = nature(c), K = buildKit(c, P), Q = laundry(c, P), up = c.layer('u', 'Drying loft and upper walls'), roof = c.layer('r', 'Roofs and ceilings'), U = c.on(up), V = c.on(roof), PU = props(U); U.P = PU
    const brick = worldMat('brick', 1.76, { grime: .8 }), pale = worldMat('brick', 1.76, { grime: .8, coat: [0xcfd2bd, .8, 2.7] }), dark = worldMat('brickDark', 1.76, { grime: .8 }), stone = K.stone, conc = worldMat('concrete', 3), concD = worldMat('concreteDark', 4), siding = worldMat('oldwood', 1.5, { coat: [0x7f9a92, .76, 1.9] }), trim = worldMat('creamwood', 1.4), tin = worldMat('tinRust', 2.4, { metalness: .3, roughness: .62, side: T.DoubleSide }), over = worldMat('tin', 2.6, { color: 0xd8d2c4, metalness: .3, roughness: .6, coat: [0x84452a, .5, 3.4] }), tar = worldMat('roofTar', 5), ceil = worldMat('ceiling', 1.4), boards = worldMat('floorboards', 1.5, { roughness: .8 })
    const H = LY - FY - .1, pl = n => { const m = worldMat(n, [4, H]); m.map.offset.y = -FY / H; return m }, plas = pl('plaster'), warm = pl('plasterWarm'), cell = pl('plasterCell')
    const X = { K, Q, N, U, V, PU, up, roof, brick, pale, dark, stone, conc, concD, siding, trim, tin, over, tar, ceil, boards, plas, warm, cell }

    // ================================================================== the steam laundry
    const { x0, z0, x1, z1 } = L, D = (k, w = 1, h = 2.12) => ({ c: k, w, h }), W = (k, w, h, y, o) => ({ c: k, w, h, y, win: true, o })
    const S = [W(-3.6, 2.6, 2, .7, { nx: 3, ny: 2 }), D(-.9, 1.1, 2.3), W(1, 1, 2, .7, { nx: 1, ny: 2 }), W(4.2, 1.7, 1.5, 1), D(9.2, 1, 2.12), ...[14.2, 17.8, 21.4].map(k => W(k, 2.3, 2, .9))]
    const E = [W(11.5, 2.3, 1.9, 1), W(7, 2.3, 1.9, 1), W(1.4, 1, .9, 1.7, { bars: 1 })], Nn = [D(-3.6, 1.9, 2.5), W(-.6, 2.2, 1.7, 1.2, { panes: 1 }), W(2.6, 2.2, 1.7, 1.2, { panes: 1 }), D(6, 1, 2.12), W(9.2, 2.2, 1.7, 1.2, { panes: 1 }), D(14.4, 1.8, 2.5), W(21.4, 1.4, .7, 2.2, { bars: 1 })], Ww = [W(12.4, 2, 1.6, .95), W(5.6, 2.2, 1.7, 1.2), W(1.6, 2.2, 1.7, 1.2)]
    K.shell({ x0, z0, x1, z1, fy: FY, h: LY, m: pale, holes: { s: S, e: E, n: Nn, w: Ww } })
    // upper walls: windows on the street, louvred openings on the yard so the loft can breathe
    const lou = k => ({ c: k, w: 2.6, h: 1.5, y: .75 }), upS = [-3.6, .4, 4.4, 8.4, 12.4, 16.4, 20.6].map(k => W(k, 1.5, 1.5, .7)), upN = [lou(14.4), { c: 18.6, w: 1.1, h: 2.05, y: 0 }, lou(21.6)], upE = [lou(1.5), lou(6.5), lou(11.5)]
    K.shell({ x0, z0, x1, z1, fy: LY, y: LY, h: EV - LY, m: pale, holes: { s: upS, n: upN, e: upE, w: [W(12.4, 1.6, 1.5, .7), W(4, 2.4, 1.6, .4)] }, to: U })
    for (const [axis, k, at, o] of [['x', 14.4, z0 + .16, -1], ['x', 21.6, z0 + .16, -1], ['z', 1.5, x1 - .16, 1], ['z', 6.5, x1 - .16, 1], ['z', 11.5, x1 - .16, 1]]) { for (let i = 0; i < 7; i++) { const b = axis === 'x' ? U.box(2.6, .03, .26, k, LY + .82 + i * .21, at, M.old) : U.box(.26, .03, 2.6, at, LY + .82 + i * .21, k, M.old); axis === 'x' ? b.rotation.x = -o * .6 : b.rotation.z = -o * .6 } for (const s of [-1, 1]) axis === 'x' ? U.box(.1, 1.5, .34, k + s * 1.3, LY + .75, at, trim) : U.box(.34, 1.5, .1, at, LY + .75, k + s * 1.3, trim) }
    // trim: plinth, belt course, corner piers
    for (const [a, b, z] of [[x0, -1.5, z1], [-.3, 8.65, z1], [9.75, x1, z1], [x0, -4.6, z0], [-2.6, 5.45, z0], [6.55, 13.45, z0], [15.35, x1, z0]]) box(b - a, .4, .08, (a + b) / 2, 0, z + Math.sign(z) * .04, stone); box(.08, .4, 18, x0 - .04, 0, 7, stone); box(.08, .4, 18, x1 + .04, 0, 7, stone)
    U.box(30.3, .22, .12, 9, LY - .12, z1 + .06, stone); U.box(30.3, .22, .12, 9, LY - .12, z0 - .06, stone); U.box(.12, .22, 18.2, x0 - .06, LY - .12, 7, stone); U.box(.12, .22, 18.2, x1 + .06, LY - .12, 7, stone); for (const x of [-5.7, 2.4, 11.9, 23.7]) { box(.62, LY, .14, x, 0, z1 + .07, pale); U.box(.62, EV - LY, .14, x, LY, z1 + .07, pale) }

    // floors: tiles in front, wet concrete at the back
    const fl = (a, b, p, q, m) => box(p - a, FY, q - b, (a + p) / 2, 0, (b + q) / 2, m, R, false); fl(x0, 9, 2, z1, worldMat('lobbyTile', 2.6, { roughness: .42 })); fl(2, 9, 6.5, z1, worldMat('officeTile', 2.6, { roughness: .5 })); fl(6.5, 9, 12, z1, boards); fl(12, 4, x1, z1, boards); fl(x0, z0, 12, 9, worldMat('concrete', 3, { roughness: .3, color: 0xb9b8a8 })); fl(12, z0, x1, 4, concD); floor(x0, z0, x1, z1, FY)
    room('Front counter', -5.7, 9, 2, 15.7, FY, H); room('Office', 2, 9, 6.5, 15.7, FY, H); room('Stair hall', 6.5, 9, 12, 15.7, FY, H); room('Pressing room', 12, 4, 23.7, 15.7, FY, H); room('Wash floor', -5.7, -1.7, 12, 9, FY, 7); room('Boiler room', 12, -1.7, 19, 4, FY, H); room('Linen store', 19, -1.7, 23.7, 4, FY, H); room('Sorting loft', -5.7, 9, 12, 15.7, LY, 2.7); room('Drying loft', 12, -1.7, 23.7, 15.7, LY, 2.7)
    const w = (ax, a, b, at, m, h = []) => K.wall(ax, a, b, at, FY, H, m, h)
    w('x', -5.7, 12, 9, plas, [{ c: -1.4, w: 1.3 }, { c: 4.4 }, { c: 9.4, w: 1.2 }, { c: 1.3, w: 1.2, h: 1, y: 1.1 }]); w('z', 9, 15.7, 2, warm, [{ c: 12.8 }]); w('z', 9, 15.7, 6.5, warm, [{ c: 10.2 }]); w('z', 4, 15.7, 12, plas, [{ c: 6.4, w: 1.9, h: 2.4 }, { c: 12.4, w: 1.1 }]); w('z', -1.7, 4, 12, cell, [{ c: 1.6, w: 1.2, h: 2.2 }]); w('x', 12, 23.7, 4, cell, [{ c: 21.4 }]); w('z', -1.7, 4, 19, cell, [{ c: 2.6 }])

    // stair to the loft, loft floors, the overlook
    const top = K.stair({ x: 11.35, z: 14.9, dir: 'n', y0: FY, y1: LY, w: 1.05, rails: [-1], m: M.old }), zT = top[1]
    for (const [a, b, p, q] of [[-5.7, 9, 10.75, 15.7], [10.75, 9, 12, zT], [10.75, 15.2, 12, 15.7], [12, -1.7, 23.7, 15.7]]) { K.deck(a, b, p, q, LY, boards, { to: U }); U.box(p - a, .04, q - b, (a + p) / 2, LY - .1, (b + q) / 2, ceil) }
    U.box(17.7, .32, .28, 3.1, LY - .34, 9, M.old); K.rail([-5.6, 9], [12, 9], LY, { to: U }); K.rail([12, 9], [12, -1.6], LY, { to: U }); K.rail([10.7, zT], [10.7, 15.2], LY, { to: U }); K.rail([10.7, 15.2], [12, 15.2], LY, { to: U }); for (const x of [-1, 3.4, 7.8]) { box(.2, LY - .35 - FY, .2, x, FY, 8.78, M.wood) }
    for (const z of [3, 9]) for (const x of [18]) { box(.24, LY - .1, .24, x, 0, z === 3 ? 4 : 9.8, M.wood); }

    // roof with a raised light over the wash floor
    const r = K.roof({ x0, x1, z0, z1, y: EV, rise: RISE, over: .55, end: .5, m: over, gable: siding, gap: 1.5, trusses: 7, to: V }); K.monitor({ x0: x0 + 1, x1: x1 - 1, z: 7, half: 1.5, y: r.h(1.5), m: over, to: V }); for (const s of [-1, 1]) block(x0, 7 + s * 9 - .3, x1, 7 + s * 9 + .3, EV, EV + .5)
    { const e = r.half; void e; for (const a of [x0 + .25, x1 - .25]) V.box(1.4, .06, 3.1, a, r.h(1.5) + .06, 7, over) }
    for (const x of [1, 17]) { V.cyl(.3, 1.2, x, r.h(4.4), 2.6, M.steel, undefined, 16); V.cyl(.46, .1, x, r.h(4.4) + 1.3, 2.6, M.steel, undefined, 16, .1); K.steam(x, r.h(4.4) + 1.4, 2.6, { n: 9, rise: 5, size: 1.6, a: .34, parent: roof }) }

    // signs: painted band on the street front, chimney lettering
        U.box(13.6, 1.2, .08, 6.2, EV + .06, z1 + .5, trim); U.pic(13.4, 1.06, 6.2, EV + .66, z1 + .55, 's', signArt(1800, 144, [['BLUE HERON STEAM LAUNDRY', .54, .66]], { bg: 0x33525e, fg: 0xe9dcb4, amount: 420 })); for (const x of [.2, 4.2, 8.2, 12.2]) { U.bar([x, EV + 1.26, z1 + .5], [x, EV + 1.55, z1 + 1.2], .02, M.gun); U.cyl(.2, .12, x, EV + 1.45, z1 + 1.25, M.gun, undefined, 14, .07); U.cyl(.14, .02, x, EV + 1.44, z1 + 1.25, P.amber, undefined, 12).castShadow = false } U.light(3, EV + 1, z1 + 2, 0xffb35c, 0, 14, 9); U.light(10, EV + 1, z1 + 2, 0xffb35c, 0, 14, 9)
    // tin awning along the front
    { const a = U.box(16.6, .05, 1.7, 2, 3.1, z1 + .85, tin); a.rotation.x = .2; for (let i = 0; i < 6; i++) { const x = -5.6 + i * 3; bar([x, 2.2, z1], [x, 2.92, z1 + 1.5], .03, M.gun) } }

    // ================================================================== the two brick stores and the narrow cut
    const shop = (o, m, holes, name) => { K.shell({ x0: o.x0, x1: o.x1, z0: SZ.z0, z1: SZ.z1, fy: FY, h: 3.7, m, holes: holes.lo }); K.shell({ x0: o.x0, x1: o.x1, z0: SZ.z0, z1: SZ.z1, fy: 3.7, y: 3.7, h: BR + .7 - 3.7, m, holes: holes.hi, to: V }); V.box(o.x1 - o.x0 - .5, .1, 13.5, (o.x0 + o.x1) / 2, BR - .1, 9, tar); floor(o.x0 + .3, SZ.z0 + .3, o.x1 - .3, SZ.z1 - .3, BR); const mx = (o.x0 + o.x1) / 2, w = o.x1 - o.x0; for (const z of [SZ.z0 + .16, SZ.z1 - .16]) V.box(w + .1, .1, .44, mx, BR + .7, z, stone); for (const x of [o.x0 + .16, o.x1 - .16]) V.box(.44, .1, 13.7, x, BR + .7, 9, stone)
      for (let i = 0; i < 16; i++) V.box(.3, .24, .2, o.x0 + .5 + i * (w - 1) / 15, BR + .1, SZ.z1 + .08, m); V.box(w, .12, .3, mx, BR + .36, SZ.z1 + .1, stone); V.box(w - 1.4, .85, .08, mx, 3.62, SZ.z1 + .06, trim); V.pic(w - 1.6, .72, mx, 4.05, SZ.z1 + .11, 's', signArt(1400, 96, [[name[0], .55, .66]], { bg: name[1], fg: 0xe9dcb4, amount: 300 })) }
    shop(A, dark, { lo: { s: [W(-37.4, 3, 2.1, .6, { nx: 3, ny: 2, glass: K.dirty }), D(-34.6, 1.1, 2.3), W(-31.2, 3.8, 2.1, .6, { nx: 4, ny: 2, glass: K.dirty })], e: [W(12.6, .9, .7, 2.3, { bars: 1 }), W(6.4, .9, .7, 2.3, { bars: 1 })], n: [D(-36.6, 1.1, 2.2), W(-31, 1.4, 1.3, 1.2, { boards: 1 })], w: [W(5, 1.3, 1.3, 1.2, { boards: 1 }), W(11, 1.3, 1.3, 1.2)] }, hi: { s: [-38, -35.2, -32.4, -29.6].map(k => W(k, 1.1, 1.7, .8, { glass: K.dirty })), e: [W(13, 1, 1.6, .8), W(8.4, 1, 1.6, .8), W(4.4, 1, 1.6, .8, { boards: 1 })], n: [W(-37, 1, 1.6, .8), W(-31, 1, 1.6, .8)], w: [W(5, 1, 1.6, .8), W(12, 1, 1.6, .8)] } }, ['COLEY & SON  ·  SEED AND ROPE', 0x4a3a2a])
    shop(B, brick, { lo: { s: [W(-22.4, 3.4, 2.1, .6, { nx: 3, ny: 2 }), D(-19.6, 1.1, 2.3), W(-15.8, 4, 2.1, .6, { nx: 4, ny: 2 })], w: [D(6.2, 1, 2.12), W(12.6, .9, .7, 2.3, { bars: 1 })], n: [D(-22.6, 1, 2.12), W(-16.4, 1.6, 1.2, 1.2, { bars: 1 })], e: [W(12, 1.3, 1.3, 1.1), W(5, 1.3, 1.3, 1.1)] }, hi: { s: [-23, -20.2, -17.4, -14.6].map(k => W(k, 1.1, 1.7, .8)), w: [W(12, 1, 1.6, .8), W(7.4, 1, 1.6, .8, { boards: 1 })], n: [W(-15.6, 1, 1.4, .3)], e: [W(5, 1, 1.6, .8), W(12, 1, 1.6, .8)] } }, ['MRS. TULLY  ·  MENDING AND ALTERATIONS', 0x6d2f24])
    // the seed store is a front: dim stock behind the glass, doors locked
    box(12, FY, 13.4, -33.75, 0, 9, boards, R, false); floor(-39.7, 2.3, -27.8, 15.7, FY); V.box(12, .06, 13.4, -33.75, 3.6, 9, ceil); for (const [x, z, a, b, n] of [[-37.4, 13.6, 3, 1, 2], [-31.2, 13.4, 4, 1, 2]]) { const g = P.G(x, FY, z); for (let i = 0; i < a; i++) for (let l = 0; l < n; l++) { const s = c.ball(.34, -1.2 + i * .8, .16 + l * .27, 0, mat(0xb3a37c), g, 9); s.scale.set(1, .42, .7) } } P.shelf(-33.7, FY, 9, 0, 6, 2.2, .5); light(-34, 2.8, 12.6, 0xffb168, 1, 5, 6)
    // mending shop
    box(12, FY, 13.4, -18.75, 0, 9, boards, R, false); floor(B.x0 + .2, SZ.z0 + .2, B.x1 - .2, SZ.z1 - .2, FY); V.box(12, .06, 13.4, -18.75, 3.6, 9, ceil); room('Mending shop', -24.7, 8, -12.8, 15.7, FY, 3.4); room('Cutting room', -24.7, 2.3, -17, 8, FY, 3.4); room('Fitting room', -17, 2.3, -12.8, 8, FY, 3.4)
    const w2 = (ax, a, b, at, m, h = []) => K.wall(ax, a, b, at, FY, 3.45, m, h); w2('x', -24.7, -12.8, 8, warm, [{ c: -21.6 }, { c: -14.6 }]); w2('z', 2.3, 8, -17, warm)

    // ------------------------------------------------------------------ doors
    const wood = P.leafWood(), gl = m => P.leafWood(m, true), steel = P.leafSteel(M.green), plain = P.leafSteel(M.gray, false), blue = mat(0x33525e, { roughness: .6 }), red = mat(0x6d2f24, { roughness: .6 })
    K.doors([[-.9, 15.84, 'x', -1, -1, 'Laundry front door', gl(blue), 1.08, 2.28], [9.2, 15.84, 'x', 1, -1, 'Stair hall street door', P.leafWood(blue), .98, 2.1], [6, -1.84, 'x', -1, 1, 'Wash floor yard door', steel, .98, 2.1], [4.4, 9, 'x', 1, 1, 'Office back door', wood], [2, 12.8, 'z', -1, 1, 'Office door', gl(M.wood)], [6.5, 10.2, 'z', 1, -1, 'Office hall door', wood], [9.4, 9, 'x', -1, -1, 'Stair hall door', plain, 1.16], [12, 12.4, 'z', 1, 1, 'Pressing room door', gl(M.wood), 1.06], [12, 1.6, 'z', -1, 1, 'Boiler room door', plain, 1.16, 2.18], [21.4, 4, 'x', 1, 1, 'Linen store door', wood], [19, 2.6, 'z', 1, -1, 'Boiler side door', plain],
      [-19.6, 15.84, 'x', -1, -1, 'Mending shop door', gl(red), 1.08, 2.28], [-24.84, 6.2, 'z', 1, 1, 'Side door to the cut', steel, .98, 2.1], [-22.6, 2.16, 'x', -1, 1, 'Mending shop back door', wood, .98, 2.1], [-21.6, 8, 'x', 1, 1, 'Cutting room door', wood], [-14.6, 8, 'x', -1, 1, 'Fitting room door', wood], [-34.6, 15.84, 'x', -1, -1, 'Seed store door', gl(mat(0x4a3a2a)), 1.08, 2.28], [-36.6, 2.16, 'x', 1, 1, 'Seed store back door', wood, 1.08, 2.18]], FY)
    for (const s of [-1, 1]) { door({ x: -3.6 + s * .475, z: -1.84, y: FY, w: .94, h: 2.48, hinge: s, swing: 1, name: 'Wash floor cart doors', make: steel }); door({ x: 14.4 + s * .45, z: -1.84, y: FY, w: .89, h: 2.48, hinge: s, swing: 1, name: 'Coal doors', make: plain }); door({ x: 12, z: 6.4 + s * .475, axis: 'z', y: FY, w: .94, h: 2.38, hinge: s, swing: 1, name: 'Pressing room cart doors', make: plain }) }
    U.door({ x: 18.6, z: -1.84, y: LY, w: 1.06, h: 2.03, hinge: -1, swing: 1, name: 'Loft door to the yard stair', make: P.leafWood(blue) }); c.root.updateMatrixWorld()

    // ------------------------------------------------------------------ lights
    const COOL = 0xdcebdc, WARM = 0xffb168
    P.tube(-1.8, FY + H - .02, 12.4, 'x', 1.5, up); light(-1.8, 3, 12.4, COOL, 5, 10, 8); P.bulb(4.2, FY + H, 12.4, .5, up); light(4.2, 2.8, 12.4, WARM, 4, 8, 6); P.bulb(8.6, FY + H, 12, .5, up); light(8.6, 2.9, 12, WARM, 3, 7, 6); for (const x of [15, 20.6]) { P.shade(x, FY + H, 9.6, .5, up, .34); light(x, 2.9, 9.6, 0xffdba8, 5, 11, 9) } for (const x of [-2.6, 3.4, 9]) { bar([x, 7.4, 3.6], [x, 5, 3.6], .008, M.black, roof, 4); P.shade(x, 5.1, 3.6, .2, roof, .4); light(x, 4.3, 3.6, COOL, 6, 14, 11) } light(15.4, 2.8, 2.9, 0xff7a3a, 7, 13, 7); P.bulb(21.4, FY + H, 1.4, .4, up); light(21.4, 2.9, 1.4, WARM, 3, 6, 5.5); for (const [x, z] of [[0, 12.4], [18, 11.5], [18, 3.5]]) { P.bulb(x, EV - .1, z, .5, roof); U.light(x, EV - .8, z, WARM, 3, 9, 9.5) }
    P.shade(-19, 3.58, 12, .6, roof, .3); light(-19, 2.7, 12, WARM, 4, 10, 8.5); P.bulb(-21, 3.58, 5, .5, roof); light(-21, 2.7, 5, WARM, 3, 7, 6.5); P.bulb(-14.8, 3.58, 5, .5, roof); light(-14.8, 2.6, 5, WARM, 2, 5, 5)

    inside(c, P, X); outside(c, P, X)

    for (const [k, x, z, t, y = 0] of [['way', -26.2, 19, 'The narrow cut'], ['way', -9.2, 18, 'Cart lane'], ['way', -.9, 17, 'Laundry front door'], ['way', -26, 6.2, 'Side door: cut through the shop'], ['way', 41.4, -14, 'East gate: the loading yard'], ['way', -43, -12, 'West gate: from the garage'], ['way', 18.6, -5, 'Loft stair'], ['view', 18.6, -3.4, 'Loft landing: all three yards', LY], ['view', -18, 4, 'Mending shop roof', BR], ['view', 4, 10, 'Overlook the wash floor', LY], ['cover', -37, -9.4, 'Keeper\'s woodpile'], ['cover', -5, -21, 'Copper tubs'], ['cover', 17, -5.4, 'Coal bunker'], ['cover', 4, 3.4, 'Washers'], ['cover', 25.8, -21, 'Drying shed'], ['risk', -26.2, 14.6, 'Gunman 1 steps in behind you'], ['risk', -26.2, 1, 'Gunman 2 at the far end'], ['risk', -21, -13, 'Shooter behind a sheet: look for feet'], ['goal', 3.4, 14.6, 'Laundry book: who sends work shirts'], ['goal', 21.4, 1, 'Bundle with a crew coat in it'], ['goal', -37, -21.6, 'The keeper saw him run'], ['risk', -1.8, 13.4, 'Counter clerk sees the street'], ['risk', 18, 9, 'Press workers at the windows']]) c.mark(k, x, y || FY, z, t)
  },
}
