// The trap wood on the west side, the hiding places all over the compound, and the trees.
import { rnd } from '../../shared/textures.js'
import { PITS } from './size.js'
export function woods(c, { Y, N, L, S, P, J, M, Z, lake }) {
  // ---- trap wood: a bait camp in the middle, and everything round it wants to hurt you
  for (const p of PITS.slice(0, 2)) Y.stakePit(p, 2)
  Y.sign(-80, 40, 1, [['TRAPS', .34, .4], ['WE WARNED YOU', .76, .2]], { w: 1.8, h: 1, y: 1 }); Y.sign(-104, 62, 0, [['KEEP OUT', .5, .42]], { w: 1.6, h: .7, y: 1 })
  Y.fire(-116, 20); c.bar([-118.6, 0, 16.4], [-118.6, 1.9, 18], .05, M.old); c.bar([-118.6, 0, 19.6], [-118.6, 1.9, 18], .05, M.old); c.bar([-122.4, 0, 18], [-118.6, 1.9, 18], .05, M.old); for (const s of [-1, 1]) { const t = c.box(4, .03, 2.4, -120.6, .7, 18 + s * .82, Y.P0.M.cloth); t.rotation.x = s * 1.05; t.rotation.z = .12 } P.crate(-113, 0, 18, .7, .3); P.crate(-113.2, 0, 21.6, .6, .1)   // looks like a camp with a full crate. It is bait
  for (const [a, b, p, q] of [[-104, 18, -104, 22.6], [-109, 34, -109, 39], [-121, 24, -117, 26], [-100, 50, -96, 47]]) Y.tripwire(a, b, p, q)
  for (const [x, z] of [[-106, 13], [-108.6, 21], [-115, 24], [-101, 40], [-115, 38], [-122, 14], [-104, 46], [-97, 26], [-110, 4]]) Y.jaw(x, z)
  Y.deadfall(-103, 6, 1); Y.deadfall(-114, 46, 0); for (const [x, z] of [[-118, 32], [-99, 34], [-106, 54]]) Y.snare(x, z)
  // ---- places to hide, for the player and for them
  Y.stand(-122, 40, 1); Y.stand(-90, 26, 2); Y.stand(62, 24, 3); Y.stand(86, 6, 3); Y.stand(22, 62, 3)
  Y.blind(-100, 60, 3); Y.blind(-70, -52, 2); Y.blind(50, -53, 2); Y.blind(92, 24, 3); Y.blind(-84, 14, 1)
  Y.outhouse(-49, 40, 1); Y.outhouse(54, -20, 3); Y.outhouse(-80, -30, 0); Y.outhouse(60, 78, 2); Y.cellar(-18, 58, 0); Y.woodpile(-52, 34, 0, 4); Y.woodpile(60, 60, 1, 4); Y.woodpile(82, -20, 0)
  Z.capsized(-34, -54, .4, { color: 0x5a6b4e }); Z.capsized(56, -50, 1.2, { color: 0x84402e }); Z.ribs(92, -44, .5, { roll: .3 }); S.log(-78, 22, 0, 6); S.log(-126, 2, 1, 6); S.log(70, 40, 0, 6); S.log(24, 76, 1, 5); S.sunkCar(120, 60)
  for (const [x, z, k] of [[-86, 74, 'truck'], [-108, 72, 'sedan'], [66, 12, 'van'], [-60, -28, 'truck'], [92, 48, 'sedan']]) Y.wreck(x, z, rnd(6), { kind: k, sink: .25 })
  // ---- water's edge
  S.dead(-118, -26, 11); S.dead(-86, -62, 12); S.dead(60, -70, 11); S.dead(116, 0, 10); S.dead(-96, -22, 9); S.gator(-26, -56.6, .4); S.gator(66, -55, 1); S.gator(112, 52, 1); L.drifter(S, -20, -80, 8); L.drifter(S, 46, -80, 9); L.drifter(S, -84, -76, 7); L.heron(4, -58, -.2, 1); L.heron(-70, -54, -.2, 2); L.heron(86, -52, -.2, .5); S.knees(-114, -30); S.knees(50, -57)
  for (const [x, z] of [[-60, -56], [-28, -59], [34, -59], [64, -57], [96, -48], [118, -14], [-110, -44]]) S.cattails(x, z, 1.4)
  // ---- trees: thick in the trap wood and behind every dead end, open round the yard
  const R = (a, b, p, q) => () => [rnd(a, p), rnd(b, q)]
  Y.woods(120, R(-136, -30, -72, 92)); Y.woods(46, R(-72, 64, -14, 112)); Y.woods(46, R(16, 78, 120, 112)); Y.woods(50, R(56, -46, 122, 34)); Y.woods(34, R(62, 50, 124, 80)); Y.woods(20, R(-62, 20, -40, 60)); Y.woods(26, R(-94, -50, -50, -26)); Y.woods(22, R(48, 24, 92, 66)); Y.woods(20, R(24, -56, 60, -40)); Y.woods(60, () => { const s = rnd() < .5 ? -1 : 1; return [s * rnd(6, 130), rnd(112, 140)] })
  lake.plants(S, { box: [-137, -118, 137, 116], open: [[-58, -90, -42, -56], [6, -82, 34, -52]], reeds: 6200, grass: 9000, cypress: 30, lilies: 22, far: 300 })
  Y.lit(2600, () => [rnd(-134, -76), rnd(-24, 90)], { color: 0x6c7640, tall: .8 }); Y.finish(); L.mist(-120, -90, 120, -40, 20); void N; void J
}
