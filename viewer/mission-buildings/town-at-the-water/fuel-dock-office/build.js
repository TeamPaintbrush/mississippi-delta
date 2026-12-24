// Fuel dock office, Town at the Water. Mission 1 of 5 (investigation, then a short chase).
// Build sheet: ./README.md. Units are metres; the panel shows feet.
import { T, mat, PAL, FT } from '../../shared/stage.js'

function plankTex(base = '#9b7c55', line = '#5b4528') {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')
  g.fillStyle = base; g.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${.03 + Math.random() * .07})`; g.fillRect(0, i * 16, 128, 16); g.fillStyle = line; g.fillRect(0, i * 16, 128, 1.5); g.fillStyle = 'rgba(60,40,20,.5)'; g.fillRect((i * 37) % 128, i * 16, 1.5, 16) }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t
}
function signTex(lines, bg = '#2f4a52', fg = '#f1e6bd') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d')
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112)
  g.fillStyle = fg; g.textAlign = 'center'; g.font = 'bold 54px Georgia,serif'; g.fillText(lines[0], 256, 62); g.font = 'italic 34px Georgia,serif'; g.fillText(lines[1], 256, 104)
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t
}

export const options = {
  title: 'Fuel dock office',
  sub: 'Town at the Water · mission 1 of 5 · Black Bayou Reapers. Rough draft',
  plot: [124, 124],                         // 407 x 407 ft plot from the planning map
  land: { x0: -120, z0: -62, x1: 120, z1: 8 },
  water: true,
  cam: [24, 11, 30], look: [0, 2, 6], spawn: [0, 6, 0],
  zone: { x0: -14, x1: 12, z0: -14, z1: 26, cam: [-24, 15, 34] },
  views: [
    ['Front', [[22, 8, 24], [0, 2, 0]]],
    ['From the water', [[-12, 5, 62], [0, 1.5, 14]]],
    ['Top down', [[.1, 78, 8], [0, 0, 8]]],
    ['Inside (roof off)', [[6, 8.5, 0.5], [0, 1.4, -6]], { hide: ['r'] }],
  ],
  facts: [['Office', '26 x 20 ft'], ['Floor height', '4 ft above the ground'], ['Dock', '105 ft long, 13 ft wide'], ['Dock head', '52 x 13 ft'], ['Rooms', '2 (counter room, back room)'], ['Doors / windows', '2 / 5'], ['Plot', '407 x 407 ft']],
  parts: ['Raised office on piers: counter room and back room, door between', 'Front deck, steps, tin awning with painted sign', 'Gable tin roof (toggle with R)', 'Counter, cash tin, notice board, desk, day book, safe, stove, shelf', 'Long fuel dock on pilings with a T-head and a side finger', 'Two fuel pumps, hose reel, drums, tank, bait cooler, bench, crates', 'Skiff tied to the finger', 'Bank reeds, cypress trees, two lamps'],
  checklist: [['Massing and footprint', true], ['Walls, doors, windows, roof', true], ['Both rooms furnished (first pass)', true], ['Dock, pumps and skiff', true], ['Walk mode with collision and camera-lock zone', true], ['Night lamps', true], ['Hand-painted textures (only planks and sign so far)', false], ['Interior clutter pass (papers, tools, trash)', false], ['Door that opens', false], ['High-water marks and weathering decals', false], ['People, audio, mission script', false], ['Lock-zone camera tuned with the mission', false]],
  async build(c) {
    const { box, cyl, wall, gable, lamp, floor, block, reg, root } = c
    const plank = mat(0xffffff, { map: plankTex() }), plankDk = mat(0xffffff, { map: plankTex('#6e5a3d', '#35281a') })
    const siding = mat(PAL.white), sidingB = mat(PAL.yellow), trim = mat(0xf4efe0), tin = mat(PAL.tin, { metalness: .35, roughness: .55 }), rustTin = mat(PAL.rust, { metalness: .3, roughness: .65 })
    const FY = 1.2, WH = 3.0, X0 = -4, X1 = 4, Z0 = -9, Z1 = -3, TH = .12

    // ground by the bank: packed dirt apron
    box(30, .04, 26, 0, 0, -6, mat(PAL.dirt), root, false)
    // office floor, piers, deck, steps
    box(8.4, .22, 6.4, 0, FY - .22, -6, plank); floor(X0 - .2, Z0 - .2, X1 + .2, Z1 + .2, FY)
    box(8.4, .22, 2.4, 0, FY - .22, -1.8, plank); floor(X0 - .2, Z1 + .2, X1 + .2, -.6, FY)
    for (const x of [-3.8, 0, 3.8]) for (const z of [-8.8, -6, -3.2, -.8]) { const pier = cyl(.16, FY - .2, x, 0, z, PAL.wood, root, 8); pier.castShadow = true }
    box(3, .16, .7, 0, .62, -.35, plankDk); floor(-1.5, -.7, 1.5, 0, .8)
    box(3, .16, .7, 0, .22, .3, plankDk); floor(-1.5, 0, 1.5, .65, .4)
    block(-4.3, -.7, -4.1, -.5, FY, FY + 1); block(4.1, -.7, 4.3, -.5, FY, FY + 1) // deck rail posts (rails are the blocks)
    for (const x of [-4.2, 4.2]) cyl(.05, 1, x, FY, -.6, PAL.white, root, 6)
    // rails on the deck sides and front ends
    for (const sx of [-1, 1]) box(.06, .08, 2.2, sx * 4.2, FY + .95, -1.8, trim)
    box(2.7, .08, .06, -2.9, FY + .95, -.6, trim); box(2.7, .08, .06, 2.9, FY + .95, -.6, trim)
    block(-4.2, -3, -4.15, -.6, FY, FY + 1); block(4.15, -3, 4.2, -.6, FY, FY + 1); block(-4.2, -.65, -1.5, -.55, FY, FY + 1); block(1.5, -.65, 4.2, -.55, FY, FY + 1)

    // walls (front, back, left, right, partition)
    wall('x', X0, X1, Z1, FY, WH, TH, siding, [{ at: .8, w: 1.4, h: 1.1, y: 1 }, { at: 3.2, w: 1.4, h: 1.1, y: 1 }, { at: 5.5, w: 1, h: 2.1 }])
    wall('x', X0, X1, Z0, FY, WH, TH, siding, [{ at: 3.2, w: 1.4, h: 1.1, y: 1 }])
    wall('z', Z0, Z1, X0, FY, WH, TH, sidingB, [{ at: 3.8, w: 1.2, h: 1.1, y: 1 }])
    wall('z', Z0, Z1, X1, FY, WH, TH, sidingB, [{ at: 1.2, w: 1.0, h: 1.1, y: 1 }])
    wall('x', X0, X1, -6, FY, WH, .1, mat(PAL.yellow), [{ at: 1, w: 1, h: 2.1 }])
    // window frames and a wide sill so they read from outside
    for (const [x, z, w, rotY] of [[-2.9, Z1, 1.4, 0], [-.1, Z1, 1.4, 0], [-.1, Z0, 1.4, 0]]) { box(w + .16, .06, .2, x, FY + 1, z, trim); box(w + .16, .06, .2, x, FY + 2.1, z, trim) }
    // roof (toggle R): gable tin + porch awning
    const roof = new T.Group(); root.add(roof); reg('r', 'Roof', roof, true)
    gable(X0, Z0, X1, Z1, FY + WH, 1.5, .55, tin, roof)
    box(8.8, .05, .12, 0, FY + WH + 1.5, -6, rustTin, roof)
    const awn = new T.Mesh(new T.BoxGeometry(8.6, .07, 2.4), rustTin); awn.position.set(0, FY + WH + .1, -1.7); awn.rotation.x = .12; awn.castShadow = true; roof.add(awn)
    for (const x of [-4.1, 4.1]) cyl(.06, WH + .1, x, FY, -.5, PAL.white, roof, 6)
    const sign = new T.Mesh(new T.PlaneGeometry(4, 1), new T.MeshBasicMaterial({ map: signTex(['FUEL · ICE · BAIT', 'open at first light']) })); sign.position.set(0, FY + WH + .45, -.4); sign.rotation.x = -.05; roof.add(sign)
    box(4.1, 1.1, .05, 0, FY + WH - .05, -.43, mat(PAL.dark), roof, false)

    // inside, counter room (z -6..-3)
    box(4, 1.05, .5, -1.4, FY, -4.5, mat(PAL.wood)); block(-3.4, -4.75, .6, -4.25, FY, FY + 1.05)
    box(4.1, .06, .62, -1.4, FY + 1.05, -4.5, plank); box(.3, .12, .2, -2.8, FY + 1.11, -4.5, mat(PAL.rust)) // cash tin
    box(.5, .02, .35, -.6, FY + 1.11, -4.45, mat(0xf3ecd2)) // receipt pad
    box(1.1, .7, .03, -3.9, FY + 1.5, -4.3, mat(0x7b6a4a)); box(.9, .5, .02, -3.88, FY + 1.6, -4.28, mat(0xf0e7c8)) // notice board
    box(.4, 1.4, .4, 3.5, FY, -3.5, mat(PAL.black)); cyl(.05, .6, 3.5, FY + 1.4, -3.5, PAL.black, root, 6) // stove + pipe
    block(3.3, -3.7, 3.7, -3.3, FY, FY + 1.4)
    // back room (z -9..-6)
    box(2, .08, .9, -2.6, FY + .72, -8.35, mat(PAL.wood)); for (const x of [-3.4, -1.8]) for (const z of [-8.7, -8]) box(.08, .72, .08, x, FY, z, mat(PAL.wood))
    block(-3.6, -8.8, -1.6, -7.9, FY, FY + .8)
    box(.5, .04, .36, -2.6, FY + .8, -8.3, mat(PAL.red)); box(.3, .02, .22, -2.0, FY + .8, -8.4, mat(0xf3ecd2)) // the day book
    box(.5, .5, .5, -1.0, FY, -7.5, mat(PAL.wood)) // chair
    box(.9, .9, .8, 3.3, FY, -8.4, mat(PAL.steel)); block(2.85, -8.8, 3.75, -8, FY, FY + .9) // safe
    box(2.4, .05, .35, 1.2, FY + 1.5, -8.8, mat(PAL.wood)); box(2.4, .05, .35, 1.2, FY + 1.05, -8.8, mat(PAL.wood)) // shelf
    for (let i = 0; i < 6; i++) box(.22, .3, .22, .2 + i * .38, FY + 1.55, -8.8, mat([PAL.red, PAL.blue, 0xd2c27a][i % 3]))

    // dock: walkway, pumps, head, finger
    const DY = .6
    const dock = (x0, z0, x1, z1) => { box(x1 - x0, .18, z1 - z0, (x0 + x1) / 2, DY - .18, (z0 + z1) / 2, plank); floor(x0, z0, x1, z1, DY) }
    box(4, .15, 1, 0, .18, 1.5, plankDk); floor(-2, 1, 2, 2, .3)
    dock(-2, 2, 2, 31); dock(-8, 31, 8, 34); dock(2, 15.5, 9, 18.5)
    for (let z = 3; z <= 33; z += 3) for (const x of [-2, 2]) cyl(.17, 2.9, x, -1.6, z, PAL.wood, root, 8)
    for (const x of [-8, 8]) for (const z of [31, 34]) cyl(.17, 2.9, x, -1.6, z, PAL.wood, root, 8)
    for (const z of [16, 18.4]) cyl(.17, 2.9, 9, -1.6, z, PAL.wood, root, 8)
    for (const z of [6, 12, 25]) for (const x of [-1.9, 1.9]) { cyl(.1, .5, x, DY, z, PAL.dark, root, 8) } // bollards
    // dock rails along the walkway
    for (const x of [-1.95, 1.95]) { box(.06, .06, 12, x, DY + .95, 8, trim); box(.06, .06, 11, x, DY + .95, 23, trim) }
    // fuel pumps on the walkway
    for (const [x, z, col] of [[-1.1, 14, PAL.red], [-1.1, 22, PAL.blue]]) { box(.7, 1.6, .45, x, DY, z, mat(col)); box(.5, .3, .02, x, DY + 1.0, z + .24, mat(0xf3ecd2)); cyl(.03, 1.3, x + .55, DY + .1, z + .1, PAL.black, root, 6); block(x - .35, z - .23, x + .35, z + .23, DY, DY + 1.6) }
    // hose reel, drums, bait cooler, bench, crates on the dock and apron
    cyl(.4, .22, 1.2, DY, 11, PAL.dark, root, 14); block(.8, 10.6, 1.6, 11.4, DY, DY + .6)
    for (const [x, z, col] of [[-3, 1.8, PAL.rust], [-3.7, 2.6, PAL.blue], [-3.2, 3.5, PAL.red], [6, -1, PAL.blue], [6.8, -1.5, PAL.rust]]) { cyl(.3, .85, x, 0, z, col, root, 12); block(x - .3, z - .3, x + .3, z + .3, 0, .85) }
    box(1.1, .6, .6, 5.8, DY, 17, mat(0xdde6e6)); block(5.2, 16.65, 6.4, 17.35, DY, DY + .6) // bait cooler
    box(1.8, .08, .4, -5.5, .45, -1.2, plank); box(.08, .45, .4, -6.3, 0, -1.2, PAL.wood); box(.08, .45, .4, -4.7, 0, -1.2, PAL.wood); block(-6.4, -1.4, -4.6, -1, 0, .9) // bench
    for (const [x, z] of [[6.5, -4], [7.4, -4.6], [6.8, -5.2]]) { box(.7, .5, .6, x, 0, z, plank); block(x - .35, z - .3, x + .35, z + .3, 0, .5) }
    cyl(1.4, 2.6, 9.5, 0, -9, 0x6f726c, root, 18) ; { const t = cyl(1.4, 2.6, 9.5, 0, -9, 0x6f726c, root, 18); t.rotation.z = Math.PI / 2; t.position.y = 1.7 }
    block(8, -10.5, 11, -7.5, 0, 3)
    // skiff tied to the finger
    { const sh = new T.Shape(); sh.moveTo(-2.3, -.8); sh.lineTo(1.5, -.8); sh.quadraticCurveTo(2.5, -.6, 3.1, 0); sh.quadraticCurveTo(2.5, .6, 1.5, .8); sh.lineTo(-2.3, .8); sh.closePath()
      const hull = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .6, bevelEnabled: false }), mat(0xcfd6d0, { roughness: .6 })); hull.rotation.x = -Math.PI / 2; hull.position.set(6, -.95, 21.3); hull.rotation.z = 0.05; hull.castShadow = true; root.add(hull)
      box(1.4, .5, 1.1, 5, -.4, 21.3, mat(PAL.dark)); box(.5, .12, 1.4, 6.6, -.35, 21.3, plank); box(.5, .12, 1.4, 4.2, -.35, 21.3, plank) } // outboard + seats
    box(.3, .45, .3, 3.6, -.35, 21.3, mat(PAL.black))
    // lamps (night)
    lamp(-4.3, 0, 1.2); lamp(0, DY, 32.5)
    // bank reeds and cypress
    const reedM = mat(PAL.reed), blade = new T.ConeGeometry(.05, 1.6, 4); const reeds = new T.InstancedMesh(blade, reedM, 900), m4 = new T.Matrix4(); let n = 0
    for (let i = 0; i < 150; i++) { const x = -110 + Math.random() * 220, z = 7.5 + Math.random() * 3.5 - 1; if (Math.abs(x) < 3 && z > 0) continue; for (let k = 0; k < 6; k++) { m4.compose(new T.Vector3(x + Math.random() * .5, -.1 + .8, z + Math.random() * .5), new T.Quaternion().setFromEuler(new T.Euler((Math.random() - .5) * .3, 0, (Math.random() - .5) * .3)), new T.Vector3(1, .7 + Math.random() * .8, 1)); reeds.setMatrixAt(n++, m4) } }
    reeds.count = n; reeds.castShadow = true; root.add(reeds)
    const mossM = mat(0x93a37a)
    for (const [x, z, h] of [[-22, 7, 12], [24, 6, 10], [-38, 3, 14], [40, 2, 11], [-10, -34, 11], [18, -30, 13]]) { cyl(.9, h, x, -1, z, 0x5a4f3d, root, 8, .45); const cr = new T.Mesh(new T.SphereGeometry(5.5, 10, 6), mossM); cr.scale.y = .42; cr.position.set(x, h - .6, z); cr.castShadow = true; root.add(cr) }
  },
}
