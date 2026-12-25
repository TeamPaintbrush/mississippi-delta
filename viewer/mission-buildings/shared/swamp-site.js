// Every kit a swamp site uses, made once: const X = site(c, seed)
import { reseed } from './textures.js'
import { nature } from './nature.js'
import { lakeKit } from './lake.js'
import { townKit } from './town-kit.js'
import { boats } from './boats.js'
import { freight } from './freight.js'
import { swampKit } from '../assets/swamp.js'
import { roadKit, path } from '../roads/road.js'
import { dock } from '../town-at-the-water/fuel-dock-office/dock-props.js'
export function site(c, seed, { lamps = 26 } = {}) {
  reseed(seed); const N = nature(c), Y = townKit(c, N, { lamps }), P = Y.P0, K = Y.K0
  return { N, Y, P, K, M: P.M, J: Y.J, L: lakeKit(c, P, N), S: swampKit(c, P, N), Z: boats(c, P), F: freight(c, P, K), D: dock(c, P, K), Q: roadKit(c, P),
    /** Lay a road and keep grass and trees off it. */
    lane(segs, at, type = 'dirt', half = 3.8) { const p = path(segs, at); this.Q.road(p, type); Y.track(p, half); return p } }
}
export { path }
