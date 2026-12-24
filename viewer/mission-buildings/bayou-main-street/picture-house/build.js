// Bayou Picture House, Bayou Main Street. Build sheet: ./README.md
// This file is the building itself. inside.js furnishes it, outside.js does the front, side lane and rear, house-props.js holds the items.
// x runs west to east, z runs north to south, the marquee faces south (+z) onto Main Street. Metres.
import { T, mat } from '../../shared/stage.js'
import { worldMat, art, rnd, reseed } from '../../shared/textures.js'
import { props, signArt } from '../../shared/props.js'
import { nature } from '../../shared/nature.js'
import { FY, UF, WX, Z0, Z1, LOW, STAGE, PRO, SCR, TOPF, TOPA, TOPS, TIERS, rake } from './size.js'
import { house } from './house-props.js'
import { inside } from './inside.js'
import { outside } from './outside.js'

export const options = {
  title: 'Picture House',
  sub: 'Bayou Main Street · the alarm call with the four-person crew. <a href="./README.md">Build sheet</a>',
  plot: [79.25, 70.1], plotAt: [-19.0, 1.6], customGround: true, cutHeight: FY + 1.5, upperY: 4, shadowRadius: 42,
  cam: [-17, 8.5, 36], look: [0, 4.4, 2], spawn: [2, 24, 0], zone: { x0: -24, x1: 24, z0: -33, z1: 27 },
  views: [
    ['Front', [[-17, 8.5, 36], [0, 4.4, 2]]], ['Street level', [[8.5, 1.8, 24], [-.8, 5, 8]]], ['Rear door', [[-13, 6, -31], [-2, 2, -19]]], ['Fire stair', [[25, 9, 12], [8, 3.4, -1]]],
    ['Floor plan', [[0, 48, -5.2], [0, 0, -5.3]], { cut: true }], ['Rooms from above', [[0, 23, 17], [0, 0, -5]], { cut: true }], ['Auditorium', [[0, 15, 6], [0, -.6, -8.5]], { hide: ['r', 'u'] }], ['Balcony and booth', [[9, 15, 17], [-.5, 4.2, 1]], { hide: ['r'] }], ['Stage and backstage', [[0, 16, -4], [0, .5, -16.5]], { hide: ['r', 'u'] }],
  ],
  facts: [['Building', '65 x 99 ft'], ['Auditorium', '62 x 47 ft, sloping down 4 ft'], ['Seats', 'about 240'], ['Screen', '37 x 16 ft'], ['Blade sign', '42 ft to the top'], ['Rooms you can enter', '14 on two floors'], ['Balcony', '62 x 19 ft, up to 14 ft high'], ['Ways in', '2 front doors, side exit, fire stair, rear door, loading doors'], ['Plot', '260 x 230 ft']],
  parts: ['Dark brick 1930s movie house with a stepped front, lit marquee and a tall blade sign', 'Ticket booth, lobby with a snack counter, stair, restroom, manager’s office', 'Sloping auditorium: rows of seats for cover, side aisles, stage steps', 'A film still running on a torn screen, with the beam from the booth', 'Balcony on four steps, projection booth, film store, upper lounge', 'Backstage: rope gallery, dressing room, scenery, people behind the screen show up', 'Hole in the roof with daylight and a puddle on the seats below', 'Marquee roof over the street, iron fire stair, rear door with a camera'],
  checklist: [['Building shell, marquee, blade sign and stage house', true], ['All rooms built and furnished', true], ['Slope, stairs, balcony and gallery can be walked', true], ['Doors open', true], ['Film, projector beam and marquee lights', true], ['Rear door, camera and alley', true], ['Game camera opens the roof, then the upper floor', true], ['The four-person crew and the caller', false], ['Shadows on the screen from people behind it', false], ['Breakable seats, glass and doors', false], ['Sound', false], ['Mission script', false], ['Placed in the town', false]],

  async build(c) {
    reseed(1937)
    const { box, cyl, ball, pic, bar, run, room, floor, block, light, door } = c, R = c.root
    const P = props(c), M = P.M, N = nature(c), up = c.layer('u', 'Upper floor, balcony and upper walls'), roof = c.layer('r', 'Roofs and ceilings'), U = c.on(up), V = c.on(roof), A = house(c, P), AU = house(U, props(U))
    const brick = worldMat('brickDark', 1.76, { grime: .8 }), stone = worldMat('concrete', 2.2, { color: 0xe6dabb, grime: .6 }), conc = worldMat('concrete', 3), concD = worldMat('concreteDark', 4), tin = worldMat('tinRust', 2.4, { metalness: .3, roughness: .62 }), tar = worldMat('roofTar', 5)
    const wine = worldMat('concrete', 3, { color: 0xc9bfae, coat: [0x6a2b2a, .82, 2.6] }), sage = worldMat('concrete', 3, { color: 0xd4cab4, coat: [0x5d7267, .84, 2.2] }), buff = worldMat('concrete', 3, { color: 0xb0a48e, coat: [0xcdb486, .86, 2.4] }), bare = worldMat('brick', 1.76, { color: 0xb9aba0 }), ceil = worldMat('concrete', 3, { color: 0xb8ab92, coat: [0xd8cdac, .84, 2] })
    const glass = c.glow(new T.MeshStandardMaterial({ color: 0x8fa7a0, transparent: true, opacity: .3, roughness: .07, metalness: .2, emissive: 0xffc070, depthWrite: false }), 0, .45), boards = worldMat('floorboards', 1.5, { roughness: .75 }), carpet = worldMat('carpet', 1.6), terrazzo = worldMat('lobbyTile', 1.6, { roughness: .4, color: 0xe8d6c4 }), trim = mat(0x43302a, { roughness: .6 })
    const X = { brick, stone, conc, concD, tin, tar, wine, sage, buff, bare, ceil, glass, boards, carpet, trim, up, U, roof, V, A, AU, N }, OUT = WX + .2, SP = 4.25 // SP: where the lower walls stop and the upper layer starts

    // ------------------------------------------------------------------ floors
    box(19.72, FY, 8.5, 0, 0, 5.6, concD, R, false); floor(-9.86, 1.4, 9.86, 9.86, FY); const fl = (x0, z0, x1, z1, m, y = FY) => box(x1 - x0, .05, z1 - z0, (x0 + x1) / 2, y - .045, (z0 + z1) / 2, m, R, false)
    fl(-5.5, 1.5, 5.5, 9.86, terrazzo); fl(-9.5, 1.5, -5.5, 9.5, carpet); fl(5.5, 1.5, 9.5, 4.7, worldMat('officeTile', 2)); fl(5.5, 4.7, 9.5, 9.5, boards)
    c.pit(-WX, STAGE, WX, 1.5)
    { const L = Math.hypot(10, FY - LOW), a = Math.atan2(FY - LOW, 10), slope = (x, w, m, t, lift) => { const s = box(w, t, L, x, 0, 0, m, R, false); s.position.set(x, (FY + LOW) / 2 - t / 2 + lift, -5.5); s.rotation.x = -a; box(w, t, 2.02, x, FY - t + lift, .5, m, R, false); box(w, t, -10.5 - STAGE + .02, x, LOW - t + lift, (STAGE - 10.5) / 2, m, R, false) }; slope(0, 19, concD, .12, 0); for (const x of [-3.4, 3.4]) slope(x, 1.15, carpet, .02, .015); for (const x of [-8.75, 8.75]) slope(x, 1.2, carpet, .02, .015); box(16, .02, 1.2, 0, FY - .005, .75, carpet, R, false)
      floor(-WX, -.5, WX, 1.5, FY); for (let z = -.5; z > -10.5; z -= .25) floor(-WX, z - .25, WX, z, rake(z - .125)); floor(-WX, STAGE, WX, -10.5, LOW) }
    // stage: same level as the lobby and the lane outside
    box(19.7, FY - LOW + .2, STAGE - Z0 + .36, 0, LOW - .2, (STAGE + Z0 - .36) / 2, brick); fl(-9.5, Z0, 9.5, STAGE + .06, boards, FY + .03); floor(-WX - .36, Z0 - .36, WX + .36, STAGE, FY); block(-WX, Z0, WX, STAGE, LOW, FY - .06)
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const h = LOW + (i + 1) * (FY - LOW) / 7, z = STAGE + 1.9 - i * .271; box(1.35, h - LOW + .02, .28, s * 8.75, LOW - .02, z - .135, boards); floor(s > 0 ? 8.05 : -9.45, z - .276, s > 0 ? 9.45 : -8.05, z + .005, h) }

    // ------------------------------------------------------------------ rooms
    const rm = (n, a, b, p, q, y = FY, h = 3.9) => room(n, a, b, p, q, y, h)
    rm('Ticket booth', -1.1, 7.05, 1.1, 9.1); rm('Lobby', -5.5, 1.5, 5.5, 7); rm('Stair hall', -9.5, 1.5, -5.5, 9.5); rm('Restroom', 5.5, 1.5, 9.5, 4.7); rm("Manager's office", 5.5, 4.7, 9.5, 9.5)
    rm('Auditorium', -9.5, PRO, 9.5, 1.5, LOW, 4.1); rm('Dressing room', -9.5, Z0, -6, -17); rm('Backstage', -9.5, Z0, 9.5, SCR - .1); rm('Balcony', -9.5, -4.4, 9.5, 1.5, 3.25, 4.4); rm('Projection booth', -3.5, 1.5, 3.5, 5.5, UF, 3); rm('Film store', 3.5, 1.5, 7, 5.5, UF, 3); rm('Upper lounge', -9.5, 5.5, 9.5, 9.5, UF, 3); rm('Upper hall', -9.5, 1.5, -3.5, 5.5, UF, 3); rm('Rope gallery', 2.7, Z0, 9.5, -14.6, UF, 4)

    // ------------------------------------------------------------------ outer walls. Lower part stays, upper part hides with the upper floor
    const D = (k, w = 1, h = 2.12) => ({ c: k, w, h, y: FY }), W = (k, w, h, y) => ({ c: k, w, h, y }), liner = (axis, a0, a1, at, y, h, m, holes = [], to = c) => to.run({ axis, a0, a1, at, y, h, t: .05, m, solid: false, holes: holes.filter(o => o.c > a0 && o.c < a1).map(o => ({ ...o, y: o.y - y })) })
    const lowRun = (axis, a0, a1, at, holes = [], y = 0) => run({ axis, a0, a1, at, y, h: SP - y, t: .32, m: brick, holes: holes.map(o => ({ ...o, y: o.y - y })) }), upRun = (axis, a0, a1, at, top, holes = [], y = SP, m = brick) => U.run({ axis, a0, a1, at, y, h: top - y, t: .32, m, holes: holes.map(o => ({ ...o, y: o.y - y })) })
    const F = [W(0, 11, 3.35, FY), W(7.6, 1.7, 1.5, 1.05)], Fu = [{ c: 0, w: 1.7, h: 2.35, y: UF }, W(-2.5, 1, 1.9, 5), W(2.5, 1, 1.9, 5), W(-6, 1.1, 1.9, 5), W(6.6, 1.3, 1.9, 5)], E = [D(.5, 1.3, 2.2)], Eu = [{ c: 6.5, w: 1, h: 2.12, y: UF }], B = [D(-4.6, 1.05, 2.15), { c: 6, w: 2.1, h: 2.7, y: FY }]
    lowRun('x', -9.86, 9.86, 9.7, F); lowRun('z', -9.86 + 1.4 + .3 - 5, 9.54, -OUT, [], LOW - .2); lowRun('z', -13.16, 9.54, OUT, E, LOW - .2); lowRun('z', Z0 - .04, -13.1, -OUT); lowRun('z', Z0 - .04, -13.1, OUT); lowRun('x', -9.86, 9.86, Z0 - .2, B)
    upRun('x', -9.86, 9.86, 9.7, 7.6, Fu); for (const s of [-1, 1]) { const hs = s > 0 ? Eu : []; upRun('z', 1.5, 9.54, s * OUT, 7.6, hs); upRun('z', PRO, 1.5, s * OUT, 9); upRun('z', Z0 - .04, PRO, s * OUT, TOPS + .3) } upRun('x', -9.86, 9.86, Z0 - .2, TOPS + .3); V.run({ axis: 'x', a0: -9.86, a1: 9.86, at: 1.5, y: 7.6, h: 1.4, t: .3, m: brick }); V.run({ axis: 'x', a0: -9.86, a1: 9.86, at: PRO, y: 9, h: 2.5, t: .3, m: brick })
    box(1.4, FY, .4, OUT, 0, .5, stone).scale.set(.3, 1, 3.3)

    // plaster inside
    for (const s of [-1, 1]) { const x = s * (WX + .02), hs = s > 0 ? E : []; liner('z', STAGE, 1.45, x, LOW, SP - LOW, wine, hs); liner('z', PRO, 1.45, x, SP, TOPA - SP, wine, [], U); liner('z', 1.55, 9.5, x, FY, SP - FY, s < 0 ? buff : sage); liner('z', 1.55, 9.5, x, SP, TOPF - SP + .2, sage, s > 0 ? Eu : [], U); liner('z', PRO, STAGE, x, FY, SP - FY, wine); liner('z', Z0, PRO, x, FY, SP - FY, bare); liner('z', Z0, PRO, x, SP, TOPS - SP, bare, [], U) }
    liner('x', -9.5, -5.55, 9.52, FY, SP - FY, buff); liner('x', 5.55, 9.5, 9.52, FY, SP - FY, sage, F); liner('x', -9.5, 9.5, 9.52, SP, TOPF - SP + .2, sage, Fu, U); liner('x', -9.5, 9.5, Z0 - .02, FY, SP - FY, bare, B); liner('x', -9.5, 9.5, Z0 - .02, SP, TOPS - SP, bare, [], U)

    // ------------------------------------------------------------------ inner walls
    const wall = (axis, a0, a1, at, m, holes = [], to = c, y = FY, h = SP - .15 - FY, fm = M.wood) => { to.run({ axis, a0, a1, at, y, h, t: .16, m, holes }); const PP = to === c ? P : AU.P; for (const o of holes) if (!o.y && !o.bare) (to === c ? P : props(U)).frame(axis, o.c, at, y, o.w, o.h, fm, .22) }, d0 = (k, w = .98, h = 2.1, o = {}) => ({ c: k, w, h, y: 0, ...o })
    wall('x', -5.5, 5.5, 7, buff, [d0(-3.1, 1.8, 2.3), d0(3.1, 1.8, 2.3), d0(0, .8, 2.05)]); for (const s of [-1, 1]) run({ axis: 'z', a0: 7, a1: 9.86, at: s * 5.5, y: 0, h: SP, t: .2, m: brick })
    wall('x', -9.5, 9.5, 1.5, wine, [d0(-3.4, 1.7, 2.3), d0(3.4, 1.7, 2.3)]); liner('x', -5.42, 5.42, 1.61, FY, SP - .15 - FY, buff, [W(-3.4, 1.7, 2.3, FY), W(3.4, 1.7, 2.3, FY)]); liner('x', -9.5, -5.55, 1.61, FY, SP - .2, buff); liner('x', 5.55, 9.5, 1.61, FY, SP - .2, sage)
    wall('z', 1.5, 7, -5.5, buff, [d0(3.6, 1.9, 2.5)]); wall('z', 1.5, 7, 5.5, buff, [d0(3, .95), d0(6.1, .95)]); wall('x', 5.5, 9.5, 4.7, sage); liner('z', 7, 9.5, -5.62, FY, SP - FY - .1, buff); liner('z', 7, 9.5, 5.62, FY, SP - FY - .1, sage)
    liner('z', 1.55, 9.5, 5.6, FY, SP - .2, sage, [W(3, .95, 2.1, FY), W(6.1, .95, 2.1, FY)])
    // proscenium
    for (const s of [-1, 1]) run({ axis: 'x', a0: s > 0 ? 7 : -9.5, a1: s > 0 ? 9.5 : -7, at: PRO, y: FY, h: SP - FY, t: .3, m: wine }); U.run({ axis: 'x', a0: -9.5, a1: 9.5, at: PRO, y: SP, h: 9 - SP, t: .3, m: wine, holes: [{ c: 0, w: 14, h: 6.6 - SP, y: 0 }] })
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { box(.2, SP - FY, .12, s * (7.15 + i * .3), FY, PRO + .2 - i * .04, A.gold); U.box(.2, 2.4 + i * .28, .12, s * (7.15 + i * .3), SP, PRO + .2 - i * .04, A.gold) } } for (let i = 0; i < 3; i++) U.box(14.5 + i * .6, .2, .12, 0, 6.6 + i * .3, PRO + .2 - i * .04, A.gold)
    // backstage: dressing room
    wall('z', Z0, -17, -6, bare, [d0(-18.3, .95)]); wall('x', -9.5, -6, -17, bare)

    // upper floor
    const uw = (axis, a0, a1, at, m, holes) => wall(axis, a0, a1, at, m, holes, U, UF, TOPF - UF)
    uw('x', -9.5, 9.5, 1.5, wine, [d0(-6, 1), d0(8.3, 1), { c: -1.2, w: .55, h: .42, y: 1.3 }, { c: 1.2, w: .55, h: .42, y: 1.3 }, { c: 0, w: .3, h: .3, y: 1.36 }]); uw('z', 1.5, 5.5, -3.5, bare, []); uw('z', 1.5, 5.5, 3.5, bare, [d0(4.2, .9)]); uw('z', 1.5, 5.5, 7, sage, []); uw('x', -3.5, 7, 5.5, sage, [d0(-1.8, .95), d0(5.2, .95)])

    // ------------------------------------------------------------------ upper floor slabs, stair, balcony
    const ST = { x0: -9.45, x1: -8.2, z: 2.6, n: 22, t: .26 }, zT = ST.z + ST.n * ST.t
    { const slab = (a, b, p, q) => { U.box(p - a, .08, q - b, (a + p) / 2, UF - .08, (b + q) / 2, carpet); U.box(p - a, .06, q - b, (a + p) / 2, SP - .15, (b + q) / 2, ceil); floor(a, b, p, q, UF) }; slab(ST.x1 + .06, 1.5, 9.5, 9.55); slab(-9.5, 1.5, ST.x1 + .06, ST.z - .1); slab(-9.5, zT, ST.x1 + .06, 9.55); U.box(7, .02, 4, 0, UF, 3.5, concD, undefined, false); U.box(3.5, .02, 4, 5.25, UF, 3.5, concD, undefined, false)
      const r = (UF - FY) / ST.n, xm = (ST.x0 + ST.x1) / 2, w = ST.x1 - ST.x0; for (let i = 0; i < ST.n; i++) { const z = ST.z + i * ST.t, y = FY + r * (i + 1); box(w, .06, ST.t + .03, xm, y - .06, z + ST.t / 2, carpet); box(w, r, .03, xm, y - r, z, M.wood); floor(ST.x0, z - .005, ST.x1, z + ST.t + .005, y); if (i) block(ST.x0, z, ST.x1, z + ST.t, FY, y - .2); box(.03, r * i + .02, ST.t, ST.x1 - .02, FY, z + ST.t / 2, buff) } bar([ST.x1, FY + 1, ST.z], [ST.x1, UF + .95, zT], .035, A.gold); for (let i = 0; i <= 14; i++) { const k = i / 14; cyl(.014, .95, ST.x1, FY + (UF - FY) * k, ST.z + (zT - ST.z) * k, A.gold, R, 6) } ball(.08, ST.x1, FY + 1.06, ST.z, A.gold)
      X.rail = (a, b, y, to = U, m = A.gold) => { for (const h of [.5, 1]) to.bar([a[0], y + h, a[1]], [b[0], y + h, b[1]], .025, m); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / .9)); for (let i = 0; i <= n; i++) to.cyl(.02, 1, a[0] + (b[0] - a[0]) * i / n, y, a[1] + (b[1] - a[1]) * i / n, m, undefined, 8); block(Math.min(a[0], b[0]) - .03, Math.min(a[1], b[1]) - .03, Math.max(a[0], b[0]) + .03, Math.max(a[1], b[1]) + .03, y, y + 1.05) }; X.rail([ST.x1 + .06, ST.z - .1], [ST.x1 + .06, zT - .1], UF); X.rail([-9.45, ST.z - .1], [ST.x1 + .06, ST.z - .1], UF) }
    TIERS.forEach(([a, b, y], i) => { U.box(19, .5, a - b + .02, 0, y - .5, (a + b) / 2, concD); U.box(19, .02, a - b, 0, y, (a + b) / 2, carpet, undefined, false); U.box(19, .06, a - b + .04, 0, y - .56, (a + b) / 2, ceil); floor(-WX, b, WX, a, y); if (i) U.box(19, .05, .05, 0, y + .32, a, A.gold) })
    { const y = 3.25, z = -4.4; U.box(19, 1.3, .16, 0, y - .5, z, wine); U.box(19.02, .07, .3, 0, y + .8, z, A.gold); U.box(19, .08, .06, 0, y - .5, z - .1, A.gold); for (let i = 0; i < 13; i++) { const x = -8.6 + i * 1.433; U.box(.9, .5, .05, x, y - .02, z - .09, sage); U.box(.08, .74, .07, x + .717, y - .1, z - .1, A.gold) } block(-WX, z - .1, WX, z + .1, y - .5, y + 1.02) }
    for (const x of [-5.6, 5.6]) { const y = rake(-3.4); cyl(.19, 2.7 - y, x, y, -3.4, wine, R, 18); for (const h of [y, 2.42]) cyl(.27, .2, x, h, -3.4, A.gold, R, 18, h > 1 ? .33 : .22); block(x - .2, -3.6, x + .2, -3.2, y, 3) }

    // rope gallery backstage, with its own stair along the back wall
    { const n = 22, t = .26, x0 = -3, r = (UF - FY) / n, z = Z0 + .55; for (let i = 0; i < n; i++) { const x = x0 + i * t, y = FY + r * (i + 1); box(t + .03, .04, .95, x + t / 2, y - .04, z, M.old); floor(x - .005, Z0 + .04, x + t + .005, Z0 + 1.03, y); if (i > 1) block(x, Z0, x + t, Z0 + 1.03, y - .45, y - .2) } const x1 = x0 + n * t; for (const zz of [z - .47, z + .47]) { const L = Math.hypot(n * t, UF - FY), b = box(L, .22, .05, 0, 0, zz, M.wood); b.position.set((x0 + x1) / 2, (FY + UF) / 2 - .12, zz); b.rotation.z = Math.atan2(UF - FY, n * t) } bar([x0, FY + .95, z + .47], [x1, UF + .95, z + .47], .025, M.wood); for (let i = 0; i <= 8; i++) cyl(.02, .95, x0 + n * t * i / 8, FY + (UF - FY) * i / 8, z + .47, M.wood, R, 6)
      const gal = (a, b, p, q) => { U.box(p - a, .08, q - b, (a + p) / 2, UF - .08, (b + q) / 2, boards); floor(a, b, p, q, UF) }; gal(x1, Z0, 9.5, -18.6); gal(8, -18.6, 9.5, -14.5); for (const [x, zz] of [[x1 + .1, -18.7], [8.1, -18.7], [8.1, -14.6]]) { cyl(.06, UF - FY - .08, x, FY, zz, M.gun, R, 8); block(x - .06, zz - .06, x + .06, zz + .06, FY, UF) } X.rail([x1, -18.62], [8.02, -18.62], UF, U, M.gun); X.rail([8.02, -18.62], [8.02, -14.5], UF, U, M.gun); X.gx = x1 }

    // ------------------------------------------------------------------ doors
    const wood = P.leafWood(), glazed = P.leafWood(mat(0x6d2f24, { roughness: .5 }), true), steel = P.leafSteel(M.green), plain = P.leafSteel(M.gray, false), pad = (g, w, h) => { box(w, h, .06, 0, 0, 0, mat(0x6b231e, { roughness: .8 }), g); for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) for (const s of [-1, 1]) ball(.014, (i - 1) * w * .32, .25 + j * .29, s * .033, A.gold, g, 6); const o = new T.Mesh(new T.CylinderGeometry(.14, .14, .08, 24), M.black); o.rotation.x = Math.PI / 2; o.position.y = 1.55; g.add(o); for (const s of [-1, 1]) box(w * .8, .16, .01, 0, .04, s * .034, A.gold, g) }
    const pair = (x, z, w, h, swing, name, make, y = FY) => { for (const s of [-1, 1]) door({ x: x + s * w / 4, z, y, w: w / 2, h, hinge: s, swing, name, make }) }
    for (const x of [-3.1, 3.1]) pair(x, 7, 1.8, 2.3, 1, 'Front doors', glazed); for (const x of [-3.4, 3.4]) pair(x, 1.5, 1.7, 2.3, -1, 'Auditorium doors', pad); pair(6, Z0 - .2, 2.1, 2.7, -1, 'Loading doors', steel)
    for (const [x, z, axis, hinge, swing, name, make, w = .95, h = 2.1] of [[0, 7, 'x', -1, -1, 'Booth door', wood, .78, 2.05], [5.5, 3, 'z', 1, 1, 'Restroom door', wood], [5.5, 6.1, 'z', -1, 1, 'Office door', P.leafWood(M.wood, true)], [OUT, .5, 'z', 1, 1, 'Side exit', steel, 1.28, 2.2], [-6, -18.3, 'z', -1, -1, 'Dressing room door', wood], [-4.6, Z0 - .2, 'x', 1, 1, 'Rear door', steel, 1.03, 2.15]]) door({ x, z, axis, y: FY, w, h, hinge, swing, name, make })
    for (const [x, z, axis, hinge, swing, name, make, w = .93, h = 2.1] of [[-6, 1.5, 'x', -1, 1, 'Balcony door', pad, .98], [8.3, 1.5, 'x', 1, 1, 'Balcony door', pad, .98], [-1.8, 5.5, 'x', -1, -1, 'Booth door', plain], [5.2, 5.5, 'x', 1, -1, 'Film store door', plain], [3.5, 4.2, 'z', 1, 1, 'Film store door', plain, .88], [OUT, 6.5, 'z', 1, 1, 'Fire door', steel, .98]]) U.door({ x, z, axis, y: UF, w, h, hinge, swing, name, make }); for (const s of [-1, 1]) U.door({ x: s * .42, z: 9.7, y: UF, w: .84, h: 2.3, hinge: s, swing: -1, name: 'Marquee doors', make: glazed })

    // ------------------------------------------------------------------ roofs and ceilings
    const RH = { x0: 3.6, x1: 6.4, z0: -9.4, z1: -6.6 }, holed = (y, h, m, x0, z0, x1, z1) => { for (const [a, b, p, q] of [[x0, z0, RH.x0, z1], [RH.x1, z0, x1, z1], [RH.x0, z0, RH.x1, RH.z0], [RH.x0, RH.z1, RH.x1, z1]]) V.box(p - a, h, q - b, (a + p) / 2, y, (b + q) / 2, m) }
    V.box(19.1, .08, 8.1, 0, TOPF, 5.5, ceil); V.box(19.2, .16, 8.2, 0, TOPF + .08, 5.6, tar); holed(TOPA, .08, ceil, -9.55, PRO, 9.55, 1.5); holed(TOPA + .08, .16, tar, -9.6, PRO, 9.6, 1.5); V.box(19.1, .2, 6.2, 0, TOPS, -17.2, tar); block(-9.8, PRO, 9.8, 1.5, TOPA, 9)
    // jagged edge where the roof fell in
    for (let i = 0; i < 26; i++) { const s = i % 4, k = rnd(), x = s < 2 ? RH.x0 + k * 2.8 : s === 2 ? RH.x0 : RH.x1, z = s < 2 ? (s ? RH.z0 : RH.z1) : RH.z0 + k * 2.8, b = V.box(rnd(.2, .8), .05, rnd(.2, .7), x, TOPA + rnd(-.25, .1), z, i % 3 ? ceil : M.old); b.rotation.set(rnd(-.7, .7), rnd(3), rnd(-.7, .7)) } for (let i = 0; i < 4; i++) V.box(.09, .16, 3.4, RH.x0 + .35 + i * .7, TOPA + .02, -8, M.old)
    // stepped ceiling in the auditorium
    for (let i = 0; i < 2; i++) for (const s of [-1, 1]) V.box(1.1 - i * .5, .3, 13, s * (WX - .55 + i * .25), TOPA - .3 - i * .3, -7.2, i ? A.gold : wine); for (const z of [-12, -5.2, -1.4]) V.box(16, .2, .3, 0, TOPA - .2, z, A.gold)
    // parapets
    const cap = (w, d, x, y, z) => V.box(w, .14, d, x, y, z, stone); for (const s of [-1, 1]) { V.run({ axis: 'z', a0: 1.6, a1: 9.54, at: s * OUT, y: 7.6, h: .55, t: .32, m: brick }); cap(.46, 8.1, s * OUT, 8.15, 5.6); cap(.46, 15.7, s * OUT, 9, -6.4); cap(.46, 6.3, s * OUT, TOPS + .3, -17.2) } cap(20.1, .46, 0, TOPS + .3, Z0 - .2); cap(20.1, .46, 0, TOPS + .3, PRO)

    inside(c, P, X); outside(c, P, X)

    // ------------------------------------------------------------------ lights
    const WARM = 0xffb168, ROSE = 0xff9a6a
    light(0, 3.4, 4.6, 0xffd9a0, 6, 12, 9); light(-7.2, 3.2, 5.6, WARM, 4, 8, 8); light(7.5, 3, 2.9, 0xdcebdc, 3.5, 6, 6); light(7.5, 2.7, 7.2, WARM, 4, 9, 6.5); light(0, 2.7, 8.1, 0xffd9a0, 1, 6, 4); for (const s of [-1, 1]) for (const z of [-1.4, -6, -10.4]) light(s * 8.4, 2.5, z, ROSE, 3.5, 7, 7); light(-4, 3.4, -17.6, WARM, 5, 9, 9); light(4, 3.4, -16.8, WARM, 5, 9, 9); light(-7.8, 2.7, -18.5, 0xffe0b0, 4, 8, 5.5)
    light(0, 6.7, 3.5, WARM, 4, 9, 7); light(5.3, 6.7, 3.5, 0xffd9a8, 3, 6, 5.5); light(-5.5, 6.7, 6.6, 0xffd0a0, 4, 9, 9); light(5, 6.7, 7.4, 0xffd0a0, 4, 9, 8); light(0, 6.6, -.6, ROSE, 3, 6, 9)

    for (const [k, x, z, t, y = FY] of [['way', 3.1, 8.2, 'Front doors'], ['way', 10.6, .5, 'Side exit', 0], ['way', 10.6, 6.5, 'Fire stair', UF], ['way', -4.6, -21.2, 'Rear door (alarm)', 0], ['way', 6, -21.2, 'Loading doors', 0], ['view', 0, 11.4, 'Marquee roof over the street', UF], ['view', 0, -3.6, 'Balcony rail', 3.25], ['view', 1.2, 2.4, 'Projection port', UF], ['view', 5.6, -19.3, 'Rope gallery', UF], ['cover', 0, -5.5, 'Seat rows', rake(-5.5)], ['cover', -5.6, -3.4, 'Balcony post', rake(-3.4)], ['cover', 0, 3.5, 'Snack counter'], ['cover', 1.5, -17, 'Scenery'], ['goal', -4.6, -19.4, 'Marked latch'], ['goal', 7.6, 8.4, 'Camera recorder'], ['goal', -1.2, 3.6, 'Who started the film?', UF], ['goal', 5.3, 2.4, 'Hidden behind the reels', UF], ['risk', -3.4, -20.9, 'Door camera sees the lane', 0], ['risk', 0, 8, 'Glass booth sees the street'], ['risk', -2, -16, 'Your shadow shows on the screen']]) c.mark(k, x, y, z, t)
  },
}
