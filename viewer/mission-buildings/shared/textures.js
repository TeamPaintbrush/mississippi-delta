// Hand-painted style surfaces, all drawn in code (no image files, nothing licensed). Each texture tiles.
// worldMat() maps them by world position, so bricks and boards line up across separate pieces.
import * as T from 'three'

let seed = 7
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a) }
export const reseed = n => { seed = n }

// tileable value noise, 0..1
function noiseField(size, cells, oct = 4) {
  const out = new Float32Array(size * size); let amp = 1, tot = 0
  for (let o = 0; o < oct; o++) { const n = cells << o, g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = rnd()
    for (let y = 0; y < size; y++) { const fy = y / size * n, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), a = (y0 % n) * n, b = ((y0 + 1) % n) * n
      for (let x = 0; x < size; x++) { const fx = x / size * n, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % n
        out[y * size + x] += amp * ((g[a + x0] * (1 - sx) + g[a + x1] * sx) * (1 - sy) + (g[b + x0] * (1 - sx) + g[b + x1] * sx) * sy) } }
    tot += amp; amp *= .55 }
  for (let i = 0; i < out.length; i++) out[i] /= tot
  return out
}
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })] }
const hex = c => [c >> 16 & 255, c >> 8 & 255, c & 255], css = (c, k = 1, a = 1) => { const [r, g, b] = hex(c); return `rgba(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0},${a})` }
// lay broad stains and fine grain over whatever is drawn
function weather(g, size, { dark = .28, grain = 14, cells = 4 } = {}) {
  const im = g.getImageData(0, 0, size, size), d = im.data, n = noiseField(size, cells, 5)
  for (let i = 0; i < n.length; i++) { const k = 1 - dark * Math.max(0, n[i] * 1.7 - .55), r = (rnd() - .5) * grain; d[i * 4] = d[i * 4] * k + r; d[i * 4 + 1] = d[i * 4 + 1] * k + r; d[i * 4 + 2] = d[i * 4 + 2] * k + r }
  g.putImageData(im, 0, 0)
}
// patches where the top coat has gone, showing what is under it
function peel(g, size, color, amount = .6, cells = 6) {
  const im = g.getImageData(0, 0, size, size), d = im.data, n = noiseField(size, cells, 5), c = hex(color)
  for (let i = 0; i < n.length; i++) if (n[i] > amount) { const k = Math.min(1, (n[i] - amount) * 22); for (let j = 0; j < 3; j++) d[i * 4 + j] = d[i * 4 + j] * (1 - k) + c[j] * (.82 + .3 * (n[(i * 7) % n.length])) * k }
  g.putImageData(im, 0, 0)
}
const tex = (c, srgb = true) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t }

function brick({ base = 0x96584a, mortar = 0xa99d8a, paint = null, peelAt = .56 } = {}) {
  const S = 1024, [c, g] = canvas(S), [bc, b] = canvas(S), rows = 24, cols = 8, h = S / rows, w = S / cols
  g.fillStyle = css(mortar); g.fillRect(0, 0, S, S); b.fillStyle = '#444'; b.fillRect(0, 0, S, S)
  for (let r = 0; r < rows; r++) for (let i = 0; i <= cols; i++) { const x = (i - (r % 2) / 2) * w, k = i === cols ? 0 : i, s = Math.sin((r * 37 + k * 91) * 12.9) * 43758, u = s - Math.floor(s), shade = .72 + u * .5
    const tone = u > .92 ? 0x6b4a42 : u < .1 ? 0xb08470 : base
    g.fillStyle = css(tone, shade); g.fillRect(x + 2.5, r * h + 2.5, w - 5, h - 5); g.fillStyle = 'rgba(255,225,190,.10)'; g.fillRect(x + 2.5, r * h + 2.5, w - 5, 3); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 2.5, r * h + h - 6, w - 5, 3.5)
    const v = 175 + u * 70 | 0; b.fillStyle = `rgb(${v},${v},${v})`; b.fillRect(x + 3, r * h + 3, w - 6, h - 6) }
  if (paint !== null) { const [p, pg] = canvas(S); pg.drawImage(c, 0, 0); pg.fillStyle = css(paint, 1, .9); pg.fillRect(0, 0, S, S); const im = pg.getImageData(0, 0, S, S), o = g.getImageData(0, 0, S, S), n = noiseField(S, 5, 5); for (let i = 0; i < n.length; i++) { const k = Math.max(0, Math.min(1, (peelAt - n[i]) * 24)); for (let j = 0; j < 3; j++) o.data[i * 4 + j] = o.data[i * 4 + j] * (1 - k) + im.data[i * 4 + j] * k } g.putImageData(o, 0, 0) }
  weather(g, S, { dark: .2, grain: 16, cells: 3 }); return { map: tex(c), bump: tex(bc, false) }
}
function boards({ base = 0x8a6a45, n = 8, gap = 0x2a1d12, vary = .28, coat = null, peelAt = .57, S = 512, len = 2 } = {}) { // boards run along u
  const [c, g] = canvas(S), [bc, b] = canvas(S), h = S / n
  for (let i = 0; i < n; i++) { g.fillStyle = css(base, 1 - vary / 2 + rnd(vary)); g.fillRect(0, i * h, S, h)
    for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(${rnd() > .5 ? '25,14,6' : '255,230,190'},${rnd(.02, .11)})`; g.fillRect(rnd(-60, S), i * h + rnd(h), rnd(40, S * .8), rnd(.6, 2)) }
    if (rnd() > .5) { const x = rnd(S), y = i * h + rnd(.3, .7) * h; g.fillStyle = 'rgba(40,22,10,.5)'; g.beginPath(); g.ellipse(x, y, 6, 3, 0, 0, 7); g.fill() } }
  if (coat !== null) { g.fillStyle = css(coat, 1, .9); g.fillRect(0, 0, S, S); peel(g, S, 0x8a8474, peelAt, 5) }
  b.fillStyle = '#ccc'; b.fillRect(0, 0, S, S)
  for (let i = 0; i < n; i++) { g.fillStyle = css(gap, 1, .8); g.fillRect(0, i * h, S, 2.2); b.fillStyle = '#222'; b.fillRect(0, i * h, S, 3); for (let k = 0; k < len; k++) { const x = (rnd() * S) | 0; g.fillStyle = css(gap, 1, .7); g.fillRect(x, i * h, 2, h); b.fillStyle = '#333'; b.fillRect(x, i * h, 2, h) } }
  weather(g, S, { dark: .3, grain: 12 }); return { map: tex(c), bump: tex(bc, false) }
}
function tin({ base = 0x9a9c94, rust = 0x9a4f25, amount = .5 } = {}) { // ribs run along v
  const S = 512, [c, g] = canvas(S), [bc, b] = canvas(S), n = 16, w = S / n
  g.fillStyle = css(base); g.fillRect(0, 0, S, S); peel(g, S, rust, amount, 4); peel(g, S, 0x6b3a20, amount + .13, 7)
  for (let i = 0; i < n; i++) { const l = g.createLinearGradient(i * w, 0, (i + 1) * w, 0); l.addColorStop(0, 'rgba(0,0,0,.34)'); l.addColorStop(.45, 'rgba(255,255,255,.2)'); l.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = l; g.fillRect(i * w, 0, w, S); const q = b.createLinearGradient(i * w, 0, (i + 1) * w, 0); q.addColorStop(0, '#111'); q.addColorStop(.5, '#eee'); q.addColorStop(1, '#111'); b.fillStyle = q; b.fillRect(i * w, 0, w, S) }
  for (const y of [0, S / 2]) { g.fillStyle = 'rgba(30,14,6,.55)'; g.fillRect(0, y, S, 4); for (let i = 0; i < n; i += 2) { g.fillStyle = 'rgba(110,52,20,.5)'; g.fillRect(i * w + w / 2 - 2, y + 4, 4, rnd(20, 110)) } }
  weather(g, S, { dark: .3, grain: 14 }); return { map: tex(c), bump: tex(bc, false) }
}
function speckle({ base, S = 512, dark = .32, grain = 26, cells = 4, cracks = 0, extra } = {}) {
  const [c, g] = canvas(S); g.fillStyle = css(base); g.fillRect(0, 0, S, S); if (extra) extra(g, S)
  for (let i = 0; i < cracks; i++) { let x = rnd(S), y = rnd(S), a = rnd(6.3); g.strokeStyle = 'rgba(30,24,18,.45)'; g.lineWidth = rnd(.8, 2); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { a += rnd(-.6, .6); x += Math.cos(a) * 16; y += Math.sin(a) * 16; g.lineTo(x, y) } g.stroke() }
  weather(g, S, { dark, grain, cells }); return { map: tex(c), bump: null }
}
// institutional wall: green paint to waist height, a dark stripe, cream above. One tile is one 3.2 m storey.
function plaster({ low = 0x7d9484, high = 0xd6caa9, stripe = 0x46554a, line = .36 } = {}) {
  const S = 1024, [c, g] = canvas(S), y = S * (1 - line); g.fillStyle = css(high); g.fillRect(0, 0, S, y); g.fillStyle = css(low); g.fillRect(0, y, S, S - y); peel(g, S, 0xb7a88c, .715, 6)
  g.fillStyle = css(stripe); g.fillRect(0, y - 7, S, 12)
  for (let i = 0; i < 26; i++) { const x = rnd(S), l = rnd(60, 300), q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, 'rgba(105,75,35,.22)'); q.addColorStop(1, 'rgba(105,75,35,0)'); g.fillStyle = q; g.fillRect(x, 0, rnd(6, 34), l) } // damp from the roof
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(35,28,20,${rnd(.12, .35)})`; g.lineWidth = rnd(1, 3); const x = rnd(S), v = y + rnd(S - y); g.beginPath(); g.moveTo(x, v); g.lineTo(x + rnd(-50, 50), v + rnd(-6, 6)); g.stroke() } // chair scuffs
  weather(g, S, { dark: .22, grain: 9, cells: 3 }); return { map: tex(c), bump: null }
}
function checker(a, b, n = 8) {
  const S = 1024, [c, g] = canvas(S), w = S / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = css((x + y) % 2 ? a : b, rnd(.88, 1.08)); g.fillRect(x * w, y * w, w, w); g.strokeStyle = 'rgba(20,16,10,.35)'; g.lineWidth = 1.6; g.strokeRect(x * w, y * w, w, w); if (rnd() > .9) { g.fillStyle = 'rgba(60,48,34,.55)'; g.beginPath(); g.moveTo(x * w, y * w); g.lineTo(x * w + rnd(20, w), y * w); g.lineTo(x * w, y * w + rnd(20, w)); g.fill() } }
  weather(g, S, { dark: .34, grain: 10, cells: 3 }); return { map: tex(c), bump: null }
}
function dirt() { // wide dirt street: ruts and stones
  return speckle({ base: 0x978063, S: 1024, dark: .26, grain: 26, cells: 5, extra: (g, S) => { for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '60,42,26' : '205,180,140'},${rnd(.15, .5)})`; g.beginPath(); g.ellipse(rnd(S), rnd(S), rnd(1, 4.5), rnd(1, 3), rnd(3), 0, 7); g.fill() } } })
}
function grass() {
  return speckle({ base: 0x606a3e, S: 1024, dark: .28, grain: 22, cells: 6, extra: (g, S) => { for (let i = 0; i < 9000; i++) { const x = rnd(S), y = rnd(S); g.strokeStyle = ['rgba(122,128,66,.5)', 'rgba(58,70,36,.6)', 'rgba(160,146,86,.4)'][rnd(3) | 0]; g.lineWidth = rnd(.8, 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-5, 5), y - rnd(5, 15)); g.stroke() } } })
}
function fence() {
  const S = 128, [c, g] = canvas(S); g.strokeStyle = '#b9b7aa'; g.lineWidth = 5; for (let i = -S; i <= S * 2; i += S / 2) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.moveTo(i, 0); g.lineTo(i - S, S); g.stroke() } return { map: tex(c), bump: null }
}

// concrete blocks, 16 x 8 in. One tile is 1.6 m
function cinder({ base = 0xa3a096, paint = null } = {}) {
  const S = 1024, [c, g] = canvas(S), [bc, b] = canvas(S), rows = 8, cols = 4, h = S / rows, w = S / cols; g.fillStyle = css(0x86837a); g.fillRect(0, 0, S, S); b.fillStyle = '#444'; b.fillRect(0, 0, S, S)
  for (let r = 0; r < rows; r++) for (let i = 0; i <= cols; i++) { const x = (i - (r % 2) / 2) * w, k = i % cols, s = Math.sin((r * 31 + k * 77) * 12.9) * 43758, u = s - Math.floor(s); g.fillStyle = css(base, .84 + u * .26); g.fillRect(x + 4, r * h + 4, w - 8, h - 8); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + 4, r * h + h - 9, w - 8, 5); b.fillStyle = '#ccc'; b.fillRect(x + 4, r * h + 4, w - 8, h - 8) }
  for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '40,38,34' : '225,220,205'},${rnd(.1, .4)})`; g.fillRect(rnd(S), rnd(S), rnd(1, 4), rnd(1, 4)) }
  if (paint !== null) { g.fillStyle = css(paint, 1, .8); g.fillRect(0, 0, S, S); peel(g, S, base, .6, 5) }
  weather(g, S, { dark: .3, grain: 16, cells: 3 }); return { map: tex(c), bump: tex(bc, false) }
}
const stones = n => (g, S) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() > .55 ? '176,170,158' : '30,29,28'},${rnd(.12, .4)})`; g.fillRect(rnd(S), rnd(S), rnd(1, 3.4), rnd(1, 3.4)) } }

const cacheT = {}, MAKE = {
  asphalt: () => speckle({ base: 0x5d5c59, S: 1024, dark: .2, grain: 20, cells: 3, extra: stones(9000) }), asphaltOld: () => speckle({ base: 0x7b776d, S: 1024, dark: .3, grain: 24, cells: 3, cracks: 9, extra: stones(12000) }),
  mud: () => speckle({ base: 0x54462f, S: 512, dark: .4, grain: 18, cells: 4 }), cinder: () => cinder(), cinderPaint: () => cinder({ paint: 0x8fa79a }),
  brick: () => brick(), brickCream: () => brick({ paint: 0xd9cdae }), brickDark: () => brick({ base: 0x6d3a2e, mortar: 0x7d705f }),
  floorboards: () => boards({ base: 0x8b6843 }), porch: () => boards({ base: 0x8d8674, vary: .22 }), furniture: () => boards({ base: 0x7b4d2c, n: 3, vary: .12, gap: 0x51301a, len: 0 }), oldwood: () => boards({ base: 0x9a9281, n: 8 }), mintwood: () => boards({ coat: 0x8fa89a, n: 6, len: 0 }), ceiling: () => boards({ coat: 0xddd6bd, n: 8, len: 0, peelAt: .71 }), creamwood: () => boards({ coat: 0xd9cdae, n: 6, len: 0, peelAt: .64 }),
  tin: () => tin(), tinRust: () => tin({ base: 0x8c7a6a, amount: .42 }), concrete: () => speckle({ base: 0xa8a190, cracks: 5 }), concreteDark: () => speckle({ base: 0x77736a, cracks: 7, dark: .42 }), roofTar: () => speckle({ base: 0x5a564e, dark: .4, grain: 34, cracks: 3 }),
  plaster: () => plaster(), plasterWarm: () => plaster({ low: 0x6e4a32, high: 0xcdb78c, stripe: 0x3f2a1c, line: .34 }), plasterCell: () => plaster({ low: 0x8a8c80, high: 0xb9b5a3, stripe: 0x5e6158, line: .45 }), plasterBlue: () => plaster({ low: 0x5e7380, high: 0xcfc9b4, stripe: 0x3a4850 }),
  lobbyTile: () => checker(0xcfc4a4, 0x4f6358), officeTile: () => checker(0xb7ac90, 0xa79c80), dirt, grass, gravel: () => speckle({ base: 0x9a907c, S: 1024, dark: .16, grain: 62, cells: 3 }),
  carpet: () => speckle({ base: 0x5b2f2a, dark: .35, grain: 20, cells: 3, extra: (g, S) => { g.strokeStyle = 'rgba(205,160,90,.5)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i + .5) * S / 4, y = (j + .5) * S / 4; g.beginPath(); g.moveTo(x, y - 36); g.lineTo(x + 36, y); g.lineTo(x, y + 36); g.lineTo(x - 36, y); g.closePath(); g.stroke() } } }),
  metalGreen: () => { const t = speckle({ base: 0x6b7a68, dark: .25, grain: 8 }); return t }, metalGray: () => speckle({ base: 0x7c7f7b, dark: .28, grain: 9 }), fence,
}
const cacheM = new Map()
/** A weathered surface mapped by world position. size = metres one tile covers. */
export function worldMat(name, size = 2, o = {}) {
  const key = name + size + JSON.stringify(o); if (cacheM.has(key)) return cacheM.get(key)
  const t = cacheT[name] ||= MAKE[name](), { grime = 0, coat = null, ...rest } = o // coat: [colour, share covered 0-1, blotch size in metres], a worn coat of paint or rust that never repeats
  const m = new T.MeshStandardMaterial({ map: t.map, bumpMap: t.bump || null, bumpScale: t.bump ? 2.2 : 0, roughness: .92, metalness: 0, ...rest })
  m.userData.tile = Array.isArray(size) ? size : [size, size]
  // grime: damp and dirt creeping up from the ground, broken up by large blotches
  const cc = coat && new T.Color(coat[0]), n3 = v => v.toFixed(3)
  if (grime || coat) m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGrime;varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrime=(modelMatrix*vec4(position,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGrime;varying vec3 vWN;float gh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
${coat ? `vec3 qn=abs(vWN);vec2 qp=(qn.y>.5?vGrime.xz:qn.x>.5?vGrime.zy:vGrime.xy)/${n3(coat[2] || 2.4)};
float qk=gn(qp+7.)*.5+gn(qp*2.7+3.)*.27+gn(qp*8.1)*.15+gn(qp*23.)*.08;float ql=dot(diffuseColor.rgb,vec3(.3,.55,.15));
float qm=1.-smoothstep(${n3(.2 + coat[1] * .5)},${n3(.235 + coat[1] * .5)},qk);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${n3(cc.r)},${n3(cc.g)},${n3(cc.b)})*(.8+.9*ql)*(.9+.2*gn(qp*.7+20.)),qm*.93);` : ''}
float ga=vGrime.x+vGrime.z,gb=gn(vec2(ga*.55,vGrime.y*.4))*.6+gn(vec2(ga*2.3,vGrime.y*1.1))*.4;
float gd=1.-smoothstep(.0,1.5,vGrime.y-gb*1.1);
diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.54,.42),gd*${(+grime).toFixed(2)});
float gs=gn(vec2(ga*5.,3.))*gn(vec2(ga*.8,vGrime.y*.15));diffuseColor.rgb*=1.-gs*.38*${(+grime).toFixed(2)};`)
  }
  if (grime || coat) m.customProgramCacheKey = () => 'grime' + grime + coat
  cacheM.set(key, m); return m
}

/** Paint something flat (sign, poster, map). draw(g,w,h). */
export function art(w, h, draw, o = {}) { const [c, g] = canvas(w, h); draw(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return new T.MeshStandardMaterial({ map: t, roughness: .85, ...o }) }
export const wornSign = (g, w, h, color, amount = 240) => { for (let i = 0; i < amount; i++) { g.fillStyle = css(color, rnd(.7, 1.1), rnd(.12, .5)); g.beginPath(); g.ellipse(rnd(w), rnd(h), rnd(1, 7), rnd(.5, 3), rnd(3), 0, 7); g.fill() } }
export { css }
