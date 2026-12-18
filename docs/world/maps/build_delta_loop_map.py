"""Draws delta-loop-map.svg and .html: all six locations on a Delta Loop layout, each with a highlighted boundary.
A proposed, compressed layout (metres, about 2.6 km by 1.7 km). Run: python build_delta_loop_map.py
Layout idea from references/concepts/Mississippi Delta_ Delta Loop Map-1.png (inspiration only)."""
import json, math, random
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

layers = {k: [] for k in ('ground','swamp','fields','water','rail','roads','bridges','areas','shadow','roofs','trees','route','labels','links')}
def poly(layer, line, color, w, extra='', cap='round'):
    pts = ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in line)
    layers[layer].append(f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="{w*S:.1f}" stroke-linecap="{cap}" stroke-linejoin="round" {extra}/>')
def label(x, z, s, size=14, bold=False, color='#2b2a1f', layer='labels'):
    layers[layer].append(f'<text x="{X(x):.0f}" y="{Y(z):.0f}" font-size="{size}" fill="{color}" text-anchor="middle"{" font-weight=\"bold\"" if bold else ""} style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3.5px">{escape(s)}</text>')

# ---- geometry is traced from the reference image (1536 x 1024 px) and converted to metres
REF = "references/concepts/Mississippi Delta_ Delta Loop Map-1.png"
KX, KZ = 2600 / 1536, 1700 / 1024
def M(pts): return [(x * KX, y * KZ) for x, y in pts]
def Mp(pt): return (pt[0] * KX, pt[1] * KZ)

LOC = {
 'main':  dict(name='Bayou Main Street', gang='Piney Woods Outlaws', color='#b56a2d', n=96, num=3,
               pts=M([(590,400),(700,370),(830,380),(880,440),(870,520),(780,555),(660,545),(600,490)]), c=Mp((735,460)),
               sub=[('Industrial outskirts (Map 05, ref. T1 Rivermill)', M([(160,200),(240,120),(400,105),(430,180),(400,230),(250,250)]), 16)]),
 'water': dict(name='Town at the Water', gang='Black Bayou Reapers', color='#355d80', n=51, num=1,
               pts=M([(130,650),(250,600),(380,640),(440,730),(380,800),(250,790),(150,740)]), c=Mp((280,700)),
               sub=[('Floodplain road (Map 06)', M([(450,745),(570,750),(580,800),(455,815)]), 3)]),
 'swamp': dict(name='Swamp Crossing', gang='Gator Boys', color='#516537', n=40, num=2,
               pts=M([(800,620),(940,600),(1060,650),(1070,740),(960,800),(830,780),(790,700)]), c=Mp((930,700)),
               sub=[('Ghost hamlet (Map 07, ref. T5 Hollow Creek)', M([(1150,650),(1260,630),(1400,660),(1440,740),(1330,780),(1190,760)]), 5)]),
 'levee': dict(name='Levee Road', gang='Levee Kings', color='#973f38', n=24, num=4,
               pts=M([(1110,200),(1250,230),(1340,330),(1370,470),(1330,560),(1230,520),(1150,420),(1090,300)]), c=Mp((1240,400)), lab=Mp((1225,612)),
               sub=[('Farm grid (Map 04, ref. T2 Pine Grove)', M([(1200,60),(1370,50),(1440,170),(1390,290),(1240,300),(1190,170)]), 6)]),
 'rest':  dict(name='Highway Rest Stops', gang='Long Haulers', color='#7a6a8f', n=16, num=5,
               pts=M([(840,70),(980,110),(985,180),(850,165)]), c=Mp((915,125)), lab=Mp((1075,90)),
               extra=[M([(520,120),(610,110),(620,185),(525,195)]), M([(540,790),(660,785),(670,850),(550,855)])],
               sub=[('Service row (Map 11)', M([(870,190),(985,205),(990,250),(880,240)]), 4)]),
 'memphis': dict(name='Memphis (never reached)', gang='Finale areas, off the map', color='#5b6770', n=0, num=6,
               pts=[(1100,0),(1500,0),(1500,55),(1100,55)], c=(1287,28), lab=(1690,34),
               sub=[('Bluff approach (Map 03, optional)', [(1180,62),(1420,62),(1420,108),(1180,108)], 0)]),
}
loop = smooth_closed(M([(760,70),(900,110),(1000,145),(1070,150),(1110,170),(1140,210),(1220,300),(1280,340),(1330,400),(1340,470),(1315,520),(1280,560),(1230,585),(1170,605),(1120,630),(1105,670),(1070,730),(1000,765),(900,790),(800,805),(720,808),(640,815),(560,812),(500,805),(450,800),(390,785),(330,765),(290,735),(240,715),(180,695),(130,670),(80,630),(60,580),(65,535),(85,500),(115,470),(150,452),(190,442),(215,420),(230,390),(265,365),(320,340),(375,315),(405,285),(425,245),(445,205),(485,175),(540,150),(600,128),(650,105),(700,88)]), 6)
# Water traced from the reference image (trace_reference_roads.py)
WATER = [M(pts) for pts in json.loads((Path(__file__).with_name('delta-loop-water.json')).read_text(encoding='utf-8'))]
from PIL import Image, ImageDraw
_wm = Image.new('L', (W_U // 4, H_U // 4), 0); _d = ImageDraw.Draw(_wm)
for pg in WATER: _d.polygon([(x / 4, z / 4) for x, z in pg], fill=255)
def in_water(x, z):
    i, j = int(x / 4), int(z / 4)
    return 0 <= i < _wm.width and 0 <= j < _wm.height and _wm.getpixel((i, j)) > 0
def near_water(x, z, r=45): return any(in_water(x + dx, z + dz) for dx, dz in ((r,0),(-r,0),(0,r),(0,-r)))
# Roads traced from the reference image (see trace_reference_roads.py and the red/yellow overlay in debug-ref.svg)
ROADS_REF = [
 ('west',   'county', 'West road to the Rivermill bridge', [(610,452),(567,447),(511,442),(470,450),(436,456),(405,461),(386,466),(322,463),(280,450),(231,428)]),
 ('sw',     'county', 'South-west road to Bayou Point',    [(600,495),(564,513),(535,550),(517,561),(497,566),(473,577),(458,599),(441,613),(388,634),(360,659),(330,680),(295,692)]),
 ('nw',     'county', 'North-west road to Rivermill',      [(612,440),(618,405),(594,395),(584,372),(579,338),(563,325),(524,319),(504,308),(490,285),(470,255),(442,228)]),
 ('ne',     'county', 'North-east road to Pine Grove',     [(840,450),(866,420),(895,392),(939,374),(989,345),(1029,324),(1043,307),(1066,270),(1099,257),(1145,241),(1164,223),(1202,205),(1215,177),(1215,163),(1199,130),(1200,105),(1223,96)]),
 ('east',   'county', 'East road over the bayou bridge',   [(880,490),(932,493),(974,488),(1026,475),(1071,487),(1116,505),(1160,508),(1193,519),(1242,505),(1320,473),(1351,471),(1417,483),(1437,494),(1499,473)]),
 ('se',     'county', 'South-east road to the loop',       [(850,520),(870,545),(878,570),(887,599),(886,610),(905,634),(925,641),(934,646),(968,666),(991,680),(1030,686),(1079,688),(1089,678),(1104,650),(1118,632)]),
 ('north',  'dirt',   'North lane',                        [(668,352),(673,301),(695,267),(692,225),(702,195),(740,165),(775,150)]),
 ('bridges','dirt',   'Dirt road over the south bridges',  [(887,599),(925,592),(975,602),(999,596),(1050,604),(1100,630)]),
 ('link',   'dirt',   'Link between the east and south roads', [(974,488),(978,531),(977,573),(999,596)]),
 ('ghost',  'dirt',   'Road to Hollow Creek',              [(1079,688),(1130,695),(1190,705),(1250,720),(1330,735),(1420,725)]),
 ('east2',  'dirt',   'East lane',                         [(1320,548),(1368,566),(1420,575),(1486,589)]),
 ('south',  'dirt',   'South road from the loop',          [(668,812),(666,821),(653,832),(648,849),(630,869),(623,891),(621,921),(590,946)]),
 ('south2', 'dirt',   'Farm lane',                         [(624,897),(595,886),(539,875),(513,871)]),
 ('rivermill','dirt', 'Rivermill access',                  [(272,196),(299,207),(340,205),(395,205),(428,232)]),
 ('rivermill2','dirt','Rivermill docks road',              [(168,309),(195,292),(223,271),(299,207)]),
 ('pinegrove','dirt', 'Pine Grove loop',                   [(1062,216),(1092,230),(1099,257)]),
 ('levee',  'gravel', 'Levee crest road',                  [(1202,205),(1215,260),(1195,330),(1180,400),(1190,450),(1160,508)]),
 ('bayou_pt','dirt',  'Bayou Point lanes',                 [(328,712),(363,730),(400,750)]),
]
roads = {k: (smooth(M(pts), 8), kind, name) for k, kind, name, pts in ROADS_REF}
roads['north_hwy'] = (smooth([Mp((760,70)), (1287,60), (1287,0)], 6), 'hwy', 'Highway to Memphis')
rail = smooth(M([(300,200),(440,300),(560,400),(640,470)]), 8)

# ---- ground, water, swamp, fields
layers['ground'].append(f'<rect width="{W_U*S:.0f}" height="{H_U*S:.0f}" fill="#d3dba4"/>')
for pg in WATER:
    pts = ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in pg)
    layers['water'].append(f'<polygon points="{pts}" fill="#8dbcc0" stroke="#3e6d78" stroke-width="3" stroke-linejoin="round"/>')
fields = []
for x0, y0, x1, y1 in [(505,240,700,300),(300,320,500,410),(180,325,310,375),(570,640,680,700),(1180,410,1400,500),(1140,320,1260,370),(1250,85,1360,190),(1370,200,1460,270),(940,880,1100,960),(1270,890,1400,960),(1370,0,1500,110)]:
    fields.append(((x0+x1)/2*KX, (y0+y1)/2*KZ, (x1-x0)*KX, (y1-y0)*KZ))
for cx, cz, w, d in fields:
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
BRIDGES = [(150,437),(415,463),(985,340),(1135,506),(940,645),(1035,598)]   # where the reference image shows bridges
for bx, bz in BRIDGES:
    bx, bz = Mp((bx, bz)); best = None
    for rl in allroad:
        for i in range(len(rl) - 1):
            d = math.hypot(rl[i][0] - bx, rl[i][1] - bz)
            if best is None or d < best[0]: best = (d, rl[i], rl[i+1])
    (_, a, b) = best; ang = math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))
    layers['bridges'].append(f'<g transform="translate({X(a[0]):.0f} {Y(a[1]):.0f}) rotate({ang:.0f})"><rect x="{-22*S:.0f}" y="{-8*S:.0f}" width="{44*S:.0f}" height="{16*S:.0f}" fill="#8a5a2b" stroke="#3b2412" stroke-width="1.5"><title>Bridge</title></rect></g>')

# ---- trees
road_pts = loop[::2] + [p for r in roads.values() for p in r[0][::2]]
zones_poly = {k: smooth_closed(v['pts'], 6) for k, v in LOC.items()}
subs_poly = {(k, s[0]): smooth_closed(s[1], 6) for k, v in LOC.items() for s in v['sub']}
extras_poly = [smooth_closed(e, 6) for e in LOC['rest']['extra']]
town_polys = list(zones_poly.values()) + list(subs_poly.values()) + extras_poly
tcount = 0; tries = 0
while tcount < 1900 and tries < 30000:
    tries += 1; x, z = R.uniform(10, W_U - 10), R.uniform(10, H_U - 10)
    if in_water(x, z): continue
    near_sw = near_water(x, z)
    if not near_sw and R.random() < .35: continue
    if dist(road_pts, x, z) < 32 or any(inside((x, z), p) for p in town_polys): continue
    if any(cx-w/2-10 < x < cx+w/2+10 and cz-d/2-10 < z < cz+d/2+10 for cx, cz, w, d in fields if w): continue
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
        if not inside((x, z), polygon) or in_water(x, z): continue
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
    top = min(p[1] for p in v['pts']); mx = sum(p[0] for p in v['pts']) / len(v['pts'])
    lx, lz = v.get('lab', (mx, top - 30))
    label(lx, lz, v['name'], 20, True, v['color'], 'labels')
    label(lx, lz + 18, v['gang'], 13, False, '#3b2f20', 'labels')
    for sname, spts, sn in v['sub']:
        sx = sum(p[0] for p in spts) / len(spts); sz = sum(p[1] for p in spts) / len(spts)
        label(sx, sz, sname, 12, False, '#3b2f20', 'labels')
label(*Mp((570,100)), 'North rest area', 12); label(*Mp((600,880)), 'South rest area', 12)

# ---- route north (numbers)
rt = smooth([LOC[k]['c'] for k in ('water','swamp','main','levee')] + [Mp((915,125)),(1287,40)], 14)
poly('route', rt, '#c0562f', 5, 'stroke-dasharray="16 10" opacity=".85"')
for k, v in LOC.items():
    cx, cz = v['c']
    layers['route'].append(f'<g><circle cx="{X(cx):.0f}" cy="{Y(cz):.0f}" r="15" fill="#c0562f" stroke="#fff" stroke-width="2"/><text x="{X(cx):.0f}" y="{Y(cz)+5:.0f}" font-size="15" font-weight="bold" fill="#fff" text-anchor="middle">{v["num"]}</text></g>')
# scale bar and compass
sbx, sbz = 700, 1650
layers['labels'].append(f'<g><rect x="{X(sbx):.0f}" y="{Y(sbz):.0f}" width="{500*S:.0f}" height="7" fill="#2b2a1f"/><rect x="{X(sbx+500):.0f}" y="{Y(sbz):.0f}" width="{500*S:.0f}" height="7" fill="#f3ecd2" stroke="#2b2a1f"/><text x="{X(sbx):.0f}" y="{Y(sbz)-6:.0f}" font-size="12" fill="#2b2a1f" style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3px">0</text><text x="{X(sbx+1000):.0f}" y="{Y(sbz)-6:.0f}" font-size="12" text-anchor="end" fill="#2b2a1f" style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3px">1 km (compressed layout)</text></g>')
layers['labels'].append(f'<g font-size="14" font-weight="bold" fill="#2b2a1f" style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3px"><text x="{X(2490):.0f}" y="{Y(1560):.0f}" text-anchor="middle">N</text><path d="M{X(2490):.0f} {Y(1580):.0f} l-8 26 l8 -7 l8 7 z" fill="#2b2a1f"/></g>')

import os
if os.environ.get('REFDEBUG'):
    for k in layers: layers[k] = []
    layers['ground'].append(f'<image href="{os.environ["REFDEBUG"]}" x="0" y="0" width="{W_U*S:.0f}" height="{H_U*S:.0f}"/>')
    poly('roads', loop, '#ff0033', 3)
    for key, (line, kind, name) in roads.items(): poly('roads', line, '#ffee00' if kind != 'dirt' else '#00e5ff', 2.2)
    for pg in WATER:
        layers['roads'].append('<polygon points="' + ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in pg) + '" fill="none" stroke="#ff00ff" stroke-width="2"/>')
    for k, v in LOC.items():
        for shape in [v['pts']] + v.get('extra', []) + [s[1] for s in v['sub']]:
            pts = ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in smooth_closed(shape, 6))
            layers['areas'].append(f'<polygon points="{pts}" fill="none" stroke="#ffffff" stroke-width="2.5"/>')
        label(*v['c'], v['name'], 14, True, '#000', 'labels')
# links to the Bayou Main Street maps (the only location with HTML maps so far)
TOWN = '../locations/bayou-main-street/maps/'
def link_poly(shape, href, title):
    pts = ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in smooth_closed(shape, 10))
    layers['links'].append(f'<a href="{href}"><polygon points="{pts}" fill="transparent" stroke="none" pointer-events="all" style="cursor:pointer"><title>{escape(title)}</title></polygon></a>')
link_poly(LOC['main']['pts'], TOWN + 'town-map.html', 'Open the Bayou Main Street town map')
link_poly(LOC['main']['sub'][0][1], TOWN + 'town-map.html', 'Open the Bayou Main Street town map (industrial district)')
cbx, cbz = Mp((735, 462)); cw, cd = 126, 90
layers['links'].append(f'<a href="{TOWN}chapter-one-map.html"><rect x="{X(cbx-cw/2):.0f}" y="{Y(cbz-cd/2):.0f}" width="{cw*S:.0f}" height="{cd*S:.0f}" fill="#c0562f" fill-opacity=".12" stroke="#c0562f" stroke-width="3" stroke-dasharray="8 5" style="cursor:pointer"><title>Open the Chapter One block (Main Street, 126 m)</title></rect></a>')
label(cbx, cbz + cd/2 + 22, 'Chapter One block', 11, True, '#a03c1c')
order = ['ground','swamp','fields','water','rail','roads','bridges','areas','shadow','roofs','trees','route','labels','links']
body = '\n'.join(f'<g id="{k}">{"".join(layers[k])}</g>' for k in order)
svg = (f'<svg id="map" xmlns="http://www.w3.org/2000/svg" width="{W_U*S:.0f}" height="{H_U*S:.0f}" viewBox="0 0 {W_U*S:.0f} {H_U*S:.0f}" font-family="Georgia, serif">{body}</svg>')
here = Path(__file__)
if os.environ.get('REFDEBUG'): here.with_name('debug-ref.svg').write_text(svg.replace(' id="map"', ''), encoding='utf-8')
if not os.environ.get('REFDEBUG'): here.with_name('delta-loop-map.svg').write_text(svg.replace(' id="map"', ''), encoding='utf-8')
btn = ''.join(f'<button data-loc="{k}" style="border-left:12px solid {v["color"]}"><b>{v["num"]}. {v["name"]}</b><br><small>{escape(v["gang"])}{"" if not v["n"] else " · " + str(v["n"]) + " buildings"}</small></button>' for k, v in LOC.items())
css_focus = ''.join(f'#map[data-focus="{k}"] .area[data-loc="{k}"]{{fill-opacity:.5;stroke-width:8}}' for k in LOC)
html = '''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Delta Loop: the six locations</title>
<style>body{margin:0;padding:16px;background:#1b211d;color:#f1e8d0;font:14px "Segoe UI",Arial,sans-serif}svg{width:100%;height:auto;border:2px solid #4b2a1d}a{color:#e8b84b}label{margin-right:14px}
.wrap{display:grid;grid-template-columns:230px 1fr;gap:14px}.side{display:flex;flex-direction:column;gap:6px}button{background:#2a332d;color:#f1e8d0;border:0;padding:8px 10px;text-align:left;cursor:pointer;font:inherit}button:hover,button.on{background:#43503f}
#map[data-focus] .area{fill-opacity:.06;stroke-opacity:.35}__CSS__ .note{font-size:12px;opacity:.8}h2{margin:28px 0 6px}.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}.gal figure{margin:0;background:#2a332d;padding:8px}.gal img{width:100%;height:auto;display:block;border:1px solid #4b2a1d}.gal figcaption{font-size:13px;padding-top:6px}#lb{position:fixed;inset:0;background:#000d;display:none;align-items:center;justify-content:center;z-index:9;cursor:zoom-out}#lb img{max-width:96vw;max-height:96vh}.side a{padding:6px 10px;background:#2a332d}.side a:hover{background:#43503f}</style></head><body>
<h1>Delta Loop · the six locations</h1>
<p>A proposed, compressed layout (about 2.6 km by 1.7 km). Boundaries, roads and distances are first guesses. Solid outlines are locations; dashed outlines are areas inside them. The route north is numbered 1 to 6. <b>Click Bayou Main Street on the map to open its town map, or the red box to open the Chapter One block.</b> <a href="../locations/README.md">Locations</a></p>
<p><label><input type="checkbox" checked data-g="trees"> Trees</label><label><input type="checkbox" checked data-g="fields"> Fields</label><label><input type="checkbox" checked data-g="roofs"> Buildings</label><label><input type="checkbox" checked data-g="areas"> Boundaries</label><label><input type="checkbox" checked data-g="route"> Route</label><label><input type="checkbox" checked data-g="labels"> Labels</label></p>
<div class="wrap"><div class="side"><b>Click a location to highlight it</b>__BTN__<button id="all">Show all</button><b>Bayou Main Street maps</b><a href="__T__town-map.html">Whole town</a><a href="__T__road-map.html">Roads</a><a href="__T__swamp-town-map.html">Spread out in the swamp</a><a href="__T__chapter-one-map.html">Chapter One block</a><p class="note">Memphis is never reached. Its box is the exit at the top of the map, and the bluff approach is optional.</p></div>__SVG__</div>
__GALLERY__
<script>const m=document.getElementById('map');document.querySelectorAll('[data-g]').forEach(c=>c.onchange=()=>document.getElementById(c.dataset.g).style.display=c.checked?'':'none');
document.querySelectorAll('button[data-loc]').forEach(b=>b.onclick=()=>{m.dataset.focus=b.dataset.loc;document.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
const lb=document.getElementById('lb');document.querySelectorAll('.zoom').forEach(a=>a.onclick=e=>{e.preventDefault();lb.firstChild.src=a.href;lb.style.display='flex'});lb.onclick=()=>lb.style.display='none';
document.getElementById('all').onclick=()=>{delete m.dataset.focus;document.querySelectorAll('button').forEach(x=>x.classList.remove('on'))}</script></body></html>'''
from urllib.parse import quote
REFS = [('Mississippi Delta_ Delta Loop Map-1.png', 'Delta Loop: the five-town road network. The layout and roads of this map come from here.'),
        ('Mississippi Delta Bayou Town Map-1.png', 'Bayou Town: one main town with a ring road and clusters around it.'),
        ('Mississippi Delta_ Bayou Crossing Map-2.png', 'Bayou Crossing: river crossings and rural backroads. Reference for Swamp Crossing.'),
        ('Mississippi Delta Bayou Map-2.png', 'Bayou Map: a small town, bridges, farms and backroads in wetland.')]
gallery = '<h2>Reference images</h2><p class="note">Concept images used for layout, roads and mood. Click one to view it large.</p><div class="gal">' + ''.join(
    f'<figure><a href="../../../references/concepts/{quote(f)}" class="zoom"><img src="../../../references/concepts/{quote(f)}" alt="{escape(c)}" loading="lazy"></a><figcaption>{escape(c)}</figcaption></figure>' for f, c in REFS) + '</div><div id="lb"><img alt=""></div>'
html = html.replace('__GALLERY__', gallery).replace('__T__', TOWN).replace('__CSS__', css_focus).replace('__BTN__', btn).replace('__SVG__', svg)
here.with_name('debug-ref.html' if os.environ.get('REFDEBUG') else 'delta-loop-map.html').write_text(html, encoding='utf-8')
print(counts, tcount, 'trees')
