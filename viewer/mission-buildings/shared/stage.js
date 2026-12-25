// Shared viewer for the mission-building pages. One building = one folder with index.html, build.js and README.md.
// Nothing here touches the game. Units are metres (y up); everything shown on the page is in feet.
//   Orbit       look at the model from any side
//   Walk        first person, with collision, stairs and doors
//   Game camera overhead follow camera that locks onto the building, and opens the roof when you go in
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
export { T }
export const FT = 3.28084
const ft = m => Math.round(m * FT)

export const PAL = { white: 0xe9e2c8, yellow: 0xe1cf93, gray: 0x8c8b82, dark: 0x4d4a42, rust: 0xa5532c, tin: 0x9aa09a, tinDark: 0x6f4a35, wood: 0x7a5c3d, plank: 0x9b7c55, reed: 0x7d8745, ground: 0x6f6a45, dirt: 0x8b7b57, water: 0x4d5a3e, steel: 0x55595c, red: 0xa63a2a, blue: 0x3d6577, black: 0x222222 }
const matCache = new Map()
export const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (o.map || !matCache.has(k)) { const m = new T.MeshStandardMaterial({ color: c, roughness: .88, metalness: 0, ...o }); if (o.map) return m; matCache.set(k, m) } return matCache.get(k) }

// uv by position, so textures run on across separate pieces
function worldUV(geo, [tu, tv]) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i))
    const [u, v] = ay > .5 && ay >= ax && ay >= az ? [p.getX(i), p.getZ(i)] : ax > az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)]
    uv[i * 2] = u / tu; uv[i * 2 + 1] = v / tv }
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); return geo
}
// join every static piece of a layer that shares a material, so a detailed building stays cheap to draw
function bake(layer) {
  layer.updateWorldMatrix(true, true)
  const inv = layer.matrixWorld.clone().invert(), buckets = new Map(), gone = []; let pieces = 0
  const visit = o => { for (const ch of o.children) { if (ch.userData.dynamic || ch.userData.layer) continue
    if (ch.isMesh && !ch.isInstancedMesh && !Array.isArray(ch.material)) {
      let g = ch.geometry.index ? ch.geometry.toNonIndexed() : ch.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k)
      g.morphAttributes = {}; g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, ch.matrixWorld)); if (ch.material.userData.tile) worldUV(g, ch.material.userData.tile); else if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
      const key = ch.material.uuid + ch.castShadow + ch.receiveShadow; if (!buckets.has(key)) buckets.set(key, { m: ch.material, c: ch.castShadow, r: ch.receiveShadow, list: [] }); buckets.get(key).list.push(g); gone.push(ch); pieces++ }
    if (ch.children.length) visit(ch) } }
  visit(layer); gone.forEach(m => m.removeFromParent())
  for (const b of buckets.values()) { const m = new T.Mesh(mergeGeometries(b.list), b.m); m.castShadow = b.c; m.receiveShadow = b.r; layer.add(m) }
  return pieces
}

const TIMES = {
  morning: { top: 0x8fa9b8, low: 0xf3dcae, fog: 0xe6cfa2, hemi: [0xfff0d8, 0x7a6a4c, 1.25], sun: [0xffcf92, 3.4, [-70, 46, 58]], night: 0, fogFar: 300, exp: 1.0 },
  noon: { top: 0x6f9dbb, low: 0xdfe3d4, fog: 0xd7dccb, hemi: [0xf2f6f4, 0x80745a, 1.6], sun: [0xfff2da, 3.6, [-34, 90, 46]], night: 0, fogFar: 460, exp: .95 },
  dusk: { top: 0x3d4468, low: 0xe08a55, fog: 0x9a6f64, hemi: [0xb9a3bd, 0x4c4038, .8], sun: [0xff8d4e, 1.7, [-85, 20, 34]], night: .75, fogFar: 260, exp: 1.05 },
  night: { top: 0x070c18, low: 0x1c2a3e, fog: 0x121b29, hemi: [0x7f9fca, 0x2c2e2a, .95], sun: [0x9ab8ee, 1.15, [50, 70, 40]], night: 1, fogFar: 220, exp: 1.3 },
}

export async function stage(o) {
  const $ = id => document.getElementById(id), q = new URLSearchParams(location.search)
  const cv = $('c'), renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' })
  const PR = +q.get('pr') || Math.min(devicePixelRatio, 1.5); renderer.setPixelRatio(PR); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.localClippingEnabled = false
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .08, 900)
  const hemi = new T.HemisphereLight(), sun = new T.DirectionalLight()
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); const sc = sun.shadow.camera, sr = o.shadowRadius || 46; sc.left = sc.bottom = -sr; sc.right = sc.top = sr; sc.near = 1; sc.far = 260; sun.shadow.bias = -.0003; sun.shadow.normalBias = .035
  scene.add(hemi, sun, sun.target); scene.fog = new T.Fog(0xffffff, o.fogNear || 45, 300)
  const sky = new T.Mesh(new T.SphereGeometry(700, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color() }, low: { value: new T.Color() }, sun: { value: new T.Vector3() }, glow: { value: new T.Color() } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 d;uniform vec3 top,low,sun,glow;void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.);vec3 c=mix(low,top,pow(h,.55));c+=glow*pow(max(dot(n,sun),0.),18.)*.35;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); sky.userData.dynamic = true; scene.add(sky)

  const pm = new T.PMREMGenerator(renderer), skyScene = new T.Scene(); let env = null
  const root = new T.Group(); root.userData.layer = true; scene.add(root)
  const [PW, PD] = o.plot || [124, 124], [PX, PZ] = o.plotAt || [0, 0], land = o.land || { x0: PX - PW / 2, z0: PZ - PD / 2, x1: PX + PW / 2, z1: PZ + PD / 2 } // plotAt: the middle of the plot, when the building is not in the middle
  if (!o.customGround) { // river bed, land slab, and (if o.water) a water sheet beyond the shore at land.z1
    const shore = o.water ? land.z1 : 700, add = (g, m, x, y, z, r) => { const p = new T.Mesh(g, m); if (r) p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; p.userData.dynamic = true; scene.add(p) }
    add(new T.PlaneGeometry(1400, 1400), mat(0x3a3a2a), 0, -1.6, 0, true); add(new T.BoxGeometry(1400, 1.6, shore + 700), mat(PAL.ground), 0, -.8, (shore - 700) / 2)
    if (o.water) add(new T.PlaneGeometry(1400, 700 - shore), mat(PAL.water, { roughness: .2, transparent: true, opacity: .93 }), 0, -.9, (shore + 700) / 2, true) }

  const toggles = [], lights = [], roomLights = [], glows = [], colliders = [], floors = [], doors = [], rooms = [], ticks = [], marks = [], pits = []
  const reg = (key, label, obj, on = true) => { obj.visible = on; toggles.push({ key, label, obj }); return obj }
  const asMat = m => typeof m === 'number' ? mat(m) : m
  const put = (b, x, y, z, parent, shadow = true) => { b.position.set(x, y, z); b.castShadow = shadow; b.receiveShadow = true; parent.add(b); return b }
  const ctx = {
    clear: o.clear || [], // [x0, z0, x1, z1] where grass and trees must not grow, such as a parking lot
    T, scene, root, PAL, mat, ft, land, lights, colliders, floors, reg, rooms,
    layer(key, label, on = true) { const g = new T.Group(); g.userData.layer = true; root.add(g); return reg(key, label, g, on) },
    tick(fn) { ticks.push(fn) },
    // box: x, z are the centre, y is the bottom
    box(w, h, d, x, y, z, m, parent = root, shadow = true) { return put(new T.Mesh(new T.BoxGeometry(w, h, d), asMat(m)), x, y + h / 2, z, parent, shadow) },
    cyl(r, h, x, y, z, m, parent = root, seg = 12, r2 = r) { return put(new T.Mesh(new T.CylinderGeometry(r2, r, h, seg), asMat(m)), x, y + h / 2, z, parent) },
    ball(r, x, y, z, m, parent = root, seg = 12) { return put(new T.Mesh(new T.SphereGeometry(r, seg, Math.max(6, seg * .7 | 0)), asMat(m)), x, y, z, parent) },
    // flat picture facing 'n','s','e','w' or 'up'
    pic(w, h, x, y, z, face, m, parent = root) { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); if (face === 'up') p.rotation.x = -Math.PI / 2; else p.rotation.y = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[face]; return put(p, x, y, z, parent, false) },
    // a straight bar between two points
    bar(a, b, r, m, parent = root, seg = 6) { const A = new T.Vector3(...a), B = new T.Vector3(...b), g = new T.Mesh(new T.CylinderGeometry(r, r, A.distanceTo(B), seg), asMat(m)); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return put(g, ...A.add(B).multiplyScalar(.5).toArray(), parent) },
    floor(x0, z0, x1, z1, y) { floors.push({ x0, z0, x1, z1, y }) },
    // a hole in the ground you can climb down into. The builder leaves the gap in the ground and adds the floor below
    pit(x0, z0, x1, z1) { pits.push({ x0, z0, x1, z1 }) },
    // the same helpers, drawing into another layer by default
    on(g) { return { ...ctx, root: g, box: (a, b, d, x, y, z, m, p = g, s) => ctx.box(a, b, d, x, y, z, m, p, s), cyl: (a, b, x, y, z, m, p = g, s, t) => ctx.cyl(a, b, x, y, z, m, p, s, t), ball: (a, x, y, z, m, p = g, s) => ctx.ball(a, x, y, z, m, p, s), pic: (w, h, x, y, z, f, m, p = g) => ctx.pic(w, h, x, y, z, f, m, p), bar: (a, b, r, m, p = g, s) => ctx.bar(a, b, r, m, p, s), light: (x, y, z, k, d, n, l, p = g) => ctx.light(x, y, z, k, d, n, l, p), run: q => ctx.run({ parent: g, ...q }), door: q => ctx.door({ parent: g, ...q }) } },
    block(x0, z0, x1, z1, y0, y1) { const c = { x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), y0, y1 }; colliders.push(c); return c },
    room(name, x0, z0, x1, z1, y = 0, h = 3.2) { rooms.push({ name, x0, z0, x1, z1, y, h }) },
    // a mission marker for the level-plan overlay. kind: way, cover, view, goal, risk
    mark(kind, x, y, z, text) { marks.push({ kind, x, y, z, text }) },
    light(x, y, z, color, day, night, dist = 9, parent = root) { const l = new T.PointLight(color, day, dist, 1.7); l.position.set(x, y, z); parent.add(l); roomLights.push({ l, day, night }); return l },
    glow(m, day, night) { glows.push({ m, day, night }); return m },
    // hinged door in a wall. axis is the wall's direction; hinge -1/1 is which jamb; swing -1/1 is which side it opens to
    door({ x, z, axis = 'x', y = 0, w = .95, h = 2.1, hinge = -1, swing = 1, name = 'Door', make, parent = root }) {
      const g = new T.Group(), along = axis === 'x'; g.userData.dynamic = true; g.position.set(x + (along ? hinge * w / 2 : 0), y, z + (along ? 0 : hinge * w / 2)); g.rotation.y = along ? 0 : -Math.PI / 2; parent.add(g)
      const leaf = new T.Group(); leaf.position.x = -hinge * w / 2; g.add(leaf); make(leaf, w, h); leaf.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.material.userData.tile) { m.geometry = worldUV(m.geometry.toNonIndexed(), m.material.userData.tile) } } })
      const col = along ? ctx.block(x - w / 2, z - .05, x + w / 2, z + .05, y, y + h) : ctx.block(x - .05, z - w / 2, x + .05, z + w / 2, y, y + h)
      const d = { g, base: g.rotation.y, a: 0, open: false, dir: -hinge * swing * (along ? -1 : 1), col, x, z, y, name }; doors.push(d); return d },
    // roll-up shop door. make(group, w, h) builds the slats hanging down from y = 0
    shutter({ x, z, axis = 'x', y = 0, w = 3.6, h = 3.3, open = false, name = 'Bay door', make, parent = root }) {
      const g = new T.Group(); g.userData.dynamic = true; g.position.set(x, y + h, z); g.rotation.y = axis === 'x' ? 0 : -Math.PI / 2; parent.add(g); make(g, w, h); g.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.material.userData.tile) m.geometry = worldUV(m.geometry.toNonIndexed(), m.material.userData.tile) } })
      const col = axis === 'x' ? ctx.block(x - w / 2, z - .06, x + w / 2, z + .06, y, y + h) : ctx.block(x - .06, z - w / 2, x + .06, z + w / 2, y, y + h)
      const d = { g, a: open ? 1 : 0, open, col, x, z, y, name, reach: 2.9, speed: 1.1, apply(a) { g.scale.y = 1 - a * .93 } }; col.off = open; d.apply(d.a); doors.push(d); return d },
    // an axis-aligned wall with openings, kept for simple buildings. openings: {at, w, h, y} measured from the wall's start
    wall(axis, a0, a1, fixed, y0, h, thick, m, openings = [], parent = root) { ctx.run({ axis, a0, a1, at: fixed, y: y0, h, t: thick, m, parent, holes: openings.map(p => ({ c: a0 + p.at + p.w / 2, w: p.w, h: p.h, y: p.y || 0 })) }) },
    // wall run. holes: {c: centre along the wall, w, h, y: sill height}
    run({ axis, a0, a1, at, y, h, t, m, holes = [], parent = root, solid = true, shadow = true }) {
      const piece = (s, e, lo, hi) => { if (e - s < .01 || hi - lo < .01) return; const len = e - s, c = (s + e) / 2
        if (axis === 'x') { ctx.box(len, hi - lo, t, c, y + lo, at, m, parent, shadow); solid && ctx.block(s, at - t / 2, e, at + t / 2, y + lo, y + hi) } else { ctx.box(t, hi - lo, len, at, y + lo, c, m, parent, shadow); solid && ctx.block(at - t / 2, s, at + t / 2, e, y + lo, y + hi) } }
      let cur = a0; for (const p of [...holes].sort((a, b) => a.c - b.c)) { const s = p.c - p.w / 2, e = p.c + p.w / 2; piece(cur, s, 0, h); piece(s, e, 0, p.y || 0); piece(s, e, (p.y || 0) + p.h, h); cur = e } piece(cur, a1, 0, h) },
    gable(x0, z0, x1, z1, y, rise, over, m, parent = root, end = mat(PAL.white)) { // ridge along x
      const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, half = d / 2 + over, len = Math.hypot(half, rise), ang = Math.atan2(rise, half)
      for (const s of [-1, 1]) { const p = put(new T.Mesh(new T.BoxGeometry(w + over * 2, .08, len), asMat(m)), cx, y + rise / 2, cz + s * half / 2, parent); p.rotation.x = s * ang }
      const tri = new T.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rise * d / 2 / half); tri.closePath()
      for (const sx of [x0, x1]) { const t = put(new T.Mesh(new T.ExtrudeGeometry(tri, { depth: .15, bevelEnabled: false }), end), sx - .075, y, cz, parent); t.rotation.y = Math.PI / 2 } },
    lamp(x, y, z, parent = root) { ctx.cyl(.06, 3.6, x, y, z, PAL.dark, parent, 6); const h = ctx.ball(.16, x, y + 3.7, z, ctx.glow(new T.MeshStandardMaterial({ color: 0xffd58a, emissive: 0xffb85c }), .1, 3), parent); h.castShadow = false; ctx.light(x, y + 3.5, z, 0xffb85c, 0, 26, 20, parent) },
  }
  await o.build(ctx)
  let pieces = 0; root.traverse(g => { if (g.userData.layer) pieces += bake(g) })

  // ---- overlays: plot, grid, camera zone, room names, level plan
  const line = (pts, c) => new T.LineLoop(new T.BufferGeometry().setFromPoints(pts.map(p => new T.Vector3(...p))), new T.LineBasicMaterial({ color: c, depthTest: false }))
  const sprite = (lines, bg, fg = '#fff8df', scale = 1) => { const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = 'bold 40px system-ui'; const w = Math.max(...lines.map((t, i) => { g.font = (i ? '30px' : 'bold 40px') + ' system-ui'; return g.measureText(t).width })) + 40, h = 20 + lines.length * 44; c.width = w; c.height = h; g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; lines.forEach((t, i) => { g.font = (i ? '30px' : 'bold 40px') + ' system-ui'; g.fillText(t, w / 2, 48 + i * 40) }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, toneMapped: false, fog: false })); s.scale.set(w / 100 * scale, h / 100 * scale, 1); s.renderOrder = 9; return s }
  if (rooms.length) { const g = new T.Group(); for (const r of rooms) { const s = sprite([r.name, `${ft(r.x1 - r.x0)} x ${ft(r.z1 - r.z0)} ft`], '#1a2119dd', '#fff8df', 1.05); s.position.set((r.x0 + r.x1) / 2, r.y + .85, (r.z0 + r.z1) / 2); g.add(s) } scene.add(reg('n', 'Room names and sizes', g, false)) }
  if (marks.length) { const g = new T.Group(), COL = { way: '#2f7d4fee', cover: '#3f6fa8ee', view: '#8a5bb0ee', goal: '#c58a1fee', risk: '#b03a2aee' }; for (const m of marks) { const s = sprite([m.text], COL[m.kind], '#fff', .62); s.position.set(m.x, m.y + .95, m.z); g.add(s); const d = new T.Mesh(new T.RingGeometry(.35, .55, 24), new T.MeshBasicMaterial({ color: COL[m.kind].slice(0, 7), side: T.DoubleSide, depthTest: false, transparent: true, toneMapped: false })); d.rotation.x = -Math.PI / 2; d.position.set(m.x, m.y + .06, m.z); g.add(d) } scene.add(reg('x', 'Level plan (ways in, cover, goals)', g, false)) }
  if (!o.kind) scene.add(reg('p', `Plot outline (${ft(PW)} x ${ft(PD)} ft)`, line([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [PX + a * PW / 2, .15, PZ + b * PD / 2]), 0xffd34a), false))
  const Z = o.zone; if (Z) scene.add(reg('l', 'Camera-lock zone', line([[Z.x0, .2, Z.z0], [Z.x1, .2, Z.z0], [Z.x1, .2, Z.z1], [Z.x0, .2, Z.z1]], 0xff5038), false))
  const grid = new T.GridHelper(121.92, 40, 0, 0); grid.material.transparent = true; grid.material.opacity = .28; grid.position.y = .06; scene.add(reg('g', 'Grid (10 ft squares)', grid, false))
  const plane = new T.Plane(new T.Vector3(0, -1, 0), o.cutHeight || 1.8); let cut = false
  const roof = toggles.find(t => t.key === 'r'), upper = toggles.find(t => t.key === 'u') // u: an upper floor, hidden in the game camera while you are under it

  // ---- time of day
  const order = Object.keys(TIMES); let tIx = Math.max(0, order.indexOf(q.get('time') || 'morning')), nightAmt = 0
  const refresh = () => { renderer.shadowMap.needsUpdate = true }
  const setTime = () => { const t = TIMES[order[tIx]]; nightAmt = t.night; sky.material.uniforms.top.value.set(t.top); sky.material.uniforms.low.value.set(t.low); sky.material.uniforms.sun.value.set(...t.sun[2]).normalize(); sky.material.uniforms.glow.value.set(t.sun[0]); scene.fog.color.set(t.fog); scene.fog.far = t.fogFar * (o.fogScale || 1)
    hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity = t.hemi[2]; sun.color.set(t.sun[0]); sun.intensity = t.sun[1]; sun.position.set(...t.sun[2]); renderer.toneMappingExposure = t.exp
    for (const r of roomLights) r.l.intensity = r.day + (r.night - r.day) * t.night; for (const g of glows) g.m.emissiveIntensity = g.day + (g.night - g.day) * t.night; if (bloom) bloom.strength = .06 + .3 * t.night; $('time').textContent = order[tIx]; refresh()
    skyScene.add(sky); renderer.clippingPlanes = []; env?.dispose(); env = pm.fromScene(skyScene, .02, .1, 1000); scene.add(sky); renderer.clippingPlanes = cut ? [plane] : []; scene.environment = env.texture; scene.environmentIntensity = .32 }

  // ---- picture: soft contact shading and a little bloom
  const target = new T.WebGLRenderTarget(4, 4, { samples: 4, type: T.HalfFloatType }), composer = new EffectComposer(renderer, target)
  composer.addPass(new RenderPass(scene, cam)); const ao = new GTAOPass(scene, cam, 4, 4); ao.updateGtaoMaterial({ radius: .55, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 12 }); composer.addPass(ao); ao.normalMaterial.side = T.DoubleSide // so the back of a sheet or curtain counts too
  // glass, light halos, labels and fences must not cast contact shading
  ao._overrideVisibility = function () { const cache = this._visibilityCache; scene.traverse(x => { const m = x.material; if (x.visible && (x.isPoints || x.isLine || x.isSprite || (m && !Array.isArray(m) && (m.transparent || m.blending !== T.NormalBlending)) || x === sky)) { cache.set ? cache.set(x, true) : cache.push(x); x.visible = false } }) }
  ao._restoreVisibility = function () { const cache = this._visibilityCache; cache.forEach((v, k) => { (cache.set ? k : v).visible = true }); cache.clear ? cache.clear() : cache.length = 0 }
  const bloom = new UnrealBloomPass(new T.Vector2(4, 4), .1, .5, .92); composer.addPass(bloom); composer.addPass(new OutputPass()); let fancy = q.get('fx') !== '0'
  setTime()

  // ---- cameras and movement
  const orbit = new OrbitControls(cam, cv); orbit.target.set(...(o.look || [0, 2, 0])); cam.position.set(...(o.cam || [28, 18, 34])); orbit.maxPolarAngle = Math.PI * .495; orbit.maxDistance = 160; orbit.enableDamping = true; orbit.update()
  const MODES = ['orbit', 'walk', 'game'], NAMES = { orbit: 'Orbit: drag to turn, scroll to zoom, right-drag to slide', walk: 'Walk: WASD, drag to look, Shift to run, E for doors', game: 'Game camera: WASD, Shift to run, E for doors' }; let mode = MODES.includes(q.get('view')) ? q.get('view') : 'orbit'
  const at = q.get('at')?.split(',').map(Number), sp = o.spawn || [0, 20, 0], me = { x: at ? at[0] : sp[0], z: at ? at[1] : sp[1], yaw: at?.[2] !== undefined ? at[2] * Math.PI / 180 : sp[2], pitch: at?.[3] ? at[3] * Math.PI / 180 : 0, y: 0, eye: 0, face: 0 }
  const floorAt = (x, z, prev) => { let best = null; for (const f of floors) if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1 && f.y <= prev + .45 && (best === null || f.y > best)) best = f.y
    if (x >= land.x0 && x <= land.x1 && z >= land.z0 && z <= land.z1 && (best === null || best < 0) && !pits.some(p => x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1)) best = 0; return best }
  const R = .28, hit = (x, z, y) => colliders.some(c => !c.off && y + .35 < c.y1 && y + 1.75 > c.y0 && x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R)
  me.y = floorAt(me.x, me.z, at?.[4] ?? .7) ?? 0; me.eye = me.y
  const body = new T.Group(); { const c = { box: ctx.box, cyl: ctx.cyl, ball: ctx.ball }, tan = mat(0xb79b6c), brown = mat(0x4a3526), skin = mat(0x8a5a3c)
    for (const s of [-1, 1]) { c.box(.15, .82, .18, s * .1, .04, 0, brown, body); c.box(.16, .1, .3, s * .1, 0, .05, 0x1f1a16, body); c.box(.12, .58, .15, s * .3, .86, 0, tan, body) } c.box(.46, .62, .26, 0, .86, 0, tan, body); c.box(.48, .09, .28, 0, .84, 0, 0x241a14, body); c.box(.24, .26, .24, 0, 1.5, 0, skin, body); c.cyl(.27, .03, 0, 1.72, 0, 0x6b5136, body, 18); c.cyl(.15, .15, 0, 1.74, 0, 0x6b5136, body, 14, .13); c.box(.07, .08, .02, .1, 1.3, .14, 0xd9b24a, body) } scene.add(body)
  const keys = {}, near = () => doors.filter(d => Math.abs(d.y - me.y) < 1).map(d => [Math.hypot(d.x - me.x, d.z - me.z), d]).filter(d => d[0] < (d[1].reach || 1.9)).sort((a, b) => a[0] - b[0])[0]?.[1]
  const swing = (d, open) => { d.open = open; d.col.off = open }
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey) return; keys[e.code] = true; const k = e.key.toLowerCase(); if (k.startsWith('arrow') || k === ' ') e.preventDefault()
    if (k === 'v') setMode(MODES[(MODES.indexOf(mode) + 1) % 3]); else if (k === 't') { tIx = (tIx + 1) % order.length; setTime() } else if (k === 'c') setCut(!cut); else if (k === 'e' && !e.repeat) { if (mode === 'orbit') doors.some(d => !d.open) ? doors.forEach(d => swing(d, true)) : doors.forEach(d => swing(d, false)); else { const d = near(); if (d) swing(d, !d.open) } } else { const t = toggles.find(t => t.key === k); if (t && !(mode !== 'orbit' && 'wasd'.includes(k))) { t.obj.visible = !t.obj.visible; sync(); refresh() } } })
  addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false })
  let drag = null; cv.addEventListener('pointerdown', e => { if (mode === 'walk') { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId) } })
  cv.addEventListener('pointermove', e => { if (mode === 'walk' && drag) { me.yaw -= (e.clientX - drag[0]) * .005; me.pitch = Math.max(-1.3, Math.min(1.3, me.pitch - (e.clientY - drag[1]) * .005)); drag = [e.clientX, e.clientY] } }); cv.addEventListener('pointerup', () => drag = null)
  let last = null
  const setCut = c => { cut = c; $('cutbox').checked = c; renderer.clippingPlanes = c ? [plane] : []; if (roof && c) roof.obj.visible = false; sync(); refresh() }
  function setMode(m) { if (mode === 'orbit' && m !== 'orbit') last = [cam.position.clone(), orbit.target.clone()]; if (m === 'orbit' && last) { cam.position.copy(last[0]); orbit.target.copy(last[1]) } mode = m; orbit.enabled = m === 'orbit'; $('mode').textContent = NAMES[m]; document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m)); if (m !== 'orbit' && cut) setCut(false); if (m !== 'game' && roof && !cut) roof.obj.visible = true; if (m !== 'game' && upper) upper.obj.visible = true; body.visible = m === 'game'; cam.fov = m === 'walk' ? 68 : 50; cam.near = m === 'walk' ? .08 : .4; cam.updateProjectionMatrix(); first = true; sync(); refresh() }

  // ---- side panel
  $('title').textContent = o.title; $('sub').innerHTML = o.sub || ''; document.title = o.title + ' · ' + (o.kind || 'Mission building')
  $('facts').innerHTML = (o.facts || []).map(f => `<tr><td>${f[0]}</td><td>${f[1]}</td></tr>`).join('') + `<tr><td>Separate pieces modelled</td><td>${pieces.toLocaleString()}</td></tr>`
  $('parts').innerHTML = (o.parts || []).map(p => `<li>${p}</li>`).join(''); $('todo').innerHTML = (o.checklist || []).map(c => `<li class="${c[1] ? 'done' : ''}">${c[0]}</li>`).join('')
  function sync() { $('toggles').innerHTML = toggles.map(t => `<label><input type="checkbox" data-k="${t.key}" ${t.obj.visible ? 'checked' : ''}> ${t.label} <kbd>${t.key.toUpperCase()}</kbd></label>`).join('') }
  $('toggles').onchange = e => { const t = toggles.find(t => t.key === e.target.dataset.k); if (t) t.obj.visible = e.target.checked; refresh(); e.target.blur() }
  $('cutbox').onchange = e => { setCut(e.target.checked); e.target.blur() }; $('fxbox').checked = fancy; $('fxbox').onchange = e => { fancy = e.target.checked; e.target.blur() }
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { setMode(b.dataset.mode); b.blur() }); $('timebtn').onclick = e => { tIx = (tIx + 1) % order.length; setTime(); e.currentTarget.blur() }; $('doorbtn').onclick = e => { const any = doors.some(d => !d.open); doors.forEach(d => swing(d, any)); e.currentTarget.blur() }; if (!doors.length) $('doorbtn').style.display = 'none'
  const go = ([, [pos, tgt], opt = {}]) => { if (mode !== 'orbit') setMode('orbit'); cam.position.set(...pos); orbit.target.set(...tgt); setCut(!!opt.cut); if (roof) roof.obj.visible = !(opt.cut || (opt.hide || []).includes('r')); if (upper) upper.obj.visible = !(opt.hide || []).includes('u'); if (opt.set) for (const t of toggles) if (t.key in opt.set) t.obj.visible = opt.set[t.key]; sync(); orbit.update(); refresh() }
  for (const v of o.views || []) { const b = document.createElement('button'); b.textContent = v[0]; b.onclick = () => { go(v); b.blur() }; $('views').appendChild(b) }
  let first = true; setMode(mode); { const v = (o.views || []).find(x => q.get('shot') && x[0].toLowerCase().startsWith(q.get('shot').toLowerCase())); if (v) go(v) }
  for (const t of toggles) if (q.has(t.key)) t.obj.visible = q.get(t.key) === '1'; if (q.get('cut') === '1') setCut(true); if (q.get('doors') === '1') doors.forEach(d => swing(d, true)); if (q.get('cam')) { const n = q.get('cam').split(',').map(Number); cam.position.set(n[0], n[1], n[2]); orbit.target.set(n[3], n[4], n[5]) } sync()
  if (q.get('panel') === '0') document.body.classList.add('bare')
  const resize = () => { const w = cv.clientWidth, h = cv.clientHeight; renderer.setPixelRatio(PR); renderer.setSize(w, h, false); composer.setPixelRatio(PR); composer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix() }
  addEventListener('resize', resize); resize()

  // ---- loop
  let prev = performance.now(), dim = 0; const goal = new T.Vector3(), eyeAt = new T.Vector3()
  const insideNow = (x, y, z) => rooms.some(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1 && y > r.y - .3 && y < r.y + r.h)
  function frame(now) {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now; let banner = '', hint = ''
    for (const d of doors) { const to = d.open ? 1 : 0; if (d.a !== to) { d.a = Math.abs(to - d.a) < .02 ? to : d.a + Math.sign(to - d.a) * dt * (d.speed || 3.2); d.a = Math.max(0, Math.min(1, d.a)); if (d.apply) d.apply(d.a); else d.g.rotation.y = d.base + d.dir * d.a * 1.75; refresh() } }
    for (const f of ticks) f(now / 1000, dt)
    if (mode === 'orbit') orbit.update()
    else {
      const sp = (keys.ShiftLeft || keys.ShiftRight ? 5.6 : 2.6) * dt; let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), yaw = mode === 'walk' ? me.yaw : 0
      if (mode === 'walk') me.yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * 1.9 * dt; else s += (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)
      const l = Math.hypot(f, s); if (l) { const mx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) / l * sp, mz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) / l * sp; me.face = Math.atan2(mx, mz)
        for (const [dx, dz] of [[mx, mz], [mx, 0], [0, mz]]) { if (!dx && !dz) continue; const nx = me.x + dx, nz = me.z + dz, fy = floorAt(nx, nz, me.y); if (fy !== null && !hit(nx, nz, fy)) { me.x = nx; me.z = nz; me.y = fy; break } } }
      me.eye += (me.y - me.eye) * Math.min(1, dt * 14); const inside = insideNow(me.x, me.y, me.z), d = near(); if (d) hint = `E · ${d.open ? 'close' : 'open'} ${d.name.toLowerCase()}`
      if (mode === 'walk') { cam.position.set(me.x, me.eye + 1.65, me.z); cam.rotation.set(me.pitch, me.yaw, 0, 'YXZ') }
      else { const locked = Z && $('lockon').checked && me.x > Z.x0 && me.x < Z.x1 && me.z > Z.z0 && me.z < Z.z1; if (roof && roof.obj.visible === inside) { roof.obj.visible = !inside; sync(); refresh() } if (upper) { const show = !inside || me.y > o.upperY - 1; if (upper.obj.visible !== show) { upper.obj.visible = show; sync(); refresh() } } renderer.clippingPlanes = []
        if (locked) banner = inside ? 'CAMERA LOCKED · inside' : 'CAMERA LOCKED · mission area'
        if (inside) { goal.set(me.x, me.eye + 11.5, me.z + 7); eyeAt.set(me.x, me.eye + .8, me.z) } else if (locked && o.wide) { goal.set(me.x, me.eye + 17, me.z + 15); eyeAt.set(me.x, me.eye + 1, me.z - 1.5) } /* wide: a site too big for one fixed view */ else if (locked) { goal.set(me.x * .55, me.eye + 17, Math.max(me.z, -4) + 17); eyeAt.set(me.x * .8, me.eye + 1, me.z - 2) } else { goal.set(me.x, me.eye + 9, me.z + 10); eyeAt.set(me.x, me.eye + 1, me.z) }
        cam.position.lerp(goal, first ? 1 : Math.min(1, dt * 3.2)); (frame.look ||= eyeAt.clone()).lerp(eyeAt, first ? 1 : Math.min(1, dt * 5)); cam.lookAt(frame.look); first = false; body.position.set(me.x, me.eye, me.z); body.rotation.y = me.face; refresh() }
      const r = rooms.find(r => me.x > r.x0 && me.x < r.x1 && me.z > r.z0 && me.z < r.z1 && me.y > r.y - .3 && me.y < r.y + r.h); $('pos').textContent = `${r ? r.name : me.y > 2 ? 'Up top' : 'Outside'} · ${(me.y * FT).toFixed(1)} ft up${hint ? ' · ' + hint : ''}`
    }
    if (mode === 'orbit') $('pos').textContent = ''
    // indoors, let the room lights do the work
    const want = mode === 'walk' && insideNow(cam.position.x, cam.position.y - 1.65, cam.position.z) ? 1 : 0; dim += (want - dim) * Math.min(1, dt * 5); if (now < 400) dim = want; const t = TIMES[order[tIx]]; hemi.intensity = t.hemi[2] * (1 - dim * .5); scene.environmentIntensity = .32 * (1 - dim * .55)
    for (const r of roomLights) r.l.intensity = r.day + (r.night - r.day) * Math.max(t.night, dim * .85)
    $('banner').textContent = banner; $('banner').style.display = banner ? 'block' : 'none'
    if (fancy) composer.render(); else renderer.render(scene, cam); requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame); $('load').remove()
  return window.stage = { scene, cam, orbit, refresh, me, renderer, doors, colliders, floors, rooms, floorAt, hit, pieces, setMode }
}
