// Wave plan overlay: where each group of enemies starts, the way they run, and where they take cover. A plan to look at, not combat.
//   waves(c, PLAN)   PLAN: { note, list: [{ title, color, when, warn, zone: [x0, z0, x1, z1, y], people: [{ id, who, from: [x, z, y], to: [x, z, y], how }], next }], after }
// One switch per wave (keys 1, 2, 3...). Routes are found on the same floors and walls the walker uses, with every door open, so a route that
// cannot be walked shows up as a warning. Figures run their route and wait at the end.
import * as T from 'three'
const ST = .25
/** Shortest walkable route from a to b, as [x, y, z] points, or null. S is window.stage. */
export function route(S, a, b) {
  const were = S.doors.map(d => d.col.off); S.doors.forEach(d => { d.col.off = true })
  try {
    const at = p => { const x = Math.round(p[0] / ST), z = Math.round(p[1] / ST); return { x, z, y: S.floorAt(x * ST, z * ST, p[2]) } }, free = n => n.y !== null && !S.hit(n.x * ST, n.z * ST, n.y), snap = p => { const n = at(p); if (free(n)) return n; for (let r = 1; r < 9; r++) for (let i = -r; i <= r; i++) for (const [u, v] of [[i, -r], [i, r], [-r, i], [r, i]]) { const m = at([p[0] + u * ST, p[1] + v * ST, p[2]]); if (free(m) && Math.abs(m.y - p[2]) < .4) return m } return n } /* a chair in the way: use the nearest clear spot */, A = snap(a), B = snap(b), key = n => n.x + ',' + n.z + ',' + Math.round(n.y * 3)
    if (A.y === null || B.y === null || S.hit(A.x * ST, A.z * ST, A.y) || S.hit(B.x * ST, B.z * ST, B.y)) return null
    const heur = n => Math.hypot(n.x - B.x, n.z - B.z), buckets = [], push = n => { (buckets[Math.floor(n.g + heur(n))] ||= []).push(n) }, best = new Map([[key(A), 0]]); A.g = 0; push(A)
    for (let i = 0; i < buckets.length; i++) while (buckets[i]?.length) { const n = buckets[i].pop(); if (n.g > best.get(key(n))) continue
      if (n.x === B.x && n.z === B.z && Math.abs(n.y - B.y) < .3) { const out = []; for (let q = n; q; q = q.up) out.push([q.x * ST, q.y, q.z * ST]); return out.reverse() }
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const m = { x: n.x + dx, z: n.z + dz, up: n, g: n.g + Math.hypot(dx, dz) }; m.y = S.floorAt(m.x * ST, m.z * ST, n.y); if (m.y === null || n.y - m.y > .6 || S.hit(m.x * ST, m.z * ST, m.y)) continue; const k = key(m); if (best.has(k) && best.get(k) <= m.g) continue; best.set(k, m.g); push(m); if (Math.floor(m.g + heur(m)) < i) buckets[i].push(...buckets[Math.floor(m.g + heur(m))].splice(0)) } }
    return null
  } finally { S.doors.forEach((d, i) => { d.col.off = were[i] }) }
}
const label = (lines, bg, scale) => { const cv = document.createElement('canvas'), g = cv.getContext('2d'), F = i => (i ? '30px' : 'bold 42px') + ' system-ui'; const w = Math.max(...lines.map((t, i) => { g.font = F(i); return g.measureText(t).width })) + 40, h = 22 + lines.length * 44; cv.width = w; cv.height = h; g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; lines.forEach((t, i) => { g.font = F(i); g.fillText(t, w / 2, 48 + i * 40) }); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.scale.set(w / 100 * scale, h / 100 * scale, 1); s.renderOrder = 9; return s }

export function waves(c, plan) {
  const flat = (color, opacity = 1) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, side: T.DoubleSide, toneMapped: false, fog: false }), runs = []
  plan.list.forEach((w, n) => {
    const g = new T.Group(); g.userData.dynamic = true; c.scene.add(c.reg(String(n + 1), `Wave ${n + 1}: ${w.title} (${w.people.length})`, g, false))
    const [x0, z0, x1, z1, y] = w.zone, m = flat(w.color, .22), p = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), m); p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, y + .08, (z0 + z1) / 2); p.renderOrder = 5; g.add(p)
    const e = new T.LineLoop(new T.BufferGeometry().setFromPoints([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([a, b]) => new T.Vector3(a, y + .1, b))), new T.LineBasicMaterial({ color: w.color, depthTest: false, transparent: true })); e.renderOrder = 6; g.add(e); const s = label([`Starts wave ${n + 1}`], '#161a14e0', 1.5); s.position.set((x0 + x1) / 2, y + .7, (z0 + z1) / 2); g.add(s)
    let ready = false; const men = w.people.map(q => { const b = new T.Group(), mt = flat(w.color, .95), hat = flat(0x1c1a16, .95); for (const [a, h, d, yy, k] of [[.42, .8, .24, .02, hat], [.52, .66, .3, .82, mt], [.26, .26, .26, 1.5, flat(0xe0b48c, .95)], [.5, .05, .5, 1.75, hat], [.28, .16, .28, 1.79, hat]]) { const o = new T.Mesh(new T.BoxGeometry(a, h, d), k); o.position.y = yy + h / 2; o.renderOrder = 7; b.add(o) } b.position.set(q.from[0], q.from[2], q.from[1]); g.add(b); const t = label([q.id, q.who], '#' + new T.Color(w.color).multiplyScalar(.62).getHexString() + 'ee', 1.5); t.position.y = 3; b.add(t); return { q, b } })
    const lay = () => { ready = true; for (const man of men) { const { q } = man, pts = route(window.stage, q.from, q.to); if (!pts) { console.warn(`WAVES no route ${q.id}`); continue } console.debug(`WAVES route ${q.id} ${pts.length}`); const v = pts.map(a => new T.Vector3(a[0], a[1] + .12, a[2])).filter((a, i, all) => i % 3 === 0 || i === all.length - 1), curve = new T.CatmullRomCurve3(v, false, 'centripetal'); man.curve = curve; man.len = curve.getLength(); const tube = new T.Mesh(new T.TubeGeometry(curve, Math.max(12, v.length * 2), .07, 6), flat(w.color, .85)); tube.renderOrder = 6; g.add(tube)
        const ring = new T.Mesh(new T.RingGeometry(.42, .62, 28), flat(w.color)); ring.rotation.x = -Math.PI / 2; ring.position.set(q.to[0], v.at(-1).y, q.to[1]); ring.renderOrder = 6; g.add(ring); const dot = new T.Mesh(new T.CircleGeometry(.22, 20), flat(w.color)); dot.rotation.x = -Math.PI / 2; dot.position.set(q.from[0], v[0].y, q.from[1]); dot.renderOrder = 6; g.add(dot) } }
    runs.push({ g, men, lay, ready: () => ready, t0: null })
  })
  c.tick(now => { for (const r of runs) { if (!r.g.visible) { r.t0 = null; continue } if (!window.stage) continue; if (!r.ready()) r.lay(); r.t0 ??= now; const longest = Math.max(...r.men.map(m => m.len || 0)) / 3.6, t = (now - r.t0) % (longest + 5); for (const m of r.men) if (m.curve) { const k = Math.min(1, Math.max(0, t - 1) * 3.6 / m.len); m.b.position.copy(m.curve.getPointAt(k)); const d = m.curve.getTangentAt(Math.min(.999, k)); m.b.rotation.y = Math.atan2(d.x, d.z) } } })
  // the written plan, in the side panel
  const hex = k => '#' + new T.Color(k).getHexString(), box = document.createElement('div'); box.id = 'waves'
  box.innerHTML = `<h2>Wave plan (proposal)</h2><p class="note">${plan.note}</p>` + plan.list.map((w, n) => `<div style="border-left:4px solid ${hex(w.color)};padding:.1rem 0 .3rem .6rem;margin:.6rem 0"><b>Wave ${n + 1}: ${w.title}</b> · ${w.people.length} people <button data-wave="${n}">Show</button><p class="note"><b>Starts when:</b> ${w.when}<br><b>Warning you get:</b> ${w.warn}</p><ul>${w.people.map(p => `<li><b>${p.id} ${p.who}:</b> ${p.how}</li>`).join('')}</ul><p class="note"><b>Then:</b> ${w.next}</p></div>`).join('') + `<p class="note"><b>After the last wave:</b> ${plan.after}</p>`
  const facts = document.getElementById('facts'); facts?.previousElementSibling?.before(box); box.onclick = e => { const k = e.target.dataset?.wave; if (k === undefined) return; [...document.querySelectorAll('#views button')].find(b => b.textContent === `Wave ${+k + 1}`)?.click(); document.querySelector('canvas')?.scrollIntoView?.() }
}
/** Saved views, one per wave: each shows its own wave and hides the others. */
export const waveViews = (list, cams) => list.map((w, n) => [`Wave ${n + 1}`, cams[n][0], { ...cams[n][1], set: Object.fromEntries(list.map((_, i) => [String(i + 1), i === n])) }])
