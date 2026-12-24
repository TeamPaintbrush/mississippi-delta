// The ground every Bayou Main Street building stands on: dirt street in front, back alley behind, swamp beyond it, poles and trees.
// hole: [x0,z0,x1,z1] left open for a floor below ground. keep(x,z) returns true where grass must not grow.
import * as T from 'three'
import { worldMat, rnd } from './textures.js'
import { mat } from './stage.js'
export function mainStreet(c, P, N, { hole, keep = () => false, trees = [], wires = [] } = {}) {
  const R = c.root, grass = worldMat('grass', 6), dirt = worldMat('dirt', 7), gravel = worldMat('gravel', 4)
  const flat = (a, b, p, q, y, m) => { const g = new T.Mesh(new T.PlaneGeometry(p - a, q - b), m); g.rotation.x = -Math.PI / 2; g.position.set((a + p) / 2, y, (b + q) / 2); g.receiveShadow = true; R.add(g); return g }
  if (hole) { const [a, b, p, q] = hole; flat(-350, -34, a, 300, 0, grass); flat(p, -34, 350, 300, 0, grass); flat(a, -34, p, b, 0, grass); flat(a, q, p, 300, 0, grass) } else flat(-350, -34, 350, 300, 0, grass)
  const bank = flat(-350, -38, 350, -33.8, -.55, dirt); bank.rotation.x = -Math.PI / 2 - .3; flat(-350, -455, 350, -35, -.62, mat(0x3f4a35, { roughness: .12, metalness: .25 }))
  N.patch(-160, 15.6, 160, 22, gravel, .008, .35); N.patch(-160, 21, 160, 35, dirt, .014, .8); N.patch(-160, -31.8, 160, -27.2, dirt, .012, .5)
  for (const [z, w] of [[25.4, .55], [27, .5], [29.6, .55], [31.2, .5], [-28.6, .4], [-30.1, .4]]) N.patch(-160, z - w / 2, 160, z + w / 2, worldMat('dirt', 3, { color: 0xd2c6b8 }), .024, .07)
  for (const [x, z, w, d] of [[-9, 26, 5, 1.5], [6, 29.8, 6.5, 1.8], [21, 25.6, 3.6, 1.1], [-26, 30.4, 5, 1.3], [3, -29.4, 4, 1.2], [-12, -29, 3, 1]]) N.puddle(x, z, w, d, .034)
  N.treeline(260, () => { const a = rnd(-1, 1); return rnd() > .25 ? [rnd(-260, 260), rnd(-210, -62)] : [rnd(90, 230) * (a > 0 ? 1 : -1), rnd(-60, 130), 0] })
  N.blades(5400, () => { const x = rnd(-60, 60), z = rnd(-33, 58); if (keep(x, z)) return null; if (z > 15 && z < 35.5) return rnd() > .985 ? [x, z] : null; if (z < -27 && z > -32) return rnd() > .95 ? [x, z] : null; return [x, z] }, { color: 0x6c7640, tall: .3, tip: 0xa99a5c })
  N.blades(5200, () => [rnd(-75, 75), rnd(-42, -33.3) + Math.sin(rnd(9)) * .5, -.55], { color: 0x74803f, tall: 2.1, vary: .4 })
  for (const [x, z, h] of [[-31, -38, 15], [-22, -37, 12], [-8, -39, 14], [7, -41, 16], [18, -36.5, 12], [30, -38, 15], [40, -40, 17], [-42, -42, 17], [-38, -16, 12], [41, -9, 13], [-52, -40, 15], [54, -40, 16], [-2, -50, 18], [22, -54, 18], [-26, -56, 19], ...trees]) N.cypress(x, z, h, z < -34 ? -.6 : 0)
  P.pole(-24, 21.6, 9.5, [[27, 21.6, 9.5], [-75, 21.6, 9.5], ...wires]); P.pole(27, 21.6, 9.5, [[78, 21.6, 9.5]]); P.pole(-19, -26.4, 8.5, [[24, -26.4, 8.5]]); P.pole(24, -26.4, 8.5)
  return { flat, grass, dirt, gravel }
}
