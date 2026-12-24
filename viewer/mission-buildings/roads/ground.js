// Open country round a road piece: grass, a tree line, and a creek or a swamp when the piece asks for one.
import { T, mat } from '../shared/stage.js'
import { worldMat, rnd } from '../shared/textures.js'
export function openCountry(c, N, free, { creek = 0, swamp = false, clear = [] } = {}) {
  const grass = worldMat('grass', 6), dirt = worldMat('dirt', 5), water = mat(0x3f4a35, { roughness: .12, metalness: .25 }), flat = (a, b, p, q, y, m) => { const g = new T.Mesh(new T.PlaneGeometry(p - a, q - b), m); g.rotation.x = -Math.PI / 2; g.position.set((a + p) / 2, y, (b + q) / 2); g.receiveShadow = true; c.root.add(g); return g }
  const ok = (x, z, m = 0) => free(x, z, m) && !clear.some(r => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m)
  if (swamp) { flat(-350, -350, 350, 350, -.75, water); N.treeline(200, () => { const a = rnd(6.28), r = rnd(75, 190); return [Math.cos(a) * r, Math.sin(a) * r, -.9] }); return }
  if (creek) { flat(-350, -350, -creek, 350, 0, grass); flat(creek, -350, 350, 350, 0, grass); flat(-creek, -350, creek, 350, -2.3, water); for (const s of [-1, 1]) { const b = flat(-2.9, -350, 2.9, 350, -1.35, dirt); b.rotation.y = -s * .49; b.position.x = s * (creek - 2.5) } } else flat(-350, -350, 350, 350, 0, grass)
  N.blades(6500, () => { const x = rnd(-70, 70), z = rnd(-60, 60); return ok(x, z) && !(creek && Math.abs(x) < creek) ? [x, z] : null }, { color: 0x6c7640, tall: .34, tip: 0xa99a5c })
  N.treeline(150, () => { for (let i = 0; i < 30; i++) { const a = rnd(6.28), r = rnd(72, 190), x = Math.cos(a) * r, z = Math.sin(a) * r; if (ok(x, z, 6) && !(creek && Math.abs(x) < creek + 3)) return [x, z, -.1] } return [0, 260, 0] })
  for (let i = 0, n = 0; i < 60 && n < 7; i++) { const x = rnd(-55, 55), z = rnd(-55, -16); if (Math.hypot(x, z) > 26 && ok(x, z, 6) && !(creek && Math.abs(x) < creek + 2)) { N.cypress(x, z, rnd(8, 13)); n++ } }
}
