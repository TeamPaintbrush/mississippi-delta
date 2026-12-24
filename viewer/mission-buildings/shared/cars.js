// Cars from the game's own fleet (viewer/fleet, read only), with their light halos hidden.
import * as T from 'three'
import { vehicle } from '../../fleet/vehicles.js'
/** Place a fleet vehicle. v is a spec from vehicles.js, or a ready-made root group. a is the turn in radians: 0 faces east. */
export const car = (v, x, y, z, a, parent) => { if (Array.isArray(v)) v = vehicle(v).root; v.userData.dynamic = true; v.position.set(x, y, z); v.rotation.y = a; v.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; if (o.material.blending !== T.NormalBlending) o.visible = false } }); parent.add(v); return v }
/** Same, and solid. */
export const parked = (c, v, x, z, a) => { const g = car(v, x, .02, z, a, c.root), s = Math.abs(Math.sin(a)), k = Math.abs(Math.cos(a)), w = 2.4 * k + .95 * s, d = 2.4 * s + .95 * k; c.block(x - w, z - d, x + w, z + d, 0, 1.5); return g }
