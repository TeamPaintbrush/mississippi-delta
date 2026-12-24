// The constable's post, Town at the Water: this town's sheriff's sub station, with the little church across the road. Build sheet: ./README.md
// This file is the post. church.js is the church, outside.js the yards, road, graveyard and water, versions.js the three constables.
// x runs west to east, z runs north to south. Water is north (-z). Metres.
import { T, mat } from '../../shared/stage.js'
import { worldMat, art, reseed, rnd } from '../../shared/textures.js'
import { props, signArt } from '../../shared/props.js'
import { nature } from '../../shared/nature.js'
import { buildKit } from '../../shared/build-kit.js'
import { lakeKit } from '../../shared/lake.js'
import { boats } from '../../shared/boats.js'
import { swampKit } from '../../assets/swamp.js'
import { dock } from '../fuel-dock-office/dock-props.js'
import { FY, H, A, B } from './size.js'
import { church } from './church.js'
import { outside } from './outside.js'
import { versions, versionViews } from './versions.js'

export const options = {
  title: "Constable's Post", sub: 'Town at the Water · The only law in town. <a href="./README.md">Build sheet</a>',
  plot: [60.96, 54.86], plotAt: [0, -2], customGround: true, cutHeight: FY + 1.5, upperY: 3.4, shadowRadius: 40, wide: true, fogNear: 60,
  clear: [[-15, -21, 4, 0], [0, 6, 15, 26], [4, -13, 19, 0], [12, 7, 29, 26]],
  cam: [-24, 13, 24], look: [0, 1.4, -1], spawn: [-3, 3, 20], zone: { x0: -16, x1: 4, z0: -20, z1: 0 },
  views: [
    ['Both sides of the road', [[-24, 13, 24], [0, 1.4, -1]]], ['The post', [[-12.5, 2.3, 3.4], [-5.2, 1.9, -7]]], ['The church', [[-2, 2.2, .6], [7.4, 4, 14]]], ['Graveyard', [[27.5, 3.4, 26], [14, .8, 12]]], ['From the water', [[-13, 4.4, -33], [-3, 1, -14]]],
    ['Inside the post', [[-3.1, 2.6, -7.2], [-8, 1.3, -11.2]]], ['Inside the church', [[6.5, 5.3, 13.4], [7.6, 1.2, 22]]], ['Bell tower', [[-1, 10.6, 4], [7.2, 6.8, 11]]], ['Roofs off', [[-13, 17, 8], [-1, 0, 0]], { hide: ['r'] }], ['Floor plan', [[-1, 42, 2], [-1, 0, 1.9]], { cut: true }], ...versionViews],
  facts: [['Post', '36 x 26 ft, one room, with a 26 x 13 ft lean-to'], ['Church', '28 x 39 ft, with a 40 ft tower'], ['Bell floor', '20 ft up'], ['Rooms you can enter', '10'], ['Ways into the post', 'Front door and back door'], ['Fight', 'None. A talk, and a choice'], ['Versions', '3: honest, bought or scared'], ['Plot', '200 x 180 ft'], ['Parking', '4 spaces']],
  parts: ['White clapboard post on brick piers, faded star on the door', 'Counter, radio desk, report desk, one barred cell, map with pins', 'Lean-to: the constable\'s bedroom, and a locker room with ammunition and first aid', 'Three versions of the room, each with its own evidence', 'Church with pews, vestry, choir loft and a bell tower you can climb', 'A truck that never moves', 'Raised graves, iron fence', 'Dock with the county skiff'],
  checklist: [['Post, church and yards built', true], ['Rooms furnished', true], ['Three versions of the constable', true], ['Doors, stairs, loft and bell tower can be walked', true], ['Day, dusk and night lighting', true], ['The talk and the choice', false], ['Save, resupply and booking', false], ['Bell that rings, sound', false], ['Mission script', false], ['Placed in the town', false]],
  async build(c) {
    reseed(8231)
    const { box, cyl, pic, room, floor, block, light } = c, P = props(c), M = P.M, N = nature(c), K = buildKit(c, P), L = lakeKit(c, P, N), W = swampKit(c, P, N), D = dock(c, P, K), Z = boats(c, P), up = c.layer('u', 'Choir loft and tower'), roof = c.layer('r', 'Roofs and ceilings'), U = c.on(up), V = c.on(roof), PU = props(U); U.P = PU
    const white = worldMat('oldwood', 1.3, { coat: [0xebe6d4, .84, 2.2] }), chapel = worldMat('oldwood', 1.3, { coat: [0xf0ebdc, .88, 2.4] }), trim = worldMat('creamwood', 1.4), tin = worldMat('tinRust', 2.4, { metalness: .3, roughness: .62, side: T.DoubleSide }), plank = worldMat('oldwood', 1.4), boards = worldMat('floorboards', 1.5, { roughness: .8 }), ceil = worldMat('ceiling', 1.4), brick = worldMat('brick', 1.76, { grime: .8 }), pl = (n, y, h) => { const m = worldMat(n, [4, h]).clone(); m.map = m.map.clone(); m.map.offset.y = -y / h; return m }, green = pl('plaster', FY, H), warm = pl('plasterWarm', FY, H)
    const X = { P, M, N, K, L, W, D, Z, U, V, PU, up, roof, white, chapel, trim, tin, plank, boards, ceil, brick, pl }
    const Dr = (k, w = 1, h = 2.12) => ({ c: k, w, h }), Wn = (k, w = 1.2, h = 1.4, y = .85, o) => ({ c: k, w, h, y, win: true, o }), wo = { sill: trim, sash: trim, nx: 2, ny: 2 }
    // piers and floors
    const raise = (a, b, p, q) => { box(p - a, .16, q - b, (a + p) / 2, FY - .2, (b + q) / 2, plank); box(p - a - .3, .04, q - b - .3, (a + p) / 2, FY - .04, (b + q) / 2, boards); floor(a, b, p, q, FY); block(a, b, p, q, 0, FY - .32); for (let x = a + .3; x <= p; x += (p - a - .6) / 4) for (let z = b + .3; z <= q; z += (q - b - .6) / 2) box(.42, FY - .2, .42, x, 0, z, brick) }
    raise(A.x0, A.z0, A.x1, A.z1); raise(B.x0, B.z0, B.x1, B.z1)
    // ---- one room, and the lean-to behind it
    K.shell({ ...A, fy: FY, y: FY, h: H, t: .18, m: white, win: wo, line: { m: green, h: H }, holes: { s: [Wn(-9), Dr(-5.5, 1.1, 2.2), Wn(-2.4)], w: [Wn(-6.55)], e: [Wn(-7.6), Wn(-11.8, .7, .5, 1.95, { bars: 1 })], n: [Dr(-8.4), Dr(-5)] } })
    K.shell({ ...B, fy: FY, y: FY, h: 2.6, t: .14, m: white, win: wo, line: { m: warm, h: 2.6 }, open: { s: true }, holes: { n: [Wn(-9, 1, 1.1, .95), Dr(-4.4)], w: [Wn(-15.4, 1, 1.1, .95)], e: [Wn(-15.4, .7, .6, 1.5, { bars: 1 })] } }); K.wall('z', B.z0 + .14, B.z1, -6.4, FY, 2.55, warm, [{ c: -14.4 }], { t: .1 })
    room('The post', A.x0 + .2, -10, A.x1 - .2, A.z1 - .2, FY, H); room('Cell', -3.6, A.z0 + .2, A.x1 - .2, -10, FY, H); room("Constable's bedroom", B.x0 + .1, B.z0 + .1, -6.4, B.z1, FY, 2.5); room('Locker room', -6.4, B.z0 + .1, B.x1 - .1, B.z1, FY, 2.5)
    for (const [x, z] of [[A.x0, A.z0], [A.x1, A.z0], [A.x0, A.z1], [A.x1, A.z1]]) box(.24, H, .24, x, FY, z, trim)
    K.roof({ ...A, y: FY + H, rise: 2.3, over: .5, end: .5, axis: 'x', m: tin, gable: white, trusses: 0, to: V }); V.box(10.7, .04, 7.7, -5.5, FY + H - .04, -9.5, ceil); { const r = V.box(8.8, .06, 4.8, -7, 0, -15.6, tin); r.position.y = FY + 2.86; r.rotation.x = -.12; V.box(7.8, .04, 3.8, -7, FY + 2.52, -15.5, ceil) } V.box(.7, 1.9, .7, -10, FY + H + .6, -11.4, brick)
    // porch
    K.deck(A.x0, A.z1, A.x1, -3, FY, plank); block(A.x0, A.z1, A.x1, -3.05, 0, FY - .32); for (const x of [-10.8, -7, -4, -.2]) { cyl(.07, 2.55, x, FY, -3.15, trim, undefined, 10); box(.3, FY - .1, .3, x, 0, -3.3, brick) } { const r = V.box(12, .06, 3.2, -5.5, 0, -4.2, tin); r.position.y = FY + 2.8; r.rotation.x = .13 } for (const [a, b] of [[-10.8, -6.5], [-4.5, -.2]]) K.rail([a, -3.1], [b, -3.1], FY, { wood: true, m: trim, h: .9 }); for (const x of [-10.9, -.1]) K.rail([x, -5.4], [x, -3.1], FY, { wood: true, m: trim, h: .9 }); K.stair({ x: -5.5, z: -2.12, dir: 'n', y0: 0, y1: FY, w: 1.9, run: .29 }); K.stair({ x: -4.4, z: B.z0 - .88, dir: 's', y0: 0, y1: FY, w: 1.2, run: .29 })
    V.box(3.6, .62, .06, -5.5, FY + 2.02, -3.02, trim); V.pic(3.5, .54, -5.5, FY + 2.33, -2.98, 's', signArt(900, 140, [['CONSTABLE', .54, .72]], { bg: 0xe6e0cc, fg: 0x3a4a44, amount: 260 }))
    // ---- doors: a star worn almost off the front one
    const star = art(200, 200, g => { g.clearRect(0, 0, 200, 200); g.fillStyle = 'rgba(214,186,110,.85)'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 38 : 92, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(100 + Math.cos(a) * r, 100 + Math.sin(a) * r) } g.fill(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 420; i++) { g.globalAlpha = rnd(.3, 1); g.fillRect(rnd(200), rnd(200), rnd(2, 16), rnd(1, 5)) } }, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), front = P.leafWood(mat(0x3f5a52, { roughness: .6 })), wd = P.leafWood()
    K.doors([[-5.5, A.z1 - .09, 'x', -1, -1, 'Front door', (g, w, h) => { front(g, w, h); pic(.5, .5, 0, 1.55, .04, 's', star, g) }, 1.08, 2.18], [-8.4, A.z0 + .09, 'x', -1, 1, 'Bedroom door', wd], [-5, A.z0 + .09, 'x', 1, 1, 'Locker room door', wd], [-6.4, -14.4, 'z', 1, -1, 'Bedroom side door', wd], [-4.4, B.z0 + .07, 'x', 1, 1, 'Back door', P.leafWood(M.old)]], FY)
    // ---- the cell
    P.bars('x', -3.6, A.x1 - .2, -10, FY, H - .06, []); P.bars('z', A.z0 + .2, -10, -3.6, FY, H - .06, [[-11, .95]]); c.door({ x: -3.6, z: -11, axis: 'z', y: FY, w: .93, h: 2.1, hinge: 1, swing: -1, name: 'Cell door', make: P.leafBars }); P.bunk(-1.25, FY, -12.8, 0, false); P.toilet(-.55, FY, -10.55, 3); for (let i = 0; i < 14; i++) box(.012, .14, .01, -2.9 + i * .07 + (i / 5 | 0) * .06, FY + 1.3, A.z0 + .215, M.black, undefined, false)
    // ---- the room: counter, radio desk, report desk, stove, map
    const y = FY; { const g = P.G(-8.5, y, -7.5); box(3.4, 1, .5, 0, 0, 0, M.wood, g); box(3.6, .05, .7, 0, 1, 0, plank, g); P.papers(g, -.8, 1.05, 0, 4); cyl(.05, .05, .4, 1.05, .1, M.brass, g, 14, .02); P.solid(-8.5, y, -7.5, 0, 3.5, .6, 1.05) }
    { const g = P.desk(-9.9, y, -12.5, 0, { w: 1.7, items: [['mug', .5, .1], ['papers', .3, 0]] }); D.radio(g, -.4, .75, -.05) } P.chair(-9.9, y, -11.6, 2); P.desk(-6.2, y, -10.6, 1, { w: 1.5, items: [['typewriter', -.1, 0], ['deskLamp', .55, .1], ['phone', -.55, .1]] }); P.chair(-7.1, y, -10.6, 1); P.woodChair(-5.1, y, -10.4, 3)
    P.cabinet(-6.6, y, -13, 0, 2, 1.32); P.gunRack(-10.75, y, -10.2, 1, 4); P.bench(-1.3, y, -6, 2, 2, M.wood); P.flyers(-.22, y + 2.1, -9.2, 'w', 1.2, .9); P.clock(-6.7, y + 2.5, -13.26, 's'); P.trash(-5.4, y, -11.6); P.cooler(-.55, y, -8.9, 3); P.plant(-10.5, y, -6, .7)
    { const g = P.G(-3.9, y, -6.4); cyl(.34, .9, 0, .12, 0, M.gun, g, 20); cyl(.24, .1, 0, 1.02, 0, M.gun, g, 18, .1); cyl(.08, 1.9, 0, 1.1, 0, M.gun, g, 12); box(.24, .2, .03, 0, .4, -.33, P.amber, g, false); P.solid(-3.9, y, -6.4, 0, .75, .75, 1.1) } P.framed(.5, .62, -3.3, y + 2.3, -5.72, 'n', g => { g.fillStyle = '#cfc4a4'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#5a4c3c'; g.beginPath(); g.arc(128, 118, 46, 0, 7); g.fill(); g.fillRect(60, 170, 136, 150); g.fillStyle = '#3b3128'; g.fillRect(66, 66, 124, 18) })
    P.countyMap(-10.78, y + 2.35, -8.1, 'e', 1.5, 1.1)
    // ---- bedroom and locker room
    P.bunk(-9.9, y, -16.8, 0, false); P.cabinet(-7, y, -16.9, 0, 1, .9, M.wood); P.books(-10.7, y, -14.3, 1, 1, 1.6); P.woodChair(-7.2, y, -15.6, 3); for (let i = 0; i < 4; i++) box(.05, .8, .28, -6.5, y + 1, -15.6 + i * .3 - .7, i % 2 ? M.cloth : M.blue); box(1.9, .015, 1.2, -8.7, y, -15.4, mat(0x7a3f34), undefined, false)
    P.locker(-3.45, y, -14.6, 3, 4, M.green); P.shelf(-6.05, y, -16.1, 1, 1.6, 2, .45, 5); { const g = P.G(-3.18, y + 1.4, -16.4); box(.12, .5, .45, 0, 0, 0, M.cream, g); box(.01, .24, .07, -.066, .13, 0, M.red, g); box(.01, .07, .24, -.066, .215, 0, M.red, g) }
    // ---- light
    const F = 0xffb168; P.shade(-7, y + H - .06, -8.8, .5, roof, .3); light(-7, 2.9, -8.8, F, 5, 12, 9); P.bulb(-1.8, y + H - .06, -11.6, .3, roof); light(-1.8, 2.9, -11.6, F, 2, 5, 5); P.bulb(-8.7, y + 2.5, -15.5, .3, roof); light(-8.7, 2.5, -15.5, F, 3, 7, 5); P.bulb(-4.7, y + 2.5, -15.5, .3, roof); light(-4.7, 2.5, -15.5, F, 3, 7, 5); P.bulb(-5.5, y + 2.75, -4.2, .15, roof); light(-5.5, 2.6, -3.8, 0xffb35c, 0, 18, 10)
    church(c, X); outside(c, X); versions(c, X)
    for (const [k, x, z, t, yy = 0] of [['way', -5.5, -1.4, 'Front steps'], ['way', -4.4, -19, 'Back steps'], ['way', 7.25, 7.6, 'Church door'], ['way', -1, -28, 'County dock', .4], ['view', 8, 10.6, 'Bell floor: the road both ways, and the dock', 6.2], ['view', 7.25, 13.4, 'Choir loft', 3.4], ['goal', -10.2, -8.1, 'Map with pins', FY], ['goal', -9.6, -11.4, 'Radio log: who called, and when', FY], ['goal', -4.4, -14.8, 'Lockers: the count shows what is missing', FY], ['risk', -6.8, -9.4, 'The constable. Honest, bought or scared', FY], ['risk', 5, 22, 'The preacher hears a lot from the vestry', FY], ['cover', 20, 12, 'Raised graves']]) c.mark(k, x, yy, z, t)
  },
}
