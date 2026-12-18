"""Draws delta-loop-map.svg and .html: all six locations on a Delta Loop layout, each with a highlighted boundary.
A proposed, compressed layout (metres, about 2.6 km by 1.7 km). Run: python build_delta_loop_map.py
Layout idea from references/concepts/Mississippi Delta_ Delta Loop Map-1.png (inspiration only)."""
import math, random
from pathlib import Path
from xml.sax.saxutils import escape
R = random.Random(11)
S, W_U, H_U = 0.6, 2600, 1700
def X(x): return x * S
def Y(z): return z * S

def smooth(pts, n=14):
    p = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            f = lambda a, b, c, d: .5 * ((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3)
            out.append((f(p[i-1][0], p[i][0], p[i+1][0], p[i+2][0]), f(p[i-1][1], p[i][1], p[i+1][1], p[i+2][1])))
    out.append(pts[-1]); return out
def smooth_closed(pts, n=10):
    k = len(pts); p = [pts[-1]] + pts + [pts[0], pts[1]]; out = []
    for i in range(1, k + 1):
        for j in range(n):
            t = j / n
            f = lambda a, b, c, d: .5 * ((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3)
            out.append((f(p[i-1][0], p[i][0], p[i+1][0], p[i+2][0]), f(p[i-1][1], p[i][1], p[i+1][1], p[i+2][1])))
    return out
def inside(pt, poly):
    x, z = pt; c = False
    for i in range(len(poly)):
        (x1, z1), (x2, z2) = poly[i], poly[(i + 1) % len(poly)]
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1: c = not c
    return c
def dist(line, x, z): return min(math.hypot(x - a, z - b) for a, b in line)
def seg_hit(a, b, c, d):
    r = (b[0]-a[0], b[1]-a[1]); s = (d[0]-c[0], d[1]-c[1]); den = r[0]*s[1] - r[1]*s[0]
    if abs(den) < 1e-9: return None
    t = ((c[0]-a[0])*s[1] - (c[1]-a[1])*s[0]) / den; u = ((c[0]-a[0])*r[1] - (c[1]-a[1])*r[0]) / den
    return (a[0] + t*r[0], a[1] + t*r[1]) if 0 <= t <= 1 and 0 <= u <= 1 else None

layers = {k: [] for k in ('ground','swamp','fields','water','rail','roads','bridges','areas','shadow','roofs','trees','route','labels')}
def poly(layer, line, color, w, extra='', cap='round'):
    pts = ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in line)
    layers[layer].append(f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="{w*S:.1f}" stroke-linecap="{cap}" stroke-linejoin="round" {extra}/>')
def label(x, z, s, size=14, bold=False, color='#2b2a1f', layer='labels'):
    layers[layer].append(f'<text x="{X(x):.0f}" y="{Y(z):.0f}" font-size="{size}" fill="{color}" text-anchor="middle"{" font-weight=\"bold\"" if bold else ""} style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3.5px">{escape(s)}</text>')

# ---- the six locations (boundaries are proposals)
LOC = {
 'main':  dict(name='Bayou Main Street', gang='Piney Woods Outlaws', color='#b56a2d', n=96, num=3,
               pts=[(820,650),(1050,590),(1290,640),(1330,800),(1180,930),(900,920),(790,790)], c=(1060,770),
               sub=[('Industrial outskirts (Map 05)',[(560,470),(760,440),(820,560),(700,650),(540,600)],16)]),
 'water': dict(name='Town at the Water', gang='Black Bayou Reapers', color='#355d80', n=51, num=1,
               pts=[(250,1130),(520,1090),(760,1200),(780,1380),(560,1470),(280,1420),(190,1280)], c=(500,1280),
               sub=[('Floodplain road (Map 06)',[(800,1230),(990,1260),(1000,1370),(800,1400)],3)]),
 'swamp': dict(name='Swamp Crossing', gang='Gator Boys', color='#516537', n=40, num=2,
               pts=[(1060,1200),(1330,1150),(1600,1230),(1640,1420),(1360,1500),(1080,1430)], c=(1340,1320),
               sub=[('Ghost hamlet (Map 07)',[(1650,1330),(1830,1300),(1910,1420),(1750,1500),(1650,1450)],5)]),
 'levee': dict(name='Levee Road', gang='Levee Kings', color='#973f38', n=24, num=4,
               pts=[(1900,420),(2150,360),(2330,600),(2350,1000),(2180,1160),(1990,1080),(1960,760)], c=(2150,760),
               sub=[('Farm grid (Map 04)',[(2020,900),(2260,880),(2290,1080),(2090,1110)],6)]),
 'rest':  dict(name='Highway Rest Stops', gang='Long Haulers', color='#7a6a8f', n=16, num=5,
               pts=[(1640,150),(1960,140),(1990,330),(1650,330)], c=(1810,240),
               extra=[[(700,170),(900,170),(900,320),(700,320)],[(1990,1290),(2200,1300),(2210,1430),(2000,1440)]],
               sub=[('Service row (Map 11)',[(1700,340),(1960,350),(1960,410),(1700,400)],4)]),
 'memphis': dict(name='Memphis (never reached)', gang='Finale areas, off the map', color='#5b6770', n=0, num=6,
               pts=[(1050,0),(1400,0),(1400,95),(1050,95)], c=(1225,45),
               sub=[('Bluff approach (Map 03, optional)',[(1130,100),(1370,100),(1370,215),(1130,215)],0)]),
}
loop = smooth_closed([(1300,230),(1800,240),(2250,380),(2420,760),(2300,1200),(1900,1500),(1300,1590),(700,1530),(300,1230),(190,760),(380,380),(800,250)], 12)
river = smooth([(1520,0),(1560,230),(1560,450),(1600,700),(1470,940),(1250,1100),(950,1200),(700,1290),(420,1400),(150,1520)], 14)
creek = smooth([(560,980),(900,970),(1150,1010),(1250,1100)], 10)
roads = {
 'main_west': (smooth([(1050,780),(700,770),(190,760)]), 'county', 'Main Street west road'),
 'main_east': (smooth([(1050,780),(1300,775),(1585,760),(1950,745),(2420,760)]), 'county', 'Main Street east road'),
 'main_north': (smooth([(1100,650),(1190,450),(1300,230)]), 'county', 'North road to Memphis'),
 'main_south': (smooth([(1100,920),(1150,1060),(1230,1190),(1320,1320),(1300,1590)]), 'county', 'Main road through Swamp Crossing'),
 'causeway': (smooth([(700,1320),(900,1290),(1100,1260),(1230,1230)]), 'county', 'Causeway'),
 'water_loop': (smooth([(480,1300),(380,1340),(300,1232)]), 'dirt', 'Water town road'),
 'levee': (smooth([(1950,320),(2120,520),(2150,800),(2140,1100),(2000,1250)]), 'gravel', 'Levee crest road'),
 'north_hwy': (smooth([(1300,230),(1300,110),(1300,0)]), 'hwy', 'Highway to Memphis'),
 'ghost': (smooth([(1480,1420),(1650,1405),(1760,1350),(1850,1400),(1760,1460),(1650,1440)]), 'dirt', 'Ghost hamlet loop'),
 'farm1': (smooth([(1960,790),(2100,860),(2150,900)]), 'dirt', 'Farm track'),
 'farm2': (smooth([(600,760),(560,600),(620,480)]), 'dirt', 'Service road to the industrial outskirts'),
 'farm3': (smooth([(1300,780),(1400,900),(1470,940)]), 'dirt', 'Back track'),
 'truckstop': (smooth([(1800,240),(1830,330),(1830,400)]), 'county', 'Service lane'),
}
rail = smooth([(480,420),(660,540),(850,690),(1050,800)], 8)

# ---- ground, water, swamp, fields
layers['ground'].append(f'<rect width="{W_U*S:.0f}" height="{H_U*S:.0f}" fill="#d3dba4"/>')
bay = smooth_closed([(0,1330),(240,1380),(470,1470),(520,1600),(300,1700),(0,1700)], 8)
layers['water'].append(f'<polygon points="{" ".join(f"{X(x):.0f},{Y(z):.0f}" for x,z in bay)}" fill="#3e6d78"/>')
poly('water', river, '#3e6d78', 70); poly('water', river, '#8dbcc0', 52); poly('water', creek, '#3e6d78', 34); poly('water', creek, '#8dbcc0', 22)
ponds = [(1380,1330,260,160),(1540,1060,120,90),(2250,1440,170,90),(220,420,150,110),(2200,260,110,80),(900,1480,140,70)]
for cx, cz, rx, rz in ponds:
    layers['swamp'].append(f'<ellipse cx="{X(cx):.0f}" cy="{Y(cz):.0f}" rx="{rx*S:.0f}" ry="{rz*S:.0f}" fill="#a3b284" stroke="#6f8156" stroke-width="2"/>')
swamp_zones = [(1380,1330,330,200),(1560,1060,200,140),(250,450,230,170),(2250,1440,260,140),(850,1500,230,110)]
fields = [(1980,880,260,220),(2060,480,150,100),(450,640,150,110),(1700,640,240,160),(980,1080,0,0),(700,1050,170,100),(2350,1050,0,0),(1050,200,190,60)]
for cx, cz, w, d in fields:
    if not w: continue
    layers['fields'].append(f'<rect x="{X(cx-w/2):.0f}" y="{Y(cz-d/2):.0f}" width="{w*S:.0f}" height="{d*S:.0f}" fill="#c9b66d" stroke="#8a7a3b" stroke-width="1.5" opacity=".75"/>')
    for k in range(1, int(d / 28)):
        layers['fields'].append(f'<line x1="{X(cx-w/2):.0f}" y1="{Y(cz-d/2+k*28):.0f}" x2="{X(cx+w/2):.0f}" y2="{Y(cz-d/2+k*28):.0f}" stroke="#8a7a3b" stroke-width=".8" opacity=".6"/>')

# ---- roads, bridges, rail
poly('rail', rail, '#6b6b6b', 6); poly('rail', rail, '#d8d8d8', 3, 'stroke-dasharray="6 7"', 'butt')
RC = {'hwy':('#3a3a3a',18),'county':('#5c5c5c',11),'gravel':('#8c8466',9),'dirt':('#b39463',6)}
poly('roads', loop, '#2a2a2a', 20); poly('roads', loop, '#e0b63d', 1.6, 'stroke-dasharray="14 12"', 'butt')
for key, (line, kind, name) in roads.items():
    col, w = RC[kind]; poly('roads', line, col, w, f'><title>{escape(name)}</title></polyline' if False else '')
allroad = [loop] + [r[0] for r in roads.values()]
for nm, line, wr in [('River bridge', river, 70)]:
    for rl in allroad:
        for i in range(0, len(rl) - 1):
            for j in range(0, len(line) - 1):
                h = seg_hit(rl[i], rl[i+1], line[j], line[j+1])
                if h:
                    ang = math.degrees(math.atan2(rl[i+1][1]-rl[i][1], rl[i+1][0]-rl[i][0]))
                    layers['bridges'].append(f'<g transform="translate({X(h[0]):.0f} {Y(h[1]):.0f}) rotate({ang:.0f})"><rect x="{-22*S:.0f}" y="{-8*S:.0f}" width="{44*S:.0f}" height="{16*S:.0f}" fill="#8a5a2b" stroke="#3b2412" stroke-width="1.5"><title>Bridge</title></rect></g>')
label(1290, 1070, 'Bayou', 14, False, '#2d5560')

# ---- trees
road_pts = loop[::2] + [p for r in roads.values() for p in r[0][::2]] + river[::2] + creek[::2]
zones_poly = {k: smooth_closed(v['pts'], 6) for k, v in LOC.items()}
subs_poly = {(k, s[0]): smooth_closed(s[1], 6) for k, v in LOC.items() for s in v['sub']}
extras_poly = [smooth_closed(e, 6) for e in LOC['rest']['extra']]
town_polys = list(zones_poly.values()) + list(subs_poly.values()) + extras_poly
tcount = 0; tries = 0
while tcount < 1900 and tries < 30000:
    tries += 1; x, z = R.uniform(10, W_U - 10), R.uniform(10, H_U - 10)
    near_sw = any(((x-cx)/rx)**2 + ((z-cz)/rz)**2 < 1 for cx, cz, rx, rz in swamp_zones)
    if not near_sw and R.random() < .35: continue
    if dist(road_pts, x, z) < 32 or any(inside((x, z), p) for p in town_polys): continue
    if any(cx-w/2-10 < x < cx+w/2+10 and cz-d/2-10 < z < cz+d/2+10 for cx, cz, w, d in fields if w): continue
    if inside((x, z), bay): continue
    r = R.uniform(6, 11); cyp = near_sw
    layers['trees'].append(f'<circle cx="{X(x):.0f}" cy="{Y(z):.0f}" r="{r*S:.1f}" fill="{"#4e6a3c" if cyp else "#5f8244"}" stroke="#2f4426" stroke-width=".8" opacity=".9"/>')
    tcount += 1

# ---- boundaries (highlights) and buildings
def region(poly_pts, loc, title, sub=False):
    pts = ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in poly_pts)
    c = LOC[loc]['color']
    layers['areas'].append(f'<polygon class="area{" sub" if sub else ""}" data-loc="{loc}" points="{pts}" fill="{c}" fill-opacity="{.16 if sub else .22}" stroke="{c}" stroke-width="{3 if sub else 5}" {"stroke-dasharray=\"10 7\" " if sub else ""}stroke-linejoin="round"><title>{escape(title)}</title></polygon>')
counts = {}
def place(loc, polygon, n, name):
    c = 0; tries = 0
    minx = min(p[0] for p in polygon); maxx = max(p[0] for p in polygon); minz = min(p[1] for p in polygon); maxz = max(p[1] for p in polygon)
    placed = []
    while c < n and tries < 20000:
        tries += 1; x, z = R.uniform(minx, maxx), R.uniform(minz, maxz)
        if not inside((x, z), polygon) or dist(river[::2] + creek[::2], x, z) < 40: continue
        if any(math.hypot(x-a, z-b) < 22 for a, b in placed): continue
        placed.append((x, z)); c += 1
        w, d = R.uniform(10, 17), R.uniform(8, 13); rot = R.choice([0, 0, 0, 90, 12, -15])
        tr = f'transform="rotate({rot} {X(x):.0f} {Y(z):.0f})"'
        roof = R.choice(['#7d6a55','#8a5f48','#6f7a6d','#9a8467','#5e6b73'])
        layers['shadow'].append(f'<rect x="{X(x-w/2)+2:.0f}" y="{Y(z-d/2)+2:.0f}" width="{w*S:.0f}" height="{d*S:.0f}" fill="#0003" {tr}/>')
        layers['roofs'].append(f'<rect x="{X(x-w/2):.0f}" y="{Y(z-d/2):.0f}" width="{w*S:.0f}" height="{d*S:.0f}" fill="{roof}" stroke="#4b2a1d" stroke-width="1" {tr}><title>{escape(name)}</title></rect>')
    return c
for k, v in LOC.items():
    shapes = [(v['pts'], v['name'], False)] + [(e, v['name'] + ' (rest area)', False) for e in v.get('extra', [])]
    for pts, nm, sub in shapes: region(smooth_closed(pts, 10), k, f"{v['name']} · {v['gang']}")
    for sname, spts, sn in v['sub']: region(smooth_closed(spts, 10), k, f"{v['name']} · {sname}", True)
    if v['n']:
        own = v['n'] - sum(s[2] for s in v['sub'])
        if k == 'rest':
            counts[k] = place(k, zones_poly[k], 8, v['name']) + place(k, extras_poly[0], 2, v['name']) + place(k, extras_poly[1], 2, v['name'])
        else: counts[k] = place(k, zones_poly[k], own, v['name'])
        for sname, spts, sn in v['sub']:
            if sn: counts[k] += place(k, subs_poly[(k, sname)], sn, f"{v['name']} · {sname}")
    cx, cz = v['c']
    label(cx, cz - (170 if k in ('main','swamp','levee','water') else 0) + (-40 if k == 'rest' else 0), v['name'], 20, True, v['color'], 'labels')
    label(cx, cz - (146 if k in ('main','swamp','levee','water') else -22) + (-40 if k == 'rest' else 0), v['gang'], 13, False, '#3b2f20', 'labels')
    for sname, spts, sn in v['sub']:
        sx = sum(p[0] for p in spts) / len(spts); sz = sum(p[1] for p in spts) / len(spts)
        label(sx, sz, sname, 12, False, '#3b2f20', 'labels')
label(800, 150, 'North rest area', 12); label(2100, 1280, 'South rest area', 12)

# ---- route north (numbers)
rt = smooth([LOC[k]['c'] for k in ('water','swamp','main','levee')] + [(1810,240),(1300,60)], 14)
poly('route', rt, '#c0562f', 5, 'stroke-dasharray="16 10" opacity=".85"')
for k, v in LOC.items():
    cx, cz = v['c']
    layers['route'].append(f'<g><circle cx="{X(cx):.0f}" cy="{Y(cz):.0f}" r="15" fill="#c0562f" stroke="#fff" stroke-width="2"/><text x="{X(cx):.0f}" y="{Y(cz)+5:.0f}" font-size="15" font-weight="bold" fill="#fff" text-anchor="middle">{v["num"]}</text></g>')
# scale bar and compass
sbx, sbz = 80, 1640
layers['labels'].append(f'<g><rect x="{X(sbx):.0f}" y="{Y(sbz):.0f}" width="{500*S:.0f}" height="7" fill="#2b2a1f"/><rect x="{X(sbx+500):.0f}" y="{Y(sbz):.0f}" width="{500*S:.0f}" height="7" fill="#f3ecd2" stroke="#2b2a1f"/><text x="{X(sbx):.0f}" y="{Y(sbz)-6:.0f}" font-size="12" fill="#2b2a1f" style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3px">0</text><text x="{X(sbx+1000):.0f}" y="{Y(sbz)-6:.0f}" font-size="12" text-anchor="end" fill="#2b2a1f" style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3px">1 km (compressed layout)</text></g>')
layers['labels'].append(f'<g font-size="14" font-weight="bold" fill="#2b2a1f" style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3px"><text x="{X(2490):.0f}" y="{Y(1560):.0f}" text-anchor="middle">N</text><path d="M{X(2490):.0f} {Y(1580):.0f} l-8 26 l8 -7 l8 7 z" fill="#2b2a1f"/></g>')

order = ['ground','swamp','fields','water','rail','roads','bridges','areas','shadow','roofs','trees','route','labels']
body = '\n'.join(f'<g id="{k}">{"".join(layers[k])}</g>' for k in order)
svg = (f'<svg id="map" xmlns="http://www.w3.org/2000/svg" width="{W_U*S:.0f}" height="{H_U*S:.0f}" viewBox="0 0 {W_U*S:.0f} {H_U*S:.0f}" font-family="Georgia, serif">{body}</svg>')
here = Path(__file__)
here.with_name('delta-loop-map.svg').write_text(svg.replace(' id="map"', ''), encoding='utf-8')
btn = ''.join(f'<button data-loc="{k}" style="border-left:12px solid {v["color"]}"><b>{v["num"]}. {v["name"]}</b><br><small>{escape(v["gang"])}{"" if not v["n"] else " · " + str(v["n"]) + " buildings"}</small></button>' for k, v in LOC.items())
css_focus = ''.join(f'#map[data-focus="{k}"] .area[data-loc="{k}"]{{fill-opacity:.5;stroke-width:8}}' for k in LOC)
html = '''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Delta Loop: the six locations</title>
<style>body{margin:0;padding:16px;background:#1b211d;color:#f1e8d0;font:14px "Segoe UI",Arial,sans-serif}svg{width:100%;height:auto;border:2px solid #4b2a1d}a{color:#e8b84b}label{margin-right:14px}
.wrap{display:grid;grid-template-columns:230px 1fr;gap:14px}.side{display:flex;flex-direction:column;gap:6px}button{background:#2a332d;color:#f1e8d0;border:0;padding:8px 10px;text-align:left;cursor:pointer;font:inherit}button:hover,button.on{background:#43503f}
#map[data-focus] .area{fill-opacity:.06;stroke-opacity:.35}__CSS__ .note{font-size:12px;opacity:.8}</style></head><body>
<h1>Delta Loop · the six locations</h1>
<p>A proposed, compressed layout (about 2.6 km by 1.7 km). Boundaries, roads and distances are first guesses. Solid outlines are locations; dashed outlines are areas inside them. The route north is numbered 1 to 6. <a href="../locations/README.md">Locations</a></p>
<p><label><input type="checkbox" checked data-g="trees"> Trees</label><label><input type="checkbox" checked data-g="fields"> Fields</label><label><input type="checkbox" checked data-g="roofs"> Buildings</label><label><input type="checkbox" checked data-g="areas"> Boundaries</label><label><input type="checkbox" checked data-g="route"> Route</label><label><input type="checkbox" checked data-g="labels"> Labels</label></p>
<div class="wrap"><div class="side"><b>Click a location to highlight it</b>__BTN__<button id="all">Show all</button><p class="note">Memphis is never reached. Its box is the exit at the top of the map, and the bluff approach is optional.</p></div>__SVG__</div>
<script>const m=document.getElementById('map');document.querySelectorAll('[data-g]').forEach(c=>c.onchange=()=>document.getElementById(c.dataset.g).style.display=c.checked?'':'none');
document.querySelectorAll('button[data-loc]').forEach(b=>b.onclick=()=>{m.dataset.focus=b.dataset.loc;document.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
document.getElementById('all').onclick=()=>{delete m.dataset.focus;document.querySelectorAll('button').forEach(x=>x.classList.remove('on'))}</script></body></html>'''
html = html.replace('__CSS__', css_focus).replace('__BTN__', btn).replace('__SVG__', svg)
here.with_name('delta-loop-map.html').write_text(html, encoding='utf-8')
print(counts, tcount, 'trees')
