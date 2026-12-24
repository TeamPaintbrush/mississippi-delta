// Moss Motor Co., Bayou Main Street. Build sheet: ./README.md
// This file is the building itself. inside.js furnishes it, outside.js does the forecourt and yard, garage-props.js holds the items.
// x runs west to east, z runs north to south, the bay doors face south (+z) onto Main Street. Metres.
import { T, mat } from '../../shared/stage.js'
import { worldMat, art, rnd, reseed } from '../../shared/textures.js'
import { props, signArt } from '../../shared/props.js'
import { nature } from '../../shared/nature.js'
import { FY, H, LY, EV, LT, HX, BAYS, BW, BH, PIT, arc } from './size.js'
import { garage } from './garage-props.js'
import { inside } from './inside.js'
import { outside } from './outside.js'

export const options = {
  title: 'Moss Motor',
  sub: 'Bayou Main Street · Chapter One, the first ambush. <a href="./README.md">Build sheet</a>',
  plot: [124, 124], customGround: true, land: { x0: -60, z0: -33.4, x1: 60, z1: 60 }, cutHeight: FY + 1.5, upperY: LY, shadowRadius: 40,
  cam: [-17, 9, 34], look: [1.5, 3, 2], spawn: [2, 24, 0], zone: { x0: -26, x1: 26, z0: -33, z1: 27 },
  views: [
    ['Front', [[-17, 9, 34], [1.5, 3, 2]]], ['Street level', [[-9, 1.8, 26], [2, 4.2, 6]]], ['Fuel canopy', [[-22, 4.5, 21], [-7, 2.2, 9]]], ['Scrap yard', [[24, 14, -33], [2, 1, -12]]], ['Canopy roof', [[-22, 11, 17], [-7, 3.5, 2]]],
    ['Floor plan', [[0, 40, .01], [0, 0, -1]], { cut: true }], ['Rooms from above', [[0, 21, 21], [0, 0, -1.5]], { cut: true }], ['Service hall', [[5, 13, 17], [5, .5, -1.5]], { hide: ['r'] }], ['Loft, roof off', [[-15, 13, 9], [-7.5, 3.6, -5]], { hide: ['r'] }], ['Pit and lift', [[9.4, 6.2, 5.6], [3.4, .6, -1]], { cut: false, hide: ['r'] }],
  ],
  facts: [['Building', '87 x 61 ft'], ['Service hall', '52 x 59 ft, three bays'], ['Bay doors', '12.5 ft wide, 11 ft high'], ['Curved roof', '29 ft at the front peak'], ['Rooms you can enter', '9 on two floors, plus the pit'], ['Loft', '33 x 36 ft, 11 ft up'], ['Ways in', '3 bay doors, 4 doors, and the loft door from the roof'], ['Scrap yard', '92 x 53 ft, fenced'], ['Plot', '407 x 407 ft']],
  parts: ['Cream brick garage with a curved tin roof and an arched painted front', 'Three roll-up bays: a car on the lift, a car over the pit, and an empty tow bay', 'Inspection pit you can climb down into and fight from', 'Customer counter, office, parts store, machine shop, washroom, stair hall', 'Loft with an overlook on the hall, and the back room where the driver hides', 'Loft door onto the flat roof and the top of the fuel canopy', 'Fuel island with two pumps, and an old coupe on a pole as the sign', 'Fenced scrap yard with stacked cars and a gate to the back alley'],
  checklist: [['Building shell, curved roof, canopy and sign', true], ['All rooms and the loft built and furnished', true], ['Bay doors roll up, doors swing', true], ['Pit, stair and loft can be walked', true], ['Yard, back gate and alley for the chase', true], ['Day, dusk and night lighting', true], ['Game camera opens the roof, then the loft', true], ['Eli, the mechanic and the three attackers', false], ['Lift, hoist and pumps that work', false], ['Breakable windows, doors and cover', false], ['Sound', false], ['Mission script', false], ['Placed in the town', false]],

  async build(c) {
    reseed(4117)
    const { box, cyl, pic, bar, run, room, floor, block, light, door, shutter } = c, R = c.root
    const P = props(c), M = P.M, N = nature(c), A = garage(c, P), up = c.layer('u', 'Loft and upper walls'), roof = c.layer('r', 'Roofs, canopy and ceilings'), U = c.on(up), V = c.on(roof)
    const cream = worldMat('brick', 1.76, { grime: .8, coat: [0xdccfab, .78, 2.6] }), brickD = worldMat('brickDark', 1.76, { grime: .6 }), stone = worldMat('concrete', 2.2, { color: 0xeadfc2, grime: .5 }), conc = worldMat('concrete', 3), concD = worldMat('concreteDark', 4), siding = worldMat('oldwood', 1.5, { grime: .01, coat: [0x86a595, .74, 1.9] }), trim = worldMat('creamwood', 1.4), ochre = mat(0xb87a2a, { roughness: .6 }), sash = mat(0x39463c, { roughness: .6, metalness: .2 })
    const tin = worldMat('tinRust', 2.4, { metalness: .3, roughness: .62, side: T.DoubleSide }), tinG = worldMat('tin', 2.4, { metalness: .35, roughness: .55 }), over = worldMat('tin', 2.6, { color: 0xd8d2c4, metalness: .3, roughness: .6, coat: [0x84452a, .56, 3.4] }) // over: ribs run over the curve, not along it
    over.map = over.map.clone(); over.bumpMap = over.bumpMap.clone(); over.map.rotation = over.bumpMap.rotation = Math.PI / 2
    const plas = worldMat('plaster', [4, H]), warm = worldMat('plasterWarm', [4, H]), cell = worldMat('plasterCell', [4, H]); for (const m of [plas, warm, cell]) m.map.offset.y = -FY / H
    const glass = c.glow(new T.MeshStandardMaterial({ color: 0x8fa7a0, transparent: true, opacity: .3, roughness: .07, metalness: .2, emissive: 0xffc070, depthWrite: false }), 0, .5)
    const X = { cream, brickD, stone, conc, concD, siding, trim, ochre, sash, tin, tinG, glass, up, U, roof, V, A, N }

    // ------------------------------------------------------------------ floors, with a gap for the pit
    const around = (x0, z0, x1, z1, put) => { put(x0, z0, PIT.x0, z1); put(PIT.x1, z0, x1, z1); put(PIT.x0, z0, PIT.x1, PIT.z0); put(PIT.x0, PIT.z1, PIT.x1, z1) }
    X.around = around
    around(-3, -10.36, 13.36, 8.36, (a, b, p, q) => { box(p - a, FY, q - b, (a + p) / 2, 0, (b + q) / 2, concD, R, false); floor(a, b, p, q, FY) })
    floor(-13.36, -10.36, -3, 8.36, FY)
    const fl = (x0, z0, x1, z1, m) => box(x1 - x0, FY, z1 - z0, (x0 + x1) / 2, 0, (z0 + z1) / 2, m, R, false)
    fl(-13.36, 1, -6.5, 8.36, worldMat('lobbyTile', 2.6, { roughness: .42 })); fl(-6.5, 1, -3, 8.36, worldMat('officeTile', 2.6, { roughness: .5 })); fl(-13.36, -5.5, -3, 1, worldMat('floorboards', 1.5, { roughness: .7 })); fl(-13.36, -10.36, -3, -5.5, concD)
    { const { x0, x1, z0, z1, y } = PIT, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, tile = worldMat('concrete', 1.6, { color: 0xc8c8b4 }); c.pit(x0, z0, x1, z1)
      box(x1 - x0, .1, z1 - z0, mx, y - .1, mz, concD); floor(x0, z0 + 2.3, x1, z1, y); for (const [w, d, x, z] of [[.16, z1 - z0 + .3, x0 - .08, mz], [.16, z1 - z0 + .3, x1 + .08, mz], [x1 - x0, .16, mx, z1 + .08], [x1 - x0, .16, mx, z0 - .08]]) box(w, FY - y - .01, d, x, y, z, tile)
      for (const x of [x0 - .1, x1 + .1]) box(.2, .035, z1 - z0 + .4, x, FY, mz, M.mustard); box(x1 - x0, .035, .2, mx, FY, z1 + .1, M.mustard)
      block(x0 - .2, z0, x0, z1, y, FY - .02); block(x1, z0, x1 + .2, z1, y, FY - .02); block(x0, z1, x1, z1 + .2, y, FY - .02)
      const n = 8, r = (FY - y) / n; for (let i = 0; i < n - 1; i++) { const z = z0 + i * .29 + .145, h = FY - (i + 1) * r; box(x1 - x0, h - y, .3, mx, y, z, conc); floor(x0, z - .145, x1, z + .145, h) } floor(x0, z0 + 7 * .29, x1, z0 + 2.32, y)
      for (const s of [-1, 1]) for (const z of [-.4, 2.4]) { box(.03, .1, 1.2, mx + s * .56, y + 1.15, z, M.gun); box(.02, .05, 1.1, mx + s * .54, y + 1.175, z, P.cool, R, false) } box(.4, .16, .3, mx - .3, y, 3.4, M.gun); box(.1, .03, .6, mx + .38, y, 1, A.chrome); cyl(.13, .22, mx + .3, y, 3.35, M.red, R, 12); light(mx, y + 1.3, 1, 0xdfeede, 2.5, 6, 4.5) }

    // ------------------------------------------------------------------ rooms
    room('Front counter', -13, 1, -6.5, 8, FY, 3.2); room('Office', -6.5, 1, -3, 8, FY, 3.2); room('Parts store', -13, -5.5, -7, 1, FY, 3.2); room('Stair hall', -7, -5.5, -3, 1, FY, 3.2); room('Washroom', -13, -10, -10.4, -5.5, FY, 3.2); room('Machine shop', -10.4, -10, -3, -5.5, FY, 3.2)
    room('Inspection pit', PIT.x0, PIT.z0 + 2.3, PIT.x1, PIT.z1, PIT.y, 1.2); room('Service hall', -3, -10, 13, 8, FY, 5.4); room('Back room (Eli)', -13, -10, -7, 1, LY, 2.6); room('Loft store', -7, -10, -3, 1, LY, 2.6)

    // ------------------------------------------------------------------ outer walls
    const D = (k, w = 1, h = 2.12) => ({ c: k, w, h, y: FY }), W = (k, w, h, y) => ({ c: k, w, h, y: y + FY }), split = 3.62
    const bays = BAYS.map(x => ({ c: x, w: BW, h: BH, y: FY }))
    const S = [D(-11.6, 1, 2.2), W(-8.6, 2.7, 1.75, .75), W(-4.8, 1.7, 1.35, 1)], West = [W(4.6, 2.2, 1.5, .95), W(-2.2, 1, .5, 2.3), W(-7.8, .8, .5, 2.2)], North = [W(-11.7, .7, .5, 2.2), D(-8.4), W(-5.2, 1.9, 1.1, 1.3), W(-.4, 2.9, 1.7, 1.6), W(3.7, 2.9, 1.7, 1.6), { c: 7.9, w: 1.7, h: 2.4, y: FY }, W(11.2, 2.2, 1.7, 1.6)], East = [W(5, 2.7, 1.7, 1.6), W(1, 2.7, 1.7, 1.6), W(-3, 2.7, 1.7, 1.6), D(-7.2, 1.05, 2.15)]
    // ground-floor band
    run({ axis: 'x', a0: -13.36, a1: -3, at: 8.2, y: 0, h: LY, t: .32, m: cream, holes: S }); run({ axis: 'x', a0: -3, a1: 13.36, at: 8.2, y: 0, h: split, t: .32, m: cream, holes: bays })
    run({ axis: 'z', a0: -10.04, a1: 8.04, at: -13.2, y: 0, h: LY, t: .32, m: cream, holes: West }); run({ axis: 'z', a0: -10.04, a1: 8.04, at: 13.2, y: 0, h: split, t: .32, m: cream, holes: East })
    run({ axis: 'x', a0: -13.36, a1: -3, at: -10.2, y: 0, h: LY, t: .32, m: cream, holes: North.filter(o => o.c < -3) }); run({ axis: 'x', a0: -3, a1: 13.36, at: -10.2, y: 0, h: split, t: .32, m: cream, holes: North.filter(o => o.c > -3) })
    // hall above the doors
    V.run({ axis: 'x', a0: -3.36, a1: 13.36, at: 8.2, y: split, h: EV - split, t: .32, m: cream }); V.run({ axis: 'x', a0: -3.36, a1: 13.36, at: -10.2, y: split, h: EV - split, t: .32, m: cream }); V.run({ axis: 'z', a0: -10.04, a1: 8.04, at: 13.2, y: split, h: EV - split, t: .32, m: cream })
    // the wall between the wing and the hall
    run({ axis: 'z', a0: -10.04, a1: 8.04, at: -3, y: 0, h: LY, t: .24, m: cream, holes: [{ c: -7.6, w: 2.8, h: 2.65, y: FY }, D(-2.4, 1.1, 2.15), D(2, 1, 2.12), W(5, 2.4, 1.15, 1)] })
    U.run({ axis: 'z', a0: -10.04, a1: 8.04, at: -3, y: LY, h: EV - LY, t: .24, m: cream, holes: [{ c: -4.7, w: 8.6, h: 2.1, y: 0 }] }); V.run({ axis: 'z', a0: -10.36, a1: 1.1, at: -3, y: EV, h: 1.15, t: .24, m: siding })
    // loft walls: painted boards
    const lw = { y: LY, h: 2.55, t: .2, m: siding }, westUp = [{ c: -2.4, w: 1.3, h: 1.2, y: .85 }, { c: -7.2, w: 1.3, h: 1.2, y: .85 }], northUp = [{ c: -10, w: 1.2, h: 1.2, y: .85 }, { c: -5, w: 1.6, h: 1.2, y: .85 }]
    U.run({ ...lw, axis: 'z', a0: -10.3, a1: 1.1, at: -13.2, holes: westUp }); U.run({ ...lw, axis: 'x', a0: -13.3, a1: -3, at: -10.2, holes: northUp }); U.run({ ...lw, axis: 'x', a0: -13.3, a1: -3, at: 1, holes: [{ c: -10, w: 1, h: 2.05, y: 0 }, { c: -5, w: 1.3, h: 1.1, y: .9 }] })
    U.run({ ...lw, axis: 'z', a0: -10, a1: 1, at: -7, t: .14, m: worldMat('ceiling', 1.3), holes: [{ c: -7.4, w: .95, h: 2.05, y: 0 }] })
    for (const [x, z] of [[-13.3, -10.3], [-13.3, 1.1], [-3.05, -10.3]]) box(.2, 2.6, .2, x, LY, z, trim, up)

    // brick detail: plinth, painted band, piers between the bays
    const band = (y, h, m, out) => { for (const [a, b, z] of [[-13.36, -12.15, 8.36], [-11.05, -2.05, 8.36], [1.85, 3.05, 8.36], [6.95, 8.15, 8.36], [12.05, 13.36, 8.36], [-13.36, -8.95, -10.36], [-7.85, 7, -10.36], [8.8, 13.36, -10.36]]) box(b - a, h, out, (a + b) / 2, y, z + Math.sign(z) * out / 2, m); box(out, h, 18.7, -13.36 - out / 2, y, -1, m); box(out, h, 15.6, 13.36 + out / 2, y, 1.1, m); box(out, h, 2.4, 13.36 + out / 2, y, -9.05, m) }
    band(0, .34, stone, .09); band(.34, .42, mat(0x6d2f24, { roughness: .8 }), .012)
    for (const x of [-2.6, 2.45, 7.55, 12.9]) { box(.74, split + 1.35, .22, x, 0, 8.45, cream); box(.86, .5, .32, x, 0, 8.48, stone); box(.86, .14, .32, x, split + 1.35, 8.48, stone); cyl(.13, .95, x, FY, 8.95, M.mustard, R, 14); cyl(.135, .1, x, FY + .5, 8.95, grease(), R, 14); block(x - .37, 8.36, x + .37, 9.08, 0, 1.1) }
    function grease() { return mat(0x24221f) }
    for (const x of BAYS) { box(BW + .1, FY + .006, .42, x, 0, 8.2, conc); box(BW + .24, .3, .4, x, FY + BH, 8.22, ochre); for (const s of [-1, 1]) box(.12, BH, .36, x + s * (BW / 2 + .04), FY, 8.2, sash) }

    // steel windows: small panes, one or two broken
    const win = (axis, k, at, out, w, h, y, o = {}) => { const put = o.on || c, G = (a, b, ww, hh, dd, yy, m, sh = true) => { const X0 = axis === 'x' ? k + a : at + b * out, Z0 = axis === 'x' ? at + b * out : k + a; return axis === 'x' ? put.box(ww, hh, dd, X0, yy, Z0, m, undefined, sh) : put.box(dd, hh, ww, X0, yy, Z0, m, undefined, sh) }
      const nx = o.nx || Math.max(2, Math.round(w / .55)), ny = o.ny || Math.max(2, Math.round(h / .48)); G(0, .22, w + .3, .1, .22, y - .1, o.sill || stone); if (o.head !== 0) G(0, .18, w + .34, .2, .1, y + h, o.sill || stone)
      for (const s of [-1, 1]) { G(s * (w / 2 - .03), .02, .06, h, .1, y, sash); G(0, .02, w, .06, .1, s < 0 ? y : y + h - .06, sash) } for (let i = 1; i < nx; i++) G(-w / 2 + w * i / nx, .02, .03, h, .05, y, sash); for (let j = 1; j < ny; j++) G(0, .02, w, .03, .05, y + h * j / ny, sash)
      const bad = o.broken ? [rnd(nx) | 0, rnd(ny) | 0] : null; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if (bad && bad[0] === i && bad[1] === j) { const b = G(-w / 2 + w * (i + .5) / nx, -.03, w / nx, h / ny, .02, y + h * j / ny, M.card); continue } G(-w / 2 + w * (i + .5) / nx, .02, w / nx - .03, h / ny - .03, .012, y + h * j / ny + .015, glass, false) } }
    for (const o of S) if (o.y > FY) win('x', o.c, 8.2, 1, o.w, o.h, o.y, { nx: o.c < -6 ? 3 : 3, ny: 2 }); for (const o of West) win('z', o.c, -13.2, -1, o.w, o.h, o.y, { broken: o.h > 1 && 0 }); for (const o of North) if (o.y > FY) win('x', o.c, -10.2, -1, o.w, o.h, o.y, { broken: o.w > 2.5 }); for (const o of East) if (o.y > FY) win('z', o.c, 13.2, 1, o.w, o.h, o.y, { broken: o.c === 1 })
    for (const o of westUp) win('z', o.c, -13.2, -1, o.w, o.h, LY + o.y, { on: U, sill: trim }); for (const o of northUp) win('x', o.c, -10.2, -1, o.w, o.h, LY + o.y, { on: U, sill: trim }); win('x', -5, 1, 1, 1.3, 1.1, LY + .9, { on: U, sill: trim }); win('z', 5, -3, 1, 2.4, 1.15, FY + 1, { sill: M.wood, nx: 3, ny: 1, head: 0 })

    // ------------------------------------------------------------------ inner walls
    const wall = (axis, a0, a1, at, m, holes = []) => { run({ axis, a0, a1, at, y: FY, h: H, t: .14, m, holes }); for (const o of holes) if (!o.y) P.frame(axis, o.c, at, FY, o.w, o.h, M.wood, .2) }, d0 = (k, w = .98, h = 2.1) => ({ c: k, w, h, y: 0 })
    wall('x', -13, -3.1, 1, warm, [d0(-7.6), d0(-4.2)]); wall('z', 1, 8, -6.5, warm, [d0(2.2), { c: 5.6, w: 1.6, h: 1.05, y: 1.05 }]); wall('z', -5.5, 1, -7, warm); wall('x', -13, -3.1, -5.5, cell, [d0(-9), d0(-4.2)]); wall('z', -10, -5.5, -10.4, cell, [d0(-6.6, .9)])
    const line = (axis, a0, a1, at, m, holes = []) => run({ axis, a0, a1, at, y: FY, h: H, t: .04, m, holes: holes.map(o => ({ ...o, y: o.y - FY })), solid: false })
    line('x', -13, -6.5, 8.02, warm, S.filter(o => o.c < -6.5)); line('x', -6.5, -3.1, 8.02, warm, S.filter(o => o.c > -6.5)); line('z', 1, 8, -13.02, warm, West.filter(o => o.c > 1)); line('z', -5.5, 1, -13.02, warm, West.filter(o => o.c > -5.5 && o.c < 1)); line('z', -10, -5.5, -13.02, cell, West.filter(o => o.c < -5.5)); line('x', -13, -3.1, -10.02, cell, North.filter(o => o.c < -3)); line('z', 1, 8, -3.14, warm, [D(2, 1, 2.12), W(5, 2.4, 1.15, 1)]); line('z', -5.5, 1, -3.14, warm, [D(-2.4, 1.1, 2.15)])
    // oily green dado round the hall
    const dado = mat(0x4f5f50, { roughness: .7 }); for (const [a, b, z] of [[-3, -2.05, 8.02], [1.85, 3.05, 8.02], [6.95, 8.15, 8.02], [12.05, 13, 8.02], [-3, 7, -10.02], [8.8, 13, -10.02]]) box(b - a, 1.25, .03, (a + b) / 2, FY, z, dado); for (const [a, b, x] of [[-10, -9.05, -2.86], [-6.15, -3, -2.86], [-1.8, 1.45, -2.86], [2.55, 8, -2.86], [-10, -7.78, 13.02], [-6.62, 8, 13.02]]) box(.03, Math.min(1.25, x < 0 && a > 2 ? 1 : 1.25), b - a, x, FY, (a + b) / 2, dado)

    // ------------------------------------------------------------------ doors
    const wood = P.leafWood(), glazed = P.leafWood(mat(0x6d2f24, { roughness: .6 }), true), steel = P.leafSteel(M.green), plain = P.leafSteel(M.gray, false)
    for (const [x, z, axis, hinge, swing, name, make, w = .98, h = 2.1] of [[-11.6, 8.2, 'x', -1, -1, 'Front door', glazed, 1, 2.2], [-7.6, 1, 'x', 1, -1, 'Parts store door', wood], [-4.2, 1, 'x', 1, 1, 'Office back door', wood], [-6.5, 2.2, 'z', -1, 1, 'Office door', P.leafWood(M.wood, true)], [-3, 2, 'z', 1, -1, 'Office door to the hall', P.leafWood(M.wood, true), 1, 2.12], [-3, -2.4, 'z', 1, -1, 'Stair hall door', plain, 1.1, 2.15], [-9, -5.5, 'x', -1, 1, 'Parts store back door', wood], [-4.2, -5.5, 'x', 1, 1, 'Machine shop door', wood], [-10.4, -6.6, 'z', 1, -1, 'Washroom door', wood, .9], [-8.4, -10.2, 'x', -1, 1, 'Shop yard door', steel, 1, 2.12], [13.2, -7.2, 'z', 1, -1, 'Side door', steel, 1.05, 2.15]]) door({ x, z, axis, y: FY, w, h, hinge, swing, name, make })
    for (const s of [-1, 1]) door({ x: 7.9 + s * .425, z: -10.2, y: FY, w: .85, h: 2.4, hinge: s, swing: 1, name: 'Rear doors', make: steel })
    U.door({ x: -7, z: -7.4, axis: 'z', y: LY, w: .95, h: 2.05, hinge: -1, swing: -1, name: 'Back room door', make: plain }); U.door({ x: -10, z: 1, y: LY, w: 1, h: 2.05, hinge: -1, swing: -1, name: 'Loft door to the roof', make: wood })
    // roll-up doors: bay 1 shut, bays 2 and 3 open
    const slat = worldMat('metalGray', 1.4, { color: 0xc4cbb4, metalness: .25, roughness: .6, grime: .5, coat: [0x9aa58c, .8, 1.1] }); const slats = (g, w, h) => { const n = 17; for (let i = 0; i < n; i++) { box(w, h / n - .02, .05, 0, -h + i * h / n + .01, 0, slat, g); box(w, .025, .075, 0, -h + i * h / n, 0, M.gray, g) } box(w, .12, .1, 0, -h, 0, M.mustard, g); for (const s of [-1, 1]) box(.2, .05, .07, s * .5, -h + .5, .05, M.iron, g); if (w > 3) { const p = c.pic(.9, .9, 0, -h * .42, .062, 's', art(192, 192, (k) => { k.fillStyle = 'rgba(226,212,170,.85)'; k.font = 'bold 170px Georgia'; k.textAlign = 'center'; k.fillText('1', 96, 156) }, { transparent: true }), g) } }
    BAYS.forEach((x, i) => { shutter({ x, z: 8.16, y: FY, w: BW - .04, h: BH, open: i > 0, name: `Bay ${i + 1} door`, make: i ? (g, w, h) => slats(g, w * .9999, h) : slats }); const d = cyl(.24, BW + .3, x, 0, 7.82, tinG, R, 18); d.rotation.z = Math.PI / 2; d.position.y = FY + BH + .14; const sg = pic(.72, .72, x + BW / 2 + .56, 3.05, 8.6, 's', signArt(128, 128, [[String(i + 1), .54, .7]], { bg: 0xb87a2a, fg: 0x2b241a, amount: 30 })) })

    // ------------------------------------------------------------------ stair and loft floor
    { const n = 18, r = (LY - FY) / n, t = .27, zS = .1, xm = -6.4; for (let i = 0; i < n; i++) { const z = zS - i * t, y = FY + r * (i + 1); box(1, .05, t + .03, xm, y - .05, z - t / 2, M.old); floor(-6.93, z - t, -5.88, z, y); if (i > 0) block(-6.93, z - t, -5.88, z, FY, y - .2) } for (const x of [-6.9, -5.9]) { const b = box(.06, .28, Math.hypot(n * t, LY - FY), x, 0, 0, M.wood); b.position.set(x, (FY + LY) / 2 - .1, zS - n * t / 2); b.rotation.x = Math.atan2(LY - FY, n * t) } bar([-5.88, FY + .95, zS], [-5.88, LY + .9, zS - n * t], .03, M.wood); for (let i = 0; i <= 9; i++) { const k = i / 9; cyl(.02, .95, -5.88, FY + (LY - FY) * k, zS - n * t * k, M.wood, R, 6) }
      const zT = zS - n * t, lf = (x0, z0, x1, z1) => { box(x1 - x0, .06, z1 - z0, (x0 + x1) / 2, LY - .06, (z0 + z1) / 2, worldMat('floorboards', 1.5, { roughness: .8 }), up); floor(x0, z0, x1, z1, LY) }, ce = worldMat('ceiling', 1.4), cl = (x0, z0, x1, z1) => box(x1 - x0, .04, z1 - z0, (x0 + x1) / 2, FY + H, (z0 + z1) / 2, ce, up)
      for (const f of [lf, cl]) { f(-13.1, -10.1, -7, 1.1); f(-7, -10.1, -2.9, zT); f(-5.86, zT, -2.9, 1.1); f(-7, .35, -5.86, 1.1) }
      // rails round the stairwell and along the overlook
      const rail = (a, b) => { for (const y of [.5, 1]) bar([a[0], LY + y, a[1]], [b[0], LY + y, b[1]], .025, M.gun, up); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 1.1)); for (let i = 0; i <= k; i++) cyl(.025, 1, a[0] + (b[0] - a[0]) * i / k, LY, a[1] + (b[1] - a[1]) * i / k, M.gun, up, 8); block(Math.min(a[0], b[0]) - .03, Math.min(a[1], b[1]) - .03, Math.max(a[0], b[0]) + .03, Math.max(a[1], b[1]) + .03, LY, LY + 1.05) }
      rail([-5.8, zT], [-5.8, .4]); rail([-6.95, .4], [-5.8, .4]); rail([-3, -9], [-3, -6.6]); rail([-3, -5], [-3, -.4]); block(-3.05, -6.6, -2.95, -5, LY, LY + 1.05)
      box(.3, .3, 11, -2.98, FY + H + .02, -4.6, M.old, up) // edge beam
      // loading gate in the overlook, with a hoist beam above
      bar([-3, LY + 1, -6.6], [-3, LY + 1, -5], .02, M.mustard, up); bar([-3, LY + .5, -6.6], [-3, LY + .5, -5], .02, M.mustard, up); box(2.6, .2, .14, -2.4, LY + 1.88, -5.8, M.mustard, up); A.chainDrop(-1.5, LY + 1.9, -5.8, .9, true, up) }

    // ------------------------------------------------------------------ roofs
    V.box(10.3, .06, 7.1, -8.2, LY - .1, 4.55, worldMat('ceiling', 1.4)); V.box(10.36, .06, 7.3, -8.18, LY - .06, 4.7, worldMat('roofTar', 5)); floor(-13.3, 1.05, -3.1, 8.36, LY)
    V.run({ axis: 'z', a0: 1.1, a1: 8.36, at: -13.2, y: LY, h: .62, t: .32, m: cream }); V.run({ axis: 'x', a0: -13.04, a1: -3.36, at: 8.2, y: LY, h: .62, t: .32, m: cream, holes: [{ c: -8.4, w: 1.4, h: .62, y: 0 }] }); for (const [w, d, x, z] of [[.44, 7.3, -13.2, 4.75], [4, .44, -11.1, 8.2], [4.2, .44, -5.55, 8.2]]) V.box(w, .1, d, x, LY + .62, z, stone)
    // loft roof: a shed roof falling to the west
    { const x0 = -13.7, x1 = -2.95, y0 = 6.05, y1 = 6.75, L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); const s = V.box(L, .06, 11.9, (x0 + x1) / 2, (y0 + y1) / 2, -4.55, over); s.rotation.z = a; for (const z of [1.05, -10.2]) { const g = new T.Shape(); g.moveTo(-13.3, 6.03); g.lineTo(-3, 6.03); g.lineTo(-3, 6.72); g.lineTo(-13.3, 6.06); const m = new T.Mesh(new T.ExtrudeGeometry(g, { depth: .1, bevelEnabled: false }), siding); m.position.z = z - .05; m.castShadow = true; roof.add(m) } V.box(.09, .2, 11.9, x0, y0 - .12, -4.55, trim); for (const z of [1.38, -10.48]) { const b = V.box(L, .16, .06, (x0 + x1) / 2, (y0 + y1) / 2 - .1, z, trim); b.rotation.z = a } for (let i = 0; i < 9; i++) { const b = V.box(L - .4, .14, .06, (x0 + x1) / 2 + .1, (y0 + y1) / 2 - .16, -9.6 + i * 1.28, M.wood); b.rotation.z = a } block(-13.4, -10.4, -2.9, 1.1, 6.1, 6.9) }
    // curved roof in strips, with two rows of skylights
    { const n = 26, x0 = HX - 8.36, w = 16.72 / n, sky = c.glow(new T.MeshStandardMaterial({ color: 0xc9d3c0, transparent: true, opacity: .55, roughness: .4, emissive: 0xffd9a0, depthWrite: false }), .1, .55)
      const strip = (i, z0, z1, m) => { const a = x0 + i * w, b = a + w, ya = arc(a), yb = arc(b), s = V.box(Math.hypot(w, yb - ya) + .03, .06, z1 - z0, (a + b) / 2, (ya + yb) / 2, (z0 + z1) / 2, m, undefined, m !== sky); s.rotation.z = Math.atan2(yb - ya, w); s.position.y = (ya + yb) / 2 + .03 }
      for (let i = 0; i < n; i++) { const lit = i === 6 || i === 7 || i === 18 || i === 19; if (!lit) strip(i, -10.7, 8.1, over); else { strip(i, -10.7, -6.5, over); strip(i, -6.5, -2.5, sky); strip(i, -2.5, 1, over); strip(i, 1, 5, sky); strip(i, 5, 8.1, over) } }
      for (const z of [-7.8, -4.2, -.6, 3, 6.4]) { for (let i = 0; i < 16; i++) { const a = x0 + .3 + i * 16.1 / 16, b = a + 16.1 / 16; bar([a, arc(a) - .1, z], [b, arc(b) - .1, z], .06, M.wood, roof, 4) } V.box(16.2, .2, .13, HX, EV - .02, z, M.wood); for (let i = 1; i < 10; i++) { const a = x0 + i * 1.672, b = a + (i < 5 ? 1.672 : -1.672); bar([a, EV + .1, z], [a, arc(a) - .1, z], .035, M.wood, roof, 4); if (i !== 5) bar([a, EV + .1, z], [b, arc(b) - .1, z], .03, M.wood, roof, 4) } }
      for (let i = 1; i < 12; i++) { const a = x0 + i * 16.72 / 12; V.box(.07, .1, 18.6, a, arc(a) - .08, -1.2, M.wood) }
      // three turbine vents on the ridge
      for (const z of [-7.6, -.8, 6]) { cyl(.24, .5, HX, 8.15, z, tinG, roof, 14); const v = new T.Group(); v.userData.dynamic = true; v.position.set(HX, 8.8, z); roof.add(v); for (let i = 0; i < 12; i++) { const b = box(.12, .34, .02, 0, 0, 0, M.steel, v); b.position.set(Math.cos(i * .524) * .26, 0, Math.sin(i * .524) * .26); b.rotation.y = -i * .524 + .7 } cyl(.3, .05, 0, .17, 0, M.steel, v, 16, .12); cyl(.28, .04, 0, -.2, 0, M.steel, v, 16); c.tick(t => { v.rotation.y = t * 1.6 + z }) }
      // arched end walls. The front stands above the roof
      const arch = (lift, z, d, m) => { const s = new T.Shape(); s.moveTo(-3.36, EV); s.lineTo(13.36, EV); for (let i = 0; i <= 40; i++) { const x = 13.36 - 16.72 * i / 40; s.lineTo(x, arc(x) + lift) } s.closePath(); const g = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), m); g.position.z = z; g.castShadow = g.receiveShadow = true; roof.add(g) }
      arch(.62, 8.04, .32, worldMat('brick', 1.76, { grime: .8, coat: [0xdccfab, 1.5, 2.6] })); arch(-.04, -10.36, .32, cream); block(-3.4, 8, 13.4, 8.4, EV, 9)
      for (let i = 0; i < 30; i++) { const a = -3.4 + 16.8 * i / 30, b = a + .56, cl = v => Math.max(-3.36, Math.min(13.36, v)), ya = arc(cl(a)) + .62, yb = arc(cl(b)) + .62; const k = V.box(Math.hypot(.56, yb - ya) + .03, .16, .5, (a + b) / 2, (ya + yb) / 2, 8.2, stone); k.rotation.z = Math.atan2(yb - ya, .56); k.position.y = (ya + yb) / 2 + .06; const k2 = V.box(Math.hypot(.56, yb - ya) + .03, .09, .1, (a + b) / 2, 0, 8.4, ochre); k2.rotation.z = k.rotation.z; k2.position.y = (ya + yb) / 2 - .14 }
      for (const s of [-1, 1]) { V.box(.6, .95, .55, HX + s * 8.2, EV - .25, 8.24, cream); V.box(.74, .16, .68, HX + s * 8.2, EV + .7, 8.24, stone) } }
    // painted front sign, faded into the brick
    pic(12.6, 2.36, HX, 6.84, 8.375, 's', art(2048, 384, (g, w, h) => { const line = (t, r, y, px, color, sh) => { g.font = `bold ${px}px Georgia,serif`; g.textAlign = 'center'; const n = t.length, wd = [...t].map(k => g.measureText(k).width + px * .07), tot = wd.reduce((a, b) => a + b, 0); let x = w / 2 - tot / 2; [...t].forEach((k, i) => { const cx = x + wd[i] / 2, u = (cx - w / 2) / (w / 2); g.save(); g.translate(cx, y + u * u * r); g.rotate(Math.atan(2 * u * r / (w / 2))); if (sh) { g.fillStyle = sh; g.fillText(k, 7, 7) } g.fillStyle = color; g.fillText(k, 0, 0); g.restore(); x += wd[i] }) }; line('MOSS MOTOR CO.', 74, 196, 190, '#7c3226', 'rgba(40,28,18,.75)'); line('SERVICE  ·  REPAIRS  ·  TOWING', 46, 322, 82, '#3f4f3f'); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(0,0,0,${rnd(.15, .75)})`; g.fillRect(rnd(w), rnd(h), rnd(2, 18), rnd(1, 5)) } }, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), roof)
    { const z = 8.42; for (const x of [.6, 5, 9.4]) { const y = x === 5 ? 8.62 : 8.15; bar([x, y, z], [x, y + .28, z + .9], .025, M.gun, roof); cyl(.24, .14, x, y + .16, z + .95, M.gun, roof, 16, .08); cyl(.17, .02, x, y + .15, z + .95, P.amber, roof, 14).castShadow = false; light(x, y - .1, z + 1.3, 0xffb35c, 0, 9, 6, roof) } }

    // ------------------------------------------------------------------ lights
    const COOL = 0xdcebdc, WARM = 0xffb168
    for (const x of BAYS) for (const z of [4.6, -1.8]) { bar([x, EV - .1, z], [x, 4.6, z], .008, M.black, roof, 4); P.shade(x, 4.75, z, .25, roof, .36) } P.tube(4, 4.4, -8.6, 'x', 2.4, roof); P.tube(9, 4.4, -8.6, 'x', 2.4, roof)
    P.tube(-10, FY + H - .01, 5, 'x', 1.5, up); P.shade(-4.8, FY + H, 4.8, .5, up, .28); P.tube(-10, FY + H - .01, -2.2, 'z', 1.5, up); P.bulb(-4.4, FY + H, -1.2, .3, up); P.tube(-6.6, FY + H - .01, -7.8, 'x', 1.5, up); P.bulb(-11.7, FY + H, -7.8, .3, up); P.bulb(-4.6, 6.1, -7.4, .5, roof); P.bulb(-9.6, 6.05, -3.6, .7, roof); P.ceilingFan(-8.6, FY + H, 4.6, up, 1.7)
    for (const [x, z] of [[-.1, 1.4], [5, 1.4], [10.1, 1.4]]) light(x, 3.9, z, 0xffdba8, 7, 17, 12); light(3, 3.6, -7.4, COOL, 5, 10, 9); light(10, 3.6, -7.4, COOL, 5, 10, 9); light(-9.8, 2.8, 4.8, 0xffe0b0, 5, 10, 8.5); light(-4.8, 2.4, 4.6, WARM, 4, 9, 6.5); light(-10, 2.8, -2.2, COOL, 4, 7, 7.5); light(-4.5, 2.7, -1.8, WARM, 3, 6, 6); light(-6.6, 2.8, -7.8, COOL, 5, 9, 7.5); light(-11.7, 2.6, -7.8, WARM, 2.5, 5, 4.5); light(-4.8, 5.3, -5.5, WARM, 3, 8, 8); light(-10, 5, -3.8, WARM, 3, 8, 7.5)

    inside(c, P, X); outside(c, P, X)

    // ------------------------------------------------------------------ level plan
    for (const [k, x, z, t, y = FY] of [['way', -11.6, 9.2, 'Front door'], ['way', 5, 9.6, 'Bay 2, open'], ['way', 10.1, 9.6, 'Bay 3, open'], ['way', 14, -7.2, 'Side door'], ['way', 7.9, -11.2, 'Rear doors'], ['way', -8.4, -11.2, 'Shop yard door'], ['way', -10, 2, 'Loft door', LY], ['view', -3.6, -4, 'Overlook the hall', LY], ['view', -8.4, 11.5, 'Canopy roof over the street', LY], ['cover', 5, 1, 'Inspection pit', PIT.y], ['cover', 1.9, -5, 'Engines and tool chests'], ['cover', 12, 3.4, 'Tires'], ['cover', -8.8, 3.4, 'Parts counter'], ['cover', -8.5, 12.6, 'Fuel pumps: they can burn', 0], ['cover', 1, -18.5, 'Stacked scrap cars', 0], ['goal', -11.6, -7.6, 'Eli and the envelope', LY], ['goal', -4.6, 7, 'Job slips and phone log'], ['goal', 2.4, -9.2, 'Stopped clock'], ['goal', 10.1, 0, 'Where the tow truck should be'], ['risk', 8.4, -8.4, 'The mechanic sees all three bays'], ['risk', -10.4, 4.6, 'Customers at the counter'], ['risk', 11, -27.4, "The runner's gate to the alley", 0], ['risk', -8, -30, 'The diner cook looks out here', 0]]) c.mark(k, x, y, z, t)
  },
}
