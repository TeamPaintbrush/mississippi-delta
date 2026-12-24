// Parking lots. Stalls are 9 x 18 ft with a 24 ft driving lane, so a car can turn in and a pursuit can pass through.
import { worldMat, rnd } from './textures.js'
import { signArt } from './props.js'
import { mat, T } from './stage.js'
import { parked } from './cars.js'
import { olderSedan, farmPickup, stationWagon, coupe, workVan, vehicle } from '../../fleet/vehicles.js'
export const STALL = 2.75, DEEP = 5.5, LANE = 7.2, MODULE = DEEP * 2 + LANE
const PAINTS = [0x6d6a52, 0x4f6270, 0x8a3f33, 0xb8a888, 0x3f4f3f, 0x7a7f84, 0x9a7a4a]
/** x0,z0,x1,z1: the lot. modules: how many lanes side by side, each with a row of stalls on both sides.
 *  axis: which way the lanes run. entries: [x0,z0,x1,z1] driveways. cars: share of stalls taken. surface: 'asphaltOld', 'asphalt' or 'gravel'. */
export function parkingLot(c, P, N, { x0, z0, x1, z1, modules = 1, axis = 'z', entries = [], cars = .35, surface = 'asphaltOld', sign, lamps = true, accessible = true }) {
  const R = c.root, { box, cyl, bar, pic, light, block } = c, M = P.M, gravel = surface === 'gravel', top = worldMat(surface, gravel ? 4 : 6), paint = mat(0xd9d2ba, { roughness: .95 })
  const Z = axis === 'z', at = (u, v) => Z ? [x0 + u, z0 + v] : [x0 + v, z0 + u], bx = (du, h, dv, u, y, v, m, sh = false) => { const [x, z] = at(u, v); return box(Z ? du : dv, h, Z ? dv : du, x, y, z, m, R, sh) }
  if (gravel) N.patch(x0, z0, x1, z1, top, .028, .3); else { box(x1 - x0 + .3, .03, z1 - z0 + .3, (x0 + x1) / 2, 0, (z0 + z1) / 2, worldMat('concrete', 3), R, false); box(x1 - x0, .036, z1 - z0, (x0 + x1) / 2, 0, (z0 + z1) / 2, top, R, false) }
  for (const [a, b, p, q] of entries) gravel ? N.patch(a, b - .6, p, q, top, .026, .25) : box(p - a, .034, q - b, (a + p) / 2, 0, (b + q) / 2, top, R, false)
  const L = Z ? z1 - z0 : x1 - x0, n = Math.floor((L - .6) / STALL), v0 = (L - n * STALL) / 2, Y = .036; let spaces = 0
  for (let k = 0; k < modules; k++) for (const side of [0, 1]) { const u0 = k * MODULE + (side ? DEEP + LANE : 0), mid = u0 + DEEP / 2, wall = side ? u0 + DEEP - .55 : u0 + .55, shared = (side && k < modules - 1) || (!side && k > 0)
    for (let i = 0; i <= n; i++) { if (!gravel) bx(DEEP - .3, .008, .1, mid, Y, v0 + i * STALL, paint) }
    for (let i = 0; i < n; i++) { const v = v0 + (i + .5) * STALL; spaces++
      const stop = bx(.16, .13, 1.8, wall, gravel ? .02 : Y, v, gravel ? M.old : worldMat('concrete', 2), true); stop.rotation.y = rnd(-.02, .02)
      const spot = at(mid, v), wc = accessible && !gravel && k === 0 && side === 1 && i === n - 1
      if (wc) { bx(1.5, .006, 1.5, mid, Y, v, mat(0x3d6577, { roughness: .9 })); const s = pic(.95, .95, spot[0], Y + .012, spot[1], 'up', wheelchair()); s.material.polygonOffset = true; s.material.polygonOffsetFactor = -2; if (Z) s.rotation.z = Math.PI / 2; continue }
      if (rnd() < .5) { const [ox, oz] = at(mid + rnd(-1, 1), v + rnd(-.3, .3)); const o = new T.Mesh(new T.CircleGeometry(rnd(.25, .6), 14), mat(0x26231f, { transparent: true, opacity: .4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); o.rotation.x = -Math.PI / 2; o.position.set(ox, Y + .01, oz); R.add(o) }
      if (rnd() < cars) { const r = rnd(5) | 0, base = [olderSedan, farmPickup, stationWagon, coupe, workVan][r], spec = [...base]; spec[2] = PAINTS[rnd(PAINTS.length) | 0]; const a = (Z ? (side ? 0 : Math.PI) : (side ? -Math.PI / 2 : Math.PI / 2)) + (rnd() < .3 ? Math.PI : 0) + rnd(-.03, .03), [x, z] = at(mid + (side ? -.15 : .15), v + rnd(-.12, .12)); parked(c, vehicle(spec).root, x, z, a) } }
    if (side === 0 && lamps) { const u = shared ? k * MODULE : k * MODULE - .5; if (k === 0 || shared) post(u, L * .5) } }
  function post(u, v) { const [x, z] = at(u, v); cyl(.09, 6, x, 0, z, M.gun, R, 10, .06); cyl(.22, .5, x, 0, z, worldMat('concrete', 2), R, 14); const e = Z ? [1.4, 0] : [0, 1.4]; bar([x, 5.8, z], [x + e[0], 6.1, z + e[1]], .04, M.gun); box(Z ? .6 : .26, .1, Z ? .26 : .6, x + e[0], 6.05, z + e[1], M.gun); box(Z ? .5 : .2, .02, Z ? .2 : .5, x + e[0], 6.03, z + e[1], P.amber, R, false); light(x + e[0], 5.8, z + e[1], 0xffc07a, 0, 46, 24); block(x - .2, z - .2, x + .2, z + .2, 0, 5) }
  if (lamps) post(modules * MODULE + .5, L * .5)
  if (sign && entries[0]) { const [a, , , q] = entries[0], x = a - .9, z = q - .6; for (const s of [-1, 1]) cyl(.045, 2.3, x - .1 + s * .62, 0, z, M.old, R, 8); box(1.7, .95, .06, x - .1, 1.35, z, M.old); pic(1.6, .85, x - .1, 1.825, z + .04, 's', signArt(512, 272, [[sign, .34, sign.length > 10 ? .19 : .26], ['PARKING  \u2192', .7, .24]].map((l, i) => i && sign.includes('PARKING') ? ['ENTER  \u2192', .7, .24] : l), { bg: 0x2f3a2a, fg: 0xe6d6a6, amount: 90 })); block(x - .8, z - .1, x + .6, z + .1, 0, 2.3) }
  N.puddle(...at(DEEP + LANE * .5, L * .22), 2.4, 1.3, Y + .012); if (modules > 1) N.puddle(...at(MODULE + DEEP + 2.5, L * .7), 1.8, 2.6, Y + .012)
  return { spaces }
}
let wcArt; const wheelchair = () => wcArt ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = g.fillStyle = '#e8e2d0'; g.lineWidth = 9; g.beginPath(); g.arc(56, 82, 28, -.4, 3.9); g.stroke(); g.beginPath(); g.arc(54, 20, 9, 0, 7); g.fill(); g.beginPath(); g.moveTo(54, 32); g.lineTo(57, 66); g.lineTo(84, 66); g.lineTo(98, 100); g.stroke(); g.beginPath(); g.moveTo(56, 48); g.lineTo(80, 48); g.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .9 }) })()
